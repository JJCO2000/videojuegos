from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert page.evaluate('!s.difficulty&&!s.migration');checks.append('historical default unchanged')
 assert page.locator('#balanceDifficulty option').evaluate_all('(els)=>els.map(x=>x.value)')==['','normal','hard','extreme','hell'];checks.append('four difficulty options, A internal')
 page.locator('#balanceDifficulty').select_option('hell');page.locator('#mortalityProfile').select_option('initialCrisis');page.locator('#reset').click();page.wait_for_function("!busy&&s.difficulty?.id==='hell'");assert page.evaluate("s.difficulty.wear===12&&s.difficulty.scarcity===4&&s.migration.profile==='standard'");assert page.locator('#settlementMode').is_checked();checks.append('hell profile and mutually exclusive historical crisis')
 page.locator('#balanceDifficulty').select_option('normal');page.locator('#reset').click();page.wait_for_function("!busy&&s.difficulty?.id==='normal'");assert page.evaluate('s.difficulty.wear===4');checks.append('normal profile')
 seen=False
 for t in range(1,70):
  page.evaluate("send({type:'tick'})");page.wait_for_function(f'!busy&&s.turn==={t}')
  c=page.evaluate('s.cells.find(c=>c.pop>0&&c.condition<.70&&s.funds>=s.repairCost)?.id??null')
  if c is not None:
   assert page.locator('#map title').filter(has_text='Infraestructura deteriorada').count()>0
   page.evaluate(f"send({{type:'action',action:'repair',id:{c}}})");page.wait_for_function(f"!busy&&s.cells[{c}].maintenance.lastRepair?.linkId==='regionalRepair'");assert page.locator('#map title').filter(has_text='Reparación completada').count()>0;assert page.evaluate(f"s.recentOrders.at(-1).effect.targetId==={c}");seen=True;break
 assert seen;checks.append('actual deterioration and repair visual markers');page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['structureRevision']=='LII' and data['difficulty']['id']=='normal' and data['orders'][-1]['effect']['visualId']=='action.repair.region';checks.append('exported difficulty and repair identity');page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
