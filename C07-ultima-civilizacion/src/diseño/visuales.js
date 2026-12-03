// Único registro de apariencia provisional. No importar al motor ni al Worker.
const VISUALS=Object.freeze({
 'terrain.mountain':{color:'#777b83'}, 'terrain.valley':{color:'#87ab74'}, 'terrain.coast':{color:'#78b4c0'}, 'terrain.forest':{color:'#395f44'}, 'terrain.plain':{color:'#bdba79'}, 'terrain.desert':{color:'#d2ae72'},
 'structure.industry':{color:'#505050'}, 'structure.farm':{color:'#e7bf54'}, 'structure.filter':{color:'#5dc6e8'}, 'structure.housing':{color:'#f5f1dd'}, 'route.road':{color:'#9b714b'},
 'state.empty':{color:'#292e30',dot:'#111'}, 'state.conflict':{color:'#695276'}, 'state.loss':{color:'#865d52',dot:'#e36357'}, 'state.growth':{color:'#567c57',dot:'#8cde87'}, 'state.stable':{color:'#8c9771',dot:'#dccb7e'}, 'state.flood':{color:'#489ac2'}, 'water.lake':{color:'#65a2ba'}, 'water.clean':{color:'#68b0d0'}, 'water.polluted':{color:'#333c41'}, 'route.trade':{color:'#b0df8c'}, 'map.background':{color:'#294d60'}, 'map.selected':{color:'#fff1ad'}, 'map.border':{color:'#2b3931'}
});
function visual(id){const v=VISUALS[id];if(!v)throw Error('Referencia visual ausente: '+id);return v}
function regionVisual(c){return !c.pop?'state.empty':c.conflict?'state.conflict':c.lastDelta<0?'state.loss':c.lastDelta>0?'state.growth':'state.stable'}
