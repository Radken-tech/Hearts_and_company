// The numbers behind /stats/. Only answers when given the private key; this file holds just its fingerprint.
const KEY_SHA256='65363f4b7872bf2d5687723de036fe1657c72c7fd14ac42e1e9b64cb8da99159';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});

export async function onRequestGet({request,env}){
  const key=(request.headers.get('authorization')||'').replace(/^Bearer /,'');
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!==KEY_SHA256)return json({error:'key'},401);
  if(!env.DB)return json({error:'database'},503);
  const now=Date.now(),range=Number(new URL(request.url).searchParams.get('days'));
  const day=back=>new Date(now+3*36e5-back*864e5).toISOString().slice(0,10); // days in Dar es Salaam
  const from=[1,7,30,90].includes(range)?day(range-1):'0000';
  const people='COUNT(DISTINCT visitor) visitors',where='FROM visits WHERE day>=?1';
  const queries={
    totals:`SELECT ${people},COUNT(CASE WHEN event='read' THEN 1 END) reads,COUNT(DISTINCT country) countries,COUNT(DISTINCT country||'|'||city) cities ${where}`,
    days:`SELECT day,${people} ${where} GROUP BY day ORDER BY day`,
    countries:`SELECT country,${people} ${where} GROUP BY country ORDER BY visitors DESC`,
    cities:`SELECT country,region,city,AVG(lat) lat,AVG(lon) lon,${people} ${where} GROUP BY country,region,city ORDER BY visitors DESC LIMIT 300`,
    issues:`SELECT comic,issue,COUNT(*) reads ${where} AND event='read' GROUP BY comic,issue ORDER BY reads DESC LIMIT 10`,
    sources:`SELECT source,${people} ${where} AND event='view' GROUP BY source ORDER BY visitors DESC LIMIT 10`,
    devices:`SELECT device,${people} ${where} GROUP BY device ORDER BY visitors DESC`,
    recent:`SELECT ts,country,region,city,comic,issue,device ${where} ORDER BY ts DESC LIMIT 30`
  };
  try{
    const names=Object.keys(queries);
    const results=await env.DB.batch(names.map(n=>env.DB.prepare(queries[n]).bind(from)));
    const out=Object.fromEntries(names.map((n,i)=>[n,results[i].results]));
    const extra=await env.DB.prepare(`SELECT (SELECT MIN(day) FROM visits) first,(SELECT COUNT(DISTINCT visitor) FROM visits WHERE day>=?1 AND ts>?2) live`).bind(day(1),now-18e5).first();
    return json({...out,totals:out.totals[0],...extra,today:day(0),from:from==='0000'?extra.first:from});
  }catch(e){
    if(/no such table/i.test(String(e)))return json({empty:true,today:day(0)});
    throw e;
  }
}
