'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0,cycles=0,rivalOrders=0,autoOrders=0,transfers=0,discoveries=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++},near=(a,b,msg)=>ck(Math.abs(a-b)<1e-6,msg??(a+' != '+b));
for(let seed=32101;seed<32106;seed++)for(const level of ['normal','hard','extreme','hell']){
 const ordinary=m.newWorld(seed,'settlement','balanced','standard',level),s=m.newWorld(seed,'settlement','balanced','standard',level,false,true),t=m.newWorld(seed,'settlement','balanced','standard',level,false,true),ids=Object.keys(s.civilizations),a=s.civilizations[ids[0]],b=s.civilizations[ids[1]];
 eq(ids.length,2);near(a.funds+b.funds,ordinary.funds);eq(s.cells.map(c=>c.pop),ordinary.cells.map(c=>c.pop));eq(s.cells.map(c=>c.biomeId),ordinary.cells.map(c=>c.biomeId));ck(!Object.hasOwn(s,'funds'));ck(a.tech!==b.tech&&a.expansion!==b.expansion);
 const foreign=s.cells.find(c=>c.ownerId===ids[1]),own=s.cells.find(c=>c.ownerId===ids[0]),before=JSON.stringify(s);
 for(const type of ['farm','repair','relief','road','close']){assert.throws(()=>m.action(s,type,foreign.id));checks++;eq(JSON.stringify(s),before);}
 for(const w of [s,t]){m.action(w,'expansionBudget',20);m.action(w,'farm',own.id);m.action(w,'farm',foreign.id,'small',ids[1]);}
 eq(s.orders.filter(o=>o.type==='farm').map(o=>o.ownerId),ids);near(a.funds+b.funds,ordinary.funds-s.orders.filter(o=>o.type==='farm').reduce((n,o)=>n+o.cost,0));eq(new Set(s.queue.map(q=>q.entityId)).size,2);
 for(let i=0;i<35&&m.populationTotal(s)>0;i++){
  const old=Object.fromEntries(ids.map(id=>[id,{funds:s.civilizations[id].funds,budget:s.civilizations[id].expansion.budget,knowledge:Object.keys(s.civilizations[id].tech),research:s.civilizations[id].research}])),n=s.orders.length;
  m.cycle(s);m.cycle(t);cycles++;eq(JSON.stringify(s),JSON.stringify(t),'replay');eq(m.populationTotal(s),s.initialPop+s.births-s.deaths-s.displaced);eq(s.cells.reduce((n,c)=>n+c.deaths,0),s.deaths);
  const orders=s.orders.slice(n);
  for(const id of ids){const z=s.civilizations[id],o=old[id],os=orders.filter(x=>x.ownerId===id),auto=os.filter(x=>x.origin==='auto'),auth=os.find(x=>x.type==='expansionBudget'),cost=auto.reduce((n,x)=>n+x.cost,0),research=o.research||os.find(x=>x.type==='research')?.id,healthy=s.cells.filter(c=>c.ownerId===id).reduce((n,c)=>n+c.pop*c.support*(1-c.unrest),0),scienceCost=research&&o.funds+z.income>=m.RULES.scienceCost-1e-8&&healthy>0?m.RULES.scienceCost:0;
   ck(z.funds>=0&&z.expansion.budget>=0);near(z.funds,o.funds+z.income-cost-scienceCost,'owner funds');eq(z.expansion.budget,(auth?auth.id:o.budget)-cost);ck(auto.length<=1);ck(o.knowledge.every(k=>z.tech[k]));ck(z.offers.every(k=>!z.tech[k]&&(!m.RULES.tech[k].prereq||z.tech[m.RULES.tech[k].prereq])));autoOrders+=auto.length;discoveries+=Object.keys(z.tech).length-o.knowledge.length;if(id===ids[1])rivalOrders+=os.filter(x=>x.origin!=='auto').length;
  }
  ck(s.trades.every(x=>s.cells[x.from].ownerId===s.cells[x.to].ownerId&&x.path.every(e=>{const edge=s.edges.find(z=>z.id===e);return s.cells[edge.a].ownerId===s.cells[x.from].ownerId&&s.cells[edge.b].ownerId===s.cells[x.from].ownerId;})));transfers+=s.trades.length;
  ck(s.orders.filter(o=>o.origin==='auto').every(o=>o.ownerId===s.cells[o.id].ownerId));ck(s.queue.every(q=>q.type==='road'?m.canGovernEdge(m.civilizationScope(s,q.ownerId),s.edges.find(e=>e.id===q.id)):s.cells[q.id].ownerId===q.ownerId));
  const w=s.waterBalance,q=s.materialBalance,z=s.mass;near(w.before+w.rain-w.evap-w.sea,w.after);near(q.before+q.extracted-q.consumed,q.after);near(q.imports,q.exports);near(z.before+z.emitted-z.removed-z.decayed-z.exported,z.after);
 }
 eq(m.view(s).civilizations.length,2);ck(m.view(s).funds===a.funds);eq(s.history.at(-1).civilizations.length,2);
}
ck(rivalOrders>0,'rival actually acted');ck(transfers>0,'internal trade executed');
const x=m.newWorld(32101,'settlement','off','standard','normal',false,true),ids=Object.keys(x.civilizations);x.civilizations[ids[0]].tech.irrigation=true;eq(m.techValue(x,'irrigation',1,ids[0]),1.45);eq(m.techValue(x,'irrigation',1,ids[1]),1);const before=JSON.stringify(x);m.forecast(x,m.ownedCells(x)[0].id,'farm');eq(JSON.stringify(x),before);
console.log(JSON.stringify({civilizationChecks:checks,cycles,worlds:20,replays:20,rivalOrders,autoOrders,transfers,discoveries}));
