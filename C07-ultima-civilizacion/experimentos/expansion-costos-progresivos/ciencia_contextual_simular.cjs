'use strict';
// LX: real engine, paired seed and separate agent stream. No changes to either engine.
const assert=require('node:assert/strict');
const LEVELS=['normal','hard','extreme','hell'];
const AGENTS=['idle','agri','trade','chaos'];
function rng(seed,t){let x=(seed^Math.imul(t+1,0x9e3779b9)^0x7f4a7c15)>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function candidates(m,s,agent,t){
 const cells=s.cells.filter(c=>c.pop>0),rank=f=>[...cells].sort((a,b)=>f(b)-f(a)||a.id-b.id),r=rng(s.seed,t),pick=a=>a[Math.floor(r()*a.length)];
 if(!cells.length||agent==='idle')return [];
 if(agent==='chaos'){
 const k=pick(['farm','industry','housing','filter','road','repair','relief','close','research','invalid']);
 return [[k,k==='road'?pick(s.cells.map(c=>c.id)):k==='research'?pick([...s.offers,'invalid']):pick([...cells.map(c=>c.id),-1])]];
 }
 const out=[];
 if(!s.research){const tech= (agent==='agri'?['irrigation','storage','purification','resilience','logistics']:['logistics','storage','purification','resilience','irrigation']).find(k=>s.offers.includes(k));if(tech)out.push(['research',tech]);}
 // Shared emergency actions, followed by different economic priorities.
 for(const c of rank(c=>c.pop*(1-c.condition+.1))){if(c.condition<.5)out.push(['repair',c.id]);if(c.water<m.need(c)*.8)out.push(['filter',c.id]);}
 if(agent==='agri')for(const c of rank(c=>m.need(c)-c.food+c.fertility*.05))out.push(['farm',c.id]);
 if(agent==='trade')for(const e of [...s.edges].filter(e=>!e.active).sort((a,b)=>(s.cells[b.a].pop+s.cells[b.b].pop)/b.cost-(s.cells[a.a].pop+s.cells[a.b].pop)/a.cost||a.id.localeCompare(b.id)))out.push(['road',e.a]);
 for(const c of rank(c=>c.pop*(1-c.support+.1))){if(c.food<m.need(c))out.push(['farm',c.id]);if(c.condition<.8)out.push(['repair',c.id]);}
 return out;
}
function run(base,candidate,start,n,levels=LEVELS,agents=AGENTS,modes=['on','off']){
 let checks=0,cycles=0;const rows=[];
 const ck=(v,msg)=>{assert(v,msg);checks++},near=(a,b,msg,tol=1e-6)=>ck(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,msg);
 for(const id of levels)for(let seed=start;seed<start+n;seed++)for(const agent of agents)for(const mode of modes)for(const [variant,m] of [['LX',base],['LXI',candidate]]){
 const s=m.newWorld(seed,'settlement',mode==='off'?'off':agent==='agri'?'agriculture':'balanced','standard',id);m.action(s,'expansionBudget',mode==='on'?80:0);
 const decisions=[],rejected={},events={},probabilities={};let autoCost=0,autoOrders=0,trade=0;const discovered=[],offerRounds=[];const trajectory=[m.populationTotal(s)];
 for(let t=0;t<115&&m.populationTotal(s)>0;t++){
 if(t%12===0)for(const [k,v] of candidates(m,s,agent,t)){const before=s.funds,count=s.orders.length,prior=agent==='chaos'?JSON.stringify(s):null;try{m.action(s,k,v);ck(s.orders.length===count+1,'order');near(s.funds,before-s.orders.at(-1).cost,'manual debit',.11);decisions.push({t,k,v,cost:s.orders.at(-1).cost});break;}catch(e){if(e.code==='ERR_ASSERTION')throw e;if(prior!==null)ck(JSON.stringify(s)===prior,'atomic rejection');rejected[e.message]=(rejected[e.message]??0)+1;}}
 const orders=s.orders.length,budget=s.expansion.budget,funds=s.funds,science=s.research,priorTech=Object.keys(s.tech);m.cycle(s);const added=Object.keys(s.tech).filter(k=>!priorTech.includes(k));for(const k of added){discovered.push(k);offerRounds.push({turn:s.turn,completed:k,offers:[...s.offers]});}ck(priorTech.every(k=>s.tech[k]),'permanent knowledge');ck(new Set(s.offers).size===s.offers.length&&s.offers.every(k=>!s.tech[k]&&(!m.RULES.tech[k].prereq||s.tech[m.RULES.tech[k].prereq])),'eligible offers');cycles++;trajectory.push(m.populationTotal(s));trade+=s.trades.reduce((n,x)=>n+x.amount,0);
 const auto=s.orders.slice(orders).filter(o=>o.origin==='auto'),ac=auto.reduce((n,o)=>n+o.cost,0);autoCost+=ac;autoOrders+=auto.length;
 const sc=science&&funds+s.income>=m.RULES.scienceCost-1e-8&&s.cells.some(c=>c.pop*c.support*(1-c.unrest)>0)?m.RULES.scienceCost:0;
 near(s.funds,funds+s.income-sc-ac,'funds',.11);ck(budget-s.expansion.budget===ac,'authorization');ck(auto.length<=1&&s.queue.filter(q=>q.origin==='auto').length<=1,'auto queue');if(mode==='off')ck(auto.length===0,'off');
 ck(m.populationTotal(s)===s.initialPop+s.births-s.deaths-s.displaced,'population');ck(s.cells.reduce((a,c)=>a+c.deaths,0)===s.deaths,'deaths');ck(s.funds>=0&&s.expansion.budget>=0,'nonnegative funds');
 const w=s.waterBalance,z=s.mass,q=s.materialBalance;near(w.before+w.rain-w.evap-w.sea,w.after,'water');near(z.before+z.emitted-z.removed-z.decayed-z.exported,z.after,'pollution');near(q.before+q.extracted-q.consumed,q.after,'ore');near(q.depositBefore-q.extracted,q.depositAfter,'deposit');near(q.imports,q.exports,'trade');
 for(const c of s.cells){ck(c.pop>=0&&Number.isInteger(c.pop)&&c.food>=0&&c.water>=0&&c.goods>=0&&c.ore>=-1e-8,'stocks');ck(m.footprintUsed(c)<=m.STRUCTURE_LIMITS.regionFootprint,'space');ck(Object.values(c.labor.assigned).reduce((a,b)=>a+b,0)===c.labor.employed&&c.labor.employed+c.labor.unemployed===c.labor.available,'labor');}
 for(const e of s.eventState.current){ck(e.probability>0&&e.probability<1,'event p');events[e.id]=(events[e.id]??0)+1;const g=probabilities[e.id]??={min:1,max:0,sum:0,n:0};g.min=Math.min(g.min,e.probability);g.max=Math.max(g.max,e.probability);g.sum+=e.probability;g.n++;}
 }
 const pop=m.populationTotal(s);rows.push({seed,id,agent,mode,variant,cycles:s.turn,initial:s.initialPop,pop,p115:100*pop/s.initialPop,extinct:pop===0,autoCost,autoOrders,trade,events,probabilities,trajectory,decisions,rejected,discovered,offerRounds});
 }
 return {start,n,levels,agents,modes,checks,cycles,rows};
}
module.exports={run};
if(require.main===module){const [base,candidate,start='29001',n='5']=process.argv.slice(2);console.log(JSON.stringify(run(require(require('node:path').resolve(base)),require(require('node:path').resolve(candidate)),+start,+n)));}
