// Expected demographic rates, not independent stochastic draws. XXXVIII coefficients.
const DEMOGRAPHY=Object.freeze({base:.003,scarcity:.10,chronic:.07,pollution:.34,crowd:.06,criticalThreshold:.70,criticalFactor:1.5,birthRate:.075,stressMemory:.70,stressDeficit:.30,stressPollution:.10,birthPollution:.9,housingBirthFactor:2});
function demographicStress(stress,deficit,poison){const R=DEMOGRAPHY;return clamp(R.stressMemory*stress+R.stressDeficit*deficit+R.stressPollution*poison,0,1);}
function mortalityComponents(deficit,stress,poison,crowd){const R=DEMOGRAPHY;return {base:R.base,scarcity:R.scarcity*deficit,chronic:R.chronic*stress,pollution:R.pollution*poison**2,crowd:R.crowd*crowd,critical:Math.max(0,stress-R.criticalThreshold)*R.criticalFactor};}
function demographicHazard(parts){return clamp(parts.base+parts.scarcity+parts.chronic+parts.pollution+parts.crowd+parts.critical,0,1);}
function demographicBirthRate(fs,ws,poison,stress,pop,housing){const R=DEMOGRAPHY;return R.birthRate*fs*ws*Math.max(0,1-R.birthPollution*poison)*(1-stress)*Math.max(0,1-pop/(Math.max(1,housing)*R.housingBirthFactor));}
