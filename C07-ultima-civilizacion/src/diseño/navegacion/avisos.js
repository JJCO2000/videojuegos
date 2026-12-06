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

let seenSpecializationOffer;
function refreshSpecializationOffer(state){
 const government=state.mapType==='island-1'?
  state.civilizations?.find(item=>item.id===state.controlledOwnerId):null;
 const active=!state.ended&&government?.governmentStatus==='active';
 const advanced=active&&government.masteryOffer;
 const offer=advanced||(active?government.specializationOffer:null);
 const dialog=$('specializationDialog');
 $('reviewSpecialization').hidden=!offer;
 if(offer)$('reviewSpecialization').textContent=advanced?'Elegir rama avanzada':'Elegir especialización';
 if(!offer){
  if(state.turn===0)seenSpecializationOffer=null;
  if(dialog.open)dialog.close();
  return;
 }
 function open(){
  pause();
  $('specializationError').hidden=true;
  $('specializationTitle').textContent=advanced?'Elige la rama avanzada':'Elige tu especialización';
  const cards=offer.cards.map(card=>{
   const branch=IDENTITY_CARDS['suborientation.'+card.branch];
   const choice=document.createElement('button');
   choice.type='button';
   choice.className='specialization-card';
   choice.dataset.identityId=card.identityId;
   const name=document.createElement('strong');
   name.textContent=card.name;
   const benefit=document.createElement('span');
   const change=specializationPercent(advanced?card.factor:branch.factor);
   benefit.textContent=branch.name+' · '+(card.previousFactor===undefined?change:
    specializationPercent(card.previousFactor)+' → '+change);
   const detail=document.createElement('span');
   detail.textContent=branch.description;
   choice.append(name,benefit,detail);
   if(advanced&&card.id==='combine'){
    const initial=IDENTITY_CARDS['suborientation.'+government.orientation.suborientationId];
    const preserved=document.createElement('small');
    preserved.textContent='Conserva '+initial.name+' · '+specializationPercent(initial.factor);
    choice.append(preserved);
   }
   if(card.recommended){
    const activity=document.createElement('small');
    const units=card.units.toLocaleString('es-MX',{maximumFractionDigits:1});
    activity.textContent='Recomendada · '+units+' '+card.label;
    choice.append(activity);
   }
   if(card.technology){
    const synergy=document.createElement('small');
    synergy.dataset.identityId=card.synergyIdentityId;
    synergy.textContent='Sinergia con '+state.definitions[card.technology].name+
     (state.tech[card.technology]?' · investigada':'');
    choice.append(synergy);
   }
   choice.onclick=()=>{
    if(busy)return;
    for(const button of cards)button.disabled=true;
    send(advanced?{type:'action',action:'chooseMastery',id:card.id}:
     {type:'action',action:'chooseOrientation',id:card.branch});
   };
   return choice;
  });
  $('specializationCards').replaceChildren(...cards);
  dialog.dataset.identityId=offer.identityId;
  dialog.dataset.stage=advanced?'advanced':'initial';
  if(!dialog.open)dialog.showModal();
 }
 $('reviewSpecialization').onclick=open;
 const key=government.id+':'+offer.identityId+':'+offer.turn;
 if(seenSpecializationOffer!==key){seenSpecializationOffer=key;open();}
}
