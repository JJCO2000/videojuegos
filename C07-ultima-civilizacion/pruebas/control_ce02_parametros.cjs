'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const ck=(x,msg)=>assert(x,msg),eq=(a,b,msg)=>assert.deepEqual(a,b,msg);
function replaceOne(source,a,b){eq(source.split(a).length,2,'unique source '+a);return source.replace(a,b);}
const reverse=[["z.b.scarcity<a.scarcity+SOCIETY_RULES.flightScarcityTolerance","z.b.scarcity<a.scarcity+.15"],["z.b.unrest<a.unrest+SOCIETY_RULES.flightUnrestTolerance","z.b.unrest<a.unrest+.12"],["a.pop<a.initialPop*SOCIETY_RULES.flightPopulationThreshold?SOCIETY_RULES.flightCollapsePressure:0","a.pop<a.initialPop*.22?.65:0"],["s.cells[j].scarcity<c.scarcity+SOCIETY_RULES.flightScarcityTolerance","s.cells[j].scarcity<c.scarcity+.15"],["s.cells[j].unrest<c.unrest+SOCIETY_RULES.flightUnrestTolerance","s.cells[j].unrest<c.unrest+.12"],["base[c.id]<c.initialPop*SOCIETY_RULES.flightPopulationThreshold?SOCIETY_RULES.flightCollapsePressure:0","base[c.id]<c.initialPop*.22?.65:0"],["flightRate:.15,reliefEffect:.34,flightPopulationThreshold:.22,flightCollapsePressure:.65,flightUnrestTolerance:.12,flightScarcityTolerance:.15","flightRate:.15,reliefEffect:.34"],["(1-POLLUTION_RULES.decayShare-fraction)*prev[c.id].poll","(.9-fraction)*prev[c.id].poll"],["activeEmission*POLLUTION_RULES.wasteFromEmissionShare","activeEmission*.35"],["decayed+=POLLUTION_RULES.decayShare*c.poll","decayed+=.1*c.poll"],["wasteLeak:.18,wasteRetention:.60,decayShare:.10,transportShare:.50,wasteFromEmissionShare:.35","wasteLeak:.18,wasteRetention:.60"],["Math.min(POLLUTION_RULES.transportShare,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*POLLUTION_RULES.transportShare):POLLUTION_RULES.transportShare","Math.min(.5,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*.5):.5"]];
let prior=core;for(const [a,b] of reverse)prior=replaceOne(prior,a,b);
function engine(source){return vm.runInNewContext(source+'\n({newWorld,cycle,action,view,endingStatus,pollutionTransport,pollutionFraction,stepProduction,stepWater,migrationStep,society,POLLUTION_RULES,SOCIETY_RULES})',{module:{exports:{}}});}
const current=engine(core),historical=engine(prior);
let worlds=0,cycles=0,projections=0,massChecks=0;
for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'materials'],[seed,'settlement'],[seed,'settlement','balanced','standard','hell',true,true,true,true]]){
 const a=current.newWorld(...args),b=historical.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'initial state');worlds++;
 for(const s of [a,b]){s.cells[0].poll=9;s.cells[0].waste=6;s.cells[1].unrest=.7;s.cells[1].scarcity=.8;s.cells[1].pop=Math.max(1,Math.floor(s.cells[1].initialPop*.2));}
 for(let t=0;t<24;t++){if(current.endingStatus(a).ended)break;current.cycle(a);historical.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'exact same state '+args.join('/')+' '+t);cycles++;
 const m=a.mass;ck(Math.abs(m.before+m.emitted-m.removed-m.decayed-m.exported-m.after)<1e-7,'pollution conservation');massChecks++;
 if(t===0||t===23){eq(JSON.stringify(current.view(a)),JSON.stringify(historical.view(b)),'same projection');projections++;}
 }
}
const R=current.POLLUTION_RULES;ck(R.decayShare+R.transportShare<=1,'nonnegative retention');
const variants=[['decayShare:.10','decayShare:.20'],['transportShare:.50','transportShare:.25'],['wasteFromEmissionShare:.35','wasteFromEmissionShare:.70']];
const probe=e=>{const s=e.newWorld(42,'probabilistic');const c=s.cells[0];c.poll=100;c.waste=0;c.industry=1;const prev=s.cells.map(z=>({...z})),transport=e.pollutionTransport(prev);e.stepProduction(s,prev,[],transport);return {decayed:transport.decayed,moving:e.pollutionFraction({lake:false}),waste:c.waste,poll:c.poll};};
const reference=probe(current),observed=variants.map(([a,b])=>probe(engine(replaceOne(core,a,b))));
ck(reference.decayed===10&&reference.moving===.5&&reference.waste>0,'nontrivial pollution probe');
eq(observed[0].decayed,20,'canonical decay affects ledger');ck(observed[0].poll<reference.poll,'canonical decay also changes retained stock');
eq(observed[1].moving,.25,'canonical transport share affects fraction');
eq(observed[2].waste,reference.waste*2,'canonical emission waste share affects stock');
const migrationRefs=['src/sistemas/sociedad.js','src/sistemas/migracion.js'];
const commonKeys=['flightPopulationThreshold','flightCollapsePressure','flightUnrestTolerance','flightScarcityTolerance'];
for(const filename of migrationRefs){const content=fs.readFileSync(path.join(__dirname,'..',filename),'utf8');for(const key of commonKeys)ck(content.includes('SOCIETY_RULES.'+key),filename+' uses '+key);}
console.log(JSON.stringify({ce02SharedParameters:{worlds,cycles,projections,massChecks,isolatedParameterProbes:variants.length,sharedMigrationKeys:commonKeys.length,sourceFiles:migrationRefs.length,reference,observed,scope:'exact A/B under current coefficients, pollution perturbations and source migration links'}}));
