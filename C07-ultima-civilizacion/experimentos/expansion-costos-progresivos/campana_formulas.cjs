'use strict';
// LI: limited regional repair campaigns, test-only. No new resources or mortality rule.
const P=require('./prevencion_formulas.cjs');
const policies={...P.policies};
for(const cap of [20,30,40,50,60,80,100,120,160])for(const threshold of [.55,.65,.72,.85])for(const mode of ['active','once','poor','mixed','mixedPoor','mixedTech','adaptive','adaptiveTech','adaptivePoor','adaptiveEarly','researchOnce','adaptiveTechHigh','adaptiveEarlyHigh','onceLow'])policies[`${mode}${cap}_${Math.round(threshold*100)}`]=Object.freeze({campaign:true,budget:cap,threshold,reserve:20,regions:16,mode,limit:mode==='once'||mode==='onceLow'||mode==='researchOnce'?1:mode.startsWith('mixed')?5:10,interval:4,rank:'gain'});
Object.freeze(policies);
function due(t,p,plan,cells,funds,cost,used){if(used>=p.limit)return false;if(!plan&&(p.mode==='once'||p.mode==='onceLow'))return t===0;if(plan&&(plan.remaining>=cost||t-plan.reviewedAt<p.interval))return false;return funds-cost>=p.reserve&&cells.some(c=>c.pop>0&&c.condition<p.threshold);}
// Historical LI runs used ascending marginal score for the listed modes. Preserve exactly; High is a new contrasting agent.
function candidates(cells,plan,funds,cost,gain){const a=P.candidates(cells,plan,funds,cost,gain);return ['poor','mixedPoor','mixedTech','adaptive','adaptiveTech','adaptivePoor','adaptiveEarly','researchOnce','onceLow'].includes(plan?.mode)?a.reverse():a;}
module.exports={...P,policies,due,candidates};
