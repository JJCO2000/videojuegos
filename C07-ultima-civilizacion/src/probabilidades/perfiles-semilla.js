// Island profiles. The tails are clipped so exact zero and one have finite mass.
const SEED_PROFILE_RULES=Object.freeze({
 enabled:true,
 center:.5,
 spread:.23,
 adjustmentCycles:16
});

function gaussianSeedProfile(seed,domain){
 if(!SEED_PROFILE_RULES.enabled)return SEED_PROFILE_RULES.center;
 const radius=Math.sqrt(-2*Math.log(1-uniform(seed,0,domain,'radius')));
 const angle=2*Math.PI*uniform(seed,0,domain,'angle');
 return clamp(SEED_PROFILE_RULES.center+SEED_PROFILE_RULES.spread*radius*Math.cos(angle),0,1);
}

// Neutral leaves the contextual rate intact, while the tails reach zero and one.
function applySeedProfile(base,profile){
 const center=SEED_PROFILE_RULES.center,offset=profile-center;
 return offset<=0?base*profile/center:base+(1-base)*offset/(1-center);
}

function islandHazardProbability(s,id,turn,base){
 const hazard=s.naval?.hazards[id];
 if(!hazard||base===0||hazard.profile===SEED_PROFILE_RULES.center)return base;
 hazard.firstEligibleTurn??=turn;
 const elapsed=turn-hazard.firstEligibleTurn;
 // Once a disaster of this kind begins, other regions use local odds this cycle.
 if(s.eventState.current.some(e=>e.id===id))return base;
 const influence=clamp(1-elapsed/SEED_PROFILE_RULES.adjustmentCycles,0,1);
 return base+(applySeedProfile(base,hazard.profile)-base)*influence;
}
