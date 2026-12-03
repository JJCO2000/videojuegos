'use strict';
// Observes real engine state, does not change it. Trial objectives, not player victories.
function observe(s){
 const occupied=s.cells.filter(c=>c.pop>0),residents=occupied.reduce((n,c)=>n+c.pop,0);
 const need=s.cells.reduce((n,c)=>n+(c.diagnostic?.foodNeed??0),0);
 const output=s.cells.reduce((n,c)=>n+(c.production??0),0);
 const imports=s.trades.filter(t=>t.resource==='food').reduce((n,t)=>n+t.amount,0);
 const built=occupied.some(c=>c.structures?.some(x=>x.typeId==='farm'&&x.status==='operational')&&c.farm>0&&c.production>0);
 const condition=residents?occupied.reduce((n,c)=>n+c.condition*c.pop,0)/residents:null;
 const connected=new Set([s.capital]);for(let changed=true;changed;){changed=false;for(const e of s.edges)if(e.active&&(connected.has(e.a)||connected.has(e.b))){if(!connected.has(e.a)||!connected.has(e.b))changed=true;connected.add(e.a);connected.add(e.b);}}
 const disconnected=occupied.filter(c=>!connected.has(c.id)).reduce((n,c)=>n+c.pop,0);
 return {turn:s.turn,goals:{agrarianTrial:need>0&&output>=need&&built,tradeTrial:need>0&&imports>=need*.1},metrics:{foodRatio:need>0?output/need:0,tradeRatio:need>0?imports/need:0,condition},states:{deteriorated:condition!==null&&condition<.35,disconnected:disconnected>0,extinct:residents===0&&(s.migration?.groups??[]).length===0},unavailable:['territorialVictory','politicalIsolationism','settledDoctrine','mobileDoctrine']};
}
function record(previous,observation){
 const achieved={...previous.achieved},peaks={...previous.peaks};
 for(const [id,yes] of Object.entries(observation.goals))if(yes&&!Object.hasOwn(achieved,id))achieved[id]=observation.turn;
 for(const [id,v] of Object.entries(observation.metrics))if(Number.isFinite(v))peaks[id]=Math.max(peaks[id]??v,v);
 return {achieved,peaks,current:observation};
}
module.exports={observe,record};
