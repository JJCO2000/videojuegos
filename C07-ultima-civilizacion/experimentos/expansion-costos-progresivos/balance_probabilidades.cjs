'use strict';
// Hypothetical game parameters only; A is untouched. Factors are per eligible proposal.
const PROFILES=Object.freeze({A:{},H:{cost:2,crew:12,ore:2,remote:true},P10:{base:.10},P25:{chance:.25},S1:{base:.10,saturation:1},S3:{base:.10,saturation:3},C12:{cadence:12},E1:{eventBlock:true},E3:{eventRate:3},R5:{travel:5},R20:{travel:20},W1:{workRisk:.08},W3:{workRisk:.24},D2:{scarcity:2},D4:{scarcity:4},L1:{logistics:true},B1:{base:.10,saturation:1,eventBlock:true,travel:5},B2:{chance:.25,saturation:1,workRisk:.08,scarcity:2},B3:{chance:.25,eventRate:3,scarcity:4}});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function proposal(p,base,n,profile,blocked,connected){if(p<=0)return 0;if(profile.eventBlock&&blocked)return 0;if(profile.logistics&&!connected)return 0;return clamp(p*(profile.base===undefined?1:profile.base/base)*(profile.chance??1)/(1+(profile.saturation??0)*n));}
function travelRisk(p,profile){return clamp(p*(profile.travel??1));}
function eventRisk(p,id,profile){return ['drought','flood','landslide','storm','wildfire','cropFailure','breakdown'].includes(id)?clamp(p*(profile.eventRate??1)):p;}
// Workplace hazard applies to a bounded fraction of residents exposed to an automatic worksite, not to all residents.
function workHazard(pop,works,rough,profile){return Math.min(1,works*12/Math.max(1,pop))*(profile.workRisk??0)*(rough?2:1);}
function scarcityHazard(parts,profile){return (parts.scarcity+parts.chronic+parts.critical)*((profile.scarcity??1)-1);}
module.exports={PROFILES,proposal,travelRisk,eventRisk,workHazard,scarcityHazard};
