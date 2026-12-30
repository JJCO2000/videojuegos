// P1.1n C6C.7/C6C.8: actual method and actual port/adapter in VM; dependency doubles only.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const file=fs.readFileSync(path.join(root,"src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js"),"utf8");
const code=file.slice(file.indexOf("  giveCursedGlyph() {"),file.indexOf("\n};",file.indexOf("  giveCursedGlyph() {")));
const direct=(code.match(/GameUI\.notify\.error\(/g)||[]).length;
const routed=(code.match(/VisualNotificationPresentation\.error\(/g)||[]).length;
assert((direct===2&&routed===0)||(direct===0&&routed===2),"exactly two calls through one route");
const port=fs.readFileSync(path.join(root,"src/motor/comandos/core/presentation-ports.js"),"utf8");
const adapter=fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8");
let counts={modal:0,limit:0,create:0,fault:0};
for(const space of [0,1,10,120])for(let active=0;active<=3;active++)for(let inv=0;inv<=6;inv++)for(const fault of ["none","notify","generator","add","modal"]){
 const trace=[],glyph={type:"cursed"},err=Error(fault),inventory=Array.from({length:inv},()=>({type:"cursed"})),equipped=Array.from({length:active},()=>({type:"cursed"}));
 const notify={error(...args){assert.equal(this,notify);trace.push(["notify",...args]);if(fault==="notify")throw err;return 99;}};
 const format=n=>{trace.push(["format",n]);return String(n);};
 const context=vm.createContext({GameCache:{glyphInventorySpace:{get value(){trace.push(["space"]);return space;}}},Modal:{message:{show(...args){trace.push(["modal",args[0],args[1].closeEvent]);if(fault==="modal")throw err;}}},GAME_EVENT:{GLYPHS_CHANGED:"changed"},GameUI:{notify},format,GlyphGenerator:{cursedGlyph(){trace.push(["generate"]);if(fault==="generator")throw err;return glyph;}}});
 if(routed){
  context.wordShift={wordCycle(){},randomCrossWords(){}};context.zalgo=()=>{};context.FullScreenAnimationHandler={isDisplaying:false,display(){}};
  vm.runInContext(port.replaceAll("export const ","const "),context);
  vm.runInContext(adapter.replace(/^import .*;\n/gm,""),context);
 }
 const obj=vm.runInContext("({"+code+"})",context);
 Object.defineProperty(obj,"allGlyphs",{get(){trace.push(["all"]);return [...inventory,...equipped,{type:"power"},null];}});
 obj.addToInventory=g=>{assert.equal(g,glyph);trace.push(["add"]);if(fault==="add")throw err;inventory.push(g);};
 const expected=[["space"]];let thrown=false,added=false;
 if(space===0){counts.modal++;expected.push(["modal","No available inventory space; Sacrifice some Glyphs to free up space.","changed"]);thrown=fault==="modal";}
 else {expected.push(["all"]);if(active+inv>=5){counts.limit++;expected.push(["format",5],["notify","You don't need more than 5 Cursed Glyphs!"]);thrown=fault==="notify";}
 else{counts.create++;expected.push(["generate"]);if(fault==="generator")thrown=true;else{expected.push(["add"]);if(fault==="add")thrown=true;else{added=true;expected.push(["notify","Created a Cursed Glyph"]);thrown=fault==="notify";}}}}
 if(thrown){counts.fault++;assert.throws(()=>obj.giveCursedGlyph(),e=>e===err);}else assert.equal(obj.giveCursedGlyph(),undefined);
 assert.deepEqual(trace,expected);assert.equal(inventory.length,inv+Number(added));assert.equal(equipped.length,active);
}
assert.equal(counts.modal+counts.limit+counts.create,560);
console.log("GLYPH_ISOLATED",JSON.stringify({cases:560,...counts,failed:0}));
