const PRODUCTION_FACTORS=Object.freeze({legacyWorkPopulationShare:.5,subsistenceIncomeDivisor:350,stress:.35,conflict:.45,flood:.65,fertilityDivisor:17});
function productiveEnvironment(c,initial=1){const R=PRODUCTION_FACTORS;return initial*(1-R.stress*c.stress)*(1-R.conflict*(c.conflict?1:0))*condition(c)*(1-R.flood*c.flood);}
function legacyProductionWork(c){return c.pop>0?productiveEnvironment(c,Math.min(1,c.pop/Math.max(1,c.initialPop*PRODUCTION_FACTORS.legacyWorkPopulationShare))):0;}

function activeIndustryEmission(c,s,materialThroughput){return s.materialMode?materialThroughput*STRUCTURE_TYPES.industry.capacity.pollution*techValue(s,'circular',1,c.ownerId)*orientationFactor(s,'industryEmission',c.ownerId):c.industry*STRUCTURE_TYPES.industry.capacity.pollution*damagedLaborCoverage(c,'industry')*condition(c)*techValue(s,'circular',1,c.ownerId);}

function filterRemoval(c,s,raw){return Math.min(raw,c.filter*STRUCTURE_TYPES.filter.capacity.pollutionRemoval*damagedLaborCoverage(c,'filter')*condition(c)*techValue(s,'purification',1,c.ownerId));}

function staffedFoodOutput(c,s,l,ratio,other){return (c.fertility/PRODUCTION_FACTORS.fertilityDivisor*l.subsistence+c.farm*STRUCTURE_TYPES.farm.capacity.food*techValue(s,'irrigation',1,c.ownerId)*damagedLaborCoverage(c,'farm')*orientationFactor(s,'farmOutput',c.ownerId))*ratio*other*eventCropFactor(s,c);}

function materialGoodsOutput(c,materialThroughput){return Math.floor(materialThroughput*(STRUCTURE_TYPES.industry.capacity.goodsBase+c.minerals/STRUCTURE_TYPES.industry.capacity.goodsMineralDivisor));}

function materialIndustryIncome(c,materialThroughput,l,ratio,other){return materialThroughput*STRUCTURE_TYPES.industry.capacity.funds+c.pop/PRODUCTION_FACTORS.subsistenceIncomeDivisor*l.subsistence*ratio*other;}

function staffedGoodsOutput(c,ratio,other){return Math.floor(c.industry*(STRUCTURE_TYPES.industry.capacity.goodsBase+c.minerals/STRUCTURE_TYPES.industry.capacity.goodsMineralDivisor)*ratio*other*damagedLaborCoverage(c,'industry'));}

function staffedIndustryIncome(c,l,ratio,other){return (c.industry*STRUCTURE_TYPES.industry.capacity.funds*damagedLaborCoverage(c,'industry')+c.pop/PRODUCTION_FACTORS.subsistenceIncomeDivisor*l.subsistence)*ratio*other;}

function legacyFoodOutput(c,s,ratio,work){return (c.fertility/PRODUCTION_FACTORS.fertilityDivisor+c.farm*STRUCTURE_TYPES.farm.capacity.food*techValue(s,'irrigation',1,c.ownerId))*ratio*work*(s.eventState?eventCropFactor(s,c):1);}

function legacyGoodsOutput(c,ratio,work){return Math.floor(c.industry*(STRUCTURE_TYPES.industry.capacity.goodsBase+c.minerals/STRUCTURE_TYPES.industry.capacity.goodsMineralDivisor)*ratio*work);}

function legacyIndustryIncome(c,ratio,work){return (c.industry*STRUCTURE_TYPES.industry.capacity.funds+c.pop/PRODUCTION_FACTORS.subsistenceIncomeDivisor)*ratio*work;}
