function renderNavalMarkers(state,pos,width,height){
 const trip=state.naval?.voyage,battle=state.naval?.lastBattle;
 if(trip){
  const [x,y]=pos(trip.target),[u,v]=seaOutlet(x,y,width,height);
  const progress=(state.turn-trip.departure)/(trip.arrival-trip.departure);
  const a=u+(x-u)*progress,b=v+(y-v)*progress,id=trip.shipVisualId;
  const art=visualImage(id,-17,-17,34,34)||`<path d="M-16 3H16L10 12H-10Z M-1 -14V1H11Z" fill="${visualAsset(id).fill}" stroke="#172a33"/>`;
  return `<g data-visual-id="${trip.visualId}" transform="translate(${a} ${b})" pointer-events="none"><title>Barco rival hacia región ${trip.target+1}</title><g data-visual-id="${id}">${art}</g></g>`;
 }
 if(battle&&state.turn===battle.turn){
  const [x,y]=pos(battle.target),id=battle.visualId;
  const caption=battle.conquered?'Región conquistada':'Desembarco rechazado';
  return `<g data-visual-id="${battle.combatVisualId}" pointer-events="none"><g data-visual-id="${id}"><title>${caption}</title><circle cx="${x}" cy="${y-25}" r="12" fill="${visualAsset(id).fill}"/><text class="map-label" text-anchor="middle" x="${x}" y="${y-21}">!</text></g></g>`;
 }
 return '';
}
