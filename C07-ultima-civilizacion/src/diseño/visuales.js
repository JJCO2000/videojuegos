// R10. Cambiar aquí una referencia visual cambia todas sus apariciones, no el estado físico.
const VISUALS=Object.freeze({
 'indicator.food':{fill:'#d6c779'},
 'indicator.population':{fill:'#a4d7cd'},
 'visual.placeholder':{fill:'#8b8b8b'},
 "state.infrastructure.damaged":{fill:"#bd7370"},"action.repair.region":{fill:"#8cde87"},"action.repair.structure":{fill:"#5dc6e8"},
 "migration.group":{fill:"#f2e7c4"},"migration.mountain":{fill:"#9c856d"},"migration.lake":{fill:"#65a2ba"},"migration.flood":{fill:"#489ac2"},"state.remains":{fill:"#776c67"},"state.sanitation":{fill:"#916b93"},
 'event.rain':{fill:'#6fa9ce'},'event.drought':{fill:'#d5b478'},'event.flood':{fill:'#428fb5'},'event.landslide':{fill:'#9b795a'},'event.storm':{fill:'#879fb7'},'event.fire':{fill:'#ce7549'},'event.harvest':{fill:'#a8ce78'},'event.cropFailure':{fill:'#c3a15e'},'event.breakdown':{fill:'#bd7370'},'route.broken':{fill:'#b96652'},
 'ui.tool.close':{fill:'#a08779'},'ui.tool.relief':{fill:'#b2d38d'},'ui.tool.industry':{fill:'#a0a4a0'},'ui.tool.farm':{fill:'#d6c779'},'ui.tool.filter':{fill:'#82c8db'},'ui.tool.road':{fill:'#b1926a'},'ui.tool.housing':{fill:'#efecdb'},'action.repair.region':{fill:'#a9cfc4'},
 'state.enemyFog':{fill:'#35434d'},
 'entity.navalShip':{fill:'#f2c681'},'event.navalBattle':{fill:'#df8778'},
 'event.navalVoyage':{fill:'#f2c681'},'event.navalLandingLost':{fill:'#df8778'},'event.navalLandingRepelled':{fill:'#a4d7cd'},
 'map.sea':{fill:'#244a59'},'map.shore':{fill:'#8aaeb3'},'map.tile.hex':{fill:'#2b3931'},'map.tile.square':{fill:'#2b3931'},
 'terrain.mountain':{fill:'#a0a4a0'},'terrain.valley':{fill:'#819a6d'},'terrain.coast':{fill:'#93a897'},'terrain.forest':{fill:'#527d58'},'terrain.plain':{fill:'#a5ab78'},'terrain.desert':{fill:'#c6aa71'},
 'structure.industry':{fill:'#505050'},'structure.farm':{fill:'#e7bf54'},'structure.filter':{fill:'#5dc6e8'},'structure.housing':{fill:'#f5f1dd'},'route.road':{fill:'#9b714b'},'route.trade':{fill:'#b0df8c'},'water.lake':{fill:'#65a2ba'},'water.clean':{fill:'#68b0d0'},'water.polluted':{fill:'#333c41'},'state.flood':{fill:'#489ac2'},'map.background':{fill:'#294d60'},'map.selected':{fill:'#fff1ad'},'map.border':{fill:'#2b3931'},'map.waterArrow':{fill:'#8fd4f0'},'map.dotStroke':{fill:'#eee'},'state.empty':{fill:'#292e30',dot:'#111'},'state.conflict':{fill:'#695276',dot:'#a386b8'},'state.decline':{fill:'#865d52',dot:'#e36357'},'state.growth':{fill:'#567c57',dot:'#8cde87'},'state.stable':{fill:null,dot:'#dccb7e'}
});
function visualAsset(id,registry=VISUALS){if(!Object.hasOwn(registry,id))throw Error('Recurso visual ausente: '+id);const a=registry[id];return a.alias?resolveVisualAlias(id,registry,new Set()):a}
function resolveVisualAlias(id,registry,seen){if(seen.has(id)||!Object.hasOwn(registry,id))throw Error('Referencia visual inválida: '+id);seen.add(id);const a=registry[id];return a.alias?{...resolveVisualAlias(a.alias,registry,seen),...Object.fromEntries(Object.entries(a).filter(([key])=>key!=='alias'))}:a;}
function regionVisual(c,registry=VISUALS){return {terrain:visualAsset(c.terrainVisualId,registry),status:visualAsset('state.'+c.populationState,registry),trend:visualAsset('state.'+c.populationTrend,registry),structures:c.structureMarkers.map(m=>({...m,asset:visualAsset(m.visualId,registry)}))}}

// Optional local asset path. A visual-only substitution cannot mutate the Worker.
function visualImage(id,x,y,width,height,registry=VISUALS){const a=visualAsset(id,registry);if(!a.image)return '';if(!/^assets\/[a-zA-Z0-9_./-]+\.(png|webp|svg|jpg)$/.test(a.image)||a.image.split('/').includes('..'))throw Error('Ruta visual inválida: '+id);return `<image href="${typeof EMBEDDED_VISUALS!=='undefined'?(EMBEDDED_VISUALS[a.image]??a.image):a.image}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" pointer-events="none"/>`;}
