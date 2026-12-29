const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),Module=require("node:module");
const root=path.resolve(__dirname,"../../.."),{manifest,reversePackages,blob}=require("./revertir-cierre-paquetes-player.cjs");
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const m=new Module(key);m._compile(process.binding("natives")[key],key+".js");const acorn=m.exports;
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const plain=x=>JSON.parse(JSON.stringify(x));
function f(p,old=false){let s=old?reversePackages(root,p):read(p);if(p.endsWith(".vue"))s=s.match(/<script>([\s\S]*?)<\/script>/)[1];return{s,ast:acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"})};}
function find(n,p){if(!n||typeof n!=="object")return;if(p(n))return n;for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v){const z=find(x,p);if(z)return z;}}else if(v?.type){const z=find(v,p);if(z)return z;}}}
const obj=(f,n)=>find(f.ast,x=>x.type==="VariableDeclarator"&&x.id.name===n).init;
const prop=(o,k)=>o.properties.find(p=>(p.key.name??p.key.value)===k);
const vue=f=>f.ast.body.find(n=>n.type==="ExportDefaultDeclaration").declaration;
const frag=(f,n)=>{assert(n);return f.s.slice(n.start,n.end)};
const expr=(f,n,c)=>vm.runInContext("("+frag(f,n)+")",c);
const method=(f,p,c)=>vm.runInContext("(function"+frag(f,p.value)+")",c);
const presetPath=manifest.newFiles[0].path;
const terraPath="src/sistemas/progresion/niveles/core/celestials/teresa.js",catalogPath="src/datos/dominios/progresion/core/secret-formula/celestials/teresa.js",realityPath="src/sistemas/progresion/prestigio/core/reality.js";
const autoPath="src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js",savePath="src/interfaz/componentes/tabs/time-studies/tt-shop/TimeStudySaveLoadButton.vue",modalPath="src/interfaz/componentes/modals/StudyStringModal.vue",glyphPath="src/interfaz/proyecciones/core/glyphs/glyph-cosmetics.js",normalPath="src/sistemas/progresion/desbloqueos/core/time-studies/normal-time-study.js";
function owner(c){vm.runInContext(read(presetPath).replace("export const TimeStudyPresets","const TimeStudyPresets"),c);return vm.runInContext("TimeStudyPresets",c);}
test("PACK-01 exact predecessor blobs and new owner identity",()=>{
 assert.equal(manifest.files.length,12);for(const e of manifest.files)assert.equal(blob(reversePackages(root,e.path)),e.previousBlob);
 for(const e of manifest.newFiles)assert.equal(blob(read(e.path)),e.blob);
});
function grant(old,initial,eligible,flow){
 const player={eternityUpgrades:new Set(initial)},calls=[],c=vm.createContext({player,TeresaUnlocks:{startEU:{canBeApplied:eligible}},RealityUpgrade:()=>({isBought:flow}),applyEU1:()=>calls.push("EU1")});
 if(!old){const t=f(terraPath);c.Teresa={grantStartingEternityUpgrades:method(t,prop(obj(t,"Teresa"),"grantStartingEternityUpgrades"),c)};}
 const q=f(catalogPath,old),cb=prop(prop(prop(obj(q,"teresa"),"unlocks").value,"startEU").value,"onUnlock");
 const r=f(realityPath,old),ifNode=find(r.ast,n=>n.type==="IfStatement"&&frag(r,n.test)==="TeresaUnlocks.startEU.canBeApplied");
 vm.runInContext(frag(r,ifNode),c);const afterReset=[...player.eternityUpgrades];
 expr(q,cb.value,c)();expr(q,cb.value,c)();
 return {afterReset,afterUnlock:[...player.eternityUpgrades],calls};
}
test("PACK-02 Teresa grant: unlock/reset remain distinct and equivalent with all guards",()=>{
 for(const initial of [[],[2,9],[1,2,3,4,5,6]])for(const eligible of [false,true])for(const flow of [false,true])assert.deepEqual(grant(false,initial,eligible,flow),grant(true,initial,eligible,flow));
 assert.deepEqual(grant(false,[],false,true).calls,["EU1"]);
 assert.deepEqual(grant(false,[],true,true).afterReset,[1,2,3,4,5,6]);
});
function presetFixture(old){
 const player={timestudy:{presets:[{name:"A",studies:"11"},{name:"B",studies:"21"},{name:"C",studies:""}]}},calls=[],c=vm.createContext({player,GameCache:{currentStudyTree:{value:{exportString:"11,21"}}},GameUI:{notify:{eternity:s=>calls.push(s)}}});
 if(!old)owner(c);
 const sf=f(savePath,old),sm=prop(vue(sf),"methods").value,view={saveslot:1,name:"A",hideContextMenu:()=>calls.push("hide")};
 if(old){const cp=prop(prop(vue(sf),"computed").value,"preset");Object.defineProperty(view,"preset",{get:()=>method(sf,cp,c).call(view)});view.isASCII=method(sf,prop(sm,"isASCII"),c);}
 else view.preset=method(sf,prop(sm,"preset"),c);
 const mf=f(modalPath,old),mm=prop(vue(mf),"methods").value,modal={id:0,name:"A",input:"71",inputIsValid:true,emitClose:()=>calls.push("close")};
 return {player,c,calls,view,modal,rename:v=>method(sf,prop(sm,"nicknameBlur"),c).call(view,{target:{value:v}}),save:()=>method(sf,prop(sm,"save"),c).call(view),edit:()=>method(mf,prop(mm,"savePreset"),c).call(modal),clear:()=>method(mf,prop(mm,"deletePreset"),c).call(modal)};
}
test("PACK-03 manual preset operations preserve naming, validation, slots, UI event order",()=>{
 const scenario=old=>{const z=presetFixture(old);for(const name of ["B","中文","  XYZ","ABCDE","é",""]){z.rename(name);}z.save();z.edit();z.modal.inputIsValid=false;z.modal.input="invalid";z.edit();z.clear();return {player:plain(z.player),name:z.view.name,calls:z.calls};};
 assert.deepEqual(scenario(false),scenario(true));
 const z=presetFixture(false),p=vm.runInContext("TimeStudyPresets",z.c);
 const a=p.get(0),b=p.all();a.name="bad";b[0].studies="bad";b.push({name:"extra"});assert.equal(z.player.timestudy.presets[0].name,"A");assert.equal(z.player.timestudy.presets[0].studies,"11");assert.equal(z.player.timestudy.presets.length,3);
 const ref=z.player.timestudy.presets[1];p.setStudies(1,"new");assert.equal(ref.studies,"new");p.replaceImported(1,"long import name","x");assert.notEqual(z.player.timestudy.presets[1],ref);assert.equal(p.get(1).name,"long import name");
});
test("PACK-04 preset projections expose snapshots and refresh after a write",()=>{
 const z=presetFixture(false),p=vm.runInContext("TimeStudyPresets",z.c);
 for(const [file,key] of [["src/interfaz/componentes/modals/AutomatorScriptTemplate.vue","presets"],["src/interfaz/componentes/modals/ImportAutomatorDataModal.vue","currentPresets"],["src/interfaz/componentes/modals/ImportTimeStudyConstants.vue","presets"],["src/interfaz/componentes/tabs/automator/AutomatorDataTransferSingleEntry.vue","presetData"]]){
  const x=f(file),computed=prop(prop(vue(x),"computed").value,key),query=expr(x,computed.value,z.c);
  const result=query();result[0].name="mutated";assert.equal(p.get(0).name,"A");
  p.setStudies(0,"updated");assert.equal(query()[0].studies,"updated");assert.match(x.s,new RegExp("\\$recompute\\(\""+key+"\"\\)"));
 }
});
test("PACK-05 Automator query preserves strict lookup, exposes copy, and leaves live editing separate",()=>{
 const player={reality:{automator:{scripts:{1:{id:1,name:"a",content:"old"},2:{id:2,name:"b",content:"new"}},state:{editorScript:2,topLevelScript:1},constants:{a:"1"}}}},c=vm.createContext({player}),a=f(autoPath),o=obj(a,"AutomatorBackend"),b={state:player.reality.automator.state,findRawScriptObject:method(a,prop(o,"findRawScriptObject"),c),constantSnapshot:method(a,prop(o,"constantSnapshot"),c)};
 for(const k of ["currentRunningScript","currentEditingScript"])Object.defineProperty(b,k,{get:method(a,prop(o,k),c)});
 assert.equal(b.findRawScriptObject("1"),undefined);assert.equal(b.findRawScriptObject(99),undefined);
 assert.equal(b.currentRunningScript.content,"old");assert.equal(b.currentEditingScript.id,2);
 b.currentRunningScript.content="bad";b.currentEditingScript.name="bad";b.constantSnapshot().a="bad";
 assert.equal(player.reality.automator.scripts[1].content,"old");assert.equal(player.reality.automator.scripts[2].name,"b");assert.equal(player.reality.automator.constants.a,"1");
 player.reality.automator.scripts[1].content="edited";assert.equal(b.currentRunningScript.content,"edited");
 const script=find(a.ast,n=>n.type==="ClassDeclaration"&&n.id.name==="AutomatorScript");const persistent=find(script,n=>n.type==="MethodDefinition"&&n.key.name==="persistent");assert.match(frag(a,persistent),/return player\.reality\.automator\.scripts\[this\._id\]/);
});
test("PACK-06 cosmetic map queries preserve values and never mutate persisted fields",()=>{
 const cosmetics={symbolMap:{power:"P"},colorMap:{power:"#fff"},unlockedFromNG:["earned"],active:true},c=vm.createContext({player:{reality:{glyphs:{cosmetics}}}}),x=f(glyphPath),o=obj(x,"GlyphAppearanceHandler"),a=method(x,prop(o,"symbolMap"),c),b=method(x,prop(o,"colorMap"),c);
 assert.equal(a().power,"P");assert.equal(b().power,"#fff");a().power="other";b().power="other";assert.equal(cosmetics.symbolMap.power,"P");assert.equal(cosmetics.colorMap.power,"#fff");
 cosmetics.symbolMap.power="Z";assert.equal(a().power,"Z");assert.deepEqual(cosmetics.unlockedFromNG,["earned"]);
});
test("PACK-07 preference getter copy does not bypass unchanged setter",()=>{
 const p={timestudy:{preferredPaths:[[1,2],0]}},c=vm.createContext({player:p,TimeStudy:{}}),a=f(normalPath),n=find(a.ast,x=>x.type==="AssignmentExpression"&&x.left.property?.name==="preferredPaths");vm.runInContext(frag(a,n),c);
 const d=c.TimeStudy.preferredPaths.dimension;d.path.push(3);assert.deepEqual(p.timestudy.preferredPaths[0],[1,2]);d.path=[3,99,1];assert.deepEqual(plain(p.timestudy.preferredPaths[0]),[3,1]);assert.deepEqual(plain(d.path),[3,1]);
});
