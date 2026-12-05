// Proyección visual escalonada. Las conexiones siguen llegando del motor.
function hexMapGeometry(cells){
 const positions=new Map(), occupied=new Set();
 const tileWidth=154, tileHeight=116;
 const ranks=key=>new Map([...new Set(cells.map(cell=>cell[key]))].sort((a,b)=>a-b).map((value,index)=>[value,index]));
 const columns=ranks('x'),rows=ranks('y');
 let width=tileWidth,height=tileHeight;
 for(const cell of cells){
  let col=columns.get(cell.x);
  const row=rows.get(cell.y);
  while(occupied.has(col+':'+row))col++;
  occupied.add(col+':'+row);
  const x=(col+.5+(row%2)/2)*tileWidth;
  const y=(row*.75+.5)*tileHeight;
  positions.set(cell.id,[x,y]);
  width=Math.max(width,x+tileWidth/2);
  height=Math.max(height,y+tileHeight/2);
 }
 return {positions,width,height:height+10,tileWidth,tileHeight};
}
function hexMapPoints(x,y,width,height){
 const dx=width/2,dy=height/2;
 return [[x,y-dy],[x+dx,y-dy/2],[x+dx,y+dy/2],[x,y+dy],[x-dx,y+dy/2],[x-dx,y-dy/2]]
  .map(point=>point.join(',')).join(' ');
}
