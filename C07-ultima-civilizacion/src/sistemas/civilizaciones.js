// LXIII (OP04). Per-owner account pattern inspired by AEON turn.js, own implementation.
// One serialized account per owner; transient scopes reuse the existing command code.
const CIV_ACCOUNT_FIELDS=Object.freeze(['funds','income','spent','tech','science','research','offers','expansion']);
function civilizationAccount(s,id){if(!s.civilizations)return s;const a=s.civilizations[id??s.actorId??s.controlledOwnerId];if(!a)throw Error('Civilización desconocida');return a;}
function civilizationScope(s,id){if(!s.civilizations)return s;const actor=id??s.actorId??s.controlledOwnerId,a=civilizationAccount(s,actor);return new Proxy(s,{get(target,k){if(k==='actorId')return actor;return CIV_ACCOUNT_FIELDS.includes(k)?a[k]:Reflect.get(target,k);},set(target,k,v){if(CIV_ACCOUNT_FIELDS.includes(k)){a[k]=v;return true;}return Reflect.set(target,k,v);}});}
function ownedCells(s){return s.civilizations?s.cells.filter(c=>c.ownerId===(s.actorId??s.controlledOwnerId)):s.cells;}
function canGovernRegion(s,id){return !s.civilizations||s.cells[id]?.ownerId===(s.actorId??s.controlledOwnerId);}
function canGovernEdge(s,e){return !s.civilizations||!!e&&(canGovernRegion(s,e.a)&&canGovernRegion(s,e.b)||s.completeMode&&(canGovernRegion(s,e.a)||canGovernRegion(s,e.b))&&foreignTradeAllowed(s,s.cells[e.a].ownerId,s.cells[e.b].ownerId));}
function initializeCivilizations(s){if(!s.migration||s.turn!==0||s.civilizations||s.orders.length)throw Error('Inicialización política no disponible');
 const ids=['civilization.0','civilization.1'],left=s.cells[s.capital].x<N/2,initial=s.funds;
 for(const c of s.cells)c.ownerId=ids[(c.x<N/2)===left?0:1];
 const first=s.cells.filter(c=>c.ownerId===ids[0]).reduce((n,c)=>n+c.pop,0),share=round(initial*first/s.initialPop);
 s.controlledOwnerId=ids[0];s.civilizations={};
 for(const [i,id] of ids.entries()){const cells=s.cells.filter(c=>c.ownerId===id),seat=i===0?s.capital:[...cells].sort((a,b)=>b.pop-a.pop||a.id-b.id)[0].id;const a={id,capital:seat,human:i===0};for(const k of CIV_ACCOUNT_FIELDS)a[k]=k==='income'||k==='spent'?0:clone(s[k]);a.funds=i===0?share:round(initial-share);if(i===1)a.expansion.policy='balanced';s.civilizations[id]=a;}
 for(const k of CIV_ACCOUNT_FIELDS)delete s[k];
 return s;
}
function civilizationIncome(s,byOwner,owner,amount){if(s.civilizations)byOwner[owner]=(byOwner[owner]??0)+amount;return amount;}
function civilizationProjection(s){return Object.values(s.civilizations).map(a=>({id:a.id,human:a.human,capital:a.capital,funds:a.funds,income:a.income,tech:clone(a.tech),science:a.science,research:a.research,offers:[...a.offers],expansion:clone(a.expansion),...(s.completeMode?{orientation:clone(a.orientation),mutationUnlocked:a.mutationUnlocked}:{}),regions:s.cells.filter(c=>c.ownerId===a.id).map(c=>c.id),residents:s.cells.filter(c=>c.ownerId===a.id).reduce((n,c)=>n+c.pop,0),...(s.legacies||s.military?{governmentStatus:governmentStatus(s,a.id).status}:{})}));}
function validateActorAction(s,type,id){if(!s.civilizations)return;if(!ownedCells(s).some(c=>c.pop))throw Error('Civilización sin habitantes residentes');if(['research','expansionBudget','expansionPolicy','recruit','demobilize','declareWar','campaign','offerPeace','acceptPeace','setBorder','relocatePopulation','chooseOrientation'].includes(type))return;if(type==='repairStructure'){const c=s.cells.find(c=>c.structures?.some(e=>e.id===id));if(!c||!canGovernRegion(s,c.id))throw Error('Entidad fuera de territorio');return;}if(!canGovernRegion(s,id))throw Error('Región fuera de territorio');}
function rivalDecision(s,id){const a=civilizationScope(s,id);if(!ownedCells(a).some(c=>c.pop))return;const intent=rivalMilitaryIntent(s,id);if(intent){action(s,intent.type,intent.arg,'small',id);return;}if(s.turn%12!==0)return;
 if(a.expansion.policy!=='off'&&a.expansion.budget===0&&a.funds>=EXPANSION_RULES.reserveFunds+20){action(s,'expansionBudget',20,'small',id);return;}
 if(!a.research&&a.offers.length&&a.funds>=RULES.scienceCost)action(s,'research',a.offers[0],'small',id);
}

