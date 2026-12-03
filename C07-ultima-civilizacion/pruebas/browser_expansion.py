from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert not page.locator('#expansionToggle').is_visible();checks.append('default controls hidden')
 page.locator('#expansionMode').check();page.locator('#seed').fill('10001');page.locator('#reset').click();page.wait_for_function('!busy&&s.expansion?.budget===0');checks.append('opt-in zero authorization');page.locator('#expansionBudget').select_option('40');page.locator('#expansionGrant').click();page.wait_for_function('!busy&&s.expansion.budget===40');checks.append('grant from Worker')
 page.locator('#expansionToggle').click();page.wait_for_function('!busy&&!s.expansion.enabled');page.locator('#step').click();page.wait_for_function('!busy&&s.turn===1');assert page.evaluate('s.expansion.count===0');checks.append('pause');page.locator('#expansionToggle').click();page.wait_for_function('!busy&&s.expansion.enabled')
 for t in range(2,31):
  page.locator('#step').click();page.wait_for_function(f'!busy&&s.turn==={t}')
  if page.evaluate('s.expansion.count>0'):break
 assert page.evaluate('s.expansion.count>0&&s.expansion.budget<40&&s.recentOrders.some(o=>o.source==="automatic")');assert 'Desarrollo automático' in page.locator('#events').inner_text();checks.append('natural automatic order and explanation')
 page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['structureRevision']=='XXXVI' and data['expansion']['initialBudget']==0 and data['expansion']['log'] and data['expansion']['settings'];checks.append('reproducible export')
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
