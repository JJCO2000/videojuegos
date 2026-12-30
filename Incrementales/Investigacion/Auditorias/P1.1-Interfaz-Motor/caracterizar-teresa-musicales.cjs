const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const read=p=>fs.readFileSync(path.join(root,"src",p),"utf8");
const ter=read("sistemas/progresion/niveles/core/celestials/teresa.js"),base=read("sistemas/economia/compras/core/game-mechanics/rebuyable.js"),catalog=read("datos/dominios/progresion/core/secret-formula/celestials/perk-shop.js");
const code=ter.slice(ter.indexOf("class PerkShopUpgradeState"),ter.indexOf("class TeresaUnlockState"));
const bcode=base.slice(base.indexOf("export class RebuyableMechanicState")).replace("export class","class");
const cat=catalog.replace(/^import .*;\n/gm,"").replace("export const perkShop","const perkShop");
assert.equal((code.match(/GameUI\.notify\.(error|success)\(/g)||[]).length,3);
const cases=[];
function run(id,space,funds,{doomed=false,closed=false,fault="",hook=false,capShift=false}={}){
 const trace=[],sentinel=Error("C sentinel"),state={funds,bought:[0,0,0,0,2,3],free:space,created:[],seed:7},before=JSON.parse(JSON.stringify(state));
 const emit=(type,...args)=>{trace.push({type,args,state:JSON.parse(JSON.stringify(state))});if(type===fault)throw sentinel;};
 const currency={get value(){return state.funds;},gte(n){return state.funds>=n;},subtract(n){emit("subtract",n);state.funds-=n;if(capShift)state.free=0;},add(n){emit("refund",n);state.funds+=n;}};
 const notify={error(...a){assert.equal(this,notify);emit("error",...a);},success(...a){assert.equal(this,notify);emit("success",...a);}};
 class GameMechanicState {constructor(config){this.config=config;this.id=config.id;}}
 const ctx=vm.createContext({GameMechanicState,player:{celestials:{teresa:{perkShop:state.bought}}},Currency:{perkPoints:currency},GameCache:{glyphInventorySpace:{get value(){return state.free;}}},Pelle:{isDoomed:doomed},GameEnd:{creditsEverClosed:closed},GameUI:{notify,update(){emit("update");}},GlyphGenerator:{musicGlyph(){emit("generate");return {seed:++state.seed};}},Glyphs:{addToInventory(g){emit("add",g.seed);state.created.push(g);state.free--; }},quantifyInt:(name,n)=>{emit("format",name,n);return n+" "+name+(n===1?"":"s");},wordShift:{},zalgo(){},FullScreenAnimationHandler:{}});
 vm.runInContext("Math.clampMin=Math.max;"+read("motor/comandos/core/presentation-ports.js").replaceAll("export const ","const "),ctx);
 vm.runInContext(read("interfaz/proyecciones/core/presentation-adapters.js").replace(/^import .*;\n/gm,""),ctx);
 const obj=vm.runInContext(bcode+"\n"+code+"\n"+cat+"\nnew PerkShopUpgradeState(perkShop."+(id===4?"musicGlyph":"fillMusicGlyph")+")",ctx);
 const cost=id===4?1:Math.max(space,1),accepted=hook||(!closed&&funds>=cost&&(id===4||space>0));
 const expected=[],model=JSON.parse(JSON.stringify(before));let threw=false,returned="undefined";
 const push=(type,...args)=>{expected.push({type,args,state:JSON.parse(JSON.stringify(model))});if(type===fault)throw sentinel;};
 try{
  if(accepted){
   if(!hook){push("subtract",cost);model.funds-=cost;if(capShift)model.free=0;model.bought[id]++;}
   if(!doomed){
    if(id===4&&model.free===0){push("refund",1);model.funds++;push("error","You have no empty inventory space!");}
    else {const n=id===4?1:model.free;for(let i=0;i<n;i++){push("generate");const g={seed:++model.seed};push("add",g.seed);model.created.push(g);model.free--;}
     if(id===5){push("format","Music Glyph",n);push("success","Created "+n+" Music Glyph"+(n===1?"":"s"));}
     else push("success","Created a Music Glyph");}
   }
   if(!hook){push("update");returned=true;}
  }else returned=false;
 }catch(e){assert.equal(e,sentinel);threw=true;}
 let actualThrown=false,actualReturn="undefined";try{let r=hook?obj.onPurchased():obj.purchase();if(r!==undefined)actualReturn=r;}catch(e){assert.equal(e,sentinel);actualThrown=true;}
 assert.equal(actualThrown,threw);assert.equal(actualReturn,returned);assert.deepEqual(trace,expected);assert.deepEqual(state,model);
 cases.push({id,space,funds,doomed,closed,fault,hook,capShift,before,after:state,trace,thrown:threw,returned});
}
for(const id of [4,5])for(const space of [0,1,3])for(const funds of [0,1,4])for(const doomed of [false,true])run(id,space,funds,{doomed});
for(const id of [4,5])for(const fault of ["subtract","generate","add","success","update"])run(id,3,10,{fault});
for(const fault of ["refund","error","update"])run(4,0,10,{fault});
run(5,3,10,{fault:"format"});run(5,0,10,{hook:true});run(5,3,10,{capShift:true});
for(const id of [4,5])run(id,3,10,{closed:true});
for(const c of cases)console.log("C_ISOLATED "+JSON.stringify(c));
console.log("C_ISOLATED_COUNT "+cases.length);