// LXIV: internal resolver only; a future validated conquest or political event calls this.
// No player action grants ownership. Region, inhabitants, stock, biomes and structures are authoritative.
function transferTerritory(s,regionId,to,reason){
 if(!s.civilizations||!Number.isInteger(regionId)||!s.cells[regionId]||!Object.hasOwn(s.civilizations,to)||!['conquest','politicalTransfer','secession'].includes(reason))throw Error('Transferencia territorial inválida');
 const c=s.cells[regionId],from=c.ownerId;if(from===to||!Object.hasOwn(s.civilizations,from))throw Error('Propietario inválido');
 const source=s.civilizations[from],target=s.civilizations[to];
 if(reason==='conquest'&&!neighbors(regionId).some(j=>s.cells[j].ownerId===to))throw Error('Conquista no adyacente');
 if(!(reason==='secession'&&s.completeMode&&c.pop>0&&!s.cells.some(x=>x.ownerId===to))&&!s.cells.some(x=>x.ownerId===to&&x.pop>0))throw Error('Receptor sin habitantes');
 // Precompute all ownership and queue changes before committing any mutation.
 const owner=id=>id===regionId?to:s.cells[id].ownerId,retained=[],transferred=[],cancelled=[];
 for(const q of s.queue){
  if(q.type==='road'){
   const e=s.edges.find(e=>e.id===q.id);if(!e)throw Error('Obra vial inválida');
   if(e.a!==regionId&&e.b!==regionId){retained.push(q);continue;}
   if(owner(e.a)!==owner(e.b)){cancelled.push({id:q.id,ownerId:q.ownerId,left:q.left,reason:'borderSplit'});continue;}
   retained.push({...q,ownerId:owner(e.a)});if(q.ownerId!==owner(e.a))transferred.push({id:q.id,from:q.ownerId,to:owner(e.a),type:q.type});continue;
  }
  if(q.id!==regionId){retained.push(q);continue;}
  if(!c.structures?.some(e=>e.id===q.entityId&&e.status==='building'))throw Error('Reserva territorial inválida');
  retained.push({...q,ownerId:to});transferred.push({id:q.entityId,from:q.ownerId,to,type:q.type});
 }
 const seats={};for(const a of [source,target]){
  const owned=s.cells.filter(x=>owner(x.id)===a.id);seats[a.id]=owned.some(x=>x.id===a.capital)?a.capital:([...owned].sort((x,y)=>y.pop-x.pop||x.id-y.id)[0]?.id??null);
 }
 const demobilized=c.soldiers??0;if(s.military)c.soldiers=0;c.ownerId=to;s.queue=retained;source.capital=seats[from];target.capital=seats[to];
 const record={kind:'territory',eventId:'territoryTransfer',consequenceId:'ownershipChanged',id:regionId,from,to,reason,turn:s.turn,transferred,cancelled,capitalAfter:seats,...(s.military?{demobilized}:{}),financialDelta:0,populationDelta:0};
 (s.territoryLog??=[]).push(record);s.events.unshift({...record,text:label(c)+': cambio de propietario.'});reconcileWars(s);return record;
}
// Reuse the economic graph. Forecast of surplus food deliverable to a region, after existing
// civilian demand and residual road capacity. No invented stores or military consumption yet.
function supplyPotential(s,regionId,residual=null,limit=Infinity){
 const c=s.cells[regionId];if(!s.civilizations||!c)throw Error('Región no disponible');
 const cap=residual?{...residual}:Object.fromEntries(s.edges.map(e=>[e.id,e.active&&s.cells[e.a].ownerId===c.ownerId&&s.cells[e.b].ownerId===c.ownerId?tradeRouteCapacity(s,e)*eventRouteFactor(s,e):0]));
 if(!residual)for(const t of s.trades)for(const id of t.path??[])if(Object.hasOwn(cap,id))cap[id]=Math.max(0,cap[id]-t.amount);
 const {d,p}=paths(s,regionId,cap);
 const sources=s.cells.filter(x=>x.ownerId===c.ownerId&&Number.isFinite(d[x.id])).map(x=>({id:x.id,distance:d[x.id],path:route(p,x.id),surplus:tradeSurplus(x.food,demand(x,'food'))})).filter(x=>x.surplus>0).sort((a,b)=>a.distance-b.distance||a.id-b.id);
 let available=0;const allocations=[];for(const x of sources){const amount=tradeTransfer(x.surplus,Math.max(0,limit-available),x.path.map(id=>cap[id]));if(amount<=0)continue;for(const id of x.path)cap[id]-=amount;available+=amount;allocations.push({...x,amount});}
 return {regionId,ownerId:c.ownerId,available,allocations,unit:'food',kind:'potentialNotReserved'};
}

