from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html'; checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert page.evaluate('!s.cells[0].labor');checks.append('default V0.13 unchanged')
 page.locator('#laborMode').check();page.locator('#reset').click();page.wait_for_function('!busy&&s.cells[0].labor');assert 'Trabajadores' in page.locator('#detail').inner_text();checks.append('opt-in labor and detail')
 for i in range(1,5):page.locator('#step').click();page.wait_for_function(f'!busy&&s.turn==={i}')
 assert page.evaluate('s.cells.every(c=>c.labor.employed+c.labor.unemployed===c.labor.available)');checks.append('labor after cycles')
 page.locator("summary").last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['laborMode'] and data['structureRevision']=='XXXI-B' and data['eventLog'][-1]['regions'][0]['diagnostic']['labor'];checks.append('versioned export with labor history')
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
