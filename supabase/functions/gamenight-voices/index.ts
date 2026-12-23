// Voice booth server: takes the family's voice recordings and keeps them in a private bucket.
// Deployed as the `gamenight-voices` edge function on the PFLX Applications Supabase project, next to `gamenight`.
// Two secret keys, sent in the x-key header, so verify_jwt is off. Only their SHA-256 hashes are written here:
//   invite  record, and delete your own recordings (you need the random session id your phone made)
//   listen  list, play and delete everything
// Files: <who>/<session>/<passage>.mp3 and <who>/<session>/about.json (name, and what they agreed to and when).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const box = db.storage.from("gamenight-voices");
const INVITE = "ced4fb546f5ef3ae2faa11fd495d7bf33f468083f8055ff413982d56096c4272";
const LISTEN = "89a6c6c5fcb1dd37cb1db4b0e8cf0e42ed4b18bc594911b0e6a91d05bad85122";
const WHO = ["ennis", "coral", "essence", "eden", "guest"];
const PASSAGES = ["1", "2", "3", "4", "5"];
const MAX_BYTES = 3 * 1024 * 1024, MAX_SESSIONS = 40;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-key",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const err = (msg: string, status = 400) => json({ error: msg }, status);
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

async function names(path: string) {
  const { data, error } = await box.list(path, { limit: 100, sortBy: { column: "name", order: "asc" } });
  if (error) throw error;
  return (data ?? []).map((f) => f.name);
}

async function wipe(who: string, session: string) {
  const files = await names(`${who}/${session}`);
  if (!files.length) return 0;
  const { error } = await box.remove(files.map((f) => `${who}/${session}/${f}`));
  if (error) throw error;
  return files.length;
}

async function listAll() {
  const out = [];
  for (const who of WHO) {
    for (const session of await names(who)) {
      const dir = `${who}/${session}`, files = await names(dir);
      const takes = files.filter((f) => f.endsWith(".mp3"));
      if (!takes.length) continue;
      const { data: about } = await box.download(`${dir}/about.json`);
      const { data: urls, error } = await box.createSignedUrls(takes.map((f) => `${dir}/${f}`), 3600);
      if (error) throw error;
      out.push({ who, session, about: about ? JSON.parse(await about.text()) : null, takes: takes.map((f, i) => ({ passage: f.replace(".mp3", ""), url: urls![i].signedUrl })) });
    }
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const key = await sha(req.headers.get("x-key") ?? "");
    const listen = key === LISTEN;
    if (!listen && key !== INVITE) return err("This link isn't right. Ask Ennis to send it again.", 403);

    const q = new URL(req.url).searchParams;
    if (req.method === "GET") return listen ? json({ people: await listAll() }) : json({ ok: true });

    const who = q.get("who") ?? "", session = q.get("session") ?? "";
    if (!WHO.includes(who) || !/^[a-f0-9]{32}$/.test(session)) return err("Something is missing. Reload the page and try again.");
    const dir = `${who}/${session}`;

    if (req.method === "DELETE") return json({ deleted: await wipe(who, session) });
    if (req.method !== "POST") return err("Not allowed", 405);

    // Agreeing comes first: no recording is taken without it.
    if (q.get("do") === "agree") {
      const b = await req.json();
      if (b.agreed !== true || b.adultOrParent !== true) return err("Both boxes need a yes first.");
      const have = await names(who);
      if (!have.includes(session) && have.length >= MAX_SESSIONS) return err("The booth is full. Tell Ennis.", 429);
      const about = { name: String(b.name ?? "").trim().slice(0, 40), agreed: true, adultOrParent: true, wording: String(b.wording ?? "").slice(0, 1500), at: new Date().toISOString() };
      const { error } = await box.upload(`${dir}/about.json`, JSON.stringify(about), { contentType: "application/json", upsert: true });
      if (error) throw error;
      return json({ ok: true });
    }

    const passage = q.get("passage") ?? "";
    if (!PASSAGES.includes(passage)) return err("Unknown passage");
    if (!(await names(dir)).includes("about.json")) return err("Say yes on the first screen before you record.", 409);
    if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return err("That recording is too long.", 413);
    const body = new Uint8Array(await req.arrayBuffer());
    if (body.length > MAX_BYTES) return err("That recording is too long.", 413);
    if (body.length < 2000 || body[0] !== 0xff || (body[1] & 0xe0) !== 0xe0) return err("That recording didn't come through. Try again.");
    const { error } = await box.upload(`${dir}/${passage}.mp3`, body, { contentType: "audio/mpeg", upsert: true });
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return err("The server had a problem. Try again.", 500);
  }
});
