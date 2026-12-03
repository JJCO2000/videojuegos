// LXIII (OP04). Per-owner account pattern inspired by AEON turn.js, own implementation.
// One serialized account per owner; transient scopes reuse the existing command code.
const CIV_ACCOUNT_FIELDS=Object.freeze(['funds','income','spent','tech','science','research','offers','expansion']);
function civilizationAccount(s,id){if(!s.civilizations)return s;const a=s.civilizations[id??s.actorId??s.controlledOwnerId];if(!a)throw Error('Civilización desconocida');return a;}
function civilizationScope(s,id){if(!s.civilizations)return s;const actor=id??s.actorId??s.controlledOwnerId,a=civilizationAccount(s,actor);return new Proxy(s,{get(target,k){if(k==='actorId')return actor;return CIV_ACCOUNT_FIELDS.includes(k)?a[k]:Reflect.get(target,k);},set(target,k,v){if(CIV_ACCOUNT_FIELDS.includes(k)){a[k]=v;return true;}return Reflect.set(target,k,v);}});}
function ownedCells(s){return s.civilizations?s.cells.filter(c=>c.ownerId===(s.actorId??s.controlledOwnerId)):s.cells;}
function canGovernRegion(s,id){return !s.civilizations||s.cells[id]?.ownerId===(s.actorId??s.controlledOwnerId);}
function canGovernEdge(s,e){return !s.civilizations||!!e&&canGovernRegion(s,e.a)&&canGovernRegion(s,e.b);}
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
function civilizationProjection(s){return Object.values(s.civilizations).map(a=>({id:a.id,human:a.human,capital:a.capital,funds:a.funds,income:a.income,tech:clone(a.tech),science:a.science,research:a.research,offers:[...a.offers],expansion:clone(a.expansion),regions:s.cells.filter(c=>c.ownerId===a.id).map(c=>c.id),residents:s.cells.filter(c=>c.ownerId===a.id).reduce((n,c)=>n+c.pop,0)}));}
function validateActorAction(s,type,id){if(!s.civilizations)return;if(!ownedCells(s).some(c=>c.pop))throw Error('Civilización sin habitantes residentes');if(['research','expansionBudget','expansionPolicy'].includes(type))return;if(type==='repairStructure'){const c=s.cells.find(c=>c.structures?.some(e=>e.id===id));if(!c||!canGovernRegion(s,c.id))throw Error('Entidad fuera de territorio');return;}if(!canGovernRegion(s,id))throw Error('Región fuera de territorio');}
function rivalDecision(s,id){const a=civilizationScope(s,id);if(!ownedCells(a).some(c=>c.pop)||s.turn%12!==0)return;
 if(a.expansion.policy!=='off'&&a.expansion.budget===0&&a.funds>=EXPANSION_RULES.reserveFunds+20){action(s,'expansionBudget',20,'small',id);return;}
 if(!a.research&&a.offers.length&&a.funds>=RULES.scienceCost)action(s,'research',a.offers[0],'small',id);
}
