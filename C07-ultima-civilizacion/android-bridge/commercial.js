'use strict';
// Android-only native transport. No callback is a grant. No simulation state is mutated here.
(() => {
 const plugin=()=>{const c=globalThis.Capacitor,p=c?.Plugins?.UltimaCommerce;if(!c?.isNativePlatform?.()||!p)throw Error('Android commerce unavailable');return p;};
 const call=(name,args={})=>Promise.resolve().then(()=>plugin()[name](args));
 const api=Object.freeze({
  status:()=>call('status'),
  listProducts:()=>call('listProducts'),
  restorePurchases:()=>call('restorePurchases'),
  launchPurchase:(sku,offerToken,obfuscatedAccountId,obfuscatedProfileId)=>call('launchPurchase',{sku,offerToken,obfuscatedAccountId,obfuscatedProfileId}),
  prepareTestAds:()=>call('prepareTestAds'),
  privacyOptions:()=>call('privacyOptions'),
  showRewardedTest:sessionId=>call('showRewardedTest',{sessionId}),
  onPurchaseUpdate:handler=>plugin().addListener('purchaseUpdate',handler),
  onRewardObserved:handler=>plugin().addListener('rewardObserved',handler)
 });
 Object.defineProperty(globalThis,'UltimaCommerce',{value:api,writable:false,configurable:false});
 // Diagnostic controls only in native debug candidate; no final store design.
 if(!globalThis.Capacitor?.isNativePlatform?.())return;
 async function mount(){
  const info=await api.status();
  if(!info.debugBuild)return;
  const panel=document.createElement('details');panel.id='commercial-diagnostic';
  const summary=document.createElement('summary');summary.textContent='Diagnóstico comercial Android (pruebas)';panel.append(summary);
  const note=document.createElement('p');note.textContent='Solo pruebas. No se habilitan pagos ni se entregan recursos sin verificación. Los productos deben existir en Play Console.';panel.append(note);
  const output=document.createElement('pre');output.setAttribute('role','status');output.style.whiteSpace='pre-wrap';
  let running=false;const buttons=[];
  const show=x=>{output.textContent=typeof x==='string'?x:JSON.stringify(x,(k,v)=>['token','purchaseToken','offerToken'].includes(k)?undefined:v,2);};
  function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;buttons.push(b);b.onclick=async()=>{if(running)return;running=true;for(const x of buttons)x.disabled=true;try{if(typeof pause==='function')pause();await fn();}catch(e){show(e.message||'Operación no disponible');}finally{running=false;for(const x of buttons)x.disabled=false;ad.disabled=!canAds;}};panel.append(b);return b;}
  let canAds=false;
  const updateConsent=x=>{canAds=x.canRequestAds===true;privacy.hidden=!x.privacyOptionsRequired;show(x);};
  button('Consultar productos de Play',async()=>show(await api.listProducts()));
  button('Consultar compras existentes',async()=>show(await api.restorePurchases()));
  button('Consultar consentimiento',async()=>{canAds=false;updateConsent(await api.prepareTestAds());});
  const privacy=button('Opciones de privacidad',async()=>{canAds=false;updateConsent(await api.privacyOptions());});privacy.hidden=true;
  const ad=button('Ver anuncio de prueba',async()=>show(await api.showRewardedTest(crypto.randomUUID())));ad.disabled=true;
  panel.append(output);(document.querySelector('main')||document.body).append(panel);
  await api.onPurchaseUpdate(show);await api.onRewardObserved(show);show(info);
 }
 mount().catch(()=>{ /* Native diagnostic is unavailable, never enable a grant. */ });

})();
