// Focal runtime probe on a disposable diagnostic browser session.
module.exports=async function complement(browser,scenario){
 await scenario(browser,"P12A-C01","Real runtime: ID/TD total, dilation, EC7/EC11 and units",async page=>page.evaluate(()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const inv=()=>{GameCache.infinityDimensionCommonMultiplier.invalidate();GameCache.timeDimensionCommonMultiplier.invalidate();};
  const exact=(a,b,why)=>{if(!new Decimal(a).eq(b))throw Error(why+": "+a+" != "+b)};
  const db=GameDatabase.multiplierTabValues; if(!db?.ID||!db?.TD)throw Error("projection database unavailable");
  const result=[];
  for(const [family,access] of [["ID",InfinityDimension],["TD",TimeDimension]]){
   player.challenge.eternity.current=0;player.dilation.active=false;inv();
   for(const t of [1,4,8]){const d=access(t);d.amount=new Decimal(5);d.bought=20;if(family==="ID")d.baseAmount=20;}
   inv();
   const before=[1,4,8].map(t=>new Decimal(access(t).multiplier));
   for(const policy of ["normal","dilation","EC7","EC11"]){
    player.dilation.active=policy==="dilation";player.challenge.eternity.current=policy==="EC7"?7:policy==="EC11"?11:0;inv();
    for(const [i,t] of [1,4,8].entries()){
     const d=access(t),mult=d.multiplier,rate=d.productionPerSecond;
     exact(db[family].total.multValue(t),mult,family+" total "+policy);
     exact(d.productionForDiff(250),rate.times(.25),family+" simulated diff "+policy);
     exact(d.productionPerRealSecond,rate.times(getGameSpeedupForDisplay()),family+" real rate "+policy);
     if(policy==="dilation"){exact(mult,dilatedValueOf(before[i]),family+" real dilation order");}
     if(policy==="EC11"){exact(mult,1,family+" EC11 mult");exact(rate,d.amount,family+" EC11 rate");}
     if(policy==="EC7")exact(rate,family==="ID"?d.amount.times(Tickspeed.perSecond).times(mult):d.amount.times(mult).times(Tickspeed.perSecond),family+" EC7 rate");
     result.push([family,policy,t,mult.toString(),rate.toString()]);
    }
   }
  }
  return {rows:result.length,results:result,syntheticState:true,externalServices:false};
 }));
};
