'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),src=path.join(root,'src'),core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const spec=require('../experimentos/expansion-costos-progresivos/parametros_auxiliares_ce02.json');
const ck=(x,m)=>assert(x,m),eq=(a,b,m)=>assert.deepEqual(a,b,m);
const get=expr=>vm.runInNewContext(core+'\n('+expr+')',{module:{exports:{}}});
const registry=require('./motor.cjs').registrySnapshot(),main=Object.values(registry.formulaContracts).filter(x=>x.kind==='parameterCatalog');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8'),names=[...build.match(/names=\[([^\n]+)\]/)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]);
const sources=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(src,n),'utf8')]));
ck(core.startsWith(names.map(n=>sources[n]).join('\n')+'\n'),'exact compiled source list');
const leaf=(v,key='$')=>v!==null&&typeof v==='object'&&!Array.isArray(v)?Object.entries(v).flatMap(([k,x])=>leaf(x,key==='$'?k:key+'.'+k)):[{key,value:v}];
const match=(pattern,key)=>{const p=pattern.split('.'),k=key.split('.');return p.length===k.length&&p.every((x,i)=>x==='*'||x===k[i]);};
const range={unit:x=>Number.isFinite(x)&&x>=0&&x<=1,unitPositive:x=>Number.isFinite(x)&&x>0&&x<=1,positive:x=>Number.isFinite(x)&&x>0,nonnegative:x=>Number.isFinite(x)&&x>=0,atLeastOne:x=>Number.isFinite(x)&&x>=1,positiveInteger:x=>Number.isInteger(x)&&x>0,nonnegativeInteger:x=>Number.isInteger(x)&&x>=0,index100:x=>Number.isFinite(x)&&x>=0&&x<=100,text:x=>typeof x==='string'&&x.length>0,nullText:x=>x===null||typeof x==='string'&&x.length>0,boolean:x=>typeof x==='boolean',function:x=>typeof x==='function',idList:x=>Array.isArray(x)&&x.every(y=>typeof y==='string'&&y.length>0)&&new Set(x).size===x.length,numericList:x=>Array.isArray(x)&&x.length>0&&x.every(y=>Number.isFinite(y)&&y>=0)&&new Set(x).size===x.length,scope:x=>['region','entity','route','pair','civilization'].includes(x),clock:x=>['cycle','decision'].includes(x)};
const aux=Object.entries(spec.catalogs).map(([id,c])=>({id,...c,parameterSchema:Object.fromEntries(c.fields.flatMap(row=>{const [keys,unit,r,horizon]=row.split('|');return keys.split(' ').map(k=>[k,{unit,range:r,horizon}]);}))}));
const contracts=[...main,...aux],values=get('Object.fromEntries(['+contracts.map(c=>'['+JSON.stringify(c.id)+','+c.id+']').join(',')+'])');
let auxLeaves=0,auxPatterns=0,mainLeaves=0,numericLeaves=0;
const indexed=[];
for(const c of contracts){
 const v=values[c.id],keys=Object.keys(c.parameterSchema),seen=new Set();
 const owner=c.id.split('.')[0];ck(typeof sources[c.source]==='string'&&new RegExp('\\b'+owner+'\\b').test(sources[c.source]),c.id+' owner exists');
 for(const x of leaf(v)){const patterns=keys.filter(k=>match(k,x.key));eq(patterns.length,1,c.id+'.'+x.key+' exact schema');const d=c.parameterSchema[patterns[0]];seen.add(patterns[0]);ck(d.unit&&d.horizon&&range[d.range]?.(x.value),c.id+'.'+x.key+' admissibility '+d.range);
  const numeric=typeof x.value==='number'||Array.isArray(x.value)&&x.value.some(y=>typeof y==='number');indexed.push({catalog:c.id,source:c.source,key:x.key,unit:d.unit,horizon:d.horizon,numeric});if(numeric)numericLeaves++;
  if(c.fields)auxLeaves++;else mainLeaves++;
 }
 eq([...seen].sort(),keys.sort(),c.id+' exact field patterns');if(c.fields)auxPatterns+=keys.length;
}
const graph=registry.formulaAuxiliaryContracts,auxCatalogIds=Object.values(graph).filter(x=>x.kind==='supportingCatalog'||x.kind==='parameter').map(x=>x.id);
const known=new Set([...contracts.map(c=>c.id.split('.')[0]),...Object.keys(graph),...Object.keys(registry.formulaContracts)]);
const nonParameterDeclarations={ACTION_HANDLERS:'dispatch',CONTEXT_EFFECT_LINKS:'identity links',EVENT_CONTEXTS:'identity declarations',EXPANSION_BLOCKS:'messages',PRESENTATION_IDENTITIES:'presentation identity',NAVAL_IDENTITIES:'naval presentation identities',NAVAL_VISUAL_IDS:'naval visual references',MAINTENANCE_LINKS:'identity links',MIGRATION_LINKS:'identity links',RESOURCES:'resource identity',TRADE_RESOURCES:'derived resource selection',MATERIAL_RECIPE:'recipe references',DIFFICULTY_LABELS:'display names',SYSTEMS:'source map',ENTITY_TYPES:'derived identity',ENDING_DEFINITIONS:'ending identity',CIV_ACCOUNT_FIELDS:'account schema',ACTIVE_EVENTS:'derived activation',FORMULA_DOMAINS:'metadata',FORMULA_SIGNATURES:'metadata',FORMULA_CONTRACT_DETAILS:'metadata',FORMULA_OPTIONAL_INPUTS:'metadata',FORMULA_AUXILIARY_CONTRACTS:'metadata',PARAMETER_CATALOG_SCHEMAS:'metadata',FORMULA_CATALOG_DEPENDENCIES:'metadata'};
let namedDeclarations=0;const missing=[];
for(const [file,s] of Object.entries(sources))for(const m of s.matchAll(/^const\s+([A-Z][A-Z0-9_]+)\s*=/gm)){namedDeclarations++;if(!known.has(m[1])&&!Object.hasOwn(nonParameterDeclarations,m[1]))missing.push(file+':'+m[1]);}
eq(missing,[],'no unclassified named catalog declaration');
for(const id of auxCatalogIds)ck(id==='rows'||Object.hasOwn(spec.catalogs,id),id+' auxiliary parameter classification');
eq(values.COUNT,values.N*values.N,'derived grid count');
const rows=get('rows');eq(rows.length,Object.keys(values.catalog).length,'canonical raw row count');
for(const row of rows){const [id,scope,base,requires,cooldown,effect,visualId]=row,entry=values.catalog[id];eq(JSON.stringify([entry.id,entry.scope,entry.base,entry.requires,entry.cooldown,entry.effect,entry.visualId]),JSON.stringify(row),'raw row projection '+id);}
const E=values.EVENT_RULES, runtime=values.EVENT_RUNTIME, effects=values.EVENT_EFFECTS, tech=values['RULES.tech'], mods=values.TECH_EFFECTS;
for(const [id,e] of Object.entries(runtime)){ck(Object.hasOwn(values.catalog,id),id+' probability row');if(e.durationKey)ck(Number.isInteger(E[e.durationKey])&&E[e.durationKey]>0,id+' duration reference');for(const k of e.effects)ck(Object.hasOwn(effects,k),id+' effect reference');}
for(const [id,e] of Object.entries(effects))if(e.parameter)ck(Number.isFinite(E[e.parameter]),id+' effect parameter reference');
eq(Object.keys(tech).sort(),Object.keys(mods).sort(),'technology rows and modifiers exact');for(const [id,t] of Object.entries(tech)){ck(Object.hasOwn(E.scienceRarityWeights,t.rarity)&&(!t.prereq||Object.hasOwn(tech,t.prereq)),id+' rarity/prerequisite');}
for(const [id,d] of Object.entries(values.EXPANSION_TYPES)){ck(Object.hasOwn(values.catalog,d.eventId)&&values.catalog[d.eventId].requires.includes(d.demandId)&&(!d.requiredTech||Object.hasOwn(tech,d.requiredTech)),id+' expansion reference');}
for(const [id,o] of Object.entries(values.ORIENTATIONS)){eq(o.id,id,'orientation owner');for(const [key,b] of Object.entries(o.suborientations)){eq(b.id,id+'.'+key,'suborientation key');eq(b.parentOrientationId,id,'orientation parent');ck(Object.hasOwn(registry.systems,b.systemId),'orientation system');}}
const R=values.EXPANSION_RULES;ck(R.budgetOptions.includes(R.initialBudget)&&Array.from(R.budgetOptions).every((x,i,a)=>i===0||x>a[i-1]),'valid sorted budget options');
ck(values.POLLUTION_RULES.decayShare+values.POLLUTION_RULES.transportShare<=1,'pollution fractions');
ck(values.MILITARY_RULES.baseLoss<=values.MILITARY_RULES.maxLoss,'military bounds');
const tr=values.TRADE_RULES;ck(Math.abs(tr.fertilityWeight+tr.mineralWeight+tr.accessWeight+tr.stabilityWeight+tr.connectionWeight-1)<1e-12,'value weights');
const anchors=spec.manualConsumerAnchors.map(([catalog,pattern,source,anchor,why])=>{ck(Object.hasOwn(values,catalog)&&sources[source]?.includes(anchor)&&indexed.some(x=>x.catalog===catalog&&match(pattern,x.key)),catalog+' reviewed source anchor '+anchor);return {catalog,pattern,source,anchor,why};});
for(const q of spec.localRules)ck(sources[q.source]?.includes(q.anchor)&&q.owner&&q.unit&&q.range&&q.horizon&&q.decision,q.id+' local owner anchor');
for(const e of Object.values(runtime))if(e.durationKey)anchors.push({catalog:'EVENT_RULES',pattern:e.durationKey,source:'sistemas/eventos.js',anchor:'EVENT_RULES[spec.durationKey]',why:'duration selected from runtime row'});
for(const e of Object.values(effects))if(e.parameter)anchors.push({catalog:'EVENT_RULES',pattern:e.parameter,source:'datos/eventos.js',anchor:'EVENT_RULES[e.parameter]',why:'effect parameter selected from effect row'});
for(const a of anchors)ck(sources[a.source].includes(a.anchor),a.catalog+' consumer anchor');
const rules=sources['datos/reglas.js'],aliasRows=[...rules.matchAll(/\b([A-Za-z]\w*):([A-Z][A-Z_]+)\.([A-Za-z]\w*)\b/g)];
const aliases=Object.fromEntries(aliasRows.map(([,key,cat,field])=>[key,{cat,field}]));
// Lexical paths are candidates, not proof of execution. The explicit anchors above
// cover dynamic rows and selected aliases; the physical tests cover runtime effects.
const metadataFiles=new Set(['datos/contratos_formulas.js','datos/formulas.js','datos/registro.js','datos/identidades.js']);
const esc=x=>x.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
const lines=Object.entries(sources).filter(([file])=>!metadataFiles.has(file)).flatMap(([file,s])=>s.split('\n').map((text,i)=>({file,line:i+1,text})).filter(x=>!/^\s*\/\//.test(x.text)));
const keyReport=[];const unresolved=[];
for(const x of indexed.filter(x=>x.numeric)){
 const [head,...tail]=x.key.split('.'),root=x.catalog.split('.')[0],leafKey=x.key.split('.').at(-1),refs=[];
 for(const a of anchors)if(a.catalog===x.catalog&&match(a.pattern,x.key))refs.push({file:a.source,kind:'reviewedDynamic',anchor:a.anchor});
 const direct=new RegExp('\\b'+esc(x.catalog)+'\\s*\\.\\s*'+esc(head)+'\\b');
 const scalar=new RegExp('\\b'+esc(root)+'\\b');
 const aliasNames=Object.entries(aliases).filter(([,a])=>a.cat===x.catalog&&a.field===head).map(([k])=>k);
 for(const l of lines){
  if(l.file===x.source&&new RegExp('^const\\s+'+esc(root)+'\\b').test(l.text))continue;
  if(x.key==='$'&&scalar.test(l.text)){refs.push({file:l.file,line:l.line,kind:'scalarCandidate'});continue;}
  if(direct.test(l.text)){refs.push({file:l.file,line:l.line,kind:tail.length?'groupCandidate':'directCandidate'});continue;}
  if(aliasNames.some(k=>new RegExp('\\bRULES\\.'+esc(k)+'\\b').test(l.text))&&l.file!=='datos/reglas.js'){refs.push({file:l.file,line:l.line,kind:'facadeCandidate'});continue;}
  if(new RegExp('\\b'+esc(root)+'\\s*\\[').test(l.text)&&new RegExp('\\b'+esc(leafKey)+'\\b').test(l.text)){refs.push({file:l.file,line:l.line,kind:'indexedCandidate'});continue;}
  // Local aliases used in canonical formula functions: require both the
  // source binding and the field read, not just the field name globally.
  const source=sources[l.file];
  for(const b of source.matchAll(/\b([A-Za-z_$]\w*)\s*=\s*([A-Z][A-Z_]+)(?![\w.[])/g)){
   if(b[2]===root&&new RegExp('\\b'+esc(b[1])+'\\.'+esc(head)+'\\b').test(l.text)){refs.push({file:l.file,line:l.line,kind:'localAliasCandidate'});break;}
  }
 }
 const unique=[...new Map(refs.map(a=>[JSON.stringify(a),a])).values()];
 keyReport.push({catalog:x.catalog,key:x.key,refs:unique});
 if(!unique.length)unresolved.push(x.catalog+'.'+x.key);
}
console.log(JSON.stringify({ce02AuxiliaryInventory:{mainCatalogs:main.length,mainLeaves,auxiliaryCatalogs:aux.length,auxLeaves,auxPatterns,namedDeclarations,classifiedAuxiliaryGraph:auxCatalogIds.length,compiledFiles:names.length,numericLeaves,localRules:spec.localRules.length,reviewedAnchors:anchors.length,scope:'complete schemas for named catalogs, static reference candidates; semantic/runtime scope separate'}}));
console.log(JSON.stringify({ce02KeyCandidates:{numericLeaves,resolvedCandidates:keyReport.length-unresolved.length,unresolved,localPending:spec.localRules.filter(x=>x.decision.includes('pending')).map(x=>x.id),scope:'candidate census only; missing candidates must be resolved before CE02.06.03 closure'}}));
ck(auxLeaves>0&&mainLeaves>0&&namedDeclarations>0,'nonempty audit');

// CE02.06 gate: explicit source anchors for remaining nontrivial numeric
// literals outside named declarations and text/templates. This lexical scope
// is deliberate; it does not claim AST-level dependency or runtime coverage.
const mask=s=>s.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60/g,x=>x.replace(/[^\n]/g,' '));
const numericPattern=/(?<![\w$.])(?:0x[\da-fA-F]+|\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?![\w$])/g;
const classified=spec.inlineClassification.map(q=>{ck(sources[q.source]?.includes(q.anchor),q.source+' classification anchor '+q.anchor);return q;});
let inlineCount=0,classifiedCount=0;const remaining=[],literalRows=[];
for(const [file,source] of Object.entries(sources)){
 if(Object.hasOwn(spec.censusExclusions,file))continue;
 const clean=mask(source);let declaration=false;const rawLines=source.split('\n');
 for(const [i,line] of clean.split('\n').entries()){
  if(/^const\s+(?:[A-Z][A-Z0-9_]*|rows|relation20|war20)\s*=/.test(line))declaration=true;
  if(declaration){if(/;\s*$/.test(line))declaration=false;continue;}
  const raw=rawLines[i];
  for(const m of line.matchAll(numericPattern)){
   if(m[0]==='0'||m[0]==='1')continue;inlineCount++;
   const matches=classified.filter(q=>q.source===file&&raw.includes(q.anchor)).filter(q=>{let at=raw.indexOf(q.anchor);while(at>=0){if(m.index>=at&&m.index+m[0].length<=at+q.anchor.length)return true;at=raw.indexOf(q.anchor,at+1);}return false;});
   if(matches.length){classifiedCount++;literalRows.push({file,line:i+1,literal:m[0],ownerAnchors:matches.map(q=>q.anchor),classification:matches.map(q=>q.reason)});}
   else remaining.push({file,line:i+1,literal:m[0],context:raw.slice(Math.max(0,m.index-32),m.index+m[0].length+32)});
  }
 }
}
const reserved=new Set(spec.reservedProbabilityKeys);
const expansionIds=new Set(Object.values(values.EXPANSION_TYPES).map(e=>e.eventId));
function keyStatus(c,key){
 if(c==='relation20'||c==='war20')return 'historicalCalculatorNotIntegratedWar';
 if(c==='COUNT')return 'derivedNotEditable';
 if(c==='N')return 'fixedTopology';
 if(c==='EVENT_RULES'&&reserved.has(key.split('.')[0]))return 'reservedCalculatorNotIntegrated';
 if(c==='EVENT_RULES'&&key==='rainBase.jungle')return 'reservedBiome';
 if(c==='EVENT_RULES'&&key==='hydraulicProtection')return 'calculatorBranchNoActiveTechnology';
 if(c==='catalog'){
  if(key==='rain.base')return 'overriddenReferenceRainBase';
  const id=key.split('.')[0];if(Object.hasOwn(runtime,id))return 'activeEvent';
  if(expansionIds.has(id))return 'experimentalExpansion';
  if(['warDeclaration','battle','successionCrisis','secession','scienceOffer'].includes(id))return 'historicalReferenceDistinctIntegratedResolver';
  return 'reservedEventProbabilityNotRuntime';
 }
 if(c==='MORTALITY_PROFILES'&&values.MORTALITY_PROFILES[key.split('.')[0]]?.labOnly)return 'laboratoryOnly';
 if(c==='LEGACY_RULES'||c==='LEGACY_TRIALS')return 'experimentalLegacyNotValidatedVictory';
 return 'configured';
}
const numericIndex=keyReport.map(x=>({...x,status:keyStatus(x.catalog,x.key)}));
const manifest={sourceScope:names,mainCatalogs:main.length,auxiliaryCatalogs:aux.length,fields:indexed.map(x=>({...x,status:x.numeric?keyStatus(x.catalog,x.key):'metadataOrCategorical',refs:x.numeric?numericIndex.find(k=>k.catalog===x.catalog&&k.key===x.key)?.refs:undefined})),inline:{count:inlineCount,classified:classifiedCount,remaining,rows:literalRows,exclusions:spec.censusExclusions},localRules:spec.localRules,limits:'Static source candidates plus prior directed and regression tests; not a proof of execution of every key, numerical universality, balance or browser.'};
fs.writeFileSync(path.join(root,'dist','ce02_parameter_index.json'),JSON.stringify(manifest,null,2));
const readback=JSON.parse(fs.readFileSync(path.join(root,'dist','ce02_parameter_index.json'),'utf8'));
eq(readback.fields.length,indexed.length,'reproducible complete field index');
const statusCounts={};for(const x of numericIndex)statusCounts[x.status]=(statusCounts[x.status]??0)+1;
console.log(JSON.stringify({ce02Gate:{catalogs:contracts.length,fields:indexed.length,numericKeys:numericIndex.length,unresolved,localPending:spec.localRules.filter(x=>x.decision.includes('pending')).map(x=>x.id),inlineCount,classifiedCount,remaining,classifiedStatus:statusCounts,manifest:'dist/ce02_parameter_index.json',scope:'lexical source and explicit anchors; no claim of all-key runtime perturbation'}}));
eq(unresolved,[],'all numeric keys have static reference candidates');
eq(spec.localRules.filter(x=>x.decision.includes('pending')),[],'no unresolved listed local duplicate');
eq(remaining,[],'all nontrivial numeric literal candidates classified');
