// Cada fila identifica un acceso, su destino y el grupo donde se muestra.
const GAME_NAVIGATION = Object.freeze({
 home: [
  {id:'home.play', label:'Jugar', page:'play', primary:true},
  {id:'home.guide', label:'Cómo jugar', page:'guide'},
  {id:'home.progress', label:'Progreso', page:'progress'}
 ],
 homeUtilities: [
  {id:'home.shop', label:'Tienda', page:'shop'},
  {id:'home.settings', label:'Ajustes', page:'settings'}
 ],
 play: [{id:'play.new', label:'Nueva partida', page:'difficulty', primary:true}],
 game: [
  {id:'game.data', label:'Datos', page:'data'},
  {id:'game.shop', label:'Tienda', page:'shop'},
  {id:'game.settings', label:'Ajustes', page:'settings'}
 ],
 alerts: [{id:'game.disasters', label:'Desastres', page:'disasters', icon:'!', badge:'hudAlertCount'}],
 resources: [
  {id:'game.populationValue', visualId:'indicator.population', label:'Población', page:'indicators', value:'hudPopulation'},
  {id:'game.foodValue', visualId:'indicator.food', label:'Alimento', page:'indicators', value:'hudFood'},
  {id:'game.fundsValue', label:'Fondos', page:'indicators', value:'hudFunds'}
 ],
 data: [
  {id:'data.indicators', label:'Indicadores del mundo', page:'indicators'},
  {id:'data.population', visualId:'indicator.population', label:'Evolución de la población', page:'population'},
  {id:'data.legend', label:'Leyenda del mapa', page:'legend'}
 ],
 dock: [
  {id:'game.region', label:'Región', panel:'region'},
  {id:'game.build', label:'Construir', panel:'build'},
  {id:'game.civilization', label:'Civilización', panel:'science', group:true}
 ],
 inspector: [
  {id:'game.science', label:'Ciencia', panel:'science'},
  {id:'game.government', label:'Gobierno', panel:'government'},
  {id:'game.trade', label:'Comercio', panel:'trade'},
  {id:'game.history', label:'Historia', panel:'history'}
 ]
});
