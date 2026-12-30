const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2]||"Incrementales/Laboratorio/Arquitectura-Objetivo";
const core=path.join(root,"src/sistemas/progresion/desbloqueos/core");
const specs=[["achievements/normal-achievement.js","AchievementState"],["achievements/secret-achievement.js","SecretAchievementState"],["imaginary-upgrades.js","ImaginaryUpgradeState"],["reality-upgrades.js","RealityUpgradeState"]];
const outcomes=[];
function run(label,type,id,{auto=false,already=false,req=true,gate=true,study=false,speed=false,stamp=0,drag=false,fault="",attempt=false,reality=false}={}){
 const trace=[],row=Math.floor(id/10)-1,mask=1<<(id%10-1),u=1<<id,other=1<<30;
 const player={achievementBits:Array(20).fill(0),secretAchievementBits:Array(20).fill(0),speedrun:{isActive:speed,achievementTimes:{[id]:stamp}},records:{realTimePlayed:1234.875},requirementChecks:{permanent:{perkTreeDragging:8}},reality:{imaginaryUpgReqs:other,upgReqs:other,imaginaryUpgradeBits:other,upgradeBits:other,reqLock:{imaginary:other|u,reality:other|u}}};
 const normal=type===0,secret=type===1,im=type===2,isAch=type<2,key=normal?"achievementBits":"secretAchievementBits",reqKey=im?"imaginaryUpgReqs":"upgReqs",lockKey=im?"imaginary":"reality";
 if(already){if(isAch)player[key][row]|=mask;else player.reality[reqKey]|=u;}
 const before=JSON.parse(JSON.stringify(player)),sentinel=Error("B sentinel");
 const state=()=>({unlocked:isAch?!!(player[key][row]&mask):!!(player.reality[reqKey]&u),lock:isAch?null:!!(player.reality.reqLock[lockKey]&u),stamp:player.speedrun.achievementTimes[id]});
 const emit=(kind,...args)=>{trace.push({kind,args,state:state()});if(fault===kind)throw sentinel;};
 class Base{constructor(config){this.config=config;this.id=config.id;}registerEvents(e,fn){this.listener=fn;}}
 const ctx={player,GameMechanicState:Base,BitPurchasableMechanicState:Base,GameUI:{notify:{reality:(...a)=>emit("reality",...a),success:(...a)=>emit("success",...a)}},SteamRuntime:{activateAchievement:i=>emit("steam",i)},Autobuyer:{bigCrunch:{bumpAmount:n=>emit("bump",n)}},PlayerProgress:{realityUnlocked:()=>normal?reality:gate},TimeStudy:{reality:{isBought:study}},MachineHandler:{isIMUnlocked:gate},Modal:{message:{show:(...a)=>emit("modal",...a)}},GameCache:{staticGlyphWeights:{invalidate:()=>emit("glyphCache")}},Achievements:{_power:{invalidate:()=>emit("power")}},EventHub:{dispatch:(...a)=>emit("event",...a)},GAME_EVENT:{ACHIEVEMENT_UNLOCKED:"ACHIEVEMENT_UNLOCKED"}};
 const [file,name]=specs[type],source=fs.readFileSync(path.join(core,file),"utf8"),start=source.indexOf("class "+name+" "),end=source.indexOf(type<2?"\n/**":"\nclass Rebuyable",start);
 assert(start>=0&&end>start);const C=vm.runInNewContext(source.slice(start,end)+"\n"+name,ctx);
 const obj=new C({id,name:"fixture-"+id,recordsPerkDrag:drag,checkRequirement:(...a)=>{emit("requirement",...a);return req;}});
 let thrown=false;try{if(isAch&&!attempt)obj.unlock(auto);else obj.tryUnlock("input");}catch(e){assert.equal(e,sentinel);thrown=true;}
 const gateOK=isAch||gate||(!im&&study),check=!already&&(isAch?attempt:gateOK);
 const success=!already&&gateOK&&(!check||req);
 const expected=[];
 if(check)expected.push("requirement");
 if(success){if(normal){if([85,93].includes(id))expected.push("bump");if(id===55&&!reality)expected.push("modal");if([148,166].includes(id))expected.push("glyphCache");expected.push(auto&&!attempt?"reality":"success");if(!auto||attempt)expected.push("steam");expected.push("power","event");}else if(secret)expected.push("success","event");else expected.push("reality");}
 const faultIndex=expected.indexOf(fault),actualExpected=faultIndex>=0?expected.slice(0,faultIndex+1):expected;
 assert.deepEqual(trace.map(x=>x.kind),actualExpected,label);assert.equal(thrown,faultIndex>=0,label);
 for(const e of trace){if(e.kind==="requirement"){assert.equal(e.state.unlocked,false);if(isAch)assert.deepEqual(e.args,[drag?8:"input"]);else assert.deepEqual(e.args,[]);}else assert.equal(e.state.unlocked,true,label);}
 for(const e of trace.filter(x=>["success","reality"].includes(x.kind))){
  const message=normal?(auto&&!attempt?"Automatically unlocked: ":"Achievement: "):secret?"Secret Achievement: ":im?"You've unlocked an Imaginary Upgrade: ":"You've unlocked a Reality Upgrade: ";
  assert.deepEqual(e.args,[message+"fixture-"+id]);if(!isAch)assert.equal(e.state.lock,true);
 }
 const expectedPlayer=JSON.parse(JSON.stringify(before));
 if(check&&drag)expectedPlayer.requirementChecks.permanent.perkTreeDragging++;
 if(success&&fault!=="requirement"){if(isAch)expectedPlayer[key][row]|=mask;else {expectedPlayer.reality[reqKey]|=u;if(!thrown)expectedPlayer.reality.reqLock[lockKey]&=~u;}}
 if(normal&&success&&speed&&!stamp&&!["requirement","bump","modal","glyphCache","success","reality","steam"].includes(fault))expectedPlayer.speedrun.achievementTimes[id]=1234;
 assert.deepEqual(player,expectedPlayer,label);
 if(success&&!thrown){const count=trace.length;obj.tryUnlock("again");assert.equal(trace.length,count,label+" idempotence");}
 outcomes.push({label,type,id,before,after:player,trace,thrown});
}
run("N03 automatic",0,11,{auto:true,speed:true});run("N04 manual",0,12,{speed:true});run("normal already",0,12,{already:true,attempt:true});run("normal requirement false",0,13,{attempt:true,req:false});run("normal requirement true",0,13,{attempt:true});run("normal timestamp retained",0,13,{speed:true,stamp:9});
for(const id of [85,93,55,148,166])run("normal special "+id,0,id);
run("modal skipped post Reality",0,55,{reality:true});for(const fault of ["success","steam","power","event"])run("normal fault "+fault,0,12,{speed:true,fault});run("auto fault",0,11,{auto:true,fault:"reality"});
run("N05 normal secret",1,11);run("secret already",1,11,{already:true,attempt:true});run("secret requirement false",1,11,{attempt:true,req:false});run("secret requirement true",1,11,{attempt:true});run("secret drag fails",1,11,{attempt:true,drag:true,req:false});run("secret drag succeeds",1,11,{attempt:true,drag:true});run("secret notice fault",1,11,{fault:"success"});run("secret event fault",1,11,{fault:"event"});
for(const [type,id] of [[2,11],[3,6]])for(const [label,opts] of [["gate false",{gate:false}],["already",{already:true}],["requirement false",{req:false}],["unlock",{}],["notice fault",{fault:"reality"}],["requirement fault",{fault:"requirement"}]])run("upgrade "+type+" "+label,type,id,opts);
run("N08 study path",3,6,{gate:false,study:true});
for(const result of outcomes)console.log("B_ISOLATED "+JSON.stringify(result));console.log("B_ISOLATED_COUNT "+outcomes.length);
