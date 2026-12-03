from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert not page.evaluate('!!s.migration');assert 'Muertes acumuladas' in page.locator('#detail').inner_text();checks.append('default and regional deaths');page.locator('#settlementMode').check();page.locator('#mortalityProfile').select_option('initialCrisis');page.locator('#expansionPolicy').select_option('off');page.locator('#seed').fill('11021');page.locator('#reset').click();page.wait_for_function("!busy&&s.migration?.profile==='initialCrisis'");checks.append('experimental mode and mortality')
 assert 'Riesgo sanitario' in page.locator('#detail').inner_text();assert page.evaluate('s.migration.mortalityMultiplier===40');checks.append('region indicators')
 seen=False
 for t in range(1,21):
  page.evaluate("send({type:'tick'})");page.wait_for_function(f'!busy&&s.turn==={t}')
  if page.evaluate('s.migration.groups.length>0'):
   seen=True;assert page.locator('#map title').filter(has_text='viajeros').count()>0;assert page.evaluate('s.pop===s.cells.reduce((n,c)=>n+c.pop,0)+s.migration.inTransit');break
 assert seen;checks.append('visible traveling group and conservation')
 page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['settlementMode'] and data['structureRevision']=='XXXVII' and data['history'][-1]['migration']['groups'];checks.append('history export');page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
