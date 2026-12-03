// LV: end status, not a victory-by-population rule. Existing termination is preserved.
// Multiple legacies are independent; unimplemented domains are explicitly pending.
const ENDING_DEFINITIONS=Object.freeze({
 extinction:{id:'extinction',status:'runtime',terminal:true,conditionId:'populationZero',visualId:null},
 horizon:{id:'horizon',status:'runtime',terminal:true,conditionId:'simulationHorizon',visualId:null},
 agrarianLegacy:{id:'agrarianLegacy',status:'pending',terminal:false,requires:['validatedAgrarianVictoryRule']},
 commercialLegacy:{id:'commercialLegacy',status:'pending',terminal:false,requires:['validatedCommercialVictoryRule','intercivilizationTrade']},
 imperialLegacy:{id:'imperialLegacy',status:'pending',terminal:false,requires:['territorialOwnership','militarySupply','government']},
 settledLegacy:{id:'settledLegacy',status:'pending',terminal:false,requires:['settledDoctrine','validatedSettledVictoryRule']},
 nomadicLegacy:{id:'nomadicLegacy',status:'pending',terminal:false,requires:['mobileDoctrine','validatedNomadicVictoryRule']},
 scientificLegacy:{id:'scientificLegacy',status:'pending',terminal:false,requires:['validatedScientificVictoryRule']},
 resilientLegacy:{id:'resilientLegacy',status:'pending',terminal:false,requires:['validatedResilienceVictoryRule']},
 imperialFragmentation:{id:'imperialFragmentation',status:'pending',terminal:false,requires:['succession','territorialOwnership','government']},
 waterExhaustion:{id:'waterExhaustion',status:'pending',terminal:false,requires:['validatedWaterLegacyRule']},
 tradeCrisis:{id:'tradeCrisis',status:'pending',terminal:false,requires:['validatedTradeLegacyRule']},
 unappliedKnowledge:{id:'unappliedKnowledge',status:'pending',terminal:false,requires:['validatedKnowledgeApplicationRule']},
 stagnation:{id:'stagnation',status:'pending',terminal:false,requires:['validatedStagnationRule']}
});
function endingStatus(s){
 const p=populationTotal(s),id=p===0?'extinction':s.turn>=MAX?'horizon':null;
 return {id,ended:id!==null,outcome:id==='extinction'?'lost':id==='horizon'?'timeout':'playing'};
}
