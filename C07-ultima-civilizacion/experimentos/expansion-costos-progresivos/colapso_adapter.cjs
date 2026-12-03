'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),F=require('./colapso_formulas.cjs');
function engine(base,id){const P=F.P[id];assert(P);if(id==='A')return require(base);let src=fs.readFileSync(base,'utf8');function patch(a,b){assert.equal(src.split(a).length,2,'anchor '+a);src=src.replace(a,b);}
src=`const CF=require(${JSON.stringify(require.resolve('./colapso_formulas.cjs'))}),CP=CF.P[${JSON.stringify(id)}];\n`+src;
patch('const damage=infrastructureDamage(s.turn,c.scarcity,c.conflict,c.flood,techValue(s,\'resilience\',1));',`const damage=CF.wear(infrastructureDamage(s.turn,c.scarcity,c.conflict,c.flood,techValue(s,'resilience',1)),CP);`);
patch('p=expansionProbability(eventId,ctx,demand,viability,missing.length,s.expansion.policy);','p=CF.chance(expansionProbability(eventId,ctx,demand,viability,missing.length,s.expansion.policy),CP);');
patch('const p=probability(id,{...context,cooldownActive:context.cooldownActive||!!eventActive(s,id,c.id,t)||(s.eventState.cooldowns[id+\':\'+c.id]??0)>=t});',`const p=CF.eventRisk(probability(id,{...context,cooldownActive:context.cooldownActive||!!eventActive(s,id,c.id,t)||(s.eventState.cooldowns[id+':'+c.id]??0)>=t}),id,CP);`);
patch('const hazard=s.migration?clamp(baseHazard*mortalityMultiplier(s)+sanitation,0,1):baseHazard;','const hazard=s.migration?clamp(baseHazard*mortalityMultiplier(s)+sanitation+CF.extraHazard(parts,CP),0,1):baseHazard;');
const m=new Module(base+'.xlvi-'+id,module);m._compile(src,base+'.xlvi-'+id);return m.exports;}
module.exports={engine};
