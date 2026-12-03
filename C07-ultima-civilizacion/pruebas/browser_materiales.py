from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert page.evaluate('s.cells[0].ore===undefined');checks.append('default unchanged');page.locator('#materialMode').check();page.locator('#reset').click();page.wait_for_function('!busy&&s.cells[0].ore===0');checks.append('opt-in materials');assert 'Mineral en reserva' in page.locator('#detail').inner_text();checks.append('visible ore');page.evaluate("send({type:'action',action:'industry',id:5})");page.wait_for_function('!busy');
 for t in range(1,7):
  page.evaluate("send({type:'tick'})");page.wait_for_function(f'!busy&&s.turn==={t}')
 assert page.evaluate('s.cells.some(c=>c.ore>0)');assert 'Extracción (disponibles)' in page.locator('#detail').inner_text();checks.append('actual extraction and labor');page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['materialMode'] and data['structureRevision']=='XXXV' and data['history'][-1]['materialBalance'];checks.append('history export');page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
