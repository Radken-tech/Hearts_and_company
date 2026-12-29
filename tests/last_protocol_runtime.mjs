/*
 * Dependency-free JS state/HTTP check against the same index the browser opens.
 * Run while serving site: node tests/reader_runtime.mjs http://127.0.0.1:8000/
 * This checks routing and assets, not browser layout or painting.
 */
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const root=process.argv[2]||".";
const html=await readFile(root+"/last-protocol/index.html","utf8");
const data=await readFile(root+"/last-protocol/issues.js","utf8");
const script=await readFile(root+"/shared/reader.js","utf8");
assert(html.includes('src="../shared/reader.js"'));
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
const ctx={location,document,window,history};
vm.createContext(ctx);vm.runInContext(data,ctx);vm.runInContext(script,ctx);
assert.equal(ids.issueGrid.children.length,1);
assert.equal(ids.issueGrid.children[0].children[2].children.length,10);
assert.equal(ids.readerTitle.textContent,"Issue 001: Just Another Monday");
assert.equal(ids.prev.disabled,true);
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/001/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Missing Shipment");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 002: The Missing Shipment");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/002/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: Access Denied");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 003: Access Denied");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/003/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Silent Resignation");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 004: The Silent Resignation");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/004/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: An Unexpected Package");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 005: An Unexpected Package");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/005/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Journalist");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 006: The Journalist");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/006/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: Someone Knows");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 007: Someone Knows");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/007/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: Across the Border");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 008: Across the Border");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/008/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Man Behind the Screen");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 009: The Man Behind the Screen");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/009/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.textContent,"Next: The Last Protocol");
ids.next.click();on.hashchange();
assert.equal(ids.readerTitle.textContent,"Issue 010: The Last Protocol");
for(let n=1;n<=16;n++){
  assert.equal(ids.pageLabel.textContent,`Page ${n} of 16`);
  const path=ids.readerStage.children[0].src;
  assert.equal(path,`../last-protocol/issues/010/page-${String(n).padStart(2,"0")}.webp`);
  const bytes=await readFile(root+"/"+path.slice(3));
  assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  if(n<16)ids.next.click();
}
assert.equal(ids.next.disabled,true);
on.keydown({key:"ArrowLeft",target:ids.readerTitle,preventDefault(){}});
assert.equal(ids.pageLabel.textContent,"Page 15 of 16");
on.keydown({key:"Escape",target:ids.readerTitle});
assert.equal(ids.reader.hidden,true);
location.hash="#issue-1";on.hashchange();
assert.equal(ids.pageLabel.textContent,"Page 1 of 16");
assert.equal(ctx.window.RADKEN_COMICS[0].progressKey,"last-protocol-progress");
console.log("Last Protocol: 160 pages, covers first, issue transition, navigation, close, deep link, no unfinished issue.");
