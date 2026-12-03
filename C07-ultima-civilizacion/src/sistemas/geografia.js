// Algorithmic adaptation: Barnes et al. Priority-Flood; static filled lakes, not a full Fill-Spill-Merge solver.
function hydrology(cells){
 const visited=new Set(),front=new TinyQueue([], (a,b)=>cells[a].surface-cells[b].surface||a-b),rank=Array(COUNT).fill(-1),parent=Array(COUNT).fill(-1);let seq=0;
 for(const c of cells){c.surface=c.h;c.lake=false;c.depth=0;c.flow=c.rain;c.down=null;if(c.y===N-1){visited.add(c.id);front.push(c.id)}}
 while(front.length){const i=front.pop();rank[i]=seq++;
  for(const j of neighbors(i)){if(visited.has(j))continue;visited.add(j);parent[j]=i;cells[j].surface=Math.max(cells[j].h,cells[i].surface);front.push(j)}}
 for(const c of cells){c.depth=c.surface-c.h;c.lake=c.depth>0;
  const allowed=neighbors(c.id).filter(j=>rank[j]<rank[c.id]&&cells[j].surface<=c.surface);
  allowed.sort((a,b)=>cells[a].surface-cells[b].surface||cells[a].h-cells[b].h||a-b);
  c.down=c.y===N-1?-1:(c.lake?parent[c.id]:(allowed[0]??parent[c.id]));c.hydroRank=rank[c.id];}
 // Drainage ordering uses the escape rank, not raw elevation; lake spill can cross a higher bed.
 for(const c of [...cells].sort((a,b)=>b.hydroRank-a.hydroRank))if(c.down>=0)cells[c.down].flow+=c.flow;
 return cells;
}
function makeWorld(seed){const r=rng(seed),hillX=r()*3,hillY=r()*2, cells=Array.from({length:COUNT},(_,i)=>{let y=Math.floor(i/N),x=i%N;const hill=180*Math.exp(-((x-hillX)**2+(y-hillY)**2)/2.4);const raw=y===N-1?20+Math.floor(r()*85):Math.round(100+(N-1-y)*85+hill+(r()-.5)*300);return {id:i,x,y,h:Math.max(1,raw),rain:2+Math.floor(r()*3),down:null,flow:0}});
 // Priority-Flood: preserve raw terrain; compute distinct spill surface and escape tree.
 hydrology(cells);const candidates=cells.filter(c=>c.y>0&&c.y<N-1&&!c.lake);const capital=(candidates[Math.floor(r()*candidates.length)]||cells[5]).id,port=12+Math.floor(r()*4);for(const c of cells){c.type=c.id===capital?'Capital':c.id===port?'Puerto':c.y===0?'Sierra':c.flow>=8?'Valle':c.y===3?'Costa':r()<.5?'Bosque':'Llanura';c.fertility={Capital:45,Puerto:35,Sierra:25,Valle:95,Costa:50,Bosque:60,Llanura:75}[c.type];c.minerals={Capital:40,Puerto:30,Sierra:95,Valle:30,Costa:30,Bosque:40,Llanura:45}[c.type];c.access=c.type==='Puerto'?95:c.type==='Capital'?85:c.type==='Valle'?65:35;c.pop=c.type==='Capital'?180:c.type==='Puerto'?110:c.type==='Sierra'?45:65+Math.floor(r()*35);c.initialPop=c.pop;c.health=100;c.housing=0;c.reserveHousing=Math.round(c.pop*1.15);c.stress=0;c.bCarry=0;c.dCarry=0;c.births=0;c.deaths=0;c.risk=0;c.capacity=0;c.support=1;c.scarcity=0;c.lakeVolume=c.lake?Math.max(1,c.depth/12)*.65:0;c.lakeCapacity=c.lake?Math.max(1,c.depth/12):0;c.discharge=c.flow;c.food=12;c.goods=3;c.poll=0;c.industry=0;c.farm=0;c.filter=0;c.water=0;c.need=0;c.value=0;c.lastDelta=0;c.foodDelta=0;c.goodsDelta=0;c.waterDelta=0;c.pollDelta=0;c.healthDelta=0;}
 for(const c of cells)assignRegionReferences(c);
 const edges=[];for(const c of cells)for(const j of neighbors(c.id))if(j>c.id){const e={a:c.id,b:j,id:key(c.id,j),cost:round(1+Math.abs(c.h-cells[j].h)/180),active:r()<.46};edges.push(e)}// capital and port each get a road, while one remote non-market is deliberately isolated
 for(const i of [capital,port]){const e=edges.find(e=>e.a===i||e.b===i);if(e)e.active=true}const isolated=cells.find(c=>c.y===0&&c.id!==capital&&c.id!==port).id;for(const e of edges)if(e.a===isolated||e.b===isolated)e.active=false;
 const s={seed,turn:0,funds:110,deaths:0,cells,edges,queue:[],events:[],trades:[],initialPop:cells.reduce((a,c)=>a+c.pop,0),history:[],orders:[],spent:0,capital,port,births:0,collapseStreak:0};for(const c of cells){c.water=water(c);c.need=need(c);c.capacity=Math.min(c.reserveHousing,c.water*12,c.fertility/17*12);c.value=value(c,s)}s.history=[snapshot(s)];return s}
