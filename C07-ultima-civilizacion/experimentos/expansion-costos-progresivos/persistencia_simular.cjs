'use strict';
// Reuse the exact accounting and agents from XLIX with a scoped in-memory lab adapter.
const fs=require('node:fs'),Module=require('node:module'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.join(__dirname,'prevencion_simular.cjs');let code=fs.readFileSync(src,'utf8');
function replace(a,b){assert.equal(code.split(a).length,2,`anchor ${a}`);code=code.replace(a,b);}
replace("require('./prevencion_formulas.cjs')","require('./persistencia_formulas.cjs')");
replace('decisionCycles=[],plan=null;','decisionCycles=[],plan=null,lastStrategic=-Infinity,strategicAttempts=0;');
replace("else if(P&&F.reviewDue(t,P,plan,s.cells,s.funds,m.RULES.repairCost,renewals)){",`else if(P?.persistent){if(t===0){plan={reviewedAt:t,remaining:P.budget,reserve:P.reserve,threshold:P.threshold,ids:F.regions(s.cells,P.regions,P),rank:P.rank,mode:P.mode};renewals++;reviewed=true;}if(F.decisionDue(t,P,lastStrategic,strategicAttempts,s.cells)){lastStrategic=t;strategicAttempts++;strategic(m,s,t,reject);}}else if(P&&F.reviewDue(t,P,plan,s.cells,s.funds,m.RULES.repairCost,renewals)){`);
replace('playerDecisions:renewals+playerOrders,tech:', 'playerDecisions:renewals+playerOrders,strategicAttempts,authorized:F.policies[strategy]?.persistent?F.policies[strategy].budget:null,nonRepairCost:s.orders.filter(o=>o.origin!==\'auto\'&&o.type!==\'repair\'&&o.type!==\'repairStructure\').reduce((n,o)=>n+(o.cost??0),0),tech:');
const mod=new Module(src,module);mod.filename=src;mod.paths=module.paths;mod._compile(code,src);
