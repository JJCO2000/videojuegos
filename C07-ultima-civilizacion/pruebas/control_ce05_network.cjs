'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({stepProduction,pollutionTransport,pollutionBalance,structureCounts,stepTrade,stepForeignTrade,tradeRouteCapacity,eventRouteFactor,stepDemography,demand,need,eventStart,catalog,regionProjection})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b),sum=(s,k)=>s.cells.reduce((n,c)=>n+c[k],0);
const seeds=[42,43,44,...Array.from({length:12},(_,i)=>51001+i)],rows=[];let balances=0;
function install(c,type,sizeTier='small'){c.structures=[{id:'fixture.'+type+'.'+c.id,typeId:type,regionId:c.id,sizeTier,status:'operational',condition:1,laborAssigned:0,createdCycle:0,completedCycle:0,retiredCycle:null}];e.structureCounts(c);}
function clean(s){for(const c of s.cells){Object.assign(c,{poll:0,waste:0,ore:0,oreDeposit:0,stress:0,condition:1,conflict:false,flood:0});}for(const z of s.edges)z.active=false;}
function prod(s){const prev=clone(s.cells),t=e.pollutionTransport(prev),p=e.stepProduction(s,prev,[],t),q=e.pollutionBalance(prev,s.cells,p.emitted,p.removed,t.decayed,t.exported);near(q.before+q.emitted-q.removed-q.decayed-q.exported,q.after,'pollution');balances++;return p;}
function dem(s,tr=[]){const pop=m.populationTotal(s),b=s.births,d=s.deaths;e.stepDemography(s,clone(s.cells),[],tr);assert.equal(m.populationTotal(s),pop+s.births-b-s.deaths+d);balances++;}
function trade(s,foreign=false){const before=sum(s,'food'),cap=Object.fromEntries(s.edges.map(z=>[z.id,z.active?e.tradeRouteCapacity(s,z)*e.eventRouteFactor(s,z):0])),tr=[],ledger={};if(foreign)e.stepForeignTrade(s,cap,tr,ledger);else e.stepTrade(s,cap,tr,0,ledger);near(sum(s,'food'),before,'food transfer conservation');balances++;if(foreign){near(Object.values(ledger).reduce((n,x)=>n+x,0),0,'foreign payment conservation');balances++;}for(const z of tr)assert(z.path.every(id=>s.edges.find(x=>x.id===id).active));return {tr,ledger};}
const sample=c=>({food:c.food,foodShort:c.diagnostic?.foodShort,scarcity:c.scarcity,risk:c.risk,poll:c.poll,water:c.water,production:c.production,condition:c.condition,goods:c.goods,waterVisualId:e.regionProjection(c).waterVisualId});
for(const seed of seeds){
 const group=seed<=44?'historical':'additional';
 // T04: foreign food purchase, industry operating, identical geography and production.
 {const s=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);clean(s);
 const edge=s.edges.find(z=>s.cells[z.a].ownerId!==s.cells[z.b].ownerId&&s.cells[z.a].pop>0&&s.cells[z.b].pop>0);assert(edge);
 const donor=s.cells[edge.a],target=s.cells[edge.b];edge.active=true;
 Object.assign(target,{pop:240+12*(seed%5),initialPop:240+12*(seed%5),fertility:0,water:100,discharge:100,ore:30,goods:0});install(target,'industry','large');
 for(const c of s.cells){c.food=e.demand(c,'food');c.goods=c.id===target.id?0:e.demand(c,'goods');}
 donor.food+=100;target.food=0;s.civilizations[donor.ownerId].funds=100;s.civilizations[target.ownerId].funds=100;
 prod(s);assert(target.goods>0&&target.food===0,'operating industry but no food');
 // Remove unrelated surpluses/deficits in goods/ore to isolate food route.
 for(const c of s.cells){c.goods=e.demand(c,'goods');c.ore=e.demand(c,'ore');}
 const shut=clone(s),poor=clone(s);shut.edges.find(z=>z.id===edge.id).active=false;poor.civilizations[target.ownerId].funds=0;
 const a=trade(s,true),b=trade(shut,true),c=trade(poor,true);const food=x=>x.tr.filter(y=>y.resource==='food'&&y.to===target.id).reduce((n,y)=>n+y.amount,0);
 assert(food(a)>0);near(food(b),0,'blocked food');near(food(c),0,'no funds');assert(a.ledger[target.ownerId]<0&&a.ledger[donor.ownerId]>0);
 for(const [w,t] of [[s,a],[shut,b],[poor,c]])dem(w,t.tr);
 assert(s.cells[target.id].scarcity<shut.cells[target.id].scarcity&&s.cells[target.id].risk<shut.cells[target.id].risk);near(shut.cells[target.id].scarcity,poor.cells[target.id].scarcity,'same deficit');
 rows.push({id:'T04',seed,group,imported:food(a),payment:-a.ledger[target.ownerId],open:sample(s.cells[target.id]),closed:sample(shut.cells[target.id]),poor:sample(poor.cells[target.id])});}
 // T06: same road, real forced landslide versus open route.
 {const s=m.newWorld(seed,'materials');clean(s);const edge=s.edges[0],a=s.cells[edge.a],b=s.cells[edge.b];edge.active=true;
 for(const c of s.cells){c.food=e.demand(c,'food');c.goods=e.demand(c,'goods');c.ore=e.demand(c,'ore');c.water=e.need(c);c.need=e.need(c);c.production=0;}
 a.food+=100;b.food=0;const cut=clone(s);cut.turn=1;s.turn=1;
 const event=e.eventStart(cut,cut.cells[a.id],'landslide',1,Object.fromEntries(e.catalog.landslide.requires.map(k=>[k,true])),true);assert(event);assert(!cut.edges.find(z=>z.id===edge.id).active);
 const open=trade(s),closed=trade(cut),amount=open.tr.filter(z=>z.resource==='food'&&z.to===b.id).reduce((n,z)=>n+z.amount,0);assert(amount>0);assert(!closed.tr.some(z=>z.resource==='food'));
 near(cut.cells[a.id].food-s.cells[a.id].food,amount,'local retained stock');near(s.cells[b.id].food-cut.cells[b.id].food,amount,'remote deficit');
 const retained=cut.cells[a.id].food-s.cells[a.id].food;dem(s,open.tr);dem(cut,closed.tr);assert(s.cells[b.id].scarcity<cut.cells[b.id].scarcity&&s.cells[b.id].risk<cut.cells[b.id].risk);
 rows.push({id:'T06',seed,group,amount,retained,road:edge.id,open:sample(s.cells[b.id]),cut:sample(cut.cells[b.id])});}
 // T11: actual upstream industry; newly emitted pollution moves on the next production phase.
 {const s=m.newWorld(seed,'materials');clean(s);const a=s.cells.find(c=>!c.lake&&c.down>=0);assert(a);const b=s.cells[a.down];
 Object.assign(a,{pop:240,initialPop:240,water:100,discharge:100,ore:30,goods:0,food:1000});install(a,'industry','large');
 Object.assign(b,{pop:120+12*(seed%5),initialPop:120+12*(seed%5),discharge:6+seed%6,lakeVolume:0,food:1000});
 const off=clone(s);m.action(off,'close',a.id);prod(s);prod(off);assert(a.emission>0);near(b.poll,0,'no same-phase transport');near(off.cells[b.id].poll,0,'clean control first phase');
 const first=sample(b);prod(s);prod(off);assert(b.poll>off.cells[b.id].poll);assert(b.water<off.cells[b.id].water);assert(m.qualityLoss(b)>m.qualityLoss(off.cells[b.id]));
 const second=sample(b);assert(second.waterVisualId==='water.polluted');assert(e.regionProjection(off.cells[b.id]).waterVisualId==='water.clean');
 dem(s);dem(off);assert(b.risk>off.cells[b.id].risk);
 rows.push({id:'T11',seed,group,from:a.id,to:b.id,first,second,active:sample(b),closed:sample(off.cells[b.id])});}
 // T14: event and controlled exposure; no change of hydraulic rules.
 {const s=m.newWorld(seed,'materials');clean(s);const c=s.cells[s.capital],edge=s.edges.find(z=>z.a===c.id||z.b===c.id);assert(edge);edge.active=true;s.turn=1;
 Object.assign(c,{pop:120+12*(seed%5),initialPop:120+12*(seed%5),water:100,discharge:100,food:1000});install(c,'farm');const flooded=clone(s),f=flooded.cells[c.id];
 const ev=e.eventStart(flooded,f,'flood',1,Object.fromEntries(e.catalog.flood.requires.map(k=>[k,true])),true);assert(ev);f.flood=.25+.1*(seed%5);
 const healthyCap=e.tradeRouteCapacity(s,edge)*e.eventRouteFactor(s,edge),floodEdge=flooded.edges.find(z=>z.id===edge.id),floodCap=e.tradeRouteCapacity(flooded,floodEdge)*e.eventRouteFactor(flooded,floodEdge);
 prod(s);prod(flooded);assert(f.condition<c.condition&&f.production<c.production&&floodCap<healthyCap);assert(e.regionProjection(f).isFlooded&&!e.regionProjection(c).isFlooded);
 rows.push({id:'T14',seed,group,exposure:f.flood,healthyCap,floodCap,healthy:sample(c),flooded:sample(f)});}
}
assert.equal(rows.length,60);const result={seeds,groups:{historical:3,additional:12},cases:rows.length,balances,rows,scope:'directed fixtures, not natural matches or independent balance holdout; T04 sustained hunger/access and real artwork pending'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_network_evidence.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({ce05Network:result}));
})();
