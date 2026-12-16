import { json } from "../_shared/auth.js";
export async function onRequestGet({env}) {
 try {
  const r=await env.OPPORTUNITY_DB.prepare("SELECT (SELECT COUNT(*) FROM sources) AS sources,(SELECT COUNT(*) FROM opportunities WHERE status='open') AS open_opportunities,(SELECT COUNT(*) FROM enquiries) AS enquiries").first();
  const last=await env.OPPORTUNITY_DB.prepare("SELECT started_at,finished_at,status,fetched_count,inserted_count,message FROM sync_runs ORDER BY started_at DESC LIMIT 1").first();
  return json({ok:true,database:"connected",counts:r,last_sync:last||null,auth_configured:!!(env.SUPABASE_URL&&env.SUPABASE_ANON_KEY)});
 } catch(e) { return json({ok:false,database:"unavailable",error:String(e?.message||e).slice(0,200)},503); }
}