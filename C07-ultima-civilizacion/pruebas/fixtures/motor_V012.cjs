'use strict';
// TinyQueue v3.0.0, https://github.com/mourner/tinyqueue/blob/v3.0.0/index.js
// Adaptation: only ES module export removed for offline HTML.
/* ISC License
Copyright (c) 2017, Vladimir Agafonkin

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE. */
class TinyQueue {
    constructor(data = [], compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {
        this.data = data;
        this.length = this.data.length;
        this.compare = compare;

        if (this.length > 0) {
            for (let i = (this.length >> 1) - 1; i >= 0; i--) this._down(i);
        }
    }

    push(item) {
        this.data.push(item);
        this._up(this.length++);
    }

    pop() {
        if (this.length === 0) return undefined;

        const top = this.data[0];
        const bottom = this.data.pop();

        if (--this.length > 0) {
            this.data[0] = bottom;
            this._down(0);
        }

        return top;
    }

    peek() {
        return this.data[0];
    }

    _up(pos) {
        const {data, compare} = this;
        const item = data[pos];

        while (pos > 0) {
            const parent = (pos - 1) >> 1;
            const current = data[parent];
            if (compare(item, current) >= 0) break;
            data[pos] = current;
            pos = parent;
        }

        data[pos] = item;
    }

    _down(pos) {
        const {data, compare} = this;
        const halfLength = this.length >> 1;
        const item = data[pos];

        while (pos < halfLength) {
            let bestChild = (pos << 1) + 1; // initially it is the left child
            const right = bestChild + 1;

            if (right < this.length && compare(data[right], data[bestChild]) < 0) {
                bestChild = right;
            }
            if (compare(data[bestChild], item) >= 0) break;

            data[pos] = data[bestChild];
            pos = bestChild;
        }

        data[pos] = item;
    }
}


const N=4,COUNT=N*N,MAX=1000;const B={industry:{name:'Industria',description:'Genera fondos y bienes si hay trabajadores y agua; emite contaminación.',cost:20,time:3},farm:{name:'Granja',description:'Produce alimento; necesita agua, trabajadores e infraestructura.',cost:14,time:2},filter:{name:'Tratamiento',description:'Reduce contaminación y aumenta agua potable; requiere trabajadores.',cost:16,time:2},road:{name:'Carretera',description:'Conecta con un vecino y permite intercambiar excedentes; no crea recursos.',cost:12,time:2},housing:{name:'Viviendas',description:'Amplía capacidad residencial; no genera agua ni alimento.',cost:18,time:2}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>Math.round(x*10)/10,clone=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function neighbors(i){let x=i%N,y=Math.floor(i/N);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
function key(a,b){return [Math.min(a,b),Math.max(a,b)].join('-')}

// SSOT: game parameters; UI reads definitions in snapshots, never reimplements rules.
const RULES=Object.freeze({version:'0.12',wear:.006,conflictWear:.012,floodWear:.06,repairCost:10,repairGain:.48,floodEvery:23,floodDuration:3,floodFactor:2.6,floodThreshold:1.35,wasteLeak:.18,wasteRetention:.60,rarityWeights:{common:8,uncommon:3,rare:1},droughtStart:24,droughtEvery:16,droughtDuration:5,droughtFactor:.43,warning:3,unrestRate:.14,unrestDecay:.82,unrestThreshold:.60,flightThreshold:.42,flightRate:.15,reliefCost:12,reliefEffect:.34,scienceCost:2,scienceRate:1,tech:{irrigation:{name:'Riego eficiente',cost:12,rarity:'common',prereq:null,effect:'Granjas +45% de producción potencial'},purification:{name:'Potabilización avanzada',cost:18,rarity:'uncommon',prereq:null,effect:'Tratamiento +50% de eliminación'},logistics:{name:'Logística regional',cost:24,rarity:'common',prereq:'irrigation',effect:'Capacidad de transporte +50%'},circular:{name:'Industria circular',cost:26,rarity:'rare',prereq:null,effect:'Emisiones industriales −40%'},storage:{name:'Almacenamiento',cost:14,rarity:'common',prereq:null,effect:'Reservas de alimento +50%'},resilience:{name:'Ingeniería resiliente',cost:20,rarity:'uncommon',prereq:null,effect:'Daños de infraestructura −35%'}}});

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
 const edges=[];for(const c of cells)for(const j of neighbors(c.id))if(j>c.id){const e={a:c.id,b:j,id:key(c.id,j),cost:round(1+Math.abs(c.h-cells[j].h)/180),active:r()<.46};edges.push(e)}// capital and port each get a road, while one remote non-market is deliberately isolated
 for(const i of [capital,port]){const e=edges.find(e=>e.a===i||e.b===i);if(e)e.active=true}const isolated=cells.find(c=>c.y===0&&c.id!==capital&&c.id!==port).id;for(const e of edges)if(e.a===isolated||e.b===isolated)e.active=false;
 const s={seed,turn:0,funds:110,deaths:0,cells,edges,queue:[],events:[],trades:[],initialPop:cells.reduce((a,c)=>a+c.pop,0),history:[],orders:[],spent:0,capital,port,births:0,collapseStreak:0};for(const c of cells){c.water=water(c);c.need=need(c);c.capacity=Math.min(c.reserveHousing,c.water*12,c.fertility/17*12);c.value=value(c,s)}s.history=[snapshot(s)];return s}

function need(c){return Math.ceil(c.pop/12)}function water(c){return round((5+(c.discharge??c.flow)*.75+(c.lake?Math.min(5,c.lakeVolume):0))*(1-qualityLoss(c))*(.30+.70*condition(c)) + c.filter*8*staffed(c)*condition(c))}function qualityLoss(c){return clamp(c.poll/((c.discharge??c.flow)*2.8+(c.lakeVolume||0)*2+8),0,.95)}function market(c){return c.pop/2+(c.type==='Capital'?90:c.type==='Puerto'?70:0)+.4*(c.value||0)}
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
function demand(c,resource){return resource==='food'?need(c):Math.ceil(c.pop/45)}
function tradeScore(c,deficit,d,res='food'){return Number.isFinite(d)&&deficit>0?market(c)*Math.min(1,deficit/Math.max(1,demand(c,res)))/Math.pow(1+d,1.5):0}
function quote(s,from,resource='food',cap=null){const {d,p}=paths(s,from,cap);return s.cells.filter(c=>c.id!==from).map(c=>({id:c.id,distance:d[c.id],deficit:Math.max(0,demand(c,resource)-c[resource]),score:tradeScore(c,Math.max(0,demand(c,resource)-c[resource]),d[c.id],resource),path:route(p,c.id)})).sort((a,b)=>b.score-a.score||a.id-b.id)}

function project(s,type,id){const b=B[type];if(!b)throw Error('Proyecto desconocido');const c=s.cells[id],e=s.edges.find(e=>e.id===id);const multiplier=type==='road'?(e?e.cost:1):1+Math.max(0,(c?.h||0)-180)/1200;return {cost:Math.ceil(b.cost*multiplier),time:b.time+(type==='road'&&multiplier>2.2?1:0)};}
function order(s,type,id){if(s.turn>=MAX||s.cells.every(c=>c.pop===0))throw Error('Partida terminada');if(!B[type])throw Error('Proyecto desconocido');let c=s.cells[id],e=s.edges.find(e=>e.id===id);if(type==='road'){if(!e||e.active||s.queue.some(q=>q.type==='road'&&q.id===id))throw Error('Carretera no disponible')}else{if(!c||c.pop===0||c[type]>=2||s.queue.some(q=>q.type===type&&q.id===id))throw Error('Proyecto no disponible')};const b={...B[type],...project(s,type,id)};if(s.funds<b.cost)throw Error('Fondos insuficientes');s.funds=round(s.funds-b.cost);s.spent=1;s.queue.push({type,id,left:b.time,total:b.time});s.orders.push({turn:s.turn+1,type,id,cost:b.cost});s.events.unshift({text:`${b.name}: obra iniciada (${b.time} ciclos).`,kind:'build'});return s}
function close(s,id){if(s.turn>=MAX||s.cells.every(c=>c.pop===0))throw Error('Partida terminada');if(!s.cells[id]?.industry)throw Error('No disponible');s.cells[id].industry--;s.spent=1;s.orders.push({turn:s.turn+1,type:"close",id,cost:0});s.events.unshift({text:`Industria cerrada en ${label(s.cells[id])}.`,kind:'build'})}

function staffed(c){return c.pop>0?Math.min(1,c.pop/Math.max(1,c.initialPop*.5)):0}
function condition(c){return c.condition??1}
function repair(s,id){const c=s.cells[id];if(!c?.pop||condition(c)>=.995||s.funds<RULES.repairCost)throw Error('Reparación: requiere habitantes, desgaste y fondos');s.funds=round(s.funds-RULES.repairCost);c.condition=clamp(c.condition+RULES.repairGain,0,1);s.orders.push({turn:s.turn+1,type:'repair',id,cost:RULES.repairCost});s.events.unshift({kind:'build',id,text:label(c)+': infraestructura reparada.'})}
function infrastructure(s){for(const c of s.cells){const old=condition(c);const damage=Math.min(1,s.turn/40)*(RULES.wear*(.55+.45*(c.scarcity||0))+RULES.conflictWear*(c.conflict?1:0)+RULES.floodWear*(c.flood||0))*(s.tech.resilience?.65:1);c.condition=clamp(old-damage,0,1);if(c.pop&&old>=.35&&c.condition<.35)s.events.push({kind:'warning',id:c.id,text:label(c)+': infraestructura deteriorada; baja la capacidad de producir y abastecer agua.'});}}

function label(c){return c.type+' '+(c.id+1)}function snapshot(s){return {turn:s.turn,pop:s.cells.reduce((a,c)=>a+c.pop,0),funds:s.funds,deaths:s.deaths,births:s.births,food:s.cells.reduce((a,c)=>a+c.food,0),water:round(s.cells.reduce((a,c)=>a+c.water,0)),goods:s.cells.reduce((a,c)=>a+c.goods,0),cells:s.cells.map(c=>({id:c.id,pop:c.pop,health:c.health,poll:c.poll,food:c.food,goods:c.goods,water:c.water,value:c.value,industry:c.industry,farm:c.farm,filter:c.filter,housing:c.housing,stress:c.stress,risk:c.risk,capacity:c.capacity,discharge:c.discharge,lakeVolume:c.lakeVolume,births:c.births,deaths:c.deaths})),roads:s.edges.filter(e=>e.active).map(e=>e.id),events:clone(s.events),trades:clone(s.trades),queue:clone(s.queue)}}
const MORT=0.10,CHRONIC=0.07,TOX=0.34,BR=0.075;
function baseTick(s){if(s.turn>=MAX||s.cells.every(c=>c.pop===0))throw Error('Partida terminada');let prev=s.cells.map(c=>({...c})),oldFunds=s.funds;const ev=[],tr=[],cap=Object.fromEntries(s.edges.map(e=>[e.id,s.tech?.logistics?12:8]));s.turn++;s.spent=0;
 // Mass balance: old stock loses 10% by decay, 50% advects one edge, 40% retained. Ocean absorbs exports; treatment removes mass. Newly emitted stock moves next cycle.
 const incoming=Array(COUNT).fill(0);let exported=0,decayed=0,removed=0,emitted=0;for(const c of prev){const fraction=c.lake?Math.min(.5,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*.5):.5;const moving=fraction*c.poll;decayed+=.1*c.poll;if(c.down>=0)incoming[c.down]+=moving;else exported+=moving}let income=0;
 // Per-cycle water budget; single-cell reservoirs, not a full basin merge solver.
 const inflow=Array(COUNT).fill(0);let rainTotal=0,evap=0,sea=0,storedBefore=prev.reduce((a,c)=>a+c.lakeVolume,0);
 for(const c of [...s.cells].sort((a,b)=>b.hydroRank-a.hydroRank)){const rain=c.rain*(s.weatherFactor??1)*(.72+.56*rng((s.seed^Math.imul(s.turn,2654435761)^Math.imul(c.id+1,1597334677))>>>0)());rainTotal+=rain;let q=rain+inflow[c.id];if(c.lake){let v=c.lakeVolume+q,e=Math.min(v,.22*Math.sqrt(c.lakeCapacity));evap+=e;v-=e;q=Math.max(0,v-c.lakeCapacity);c.lakeVolume=v-q;}c.discharge=q;c.flood=s.floodWeather?clamp((q/Math.max(1,c.flow)-RULES.floodThreshold)/2,0,1):0;if(c.flood>.15)ev.push({kind:'flood',id:c.id,text:`${label(c)}: inundación; producción y obras existentes expuestas.`});if(c.down>=0)inflow[c.down]+=q;else sea+=q;}
 s.waterBalance={before:storedBefore,rain:rainTotal,evap,sea,after:s.cells.reduce((a,c)=>a+c.lakeVolume,0)};
 for(const c of prev){if(c.down>=0&&c.poll>=2&&prev[c.down].poll<1)ev.push({kind:'warning',text:`${label(c)} → ${label(prev[c.down])}: llega contaminación desde aguas arriba.`})}
 for(const c of s.cells){const activeEmission=c.industry*24*staffed(c)*condition(c)*(s.tech?.circular?.6:1),leak=(c.waste||0)*RULES.wasteLeak; c.waste=(c.waste||0)*RULES.wasteRetention+activeEmission*.35;const emission=activeEmission+leak;emitted+=emission;c.emission=emission;const fraction=c.lake?Math.min(.5,(prev[c.id].discharge||0)/Math.max(1,prev[c.id].lakeVolume+prev[c.id].discharge)*.5):.5;const raw=(.9-fraction)*prev[c.id].poll+incoming[c.id]+emission,rem=Math.min(raw,c.filter*22*staffed(c)*condition(c)*(s.tech?.purification?1.5:1));removed+=rem;c.poll=raw-rem;c.water=water(c);c.need=need(c);const ratio=Math.min(1,c.water/Math.max(1,c.need)),work=c.pop>0?Math.min(1,c.pop/Math.max(1,c.initialPop*.5))*(1-.35*c.stress)*(1-.45*(c.conflict?1:0))*condition(c)*(1-.65*c.flood):0;c.work=work;c.production=(c.fertility/17+c.farm*16*(s.tech?.irrigation?1.45:1))*ratio*work;c.food+=c.production;c.goods+=Math.floor(c.industry*(4+c.minerals/25)*ratio*work);income+=(c.industry*2+c.pop/350)*ratio*work;}
 for(const res of ['food','goods'])for(const a of s.cells){let surplus=Math.max(0,a[res]-demand(a,res)-2);while(surplus>0){const q=quote(s,a.id,res,cap).find(q=>q.score>0&&q.path.length);if(!q)break;const amount=Math.min(surplus,q.deficit,...q.path.map(id=>cap[id]));if(amount<=0)break;const b=s.cells[q.id];a[res]-=amount;b[res]+=amount;surplus-=amount;for(const id of q.path)cap[id]-=amount;income+=amount*.35;tr.push({from:a.id,to:b.id,resource:res,amount,cost:q.distance,path:q.path,score:round(q.score)})}}
 for(const c of s.cells){const f=demand(c,'food'),g=demand(c,'goods'),old=c.pop,fs=old?clamp(c.food/Math.max(1,f),0,1):1,ws=old?clamp(c.water/Math.max(1,c.need),0,1):1;
 const housing=c.reserveHousing+c.housing*85;const deficit=Math.max(1-fs,1-ws);const crowd=old?clamp(1-housing/old,0,1):0;const poison=qualityLoss(c);
 c.support=Math.min(fs,ws);c.diagnostic={foodAvailable:round(c.food),foodNeed:f,waterAvailable:c.water,waterNeed:c.need,foodShort:round(Math.max(0,f-c.food)),waterShort:round(Math.max(0,c.need-c.water)),poison:round(poison*100),flood:round(c.flood*100),work:round(c.work*100),condition:round(condition(c)*100),emission:round(c.emission),inflows:prev.filter(x=>x.down===c.id&&x.poll>0).map(x=>({id:x.id,poll:round(x.poll)})),imports:round(tr.filter(t=>t.to===c.id&&t.resource==='food').reduce((a,t)=>a+t.amount,0)),production:round(c.production)};c.scarcity=deficit;c.stress=clamp(.70*c.stress+.30*deficit+.10*poison,0,1);c.capacity=Math.max(0,Math.min(housing,12*c.water,12*Math.max(0,c.production+tr.filter(t=>t.resource==='food').reduce((a,t)=>a+(t.to===c.id?t.amount:t.from===c.id?-t.amount:0),0))));
 const hazard=clamp(.003+MORT*deficit+CHRONIC*c.stress+TOX*poison**2+.06*crowd+Math.max(0,c.stress-.70)*1.5,0,1);
 c.diagnostic.riskParts={base:.003,scarcity:MORT*deficit,chronic:CHRONIC*c.stress,pollution:TOX*poison**2,crowd:.06*crowd,critical:Math.max(0,c.stress-.70)*1.5};const birthRate=BR*fs*ws*Math.max(0,1-.9*poison)*(1-c.stress)*Math.max(0,1-old/(Math.max(1,housing)*2));
 let expectedD=old*hazard+c.dCarry,dead=Math.min(old,Math.floor(expectedD+1e-9));c.dCarry=dead===old?0:expectedD-dead;
 let expectedB=old*birthRate+c.bCarry,born=old-dead>0?Math.floor(expectedB):0;c.bCarry=old-dead>0?expectedB-born:0;
 c.diagnostic.dead=dead;c.diagnostic.born=born;c.pop=old-dead+born;c.births+=born;c.deaths+=dead;s.births+=born;s.deaths+=dead;c.risk=hazard;c.health=round(100*(1-c.stress));
 c.food=Math.min(s.tech?.storage?120:80,Math.max(0,c.food-f));c.goods=Math.min(40,Math.max(0,c.goods-g));
 if(dead||born||deficit>.2)ev.push({kind:dead?'danger':'warning',id:c.id,dead,born,deficit,text:`${label(c)}: ${dead?'−'+dead+' habitantes · ':''}${born?'+'+born+' nacimientos · ':''}carencia ${Math.round(deficit*100)}%`});
 c.lastDelta=c.pop-prev[c.id].pop;c.foodDelta=round(c.food-prev[c.id].food);c.goodsDelta=round(c.goods-prev[c.id].goods);c.waterDelta=round(c.water-prev[c.id].water);c.pollDelta=round(c.poll-prev[c.id].poll);c.healthDelta=round(c.health-prev[c.id].health);}
 s.funds=round(s.funds+income);s.trades=tr;for(const q of s.queue){q.left--;if(q.left===0){if(q.type==='road')s.edges.find(e=>e.id===q.id).active=true;else if(s.cells[q.id].pop===0){ev.push({kind:'warning',id:q.id,text:'Obra abandonada: ya no hay trabajadores.'});continue;}else s.cells[q.id][q.type]++;ev.push({kind:'build',text:B[q.type].name+' terminada. Operará desde el siguiente ciclo.'})}}s.queue=s.queue.filter(q=>q.left>0);for(const c of s.cells)c.value=value(c,s);s.events=ev;s.mass={before:prev.reduce((a,c)=>a+c.poll,0),after:s.cells.reduce((a,c)=>a+c.poll,0),emitted,removed,decayed,exported};s.income=round(s.funds-oldFunds);return s}

function socialInit(s){s.tech={};s.science=0;s.research=null;s.displaced=0;s.moved=0;s.conflicts=0;s.weatherFactor=1;s.alerts=[];s.socialEvents=[];for(const c of s.cells){c.unrest=0;c.conflict=false;c.lastMoved=0;c.condition=1;c.waste=0;c.flood=0;c.diagnostic=null;}s.eventLog=[];s.offers=[];drawResearch(s);return s}
function climate(s){let first=RULES.droughtStart+(s.seed%5),next=s.turn+1,offset=next-first,phase=offset>=0?offset%RULES.droughtEvery:-1;s.weatherFactor=phase>=0&&phase<RULES.droughtDuration?RULES.droughtFactor:1;let until=offset<0?-offset:(RULES.droughtEvery-phase)%RULES.droughtEvery;s.alerts=[];if(s.weatherFactor<1)s.alerts.push({kind:'drought',text:'Sequía activa: lluvia reducida',remaining:RULES.droughtDuration-phase});else if(until<=RULES.warning)s.alerts.push({kind:'warning',text:'Sequía prevista: prepara granjas y tratamiento',remaining:until});let fp=(next+((s.seed>>>0)%7))%RULES.floodEvery;s.floodWeather=fp<RULES.floodDuration&&next>20;if(s.floodWeather){s.weatherFactor*=RULES.floodFactor;s.alerts.push({kind:'flood',text:'Lluvias intensas: riesgo de desborde',remaining:RULES.floodDuration-fp});}else if(fp>=RULES.floodEvery-3&&next>20)s.alerts.push({kind:'warning',text:'Lluvias intensas previstas: revisa las zonas bajas',remaining:RULES.floodEvery-fp});}
function society(s,previous){let changes=Array(COUNT).fill(0),ev=[];const prior=s.cells.map(c=>({unrest:c.unrest,pop:c.pop,capacity:c.capacity,scarcity:c.scarcity}));for(const c of s.cells){let adj=neighbors(c.id);let contagion=adj.reduce((a,j)=>a+prior[j].unrest,0)/Math.max(1,adj.length);let loss=Math.max(0,previous[c.id]-c.pop)/Math.max(1,previous[c.id]);let crowd=Math.max(0,1-(c.reserveHousing+c.housing*85)/Math.max(1,c.pop));c.unrest=c.pop?clamp(RULES.unrestDecay*c.unrest+RULES.unrestRate*c.scarcity+.10*loss+.08*contagion+.12*crowd-.05*(1-c.scarcity),0,1):0;let was=c.conflict;c.conflict=c.pop>0&&c.unrest>=RULES.unrestThreshold;if(c.conflict&&!was){s.conflicts++;ev.push({kind:'conflict',id:c.id,text:label(c)+': conflicto civil; producción comprometida.'})}if(!c.conflict&&was)ev.push({kind:'recovery',id:c.id,text:label(c)+': termina el conflicto civil.'});c.lastMoved=0}
 // All proposals read the same post-demography snapshot; remaining capacity reserved once.
 const free=s.cells.map(c=>Math.max(0,Math.floor(Math.min(c.reserveHousing+c.housing*85,c.capacity)-c.pop)));const base=s.cells.map(c=>c.pop);for(const c of s.cells){if(!base[c.id])continue;let pressure=Math.max(c.unrest,c.scarcity,base[c.id]<c.initialPop*.22?.65:0);if(pressure<RULES.flightThreshold)continue;let budget=Math.min(base[c.id],Math.floor(base[c.id]*RULES.flightRate*pressure));if(!budget)continue;let dest=neighbors(c.id).filter(j=>free[j]>0&&s.cells[j].unrest<c.unrest+.12&&s.cells[j].scarcity<c.scarcity+.15).sort((a,b)=>{const score=j=>free[j]*(1-s.cells[j].unrest)*(1-s.cells[j].scarcity)/(1+Math.abs(c.h-s.cells[j].h)/180);return score(b)-score(a)||a-b})[0];if(dest===undefined){if(s.turn>20&&c.y===N-1&&pressure>.60){let n=Math.max(1,Math.floor(budget/2));changes[c.id]-=n;s.displaced+=n;ev.push({kind:"migration",id:c.id,amount:n,text:`${n} habitantes abandonaron el mapa desde ${label(c)}.`});}continue;}let n=Math.min(budget,free[dest]);free[dest]-=n;changes[c.id]-=n;changes[dest]+=n;s.moved+=n;ev.push({kind:'migration',id:c.id,to:dest,amount:n,text:`${n} habitantes huyeron de ${label(c)} a ${label(s.cells[dest])}.`})}for(const c of s.cells){c.pop+=changes[c.id];c.lastMoved=changes[c.id];c.lastDelta=c.pop-previous[c.id];if(c.pop===0){c.bCarry=0;c.dCarry=0;}}s.socialEvents=ev;s.events=[...ev,...s.events];}
function relief(s,id){const c=s.cells[id];if(!c?.pop||s.funds<RULES.reliefCost)throw Error('Auxilio no disponible: requiere habitantes y fondos');s.funds=round(s.funds-RULES.reliefCost);c.food=Math.min(80,c.food+18);c.unrest=Math.max(0,c.unrest-RULES.reliefEffect);s.orders.push({turn:s.turn+1,type:'relief',id,cost:RULES.reliefCost});}

function drawResearch(s){const eligible=Object.entries(RULES.tech).filter(([k,t])=>!s.tech[k]&&(!t.prereq||s.tech[t.prereq])).map(([k])=>k);const random=rng((s.seed^Math.imul(Object.keys(s.tech).length+1,2654435761))>>>0);let pool=[...eligible],out=[];const common=pool.filter(k=>RULES.tech[k].rarity==='common');if(common.length){const k=common[Math.floor(random()*common.length)];out.push(k);pool=pool.filter(x=>x!==k)}while(pool.length&&out.length<3){let total=pool.reduce((a,k)=>a+RULES.rarityWeights[RULES.tech[k].rarity],0),r=random()*total,k=pool.find(k=>(r-=RULES.rarityWeights[RULES.tech[k].rarity])<0)||pool.at(-1);out.push(k);pool=pool.filter(x=>x!==k)}s.offers=out;}
function selectResearch(s,k){const t=RULES.tech[k];if(!t||!s.offers.includes(k)||s.tech[k]||(t.prereq&&!s.tech[t.prereq]))throw Error('Tecnología no disponible');if(s.research&&s.research!==k)throw Error('Termina la investigación activa antes de cambiar');s.research=k;s.orders.push({turn:s.turn+1,type:'research',id:k,cost:0})}
function science(s){if(!s.research||s.funds<RULES.scienceCost)return;let healthy=s.cells.reduce((a,c)=>a+c.pop*c.support*(1-c.unrest),0);if(!healthy)return;s.funds=round(s.funds-RULES.scienceCost);s.science+=Math.max(.2,healthy/350)*RULES.scienceRate;let k=s.research,t=RULES.tech[k];if(s.science>=t.cost){s.science-=t.cost;s.tech[k]=true;s.research=null;drawResearch(s);s.events.unshift({kind:'research',text:'Descubrimiento: '+t.name+' · '+t.effect})}}

function diagnose(s,c){const d=c.diagnostic;let out=[];if(!c.pop)return {causes:['Comunidad vacía. Instalaciones sin trabajadores; residuos industriales pueden seguir llegando al río.'],options:c.industry?['Cerrar industria']:[],facts:d};if(!d)return {causes:['Aún no transcurre el primer ciclo.'],options:['Consulta la capacidad y el costo antes de construir.'],facts:null};if(d.foodShort>0)out.push('Faltaron '+d.foodShort+' unidades de alimento (producción '+d.production+', importación '+d.imports+').');if(d.waterShort>0)out.push('Faltaron '+d.waterShort+' unidades de agua potable.');if(d.poison>5)out.push('Contaminación '+d.poison+'%; '+(d.inflows.length?'aporte aguas arriba: '+d.inflows.map(x=>label(s.cells[x.id])).join(', '):'revisa emisiones locales y residuos.'));if(d.flood>0)out.push('Inundación: '+d.flood+'% de intensidad local; redujo producción.');if(d.condition<70)out.push('Infraestructura al '+d.condition+'%: baja el rendimiento.');if(c.conflict)out.push('Conflicto civil: penalización de producción.');if(!out.length)out.push('No hay déficit principal registrado en el último ciclo.');let options=[];if(d.foodShort)options.push('Granja o conectar excedentes; la granja también necesita agua y trabajadores.');if(d.waterShort||d.poison>5)options.push('Tratamiento o cerrar emisiones aguas arriba; el agua tarda en recuperarse.');if(d.condition<70)options.push('Reparar infraestructura.');if(c.conflict)options.push('Auxilio y resolver escasez.');return {causes:out,options,facts:d}}
function forecast(s,id,type){const horizon=5,base=clone({...s,history:[],eventLog:[]}),alt=clone({...s,history:[],eventLog:[]});try{action(alt,type,id)}catch(e){return {error:e.message}}function run(x){for(let i=0;i<horizon&&x.turn<MAX&&x.cells.some(c=>c.pop);i++)cycle(x);let c=x.cells[id];return {pop:c.pop,total:x.cells.reduce((a,z)=>a+z.pop,0),funds:x.funds,food:c.food,water:c.water,poison:round(qualityLoss(c)*100)}}return {id,type,horizon,base:run(base),alternative:run(alt)}}

function milestones(s){const p=s.cells.reduce((a,c)=>a+c.pop,0);return [{name:'Recuperación',value:p,target:s.initialPop,done:p>=s.initialPop&&s.turn>0},{name:'Innovación',value:Object.keys(s.tech).length,target:3,done:Object.keys(s.tech).length===3},{name:'Expansión',value:p,target:Math.ceil(s.initialPop*1.5),done:p>=s.initialPop*1.5}];}

function dialogue(s){let e=s.events.find(e=>['conflict','migration','research','recovery'].includes(e.kind))||s.events.find(e=>e.kind==='danger');if(s.alerts.length)return {kind:'warning',text:s.alerts[0].text+' · '+s.alerts[0].remaining+' ciclos.'};return e?{kind:e.kind,text:e.kind==='conflict'?'¡No tenemos cómo vivir! '+e.text:e.kind==='migration'?'¡Nos vamos! '+e.text:e.text}:{kind:'hope',text:'Tenemos un futuro por construir. Invierte en recursos o ciencia.'};}

function newWorld(seed){return socialInit(makeWorld(seed))}
function cycle(s){let p=s.cells.map(c=>c.pop);climate(s);baseTick(s);society(s,p);infrastructure(s);science(s);for(const c of s.cells)if(c.diagnostic){c.diagnostic.net=c.pop-p[c.id];c.diagnostic.moved=c.lastMoved;c.diagnostic.pop=c.pop;}s.eventLog.push({turn:s.turn,events:clone(s.events),alerts:clone(s.alerts),regions:s.cells.map(c=>({id:c.id,diagnostic:clone(c.diagnostic)}))});s.history.push({...snapshot(s),moved:s.moved,displaced:s.displaced,conflicts:s.conflicts,tech:clone(s.tech),science:s.science});return s}
function action(s,type,id){if(type==='repair')repair(s,id);else if(type==='close')close(s,id);else if(type==='relief')relief(s,id);else if(type==='research')selectResearch(s,id);else if(type==='road'){let candidates=s.edges.filter(e=>!e.active&&(e.a===id||e.b===id)&&!s.queue.some(q=>q.id===e.id));let edge=candidates.sort((a,b)=>a.cost-b.cost||a.id.localeCompare(b.id))[0];if(!edge)throw Error('Sin ruta disponible');order(s,type,edge.id)}else order(s,type,id);}
function view(s){let p=s.cells.reduce((a,c)=>a+c.pop,0);return {seed:s.seed,turn:s.turn,pop:p,initialPop:s.initialPop,funds:s.funds,deaths:s.deaths,births:s.births,moved:s.moved,displaced:s.displaced,conflicts:s.conflicts,cells:s.cells.map(c=>({...c,poison:qualityLoss(c),explanation:diagnose(s,c),quotes:Object.fromEntries(Object.keys(B).filter(k=>k!=='road').map(k=>[k,project(s,k,c.id)]))})),edges:s.edges,trades:s.trades,queue:s.queue,events:s.events.slice(0,12),alerts:s.alerts,voice:dialogue(s),research:s.research,science:s.science,tech:s.tech,definitions:RULES.tech,offers:s.offers,repairCost:RULES.repairCost,regionalHistory:s.eventLog.slice(-30),recentOrders:s.orders.slice(-100),tools:B,reliefCost:RULES.reliefCost,milestones:milestones(s),history:s.history.slice(-100).map(x=>({turn:x.turn,pop:x.pop})),ended:p===0||s.turn>=MAX};}

module.exports={newWorld,cycle,action,view,RULES,qualityLoss,need,project,forecast,baseTick};
