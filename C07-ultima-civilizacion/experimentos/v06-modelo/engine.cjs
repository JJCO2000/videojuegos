'use strict';
// Experimental model, not a balanced game. All quantities are fictional design parameters.
const regions=[{"id":"S","name":"Sierra","terrain":"montaña","water":14,"food":2,"pop":60,"river":true},{"id":"V","name":"Valle","terrain":"vega","water":13,"food":11,"pop":100,"river":true},{"id":"C","name":"Capital","terrain":"urbano","water":17,"food":4,"pop":140,"river":true},{"id":"P","name":"Puerto","terrain":"costa","water":9,"food":4,"pop":70,"river":true},{"id":"B","name":"Bosque","terrain":"forestal","water":10,"food":5,"pop":50,"river":false},{"id":"L","name":"Llanura","terrain":"secano","water":9,"food":8,"pop":60,"river":false}];
const river=[["S","V"],["V","C"],["C","P"]];
const roads=[["S","V"],["V","C"],["C","P"],["B","V"],["L","C"],["L","P"]];
const costs={"wait":0,"industry":12,"farm":9,"filter":10,"road":8,"close":0};
function initial(){return {turn:0,funds:36,deaths:0,roads:["V-C","C-P"],cells:Object.fromEntries(regions.map(r=>[r.id,{pop:r.pop,food:10,health:100,pollution:0,industry:0,farm:0,filter:0}])),last:[]}}

function advance(state,action={type:"wait"}) {
  const s=JSON.parse(JSON.stringify(state)), prev=state.cells, type=action.type;
  if(s.turn>=20||Object.values(s.cells).reduce((a,c)=>a+c.pop,0)===0)throw Error("Partida terminada");
  if(!Object.hasOwn(costs,type)||s.funds<costs[type])throw Error("Acción inválida o fondos insuficientes");
  const id=action.region, c=s.cells[id];
  if(type==="road"){const key=action.edge;if(!roads.some(e=>e.join("-")===key)||s.roads.includes(key))throw Error("Ruta inválida");s.roads.push(key)}
  else if(type!=="wait"){
    if(!c)throw Error("Región inválida");
    if(type==="close"){if(!c.industry)throw Error("Sin industria");c.industry--}
    else{if(c[type]>=2)throw Error("Capacidad agotada");c[type]++}
  }
  s.funds-=costs[type];s.last=[];s.turn++;
  const water={},need={};let revenue=0,trade=0;
  for(const r of regions){
    const a=s.cells[r.id];let incoming=0;
    for(const [from,to] of river)if(to===r.id)incoming+=prev[from].pollution*.5;
    a.pollution=Math.min(100,Math.max(0,prev[r.id].pollution*.50+a.industry*35+incoming-a.filter*35));
    // The river is directional; local water quality and quantity affect both residents and output.
    water[r.id]=Math.max(0,r.water*(1-a.pollution/100)+a.filter*3);
    need[r.id]=Math.ceil(a.pop/10);
    const ratio=Math.min(1,water[r.id]/Math.max(1,need[r.id]));
    a.food+=Math.floor((r.food+a.farm*6)*ratio);
    revenue+=a.industry*6*ratio;
  }
  for(const e of roads){const key=e.join("-");if(!s.roads.includes(key))continue;
    for(const [from,to] of [e,[e[1],e[0]]]){
      const a=s.cells[from],b=s.cells[to],n=Math.min(8,Math.max(0,a.food-need[from]-2),Math.max(0,need[to]-b.food));
      if(n>0){a.food-=n;b.food+=n;trade+=n;s.last.push({kind:"trade",from,to,food:n})}
    }
  }
  for(const r of regions){const a=s.cells[r.id],n=need[r.id];const shortFood=Math.max(0,n-a.food),shortWater=Math.max(0,n-water[r.id]);a.food=Math.max(0,a.food-n);
    const damage=Math.ceil(shortFood*3+shortWater*2+a.pollution*.08);
    a.health=Math.max(0,Math.min(100,a.health+(damage===0?4:-damage)));
    const dead=a.health<60&&a.pop>0?Math.min(a.pop,Math.ceil((60-a.health)/10)):0;
    a.pop-=dead;s.deaths+=dead;
    if(shortFood||shortWater||dead)s.last.push({kind:"crisis",region:r.id,foodShort:shortFood,waterShort:Math.round(shortWater*10)/10,dead});
  }
  s.funds=Math.round((s.funds+4+revenue+trade*.25)*100)/100;
  return s
}

