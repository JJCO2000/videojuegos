const PLAYER_BUILD_TOOLS=Object.freeze({
 industry:'Genera bienes. Consume minerales y agua, y contamina.',
 housing:'Aumenta la capacidad de población. La comunidad necesita agua y alimento para crecer.',
 filter:'Mejora el agua contaminada. Sirve donde hay agua por tratar.',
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
 const map=$('map');
 map.dataset.buildMode=mode??'';
 for(const tile of map.querySelectorAll('.region[data-i]')){
  tile.classList.toggle('build-target',Boolean(mode&&canTargetBuild(s?.cells[Number(tile.dataset.i)])));
 }
 const hint=$('buildHint');
 hint.hidden=!mode||!Object.hasOwn(PLAYER_BUILD_TOOLS,mode);
 hint.textContent=hint.hidden?'':PLAYER_BUILD_TOOLS[mode];
}


function regionAdvice(cell){
 if(!cell.pop)return 'Sin habitantes. Revisa agua y alimento antes de invertir.';
 if(cell.diagnostic?.waterShort>0)return cell.poison>0?'Falta agua potable. Usa Tratamiento.':'Falta agua. Tratamiento solo sirve si hay agua contaminada.';
 if(cell.diagnostic?.foodShort>0)return 'Falta alimento. La comunidad puede iniciar una granja si tiene agua y trabajadores.';
 if(cell.condition<.7)return 'Infraestructura deteriorada. Usa Reparar.';
 if(cell.lastDelta<0)return 'La población está bajando. Abre Ver detalle para ver las causas.';
 return '';
}
