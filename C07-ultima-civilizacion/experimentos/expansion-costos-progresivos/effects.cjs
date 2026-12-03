'use strict';
// Projection for the isolated laboratory. No state mutation; not an active runtime event.
const {RELATIONS}=require('./formulas.cjs');
function effect(id,{originId,targetId,cycle,amount,unit}){
 const r=RELATIONS.find(x=>x.id===id);if(!r)throw Error('Unknown relation');
 if(!originId||!targetId||!Number.isInteger(cycle)||!Number.isFinite(amount)||amount<0)throw Error('Invalid effect data');
 return {relationId:r.id,systemId:r.systemId,conditionId:r.conditionId,effectId:r.effectId,visualId:r.visualId,originId,targetId,cycle,amount,unit,status:r.status};
}
function constructionEffects({originId,targetId,cycle,quote,advance,previousLeft,maintenance}){
 const out=[];
 if(quote&&quote.marginalFactor>1)out.push(effect('construction.marginalCost',{originId,targetId,cycle,amount:quote.marginalFactor,unit:'multiplier'}));
 if(advance&&advance.progress+1e-9<Math.min(1,previousLeft))out.push(effect('construction.progress',{originId,targetId,cycle,amount:Math.min(1,previousLeft)-advance.progress,unit:'work-cycle'}));
 if(maintenance?.paid>0)out.push(effect('construction.upkeep',{originId,targetId,cycle,amount:maintenance.paid,unit:'funds'}));
 return out;
}
module.exports={constructionEffects};
