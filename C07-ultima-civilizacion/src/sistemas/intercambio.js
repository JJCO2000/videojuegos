function stepTrade(s,cap,tr,income,incomeByOwner){
 for(const res of (s.materialMode?[...TRADE_RESOURCES,'ore']:TRADE_RESOURCES))for(const a of s.cells){let surplus=tradeSurplus(a[res],demand(a,res));while(surplus>0){const q=quote(s,a.id,res,cap).find(q=>q.score>0&&q.path.length);if(!q)break;const amount=tradeTransfer(surplus,q.deficit,q.path.map(id=>cap[id]));if(amount<=0)break;const b=s.cells[q.id];a[res]-=amount;b[res]+=amount;surplus-=amount;for(const id of q.path)cap[id]-=amount;income+=civilizationIncome(s,incomeByOwner,a.ownerId,tradeIncome(amount));tr.push({from:a.id,to:b.id,resource:res,amount,cost:q.distance,path:q.path,score:round(q.score)})}}

return income;
}

// LXVIII: peaceful foreign exchange uses existing border roads and the same residual capacity.
// No new market inventories. Buyer pays seller; domestic income rule remains unchanged.

function foreignTradeAllowed(s,a,b){return !!s.completeMode&&a!==b&&governmentStatus(s,a).status==='active'&&governmentStatus(s,b).status==='active'&&!atWar(s,a,b)&&!s.closedBorders.includes(a)&&!s.closedBorders.includes(b);}
function tradeRouteCapacity(s,e){const a=s.cells[e.a].ownerId,b=s.cells[e.b].ownerId;const capacity=id=>techValue(s,'logistics',TRADE_RULES.baseRouteCapacity,id)*orientationFactor(s,'routeCapacity',id);if(!s.civilizations||a===b)return capacity(a);return foreignTradeAllowed(s,a,b)?Math.min(capacity(a),capacity(b)):0;}
function setBorder(s,open){if(!s.completeMode||typeof open!=='boolean')throw Error('Frontera no disponible');s.closedBorders=s.closedBorders.filter(id=>id!==s.actorId);if(!open)s.closedBorders.push(s.actorId);s.orders.push({turn:s.turn+1,type:'setBorder',id:open,cost:0});}
function stepForeignTrade(s,cap,tr,incomeByOwner){if(!s.completeMode)return;for(const res of [...TRADE_RESOURCES,'ore'])for(const e of s.edges){if(!e.active||cap[e.id]<=0)continue;for(const [i,j] of [[e.a,e.b],[e.b,e.a]]){const a=s.cells[i],b=s.cells[j];if(!foreignTradeAllowed(s,a.ownerId,b.ownerId))continue;const buyer=s.civilizations[b.ownerId],cash=Math.max(0,buyer.funds+(incomeByOwner[b.ownerId]??0));const {amount,payment}=foreignTradeQuote(a[res],demand(a,res),b[res],demand(b,res),cap[e.id],cash);if(amount<=0)continue;a[res]-=amount;b[res]+=amount;cap[e.id]-=amount;incomeByOwner[a.ownerId]=(incomeByOwner[a.ownerId]??0)+payment;incomeByOwner[b.ownerId]=(incomeByOwner[b.ownerId]??0)-payment;tr.push({from:i,to:j,resource:res,amount,cost:e.cost,path:[e.id],score:0,foreign:true,exporter:a.ownerId,importer:b.ownerId,payment});}}}
