import { getUser, json } from "../../_shared/auth.js";
export async function onRequestGet({request,env}) {
 const user=await getUser(request,env); if(!user) return json({error:"Sign in required"},401);
 const row=await env.OPPORTUNITY_DB.prepare("SELECT display_name,country,interests,email_alerts,updated_at FROM user_profiles WHERE user_id=?").bind(user.id).first();
 return json({profile:row||{display_name:user.user_metadata?.full_name||"",country:"",interests:"",email_alerts:0}});
}
export async function onRequestPost({request,env}) {
 const user=await getUser(request,env); if(!user) return json({error:"Sign in required"},401);
 let b;try{b=await request.json()}catch{return json({error:"Invalid request"},400)}
 const display=String(b.display_name||"").trim().slice(0,100), country=String(b.country||"").trim().slice(0,100), interests=Array.isArray(b.interests)?b.interests.slice(0,12).map(x=>String(x).slice(0,40)).join(","):String(b.interests||"").slice(0,500), alerts=b.email_alerts===true?1:0;
 await env.OPPORTUNITY_DB.prepare("INSERT INTO user_profiles(user_id,display_name,country,interests,email_alerts,updated_at) VALUES(?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,country=excluded.country,interests=excluded.interests,email_alerts=excluded.email_alerts,updated_at=CURRENT_TIMESTAMP").bind(user.id,display,country,interests,alerts).run();
 return json({ok:true});
}
