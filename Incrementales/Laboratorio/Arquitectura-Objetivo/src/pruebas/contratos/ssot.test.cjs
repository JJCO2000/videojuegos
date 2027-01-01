// Regression focused ONLY on duplicated rules. Reads pinned source and tests actual extracted fragments.
// Node v24.24.0. From the reorganized directory: node --test src/pruebas/contratos/ssot.test.cjs
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module');
const root=path.resolve(__dirname,'../../..');
const bench=process.env.BENCHMARK_SOURCE||path.resolve(__dirname,'../../../../../Benchmarking/Antimatter-Dimensions');
const key=Object.keys(process.binding('natives')).find(k=>k.endsWith('/acorn/dist/acorn'));
assert(key,'Requires pinned Node with Acorn');const m=new Module(key);m._compile(process.binding('natives')[key],key+'.js');const acorn=m.exports;
const pairs={
 player:['src/core/player.js','src/motor/estado/core/player.js'],
 id:['src/core/dimensions/infinity-dimension.js','src/sistemas/produccion/unidades/core/dimensions/infinity-dimension.js'],
 td:['src/core/dimensions/time-dimension.js','src/sistemas/produccion/unidades/core/dimensions/time-dimension.js'],
 ad:['src/core/dimensions/antimatter-dimension.js','src/sistemas/produccion/unidades/core/dimensions/antimatter-dimension.js'],
 view:['src/core/secret-formula/multiplier-tab/antimatter-dimensions.js','src/interfaz/proyecciones/core/secret-formula/multiplier-tab/antimatter-dimensions.js'],
 enslaved:['src/core/celestials/enslaved.js','src/sistemas/progresion/niveles/core/celestials/enslaved.js']
};
const owners=['src/datos/dominios/produccion/costos-dimensiones-base.js','src/datos/dominios/progresion/logros-multiplicador-comun.js','src/formulas/dominios/produccion/multiplicador-por-compras.js'];
const read=(f,r)=>fs.readFileSync(path.join(r,f),'utf8');
const get=(k,newer)=>read(pairs[k][Number(newer)],newer?root:bench);
const ast=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'module'});
function find(n,p){if(!n||typeof n!=='object')return;if(p(n))return n;for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v){const r=find(x,p);if(r)return r;}}else if(v?.type){const r=find(v,p);if(r)return r;}}}
function node(s,p){const n=find(ast(s),p);assert(n,'AST node absent');return n;}
const code=(s,n)=>s.slice(n.start,n.end);
const prop=(o,k)=>o.properties.find(x=>(x.key?.name??x.key?.value)===k).value;
const evalIn=(c,s)=>vm.runInContext(s,c,{timeout:2000});
const eq=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
function context(newer, extra={}, transform=s=>s){
 const c=vm.createContext({...extra});
 if(newer)for(const file of owners){
  const source=transform(read(file,root),file);
  evalIn(c,ast(source).body.map(n=>code(source,n.type==='ExportNamedDeclaration'?n.declaration:n)).join('\n'));
 }
 return c;
}
// Symbolic DC values prove that exactly the same constant identity is selected. This is NOT Decimal.
const DC=new Proxy({}, {get:(_,k)=>String(k)});
function initialCosts(newer,fam){
 const s=get('player',newer);
 const p=node(s,n=>n.type==='AssignmentExpression'&&n.left.object?.name==='window'&&n.left.property?.name==='player').right;
 const x=prop(prop(p,'dimensions'),fam);
 const func=x.arguments[0];const value=prop(func.body,'cost');
 const c=context(newer,{DC});return Array.from({length:8},(_,tier)=>{c.tier=tier;return evalIn(c,'('+code(s,value)+')');});
}
function constructorCosts(newer,k){
 const s=get(k,newer),cls=node(s,n=>n.type==='ClassDeclaration'&&n.id.name===(k==='id'?'InfinityDimensionState':'TimeDimensionState'));
 class Decimal {constructor(x){this.v=x;}}Decimal.NUMBER_MAX_VALUE='NUMBER_MAX_VALUE';
 const c=context(newer,{DC,Decimal,DimensionState:class{},player:{}});
 evalIn(c,code(s,cls)); const result=[];
 for(let tier=1;tier<=8;tier++){const val=evalIn(c,'new '+cls.id.name+'('+tier+')');result.push({cost:val._baseCost instanceof Decimal?val._baseCost.v:val._baseCost,ip:val.ipRequirement});}
 return result;
}
test('SSOT-01: 16 initial cost values select the original DC keys',()=>{
 for(const fam of ['infinity','time'])eq(initialCosts(true,fam),initialCosts(false,fam));
});
test('SSOT-02: 16 constructor values and Infinity IP requirement exactly equal original',()=>{
 for(const k of ['id','td'])eq(constructorCosts(true,k),constructorCosts(false,k));
 const values=constructorCosts(true,'id');
 assert(values.every(v=>Object.is(v.ip,1e8)));
 values.forEach((v,i)=>assert(Object.is(v.cost,[1e8,1e9,1e10,1e20,1e140,1e200,1e250,1e280][i])));
});
test('SSOT-03: both costs derive from one owner; no tables remain in consumer constructors',()=>{
 for(const k of ['player','id','td'])assert(!get(k,true).includes('DC.E2350, DC.E2650')&&!get(k,true).includes('1e8, 1e9, 1e10, 1e20')&&!get(k,true).includes('DC.E8, DC.E9, DC.E10'));
 assert.equal(initialCosts(true,'infinity').length,constructorCosts(true,'id').length);
});
class N {constructor(v){this.v=v instanceof N?v.v:Number(v);}times(x){return new N(this.v*Number(x instanceof N?x.v:x));}}
const NumericDecimal={pow:(a,b)=>new N(Math.pow(a instanceof N?a.v:a,b))};
function purchaseContext(newer,continuum,bought,continua,base){
 const dims=bought.map((b,i)=>({tier:i+1,bought:b,continuumValue:continua[i],isProducing:i!==2}));
 return context(newer,{DC:{D1:new N(1)},Decimal:NumericDecimal,Laitela:{continuumActive:continuum},AntimatterDimension:t=>dims[t-1],AntimatterDimensions:{all:dims,buyTenMultiplier:base},GameCache:{antimatterDimensionCommonMultiplier:{value:new N(1)}}});
}
function multiplier(newer,mode,continuum,bought,continua,base,tier){
 const c=purchaseContext(newer,continuum,bought,continua,base);
 if(mode==='view'){
  const s=get('view',newer),obj=node(s,n=>n.type==='VariableDeclarator'&&n.id.name==='AD').init;
  const expr=prop(prop(obj,'purchase'),'multValue');
  c.tier=tier;return evalIn(c,'('+code(s,expr)+')(tier)').v;
 }
 const s=get('ad',newer),fn=node(s,n=>n.type==='FunctionDeclaration'&&n.id.name==='applyNDMultipliers');
 const index=fn.body.body.findIndex(n=>n.type==='ExpressionStatement'&&code(s,n).includes('DimBoost.multiplierToNDTier'));assert(index>0);
 const prefix=fn.body.body.slice(0,index).map(n=>code(s,n)).join('\n');
 c.tier=tier;c.mult=new N(1);return evalIn(c,'((mult,tier)=>{'+prefix+';return multiplier;})(mult,tier)').v;
}
test('SSOT-04: purchase multiplier, motor and display match legacy 2×3×8 individual cases',()=>{
 const bought=[0,9,10,19,20,21,100,123],continua=[0,.2,1,2.5,3.2,5,10.2,14];
 for(const continuum of [false,true])for(const base of [1,2,2.7])for(let tier=1;tier<=8;tier++){
  const old=multiplier(false,'motor',continuum,bought,continua,base,tier);
  assert(Object.is(old,multiplier(true,'motor',continuum,bought,continua,base,tier)));
  assert(Object.is(multiplier(false,'view',continuum,bought,continua,base,tier),multiplier(true,'view',continuum,bought,continua,base,tier)));
 }
});
test('SSOT-05: aggregate multiplier keeps original producing filter/order',()=>{
 const b=[0,9,10,19,20,21,30,34],c=[0,1,2,3,4,5,6,7];
 for(const continuum of [false,true])for(const base of [1,2,2.7])assert(Object.is(multiplier(false,'view',continuum,b,c,base,undefined),multiplier(true,'view',continuum,b,c,base,undefined)));
});
function achievementIds(newer,mode){
 const s=get(mode==='view'?'view':'ad',newer),one=mode==='view'?prop(prop(node(s,n=>n.type==='VariableDeclarator'&&n.id.name==='AD').init,'achievement'),'multValue'):node(s,n=>n.type==='FunctionDeclaration'&&n.id.name==='antimatterDimensionCommonMultiplier');
 const call=find(one,n=>n.type==='CallExpression'&&n.callee.property?.name==='timesEffectsOf');assert(call);
 const a=call.arguments.filter(x=>x.callee?.name==='Achievement'||x.type==='SpreadElement'&&code(s,x).includes('COMMON_AD_ACHIEVEMENT_IDS'));
 const c=context(newer,{Achievement:x=>x});return evalIn(c,'['+a.map(n=>code(s,n)).join(',')+']');
}
test('SSOT-06: all 10 achievement IDs and ordering unchanged, both consumers',()=>{
 const expected=[48,56,65,72,73,74,76,84,91,92];
 for(const mode of ['motor','view']){eq(achievementIds(true,mode),expected);eq(achievementIds(true,mode),achievementIds(false,mode));}
});
function requirement(newer,level,rarity){
 const s=get('enslaved',newer),obj=node(s,n=>n.type==='VariableDeclarator'&&n.id.name==='ENSLAVED_UNLOCKS').init,run=prop(obj,'RUN');
 const c=context(newer,{player:{records:{bestReality:{glyphLevel:level,glyphStrength:rarity}}},strengthToRarity:v=>v,formatInt:String,formatRarity:String,TextPresentation:{formatInt:String,formatRarity:String}});
 if(newer){for(const n of ast(s).body)if(n.type==='VariableDeclaration'&&n.declarations.some(d=>d.id.name==='RUN_REQUIREMENTS')||n.type==='FunctionDeclaration'&&n.id.name==='getRunRequirements')evalIn(c,code(s,n));}
 const a=evalIn(c,'(function'+code(s,prop(run,'secondaryRequirement'))+')'),b=evalIn(c,'(function'+code(s,prop(run,'description'))+')');
 return [a(),b()];
}
test('SSOT-07: exact requirement logic and visible description preserved at 9 boundaries',()=>{
 for(const l of [4999,5000,5001])for(const r of [99,100,101])eq(requirement(true,l,r),requirement(false,l,r));
 assert(get('enslaved',true).includes('glyphLevelMin: 5000')); // separate rule intentionally retained
});
test('SSOT-08: new imports resolve to their sole owner; no syntax errors in modified files',()=>{
 const matched=new Set();
 for(const k of Object.keys(pairs)){
  const s=get(k,true);
  for(const n of ast(s).body){
   if(n.type==='ImportDeclaration'&&owners.some(x=>x.endsWith(n.source.value.split('/').at(-1)))){
    const local=n.source.value.startsWith('@/') ? path.join(root,'src',n.source.value.slice(2)) : path.resolve(path.dirname(path.join(root,pairs[k][1])),n.source.value);
    assert(fs.existsSync(local));assert(owners.includes(path.relative(root,local)));matched.add(path.relative(root,local));
   }
  }
 }
 assert.equal(matched.size,3);for(const o of owners)ast(read(o,root));
});

