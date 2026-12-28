// Static architecture audit (read-only). Run: node script root output-directory.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]);
const natives=process.binding('natives'),key=Object.keys(natives).find(k=>k.endsWith('/acorn/dist/acorn'));
const mod=new Module(key);mod._compile(natives[key],key+'.js');const acorn=mod.exports;
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(p,d.name)):[path.join(p,d.name)]);
const files=walk(path.join(root,'src')).map(f=>path.relative(root,f).split(path.sep).join('/'))
 .filter(f=>/\.(js|vue|cjs)$/.test(f)&&!f.startsWith('src/pruebas/')).sort();
const hashes=files.map(f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex'));
const ids=new Map(files.map((f,i)=>[f,i])),edges=[],external=[],unresolved=[],parseErrors=[],dynamic=[],writes=[],candidates=[],templateCandidates=[],globals=[],noScript=[];
const fnTypes=new Set(['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression']);
const collectionOps=new Set(['add','delete','clear','push','pop','shift','unshift','splice','sort','reverse','fill','copyWithin','set']);
const facade=new Set(['Currency','Autobuyer','Autobuyers','BlackHoles','BlackHole','Enslaved','Ra','V','Pelle','Reality','Player','GameStorage','GameCache','GameUI','AutomatorData','AutomatorBackend','TimeStudy','AntimatterDimension','InfinityDimension','TimeDimension','DarkMatterDimension','Glyphs','GlyphSelection','GameIntervals','Speedrun','Tab','Modal','Theme','ShopPurchase','GameOptions','AlchemyResource','GalaxyGenerator','VRunUnlock','VRunUnlocks','PelleRifts','TimeTheorems','GlyphGenerator','EnslavedProgress','VUnlocks']);
function zone(f){return f.split('/')[1]}
function sub(f){const p=f.split('/');return p[1]==='sistemas'||p[1]==='adaptadores'?p.slice(1, p[1]==='sistemas'?4:3).join('/'):p.slice(1,3).join('/')}
function resolution(from,s){if(typeof s!=='string'||!(s.startsWith('.')||s.startsWith('@/')))return null;
 const b=s.startsWith('@/')?'src/'+s.slice(2):path.posix.normalize(path.posix.join(path.posix.dirname(from),s));
 return [b,b+'.js',b+'.vue',b+'.cjs',b+'/index.js',b+'/index.vue',b+'/index.cjs'].find(x=>ids.has(x))}
function playerPath(c){if(c?.[0]==='player')return c.slice(1).join('.')||'$root';if(['window','globalThis'].includes(c?.[0])&&c[1]==='player')return c.slice(2).join('.')||'$root';return null}
function chain(n,scopes=[]){if(!n)return null;if(n.type==='Identifier'){for(let i=scopes.length-1;i>=0;i--){if(scopes[i].has(n.name))return scopes[i].get(n.name)||[n.name]}return[n.name]}if(n.type==='ThisExpression')return['this'];
 if(n.type==='ChainExpression')return chain(n.expression,scopes);
 if(n.type==='MemberExpression'){const c=chain(n.object,scopes);return c&&c.concat(n.computed?(n.property.type==='Literal'?String(n.property.value):'*'):n.property.name)}
 if(n.type==='CallExpression'){const c=chain(n.callee,scopes);return c&&c.concat('()')}return null}
function classify(p){if(p.startsWith('options.'))return 'preferencia';if(/^(records|requirementChecks|dimensions|auto|celestials|reality|infinity|eternity|antimatter|replicanti|glyphs|blackHole|speedrun|dilation|challenge|timestudy|timeStudy|tabNotifications|sacrificed|IP|EP)/i.test(p))return 'progreso/configuracion-de-dominio';return 'otro-state-revisar'}
function analyze(file,source,off,kind='script'){
 const id=ids.get(file),ui=zone(file)==='interfaz';let ast;
 try{ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true,allowHashBang:true,allowReturnOutsideFunction:kind==='template'})}catch(e){if(kind==='script')parseErrors.push([id,e.message]);else templateCandidates.push([id,off+1,'atributo-no-parseado',source.slice(0,240)]);return}
 const scopes=[new Map()];const line=n=>n.loc.start.line+off;
 function record(n,target,op){const raw=chain(target),c=chain(target,scopes),p=playerPath(c);if(p!==null){
  const direct=playerPath(raw)!==null;writes.push([id,line(n),p,op,kind,direct?'directa':'alias-candidato',classify(p)]);return}
  if(ui&&c&&facade.has(c[0]))candidates.push([id,line(n),c.join('.'),op,kind,'facade-setter-o-mutacion-revisar']);
 }
 function visit(n,parent){if(!n||typeof n!=='object')return;
 const scope=fnTypes.has(n.type)||n.type==='BlockStatement';if(scope){scopes.push(new Map());if(fnTypes.has(n.type))for(const p of n.params)if(p.type==='Identifier')scopes.at(-1).set(p.name,null)}
 if(n.type==='VariableDeclarator'&&n.id.type==='Identifier'){const c=chain(n.init,scopes);scopes.at(-1).set(n.id.name,playerPath(c)!==null?c:null)}
 let src;
 if(['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration','ImportExpression'].includes(n.type))src=n.source;
 if(n.type==='CallExpression'&&n.callee.name==='require'&&n.arguments.length===1)src=n.arguments[0];
 if(src){if(src.type==='Literal'&&typeof src.value==='string'){const s=src.value,t=resolution(file,s);
 if(t)edges.push([id,ids.get(t),line(n),n.type==='CallExpression'?'require':n.type]);
 else if(t===undefined)unresolved.push([id,line(n),s]);else external.push([id,line(n),s]);}
 else dynamic.push([id,line(n),source.slice(src.start,src.end).slice(0,160)])}
 if(ui&&n.type==='Identifier'&&facade.has(n.name)&&!(parent?.type==='MemberExpression'&&parent.property===n&&!parent.computed))globals.push([id,line(n),n.name]);
 if(n.type==='AssignmentExpression')record(n,n.left,n.operator);
 if(n.type==='UpdateExpression')record(n,n.argument,n.operator);
 if(n.type==='UnaryExpression'&&n.operator==='delete')record(n,n.argument,'delete');
 if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'){
 const c=chain(n.callee,scopes),m=c?.at(-1);
 if(collectionOps.has(m)&&playerPath(chain(n.callee.object,scopes))!==null)record(n,n.callee.object,'call:'+m);
 if(['Object.assign','Object.defineProperty','Reflect.set','Reflect.deleteProperty'].includes(c?.join('.'))&&n.arguments[0])record(n,n.arguments[0],'call:'+m);
 }
 for(const [k,v] of Object.entries(n)){if(k==='loc')continue;if(Array.isArray(v))for(const child of v)visit(child,n);else if(v?.type)visit(v,n)}
 if(scope)scopes.pop();
 }visit(ast,null)
}
for(const f of files){const text=fs.readFileSync(path.join(root,f),'utf8');if(f.endsWith('.vue')){const m=/<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(text);
 if(m)analyze(f,m[1],text.slice(0,m.index+m[0].indexOf('>')+1).split('\n').length-1);else noScript.push(ids.get(f));
 const template=/<template\b[^>]*>([\s\S]*?)<\/template>/i.exec(text);if(!template)continue;
 // Candidate attributes anywhere in the whole template, including nested templates.
 const start=template.index+template[0].indexOf('>')+1,end=text.lastIndexOf('</template>'),html=text.slice(start,end);
 for(const a of html.matchAll(/(?:^|\s)(v-model(?:\.[\w-]+)*|@[\w:.\-]+|v-on:[\w:.\-]+|on(?:click|input|change))\s*=\s*("([^"]*)"|'([^']*)')/g)){
 const expr=a[3]??a[4],off=text.slice(0,start+a.index).split('\n').length-1;if(a[1].startsWith('v-model')){
  if(/^(?:window\.|globalThis\.)?player\./.test(expr))writes.push([ids.get(f),off+1,expr,'v-model','template','directa',classify(expr.replace(/^(?:window\.|globalThis\.)?player\./,''))]);
  else if(/^(?:Currency|Autobuyer|BlackHoles|Enslaved|GameStorage)\b/.test(expr))templateCandidates.push([ids.get(f),off+1,'v-model-facade',expr]);
 }else if(/\b(?:player|Currency|Autobuyer|BlackHoles|Enslaved|GameStorage)\b/.test(expr))analyze(f,expr,off,'template');
 }
 }else analyze(f,text,0)
}
function scc(nodes,adj){let seq=0,stack=[],on=new Set(),ind=new Map(),low=new Map(),out=[];function dfs(v){ind.set(v,seq);low.set(v,seq++);stack.push(v);on.add(v);for(const w of adj.get(v)||[]){if(!ind.has(w)){dfs(w);low.set(v,Math.min(low.get(v),low.get(w)))}else if(on.has(w))low.set(v,Math.min(low.get(v),ind.get(w)))}if(low.get(v)===ind.get(v)){let w,c=[];do{w=stack.pop();on.delete(w);c.push(w)}while(w!==v);if(c.length>1||(adj.get(v)||new Set()).has(v))out.push(c.sort())}}for(const v of nodes)if(!ind.has(v))dfs(v);return out.sort((a,b)=>b.length-a.length)}
const adj=new Map(files.map((_,i)=>[i,new Set()])),sAdj=new Map([...new Set(files.map(sub))].sort().map(x=>[x,new Set()])),layerEdges={},subEdges={};
for(const [a,b] of edges){adj.get(a).add(b)}
for(const [a,bs] of adj)for(const b of bs){const aa=zone(files[a]),bb=zone(files[b]),sa=sub(files[a]),sb=sub(files[b]);const key=aa+' -> '+bb,sk=sa+' -> '+sb;layerEdges[key]=(layerEdges[key]||0)+1;subEdges[sk]=(subEdges[sk]||0)+1;if(sa!==sb)sAdj.get(sa).add(sb)}
const moduleCycles=scc([...adj.keys()],adj),subCycles=scc([...sAdj.keys()],sAdj),uiWrites=writes.filter(w=>zone(files[w[0]])==='interfaz'),categories={};
for(const row of uiWrites)categories[row[6]]=(categories[row[6]]||0)+1;
const forbidden=edges.filter(([a,b])=>['motor','sistemas','formulas','datos'].includes(zone(files[a]))&&zone(files[b])==='interfaz');
const summary={acorn:acorn.version,files:files.length,vueWithoutScript:noScript.length,moduleReferences:edges.length,uniqueModuleEdges:[...adj.values()].reduce((n,v)=>n+v.size,0),externalReferences:external.length,unresolved:unresolved.length,nonliteralDynamic:dynamic.length,parseErrors:parseErrors.length,moduleCycles:moduleCycles.map(c=>c.length),subCycles:subCycles.map(c=>c.length),coreToUIReferences:forbidden.length,uiFiles:files.filter(f=>zone(f)==='interfaz').length,uiWriteSites:uiWrites.length,uiWriteFiles:new Set(uiWrites.map(x=>x[0])).size,uiDirect:uiWrites.filter(w=>w[5]==='directa').length,uiAliasCandidates:uiWrites.filter(w=>w[5]==='alias-candidato').length,uiCategories:categories,facadeCandidates:candidates.length,templateCandidates:templateCandidates.length,globalFacadeReferenceSites:globals.length,layerEdges};
fs.mkdirSync(output,{recursive:true});
fs.writeFileSync(path.join(output,'grafo.json'),JSON.stringify({schema:{edges:['sourceId','targetId','line','kind'],external:['sourceId','line','specifier'],files:'zero-based file ID'},summary,files,sourceSha256:hashes,edges,external,unresolved,dynamic,parseErrors,noScript,moduleCycles,subCycles,subEdges,forbidden},null,0)+'\n');
const str=(row)=>row.map((v,i)=>i===0?files[v]:String(v).replaceAll('\t',' ').replaceAll('\n',' ')).join('\t');
fs.writeFileSync(path.join(output,'escrituras-ui.tsv'),'archivo\tlinea\truta\toperador\torigen\tevidencia\tcategoria\n'+uiWrites.map(str).join('\n')+'\n');
fs.writeFileSync(path.join(output,'candidatos-ui.tsv'),'archivo\tlinea\truta\toperador\torigen\tevidencia\n'+candidates.map(str).join('\n')+'\n');
fs.writeFileSync(path.join(output,'atributos-ui.tsv'),'archivo\tlinea\ttipo\texpresion\n'+templateCandidates.map(str).join('\n')+'\n');
fs.writeFileSync(path.join(output,'resumen.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
