const SOCIETY_RULES=Object.freeze({unrestRate:.14,unrestDecay:.82,unrestThreshold:.60,flightThreshold:.42,flightRate:.15,reliefEffect:.34});
function socialUnrest(pop,unrest,scarcity,loss,contagion,crowd){return pop?clamp(RULES.unrestDecay*unrest+RULES.unrestRate*scarcity+.10*loss+.08*contagion+.12*crowd-.05*(1-scarcity),0,1):0;}
