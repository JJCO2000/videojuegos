// LII: difficulty is only a deterministic multiplier table. A is internal.
const DIFFICULTIES=Object.freeze(Object.fromEntries([['reference',1,1],['normal',4,1],['hard',5,1],['extreme',8,1],['hell',12,4]].map(([id,wear,scarcity])=>[id,Object.freeze({wear,scarcity})])));
function difficultyWear(base,profile){return base*profile.wear;}
function difficultyExtraHazard(parts,profile){return (parts.scarcity+parts.chronic+parts.critical)*(profile.scarcity-1);}
