// Numeric hydrology and water quality. Same arithmetic as XXXVIII.
const WATER_FORMULAS=Object.freeze({riverFlowThreshold:6,floodNoticeThreshold:.15,pollutedMarkerThreshold:.25,evaporation:.22,floodDivisor:2,qualityDischargeFactor:2.8,qualityLakeFactor:2,qualityBuffer:8,maxQualityLoss:.95,baseSupply:5,dischargeSupplyFactor:.75,lakeSupplyLimit:5,conditionSupplyFloor:.30});
function lakeWaterBalance(volume,inflow,capacity){let v=volume+inflow,e=Math.min(v,WATER_FORMULAS.evaporation*Math.sqrt(capacity));v-=e;const q=Math.max(0,v-capacity);return {evaporation:e,discharge:q,volume:v-q};}
function floodIntensity(q,flow,threshold){return clamp((q/Math.max(1,flow)-threshold)/WATER_FORMULAS.floodDivisor,0,1);}
function waterQualityLoss(poll,discharge,lakeVolume){return clamp(poll/(discharge*WATER_FORMULAS.qualityDischargeFactor+lakeVolume*WATER_FORMULAS.qualityLakeFactor+WATER_FORMULAS.qualityBuffer),0,WATER_FORMULAS.maxQualityLoss);}
function lakeSupplyContribution(c){return c.lake?Math.min(WATER_FORMULAS.lakeSupplyLimit,c.lakeVolume):0;}
function waterSupply(c){return round((WATER_FORMULAS.baseSupply+(c.discharge??c.flow)*WATER_FORMULAS.dischargeSupplyFactor+lakeSupplyContribution(c))*(1-qualityLoss(c))*(WATER_FORMULAS.conditionSupplyFloor+(1-WATER_FORMULAS.conditionSupplyFloor)*condition(c)) + c.filter*STRUCTURE_TYPES.filter.capacity.water*damagedLaborCoverage(c,'filter')*condition(c));}

function waterBalance(before,rain,evap,sea,cells){return {before,rain,evap,sea,after:cells.reduce((a,c)=>a+c.lakeVolume,0)};}
