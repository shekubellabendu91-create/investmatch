import { getUser, json } from "../../_shared/auth.js";
export async function onRequestGet({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);
 const rows=await env.OPPORTUNITY_DB.prepare("SELECT o.id,o.title,o.organisation,o.category,o.country,o.location,o.deadline,o.source_url,o.verification_status FROM saved_opportunities s JOIN opportunities o ON o.id=s.opportunity_id WHERE s.user_id=? ORDER BY s.created_at DESC").bind(user.id).all();
 return json({saved:rows.results||[]});
}
export async function onRequestPost({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);
 let b;try{b=await request.json()}catch{return json({error:"Invalid request"},400)}
 const id=String(b.opportunity_id||"").slice(0,160);if(!id)return json({error:"Opportunity is required"},400);
 const exists=await env.OPPORTUNITY_DB.prepare("SELECT id FROM opportunities WHERE id=? AND status='open'").bind(id).first();if(!exists)return json({error:"Opportunity not found"},404);
 await env.OPPORTUNITY_DB.prepare("INSERT OR IGNORE INTO saved_opportunities(user_id,opportunity_id) VALUES(?,?)").bind(user.id,id).run();return json({ok:true});
}
export async function onRequestDelete({request,env}) {
 const user=await getUser(request,env);if(!user)return json({error:"Sign in required"},401);
 let b;try{b=await request.json()}catch{return json({error:"Invalid request"},400)}
 await env.OPPORTUNITY_DB.prepare("DELETE FROM saved_opportunities WHERE user_id=? AND opportunity_id=?").bind(user.id,String(b.opportunity_id||"")).run();return json({ok:true});
}
