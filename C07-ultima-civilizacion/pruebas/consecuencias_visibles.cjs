'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),m=require('./motor.cjs');let checks=0,cycles=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const r=m.registrySnapshot(),vis=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/diseño/visuales.js'),'utf8')+'\n({sceneMarkup})');
for(let seed=38001;seed<38021;seed++){
 const s=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),a=s.cells[0],b=s.cells[1],c=s.cells[2];s.turn=1;
 s.eventState.active=[{id:'drought',target:a.id,start:1,end:3},{id:'rain',target:a.id,start:1,end:1}];
 a.water=0;b.water=m.need(b)+5;b.wetCycles=2;b.biomeId='plain';c.flood=.8;
 const before=JSON.stringify(s),world=m.worldScene(s),x=m.consequenceScene(s,a,world),y=m.consequenceScene(s,b,world),z=m.consequenceScene(s,c,world);
 ck(world.droughtRegions===1);ck(x.some(l=>l.visualId==='scene.rain'));ck(x.some(l=>l.visualId==='scene.localDry'));ck(y.some(l=>l.visualId==='scene.wetGreen'));ck(y.some(l=>l.visualId==='scene.worldDry'));ck(z.some(l=>l.visualId==='scene.localFlood'));ck(!y.some(l=>l.visualId==='scene.localFlood'));eq(JSON.stringify(s),before);
 for(const l of [...x,...y,...z]){ck(r.identityCards[l.cardId]?.visualId===l.visualId);ck(l.intensity>=0&&l.intensity<=1);ck(vis.sceneMarkup(l,3,3).includes(l.cardId));}
 const q=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true);
 for(let i=0;i<20;i++){m.cycle(q);cycles++;const snap=JSON.stringify(q),v=m.view(q);eq(JSON.stringify(q),snap);ck(v.cells.every(c=>c.sceneLayers.every(l=>r.identityCards[l.cardId]?.visualId===l.visualId)));ck(v.scene.droughtRegions===q.cells.filter(c=>m.eventActive(q,'drought',c.id,q.turn)).length);}
}
console.log(JSON.stringify({visibleConsequenceChecks:checks,controlledSeeds:20,naturalCycles:cycles,sceneCards:Object.values(r.identityCards).filter(c=>c.sourceId.startsWith('scene.')).length}));
