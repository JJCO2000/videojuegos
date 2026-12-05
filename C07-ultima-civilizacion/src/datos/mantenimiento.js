// XLVII: declarative identity cards; no new random events. Commands and continuous processes.
const MAINTENANCE_LINKS=Object.freeze({
 regionalWear:{id:'regionalWear',processId:'infrastructureWear',eventId:null,actionId:null,subeventId:'regionalConditionLost',entityType:'region',systemId:'infrastructure',conditionIds:['regionalDamageApplied'],consequenceId:'regionalConditionReduced',visualId:'state.infrastructure.damaged',formulaIds:['infrastructureDamage','difficultyWear'],unit:'ratio',status:'experimental',scope:'settlementMaintenance'},
 regionalRepair:{id:'regionalRepair',processId:null,eventId:null,actionId:'repair',subeventId:'regionalRepairCompleted',entityType:'region',systemId:'infrastructure',conditionIds:['inhabited','regionalConditionRepairable','regionalRepairFundsAvailable'],consequenceId:'regionalConditionRestored',visualId:'action.repair.region',formulaIds:['INFRASTRUCTURE_RULES','SERVICE_COSTS'],unit:'ratio',status:'experimental',scope:'settlementMaintenance'},
 structureRepair:{id:'structureRepair',processId:null,eventId:null,actionId:'repairStructure',subeventId:'structureRepairCompleted',entityType:'structure',systemId:'structures',conditionIds:['inhabited','operationalStructureDamaged','structureRepairFundsAvailable'],consequenceId:'structureConditionRestored',visualId:'action.repair.structure',formulaIds:['repairEntityCost','INFRASTRUCTURE_RULES'],unit:'ratio',status:'experimental',scope:'settlementMaintenance'}
});
function maintenanceEffect(s,c,linkId,before,after,cost=0,entityId=null){const link=MAINTENANCE_LINKS[linkId];return {linkId,processId:link.processId,actionId:link.actionId,subeventId:link.subeventId,conditionIds:link.conditionIds,consequenceId:link.consequenceId,systemId:link.systemId,entityType:link.entityType,regionId:c.id,originId:c.id,targetId:entityId??c.id,entityId:entityId??c.id,cycle:s.turn,before,after,magnitude:after-before,unit:link.unit,cost,visualId:link.visualId};}
function maintenanceProjection(c,turn,confirmedRepairs=null){
 const x=c.maintenance;
 if(!x)return [];
 const markers=[];
 if(c.pop&&c.condition<.70)markers.push({visualId:MAINTENANCE_LINKS.regionalWear.visualId,name:'Infraestructura deteriorada',label:'D',condition:c.condition,linkId:'regionalWear'});
 if(confirmedRepairs)markers.push(...confirmedRepairs);
 else if(x.lastRepair&&turn-x.lastRepair.cycle<=1)markers.push({visualId:x.lastRepair.visualId,name:'Reparación completada',label:'R',effect:x.lastRepair});
 return markers;
}
