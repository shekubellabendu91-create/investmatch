const SOURCES = { remotive:"https://remotive.com/api/remote-jobs?limit=100" };
export default {
 async scheduled(_event,env,ctx){ctx.waitUntil(sync(env));},
 async fetch(request,env){
   const u=new URL(request.url);
   if(u.pathname==="/health")return Response.json({ok:true,service:"OpportunityBridge discovery worker"});
   return new Response("Not found",{status:404});
 }
};
async function sync(env){
 const started=new Date().toISOString(),runId=crypto.randomUUID();
 await env.OPPORTUNITY_DB.prepare("INSERT INTO sync_runs(id,source_id,started_at,status) VALUES(?,?,?,'running')").bind(runId,"remotive",started).run();
 try{
  const res=await fetch(SOURCES.remotive,{headers:{Accept:"application/json","User-Agent":"OpportunityBridge/1.0 (+https://opportunitybridge.pages.dev)"}});
  if(!res.ok)throw new Error("Remotive returned HTTP "+res.status);
  const data=await res.json(),items=Array.isArray(data.jobs)?data.jobs:[];
  let inserted=0;
  for(const j of items){
   if(!j.id||!j.title||!j.url||!/^https:\/\//.test(j.url))continue;
   const external=String(j.id),id="remotive:"+external;
   const published=j.publication_date||null;
   const result=await env.OPPORTUNITY_DB.prepare(`INSERT INTO opportunities(id,source_id,external_id,title,organisation,category,summary,country,location,eligibility,published_at,deadline,source_url,verification_status,status,updated_at)
   VALUES(?,?,?,?,?,'job',?,?,?,?,?,NULL,?,'source-linked','open',CURRENT_TIMESTAMP)
   ON CONFLICT(source_id,external_id) DO UPDATE SET title=excluded.title,organisation=excluded.organisation,summary=excluded.summary,country=excluded.country,location=excluded.location,eligibility=excluded.eligibility,published_at=excluded.published_at,source_url=excluded.source_url,status='open',updated_at=CURRENT_TIMESTAMP`)
   .bind(id,"remotive",external,String(j.title).slice(0,300),String(j.company_name||"").slice(0,200),String(j.description||"").replace(/<[^>]*>/g," ").slice(0,1200),String(j.candidate_required_location||"").slice(0,160),String(j.candidate_required_location||"").slice(0,160),String(j.candidate_required_location||"Not specified").slice(0,300),published,j.url).run();
   inserted += result.meta?.changes||0;
  }
  await env.OPPORTUNITY_DB.prepare("UPDATE opportunities SET status='expired',updated_at=CURRENT_TIMESTAMP WHERE source_id='remotive' AND updated_at < datetime('now','-14 days') AND status='open'").run();
  await env.OPPORTUNITY_DB.prepare("UPDATE sources SET last_checked_at=? WHERE id='remotive'").bind(new Date().toISOString()).run();
  await env.OPPORTUNITY_DB.prepare("UPDATE sync_runs SET finished_at=?,fetched_count=?,inserted_count=?,status='success',message='Public Remotive API sync completed' WHERE id=?").bind(new Date().toISOString(),items.length,inserted,runId).run();
 }catch(e){
  await env.OPPORTUNITY_DB.prepare("UPDATE sync_runs SET finished_at=?,status='failed',message=? WHERE id=?").bind(new Date().toISOString(),String(e?.message||e).slice(0,500),runId).run();
 }
}
