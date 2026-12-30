// P1.1n 6C.2: characterization of U01, disposable browser contexts only.
module.exports=async function ipmult(browser,scenario){
 const cases=[
 ["I40","IP mult: four guards, exact funds and no presentation effects","guards"],
 ["I41","IP mult: default, valid bulk, Time Study 181 and autobuyer settings","single"],
 ["I42","IP mult: manual authority and automatic tick across the cost threshold","cross"],
 ["I43","IP mult: cost cap, effect cap and last affordable purchase","cap"],
 ["I44","IP mult: presentation exception preserves committed state","throw"],
 ["I45","IP mult: buyMax wholly within both cost regimes","max"]];
 for(const [id,title,kind] of cases)await scenario(browser,id,title,async page=>page.evaluate(async kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const u=InfinityUpgrade.ipMult, currency=Currency.infinityPoints, bc=Autobuyer.bigCrunch, a=Achievement(41);
  const ok=(v,m)=>{if(!v)throw Error(m);};
  const eq=(a,b,m)=>{if(!new Decimal(a).eq(b))throw Error(m+": "+String(a.toString())+" != "+String(b.toString()));};
  const dec=e=>Decimal.pow(10,e);
  // Independent geometric reference can differ by floating mantissa rounding. Exact serialized snapshots are the regression oracle.
  const close=(a,b,m)=>{const d=new Decimal(a).div(b).toNumber();ok(Number.isFinite(d)&&Math.abs(d-1)<=1e-12,m+" relative ratio "+d);};
  const snap=()=>({ip:currency.value.toString(),n:u.purchaseCount,cost:u.cost.toString(),effect:u.effectValue.toString(),target:bc.amount.toString(),capped:u.isCapped,scale:u.costIncrease});
  const trace=[],target={},oldU=GameUI.update,oldS=currency.subtract,oldB=bc.bumpAmount;
  let fail=false;
  await GameUI.flushPromise;
  GameUI.update=function(){ok(this===GameUI,"update receiver");trace.push({op:"update",state:snap()});if(fail)throw Error("U01-update-sentinel");return oldU.call(this);};
  currency.subtract=function(c){ok(this===currency,"debit receiver");trace.push({op:"debit",arg:c.toString(),state:snap()});return oldS.call(this,c);};
  bc.bumpAmount=function(m){ok(this===bc,"bump receiver");trace.push({op:"bump",arg:m.toString(),state:snap()});return oldB.call(this,m);};
  EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push({op:"flush",state:snap()}),target);
  const ops=()=>trace.map(x=>x.op).join(",");
  const fixture=async(n,funds,{achievement=true,doomed=false,study=false,unlocked=true,increase=true}={})=>{
   player.celestials.pelle.doomed=false;
   player.IPMultPurchases=n;
   player.achievementBits[a.row-1]=achievement?(player.achievementBits[a.row-1]|a._bitmask):(player.achievementBits[a.row-1]&~a._bitmask);
   player.challenge.normal.completedBits=unlocked?(player.challenge.normal.completedBits|(1<<12)):(player.challenge.normal.completedBits&~(1<<12));
   bc.amount=new Decimal(100);bc.increaseWithMult=increase;
   player.timestudy.studies=study?[181]:[];GameCache.timeStudies.invalidate();
   currency.value=new Decimal(funds);await GameUI.flushPromise;
   player.celestials.pelle.doomed=doomed;
   ok(a.isUnlocked===achievement&&Boolean(TimeStudy(181).isBought)===study&&bc.isUnlocked===(doomed?PelleStrikes.infinity.hasStrike:unlocked)&&Pelle.isDoomed===doomed,"fixture");
   trace.length=0;
  };
  const reject=(action,label)=>{
   const state=snap();ok(!u.canBeBought,label+" blocked fixture");
   ok(action()===undefined,label+" return");
   ok(JSON.stringify(snap())===JSON.stringify(state)&&trace.length===0&&!GameUI.flushPromise,label+" no effects");
   return state;
  };
  const settle=async(expected)=>{
   ok(ops()===expected,"sync order "+ops()+" != "+expected);
   const last=trace[trace.length-1];ok(last.op==="update"&&JSON.stringify(last.state)===JSON.stringify(snap()),"update observes committed snapshot");
   await GameUI.flushPromise;ok(ops()===expected+",flush","single flush "+ops());
   return {state:snap(),trace:trace.slice()};
  };
  const purchase=async(n,funds,amount,expectedCost,settings={})=>{
   await fixture(n,funds,settings);const before=snap();
   ok(u.canBeBought,"affordable fixture");const result=amount===1?u.purchase():u.purchase(amount);
   ok(result===undefined&&u.purchaseCount===n+amount,"purchase return/count");
   eq(currency.value,new Decimal(funds).minus(expectedCost),"balance");
   eq(u.effectValue,Decimal.min(Decimal.pow(2,n+amount),u.cap),"effect");
   const bump=settings.study!==true,actualBump=bump&&settings.unlocked!==false&&settings.increase!==false;
   eq(bc.amount,actualBump?Decimal.pow(2,amount).times(100):100,"crunch target");
   if(bump)eq(trace[0].arg,Decimal.pow(2,amount),"bump argument");
   const debit=trace.find(x=>x.op==="debit");eq(debit.arg,expectedCost,"debit amount");ok(debit.state.n===n&&debit.state.ip===before.ip,"predebit state");
   return {before,...await settle(bump?"bump,debit,update":"debit,update")};
  };
  try{
   ok(u.purchasesAtIncrease===2999999,"threshold");eq(u.config.costCap,dec(6000000),"cost cap config");
   if(kind==="guards"){
    const rejected=[];
    for(const [label,n,funds,settings] of [["achievement",0,100,{achievement:false}],["doomed",0,100,{doomed:true}],["insufficient",0,9,{}],["capped",3299999,dec(6000001),{}]]){
     await fixture(n,funds,settings);rejected.push({label,purchase:reject(()=>u.purchase(),label),max:reject(()=>u.buyMax(),label),auto:reject(()=>Autobuyer.ipMult.tick(),label)});player.celestials.pelle.doomed=false;
    }
    return {rejected,exactFunds:await purchase(0,10,1,new Decimal(10))};
   }
   if(kind==="single"){
    return {default:await purchase(0,100,1,new Decimal(10)),bulk:await purchase(0,1110,3,new Decimal(1110)),
     study:await purchase(0,1000,2,new Decimal(110),{study:true}),locked:await purchase(0,100,1,new Decimal(10),{unlocked:false}),
     increaseOff:await purchase(0,100,1,new Decimal(10),{increase:false}),high:await purchase(2999999,dec(3000000).times(3),1,dec(3000000))};
   }
   if(kind==="cross"){
    const paths=[];
    for(const call of [()=>u.buyMax(),()=>Autobuyer.ipMult.tick()]){
     const funds=dec(3000011);await fixture(2999998,funds);const before=snap();
     eq(u.cost,dec(2999999),"last low cost");ok(call()===undefined,"max return");
     ok(u.purchaseCount===3000001,"cross count "+u.purchaseCount);eq(u.cost,dec(3000020),"next high cost");
     const low=dec(2999999),high=dec(3000000).plus(dec(3000010));
     close(trace[1].arg,low,"low debit");close(trace[4].arg,high,"high debit");
     close(currency.value,funds.minus(low).minus(high),"cross balance");eq(bc.amount,800,"cross target");
     ok(trace[2].state.n===2999999&&trace[5].state.n===3000001,"intermediate commit");
     paths.push({before,...await settle("bump,debit,update,bump,debit,update")});
    }
    ok(JSON.stringify(paths[0])===JSON.stringify(paths[1]),"manual/auto exact equivalence");
    return {manual:paths[0],auto:paths[1],manualAuthority:"buyMax directly, UI delegate audited; no DOM click"};
   }
   if(kind==="cap"){
    const last=await purchase(3299998,dec(6000001),1,dec(5999990));ok(u.isCapped&&u.purchaseCount===3299999,"last single");
    trace.length=0;const rejected=reject(()=>u.purchase(),"postcap");
    await fixture(3299998,dec(6000001));const before=snap();u.buyMax();
    const observedCount=u.purchaseCount;
    ok(observedCount===3299999||observedCount===3300000,"last bulk count outside boundary "+observedCount);
    const count=observedCount-3299998;
    const expectedDebit=count===1?dec(5999990):dec(5999990).plus(dec(6000000));
    close(trace[1].arg,expectedDebit,"cap bulk debit");close(currency.value,dec(6000001).minus(expectedDebit),"cap bulk balance");
    ok(u.isCapped,"bulk cap");
    const bulk={before,...await settle("bump,debit,update")};
    await fixture(3300000,dec(6000001));eq(u.config.effect(),dec(1000000),"configured effect saturation");eq(u.effectValue,dec(1000000),"effective saturation");
    return {last,rejected,bulk,syntheticEffect:snap(),cap:u.cap.toString(),bulkCount:count};
   }
   if(kind==="throw"){
    await fixture(0,100);const before=snap();fail=true;let err;
    try{u.purchase();}catch(e){err=e.message;}
    ok(err==="U01-update-sentinel"&&ops()==="bump,debit,update"&&!GameUI.flushPromise,"exception and order");
    eq(currency.value,90,"committed debit");ok(u.purchaseCount===1,"committed count");eq(bc.amount,200,"committed target");
    return {before,after:snap(),trace,error:err};
   }
   const out=[];
   for(const [n,funds,number,expected] of [[0,new Decimal(1110),3,new Decimal(1110)],[2999999,dec(3000010).times(2),2,dec(3000000).plus(dec(3000010))]]){
    await fixture(n,funds);const before=snap();u.buyMax();ok(u.purchaseCount===n+number,"single regime count");
    eq(trace[1].arg,expected,"single regime debit");eq(currency.value,funds.minus(expected),"single regime balance");
    eq(bc.amount,Decimal.pow(2,number).times(100),"single regime target");
    out.push({before,...await settle("bump,debit,update")});
   }
   return {regimes:out};
  }finally{player.celestials.pelle.doomed=false;GameUI.update=oldU;currency.subtract=oldS;bc.bumpAmount=oldB;EventHub.ui.offAll(target);}
 },kind));
};