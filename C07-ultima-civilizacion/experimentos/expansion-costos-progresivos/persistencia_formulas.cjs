'use strict';
// L laboratory only. A fixed lifetime authorization; no replenishment or expiration.
const P=require('./prevencion_formulas.cjs');
const policies={...P.policies};
for(const budget of [20,40,60,100,200,300,400,500,600])for(const mode of ['once','active','poor','late'])policies[`${mode}${budget}`]=Object.freeze({persistent:true,budget,reserve:20,threshold:.72,regions:16,rank:mode==='poor'?'poor':'gain',mode,limit:6,interval:12});
Object.freeze(policies);
function decisionDue(t,p,last,used,cells){return p.mode!=='once'&&used<p.limit&&t>=(p.mode==='late'?36:12)&&t-last>=p.interval&&cells.some(c=>c.pop>0&&(c.condition<.72||c.support<.9||c.stress>.2));}
function regionPriority(c,p){return (p.mode==='poor'?-1:1)*P.gain(c,.48);}
function candidates(cells,plan,funds,cost,gain){const list=P.candidates(cells,plan,funds,cost,gain);return plan?.mode==='poor'?list.reverse():list;}
module.exports={...P,policies,decisionDue,regionPriority,candidates};