function selfTest(){const checks=[];const ok=(name,x)=>{checks.push({name,pass:Boolean(x)});if(!x)throw Error(name)};
 const a=initial(),b=advance(a,{type:"industry",region:"S"}),c=advance(b),d=advance(c),e=advance(d);
 ok("estado inicial inmutable",a.turn===0&&a.cells.S.industry===0);
 ok("industria persistente y fondos recurrentes",b.cells.S.industry===1&&c.cells.S.industry===1&&c.funds>b.funds+4);
 ok("descarga local",b.cells.S.pollution===35&&b.cells.V.pollution===0);
 ok("retardo a valle",c.cells.V.pollution>0&&c.cells.C.pollution===0);
 ok("retardo a capital",d.cells.C.pollution>0&&d.cells.P.pollution===0);
 ok("retardo a puerto",e.cells.P.pollution>0);
 ok("bosque y llanura sin contaminación fluvial",e.cells.B.pollution===0&&e.cells.L.pollution===0);
 const up=advance(initial(),{type:"industry",region:"P"});ok("sin propagación aguas arriba",advance(up).cells.C.pollution===0);
 const clean=advance(b,{type:"filter",region:"S"});ok("tratamiento reduce contaminación",clean.cells.S.pollution<c.cells.S.pollution);
 const closed=advance(b,{type:"close",region:"S"});ok("cierre reduce descarga",closed.cells.S.pollution<c.cells.S.pollution);
 const t=initial();t.cells.C.food=0;t.cells.V.food=40;const connected=advance(t);t.roads=t.roads.filter(x=>x!=="V-C");const isolated=advance(t);ok("comercio real depende de carretera",connected.last.some(x=>x.kind==="trade"&&x.from==="V"&&x.to==="C")&&!isolated.last.some(x=>x.kind==="trade"&&x.from==="V"&&x.to==="C"));
 ok("conservación de transferencia",connected.last.filter(x=>x.kind==="trade").every(x=>x.food>0&&x.food<=8));
 const built=advance(initial(),{type:"road",edge:"B-V"});ok("carretera permanente",built.roads.includes("B-V"));
 let bad=false;try{advance(initial(),{type:"road",edge:"S-P"})}catch{bad=true}ok("ruta inexistente rechazada",bad);
 let crisis=initial();crisis.cells.C.food=0;crisis.cells.C.health=40;crisis.roads=[];const affected=advance(crisis);ok("escasez genera pérdida de población",affected.cells.C.pop<140&&affected.deaths>0);
 ok("determinismo",JSON.stringify(advance(initial()))===JSON.stringify(advance(initial())));
 const normal=Array.from({length:20}).reduce(s=>advance(s),initial());ok("20 turnos y rangos",normal.turn===20&&Object.values(normal.cells).every(c=>c.food>=0&&c.pop>=0&&c.health>=0&&c.health<=100&&c.pollution>=0&&c.pollution<=100));
 let terminal=false;try{advance(normal)}catch{terminal=true}ok("no avanza después del turno 20",terminal);
 return {checks,example:[b,c,d,e].map(s=>({turn:s.turn,pollution:regions.map(r=>s.cells[r.id].pollution),deaths:s.deaths,funds:s.funds})),baseline:{turn:normal.turn,deaths:normal.deaths,pop:Object.values(normal.cells).reduce((a,c)=>a+c.pop,0),funds:normal.funds}}
}
if(typeof module!=='undefined'){module.exports={regions,river,roads,costs,initial,advance,selfTest};if(require.main===module)console.log(JSON.stringify(selfTest(),null,2));}
