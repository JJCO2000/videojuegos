// K2 only injects registration of real port/adapter into the unchanged K1 VM arnés.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),Module=require("node:module");
const file=path.join(__dirname,"caracterizar-automator-notificaciones.cjs");
let source=fs.readFileSync(file,"utf8");
const anchor=' vm.runInContext("Date.now=()=>10000;';
assert.equal(source.split(anchor).length-1,1);
source=source.replace(anchor,()=> ' vm.runInContext(strip(fs.readFileSync(path.join(root,"src/motor/comandos/core/presentation-ports.js"),"utf8"))+"\\n"+strip(fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8")),ctx);\n'+anchor);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source,file);
