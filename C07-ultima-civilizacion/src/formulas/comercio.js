function demand(c,resource){return resource==='ore'?materialDemand(c):resource==='food'?need(c):Math.ceil(c.pop/45)}
function tradeScore(c,deficit,d,res='food'){return Number.isFinite(d)&&deficit>0?market(c)*Math.min(1,deficit/Math.max(1,demand(c,res)))/Math.pow(1+d,1.5):0}

function tradeSurplus(stock,required){return Math.max(0,stock-required-2);}
function tradeTransfer(surplus,deficit,capacity){return Math.min(surplus,deficit,...capacity);}
function tradeIncome(amount){return amount*.35;}
