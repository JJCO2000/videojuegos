'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({stepProduction,pollutionTransport,pollutionBalance,mineralBalance,structureCounts,RULES})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),rows=[];let phases=0,balances=0;
const near=(a,b,msg)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b);
function fixture(seed,type,integrated=false,poll=0,waste=0){
 const s=integrated?m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true):m.newWorld(seed,'materials');
 const id=integrated?s.civilizations[s.controlledOwnerId].capital:s.capital,c=s.cells[id];
 for(const z of s.cells)Object.assign(z,{ore:0,oreDeposit:0,poll:0,waste:0});
 Object.assign(c,{pop:240,initialPop:240,condition:1,stress:0,conflict:false,flood:0,water:100,discharge:100,ore:30,oreDeposit:0,goods:0,food:1000,poll,waste});
 c.structures=[{id:'fixture.'+type+'.'+seed,typeId:type,regionId:id,sizeTier:'small',status:'operational',condition:1,laborAssigned:0,createdCycle:0,completedCycle:0,retiredCycle:null}];
 e.structureCounts(c);
 if(integrated)s.civilizations[s.controlledOwnerId].funds=1000;else s.funds=1000;
 return {s,id,entityId:c.structures[0].id};
}
function phase(s,id,entityId){
 const c=s.cells[id],prev=clone(s.cells),pop=m.populationTotal(s),transport=e.pollutionTransport(prev),priorGoods=c.goods,priorWaste=c.waste;
 const result=e.stepProduction(s,prev,[],transport),p=e.pollutionBalance(prev,s.cells,result.emitted,result.removed,transport.decayed,transport.exported),q=e.mineralBalance(prev,s.cells);
 near(p.before+p.emitted-p.removed-p.decayed-p.exported,p.after,'pollution mass');
 near(q.before+q.extracted-q.consumed,q.after,'mineral stock');
 near(q.depositBefore-q.extracted,q.depositAfter,'deposit');
 assert.equal(m.populationTotal(s),pop,'production phase does not change people');
 for(const z of s.cells){assert(z.ore>=-1e-8&&z.oreDeposit>=-1e-8);assert.equal(z.labor.available,z.labor.employed+z.labor.unemployed);assert.equal(Object.values(z.labor.assigned).reduce((n,x)=>n+x,0),z.labor.employed);}
 phases++;balances+=3;
 return {labor:clone(c.labor),goods:c.goods-priorGoods,consumed:c.materials.consumed,emission:c.emission,activeEmission:c.emission-priorWaste*e.RULES.wasteLeak,poll:c.poll,removed:result.removed,foodProduction:c.production,entity:m.structureProjection(c).find(z=>z.id===entityId).displayStatus,population:m.populationTotal(s)};
}
for(const seed of [42,43,44]){
 // T01: actual output, not inferred from coverage.
 {const {s,id,entityId}=fixture(seed,'industry'),low=clone(s);low.cells[id].pop=10;
 const high=phase(s,id,entityId),scarce=phase(low,id,entityId);
 assert(high.labor.assigned.industry>0&&high.goods>0&&high.activeEmission>0&&high.consumed>0);
 assert.equal(scarce.labor.assigned.industry,0);near(scarce.goods,0,'unstaffed goods');near(scarce.activeEmission,0,'unstaffed emissions');near(scarce.consumed,0,'unstaffed consumption');assert.equal(scarce.entity,'idle');
 rows.push({id:'T01',seed,high,scarce});}
 // T12: same pollution field, only labor availability differs.
 {const {s,id,entityId}=fixture(seed,'filter',false,100),low=clone(s);low.cells[id].pop=1;
 const staffed=phase(s,id,entityId),unstaffed=phase(low,id,entityId);
 assert(staffed.labor.assigned.filter>0&&staffed.removed>0);assert.equal(unstaffed.labor.assigned.filter,0);
 near(unstaffed.removed,0,'no removal without staff');assert(unstaffed.poll>staffed.poll&&unstaffed.poll>0);assert.equal(unstaffed.entity,'idle');
 rows.push({id:'T12',seed,staffed,unstaffed});}
 // T10: execute recruitment against a matched world.
 {const {s,id,entityId}=fixture(seed,'industry',true),army=clone(s),c=army.cells[id],account=army.civilizations[army.controlledOwnerId],before=account.funds,pop=m.populationTotal(army),count=m.recruitable(c);
 assert(count>0);m.action(army,'recruit',{regionId:id,count});assert.equal(m.populationTotal(army),pop);assert.equal(c.soldiers,count);
 const cost=army.orders.at(-1).cost;near(before-account.funds,cost,'actual recruitment cost');
 const civilian=phase(s,id,entityId),recruited=phase(army,id,entityId);
 assert.equal(civilian.labor.available-recruited.labor.available,count);assert.equal(recruited.labor.available,0);assert(civilian.goods>recruited.goods);near(recruited.goods,0,'recruited labor output');near(recruited.activeEmission,0,'recruited labor emissions');
 rows.push({id:'T10',seed,count,cost,civilian,recruited});}
 // T28: close through the actual command; previous contamination remains.
 {const {s,id,entityId}=fixture(seed,'industry',false,100,10),closed=clone(s),c=closed.cells[id],before=[c.poll,c.waste,c.ore,c.goods,c.pop];
 m.action(closed,'close',id);assert.equal(JSON.stringify([c.poll,c.waste,c.ore,c.goods,c.pop]),JSON.stringify(before));assert.equal(c.industry,0);assert.equal(c.structures.find(z=>z.id===entityId).status,'retired');
 const open=phase(s,id,entityId),retired=phase(closed,id,entityId);
 assert(open.goods>0&&open.activeEmission>0);near(retired.goods,0,'closed goods');near(retired.activeEmission,0,'closed active emissions');near(retired.consumed,0,'closed input consumption');assert(retired.emission>0&&retired.poll>0&&open.poll>retired.poll);assert.equal(retired.entity,'retired');
 rows.push({id:'T28',seed,open,retired});}
}
assert.equal(rows.length,12);assert.equal(phases,24);assert.equal(balances,72);
const result={seeds:[42,43,44],pairs:rows.length,phases,balances,rows,scope:'controlled production phase, actual recruitment and closure commands, no natural matches or visual acceptance; R04/R05 partial'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_labor_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Labor:result}));
})();
