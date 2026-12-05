// La navegación consulta el estado público del Worker.
var refreshNavigationPage;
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
   button.textContent=card.label;
   button.setAttribute('aria-controls',destination.id);
   if(card.page)button.dataset.screenTo=card.page;
   else button.dataset.openPanel=card.panel;
   if(card.primary)button.className='primary-action';
   mount.append(button);
  }
 }
 const screenStack=[];
 const difficulties=$('campaignDifficulties');
 const difficultySelect=$('balanceDifficulty');
 const labels={normal:'Normal',hard:'Difícil',extreme:'Extremo',hell:'Infierno'};
 let current='home', difficulty='normal', started=false;
 const openPanel=id=>{
  for(const [panel,section] of panels)section.hidden=panel!==id;
  for(const button of $('gameNavigation').querySelectorAll('button')){
   button.setAttribute('aria-pressed',String(button.dataset.openPanel===id));
  }
  if(id==='government')$('governmentUnavailable').hidden=Boolean(s?.completeMode);
 };
 const show=screen=>{
  current=screen;
  front.hidden=screen==='game';
  game.hidden=screen!=='game';
  for(const section of screens)section.hidden=section.dataset.frontScreen!==screen;
  $('continueCampaign').disabled=!started;
  if(screen==='progress'){
   $('campaignProgress').textContent=started&&s
    ? $('cycle').textContent+' · Consulta el historial desde la partida.'
    : 'Tu progreso aparecerá al iniciar una partida.';
  }
  if(screen==='setup'){
   $('campaignDifficulty').textContent='Dificultad '+labels[difficulty];
   $('campaignWarning').hidden=!started;
  }
  if(screen==='settings')$('campaignSpeed').value=$('speed').value;
  refreshNavigationPage();
  const heading=screen==='game'?$('gameMenu'):screens.find(section=>!section.hidden)?.querySelector('h1, h2');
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
  reset(seed);
  started=true;
  screenStack.length=0;
  openPanel('region');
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
    trigger?.focus({preventScroll:true});
    window.scrollTo(0,from.scroll);
   }
  }
  else if(button.dataset.difficulty){difficulty=button.dataset.difficulty;push('setup',button);}
  else if(button.dataset.openPanel)openPanel(button.dataset.openPanel);
 });
 $('map').addEventListener('click',event=>{
  if(!laboratory&&event.target.closest('[data-i]')&&!active)openPanel('region');
 });
 $('map').addEventListener('keydown',event=>{
  if(!laboratory&&['Enter',' '].includes(event.key)&&event.target.dataset.i!==undefined&&!active)openPanel('region');
 });
 refreshNavigationPage=bindNavigationPages(pages,push,regionId=>{
  if(!s?.cells[regionId])return;
  selected=regionId;
  render();
  screenStack.length=0;
  openPanel('region');
  show('game');
  $('map').querySelector('[data-i="'+selected+'"]')?.focus({preventScroll:true});
 },()=>current);
 openPanel('region');
 if(laboratory){
  front.hidden=true;
  game.hidden=false;
  $('labControls').hidden=false;
  $('labControls').open=true;
  $('gameDiagnostics').hidden=false;
  $('gameNavigation').hidden=true;
  for(const panel of game.querySelectorAll('[data-game-panel]'))panel.hidden=false;
  document.body.dataset.lab='true';
 }else show('home');
}
if(typeof location!=='undefined')bindGameShell();
