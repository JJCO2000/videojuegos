// P1.1b: real source fragments executed with controlled doubles; no network/game accounts.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),Module=require("node:module");
const root=path.resolve(__dirname,"../../..");
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));
const mod=new Module(key);mod._compile(process.binding("natives")[key],key+".js");const acorn=mod.exports;
function load(file){const text=fs.readFileSync(path.join(root,file),"utf8");const s=file.endsWith(".vue")?text.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1]:text;return {text,s,ast:acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"})}}
function find(n,p){if(!n||typeof n!=="object")return;if(p(n))return n;for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v){const r=find(x,p);if(r)return r}}else if(v?.type){const r=find(v,p);if(r)return r}}}
function prop(n,k){return n.properties.find(p=>(p.key?.name??p.key?.value)===k)}
function object(f,name){return find(f.ast,n=>n.type==="VariableDeclarator"&&n.id.name===name).init}
function fn(f,p){assert(p);return (p.method?"(function":"(")+f.s.slice(p.value.start,p.value.end)+")"}
const core=load("src/motor/tiempo/core/black-hole.js"),owner=load("src/sistemas/progresion/niveles/core/celestials/enslaved.js"),tab=load("src/interfaz/componentes/tabs/black-hole/BlackHoleTab.vue"),header=load("src/interfaz/componentes/ui-modes/HeaderBlackHole.vue"),enslavedTab=load("src/interfaz/componentes/tabs/celestial-enslaved/EnslavedTab.vue"),hotkeys=load("src/interfaz/acciones/core/hotkeys.js"),automator=load("src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js");
const vue=f=>f.ast.body.find(n=>n.type==="ExportDefaultDeclaration").declaration;
const userHotkey=find(hotkeys.ast,n=>n.type==="ObjectExpression"&&prop(n,"name")?.value.value==="Toggle Black Hole");
const autoCommand=find(automator.ast,n=>n.type==="ObjectExpression"&&prop(n,"id")?.value.value==="blackHole");
function fixture({paused=false,releasing=true,unlocked=true,locked=false,inverted=false}={}){
 const player={blackHolePause:paused,blackHolePauseTime:50,blackHoleNegative:inverted?.1:1,requirementChecks:{reality:{slowestBH:locked?1e-300:.5}},records:{realTimePlayed:1000},celestials:{enslaved:{isAutoReleasing:releasing}}};
 const notices=[],warnings=[],events=[];
 const BlackHoles={areUnlocked:unlocked,get arePaused(){return player.blackHolePause},get areNegative(){return player.blackHolePause&&player.blackHoleNegative<1}};
 const Enslaved={isRunning:false};
 const c=vm.createContext({player,BlackHoles,Enslaved,ImaginaryUpgrade:()=>({isLockingMechanics:locked,tryShowWarningModal:m=>warnings.push(m)}),Ra:{isRunning:locked},RealityUpgrade:()=>({isBought:false}),GameUI:{notify:{blackHole:m=>notices.push(m)}},BlackHole:()=>({isUnlocked:unlocked}),Pelle:{isDisabled:()=>false},AutomatorData:{logCommandEvent:(...a)=>events.push(a)},AUTOMATOR_COMMAND_STATUS:{NEXT_INSTRUCTION:1}});
 Enslaved.setAutoRelease=vm.runInContext(fn(owner,prop(object(owner,"Enslaved"),"setAutoRelease")),c);
 BlackHoles.togglePause=vm.runInContext(fn(core,prop(object(core,"BlackHoles"),"togglePause")),c);
 const go=route=>{
  if(route==="tab")vm.runInContext(fn(tab,prop(prop(vue(tab),"methods").value,"togglePause")),c).call({update(){}});
  else if(route==="header"){const code=header.text.match(/onclick="(BlackHoles\.togglePause\(\))"/)[1];vm.runInContext(code,c)}
  else if(route==="hotkey")vm.runInContext(fn(hotkeys,prop(userHotkey,"function")),c)();
  else if(route==="automator")vm.runInContext(fn(automator,prop(autoCommand,"compile")),c)({On:false,startLine:1})();
  else BlackHoles.togglePause(route==="automatic");
 };
 const state=()=>({paused:player.blackHolePause,autoRelease:player.celestials.enslaved.isAutoReleasing,time:player.blackHolePauseTime,slowest:player.requirementChecks.reality.slowestBH});
 return {player,Enslaved,c,go,state,notices,warnings,events}
}
test("PAUSE-01 all deliberate off routes disable auto-release on successful pause",()=>{
 for(const route of ["command","tab","header","hotkey","automator"])for(const inverted of [false,true]){
  const f=fixture({inverted});f.go(route);assert.deepEqual(f.state(),{paused:true,autoRelease:false,time:1000,slowest:.5},route);assert.equal(f.notices.length,1)
 }
});
test("PAUSE-02 automatic policy preserved; unpause never re-enables/disables release",()=>{
 for(const releasing of [false,true]){
  const f=fixture({releasing});f.go("automatic");assert.deepEqual(f.state(),{paused:true,autoRelease:releasing,time:1000,slowest:.5});
  f.go("command");assert.deepEqual(f.state(),{paused:false,autoRelease:releasing,time:1000,slowest:1});
 }
});
test("PAUSE-03 rejected and locked transitions do not mutate state",()=>{
 for(const opts of [{unlocked:false},{locked:true},{locked:true,paused:true}])for(const route of ["tab","header","hotkey","automator","automatic"]){
  const f=fixture(opts),before=f.state();f.go(route);assert.deepEqual(f.state(),before,route);assert.equal(f.notices.length,0);if(opts.locked&&route!=="automatic"&&!(opts.paused&&route==="automator"))assert.equal(f.warnings.length,1)
 }
});
test("PAUSE-04 projections have explicit input and no auto-release watcher; domain owns write",()=>{
 for(const [f,field] of [[header,"isAutoReleasing"],[enslavedTab,"autoRelease"]]){
  assert(!prop(vue(f),"watch")||!prop(prop(vue(f),"watch").value,field));assert(f.text.includes(':value="'+field+'"'));assert(f.text.includes('@input="setAutoRelease"'));
  const a=fixture(),view={};const handler=vm.runInContext(fn(f,prop(prop(vue(f),"methods").value,"setAutoRelease")),a.c);
  handler.call(view,false);assert.equal(a.state().autoRelease,false);assert.equal(view[field],false);handler.call(view,true);assert.equal(a.state().autoRelease,true);assert.equal(view[field],true);
  assert(!/player\.celestials\.enslaved\.isAutoReleasing\s*=(?!=)/.test(f.s));
 }
});
