const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),Module=require("node:module");
const root=path.resolve(__dirname,"../../.."),{manifest,reverseAliasLimits}=require("./revertir-limites-alias-player.cjs");
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const m=new Module(key);m._compile(process.binding("natives")[key],key+".js");const acorn=m.exports;
const [ui,owner,history]=manifest.files.map(x=>x.path);
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
function method(s,objectName,propName,group){
 if(s.startsWith("<script>"))s=s.match(/<script>([\s\S]*?)<\/script>/)[1];
 const ast=acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"});
 let obj=objectName==="vue"?ast.body.find(n=>n.type==="ExportDefaultDeclaration").declaration:
  ast.body.flatMap(n=>n.declaration?.declarations??[]).find(n=>n.id.name===objectName).init;
 if(group)obj=obj.properties.find(p=>p.key.name===group).value;
 const p=obj.properties.find(p=>p.key.name===propName);
 assert(p,propName);
 return "(function"+s.slice(p.value.start,p.value.end)+")";
}
function fn(c,p,n,old=false,group="methods",name="vue"){return vm.runInContext(method(old?reverseAliasLimits(root,p):read(p),name,n,group),c);}
function cosmeticsCase(kind,old){
 const cosmetics={active:true,unlockedFromNG:["earned"],symbolMap:{power:"P",time:"T"},colorMap:{power:"#111",time:"#222"}};
 const player={reality:{glyphs:{cosmetics}},IAP:{credits:42}};
 Object.freeze(cosmetics.unlockedFromNG);Object.freeze(player.IAP);
 const a=cosmetics.symbolMap,b=cosmetics.colorMap;
 const uiState={defaultKeySwap:true,cosmeticTypes:["power","time","missing"],selectedIndex:kind==="missing"?2:0};
 const events=[],c=vm.createContext({player,GAME_EVENT:{GLYPH_VISUAL_CHANGE:"visual"},EventHub:{dispatch(event){
  events.push({event,swap:uiState.defaultKeySwap,symbol:{...cosmetics.symbolMap},color:{...cosmetics.colorMap}});
 }}});
 if(!old)c.GlyphAppearanceHandler={resetAllTypeAppearances:fn(c,owner,"resetAllTypeAppearances",false,null,"GlyphAppearanceHandler"),resetTypeAppearance:fn(c,owner,"resetTypeAppearance",false,null,"GlyphAppearanceHandler")};
 fn(c,ui,kind==="all"?"resetAll":"resetSingle",old).call(uiState);
 return {symbols:{...cosmetics.symbolMap},colors:{...cosmetics.colorMap},sameSymbols:a===cosmetics.symbolMap,sameColors:b===cosmetics.colorMap,oldSymbols:{...a},oldColors:{...b},events,active:cosmetics.active,unlocked:cosmetics.unlockedFromNG,credits:player.IAP.credits};
}
test("ALIAS-01: exact runtime patches reconstruct pre-cut blobs",()=>{
 assert.equal(manifest.files.length,3);
 for(const p of manifest.files)assert.notEqual(reverseAliasLimits(root,p.path),read(p.path));
});
test("ALIAS-02: reset all preserves state, map replacement and event order",()=>{
 const actual=cosmeticsCase("all",false);assert.deepEqual(actual,cosmeticsCase("all",true));assert.equal(actual.sameSymbols,false);assert.equal(actual.sameColors,false);assert.deepEqual(actual.symbols,{});assert.equal(actual.events.length,1);assert.equal(actual.events[0].swap,false);
});
test("ALIAS-03: reset one preserves map identities, undefined keys, and other types",()=>{
 const actual=cosmeticsCase("single",false);assert.deepEqual(actual,cosmeticsCase("single",true));assert.equal(actual.sameSymbols,true);assert.equal(actual.sameColors,true);assert(Object.hasOwn(actual.symbols,"power"));assert.equal(actual.symbols.power,undefined);assert.equal(actual.symbols.time,"T");assert.equal(actual.events.length,1);
 assert.deepEqual(cosmeticsCase("missing",false),cosmeticsCase("missing",true));
});
test("ALIAS-04: history snapshots preserve values and prevent nested writes into save",()=>{
 const runs={1:{records:[0,100],achievementTimes:{11:50},usedSTD:true,name:"a"},2:undefined,3:{name:"legacy"},4:{records:null,achievementTimes:null},5:{records:[],achievementTimes:[9]}};
 const c=vm.createContext({player:{speedrun:{previousRuns:runs}}});
 const old=fn(c,history,"previousRuns",true,"computed")();
 const now=fn(c,history,"previousRuns",false,"computed")();
 assert.equal(JSON.stringify(now),JSON.stringify(old));
 assert.equal(Object.hasOwn(now[1],"records"),false);assert.equal(Object.hasOwn(now[2],"achievementTimes"),false);
 assert.notEqual(now[0].records,runs[1].records);assert.notEqual(now[0].achievementTimes,runs[1].achievementTimes);
 now[0].records[1]=999;now[0].achievementTimes[11]=999;now[4].achievementTimes[0]=999;
 assert.equal(runs[1].records[1],100);assert.equal(runs[1].achievementTimes[11],50);assert.equal(runs[5].achievementTimes[0],9);
 assert.equal(now[0].usedSTD,true);assert.equal(now[1].id,2);
});
