'use strict';
// LIII: reproduce the LI agent against LII without mutating the source or coupling telemetry to difficulty.
const fs=require('node:fs'),Module=require('node:module'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.join(__dirname,'campana_simular.cjs');
let code=fs.readFileSync(src,'utf8');
const anchor='const mod=new Module(src,module);';
assert.equal(code.split(anchor).length,2);
const old="m.newWorld(seed,'settlement','balanced','standard',id==='A'?null:id)";
const next="m.newWorld(seed,'settlement','balanced','standard',id==='A'?null:id,true)";
code=code.replace(anchor,'replace('+JSON.stringify(old)+','+JSON.stringify(next)+');\n'+anchor);
const mod=new Module(src,module);mod.filename=src;mod.paths=module.paths;mod._compile(code,src);
