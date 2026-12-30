const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || 'Incrementales/Laboratorio/Arquitectura-Objetivo');
const files = [
  "src/motor/comandos/core/event-hub.js",
  "src/sistemas/economia/compras/core/game-mechanics/puchasable.js",
  "src/sistemas/economia/compras/core/game-mechanics/rebuyable.js",
  "src/sistemas/economia/recursos/core/currency.js",
  "src/interfaz/proyecciones/core/ui.js",
  "src/interfaz/proyecciones/core/tab-notifications.js"
].map(p=>fs.readFileSync(path.join(root,p),'utf8'));
const config=fs.readFileSync(path.join(root,'src/interfaz/proyecciones/core/secret-formula/tab-notifications.js'),'utf8');
// Characterization of source fragments in a VM with test doubles, not browser/Decimal integration.
// Intentionally preserve behavior, including exceptions and ordering, rather than fix it.
let results=[];
function test(name, fn){return Promise.resolve().then(fn).then(()=>{results.push([name,'PASS']);},e=>{results.push([name,'FAIL',e.message]);process.exitCode=1;});}
function context(extra={}){const c=vm.createContext({ ...extra });c.window=c;return c;}
function run(c,s){vm.runInContext(s,c);}
const removeImports=s=>s.replace(/^import .*;\r?\n/gm,'');
const portPath='src/motor/comandos/core/presentation-ports.js';
const adapterPath='src/interfaz/proyecciones/core/presentation-adapters.js';
const portSource=fs.readFileSync(path.join(root,portPath),'utf8');
const adapterSource=fs.readFileSync(path.join(root,adapterPath),'utf8');
const candidate=portSource.includes('export const EventPresentation =');
function initPresentation(c){
  if(!candidate)return;
  // Same actual composition module, with test doubles for its unrelated existing adapters.
  c.wordShift={wordCycle(){},randomCrossWords(){}};
  c.zalgo=()=>{};c.FullScreenAnimationHandler={isDisplaying:false,display(){}};
  run(c,portSource.replaceAll('export const ','const '));
  run(c,removeImports(adapterSource));
}

