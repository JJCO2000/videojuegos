'use strict';
// CE04.01: metadata census, explicit source anchors and ordered orchestration.
// This is structural evidence; causal perturbation and Worker protocol are later gates.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),m=require('./motor.cjs');
const root=path.join(__dirname,'..'),src=path.join(root,'src'),dist=path.join(root,'dist');
const spec=require('../experimentos/expansion-costos-progresivos/sistemas_ce04.json'),r=m.registrySnapshot();
const keys=x=>Object.keys(x).sort(),eq=(a,b,msg)=>assert.deepEqual(a,b,msg);
eq(keys(spec.cards),keys(r.systems),'all 31 canonical systems, no invented system');
assert.equal(keys(spec.cards).length,31);
const read=file=>fs.readFileSync(path.join(src,file),'utf8');
const sources=Object.fromEntries(Object.entries(r.systems).map(([id,file])=>[id,read(file)]));
let entryPoints=0,anchorChecks=0,orderedSteps=0;
for(const [id,c] of Object.entries(spec.cards)){
 assert.equal(c.id,id);assert.equal(c.source,r.systems[id]);assert(c.notes&&c.inputs.length&&c.outputs.length&&c.phases.length&&c.entryPoints.length);
 assert(['simulation','definition','calculation','readOnly','orchestration','authority','presentation'].includes(c.authority));
 for(const fn of c.entryPoints){const anchor=id==='worker'?fn:'function '+fn+'(';assert(sources[id].includes(anchor),id+' '+anchor);entryPoints++;}
}
assert.equal(Object.values(spec.cards).filter(c=>c.authority==='authority').length,1);
assert.equal(spec.cards.worker.authority,'authority');assert.equal(spec.cards.renderer.authority,'presentation');
assert(sources.worker.includes('let state=null, ratings=[]'));assert(!sources.renderer.includes('newWorld('),'no duplicate live initialization in renderer');
assert(!sources.renderer.includes('cycle(s)'),'no independent renderer cycle');
function body(source,fn){const i=source.indexOf('function '+fn+'(');assert(i>=0,fn);const end=source.indexOf('\nfunction ',i+1);return source.slice(i,end<0?undefined:end);}
for(const [id,flow] of Object.entries(spec.flow)){
 const text=body(read(flow.source),flow.fn);let at=0;
 for(const anchor of flow.steps){const i=text.indexOf(anchor,at);assert(i>=0,id+' order '+anchor);at=i+anchor.length;orderedSteps++;}
}
const unique=new Set(),covered=new Set();
for(const x of spec.links){
 assert(spec.cards[x.from]&&spec.cards[x.to]&&x.from!==x.to&&x.field&&x.latency);
 const id=[x.from,x.to,x.field].join('|');assert(!unique.has(id),'duplicate link '+id);unique.add(id);
 assert(sources[x.from].includes(x.producerAnchor),id+' producer '+x.producerAnchor);
 assert(sources[x.to].includes(x.consumerAnchor),id+' consumer '+x.consumerAnchor);
 covered.add(x.from);covered.add(x.to);anchorChecks+=2;
}
eq([...covered].sort(),keys(r.systems),'all systems participate in declared integration');
assert(spec.links.some(x=>x.from==='production'&&x.to==='materials'&&x.latency==='previousCycleWater'));
assert(spec.links.some(x=>x.from==='trade'&&x.to==='materials'&&x.latency==='nextCycleUse'));
const manifest={...spec,verified:{systems:keys(spec.cards).length,entryPoints,links:unique.size,anchorChecks,orderedSteps,coveredSystems:covered.size}};
fs.writeFileSync(path.join(dist,'ce04_system_inventory.json'),JSON.stringify(manifest,null,2));
eq(JSON.parse(fs.readFileSync(path.join(dist,'ce04_system_inventory.json'),'utf8')),manifest,'manifest roundtrip');
console.log(JSON.stringify({ce04SystemInventory:manifest.verified,scope:spec.scope,openReview:spec.openReview}));
