// The season library and full-screen reader, shared by every Radken comic.
// Load it after the title's own issues.js.
const series=window.RADKEN_COMICS[0],issues=series.issues,seasons=series.seasons;
const pageSrc=(issue,n)=>'../'+series.art+issueNo(issue)+'/page-'+String(n+1).padStart(2,'0')+'.webp';
const coverSrc=issue=>'../'+series.art+issueNo(issue)+'/cover.webp';
const $=id=>document.getElementById(id);
const grid=$('issueGrid'),reader=$('reader'),stage=$('readerStage'),title=$('readerTitle');
const pageLabel=$('pageLabel'),prev=$('prev'),next=$('next'),share=$('share');
const issueLinks=new Map(),issueNotes=new Map();
let current=null,page=0,resumeAt=0;
const issueNo=issue=>String(issue.number).padStart(3,'0');
const after=issue=>issues.find(i=>i.number===issue.number+1&&i.pages);
function make(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el}

// Reading progress stays in this browser. The site works the same if storage is blocked.
let progress={read:[],last:null};
try{const saved=JSON.parse(localStorage.getItem(series.progressKey));if(saved&&Array.isArray(saved.read))progress=saved}catch(e){}
function saveProgress(){try{localStorage.setItem(series.progressKey,JSON.stringify(progress))}catch(e){}}
function showProgress(){
  for(const issue of issues){
    const note=issueNotes.get(issue.number),done=progress.read.includes(issue.number);
    note.textContent='Issue '+issue.number+(!issue.pages?', coming soon':done?', read':'');
    note.className=done?'done':'';
  }
  const start=$('startLink');
  let issue=progress.last&&issues.find(i=>i.number===progress.last.issue),at=issue?progress.last.page:0;
  if(issue&&at>=issue.pages-1){issue=after(issue);at=0}
  if(issue){
    start.href='#issue-'+issue.number;resumeLink.page=at;
    start.textContent='Continue: '+issue.title;
  }
}
const resumeLink={page:0};

function cover(issue){
  const box=make('div','cover');
  if(!issue.pages){box.textContent='Issue '+issue.number;return box}
  const img=make('img');img.alt='';img.loading='lazy';img.width=400;img.height=600;
  // cover.webp is the small version. Without it, use the full first page.
  img.src=coverSrc(issue);
  img.addEventListener('error',()=>{
    if(img.src.endsWith('cover.webp'))img.src=pageSrc(issue,0);else box.replaceChildren('Issue '+issue.number);
  });
  box.append(img);return box;
}
for(const number of [...new Set(issues.map(i=>i.season))]){
  const block=make('div','season'),shelf=make('div','shelf');block.id='season-'+number;
  block.append(make('h3',null,'Season '+number),make('p',null,seasons[number]||''),shelf);
  for(const issue of issues.filter(i=>i.season===number)){
    const card=make('article','issue'),link=make('a'),note=make('p');
    link.href='#issue-'+issue.number;
    link.setAttribute('aria-label',(issue.pages?'Read':'Preview')+' issue '+issueNo(issue)+': '+issue.title);
    link.append(cover(issue),make('h4',null,issue.title),note);
    issueLinks.set(issue.number,link);issueNotes.set(issue.number,note);
    card.append(link);shelf.append(card);
  }
  grid.append(block);
  const jump=make('a','button plain','Season '+number);jump.href='#season-'+number;$('seasonNav').append(jump);
}
const newest=issues.filter(i=>i.pages).pop();
$('latestLink').href='#issue-'+newest.number;$('latestLink').textContent='Read the latest: '+newest.title;
$('startLink').addEventListener('click',()=>{resumeAt=resumeLink.page});
showProgress();

