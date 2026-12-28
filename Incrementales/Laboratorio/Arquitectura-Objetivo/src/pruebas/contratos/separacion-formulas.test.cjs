const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm"),Module=require("node:module");
const root=path.resolve(__dirname,"../../.."),{manifest:m,priorSource}=require("./revertir-proyecciones.cjs");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const mod=new Module(key);mod._compile(process.binding("natives")[key],key+".js");const acorn=mod.exports;
const ast=s=>acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"});
const fn=(s,name)=>{const n=ast(s).body.find(x=>(x.declaration??x).type==="FunctionDeclaration"&&(x.declaration??x).id.name===name);assert(n,name);const d=n.declaration??n;return s.slice(d.start,d.end);};
test("PROJ-01: 20 projections relocated exactly once; every prior blob reconstructs from narrow authorized patches",()=>{
 assert.equal(m.entries.filter(e=>e.from!==e.to).length,20);assert.equal(m.entries.length,25);
 for(const e of m.entries){assert.equal(blob(priorSource(root,e.from)),e.previousBlob,e.from);if(e.from!==e.to)assert(!fs.existsSync(path.join(root,e.from)),e.from);}
 const owner=read(m.factor);assert(!/\b(?:format|formatX|formatInt|GameUI|MultiplierTabIcons)\b/.test(owner));assert(!/^import .*interfaz/m.test(owner));
});
test("PROJ-02: shared galaxy factors preserve exact original evaluation statements and numerical cases",()=>{
 const old=priorSource(root,"src/sistemas/produccion/multiplicadores/core/tickspeed.js"),now=read("src/sistemas/produccion/multiplicadores/core/tickspeed.js"),shared=read(m.factor);
 const strong=fn(shared,"globalGalaxyStrengthEffects");assert(old.includes(strong.match(/return (Effects\.product\([\s\S]*?\n  \));/)[1]));
 const rep=fn(shared,"effectiveReplicantiGalaxies");const block=rep.slice(rep.indexOf("\n")+1,rep.lastIndexOf("  return replicantiGalaxies;"));assert(old.includes(block));
 const tach=fn(shared,"tachyonGalaxyStrength");assert(old.includes(tach.match(/return (.*);/)[1]));
 const plain=s=>s.replace(/^import .*;\n/gm,"").replaceAll("export function ","function ").replaceAll("export const ","const ");
 for(const bought of [0,1,3,99])for(const extra of [0,2,6])for(const study of [0,0.4,0.9])for(const ec of [0,0.2,0.5]){
  const env={Replicanti:{galaxies:{bought,extra},amount:{log10:()=>2e6}},ReplicantiUpgrade:{galaxies:{value:4}},player:{galaxies:2,dilation:{totalTachyonGalaxies:7}},GalaxyGenerator:{galaxies:1},TimeStudy:()=>study/2,EternityChallenge:()=>({reward:ec}),Effects:{sum:(...x)=>x.reduce((a,b)=>a+b,0)},AlchemyResource:{alternation:{effectValue:0.2}}};
  const a=vm.createContext(env),b=vm.createContext(env);
  vm.runInContext(fn(old,"effectiveBaseGalaxies"),a);
  vm.runInContext(plain(shared)+"\n"+fn(now,"effectiveBaseGalaxies"),b);
  assert.equal(vm.runInContext("effectiveBaseGalaxies()",a),vm.runInContext("effectiveBaseGalaxies()",b));
 }
});
test("PROJ-03: production and projections share one owner; legacy UI database alias and direct UI consumers coincide by import",()=>{
 for(const p of m.factorConsumers)assert(read(p).includes(m.factor.slice(4)),p);
 for(const p of m.projectionConsumers){const s=read(p);assert(s.includes(m.projectionEntry.slice(4)));assert(!s.includes("GameDatabase.multiplierTab"));}
 const db=read("src/datos/generales/core/secret-formula/game-database.js");assert(db.includes(m.projectionEntry.slice(4)));assert(db.includes("  multiplierTabTree,\n  multiplierTabValues,"));
});
