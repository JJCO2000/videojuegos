// Targeted 7B.1 real-browser read-only audit; each fixture uses a disposable save.
module.exports=async function sevenB(browser,scenario,ready){
 await scenario(browser,"I104","7B tab notification persisted state and unhide",async page=>{
  const result=await page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   const n=TabNotification.ICUnlock,t=Tab.challenges,sub=t.infinity,mask=1<<n.config.id;
   const key=t.key+sub.key,other="realityglyphs",outside=1<<16;
   const ok=(v,m)=>{if(!v)throw Error(m);};
   player.triggeredTabNotificationBits=outside;player.tabNotifications.clear();player.tabNotifications.add(other);
   player.options.hiddenTabBits|=1<<t.id;player.options.hiddenSubtabBits[t.id]|=1<<sub.id;
   const snap=()=>({bits:player.triggeredTabNotificationBits,notices:[...player.tabNotifications].sort(),tabHidden:Boolean(player.options.hiddenTabBits&(1<<t.id)),subHidden:Boolean(player.options.hiddenSubtabBits[t.id]&(1<<sub.id))});
   const before=snap();n.tryTrigger();const triggered=snap();
   ok((triggered.bits&mask)!==0&&triggered.notices.includes(key)&&!triggered.tabHidden&&!triggered.subHidden,"trigger/unhide");
   player.tabNotifications.delete(key);n.tryTrigger();const repeated=snap();
   ok(!repeated.notices.includes(key)&&(repeated.bits&mask)!==0,"duplicate trigger");
   n.clearTrigger();const cleared=snap();ok(!(cleared.bits&mask)&&cleared.bits&outside&&cleared.notices.includes(other),"clear unrelated");
   n.tryTrigger();const retrigger=snap();ok(JSON.stringify(retrigger)===JSON.stringify(triggered),"retrigger");
   GameStorage.save(true);GameIntervals.stop();
   const saved=GameSaveSerializer.deserialize(localStorage.getItem(GameStorage.localStorageKey)).saves[0];
   ok(saved.triggeredTabNotificationBits===retrigger.bits,"serialized bits");
   const notices=[...saved.tabNotifications].sort();ok(JSON.stringify(notices)===JSON.stringify(retrigger.notices),"serialized notices");
   return {before,triggered,repeated,cleared,retrigger,saved:{bits:saved.triggeredTabNotificationBits,notices}};
  });
  return result;
 });
 await scenario(browser,"I105","7B Automator real compiler diagnostics and generated scripts",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const cases=[],ok=(v,m)=>{if(!v)throw Error(m);};
  for(const notation of [Notation.scientific,Notation.standard]){
   notation.setAsCurrent();await GameUI.flushPromise;
   const inputs=["start ec 13","studies purchase 11|13"];
   const diagnostics=inputs.map(input=>({input,errors:validateLine(input).errors.map(e=>({info:e.info,tip:e.tip,line:e.startLine}))}));
   for(const d of diagnostics)ok(d.errors.some(e=>e.info?.includes("Invalid Eternity Challenge ID 13")&&e.tip?.includes(format(12))),"real validator: "+JSON.stringify(d));
   const base={treeStudies:"11",treeNowait:false,autoInfMode:"time",autoInfValue:5,autoEterMode:"mult",autoEterValue:2,finalEP:new Decimal(1e6),eternities:new Decimal(1e6),infinities:new Decimal(1e6),crunchesPerEternity:5,ec:2,completions:6};
   const templates=["Climb EP","Grind Eternities","Grind Infinities","Complete Eternity Challenge"].map(name=>{const t=new ScriptTemplate(base,name);return {name,script:t.script,warnings:t.warnings};});
   ok(templates[3].warnings.some(w=>w.includes(formatInt(5))),"completion warning");
   cases.push({notation:notation.name,diagnostics,templates});
  }
  const control=t=>t.script.split("\n").filter(s=>!s.startsWith("notify ")).join("\n");
  for(let i=0;i<cases[0].templates.length;i++)ok(control(cases[0].templates[i])===control(cases[1].templates[i]),"syntax depending on notation");
  ok(cases[0].templates[0].script!==cases[1].templates[0].script,"notice should track notation");
  return {cases};
 }));
};
