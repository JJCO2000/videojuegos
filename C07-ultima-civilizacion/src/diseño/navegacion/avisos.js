const NOTICE_RULES=Object.freeze({shortageCooldown:4});

const islandNotices={
 seed:null,turn:-1,lastShortage:-Infinity,incidents:new Map()
};

function refreshIslandNotices(state){
 if(!state||state.mapType!=='island-1')return;
 const tracker=islandNotices;
 const panel=$('importantNotice');
 if(state.seed!==tracker.seed||state.turn<tracker.turn){
  tracker.seed=state.seed;
  tracker.turn=-1;
  tracker.lastShortage=-Infinity;
  tracker.incidents.clear();
  panel.hidden=true;
 }
 if(state.turn===tracker.turn)return;
 tracker.turn=state.turn;
 if(state.turn===0)return;
 const cells=state.cells.filter(c=>!c.hiddenByFog&&c.pop>0&&c.ownerId===state.controlledOwnerId);
 const voyage=state.naval?.voyage,battle=state.naval?.lastBattle;
 const hazards=cells.flatMap(c=>(c.eventMarkers??[]).filter(e=>e.start===state.turn&&['flood','drought'].includes(e.definitionId??e.id)).map(e=>[c,e]));
 let message='';
 if(battle?.turn===state.turn)message=battle.conquered?'La región '+(battle.target+1)+' cayó.':'Rechazaste el desembarco.';
 else if(voyage?.departure===state.turn)message='Un barco rival se acerca a la región '+(voyage.target+1)+'.';
 else if(hazards.length){
  const [region,event]=hazards[0];
  message=(IDENTITY_CARDS[event.visualId]?.name??'Alerta climática')+' en '+region.type+' '+(region.id+1)+'.';
 }else if(state.turn-tracker.lastShortage>=NOTICE_RULES.shortageCooldown){
  const water=cells.filter(c=>c.diagnostic?.waterShort>0);
  const food=cells.filter(c=>c.diagnostic?.foodShort>0);
  if(water.length)message='Falta agua en '+water.length+' regiones. Tratamiento ayuda si hay contaminación.';
  else if(food.length)message='Falta alimento en '+food.length+' regiones. Las comunidades pueden iniciar granjas si tienen agua y trabajadores.';
  if(message)tracker.lastShortage=state.turn;
 }
 if(message){
  $('importantNoticeText').textContent=message;
  panel.hidden=false;
 }
}

function incidentNumber(key){
 const numbers=islandNotices.incidents;
 if(!numbers.has(key))numbers.set(key,numbers.size+1);
 return numbers.get(key);
}
