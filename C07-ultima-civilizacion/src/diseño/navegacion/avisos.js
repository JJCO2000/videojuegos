const islandNotices={
 seed:null,turn:-1,inhabited:new Set(),incidents:new Map()
};

function refreshIslandNotices(state){
 if(!state||state.mapType!=='island-1')return;
 const tracker=islandNotices;
 const panel=$('importantNotice');
 if(state.seed!==tracker.seed||state.turn<tracker.turn){
  tracker.seed=state.seed;
  tracker.turn=-1;
  tracker.inhabited.clear();
  tracker.incidents.clear();
  panel.hidden=true;
 }
 if(state.turn===tracker.turn)return;
 tracker.turn=state.turn;
 const cells=state.cells.filter(c=>!c.hiddenByFog&&c.ownerId===state.controlledOwnerId);
 const extinct=cells.find(c=>tracker.inhabited.has(c.id)&&!c.pop&&c.diagnostic?.dead>0);
 tracker.inhabited=new Set(cells.filter(c=>c.pop>0).map(c=>c.id));
 if(state.turn===0)return;
 const voyage=state.naval?.voyage,battle=state.naval?.lastBattle;
 let message='';
 if(battle?.turn===state.turn)message=battle.conquered?'La región '+(battle.target+1)+' cayó.':'Rechazaste el desembarco.';
 else if(voyage?.departure===state.turn)message='Un barco rival se acerca a la región '+(voyage.target+1)+'.';
 else if(extinct)message='La región '+(extinct.id+1)+' perdió a sus últimos habitantes.';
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
