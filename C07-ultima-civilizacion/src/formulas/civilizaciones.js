// Read-only calculations; political state is owned by sistemas/civilizaciones.js.
function orientationFactor(s,effect,ownerId){
 if(!s.completeMode)return 1;
 const account=civilizationAccount(s,ownerId);
 const b=orientationBranch(account.orientation?.suborientationId);
 const construction=effect.startsWith('construction.');
 const branchFactor=b&&(b.effectId===effect||b.effectId==='construction.*'&&construction)?b.factor:1;
 const mutation=s.mapType==='island-1'&&account.mutationUnlocked&&b?.parentOrientationId!=='mutation'&&construction;
 return mutation?branchFactor*orientationBranch('mutation.adaptation').factor:branchFactor;
}
function secessionFunds(funds,residents,totalResidents){return round(funds*residents/totalResidents);}
