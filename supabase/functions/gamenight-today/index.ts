// Whose birthday is it today, and whose is on its way? Answers with names, never with a date or a number of days,
// and only for the day it is where the TV stands.
// "past" is for birthdays the family may have missed: a name and the year, from the last one until the decorations for the next one go up.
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
  const d = new Date(Date.now() + offset * 60000), y = d.getUTCFullYear(), today = Date.UTC(y, d.getUTCMonth(), d.getUTCDate());
  const { data, error } = await db.from("gamenight_days").select("who,month,day,lead,since");
  if (error) { console.error(error.message); return json({ error: "Try again later." }, 500); }
  const next = (data ?? []).map((r) => {
    const at = Date.UTC(y, r.month - 1, r.day), then = at < today ? Date.UTC(y + 1, r.month - 1, r.day) : at;
    const last = at < today ? at : Date.UTC(y - 1, r.month - 1, r.day);
    return { who: r.who, lead: r.lead, last, missed: last >= Date.parse(r.since), left: Math.round((then - today) / 86400000) };
  }).sort((a, b) => a.left - b.left);
  return json({ who: next.filter((r) => r.left === 0).map((r) => r.who), soon: next.filter((r) => r.left > 0 && r.left <= r.lead).map((r) => r.who),
    past: next.filter((r) => r.missed && r.left > r.lead).map((r) => `${r.who}-${new Date(r.last).getUTCFullYear()}`) });
});
