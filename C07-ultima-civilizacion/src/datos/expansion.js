// XXXVI: optional governor, same construction validator and catalog probabilities.
const EXPANSION_RULES=Object.freeze({reserveFunds:30,initialBudget:0,budgetOptions:Object.freeze([0,20,40,80]),maxOrdersPerCycle:1,minimumCondition:.60,housingPressure:.9});
const EXPANSION_POLICIES=Object.freeze({farmExpand:{id:'farmExpand',type:'farm',systemId:'expansion',priority:0},housingExpand:{id:'housingExpand',type:'housing',systemId:'expansion',priority:1},industryExpand:{id:'industryExpand',type:'industry',systemId:'expansion',priority:2}});
