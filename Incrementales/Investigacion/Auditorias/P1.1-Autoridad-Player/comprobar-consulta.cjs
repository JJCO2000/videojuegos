const fs=require('node:fs'),Module=require('node:module'),assert=require('node:assert/strict'),vm=require('node:vm');
const key=Object.keys(process.binding('natives')).find(k=>k.endsWith('/acorn/dist/acorn'));
const m=new Module(key);m._compile(process.binding('natives')[key],key+'.js');const acorn=m.exports;
const source=fs.readFileSync(process.argv[2],'utf8');
const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'});
let fn;
function visit(n){if(!n||typeof n!=='object')return;if(n.type==='Property'&&n.key.name==='subProgressValue'&&source.slice(n.value.start,n.value.end).includes('player.auto.bigCrunch.interval'))fn=source.slice(n.value.start,n.value.end);for(let v of Object.values(n)){if(Array.isArray(v))v.forEach(visit);else if(v?.type)visit(v);}}
visit(ast);assert(fn,'expected candidate CO-110');
const player={auto:{bigCrunch:{interval:150000}}};
const save={infinities:100,auto:{bigCrunch:{interval:1000}}};
class Decimal{constructor(v){this.v=v;}toNumber(){return this.v;}}
const c=vm.createContext({player,Decimal,Math:Object.assign(Object.create(Math),{clampMax:Math.min})});
const evaluate=vm.runInContext('('+fn+')',c);
const a=evaluate(save);player.auto.bigCrunch.interval=100;const b=evaluate(save);
assert.notEqual(a,b);console.log(JSON.stringify({id:'CO-110',sameSave:save,globalIntervals:[150000,100],outputs:[a,b],expectedDependency:'save.auto.bigCrunch.interval',scope:'isolated actual function; not cloud integration'}));
