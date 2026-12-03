function stepTrade(s,cap,tr,income,incomeByOwner){
 for(const res of (s.materialMode?[...TRADE_RESOURCES,'ore']:TRADE_RESOURCES))for(const a of s.cells){let surplus=tradeSurplus(a[res],demand(a,res));while(surplus>0){const q=quote(s,a.id,res,cap).find(q=>q.score>0&&q.path.length);if(!q)break;const amount=tradeTransfer(surplus,q.deficit,q.path.map(id=>cap[id]));if(amount<=0)break;const b=s.cells[q.id];a[res]-=amount;b[res]+=amount;surplus-=amount;for(const id of q.path)cap[id]-=amount;income+=civilizationIncome(s,incomeByOwner,a.ownerId,tradeIncome(amount));tr.push({from:a.id,to:b.id,resource:res,amount,cost:q.distance,path:q.path,score:round(q.score)})}}

return income;
}
