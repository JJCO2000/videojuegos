// Algorithmic adaptation: Barnes et al. Priority-Flood; static filled lakes, not a full Fill-Spill-Merge solver.
function hydrology(cells,graph=HISTORICAL_GEOGRAPHY,outlets=cells.filter(c=>c.y===N-1).map(c=>c.id)){
 const sinks=new Set(outlets);if(graph.length!==cells.length||!sinks.size||outlets.some(i=>!Number.isInteger(i)||!cells[i]))throw Error('Invalid drainage configuration');
 const visited=new Set(),front=new TinyQueue([], (a,b)=>cells[a].surface-cells[b].surface||a-b),rank=Array(cells.length).fill(-1),parent=Array(cells.length).fill(-1);let seq=0;
 for(const c of cells){c.surface=c.h;c.lake=false;c.depth=0;c.flow=c.rain;c.down=null;if(sinks.has(c.id)){visited.add(c.id);front.push(c.id)}}
 while(front.length){const i=front.pop();rank[i]=seq++;
  for(const j of neighbors(i,graph)){if(visited.has(j))continue;visited.add(j);parent[j]=i;cells[j].surface=Math.max(cells[j].h,cells[i].surface);front.push(j)}}
 if(visited.size!==cells.length)throw Error('Every drainage component requires an explicit outlet');
 for(const c of cells){c.depth=c.surface-c.h;c.lake=c.depth>0;
  const allowed=neighbors(c.id,graph).filter(j=>rank[j]<rank[c.id]&&cells[j].surface<=c.surface);
  allowed.sort((a,b)=>cells[a].surface-cells[b].surface||cells[a].h-cells[b].h||a-b);
  c.down=sinks.has(c.id)?-1:(c.lake?parent[c.id]:(allowed[0]??parent[c.id]));c.hydroRank=rank[c.id];}
 // Drainage ordering uses the escape rank, not raw elevation; lake spill can cross a higher bed.
 for(const c of [...cells].sort((a,b)=>b.hydroRank-a.hydroRank))if(c.down>=0)cells[c.down].flow+=c.flow;
 return cells;
}
function makeWorld(seed,configuration=null){const r=rng(seed),hillX=r()*3,hillY=r()*2;let cells=Array.from({length:COUNT},(_,i)=>{let y=Math.floor(i/N),x=i%N;const hill=terrainHill(x,y,hillX,hillY);const raw=terrainHeight(y,hill,r());return {id:i,x,y,h:Math.max(1,raw),rain:terrainRain(r()),down:null,flow:0}});
 if(configuration!==null){
  const graph=geographicGraph(configuration.adjacency),regions=configuration.regions;
  if(!Array.isArray(regions)||regions.length!==graph.length||regions.some(c=>!c||!Number.isFinite(c.x)||!Number.isFinite(c.y)||!Number.isFinite(c.h)||c.h<=0||!Number.isFinite(c.rain)||c.rain<0||!Object.hasOwn(BIOMES,c.biomeId)))throw Error('Invalid configured regions');
  const {capital,port,outlets}=configuration;
  if(!Number.isInteger(capital)||!regions[capital]||!Number.isInteger(port)||!regions[port]||capital===port||!Array.isArray(outlets)||!outlets.includes(port))throw Error('Invalid configured seats/outlets');
  cells=regions.map((c,id)=>({id,x:c.x,y:c.y,h:c.h,rain:c.rain,biomeId:c.biomeId,down:null,flow:0}));
  configuration={adjacency:graph,regions:regions.map(c=>({x:c.x,y:c.y,h:c.h,rain:c.rain,biomeId:c.biomeId})),capital,port,outlets:[...outlets]};
 }
 // Priority-Flood: preserve raw terrain; compute distinct spill surface and escape tree.
 hydrology(cells,configuration?.adjacency,configuration?.outlets);const candidates=cells.filter(c=>c.y>0&&c.y<N-1&&!c.lake);const capital=configuration?configuration.capital:(candidates[Math.floor(r()*candidates.length)]||cells[5]).id,port=configuration?configuration.port:12+Math.floor(r()*4);for(const c of cells){if(configuration){c.ownerId='civilization.0';c.settlementRole=c.id===capital?'capital':c.id===port?'port':null;}else initializeIdentity(c,capital,port,r,seed);const profile=physicalProfile(c);c.fertility=profile.fertility;c.minerals=profile.minerals;c.access=profile.access;c.pop=profile.pop??(c.biomeId==='mountain'?WORLD_RULES.mountainPopulation:WORLD_RULES.basePopulation+Math.floor(r()*WORLD_RULES.populationVariation));c.initialPop=c.pop;c.health=100;c.housing=0;c.reserveHousing=Math.round(c.pop*WORLD_RULES.housingMultiplier);c.stress=0;c.bCarry=0;c.dCarry=0;c.births=0;c.deaths=0;c.risk=0;c.capacity=0;c.support=1;c.scarcity=0;c.lakeVolume=c.lake?Math.max(1,c.depth/WORLD_RULES.lakeDepthDivisor)*WORLD_RULES.lakeInitialFill:0;c.lakeCapacity=c.lake?Math.max(1,c.depth/WORLD_RULES.lakeDepthDivisor):0;c.discharge=c.flow;c.food=WORLD_RULES.initialFood;c.goods=WORLD_RULES.initialGoods;c.poll=0;c.industry=0;c.farm=0;c.filter=0;c.water=0;c.need=0;c.value=0;c.lastDelta=0;c.foodDelta=0;c.goodsDelta=0;c.waterDelta=0;c.pollDelta=0;c.healthDelta=0;}
 const edges=[];for(const c of cells)for(const j of neighbors(c.id,configuration?.adjacency))if(j>c.id){const e={a:c.id,b:j,id:key(c.id,j),cost:roadTerrainCost(c.h,cells[j].h),active:r()<EVENT_RULES.initialRoadChance};edges.push(e)}// capital and port each get a road, while one remote non-market is deliberately isolated
 for(const i of [capital,port]){const e=edges.find(e=>e.a===i||e.b===i);if(e)e.active=true}const isolated=cells.find(c=>c.y===0&&c.id!==capital&&c.id!==port)?.id;for(const e of edges)if(e.a===isolated||e.b===isolated)e.active=false;
 const s={...(configuration?{geography:configuration.adjacency,geographyConfiguration:configuration}:{}),seed,turn:0,funds:WORLD_RULES.initialFunds,deaths:0,cells,edges,queue:[],events:[],trades:[],initialPop:cells.reduce((a,c)=>a+c.pop,0),history:[],orders:[],spent:0,capital,port,births:0,collapseStreak:0};for(const c of cells){c.water=water(c);c.need=need(c);c.capacity=Math.min(c.reserveHousing,c.water*DEMOGRAPHY.residentsPerEssentialUnit,c.fertility/PRODUCTION_FACTORS.fertilityDivisor*DEMOGRAPHY.residentsPerEssentialUnit);c.value=value(c,s)}s.history=[snapshot(s)];return s}

