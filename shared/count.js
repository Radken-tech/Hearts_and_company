// Counts visits for the private dashboard at /stats/. Load it last on every public page.
// Sends only: which comic, which issue, and the site the reader came from.
(function(){
  if(!/^(radken-comics\.pages\.dev|localhost|127\.0\.0\.1)$/.test(location.hostname))return;
  try{if(localStorage.getItem('radken-dont-count'))return}catch(e){}
  const comic=(window.RADKEN_COMICS||[]).find(s=>location.pathname.startsWith('/'+s.slug+'/'));
  const name=comic?comic.slug:'home',opened=new Set();
  let source=null;
  try{const h=new URL(document.referrer).hostname;if(h!==location.hostname)source=h}catch(e){}
  function send(issue){
    fetch('/api/hit',{method:'POST',keepalive:true,body:JSON.stringify({comic:name,issue,source})}).catch(()=>{});
  }
  function issueOpened(){
    const m=/^#issue-(\d+)$/.exec(location.hash),n=m&&Number(m[1]);
    if(!comic||!n||opened.has(n)||!comic.issues.some(i=>i.number===n&&i.pages))return;
    opened.add(n);send(n);
  }
  send(null);issueOpened();
  addEventListener('hashchange',issueOpened);
})();
