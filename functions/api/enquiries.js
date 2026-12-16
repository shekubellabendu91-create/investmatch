import { json } from "../_shared/auth.js";
export async function onRequestPost({ request, env }) {
  let body; try { body=await request.json() } catch { return json({error:"Invalid request"},400) }
  if(body.website) return json({ok:true});
  const name=String(body.name||"").trim().slice(0,100), email=String(body.email||"").trim().toLowerCase().slice(0,190), message=String(body.message||"").trim().slice(0,5000), subject=String(body.subject||"").trim().slice(0,180), consent=body.consent===true;
  if(!name||!/^\S+@\S+\.\S+$/.test(email)||message.length<10||!consent) return json({error:"Please provide your name, a valid email, a message of at least 10 characters and consent for us to reply."},400);
  const recent=await env.OPPORTUNITY_DB.prepare("SELECT COUNT(*) AS n FROM enquiries WHERE email=? AND created_at >= datetime('now','-10 minutes')").bind(email).first();
  if((recent?.n||0)>=3) return json({error:"Please wait before sending another enquiry."},429);
  const id=crypto.randomUUID();
  await env.OPPORTUNITY_DB.prepare("INSERT INTO enquiries(id,name,email,subject,message,consent,status) VALUES(?,?,?,?,?,?, 'new')").bind(id,name,email,subject,message,consent?1:0).run();
  return json({ok:true,id,message:"Your enquiry has been received. We will reply using the email you provided."},201);
}
