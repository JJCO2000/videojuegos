// Reuse the frozen H/J baseline arnés. Only inject real port/adapter registration in each VM.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),Module=require("node:module");
const file=path.join(__dirname,"caracterizar-speedrun-autobuyers.cjs");
let source=fs.readFileSync(file,"utf8");
const anchor="const plain=x=>JSON.parse(JSON.stringify(x));";
assert.equal(source.split(anchor).length-1,1);
source=source.replace(anchor,()=>anchor+'\nconst install=ctx=>vm.runInContext(strip(read("motor/comandos/core/presentation-ports.js"))+"\\n"+strip(read("interfaz/proyecciones/core/presentation-adapters.js")),ctx);');
for(const x of [" vm.runInContext(strip(speeds)",' vm.runInContext("Math.clampMax=']){
 assert.equal(source.split(x).length-1,1,x);source=source.replace(x,()=> " install(ctx);"+x);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source,file);
