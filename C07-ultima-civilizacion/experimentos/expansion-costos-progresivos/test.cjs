'use strict';
const a=require('node:assert/strict'),{PROFILES:P,quote,advance,upkeep,RELATIONS}=require('./formulas.cjs'),{makeEngine}=require('./adapter.cjs'),path=require('node:path');let n=0;const ck=x=>{a.ok(x);n++};
for(let prior=0;prior<=30;prior++)for(let units=1;units<=3;units++)for(const remote of [false,true]){const q=quote(P.L,{baseCost:14*units,baseTime:2,units,remote,priorUnits:prior});ck(q.cost>=28*units&&q.marginalFactor<=3&&q.crew===12*units&&q.ore===2*units);}
for(let left=0;left<=4;left+=.25)for(let crew=0;crew<=36;crew+=4)for(let stock=0;stock<=8;stock+=.25){const q=advance({left,total:4,crew:36,assigned:crew,oreTotal:6,stock,progressive:true});ck(q.progress>=0&&q.progress<=left&&q.ore<=stock+1e-9&&Math.abs(q.progress+q.left-left)<1e-9);if(!stock||!crew)ck(q.progress===0);}
for(let units=0;units<50;units++)for(let available=0;available<50;available++){const q=upkeep(P.L,{units,available});ck(q.paid<=available&&q.paid+q.unpaid===q.due);}
ck(new Set(RELATIONS.map(x=>x.id)).size===RELATIONS.length);
const base=process.argv[2]||path.resolve(__dirname,'../../pruebas/motor.cjs'),m=makeEngine(base,'L'),s=m.newWorld(14001,'settlement','off','standard');s.funds=1000;const before=m.project(s,'farm',0);m.order(s,'farm',0);ck(s.queue[0].labOre===2&&s.cells[0].ore===0&&s.queue[0].left===before.time);ck(m.project(s,'housing',0).marginalFactor>1);ck(s.cells[0].farm===0);const p=advance({left:2,total:2,crew:12,assigned:12,oreTotal:2,stock:.5,progressive:true});ck(p.progress===.5&&p.ore===.5);console.log(JSON.stringify({checks:n,status:'pass'}));
const {constructionEffects}=require('./effects.cjs');
const sample=constructionEffects({originId:'order.1',targetId:'structure.1',cycle:5,quote:quote(P.L,{baseCost:14,baseTime:2,units:1,remote:false,priorUnits:2}),advance:p,previousLeft:2});
ck(sample.length===2&&sample[0].amount===1.5&&sample[1].amount===.5&&sample.every(x=>x.targetId==='structure.1'&&x.cycle===5&&x.status==='lab'));
ck(constructionEffects({originId:'order.1',targetId:'structure.1',cycle:5,advance:{progress:.5},previousLeft:.5}).length===0);
ck(constructionEffects({originId:'construction',targetId:'civilization.1',cycle:5,maintenance:upkeep(P.L,{units:8,available:3})})[0].amount===3);
console.log(JSON.stringify({checks:n,status:'pass',effectSample:sample}));
