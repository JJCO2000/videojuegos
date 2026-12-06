// Expected demographic rates, not independent stochastic draws. XXXVIII coefficients.
const DEMOGRAPHY=Object.freeze({base:.003,scarcity:.10,chronic:.07,pollution:.34,crowd:.06,criticalThreshold:.70,criticalFactor:1.5,birthRate:.075,stressMemory:.70,stressDeficit:.30,stressPollution:.10,birthPollution:.9,housingBirthFactor:2,foodStockLimit:80,goodsStockLimit:40,residentsPerEssentialUnit:12,residentsPerGoodsUnit:45});
function demographicStress(stress,deficit,poison){const R=DEMOGRAPHY;return clamp(R.stressMemory*stress+R.stressDeficit*deficit+R.stressPollution*poison,0,1);}
function mortalityComponents(deficit,stress,poison,crowd){const R=DEMOGRAPHY;return {base:R.base,scarcity:R.scarcity*deficit,chronic:R.chronic*stress,pollution:R.pollution*poison**2,crowd:R.crowd*crowd,critical:Math.max(0,stress-R.criticalThreshold)*R.criticalFactor};}
function demographicHazard(parts){return clamp(parts.base+parts.scarcity+parts.chronic+parts.pollution+parts.crowd+parts.critical,0,1);}
function demographicBirthRate(fs,ws,poison,stress,pop,housing){const R=DEMOGRAPHY;return R.birthRate*fs*ws*Math.max(0,1-R.birthPollution*poison)*(1-stress)*Math.max(0,1-pop/(Math.max(1,housing)*R.housingBirthFactor));}

function demographicFlows(old,hazard,birthRate,dCarry,bCarry){const expectedD=old*hazard+dCarry,dead=Math.min(old,Math.floor(expectedD+1e-9));const expectedB=old*birthRate+bCarry,born=old-dead>0?Math.floor(expectedB):0;return {dead,born,dCarry:dead===old?0:expectedD-dead,bCarry:old-dead>0?expectedB-born:0};}

function populationTotal(s){return s.cells.reduce((n,c)=>n+c.pop,0)+(s.migration?.groups.reduce((n,g)=>n+g.people,0)??0)}
function need(c){return Math.ceil(c.pop/DEMOGRAPHY.residentsPerEssentialUnit)}
