// Checks that every comic's issues.js matches the art on disk. Run: node tests/check_issues.mjs
import assert from "node:assert/strict";
import vm from "node:vm";
import {existsSync,readFileSync,readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("..",import.meta.url));
const home=readFileSync(root+"index.html","utf8");
for(const [,file] of home.matchAll(/<script src="([^"]+\/issues\.js)">/g)){
  const window={};vm.runInNewContext(readFileSync(root+file,"utf8"),{window});
  const [series]=window.RADKEN_COMICS;
  assert(existsSync(root+series.slug+"/index.html"),series.slug+" needs its own page");
  series.issues.forEach((issue,i)=>{
    assert.equal(issue.number,i+1,series.name+": issue numbers must run in order");
    assert(series.seasons[issue.season],"season "+issue.season+" needs a summary");
    if(!issue.pages)return;
    const dir=root+series.art+String(issue.number).padStart(3,"0")+"/";
    const pages=readdirSync(dir).filter(f=>f.startsWith("page-"));
    assert.equal(pages.length,issue.pages,`${dir} has ${pages.length} pages, issues.js says ${issue.pages}`);
    for(let n=1;n<=issue.pages;n++)
      assert.equal(readFileSync(dir+`page-${String(n).padStart(2,"0")}.webp`).subarray(8,12).toString(),"WEBP");
    assert(existsSync(dir+"cover.webp"),dir+" needs cover.webp: run tools/make_covers.py");
  });
  console.log(`${series.name}: ${series.issues.length} issues OK`);
}
