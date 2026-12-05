// Presentation-only navigation. The existing Worker and reset own the match.
function bindGameShell(){
 const front=$('frontDoor'), game=$('gameScreen');
 const laboratory=new URLSearchParams(location.search).has('laboratorio');
 const screens=[...front.querySelectorAll('[data-front-screen]')];
 const screenStack=[];
 const difficulties=$('campaignDifficulties');
 const difficultySelect=$('balanceDifficulty');
 const labels={normal:'Normal',hard:'Difícil',extreme:'Extremo',hell:'Infierno'};
 let current='home', difficulty='normal', started=false;
 const openPanel=id=>{
  for(const section of game.querySelectorAll('[data-game-panel]'))section.hidden=section.dataset.gamePanel!==id;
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
  const heading=screen==='game'?$('gameMenu'):screens.find(section=>!section.hidden)?.querySelector('h1, h2');
  heading?.focus();
  window.scrollTo(0,0);
 };
 const push=screen=>{
  if(current==='game')pause();
  screenStack.push(current);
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
 $('gameStatsToggle').onclick=()=>{
  const button=$('gameStatsToggle'), expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  $('stats').dataset.expanded=String(!expanded);
 };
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
  if(button.dataset.screenTo)push(button.dataset.screenTo);
  else if(button.hasAttribute('data-front-back'))show(screenStack.pop()??'home');
  else if(button.dataset.difficulty){difficulty=button.dataset.difficulty;push('setup');}
  else if(button.dataset.openPanel)openPanel(button.dataset.openPanel);
 });
 $('map').addEventListener('click',event=>{
  if(!laboratory&&event.target.closest('[data-i]')&&!active)openPanel('region');
 });
 $('map').addEventListener('keydown',event=>{
  if(!laboratory&&['Enter',' '].includes(event.key)&&event.target.dataset.i!==undefined&&!active)openPanel('region');
 });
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
