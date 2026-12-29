// Counts one visit. Runs on Cloudflare Pages at /api/hit and saves to the D1 database bound as DB.
// Location is Cloudflare's estimate from the network address. The address itself is never saved:
// it only goes into a scrambled code that changes every day, so one person counts once a day
// and cannot be followed from day to day.
const TABLES=[
  `CREATE TABLE IF NOT EXISTS visits(id INTEGER PRIMARY KEY,ts INTEGER NOT NULL,day TEXT NOT NULL,visitor TEXT NOT NULL,
    event TEXT NOT NULL,comic TEXT NOT NULL,issue INTEGER,country TEXT,region TEXT,city TEXT,lat REAL,lon REAL,source TEXT,device TEXT)`,
  'CREATE INDEX IF NOT EXISTS visits_day ON visits(day,visitor)',
  'CREATE TABLE IF NOT EXISTS salts(day TEXT PRIMARY KEY,salt TEXT NOT NULL)'
];
const BOT=/bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp\/|monitor|curl|wget|python/i;
const MAX_PER_DAY=300; // from one visitor, so nobody can fill the database
const done=()=>new Response(null,{status:204});
const text=(v,n)=>typeof v==='string'&&v?v.slice(0,n):null;
const round=v=>{const n=parseFloat(v);return Number.isFinite(n)?Math.round(n*10)/10:null};

async function save(db,request,body,now){
  const day=new Date(now+3*36e5).toISOString().slice(0,10); // the day in Dar es Salaam
  let row=await db.prepare('SELECT salt FROM salts WHERE day=?').bind(day).first();
  if(!row){
    await db.batch([
      db.prepare('INSERT OR IGNORE INTO salts VALUES(?,?)').bind(day,crypto.randomUUID()),
      db.prepare('DELETE FROM salts WHERE day<?').bind(day)
    ]);
    row=await db.prepare('SELECT salt FROM salts WHERE day=?').bind(day).first();
  }
  const agent=request.headers.get('user-agent')||'';
  const raw=row.salt+'|'+(request.headers.get('cf-connecting-ip')||'')+'|'+agent;
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)));
  const visitor=[...hash.slice(0,8)].map(b=>b.toString(16).padStart(2,'0')).join('');
  const cf=request.cf||{};
  const device=/ipad|tablet/i.test(agent)||(/android/i.test(agent)&&!/mobile/i.test(agent))?'Tablet':/mobi|iphone|android/i.test(agent)?'Phone':'Computer';
  await db.prepare(`INSERT INTO visits(ts,day,visitor,event,comic,issue,country,region,city,lat,lon,source,device)
    SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13 WHERE (SELECT COUNT(*) FROM visits WHERE day=?2 AND visitor=?3)<${MAX_PER_DAY}`)
    .bind(now,day,visitor,body.issue?'read':'view',body.comic,body.issue,text(cf.country,2),text(cf.region,80),text(cf.city,80),
      round(cf.latitude),round(cf.longitude),body.source,device).run();
}

export async function onRequestPost({request,env}){
  if(!env.DB||BOT.test(request.headers.get('user-agent')||'bot'))return done();
  const origin=request.headers.get('origin');
  if(origin!==new URL(request.url).origin)return done();
  let body;
  try{const raw=await request.text();if(raw.length>500)return done();body=JSON.parse(raw)}catch(e){return done()}
  if(!body||!/^[a-z0-9-]{1,40}$/.test(body.comic))return done();
  const issue=Number.isInteger(body.issue)&&body.issue>0&&body.issue<10000?body.issue:null;
  const source=typeof body.source==='string'&&/^[a-z0-9.-]{1,80}$/.test(body.source)?body.source:null;
  const clean={comic:body.comic,issue,source},now=Date.now();
  try{await save(env.DB,request,clean,now)}
  catch(e){
    if(!/no such table/i.test(String(e))){console.error(e);return done()}
    await env.DB.batch(TABLES.map(sql=>env.DB.prepare(sql)));
    await save(env.DB,request,clean,now);
  }
  return done();
}
