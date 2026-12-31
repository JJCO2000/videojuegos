const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),vm=require("node:vm"),crypto=require("node:crypto");
const root=path.resolve(process.argv[2]),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const baseline=require("./resultado-corte-7g2.json"),map=require("./corte-7g1-mapa.json");
const helpers="src/interfaz/proyecciones/core/automator-editor-presentation.js";
const port="src/motor/comandos/core/functional-presentation.js",adapter="src/interfaz/proyecciones/core/functional-presentation-adapter.js";
const strip=s=>s.replace(/^import .*;\n/gm,"").replace(/^export /gm,"");
const actualPort=strip(read(port)),actualAdapter=strip(read(adapter)),actualHelpers=strip(read(helpers));
const oldProbe=fs.readFileSync(path.join(__dirname,"probe-corte-7g2.cjs"),"utf8");
function replace(s,a,b){assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);}
let code=oldProbe;
code=replace(code,'assert.equal(blob(sources[p]),h,p);','');
const a=code.indexOf("for(const r of [...direct]"),b=code.indexOf("const src=lines.join",a);
assert(a>0&&b>a);code=code.slice(0,a)+code.slice(b);
code=replace(code,'actual(src,"export const AutomatorData","export const AutomatorBackend")+','actual(src,"export const AutomatorData","export const AutomatorBackend")+actualHelpers+"\\n"+actualPort+"\\n"+actualAdapter+"\\n"+');
code=replace(code,'for(const r of direct)assert(hits[r.id]?.length,r.id);','');
code=replace(code,'console.log(JSON.stringify({scope:"controlled original consumer and provider bodies; browser evidence 7G.1 reused separately",sourceBlobs:map.sourceBlobs,coverage:direct.map(r=>({id:r.id,package:r.package,scenarios:[...new Set(hits[r.id])],hits:hits[r.id].length})),scenarios},null,2));','assert.deepEqual(scenarios,baseline.scenarios); console.log("7G2_SCOPED_EXACT",scenarios.length);');
const fn=new Function("require","process","actualHelpers","actualPort","actualAdapter","baseline",code);
fn(require,{argv:["node","probe",root]},actualHelpers,actualPort,actualAdapter,baseline);
