'use strict';
// UI + real generated Worker, DOM adapter only. Not a real browser/layout test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dist=path.join(__dirname,'../dist');
function smoke(ui,workerSource,html,makeContext){
 let checks=0;const ck=(v,msg)=>{assert(v,msg);checks++},nodes={},inbox=[],responses=[],requests=[],downloads=[];
 const el=()=>({value:'',checked:false,disabled:false,hidden:false,textContent:'',style:{},options:[],children:[],attributes:{},setAttribute(name,value){this.attributes[name]=String(value);},click(){if(this.onclick)this.onclick();else if(this.download)downloads.push(this.download);},set innerHTML(v){this._html=v;this.options=[...v.matchAll(/<option value="([^"]*)"/g)].map(x=>({value:x[1]}));this.children=v?[{}]:[];if(this.options.length)this.value=this.options[0].value;},get innerHTML(){return this._html??'';}});
 for(const x of html.matchAll(/\bid="([^"]+)"/g))nodes[x[1]]=el();
 for(const [k,v] of Object.entries({seed:'42',sizeTier:'small',balanceDifficulty:'',mortalityProfile:'standard',expansionPolicy:'balanced',speed:'4000',soldierCount:'2'}))nodes[k].value=v;
 const document={getElementById:id=>nodes[id]??null,querySelectorAll:()=>[],createElement:el,hidden:false};
 const workerSelf={postMessage:data=>inbox.push(data)};makeContext(workerSource,{self:workerSelf});
 let worker;class Worker{constructor(){worker=this;}postMessage(data){requests.push(data);workerSelf.onmessage({data});}}
 const uiGlobal={document,Worker,WORKER_SOURCE:workerSource,Blob:class{},URL:{createObjectURL:()=> 'blob:mock',revokeObjectURL(){}},clearInterval(){},setInterval(){return 1;},setTimeout(fn){fn();},crypto:{getRandomValues:x=>x}};
 makeContext(ui,uiGlobal);
 const flush=()=>{while(inbox.length){const data=inbox.shift();responses.push(data);worker.onmessage({data});}return responses.at(-1);};
 const click=id=>{nodes[id].click();return flush();};
 const chooseRegion=id=>nodes.map.onkeydown({key:'Enter',target:{dataset:{i:String(id)}},preventDefault(){}});
 let z=flush();ck(z.type==='state'&&!z.view.completeMode,'historical startup');ck(nodes.integratedPanel.hidden,'hidden in old mode');ck(/^0 0 [1-9]\d* [1-9]\d*$/.test(nodes.map.attributes.viewBox),'map viewBox is set');
 nodes.completeMode.checked=true;nodes.balanceDifficulty.value='normal';nodes.expansionPolicy.value='off';z=click('reset');ck(z.type==='state'&&z.view.completeMode,'integrated startup');ck(!nodes.integratedPanel.hidden);ck(nodes.governmentList.textContent.includes('civilization.0'));ck(nodes.identitySelect.options.length>100);ck(nodes.identityCard.textContent.length>0);
 ck(nodes.finishGame.disabled,'no premature finish');z=click('finishGame');ck(z.type==='error','validator rejects premature finish');ck(nodes.notice.textContent.includes('legado'));z=responses.filter(x=>x.type==='state').at(-1);
 const own=z.view.controlledOwnerId,c=z.view.cells.find(c=>c.ownerId===own&&c.pop>0&&z.view.edges.some(e=>e.a===c.id&&z.view.cells[e.b].ownerId!==own||e.b===c.id&&z.view.cells[e.a].ownerId!==own));ck(!!c);chooseRegion(c.id);ck(!nodes.recruit.disabled);
 z=click('recruit');ck(z.type==='state'&&z.view.cells[c.id].soldiers===2,'paid recruit');z=click('demobilize');ck(z.type==='state'&&z.view.cells[c.id].soldiers===0);z=click('recruit');ck(z.type==='state');
 z=click('declareWar');ck(z.type==='state'&&z.view.military.wars.length>0);z=click('campaign');ck(z.type==='state'&&z.view.military.pending.length===1);
 z=click('step');ck(z.type==='state'&&z.view.turn===1&&z.view.military.log.some(x=>x.eventId==='battle'));z=click('offerPeace');ck(z.type==='state'&&z.view.military.peaceOffers.length>0);
 z=click('setBorder');ck(z.type==='state'&&z.view.closedBorders.includes(own));ck(nodes.setBorder.textContent==='Abrir frontera');z=click('setBorder');ck(z.type==='state'&&!z.view.closedBorders.includes(own));
 ck(z.view.endings.find(e=>e.id===own).achieved.conquestTrial,'conquest recorded');ck(!nodes.finishGame.disabled,'finish enabled after conquest');z=click('finishGame');ck(z.type==='state'&&z.view.worldEnding.outcome==='won','victory via UI');
 z=click('export');ck(z.type==='export'&&z.data.completeMode);ck(downloads.length===1);
 nodes.completeMode.checked=false;nodes.balanceDifficulty.value='';nodes.settlementMode.checked=false;z=click('reset');ck(z.type==='state'&&!z.view.completeMode);ck(nodes.integratedPanel.hidden);
 return {uiChecks:checks,requests:requests.length,responses:responses.length,scope:'real Worker/UI code with mock DOM, not browser'};
}
if(require.main===module){const ui=fs.readFileSync(path.join(dist,'ui.js'),'utf8'),worker=fs.readFileSync(path.join(dist,'worker.js'),'utf8'),html=fs.readFileSync(path.join(dist,'index.html'),'utf8');console.log(JSON.stringify(smoke(ui,worker,html,(src,globals)=>vm.runInNewContext(src,globals))));}
module.exports={smoke};
