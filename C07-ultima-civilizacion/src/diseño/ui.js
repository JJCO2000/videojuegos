const $=id=>document.getElementById(id);let s=null,selected=0,active=null,busy=false,timer=null,drag=null,worker;let pending=[],compactBuildTools,buildToolsMapType;const fmt=n=>Math.round(n).toLocaleString('es-MX'),pct=n=>Math.round(n*100)+'%';
function quoteFor(c,k){return c?.sizeQuotes?.[k]?.[$('sizeTier').value]??c?.quotes?.[k];}
function send(m){if(!worker)return;if(busy){if(m.type!=='tick')pending.push(m);return}busy=true;worker.postMessage(m)}function drain(){if(pending.length&&!busy)send(pending.shift())}function pause(){clearInterval(timer);timer=null;$('play').textContent='Iniciar';$('play').setAttribute('data-playing','false')}function run(){if(!s||s.ended)return;pause();timer=setInterval(()=>{if(!drag&&!document.hidden)send({type:'tick'})},+$('speed').value);$('play').textContent='Pausar';$('play').setAttribute('data-playing','true')}
try{worker=new Worker(URL.createObjectURL(new Blob([WORKER_SOURCE],{type:'text/javascript'})))}catch(e){$('notice').textContent='Este navegador bloquea Web Workers. Abre el HTML en Chrome o Firefox.';throw e}worker.onerror=e=>{busy=false;pause();$('notice').textContent='Error en el motor: '+e.message};worker.onmessage=({data:m})=>{busy=false;if(m.type==='error'){$('notice').textContent=m.error;if($('specializationDialog').open){$('specializationError').textContent=m.error;$('specializationError').hidden=false;for(const card of $('specializationCards').children)card.disabled=false;}drain();return}if(m.type==='forecast'){const q=m.data;$('forecastResult').textContent=q.error||`En ${q.horizon} ciclos en ${s.cells[q.id].type} ${q.id+1}: sin actuar ${q.base.pop} hab. / con acción ${q.alternative.pop} hab.; agua ${q.base.water} → ${q.alternative.water}; fondos globales ${q.base.funds} → ${q.alternative.funds}.`;drain();return}if(m.type==='export'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(m.data,null,2)],{type:'application/json'}));a.href=url;a.download='C07-'+m.data.structureRevision+'-'+s.seed+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);drain();return}s=m.view;if(!s.cells[selected]||s.cells[selected].hiddenByFog)selected=s.cells.find(c=>!c.hiddenByFog)?.id??0;if(m.ack==='action')$('notice').textContent='Orden aceptada.';if(s.ended)pause();render();drain()};
const metrics=['Ambición','Preocupación','Arrepentimiento','Superación','Conexión personal','Claridad','Entretenimiento','Justicia','Deseo de desbloquear tecnología','Urgencia estratégica'];$('ratings').innerHTML=metrics.map(n=>`<label>${n}<select data-m="${n}"><option value="">—</option>${[1,2,3,4,5].map(i=>`<option>${i}</option>`).join('')}</select></label>`).join('');$('rate').onclick=()=>send({type:'rate',values:Object.fromEntries([...document.querySelectorAll('[data-m]')].map(e=>[e.dataset.m,e.value?+e.value:null])),comment:$('comment').value});$('export').onclick=()=>send({type:'export'});
function render(){if(!s)return;if(s.cells[selected]?.hiddenByFog){pause();renderMap();$('notice').textContent='La isla está bajo control rival.';return;}$('autoBudgetLabel').hidden=$('autoBudgetGrant').hidden=!s.expansion;if(s.expansion&&!$('autoBudget').options.length)$('autoBudget').innerHTML=s.expansion.budgetOptions.map(n=>`<option value="${n}">${n} fondos</option>`).join('');$('structureLegend').innerHTML=Object.values(s.tools).filter(t=>t.visualId).map(t=>`<span style="display:inline-block;color:${visualAsset(t.visualId).fill}">●</span> ${t.name}`).join(' · ');$('cycle').textContent='Ciclo '+s.turn+(s.ended?(s.worldEnding?.outcome==='won'?' · Victoria por legado':s.pop===0?' · Derrota: población agotada':' · Límite de ciclos'):'');let old=s.history.at(-2)?.pop??s.initialPop;let d=s.pop-old;$('stats').innerHTML=[['Habitantes',fmt(s.pop)+' <small class="'+(d>=0?'green':'red')+'">'+(d>=0?'+':'')+d+'</small>'],['Fondos',fmt(s.funds)],['Fallecidos',fmt(s.deaths)],...(s.migration?[['En tránsito',fmt(s.migration.inTransit)]]:[]),['Desplazados / emigrados',fmt(s.moved)+' / '+fmt(s.displaced)],['Conflictos activos',s.cells.filter(c=>c.conflict).length]].map(([a,b])=>`<div class="stat"><span class="sub">${a}</span><b>${b}</b></div>`).join('');$('alert').innerHTML=s.alerts.map(a=>`<div class="alert">${a.text} · ${a.remaining} ciclos</div>`).join('');let c=s.cells[selected];$('regionTitle').textContent=c.type+' '+(selected+1);$('detail').innerHTML=[...(s.expansion?[["Expansión",s.expansion.policies[s.expansion.policy].name],["Presupuesto delegado restante",s.expansion.budget+" fondos"],["Última iniciativa",s.expansion.lastDecision?.reason==='ordered'?s.tools[s.expansion.lastDecision.type].name+' · región '+(s.expansion.lastDecision.regionId+1):({paused:'Pausada',settlementCadence:'En espera del próximo ciclo de desarrollo',budgetNotAuthorized:'Sin autorización presupuestaria',manualPriority:'Prioridad manual',automaticWorkInProgress:'Obra en curso',noDraw:'Sin nuevo proyecto',noEligibleProject:'Sin proyecto viable'}[s.expansion.lastDecision?.reason]??'—')],["Proyectos locales",c.expansionOptions.map(x=>s.tools[x.type].name+': '+(x.reason.length?x.reason.join(', '):s.expansion.policy==='off'?'Pausada':'Viable')).join(' | ')]]:[]),...(c.materials?[["Mineral en reserva",fmt(c.ore)],["Depósito mineral",fmt(c.oreDeposit)],["Extracción / consumo",fmt(c.materials.extracted)+' / '+fmt(c.materials.consumed)],["Mineral faltante",fmt(c.materials.short)],["Importación mineral",fmt(c.materials.imports)]]:[]),['Habitantes',fmt(c.pop)],['Muertes acumuladas',fmt(c.deaths)],...(s.migration?[['Dificultad',s.difficulty?s.difficulty.name+' · daño ×'+s.difficulty.wear+' · carencias ×'+s.difficulty.scarcity:s.migration.profileName+' · riesgo ×'+s.migration.mortalityMultiplier],['Muertes en tránsito',fmt(c.travelDeaths)],['Restos recientes (estimación)',fmt(c.remains)],['Riesgo sanitario',c.sanitaryRisk?'Elevado':'Sin señal']]:[]),...(c.entityInstances?[['Espacio ocupado',c.footprintUsed+' / '+c.footprintLimit],['Instalaciones',c.entityInstances.filter(e=>e.status==='operational'||e.status==='building').map(e=>e.id+' · '+s.tools[e.typeId].name+' · '+e.sizeTier+' · '+e.displayStatus+' · '+e.laborAssigned+'/'+e.laborRequired+' · condición '+pct(e.condition)).join(' | ')||'Ninguna']]:[]),['Cambio neto',(c.lastDelta>=0?'+':'')+c.lastDelta],['Agua / demanda',fmt(c.water)+' / '+c.need],['Alimentos',fmt(c.food)],['Ambiente',c.biomeName],['Acontecimientos',(c.eventMarkers||[]).map(e=>e.name+' '+e.remaining+'c').join(' · ')||'Ninguno'],['Altitud',c.h+' u.'],['Contaminación',pct(c.poison)],['Descontento',pct(c.unrest)],['Capacidad sostenible',fmt(c.capacity)],['Infraestructura',pct(c.condition)],['Producción activa',c.labor?'Ver ocupación por sector':pct(c.work??0)],...(c.labor?[['Trabajadores (último ciclo)',c.labor.employed+' / '+c.labor.available],['Sin asignar',c.labor.unemployed],['Población base del cálculo',c.labor.population],...Object.entries(c.labor.assigned).map(([k,n])=>[({subsistence:'Subsistencia',farm:'Granjas',filter:'Tratamiento',industry:'Industria',extraction:'Extracción (disponibles)'})[k],n+' / '+c.labor.demands[k]] )]:[]),['Emisiones',fmt(c.emission??0)],['Agua / alimento faltante',c.diagnostic?`${c.diagnostic.waterShort} / ${c.diagnostic.foodShort}`:'—']].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('');$('entityRepairs').innerHTML=(c.entityInstances||[]).filter(e=>e.repairQuote?.eligible).map(e=>`<div class="event">${s.tools[e.typeId].name} ${e.id}: condición ${pct(e.condition)} · <button data-repair-entity="${e.id}" ${s.funds<e.repairQuote.cost?'disabled':''}>Reparar (${e.repairQuote.cost} fondos)</button></div>`).join('');$('hint').textContent=c.conflict?'Conflicto civil: reduce producción. Auxilio y recursos disminuyen presión.':c.scarcity>.2?'Carencia de recursos. Compara agua, demanda y alimento antes de construir.':'El desarrollo puede mejorar su capacidad y financiar ciencia.';$('toolGuide').innerHTML=Object.entries(s.tools).map(([k,t])=>`<div class="event"><b>${t.name}</b> · ${quoteFor(c,k)?quoteFor(c,k).cost:t.cost} fondos${quoteFor(c,k)?.foodCost!==undefined?' o '+quoteFor(c,k).foodCost+' Alimento':''}${k==='road'?' base; varía por ruta':''} · ${quoteFor(c,k)?quoteFor(c,k).time:t.time} ciclos<br>${t.description}</div>`).join('')+`<div class="event">Reparar: restaura parte de la infraestructura. ${s.mapType==='island-1'?'Raciones de emergencia: compra Alimento local cuando la reserva no cubre el siguiente ciclo.':'Auxilio: suministra alimento y reduce descontento.'} Cerrar industria: detiene su producción activa, no elimina residuos.</div>`;$('causes').innerHTML=c.explanation.causes.map(x=>`<div class="event">${x}</div>`).join('');$('options').innerHTML=c.explanation.options.map(x=>`<div class="event">${x}</div>`).join('')||'<p class="small">No hay respuesta urgente identificada.</p>';$('regionalLog').innerHTML=[...s.regionalHistory].reverse().slice(0,12).map(h=>{let d=h.regions.find(x=>x.id===selected)?.diagnostic;if(!d)return '';let orders=s.recentOrders.filter(x=>x.turn===h.turn&&x.id===selected);let e=h.events.filter(x=>x.id===selected&&['build','migration','conflict','flood','warning'].includes(x.kind));return `<div class="event"><b>Ciclo ${h.turn}</b> · ${d.pop} hab. (${d.net>=0?'+':''}${d.net}) · ${d.dead} muertes / ${d.born} nac. · migración ${d.moved||0}<br>Faltaron: comida ${d.foodShort}, agua ${d.waterShort} · contaminación ${d.poison}% · infraestructura ${d.condition}%${orders.length?'<br>Órdenes: '+orders.map(o=>s.tools[o.type]?.name||o.type).join(', '):''}${e.length?'<br>'+e.map(x=>x.text).join('<br>'):''}</div>`}).join('');$('events').innerHTML=s.events.slice(0,7).map(e=>`<div class="event ${e.kind==='danger'||e.kind==='conflict'?'red':''}">${e.text}</div>`).join('');$('voice').innerHTML=`<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#796b58"/><circle cx="30" cy="26" r="17" fill="#e6c8a2"/><circle cx="24" cy="24" r="2"/><circle cx="36" cy="24" r="2"/><path d="${s.voice.kind==='hope'?'M23 32 Q30 42 37 32':'M23 38 Q30 28 37 38'}" fill="none" stroke="#4b4037" stroke-width="2"/></svg><div><strong>Voz de la comunidad</strong><p>${s.voice.text}</p></div>`;
let max=Math.max(s.initialPop,...s.history.map(x=>x.pop),1);$('trend').innerHTML='<polyline fill="none" stroke="#d6c68d" stroke-width="2.5" points="'+s.history.map((x,i)=>`${5+i*290/Math.max(1,s.history.length-1)},${90-80*x.pop/max}`).join(' ')+'"/>';
$('milestones').innerHTML=s.milestones.map(m=>`<div class="milestone ${m.done?'green':''}">${m.name}: ${fmt(m.value)} / ${fmt(m.target)}${m.done?' · alcanzado':''}</div>`).join('');$('science').innerHTML=Object.entries(s.definitions).filter(([k])=>s.offers.includes(k)||s.tech[k]).map(([k,t])=>`<button data-research="${k}" ${s.tech[k]||t.prereq&&!s.tech[t.prereq]||s.research&&s.research!==k?'disabled':''}>${t.name}<br><small>${({common:'Común',uncommon:'Poco común',rare:'Rara'})[t.rarity]} · ${s.tech[k]?'Desbloqueado':s.research===k?fmt(s.science)+' / '+t.cost+' ciencia':t.cost+' ciencia'} · ${t.effect}</small></button>`).join('');if(!$('tools').children.length||compactBuildTools!==isCompactBuildMode()||buildToolsMapType!==(s.mapType??'')){renderTools();bindTools();$('forecastAction').innerHTML=[...Object.entries(s.tools).map(([k,v])=>[k,v.name]),['close','Cerrar industria'],['relief',s.mapType==='island-1'?'Raciones de emergencia':'Auxilio'],['repair','Reparar']].map(([k,v])=>`<option value="${k}">${v}</option>`).join('')};renderRegionalMaintenance(c);renderIntegrated();renderTradeSummary(c);if(typeof refreshNavigationPage==='function')refreshNavigationPage();renderMap()}
function renderRegionalMaintenance(cell){
 const wear=cell.maintenanceMarkers?.find(marker=>marker.linkId==='regionalWear');
 const repairs=s.recentOrders.filter(order=>order.type==='repair'&&order.id===cell.id&&order.effect)
  .slice(-8).reverse();
 $('regionalMaintenance').hidden=!wear&&!repairs.length;
 $('maintenanceTitle').textContent=(wear?.name??'Infraestructura regional')+' · Región '+(cell.id+1);
 $('maintenanceCondition').textContent='Condición actual: '+pct(cell.condition);
 const button=$('repairRegion');
 button.hidden=!wear||s.ended||(s.controlledOwnerId&&cell.ownerId!==s.controlledOwnerId);
 button.textContent='Reparar región · '+fmt(s.repairCost)+' fondos';
 $('repairHistory').innerHTML=repairs.map(({effect})=>
  `<div class="event" data-visual-id="${effect.visualId}"><b>Ciclo ${effect.cycle} · Reparación regional</b><br>Condición: ${pct(effect.before)} → ${pct(effect.after)} · −${fmt(effect.cost)} fondos</div>`
 ).join('');
}
$('repairRegion').onclick=()=>{
 if(!$('repairRegion').hidden&&!busy){
  pause();
  use('repair',selected);
 }
};
function renderTradeSummary(cell){
 const count=s.trades.filter(trade=>trade.from===cell.id||trade.to===cell.id).length;
 $('tradeSummary').textContent='Región '+(cell.id+1)+' · '+count+(count===1?' intercambio':' intercambios')+' en el último ciclo.';
}
// Presentation only: preserve region identities and graph topology.
function mapGeometry(cells,tileWidth=160,tileHeight=109){
 const positions=new Map(), occupied=[];
 if(!cells.length)return {positions,width:640,height:455};
 let minX=Infinity,minY=Infinity;
 for(const c of cells){minX=Math.min(minX,c.x);minY=Math.min(minY,c.y); }
 let width=4*tileWidth,height=4*tileHeight+19;
 for(const c of cells){
  let x=(c.x-minX)*tileWidth,y=(c.y-minY)*tileHeight;
  if(!Number.isFinite(x)||!Number.isFinite(y)||positions.has(c.id))throw Error('Invalid map geometry');
  // Resolve overlapping tiles in presentation only, deterministically.
  while(occupied.some(([a,b])=>Math.abs(a-x)<tileWidth&&Math.abs(b-y)<tileHeight))x+=tileWidth;
  occupied.push([x,y]);positions.set(c.id,[x+tileWidth/2,y+(tileHeight-1)/2]);
  width=Math.max(width,x+tileWidth);height=Math.max(height,y+tileHeight+18);
 }
 return {positions,width,height};
}
// Derive the border markers from the current diplomatic state each render.
function borderMarkers(view,position){
 if(!view.completeMode)return '';
 const owners=new Map(view.cells.map(cell=>[cell.id,cell.ownerId]));
 const wars=new Set(view.military?.wars??[]), closed=new Set(view.closedBorders??[]);
 let markup='';
 for(const edge of view.edges){
  const from=owners.get(edge.a),to=owners.get(edge.b);
  if(!from||!to||from===to)continue;
  const [x,y]=position(edge.a),[u,v]=position(edge.b);
  const markers=[['route.border',.5,'Frontera','|']];
  if(wars.has([from,to].sort().join('|')))markers.push(['state.warActive',.38,'Guerra activa','G']);
  if(closed.has(from)||closed.has(to))markers.push(['state.borderClosed',.62,'Frontera cerrada','C']);
  for(const [visualId,fraction,label,glyph] of markers){
   const cx=x+(u-x)*fraction,cy=y+(v-y)*fraction;
   const art=visualImage(visualId,cx-7,cy-7,14,14);
   markup+=`<g data-visual-id="${visualId}" role="img" aria-label="${label}" pointer-events="none"><title>${label}</title>${art||`<circle cx="${cx}" cy="${cy}" r="7" fill="${visualAsset(visualId).fill}"/><text x="${cx}" y="${cy+3}" text-anchor="middle" font-size="9" fill="#111">${glyph}</text>`}</g>`;
  }
 }
 return markup;
}
function lakeMarker(waterVisualId,cx,cy){
 const polluted=waterVisualId==='water.polluted';
 const visualId=polluted?'water.lake.polluted':'water.lake';
 const label=polluted?'Lago contaminado':'Lago limpio';
 const glyph=visualImage(visualId,cx+1,cy-30,50,24)||`<ellipse cx="${cx+26}" cy="${cy-18}" rx="25" ry="12" fill="${visualAsset(visualId).fill}"/>`;
 return `<g data-visual-id="${visualId}" role="img" aria-label="${label}" pointer-events="none"><title>${label}</title>${glyph}</g>`;
}
function vegetationMarkers(vegetation,x,y){
 if(!vegetation)return '';
 const {visualId,contextVisualId,remainingRatio}=vegetation;
 const label='Vegetación restante: '+pct(remainingRatio);
 const state=`<g data-visual-id="${visualId}" role="img" aria-label="${label}" pointer-events="none"><title>${label}</title><rect x="${x}" y="${y}" width="24" height="6" rx="2" fill="#34362e" stroke="#eee"/><rect x="${x}" y="${y}" width="${24*remainingRatio}" height="6" rx="2" fill="${visualAsset(visualId).fill}"/></g>`;
 if(!contextVisualId)return state;
 const context='Incendio activo con pérdida de vegetación';
 const glyph=visualImage(contextVisualId,x,y+8,12,12)||`<text x="${x+6}" y="${y+18}" text-anchor="middle" font-size="10" font-weight="bold" fill="${visualAsset(contextVisualId).fill}">!</text>`;
 return state+`<g data-visual-id="${contextVisualId}" role="img" aria-label="${context}" pointer-events="none"><title>${context}</title>${glyph}</g>`;
}
function mapEventMarker(event,regionId,x,y){
 const label=event.name+' · '+event.remaining+(event.remaining===1?' ciclo':' ciclos');
 const entity=event.entityId==null?'':` data-entity-id="${String(event.entityId).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')}"`;
 const glyph=visualImage(event.visualId,x,y,10,10)||`<circle cx="${x+5}" cy="${y+5}" r="4" fill="${visualAsset(event.visualId).fill}"/>`;
 return `<g data-visual-id="${event.visualId}" data-region-id="${regionId}"${entity} role="img" aria-label="${label}" pointer-events="none"><title>${label}</title>${glyph}</g>`;
}
function mapMaintenanceMarker(mark,regionId,x,y){
 const occurrence=mark.occurrenceId?` data-occurrence-id="${mark.occurrenceId}"`:'';
 const label=mark.effect?mark.name+' · +'+Math.round(mark.effect.magnitude*100)+' puntos porcentuales':mark.name+' · '+pct(mark.condition);
 const glyph=visualImage(mark.visualId,x,y,12,12)||`<rect x="${x}" y="${y}" width="10" height="8" rx="2" fill="${visualAsset(mark.visualId).fill}"/><text x="${x+5}" y="${y+7}" font-size="7" text-anchor="middle" fill="#182322">${mark.label}</text>`;
 return `<g data-visual-id="${mark.visualId}" data-region-id="${regionId}"${occurrence} role="img" aria-label="${label}" pointer-events="none"><title>${label}</title>${glyph}</g>`;
}
let mapCamera;
function renderMap(){
 const map=$('map');
 const hex=Boolean(mapCamera&&document.body?.dataset.screen==='game');
 const geometry=hex?hexMapGeometry(s.cells):mapGeometry(s.cells);
 const {positions,width,height}=geometry,pos=i=>positions.get(i);
 const {tileWidth=160,tileHeight=109}=geometry;
 map.setAttribute('viewBox',`0 0 ${width} ${height}`);
 let h=`<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${visualAsset('map.waterArrow').fill}"/></marker></defs>`;
 if(hex){
  map.style.setProperty('--map-water',visualAsset('map.sea').fill);
  h+=`<g data-visual-id="map.sea" aria-label="Mar">${visualImage('map.sea',0,0,width,height)}</g>`;
 }
 if(!hex)h+=`<rect width="${width}" height="${height}" fill="${visualAsset('map.background').fill}"/>`;
 for(const cell of s.cells){
  const [cx,cy]=pos(cell.id),x=cx-tileWidth/2,y=cy-(tileHeight-1)/2;
  if(cell.hiddenByFog){
   const fill=visualAsset(cell.fogVisualId).fill;
   const label='Región '+(cell.id+1)+' bajo neblina';
   h+=`<g data-i="${cell.id}" data-visual-id="${cell.fogVisualId}" class="region" aria-label="${label}"><polygon class="terrain-tile" points="${hexMapPoints(cx,cy,tileWidth-2,tileHeight-2)}" fill="${fill}" stroke="#73838b"/><text class="map-label" text-anchor="middle" x="${cx}" y="${cy}">Rival</text></g>`;
   continue;
  }
  const visual=regionVisual(cell);
  const border=visualAsset(selected===cell.id?'map.selected':hex&&s.mapType==='island-1'&&cell.down<0?'map.shore':'map.border').fill;
  const damaged=cell.maintenanceMarkers?.some(mark=>mark.linkId==='regionalWear');
  const shape=(inset,attributes)=>hex
   ? `<polygon class="terrain-tile" points="${hexMapPoints(cx,cy,tileWidth-2*inset,tileHeight-2*inset)}" ${attributes}/>`
   : `<rect x="${x+inset}" y="${y+inset}" width="${tileWidth-2*inset}" height="${tileHeight-2*inset}" rx="3" ${attributes}/>`;
  h+=`<g data-i="${cell.id}" data-visual-id="${hex?'map.tile.hex':'map.tile.square'}" data-terrain-id="${cell.terrainVisualId}"${cell.pollutionState?.regionVisualId?' data-pollution-id="'+cell.pollutionState.regionVisualId+'"':''} class="region" tabindex="0" aria-label="Región ${cell.id+1}${damaged?', infraestructura deteriorada':''}">`;
  h+=shape(1,`fill="${visual.terrain.fill}" stroke="${border}" stroke-width="${selected===cell.id?3:1}"`);
  const tileArt=visualImage(hex?'map.tile.hex':'map.tile.square',x+1,y+1,tileWidth-2,tileHeight-2);
  const terrain=tileArt+visualImage(cell.terrainVisualId,x+1,y+1,tileWidth-2,tileHeight-2);
  if(terrain)h+=hex
   ? `<clipPath id="map-clip-${cell.id}">${shape(1,'')}</clipPath><g clip-path="url(#map-clip-${cell.id})" pointer-events="none">${terrain}</g>`
   : terrain;
  if(visual.status.fill)h+=shape(3,`fill="${visual.status.fill}" opacity=".76" pointer-events="none"`);
  if(cell.isFlooded)h+=shape(3,`fill="${visualAsset('state.flood').fill}" opacity="${Math.min(.65,cell.flood)}" pointer-events="none"`);
  if(cell.lake)h+=lakeMarker(cell.waterVisualId,cx,cy);
  h+=vegetationMarkers(cell.vegetation,hex?cx-46:x+10,y+39)+'</g>';
 }
function edge(a,b,col,w,arr=''){let [x,y]=pos(a),[u,v]=b<0?(hex&&s.mapType==='island-1'?seaOutlet(x,y,width,height):[x,height-4]):pos(b);return `<path d="M${x} ${y} L${u} ${v}" stroke="${col}" stroke-width="${w}" opacity=".85" fill="none" ${arr} pointer-events="none"/>`};for(let e of s.edges.filter(e=>e.active))h+=edge(e.a,e.b,visualAsset('route.road').fill,5);for(let e of s.edges.filter(e=>e.damage&&!e.active))h+=edge(e.a,e.b,visualAsset('route.broken').fill,3,'stroke-dasharray="5 5"');const island=hex&&s.mapType==='island-1';
const riverMouths=new Set(island?s.cells.filter(c=>c.down>=0&&c.discharge>0).map(c=>c.down):[]);
for(const c of s.cells){
 const visible=c.waterVisible||(island&&c.discharge>0&&(c.down>=0||riverMouths.has(c.id)));
 if(visible&&(!island||!c.lake||(s.turn>0&&c.discharge>0)))h+=`<g data-visual-id="${c.waterVisualId}" ${c.pollutionState?.riverVisualId?'data-pollution-id="'+c.pollutionState.riverVisualId+'" ':''}data-river-from="${c.id}" data-river-to="${c.down}">${edge(c.id,c.down,visualAsset(c.waterVisualId).fill,c.waterVisible?3:2,'marker-end="url(#arr)"')}</g>`;
}
for(let t of s.trades.slice(0,30))for(let id of t.path){let e=s.edges.find(x=>x.id===id);if(e)h+=edge(e.a,e.b,visualAsset('route.trade').fill,2)}h+=borderMarkers(s,pos);for(let c of s.cells){if(c.hiddenByFog)continue;let [x,y]=pos(c.id);let v=regionVisual(c),dot=v.trend.dot;h+=`<circle cx="${x-55}" cy="${y-28}" r="7" fill="${dot}" stroke="${visualAsset('map.dotStroke').fill}" pointer-events="none"/><text class="map-label" x="${x}" y="${y+12}" text-anchor="middle">${c.type} ${c.id+1}</text><text class="map-num map-population" x="${x}" y="${y+28}" text-anchor="middle">${c.pop} hab. ${c.lastDelta>0?'+':''}${c.lastDelta||''}</text>`;if(s.completeMode)h+=`<text class="map-num map-owner" x="${x}" y="${y-43}" text-anchor="middle">G${c.ownerId.split('.').at(-1)} · ${c.soldiers||0} sold.</text>`;let i=0;for(let m of v.structures)for(let j=0;j<m.count;j++){let slot=i++;h+=visualImage(m.visualId,x-30+(slot%6)*12-(m.units?4+m.units:6),y-17+Math.floor(slot/6)*12-(m.units?4+m.units:6),m.units?2*(4+m.units):12,m.units?2*(4+m.units):12)||`<circle class="point" cx="${x-30+(slot%6)*12}" cy="${y-17+Math.floor(slot/6)*12}" r="${m.units?4+m.units:5}" fill="${m.asset.fill}" opacity="${m.status==='abandoned'||m.status==='idle'?.35:m.status==='damaged'?.65:1}" pointer-events="none"/>`;}let q=s.queue.filter(q=>q.id===c.id);if(q.length)h+=`<text class="map-num" x="${x}" y="${y-32}" text-anchor="middle">Obra ${q[0].left}c</text>`;if(c.isFlooded)h+=`<text class="map-num" x="${x}" y="${y+44}" text-anchor="middle">Inundación</text>`;for(const [j,event] of (c.eventMarkers??[]).entries())h+=mapEventMarker(event,c.id,x+50,y-33+j*10);for(const [j,mark] of (c.maintenanceMarkers??[]).entries())h+=mapMaintenanceMarker(mark,c.id,x-67,y+15+j*10);if(c.fatalityVisualId)h+=visualImage(c.fatalityVisualId,x+42,y+24,18,18)||`<circle cx="${x+55}" cy="${y+35}" r="6" fill="${visualAsset(c.fatalityVisualId).fill}"><title>${c.deaths} muertes acumuladas</title></circle>`;if(c.conflict)h+=`<text class="map-num" x="${x+33}" y="${y-32}">Conflicto</text>`};for(const g of s.migration?.groups??[]){const [a,b]=pos(g.from),[c,d]=pos(g.to),x=a+(c-a)*g.progress,y=b+(d-b)*g.progress;h+=edge(g.from,g.to,visualAsset(g.visualId).fill,2,'stroke-dasharray="3 5"');h+=visualImage(g.visualId,x-6,y-6,12,12)||`<circle cx="${x}" cy="${y}" r="6" fill="${visualAsset(g.visualId).fill}"><title>${g.people} viajeros</title></circle>`;h+=`<text class="map-num" x="${x}" y="${y-8}" text-anchor="middle">${g.people}</text>`;}h+=renderNavalMarkers(s,pos,width,height);map.innerHTML=h;showBuildTargeting();if(hex)mapCamera.setBounds(width,height,positions)}
function chosenBuildPayment(cell,type){
 return quoteFor(cell,type)?.foodCost===undefined?'funds':$('buildPayment').value;
}
function use(t,i){if(!canTargetBuild(s.cells[i])){$('notice').textContent='No puedes construir en territorio rival.';return;}selected=i;active=null;hideBuildTip();if(typeof reflectTargetSelection==='function')reflectTargetSelection();$('notice').textContent='Orden enviada.';send({type:'action',action:t,id:i,sizeTier:$('sizeTier').value,payment:chosenBuildPayment(s.cells[i],t)})}
function isCompactBuildMode(){return s.mapType==='island-1'&&document.body?.dataset.lab!=='true';}
function renderTools(){
 const glyphs={industry:'▤',farm:'✳',filter:'◈',road:'═',housing:'⌂',close:'⊘',relief:'+',repair:'⚒'};
 const rows=[...Object.entries(s.tools).map(([id,tool])=>[id,tool.name,tool.time+' ciclos',tool.visualId??'ui.tool.'+id]),
  ['close','Cerrar industria','Inmediato','ui.tool.close'],['relief',s.mapType==='island-1'?'Raciones de emergencia':'Auxilio',s.reliefCost+' fondos',s.mapType==='island-1'?'economy.emergencyRations':'ui.tool.relief'],
  ['repair','Reparar',s.repairCost+' fondos','action.repair.region']];
 const compact=isCompactBuildMode();
 compactBuildTools=compact;
 buildToolsMapType=s.mapType??'';
 $('tools').setAttribute('data-compact',String(compact));
 $('tools').innerHTML=rows.filter(([id])=>!compact||Object.hasOwn(PLAYER_BUILD_TOOLS,id)).map(([id,name,detail,visualId])=>{
  const icon=visualImage(visualId,0,0,24,24);
  return `<button class="tool" data-type="${id}" data-visual-id="${visualId}" data-label="${name}" aria-label="${name}" ${compact?'aria-keyshortcuts="?"':'title="'+name+' · '+detail+'"'} aria-pressed="false"><span class="tool-icon" aria-hidden="true">${icon?`<svg viewBox="0 0 24 24">${icon}</svg>`:glyphs[id]??'◇'}</span><span><strong>${name}</strong><small>${detail}</small></span></button>`;
 }).join('');
}
function bindTools(){
 for(const button of document.querySelectorAll('.tool')){
  let moved=false,held=false,pressTimer;
  button.onpointerdown=event=>{
   if(event.button!==0)return;
   moved=false;held=false;
   clearTimeout(pressTimer);
   if(isCompactBuildMode())pressTimer=setTimeout(()=>{held=showBuildTip(button.dataset.type,true);},BUILD_TIPS.holdDelay);
   drag={t:button.dataset.type,x:event.clientX,y:event.clientY,moved:false};
   button.setPointerCapture(event.pointerId);
  };
  button.onpointermove=event=>{
   if(!drag||held)return;
   if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>7){
    clearTimeout(pressTimer);
    drag.moved=true;
   }
   if(!drag.moved)return;
   showBuildTargeting();
   const ghost=$('ghost');
   ghost.style.display='block';
   ghost.style.left=event.clientX+10+'px';
   ghost.style.top=event.clientY+10+'px';
   const region=buildRegionAt(event.clientX,event.clientY);
   const quote=region?quoteFor(s.cells[+region.dataset.i],drag.t):null;
   const cell=region?s.cells[+region.dataset.i]:null;
   const food=chosenBuildPayment(cell,drag.t)==='food';
   ghost.textContent=button.dataset.label+(quote?' · '+(food?quote.foodCost+' Alimento':quote.cost+' Fondos')+' · '+quote.time+' ciclos':
    drag.t==='relief'&&cell?.ration?' · '+(cell.ration.reason??cell.ration.amount+' Alimento / '+cell.ration.cost+' Fondos'):'');
  };
  button.onpointerup=event=>{
   clearTimeout(pressTimer);
   const completed=drag;
   drag=null;
   $('ghost').style.display='none';
   if(!completed?.moved)return;
   moved=true;
   const region=buildRegionAt(event.clientX,event.clientY);
   if(region)use(completed.t,+region.dataset.i);
   showBuildTargeting();
  };
  button.onpointercancel=()=>{clearTimeout(pressTimer);drag=null;moved=true;$('ghost').style.display='none';showBuildTargeting();};
  button.oncontextmenu=event=>{if(isCompactBuildMode())event.preventDefault();};
  button.onkeydown=event=>{
   if(event.key==='?'&&showBuildTip(button.dataset.type,true))event.preventDefault();
  };
  button.onclick=event=>{
   if((moved||held)&&event.detail!==0)return;
   active=button.dataset.type;
   if(isCompactBuildMode()){
    $('notice').textContent='';
    hideBuildTip();
    showBuildTip(active);
   }else $('notice').textContent='Selecciona una región · '+(button.dataset.label??button.textContent);
   if(typeof reflectTargetSelection==='function')reflectTargetSelection();
   if(event.detail===0)$('map').querySelector?.('[data-i="'+selected+'"]')?.focus();
  };
 }
}
$('entityRepairs').onclick=e=>{const b=e.target.closest('[data-repair-entity]');if(b)send({type:'action',action:'repairStructure',id:b.dataset.repairEntity})};$('forecast').onclick=()=>{pause();$('forecastResult').textContent='Calculando…';send({type:'forecast',id:selected,action:$('forecastAction').value,sizeTier:$('sizeTier').value,payment:chosenBuildPayment(s.cells[selected],$('forecastAction').value)})};$('map').onclick=e=>{let g=e.target.closest('.region[data-i]');if(g){if(s.cells[+g.dataset.i]?.hiddenByFog){$('notice').textContent=active?'No puedes construir en territorio rival.':'Territorio rival bajo neblina.';return;}if(active)use(active,+g.dataset.i);else{selected=+g.dataset.i;render()}}};$('map').onkeydown=e=>{if(['Enter',' '].includes(e.key)&&e.target.dataset.i!==undefined){e.preventDefault();if(active)use(active,+e.target.dataset.i);else{selected=+e.target.dataset.i;render()}}};$('science').onclick=e=>{let b=e.target.closest('[data-research]');if(b)send({type:'action',action:'research',id:b.dataset.research})};$('play').onclick=()=>timer?pause():run();$('speed').onchange=()=>{if(timer)run()};$('step').onclick=()=>send({type:'tick'});function reset(n,mapType){const difficulty=$('balanceDifficulty').value||null;if(difficulty||$('completeMode').checked){$('settlementMode').checked=true;$('mortalityProfile').value='standard';}pause();pending=[];active=null;if(typeof reflectTargetSelection==='function')reflectTargetSelection();$('notice').textContent='';$('forecastResult').textContent='';selected=0;$('seed').value=n;send({type:'init',seed:n,...(mapType?{mapType}:{}),difficulty,completeMode:$('completeMode').checked,laborMode:$('laborMode').checked,entityMode:$('entityMode').checked,materialMode:$('materialMode').checked,settlementMode:$('settlementMode').checked,mortalityProfile:$('mortalityProfile').value,expansionMode:$('expansionMode').checked,expansionPolicy:$('expansionPolicy').value})}$('autoBudgetGrant').onclick=()=>{if(s?.expansion)send({type:'action',action:'expansionBudget',id:+$('autoBudget').value})};$('expansionPolicy').onchange=()=>{if(s?.expansion)send({type:'action',action:'expansionPolicy',id:$('expansionPolicy').value})};$('random').onclick=()=>reset(crypto.getRandomValues(new Uint32Array(1))[0]||1);$('reset').onclick=()=>{let n=+$('seed').value;if(Number.isInteger(n)&&n>0&&n<=4294967295)reset(n)};$('sizeTier').onchange=()=>render();bindIntegrated();reset(42);

