'use strict';
// XLIX LAB, not runtime. Parameters are game hypotheses, not real-world rates.
const C=require('./carga_formulas.cjs');
const policies=Object.freeze({...C.policies,
 strategicOnce:{interval:24,budget:200,regions:16,threshold:.72,reserve:20,limit:1,rank:'gain'},
 strategicAlert:{interval:8,budget:200,regions:16,threshold:.72,reserve:20,limit:5,rank:'gain',need:true},
 strategicAlertPre:{interval:8,budget:200,regions:16,threshold:.72,reserve:20,limit:5,rank:'gain',need:true,trigger:30},
 strategic24:{interval:24,budget:200,regions:16,threshold:.72,reserve:20,limit:5,rank:'gain'},
 prevent24:{interval:24,budget:200,regions:16,threshold:.72,reserve:20,limit:5,rank:'gain',research:true},
 focus24:{interval:24,budget:200,regions:6,threshold:.72,reserve:20,limit:5,rank:'gain',research:true},
 poor24:{interval:24,budget:200,regions:6,threshold:.72,reserve:20,limit:5,rank:'poor',research:true},
 preventAlert:{interval:8,budget:180,regions:16,threshold:.72,reserve:20,limit:6,rank:'gain',research:true,need:true},
 preventOnce:{interval:24,budget:200,regions:16,threshold:.72,reserve:20,limit:1,rank:'gain',research:true},
 focusAlert:{interval:8,budget:180,regions:6,threshold:.72,reserve:20,limit:6,rank:'gain',research:true,need:true}
});
function gain(c,repairGain){return c.pop*Math.min(repairGain,Math.max(0,1-c.condition))*(1+(c.scarcity??0)+.25*(c.farm+c.filter+c.industry));}
function regions(cells,n,p){if(!p.rank)return C.regions(cells,n);return cells.filter(c=>c.pop>0).sort((a,b)=>(p.rank==='poor'?1:-1)*(C.rank(a)-C.rank(b))||a.id-b.id).slice(0,n).map(c=>c.id);}
function candidates(cells,plan,funds,cost,repairGain){const list=C.candidates(cells,plan,funds,cost);return plan?.rank==='gain'||plan?.rank==='poor'?list.sort((a,b)=>gain(b,repairGain)-gain(a,repairGain)||a.id-b.id):list;}
function reviewDue(t,p,plan,cells,funds,cost,renewals){if(!p.limit)return C.reviewDue(t,p,plan,cells,funds,cost);if(t===0)return true;if(renewals>=p.limit||!plan)return false;if(t-plan.reviewedAt<p.interval)return false;if(!p.need)return true;return plan.remaining<(p.trigger??cost)&&funds-cost>=p.reserve&&cells.some(c=>c.pop>0&&c.condition<p.threshold);}
function researchChoice(s){if(s.research||s.tech.resilience||s.funds<40)return null;if(s.offers.includes('resilience'))return 'resilience';return ['irrigation','storage','purification','logistics','circular'].find(k=>s.offers.includes(k))??null;}
module.exports={policies,gain,regions,candidates,reviewDue,researchChoice};
