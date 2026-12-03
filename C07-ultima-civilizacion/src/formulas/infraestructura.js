const INFRASTRUCTURE_RULES=Object.freeze({wear:.006,conflictWear:.012,floodWear:.06,repairGain:.48});
function infrastructureDamage(turn,scarcity,conflict,flood,techFactor){return Math.min(1,turn/40)*(RULES.wear*(.55+.45*(scarcity||0))+RULES.conflictWear*(conflict?1:0)+RULES.floodWear*(flood||0))*techFactor;}
