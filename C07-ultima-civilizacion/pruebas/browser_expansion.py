from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parent.parent/'dist/autonomo.html';checks=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(p.read_text());page.wait_for_function('!busy&&s?.turn===0');assert page.evaluate('!s.expansion');checks.append('default unchanged')
 page.locator('#expansionMode').check();page.locator('#reset').click();page.wait_for_function("!busy&&s.expansion?.policy==='balanced'");assert 'Proyectos locales' in page.locator('#detail').inner_text();assert page.evaluate('s.expansion.budget===0');page.locator('#autoBudget').select_option('80');page.locator('#autoBudgetGrant').click();page.wait_for_function('!busy&&s.expansion.budget===80');checks.append('optional mode and explicit budget')
 page.evaluate("send({type:'action',action:'farm',id:5})");page.wait_for_function('!busy');page.locator('#step').click();page.wait_for_function('!busy&&s.turn===1');assert page.evaluate("s.expansion.lastDecision.reason==='manualPriority'");checks.append('manual priority')
 for t in range(2,16):
  page.evaluate("send({type:'tick'})");page.wait_for_function(f'!busy&&s.turn==={t}')
 assert page.evaluate("s.recentOrders.some(o=>o.origin==='auto')&&s.expansion.budget<80");checks.append('actual automatic order')
 page.locator('#expansionPolicy').select_option('industry');page.wait_for_function("!busy&&s.expansion.policy==='industry'");assert 'Industrial' in page.locator('#detail').inner_text();checks.append('live change')
 page.locator('#expansionPolicy').select_option('off');page.wait_for_function("!busy&&s.expansion.policy==='off'");n=page.evaluate("s.recentOrders.filter(o=>o.origin==='auto').length");page.evaluate("send({type:'tick'})");page.wait_for_function('!busy&&s.turn===16');assert page.evaluate("s.recentOrders.filter(o=>o.origin==='auto').length")==n;checks.append('pause')
 page.locator('summary').last.click()
 with page.expect_download() as d:page.locator('#export').click()
 data=json.loads(Path(d.value.path()).read_text());assert data['expansionMode'] and data['structureRevision']=='XXXVI' and data['expansionAuthorization']['initialBudget']==0 and data['expansionAuthorization']['settings'] and any(o.get('origin')=='auto' for o in data['orders']) and data['history'][-1]['expansionDecision']['reason']=='paused';checks.append('history export')
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');checks.append('mobile width');assert not errors,errors;b.close()
print(json.dumps(checks))
