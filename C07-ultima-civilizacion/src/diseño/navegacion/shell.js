// La navegación consulta el estado público del Worker.
var refreshNavigationPage, reflectTargetSelection;
function bindGameShell(){
 const front=$('frontDoor'), game=$('gameScreen');
 const laboratory=new URLSearchParams(location.search).has('laboratorio');
 const screens=[...front.querySelectorAll('[data-front-screen]')];
 const pages=new Map(screens.map(section=>[section.dataset.frontScreen,section]));
 const panels=new Map([...game.querySelectorAll('[data-game-panel]')].map(section=>[section.dataset.gamePanel,section]));
 for(const [id,section] of [...pages,...panels])section.id='navigation-'+id;
 const cardIds=new Set();
 for(const mount of document.querySelectorAll('[data-navigation]')){
  for(const card of GAME_NAVIGATION[mount.dataset.navigation]){
   const destination=card.page?pages.get(card.page):panels.get(card.panel);
   if(!destination||cardIds.has(card.id))throw Error('Acceso sin destino único: '+card.id);
   cardIds.add(card.id);
   const button=document.createElement('button');
   button.type='button';
   button.dataset.cardId=card.id;
   if(card.visualId)button.dataset.visualId=card.visualId;
   button.textContent=card.label;
   if(card.icon){
    button.textContent=card.icon;
    button.setAttribute('aria-label',card.label);
    button.title=card.label;
   }
   if(card.badge||card.value){
    const number=document.createElement('b');
    number.id=card.badge??card.value;
    if(card.badge)number.setAttribute('aria-hidden','true');
    button.append(number);
   }
   button.setAttribute('aria-controls',destination.id);
   if(card.page)button.dataset.screenTo=card.page;
   else {
    button.dataset.openPanel=card.panel;
    if(card.group)button.dataset.group='civilization';
   }
   if(card.primary)button.className='primary-action';
   mount.append(button);
  }
 }
 const screenStack=[];
 const difficulties=$('campaignDifficulties');
 const difficultySelect=$('balanceDifficulty');
 const labels={normal:'Normal',hard:'Difícil',extreme:'Extremo',hell:'Infierno'};
 let current='home', difficulty='normal', started=false;
 const inspector=$('gameInspector');
 const groupNav=$('gameNavigation');
 let panelTrigger=null;
 const shortcuts=[$('hudMore'),$('hudClock')];
 const panelButtons=[...game.querySelectorAll('[data-open-panel]')];
 const closePanel=(restoreFocus=false)=>{
  inspector.hidden=true;
  hideBuildTip();
  for(const button of panelButtons)button.setAttribute('aria-pressed','false');
  if(restoreFocus)panelTrigger?.focus({preventScroll:true});
 };
 const openPanel=(id,trigger)=>{
  if(id!=='build')hideBuildTip();
  panelTrigger=trigger??panelButtons.find(button=>button.dataset.openPanel===id);
  inspector.hidden=false;
  const grouped=!['region','build'].includes(id);
  groupNav.hidden=!grouped;
  inspector.dataset.panel=id;
  if(id==='region')$('regionExtended').open=false;
  for(const [panel,section] of panels)section.hidden=panel!==id;
  for(const button of panelButtons){
   const active=button.dataset.group?grouped:button.dataset.openPanel===id;
   button.setAttribute('aria-pressed',String(active));
  }
  if(id==='government')$('governmentUnavailable').hidden=Boolean(s?.completeMode);
  inspector.scrollTop=0;
  if(id==='region')mapCamera?.focusRegion(selected);
 };
 $('closeInspector').onclick=()=>{cancelTarget();closePanel(true);};
 reflectTargetSelection=()=>{
  showBuildTargeting();
  if(laboratory)return;
  $('cancelTarget').hidden=!active;
  for(const tool of $('tools').querySelectorAll('[data-type]'))tool.setAttribute('aria-pressed',String(tool.dataset.type===active));
  if(active&&inspector.dataset.panel!=='build')closePanel();
 };
 const cancelTarget=()=>{
  if(!active)return;
  active=null;
  hideBuildTip();
  $('notice').textContent='';
  reflectTargetSelection();
 };
 $('cancelTarget').onclick=cancelTarget;
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||laboratory||current!=='game')return;
  const expanded=shortcuts.find(shortcut=>shortcut.open);
  if(expanded){
   expanded.open=false;
   expanded.querySelector('summary').focus();
   return;
  }
  if(active){cancelTarget();return;}
  if(!inspector.hidden)closePanel(true);
 });
 const closeShortcuts=keep=>{
  for(const shortcut of shortcuts)if(shortcut!==keep)shortcut.open=false;
 };
 game.addEventListener('click',event=>{
  if(!laboratory)closeShortcuts(event.target.closest('.hud-popover'));
 });
 const show=screen=>{
  current=screen;
  closeShortcuts();
  document.body.dataset.screen=screen;
  front.hidden=screen==='game';
  game.hidden=screen!=='game';
  for(const section of screens)section.hidden=section.dataset.frontScreen!==screen;
  $('continueCampaign').disabled=!started;
  if(screen==='progress'){
   $('campaignProgress').textContent=started&&s
    ? $('cycle').textContent+' · Semilla '+s.seed+' · Consulta el historial desde la partida.'
    : 'Tu progreso aparecerá al iniciar una partida.';
  }
  if(screen==='setup'){
   $('campaignDifficulty').textContent='Dificultad '+labels[difficulty];
   $('campaignWarning').hidden=!started;
  }
  if(screen==='settings')$('campaignSpeed').value=$('speed').value;
  refreshNavigationPage();
  if(screen==='game'&&s&&mapCamera)renderMap();
  const heading=screen==='game'?$('hudMore').querySelector('summary'):screens.find(section=>!section.hidden)?.querySelector('h1, h2');
  heading?.focus();
  window.scrollTo(0,0);
 };
 const push=(screen,trigger,restore)=>{
  if(current==='game')pause();
  screenStack.push({screen:current,scroll:window.scrollY,trigger,restore,occurrence:trigger?.dataset.occurrenceId});
  show(screen);
 };
 for(const option of difficultySelect.options){
  if(!Object.hasOwn(labels,option.value))continue;
  const button=document.createElement('button');
  button.type='button';
  button.dataset.difficulty=option.value;
  button.textContent=labels[option.value];
  difficulties.append(button);
 }
 $('campaignSeed').value=$('seed').value;
 $('campaignSpeed').innerHTML=$('speed').innerHTML;
 $('campaignSpeed').onchange=()=>{$('speed').value=$('campaignSpeed').value;};
 $('shuffleCampaign').onclick=()=>{$('campaignSeed').value=crypto.getRandomValues(new Uint32Array(1))[0]||1;};
 $('gameMenu').onclick=()=>{pause();screenStack.length=0;show('home');};
 $('continueCampaign').onclick=()=>{screenStack.length=0;show('game');};
 $('campaignSetup').onsubmit=event=>{
  event.preventDefault();
  if(busy||!$('campaignSetup').checkValidity())return;
  const seed=Number($('campaignSeed').value);
  $('completeMode').checked=true;
  difficultySelect.value=difficulty;
  reset(seed,$('campaignMap').value);
  mapCamera.fit();
  started=true;
  screenStack.length=0;
  closePanel();
  show('game');
 };
 for(const root of [front,game])root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.screenTo)push(button.dataset.screenTo,button);
  else if(button.hasAttribute('data-front-back')){
   const from=screenStack.pop();
   from?.restore?.();
   show(from?.screen??'home');
   if(from){
    const trigger=from.occurrence?[...pages.get(from.screen).querySelectorAll('[data-occurrence-id]')].find(row=>row.dataset.occurrenceId===from.occurrence):from.trigger;
    const parent=trigger?.closest('.hud-popover');
    (parent&&!parent.open?parent.querySelector('summary'):trigger)?.focus({preventScroll:true});
    window.scrollTo(0,from.scroll);
   }
  }
  else if(button.dataset.difficulty){difficulty=button.dataset.difficulty;push('setup',button);}
  else if(button.dataset.openPanel){
   const trigger=button.closest('.game-dock');
   if(trigger&&button.getAttribute('aria-pressed')==='true'){cancelTarget();closePanel();}
   else{if(button.dataset.openPanel!=='build')cancelTarget();openPanel(button.dataset.openPanel,trigger?button:panelTrigger);}
  }
 });
 const selectMapRegion=()=>{if(!laboratory&&!active&&(inspector.hidden||inspector.dataset.panel!=='build'))openPanel('region');};
 $('map').addEventListener('click',event=>{
  const tile=event.target.closest('[data-i]');
  if(tile&&!s?.cells[+tile.dataset.i]?.hiddenByFog)selectMapRegion();
 });
 $('map').addEventListener('keydown',event=>{
  if(['Enter',' '].includes(event.key)&&event.target.dataset.i!==undefined)selectMapRegion();
 });
 const refreshPage=bindNavigationPages(pages,push,regionId=>{
  if(!s?.cells[regionId])return;
  if(s.cells[regionId].hiddenByFog){
   screenStack.length=0;
   closePanel();
   show('game');
   mapCamera?.focusRegion(regionId);
   return;
  }
  selected=regionId;
  render();
  screenStack.length=0;
  openPanel('region');
  show('game');
  mapCamera?.focusRegion(selected);
  $('map').querySelector('[data-i="'+selected+'"]')?.focus({preventScroll:true});
 },()=>current);
 $('deferSpecialization').onclick=()=>$('specializationDialog').close();
 $('dismissImportantNotice').onclick=()=>{$('importantNotice').hidden=true;};
 refreshNavigationPage=()=>{
  if(s){
   refreshIslandNotices(s);
   refreshSpecializationOffer(s);
   $('hudTurn').textContent=fmt(s.turn);
   $('hudPopulation').textContent=fmt(s.pop);
   $('hudFood').parentElement.hidden=s.mapType!=='island-1';
   $('hudFood').textContent=fmt(s.foodStock??0);
   $('hudFunds').textContent=fmt(s.funds);
   $('hudAlertCount').textContent=s.alerts.length?fmt(s.alerts.length):'';
   const cell=s.cells[selected];
   if(cell){
    $('quickPopulation').textContent=fmt(cell.pop);
    const island=s.mapType==='island-1';
    $('quickWaterLabel').textContent=island?'Contaminación':'Agua';
    $('quickWater').textContent=island?pct(cell.pollutionState?.ratio??0):fmt(cell.water)+' / '+cell.need;
    $('quickCondition').textContent=pct(cell.condition);
    $('regionAdvice').textContent=s.mapType==='island-1'?regionAdvice(cell):'';
    $('regionAdvice').hidden=!$('regionAdvice').textContent;
   }
  }
  refreshPage();
 };
 if(laboratory){
  shortcuts.forEach(shortcut=>{shortcut.open=true;});
  $('regionExtended').open=true;
  inspector.hidden=false;
  front.hidden=true;
  game.hidden=false;
  $('labControls').hidden=false;
  $('labControls').open=true;
  $('gameDiagnostics').hidden=false;
  $('gameNavigation').hidden=true;
  for(const panel of game.querySelectorAll('[data-game-panel]'))panel.hidden=false;
  document.body.dataset.lab='true';
 }else{
  $('regionQuick').after($('regionalMaintenance'));
  $('navigationLegend').append($('mapLegend'));
  mapCamera=bindMapCamera($('map'));
  const resize=new ResizeObserver(()=>{
   if(current==='game'&&s)renderMap();
  });
  resize.observe($('map').parentElement);
  closePanel();
  show('home');
 }
}
if(typeof location!=='undefined')bindGameShell();
