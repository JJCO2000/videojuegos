const assert=require("node:assert/strict");
const map=require("./corte-7h1-mapa.json");
module.exports=async(browser,scenario,ready)=>{
 const run=async(id,title,pkg,fn)=>scenario(browser,id,title,async page=>{
  await page.evaluate(()=>{GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
    window.__h2counts={};window.__p11H2Hit=id=>{window.__h2counts[id]=(window.__h2counts[id]||0)+1;};});
  const detail=await fn(page);
  const coverage=await page.evaluate(()=>({...window.__h2counts}));
  const required=map.refs.filter(r=>pkg.includes(r.package)).map(r=>r.id);
  const missing=required.filter(id=>!coverage[id]);
  assert.deepEqual(missing,[],JSON.stringify({coverage,detail}));
  return {detail,coverage};
 });
 await run("H201","Formato y catálogos reales",["H-format"],page=>page.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const before=GameSaveSerializer.serialize(player);
  const boost=DimBoost.unlockedByBoost;check(boost.includes(formatX(DimBoost.power,2,1)),"DimBoost");
  const defaults=GlyphEffects.all.find(g=>!GameDatabase.reality.glyphEffects[g.id]?.formatEffect);
  const secondary=GlyphEffects.all.find(g=>!GameDatabase.reality.glyphEffects[g.id]?.formatSecondaryEffect);
  const glyph=[defaults.formatEffect(12.3456),secondary.formatSecondaryEffect(12.3456)];
  check(glyph.every(s=>s===format(12.3456,3,3)),"glyph defaults");
  const celestial=GameDatabase.celestials.descriptions.map(d=>({name:d.name,effects:d.effects(),description:d.description?.()}));
  check(celestial[0].effects.includes(format(0.55,2,2))&&celestial[1].effects.includes(formatInt(Effarig.glyphLevelCap)),"celestial numeric authority");
  const enslaved=[ENSLAVED_UNLOCKS.FREE_TICKSPEED_SOFTCAP.description(),ENSLAVED_UNLOCKS.RUN.description()];
  check(enslaved[0].includes(formatInt(1e5))&&enslaved[1].includes(formatInt(5000))&&enslaved[1].includes(formatRarity(100)),"Enslaved");
  const milestone=SingularityMilestone.all[0],progress=milestone.progressToNext;
  check(progress===formatPercents(Math.clampMax((Currency.singularities.value-milestone.previousGoal)/milestone.nextGoal,1)),"singularity progress");
  const resource=AlchemyResource.all[0],lock=resource.lockText;check(lock===resource.unlockedWith.name+" Level "+formatInt(resource.unlockedAt),"alchemy lock");
  check(GameSaveSerializer.serialize(player)===before,"read-only descriptions");
  return {boost,glyph,celestial,enslaved,progress,lock};
 }));
 await run("H202","Temas y desbloqueos de color",["H-color"],page=>page.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const out=[];for(const dark of [false,true]){
   const theme=Themes.all.find(t=>!t.isSecret&&t.isDark()===dark);check(theme,"theme missing");
   Theme.set(theme.name);
   const colors=[GlyphAlteration.baseAdditionColor(),GlyphAlteration.baseEmpowermentColor(),GlyphAlteration.baseBoostColor()];
   check(JSON.stringify(colors)===JSON.stringify(dark?["#CCCCCC","#EEEE30","#60DDDD"]:["black","#C6C610","#28BDBD"]),"base palette");
   const values=[GlyphAlteration.getAdditionColor("time"),GlyphAlteration.getEmpowermentColor("time"),GlyphAlteration.getBoostColor("time")];
   const isDark=CosmeticGlyphTypes.time.currentColor.bg==="black";
   const expected=[GlyphAlteration.isAdded("time")?GlyphAlteration.baseAdditionColor(isDark):undefined,GlyphAlteration.isEmpowered("time")?GlyphAlteration.baseEmpowermentColor(isDark):undefined,GlyphAlteration.isBoosted("time")?GlyphAlteration.baseBoostColor(isDark):undefined];
   check(JSON.stringify(values)===JSON.stringify(expected),"unlock guards");
   out.push({dark,colors,values,isDark});
  }
  // Fixture controls only the unlock threshold; actual palette/catalog and methods are unchanged.
  const descriptor=Object.getOwnPropertyDescriptor(GlyphAlteration,"isUnlocked");
  const sac=player.reality.glyphs.sac.time;
  try{Object.defineProperty(GlyphAlteration,"isUnlocked",{configurable:true,get:()=>true});
    player.reality.glyphs.sac.time=GlyphAlteration.boostingThreshold*10;
    const bg=CosmeticGlyphTypes.time.currentColor.bg==="black";
    const active=[GlyphAlteration.getAdditionColor("time"),GlyphAlteration.getEmpowermentColor("time"),GlyphAlteration.getBoostColor("time")];
    check(JSON.stringify(active)===JSON.stringify([GlyphAlteration.baseAdditionColor(bg),GlyphAlteration.baseEmpowermentColor(bg),GlyphAlteration.baseBoostColor(bg)]),"active palette");
    return {out,active,fixture:"unlock only"};
  }finally{Object.defineProperty(GlyphAlteration,"isUnlocked",descriptor);player.reality.glyphs.sac.time=sac;}
 }));
 await run("H203","Pelle potencial y aplicado",["L-pelle"],page=>page.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  Currency.infinityPoints.value=new Decimal(1e10);Currency.eternityPoints.value=new Decimal(1e8);player.dilation.totalTachyonGalaxies=16;
  const types=["infinity","time","replication","dilation","power","companion",undefined,"effarig"];
  const descriptor=Object.getOwnPropertyDescriptor(Pelle,"activeGlyphType");
  const results=[];
  try{for(const ec of [0,9]){player.challenge.eternity.current=ec;
   for(const type of types){Object.defineProperty(Pelle,"activeGlyphType",{configurable:true,get:()=>type});
    const desc=Pelle.getSpecialGlyphEffectDescription(type),effect=Pelle.specialGlyphEffect;
    check(typeof desc==="string"&&desc.length>0,"description "+type);
    check(!effect.isUnlocked,"fresh game cannot receive special effect");
    if(type==="infinity")check(desc.includes(formatX(ec<=8?Currency.infinityPoints.value.plus(1).pow(.2):DC.D1,2)),"IP branch");
    if(type==="time")check(desc.includes(formatX(Currency.eternityPoints.value.plus(1).pow(.3),2)),"EP");
    if(type==="dilation")check(desc.includes(formatX(Decimal.pow(16,1.5).max(1),2)),"DT");
    if(type==="power")check(desc.includes(formatPercents(.02)),"power");
    if(type==="companion")check(desc.includes(formatPercents(.34)),"companion");
    results.push({ec,type:type??null,description:desc,unlocked:effect.isUnlocked});
   }
  }}finally{Object.defineProperty(Pelle,"activeGlyphType",descriptor);}
  return {results,fixture:"active type only; locked actual state"};
 }));
 await run("H204","Sacrifice: guardas y matriz matemática",["L-sacrifice"],page=>page.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  player.dimensionBoosts=4;const low=Sacrifice.disabledCondition;check(low.includes(formatInt(5))&&!Sacrifice.canSacrifice,"boost guard");
  player.dimensionBoosts=5;AntimatterDimension(8).amount=new Decimal(1);
  const weak=Sacrifice.disabledCondition;check(weak===formatX(1)+" multiplier"&&!Sacrifice.canSacrifice,"weak boost guard");
  const rows=[];
  for(const mode of ["normal","C8","IC2"])for(let n=0;n<16;n++){
    const flags={Challenge8isRunning:mode==="C8",InfinityChallenge2isCompleted:mode==="IC2",Achievement32:!!(n&1),Achievement57:!!(n&2),Achievement88:!!(n&4),TimeStudy228:!!(n&8)};
    const factor=mode==="C8"?1:mode==="IC2"?1/120:2,places=mode==="IC2"?3:1;
    const exp=factor*(1+(flags.Achievement32?Achievement(32).config.effect:0)+(flags.Achievement57?Achievement(57).config.effect:0))*(1+(flags.Achievement88?Achievement(88).config.effect:0)+(flags.TimeStudy228?TimeStudy(228).config.effect:0));
    const base=mode==="C8"?"x":mode==="IC2"?"AD1":"(log₁₀(AD1)/"+formatInt(10)+")";
    const text=Sacrifice.getSacrificeDescription(flags);
    check(text===base+(exp===1?"":formatPow(exp,places,places)),"Sacrifice "+mode+" "+n);
    rows.push({mode,n,exp,text});
  }
  return {low,weak,rows,triad:"G7H-F01 unchanged; inherited 96 controlled comparisons"};
 }));
 await run("H205","Historial Eternity y recarga real",["M-history"],async page=>{
  const first=await page.evaluate(()=>{
   const rows=[];for(const [ec,dilated] of [[0,false],[1,false],[1,true],[0,true]]){
    player.challenge.eternity.current=ec;player.dilation.active=dilated;
    addEternityTime(1234,5678,new Decimal(9),new Decimal(2));
    const record=player.records.recentEternities[0];
    const expected=ec?(dilated?"Dilated EC":"Eternity Challenge")+" "+ec+" ("+formatInt(EternityChallenge(ec).completions)+"/"+formatInt(EternityChallenge(ec).maxCompletions)+")":dilated?"Time Dilation":"";
    if(record[4]!==expected||record[0]!==1234||record[1]!==5678||!record[2].eq(9)||!record[3].eq(2))throw Error("record mismatch");
    rows.push(record[4]);
   }
   player.challenge.eternity.current=0;player.dilation.active=false;
   GameStorage.save(true);
   return {rows,coverage:{...window.__h2counts},persisted:player.records.recentEternities.slice(0,4).map(r=>r[4])};
  });
  await ready(page);
  const after=await page.evaluate(()=>player.records.recentEternities.slice(0,4).map(r=>r[4]));
  assert.deepEqual(after,first.persisted);
  await page.evaluate(c=>{window.__h2counts=c;window.__p11H2Hit=id=>{window.__h2counts[id]=(window.__h2counts[id]||0)+1;};},first.coverage);
  return {rows:first.rows,persisted:after};
 });
 await run("H206","Amplified Reality, Quick/Skip y bloqueo final",["J-protocol"],page=>page.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const old=Async.run;let observed;
  // Actual entry point, reward/reset and callbacks; scheduler control prevents nondeterministic sampling.
  Async.run=(fn,count,options)=>{
   const p=options.progress;Object.assign(p,{maxIter:count,remaining:count-100});
   options.asyncEntry(100);
   const bar=ui.$viewModel.modal.progressBar;
   check(bar.max===count&&bar.current===100&&!GameIntervals.gameLoop.isStarted,"entry");
   const info=bar.info();check(info.includes(formatInt(count))&&info.includes(formatInt(10000)),"info");
   player.isGameEnd=true;GameEnd.additionalEnd=1.25;
   GameEnd.gameLoop(1000);check(GameEnd.additionalEnd===1.25,"end must pause");
   check(bar.buttons[0].condition(100,count),"quick available");
   bar.buttons[0].click();check(p.remaining===10000&&bar.max===10100,"quick max");
   options.asyncProgress(150);check(bar.current===150,"progress");
   check(!bar.buttons[0].condition(150,bar.max),"quick disabled");
   bar.buttons[1].click();check(p.remaining===0,"skip remaining");
   options.asyncExit();check(ui.$viewModel.modal.progressBar===undefined&&GameIntervals.gameLoop.isStarted,"exit");
   GameIntervals.stop();GameEnd.gameLoop(1000);check(GameEnd.additionalEnd>1.25,"end resumes");
   observed={count,info,quickMax:bar.max,progress:bar.current,remaining:p.remaining,finalEnd:GameEnd.additionalEnd};
  };
  try{const props=getRealityProps(false);props.simulatedRealities=12000;props.alreadyGotGlyph=true;beginProcessReality(props);
   check(observed,"amplification did not enter async");return {...observed,fixture:"controlled Async scheduler; no sampling or natural progression claim"};
  }finally{Async.run=old;GameIntervals.stop();}
 }));
};
