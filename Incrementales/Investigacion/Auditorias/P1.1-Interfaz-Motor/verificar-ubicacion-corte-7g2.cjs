const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto"),Module=require("node:module");
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));
assert(key,"Node bundled parser unavailable");
const parser=new Module(key);parser._compile(process.binding("natives")[key],key+".js");const acorn=parser.exports;
const map=require("./corte-7g1-mapa.json"),root=process.argv[2],sources={};
for(const [p,h] of Object.entries(map.sourceBlobs)){const s=fs.readFileSync(path.join(root,p),"utf8");assert.equal(crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex"),h,p);sources[p]=s;}
const ast=s=>acorn.parse(s,{ecmaVersion:"latest",sourceType:"module",locations:true});
const file=s=>Object.keys(sources).find(p=>p.endsWith(s));
function walk(node,anc,fn){if(!node||typeof node.type!=="string")return;fn(node,anc);for(const v of Object.values(node)){if(Array.isArray(v))for(const n of v)walk(n,[...anc,node],fn);else if(v&&typeof v==="object")walk(v,[...anc,node],fn);}}
const results=[];
for(const [pkg,f,sym] of [["catalogo",file("automator-commands.js"),"automatorBlocksMap"],["identidad",file("compiler.js"),"UIID"]]){
 const refs=map.refs.filter(r=>r.package===pkg),seen=[];
 walk(ast(sources[f]),[],(n,a)=>{if(n.type!=="Identifier"||n.name!==sym)return;
 const ref=refs.find(r=>r.currentLine===n.loc.start.line&&r.column===n.loc.start.column+1);assert(ref,"unmapped "+sym);
 if(pkg==="catalogo")assert(a.some(p=>p.type==="Property"&&p.key.name==="blockify"),ref.id);
 else assert(a.some(p=>p.type==="ClassDeclaration"&&p.id.name==="Blockifier"),ref.id);
 seen.push(ref.id);results.push({id:ref.id,owner:pkg==="catalogo"?"blockify":"Blockifier",executionCompiler:false});
 });assert.equal(seen.length,refs.length);assert.equal(new Set(seen).size,refs.length);
}
const vue=sources[file("AutomatorBlocks.vue")].split("<script>")[1].split("</script>")[0];
const ui=sources[file("ui.js")];let catalogue=0,mapDefinition=0,clone=0,idDefinition=0;
walk(ast(vue),[],(n,a)=>{if(n.type==="VariableDeclarator"&&n.id.name==="automatorBlocks")catalogue++;if(n.type==="VariableDeclarator"&&n.id.name==="automatorBlocksMap"){mapDefinition++;assert.equal(n.init.callee.object.name,"automatorBlocks");}if(n.type==="Identifier"&&n.name==="UIID"){assert(a.some(p=>p.type==="Property"&&p.key.name==="clone"));clone++;}});
walk(ast(ui),[],n=>{if(n.type==="VariableDeclarator"&&n.id.name==="UIID")idDefinition++;});
assert.deepEqual([catalogue,mapDefinition,clone,idDefinition],[1,1,1,1]);
console.log(JSON.stringify({references:results,providers:{catalogue,mapDefinition,clone,idDefinition},decision:"retain conversion semantics; relocate the single catalogue/map and shared sequence, not execution rules"},null,2));