// Minimal succession: government changes without changing physical state. A single inhabited
// non-capital region can form a new government if a succession crisis actually fragments it.
const SUCCESSION_RULES=Object.freeze({interval:20,maxSplitProbability:.35});
function initializeCompleteMode(s){s.completeMode=true;for(const a of Object.values(s.civilizations)){a.orientation=null;a.mutationUnlocked=false;}s.closedBorders=[];s.politics={nextId:2,generation:Object.fromEntries(Object.keys(s.civilizations).map(id=>[id,1])),log:[]};}
function successionPressure(c){return clamp((c.unrest+c.scarcity+1-c.condition)/3,0,1);}
function successionStep(s){if(!s.completeMode||s.turn%SUCCESSION_RULES.interval!==0||!s.turn)return;for(const id of Object.keys(s.civilizations)){const own=s.cells.filter(c=>c.ownerId===id&&c.pop>0);if(!own.length)continue;const a=s.civilizations[id],generation=++s.politics.generation[id];const event={eventId:'successionCrisis',ownerId:id,generation,turn:s.turn};s.politics.log.push(event);if(own.length<2)continue;const c=own.filter(c=>c.id!==a.capital).sort((a,b)=>successionPressure(b)-successionPressure(a)||a.id-b.id)[0];if(!c)continue;const p=SUCCESSION_RULES.maxSplitProbability*successionPressure(c);if(uniform(s.seed,s.turn,'secession',c.id)<p)createSecession(s,c.id);}}
function createSecession(s,regionId){const c=s.cells[regionId];if(!s.completeMode||!c||!c.pop)throw Error('Escisión no disponible');const from=c.ownerId,a=s.civilizations[from],own=s.cells.filter(x=>x.ownerId===from);if(own.filter(x=>x.pop>0).length<2||c.id===a.capital)throw Error('Escisión requiere gobierno restante');const id='civilization.'+s.politics.nextId,share=round(a.funds*c.pop/own.reduce((n,x)=>n+x.pop,0));const next={id,capital:c.id,human:false,orientation:null,mutationUnlocked:false,funds:share,income:0,spent:0,tech:clone(a.tech),science:0,research:null,offers:[],expansion:{...clone(a.expansion),policy:'balanced',budget:0,initialBudget:0,cooldowns:{},settings:[],lastDecision:null}};s.civilizations[id]=next;try{transferTerritory(s,c.id,id,'secession');}catch(e){delete s.civilizations[id];throw e;}a.funds=round(a.funds-share);s.politics.nextId++;s.politics.generation[id]=1;s.legacies[id]={initialRegions:[c.id],achieved:{},peaks:{},streaks:{},lastTurn:s.turn-1,current:null};drawResearch(civilizationScope(s,id));const r={eventId:'secession',turn:s.turn,from,to:id,regionId,transferredFunds:share};s.politics.log.push(r);s.events.unshift({kind:'politics',...r,text:'Nuevo gobierno independiente.'});return r;}

