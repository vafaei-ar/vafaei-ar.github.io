"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const text=file=>fs.readFileSync(path.join(root,file),"utf8");
const html=text("index.html");
const data=JSON.parse(text("assets/research-results.json"));
const embedded = html.match(/<script id="aggregates" type="application\/json">([\s\S]*?)<\/script>/);
assert.deepEqual(JSON.parse(embedded[1]), data, "Offline chart data differs from the reference");
for (const page of fs.readdirSync(root).filter(name => name.endsWith(".html") && name !== "shows.html")) {
  const content = text(page);
  for (const [, link] of content.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^[a-z]+:/i.test(link)) continue;
    const [resource, anchor] = link.split("#");
    const file = resource.split("?")[0] || page;
    assert.ok(fs.existsSync(path.join(root, file)), page + " missing " + link);
    if (anchor) assert.ok(text(file).includes('id="' + anchor + '"'), page + " broken " + link);
  }
}
const js=text("assets/research.js");
const css=text("assets/showcase.css");
const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
assert.equal(ids.length,new Set(ids).size,"Duplicate HTML ids");
for(const [,target] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(target),"Broken anchor #"+target);
for(const file of ["profile-image.jpg","assets/research-results.json","assets/research.js","assets/showcase.css"]){
  assert.ok(fs.existsSync(path.join(root,file)),"Missing site asset: "+file);
}
assert.match(html,/Research in focus/);
assert.match(html,/data-demo-case="routine"/);
assert.match(html,/data-demo-case="followup"/);
assert.match(html,/data-demo-case="warning"/);
assert.match(html,/The Lancet Digital Health/);
assert.match(html,/Journal of the American Heart Association/);
assert.match(html,/Scientific Reports/);
assert.match(html,/Nature Communications/);
assert.match(html,/flash-fig2a-microscopy\.png/);
assert.match(html,/vera-setup\.png/);
assert.match(html,/vera-conversation\.png/);
assert.match(html,/Creative Commons|CC BY 4\.0/);
assert.match(html,/fictional inputs/);
const authenticAssets=[
  "assets/media/flash-fig2-original.png",
  "assets/media/flash-fig2a-microscopy.png",
  "assets/media/vera-setup.png",
  "assets/media/vera-conversation.png"
];
const pngSignature=Buffer.from([137,80,78,71,13,10,26,10]);
for(const rel of authenticAssets){
  const full=path.join(root,rel);
  assert.ok(fs.existsSync(full),"Missing authentic research image: "+rel);
  const bytes=fs.readFileSync(full);
  assert.ok(bytes.length>12000,"Research image suspiciously small: "+rel);
  assert.ok(bytes.subarray(0,8).equals(pngSignature),"Not a valid PNG signature: "+rel);
}

assert.ok(!html.includes("ai-sonar-economic-model"),"Private repo must not be linked");
assert.equal(data.studies.sustainable_ai.fold_lower_modeled_co2eq,147);
assert.equal(data.studies.stroke_carbon_2026.reported_relative_reduction_percent,54.75);
assert.equal(data.studies.stroke_carbon_2026.ideal_scenario_co2eq_tonnes_per_year,16375.09);
assert.equal(data.studies.stroke_carbon_2026.cleaner_grid_relocated_co2eq_tonnes_per_year,7408.68);
assert.equal(data.studies.pympute.metrics.length,11);
assert.equal(Math.min(...data.studies.pympute.metrics.map(x=>x.mape)),2.04);
assert.equal(Math.min(...data.studies.pympute.metrics.map(x=>x.rmse)),0.0025);
const p=data.studies.pathomics;
assert.equal(p.glomeruli+p.tubules+p.arteries,p.instances);
const e=data.studies.ecg_ehr;
assert.equal(e.patients,189);
assert.equal(e.paf_cases,49);
assert.equal(e.reported_auroc,0.65);
assert.match(js,/NOT the clinical flagging engine/);
assert.equal((css.match(/\{/g)||[]).length,(css.match(/\}/g)||[]).length,"Unbalanced CSS braces");
console.log("Site references, anchors, and scientific aggregate values: OK");
