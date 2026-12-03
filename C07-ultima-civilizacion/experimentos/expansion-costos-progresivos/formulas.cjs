'use strict';
// XL. Pure numeric functions, no DOM, randomness, state mutations or I/O.
// Values are experimental game units, not empirical rates.
const PROFILES=Object.freeze(Object.fromEntries(Object.entries({
 A:{money:1,labor:0,ore:0,remote:0,extraTime:0,marginal:0,progressive:false,upkeep:0},
 H:{money:2,labor:12,ore:2,remote:.5,extraTime:1,marginal:0,progressive:false,upkeep:0},
 I:{money:2,labor:12,ore:2,remote:.5,extraTime:1,marginal:.25,progressive:false,upkeep:0},
 J:{money:2,labor:12,ore:2,remote:.5,extraTime:1,marginal:0,progressive:true,upkeep:0},
 K:{money:2,labor:12,ore:2,remote:.5,extraTime:1,marginal:0,progressive:false,upkeep:.5},
 L:{money:2,labor:12,ore:2,remote:.5,extraTime:1,marginal:.25,progressive:true,upkeep:.5}
}).map(([id,p])=>[id,Object.freeze(p)])));
const PARAMETERS=Object.freeze({marginalCap:3,epsilon:1e-9});
function quote(p,{baseCost,baseTime,units,remote,priorUnits}){
 const marginalFactor=Math.min(PARAMETERS.marginalCap,1+p.marginal*priorUnits);
 return {cost:Math.ceil(baseCost*p.money*(1+p.remote*Number(remote))*marginalFactor),time:baseTime+p.extraTime*Number(remote),crew:p.labor*units,ore:p.ore*units,marginalFactor};
}
function advance({left,total,crew,assigned,oreTotal,stock,progressive}){
 const laborLimit=crew?Math.min(1,assigned/crew):1,rate=progressive?oreTotal/total:0;
 const progress=Math.max(0,Math.min(left,laborLimit,rate?stock/rate:Infinity));
 return {progress,left:Math.max(0,left-progress),ore:Math.min(stock,rate*progress),laborLimit,materialLimit:rate?Math.min(1,stock/rate):1};
}
function upkeep(p,{units,available}){const due=p.upkeep*units,paid=Math.min(Math.max(0,available),due);return {due,paid,unpaid:due-paid};}
// Stable experimental relations, not part of runtime registry yet.
const RELATIONS=Object.freeze([
 {id:'construction.marginalCost',systemId:'construction',events:['farmExpand','industryExpand','housingExpand'],conditionId:'constructionPriorUnits',effectId:'constructionCostIncreased',visualId:'state.construction.cost',status:'lab'},
 {id:'construction.progress',systemId:'construction',events:['farmExpand','industryExpand','housingExpand'],conditionId:'constructionInputsInsufficient',effectId:'constructionDelayed',visualId:'state.construction.delayed',status:'lab'},
 {id:'construction.upkeep',systemId:'construction',events:[],conditionId:'constructionUpkeepDue',effectId:'treasuryReduced',visualId:'state.construction.upkeep',status:'lab'}
]);
module.exports={PROFILES,PARAMETERS,RELATIONS,quote,advance,upkeep};
