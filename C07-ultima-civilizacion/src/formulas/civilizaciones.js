// Read-only calculations; political state is owned by sistemas/civilizaciones.js.
function orientationFactor(s,effect,ownerId){if(!s.completeMode)return 1;const b=orientationBranch(civilizationAccount(s,ownerId).orientation?.suborientationId);return b&&(b.effectId===effect||b.effectId==='construction.*'&&effect.startsWith('construction.'))?b.factor:1;}
function secessionFunds(funds,residents,totalResidents){return round(funds*residents/totalResidents);}
