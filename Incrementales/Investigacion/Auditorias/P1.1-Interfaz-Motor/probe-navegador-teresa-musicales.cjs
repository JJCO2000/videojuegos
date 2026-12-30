// C1: real perk shop purchase, music RNG, inventory and notification provider; disposable contexts.
module.exports=async function teresaBaseline(browser,scenario){
 for(const [id,title,kind] of [
 ["I69","N21 refund and purchase guards","refund"],
 ["I70","N22 real single music glyph, protected inventory and achievement","single"],
 ["I71","N23 real fill, cost, count and doomed guard","fill"],
 ["I72","N21 N22 N23 synchronous notification and partial creation failures","fault"]
 ])await scenario(browser,id,title,async page=>page.evaluate(kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(x,m)=>{if(!x)throw Error(m);},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const state=player.reality.glyphs,notify=GameUI.notify,container=document.getElementById("notification-container"),money=Currency.perkPoints;
  const old={error:notify.error,success:notify.success,dispatch:EventHub.dispatch,gen:GlyphGenerator.musicGlyph,add:Glyphs.addToInventory,timer:window.setTimeout,update:GameUI.update,sub:money.subtract,refund:money.add,random:Math.random};
  const clone=x=>JSON.parse(JSON.stringify(x)),serial=()=>JSON.stringify(player,GameSaveSerializer.jsonConverter);
  const seeds=()=>[player.reality.seed,player.reality.secondGaussian,player.reality.musicSeed,player.reality.musicSecondGaussian];
  const snap=()=>({funds:money.value,bought:[...player.celestials.teresa.perkShop],free:GameCache.glyphInventorySpace.value,inventory:clone(state.inventory),active:clone(state.active),unseen:[...Glyphs.unseen],unequipped:[...Glyphs.unequipped],best:player.records.bestReality.glyphStrength,seeds:seeds(),bits:[...player.achievementBits]});
  const small=()=>({funds:money.value,bought:[player.celestials.teresa.perkShop[4],player.celestials.teresa.perkShop[5]],count:state.inventory.length,seeds:seeds()});
  const dom=()=>Array.from(container.children).map(n=>({text:n.textContent,classes:[...n.classList]}));
  const sentinel=Error("Teresa sentinel");let trace=[],timers=[],observe=false,fail="",calls=0,adds=0,randoms=0;
  const emit=(type,args=[])=>{if(observe)trace.push({type,args,state:small()});};
  money.subtract=function(...a){emit("subtract",a);return old.sub.apply(this,a);};
  money.add=function(...a){emit("refund",a);return old.refund.apply(this,a);};
  GlyphGenerator.musicGlyph=function(...a){if(observe){calls++;emit("generate");if(fail==="generate"+calls)throw sentinel;}const g=old.gen.apply(this,a);if(observe)emit("generated",[clone(g)]);return g;};
  Glyphs.addToInventory=function(...a){if(observe){adds++;emit("add",[clone(a[0])]);if(fail==="add"+adds)throw sentinel;}const r=old.add.apply(this,a);if(observe)emit("added",[clone(a[0])]);return r;};
  EventHub.dispatch=function(...a){if([GAME_EVENT.GLYPHS_CHANGED,GAME_EVENT.ACHIEVEMENT_UNLOCKED].includes(a[0]))emit("event",[a[0]]);return old.dispatch.apply(this,a);};
  GameUI.update=function(...a){emit("update");return old.update.apply(this,a);};
  for(const k of ["success","error"])notify[k]=function(...a){ok(this===notify,"provider receiver");if(observe){emit(k,a);if(fail==="notice"&&!String(a[0]).startsWith("Achievement:"))throw sentinel;}return old[k].apply(this,a);};
  window.setTimeout=function(fn,delay,...a){if(!observe)return old.timer.call(window,fn,delay,...a);timers.push(Number(delay));return 123;};
  Math.random=function(){if(observe)randoms++;return old.random.call(this);};
  const fixture=({free=3,rows=2,funds=10,doomed=false,fresh=false}={})=>{
    observe=false;container.replaceChildren();player.celestials.pelle.doomed=false;
    player.speedrun.isActive=false;state.protectedRows=rows;
    player.reality.seed=123456;player.reality.secondGaussian=1e6;player.reality.musicSeed=789;player.reality.musicSecondGaussian=1e6;
    player.records.bestReality.glyphLevel=100;player.records.bestReality.glyphStrength=1;
    state.active=[];state.inventory=[];
    const make=idx=>({id:300+idx,idx,type:"power",effects:1,level:10,rawLevel:10,strength:1});
    for(let i=rows*10;i<Glyphs.totalSlots-free;i++)state.inventory.push(make(i));
    player.achievementBits[14]|=64;
    if(fresh)player.achievementBits[14]&=~2;else player.achievementBits[14]|=2;
    Glyphs.unseen=[];Glyphs.unequipped=[];Glyphs.refresh();GameCache.glyphInventorySpace.invalidate();Glyphs.validate();
    ok(GameCache.glyphInventorySpace.value===free,"fixture capacity");
    money.value=funds;player.celestials.teresa.perkShop[4]=2;player.celestials.teresa.perkShop[5]=3;
    player.celestials.pelle.doomed=doomed;ok(Pelle.isDoomed===doomed,"doomed fixture");
  };
  const compact=s=>{const raw=JSON.stringify(s.inventory);let hash=2166136261;for(let i=0;i<raw.length;i++)hash=Math.imul(hash^raw.charCodeAt(i),16777619)>>>0;return {...s,inventory:{count:s.inventory.length,fnv1a:hash,first:s.inventory[0]??null,last:s.inventory.at(-1)??null}};};
  const action=(id,mode="")=>{
    container.replaceChildren();trace=[];timers=[];calls=0;adds=0;randoms=0;fail=mode;
    const obj=id===4?PerkShopUpgrade.musicGlyph:PerkShopUpgrade.fillMusicGlyph;
    const before=snap(),expected=JSON.parse(serial()),cost=id===4?1:Math.max(before.free,1);
    ok(obj.cost===cost,"catalog cost");const allowed=before.funds>=cost&&(id===4||before.free>0);
    const doomed=Pelle.isDoomed,refund=allowed&&!doomed&&id===4&&before.free===0;
    const n=!allowed||doomed||refund?0:id===4?1:before.free;
    let returned,thrown=false;observe=true;try{returned=obj.purchase();}catch(e){if(e!==sentinel)throw e;thrown=true;}finally{observe=false;}
    const after=snap(),generated=trace.filter(e=>e.type==="generated"),added=trace.filter(e=>e.type==="added");
    const stopped=mode&&allowed&&!doomed&&(mode==="notice"||n>=Number(mode.slice(-1)));
    ok(thrown===!!stopped,"exception");if(!thrown)ok(returned===allowed,"purchase return");
    const count=mode.startsWith("generate")||mode.startsWith("add")?Math.min(n,Number(mode.slice(-1))-1):n;
    ok(added.length===count,"creation count");const expectedGenerated=mode.startsWith("add")&&n>=Number(mode.slice(-1))?count+1:count;
    ok(generated.length===expectedGenerated,"generation count");
    const expectedFunds=before.funds-(allowed?cost:0)+(refund?1:0);ok(after.funds===expectedFunds,"exact debit/refund");
    const b=[...before.bought];if(allowed)b[id]++;same(after.bought,b,"counter increments even on refund/fault");
    same(after.active,before.active,"active unchanged");same(after.inventory.slice(0,before.inventory.length),before.inventory,"old inventory unchanged");
    const created=after.inventory.slice(before.inventory.length);
    same(created,added.map(e=>e.args[0]),"actual created glyphs");
    ok(after.free===before.free-count,"capacity");
    const occupied=new Set(before.inventory.map(g=>g.idx));let maxId=Math.max(0,...before.inventory.map(g=>g.id),...before.active.map(g=>g.id));
    for(let i=0;i<created.length;i++){let slot=state.protectedRows*10;while(occupied.has(slot))slot++;occupied.add(slot);const g=created[i];ok(g.idx===slot&&g.id===++maxId,"ID/slot");ok(g.cosmetic==="music"&&g.fixedCosmetic==="music"&&g.level===80&&g.rawLevel===1,"music properties");}
    same(after.unseen,[...before.unseen,...created.map(g=>g.id)],"unseen");same(after.unequipped,before.unequipped,"unequipped");
    same(after.seeds.slice(0,2),before.seeds.slice(0,2),"non-music RNG");if(generated.length===0)same(after.seeds,before.seeds,"no generation no RNG");else ok(after.seeds[2]!==before.seeds[2],"music RNG advanced");
    ok(randoms===0,"no ambient RNG");ok(after.best===Math.max(before.best,...created.map(g=>g.strength)),"record");
    const capUnlocked=!(before.bits[14]&2)&&after.inventory.length>=100&&count>0;
    const bits=[...before.bits];if(capUnlocked)bits[14]|=2;same(after.bits,bits,"achievement bit only");
    expected.reality.perkPoints=expectedFunds;expected.celestials.teresa.perkShop=b;expected.reality.glyphs.inventory.push(...created);
    expected.reality.musicSeed=after.seeds[2];expected.reality.musicSecondGaussian=after.seeds[3];expected.records.bestReality.glyphStrength=after.best;expected.achievementBits=bits;
    const actual=JSON.parse(serial()),diff=[];
    function walk(a,b,p){if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==="object"&&typeof b==="object"){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+"."+k);}else diff.push({path:p,a,b});}
    walk(expected,actual,"player");ok(diff.length===0,"serialized player difference "+JSON.stringify(diff));
    const targetNotice=refund?"You have no empty inventory space!":n===0?null:id===4?"Created a Music Glyph":"Created "+quantifyInt("Music Glyph",n);
    const kinds=trace.filter(e=>["subtract","refund","generate","generated","add","added","update"].includes(e.type)||(["error","success"].includes(e.type)&&!String(e.args[0]).startsWith("Achievement:"))).map(e=>e.type);
    const expectedKinds=[];if(allowed){expectedKinds.push("subtract");if(refund)expectedKinds.push("refund","error");else for(let i=1;i<=n;i++){expectedKinds.push("generate");if(mode==="generate"+i)break;expectedKinds.push("generated","add");if(mode==="add"+i)break;expectedKinds.push("added");}if(targetNotice&&!refund&&!(mode.startsWith("generate")||mode.startsWith("add")))expectedKinds.push("success");if(!thrown)expectedKinds.push("update");}
    same(kinds,expectedKinds,"synchronous sequence");const notices=trace.filter(e=>["success","error"].includes(e.type)&&!String(e.args[0]).startsWith("Achievement:"));
    const attempted=targetNotice!==null&&!(mode.startsWith("generate")||mode.startsWith("add"));same(notices.map(e=>e.args),attempted?[[targetNotice]]:[],"notice arguments");
    const nodeTexts=[...(capUnlocked?["Achievement: "+Achievement(152).name]:[]),...(attempted&&mode!=="notice"?[targetNotice]:[])];same(dom().map(e=>e.text),nodeTexts,"real DOM");
    const ach=trace.filter(e=>e.type==="success"&&String(e.args[0]).startsWith("Achievement:"));ok(ach.length===Number(capUnlocked),"capacity achievement notice");
    return {id,mode,cost,before:compact(before),after:compact(after),created,trace,dom:dom(),timers,thrown,returned:returned===undefined?"undefined":returned,playerExact:true,randoms};
  };
  try{const cases=[];
   if(kind==="refund"){for(const f of [{free:0},{free:0,funds:0},{free:0,doomed:true},{free:2,funds:0}]){fixture(f);cases.push(action(4));}}
   if(kind==="single"){for(const f of [{free:3},{free:1,funds:1,fresh:true},{free:3,rows:11},{free:3,doomed:true}]){fixture(f);cases.push(action(4));}}
   if(kind==="fill"){for(const f of [{free:3,funds:3},{free:1,funds:1,fresh:true},{free:0},{free:3,funds:2},{free:3,doomed:true}]){fixture(f);cases.push(action(5));}}
   if(kind==="fault"){for(const [id,f,mode] of [[4,{free:0},"notice"],[4,{free:2},"notice"],[5,{free:3},"notice"],[5,{free:3},"generate2"],[5,{free:3},"add2"]]){fixture(f);cases.push(action(id,mode));}}
   return {kind,cases};
  }finally{observe=false;money.subtract=old.sub;money.add=old.refund;GlyphGenerator.musicGlyph=old.gen;Glyphs.addToInventory=old.add;EventHub.dispatch=old.dispatch;GameUI.update=old.update;notify.error=old.error;notify.success=old.success;window.setTimeout=old.timer;Math.random=old.random;container.replaceChildren();}
 },kind));
};