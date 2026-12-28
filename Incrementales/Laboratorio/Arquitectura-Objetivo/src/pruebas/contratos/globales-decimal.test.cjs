const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../..");
const entries=require("./globales-decimal.json");
const {priorSource}=require("./revertir-proyecciones.cjs");
const eventFiles=new Set(require("./contratos-eventos.json").consumers.map(e=>e.path));
const eventPrefix=Buffer.from('import { GAME_EVENT } from "@/datos/generales/core/game-events.js";\n\n');
const prefix='import Decimal from "break_infinity.js";\n\n';
const blob=bytes=>crypto.createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
test("GLOBAL-01: only explicit Decimal import added; exact prior blob preserved in each selected file",()=>{
 assert.equal(entries.length,37);
 assert.equal(entries.reduce((n,e)=>n+e.sites,0),353);
 assert.equal(new Set(entries.map(e=>e.path)).size,entries.length);
 for(const e of entries){
  assert(/^src\/(datos|formulas)\//.test(e.path)&&!/(shop-purchases|progress-checker)\.js$/.test(e.path));
  let now=Buffer.from(priorSource(root,e.path));
  if(eventFiles.has(e.path)){assert(now.subarray(0,eventPrefix.length).equals(eventPrefix),e.path);now=now.subarray(eventPrefix.length);}
  assert.equal(now.subarray(0,Buffer.byteLength(prefix)).toString(),prefix,e.path);
  assert.equal(blob(now.subarray(Buffer.byteLength(prefix))),e.previousBlob,e.path);
 }
});
test("GLOBAL-02: shared constructor uses existing dependency; legacy bootstrap alias retained",()=>{
 const s=fs.readFileSync(path.join(root,"src/motor/simulacion/shims.js"),"utf8");
 assert(s.includes('import Decimal from "break_infinity.js";'));
 assert(s.includes("window.Decimal = Decimal;"));
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"src/adaptadores/plataforma/configuracion/package.json"),"utf8"));
 assert(manifest.dependencies["break_infinity.js"]);
});
