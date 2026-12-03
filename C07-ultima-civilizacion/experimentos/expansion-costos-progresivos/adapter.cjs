'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module');
const F=require('./formulas.cjs');
function makeEngine(basePath,id){
 const p=F.PROFILES[id];assert(p,'unknown profile');if(id==='A')return require(basePath);
 let src=fs.readFileSync(basePath,'utf8');function patch(a,b){assert.equal(src.split(a).length,2,'patch anchor '+a);src=src.replace(a,b);}
 src=`const XL=require(${JSON.stringify(require.resolve('./formulas.cjs'))}),P=XL.PROFILES[${JSON.stringify(id)}];
function labRegion(s,type,id){return type==='road'?s.cells[s.edges.find(e=>e.id===id)?.a]:s.cells[id];}
function labUnits(s,type,tier){return s.entityMode&&type!=='road'?structurePrototype(type,tier).units:1;}
function labRemote(s,c){return !!(c&&(c.biomeId==='mountain'||(c.lake&&c.lakeVolume>0)||!s.edges.some(e=>e.active&&(e.a===c.id||e.b===c.id))));}
function labPrior(s,c){return (c?.structures??[]).filter(e=>['building','operational'].includes(e.status)).reduce((n,e)=>n+STRUCTURE_SCALE[e.sizeTier].units,0)+s.edges.filter(e=>e.a===c?.id&&(e.active||s.queue.some(q=>q.type==='road'&&q.id===e.id))).length;}
`+src;
 patch("return {cost:Math.ceil(b.cost*multiplier*units),time:b.time+(type==='road'&&multiplier>2.2?1:0)+units-1};",`return XL.quote(P,{baseCost:Math.ceil(b.cost*multiplier*units),baseTime:b.time+(type==='road'&&multiplier>2.2?1:0)+units-1,units,remote:labRemote(s,labRegion(s,type,id)),priorUnits:labPrior(s,labRegion(s,type,id))});`);
 if(!p.progressive){patch("if(s.funds<b.cost)throw Error('Fondos insuficientes');return b;", "if(s.funds<b.cost)throw Error('Fondos insuficientes');if((labRegion(s,type,id)?.ore??0)+1e-9<b.ore)throw Error('Mineral de construcción insuficiente');return b;");patch('s.funds=round(s.funds-b.cost);s.spent=1;', 's.funds=round(s.funds-b.cost);labRegion(s,type,id).ore-=b.ore;s.labOre=(s.labOre??0)+b.ore;s.spent=1;');}
 patch('s.queue.push({type,id,left:b.time,total:b.time,','s.queue.push({type,id,left:b.time,total:b.time,labCrew:b.crew,labOre:b.ore,labCommitted:b.cost,');
 patch('for(const k of LABOR.priority){assigned[k]=Math.min(remaining,demands[k]);remaining-=assigned[k];coverage[k]=demands[k]?assigned[k]/demands[k]:0;}',`const priorities=[...LABOR.priority];if(c.labConstructionDemand){demands.construction=c.labConstructionDemand;priorities.splice(2,0,'construction');}for(const k of priorities){assigned[k]=Math.min(remaining,demands[k]);remaining-=assigned[k];coverage[k]=demands[k]?assigned[k]/demands[k]:0;}`);
 patch('if(s.laborMode)c.labor=allocateLabor(c);','if(s.laborMode){c.labConstructionDemand=s.queue.filter(q=>labRegion(s,q.type,q.id)?.id===c.id).reduce((n,q)=>n+q.labCrew,0);c.labor=allocateLabor(c);delete c.labConstructionDemand;s.labWorkerCycles=(s.labWorkerCycles??0)+(c.labor.assigned.construction??0);}');
 patch('for(const q of s.queue){q.left--;if(q.left===0)',`const crew=Object.fromEntries(s.cells.map(c=>[c.id,c.labor.assigned.construction??0]));for(const q of s.queue){const region=labRegion(s,q.type,q.id),assigned=Math.min(crew[region.id],q.labCrew);crew[region.id]-=assigned;if(!region.pop){if(q.entityId)completeStructure(s,q);q.left=0;s.labAbandoned=(s.labAbandoned??0)+1;continue;}const a=XL.advance({left:q.left,total:q.total,crew:q.labCrew,assigned,oreTotal:q.labOre,stock:region.ore,progressive:P.progressive});region.ore-=a.ore;s.labOre=(s.labOre??0)+a.ore;s.labAccrued=(s.labAccrued??0)+q.labCommitted*a.progress/q.total;if(a.progress<1-1e-9)s.labDelayed=(s.labDelayed??0)+1;q.left=a.left;if(q.left<1e-9)q.left=0;if(q.left===0)`);
 // Pay upkeep after income is available, before later research and auto orders. No separate wear or debt.
 patch('s.queue=s.queue.filter(q=>q.left>0);for(const c of s.cells)c.value=value(c,s);','s.queue=s.queue.filter(q=>q.left>0);const operating=s.cells.reduce((n,c)=>n+c.structures.filter(e=>e.status===\'operational\').reduce((a,e)=>a+STRUCTURE_SCALE[e.sizeTier].units,0),0);const u=XL.upkeep(P,{units:operating,available:s.funds});s.funds=round(s.funds-u.paid);s.labUpkeep=(s.labUpkeep??0)+u.paid;s.labUnpaid=(s.labUnpaid??0)+u.unpaid;for(const c of s.cells)c.value=value(c,s);');
 const filename=basePath+'.xl-'+id,m=new Module(filename,module);m._compile(src,filename);return m.exports;
}
module.exports={makeEngine};