// Cross-module contract: real reset methods, the real DimensionState base class,
// and actual player cost expressions. Decimal is a symbolic stand-in, not runtime.
function resetFixture(newer,transform){
 const DC=new Proxy({}, {get:(_,k)=>String(k)});
 class Decimal {constructor(x){this.v=x instanceof Decimal?x.v:x;}}
 Decimal.NUMBER_MAX_VALUE='NUMBER_MAX_VALUE';
 const c=context(newer,{DC,Decimal,player:{dimensions:{infinity:[],time:[]}}},transform);
 const base=read('src/core/dimensions/dimension.js',bench);
 evalIn(c,code(base,node(base,n=>n.type==='ClassDeclaration'&&n.id.name==='DimensionState')));
 const result={};
 const normalized=x=>{
  if(x instanceof Decimal)x=x.v;
  if(typeof x==='number')return 'E'+Math.round(Math.log10(x));
  return x;
 };
 for(const [fam,k,clsName] of [['infinity','id','InfinityDimensionState'],['time','td','TimeDimensionState']]){
  const s=get('player',newer);
  const p=node(s,n=>n.type==='AssignmentExpression'&&n.left.object?.name==='window'&&n.left.property?.name==='player').right;
  const value=prop(prop(prop(p,'dimensions'),fam).arguments[0].body,'cost');
  const data=c.player.dimensions[fam];
  for(let tier=0;tier<8;tier++){
   c.tier=tier;data.push({cost:evalIn(c,'('+code(s,value)+')'),bought:99,amount:'dirty',baseAmount:77,isUnlocked:true});
  }
  const start=data.map(x=>normalized(x.cost));
  const source=get(k,newer);evalIn(c,code(source,node(source,n=>n.type==='ClassDeclaration'&&n.id.name===clsName)));
  const all=Array.from({length:8},(_,i)=>evalIn(c,'new '+clsName+'('+(i+1)+')'));
  for(const d of data)d.cost='dirty';
  if(k==='id'){
   c.InfinityDimensions={all};
   const obj=node(source,n=>n.type==='VariableDeclarator'&&n.id.name==='InfinityDimensions').init;
   evalIn(c,'(function'+code(source,prop(obj,'fullReset'))+')')();
  }else{
   c.TimeDimensions={all};
   evalIn(c,code(source,node(source,n=>n.type==='FunctionDeclaration'&&n.id.name==='fullResetTimeDimensions'))+';fullResetTimeDimensions()');
  }
  const reset=data.map(x=>normalized(x.cost));eq(start,reset);
  for(const d of data){assert.equal(d.amount,'D0');assert.equal(d.bought,0);if(k==='id'){assert.equal(d.baseAmount,0);assert.equal(d.isUnlocked,false);}}
  result[fam]={start,reset};
 }
 return result;
}
test('SSOT-09: both eight-tier families share initial and reset costs; reset state matches legacy',()=>{
 eq(resetFixture(true),resetFixture(false));
});
test('SSOT-10: change the single owner in memory; startup and reset follow, other tiers unchanged',()=>{
 const original=resetFixture(true);
 const changed=resetFixture(true,(s,f)=>f===owners[0]?s.replace('[8, 9, 10,','[11, 9, 10,').replace('["D1", "D5"','["D2", "D5"'):s);
 for(const [fam,expected] of [['infinity','E11'],['time','D2']]){
  assert.equal(changed[fam].start[0],expected);
  assert.equal(changed[fam].reset[0],expected);
  eq(changed[fam].start.slice(1),original[fam].start.slice(1));
  eq(changed[fam].reset.slice(1),original[fam].reset.slice(1));
 }
});
