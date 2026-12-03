function demand(c,resource){return resource==='ore'?materialDemand(c):resource==='food'?need(c):Math.ceil(c.pop/45)}
function tradeScore(c,deficit,d,res='food'){return Number.isFinite(d)&&deficit>0?market(c)*Math.min(1,deficit/Math.max(1,demand(c,res)))/Math.pow(1+d,1.5):0}

function tradeSurplus(stock,required){return Math.max(0,stock-required-2);}
function tradeTransfer(surplus,deficit,capacity){return Math.min(surplus,deficit,...capacity);}
function tradeIncome(amount){return amount*.35;}

function market(c){return c.pop/2+(SETTLEMENTS[c.settlementRole]?.marketBonus??0)+.4*(c.value||0)}
function value(c,s){const connections=s.edges.filter(e=>e.active&&(e.a===c.id||e.b===c.id)).length;return round(clamp(.35*c.fertility+.20*c.minerals+.20*c.access+.15*(100*(1-c.stress))+.10*Math.min(100,connections*25),0,100))}
