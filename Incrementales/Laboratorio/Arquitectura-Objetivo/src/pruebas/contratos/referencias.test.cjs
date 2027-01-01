// P0.1: verify identity of each internal import against the frozen path map.
// Node 24.24.0. Run: node --test src/pruebas/contratos/referencias.test.cjs
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../../..');
const bench=process.env.BENCHMARK_SOURCE||path.resolve(__dirname,'../../../../../Benchmarking/Antimatter-Dimensions');
const key=Object.keys(process.binding('natives')).find(k=>k.endsWith('/acorn/dist/acorn'));assert(key);
const mod=new Module(key);mod._compile(process.binding('natives')[key],key+'.js');const acorn=mod.exports;
const map=new Map([...fs.readFileSync(path.join(root,'MAPA-DE-INCORPORACION.md'),'utf8').matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)].map(m=>[m[1],m[2]]));
const owners=new Set(['src/datos/dominios/produccion/costos-dimensiones-base.js','src/datos/dominios/progresion/logros-multiplicador-comun.js','src/formulas/dominios/produccion/multiplicador-por-compras.js','src/datos/dominios/produccion/cardinalidad-dimensiones.js']);
// P1.1c: narrow, reviewed exceptions to frozen dependency destinations.
const preview='src/interfaz/componentes/modals/time-study-modal-preview/';
const previewOwner=preview+'force-bought-state.js';
const globals='src/motor/simulacion/core/globals.js';
const allowed=new Map([
 [preview+'PseudoTimeStudyButton.vue',[preview+'StudyStringPreview.vue',previewOwner]],
 [preview+'PseudoTimeStudyConnection.vue',[preview+'StudyStringPreview.vue',previewOwner]],
 ['src/interfaz/componentes/tabs/black-hole/BlackHoleChargingSliders.vue',[globals,'src/sistemas/progresion/niveles/core/celestials/laitela/laitela.js']],
 ['src/sistemas/produccion/multiplicadores/core/glyphs/glyph-effects.js',[globals,'src/sistemas/progresion/niveles/core/celestials/pelle/pelle.js']]
]);
const extraPreviewConsumer=preview+'StudyStringPreview.vue';
const phase=JSON.parse(fs.readFileSync(path.join(__dirname,"referencias-p11f.json"),"utf8"));
const eventPhase=require("./contratos-eventos.json"),eventOwner=eventPhase.owner;
const eventConsumers=new Set(eventPhase.consumers.map(e=>e.path));
const {manifest:projection,relocated}=require("./revertir-proyecciones.cjs");
const factorConsumers=new Set(projection.factorConsumers),projectionConsumers=new Set(projection.projectionConsumers);
const catalog=require("./catalogo-presentacion.json"),catalogConsumers=new Set(catalog.files.map(e=>e.path)),catalogBootstrap="src/motor/simulacion/merge-globals.js";
const newsOwner='src/motor/estado/core/news-ticker.js',newsFacade='src/interfaz/proyecciones/core/news-ticker.js';
const themeOwner='src/motor/estado/core/theme-unlocks.js',themeConsumers=new Set(['src/interfaz/proyecciones/core/themes.js','src/datos/dominios/produccion/core/secret-formula/reality/glyph-types.js']);
const newsConsumer='src/datos/dominios/progresion/core/secret-formula/achievements/normal-achievements.js';
const presetOwner="src/sistemas/progresion/desbloqueos/core/time-studies/time-study-presets.js",presetConsumers=new Set(["src/interfaz/componentes/tabs/time-studies/tt-shop/TimeStudySaveLoadButton.vue", "src/interfaz/componentes/modals/StudyStringModal.vue", "src/interfaz/componentes/modals/AutomatorScriptTemplate.vue", "src/interfaz/componentes/modals/ImportAutomatorDataModal.vue", "src/interfaz/componentes/modals/ImportTimeStudyConstants.vue", "src/interfaz/componentes/tabs/automator/AutomatorDataTransferSingleEntry.vue", "src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js"]);
const functionalPort="src/motor/comandos/core/functional-presentation.js",functionalAdapter="src/interfaz/proyecciones/core/functional-presentation-adapter.js";
const functionalConsumers=new Set(["src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js","src/datos/dominios/progresion/core/secret-formula/achievements/secret-achievements.js","src/datos/dominios/progresion/core/secret-formula/celestials/effarig.js"]);
const sidebarSelection="src/motor/estado/core/glyph-sidebar-selection.js",newsTextOwner="src/motor/estado/core/news-text-interactions.js";
const sidebarComponent="src/interfaz/componentes/tabs/glyphs/sidebar/GlyphTabSidebar.vue",newsCatalog="src/interfaz/proyecciones/core/secret-formula/news.js";
// P1.1n C5: twenty-six mapped consumers (including C6C.8 glyphs, A2 studies, B3, C2, D3, E2, F2, G2, H/J2, K2, I2); the adapter is an existing P1.1f module.
const eventPresentationPort="src/motor/comandos/core/presentation-ports.js",eventPresentationConsumers=new Set(["src/motor/comandos/core/event-hub.js","src/sistemas/economia/compras/core/game-mechanics/puchasable.js","src/sistemas/economia/compras/core/game-mechanics/rebuyable.js","src/sistemas/economia/recursos/core/currency.js","src/sistemas/produccion/multiplicadores/core/tickspeed.js","src/sistemas/produccion/multiplicadores/core/replicanti.js","src/sistemas/progresion/desbloqueos/core/infinity-upgrades.js","src/sistemas/progresion/niveles/core/celestials/pelle/rifts.js","src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js","src/sistemas/progresion/desbloqueos/core/time-studies/time-studies.js","src/sistemas/progresion/desbloqueos/core/achievements/normal-achievement.js","src/sistemas/progresion/desbloqueos/core/achievements/secret-achievement.js","src/sistemas/progresion/desbloqueos/core/imaginary-upgrades.js","src/sistemas/progresion/desbloqueos/core/reality-upgrades.js","src/sistemas/progresion/niveles/core/celestials/teresa.js","src/sistemas/progresion/niveles/core/celestials/V.js","src/sistemas/progresion/niveles/core/celestials/enslaved.js","src/sistemas/progresion/desbloqueos/core/infinity-challenges.js","src/sistemas/progresion/niveles/core/celestials/laitela/singularity.js","src/sistemas/progresion/niveles/core/celestials/pelle/strikes.js","src/motor/estado/core/speedrun.js","src/sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js","src/sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js","src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js","src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js","src/motor/simulacion/game.js","src/sistemas/automatizacion/ejecucion/core/autobuyers/big-crunch-autobuyer.js","src/sistemas/automatizacion/ejecucion/core/autobuyers/tickspeed-autobuyer.js","src/sistemas/automatizacion/ejecucion/core/automator/compiler.js","src/sistemas/automatizacion/politicas/core/automator/script-templates.js","src/sistemas/progresion/desbloqueos/core/normal-challenges.js","src/sistemas/progresion/desbloqueos/core/time-studies/dilation-time-study.js"]);
// 7C.2: exact new presentation-port consumers from the certified A inventory.
eventPresentationConsumers.add("src/sistemas/produccion/multiplicadores/core/dimboost.js");
eventPresentationConsumers.add("src/sistemas/produccion/multiplicadores/core/galaxy.js");
eventPresentationConsumers.add("src/sistemas/produccion/multiplicadores/core/glyphs/glyph-purge-handler.js");
eventPresentationConsumers.add("src/sistemas/progresion/desbloqueos/core/eternity-challenge.js");
eventPresentationConsumers.add("src/sistemas/progresion/desbloqueos/core/perks.js");
eventPresentationConsumers.add("src/sistemas/progresion/desbloqueos/core/time-theorems.js");
eventPresentationConsumers.add("src/sistemas/progresion/prestigio/core/reality.js");
eventPresentationConsumers.add("src/sistemas/progresion/prestigio/core/sacrifice.js");
// 7D.2: five exact new port imports; existing imports are unchanged in identity.
eventPresentationConsumers.add("src/sistemas/produccion/unidades/core/dimensions/infinity-dimension.js");
eventPresentationConsumers.add("src/sistemas/progresion/desbloqueos/core/time-studies/ec-time-study.js");
eventPresentationConsumers.add("src/sistemas/progresion/niveles/core/celestials/effarig.js");
eventPresentationConsumers.add("src/sistemas/progresion/niveles/core/celestials/laitela/laitela.js");
eventPresentationConsumers.add("src/sistemas/progresion/niveles/core/celestials/ra/ra.js");
// 7E.2: one exact new import in the existing prestige consumer.
eventPresentationConsumers.add("src/sistemas/progresion/prestigio/core/new-game.js");
// 7H.3: three exact new imports, all to the unchanged port owner.
eventPresentationConsumers.add("src/sistemas/produccion/multiplicadores/core/glyph-effects.js");
eventPresentationConsumers.add("src/sistemas/progresion/niveles/core/celestials/celestials.js");
eventPresentationConsumers.add("src/sistemas/progresion/niveles/core/celestials/ra/alchemy.js");
const tutorialOwner="src/motor/estado/core/tutorial.js",tutorialFacade="src/interfaz/proyecciones/core/tutorial.js";
functionalConsumers.add("src/sistemas/progresion/desbloqueos/core/time-studies/ec-time-study.js");
functionalConsumers.add("src/sistemas/progresion/prestigio/core/reality.js");
const g7Edges=new Map([
 ["src/motor/simulacion/core/globals.js",["src/interfaz/proyecciones/core/automator-editor-presentation.js"]],
 ["src/interfaz/componentes/tabs/automator/AutomatorBlocks.vue",["src/sistemas/automatizacion/politicas/core/automator/automator-block-catalog.js"]],
 ["src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js",["src/sistemas/automatizacion/politicas/core/automator/automator-block-catalog.js"]],
 ["src/sistemas/automatizacion/ejecucion/core/automator/compiler.js",["src/datos/generales/core/ui-id.js"]],
 ["src/interfaz/proyecciones/core/ui.js",["src/datos/generales/core/ui-id.js"]]
]);
const g7Owners=new Set([...g7Edges.values()].flat());
const targets=new Set([...g7Owners,tutorialOwner,sidebarSelection,newsTextOwner,functionalPort,functionalAdapter,presetOwner,themeOwner,newsOwner,...map.values(),...owners,previewOwner,...phase.newModules,eventOwner,projection.factor,catalog.port,catalog.entry,...catalog.files.map(e=>e.side),require('./presentacion-manual.json').common]);
function resolve(f,s,set){
 if(!s.startsWith('.')&&!s.startsWith('@/'))return null;
 const b=s.startsWith('@/')?'src/'+s.slice(2):path.posix.normalize(path.posix.join(path.posix.dirname(f),s));
 return [b,b+'.js',b+'.vue',path.posix.join(b,'index.js'),path.posix.join(b,'index.vue')].find(x=>set.has(x));
}
function refs(f,s){
 if(f.endsWith('.vue'))s=s.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)?.[1]||'';
 const ast=acorn.parse(s,{ecmaVersion:'latest',sourceType:'module'}),result=[];
 function visit(n){if(!n||typeof n!=='object')return;
  let source;
  if(['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration','ImportExpression'].includes(n.type))source=n.source;
  if(n.type==='CallExpression'&&n.callee.name==='require'&&n.arguments.length===1)source=n.arguments[0];
  if(source?.type==='Literal'&&typeof source.value==='string'&&(source.value.startsWith('.')||source.value.startsWith('@/')))result.push({value:source.value,offset:source.start});
  for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(visit);else if(v?.type)visit(v);}
 }visit(ast);return result.sort((a,b)=>a.offset-b.offset).map(r=>r.value);
}
test('P0.1: all original internal references preserve their exact destination; SSOT owners resolve',()=>{
 assert.equal(map.size,739);let files=0,legacy=0,extra=0,rerouted=0,previewAdded=0,phaseCount=0,eventCount=0;
 for(const [o,d] of map){
  if(!o.startsWith('src/')||! /\.(js|vue)$/.test(o))continue;
  files++;
  const old=refs(o,fs.readFileSync(path.join(bench,o),'utf8')).map(s=>{const a=resolve(o,s,map);assert(a,o+' '+s);return map.get(a);});
  const now=refs(d,fs.readFileSync(path.join(root,d),'utf8')).map(s=>{const a=resolve(d,s,targets);assert(a,d+' '+s);assert(fs.existsSync(path.join(root,a)),a);return a;});
  const eventImports=now.filter(a=>a===eventOwner).length;
  assert.equal(eventImports,eventConsumers.has(d)?1:0,d+" event contract");
  eventCount+=eventImports;
  assert.equal(now.filter(a=>a===projection.factor).length,factorConsumers.has(d)?1:0,d+" factor owner");
  const projectionExtra=projectionConsumers.has(d)?1:0;
  if(projectionExtra)assert.equal(now.filter(a=>a===projection.projectionEntry).length,1,d);
  assert.equal(now.filter(a=>a===catalog.port).length,catalogConsumers.has(d)?1:0,d+" catalog port");
  assert.equal(now.filter(a=>a===catalog.entry).length,d===catalogBootstrap?1:0,d+" catalog assembly");
  assert.equal(now.filter(a=>a===newsOwner).length,(d===newsFacade||d===globals||d===newsConsumer)?1:0,d+' news owner');
  assert.equal(now.filter(a=>a===themeOwner).length,themeConsumers.has(d)?1:0,d+' theme owner');
  assert.equal(now.filter(a=>a===presetOwner).length,presetConsumers.has(d)?1:0,d+" study preset owner");
  assert.equal(now.filter(a=>a===functionalPort).length,functionalConsumers.has(d)?1:0,d+" functional port");
  assert.equal(now.filter(a=>a===functionalAdapter).length,d===catalogBootstrap?1:0,d+" functional adapter");
  assert.equal(now.filter(a=>a===sidebarSelection).length,d===sidebarComponent?1:0,d+" sidebar owner");
  assert.equal(now.filter(a=>a===newsTextOwner).length,d===newsCatalog?1:0,d+" news text owner");
  if(eventPresentationConsumers.has(d))assert.equal(now.filter(a=>a===eventPresentationPort).length,1,d+' presentation port');
  assert.equal(now.filter(a=>a===tutorialOwner).length,(d===tutorialFacade||d===globals)?1:0,d+" tutorial owner");
  assert.deepEqual(now.filter(a=>g7Owners.has(a)),g7Edges.get(d)||[],d+" 7G.2 ownership");
  const priorNow=now.filter(a=>!g7Owners.has(a)).filter(a=>!(d===tutorialFacade&&a===tutorialOwner)).map(a=>d===globals&&a===tutorialOwner?tutorialFacade:a).filter(a=>!(eventPresentationConsumers.has(d)&&a===eventPresentationPort)).filter(a=>a!==sidebarSelection&&a!==newsTextOwner&&a!==functionalPort&&a!==functionalAdapter&&a!==presetOwner&&a!==themeOwner&&!((d===newsFacade||d===newsConsumer)&&a===newsOwner)).map(a=>d===globals&&a===newsOwner?newsFacade:a).filter(a=>a!==catalog.port&&a!==catalog.entry&&a!==eventOwner&&a!==projection.factor&&!(projectionExtra&&a===projection.projectionEntry));
  const actual=priorNow.filter(a=>!owners.has(a));
  const exception=allowed.get(d);
  const expected=old.map(a=>{if(exception&&a===exception[0]){rerouted++;return exception[1];}return a;});
  if(d===extraPreviewConsumer){
   assert.equal(actual.filter(a=>a===previewOwner).length,1);previewAdded++;
   assert.deepEqual(actual.filter(a=>a!==previewOwner),expected,d);
  }else if(phase.reroutedFiles[d]){
   // Reconcile the precise pre-refactor destinations with the frozen baseline, then the reviewed new list.
   assert.deepEqual(phase.reroutedFiles[d].before.map(relocated),expected,d+" pre-P1.1f");
   assert.deepEqual(actual,phase.reroutedFiles[d].after.map(relocated),d+" P1.1f");
   phaseCount++;
  }else assert.deepEqual(actual,expected,d);
  legacy+=old.length;extra+=priorNow.length-actual.length;
 }
 assert.equal(files,679);assert.equal(legacy,1326);assert.equal(extra,29);assert.equal(rerouted,4);assert.equal(previewAdded,1);assert.equal(phaseCount,Object.keys(phase.reroutedFiles).length);
 assert.equal(eventCount,eventConsumers.size);
 for(const owner of [...owners,...phase.newModules,eventOwner,projection.factor])assert(fs.existsSync(path.join(root,owner)));
});


test("P1.1c: no static module dependency cycles in mapped sources and explicit owners",()=>{
 const graph=new Map();
 for(const f of targets){
  if(!f.startsWith("src/")||! /\.(js|vue)$/.test(f))continue;
  graph.set(f,refs(f,fs.readFileSync(path.join(root,f),"utf8")).map(s=>resolve(f,s,targets)).filter(Boolean));
 }
 const active=new Set(),visited=new Set();
 function visit(f){
  assert(!active.has(f),"Static cycle: "+[...active,f].join(" -> "));
  if(visited.has(f)||!graph.has(f))return;
  active.add(f);for(const to of graph.get(f))visit(to);active.delete(f);visited.add(f);
 }
 for(const f of graph.keys())visit(f);
});
