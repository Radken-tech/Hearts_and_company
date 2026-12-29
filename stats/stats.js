// The private visitor dashboard. Numbers come from /api/stats, which checks the key.
const $=id=>document.getElementById(id),KEY='radken-stats-key',SKIP='radken-dont-count';
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n};
const svg=(tag,attrs,...kids)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)n.setAttribute(k,attrs[k]);n.append(...kids);return n};
const num=n=>Number(n).toLocaleString('en');
const people=n=>num(n)+(n===1?' visitor':' visitors');
const names=new Intl.DisplayNames(['en'],{type:'region'});
function country(code){if(!code||code==='XX')return'Country not known';if(code==='T1')return'Tor network';try{return names.of(code)}catch(e){return code}}
const city=r=>r.city||'City not known';
const place=r=>r.city?r.city+', '+country(r.country):country(r.country);
const comics=window.RADKEN_COMICS;
function opened(r){
  if(r.comic==='home')return'Home page';
  const s=comics.find(c=>c.slug===r.comic),name=s?s.name:r.comic;
  if(!r.issue)return name;
  const i=s&&s.issues.find(x=>x.number===r.issue);
  return name+' '+r.issue+(i?': '+i.title:'');
}
const SOURCES=[[/instagram/,'Instagram'],[/facebook|fb\./,'Facebook'],[/whatsapp|wa\.me/,'WhatsApp'],[/google/,'Google'],[/bing/,'Bing'],[/linkedin|lnkd/,'LinkedIn'],[/^t\.co$|twitter|^x\.com/,'X'],[/tiktok/,'TikTok'],[/^radken\.pages\.dev$|^radken-tech\.github/,'Radken website'],[/^hearts-and-company/,'Old comic link']];
const source=s=>!s?'Direct or shared link':(SOURCES.find(([r])=>r.test(s))||[0,s])[1];
function merge(rows,label){const m=new Map();for(const r of rows){const k=label(r);m.set(k,(m.get(k)||0)+r.visitors)}return[...m].sort((a,b)=>b[1]-a[1])}

const RANGES=[[1,'Today'],[7,'7 days'],[30,'30 days'],[90,'90 days'],[0,'All']];
// Map areas as [west, north, width, height] in map units (degrees).
const VIEWS={'World':[0,8,360,140],'Africa':[160,52,76,74],'East Africa':[207,83,16,20]};
let days=30,view=null,data=null,key=store.get(KEY);

