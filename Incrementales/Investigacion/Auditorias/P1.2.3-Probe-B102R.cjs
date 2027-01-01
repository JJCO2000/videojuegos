// B102 rejection only. At e17 subtracting 1 is below Decimal precision.
// No replay of the other B scenarios; currency chosen with a representable gap.
module.exports=async function(browser,scenario){
 await scenario(browser,"B102R","ID real insufficient funds, representably below cost",async page=>page.evaluate(()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const d=InfinityDimension(1);d.isUnlocked=true;d.cost=new Decimal("1e17");d.baseAmount=30;d.amount=new Decimal(30);
  const badFixture=d.cost.minus(1),funds=d.cost.div(2);
  Currency.infinityPoints.value=funds;
  const snap=()=>({balance:Currency.infinityPoints.value.toString(),cost:d.cost.toString(),baseAmount:d.baseAmount,amount:d.amount.toString(),ec8:player.eterc8ids});
  if(!Currency.infinityPoints.lt(d.cost)||d.isAvailableForPurchase)throw Error("not an insufficient funds fixture");
  const before=snap(),result=d.buyMax(false),after=snap();
  return {oldFixture:{cost:d.cost.toString(),funds:badFixture.toString(),strictlyBelow:badFixture.lt(d.cost)},before,after,result,checks:{reject:result===false&&JSON.stringify(before)===JSON.stringify(after)}};
 }));
};
