function need(c){return Math.ceil(c.pop/12)}function water(c){return round((5+(c.discharge??c.flow)*.75+(c.lake?Math.min(5,c.lakeVolume):0))*(1-qualityLoss(c))*(.30+.70*condition(c)) + c.filter*STRUCTURE_TYPES.filter.capacity.water*damagedLaborCoverage(c,'filter')*condition(c))}function qualityLoss(c){return clamp(c.poll/((c.discharge??c.flow)*2.8+(c.lakeVolume||0)*2+8),0,.95)}function market(c){return c.pop/2+(SETTLEMENTS[c.settlementRole]?.marketBonus??0)+.4*(c.value||0)}
function value(c,s){const connections=s.edges.filter(e=>e.active&&(e.a===c.id||e.b===c.id)).length;return round(clamp(.35*c.fertility+.20*c.minerals+.20*c.access+.15*(100*(1-c.stress))+.10*Math.min(100,connections*25),0,100))}
const routingCache=new WeakMap();
function paths(s,from,capacity=null){
 let cached=routingCache.get(s);if(!cached){cached=new Map();routingCache.set(s,cached)}
 const open=s.edges.filter(e=>e.active&&(!capacity||capacity[e.id]>0));
 const signature=open.map(e=>e.id+':'+e.cost).join('|')+'#'+from;
 if(cached.has(signature))return cached.get(signature);
 const size=s.cells.length,adj=Array.from({length:size},()=>[]);
 for(const e of open){adj[e.a].push({b:e.b,e:e.id,w:e.cost});adj[e.b].push({b:e.a,e:e.id,w:e.cost})}
 const d=Array(size).fill(Infinity),p=Array(size).fill(null),seen=new Uint8Array(size);d[from]=0;
 const heap=new TinyQueue([{id:from,d:0}],(a,b)=>a.d-b.d||a.id-b.id);while(heap.length){const a=heap.pop().id;if(seen[a])continue;seen[a]=1;
 for(const edge of adj[a]){const q=d[a]+edge.w;if(q<d[edge.b]-1e-8){d[edge.b]=q;p[edge.b]={a,e:edge.e};heap.push({id:edge.b,d:q})}}}
 const result={d,p};if(cached.size>=128)cached.clear();cached.set(signature,result);return result;
}
function route(p,to){const out=[];while(p[to]){out.unshift(p[to].e);to=p[to].a}return out}
function demand(c,resource){return resource==='ore'?materialDemand(c):resource==='food'?need(c):Math.ceil(c.pop/45)}
function tradeScore(c,deficit,d,res='food'){return Number.isFinite(d)&&deficit>0?market(c)*Math.min(1,deficit/Math.max(1,demand(c,res)))/Math.pow(1+d,1.5):0}
function quote(s,from,resource='food',cap=null){const {d,p}=paths(s,from,cap);return s.cells.filter(c=>c.id!==from).map(c=>({id:c.id,distance:d[c.id],deficit:Math.max(0,demand(c,resource)-c[resource]),score:tradeScore(c,Math.max(0,demand(c,resource)-c[resource]),d[c.id],resource),path:route(p,c.id)})).sort((a,b)=>b.score-a.score||a.id-b.id)}
