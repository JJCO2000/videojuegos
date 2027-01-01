// P1.2.3 B02-F01: one grouped real-browser run; no actual player saves.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("B02F01-AD","Bounded AD, exact/short funds, partial, bumps and automatic owner",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const d=AntimatterDimension(1), auto=Autobuyer.antimatterDimension(1);
  const rows=[],checks={};
  function reset(bought,bumps,funds){
   d.bought=bought;d.amount=new Decimal(bought);d.costBumps=bumps;
   Currency.antimatter.value=new Decimal(funds);
   player.records.thisInfinity.time=1234;player.records.thisInfinity.lastBuyTime=0;
  }
  const snap=()=>({bought:d.bought,amount:d.amount.toString(),balance:d.currencyAmount.toString(),
   next:d.costUntil10.toString(),bumps:d.costBumps,last:player.records.thisInfinity.lastBuyTime});
  const same=(a,b)=>a.bought===b.bought&&new Decimal(a.amount).eq(b.amount)&&new Decimal(a.balance).eq(b.balance)
   &&new Decimal(a.next).eq(b.next)&&a.bumps===b.bumps&&a.last===b.last;
  function row(name,bought,bumps,funds,cap,groups,expectedBalance,route="api"){
   reset(bought,bumps,funds);
   const initial=snap(),costs=[];
   for(let k=0;k<groups;k++){
    const c=d.costUntil10; if(!buyManyDimension(1))throw Error(name+" reference refused "+k);
    costs.push(c);
   }
   const ref=snap();
   let balance=new Decimal(funds);
   if(costs.length)balance=balance.minus(costs[0]);
   // The accepted policy is first partial/full lot + LAST actually acquired tail lot.
   if(costs.length>1)balance=balance.minus(costs[costs.length-1]);
   const expected={...ref,balance:balance.toString()};
   if(expectedBalance!==null)checks[name+"_explicit"]=balance.eq(expectedBalance);
   reset(bought,bumps,funds);
   if(route==="auto"){
    auto.data.bulk=cap;auto.mode=AUTOBUYER_MODE.BUY_10;
    if(auto.bulk!==cap)throw Error("Auto cap fixture");
    auto.tick();
   } else if(cap===null)buyMaxDimension(1);
   else buyMaxDimension(1,cap);
   const actual=snap();
   checks[name]=same(actual,expected);
   rows.push({name,route,cap,initial,costs:costs.map(c=>c.toString()),ref,expected,actual});
  }
  row("bounded",0,0,"200000000",2,2,"199899900");
  row("autoBounded",0,0,"200000000",2,2,"199899900","auto");
  row("uncapped",0,0,"200000000",null,3,"99999900");
  row("equalCap",0,0,"200000000",3,3,"99999900");
  row("nonbindingCap",0,0,"200000000",4,3,"99999900");
  row("oneLot",0,0,"200000000",1,1,"199999900");
  row("exactFirst",0,0,"100",2,1,"0");
  row("shortFirst",0,0,"99",2,0,"99");
  row("exactTail",0,0,"100100",2,2,"0");
  row("shortTail",0,0,"100099",2,1,"99999");
  row("partial",7,0,"200000000",2,2,"199899970");
  row("costBumps",17,2,"2e20",2,2,null);
  row("cappedApproximation",0,0,"200000000000000",3,3,"199999899999900");
  row("autoCappedApproximation",0,0,"200000000000000",3,3,"199999899999900","auto");
  return {rows,checks};
 });
 await run("B02F01-SCALE","Actual Decimal prices before/at/after scaling threshold and extreme funds",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.break=true;
  const d=AntimatterDimension(1);
  const checks={},rows=[];
  const near=(x,y)=>x.eq(y)||(!y.eq(0)&&x.minus(y).abs().div(y.abs()).lt(1e-12));
  const threshold=d.costScale._purchasesBeforeScaling;
  if(!Number.isInteger(threshold)||threshold<2)throw Error("Unexpected threshold");
  for(const [name,offset] of [["before",-2],["at",-1],["after",0],["extreme",20]]){
   const start=10*(threshold+offset);
   const scale=d.costScale;
   const funds=scale.calculateCost(start/10+2).times(20);
   const reset=()=>{d.bought=start;d.amount=new Decimal(start);d.costBumps=0;d.currencyAmount=funds;
    player.records.thisInfinity.lastBuyTime=0;player.records.thisInfinity.time=1234;};
   const snap=()=>({bought:d.bought,amount:d.amount.toString(),balance:d.currencyAmount.toString(),next:d.costUntil10.toString(),
    last:player.records.thisInfinity.lastBuyTime});
   reset();
   const first=d.costUntil10;
   if(!buyManyDimension(1))throw Error(name+" first ref");
   const tail=d.costUntil10;
   const i=Math.floor(d.bought/10)+d.costBumps;
   const max=d.costScale.getMaxBought(i,d.currencyAmount,10);
   if(!max||max.quantity<=1)throw Error(name+" limit not binding");
   if(!buyManyDimension(1))throw Error(name+" tail ref");
   const ref=snap();
   reset();buyMaxDimension(1,2);const actual=snap();
   checks[name+"_quantity"]=actual.bought===start+20&&actual.bought===ref.bought&&new Decimal(actual.amount).eq(ref.amount);
   checks[name+"_debit"]=near(new Decimal(actual.balance),new Decimal(ref.balance))&&new Decimal(actual.balance).gte(0);
   checks[name+"_next"]=new Decimal(actual.next).eq(ref.next)&&actual.last===ref.last;
   // Preserve actual legacy calculation of the uncapped path (including Decimal rounding).
   reset();if(!buyManyDimension(1))throw Error(name+" unbounded first");
   const m=d.costScale.getMaxBought(Math.floor(d.bought/10)+d.costBumps,d.currencyAmount,10);
   const legacy={bought:d.bought+10*m.quantity,balance:d.currencyAmount.minus(Decimal.pow10(m.logPrice)).toString()};
   reset();buyMaxDimension(1);const uncapped=snap();
   checks[name+"_legacy"]=uncapped.bought===legacy.bought&&new Decimal(uncapped.balance).eq(legacy.balance);
   rows.push({name,threshold,index:i,funds:funds.toString(),first:first.toString(),tail:tail.toString(),max,ref,actual,legacy,uncapped});
  }
  return {rows,checks};
 });
 await run("B02F01-NC6","NC6 alternate currency and non-power-of-ten scale",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  player.challenge.normal.current=6;
  const d=AntimatterDimension(3),wallet=AntimatterDimension(1);
  const funds=new Decimal("1e12");
  const reset=()=>{d.bought=0;d.amount=new Decimal(0);d.costBumps=0;
   AntimatterDimension(2).amount=new Decimal(1);wallet.amount=funds;Currency.antimatter.value=new Decimal(12345);
   player.records.thisInfinity.time=1234;player.records.thisInfinity.lastBuyTime=0;};
  const snap=()=>({bought:d.bought,amount:d.amount.toString(),wallet:wallet.amount.toString(),
   am:Currency.antimatter.value.toString(),next:d.costUntil10.toString(),last:player.records.thisInfinity.lastBuyTime});
  reset();if(!NormalChallenge(6).isRunning||!d.currencyAmount.eq(funds))throw Error("NC6 fixture");
  const first=d.costUntil10;if(!buyManyDimension(3))throw Error("NC6 initial");
  const tail=d.costUntil10;
  const max=d.costScale.getMaxBought(Math.floor(d.bought/10)+d.costBumps,d.currencyAmount,10);
  if(!max||max.quantity<2)throw Error("NC6 cap not binding");
  if(!buyManyDimension(3))throw Error("NC6 tail");const ref=snap();
  reset();buyMaxDimension(3,2);const actual=snap();
  return {first:first.toString(),tail:tail.toString(),max,ref,actual,
   checks:{quantity:actual.bought===20&&actual.amount===ref.amount,alternateCurrency:new Decimal(actual.wallet).eq(ref.wallet),
   amUntouched:actual.am==="12345",next:actual.next===ref.next,last:actual.last===ref.last}};
 });
 await run("B02F01-SPECIAL","Preserve NC9/IC5 iterative paths and Enslaved single AD8",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const rows=[],checks={};const funds=new Decimal("2e8"),d=AntimatterDimension(1);
  for(const [name,nc,ic] of [["NC9",9,0],["IC5",0,5]]){
   const reset=()=>{player.challenge.normal.current=nc;player.challenge.infinity.current=ic;
    for(const x of AntimatterDimensions.all){x.bought=0;x.amount=new Decimal(0);x.costBumps=0;}
    player.chall9TickspeedCostBumps=0;Currency.antimatter.value=funds;
    player.records.thisInfinity.time=1234;player.records.thisInfinity.lastBuyTime=0;};
   const snap=()=>({bought:d.bought,amount:d.amount.toString(),balance:d.currencyAmount.toString(),next:d.costUntil10.toString(),
    bumps:AntimatterDimensions.all.map(x=>x.costBumps),tickBumps:player.chall9TickspeedCostBumps,last:player.records.thisInfinity.lastBuyTime});
   reset();if(!(nc?NormalChallenge(nc).isRunning:InfinityChallenge(ic).isRunning))throw Error(name+" state");
   if(!buyManyDimension(1)||!buyManyDimension(1))throw Error(name+" reference");
   const expected=snap();reset();buyMaxDimension(1,2);const actual=snap();
   checks[name]=actual.bought===20&&JSON.stringify(actual)===JSON.stringify(expected);
   rows.push({name,expected,actual});
  }
  player.challenge.normal.current=0;player.challenge.infinity.current=0;player.celestials.enslaved.run=true;
  player.dimensionBoosts=4;
  const d8=AntimatterDimension(8);
  const reset8=()=>{d8.bought=0;d8.amount=new Decimal(0);d8.costBumps=0;
   AntimatterDimension(7).amount=new Decimal(1);Currency.antimatter.value=new Decimal("2e26");};
  reset8();if(!Enslaved.isRunning||!d8.isAvailableForPurchase||!d8.isAffordableUntil10)throw Error("Enslaved fixture");
  if(!buyOneDimension(8))throw Error("Enslaved reference");
  const ref={bought:d8.bought,amount:d8.amount.toString(),balance:d8.currencyAmount.toString()};
  reset8();buyMaxDimension(8,2);
  const actual={bought:d8.bought,amount:d8.amount.toString(),balance:d8.currencyAmount.toString()};
  checks.Enslaved=actual.bought===1&&JSON.stringify(ref)===JSON.stringify(actual);rows.push({name:"Enslaved",ref,actual});
  return {rows,checks};
 });
 await run("B02F02-TS","Preserve only the relevant historical Tickspeed max price",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  player.dimensions.antimatter[1].bought=1;player.dimensions.antimatter[1].amount=new Decimal(1);
  player.totalTickBought=0;player.chall9TickspeedCostBumps=0;Currency.antimatter.value=new Decimal(12500);
  player.records.thisInfinity.time=1234;player.records.thisInfinity.lastBuyTime=0;
  buyMaxTickSpeed();
  const actual={bought:player.totalTickBought,balance:Currency.antimatter.value.toString(),cost:Tickspeed.cost.toString(),
   last:player.records.thisInfinity.lastBuyTime};
  return {actual,checks:{historical:actual.bought===2&&actual.balance==="2500"&&actual.cost==="100000"&&actual.last===1234}};
 });
};
