function diagnosticBaseline(s,c,flags){const d=c.diagnostic,pollutionNotice=5,repairNotice=70,materialNoticeTolerance=1e-6;if(flags){flags.polluted=d?.poison>pollutionNotice;flags.worn=d?.condition<repairNotice;flags.mineralShort=c.materials?.short>materialNoticeTolerance;}let out=[];if(c.remains!==undefined&&remainsHigh(c))out.push("Restos recientes estimados: "+round(c.remains)+"; muertes acumuladas: "+c.deaths+".");if(c.remains!==undefined&&sanitaryRisk(c))out.push("Riesgo sanitario de juego: restos recientes y agua contaminada; mejora el tratamiento.");if(!c.pop)return {causes:[...out,'Comunidad vacía. Instalaciones sin trabajadores; residuos industriales pueden seguir llegando al río.'],options:c.industry?['Cerrar industria']:[],facts:d};if(!d)return {causes:['Aún no transcurre el primer ciclo.'],options:['Consulta la capacidad y el costo antes de construir.'],facts:null};if(d.foodShort>0)out.push('Faltaron '+d.foodShort+' unidades de alimento (producción '+d.production+', importación '+d.imports+').');if(d.waterShort>0)out.push('Faltaron '+d.waterShort+' unidades de agua potable.');if(d.poison>pollutionNotice)out.push('Contaminación '+d.poison+'%; '+(d.inflows.length?'aporte aguas arriba: '+d.inflows.map(x=>label(s.cells[x.id])).join(', '):'revisa emisiones locales y residuos.'));if(d.flood>0)out.push('Inundación: '+d.flood+'% de intensidad local; redujo producción.');if(d.condition<repairNotice)out.push('Infraestructura al '+d.condition+'%: baja el rendimiento.');const damaged=c.structures?.filter(e=>e.status==='operational'&&e.condition<1)??[];for(const e of damaged)out.push(B[e.typeId].name+' '+e.id+': condición '+Math.round(e.condition*100)+'%; menor capacidad si tiene trabajadores.');if(c.materials?.short>materialNoticeTolerance)out.push('Industria: faltaron '+round(c.materials.short)+' unidades de mineral; revisar extracción y rutas.');if(c.conflict)out.push('Conflicto civil: penalización de producción.');if(!out.length)out.push('No hay déficit principal registrado en el último ciclo.');let options=[];if(c.remains!==undefined&&sanitaryRisk(c))options.push("Mejora el tratamiento y limita las emisiones que contaminan el agua.");if(c.materials?.short>materialNoticeTolerance)options.push('Conecta una región con excedente mineral o limita la capacidad industrial. Las importaciones se usan el siguiente ciclo.');if(damaged.length)options.push('Revisa los costos de reparación individual y prioriza la instalación que limita tus recursos.');if(d.foodShort)options.push('Granja o conectar excedentes; la granja también necesita agua y trabajadores.');if(d.waterShort||d.poison>pollutionNotice)options.push('Tratamiento o cerrar emisiones aguas arriba; el agua tarda en recuperarse.');if(d.condition<repairNotice)options.push('Reparar infraestructura.');if(c.conflict)options.push('Auxilio y resolver escasez.');return {causes:out,options,facts:d}}
function forecast(s,id,type,tier='small',payment='funds'){const horizon=5,base=clone({...s,history:[],eventLog:[]}),alt=clone({...s,history:[],eventLog:[]});try{action(alt,type,id,tier,undefined,payment)}catch(e){return {error:e.message}}function run(x){for(let i=0;i<horizon&&x.turn<MAX&&populationTotal(x)>0;i++)cycle(x);let c=x.cells[id];return {pop:c.pop,total:populationTotal(x),funds:civilizationAccount(x).funds,food:c.food,water:c.water,poison:round(qualityLoss(c)*100)}}return {id,type,horizon,base:run(base),alternative:run(alt)}}
// CE05: decision support only. The real command/validator remains the authority.
function diagnose(s,c){
 if(!s.materialMode)return diagnosticBaseline(s,c);
 const flags={},base=diagnosticBaseline(s,c,flags),d=c.diagnostic,options=[],causes=[...base.causes],actor=s.actorId??s.controlledOwnerId;
 const island=s.mapType==='island-1';
 const local=(type,id=c.id,tier='small',payment='funds')=>{
  try{
   // Execute on an isolated copy; no duplicate eligibility or cost formulas.
   const copy=clone({...s,history:[],eventLog:[]});action(copy,type,id,tier,actor,payment);
   return {ok:true,cost:copy.orders.at(-1).cost,time:Object.hasOwn(B,type)?copy.queue.at(-1).total:undefined};
  }catch(e){return {ok:false,reason:e.message};}
 };
 const option=(name,q)=>options.push(name+': '+(q.ok?'viable para ordenar · '+q.cost+' fondos'+(q.time?' · '+q.time+' ciclos':''):'no disponible · '+q.reason));
 const reliefName=island?'Raciones de emergencia':'Auxilio';
 const candidates=new Set();
 const add=(type,id=c.id,name=B[type]?.name??type)=>{const key=type+':'+id;if(candidates.has(key))return;candidates.add(key);option(name,local(type,id));};
 const foodShort=Math.max(0,d?.foodShort??(demand(c,'food')-c.food));
 if(!c.pop){if(c.industry)add('close',c.id,'Cerrar industria');}
 else {
  if(foodShort>0){add('farm');if(island){const food=local('farm',c.id,'small','food');options.push('Granja con Alimento: '+(food.ok?food.cost+' Alimento · '+food.time+' ciclos':food.reason));}add('relief',c.id,reliefName);const industry=local('industry');if(industry.ok)options.push('Advertencia: construir industria compromete '+industry.cost+' fondos durante '+industry.time+' ciclos mientras faltan '+round(foodShort)+' unidades de alimento; esos fondos dejan de estar disponibles para atender la carencia. La orden sigue permitida.');}
  if(d?.waterShort>0||flags.polluted||c.remains!==undefined&&sanitaryRisk(c)){add('filter');if(c.industry)add('close',c.id,'Cerrar industria local');for(const a of s.cells.filter(z=>z.down===c.id&&z.industry))add('close',a.id,'Cerrar industria aguas arriba en '+label(a));}
  if(flags.mineralShort){if(c.industry)add('close',c.id,'Cerrar industria');}
  if(flags.worn||d?.flood>0)add('repair',c.id,'Reparar infraestructura');
  for(const e of c.structures??[])if(e.status==='operational'&&e.condition<1)add('repairStructure',e.id,'Reparar '+e.id);
  if(c.conflict){causes.push('Descontento: '+round(c.unrest*100)+'%.');add('relief',c.id,reliefName);}
  if(c.remains!==undefined&&sanitaryRisk(c))causes.push('Riesgo sanitario adicional: '+round(sanitaryRisk(c)*100)+'%.');
  if(foodShort>0||flags.mineralShort){for(const e of s.edges.filter(e=>!e.active&&(e.a===c.id||e.b===c.id))){const other=s.cells[e.a===c.id?e.b:e.a];if(foodShort>0&&other.food>demand(other,'food')||c.materials?.short>0&&other.ore>demand(other,'ore'))add('road',e.id,'Conectar excedente de '+label(other));}}
 }
 if(!options.length)options.push(d?'No hay una orden correctiva inmediata identificada para estas causas; revisar recursos, rutas y condiciones.':'Consulta capacidad y costo antes de construir.');
 return {...base,causes,options};
}
