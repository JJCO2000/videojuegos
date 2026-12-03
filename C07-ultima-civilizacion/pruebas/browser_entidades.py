from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html'; checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert page.evaluate('!s.cells[0].entityInstances');checks.append('default unchanged')
 page.locator('#entityMode').check();page.locator('#reset').click();page.wait_for_function('!busy&&Array.isArray(s.cells[0].entityInstances)');checks.append('opt-in entities')
 page.locator('#sizeTier').select_option('large');assert page.evaluate("quoteFor(s.cells[0],'farm').cost===s.cells[0].sizeQuotes.farm.large.cost");checks.append('size quote from worker')
 page.locator('[data-type="farm"]').click();page.locator('[data-i="0"]').click();page.wait_for_function('!busy&&s.queue.some(q=>q.type==="farm")');assert page.evaluate('s.cells[0].farm===0&&s.cells[0].entityInstances[0].sizeTier==="large"&&s.cells[0].footprintUsed===6');checks.append('reservation without output')
 for i in range(1,6):page.locator('#step').click();page.wait_for_function(f'!busy&&s.turn==={i}')
 assert page.evaluate('s.cells[0].farm===3&&s.cells[0].entityInstances[0].status==="operational"&&s.cells[0].structureMarkers[0].visualId==="structure.farm.large"');checks.append('completion and visual id')
 page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['entityMode'] and data['structureRevision']=='XXXIII' and data['history'][-1]['cells'][0]['structures'];checks.append('historical export')
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
