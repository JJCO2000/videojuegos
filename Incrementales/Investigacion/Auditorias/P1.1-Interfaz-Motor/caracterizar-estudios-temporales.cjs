// Package A baseline/A2: planner + actual existing presentation adapter; same ordered oracle.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const s=fs.readFileSync(path.join(root,"src/sistemas/progresion/desbloqueos/core/time-studies/time-studies.js"),"utf8");
const code=s.slice(s.indexOf("function showSecondPreferredWarning"),s.indexOf("export function respecTimeStudies")).replace("export function buyStudiesUntil","function buyStudiesUntil");
const direct=(code.match(/GameUI\.notify\.error\(/g)||[]).length,routed=(code.match(/VisualNotificationPresentation\.error\(/g)||[]).length;
assert((direct===3&&routed===0)||(direct===0&&routed===3),"three calls through exactly one route");
const port=fs.readFileSync(path.join(root,"src/motor/comandos/core/presentation-ports.js"),"utf8");
const adapter=fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8");
const dim="You haven't selected a preferred Dimension path.",second="You haven't selected a second preferred Dimension path.",pace="You haven't selected a preferred Pace path.";
const P={ANTIMATTER_DIM:1,INFINITY_DIM:2,TIME_DIM:3,ACTIVE:4,PASSIVE:5,IDLE:6};
const paths={1:[71,81,91,101],2:[72,82,92,102],3:[73,83,93,103],4:[121,131,141],5:[122,132,142],6:[123,133,143]};
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const head=id=>[id,...range(11,Math.min(Math.floor(id/10)*10-1,70)),id];
const preferred=id=>[...head(id),...paths[1],111];
const existing=id=>[...head(id),...range(71,103),111];
const to201=(id,base)=>[...base,...paths[4],...range(151,Math.min(id,201))];
const notice=m=>["notice",m],commit=a=>["commit",a];
const cases=[
 ["pre-split",{id:51},head(51),[]],
 ["within-dim",{id:81},[...head(81),71,81],[]],
 ["N10-before-111",{id:111},head(111),[notice(dim)]],
 ["N10-before-pace",{id:151},head(151),[notice(dim)]],
 ["dimension-selected",{id:111,dp:[1]},preferred(111),[]],
 ["N09-early",{id:111,allow:2,curr:1,dp:[1]},preferred(111),[notice(second)]],
 ["two-preferences",{id:111,allow:2,curr:1,dp:[1,2]},[...head(111),...paths[1],...paths[2],111],[]],
 ["both-dim-paths",{id:111,allow:2,curr:2},existing(111),[]],
 ["all-three-dim",{id:111,allow:3,curr:0},existing(111),[]],
 ["within-pace",{id:131,dp:[1]},[...preferred(131),121,131],[]],
 ["N11-no-pace",{id:151,curr:1},existing(151),[notice(pace)]],
 ["N09-then-N11",{id:151,allow:2,curr:1,dp:[1]},preferred(151),[notice(second),notice(pace)]],
 ["pace-preference",{id:151,dp:[1],pp:5},[...preferred(151),...paths[5],151],[]],
 ["pace-existing-over-preference",{id:151,curr:1,pace:["Active"],pp:5},[...existing(151),...paths[4],151],[]],
 ["V-all-pace",{id:151,curr:1,v:true},[...existing(151),...paths[4],...paths[5],...paths[6],151],[]],
 ["V-doomed",{id:151,curr:1,v:true,doomed:true},existing(151),[notice(pace)]],
 ["N09-late-no-pref",{id:201,curr:1,pp:4,post:{allowedDimPathCount:2,currDimPathCount:1}},[201],[commit(to201(201,existing(201))),notice(second)]],
 ["N09-late-after-second-commit",{id:201,curr:1,dp:[1],pp:4,post:{allowedDimPathCount:2,currDimPathCount:1}},[201],[commit(to201(201,[...head(201),...paths[1],...range(71,103),111])),commit(paths[1]),notice(second)]],
 ["N09-dedup",{id:201,allow:2,curr:1,dp:[1],pp:4},[201],[notice(second),commit(to201(201,preferred(201))),commit(paths[1])]],
 ["EC11-required",{id:201,ec:11,pp:4},to201(201,preferred(201)),[]],
 ["EC12-required",{id:201,ec:12,pp:4},to201(201,[...head(201),...paths[3],111]),[]],
 ["EC-perk-skips-forced",{id:111,ec:11,perk:true},head(111),[notice(dim)]],
 ["two-pace-no-pref",{id:151,curr:1,pace:["Active","Passive"]},[...existing(151),151],[]],
 ["V-triads",{id:221,curr:1,pp:4,v:true,post:{allowedDimPathCount:3,currDimPathCount:1}},[211,212,213,214,221,...range(221,234)],[commit([...existing(221),...paths[4],...paths[5],...paths[6],...range(151,201)])]]
];
let tested=0,faults=0,notices=0,commits=0;
for(const [name,f,result,expected] of cases)for(const fault of [-1,...expected.map((x,i)=>i)]){
 let trace=[],err=Error("sentinel"),tree={allowedDimPathCount:f.allow||1,currDimPathCount:f.curr||0,pacePaths:f.pace||[]},dp=f.dp||[],pp=f.pp||0;
 const push=x=>{trace.push(JSON.parse(JSON.stringify(x)));if(trace.length-1===fault)throw err;};
 const notify={error(...args){assert.equal(this,notify);assert.equal(args.length,1);push(notice(args[0]));return 99;}};
 const ts=id=>({path:Number(Object.keys(paths).find(k=>paths[k].includes(id)))||0});
 ts.preferredPaths={dimension:{path:dp,studies:dp.flatMap(k=>paths[k])},pace:{path:pp,studies:paths[pp]||[]}};
 const c=vm.createContext({TimeStudy:ts,GameCache:{currentStudyTree:{get value(){return tree;}}},NormalTimeStudies:{paths,pathList:[{name:"Active",path:4},{name:"Passive",path:5},{name:"Idle",path:6}]},TIME_STUDY_PATH:P,Perk:{studyECRequirement:{isBought:!!f.perk}},V:{isFullyCompleted:!!f.v},Pelle:{isDoomed:!!f.doomed},GameUI:{notify},TimeStudyTree:{commitToGameState(a){push(commit([...a]));if(f.post)tree={...tree,...f.post};}}});
 if(routed){
  c.wordShift={wordCycle(){},randomCrossWords(){}};c.zalgo=()=>{};c.FullScreenAnimationHandler={isDisplaying:false,display(){}};
  vm.runInContext(port.replaceAll("export const ","const "),c);
  vm.runInContext(adapter.replace(/^import .*;\n/gm,""),c);
 }
 vm.runInContext("Math.clampMin=(a,b)=>Math.max(a,b);"+code,c);
 const call=()=>c.buyStudiesUntil(f.id,f.ec??-1);
 if(fault<0){assert.deepEqual(Array.from(call()),result,name);assert.deepEqual(trace,expected,name);notices+=expected.filter(x=>x[0]==="notice").length;commits+=expected.filter(x=>x[0]==="commit").length;}
 else{assert.throws(call,e=>e===err,name);assert.deepEqual(trace,expected.slice(0,fault+1),name);faults++;}
 tested++;
}
console.log("STUDIES_ISOLATED",JSON.stringify({cases:tested,normal:cases.length,faults,notices,commits,failed:0}));
