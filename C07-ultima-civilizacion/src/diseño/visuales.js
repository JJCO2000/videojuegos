// R10. Cambiar aquí una referencia visual cambia todas sus apariciones, no el estado físico.
const VISUALS=Object.freeze({
 "scene.worldDry":{fill:"#c9aa70"},
 "scene.localDry":{fill:"#b68a4d"},
 "scene.wetGreen":{fill:"#63a846"},
 "scene.vegetationLost":{fill:"#5a4635"},
 "scene.cropStress":{fill:"#a46632"},
 "scene.cropAbundant":{fill:"#c9db58"},
 "scene.infrastructureWear":{fill:"#5f4038"},
 "scene.abandoned":{fill:"#313638"},
 "scene.localFlood":{fill:"#4599c9"},
 "scene.rain":{fill:"#d1edff"},
 "scene.fire":{fill:"#ed7534"},
 "scene.storm":{fill:"#4b536f"},
 "scene.civilConflict":{fill:"#a36baf"},
 'visual.placeholder':{fill:'#8b8b8b'},
 "state.infrastructure.damaged":{fill:"#bd7370"},"action.repair.region":{fill:"#8cde87"},"action.repair.structure":{fill:"#5dc6e8"},
 "migration.group":{fill:"#f2e7c4"},"migration.mountain":{fill:"#9c856d"},"migration.lake":{fill:"#65a2ba"},"migration.flood":{fill:"#489ac2"},"state.remains":{fill:"#776c67"},"state.sanitation":{fill:"#916b93"},
 'event.rain':{fill:'#6fa9ce'},'event.drought':{fill:'#d5b478'},'event.flood':{fill:'#428fb5'},'event.landslide':{fill:'#9b795a'},'event.storm':{fill:'#879fb7'},'event.fire':{fill:'#ce7549'},'event.harvest':{fill:'#a8ce78'},'event.cropFailure':{fill:'#c3a15e'},'event.breakdown':{fill:'#bd7370'},'route.broken':{fill:'#b96652'},
 'terrain.mountain':{fill:'#a0a4a0'},'terrain.valley':{fill:'#819a6d'},'terrain.coast':{fill:'#93a897'},'terrain.forest':{fill:'#527d58'},'terrain.plain':{fill:'#a5ab78'},'terrain.desert':{fill:'#c6aa71'},
 'structure.industry':{fill:'#505050'},'structure.farm':{fill:'#e7bf54'},'structure.filter':{fill:'#5dc6e8'},'structure.housing':{fill:'#f5f1dd'},'route.road':{fill:'#9b714b'},'route.trade':{fill:'#b0df8c'},'water.lake':{fill:'#65a2ba'},'water.clean':{fill:'#68b0d0'},'water.polluted':{fill:'#333c41'},'state.flood':{fill:'#489ac2'},'map.background':{fill:'#294d60'},'map.selected':{fill:'#fff1ad'},'map.border':{fill:'#2b3931'},'map.waterArrow':{fill:'#8fd4f0'},'map.dotStroke':{fill:'#eee'},'state.empty':{fill:'#292e30',dot:'#111'},'state.conflict':{fill:'#695276',dot:'#a386b8'},'state.decline':{fill:'#865d52',dot:'#e36357'},'state.growth':{fill:'#567c57',dot:'#8cde87'},'state.stable':{fill:null,dot:'#dccb7e'}
});
function visualAsset(id,registry=VISUALS){if(!Object.hasOwn(registry,id))throw Error('Recurso visual ausente: '+id);const a=registry[id];return a.alias?resolveVisualAlias(id,registry,new Set()):a}
function resolveVisualAlias(id,registry,seen){if(seen.has(id)||!Object.hasOwn(registry,id))throw Error('Referencia visual inválida: '+id);seen.add(id);const a=registry[id];return a.alias?{...resolveVisualAlias(a.alias,registry,seen),...Object.fromEntries(Object.entries(a).filter(([key])=>key!=='alias'))}:a;}
function regionVisual(c,registry=VISUALS){return {terrain:visualAsset(c.terrainVisualId,registry),status:visualAsset('state.'+c.populationState,registry),trend:visualAsset('state.'+c.populationTrend,registry),structures:c.structureMarkers.map(m=>({...m,asset:visualAsset(m.visualId,registry)}))}}

// Optional local asset path. A visual-only substitution cannot mutate the Worker.
function visualImage(id,x,y,width,height,registry=VISUALS){const a=visualAsset(id,registry);if(!a.image)return '';if(!/^assets\/[a-zA-Z0-9_./-]+\.(png|webp|svg|jpg)$/.test(a.image)||a.image.split('/').includes('..'))throw Error('Ruta visual inválida: '+id);return `<image href="${typeof EMBEDDED_VISUALS!=='undefined'?(EMBEDDED_VISUALS[a.image]??a.image):a.image}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" pointer-events="none"/>`;}

function sceneMarkup(layer,x,y,w=154,h=103){
 const {visualId:id,intensity:i,cardId}=layer,fill=visualAsset(id).fill,asset=visualImage(id,x,y,w,h);
 const open='<g data-visual-card="'+cardId+'" pointer-events="none">',close='</g>';
 if(asset)return open+asset+close;
 const rect=(opacity)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+fill+'" opacity="'+opacity+'"/>';
 if(id==='scene.rain')return open+Array.from({length:12},(_,j)=>{const a=x+8+(j%6)*25,b=y+9+Math.floor(j/6)*44;return '<path d="M'+a+' '+b+'l-6 16" stroke="'+fill+'" stroke-width="2" opacity=".85"/>';}).join('')+close;
 if(id==='scene.cropStress'||id==='scene.cropAbundant')return open+Array.from({length:4},(_,j)=>'<path d="M'+(x+13+j*12)+' '+(y+65)+'v22" stroke="'+fill+'" stroke-width="5" opacity="'+i+'"/>').join('')+close;
 if(id==='scene.infrastructureWear')return open+'<path d="M'+(x+w-20)+' '+(y+10)+'l-11 14 8 7 -9 15" stroke="'+fill+'" stroke-width="3" opacity="'+i+'" fill="none"/>'+close;
 if(id==='scene.fire')return open+'<path d="M'+(x+12)+' '+(y+36)+'q-8 -14 4 -28 q0 10 7 12 q7 -13 10 -17 q10 24 -5 35Z" fill="'+fill+'" opacity=".9"/>'+close;
 if(id==='scene.civilConflict')return open+'<path d="M'+(x+w-33)+' '+(y+64)+'l19 19m0 -19l-19 19" stroke="'+fill+'" stroke-width="5" opacity=".9"/>'+close;
 return open+rect(id==='scene.localFlood'?Math.min(.85,.35+i*.5):id==='scene.abandoned'?.45:Math.min(.78,i*.8))+close;
}
