
function terrainHill(x,y,hillX,hillY){return 180*Math.exp(-((x-hillX)**2+(y-hillY)**2)/2.4);}
function terrainHeight(y,hill,draw){return y===N-1?20+Math.floor(draw*85):Math.round(100+(N-1-y)*85+hill+(draw-.5)*300);}
function terrainRain(draw){return 2+Math.floor(draw*3);}
