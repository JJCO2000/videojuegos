const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"),
  path = require("node:path"), vm = require("node:vm"), Module = require("node:module");
const root = path.resolve(__dirname, "../../..");
const {reverseDuplicates}=require("./revertir-duplicaciones-player.cjs");
const key = Object.keys(process.binding("natives")).find(k => k.endsWith("/acorn/dist/acorn"));
const mod = new Module(key); mod._compile(process.binding("natives")[key], key + ".js");
function load(file) {
  const raw = fs.readFileSync(path.join(root, file), "utf8");
  const s = file.endsWith(".vue") ? raw.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1] : raw;
  return { s, ast: mod.exports.parse(s, { ecmaVersion: "latest", sourceType: "module" }) };
}
function find(n, check) {
  if (!n || typeof n !== "object") return;
  if (check(n)) return n;
  for (const v of Object.values(n)) {
    if (Array.isArray(v)) { for (const x of v) { const hit = find(x, check); if (hit) return hit; } }
    else if (v?.type) { const hit = find(v, check); if (hit) return hit; }
  }
}
const prop = (n, k) => n.properties.find(p => (p.key?.name ?? p.key?.value) === k);
const obj = (f, k) => find(f.ast, n => n.type === "VariableDeclarator" && n.id.name === k).init;
const vue = f => f.ast.body.find(n => n.type === "ExportDefaultDeclaration").declaration;
const compile = (f, p, c) => vm.runInContext("(function" + f.s.slice(p.value.start, p.value.end) + ")", c);
const bench = process.env.BENCHMARK_SOURCE || path.resolve(__dirname, "../../../../../Benchmarking/Antimatter-Dimensions");
const parse = s => mod.exports.parse(s, { ecmaVersion: "latest", sourceType: "module" });
function legacy(file) {
  const raw = fs.readFileSync(path.join(bench, file), "utf8");
  const s = file.endsWith(".vue") ? raw.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1] : raw;
  return { s, ast: parse(s) };
}
function source(f, n) { return f.s.slice(n.start, n.end); }
function expression(f, name, c) { return vm.runInContext("(" + source(f, obj(f, name)) + ")", c); }
const plain = v => JSON.parse(JSON.stringify(v));
const portFile = "src/motor/comandos/core/presentation-ports.js";
const adapterFile = "src/interfaz/proyecciones/core/presentation-adapters.js";
function loadPorts(c) {
  const f = load(portFile);
  vm.runInContext(f.s.replaceAll("export const ", "const ") +
    "\nthis.ports={ TextPresentation, QuotePresentation, PrestigePresentation };", c);
  return c.ports;
}
test("LAYER-01 saved enum IDs and display labels are exactly legacy values", () => {
  for (const [file, old, name] of [
    ["src/datos/dominios/automatizacion/paneles-automator.js", "src/components/tabs/automator/AutomatorDocs.vue", "AutomatorPanels"],
    ["src/datos/dominios/produccion/glyph-info-preferences.js", "src/components/modals/options/SelectGlyphInfoDropdown.vue", "GlyphInfo"]
  ]) {
    const c = vm.createContext({});
    assert.deepEqual(plain(expression(load(file), name, c)), plain(expression(legacy(old), name, c)));
  }
});
test("LAYER-02 numerical parser bodies identical; invalid and formatted inputs preserve existing behavior", () => {
  const old = legacy("src/components/tabs/autobuyers/AutobuyerInput.vue");
  const current = load("src/formulas/generales/core/autobuyer-input-parsers.js");
  for (const name of ["int","float","decimal"]) {
    const a = prop(prop(obj(old, "AutobuyerInputFunctions"), name).value, "tryParse").value;
    const b = prop(obj(current, "AutobuyerInputParsers"), name).value;
    assert.equal(source(old,a),source(current,b));
  }
  const c = vm.createContext({});
  const p = expression(current,"AutobuyerInputParsers",c);
  assert.equal(p.int("32"),32); assert.equal(p.int("32z"),undefined); assert.equal(p.int(""),undefined);
  assert.equal(p.float("3.25"),3.25); assert.equal(p.float("abc"),undefined);
  assert.equal(p.decimal("invalid"),undefined);
});
test("LAYER-03 ports require exactly one adapter and preserve arguments and shared busy flag", () => {
  const c=vm.createContext({}), p=loadPorts(c), calls=[];
  assert.throws(()=>p.TextPresentation.wordCycle(["a"]),/not registered/);
  assert.throws(()=>p.PrestigePresentation.register({play(){}}),/Invalid/);
  let busy=false;
  const unexpected=()=>{throw Error('Unexpected 7E.2 operation in historical fixture');};
  p.PrestigePresentation.register({isDisplaying:()=>busy,play:kind=>{calls.push(kind);busy=true;},unlockCompletionCosmetic:unexpected,restoreViewOptions:unexpected,restoreTheme:unexpected,refreshPerkColors:unexpected,applyRealityTheme:unexpected,glyphAlterationBaseColor:(...args)=>args,isDarkGlyphBackground:(...args)=>args});
  assert.equal(p.PrestigePresentation.isDisplaying,false);p.PrestigePresentation.play("bigCrunch");
  assert.equal(p.PrestigePresentation.isDisplaying,true);assert.deepEqual(calls,["bigCrunch"]);
  assert.throws(()=>p.PrestigePresentation.register({isDisplaying(){},play(){}}),/already registered/);
  p.TextPresentation.register({wordCycle:(...args)=>args,randomCrossWords:(...args)=>args,distort:(...args)=>args,format:(...args)=>args,formatInt:(...args)=>args,formatX:(...args)=>args,formatPercents:(...args)=>args,formatRarity:(...args)=>args,formatPow:(...args)=>args,quantify:(...args)=>args,quantifyInt:(...args)=>args,isEmojiNotation:unexpected,restoreNotation:unexpected});
  assert.deepEqual(plain(p.TextPresentation.wordCycle(["a","b"],true)),[["a","b"],true]);
  assert.deepEqual(plain(p.TextPresentation.distort("test",7)),["test",7]);
  assert.deepEqual(plain(p.TextPresentation.formatPercents(0.25,2)),[0.25,2]);
  assert.deepEqual(plain(p.TextPresentation.formatPow(2,1,1)),[2,1,1]);
  assert.deepEqual(plain(p.TextPresentation.formatRarity(100)),[100]);
  assert.deepEqual(plain(p.PrestigePresentation.glyphAlterationBaseColor("boost",true)),["boost",true]);
  assert.deepEqual(plain(p.PrestigePresentation.isDarkGlyphBackground("time")),["time"]);
});
test("LAYER-04 quote bit authority, deduplicated unlock and cached lazy line preserve history", () => {
  const f=load("src/sistemas/progresion/niveles/core/celestials/celestial-quotes.js"),
    ui=load("src/interfaz/proyecciones/core/celestials/quotes.js");
  const player={celestials:{teresa:{quoteBits:0}}}, calls=[];
  class BitUpgradeState {
    constructor(config){this.config=config;this.id=config.id;}
    unlock(){if(this.bits & 1<<this.id)return;this.bits|=1<<this.id;this.onUnlock();}
  }
  const c=vm.createContext({player,BitUpgradeState});
  const ports=loadPorts(c);c.QuotePresentation=ports.QuotePresentation;
  ports.QuotePresentation.register({createLine:(line,parent)=>({line,parent}),present:q=>calls.push(q),clearAll:()=>{throw Error('Unexpected 7E.2 clear in historical fixture');}});
  const cls=find(f.ast,n=>n.type==="ClassDeclaration"&&n.id.name==="CelQuotes");
  const Q=vm.runInContext("("+source(f,cls)+")",c);
  const q=new Q({id:2,lines:["test"],requirement:()=>true},"teresa");
  assert.equal(q.totalLines,1);assert.equal(q.requirement,true);
  q.show();q.show();assert.equal(player.celestials.teresa.quoteBits,4);assert.equal(calls.length,1);
  q.present();assert.equal(calls.length,2);assert.equal(player.celestials.teresa.quoteBits,4);
  const line=q.line(0);assert.equal(q.line(0),line);assert.equal(q.line(1),undefined);assert.equal(line.parent,q);
  assert(!ui.s.includes("player.celestials[this._celestial].quoteBits"));
});
test("LAYER-05 prestige animation mapping shares existing handler and exact durations", () => {
  const calls=[], handler={isDisplaying:false,display(...args){calls.push(args);this.isDisplaying=true;}};
  const c=vm.createContext({FullScreenAnimationHandler:handler,wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){}});
  const p=loadPorts(c);Object.assign(c,p);
  const f=load(adapterFile);
  vm.runInContext(f.s.replace(/^import .*;\n/gm,""),c);
  for(const [kind,name,duration] of [["bigCrunch","a-implode",2],["dilate","a-dilate",2],["undilate","a-undilate",2],["eternity","a-eternify",3]]) {
    handler.isDisplaying=false;assert.equal(p.PrestigePresentation.isDisplaying,false);
    p.PrestigePresentation.play(kind);assert.deepEqual(calls.at(-1),[name,duration]);
    assert.equal(p.PrestigePresentation.isDisplaying,true);
  }
});
test("LAYER-06 prestige delay and business statements preserved except presentation call",()=>{
 for(const [file,old] of [["big-crunch.js","big-crunch.js"],["dilation.js","dilation.js"],["eternity.js","eternity.js"]]){
  const current={s:reverseDuplicates(root,"src/sistemas/progresion/prestigio/core/"+file)};
  const prior=legacy("src/core/"+old);
  const clean=f=>f.s.replace(/\r\n/g,"\n").replace('import { GAME_EVENT } from "@/datos/generales/core/game-events.js";\n\n', "").replace(/^import .*;\n/gm,"").replaceAll("FullScreenAnimationHandler.isDisplaying","PrestigePresentation.isDisplaying")
    .replace('FullScreenAnimationHandler.display("a-implode", 2)','PrestigePresentation.play("bigCrunch")')
    .replace('FullScreenAnimationHandler.display("a-dilate", 2)','PrestigePresentation.play("dilate")')
    .replace('FullScreenAnimationHandler.display("a-undilate", 2)','PrestigePresentation.play("undilate")')
    .replace('FullScreenAnimationHandler.display("a-eternify", 3)','PrestigePresentation.play("eternity")');
  assert.equal(clean(current),clean(prior));
 }
});

