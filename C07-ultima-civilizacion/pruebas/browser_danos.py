from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
# Recorded naturally occurring scenario, seed 9714. Replays accepted orders from stress experiment.
orders=[(1,'farm',4),(4,'filter',4),(7,'farm',4),(10,'industry',4),(13,'housing',4),(16,'farm',8),(19,'filter',4),(22,'farm',8),(25,'industry',4),(28,'housing',4),(31,'farm',13),(34,'filter',8),(37,'farm',12)]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');page.locator('#entityMode').check();page.locator('#seed').fill('9714');page.locator('#reset').click();page.wait_for_function('!busy&&s.seed===9714&&s.turn===0');checks.append('init entities')
 for t in range(1,40):
  for cycle,kind,region in orders:
   if cycle==t:
    page.evaluate('m=>send(m)',dict(type='action',action=kind,id=region,sizeTier='small'));page.wait_for_function('!busy')
  page.evaluate("send({type:'tick'})");page.wait_for_function(f'!busy&&s.turn==={t}')
 assert page.evaluate("s.cells[8].entityInstances.find(e=>e.id==='structure.12').condition===.85");checks.append('naturally occurring damage')
 page.locator('[data-i="8"]').click();assert '85%' in page.locator('#entityRepairs').inner_text();assert 'structure.12' in page.locator('#entityRepairs').inner_text();checks.append('visible cause and repair quote')
 before=page.evaluate('s.funds');cost=page.evaluate("s.cells[8].entityInstances.find(e=>e.id==='structure.12').repairQuote.cost");page.locator('[data-repair-entity="structure.12"]').click();page.wait_for_function("!busy&&s.cells[8].entityInstances.find(e=>e.id==='structure.12').condition===1");assert abs(page.evaluate('s.funds')-(before-cost))<1e-6;checks.append('targeted repair and payment')
 page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert any(o.get('entityId')=='structure.12' and o['type']=='repairStructure' for o in data['orders']);assert any(e['id']=='breakdown' and e['changes'][0].get('target')=='structure.12' for e in data['eventLogProbability']);checks.append('history of damage and repair');page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
