
const WORLD_RULES=Object.freeze({hillAmplitude:180,hillWidth:2.4,coastHeight:20,coastVariation:85,inlandHeight:100,inlandRowHeight:85,inlandVariation:300,rainBase:2,rainVariation:3,mountainPopulation:45,basePopulation:65,populationVariation:35,housingMultiplier:1.15,lakeDepthDivisor:12,lakeInitialFill:.65,initialFood:12,initialGoods:3,initialFunds:110,valleyFlowThreshold:8});
function terrainHill(x,y,hillX,hillY){return WORLD_RULES.hillAmplitude*Math.exp(-((x-hillX)**2+(y-hillY)**2)/WORLD_RULES.hillWidth);}
function terrainHeight(y,hill,draw){return y===N-1?WORLD_RULES.coastHeight+Math.floor(draw*WORLD_RULES.coastVariation):Math.round(WORLD_RULES.inlandHeight+(N-1-y)*WORLD_RULES.inlandRowHeight+hill+(draw-.5)*WORLD_RULES.inlandVariation);}
function terrainRain(draw){return WORLD_RULES.rainBase+Math.floor(draw*WORLD_RULES.rainVariation);}
