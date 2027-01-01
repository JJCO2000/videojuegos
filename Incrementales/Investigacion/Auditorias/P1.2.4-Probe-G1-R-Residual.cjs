"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const {createRequire}=require("node:module");
const lab=path.resolve(process.argv[2]), cfg=path.join(lab,"src/adaptadores/plataforma/configuracion");
const req=createRequire(path.join(cfg,"package.json"));
const Decimal=req("break_infinity.js"), gamma=req("gamma");
const mathPath=path.join(lab,"src/formulas/generales/core/math.js");
const constantsPath=path.join(lab,"src/datos/generales/core/constants.js");
const extPath=path.join(lab,"src/datos/generales/core/extensions.js");
const source=fs.readFileSync(mathPath,"utf8"), extension=fs.readFileSync(extPath,"utf8");
const context=vm.createContext({});
context.window=context;
const range=extension.match(/Array\.range = function\(start, count\) \{[\s\S]*?\n\};/);
if(!range)throw Error("Array.range not found");
vm.runInContext(range[0],context);
const math=new vm.SourceTextModule(source,{context,identifier:mathPath});
const constants=new vm.SourceTextModule(fs.readFileSync(constantsPath,"utf8"),{context,identifier:constantsPath});
const dec=new vm.SyntheticModule(["default"],function(){this.setExport("default",Decimal)},{context});
const gam=new vm.SyntheticModule(["log"],function(){this.setExport("log",gamma.log)},{context});
const linker=async spec=>{if(spec==="break_infinity.js")return dec;if(spec==="gamma")return gam;if(spec.endsWith("/constants.js"))return constants;throw Error("Unexpected import "+spec);};
const fmt=x=>x instanceof Decimal?{decimal:x.toString()}:Number.isNaN(x)?"NaN":x;
const num=x=>x instanceof Decimal?x.toNumber():x;
const names=["binomialDistribution","binomialDistributionSmallExpected","binomialDistributionBTRD","binomialGeneratorFC","poissonDistribution","poissonDistributionSmallExpected","poissonDistributionPTRD","poissonDistributionViaNormal","normalDistribution","fastRandom"];
const rows=[];
function run(id,fn,args,route,oracle,category="boundary"){
 const calls=[],stack=[],restores=[];let draws=0;
 function hook(obj,key,label=key){
  const original=obj[key];
  if(typeof original!=="function")throw Error("Missing "+key);
  const wrapper=function(...a){
   if(label==="fastRandom"||label==="nativeRandom"){if(++draws>256)throw Error("Draw budget exceeded");}
   const i=calls.length,entry={name:label,parent:stack.at(-1)??null,args:a.map(fmt)};calls.push(entry);stack.push(i);
   try{const out=Reflect.apply(original,this,a);entry.result=fmt(out);return out;}finally{stack.pop();}
  };
  obj[key]=wrapper;restores.push(()=>{obj[key]=original;});
 }
 let value;
 try{
  for(const name of names)hook(context,name);
  hook(vm.runInContext("Math",context),"random","nativeRandom");
  context.__args=args;
  value=vm.runInContext(fn+"(...__args)",context,{timeout:1000});
 }finally{delete context.__args;for(const restore of restores.reverse())restore();}
 const routeObserved=calls.filter(x=>!["fastRandom","nativeRandom","binomialGeneratorFC"].includes(x.name)).map(x=>x.name);
 const expectedRoute=route;
 const routeOK=JSON.stringify(routeObserved)===JSON.stringify(expectedRoute);
 const evalResult=oracle(value,calls);
 const row={id,category,args:args.map(fmt),value:fmt(value),routeExpected:expectedRoute,routeObserved,routeOK,checks:evalResult,draws,calls};
 rows.push(row);return row;
}
const B="binomialDistribution",I="binomialDistributionSmallExpected",T="binomialDistributionBTRD",P="poissonDistribution",S="poissonDistributionSmallExpected",R="poissonDistributionPTRD",N="normalDistribution",V="poissonDistributionViaNormal";
const support=(n)=>v=>({support:Number.isInteger(num(v))&&num(v)>=0&&num(v)<=n});
const exact=(expected,zeroDraw=false)=>(v,c)=>({exact:num(v)===expected,...(zeroDraw?{zeroDraw:c.every(x=>!["fastRandom","nativeRandom"].includes(x.name))}:{})});
const bn=(id,n,p,route,oracle=support(n),cat)=>run(id,B,[n,p],route,oracle,cat);
const po=(id,e,route,oracle=support(Infinity))=>run(id,P,[e],route,oracle);
const binNormal=(v,c)=>{const z=c.find(x=>x.name===N);return {finite:Number.isFinite(num(v)),rounded:num(v)===Math.round(z.result),normalParams:z.args[0]===c[0].args[0]*c[0].args[1]&&z.args[1]===Math.sqrt(z.args[0]*(1-c[0].args[1]))};};
const poisNormal=(v,c)=>{const z=c.find(x=>x.name===N);const e=c[0].args[0];return {finite:Number.isFinite(num(v)),nonnegative:num(v)>=0,formula:num(v)===Math.floor(z.result*z.result),normalParams:z.args[0]===Math.sqrt(e)&&z.args[1]===.5};};
(async()=>{
 await math.link(linker);await math.evaluate({timeout:3000});
 bn("B00",10,0,[B],exact(0,true));
 bn("B01",0,.5,[B,I],exact(0));
 bn("B02",1,1,[B,I],exact(1));
 bn("B03",2,1,[B,I],exact(2));
 bn("B04",14,1,[B,I],exact(14));
 bn("B05",15,1,[B,B],exact(15,true));
 bn("B06",59,.25,[B,I]);bn("B07",60,.25,[B,T]);bn("B08",61,.25,[B,T]);
 bn("B09",60,.75,[B,B,T],(v,c)=>({support:support(60)(v).support,symmetry:num(v)===60-c.find(x=>x.name===T).result}));
 bn("B10",14,.75,[B,I]);
 bn("B11",39996,.5,[B,T]);bn("B12",40000,.5,[B,T]);bn("B13",40004,.5,[B,N],binNormal);
 bn("B14",40008,.5,[B,N],binNormal);
 bn("B15",4e32,.25,[B,N],binNormal);
 bn("B16",8e32,.25,[B],exact(2e32,true));
 po("P00",0,[P],exact(0,true));po("P01",19.999,[P,S]);po("P02",20,[P,R]);po("P03",20.001,[P,R]);
 po("P04",9999,[P,R]);po("P05",10000,[P,R]);po("P06",10001,[P,V,N],poisNormal);po("P07",10002,[P,V,N],poisNormal);
 po("P08",1e32,[P,V,N],poisNormal);po("P09",2e32,[P],exact(2e32,true));
 po("P10",new Decimal(20),[P,P,R],v=>({decimal:v instanceof Decimal,...support(Infinity)(v)}));
 po("P11",new Decimal("1e33"),[P],(v,c)=>({decimal:v instanceof Decimal,mean:v.eq("1e33"),zeroDraw:c.length===1}));
 run("D01",B,[new Decimal(60),new Decimal(.25)],[B,B,T],v=>({decimal:v instanceof Decimal,...support(60)(v)}));
 run("D02",B,[new Decimal("1e309"),1e-300],[B,P,P,V,N],v=>({decimal:v instanceof Decimal,finite:Number.isFinite(num(v)),support:num(v)>=0&&Number.isInteger(num(v))}));
 run("D03",B,[new Decimal("1e309"),1e-270],[B],(v,c)=>({decimal:v instanceof Decimal,mean:v.eq(new Decimal("1e309").times(1e-270)),zeroDraw:c.length===1}));
 const coverage={direct:false,high:false,middle:false,rejection:false};
 // BTRD at high but exact-algorithm variance. Adaptive stop, maximum 12 calls.
 for(let i=0;i<12;i++){
  const r=bn("T"+String(i+1).padStart(2,"0"),40000,.5,[B,T],support(40000),"BTRD-coverage");
  const b=1.15+2.53*100,kv=.92-4.2/b;
  const draws=r.calls.filter(x=>x.name==="fastRandom").map(x=>x.result);
  const first=draws[0],kind=first<=.86*kv?"direct":first>=kv?"high":"middle";
  coverage[kind]=true;coverage.rejection||=draws.length>2;
  r.btrd={first,kind,rejection:draws.length>2,draws:draws.length};
  if(Object.values(coverage).every(Boolean))break;
 }
 const result={sourceSHA256:crypto.createHash("sha256").update(source).digest("hex"),node:process.version,rows,coverage,summary:{cases:rows.length,routePass:rows.filter(r=>r.routeOK).length,checks:rows.flatMap(r=>Object.values(r.checks)).length,checkPass:rows.flatMap(r=>Object.values(r.checks)).filter(Boolean).length,draws:rows.reduce((n,r)=>n+r.draws,0),discrepancies:rows.filter(r=>!r.routeOK||Object.values(r.checks).some(x=>!x)).map(r=>r.id)}};
 fs.writeFileSync(process.argv[3],JSON.stringify(result,null,2)+"\n");
 console.log("G1RES_RESULT "+JSON.stringify(result));
 // Contract failures remain visible, rather than converting discovery into a tooling failure.
 if(rows.some(r=>!r.routeOK))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