function choices(box,items,current,pick){box.replaceChildren(...items.map(([v,t])=>{const b=el('button',{type:'button',textContent:t,onclick:()=>pick(v)});b.setAttribute('aria-pressed',v===current);return b}))}
function bars(id,rows){
  if(!rows.length)return $(id).replaceChildren(el('p',{className:'none',textContent:'Nothing in this period yet.'}));
  const max=Math.max(...rows.map(r=>r[1])),shown=rows.slice(0,8);
  if(rows.length>8)shown.push(['Everywhere else',rows.slice(8).reduce((a,r)=>a+r[1],0)]);
  $(id).replaceChildren(el('ul',{className:'bars'},...shown.map(([t,n])=>{const i=el('i');i.style.setProperty('--w',Math.min(100,n/max*100)+'%');return el('li',{},el('span',{textContent:t}),el('b',{textContent:num(n)}),i)})));
}
function tip(node,title,line){
  const show=e=>{const t=$('tip');t.replaceChildren(el('b',{textContent:title}),line);t.hidden=false;
    t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,e.clientX+14))+'px';t.style.top=Math.max(8,e.clientY-t.offsetHeight-12)+'px'};
  node.addEventListener('pointermove',show);node.addEventListener('pointerdown',show);node.addEventListener('pointerleave',()=>{$('tip').hidden=true});
}
function drawMap(){
  const spots=data.cities.filter(c=>c.lat!==null&&c.lon!==null).map(c=>({...c,x:c.lon+180,y:90-c.lat}));
  const inside=v=>spots.length&&spots.every(s=>s.x>=v[0]&&s.x<=v[0]+v[2]&&s.y>=v[1]&&s.y<=v[1]+v[3]);
  const now=view||(inside(VIEWS['East Africa'])?'East Africa':inside(VIEWS.Africa)?'Africa':'World'),v=VIEWS[now],m=$('map');
  choices($('views'),Object.keys(VIEWS).map(k=>[k,k]),now,k=>{view=k;drawMap()});
  m.setAttribute('viewBox',v.join(' '));
  if(!m.querySelector('.land'))m.append(svg('path',{class:'land',d:RADKEN_MAP.land}),svg('path',{class:'borders',d:RADKEN_MAP.borders}),svg('g',{class:'spots'}));
  // Circle size is in screen pixels, whatever the zoom.
  const unit=1/Math.min(m.clientWidth/v[2],m.clientHeight/v[3]),max=Math.max(1,...spots.map(s=>s.visitors));
  m.querySelector('.spots').replaceChildren(...spots.sort((a,b)=>b.visitors-a.visitors).map(s=>{
    const c=svg('circle',{cx:s.x,cy:s.y,r:(5+17*Math.sqrt(s.visitors/max))*unit});tip(c,place(s),people(s.visitors));return c}));
  const lost=data.totals.visitors-spots.reduce((a,s)=>a+s.visitors,0);
  $('mapNote').textContent=spots.length?'Bigger circles mean more visitors. Tap or point at one for its name.'+(lost>0?' '+people(lost)+' could not be placed on the map.':''):'No visitors to place on the map in this period yet.';
}
function drawDays(){
  const box=$('days'),W=box.clientWidth,H=220,L=36,B=26,T=10,got=new Map(data.days.map(d=>[d.day,d.visitors]));
  let list=[];
  for(let t=Date.parse(data.from);t<=Date.parse(data.today);t+=864e5){const d=new Date(t).toISOString().slice(0,10);list.push([d,got.get(d)||0])}
  const monthly=list.length>92,fmt=(d,o)=>new Date(d).toLocaleDateString('en-GB',{timeZone:'UTC',...o});
  if(monthly){const m=new Map();for(const[d,n]of list){const k=d.slice(0,7)+'-01';m.set(k,(m.get(k)||0)+n)}list=[...m]}
  $('daysTitle').textContent=monthly?'Visitors per month':'Visitors per day';
  const label=d=>fmt(d,monthly?{month:'short',year:'2-digit'}:{day:'numeric',month:'short'});
  const peak=Math.max(4,...list.map(d=>d[1])),p=10**Math.floor(Math.log10(peak/4)),step=Math.max(1,[1,2,5,10].map(x=>x*p).find(x=>x*4>=peak)),top=step*4;
  const y=n=>T+(H-B-T)*(1-n/top),slot=(W-L)/list.length,w=Math.min(28,Math.max(1,slot-2)),out=[];
  for(let i=0;i<=4;i++){const t=svg('text',{x:L-8,y:y(i*step)+4,'text-anchor':'end'});t.textContent=num(i*step);out.push(svg('line',{class:'grid',x1:L,x2:W,y1:y(i*step),y2:y(i*step)}),t)}
  const every=Math.ceil(list.length/Math.max(1,Math.floor((W-L)/70)));
  list.forEach(([d,n],i)=>{
    const x=L+slot*(i+.5),h=y(0)-y(n),r=Math.min(4,w/2,h),g=svg('g',{},svg('rect',{x:L+slot*i,y:T,width:slot,height:H-B-T,fill:'transparent'}));
    if(n)g.append(svg('path',{class:'bar',d:`M${x-w/2} ${y(0)}v${-(h-r)}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}v${h-r}z`}));
    tip(g,monthly?fmt(d,{month:'long',year:'numeric'}):fmt(d,{weekday:'long',day:'numeric',month:'long'}),people(n));out.push(g);
    if((list.length-1-i)%every===0){const end=i===list.length-1&&list.length>1,t=svg('text',{x:end?W:x,y:H-6,'text-anchor':end?'end':'middle'});t.textContent=label(d);out.push(t)}
  });
  box.replaceChildren(...out);
}
function draw(){
  const t=data.totals,tile=(n,s)=>el('div',{className:'card tile'},el('b',{textContent:num(n)}),el('span',{textContent:s}));
  choices($('ranges'),RANGES,days,d=>{days=d;load()});
  $('live').textContent=data.live?people(data.live)+' in the last 30 minutes':'';
  $('tiles').replaceChildren(tile(t.visitors,'Visitors'),tile(t.reads,'Issues opened'),tile(t.countries,t.countries===1?'Country':'Countries'),tile(t.cities,t.cities===1?'City':'Cities'));
  bars('countries',merge(data.countries,r=>country(r.country)));
  bars('cities',data.cities.map(r=>[r.city?place(r):city(r)+' ('+country(r.country)+')',r.visitors]));
  bars('issues',data.issues.slice(0,8).map(r=>[opened(r),r.reads]));
  bars('sources',merge(data.sources,r=>source(r.source)));
  bars('devices',data.devices.map(r=>[r.device,r.visitors]));
  const when=ts=>new Date(ts).toLocaleString('en-GB',{timeZone:'Africa/Dar_es_Salaam',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  $('recent').replaceChildren(...data.recent.map(r=>el('tr',{},el('td',{textContent:when(r.ts)}),el('td',{textContent:place(r)}),el('td',{textContent:opened(r)}),el('td',{className:'hide-small',textContent:r.device}))));
  drawMap();drawDays();
}
function ask(text){$('board').hidden=true;$('message').textContent='';$('login').hidden=false;if(text)$('loginText').textContent=text}
let asked=0;
async function load(){
  if(!key)return ask();
  const turn=++asked;let r,body;
  try{r=await fetch('/api/stats?days='+days,{headers:{authorization:'Bearer '+key}});body=await r.json()}
  catch(e){if(turn===asked)$('message').textContent='Could not load the numbers. Check your connection, then reload.';return}
  if(turn!==asked)return;
  if(r.status===401){key=null;store.set(KEY,null);return ask('That key did not work. Check it and try again.')}
  if(!r.ok){$('message').textContent='The visitor database is not answering. Try again in a few minutes.';return}
  store.set(KEY,key);$('login').hidden=true;
  if(store.get(SKIP)===null)store.set(SKIP,'1');
  $('skipMe').checked=!!store.get(SKIP);
  if(body.empty){$('message').textContent='No visits recorded yet. The first one will show here.';return}
  data=body;$('message').textContent=data.first?'Counting since '+new Date(data.first).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})+'. Updates every minute.':'No visits recorded yet.';
  if(!data.first)return;
  $('board').hidden=false;draw();
}
// The private link carries the key after #. Keep it in this browser and take it out of the address bar.
const link=/^#key=([\w-]+)$/.exec(location.hash);
if(link){key=link[1];history.replaceState(null,'',location.pathname)}
$('login').addEventListener('submit',e=>{e.preventDefault();key=$('key').value.trim();load()});
$('skipMe').addEventListener('change',e=>store.set(SKIP,e.target.checked?'1':''));
let wait;addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(()=>{if(data&&!$('board').hidden){drawMap();drawDays()}},150)});
setInterval(()=>{if(!document.hidden&&key)load()},60000);
load();
