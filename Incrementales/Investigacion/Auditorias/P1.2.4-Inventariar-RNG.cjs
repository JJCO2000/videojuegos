// Inventario de consumidores RNG: inspección estática, sin cargar ni ejecutar el runtime.
const fs=require("node:fs"), path=require("node:path"), {createRequire}=require("node:module");
const assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]), src=path.join(root,"src");
const req=createRequire(path.join(src,"adaptadores/plataforma/configuracion/package.json"));
const parser=req("@babel/parser"),traverse=req("@babel/traverse").default;
const direct=new Set(["fastRandom","normalDistribution","binomialDistribution","binomialDistributionSmallExpected",
 "binomialDistributionBTRD","binomialGeneratorFC","poissonDistribution","poissonDistributionViaNormal",
 "poissonDistributionSmallExpected","poissonDistributionPTRD","xorshift32Update"]);
const related=new Set(["randomElement","randomInt","randomChoice","randomBetween","randomRange","randomUniform",
 "randomGaussian","randomNormal","randomFrom","shuffle","sample","sampleSize","getRandomValues","randomUUID",
 "RealGlyphRNG","FakeGlyphRNG","MusicGlyphRNG"]);
const symbols=new Set([...direct,...related]);
const lexical=new RegExp("\\b(?:"+[...symbols].join("|")+")\\b|\\bMath\\s*(?:\\.\\s*random|\\[\\s*['\"]random['\"]\\s*\\])","g");
const files=[],errors=[],rows=[],unparsed=[],lexicalOnly=[];
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,ent.name);if(ent.isDirectory()){if(!["node_modules","dist",".git"].includes(ent.name))walk(p);}
 else if(/\.(?:[cm]?js|ts|vue)$/.test(ent.name))files.push(p);}}
walk(src);files.sort();
function name(n){return n?.type==="Identifier"?n.name:n?.type==="StringLiteral"?n.value:null;}
function kind(p){const par=p.parentPath;
 if(par&&(par.isCallExpression()||par.isOptionalCallExpression()||par.isNewExpression())&&par.node.callee===p.node)return "call";
 if(par?.isAssignmentExpression()&&par.node.left===p.node)return "assignment";
 if(par?.isVariableDeclarator()&&par.node.init===p.node)return "alias";
 if(par?.isAssignmentExpression()&&par.node.right===p.node)return "alias";
 return "reference";
}
function inspect(code,file,offset,ls,covered,ts=false){
 let ast;try{ast=parser.parse(code,{sourceType:"unambiguous",allowReturnOutsideFunction:true,plugins:[...(ts?["typescript"]:[]),"jsx","classProperties","classPrivateProperties","classPrivateMethods","decorators-legacy"]});}
 catch(e){errors.push({file,offset,message:e.message,hasRngToken:!!code.match(lexical)});return;}
 const seen=new Set();
 function add(p,symbol,form){
  const l=p.node.loc.start.line+offset,c=p.node.loc.start.column+1,k=kind(p),id=l+":"+c+":"+symbol;
  if(seen.has(id))return;seen.add(id);covered.add(l);
  const binding=p.scope.getBinding(symbol);
  const nameScope=p.getFunctionParent()?.node;
  const owner=nameScope?.id?.name??nameScope?.key?.name??null;
  rows.push({file,line:l,column:c,symbol,form,kind:k,binding:binding?binding.kind:null,owner,
   text:ls[l-1]?.trim().slice(0,230)});
 }
 traverse(ast,{
  Identifier(p){if(symbols.has(p.node.name)&&p.isReferencedIdentifier()){
   const n=p.parentPath?.node;if((n?.type==="MemberExpression"||n?.type==="OptionalMemberExpression")&&n.property===p.node&&!n.computed)return;
   add(p,p.node.name,"identifier");
  }},
  "MemberExpression|OptionalMemberExpression"(p){const n=p.node,prop=name(n.property),obj=name(n.object);
   if(obj==="Math"&&prop==="random"&&!p.scope.getBinding("Math"))add(p,"Math.random","member");
   else if(obj==="crypto"&&["getRandomValues","randomUUID"].includes(prop))add(p,"crypto."+prop,"member");
   else if(symbols.has(prop))add(p,prop,"member");
   else if(prop==="random")add(p,"other.random","member");
  },
  ObjectProperty(p){const n=p.node;if(p.parentPath?.isObjectPattern()&&symbols.has(name(n.key)))add(p,name(n.key),"destructuring");},
  StringLiteral(p){if(symbols.has(p.node.value)&&!p.parentPath?.isMemberExpression())add(p,p.node.value,"string-candidate");}
 });
}
for(const p of files){
 const file=path.relative(root,p).replaceAll(path.sep,"/"),code=fs.readFileSync(p,"utf8"),ls=code.split("\n"),covered=new Set();
 if(p.endsWith(".vue")){
  let found=false;
  for(const m of code.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   found=true;const offset=code.slice(0,m.index+m[0].indexOf(">")+1).split("\n").length-1;
   inspect(m[2],file,offset,ls,covered,/lang\s*=\s*['"]ts['"]/.test(m[1]));
  }
  if(!found)unparsed.push({file,reason:"no-script/template-only"});
 }else inspect(code,file,0,ls,covered,p.endsWith(".ts"));
 for(let i=0;i<ls.length;i++){lexical.lastIndex=0;if(lexical.test(ls[i])&&!covered.has(i+1))lexicalOnly.push({file,line:i+1,text:ls[i].trim().slice(0,230)});}
}
const inRuntime=f=>!f.startsWith("src/pruebas/")&&!f.startsWith("src/adaptadores/plataforma/configuracion/");
const summary={files:files.length,parseErrors:errors.length,parseErrorsWithRng:errors.filter(e=>e.hasRngToken).length,rows:rows.length,
 runtimeRows:rows.filter(x=>inRuntime(x.file)).length,lexicalOnly:lexicalOnly.length,templateOnly:unparsed.length};
assert(files.length>500);console.log("RNG_SCAN_SUMMARY "+JSON.stringify(summary));
for(const [key,items] of Object.entries({rows,lexicalOnly,errors,unparsed}))
 for(let i=0;i<items.length;i+=25)console.log("RNG_SCAN_CHUNK "+JSON.stringify({key,items:items.slice(i,i+25)}));
assert(!errors.some(e=>e.hasRngToken),"Parse error in file with target token; inspect residual");
