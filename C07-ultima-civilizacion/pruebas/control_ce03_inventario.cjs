'use strict';
// CE03.01: independent source census. No new rules or visual assets.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const root=path.join(__dirname,'..'),src=path.join(root,'src'),dist=path.join(root,'dist');
const r=m.registrySnapshot(),published=JSON.parse(fs.readFileSync(path.join(dist,'registro.json'),'utf8'));
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const get=expr=>vm.runInNewContext(core+'\n('+expr+')',{module:{exports:{}}});
const sourceVisuals=vm.runInNewContext(fs.readFileSync(path.join(src,'diseño/visuales.js'),'utf8')+'\nVISUALS');
const renderer=vm.runInNewContext(fs.readFileSync(path.join(dist,'ui.js'),'utf8').split('const $=id=>')[0]+'\n({VISUALS,IDENTITY_CARDS,visualAsset})');
const expected=new Map();
const add=(category,id,definition,source,origin)=>{
 const key=category+'.'+id;assert(!expected.has(key),'duplicate source identity '+key);
 expected.set(key,{category,id,definition,source,origin});
};
const each=(category,table,source)=>{for(const [id,d] of Object.entries(table))add(category,id,d,source,category==='context'?'contextDeclaration':'canonicalRegistry');};
each('biome',r.biomes,'ambientes/catalogo.js');
each('settlement',r.settlements,'ambientes/catalogo.js');
each('entity',r.entities,'datos/registro.js');
for(const [id,d] of Object.entries(r.entities))if(d.prototype)for(const tier of Object.keys(r.structureScale))add('structure',id+'.'+tier,{...d,visualId:d.visualId+'.'+tier,entityType:id},'datos/entidades.js','derivedPrototype');
each('resource',r.resources,'datos/recursos.js');
each('technology',r.technologies,'datos/reglas.js');
each('action',r.actions,'datos/acciones.js');
each('event',r.events,'datos/eventos.js');
each('context',Object.fromEntries(r.eventContexts.map(x=>[x.id,x])),'datos/eventos.js');
each('migration',r.migrationLinks,'datos/migracion.js');
each('maintenance',r.maintenanceLinks,'datos/mantenimiento.js');
each('expansion',r.expansions,'datos/expansion.js');
each('ending',r.endingModel.definitions,'historia/desenlaces.js');
each('legacy',r.endingModel.trials,'historia/desenlaces.js');
each('orientation',r.orientations,'datos/orientaciones.js');
for(const o of Object.values(r.orientations))for(const d of Object.values(o.suborientations))add('suborientation',d.id,d,'datos/orientaciones.js','canonicalRegistry');
each('presentation',get('PRESENTATION_IDENTITIES'),'datos/identidades.js');
each('presentation',get('islandEconomyIdentities()'),'datos/identidades.js');
each('presentation',get('NAVAL_IDENTITIES'),'datos/identidades-marinas.js');
const exactKeys=(a,b,msg)=>assert.deepEqual([...a].sort(),[...b].sort(),msg);
exactKeys(Object.keys(r.identityCards),expected.keys(),'exact core identity inventory');
const coreCount=expected.size;
const covered=new Set(Object.values(r.identityCards).map(c=>c.visualId));
for(const id of Object.keys(sourceVisuals))if(!covered.has(id))add('visual',id,{visualId:id},'diseño/visuales.js','buildOnlyReference');
exactKeys(Object.keys(published.identityCards),expected.keys(),'exact built identity inventory');
exactKeys(Object.keys(renderer.IDENTITY_CARDS),expected.keys(),'exact renderer identity inventory');
// EX01.01 adds four presentation cards to the frozen CE03 census.
const addedPresentationIds=['state.warActive','water.lake.polluted','state.vegetation.loss','context.wildfire.vegetationLoss'];
for(const id of addedPresentationIds){
 const key='presentation.'+id;
 assert.equal(expected.get(key)?.category,'presentation',key);
 assert.equal(published.identityCards[key].visualId,id,key);
}
assert.equal(expected.size,234,'versioned identity census');
const json=x=>JSON.stringify(x);
const cards=[],categoryCounts={},statusCounts={},visualCounts={},issues=[],sharedVisuals={};
const physicalCategories=new Set(['context','migration','maintenance','expansion','ending','orientation','suborientation','event','presentation']);
const proposalEvents=new Set(['PROPOSED.faunaLoss']);
function classify(c,d){
 if(c.category==='visual')return 'presentationOnly';
 if(c.category==='event'&&d.experimentalRuntime&&c.status==='experimental')return 'separateExperimentalResolver';
 if(c.status==='pending'||c.status==='disabled')return 'pendingOrDisabled';
 if(c.status.startsWith('experimental')||c.status==='provisional')return 'experimental';
 if(c.category==='biome'||c.category==='settlement'||c.category==='entity'||c.category==='structure'||c.category==='resource'||c.category==='technology')return 'definition';
 return 'registeredRuntime';
}
function resolveVisual(id){
 const chain=[],seen=new Set();let k=id;
 while(true){assert(!seen.has(k),'cyclic visual '+id);seen.add(k);chain.push(k);const x=renderer.VISUALS[k];assert(x,'missing visual '+k);if(!x.alias)return {kind:k==='visual.placeholder'?'placeholder':chain.length>1?'alias':'direct',root:k,chain};k=x.alias;}
}
function issue(c,field,reason,target=null){issues.push({cardId:c.id,field,reason,target});}
function fields(c,d){
 const status=classify(c,d),isPending=status==='pendingOrDisabled';
 const chain={eventId:c.eventId??null,subeventId:c.subeventId??null,conditionIds:c.conditionIds??[],entityType:c.entityType??null,consequenceId:c.consequenceId??null,effectIds:c.effectIds??[],visualId:c.visualId};
 // Presence is not proof of causal execution. CE03.02/.03 review these links.
 if(c.eventId&&!r.events[c.eventId]){
  const ref=r.identityEventReferences[c.eventId];
  if(!ref)issue(c,'eventId','unresolvedEvent',c.eventId);
  else if(ref.status==='pending'){assert(proposalEvents.has(c.eventId)&&isPending&&!ref.functionId,'proposal cannot activate '+c.id);}
  else {assert.equal(ref.status,'experimental');assert.equal(ref.systemId,c.systemId);assert.equal(ref.consequenceId,c.consequenceId);assert.equal(json(ref.conditionIds),json(c.conditionIds));}
 }
 if(c.entityType&&!r.entities[c.entityType])issue(c,'entityType','unresolvedEntity',c.entityType);
 for(const id of chain.conditionIds)if(!r.conditions[id])issue(c,'conditionIds','unresolvedCondition',id);
 if(c.consequenceId&&!r.consequences[c.consequenceId])issue(c,'consequenceId','unresolvedConsequence',c.consequenceId);
 for(const id of chain.effectIds)if(!r.eventEffects[id]&&!r.orientationEffects[id])issue(c,'effectIds','unresolvedEffect',id);
 if(physicalCategories.has(c.category)&&!isPending&&c.category==='presentation'&&c.eventId&&!c.consequenceId)issue(c,'consequenceId','presentationEventMissingConsequence');
 if(c.category==='event'&&d.experimentalRuntime&&c.status==='disabled')issue(c,'status','disabledProbabilityWithSeparateExperimentalResolver',d.experimentalRuntime);
 if(c.category==='entity'&&c.sourceId==='road'&&c.scope==='entity')issue(c,'scope','roadIsRouteNotRegionalInstance');
 if(c.category==='context'&&c.status==='experimental'&&r.consequences[c.consequenceId]?.status==='pending')issue(c,'consequenceId','experimentalContextWithPendingConsequence',c.consequenceId);
 return chain;
}
for(const [key,e] of expected){
 const c=published.identityCards[key],d=e.definition;assert.equal(c.id,key);assert.equal(c.sourceId,e.id);assert.equal(c.category,e.category);
 assert.equal(typeof c.name,'string');assert(c.name.length>0);assert.equal(typeof c.status,'string');assert(c.status.length>0);
 assert(c.systemId&&r.systems[c.systemId],'valid system '+key);assert(fs.existsSync(path.join(src,e.source)),'owner source '+e.source);
 assert.equal(typeof c.visualId,'string');assert(c.visualId.length>0);
 assert.equal(json(renderer.IDENTITY_CARDS[key]),json(c),'renderer card parity '+key);
 if(e.origin!=='buildOnlyReference')assert.equal(json(r.identityCards[key]),json(c),'core card parity '+key);
 if(d.visualId)assert.equal(c.visualId,d.visualId,'canonical visual identity '+key);
 for(const field of ['conditionIds','effectIds']){assert(Array.isArray(c[field]),key+' '+field);assert.equal(new Set(c[field]).size,c[field].length,'unique links '+key+' '+field);}
 const visual=resolveVisual(c.visualId),status=classify(c,d),chain=fields(c,d);
 assert(renderer.visualAsset(c.visualId),'visual reference resolves '+key);
 categoryCounts[c.category]=(categoryCounts[c.category]??0)+1;statusCounts[status]=(statusCounts[status]??0)+1;visualCounts[visual.kind]=(visualCounts[visual.kind]??0)+1;
 (sharedVisuals[c.visualId]??=[]).push(key);
 cards.push({cardId:key,sourceId:e.id,category:c.category,source:e.source,origin:e.origin,systemId:c.systemId,declaredStatus:c.status,inventoryStatus:status,scope:c.scope??null,chain,visual,causalContract:c.causalContract??null});
}
exactKeys(Object.keys(renderer.VISUALS),Object.keys(sharedVisuals),'every generated visual reference accounted for');
assert.equal(Object.keys(sharedVisuals).length,221,'versioned visual census');
assert.equal(Object.values(r.events).filter(e=>e.status==='active').length,9);
assert.equal(r.eventContexts.filter(e=>e.status==='pending').length,2);
assert.equal(categoryCounts.orientation,6);assert.equal(categoryCounts.suborientation,11);
assert.equal(r.identityEventReferences['PROPOSED.faunaLoss'].status,'pending');
assert.equal(r.events['PROPOSED.faunaLoss'],undefined,'proposal not inserted in probability catalog');
assert.deepEqual(issues,[],'nine baseline identity issues resolved or explicitly classified');
assert.equal(cards.filter(c=>c.inventoryStatus==='presentationOnly').length,expected.size-coreCount);
assert.equal(Object.values(categoryCounts).reduce((a,b)=>a+b,0),expected.size);
const manifest={scope:'identity census and reference classification; no claim of causal execution or artwork readiness',coreCards:coreCount,buildOnlyCards:expected.size-coreCount,totalCards:expected.size,visualIds:Object.keys(sharedVisuals).length,categoryCounts,statusCounts,visualCounts,sharedVisualIds:Object.entries(sharedVisuals).filter(([,ids])=>ids.length>1).map(([id,ids])=>({id,cards:ids})),issues,cards};
fs.writeFileSync(path.join(dist,'ce03_identity_inventory.json'),JSON.stringify(manifest,null,2));
const readback=JSON.parse(fs.readFileSync(path.join(dist,'ce03_identity_inventory.json'),'utf8'));assert.equal(readback.cards.length,expected.size);
assert.equal(new Set(readback.cards.map(x=>x.cardId)).size,expected.size);
console.log(JSON.stringify({ce03Inventory:{coreCards:coreCount,buildOnlyCards:expected.size-coreCount,totalCards:expected.size,visualIds:Object.keys(sharedVisuals).length,categoryCounts,statusCounts,visualCounts,sharedVisualIds:manifest.sharedVisualIds.length,issues,manifest:'dist/ce03_identity_inventory.json'}}));
