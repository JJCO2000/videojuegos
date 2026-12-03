function pollutionTransport(prev){
 const incoming=Array(COUNT).fill(0);let exported=0,decayed=0,removed=0,emitted=0;for(const c of prev){const fraction=c.lake?Math.min(.5,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*.5):.5;const moving=fraction*c.poll;decayed+=.1*c.poll;if(c.down>=0)incoming[c.down]+=moving;else exported+=moving}

return {incoming,exported,decayed,removed,emitted};
}