(async()=>{
  await test('E01 logic synchronous before UI, preserves args; one visual update',async()=>{
    const log=[], c=context({GAME_EVENT:{UPDATE:'up'}, DEV:false, notify:{}});
    initPresentation(c);run(c,removeImports(files[0]));
    run(c,files[4].split('export const GameUI = ')[1].split('export const UIID')[0].replace(/^/,'globalThis.GameUI = ').replace(/touchDevice:[\s\S]*?\n  dispatch/,'touchDevice:false,\n  dispatch'));
    c.EventHub.logic.on('x',a=>log.push(['logic',...a]));
    c.EventHub.ui.on('x',a=>log.push(['ui',...a]));c.EventHub.ui.on('up',()=>log.push(['update']));
    c.EventHub.dispatch('x',3,4);assert.deepEqual(log,[['logic',3,4]]);
    await c.GameUI.flushPromise; assert.deepEqual(log,[['logic',3,4],['ui',3,4],['update']]);
  });
  await test('E02 repeated events preserve current ordering and update coalesces',async()=>{
    const log=[],c=context({GAME_EVENT:{UPDATE:'up'},DEV:false,notify:{}});
    initPresentation(c);run(c,removeImports(files[0]));
    run(c,files[4].split('export const GameUI = ')[1].split('export const UIID')[0].replace(/^/,'globalThis.GameUI = ').replace(/touchDevice:[\s\S]*?\n  dispatch/,'touchDevice:false,\n  dispatch'));
    c.EventHub.ui.on('x',a=>log.push(a[0]));c.EventHub.ui.on('up',()=>log.push('update'));
    c.EventHub.dispatch('x',1);c.EventHub.dispatch('x',2);c.GameUI.update();c.GameUI.update();await c.GameUI.flushPromise;
    assert.deepEqual(log,[1,2,'update']);
  });
  await test('E03 a throwing logic listener short-circuits UI enqueue',()=>{
    let called=0;const c=context({GAME_EVENT:{UPDATE:'up'},GameUI:{dispatch(){called++;}}});initPresentation(c);run(c,removeImports(files[0]));
    c.EventHub.logic.on('x',()=>{throw Error('sentinel');});assert.throws(()=>c.EventHub.dispatch('x'),/sentinel/);assert.equal(called,0);
  });
  function fixture(rebuy,{balance=100,cost=20,available=true,bought=false,amount=0,capped=false,closed=false}={}){
    let log=[],c=context({GameMechanicState:class{},GameEnd:{creditsEverClosed:closed},GameUI:{update(){log.push('update');}}});
    initPresentation(c);
    const name=rebuy?'RebuyableMechanicState':'PurchasableMechanicState';
    run(c,removeImports(files[rebuy?2:1]).replace('export class '+name,'globalThis.C = class '+name));
    const obj=new c.C();obj.config={cost:rebuy?()=>cost:cost};
    Object.defineProperties(obj,{currency:{value:{gte:v=>balance>=v,subtract:v=>{log.push('subtract');balance-=v;}}},isAvailableForPurchase:{get:()=>available},isCapped:{get:()=>capped},isBought:{get:()=>bought,set:v=>{bought=v;log.push('bought');}},boughtAmount:{get:()=>amount,set:v=>{amount=v;log.push('amount');}}});
    obj.onPurchased=()=>log.push('hook');return {obj,log,get:()=>({balance,bought,amount})};
  }
  await test('P01 exact balance and single purchase order',()=>{let f=fixture(false,{balance:20});assert.equal(f.obj.purchase(),true);assert.deepEqual(f.get(),{balance:0,bought:true,amount:0});assert.deepEqual(f.log,['subtract','bought','hook','update']);});
  await test('P02 insufficient / bought / unavailable are no-op',()=>{for(const args of [{balance:19},{bought:true},{available:false}]){let f=fixture(false,args);assert.equal(f.obj.purchase(),false);assert.deepEqual(f.log,[]);}});
  await test('P03 hook exception preserves prior writes and suppresses update',()=>{let f=fixture(false);f.obj.onPurchased=()=>{throw Error('sentinel');};assert.throws(()=>f.obj.purchase(),/sentinel/);assert.deepEqual(f.log,['subtract','bought']);assert.equal(f.get().balance,80);});
  await test('R01 two purchases preserve cost, count and order',()=>{let f=fixture(true,{balance:40});assert.equal(f.obj.purchase(),true);assert.equal(f.obj.purchase(),true);assert.equal(f.obj.purchase(),false);assert.deepEqual(f.get(),{balance:0,bought:false,amount:2});assert.deepEqual(f.log,['subtract','amount','hook','update','subtract','amount','hook','update']);});
  await test('R02 capped / closed / unavailable / insufficient are no-op',()=>{for(const args of [{capped:true},{closed:true},{available:false},{balance:19}]){let f=fixture(true,args);assert.equal(f.obj.purchase(),false);assert.deepEqual(f.log,[]);}});
  const dec=n=>({n,gte:o=>n>=o.n,max:o=>dec(Math.max(n,o.n))});
  function currencyFixture({current='other',doomed=false,threshold=10,initial=1,prior=true}={}){
    let log=[], p={antimatter:dec(initial),triggeredTabNotificationBits:prior?1<<12:0,tabNotifications:new Set(prior?['automationautobuyers']:[]),records:{thisInfinity:{maxAM:dec(initial)},thisEternity:{maxAM:dec(initial)},thisReality:{maxAM:dec(initial)}},celestials:{pelle:{records:{totalAntimatter:dec(initial)}}},options:{hiddenTabBits:1,hiddenSubtabBits:[1]}};
    const tab={config:{key:'automation'},unhideTab(){log.push(['unhide',p.antimatter.n]);p.options.hiddenTabBits=0;},subtabs:[{key:'autobuyers',unhideTab(){p.options.hiddenSubtabBits[0]=0;}}]};
    const c=context({player:p,InfinityChallenges:{nextIC:true,notifyICUnlock(v){log.push(['IC',p.antimatter.n,v.n]);}},GameCache:{cheapestAntimatterAutobuyer:{value:threshold==null?null:dec(threshold)}},Pelle:{isDoomed:doomed},Tabs:{current:{key:current==='other'?'other':'automation',_currentSubtab:{key:current==='other'?'other':'autobuyers'}},all:[tab]},EventHub:{logic:{on(){}}}});
    run(c,files[5].split('export const TabNotification')[0]+'\nglobalThis.Notif=TabNotificationState;');
    run(c,'globalThis.cfg = {'+config.split('  newAutobuyer: {')[1].split('\n  imaginaryMachineUnlock:')[0].replace(/,\s*$/,'')+';');
    c.TabNotification={newAutobuyer:new c.Notif(c.cfg)};
    initPresentation(c);run(c,removeImports(files[3]).split('Currency.matter =')[0].replace('export class Currency','globalThis.Currency = class Currency'));
    return {p,log,set:n=>{c.Currency.antimatter.value=dec(n);}};
  }
  await test('C01 at threshold clears and retriggers before resource assignment',()=>{let f=currencyFixture();f.set(10);assert.deepEqual(f.log,[['IC',1,10],['unhide',1]]);assert.equal(f.p.antimatter.n,10);assert.equal(f.p.records.thisInfinity.maxAM.n,10);assert.equal(f.p.triggeredTabNotificationBits,1<<12);assert.equal(f.p.tabNotifications.has('automationautobuyers'),true);assert.equal(f.p.options.hiddenTabBits,0);});
  await test('C02 on automation tab no highlight but trigger/visibility remain',()=>{let f=currencyFixture({current:'automation'});f.set(11);assert.equal(f.p.tabNotifications.has('automationautobuyers'),false);assert.equal(f.p.triggeredTabNotificationBits,1<<12);assert.equal(f.p.options.hiddenSubtabBits[0],0);});
  await test('C03 below threshold or absent threshold does not touch notification',()=>{for(const args of [{threshold:10},{threshold:null}]){let f=currencyFixture(args);f.set(9);assert.equal(f.p.triggeredTabNotificationBits,1<<12);assert.equal(f.p.options.hiddenTabBits,1);assert.equal(f.p.tabNotifications.has('automationautobuyers'),true);}});
  await test('C04 doomed clears prior trigger, condition suppresses re-trigger',()=>{let f=currencyFixture({doomed:true});f.set(12);assert.equal(f.p.triggeredTabNotificationBits,0);assert.equal(f.p.tabNotifications.size,0);assert.equal(f.p.options.hiddenTabBits,1);assert.equal(f.p.celestials.pelle.records.totalAntimatter.n,12);});
  console.log(JSON.stringify(results,null,2));console.log('PASS '+results.filter(x=>x[1]==='PASS').length+'/'+results.length);
})();
