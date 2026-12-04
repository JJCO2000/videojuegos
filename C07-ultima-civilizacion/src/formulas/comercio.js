const TRADE_RULES=Object.freeze({reserve:2,domesticIncomePerUnit:.35,distanceExponent:1.5,marketResidentsPerUnit:2,marketValueWeight:.4,fertilityWeight:.35,mineralWeight:.20,accessWeight:.20,stabilityWeight:.15,connectionWeight:.10,connectionValue:25,baseRouteCapacity:8});
function demand(c,resource){return resource==='ore'?materialDemand(c):resource==='food'?need(c):Math.ceil(c.pop/DEMOGRAPHY.residentsPerGoodsUnit)}
function tradeScore(c,deficit,d,res='food'){return Number.isFinite(d)&&deficit>0?market(c)*Math.min(1,deficit/Math.max(1,demand(c,res)))/Math.pow(1+d,TRADE_RULES.distanceExponent):0}

function tradeSurplus(stock,required){return Math.max(0,stock-required-TRADE_RULES.reserve);}
function tradeTransfer(surplus,deficit,capacity){return Math.min(surplus,deficit,...capacity);}
function tradeIncome(amount){return amount*TRADE_RULES.domesticIncomePerUnit;}

function market(c){return c.pop/TRADE_RULES.marketResidentsPerUnit+(SETTLEMENTS[c.settlementRole]?.marketBonus??0) +TRADE_RULES.marketValueWeight*(c.value||0)}
function value(c,s){const connections=s.edges.filter(e=>e.active&&(e.a===c.id||e.b===c.id)).length;return round(clamp(TRADE_RULES.fertilityWeight*c.fertility+TRADE_RULES.mineralWeight*c.minerals+TRADE_RULES.accessWeight*c.access+TRADE_RULES.stabilityWeight*(100*(1-c.stress))+TRADE_RULES.connectionWeight*Math.min(100,connections*TRADE_RULES.connectionValue),0,100))}

const FOREIGN_TRADE=Object.freeze({price:.35});
function foreignTradeQuote(stock,required,received,deficit,capacity,cash){const amount=Math.floor((Math.min(tradeSurplus(stock,required),Math.max(0,deficit-received),capacity,cash/FOREIGN_TRADE.price)+1e-9)*10)/10;if(amount<=0)return {amount:0,payment:0};const payment=round(amount*FOREIGN_TRADE.price);return payment<=0||payment>cash+1e-9?{amount:0,payment:0}:{amount,payment};}
