import { getUser, isOwner, json } from "../../_shared/auth.js";
export async function onRequestPost({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);if(!isOwner(user,env))return json({error:"Owner access required"},403);
 const runId=crypto.randomUUID(),started=new Date().toISOString();
 await env.OPPORTUNITY_DB.prepare("INSERT INTO sync_runs(id,source_id,started_at,status) VALUES(?,?,?,'running')").bind(runId,"remotive",started).run();
 try {
  const response=await fetch("https://remotive.com/api/remote-jobs?limit=100",{headers:{Accept:"application/json","User-Agent":"OpportunityBridge/1.0 (+https://opportunitybridge.pages.dev)"}});
  if(!response.ok)throw new Error("Remotive API returned HTTP "+response.status);
  const payload=await response.json(),jobs=Array.isArray(payload.jobs)?payload.jobs:[];let changed=0;
  for(const j of jobs){
   if(!j.id||!j.title||!/^https:\/\//.test(j.url||""))continue;
   const loc=String(j.candidate_required_location||"").slice(0,160);
   const r=await env.OPPORTUNITY_DB.prepare(`INSERT INTO opportunities(id,source_id,external_id,title,organisation,category,summary,country,location,eligibility,published_at,deadline,source_url,verification_status,status,updated_at)
   VALUES(?,?,?,?,?,'job',?,?,?,?,?,NULL,?,'source-linked','open',CURRENT_TIMESTAMP)
   ON CONFLICT(source_id,external_id) DO UPDATE SET title=excluded.title,organisation=excluded.organisation,summary=excluded.summary,country=excluded.country,location=excluded.location,eligibility=excluded.eligibility,published_at=excluded.published_at,source_url=excluded.source_url,status='open',updated_at=CURRENT_TIMESTAMP`)
   .bind("remotive:"+String(j.id),"remotive",String(j.id),String(j.title).slice(0,300),String(j.company_name||"").slice(0,200),String(j.description||"").replace(/<[^>]*>/g," ").slice(0,1200),loc,loc,loc||"Not specified",j.publication_date||null,j.url).run();
   changed+=r.meta?.changes||0;
  }
  await env.OPPORTUNITY_DB.prepare("UPDATE opportunities SET status='expired',updated_at=CURRENT_TIMESTAMP WHERE source_id='remotive' AND updated_at < datetime('now','-14 days') AND status='open'").run();
  await env.OPPORTUNITY_DB.prepare("UPDATE sources SET last_checked_at=? WHERE id='remotive'").bind(new Date().toISOString()).run();
  await env.OPPORTUNITY_DB.prepare("UPDATE sync_runs SET finished_at=?,fetched_count=?,inserted_count=?,status='success',message='Manual owner-triggered Remotive sync completed' WHERE id=?").bind(new Date().toISOString(),jobs.length,changed,runId).run();
  return json({ok:true,fetched:jobs.length,upserted:changed,run_id:runId});
 } catch(e) {
  await env.OPPORTUNITY_DB.prepare("UPDATE sync_runs SET finished_at=?,status='failed',message=? WHERE id=?").bind(new Date().toISOString(),String(e?.message||e).slice(0,500),runId).run();
  return json({error:"Opportunity sync failed: "+String(e?.message||e).slice(0,180)},502);
 }
}