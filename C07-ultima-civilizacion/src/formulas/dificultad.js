// XLVII: deterministic game balance; opt-in profiles, not empirical rates. A untouched.
const DIFFICULTIES=Object.freeze(Object.fromEntries([['reference','A · Referencia',1,1],['normal','Normal experimental',4,1],['hard','Difícil experimental',5,1],['extreme','Extremo experimental',8,1],['hell','Infierno experimental',12,4]].map(([id,name,wear,scarcity])=>[id,Object.freeze({id,name,wear,scarcity,status:'experimental',mode:'settlement'})])));
function difficultyWear(base,profile){return base*profile.wear;}
function difficultyExtraHazard(parts,profile){return (parts.scarcity+parts.chronic+parts.critical)*(profile.scarcity-1);}
