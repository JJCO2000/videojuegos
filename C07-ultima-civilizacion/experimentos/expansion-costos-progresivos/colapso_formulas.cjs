'use strict';
// Game-only coefficients. Same physical rules for manual and automatic play.
const P=Object.freeze({A:{wear:1,scarcity:1,chance:1,events:1},B3:{wear:1,scarcity:4,chance:.25,events:3},...Object.fromEntries([3,3.25,3.5,3.75,4,5,8,12].flatMap(w=>[1,2,4].map(d=>[`W${w}D${d}`,{wear:w,scarcity:d,chance:1,events:1}]))),...Object.fromEntries([5,8,12].flatMap(w=>[2,4].map(d=>[`C${w}D${d}`,{wear:w,scarcity:d,chance:.25,events:3}]))) });
function wear(base,profile){return base*profile.wear;}
function extraHazard(parts,profile){return (parts.scarcity+parts.chronic+parts.critical)*(profile.scarcity-1);}
function chance(p,profile){return Math.max(0,Math.min(1,p*profile.chance));}
function eventRisk(p,id,profile){return ['drought','flood','landslide','storm','wildfire','cropFailure','breakdown'].includes(id)?Math.min(1,p*profile.events):p;}
module.exports={P,wear,extraHazard,chance,eventRisk};