function selectOptions(el,rows){const prior=el.value;el.innerHTML=rows.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');if(rows.some(([v])=>String(v)===prior))el.value=prior;}
function specializationPercent(factor){
 return new Intl.NumberFormat('es-MX',{style:'percent',signDisplay:'exceptZero',maximumFractionDigits:1}).format(factor-1);
}
function renderSpecializations(government){
 const chosen=government.orientation?.suborientationId;
 const branch=Object.values(s.orientations).flatMap(orientation=>Object.values(orientation.suborientations)).find(row=>row.id===chosen);
 $('specializationSummary').textContent=branch?'Especializaciones · '+branch.name:'Especializaciones';
 $('specializationProgress').replaceChildren(...s.specializationProgress.map(row=>{
  const item=document.createElement('li');
  const name=document.createElement('strong');
  name.textContent=row.name+' · '+(row.active?'Activa':fmt(row.units)+' / '+row.goal+' '+row.label);
  const branches=document.createElement('ul');
  for(const branch of Object.values(s.orientations[row.id].suborientations)){
   const text=document.createElement('li');
   text.dataset.identityId='suborientation.'+branch.id;
   const mastery=government.mastery?.branch===branch.id?government.mastery:null;
   const status=mastery?(mastery.id==='deepen'?' · Profundizada':' · Combinada'):(branch.id===chosen?' · Activa':'');
   text.textContent=branch.name+status+' · '+specializationPercent(mastery?.factor??branch.factor)+' · '+branch.description;
   branches.append(text);
  }
  item.append(name,branches);
  return item;
 }));
 const chance=new Intl.NumberFormat('es-MX',{style:'percent',maximumFractionDigits:2}).format(s.mutationChancePerDiscovery);
 $('mutationChance').dataset.identityId='suborientation.mutation.adaptation';
 const adaptation=s.orientations.mutation.suborientations.adaptation;
 const saving=Math.round((1-adaptation.factor)*100);
 $('mutationChance').textContent='Mutación · '+(government.mutationUnlocked?'Activa. ':'')+chance+
  ' por descubrimiento completado. '+adaptation.name+' reduce '+saving+'% el costo de las construcciones.';
}
function renderIntegrated(){const panel=$('integratedPanel');panel.hidden=!s.completeMode;if(!s.completeMode){$('scienceSpecializations').hidden=true;return;}const c=s.cells[selected],own=c.ownerId===s.controlledOwnerId,government=s.civilizations.find(a=>a.id===s.controlledOwnerId),ending=s.endings.find(a=>a.id===government.id),active=government.governmentStatus==='active'&&!s.ended;
 $('governmentList').textContent=s.civilizations.map(a=>s.naval?.fog&&!a.human?(a.regions.length?'Rival · '+a.regions.length+' regiones':'Rival marítimo'):a.id+(a.human?' (tú)':'')+' · '+a.regions.length+' regiones · '+fmt(a.residents)+' hab. · '+fmt(a.funds)+' fondos · '+a.governmentStatus).join(' | ');
 $('governmentSelection').textContent='Región '+(c.id+1)+' · '+c.ownerId+' · '+c.soldiers+' soldados';
 const island=s.mapType==='island-1';
 $('orientationChoice').hidden=$('chooseOrientation').hidden=island;
 $('scienceSpecializations').hidden=!island;
 if(island)renderSpecializations(government);
 $('scienceCatalog').hidden=!island;
 if(island){
  const pending=Object.entries(s.definitions).filter(([id])=>!s.tech[id]);
  $('scienceRemaining').textContent=pending.length+' descubrimientos pendientes';
  $('sciencePending').replaceChildren(...pending.map(([id,tech])=>{
   const item=document.createElement('li');
   item.textContent=tech.name+(id===s.research?' · en curso':tech.prereq&&!s.tech[tech.prereq]?' · requiere '+s.definitions[tech.prereq].name:'');
   return item;
  }));
 }
 selectOptions($('orientationChoice'),Object.values(s.orientations).filter(o=>o.id==='mutation'?government.mutationUnlocked&&government.orientation?.orientationId!=='mutation':!government.orientation).flatMap(o=>Object.values(o.suborientations).map(b=>[b.id,o.name+' · '+b.name])));$('chooseOrientation').disabled=!active||!$('orientationChoice').options.length;$('orientationStatus').textContent=government.orientation?IDENTITY_CARDS['suborientation.'+government.orientation.suborientationId]?.description??government.orientation.suborientationId:'Sin orientación';selectOptions($('relocationTarget'),s.cells.filter(d=>d.ownerId===government.id&&s.edges.some(e=>(e.a===c.id&&e.b===d.id)||(e.b===c.id&&e.a===d.id))).map(d=>[d.id,'Región '+(d.id+1)]));$('relocatePopulation').disabled=!active||!own||!$('relocationTarget').options.length;
 selectOptions($('rivalTarget'),s.civilizations.filter(a=>a.id!==government.id&&a.governmentStatus==='active').map(a=>[a.id,a.id]));
 selectOptions($('campaignTarget'),s.cells.filter(d=>d.ownerId!==government.id&&s.edges.some(e=>(e.a===c.id&&e.b===d.id)||(e.b===c.id&&e.a===d.id))).map(d=>[d.id,'Región '+(d.id+1)+' · '+d.ownerId]));
 for(const k of ['recruit','demobilize','campaign'])$(k).disabled=!active||!own||(k==='campaign'&&(!$('campaignTarget').options.length||!c.soldiers));
 for(const k of ['declareWar','offerPeace','acceptPeace'])$(k).disabled=!active||!$('rivalTarget').options.length;
 $('continueGovernment').disabled=active||s.ended||!$('rivalTarget').options.length;
 $('setBorder').disabled=!active;$('setBorder').textContent=s.closedBorders.includes(government.id)?'Abrir frontera':'Cerrar frontera';
 $('legacyStatus').textContent='Legados: '+(Object.keys(ending.achieved).map(k=>IDENTITY_CARDS['legacy.'+k]?.name??k).join(', ')||'ninguno')+' · Estados: '+(ending.subfinals.join(', ')||'ninguno');
 $('finishGame').disabled=!ending.canFinish;
}
function bindIntegrated(){const command=(action,id)=>{pause();send({type:'action',action,id});};for(const k of ['recruit','demobilize'])$(k).onclick=()=>command(k,{regionId:selected,count:+$('soldierCount').value});for(const k of ['declareWar','offerPeace','acceptPeace','continueGovernment'])$(k).onclick=()=>command(k,$('rivalTarget').value);$('campaign').onclick=()=>command('campaign',{from:selected,to:+$('campaignTarget').value});$('setBorder').onclick=()=>command('setBorder',s.closedBorders.includes(s.controlledOwnerId));$('finishGame').onclick=()=>command('finishGame',null);$('chooseOrientation').onclick=()=>command('chooseOrientation',$('orientationChoice').value);$('relocatePopulation').onclick=()=>command('relocatePopulation',{from:selected,to:+$('relocationTarget').value,count:+$('relocationCount').value});
 selectOptions($('identitySelect'),Object.values(IDENTITY_CARDS).map(c=>[c.id,c.category+' · '+c.name]));const show=()=>{const c=IDENTITY_CARDS[$('identitySelect').value];$('identityCard').textContent=c?JSON.stringify(c,null,2):'';};$('identitySelect').onchange=show;show();}
