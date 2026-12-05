// Coordenadas de la cámara independientes del estado de la partida.
function bindMapCamera(map){
 const fingers=new Map();
 const controls=['mapZoomOut','mapZoomIn','mapFit'].map(id=>$(id));
 const maxZoom=3;
 const hud=[...document.querySelectorAll('.hud-tools,.hud-resources')];
 let bounds,regions,centerX,centerY,zoom=1,view,moved=false,suppressUntil=0;
 const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
 const point=event=>({x:event.clientX,y:event.clientY});
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

 function draw(){
  if(!bounds||!map.clientWidth||!map.clientHeight)return;
  const w=map.clientWidth,h=map.clientHeight;
  const area=map.getBoundingClientRect();
  const [left,right]=hud.map(el=>el.getBoundingClientRect());
  const hudBottom=Math.max(left.bottom,right.bottom)-area.top+6;
  const bottom=Math.min(56,h*.25);
  const top=Math.min(hudBottom,h*.42);
  const innerWidth=Math.max(0,2*Math.min(area.left+w/2-left.right,right.left-area.left-w/2)-18);
  const stackedFit=Math.min((w-24)/bounds.width,(h-top-bottom)/bounds.height);
  const sideFit=Math.min(innerWidth/bounds.width,(h-12-bottom)/bounds.height);
  const fitScale=Math.max(stackedFit,sideFit);
  const topInset=sideFit>stackedFit?12:top;
  if(zoom===1)centerY=bounds.height/2+(bottom-topInset)/(2*fitScale);
  const scale=fitScale*zoom;
  const width=w/scale,height=h/scale;
  // At close zoom the edge cells can move inside the unobstructed center.
  centerX=clamp(centerX,0,bounds.width);
  centerY=clamp(centerY,0,bounds.height);
  view={x:centerX-width/2,y:centerY-height/2,width,height,scale};
  map.setAttribute('viewBox',[view.x,view.y,width,height].join(' '));
  controls[0].disabled=zoom<=1;
  controls[1].disabled=zoom>=maxZoom;
 }

 function fit(){
  if(!bounds)return;
  zoom=1;
  centerX=bounds.width/2;
  centerY=bounds.height/2;
  draw();
 }

 function zoomAt(factor,previous,next=previous){
  if(!view)return;
  const area=map.getBoundingClientRect();
  const fixedX=view.x+(previous.x-area.left)/view.scale;
  const fixedY=view.y+(previous.y-area.top)/view.scale;
  const target=clamp(zoom*factor,1,maxZoom);
  const nextScale=view.scale*target/zoom;
  zoom=target;
  centerX=fixedX+(area.width/2-next.x+area.left)/nextScale;
  centerY=fixedY+(area.height/2-next.y+area.top)/nextScale;
  if(zoom===1)fit();else draw();
 }

 function zoomCenter(factor){
  const area=map.getBoundingClientRect();
  zoomAt(factor,{x:area.left+area.width/2,y:area.top+area.height/2});
 }

 // Treat a touch tap explicitly so a preceding map gesture cannot swallow the control's click.
 [()=>zoomCenter(1/1.3),()=>zoomCenter(1.3),fit].forEach((activate,index)=>{
  const control=controls[index];
  let tap,lastTouch=-Infinity;
  control.addEventListener('pointerdown',event=>{
   if(event.pointerType==='touch')tap={id:event.pointerId,...point(event)};
  });
  control.addEventListener('pointercancel',()=>{tap=null;});
  control.addEventListener('pointerup',event=>{
   if(tap?.id!==event.pointerId)return;
   const valid=distance(tap,point(event))<8&&document.elementFromPoint(event.clientX,event.clientY)===control;
   tap=null;
   if(!valid||control.disabled)return;
   lastTouch=performance.now();
   activate();
  });
  control.onclick=event=>{
   if(event.detail===0||performance.now()-lastTouch>500)activate();
  };
 });
 map.addEventListener('wheel',event=>{
  if(!view||event.ctrlKey)return;
  event.preventDefault();
  zoomAt(event.deltaY<0?1.16:1/1.16,point(event));
 },{passive:false});

 map.addEventListener('pointerdown',event=>{
  if(event.button!==0||fingers.size>=2)return;
  if(!fingers.size){moved=false;suppressUntil=0;}
  const position=point(event);
  fingers.set(event.pointerId,{position,start:position});
 });
 map.addEventListener('pointermove',event=>{
  const finger=fingers.get(event.pointerId);
  if(!finger||!view)return;
  const next=point(event),previous=finger.position;
  const other=[...fingers.entries()].find(([id])=>id!==event.pointerId)?.[1];
  if(!other&&!moved&&distance(finger.start,next)<6)return;
  moved=true;
  if(event.pointerType==='mouse'&&!map.hasPointerCapture(event.pointerId))map.setPointerCapture(event.pointerId);
  if(other){
   const span=distance(previous,other.position);
   if(span>0)zoomAt(distance(next,other.position)/span,midpoint(previous,other.position),midpoint(next,other.position));
  }else if(zoom>1){
   centerX-=(next.x-previous.x)/view.scale;
   centerY-=(next.y-previous.y)/view.scale;
   draw();
  }
  finger.position=next;
 });
 function end(event){
  if(!fingers.delete(event.pointerId))return;
  if(moved)suppressUntil=performance.now()+350;
 }
 map.addEventListener('pointerup',end);
 map.addEventListener('pointercancel',end);
 map.addEventListener('pointerleave',event=>{
  if(!map.hasPointerCapture(event.pointerId))end(event);
 });
 map.addEventListener('click',event=>{
  if(event.detail&&performance.now()<suppressUntil){
   event.stopImmediatePropagation();
   event.preventDefault();
  }
 },true);

 return {
  fit,
  draw,
  focusRegion(id){
   const center=regions?.get(id);
   if(!center)return;
   [centerX,centerY]=center;
   zoom=Math.max(zoom,1.15);
   draw();
  },
  setBounds(width,height,positions){
   regions=positions;
   const changed=!bounds||width!==bounds.width||height!==bounds.height;
   bounds={width,height};
   if(changed)fit();else draw();
  }
 };
}
