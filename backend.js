// Configure Supabase in config.js before using backend features.
// The Supabase anon key is public by design; never place service-role keys in browser files.
const SUPABASE_URL = window.INVESTMATCH_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = window.INVESTMATCH_SUPABASE_ANON_KEY || '';
window.InvestMatchBackend = {
 ready:()=>Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase),
 client:()=>window.InvestMatchBackend.ready()?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null,
 status:()=>window.InvestMatchBackend.ready()?'Backend configured':'Backend not configured'
};
