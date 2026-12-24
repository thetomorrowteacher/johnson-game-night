// Whose birthday is it today? Answers with names only, never with a date, and only for the day it is where the TV stands.
// The dates are in the private table gamenight_days. They are entered by hand and must never be written in this repository, which is public.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const body = await req.json().catch(() => ({}));
  // minutes ahead of UTC. The server's own clock decides the day, so nobody can ask about another date.
  const n = Number(body?.offset), offset = Number.isFinite(n) ? Math.max(-720, Math.min(840, Math.round(n))) : 0;
  const d = new Date(Date.now() + offset * 60000);
  const { data, error } = await db.from("gamenight_days").select("who").eq("month", d.getUTCMonth() + 1).eq("day", d.getUTCDate());
  if (error) { console.error(error.message); return json({ error: "Try again later." }, 500); }
  return json({ who: (data ?? []).map((r) => r.who) });
});
