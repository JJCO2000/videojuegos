const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const root=path.resolve(__dirname,"../../.."),m=require("./contratos-eventos.json");
const {reverseCatalog}=require("./revertir-catalogo.cjs");
const {reverseEvidence}=require("./revertir-evidencia-player.cjs");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const {reverseEventPresentation}=require("./revertir-eventos-economia.cjs");
const {reverseProduction}=require("./revertir-produccion.cjs");
const {reverseU01}=require("./revertir-u01.cjs");
const {reverseB3}=require("./revertir-b3.cjs");
const {reverseI2}=require("./revertir-i2.cjs");
const hubRuntime=()=>read(m.hub).replace('import { EventPresentation } from "@/motor/comandos/core/presentation-ports.js";\n\n', "");
function registerPresentation(c){
 c.wordShift={wordCycle(){},randomCrossWords(){}};c.zalgo=()=>{};c.FullScreenAnimationHandler={isDisplaying:false,display(){}};
 vm.runInContext(read("src/motor/comandos/core/presentation-ports.js").replaceAll("export const ","const "),c);
 vm.runInContext(read("src/interfaz/proyecciones/core/presentation-adapters.js").replace(/^import .*;\n/gm,""),c);
}
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
const mark='import { GAME_EVENT } from "@/datos/generales/core/game-events.js";',prefix=mark+"\n\n",vuePrefix="\n"+mark+"\n";
const source=read(m.owner),match=/^\/\/[^\n]*\nexport const GAME_EVENT = (\{[\s\S]*\});\n$/.exec(source);
function strip(s,e){if(e.mode==="vue"){assert(s.includes("<script>"+vuePrefix),e.path);return s.replace("<script>"+vuePrefix,"<script>");}assert(s.startsWith(prefix),e.path);return s.slice(prefix.length);}
test("EVENT-01: all consumers preserve their exact previous blobs and protected files are untouched",()=>{
 assert.equal(m.consumers.length,82);assert.equal(m.protected.length,13);assert.equal(m.consumers.reduce((s,e)=>s+e.reads,0),408);assert.equal(m.protected.reduce((s,e)=>s+e.reads,0),61);
 assert.equal(m.totalSitesBefore,m.removedReads+m.protectedReads+m.compatibilityPublications);
 assert.equal(new Set([...m.consumers,...m.protected].map(e=>e.path)).size,95);
 assert(match,"canonical event literal");
 for(const e of m.consumers){let current=reverseEvidence(root,e.path,reverseCatalog(root,e.path));if(e.path===m.hub)current=reverseEventPresentation(root,e.path,current);if(e.path==="src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js"){
   const glyphImport='import { VisualNotificationPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
   assert.equal(current.split(glyphImport).length-1,1,e.path);
   assert.equal((current.match(/VisualNotificationPresentation\.error\(/g)||[]).length,2,e.path);
   assert(!current.includes("GameUI.notify.error("),e.path);
   current=current.replace(glyphImport,"").replaceAll("VisualNotificationPresentation.error(","GameUI.notify.error(");
  }let old=strip(current,e);if(e.mode==="hub"){assert(old.includes("window.GAME_EVENT = GAME_EVENT;"));old=old.replace("window.GAME_EVENT = GAME_EVENT;","window.GAME_EVENT = "+match[1]+";");}
  assert.equal(blob(old),e.previousBlob,e.path);}
 // I2 changes only the four presentation calls in game.js; its inverse verifies the exact protected predecessor.
 for(const e of m.protected)assert.equal(blob(reverseI2(root,e.path,reverseU01(root,e.path,reverseProduction(root,e.path,reverseB3(root,e.path))))),e.previousBlob,e.path);
});
test("EVENT-02: canonical contract is standalone, contains exactly 53 ordered legacy keys and retains the same alias instance",()=>{
 const c=vm.createContext({});vm.runInContext(source.replace("export const ","const ")+"\nthis.contract=GAME_EVENT;",c);
 assert.equal(Object.keys(c.contract).length,m.ids);assert(Object.entries(c.contract).every(([k,v])=>k===v));
 const old=strip(reverseEventPresentation(root,m.hub),{mode:"hub",path:m.hub}).replace("window.GAME_EVENT = GAME_EVENT;","window.GAME_EVENT = "+match[1]+";");
 const oldLiteral=/window\.GAME_EVENT = (\{[\s\S]*\});\s*$/.exec(old)[1];
 const prior=vm.runInNewContext("("+oldLiteral+")");
 assert.deepEqual(Object.entries(c.contract).map(x=>Array.from(x)),Object.entries(prior).map(x=>Array.from(x)));
 c.window=c;vm.runInContext(strip(hubRuntime(),{mode:"hub",path:m.hub}),c);
 assert.equal(c.window.GAME_EVENT,c.contract);
 assert.equal(Object.isFrozen(c.contract),Object.isFrozen(prior));
});
test("EVENT-03: EventHub preserves order, argument envelope, duplicate registration and offAll semantics",()=>{
 const events=[],c=vm.createContext({GameUI:{dispatch:(name,args)=>events.push(["ui",name,...args])}});
 c.window=c;vm.runInContext(source.replace("export const ","const "),c);registerPresentation(c);vm.runInContext(strip(hubRuntime(),{mode:"hub",path:m.hub}),c);
 const h=c.EventHub,event=c.GAME_EVENT.GAME_TICK_AFTER,target={};
 const fn=args=>events.push(["logic",...args]);
 h.logic.on(event,fn,target);h.logic.on(event,fn,target);
 h.dispatch(event,7,"x");
 assert.deepEqual(events,[["logic",7,"x"],["logic",7,"x"],["ui",event,7,"x"]]);
 h.logic.offAll(target);events.length=0;h.dispatch(event,8);
 assert.deepEqual(events,[["ui",event,8]]);
});
