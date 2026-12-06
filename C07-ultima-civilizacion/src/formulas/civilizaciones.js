// Read-only calculations; political state is owned by sistemas/civilizaciones.js.
const ISLAND_MASTERY_MULTIPLIER=1.5;

function deepenedOrientationFactor(factor){
 return 1+(factor-1)*ISLAND_MASTERY_MULTIPLIER;
}

function orientationFactor(s,effect,ownerId){
 if(!s.completeMode)return 1;
 const account=civilizationAccount(s,ownerId);
 const b=orientationBranch(account.orientation?.suborientationId);
 const construction=effect.startsWith('construction.');
 const applies=b&&(b.effectId===effect||b.effectId==='construction.*'&&construction);
 const mastery=s.mapType==='island-1'?account.mastery:null;
 const mastered=mastery&&orientationBranch(mastery.branch);
 const branchFactor=mastered?.effectId===effect?mastery.factor:applies?b.factor:1;
 const mutation=s.mapType==='island-1'&&account.mutationUnlocked&&b?.parentOrientationId!=='mutation'&&construction;
 return mutation?branchFactor*orientationBranch('mutation.adaptation').factor:branchFactor;
}
function secessionFunds(funds,residents,totalResidents){return round(funds*residents/totalResidents);}
