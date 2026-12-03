from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');checks.append('worker init')
 a=page.locator('[data-type="industry"]').bounding_box();z=page.locator('[data-i="0"]').bounding_box();page.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);page.mouse.down();page.mouse.move(z['x']+z['width']/2,z['y']+z['height']/2,steps=12);page.mouse.up();page.wait_for_function('!busy&&s.queue.some(q=>q.type==="industry"&&q.id===0)');checks.append('drag')
 for i in range(1,7):page.locator('#step').click();page.wait_for_function(f'!busy&&s.turn==={i}')
 assert page.evaluate('s.cells[0].poll>0');assert page.locator('#regionalLog').inner_text().count('Ciclo')==6;checks.append('history and emission')
 page.locator('#forecastAction').select_option('close');page.locator('#forecast').click();page.wait_for_function('!busy&&document.getElementById("forecastResult").textContent.includes("sin actuar")');assert page.evaluate('s.turn===6&&s.cells[0].industry===1');checks.append('forecast nonmutating')
 page.locator('[data-research]').first.click();page.wait_for_function('!busy&&s.research!==null');checks.append('research choice')
 page.locator('#speed').select_option('1800');page.locator('#play').click();page.wait_for_function('s.turn>=7');page.locator('#play').click();checks.append('clock')
 page.locator('summary').last.click();page.locator('[data-m="Entretenimiento"]').select_option('3');page.locator('#rate').click();page.wait_for_function('!busy');
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['version']=='0.13' and 'eventLogProbability' in data and data['ratings'][0]['values']['Entretenimiento']==3 and len(data['eventLog'])>=7;checks.append('export')
 page.locator('#random').click();page.wait_for_function('!busy&&s.seed!==42&&s.turn===0');checks.append('random seed');page.locator('#seed').fill('42');page.locator('#reset').click();page.wait_for_function('!busy&&s.seed===42');checks.append('reset');page.screenshot(path=str(Path(__file__).resolve().parent/'preview_refactor.png'),full_page=True);page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errs,errs;b.close()
print(json.dumps(checks));(Path(__file__).resolve().parent/'browser_refactor.json').write_text(json.dumps(checks))
