function demand(c,resource){return resource==='ore'?materialDemand(c):resource==='food'?need(c):Math.ceil(c.pop/DEMOGRAPHY.residentsPerGoodsUnit)}
function tradeScore(c,deficit,d,res='food'){return Number.isFinite(d)&&deficit>0?market(c)*Math.min(1,deficit/Math.max(1,demand(c,res)))/Math.pow(1+d,1.5):0}

function tradeSurplus(stock,required){return Math.max(0,stock-required-2);}
function tradeTransfer(surplus,deficit,capacity){return Math.min(surplus,deficit,...capacity);}
function tradeIncome(amount){return amount*.35;}

function market(c){return c.pop/2+(SETTLEMENTS[c.settlementRole]?.marketBonus??0)+.4*(c.value||0)}
function value(c,s){const connections=s.edges.filter(e=>e.active&&(e.a===c.id||e.b===c.id)).length;return round(clamp(.35*c.fertility+.20*c.minerals+.20*c.access+.15*(100*(1-c.stress))+.10*Math.min(100,connections*25),0,100))}

const FOREIGN_TRADE=Object.freeze({price:.35});
function foreignTradeQuote(stock,required,received,deficit,capacity,cash){const amount=Math.floor((Math.min(tradeSurplus(stock,required),Math.max(0,deficit-received),capacity,cash/FOREIGN_TRADE.price)+1e-9)*10)/10;if(amount<=0)return {amount:0,payment:0};const payment=round(amount*FOREIGN_TRADE.price);return payment<=0||payment>cash+1e-9?{amount:0,payment:0}:{amount,payment};}
