import { json } from "../_shared/auth.js";
export async function onRequestGet({env}) {
 if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY)return json({configured:false,error:"Authentication configuration is incomplete."},503);
 return json({configured:true,url:env.SUPABASE_URL,key:env.SUPABASE_ANON_KEY});
}