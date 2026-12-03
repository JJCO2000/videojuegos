'use strict';
// Research candidate, not runtime balance. Independently implemented directional
// moisture sweep inspired by Mapgen4 (Red Blob Games), and climate categories
// inspired by Unciv. No source code copied. See README and official references.
// Latitude in degrees; heights are existing game units, not metres. Other values
// are dimensionless game indices; constants are hypotheses, not physical estimates.
const CONFIG=Object.freeze({latSpan:12,minOrigin:-60,maxOrigin:60,heightScale:600,altitudeCooling:.25,coastMoisture:1,baseRainFraction:.22,orographicFactor:.55,desertRain:.14,forestRain:.25,coldTemperature:.36});
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
function hash(seed){let x=seed>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
function climateField(cells,seed,origin=CONFIG.minOrigin+(CONFIG.maxOrigin-CONFIG.minOrigin)*hash(seed^0x6d2b79f5)){
 if(!cells.length)throw Error('Empty world');
 const maxY=Math.max(...cells.map(c=>c.y)),minY=Math.min(...cells.map(c=>c.y));
 const byPos=new Map(cells.map(c=>[`${c.x},${c.y}`,c]));
 if(byPos.size!==cells.length||new Set(cells.map(c=>c.id)).size!==cells.length||cells.some(c=>!Number.isFinite(c.h)||!Number.isInteger(c.x)||!Number.isInteger(c.y)))throw Error('Invalid terrain');
 const result=new Map();
 for(const c of [...cells].sort((a,b)=>b.y-a.y||a.x-b.x||a.id-b.id)){
  const latitude=clamp(origin+CONFIG.latSpan*((maxY-c.y)/Math.max(1,maxY-minY)-.5),-90,90);
  const height=clamp(c.h/CONFIG.heightScale);
  const temperature=clamp(Math.cos(latitude*Math.PI/180)-CONFIG.altitudeCooling*height);
  const upwind=byPos.get(`${c.x},${c.y+1}`);
  // Fixed south-to-north prevailing direction is a limitation of current coast.
  const incoming=c.y===maxY?CONFIG.coastMoisture:(upwind?result.get(upwind.id).outgoing:0);
  const baseline=incoming*CONFIG.baseRainFraction;
  const orographic=Math.max(0,incoming-baseline-(1-height))*CONFIG.orographicFactor;
  const rain=clamp(baseline+orographic,0,incoming);
  const outgoing=incoming-rain;
  const climateClass=temperature<CONFIG.coldTemperature?'cold':rain<CONFIG.desertRain?'dry':rain>=CONFIG.forestRain?'humid':'temperate';
  result.set(c.id,{id:c.id,latitude,temperature,humidity:incoming,rain,outgoing,climateClass});
 }
 return [...result.values()].sort((a,b)=>a.id-b.id);
}
module.exports={CONFIG,climateField};
