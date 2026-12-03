// Existing Dijkstra calculation; no world mutation or cache. TinyQueue ISC retained.
function shortestNetworkPaths(size,open,from){
 const adj=Array.from({length:size},()=>[]);
 for(const e of open){adj[e.a].push({b:e.b,e:e.id,w:e.cost});adj[e.b].push({b:e.a,e:e.id,w:e.cost})}
 const d=Array(size).fill(Infinity),p=Array(size).fill(null),seen=new Uint8Array(size);d[from]=0;
 const heap=new TinyQueue([{id:from,d:0}],(a,b)=>a.d-b.d||a.id-b.id);while(heap.length){const a=heap.pop().id;if(seen[a])continue;seen[a]=1;
 for(const edge of adj[a]){const q=d[a]+edge.w;if(q<d[edge.b]-1e-8){d[edge.b]=q;p[edge.b]={a,e:edge.e};heap.push({id:edge.b,d:q})}}}
 return {d,p};
}
function route(p,to){const out=[];while(p[to]){out.unshift(p[to].e);to=p[to].a}return out}
