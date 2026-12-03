'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),F=require('./balance_probabilidades.cjs');
function engine(base,id){const P=F.PROFILES[id];assert(P);if(id==='A')return require(base);if(id==='H')return require('./cartera_adapter.cjs').makeEngine(base,'H');let src=fs.readFileSync(base,'utf8');function patch(a,b){assert.equal(src.split(a).length,2,'anchor '+a);src=src.replace(a,b);}
src=`const BF=require(${JSON.stringify(require.resolve('./balance_probabilidades.cjs'))}),BP=BF.PROFILES[${JSON.stringify(id)}];\n`+src;
patch('return {type,eventId,regionId:c.id,quote,demand,viability,p,missing,validation,policy:s.expansion.policy,conditions:',`const nearby=[c,...neighbors(c.id).map(i=>s.cells[i])].reduce((n,r)=>n+r.structures.filter(e=>e.typeId===type&&['building','operational'].includes(e.status)).length,0);const blocked=['drought','flood','landslide','storm','wildfire'].some(id=>eventActive(s,id,c.id,s.turn));const connected=s.edges.some(e=>e.active&&(e.a===c.id||e.b===c.id));const effective=BF.proposal(p,catalog[eventId].base,nearby,BP,blocked,connected);return {type,eventId,regionId:c.id,quote,demand,viability,p:effective,missing,validation,policy:s.expansion.policy,conditions:`);
patch('s.turn%MIGRATION_RULES.autoInterval!==0','s.turn%(BP.cadence??MIGRATION_RULES.autoInterval)!==0');
patch('const p=probability(id,{...context,cooldownActive:context.cooldownActive||!!eventActive(s,id,c.id,t)||(s.eventState.cooldowns[id+\':\'+c.id]??0)>=t});',`const p=BF.eventRisk(probability(id,{...context,cooldownActive:context.cooldownActive||!!eventActive(s,id,c.id,t)||(s.eventState.cooldowns[id+':'+c.id]??0)>=t}),id,BP);`);
patch('return {road,factors,risk,duration:R.baseDuration','return {road,factors,risk:BF.travelRisk(risk,BP),duration:R.baseDuration');
patch('const hazard=s.migration?clamp(baseHazard*mortalityMultiplier(s)+sanitation,0,1):baseHazard;',`const works=s.queue.filter(q=>q.origin==='auto'&&q.id===c.id).length;const extra=BF.workHazard(old,works,c.biomeId==='mountain'||c.flood>0||c.lake,BP)+BF.scarcityHazard(parts,BP);const hazard=s.migration?clamp(baseHazard*mortalityMultiplier(s)+sanitation+extra,0,1):baseHazard;`);
// Record lab-only factor in diagnostics, keeping actual mortality in canonical demography.
patch('c.diagnostic.riskParts=parts;', 'c.diagnostic.riskParts={...parts,labExtra:extra};');
const m=new Module(base+'.xlv-'+id,module);m._compile(src,base+'.xlv-'+id);return m.exports;}
module.exports={engine};
