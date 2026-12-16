import { getUser, isOwner, json } from "../../_shared/auth.js";
export async function onRequestGet({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);if(!isOwner(user,env))return json({error:"Owner access required"},403);
 const rows=await env.OPPORTUNITY_DB.prepare("SELECT * FROM opportunities ORDER BY created_at DESC LIMIT 300").all();return json({opportunities:rows.results||[]});
}
export async function onRequestPatch({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);if(!isOwner(user,env))return json({error:"Owner access required"},403);
 let b;try{b=await request.json()}catch{return json({error:"Invalid request"},400)}
 const id=String(b.id||""),status=String(b.status||"");if(!id||!["open","expired","removed"].includes(status))return json({error:"Invalid status"},400);
 await env.OPPORTUNITY_DB.prepare("UPDATE opportunities SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,id).run();return json({ok:true});
}
