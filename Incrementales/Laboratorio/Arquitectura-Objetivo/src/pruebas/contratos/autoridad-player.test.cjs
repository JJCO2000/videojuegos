const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {manifest,reverseAuthority}=require("./revertir-autoridad-player.cjs");
const root=path.resolve(__dirname,"../../..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const paths={"rd":"src/datos/dominios/progresion/core/secret-formula/celestials/rifts.js","ro":"src/sistemas/progresion/niveles/core/celestials/pelle/rifts.js","ad":"src/datos/dominios/progresion/core/secret-formula/achievements/secret-achievements.js","ao":"src/sistemas/progresion/desbloqueos/core/achievements/secret-achievement.js","nf":"src/interfaz/proyecciones/core/news-ticker.js","no":"src/motor/estado/core/news-ticker.js","g":"src/motor/simulacion/core/globals.js"};
const extract=(s,re)=>{const m=s.match(re);assert(m,re.toString());return m[1];};
function source(p,old){return old?reverseAuthority(root,p):read(p);}
function evaluate(context,s){return vm.runInNewContext(s,context);}
test("PLAYER-01 exact reconstruction of all pre-change blobs, including news relocation",()=>{
 for(const e of manifest.files)reverseAuthority(root,e.path);
 assert.equal(read(paths.no),source(paths.nf,true));
});
test("PLAYER-02 rift currency setter preserves spend and percentage across inputs",()=>{
 function run(old,fill,spent,reducedTo,value){
  const player={celestials:{pelle:{rifts:{decay:{fill,percentageSpent:spent,reducedTo}}}}};
  const c={player,GameMechanicState:class {}};
  const cls=extract(source(paths.ro,old),/(class RiftState extends GameMechanicState[\s\S]*?)\nexport const PelleRifts/);
  const r=evaluate(c,cls+"\nObject.create(RiftState.prototype)");
  r.config={key:"decay",spendable:true,percentage:x=>x};
  c.PelleRifts={decay:r};
  const body=extract(source(paths.rd,old),/set value\(val\) \{([\s\S]*?)\n      \}/);
  evaluate(c,"(function(val){"+body+"})")(value);
  return [r.percentage,player.celestials.pelle.rifts.decay.percentageSpent];
 }
 for(const args of [[.5,0,1,.25],[.75,.1,1,.4],[.8,.2,.2,.1],[.1,.03,1.2,1],[.8,.2,1,.6],[.8,.2,1,.7]])
  assert.deepEqual(run(false,...args),run(true,...args));
});
test("PLAYER-03 achievement post-increment and unlock guard preserve old behavior",()=>{
 function run(old,start,alreadyUnlocked){
  const player={requirementChecks:{permanent:{perkTreeDragging:start}}},c={player,GameMechanicState:class {}};
  const cls=extract(source(paths.ao,old),/(class SecretAchievementState extends GameMechanicState[\s\S]*?)\n\/\*\*/);
  const instance=evaluate(c,cls+"\nObject.create(SecretAchievementState.prototype)");
  const config=extract(source(paths.ad,old),/id: 45,[\s\S]*?\n    (checkRequirement:[^\n]+|recordsPerkDrag: true,\n    checkRequirement:[^\n]+)/);
  instance.config=evaluate(c,"({"+config+"})");
  let unlocked=alreadyUnlocked,unlocks=0;
  Object.defineProperty(instance,"isUnlocked",{get:()=>unlocked});
  instance.unlock=()=>{unlocks++;unlocked=true;};
  for(let i=0;i<3;i++)instance.tryUnlock();
  const arg={};let forwarded=false;
  instance.config={checkRequirement:x=>{forwarded=x===arg;return false;}};
  unlocked=false;instance.tryUnlock(arg);
  return [player.requirementChecks.permanent.perkTreeDragging,unlocks,forwarded];
 }
 for(const [start,locked] of [[0,false],[5998,false],[5999,false],[6000,false],[6000,true]])
  assert.deepEqual(run(false,start,locked),run(true,start,locked));
});
test("PLAYER-04 news writes, duplicates, boundaries, migration and pure queries match prior owner",()=>{
 function run(old){
  const player={news:{seen:{},totalSeen:0}},ids=["a0","a30","a31","a62","b1"];
  const c={player,GameDatabase:{news:ids.map(id=>({id}))},countValuesFromBitmask:n=>n.toString(2).split("1").length-1};
  const handler=evaluate(c,source(old?paths.nf:paths.no,old).replace("export const","const")+"\nNewsHandler");
  for(const id of [...ids,"a31","removed99"])handler.addSeenNews(id);
  const before=JSON.stringify(player);
  const queries=[...ids,"a32","z1"].map(id=>handler.hasSeenNews(id));
  const unique=handler.uniqueTickersSeen;
  assert.equal(JSON.stringify(player),before);assert.equal(unique,5);assert.equal(player.news.totalSeen,6);
  c.player={news:{seen:{},totalSeen:0}};handler.addSeenNews("a31");
  assert.equal(c.player.news.totalSeen,1);assert.equal(handler.uniqueTickersSeen,1);
  return [before,queries,unique,JSON.stringify(c.player)];
 }
 assert.deepEqual(run(false),run(true));
});