// LXXII — provisional active doctrine, separate from permanent knowledge. One selection per government; exceptional mutation can replace it once.
const ORIENTATIONS=Object.freeze({
  "industrial": {
    "id": "industrial",
    "name": "Industrial",
    "rarity": "principal",
    "suborientations": {
      "manufacturing": {
        "id": "industrial.manufacturing",
        "name": "Manufactura",
        "parentOrientationId": "industrial",
        "effectId": "construction.industry",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Construir industrias cuesta menos."
      },
      "clean": {
        "id": "industrial.clean",
        "name": "Industria limpia",
        "parentOrientationId": "industrial",
        "effectId": "industryEmission",
        "factor": 0.75,
        "systemId": "pollution",
        "description": "Menor contaminación industrial directa."
      }
    }
  },
  "commercial": {
    "id": "commercial",
    "name": "Comercial",
    "rarity": "principal",
    "suborientations": {
      "network": {
        "id": "commercial.network",
        "name": "Red comercial",
        "parentOrientationId": "commercial",
        "effectId": "construction.road",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Carreteras más económicas."
      },
      "logistics": {
        "id": "commercial.logistics",
        "name": "Logística",
        "parentOrientationId": "commercial",
        "effectId": "routeCapacity",
        "factor": 1.25,
        "systemId": "trade",
        "description": "Mayor capacidad de transporte."
      }
    }
  },
  "agricultural": {
    "id": "agricultural",
    "name": "Agrícola",
    "rarity": "principal",
    "suborientations": {
      "intensive": {
        "id": "agricultural.intensive",
        "name": "Cultivo intensivo",
        "parentOrientationId": "agricultural",
        "effectId": "farmOutput",
        "factor": 1.25,
        "systemId": "production",
        "description": "Mayor producción de granjas operativas."
      },
      "water": {
        "id": "agricultural.water",
        "name": "Gestión hídrica",
        "parentOrientationId": "agricultural",
        "effectId": "construction.filter",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Instalaciones de tratamiento más económicas."
      }
    }
  },
  "war": {
    "id": "war",
    "name": "Guerra",
    "rarity": "principal",
    "suborientations": {
      "recruitment": {
        "id": "war.recruitment",
        "name": "Reclutamiento",
        "parentOrientationId": "war",
        "effectId": "recruitCost",
        "factor": 0.8,
        "systemId": "military",
        "description": "Menor coste de reclutar, sin crear habitantes."
      },
      "supply": {
        "id": "war.supply",
        "name": "Abastecimiento",
        "parentOrientationId": "war",
        "effectId": "campaignFood",
        "factor": 0.8,
        "systemId": "military",
        "description": "Menor ración adicional militar."
      }
    }
  },
  "nomadic": {
    "id": "nomadic",
    "name": "Nómada",
    "rarity": "principal",
    "suborientations": {
      "settlement": {
        "id": "nomadic.settlement",
        "name": "Nuevos asentamientos",
        "parentOrientationId": "nomadic",
        "effectId": "construction.housing",
        "factor": 0.8,
        "systemId": "construction",
        "description": "Vivienda más económica."
      },
      "expedition": {
        "id": "nomadic.expedition",
        "name": "Exploración",
        "parentOrientationId": "nomadic",
        "effectId": "voluntaryRisk",
        "factor": 0.5,
        "systemId": "migration",
        "description": "Menor riesgo en desplazamientos voluntarios."
      }
    }
  },
  "mutation": {
    "id": "mutation",
    "name": "Mutación",
    "rarity": "exceptional",
    "suborientations": {
      "adaptation": {
        "id": "mutation.adaptation",
        "name": "Adaptación excepcional",
        "parentOrientationId": "mutation",
        "effectId": "construction.*",
        "factor": 0.85,
        "systemId": "construction",
        "description": "Coste reducido de todas las construcciones."
      }
    }
  }
});
const MUTATION_RULES=Object.freeze({probabilityPerDiscovery:.005});
function orientationBranch(id){if(typeof id!=='string')return null;const [parent,child,...rest]=id.split('.');return !rest.length?ORIENTATIONS[parent]?.suborientations?.[child]??null:null;}
function orientationFactor(s,effect,ownerId){if(!s.completeMode)return 1;const b=orientationBranch(civilizationAccount(s,ownerId).orientation?.suborientationId);return b&&(b.effectId===effect||b.effectId==='construction.*'&&effect.startsWith('construction.'))?b.factor:1;}
function chooseOrientation(s,id){if(!s.completeMode||endingStatus(s).ended)throw Error('Orientación no disponible');const a=civilizationAccount(s),b=orientationBranch(id);if(!b||a.orientation?.orientationId==='mutation'||(b.parentOrientationId==='mutation'?!a.mutationUnlocked:!!a.orientation))throw Error('Orientación no disponible');a.orientation={orientationId:b.parentOrientationId,suborientationId:b.id,turn:s.turn};s.orders.push({turn:s.turn+1,type:'chooseOrientation',id,cost:0,consequenceId:'orientationActivated',effectId:b.effectId,factor:b.factor});s.events.unshift({kind:'orientation',ownerId:a.id,orientationId:b.parentOrientationId,suborientationId:b.id,visualId:'suborientation.'+b.id,text:ORIENTATIONS[b.parentOrientationId].name+' · '+b.name});}
function discoverMutation(s){if(!s.completeMode)return false;const a=civilizationAccount(s);if(a.mutationUnlocked||!Object.keys(a.tech).length||uniform(s.seed,s.turn,'orientationMutation',a.id)>=MUTATION_RULES.probabilityPerDiscovery)return false;a.mutationUnlocked=true;s.events.unshift({kind:'orientation',ownerId:a.id,visualId:'orientation.mutation',consequenceId:'mutationUnlocked',text:'Mutación excepcional disponible.'});return true;}
