'use strict';
// Real Chromium, exact generated builds, existing UI; no runtime source modifications.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright'),m=require('./motor.cjs');
const dist=path.join(__dirname,'../dist'),rows=[],errors=[];
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'')||'index.html',file=path.resolve(dist,name);if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}const types={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream'});fs.createReadStream(file).pipe(res);});
const p95=a=>a.length?[...a].sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1]:null;
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true});
 try{
 for(const [mode,url] of [['standalone',pathToFileURL(path.join(dist,'autonomo.html')).href],['http','http://127.0.0.1:'+server.address().port+'/']]){
  const context=await browser.newContext({acceptDownloads:true,hasTouch:mode==='http',viewport:{width:1280,height:900}});
  const page=await context.newPage(),faults=[];let checks=0;
  const ck=(v,msg)=>{assert(v,mode+': '+msg);checks++;};
  page.on('pageerror',e=>faults.push(e.message));page.on('requestfailed',r=>faults.push(r.url()+' '+r.failure()?.errorText));page.on('console',c=>{if(c.type()==='error')faults.push(c.text());});
  await page.addInitScript(()=>{const Native=window.Worker;window.__trace={requests:[],responses:[],renders:[]};window.Worker=class extends Native{constructor(...args){super(...args);this.addEventListener('message',e=>{const r=window.__trace.requests[window.__trace.responses.length];window.__trace.responses.push({type:e.data.type,ack:e.data.ack??null,error:e.data.error??null,action:r?.action??null,requestType:r?.type??null,rtt:r?performance.now()-r.start:null});});}postMessage(message,...rest){window.__trace.requests.push({type:message.type,action:message.action??null,start:performance.now()});return super.postMessage(message,...rest);}};});
  const ready=()=>page.waitForFunction(()=>typeof s!=='undefined'&&s!==null&&!busy&&document.querySelectorAll('#map [data-i]').length>0);
  await page.setViewportSize(mode==='http'?{width:390,height:844}:{width:844,height:390});
  await page.goto(url);
  await page.waitForFunction(()=>s&&!busy);
  const openingChecks=checks;
  const button=name=>page.getByRole('button',{name,exact:true});
  const front=name=>page.locator('[data-front-screen="'+name+'"]');
  const noOverflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  ck(await front('home').isVisible()&&await page.locator('#gameScreen').isHidden(),'game opens in its main menu');
  ck(await noOverflow(),'main menu fits initial viewport');
  await button('Cómo jugar').click();
  ck(await front('guide').isVisible(),'help opens separately');
  await button('Volver').click();
  await button('Progreso').click();
  ck((await page.locator('#campaignProgress').textContent()).includes('al iniciar'),'progress reflects no session');
  await button('Volver').click();
  await button('Ajustes').click();
  await page.locator('#campaignSpeed').selectOption('7000');
  await button('Volver').click();
  if(mode==='http')await button('Jugar').tap();else await button('Jugar').press('Enter');
  ck(await button('Continuar partida').isDisabled(),'continue requires a started match');
  await button('Nueva partida').click();
  ck(await page.locator('[data-difficulty]').count()===4,'four difficulties come from canonical selector');
  await button('Difícil').click();
  ck(await front('setup').isVisible()&&(await page.locator('#campaignDifficulty').textContent()).includes('Difícil'),'setup reflects selected difficulty');
  await button('Volver').click();
  ck(await front('difficulty').isVisible(),'returns directly to difficulty');
  await button('Normal').click();
  await page.locator('#campaignSeed').fill('99');
  await button('Empezar partida').click();
  await page.waitForFunction(()=>s?.seed===99&&!busy);
  const started=await page.evaluate(()=>({seed:s.seed,integrated:s.completeMode,level:s.difficulty?.id,turn:s.turn}));
  ck(started.seed===99&&started.integrated&&started.level==='normal'&&started.turn===0,'start reaches actual worker with selected options');
  const islandLayout=()=>page.evaluate(()=>({
   lake:s.cells.find(c=>c.lake)?.id,
   terrain:s.cells.map(c=>[c.h,c.biomeId,c.down]),
  }));
  const initialLayout=await islandLayout();
  ck(await page.evaluate(()=>{
   const coast=s.cells.filter(c=>c.x===0||c.x===5||c.y===0||c.y===5);
   const land=s.cells.filter(c=>!coast.includes(c));
   const lakes=land.filter(c=>c.lake);
   const lake=lakes[0];
   return s.mapType==='island-1'&&coast.length===20&&land.length===16&&lakes.length===1&&
    coast.every(c=>c.down===-1&&c.biomeId==='coast')&&
    Math.max(...coast.map(c=>c.h))<Math.min(...land.map(c=>c.h))&&
    land.some(c=>c.down===lake.id)&&land.some(c=>c.id===lake.down)&&
    land.some(c=>!c.lake&&land.some(next=>!next.lake&&next.id===c.down&&coast.some(outlet=>outlet.id===next.down)));
  }),'island has a basin with a spillway, a direct river and lower coastal outlets');
  ck(await page.locator('[data-visual-id="map.sea"]').count()===1,'sea has a visual identity');
  ck(await page.locator('[data-river-to="'+initialLayout.lake+'"]').count()>0&&
   await page.locator('[data-river-from="'+initialLayout.lake+'"]').count()===0&&
   await page.locator('[data-river-to="-1"]').count()>0,
   'incoming stream and direct outlets are visible before the lake spills');
  ck(await page.locator('#map').isVisible()&&await front('home').isHidden(),'map is the game surface');
  ck(await page.locator('#labControls').isHidden()&&await page.locator('#gameDiagnostics').isHidden(),'technical controls off the game surface');
  ck(await page.locator('#speed').inputValue()==='7000','settings apply to actual game clock');
  ck(await noOverflow(),'game fits initial viewport');
  ck(await page.locator('#map').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'full map visible on opening viewport');
  const mapBox=await page.locator('#map').boundingBox();
  ck(mapBox.width>=(await page.evaluate(()=>innerWidth))*.99&&mapBox.height>=(await page.evaluate(()=>innerHeight))*.99,'map surface fills the viewport behind controls');
  const fitBox=await page.locator('#map').getAttribute('viewBox');
  ck(await page.locator('#map [data-i]>polygon:first-child').evaluateAll(tiles=>{
   const hud=[...document.querySelectorAll('.hud-tools,.hud-resources')].map(el=>el.getBoundingClientRect());
   const clear=tile=>hud.every(box=>tile.top>=box.bottom||tile.right<=box.left||tile.left>=box.right);
   return tiles.length===s.cells.length&&tiles.every(tile=>tile.points.numberOfItems===6&&clear(tile.getBoundingClientRect()));
  }),'all cells have six sides and fit clear of the unchanged HUD');
  const hudBox=await page.locator('.hud-tools').boundingBox();
  await button('Acercar mapa').click();
  const zoomBox=await page.locator('#map').getAttribute('viewBox');
  ck(zoomBox!==fitBox,'zoom changes the camera view');
  const mapCenter={x:mapBox.x+mapBox.width/2,y:mapBox.y+mapBox.height/2};
  await page.mouse.move(mapCenter.x,mapCenter.y);
  await page.mouse.down();
  await page.mouse.move(mapCenter.x+45,mapCenter.y+20,{steps:4});
  await page.mouse.up();
  ck(await page.locator('#map').getAttribute('viewBox')!==zoomBox&&await page.locator('#gameInspector').isHidden(),'drag pans without selecting a territory');
  ck(JSON.stringify(await page.locator('.hud-tools').boundingBox())===JSON.stringify(hudBox),'camera leaves the upper HUD anchored');
  await button('Encuadrar').click();
  ck(await page.locator('#map').getAttribute('viewBox')===fitBox,'fit restores the original framing');
  ck(await page.locator('#gameInspector').isHidden()&&await page.locator('.game-dock').isVisible(),'map starts with dock and no inspector');
  ck(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'the match fits without document scrolling');
  ck(await page.locator('#gameHud').evaluate(el=>getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'),'HUD has no full-width background');
  const buildButton=button('Construir');
  const originalBuild=await buildButton.boundingBox();
  await page.locator('#gameScreen').evaluate(el=>el.style.setProperty('--hud-build-right','28px'));
  ck((await buildButton.boundingBox()).x<originalBuild.x&&JSON.stringify(await page.locator('#map').boundingBox())===JSON.stringify(mapBox),'one anchor moves a tile without resizing the map');
  await page.locator('#gameScreen').evaluate(el=>el.style.removeProperty('--hud-build-right'));
  const more=page.locator('#hudMore > summary');
  const clock=page.locator('#hudClock > summary');
  const step=page.locator('#step');
  const advance=async()=>{
   if(!await step.isVisible())await clock.click();
   await step.click();
  };
  ck(await step.isHidden()&&await button('Datos').isHidden(),'secondary controls are hidden until expanded');
  ck(await page.locator('.hud-resources button:visible').count()===3,'HUD shows population, food and funds in the island');
  ck(await page.evaluate(()=>[$('hudPopulation').textContent,$('hudFunds').textContent].join('/')===[fmt(s.pop),fmt(s.funds)].join('/')),'meters show canonical population and funds');
  await page.locator('[data-card-id="game.populationValue"]').click();
  ck(await front('indicators').isVisible(),'tapping a value opens the detailed indicators');
  await button('Volver').click();
  await clock.click();
  ck(await step.isVisible()&&JSON.stringify(await page.locator('#map').boundingBox())===JSON.stringify(mapBox),'the clock opens its controls without resizing the map');
  await page.keyboard.press('Escape');
  ck(await step.isHidden(),'Escape closes the clock controls');
  ck(await page.locator('[data-card-id]').evaluateAll(buttons=>buttons.length===new Set(buttons.map(b=>b.dataset.cardId)).size&&buttons.every(b=>document.getElementById(b.getAttribute('aria-controls')))),'all navigation cards have distinct IDs and a live destination');
  await more.click();
  const settings=page.locator('[data-card-id="game.settings"]');
  const shop=page.locator('[data-card-id="game.shop"]');
  ck((await settings.boundingBox()).y===(await shop.boundingBox()).y&&await more.locator('..').locator('.hud-menu').evaluate(el=>el.getBoundingClientRect().height<115),'secondary controls form a short two-column palette');
  await settings.click();
  ck(await front('settings').isVisible(),'game settings access opens shared settings page');
  await button('Volver').click();
  ck(await more.evaluate(el=>el===document.activeElement)&&await settings.isHidden(),'return restores focus to the collapsed shortcuts');
  await button('Civilización').click();
  await button('Ciencia').click();
  await more.click();
  await button('Datos').click();
  ck(await front('data').isVisible()&&await page.locator('#gameScreen').isHidden(),'data opens a separate directory of pages');
  await button('Indicadores del mundo').click();
  ck(await page.locator('#worldIndicators .stat:visible').count()>2,'world indicators are visible on their own page');
  ck(await page.locator('#worldIndicators').textContent()===await page.locator('#stats').textContent(),'detailed indicators match the worker-backed HUD');
  await button('Volver').click();
  await button('Evolución de la población').click();
  ck(await page.locator('#populationChart polyline').getAttribute('points')===await page.locator('#trend polyline').getAttribute('points'),'population chart reflects real history');
  await button('Volver').click();
  await button('Leyenda del mapa').click();
  ck(await page.locator('#navigationLegend #structureLegend').isVisible(),'map legend is reachable from Datos');
  await button('Volver').click();
  await button('Volver').click();
  ck(await page.locator('[data-game-panel="science"]').isVisible(),'nested back restores the prior inspector tab');
  await button('Desastres').click();
  ck((await page.locator('#disasterList').textContent()).includes('Sin desastres'),'empty disaster page reports no active events');
  await button('Volver').click();

  await button('Construir').click();
  ck(await page.locator('[data-game-panel="build"]').isVisible(),'construction opens directly from the dock');
  ck(await page.locator('[data-game-panel="build"] h2').isHidden()&&await page.locator('#tools .tool-icon:visible').count()===6&&
   await page.locator('#gameInspector').evaluate(el=>getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'),
   'construction presents six symbols without a covering panel');

  ck(JSON.stringify(await page.locator('#map').boundingBox())===JSON.stringify(mapBox),'opening a construction overlay does not resize the map');
  ck(await page.locator('#tools').evaluate(el=>innerWidth-el.getBoundingClientRect().right<=12),'construction tools stick to the right margin');
  ck(await page.locator('[data-card-id="game.populationValue"][data-visual-id="indicator.population"]').count()===1&&
   await page.evaluate(()=>IDENTITY_CARDS['presentation.indicator.population'].causalContract.functionId==='populationTotal'),
   'population UI references its canonical identity and total formula');
  const tool=page.locator('#tools [data-type="housing"]');
  const ordersBeforeTool=await page.evaluate(()=>window.__trace.requests.length);
  if(mode==='http')await tool.tap();else await tool.press('Enter');
  ck((await page.locator('#buildHint').textContent()).includes('capacidad de población')&&await page.locator('#map .build-target').count()>0,'active construction explains its impact and outlines eligible hexagons');
  await page.waitForFunction(()=>active==='housing'&&!document.getElementById('gameInspector').hidden);
  ck(await page.evaluate(()=>window.__trace.requests.length)===ordersBeforeTool,'selecting a tool sends no order before choosing a region');
  ck(await page.locator('#gameInspector').isVisible()&&await page.evaluate(()=>active)==='housing','selecting a tool keeps construction open');
  if(mode==='http')await button('Cancelar selección').tap();else await page.keyboard.press('Escape');
  ck(await page.evaluate(()=>active)===null&&await button('Cancelar selección').isHidden(),'target selection can be cancelled with touch or Escape');
  const hint=page.locator('#buildHint');
  await tool.click();
  ck(await hint.isVisible(),'second selection still offers a short introductory tip');
  await hint.waitFor({state:'hidden',timeout:5000});
  ck(await page.evaluate(()=>active==='housing'),'tip expires independently of placement mode');
  await tool.click();
  ck(await hint.isHidden(),'experienced player sees only placement feedback on a quick tap');
  await page.keyboard.press('Escape');
  const toolBox=await tool.boundingBox();
  const x=toolBox.x+toolBox.width/2,y=toolBox.y+toolBox.height/2;
  if(mode==='http'){
   const session=await context.newCDPSession(page);
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await hint.waitFor({state:'visible',timeout:2500});
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await session.detach();
  }else{
   await page.mouse.move(x,y);
   await page.mouse.down();
   await hint.waitFor({state:'visible',timeout:2500});
   await page.mouse.up();
  }
  ck(await hint.isVisible()&&await page.evaluate(()=>active===null),'holding a tool reveals help without selecting a project');
  const targets=await page.evaluate(()=>{
   return s.cells.filter(c=>c.ownerId===s.controlledOwnerId).map(c=>{
    const tile=$('map').querySelector('[data-i="'+c.id+'"] polygon').getBoundingClientRect();
    return {id:c.id,x:tile.x+tile.width/2,y:tile.y+tile.height/2};
   }).filter(p=>Number(document.elementFromPoint(p.x,p.y)?.closest('[data-i]')?.dataset.i)===p.id);
  });
  ck(targets.length>=2,'the palette leaves multiple owned regions available for placement');
  const [target,next]=targets;
  {
   const from=await tool.boundingBox();
   await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
   await page.mouse.down();
   await page.mouse.move(target.x,target.y,{steps:6});
   await page.mouse.up();
   await page.waitForFunction(()=>!busy&&window.__trace.requests.some(m=>m.action==='housing'));
   ck(await page.locator('#gameInspector').isVisible()&&await page.evaluate(id=>s.queue.some(q=>q.id===id&&q.type==='housing'),target.id),'dropping a tool queues construction and keeps the palette open');
  }
  await tool.click();
  const regionTarget=page.locator('#map [data-i="'+next.id+'"] > polygon').first();
  if(mode==='http')await regionTarget.tap();else await regionTarget.click();
  await page.waitForFunction(id=>!busy&&s.queue.some(q=>q.id===id&&q.type==='housing'),next.id);
  ck(await page.locator('#gameInspector').isVisible()&&await page.evaluate(()=>active===null),'tapping a symbol and then a region queues a second build with the palette still open');
  await button('Construir').click();
  ck(await page.locator('#gameInspector').isHidden(),'construction button toggles the palette closed');
  await button('Civilización').click();
  for(const [name,id] of [['Ciencia','science'],['Gobierno','government'],['Comercio','trade'],['Historia','history'],['Región','region']]){
   await button(name).click();
   ck(await page.locator('[data-game-panel="'+id+'"]').isVisible()&&await page.locator('#map').isVisible(),'distinct panel keeps territory: '+name);
   if(id==='government')ck(await page.locator('#chooseOrientation').isHidden(),'the island earns specializations without a government command');
   if(id==='science'){
    ck((await page.locator('#scienceRemaining').textContent()).includes('descubrimientos pendientes'),'science shows discoveries still missing');
    await page.locator('#specializationSummary').click();
    ck(await page.locator('#specializationProgress > li:visible').count()===5&&
     await page.locator('#specializationProgress [data-identity-id]:visible').count()===10&&
     /0[.,]5\s*%/.test(await page.locator('#mutationChance').textContent()),'science displays the five branch pairs and mutation chance');
   }
  }
  const regionDetails=page.locator('#regionExtended');
  ck(await page.locator('#regionQuick dd:visible').count()===3&&await page.locator('#detail').isHidden(),'region opens as three values with technical detail collapsed');
  ck((await page.locator('#gameInspector').boundingBox()).height<=160,'region summary stays short');
  ck(await page.evaluate(()=>{
   const box=document.querySelector('#map [data-i="'+selected+'"]>polygon').getBoundingClientRect();
   return Math.abs(box.x+box.width/2-innerWidth/2)<2;
  }),'opening region details centers the selected region');
  await regionDetails.locator('summary').click();
  ck(await page.locator('#detail').isVisible(),'region details are accessible on demand');
  await button('Cerrar panel').click();
  await button('Encuadrar').click();
  const visibleRegion=await page.locator('#map .region').evaluateAll(regions=>regions.find(region=>{
   const box=region.querySelector('polygon').getBoundingClientRect();
   return document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)?.closest('.region')===region;
  })?.dataset.i);
  assert.notEqual(visibleRegion,undefined);
  await page.locator('#map [data-i="'+visibleRegion+'"] > polygon').first().click();
  ck(await page.evaluate(id=>selected===Number(id),visibleRegion)&&await page.locator('#detail').isHidden(),'map click passes through overlay and opens a fresh short summary');
  await button('Cerrar panel').click();
  ck(await page.locator('#gameInspector').isHidden(),'closing the inspector exposes the full map');
  await more.click();
  await button('Tienda').click();
  ck(await front('shop').isVisible(),'store has its own screen');
  await button('Volver').click();
  ck(await page.locator('#map').isVisible(),'store returns to play');
  await advance();
  await page.waitForFunction(()=>s?.turn===1&&!busy);
  await more.click();
  await button('Menú').click();
  await button('Jugar').click();
  await button('Continuar partida').click();
  ck(await page.evaluate(()=>s.seed===99&&s.turn===1),'continue preserves living world');
  await more.click();
  await button('Menú').click();
  await button('Progreso').click();
  ck((await page.locator('#campaignProgress').textContent()).includes('Ciclo 1 · Semilla 99'),'progress shows actual cycle and applied seed');
  await button('Volver').click();
  await button('Jugar').click();
  await button('Continuar partida').click();
  for(let turn=2;turn<14&&!(await page.evaluate(()=>s.cells.some(c=>c.eventMarkers?.length)));turn++){
   await advance();
   await page.waitForFunction(turn=>s.turn===turn&&!busy,turn);
  }
  await button('Desastres').click();
  const disasterRows=page.locator('#disasterList button');
  ck(await disasterRows.count()>0,'real worker events appear in disaster directory');
  ck(await disasterRows.evaluateAll(rows=>rows.every(row=>/^\d+\. /.test(row.textContent))),'island incidents carry sequence numbers');
  ck(await disasterRows.evaluateAll(buttons=>buttons.length===new Set(buttons.map(b=>b.dataset.occurrenceId)).size&&buttons.every(b=>IDENTITY_CARDS[b.dataset.visualId]&&[...document.querySelectorAll('#map [data-visual-id]')].some(mark=>mark.dataset.visualId===b.dataset.visualId&&(mark.dataset.regionId===b.dataset.regionId||mark.dataset.regionId===undefined)))),'active events retain distinct occurrences and identity links shared with the map');
  const first=disasterRows.first();
  const label=await first.textContent();
  const region=Number(await first.getAttribute('data-region-id'));
  await first.click();
  ck(await front('incident').isVisible()&&label.replace(/^\d+\. /,'').startsWith(await page.locator('#incidentTitle').textContent()),'event row opens its own detail');
  await button('Volver').click();
  ck(await disasterRows.first().evaluate(el=>el===document.activeElement),'return restores the event row');
  await disasterRows.first().click();
  await button('Ver región en el mapa').click();
  ck(await page.locator('#map').isVisible()&&await page.evaluate(id=>selected===id,region),'event detail navigates to the exact region');
  const hazardWorld=m.newWorld(42,'settlement','off','standard','normal',true,true,true,true);
  const forestCell=hazardWorld.cells.find(c=>c.biomeId==='forest');
  const fire=m.eventStart(hazardWorld,forestCell,'wildfire',1,{vegetation:true,dryRecent:true},true);
  hazardWorld.turn=fire.start;
  const hazardView=m.view(hazardWorld);
  await page.evaluate(view=>{window.__liveNavigationState=s;s=view;render();},hazardView);
  try{
   await button('Desastres').click();
   const fireRow=page.locator('#disasterList [data-visual-id="event.fire"]');
   const combinedRow=page.locator('#disasterList [data-visual-id="context.wildfire.vegetationLoss"]');
   ck(await fireRow.count()===1&&await combinedRow.count()===1,'base disaster and simultaneous vegetation effect have distinct cards');
   await fireRow.click();
   const related=page.locator('#incidentConsequences button');
   ck(await related.getAttribute('data-occurrence-id')===await combinedRow.getAttribute('data-occurrence-id'),'related consequence links to the same occurrence as the main list');
   await related.click();
   ck(await front('incident').getAttribute('data-visual-id')==='context.wildfire.vegetationLoss'&&(await page.locator('#incidentSummary').textContent()).includes('Vegetación perdida'),'combined detail reports actual vegetation loss');
   await button('Volver').click();
   ck(await front('incident').getAttribute('data-visual-id')==='event.fire','closing a consequence returns to its parent incident');
   await button('Volver').click();
   await button('Volver').click();
  }finally{
   await page.evaluate(()=>{s=window.__liveNavigationState;delete window.__liveNavigationState;render();});
  }
  for(const seed of [100,99]){
   await more.click();
   await button('Menú').click();
   await button('Jugar').click();
   await button('Nueva partida').click();
   await button('Normal').click();
   await page.getByLabel('Semilla del mapa').fill(String(seed));
   await button('Empezar partida').click();
   await page.waitForFunction(seed=>s?.seed===seed&&!busy,seed);
   const layout=await islandLayout();
   ck(seed===99?JSON.stringify(layout)===JSON.stringify(initialLayout):layout.lake!==initialLayout.lake,
    'the same seed reproduces the island and a different seed moves the lake');
  }
  await more.click();
  await button('Menú').click();
  await button('Jugar').click();
  await button('Nueva partida').click();
  await button('Normal').click();
  await page.getByLabel('Semilla del mapa').fill('45');
  await button('Empezar partida').click();
  await page.waitForFunction(()=>s.seed===45&&!busy);
  ck(await page.evaluate(()=>s.cells.every(c=>c.ownerId===s.controlledOwnerId)), 'the island opens without foreign territory');
  for(let turn=1;turn<=11;turn++){
   await advance();
   await page.waitForFunction(turn=>s.turn===turn&&!busy,turn);
   if(turn===8){
    ck((await page.locator('#importantNoticeText').textContent()).includes('barco rival'),'naval departure raises a visible notice');
    await button('Cerrar aviso').click();
    ck(await page.locator('#importantNotice').isHidden(),'the notice dismisses without pausing play');
   }
   if(turn>=8&&turn<=10)ck(await page.locator('[data-visual-id="event.navalVoyage"] [data-visual-id="entity.navalShip"]').count()===1,'visible ship has its own identity distinct from the voyage');
  }
  const landing=await page.evaluate(()=>s.naval.lastBattle);
  ck(landing.conquered,'seed 45 captures a coast tile after the visible journey');
  const fog=page.locator('#map [data-i="'+landing.target+'"][data-visual-id="state.enemyFog"]');
  ck(await fog.count()===1&&await page.locator('[data-visual-id="event.navalBattle"] [data-visual-id="event.navalLandingLost"]').count()===1,'the landing and fog are separate mapped identities');
  ck(await page.evaluate(id=>s.cells[id].hiddenByFog&&!('structures' in s.cells[id])&&!s.queue.some(q=>q.id===id),landing.target),'the worker omits rival construction data');
  await button('Construir').click();
  await page.locator('#tools [data-type="housing"]').click();
  if(await button('Cerrar aviso').isVisible())await button('Cerrar aviso').click();
  await fog.locator('polygon').click();
  ck(await page.locator('#notice').textContent()==='No puedes construir en territorio rival.','the build interface denies enemy territory');

  const shellChecks=checks-openingChecks;
  await page.setViewportSize({width:1280,height:900});
  const lab=new URL(url);
  lab.searchParams.set('laboratorio','1');
  await page.goto(lab.href);await ready();

  ck(await page.locator('#cycle').textContent()==='Ciclo 0','historical startup');
  ck(await page.locator('#integratedPanel').isHidden(),'historical panel hidden');
  await page.evaluate(()=>{const actual=render;window.render=function(...args){const t=performance.now();try{return actual(...args)}finally{window.__trace.renders.push(performance.now()-t);}};});
  const snapshot=()=>page.evaluate(()=>JSON.stringify(s));
  const command=async(fn,type='state')=>{const n=await page.evaluate(()=>window.__trace.responses.length);await fn();await page.waitForFunction(n=>window.__trace.responses.length>n&&!busy,n);const r=await page.evaluate(()=>window.__trace.responses.at(-1));ck(r.type===type,'response '+JSON.stringify(r));return r;};
  const click=(id,type)=>command(()=>page.locator('#'+id).click(),type);
  await page.locator('#completeMode').check();await page.locator('#balanceDifficulty').selectOption('normal');await page.locator('#expansionPolicy').selectOption('off');await click('reset');
  const w=m.newWorld(42,'settlement','off','standard','normal',true,true,true,true);
  const same=async(label)=>ck(await snapshot()===JSON.stringify(m.view(w)),label+' exact Worker projection vs Node motor');
  await same('integrated startup');ck(await page.locator('#integratedPanel').isVisible(),'integrated panel visible');
  const own=w.controlledOwnerId,id=w.civilizations[own].capital;
  const select=async()=>{await page.locator('#map [data-i="'+id+'"]').press('Enter');ck((await page.locator('#governmentSelection').textContent()).includes(own),'own capital selected');};
  await select();
  await page.locator('#orientationChoice').selectOption('agricultural.intensive');await click('chooseOrientation');m.action(w,'chooseOrientation','agricultural.intensive');await same('orientation');
  const research=await page.locator('#science button:not([disabled])').first().getAttribute('data-research');await command(()=>page.locator('#science button[data-research="'+research+'"]').click());m.action(w,'research',research);await same('research');
  await page.locator('#soldierCount').fill('2');await click('recruit');m.action(w,'recruit',{regionId:id,count:2});await same('recruit');
  await page.locator('#soldierCount').fill('999999');const before=await snapshot();await click('recruit','error');ck(await snapshot()===before,'rejected command does not change projection');ck((await page.locator('#notice').textContent()).length>0,'error displayed');
  await page.locator('#soldierCount').fill('2');await click('demobilize');m.action(w,'demobilize',{regionId:id,count:2});await same('demobilize');
  await page.locator('#tools [data-type="farm"]').press('Enter');await command(()=>page.locator('#map [data-i="'+id+'"]').press('Enter'));m.action(w,'farm',id,'small');await same('construction reservation');
  const preForecast=await snapshot();await page.locator('#forecastAction').selectOption('housing');await click('forecast','forecast');ck(await snapshot()===preForecast,'forecast nonmutating');ck((await page.locator('#forecastResult').textContent()).length>0,'forecast response visible');
  await click('setBorder');m.action(w,'setBorder',false);await same('border closed');await click('setBorder');m.action(w,'setBorder',true);await same('border open');
  for(let i=0;i<5;i++){await click('step');m.cycle(w);await same('cycle '+(i+1));}
  ck(w.cells[id].structures.some(e=>e.typeId==='farm'&&e.status==='operational'),'construction completed');ck((await page.locator('#cycle').textContent()).startsWith('Ciclo 5'),'cycle displayed');
  await page.locator('details.panel > summary').click();const dl=page.waitForEvent('download');await click('export','export');const file=await (await dl).path(),exported=JSON.parse(fs.readFileSync(file,'utf8'));ck(exported.completeMode&&exported.seed===42&&exported.history.at(-1).turn===5,'export JSON');ck(JSON.stringify(exported.orders)===JSON.stringify(w.orders),'export orders exact');
  const trace=await page.evaluate(()=>window.__trace);ck(trace.requests.length===trace.responses.length,'all requests responded');ck(faults.length===0,'browser errors '+JSON.stringify(faults));
  const state=await snapshot();rows.push({mode,checks,requests:trace.requests.length,responses:trace.responses.length,workerRttP95Ms:p95(trace.responses.filter(x=>x.requestType==='tick').map(x=>x.rtt)),renderJsP95Ms:p95(trace.renders),tickSamples:trace.responses.filter(x=>x.requestType==='tick').length,renderSamples:trace.renders.length,finalStateHash:require('node:crypto').createHash('sha256').update(state).digest('hex'),errors:faults});
  // Feed canonical directed snapshots to the real renderer, independently of the live Worker journey.
  for(const seed of [42,99,2026,7001]){
   const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
   const forest=world.cells.find(c=>c.biomeId==='forest')??world.cells[0];
   forest.biomeId='forest';
   const healthy=m.view(world);
   const wildfire=m.eventStart(world,forest,'wildfire',1,{vegetation:true,dryRecent:true},true);
   ck(wildfire,'directed wildfire starts');
   world.turn=wildfire.start;
   const active=m.view(world);
   world.turn=wildfire.end+1;
   const expired=m.view(world);
   const observed=await page.evaluate(({views,id})=>{
    const live=s, observed=[];
    try{
     for(const view of views){
      s=view;
      const before=JSON.stringify(s);
      renderMap();
      const region=document.querySelector(`#map [data-i="${id}"]`);
      const state=region.querySelector('[data-visual-id="state.vegetation.loss"]');
      observed.push({
       label:state?.getAttribute('aria-label')??null,
       contextual:!!region.querySelector('[data-visual-id="context.wildfire.vegetationLoss"]'),
       stateCount:document.querySelectorAll('#map [data-visual-id="state.vegetation.loss"]').length,
       preserved:JSON.stringify(s)===before
      });
     }
    }finally{s=live;renderMap();}
    return observed;
   },{views:[healthy,active,expired],id:forest.id});
   const label='Vegetación restante: '+Math.round(expired.cells[forest.id].vegetation.remainingRatio*100)+'%';
   ck(observed[0].label===null&&observed[0].stateCount===0&&!observed[0].contextual,'healthy forest has no loss or wildfire marker');
   ck(observed[1].label===label&&observed[1].stateCount===1&&observed[1].contextual,'active wildfire and persistent loss coexist only in affected region');
   ck(observed[2].label===label&&observed[2].stateCount===1&&!observed[2].contextual,'expired wildfire leaves only persistent loss');
   ck(observed.every(o=>o.preserved),'each directed render preserves its snapshot');
  }
  for(const seed of [42,99,2026,7001]){
   const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
   const lake=world.cells.find(c=>c.lake), other=world.cells.find(c=>!c.lake);
   ck(lake&&other,'fixture has a lake and a region without a lake');
   const initial=m.view(world);
   other.poll=lake.poll=10000;
   const polluted=m.view(world);
   lake.poll=0;
   const cleared=m.view(world);
   const observed=await page.evaluate(({views,lakeId,otherId})=>{
    const live=s;
    try{
     return views.map(view=>{
      s=view;
      const before=JSON.stringify(s);
      renderMap();
      const mark=document.querySelector(`#map [data-i="${lakeId}"] [data-visual-id^="water.lake"]`);
      return {id:mark.dataset.visualId,label:mark.getAttribute('aria-label'),fill:mark.querySelector('ellipse')?.getAttribute('fill'),
       falseLake:!!document.querySelector(`#map [data-i="${otherId}"] [data-visual-id^="water.lake"]`),preserved:JSON.stringify(s)===before};
     });
    }finally{s=live;renderMap();}
   },{views:[initial,polluted,cleared],lakeId:lake.id,otherId:other.id});
   ck(observed[0].id==='water.lake'&&observed[0].label==='Lago limpio','clean water identity and accessible label');
   ck(observed[1].id==='water.lake.polluted'&&observed[1].label==='Lago contaminado'&&observed[1].fill!==observed[0].fill,'polluted lake has distinct identity, accessible label and color');
   ck(JSON.stringify(observed[2])===JSON.stringify(observed[0]),'recovered lake restores the clean identity, label and color');
   ck(observed.every(o=>!o.falseLake&&o.preserved),'river-only exposure never creates a lake and rendering preserves projection');
  }
  for(const seed of [35001,35002,35003,35004]){
   const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
   const [owner,rival]=Object.keys(world.civilizations);
   const border=world.edges.find(e=>{
    const a=world.cells[e.a],b=world.cells[e.b];
    return (a.ownerId===owner&&a.pop>0&&b.ownerId===rival)||(b.ownerId===owner&&b.pop>0&&a.ownerId===rival);
   });
   ck(border,'directed diplomacy has an inhabited border');
   const region=world.cells[border.a].ownerId===owner?border.a:border.b;
   const opened=m.view(world);
   m.action(world,'recruit',{regionId:region,count:12});
   m.action(world,'declareWar',rival);
   const declared=m.view(world);
   m.action(world,'setBorder',false);
   m.action(world,'offerPeace',rival);
   const offered=m.view(world);
   m.action(world,'acceptPeace',owner,'small',rival);
   const agreed=m.view(world);
   m.action(world,'setBorder',true);
   world.turn++;
   const reopened=m.view(world);
   const observed=await page.evaluate(views=>{
    const live=s;
    const count=id=>document.querySelectorAll(`#map [data-visual-id="${id}"]`).length;
    try{
     return views.map(view=>{
      s=view;
      const before=JSON.stringify(s);
      renderMap();
      return {borders:count('route.border'),war:count('state.warActive'),closed:count('state.borderClosed'),
       declaration:count('event.war'),offer:count('event.peaceOffer'),peace:count('event.warEnded'),preserved:JSON.stringify(s)===before};
     });
    }finally{s=live;renderMap();}
   },[opened,declared,offered,agreed,reopened]);
   ck(observed[0].borders>0&&!observed[0].war&&!observed[0].closed,'open territorial border has no hostile or closed state');
   ck(observed[1].war>0&&observed[1].declaration===1&&!observed[1].closed,'war declaration and active war are separate');
   ck(observed[2].war===observed[1].war&&observed[2].closed>0&&observed[2].offer===1,'peace offer does not end war or reopen the border');
   ck(!observed[3].war&&observed[3].peace===1&&observed[3].closed===observed[2].closed,'confirmed peace ends only active war');
   ck(!observed[4].war&&!observed[4].closed&&!observed[4].declaration&&!observed[4].offer&&!observed[4].peace,'reopening and event expiration leave the territorial border');
   ck(observed.every(o=>o.preserved&&o.borders===observed[0].borders),'diplomacy rendering preserves state and territorial boundaries');
  }
  for(const seed of [40001,40002,40003,40004]){
   const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
   const region=world.cells.find(c=>c.ownerId===world.controlledOwnerId&&c.pop>0);
   world.turn=1;
   Object.assign(region,{lake:true,lakeVolume:20,lakeCapacity:20,discharge:3,flood:.6});
   region.structures=['farm','industry'].map(typeId=>({
    id:'fixture.'+typeId,typeId,sizeTier:'small',status:'operational',condition:1,laborAssigned:1
   }));
   region.farm=1;
   region.industry=1;
   const road=world.edges.find(e=>(e.a===region.id||e.b===region.id)&&world.cells[e.a].ownerId===world.cells[e.b].ownerId);
   ck(road,'fixture has a local road adjacent to the flooded region');
   road.active=true;
   for(const id of ['rain','flood']){
    const conditions=Object.fromEntries(m.catalog[id].requires.map(k=>[k,true]));
    ck(m.eventStart(world,region,id,world.turn,conditions,true),'directed event '+id);
   }
   const capacity=Object.fromEntries(world.edges.map(e=>[e.id,m.tradeRouteCapacity(world,e)*m.eventRouteFactor(world,e)]));
   const project=()=>{
    world.eventState.currentContexts=m.collectEventConsequences(world,capacity);
    return m.view(world);
   };
   const exposed=project();
   region.structures.forEach(e=>e.laborAssigned=0);
   region.discharge=0;
   const idle=project();
   const observed=await page.evaluate(({views,regionId})=>{
    const live=s;
    try{
     return views.map(view=>{
      s=view;
      const before=JSON.stringify(s);
      renderMap();
      const markers=[...document.querySelectorAll(`#map [data-region-id="${regionId}"]`)];
      return {markers:markers.map(el=>[el.dataset.visualId,el.dataset.entityId??null]),preserved:JSON.stringify(s)===before};
     });
    }finally{s=live;renderMap();}
   },{views:[exposed,idle],regionId:region.id});
   const found=(state,id,entity=null)=>state.markers.filter(([visual,target])=>id===visual&&entity===target).length;
   for(const state of observed){
    ck(found(state,'event.rain')===1&&found(state,'event.flood')===1,'rain and flood coexist without duplication');
    ck(found(state,'event.flood.road',String(road.id))===1,'affected route marker retains the exact road ID');
    ck(state.preserved,'render preserves the flood snapshot');
   }
   ck(found(observed[0],'event.flood.industry','fixture.industry')===1&&found(observed[0],'event.flood.farm','fixture.farm')===1,'confirmed contexts retain exact installation IDs');
   ck(found(observed[0],'event.flood.lakeOverflow',String(region.id))===1,'lake overflow is a separate event context');
   ck(!observed[1].markers.some(([id])=>['event.flood.industry','event.flood.farm','event.flood.lakeOverflow'].includes(id)),'idle installations and zero lake discharge do not create context markers');
  }
  for(const seed of [45001,45002,45003,45004]){
   const world=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
   const region=world.cells.find(c=>c.ownerId===world.controlledOwnerId&&c.pop>0);
   region.condition=.20;
   world.civilizations[world.controlledOwnerId].funds=500;
   region.structures=[{id:'fixture.repair',typeId:'farm',sizeTier:'small',status:'operational',condition:.40,laborAssigned:1}];
   const damaged=m.view(world);
   m.action(world,'repair',region.id);
   const partial=m.view(world);
   m.action(world,'repair',region.id);
   m.action(world,'repairStructure','fixture.repair');
   const repaired=m.view(world);
   const beforeReject=JSON.stringify(world);
   assert.throws(()=>m.action(world,'repair',region.id));
   ck(JSON.stringify(world)===beforeReject,'invalid repeat repair preserves state');
   world.turn+=2;
   const expired=m.view(world);
   const observed=await page.evaluate(({views,id})=>{
    const live=s;
    try{
     return views.map(view=>{
      s=view;
      const before=JSON.stringify(s);
      renderMap();
      const marks=[...document.querySelectorAll(`#map [data-region-id="${id}"]`)];
      return {wear:marks.filter(el=>el.dataset.visualId==='state.infrastructure.damaged').length,
       repairs:marks.filter(el=>el.dataset.occurrenceId).map(el=>[el.dataset.visualId,el.dataset.occurrenceId]),
       preserved:JSON.stringify(s)===before};
     });
    }finally{s=live;renderMap();}
   },{views:[damaged,partial,repaired,repaired,expired],id:region.id});
   ck(observed[0].wear===1&&observed[0].repairs.length===0,'damage appears before any repair');
   ck(observed[1].wear===1&&observed[1].repairs.length===1,'partial repair does not remove existing damage');
   ck(observed[2].wear===0&&observed[2].repairs.length===3,'confirmed restoration clears damage and preserves all repairs');
   ck(new Set(observed[2].repairs.map(([,id])=>id)).size===3&&observed[2].repairs.filter(([visual])=>visual==='action.repair.region').length===2,'same-cycle regional repairs and individual repair retain distinct IDs');
   ck(JSON.stringify(observed[2])===JSON.stringify(observed[3]),'repeated render does not duplicate markers');
   ck(observed[4].wear===0&&observed[4].repairs.length===0&&observed.every(row=>row.preserved),'repair markers expire without mutation');
  }
  const degrees=[0,1,2,6,10,27,32];
  for(const degree of degrees){
   const count=degree+4,isolated=count-1;
   const adjacency=Array.from({length:count},()=>[]);
   const link=(a,b)=>{adjacency[a].push(b);adjacency[b].push(a);};
   for(let i=1;i<=degree;i++)link(0,i);
   for(let i=1;i<isolated-1;i++)link(i,i+1);
   const geographyConfiguration={
    adjacency,capital:0,port:1,outlets:degree?[1,isolated]:[0,1,isolated],
    regions:Array.from({length:count},(_,i)=>({
     x:i===1?0:i%7,y:Math.floor(i/7),h:35+(i*17)%90,rain:3,biomeId:i===1?'coast':'plain'
    }))
   };
   await command(()=>page.evaluate(config=>send({type:'init',seed:42,difficulty:'normal',
    settlementMode:true,expansionMode:true,expansionPolicy:'off',mortalityProfile:'standard',completeMode:true,geographyConfiguration:config}),geographyConfiguration));
   const expected=m.newWorld(42,'settlement','off','standard','normal',true,true,true,true,geographyConfiguration);
   ck(await snapshot()===JSON.stringify(m.view(expected)),'configured Worker equals canonical world, degree '+degree);
   ck(await page.locator('#map [data-i]').count()===count,'all regions present including isolated nodes');
   for(const id of [0,isolated]){
    await page.locator('#map [data-i="'+id+'"]').press('Enter');
    ck((await page.locator('#regionTitle').textContent()).endsWith(' '+(id+1)),'keyboard selects region '+id);
   }
   const roads=await page.evaluate(()=>{
    const live=s;
    s=structuredClone(s);
    s.edges.forEach(edge=>{edge.active=true;});
    const before=JSON.stringify(s);
    try{
     renderMap();
     const point=id=>{
      const tile=document.querySelector(`#map [data-i="${id}"] > rect`);
      return [Number(tile.getAttribute('x'))+79,Number(tile.getAttribute('y'))+53].join(' ');
     };
     return {
      rendered:[...document.querySelectorAll('#map path[stroke-width="5"]')].map(path=>path.getAttribute('d')).sort(),
      expected:s.edges.map(e=>`M${point(e.a)} L${point(e.b)}`).sort(),
      placed:new Set(s.cells.map(c=>point(c.id))).size,
      preserved:JSON.stringify(s)===before
     };
    }finally{s=live;renderMap();}
   });
   ck(roads.placed===count,'overlapping coordinates resolve visually without merging regions');
   ck(roads.expected.length>0&&JSON.stringify(roads.rendered)===JSON.stringify(roads.expected),'every drawn road uses the configured endpoints only');
   ck(roads.preserved,'map does not modify graph projection');
   await click('step');
   m.cycle(expected);
   ck(await snapshot()===JSON.stringify(m.view(expected)),'browser tick equals canonical world after geometry render');
  }
  rows.at(-1).graphDegrees=degrees;
  rows.at(-1).graphWorkerMessages=degrees.length*2;
  // A normal match develops regional wear before the player acts through the UI.
  if(mode==='http')await page.setViewportSize({width:390,height:844});
  const repairChecksStart=checks;
  await click('reset');
  const repairWorld=m.newWorld(42,'settlement','off','standard','normal',true,true,true,true);
  for(let i=0;i<25;i++){
   await click('step');
   m.cycle(repairWorld);
  }
  const regionId=9, tile=page.locator('#map [data-i="'+regionId+'"]');
  const wear=page.locator('#map [data-region-id="'+regionId+'"][data-visual-id="state.infrastructure.damaged"]');
  const repairMark=page.locator('#map [data-region-id="'+regionId+'"][data-visual-id="action.repair.region"]');
  const condition=page.locator('#maintenanceCondition'), repairHistory=page.locator('#repairHistory .event');
  const funds=m.view(repairWorld).funds, cost=m.view(repairWorld).repairCost;
  ck(await snapshot()===JSON.stringify(m.view(repairWorld)),'repair before: exact unmodified match');
  ck(await wear.count()===1,'wear visible in selected territory before repair');
  ck((await tile.getAttribute('aria-label')).includes('infraestructura deteriorada'),'accessible damage');
  if(mode==='http')await tile.locator('rect').first().tap();else await tile.press('Enter');
  ck((await page.locator('#regionTitle').textContent()).endsWith(' 10'),'map selects region 10');
  ck(await condition.textContent()==='Condición actual: 66%','actual pre-repair condition in region');
  ck(await page.locator('.mapwrap + #regionalMaintenance').count()===1,'repair card is adjacent to the map');
  ck(await page.locator('#repairRegion').textContent()==='Reparar región · '+cost+' fondos','worker repair cost in action');
  const requestCount=()=>page.evaluate(()=>window.__trace.requests.filter(r=>r.action==='repair').length);
  const beforeCount=await requestCount();
  if(mode==='http')await command(()=>page.locator('#repairRegion').tap());
  else await command(()=>page.locator('#repairRegion').evaluate(el=>{el.click();el.click();}));
  m.action(repairWorld,'repair',regionId);
  ck(await requestCount()===beforeCount+1,'exactly one submitted repair');
  ck(await snapshot()===JSON.stringify(m.view(repairWorld)),'repair after: browser matches canonical action');
  const after=JSON.parse(await snapshot());
  ck(after.funds===funds-cost&&after.cells[regionId].condition===1,'debit and restored condition');
  ck(await condition.textContent()==='Condición actual: 100%','actual restored condition in region');
  ck(await wear.count()===0&&await repairMark.count()===1,'wear replaced by confirmed repair marker');
  ck(await repairHistory.count()===1&&await repairHistory.first().getAttribute('data-visual-id')==='action.repair.region','one confirmed history entry with identity');
  ck((await repairHistory.first().textContent()).includes('66% → 100%'),'immediate before and after in history');
  ck(await page.locator('#repairRegion').isHidden(),'repair action removed after recovery');
  const afterRepair=await snapshot();
  await command(()=>page.evaluate(id=>send({type:'action',action:'repair',id}),regionId),'error');
  ck(await snapshot()===afterRepair&&await repairHistory.count()===1,'worker rejects second repair without debit or history');
  for(let i=0;i<2;i++){await click('step');m.cycle(repairWorld);}
  ck(await repairMark.count()===0&&await repairHistory.count()===1,'confirmation expires from map but stays in history');
  ck(await snapshot()===JSON.stringify(m.view(repairWorld)),'follow-up cycles match canonical model');
  rows.at(-1).regionalRepair={seed:42,region:regionId+1,cycle:25,beforeFunds:funds,afterFunds:after.funds,cost,checks:checks-repairChecksStart};
  ck(faults.length===0,'no errors in directed visual fixtures');
  await page.locator('#completeMode').uncheck();await page.locator('#settlementMode').uncheck();await page.locator('#balanceDifficulty').selectOption('');await click('reset');ck(await page.locator('#integratedPanel').isHidden(),'reset to historical mode');rows.at(-1).checks=checks;rows.at(-1).openingChecks=shellChecks;await context.close();
 }
 assert.equal(rows[0].finalStateHash,rows[1].finalStateHash,'same physical projection in both generated builds');
 const result={browser:browser.version(),builds:rows,scope:'actual Chromium and authentic generated workers, one deterministic UI journey per build; RTT includes worker calculation and transfer, render JS excludes paint; not isolated motor p95 or human usability'};
 fs.writeFileSync(path.join(dist,'ce06_browser_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce06Browser:result}));
 await require('../experimentos/monetizacion/test_browser_lab.cjs')(browser,'http://127.0.0.1:'+server.address().port);
 }finally{await browser.close();server.close();}
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
