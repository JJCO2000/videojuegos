function pollutionTransport(prev){
 const incoming=Array(prev.length).fill(0);let exported=0,decayed=0,removed=0,emitted=0;for(const c of prev){const fraction=pollutionFraction(c);const moving=fraction*c.poll;decayed+=POLLUTION_RULES.decayShare*c.poll;if(c.down>=0)incoming[c.down]+=moving;else exported+=moving}

return {incoming,exported,decayed,removed,emitted};
}
