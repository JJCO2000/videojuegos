const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const assert = require("node:assert/strict"), cp = require("node:child_process"), Module = require("node:module");
const repo = path.resolve(__dirname, "../../..");
const lab = path.join(repo, "Incrementales/Laboratorio/Arquitectura-Objetivo");
const conf = path.join(lab, "src/adaptadores/plataforma/configuracion");
const Decimal = require(path.join(conf, "node_modules/break_infinity.js"));
const version = require(path.join(conf, "node_modules/break_infinity.js/package.json")).version;
assert.equal(version, require(path.join(conf, "package-lock.json")).packages["node_modules/break_infinity.js"].version);
const base = "31e1aa2090c32259fc739d094cd61ec8b3b47eb1";
const manifest = require("./P1.2.2-A07-cambios.json");
const old = p => cp.execFileSync("git", ["show", base+":"+p], {cwd:repo,encoding:"utf8"});
const current = p => fs.readFileSync(path.join(repo,p),"utf8");
const native = Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));
const m = new Module(native); m._compile(process.binding("natives")[native], native+".js");
const ast = s=>m.exports.parse(s,{ecmaVersion:"latest",sourceType:"module"});
const cut = (s,n)=>s.slice(n.start,n.end);
function find(n,p){if(!n||typeof n!=="object")return;if(p(n))return n;for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v){const r=find(x,p);if(r)return r;}}else if(v?.type){const r=find(v,p);if(r)return r;}}}
function node(s,p){const n=find(ast(s),p);assert(n,"missing AST node");return n;}
const prop=(n,k)=>{const p=n.properties.find(p=>(p.key?.name??p.key?.value)===k);assert(p,k);return p.value;};
for(const {path:p,replacements} of manifest){let reconstructed=old(p);for(const {before,after,count} of replacements){assert.equal(reconstructed.split(before).length-1,count,p);reconstructed=reconstructed.replaceAll(before,after);}assert.equal(current(p),reconstructed,p+" unintended change");ast(reconstructed);}
const dimBase = "src/sistemas/produccion/unidades/core/dimensions/dimension.js";
const argPath = "src/interfaz/componentes/tabs/statistics/breakdown-entry-info.js";
const mathBase = fs.readFileSync(path.join(lab,dimBase),"utf8");
assert(mathBase.includes("const accessor = tier => index[tier]"));
assert(fs.readFileSync(path.join(lab,argPath),"utf8").includes("Number(a)"));
const run=(c,s)=>vm.runInContext(s,c,{timeout:3000});
const canon=x=>[x.m,x.e];
const counts={ID:0,TD:0,EC11:0,aggregate:0,activity:0,order:0};
function fixture(cur,f,quantities,basePower,imaginary,glyph,mask,ec) {
 const index=f==="ID"?0:1, core=(cur?current:old)(manifest[index].path), view=(cur?current:old)(manifest[index+2].path);
 const c=vm.createContext({Decimal,console});
 run(c,"Math.clampMax=(x,max)=>Math.min(x,max); Math.clampMin=(x,min)=>Math.max(x,min);");
 // Controlled game-effect dependencies; Decimal itself is the installed locked implementation.
 Decimal.prototype.timesEffectsOf=function(...effects){return effects.filter(Boolean).reduce((acc,e)=>acc.times(e.effectValue??1),this)};
 Decimal.prototype.powEffectOf=function(e){return this.pow(e.effectValue??1)};
 const effect={effectValue:glyph}, one={effectValue:1,effectOrDefault:()=>1};
 Object.assign(c,{DC:{D1:new Decimal(1),D4:new Decimal(4)},GlyphSacrifice:{infinity:effect,time:effect},
  ImaginaryUpgrade:i=>({effectOrDefault:()=>i===14?imaginary:1,canBeApplied:imaginary!==1}),
  EternityChallenge:i=>({isRunning:i===ec,reward:one}),Achievement:()=>one,TimeStudy:()=>one,
  GameCache:{infinityDimensionCommonMultiplier:{value:new Decimal(3)},timeDimensionCommonMultiplier:{value:new Decimal(3)}},
  PelleRifts:{decay:{milestones:[one]},paradox:one},getAdjustedGlyphEffect:()=>1,
  AlchemyResource:{infinity:one,time:one},Ra:{momentumValue:1},player:{dilation:{active:false}},
  PelleStrikes:{dilation:{hasStrike:false},powerGalaxies:{hasStrike:false}},Effarig:{isRunning:false},V:{isRunning:false},
  Tesseracts:{bought:1}});
 const cls=node(core,n=>n.type==="ClassDeclaration"&&n.id.name===(f==="ID"?"InfinityDimensionState":"TimeDimensionState"));
 const methods=cls.body.body.filter(n=>n.kind==="get"&&["powerMultiplier","purchaseExponent","purchaseMultiplier","multiplier"].includes(n.key.name));
 const proto=run(c,"({"+methods.map(n=>cut(core,n)).join(",")+"})");
 const trace=[];
 const arr=quantities.map((q,i)=>{
  const d=Object.create(proto);d._tier=i+1;d.tier=i+1;d._powerMultiplier=basePower;d.isProducing=!!(mask&(1<<i));
  Object.defineProperty(d,f==="ID"?"baseAmount":"bought",{get(){trace.push("quantity:"+d.tier);return q}});
  const power=Object.getOwnPropertyDescriptor(proto,"powerMultiplier").get;
  Object.defineProperty(d,"powerMultiplier",{get(){trace.push("power:"+d.tier);return power.call(d)}});
  return d;
 });
 const access=t=>arr[t-1]; c.InfinityDimension=access;c.TimeDimension=access;
 c.InfinityDimensions={all:arr,HARDCAP_PURCHASES:2000000};c.TimeDimensions={all:arr};
 const obj=node(view,n=>n.type==="VariableDeclarator"&&n.id.name===f).init;
 const names=f==="ID"?["purchase","basePurchase","tesseractPurchase","infinityGlyphSacrifice"]:["purchase","basePurchase","timeGlyphSacrifice"];
 const values=names.map(name=>{const p=prop(obj,name);const fn=run(c,"("+cut(view,prop(p,"multValue"))+")");const val=[];for(const t of name.endsWith("GlyphSacrifice")?[undefined]:[1,2,3,4,5,6,7,8,undefined]){trace.length=0;val.push([t??"all",canon(fn(t)),trace.slice()]);}return [name,val]});
 const motor=arr.map(d=>{trace.length=0;const value=canon(d.multiplier);return [value,trace.slice()]});
 const active=names.map(name=>{const n=prop(prop(obj,name),"isActive");const a=run(c,"("+cut(view,n)+")");return [name,...[1,8,undefined].map(t=>typeof a==="function"?a(t):a)]});
 return {motor,values,active};
}
for(const f of ["ID","TD"]){
 const quantities=f==="ID"?[[0,9,10,19,20,21,20000000,20000010],[20000010,20000000,19999999,99,101,1,1e15,1e15],[0,0,0,0,0,0,0,0]]:[[0,1,2,3,1e8-1,1e8,1e8+1,1e8-1],[1e8+1,1e8-1,1e8,0,3,4,5,1e8],[0,1,2,3,4,5,6,1e8+1],[0,0,0,0,0,0,0,0]];
 for(const q of quantities)for(const b of [2,2.7,1e30])for(const imag of [1,1.125])for(const glyph of [1,2.5])for(const mask of [255,85,0])for(const ec of [0,2,10,11]){
  const a=fixture(false,f,q,b,imag,glyph,mask,ec),z=fixture(true,f,q,b,imag,glyph,mask,ec);
  assert.deepEqual(z,a,JSON.stringify({f,q,b,imag,glyph,mask,ec}));
  counts[f]+=a.motor.length+a.values.reduce((n,x)=>n+x[1].length,0);
  counts.aggregate+=a.values.filter(x=>!x[0].endsWith("GlyphSacrifice")).length;
  counts.activity+=a.active.length*3;
  counts.order+=a.motor.length+a.values.reduce((n,x)=>n+x[1].length,0);
  if(ec===11){for(const [v,trace] of z.motor){assert.deepEqual(v,[1,0]);assert.deepEqual(trace,[]);counts.EC11++;}}
 }
}
console.log("A07_RESULT "+JSON.stringify({base,decimalVersion:version,files:manifest.length,counts,exactSourceReconstruction:true,exactDecimalAndReadOrder:true,scope:"Actual motor multiplier and UI value/active AST; controlled effect dependencies, numeric tiers as parsed by BreakdownEntryInfo; not all game states or browser."}));
