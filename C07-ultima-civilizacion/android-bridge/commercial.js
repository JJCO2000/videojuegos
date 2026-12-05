'use strict';
// Android-only native transport. No callback is a grant. No simulation state is mutated here.
(() => {
 const plugin=()=>{const c=globalThis.Capacitor,p=c?.Plugins?.UltimaCommerce;if(!c?.isNativePlatform?.()||!p)throw Error('Android commerce unavailable');return p;};
 const call=(name,args={})=>Promise.resolve().then(()=>plugin()[name](args));
 const api=Object.freeze({
  status:()=>call('status'),
  listProducts:()=>call('listProducts'),
  restorePurchases:()=>call('restorePurchases'),
  launchPurchase:(sku,offerToken)=>call('launchPurchase',{sku,offerToken}),
  prepareTestAds:()=>call('prepareTestAds'),
  privacyOptions:()=>call('privacyOptions'),
  showRewardedTest:sessionId=>call('showRewardedTest',{sessionId}),
  onPurchaseUpdate:handler=>plugin().addListener('purchaseUpdate',handler),
  onRewardObserved:handler=>plugin().addListener('rewardObserved',handler)
 });
 Object.defineProperty(globalThis,'UltimaCommerce',{value:api,writable:false,configurable:false});
})();
