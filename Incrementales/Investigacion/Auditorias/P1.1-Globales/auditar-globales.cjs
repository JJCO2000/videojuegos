// Read-only lexical audit. Run after npm ci in the existing locked config.
// Usage: node auditar-globales.cjs <Arquitectura-Objetivo> <output> <grafo-estatico.json>
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const root = path.resolve(process.argv[2]);
const overlay = process.argv[5] ? path.resolve(process.argv[5]) : null;
const out = path.resolve(process.argv[3]);
const graph = JSON.parse(fs.readFileSync(process.argv[4], "utf8"));
const req = createRequire(path.join(root, "src/adaptadores/plataforma/configuracion/package.json"));
const parser = req("@babel/parser");
const traverse = req("@babel/traverse").default;
const globalSets = req("globals");
const builtins = new Set(Object.keys(Object.assign({}, globalSets.builtin, globalSets.es2021, globalSets.browser, globalSets.node)));
const zone = f => f.split("/")[1];
const sub = f => { const p = f.split("/"); return ["sistemas","adaptadores"].includes(p[1]) ? p.slice(1,p[1]==="sistemas"?4:3).join("/") : p.slice(1,3).join("/"); };
const files = graph.files;
const ids = new Set(files);
const resolve = (from, spec) => {
  if (!spec || (!spec.startsWith(".") && !spec.startsWith("@/"))) return;
  const b = spec.startsWith("@/") ? "src/"+spec.slice(2) : path.posix.normalize(path.posix.join(path.posix.dirname(from),spec));
  return [b,b+".js",b+".vue",b+".cjs",b+"/index.js",b+"/index.vue",b+"/index.cjs"].find(x=>ids.has(x));
};
const parse = src => parser.parse(src,{sourceType:"unambiguous",allowReturnOutsideFunction:true,plugins:["classProperties","classPrivateProperties","classPrivateMethods"]});
const rootWindow = (n,scope) => n?.type==="Identifier" && ["window","globalThis"].includes(n.name) && !scope.getBinding(n.name);
const key = (n,computed) => !computed && n?.type==="Identifier" ? n.name : n?.type==="StringLiteral" ? n.value : undefined;
const directAccess = (p) => p.parentPath.isAssignmentExpression() && p.parent.left===p.node ? p.parent.operator==="="?"write":"read-write" : p.parentPath.isUpdateExpression() ? "read-write" : p.parentPath.isUnaryExpression({operator:"delete"}) ? "delete" : "read";
function collect(ast, offset=0) {
  const refs = new Map(), publishes=[], dynamic=[], exports=[], imports=new Map(), merges=[];
  const add=(p,name,form,access)=> {
    const line=p.node.loc.start.line+offset, column=p.node.loc.start.column+1;
    const row={name,line,column,form,access,phase:p.getFunctionParent()?"deferred":"eager-candidate"};
    refs.set([line,column,name,form].join(":"),row);
  };
  const bareWrite=(p,n,access)=>{
    if(!n)return;
    if(n.type==="Identifier" && !p.scope.getBinding(n.name))add(p,n.name,"bare",access);
    else if(n.type==="ObjectPattern") for(const prop of n.properties) bareWrite(p,prop.type==="RestElement"?prop.argument:prop.value,access);
    else if(n.type==="ArrayPattern")for(const item of n.elements)bareWrite(p,item,access);
    else if(n.type==="AssignmentPattern")bareWrite(p,n.left,access);
    else if(n.type==="RestElement")bareWrite(p,n.argument,access);
  };
  traverse(ast,{
    ImportDeclaration(p){for(const s of p.node.specifiers)imports.set(s.local.name,{source:p.node.source.value,imported:s.type==="ImportNamespaceSpecifier"?"*":s.type==="ImportDefaultSpecifier"?"default":s.imported.name??s.imported.value});},
    ExportAllDeclaration(p){exports.push({star:p.node.source.value});},
    ExportNamedDeclaration(p){
      const n=p.node;
      if(n.declaration) for(const name of Object.keys(p.get("declaration").getBindingIdentifiers())) exports.push({name,local:name});
      for(const s of n.specifiers)if(s.exported)exports.push({name:s.exported.name??s.exported.value,local:s.local?.name??s.local?.value,source:n.source?.value});
    },
    ReferencedIdentifier(p){
      if(p.parentPath.isExportSpecifier()||p.scope.getBinding(p.node.name))return;
      if(p.node.name==="arguments" && p.findParent(a=>a.isFunction() && !a.isArrowFunctionExpression()))return;
      if(p.parentPath.isUpdateExpression() || (p.parentPath.isAssignmentExpression() && p.parent.left===p.node))return;
      add(p,p.node.name,"bare",directAccess(p));
    },
    AssignmentExpression(p){bareWrite(p,p.node.left,p.node.operator==="="?"write":"read-write");},
    UpdateExpression(p){bareWrite(p,p.node.argument,"read-write");},
    "MemberExpression|OptionalMemberExpression"(p){
      const n=p.node;if(!rootWindow(n.object,p.scope))return;
      const name=key(n.property,n.computed);
      if(!name){dynamic.push({line:n.loc.start.line+offset,kind:"computed-global-member"});return;}
      const access=directAccess(p);add(p,name,"window",access);
      if(access==="write")publishes.push({name,line:n.loc.start.line+offset,kind:"window-assignment",phase:p.getFunctionParent()?"deferred":"eager-candidate"});
    },
    CallExpression(p){
      const n=p.node;
      if(n.callee.type==="Identifier" && n.callee.name==="mergeIntoGlobal" && n.arguments[0]?.type==="Identifier"){
        merges.push(n.arguments[0].name);
      }
      if(n.callee.type==="MemberExpression" && n.callee.object.type==="Identifier" &&
        ["Object","Reflect"].includes(n.callee.object.name) && rootWindow(n.arguments[0],p.scope)){
        const method=key(n.callee.property,n.callee.computed);
        if(method==="defineProperty" || method==="set"){
          const name=key(n.arguments[1],true);
          if(name)publishes.push({name,line:n.loc.start.line+offset,kind:method,phase:p.getFunctionParent()?"deferred":"eager-candidate"});
          else dynamic.push({line:n.loc.start.line+offset,kind:method});
        }else if(["assign","defineProperties"].includes(method))dynamic.push({line:n.loc.start.line+offset,kind:method});
      }
    }
  });
  return {refs:[...refs.values()],publishes,dynamic,exports,imports,merges};
}
// Fixtures: scope resolution, shadowing, destructuring, computed globals, exports, phases.
const fixture=collect(parse('export const local = 1; const f=({a})=>{let shadow=2; return a+shadow+outside+window.K}; window.X=local; globalThis[key]=1; free=2; function g(window){return window.K+local;}'));
assert.deepEqual(fixture.refs.filter(x=>["outside","K","X","free","local","shadow","a"].includes(x.name)).map(x=>[x.name,x.access]).sort(),[["K","read"],["X","write"],["free","write"],["outside","read"]]);
assert.equal(fixture.dynamic.length,1);
assert.deepEqual(fixture.publishes.map(x=>x.name),["X"]);
assert(fixture.exports.some(x=>x.name==="local"));
assert.equal(fixture.refs.find(x=>x.name==="outside").phase,"deferred");
const analyses=new Map(), errors=[], noScript=[];
for(const file of files){
  const original=overlay&&path.join(overlay,file);
  let src=fs.readFileSync(original&&fs.existsSync(original)?original:path.join(root,file),"utf8"),off=0;
  if(file.endsWith(".vue")){
    const m=/<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(src);
    if(!m){noScript.push(file);continue;}
    off=src.slice(0,m.index+m[0].indexOf(">")+1).split("\n").length-1;src=m[1];
  }
  try{analyses.set(file,collect(parse(src),off));}catch(e){errors.push({file,message:e.message});}
}
const providers=new Map(), directExports=new Map(), publishSites=[], dynamic=[];
function record(map,name,file,kind,line,phase){
  if(!map.has(name))map.set(name,new Map());
  const m=map.get(name);if(!m.has(file))m.set(file,[]);
  m.get(file).push({kind,line,phase});
}
function exported(file,seen=new Set()){
  if(seen.has(file))return [];
  const a=analyses.get(file);if(!a)return [];
  const next=new Set([...seen,file]),rows=[];
  for(const e of a.exports){
    if(e.star){rows.push(...exported(resolve(file,e.star),next));continue;}
    if(e.name==="default")continue;
    const imp=a.imports.get(e.local),from=resolve(file,e.source??imp?.source);
    if(from){const srcName=e.source?e.local:imp.imported;
      const r=exported(from,next).filter(x=>x.name===srcName);
      if(r.length){rows.push(...r.map(x=>({...x,name:e.name})));continue;}
    }
    rows.push({name:e.name,file});
  }
  return rows;
}
for(const [file,a] of analyses){
  for(const e of a.exports)if(e.name)record(directExports,e.name,file,"export-candidate");
  for(const p of a.publishes){record(providers,p.name,file,p.kind,p.line,p.phase);publishSites.push({file,...p});}
  for(const d of a.dynamic)dynamic.push({file,...d});
}
const bootstrap="src/motor/simulacion/merge-globals.js";
const merge=analyses.get(bootstrap);
assert(merge && merge.merges.length>=5,"bootstrap merge sites not located");
const namespaces=[];
for(const name of merge.merges){
  const target=resolve(bootstrap,merge.imports.get(name)?.source);
  assert(target,"unresolved bootstrap namespace: "+name);
  const rows=exported(target);
  namespaces.push({name,target,exports:rows.length});
  for(const r of rows)record(providers,r.name,r.file,"bootstrap-export");
}
const standalone=f=>f.startsWith("src/interfaz/componentes/public/");
const composition=new Set([bootstrap,"src/motor/simulacion/core/globals.js","src/motor/simulacion/main.js","src/motor/simulacion/shims.js","src/datos/generales/core/secret-formula/game-database.js"]);
const protectedPath=f=>f.startsWith("src/adaptadores/");
function classify(from,to){
  if(protectedPath(from)||protectedPath(to))return "ADAPTADOR_PROTEGIDO_REVISAR";
  if(composition.has(from))return "COMPOSICION";
  if(sub(from)===sub(to))return "INTRASUBSISTEMA";
  if(["datos","formulas"].includes(zone(from))&&!["datos","formulas"].includes(zone(to)))return "INVERSION_DATOS_FORMULAS";
  if(["datos","formulas","sistemas","motor"].includes(zone(from))&&zone(to)==="interfaz")return "INVERSION_UI";
  if(zone(from)==="sistemas"&&zone(to)==="sistemas")return "INTERDOMINIO";
  if(zone(from)==="interfaz")return "CONSUMO_UI";
  return "ENTRE_CAPAS_REVISAR";
}
const refs=[],symbolStats=new Map(),implicitPairs=new Map(),staticPairs=new Map();
const inc=(map,k,n=1)=>map.set(k,(map.get(k)||0)+n);
for(const [a,b] of graph.edges){const from=files[a],to=files[b];staticPairs.set(from+"\t"+to,{from,to,kind:classify(from,to)});}
for(const [file,a] of analyses)for(const r of a.refs){
  const matches=[...(providers.get(r.name)?.keys()??[])].filter(p=>standalone(p)===standalone(file)).sort();
  // A read of a browser/Node standard name is not game coupling, unless repo explicitly publishes it.
  const status=matches.length===1?"OWNER_CANDIDATE":matches.length>1?"MULTIPLE_PUBLICATION_SITES":builtins.has(r.name)?"STANDARD":directExports.has(r.name)?"EXPORT_NOT_REGISTERED_CANDIDATE":"UNRESOLVED_CANDIDATE";
  if(status==="STANDARD")continue;
  const owner=matches.length===1?matches[0]:"";
  const kind=standalone(file)?"CONTEXTO_PUBLICO_AISLADO":r.form==="window"&&r.access==="write"&&matches.includes(file)?"PUBLICACION_GLOBAL":owner?classify(file,owner):status;
  const row={file,...r,status,owner,kind,candidates:matches.length?matches:[...(directExports.get(r.name)?.keys()??[])].sort()};
  refs.push(row);inc(symbolStats,r.name);
  if(owner&&owner!==file&&!standalone(file)&&kind!=="PUBLICACION_GLOBAL"){const k=file+"\t"+owner; if(!implicitPairs.has(k))implicitPairs.set(k,{from:file,to:owner,kind,count:0});implicitPairs.get(k).count++;}
}
function scc(nodes,pairs,aggregate=false){
  const adj=new Map([...nodes].map(x=>[x,new Set()]));
  for(const {from,to} of pairs){const a=aggregate?sub(from):from,b=aggregate?sub(to):to;if(a!==b)adj.get(a)?.add(b);}
  let i=0,stack=[],on=new Set(),index=new Map(),low=new Map(),result=[];
  function visit(v){index.set(v,i);low.set(v,i++);stack.push(v);on.add(v);for(const w of adj.get(v)||[]){if(!index.has(w)){visit(w);low.set(v,Math.min(low.get(v),low.get(w)));}else if(on.has(w))low.set(v,Math.min(low.get(v),index.get(w)));}if(low.get(v)===index.get(v)){const c=[];let w;do{w=stack.pop();on.delete(w);c.push(w);}while(w!==v);if(c.length>1)result.push(c.sort());}}
  for(const v of nodes)if(!index.has(v))visit(v);return result.sort((a,b)=>b.length-a.length);
}
const subs=new Set(files.map(sub)),stat=[...staticPairs.values()],imp=[...implicitPairs.values()],combined=[...stat,...imp];
const countBy=(rows,fn)=>Object.fromEntries([...rows.reduce((m,r)=>(inc(m,fn(r)),m),new Map())].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])));
const subMap=new Map();for(const e of stat){const k=sub(e.from)+" -> "+sub(e.to);if(sub(e.from)!==sub(e.to)){if(!subMap.has(k))subMap.set(k,{static:0,implicit:0,sites:0});subMap.get(k).static++;}}
for(const e of imp){const k=sub(e.from)+" -> "+sub(e.to);if(sub(e.from)!==sub(e.to)){if(!subMap.has(k))subMap.set(k,{static:0,implicit:0,sites:0});const row=subMap.get(k);row.implicit++;row.sites+=e.count;}}
const groups=scc(subs,stat,true),expanded=scc(subs,combined,true),modulesExpanded=scc(files,combined);
const decimalScope=refs.filter(r=>r.name==="Decimal"&&["datos","formulas"].includes(zone(r.file)));
const summary={decimalLowerScope:{sites:decimalScope.length,files:new Set(decimalScope.map(r=>r.file)).size,byFile:countBy(decimalScope,r=>r.file)},files:files.length,parsed:analyses.size,noScript:noScript.length,errors,staticEdges:stat.length,staticScc:groups,implicitReferences:refs.length,implicitFiles:new Set(refs.map(x=>x.file)).size,implicitSymbols:symbolStats.size,registeredCandidateSymbols:providers.size,status:countBy(refs,x=>x.status),phase:countBy(refs,x=>x.phase),kind:countBy(refs,x=>x.kind),implicitPairs:imp.length,additionalPairs:imp.filter(x=>!staticPairs.has(x.from+"\t"+x.to)).length,combinedModuleSccSizes:modulesExpanded.map(x=>x.length),combinedSubsystemScc:expanded,namespaceMerges:namespaces,dynamicGlobalSites:dynamic.length,topSymbols:[...symbolStats].sort((a,b)=>b[1]-a[1]).slice(0,20),unknownTop:Object.entries(countBy(refs.filter(x=>x.status==="UNRESOLVED_CANDIDATE"),x=>x.name)).slice(0,25),topImplicitSubsystems:[...subMap].sort((a,b)=>b[1].sites-a[1].sites).slice(0,25),criticalExamples:refs.filter(x=>["INVERSION_DATOS_FORMULAS","INVERSION_UI"].includes(x.kind)&&x.phase==="eager-candidate").slice(0,35).map(({file,line,name,owner,kind})=>({file,line,name,owner,kind}))};
const tsv=(rows)=>rows.map(r=>r.map(x=>String(x??"").replace(/[\t\r\n]/g," ")).join("\t")).join("\n")+"\n";
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"resumen-globales.json"),JSON.stringify(summary,null,2)+"\n");
fs.writeFileSync(path.join(out,"referencias-globales.tsv"),tsv([["archivo","linea","columna","simbolo","forma","acceso","fase_aproximada","estado","propietario_candidato","clasificacion","otros_candidatos"],...refs.map(r=>[r.file,r.line,r.column,r.name,r.form,r.access,r.phase,r.status,r.owner,r.kind,r.candidates.join(";")])]));
fs.writeFileSync(path.join(out,"publicaciones-globales.tsv"),tsv([["simbolo","archivo","tipo","linea","fase"],...[...providers].flatMap(([name,ms])=>[...ms].flatMap(([file,entries])=>entries.map(e=>[name,file,e.kind,e.line,e.phase])))]));
fs.writeFileSync(path.join(out,"aristas-subsistemas.tsv"),tsv([["origen -> destino","aristas_estaticas","pares_implicitos","sitios_implicitos"],...[...subMap].sort().map(([k,v])=>[k,v.static,v.implicit,v.sites])]));
fs.writeFileSync(path.join(out,"grafo-ampliado.json"),JSON.stringify({staticSubsystemScc:groups,combinedSubsystemScc:expanded,combinedModuleScc:modulesExpanded,implicitPairs:imp,dynamic,publishSites,noScript,errors},null,2)+"\n");
console.log("P11J_SUMMARY "+JSON.stringify(summary));
assert.equal(errors.length,0,"script analysis parse errors");
assert.equal(analyses.size+noScript.length,files.length);
assert.equal(graph.summary.parseErrors,0);assert.equal(graph.summary.unresolved,0);
console.log("P11J_AUDIT_OK");