// Tipo 1: una cuenca con rebosadero y una vertiente directa al mar.
function islandGeography(seed){
 const random=rng(seed),size=6;
 const outlets=[],interior=[];
 // Orient the authored basin and ridge together, so all their drainage connections survive.
 const flipEast=Boolean(seed&1),flipSouth=Boolean(seed&2),transpose=Boolean(seed&4);
 const relief=new Map([
  ['2:2',55],['2:3',111],['2:4',85],
  ['1:2',155],['2:1',153],['3:2',178],['3:1',145],
  ['3:3',163],['4:2',151],['4:3',68]
 ]);
 const regions=Array.from({length:size*size},(_,id)=>{
  const x=id%size,y=Math.floor(id/size);
  const inland=Math.min(x,y,size-1-x,size-1-y);
  const east=flipEast?size-1-x:x,north=flipSouth?size-1-y:y;
  const u=transpose?north:east,v=transpose?east:north;
  const coast=inland===0,basin=u===2&&v===2;
  if(coast)outlets.push(id);else if(!basin)interior.push(id);
  const base=coast?20:inland===1?82:156;
  const h=relief.get(u+':'+v)??base+Math.floor(random()*24);
  return {x,y,h,rain:terrainRain(random()),
   biomeId:coast?'coast':basin?'valley':h>=148?'mountain':'forest'};
 });
 return {adjacency:rectangularGraph(size,size),regions,outlets,
  capital:interior[Math.floor(random()*interior.length)],port:outlets[Math.floor(random()*outlets.length)]};
}
