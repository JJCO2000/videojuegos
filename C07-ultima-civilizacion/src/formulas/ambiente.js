// Numeric hydrology and water quality. Same arithmetic as XXXVIII.
const WATER_FORMULAS=Object.freeze({evaporation:.22,floodDivisor:2});
function lakeWaterBalance(volume,inflow,capacity){let v=volume+inflow,e=Math.min(v,WATER_FORMULAS.evaporation*Math.sqrt(capacity));v-=e;const q=Math.max(0,v-capacity);return {evaporation:e,discharge:q,volume:v-q};}
function floodIntensity(q,flow,threshold){return clamp((q/Math.max(1,flow)-threshold)/WATER_FORMULAS.floodDivisor,0,1);}
function waterQualityLoss(poll,discharge,lakeVolume){return clamp(poll/(discharge*2.8+lakeVolume*2+8),0,.95);}
function waterSupply(c){return round((5+(c.discharge??c.flow)*.75+(c.lake?Math.min(5,c.lakeVolume):0))*(1-qualityLoss(c))*(.30+.70*condition(c)) + c.filter*STRUCTURE_TYPES.filter.capacity.water*damagedLaborCoverage(c,'filter')*condition(c));}

function waterBalance(before,rain,evap,sea,cells){return {before,rain,evap,sea,after:cells.reduce((a,c)=>a+c.lakeVolume,0)};}
