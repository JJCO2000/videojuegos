const MATERIAL_RULES=Object.freeze({depositMultiplier:10,stockLimit:30,extractionPerWorker:.25,orePerCapacity:2});
function extractionPotential(c,workers,other=productiveEnvironment(c)){return Math.max(0,Math.min(c.oreDeposit,MATERIAL_RULES.stockLimit-c.ore,workers*c.minerals/100*MATERIAL_RULES.extractionPerWorker*other));}

function mineralConsumption(desired,stock){const required=desired*MATERIAL_RULES.orePerCapacity,consumed=Math.min(required,stock),throughput=consumed/MATERIAL_RULES.orePerCapacity;return {required,consumed,throughput};}

function mineralBalance(prev,cells){const sum=(a,k)=>a.reduce((n,c)=>n+c[k],0);const total=k=>cells.reduce((n,c)=>n+c.materials[k],0);return {before:sum(prev,'ore'),after:sum(cells,'ore'),depositBefore:sum(prev,'oreDeposit'),depositAfter:sum(cells,'oreDeposit'),extracted:total('extracted'),consumed:total('consumed'),imports:total('imports'),exports:total('exports')};}
