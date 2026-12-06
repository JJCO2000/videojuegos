function bindNavigationPages(pages,push,selectRegion,currentPage){
 let incident=null;
 const identity=entry=>IDENTITY_CARDS[entry.visualId];
 const name=entry=>identity(entry)?.name??entry.name;
 const location=entry=>entry.cell.type+' '+(entry.cell.id+1);
 const entries=()=>{
  const rows=[];
  for(const cell of s?.cells??[]){
   for(const event of cell.eventMarkers??[])rows.push({...event,cell});
   if(cell.vegetation?.contextVisualId)rows.push({
    id:cell.vegetation.contextVisualId,visualId:cell.vegetation.contextVisualId,
    vegetationLoss:cell.vegetation.lossRatio,cell
   });
  }
  const voyage=s?.naval?.voyage;
  if(voyage)rows.push({id:'navalVoyage',visualId:voyage.visualId,start:voyage.departure,cell:s.cells[voyage.target]});
  const battle=s?.naval?.lastBattle;
  if(battle&&battle.turn===s.turn)rows.push({id:'navalBattle',visualId:battle.combatVisualId,start:battle.turn,cell:s.cells[battle.target],outcome:battle.visualId});
  return rows.sort((a,b)=>(a.start??0)-(b.start??0)||a.cell.id-b.cell.id);
 };
 const occurrence=entry=>JSON.stringify([entry.cell.id,entry.id,entry.entityId,entry.occurrenceId??entry.start??s.turn]);
 const row=(entry,open)=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.visualId=entry.visualId;
  button.dataset.regionId=entry.cell.id;
  button.dataset.occurrenceId=occurrence(entry);
  if(entry.entityId!=null)button.dataset.entityId=entry.entityId;
  button.setAttribute('aria-controls',pages.get('incident').id);
  const number=s.mapType==='island-1'?incidentNumber(occurrence(entry))+'. ':'';
  button.textContent=number+name(entry)+' · '+location(entry);
  button.onclick=()=>{const previous=incident;incident=entry;open(button,()=>{incident=previous;});};
  return button;
 };
 const renderDisasters=()=>{
  const list=$('disasterList');
  const focused=list.contains(document.activeElement)?document.activeElement.dataset.occurrenceId:null;
  const buttons=entries().map(entry=>row(entry,(button,restore)=>push('incident',button,restore)));
  list.replaceChildren(...buttons);
  if(buttons.length===0)list.textContent='Sin desastres ni acontecimientos activos en este ciclo.';
  if(focused)buttons.find(button=>button.dataset.occurrenceId===focused)?.focus({preventScroll:true});
 };
 const renderIncident=()=>{
  const page=pages.get('incident');
  page.dataset.visualId=incident.visualId;
  page.dataset.occurrenceId=occurrence(incident);
  $('incidentTitle').textContent=name(incident);
  $('incidentDescription').textContent=identity(incident)?.description??'';
  const details=[location(incident)];
  if(incident.outcome)details.push(IDENTITY_CARDS[incident.outcome].name);
  if(incident.remaining!=null)details.push(incident.remaining+(incident.remaining===1?' ciclo restante':' ciclos restantes'));
  if(typeof incident.entityId==='string')details.push('Elemento '+incident.entityId);
  if(incident.vegetationLoss!=null)details.push('Vegetación perdida '+pct(incident.vegetationLoss));
  $('incidentSummary').textContent=details.join(' · ');
  const related=entries().filter(entry=>entry.cell.id===incident.cell.id&&(
   (entry.contextId&&entry.definitionId===incident.id)||
   (incident.id==='wildfire'&&entry.vegetationLoss!=null)
  ));
  const consequences=$('incidentConsequences');
  consequences.replaceChildren();
  if(!related.length)return;
  const label=document.createElement('p');
  label.textContent='Consecuencias en este ciclo';
  consequences.append(label,...related.map(entry=>row(entry,(button,restore)=>push('incident',button,restore))));
 };
 $('incidentRegion').onclick=()=>{
  if(incident)selectRegion(incident.cell.id);
 };
 return ()=>{
  const screen=currentPage();
  if(s?.mapType==='island-1')for(const entry of entries())incidentNumber(occurrence(entry));
  if(screen==='disasters')renderDisasters();
  if(screen==='incident'&&incident)renderIncident();
  if(screen==='indicators'){
   $('indicatorCycle').textContent=$('cycle').textContent;
   $('worldIndicators').replaceChildren(...[...$('stats').children].map(stat=>stat.cloneNode(true)));
  }
  if(screen==='population'&&s){
   $('populationSummary').textContent=$('cycle').textContent+' · '+fmt(s.pop)+' habitantes';
   $('populationChart').innerHTML=$('trend').innerHTML;
  }
 };
}