test("7E2 synchronous new operations use live authorities, preserve receiver, order and errors",()=>{
 const c=vm.createContext({}),p=loadPorts(c),calls=[],err=Error("sentinel");
 assert.throws(()=>p.TextPresentation.isEmojiNotation(),/not registered/);
 assert.throws(()=>p.PrestigePresentation.register({isDisplaying(){},play(){}}),/Invalid/);
 assert.throws(()=>p.QuotePresentation.register({createLine(){},present(){}}),/Invalid/);
 vm.runInContext(load(adapterFile).s.replace(/^import .*;\n/gm,""),c);
 const emoji={name:"Emoji",setAsCurrent(){assert.equal(this,emoji);calls.push("notation");return 19}},other={name:"Other"};
 c.Notation={emoji};c.Notations={current:other,all:[emoji,other]};
 const opts={get newUI(){calls.push("readNewUI");return true},news:{get enabled(){calls.push("readNews");return false}},notation:"Emoji"};
 c.player={options:opts};c.ui={view:{set newUI(v){assert.equal(v,true);calls.push("writeNewUI")},set news(v){assert.equal(v,false);calls.push("writeNews")}}};
 c.Theme={currentName(){calls.push("currentName");return "fixture"},current(){return {isDark:()=>true}}};
 const selected={set(){assert.equal(this,selected);calls.push("theme");return 21}};
 c.Themes={find(n){assert.equal(n,"fixture");calls.push("find");return selected}};
 const cosmetics={unlockSet(){assert.equal(this,cosmetics);calls.push("cosmetic");return 7}};c.GlyphAppearanceHandler=cosmetics;
 const network={updatePerkColor(){assert.equal(this,network);calls.push("perk");return 8}};c.PerkNetwork=network;
 const style={};c.document={getElementById(id){assert.equal(id,"realityanimbg");return {style}}};
 assert.equal(p.TextPresentation.isEmojiNotation(),false);c.Notations.current=emoji;assert.equal(p.TextPresentation.isEmojiNotation(),true);
 assert.equal(p.PrestigePresentation.unlockCompletionCosmetic(),7);p.PrestigePresentation.restoreViewOptions();assert.equal(p.PrestigePresentation.restoreTheme(),21);
 assert.equal(p.TextPresentation.restoreNotation(),19);assert.equal(p.PrestigePresentation.refreshPerkColors(),8);p.PrestigePresentation.applyRealityTheme();assert.equal(style.filter,"invert(1)");
 c.Theme={current:()=>({isDark:()=>false})};p.PrestigePresentation.applyRealityTheme();assert.equal(style.filter,"");
 assert.deepEqual(calls,["cosmetic","readNewUI","writeNewUI","readNews","writeNews","currentName","find","theme","notation","perk"]);
 c.GlyphAppearanceHandler={unlockSet(){throw err}};assert.throws(()=>p.PrestigePresentation.unlockCompletionCosmetic(),e=>e===err);
 c.player.options.notation="missing";assert.throws(()=>p.TextPresentation.restoreNotation(),/setAsCurrent/);
 vm.runInContext(load("src/interfaz/proyecciones/core/celestials/quotes.js").s.replace(/^import .*;\n/gm,"").replaceAll("export const ","const ")+"\nthis.Quote=Quote;",c);
 c.ui.view.quotes={queue:[{}],current:{},history:[1]};p.QuotePresentation.clearAll();assert.equal(c.ui.view.quotes.queue.length,0);assert.equal(c.ui.view.quotes.current,undefined);assert.equal(c.ui.view.quotes.history,undefined);
 assert.throws(()=>p.TextPresentation.register({}),/already registered/);
});
