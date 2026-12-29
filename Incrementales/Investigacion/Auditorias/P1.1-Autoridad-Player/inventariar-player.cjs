// P1.1m corte 1: inventario sintáctico; no modifica ni ejecuta el juego.
// Uso: node inventariar-player.cjs <Arquitectura-Objetivo> <referencias-globales.tsv> <salida>
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const {createRequire}=require("node:module");
const root=path.resolve(process.argv[2]), input=process.argv[3], out=path.resolve(process.argv[4]);
const req=createRequire(path.join(root,"src/adaptadores/plataforma/configuracion/package.json"));
const parser=req("@babel/parser"), traverse=req("@babel/traverse").default;
const parse=s=>parser.parse(s,{sourceType:"unambiguous",allowReturnOutsideFunction:true,plugins:["classProperties","classPrivateProperties","classPrivateMethods"]});
const member=p=>p && (p.isMemberExpression()||p.isOptionalMemberExpression());
const key=(node,computed)=>!computed&&node.type==="Identifier"?node.name:node.type==="StringLiteral"||node.type==="NumericLiteral"?String(node.value):"*";
const knownMutators=new Set(["push","pop","shift","unshift","splice","sort","reverse","fill","copyWithin","add","delete","clear","set","setTime"]);
function classify(p){
  const names=[]; let q=p;
  while(member(q.parentPath)&&q.parentPath.node.object===q.node){
    q=q.parentPath; names.push(key(q.node.property,q.node.computed));
  }
  const parent=q.parentPath, n=parent?.node;
  let op="LECTURA_SINTACTICA";
  if(parent?.isAssignmentExpression()&&n.left===q.node)
    op=names.length?(n.operator==="="?"ESCRITURA_PROPIEDAD":"LECTURA_ESCRITURA_PROPIEDAD"):"REEMPLAZO_RAIZ";
  else if(parent?.isUpdateExpression()&&n.argument===q.node)op=names.length?"LECTURA_ESCRITURA_PROPIEDAD":"REEMPLAZO_RAIZ";
  else if(parent?.isUnaryExpression({operator:"delete"})&&n.argument===q.node)op="ELIMINACION";
  else if((parent?.isForOfStatement()||parent?.isForInStatement())&&n.left===q.node)op="ESCRITURA_ITERACION";
  else if((parent?.isCallExpression()||parent?.isOptionalCallExpression())&&n.callee===q.node)
    op=knownMutators.has(names.at(-1))?"METODO_MUTADOR_CANDIDATO":"LLAMADA_METODO_REVISAR";
  else if((parent?.isCallExpression()||parent?.isOptionalCallExpression()||parent?.isNewExpression())&&n.arguments.includes(q.node))op="ARGUMENTO_REVISAR";
  else if(parent?.isVariableDeclarator()&&n.init===q.node)op="ALIAS_O_VALOR_REVISAR";
  else if(parent?.isAssignmentExpression()&&n.right===q.node)op="ALIAS_O_VALOR_REVISAR";
  else if(parent?.isReturnStatement()||parent?.isArrayExpression()||parent?.isObjectProperty()||parent?.isSpreadElement()||parent?.isArrowFunctionExpression())op="ESCAPE_O_VALOR_REVISAR";
  else if(parent?.isObjectPattern()||parent?.isArrayPattern()||parent?.isAssignmentPattern())op="PATRON_REVISAR";
  return {campo:names[0]??"(raiz)",ruta:names.join(".")||"(raiz)",operacion:op};
}
const lines=fs.readFileSync(input,"utf8").trimEnd().split(/\r?\n/);
const header=lines.shift().split("\t");
const candidates=lines.map(l=>Object.fromEntries(l.split("\t").map((v,i)=>[header[i],v]))).filter(r=>r.simbolo==="player");
assert.equal(candidates.length,2603,"inventario histórico esperado");
const byFile=new Map();
for(const row of candidates){if(!byFile.has(row.archivo))byFile.set(row.archivo,[]);byFile.get(row.archivo).push(row);}
const isRoot=p=>p.isIdentifier({name:"player"})&&!p.scope.getBinding("player");
const isWindow=p=>member(p)&&p.node.object.type==="Identifier"&&["window","globalThis"].includes(p.node.object.name)&&!p.scope.getBinding(p.node.object.name)&&key(p.node.property,p.node.computed)==="player";
function locate(src,offset){
  const found=new Map();
  const add=(p,form)=>{
    const id=[p.node.loc.start.line+offset,p.node.loc.start.column+1,form].join(":");
    found.set(id,classify(p));
  };
  traverse(parse(src),{
    Identifier(p){if(isRoot(p)&&(p.isReferencedIdentifier()||(p.parentPath.isAssignmentExpression()&&p.parent.left===p.node)||p.parentPath.isUpdateExpression()))add(p,"bare");},
    "MemberExpression|OptionalMemberExpression"(p){if(isWindow(p))add(p,"window");}
  });
  return found;
}
// Pruebas del análisis, no del videojuego.
let fixture=locate("player.x=1;\nplayer.a.b++;\nplayer.list.push(1);\nuse(player.y);\nlet alias=player.z;\nplayer.q+1;\nwindow.player={};\nfunction f(player){return player.x;}",0);
assert.deepEqual([...fixture.values()].map(x=>x.operacion),["ESCRITURA_PROPIEDAD","LECTURA_ESCRITURA_PROPIEDAD","METODO_MUTADOR_CANDIDATO","ARGUMENTO_REVISAR","ALIAS_O_VALOR_REVISAR","LECTURA_SINTACTICA","REEMPLAZO_RAIZ"]);
const count=(rows,key)=>Object.fromEntries([...rows.reduce((m,r)=>m.set(r[key],(m.get(r[key])||0)+1),new Map())].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])));
const result=[];
for(const [file,rows] of byFile){
  let src=fs.readFileSync(path.join(root,file),"utf8"),offset=0;
  if(file.endsWith(".vue")){
    const m=/<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(src);
    assert(m,file);offset=src.slice(0,m.index+m[0].indexOf(">")+1).split("\n").length-1;src=m[1];
  }
  const found=locate(src,offset);
  for(const r of rows){
    const id=[r.linea,r.columna,r.forma].join(":");
    const info=found.get(id);
    assert(info,"sin correspondencia AST: "+file+":"+id);
    const protectedZone=r.clasificacion==="ADAPTADOR_PROTEGIDO_REVISAR"||file.endsWith("/shop-purchases.js");
    const directMutation=/^(ESCRITURA|LECTURA_ESCRITURA|ELIMINACION|REEMPLAZO)/.test(info.operacion);
    const potential=info.operacion!=="LECTURA_SINTACTICA";
    let prioridad;
    if(protectedZone)prioridad="PROTEGIDA_NO_MODIFICAR";
    else if(file==="src/motor/estado/core/player.js"&&r.forma==="window"&&info.operacion==="REEMPLAZO_RAIZ")prioridad="PUBLICACION_RAIZ_EXISTENTE";
    else if(r.fase_aproximada==="eager-candidate")prioridad="ARRANQUE_REVISAR";
    else if(file.startsWith("src/interfaz/")||file.startsWith("src/datos/"))
      prioridad=directMutation?"P1_ESCRITURA_FRONTERA":potential?"P2_POSIBLE_MUTACION_FRONTERA":"P3_CONSULTA_FRONTERA";
    else prioridad=directMutation?"P2_ESCRITURA_DOMINIO_REVISAR":potential?"P3_USO_DOMINIO_REVISAR":"P4_LECTURA_DOMINIO_REVISAR";
    result.push({...r,...info,prioridad,subsistema:file.split("/").slice(1,3).join("/")});
  }
}
assert.equal(result.length,candidates.length);
assert.equal(new Set(result.map(r=>[r.archivo,r.linea,r.columna,r.forma].join(":"))).size,result.length);
fs.mkdirSync(out,{recursive:true});
const cols=[...header,"campo","ruta","operacion","prioridad","subsistema"];
fs.writeFileSync(path.join(out,"inventario-player.tsv"),[cols.join("\t"),...result.map(r=>cols.map(k=>r[k]).join("\t"))].join("\n")+"\n");
const summary={total:result.length,archivos:byFile.size,operaciones:count(result,"operacion"),prioridades:count(result,"prioridad"),campos:count(result,"campo"),subsistemas:count(result,"subsistema"),nota:"Triage sintáctico de candidatos históricos; no demuestra autoridad ni exhaustividad de aliases o templates."};
fs.writeFileSync(path.join(out,"resumen-player.json"),JSON.stringify(summary,null,2)+"\n");
console.log("P11M_INVENTORY_OK",JSON.stringify(summary));
