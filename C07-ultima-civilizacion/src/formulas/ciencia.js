const SCIENCE_RULES=Object.freeze({scienceRate:1});
function researchProgress(healthy){return Math.max(.2,healthy/350)*RULES.scienceRate;}