function openIssue(issue){
  current=issue;page=Math.min(resumeAt,Math.max(0,issue.pages-1));resumeAt=0;
  reader.hidden=false;document.body.classList.add('reading');
  for(const id of ['top','main','foot'])$(id).inert=true;
  title.textContent='Issue '+issueNo(issue)+': '+issue.title;
  renderPage();title.focus({preventScroll:true});
}
function renderPage(){
  stage.classList.remove('zoom');stage.replaceChildren();stage.scrollTop=0;
  const pages=current.pages,follow=after(current),last=page>=pages-1;
  if(!pages){
    stage.append(make('p',null,'This issue is not online yet.'));pageLabel.textContent='Coming soon';
  }else{
    const img=make('img');
    img.alt='Issue '+issueNo(current)+': '+current.title+', page '+(page+1);
    img.width=1050;img.height=1575;img.draggable=false;
    img.addEventListener('error',()=>{if(img.parentElement===stage)stage.replaceChildren(make('p',null,'This page did not load. Check your connection, then reload.'))},{once:true});
    stage.append(img);img.src=pageSrc(current,page);
    pageLabel.textContent='Page '+(page+1)+' of '+pages;
    // Fetch the following page early so turning feels instant.
    const ahead=last?follow&&pageSrc(follow,0):pageSrc(current,page+1);
    if(ahead)make('img').src=ahead;
    progress.last={issue:current.number,page};
    if(last&&!progress.read.includes(current.number))progress.read.push(current.number);
    saveProgress();showProgress();
  }
  prev.disabled=page===0;
  next.disabled=last&&!follow;
  next.textContent=last&&follow?'Next: '+follow.title:'Next';
}
function hideReader(restoreFocus=false){
  const link=current&&issueLinks.get(current.number);
  reader.hidden=true;current=null;stage.replaceChildren();document.body.classList.remove('reading');
  for(const id of ['top','main','foot'])$(id).inert=false;
  if(restoreFocus&&link)link.focus();
}
function route(){
  // The home page's Continue button lands here, on the page where the reader stopped.
  if(location.hash==='#continue'){resumeAt=resumeLink.page;history.replaceState(null,'',$('startLink').href)}
  const match=/^#issue-(\d+)$/.exec(location.hash);
  const issue=match&&issues.find(i=>i.number===Number(match[1]));
  if(issue)openIssue(issue);else if(current)hideReader();
}
prev.addEventListener('click',()=>{if(page>0){page--;renderPage()}});
next.addEventListener('click',()=>{
  if(!current)return;
  if(page<current.pages-1){page++;renderPage()}
  else if(after(current))location.hash='#issue-'+after(current).number;
});
$('closeReader').addEventListener('click',()=>{history.replaceState(null,'','#issues');hideReader(true)});
share.addEventListener('click',async()=>{
  const url=location.href.split(/[?#]/)[0]+'#issue-'+current.number,text=series.name+': '+current.title;
  try{
    if(navigator.share)await navigator.share({title:text,url});
    else{await navigator.clipboard.writeText(url);share.textContent='Link copied';setTimeout(()=>{share.textContent='Share'},2000)}
  }catch(e){if(e.name!=='AbortError')prompt('Copy this link:',url)}
});
// Tap or click a page to enlarge it. Swipe to turn.
let touch=null,swiped=false;
stage.addEventListener('click',event=>{if(event.target.tagName==='IMG'&&!swiped)stage.classList.toggle('zoom');swiped=false});
stage.addEventListener('touchstart',event=>{
  swiped=false;
  const pinched=window.visualViewport&&window.visualViewport.scale>1.05;
  touch=event.touches.length===1&&!pinched&&!stage.classList.contains('zoom')?event.touches[0]:null;
},{passive:true});
stage.addEventListener('touchend',event=>{
  if(!touch)return;
  const dx=event.changedTouches[0].clientX-touch.clientX,dy=event.changedTouches[0].clientY-touch.clientY;touch=null;
  if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;
  swiped=true;(dx<0?next:prev).click();
});
document.addEventListener('keydown',event=>{
  if(reader.hidden||!current||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key==='ArrowLeft'&&!prev.disabled){event.preventDefault();prev.click()}
  if(event.key==='ArrowRight'&&!next.disabled){event.preventDefault();next.click()}
  if(event.key==='Escape')$('closeReader').click();
});
window.addEventListener('hashchange',route);route();
