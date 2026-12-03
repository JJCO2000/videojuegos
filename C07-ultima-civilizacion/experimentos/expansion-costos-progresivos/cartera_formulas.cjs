'use strict';
// XLIV. Pure numeric lab, inherits historical quote coefficients without modifying them.
const {PROFILES:OLD,quote,advance}=require('./formulas.cjs');
const PROFILES=Object.freeze({A:{base:'A',cap:Infinity,regionCap:Infinity,staged:false,protect:false},H:{base:'H',cap:Infinity,regionCap:Infinity,staged:false,protect:false},J:{base:'J',cap:Infinity,regionCap:Infinity,staged:false,protect:false},M:{base:'J',cap:2,regionCap:1,staged:false,protect:false},N:{base:'J',cap:2,regionCap:1,staged:true,protect:false},O:{base:'J',cap:2,regionCap:1,staged:true,protect:true}});
const RULES=Object.freeze({cashReserve:30,foodHorizon:1,waterCoverage:1,epsilon:1e-9});
const tenth=x=>Math.round(x*10)/10;
function portfolioAllowed(p,total,regional){return total<p.cap&&regional<p.regionCap;}
function outstanding(queue){return tenth(queue.reduce((n,q)=>n+(q.labCommit??0)-(q.labPaid??0),0));}
function cashAvailable(funds,reserve=0){return Math.max(0,tenth(funds-reserve));}
function stageAdvance(q,{assigned,stock,funds,reserve=0,staged=false,progressive=true}){
 const a=advance({left:q.left,total:q.total,crew:q.labCrew,assigned,oreTotal:q.labOre,stock,progressive});
 const costRate=q.labCommit/q.total,available=cashAvailable(funds,reserve),paid=q.labPaid??0;
 // Reserve the whole authorization on order; charge actual treasury by completed work, in tenths.
 const limit=staged&&costRate?Math.max(0,(paid+available)/costRate-(q.total-q.left)):Infinity;
 const progress=Math.max(0,Math.min(a.progress,limit)),left=Math.max(0,q.left-progress),done=left<RULES.epsilon;
 const target=staged?(done?q.labCommit:tenth(q.labCommit*(q.total-left)/q.total)):paid;
 const payment=Math.max(0,tenth(target-paid));
 return {progress,left:done?0:left,payment,ore:progressive?Math.min(stock,q.labOre/q.total*progress):0,delay:Math.max(0,Math.min(1,q.left)-progress),fundsBlocked:limit+RULES.epsilon<a.progress};
}
function essentialAllowed(type,{food,water,need}){return type==='farm'||type==='filter'||(food>=need*RULES.foodHorizon&&water>=need*RULES.waterCoverage);}
const RELATIONS=Object.freeze([
 {id:'construction.portfolio',systemId:'construction',conditionId:'constructionPortfolioFull',effectId:'constructionRejected',visualId:'state.construction.portfolioFull',status:'lab'},
 {id:'construction.stagedPayment',systemId:'construction',conditionId:'constructionWorkAdvanced',effectId:'treasuryReduced',visualId:'state.construction.progress',status:'lab'},
 {id:'construction.essentialReserve',systemId:'construction',conditionId:'constructionEssentialNeeds',effectId:'constructionDelayed',visualId:'state.construction.delayed',status:'lab'}]);
module.exports={PROFILES,OLD,RULES,RELATIONS,quote,portfolioAllowed,outstanding,cashAvailable,stageAdvance,essentialAllowed,tenth};
