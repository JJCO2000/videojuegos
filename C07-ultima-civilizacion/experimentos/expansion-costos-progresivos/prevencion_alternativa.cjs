'use strict';
// LIV laboratory: reuse LIII runner, no campaign, no change to src or generated motor.
const fs=require('node:fs'),Module=require('node:module'),path=require('node:path'),assert=require('node:assert/strict');
const variants=Object.freeze({baseline:{factor:.65,offer:false,pressure:false,supply:false},referenceLIII:{factor:.1,offer:true,pressure:false,supply:false},pressure:{factor:.65,offer:false,pressure:true,supply:false},supply:{factor:.65,offer:false,pressure:false,supply:true},both:{factor:.65,offer:false,pressure:true,supply:true},balanced:{factor:.25,offer:false,pressure:true,supply:true}});
function patchRunner(code,id){
 const v=variants[id];assert(v,'unknown variant');
 function replace(a,b){assert.equal(code.split(a).length,2,'anchor '+a);code=code.replace(a,b);}
 replace('if(factor===.65&&!offer)return require(base);','if(factor===.65&&!offer&&'+JSON.stringify(id)+'==="baseline")return require(base);');
 const edits=[];
 if(v.pressure)edits.push(['.55+.45*(scarcity||0)','.20+.80*(scarcity||0)']);
 if(v.supply)edits.push(['"farmOutputFactor","value":1.45','"farmOutputFactor","value":1.9'],['"removalFactor","value":1.5','"removalFactor","value":2']);
 const anchor='const mod=new Module(base,module);';
 replace(anchor,edits.map(([a,b])=>'patch('+JSON.stringify(a)+','+JSON.stringify(b)+');').join('')+anchor);
 return code;
}
module.exports={variants,patchRunner};
if(require.main===module){
 const id=process.argv[2],v=variants[id];assert(v,'unknown variant');
 const [start,n,levels,strategies,budget]=process.argv.slice(3);
 process.argv=[process.argv[0],process.argv[1],start,n,String(v.factor),levels,strategies,budget,v.offer?'1':'0'];
 const src=path.join(__dirname,'ciencia_comun_simular.cjs'),code=patchRunner(fs.readFileSync(src,'utf8'),id);
 const mod=new Module(src,module);mod.filename=src;mod.paths=module.paths;mod._compile(code,src);
}
