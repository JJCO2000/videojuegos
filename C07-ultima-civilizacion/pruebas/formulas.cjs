// XLI: ownership and mathematical regression, without rendering or random draws.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),m=require('./motor.cjs');
const r=m.registrySnapshot(),root=path.join(__dirname,'../src');let checks=0;const seen=new Set();
function eq(a,b,msg){assert.deepEqual(a,b,msg);checks++}function ck(x,msg){assert(x,msg);checks++}
function allFiles(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?allFiles(path.join(dir,x.name)):x.name.endsWith('.js')?[path.join(dir,x.name)]:[])}
const sources=allFiles(root).map(file=>({file,content:fs.readFileSync(file,'utf8')}));
for(const [id,d] of Object.entries(r.formulaDomains)){
 ck(r.systems[d.systemId],id+' system');ck(fs.existsSync(path.join(root,d.source)),id+' source');
 for(const symbol of d.symbols){ck(!seen.has(symbol),symbol+' unique owner');seen.add(symbol);const regex=new RegExp('^(?:const|function)\\s+'+symbol+'\\b','m');const found=sources.filter(x=>regex.test(x.content));eq(found.map(x=>path.relative(root,x.file)),[d.source],symbol+' one definition');}
}
for(let h=0;h<=1500;h+=25)for(let size=1;size<=3;size++)for(const b of [12,14,16,18,20]){const t=1+Math.max(0,h-180)/1200;eq(m.constructionTerrainMultiplier(h),t);eq(m.constructionCost(b,t,size),Math.ceil(b*t*size));eq(m.constructionDuration(2,'farm',t,size),2+size-1);eq(m.constructionDuration(2,'road',t,size),2+(t>2.2?1:0)+size-1);}
for(const x of [0,.1,.25,.5,.7,.8,1])for(const y of [0,.1,.5,1])for(const z of [0,.1,.4,.95]){const parts=m.mortalityComponents(x,y,z,x);eq(m.demographicHazard(parts),Math.max(0,Math.min(1,.003+.10*x+.07*y+.34*z**2+.06*x+Math.max(0,y-.70)*1.5)));eq(m.demographicStress(y,x,z),Math.max(0,Math.min(1,.70*y+.30*x+.10*z)));}
for(const v of [0,1,5,30])for(const q of [0,1,5,20])for(const cap of [1,5,10,30]){const x=m.lakeWaterBalance(v,q,cap);ck(x.volume>=0&&x.volume<=cap&&x.discharge>=0&&x.evaporation>=0,'water bounds');ck(Math.abs(v+q-x.volume-x.discharge-x.evaporation)<1e-10,'water conservation');}
for(const p of [0,1,30,100,500])for(const f of [0,1,2,3]){const x=m.allocateLabor({pop:p,initialPop:100,farm:f,filter:1,industry:2});ck(x.employed+x.unemployed===x.available,'labor conservation');ck(Object.keys(x.assigned).every(k=>x.assigned[k]>=0&&x.assigned[k]<=x.demands[k]),'labor bounds');}
console.log(JSON.stringify({checks,domains:Object.keys(r.formulaDomains).length,uniqueSymbols:seen.size}));
