// Run the unchanged I1 characterizer with real current port/adapter registration in each VM.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),Module=require("node:module");
const file=path.join(__dirname,"caracterizar-simulacion-i1.cjs");
let source=fs.readFileSync(file,"utf8");
const anchor="vm.createContext(ctx);vm.runInContext(";
assert.equal(source.split(anchor).length-1,1);
source=source.replace(anchor,()=> 'vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,"src/motor/comandos/core/presentation-ports.js"),"utf8").replaceAll("export const ","const ")+"\\n"+fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8").replace(/^import .*;\\n/gm,""),ctx);vm.runInContext(');
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source,file);
