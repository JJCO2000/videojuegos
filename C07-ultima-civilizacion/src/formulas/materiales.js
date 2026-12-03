const MATERIAL_RULES=Object.freeze({depositMultiplier:10,stockLimit:30,extractionPerWorker:.25,orePerCapacity:2});
function extractionPotential(c,workers,other=productiveEnvironment(c)){return Math.max(0,Math.min(c.oreDeposit,MATERIAL_RULES.stockLimit-c.ore,workers*c.minerals/100*MATERIAL_RULES.extractionPerWorker*other));}
