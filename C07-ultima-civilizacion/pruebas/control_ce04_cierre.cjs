'use strict';
(function closure(){
 const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
 const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),repo=path.join(root,'..'),base='be37c301ba6074b6ae7f927704725b2dc0f665b0',prefix='C07-ultima-civilizacion/';
 const git=(...args)=>cp.execFileSync('git',['-C',repo,...args],{encoding:'utf8',maxBuffer:16*1024*1024});
 const hash=x=>crypto.createHash('sha256').update(x).digest('hex'),read=name=>JSON.parse(fs.readFileSync(path.join(dist,name+'.json'),'utf8'));
 const files=['ce04_system_inventory','ce04_flow_evidence','ce04_worker_evidence','ce04_physical_evidence','ce04_economic_evidence','ce02_closure_evidence','ce03_causal_evidence'];
 const data=Object.fromEntries(files.map(n=>[n,read(n)]));
 const equal=(x,y,msg)=>assert.equal(x,y,msg);
 function accept(d){
  const s=d.ce04_system_inventory,f=d.ce04_flow_evidence,w=d.ce04_worker_evidence,p=d.ce04_physical_evidence,e=d.ce04_economic_evidence,h=d.ce02_closure_evidence,c=d.ce03_causal_evidence;
  for(const [k,v] of Object.entries({systems:31,coveredSystems:31,entryPoints:84,links:51,anchorChecks:102,orderedSteps:32}))equal(s.verified[k],v,'system '+k);
  equal(Object.keys(s.cards).length,31);equal(s.links.length,51);
  equal(new Set(s.links.map(x=>[x.from,x.to,x.field].join('|'))).size,51);
  equal(new Set(s.links.flatMap(x=>[x.from,x.to])).size,31);
  for(const x of s.links)assert(s.cards[x.from]&&s.cards[x.to]&&x.producerAnchor&&x.consumerAnchor&&x.latency);
  equal(Object.values(s.cards).filter(x=>x.authority==='authority').length,1);equal(s.cards.worker.authority,'authority');
  for(const [k,v] of Object.entries({pairs:30,cycles:360,projections:360,phaseAssertions:1080,manual:12,automatic:3,rejected:39,validatorChecks:15}))equal(f[k],v,'flow '+k);
  equal(Object.keys(f.modeCoverage).length,10);assert(Object.values(f.modeCoverage).every(x=>x===36));
  for(const [k,v] of Object.entries({commands:129,rejected:72,nonMutatingQueriesAndRejections:81,cycles:36,resets:3,cloneChecks:3}))equal(w[k],v,'Worker '+k);
  equal(p.pairs,9);equal(p.cycles,216);equal(p.directedCases,9);
  for(const [k,v] of Object.entries({water:216,pollution:216,mineral:432,population:216,militaryFood:144,tradeCapacity:8640,foreignPayments:72}))equal(p.balances[k],v,'physical '+k);
  assert(p.coverage.trades>0&&p.coverage.foreign>0&&p.coverage.militaryAllocations>0);
  const seeds=[42,43,44],physical=['pollutionWaterFoodPopulationSociety','priorWaterToIndustry','oreImportNextCycle'],economic=['foreignPayment','constructionProduction','wearProduction','scarcityMigration'];
  function sampleSet(rows,kinds){equal(rows.length,seeds.length*kinds.length);for(const seed of seeds)for(const chain of kinds)equal(rows.filter(x=>x.seed===seed&&x.chain===chain).length,1,'unique sample '+seed+'/'+chain);}
  sampleSet(p.samples,physical);sampleSet(e.samples,economic);
  for(const x of p.samples){if(x.chain===physical[0]){assert(x.polluted.water<x.clean.water&&x.polluted.foodOutput<x.clean.foodOutput&&x.polluted.scarcity>x.clean.scarcity&&x.polluted.risk>x.clean.risk&&x.polluted.unrest>x.clean.unrest);}else if(x.chain===physical[1]){assert(x.wet.consumed>0&&x.dry.consumed===0&&x.wet.goods>x.dry.goods&&x.wet.emission>x.dry.emission&&x.dry.waterNow>0);}else{assert(x.imported>0&&x.nextConsumed>0&&x.blockedConsumed===0);}}
  for(const [k,v] of Object.entries({foreignCases:12,settlementChecks:24,constructionCases:3,scienceCases:3,wearCases:3,migrationCases:3,ownershipCases:3}))equal(e[k],v,'economic '+k);
  for(const x of e.samples){if(x.chain===economic[0])assert(x.amount>0&&x.payment>0&&x.seller!==x.buyer);else if(x.chain===economic[1])assert(x.after>x.before);else if(x.chain===economic[2])assert(x.healthyCondition>x.damagedCondition&&x.healthyWater>x.damagedWater&&x.healthyFood>x.damagedFood);else assert(x.departed>0&&x.arrivalCycle>3);}
  equal(h.pairs,40);equal(h.cycles,1440);equal(h.projections,160);equal(h.accepted,304);equal(h.rejected,40);equal(h.reliefCases,90);equal(h.inventoryFields,924);equal(h.numericKeys,435);equal(h.candidateGit,git('rev-parse','HEAD').trim(),'historical evidence belongs to current CI checkout');
  equal(c.cards,179);equal(c.buildOnly,16);equal(c.contextualKinds.length,11);equal(c.closureNegative,4);equal(c.activeEventCases,9);
 }
 accept(data);
 const mutations=[
 d=>d.ce04_system_inventory.links.pop(),
 d=>d.ce04_flow_evidence.rejected=0,
 d=>d.ce04_worker_evidence.nonMutatingQueriesAndRejections=0,
 d=>d.ce04_physical_evidence.samples.pop(),
 d=>{const x=d.ce04_physical_evidence.samples.find(x=>x.chain==='oreImportNextCycle');x.nextConsumed=0;},
 d=>d.ce04_economic_evidence.settlementChecks=0,
 d=>{const x=d.ce04_economic_evidence.samples.find(x=>x.chain==='constructionProduction');x.after=x.before;},
 d=>d.ce02_closure_evidence.candidateGit='old evidence',
 d=>d.ce03_causal_evidence.contextualKinds.pop()
 ];
 for(const mutate of mutations){const d=JSON.parse(JSON.stringify(data));mutate(d);assert.throws(()=>accept(d),'incomplete evidence must reject closure');}
 equal(git('rev-parse',base+'^{commit}').trim(),base);
 const oldTree=git('ls-tree','-r','-z','--name-only',base,'--',prefix+'src').split('\0').filter(Boolean);
 const newTree=git('ls-tree','-r','-z','--name-only','HEAD','--',prefix+'src').split('\0').filter(Boolean);
 assert.deepEqual(newTree,oldTree,'no added or removed runtime files');
 const worker=prefix+'src/background/worker.js',changed=[];
 // Original CE04 gate is frozen at the approved CE04 commit, not retroactively weakened.
 const approvedCE04='b10f12ca0affcac1aa04ccaf0cc852fc9d047d77',approvedRepair='adbf9896158e9b70c1aaac35dc54929bc90f9a70';
 equal(git('rev-parse',approvedCE04+'^{commit}').trim(),approvedCE04);
 equal(git('rev-parse',approvedRepair+'^{commit}').trim(),approvedRepair);
 const repairFiles=[prefix+'src/sistemas/civilizaciones.js',prefix+'src/sistemas/diagnostico.js',prefix+'src/datos/acciones.js',prefix+'src/formulas/ambiente.js',prefix+'src/sistemas/ciclo.js',prefix+'src/datos/contratos_formulas.js',prefix+'src/sistemas/eventos.js'],currentRepairChanges=[],topologyChanges=[];
 const topologyBase='16e852ea6ae3bc91885426148b451eb2ea5d4df4',topologyFiles=['datos/base.js','datos/contratos_formulas.js','sistemas/guerra.js','sistemas/migracion.js','sistemas/sociedad.js','sistemas/civilizaciones.js','sistemas/hidrologia.js','sistemas/contaminacion.js','sistemas/geografia.js','background/motor.js','sistemas/eventos.js','background/worker.js','diseño/ui.js'].map(p=>prefix+'src/'+p);
 equal(git('rev-parse',topologyBase+'^{commit}').trim(),topologyBase);
 for(const file of oldTree){const before=git('show',base+':'+file),approved=git('show',approvedCE04+':'+file),after=fs.readFileSync(path.join(repo,file),'utf8');if(before!==approved){changed.push(file);equal(file,worker,'only Worker change in historical CE04');}const repaired=git('show',approvedRepair+':'+file);if(repaired!==approved){currentRepairChanges.push(file);assert(repairFiles.includes(file),'unexpected historical repair '+file);}if(after!==repaired){topologyChanges.push(file);assert(topologyFiles.includes(file),'unexpected post-repair runtime change '+file);equal(after,git('show',topologyBase+':'+file),'exact authorized topology source '+file);}}
 assert.deepEqual(changed,[worker]);assert.deepEqual(currentRepairChanges.sort(),repairFiles.sort());assert.deepEqual(topologyChanges.sort(),topologyFiles.sort());
 const result={baselineCE03:base,candidateGit:git('rev-parse','HEAD').trim(),runtimeFiles:oldTree.length,unchangedRuntimeFiles:oldTree.length-1,changedRuntimeFiles:changed,historicalCE04Commit:approvedCE04,currentRepairChanges,topologyChanges,topologyBase,currentUnchangedRuntimeFiles:oldTree.length-new Set([worker,...currentRepairChanges,...topologyChanges]).size,approvedRepair,negativeAcceptanceTests:mutations.length,evidenceHashes:Object.fromEntries(files.map(n=>[n,hash(fs.readFileSync(path.join(dist,n+'.json')))])),naturalMineralShipments:data.ce04_physical_evidence.coverage.shipmentsOre,scope:'combined evidence and exact runtime source comparison to accepted CE03; sampled propagation, not all 51 links independently perturbed; Node only, no balance, art or browser acceptance'};
 fs.writeFileSync(path.join(dist,'ce04_closure_evidence.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({ce04Closure:result}));
})();
