// AUD-ARQ-02. Read-only static analysis plus isolated witness.
// Usage: node AUD-ARQ-02-verificar.cjs /path/to/Antimatter-Dimensions [optional-evidence.json]
// Node v24.24.0 (bundled Acorn v8.19.0); implementation is Node-version dependent.
{
const fs=require('fs'),path=require('path'),Module=require('module');
const native=process.binding('natives');
function builtIn(name){const key=Object.keys(native).find(k=>k.endsWith(name));const m=new Module(key);m._compile(native[key],key+'.js');return m.exports;}
const acorn=builtIn('/acorn/dist/acorn');
const root=path.resolve(process.argv[2]||'.'), walkDir=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walkDir(path.join(p,d.name)):[path.join(p,d.name)]);
const files=walkDir(path.join(root,'src')).filter(f=>/\.(js|vue)$/.test(f)); const rel=f=>path.relative(root,f);
const nodes=new Map(files.map(f=>[f,new Set()])); const errors=[], unresolved=[], imports=[], dynamic=[], writes=[], globalWrites=[], refs=[], tests=[];
function resolve(f,s){if(!s.startsWith('.')&&!s.startsWith('@/'))return null;const b=s.startsWith('@/')?path.join(root,'src',s.slice(2)):path.resolve(path.dirname(f),s);return [b,b+'.js',b+'.vue',path.join(b,'index.js'),path.join(b,'index.vue')].find(x=>nodes.has(x))||undefined;}
function chain(n){if(!n)return null;if(n.type==='Identifier')return [n.name];if(n.type==='ThisExpression')return ['this'];if(n.type==='MemberExpression'){const ch=chain(n.object);return ch&&ch.concat(n.computed?(n.property.type==='Literal'?String(n.property.value):'*'):n.property.name);}return null;}
function playerPath(n){const ch=chain(n);if(ch?.[0]==='player')return ch.slice(1);if(ch?.[0]==='window'&&ch?.[1]==='player')return ch.slice(2);return null;}
for(const f of files){let txt=fs.readFileSync(f,'utf8'),off=0;if(f.endsWith('.vue')){const m=/<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(txt);if(!m)continue;off=txt.slice(0,m.index+m[0].indexOf('>')+1).split('\n').length-1;txt=m[1];}
 let ast;try{ast=acorn.parse(txt,{ecmaVersion:'latest',sourceType:'module',locations:true,allowHashBang:true});}catch(e){errors.push([rel(f),e.message]);continue;}
 const line=n=>n.loc.start.line+off;
 function visit(n){if(!n||typeof n!=='object')return;
 if((['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration'].includes(n.type))&&n.source){let s=n.source.value,t=resolve(f,s);if(t){nodes.get(f).add(t);imports.push([rel(f),rel(t),line(n),n.type]);}else if(t===undefined)unresolved.push([rel(f),s,line(n)]);}
 if(n.type==='ImportExpression'&&n.source.type==='Literal'){const s=n.source.value,t=resolve(f,s);if(t)dynamic.push([rel(f),rel(t),line(n)]);}
 if(n.type==='MemberExpression'&&['player','window'].includes(n.object.name)){const pp=playerPath(n);if(pp)refs.push([rel(f),pp.join('.'),line(n)]);}
 const record=(node,kind)=>{const pp=playerPath(node);if(pp)writes.push([rel(f),pp.join('.'),line(n),kind]);const ch=chain(node);if(ch?.[0]==='window')globalWrites.push([rel(f),ch.join('.'),line(n)]);};
 if(n.type==='AssignmentExpression')record(n.left,n.operator);
 if(n.type==='UpdateExpression')record(n.argument,n.operator);
 if(n.type==='UnaryExpression'&&n.operator==='delete')record(n.argument,'delete');
 if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'){const c=chain(n.callee);if(c&&['add','delete','clear','push','pop','shift','unshift','splice','sort','reverse','fill','copyWithin','set'].includes(c.at(-1))&&playerPath(n.callee.object))record(n.callee.object,'call:'+c.at(-1));}
 for(const [k,v] of Object.entries(n)){if(k==='loc')continue;if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object'&&v.type)visit(v);}
 }visit(ast);
}
// Tarjan
let idx=0;const stack=[],on=new Set(),index=new Map(),low=new Map(),scc=[];function dfs(v){index.set(v,idx);low.set(v,idx++);stack.push(v);on.add(v);for(const w of nodes.get(v)){if(!index.has(w)){dfs(w);low.set(v,Math.min(low.get(v),low.get(w)));}else if(on.has(w))low.set(v,Math.min(low.get(v),index.get(w)));}if(low.get(v)===index.get(v)){let w,c=[];do{w=stack.pop();on.delete(w);c.push(rel(w));}while(w!==v);scc.push(c);}}for(const v of nodes.keys())if(!index.has(v))dfs(v);
const zone=f=>f.startsWith('src/core/')?'core':f.startsWith('src/components/')?'ui':'other';
const edgeKinds={};for(const [f,ts] of nodes)for(const t of ts){const k=zone(rel(f))+'→'+zone(rel(t));edgeKinds[k]=(edgeKinds[k]||0)+1;}
const cycles=scc.filter(c=>c.length>1).sort((a,b)=>b.length-a.length);
const counts={};for(const z of ['core','ui','other']){const wr=writes.filter(w=>zone(w[0])===z);counts[z]={files:files.filter(f=>zone(rel(f))===z).length,writeFiles:new Set(wr.map(w=>w[0])).size,writeSites:wr.length,refFiles:new Set(refs.filter(w=>zone(w[0])===z).map(w=>w[0])).size,globalWriteFiles:new Set(globalWrites.filter(w=>zone(w[0])===z).map(w=>w[0])).size,globalWriteSites:globalWrites.filter(w=>zone(w[0])===z).length};}
let out={acorn:acorn.version,files:files.length,edges:[...nodes.values()].reduce((a,b)=>a+b.size,0),edgeKinds,errors,unresolved,dynamic,cycles,counts,imports,writes,globalWrites};if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));console.log(JSON.stringify({acorn:out.acorn,files:out.files,edges:out.edges,edgeKinds,errors,unresolved,dynamicCount:dynamic.length,cycleSizes:cycles.map(c=>c.length),cycleMembers:cycles,counts,coreUIOrigins:Object.fromEntries(imports.filter(([f,t])=>zone(f)==='core'&&zone(t)==='ui').reduce((m,[f])=>m.set(f,(m.get(f)||0)+1),new Map())),uiOptionWrites:writes.filter(w=>zone(w[0])==='ui'&&w[1].startsWith('options.')).length},null,2))

}
{
const fs=require('fs'),path=require('path'),vm=require('vm'),Module=require('module');
const key=Object.keys(process.binding('natives')).find(k=>k.endsWith('/acorn/dist/acorn'));
const m=new Module(key);m._compile(process.binding('natives')[key],key+'.js');const acorn=m.exports;
const root=path.resolve(process.argv[2]||'.');
function findProp(file,name){
 let src=fs.readFileSync(path.join(root,file),'utf8');
 if(file.endsWith('.vue'))src=src.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1];
 const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'});let found;
 function walk(n){if(!n||typeof n!=='object')return;if(n.type==='Property'&&n.key.name===name){if(found)throw Error('ambiguous property');found=n;}for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);}}
 walk(ast);if(!found)throw Error('missing '+name);
 return found.method?'(function'+src.slice(found.value.start,found.value.end)+')':'('+src.slice(found.value.start,found.value.end)+')';
}
const core=findProp('src/core/black-hole.js','togglePause'),ui=findProp('src/components/tabs/black-hole/BlackHoleTab.vue','togglePause');
function run(route){
 const player={blackHolePause:false,blackHoleNegative:1,requirementChecks:{reality:{slowestBH:1}},records:{realTimePlayed:1000},celestials:{enslaved:{isAutoReleasing:true}}};
 const BlackHoles={areUnlocked:true,get arePaused(){return player.blackHolePause;},get areNegative(){return player.blackHolePause&&player.blackHoleNegative<1;}};
 const context=vm.createContext({player,BlackHoles,ImaginaryUpgrade:()=>({isLockingMechanics:false}),Ra:{isRunning:false},RealityUpgrade:()=>({isBought:false}),GameUI:{notify:{blackHole(){}}}});
 BlackHoles.togglePause=vm.runInContext(core,context);
 if(route==='tab')vm.runInContext(ui,context).call({update(){}});else BlackHoles.togglePause();
 return {route,paused:player.blackHolePause,autoRelease:player.celestials.enslaved.isAutoReleasing};
}
console.log(JSON.stringify([run('tab'),run('core/header/hotkey')],null,2))

}
