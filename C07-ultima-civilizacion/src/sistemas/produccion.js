function stepProduction(s,prev,ev,transport){
let {incoming,removed,emitted}=transport;let income=0;
 for(const c of prev){if(c.down>=0&&c.poll>=2&&prev[c.down].poll<1)ev.push({kind:'warning',text:`${label(c)} → ${label(prev[c.down])}: llega contaminación desde aguas arriba.`})}
 for(const c of s.cells){const activeEmission=c.industry*24*staffed(c)*condition(c)*(s.tech?.circular?.6:1),leak=(c.waste||0)*RULES.wasteLeak; c.waste=(c.waste||0)*RULES.wasteRetention+activeEmission*.35;const emission=activeEmission+leak;emitted+=emission;c.emission=emission;const fraction=c.lake?Math.min(.5,(prev[c.id].discharge||0)/Math.max(1,prev[c.id].lakeVolume+prev[c.id].discharge)*.5):.5;const raw=(.9-fraction)*prev[c.id].poll+incoming[c.id]+emission,rem=Math.min(raw,c.filter*22*staffed(c)*condition(c)*(s.tech?.purification?1.5:1));removed+=rem;c.poll=raw-rem;c.water=water(c);c.need=need(c);const ratio=Math.min(1,c.water/Math.max(1,c.need)),work=c.pop>0?Math.min(1,c.pop/Math.max(1,c.initialPop*.5))*(1-.35*c.stress)*(1-.45*(c.conflict?1:0))*condition(c)*(1-.65*c.flood):0;c.work=work;c.production=(c.fertility/17+c.farm*16*(s.tech?.irrigation?1.45:1))*ratio*work*(s.eventState?eventCropFactor(s,c):1);c.food+=c.production;c.goods+=Math.floor(c.industry*(4+c.minerals/25)*ratio*work);income+=(c.industry*2+c.pop/350)*ratio*work;}

return {income,removed,emitted};
}
