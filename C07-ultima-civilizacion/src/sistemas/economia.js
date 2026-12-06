function water(c){return waterSupply(c)}
function qualityLoss(c){return waterQualityLoss(c.poll,c.discharge??c.flow,c.lakeVolume||0)}
const routingCache=new WeakMap();
function paths(s,from,capacity=null){
 let cached=routingCache.get(s);if(!cached){cached=new Map();routingCache.set(s,cached)}
 const open=s.edges.filter(e=>e.active&&(!s.civilizations||(s.cells[e.a].ownerId===s.cells[from].ownerId&&s.cells[e.b].ownerId===s.cells[from].ownerId))&&(!capacity||capacity[e.id]>0));
 const signature=open.map(e=>e.id+':'+e.cost).join('|')+'#'+from;
 if(cached.has(signature))return cached.get(signature);
 const result=shortestNetworkPaths(s.cells.length,open,from);if(cached.size>=128)cached.clear();cached.set(signature,result);return result;
}
function quote(s,from,resource='food',cap=null){const {d,p}=paths(s,from,cap);return s.cells.filter(c=>c.id!==from).map(c=>({id:c.id,distance:d[c.id],deficit:Math.max(0,demand(c,resource)-c[resource]),score:tradeScore(c,Math.max(0,demand(c,resource)-c[resource]),d[c.id],resource),path:route(p,c.id)})).sort((a,b)=>b.score-a.score||a.id-b.id)}
