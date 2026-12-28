/*
 * Dependency-free JS state/HTTP check against the same index the browser opens.
 * Run while serving site: node tests/reader_runtime.mjs http://127.0.0.1:8000/
 * This checks routing and assets, not browser layout or painting.
 */
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const input = process.argv[2] || "http://127.0.0.1:8000/";
const base = /^https?:/.test(input) ? new URL(input) : null;
const html = base ? await (await fetch(base)).text() : await readFile(input + "/index.html", "utf8");
const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
assert(script,"reader script");
const location = {hash:"#issue-1"};
const on = {};
let focused = null;
const ids = {};
class Element {
  constructor(tag) {
    this.tagName=tag.toUpperCase();
    this.children=[];this.attrs={};this.events={};this.textContent="";
    this.classList={contains:(c)=>this.className.split(/\s+/).includes(c),add:(c)=>{this.className+=" "+c},remove:(c)=>{this.className=this.className.split(/\s+/).filter(x=>x!==c).join(" ")}};
    this.className="";
  }
  append(...items){this.children.push(...items);for (const x of items) x.parentElement=this;}
  replaceChildren(...items){for(const x of this.children)x.parentElement=null;this.children=[];this.append(...items);}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,v){this.events[k]=v}
  get id(){return this._id}
  set id(v){this._id=v;ids[v]=this}
  focus(){focused=this}
  scrollIntoView(){}
  click(){this.events.click?.({target:this,preventDefault(){}})}
}
for (const id of ["issueGrid","reader","readerStage","readerTitle","pageLabel","prev","next","closeReader","share","seasonNav","startLink","latestLink","top","main","foot"]) ids[id]=new Element(id==="prev"||id==="next"?"button":"div");
ids.reader.hidden=true;
const document={body:new Element("body"),getElementById:(id)=>ids[id],createElement:(tag)=>new Element(tag),addEventListener:(k,f)=>{on[k]=f}};
const window={addEventListener:(k,f)=>{on[k]=f}};
const history={replaceState:(a,b,hash)=>{location.hash=hash}};
vm.runInNewContext(script,{location,document,window,history});
const links=ids.issueGrid.children.flatMap(season=>season.children[2].children).map(card=>card.children[0]);
assert.equal(ids.issueGrid.children.length,5);
assert.equal(links.length,60);
for(const [i,link] of links.entries()){
  const src=link.children[0].children[0].src;
  assert.equal(src,`comics/${String(i+1).padStart(3,"0")}/cover.webp`);
  if(base)assert.equal((await fetch(new URL(src,base))).status,200);
}
assert.equal(ids.readerTitle.textContent,"Issue 001: The Interview");
assert.equal(focused,ids.readerTitle);
for(let i=1;i<=4;i++){
  assert.equal(ids.pageLabel.textContent,`Page ${i} of 4`);
  const src=ids.readerStage.children[0].src;
  assert.equal(src,`comics/001/page-0${i}.webp`);
  if(base){
    const r=await fetch(new URL(src,base));
    assert.equal(r.status,200);
    assert.equal(r.headers.get("content-type"),"image/webp");
    assert(Buffer.from(await r.arrayBuffer()).subarray(8,12).equals(Buffer.from("WEBP")));
  } else assert((await readFile(input+"/"+src)).subarray(8,12).equals(Buffer.from("WEBP")));
  if(i<4)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Date Disaster");
on.keydown({key:"ArrowLeft",target:ids.readerTitle,preventDefault(){}});
assert.equal(ids.pageLabel.textContent,"Page 3 of 4");
on.keydown({key:"Escape",target:ids.readerTitle});
assert.equal(ids.reader.hidden,true);
assert.equal(focused,links[0]);
location.hash="#issue-50";
on.hashchange();
assert.match(ids.readerTitle.textContent,/Issue 050: Same Time Next Week/);
for(let i=1;i<=4;i++){
  assert.equal(ids.pageLabel.textContent,`Page ${i} of 4`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`comics/050/page-0${i}.webp`);
  if(base){
    const r=await fetch(new URL(path,base));
    assert.equal(r.status,200);
    assert.equal(r.headers.get("content-type"),"image/webp");
  }
  if(i<4)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Runaway Tent");
ids.next.click();
on.hashchange();
for(let n=51;n<=60;n++){
  assert.match(ids.readerTitle.textContent,new RegExp("Issue "+String(n).padStart(3,"0")));
  for(let i=1;i<=10;i++){
    assert.equal(ids.pageLabel.textContent,`Page ${i} of 10`);
    const path=ids.readerStage.children[0].src;
    assert.equal(path,`comics/${String(n).padStart(3,"0")}/page-${String(i).padStart(2,"0")}.webp`);
    const bytes=base?Buffer.from(await (await fetch(new URL(path,base))).arrayBuffer()):await readFile(input+"/"+path);
    assert(bytes.subarray(8,12).equals(Buffer.from("WEBP")));
    if(i<10)ids.next.click();
  }
  if(n<60){ids.next.click();on.hashchange();}
}
assert.equal(ids.next.disabled,true);
location.hash="#issue-1";on.hashchange();
assert.equal(ids.pageLabel.textContent,"Page 1 of 4");
console.log("Passed catalog, actual WebP files, keyboard, page changes, focus restore, deep links and preview routing.");
