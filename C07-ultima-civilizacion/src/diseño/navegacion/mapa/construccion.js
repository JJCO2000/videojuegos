const PLAYER_BUILD_TOOLS=Object.freeze({
 farm:'Produce Alimento. Puedes pagar la obra con Fondos o con Alimento sobrante de tu civilización.',
 relief:'Compra raciones para una región con falta de Alimento. Una entrega por ciclo.',
 industry:'Produce bienes e ingresos en fondos. Consume minerales y puede contaminar.',
 housing:'Aumenta la capacidad de población. La comunidad necesita alimento para crecer.',
 filter:'Reduce la contaminación del río.',
 repair:'Recupera infraestructura deteriorada.'
});

function buildRegionAt(x,y){
 return document.elementFromPoint(x,y)?.closest('#map .region[data-i]');
}

function canTargetBuild(cell){
 return !!cell&&!cell.hiddenByFog&&(!s.controlledOwnerId||cell.ownerId===s.controlledOwnerId);
}

function showBuildTargeting(){
 if(document.body?.dataset.screen!=='game')return;
 const mode=active??(drag?.moved?drag.t:null);
 $('buildPaymentChoice').hidden=quoteFor(s?.cells[selected],mode)?.foodCost===undefined;
 const map=$('map');
 map.dataset.buildMode=mode??'';
 for(const tile of map.querySelectorAll('.region[data-i]')){
  tile.classList.toggle('build-target',Boolean(mode&&canTargetBuild(s?.cells[Number(tile.dataset.i)])));
 }
}

const BUILD_TIPS=Object.freeze({introUses:2,duration:2800,holdDelay:550,storageKey:'c07.build-tips'});
let buildTipTimer;
let buildTipUses;
function hideBuildTip(){
 clearTimeout(buildTipTimer);
 $('buildHint').hidden=true;
}
function showBuildTip(tool,onDemand=false){
 const text=PLAYER_BUILD_TOOLS[tool];
 if(!text||!isCompactBuildMode())return false;
 if(!onDemand){
  if(!buildTipUses){
   try{buildTipUses=JSON.parse(localStorage.getItem(BUILD_TIPS.storageKey))??{};}
   catch{buildTipUses={};}
  }
  const uses=buildTipUses[tool]??0;
  if(uses>=BUILD_TIPS.introUses)return false;
  buildTipUses[tool]=uses+1;
  try{localStorage.setItem(BUILD_TIPS.storageKey,JSON.stringify(buildTipUses));}catch{}
 }
 clearTimeout(buildTipTimer);
 const tip=$('buildHint');
 tip.textContent=text;
 tip.hidden=false;
 buildTipTimer=setTimeout(hideBuildTip,BUILD_TIPS.duration);
 return true;
}


function regionAdvice(cell){
 if(!cell.pop)return 'Sin habitantes. Revisa el alimento y los daños antes de invertir.';
 if(cell.diagnostic?.foodShort>0)return 'Falta Alimento. Construye una granja o envía raciones de emergencia.';
 if(cell.condition<.7)return 'Infraestructura deteriorada. Usa Reparar.';
 if(cell.lastDelta<0)return 'La población está bajando. Abre Ver detalle para ver las causas.';
 return '';
}
