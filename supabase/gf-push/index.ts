// GATEFROST Push-Versand (Supabase Edge Function "gf-push")
// Erzeugt beim ersten Start selbst die Schlüssel, verschickt fällige Erinnerungen und Nachrichten.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let { data: cfg } = await sb.from("gf_push_cfg").select("pub,priv").eq("id", 1).maybeSingle();
  if (!cfg) {
    const k = webpush.generateVAPIDKeys();
    await sb.from("gf_push_cfg").insert({ id: 1, pub: k.publicKey, priv: k.privateKey });
    ({ data: cfg } = await sb.from("gf_push_cfg").select("pub,priv").eq("id", 1).maybeSingle());
  }
  webpush.setVapidDetails("https://qabone11-svg.github.io/gatefrost/", cfg!.pub, cfg!.priv);

  await sb.rpc("gf_push_collect");
  const { data: out } = await sb.from("gf_push_out").select("id,name_key,title,body,tag").eq("sent", false).order("id").limit(300);
  let sent = 0;
  for (const m of out ?? []) {
    const { data: subs } = await sb.from("gf_push").select("endpoint,sub").eq("name_key", m.name_key);
    for (const s of subs ?? []) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title: m.title, body: m.body, tag: m.tag }), { TTL: 3600 });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("gf_push").delete().eq("endpoint", s.endpoint);
      }
    }
    await sb.from("gf_push_out").update({ sent: true }).eq("id", m.id);
  }
  return new Response(JSON.stringify({ ok: true, pub: cfg!.pub, sent }), { headers: { ...cors, "Content-Type": "application/json" } });
});
