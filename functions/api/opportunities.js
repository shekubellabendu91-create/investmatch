import { json } from "../_shared/auth.js";
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), q=(url.searchParams.get("q")||"").trim().slice(0,120), category=url.searchParams.get("category")||"", country=url.searchParams.get("country")||"";
  const page=Math.max(1,Math.min(100,Number(url.searchParams.get("page")||1))), limit=30, offset=(page-1)*limit;
  const clauses=["status='open'"], params=[];
  if(category && category!=="all"){clauses.push("category=?");params.push(category)}
  if(country){clauses.push("(country LIKE ? OR location LIKE ?)");params.push("%"+country+"%","%"+country+"%")}
  if(q){clauses.push("(title LIKE ? OR organisation LIKE ? OR summary LIKE ? OR eligibility LIKE ?)");for(let i=0;i<4;i++)params.push("%"+q+"%")}
  const where=clauses.join(" AND ");
  const rows=await env.OPPORTUNITY_DB.prepare(`SELECT id,title,organisation,category,summary,country,location,eligibility,published_at,deadline,source_url,verification_status,updated_at FROM opportunities WHERE ${where} ORDER BY COALESCE(published_at,created_at) DESC LIMIT ? OFFSET ?`).bind(...params,limit,offset).all();
  return json({ opportunities:rows.results||[], page, limit, hasMore:(rows.results||[]).length===limit });
}
