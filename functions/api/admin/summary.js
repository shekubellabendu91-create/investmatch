import { getUser, isOwner, json } from "../../_shared/auth.js";
export async function onRequestGet({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);if(!isOwner(user,env))return json({error:"Owner access required"},403);
 const [op,enq,saved,sync]=await Promise.all([
 env.OPPORTUNITY_DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='open' THEN 1 ELSE 0 END) AS open FROM opportunities").first(),
 env.OPPORTUNITY_DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='new' THEN 1 ELSE 0 END) AS new FROM enquiries").first(),
 env.OPPORTUNITY_DB.prepare("SELECT COUNT(*) AS total FROM saved_opportunities").first(),
 env.OPPORTUNITY_DB.prepare("SELECT * FROM sync_runs ORDER BY started_at DESC LIMIT 5").all()
 ]);
 return json({opportunities:op,enquiries:enq,saves:saved,recent_syncs:sync.results||[]});
}
