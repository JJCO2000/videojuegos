const CLIMATE_LEGACY=Object.freeze({floodEvery:23,floodDuration:3,floodFactor:2.6,floodThreshold:1.35,droughtStart:24,droughtEvery:16,droughtDuration:5,droughtFactor:.43,warning:3});
function droughtCalendar(seed,next){const first=RULES.droughtStart+(seed%5),offset=next-first,phase=offset>=0?offset%RULES.droughtEvery:-1;return {phase,factor:phase>=0&&phase<RULES.droughtDuration?RULES.droughtFactor:1,until:offset<0?-offset:(RULES.droughtEvery-phase)%RULES.droughtEvery};}
function floodCalendar(seed,next){return (next+((seed>>>0)%7))%RULES.floodEvery;}
