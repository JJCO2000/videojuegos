package com.jjco2000.ultimacivilizacion;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Bundle;
import androidx.annotation.NonNull;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.android.billingclient.api.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.rewarded.*;
import com.google.android.ump.*;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Native transport only. No purchase or ad callback is an entitlement or resource grant. */
@CapacitorPlugin(name = "UltimaCommerce")
public class UltimaCommercePlugin extends Plugin {
    private BillingClient billing;
    private boolean connecting, adBusy, adsInitialized, consentReady, consentBusy;
    private ConsentInformation consent;
    private static final String TEST_REWARDED = "ca-app-pub-3940256099942544/5224354917";
    private boolean checkoutEnabled() {
        // Intentionally fail closed until a server verifier, authenticated account and
        // durable fulfilment are integrated. No JS switch can enable payment.
        return false;
    }
    private boolean isDebug() {
        return (getContext().getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
    }
    private JSObject result(BillingResult r) {
        JSObject out = new JSObject();
        out.put("responseCode", r.getResponseCode());
        out.put("message", r.getDebugMessage());
        return out;
    }
    private JSArray purchases(List<Purchase> items) {
        JSArray rows = new JSArray();
        if (items != null) for (Purchase p : items) {
            JSObject row = new JSObject();
            row.put("products", new JSArray(p.getProducts()));
            row.put("token", p.getPurchaseToken());
            row.put("purchaseState", p.getPurchaseState());
            row.put("acknowledged", p.isAcknowledged());
            row.put("quantity", p.getQuantity());
            row.put("verified", false);
            rows.put(row);
        }
        return rows;
    }
    private void update(BillingResult r, List<Purchase> items) {
        JSObject out = result(r);
        out.put("purchases", purchases(items));
        notifyListeners("purchaseUpdate", out, true);
    }
    private void connect(PluginCall call, Runnable next) {
        getActivity().runOnUiThread(() -> {
            if (billing != null && billing.isReady()) { next.run(); return; }
            if (connecting) { call.reject("Billing connection in progress"); return; }
            connecting = true;
            if (billing != null) billing.endConnection();
            billing = BillingClient.newBuilder(getContext())
                .setListener(this::update)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection().build();
            billing.startConnection(new BillingClientStateListener() {
                @Override public void onBillingSetupFinished(@NonNull BillingResult r) {
                    connecting = false;
                    if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) next.run();
                    else call.reject("Billing unavailable: " + r.getResponseCode());
                }
                @Override public void onBillingServiceDisconnected() { connecting = false; }
            });
        });
    }
    @PluginMethod public void status(PluginCall call) {
        JSObject o = new JSObject();
        o.put("checkoutEnabled", checkoutEnabled());
        o.put("testAdsOnly", true);
        o.put("debugBuild", isDebug());
        o.put("billingReady", billing != null && billing.isReady());
        o.put("serverVerification", false);
        call.resolve(o);
    }
    @PluginMethod public void listProducts(PluginCall call) {
        connect(call, () -> {
            List<QueryProductDetailsParams.Product> requested = new ArrayList<>();
            for (String id : CommercialCatalog.PURCHASE_IDS)
                requested.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id)
                    .setProductType(BillingClient.ProductType.INAPP).build());
            billing.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder()
                .setProductList(requested).build(), (r, response) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("Product query failed: " + r.getResponseCode()); return;
                }
                JSArray rows = new JSArray();
                for (ProductDetails p : response.getProductDetailsList()) {
                    JSObject row = new JSObject();
                    row.put("id", p.getProductId());
                    row.put("title", p.getTitle());
                    JSArray offers = new JSArray();
                    List<ProductDetails.OneTimePurchaseOfferDetails> options = p.getOneTimePurchaseOfferDetailsList();
                    if (options != null) for (ProductDetails.OneTimePurchaseOfferDetails offer : options) {
                        JSObject item = new JSObject();
                        item.put("formattedPrice", offer.getFormattedPrice());
                        item.put("currency", offer.getPriceCurrencyCode());
                        item.put("offerToken", offer.getOfferToken());
                        offers.put(item);
                    }
                    row.put("offers", offers);
                    rows.put(row);
                }
                JSObject o = result(r);
                o.put("products", rows);
                o.put("unfetchedCount", response.getUnfetchedProductList().size());
                call.resolve(o);
            });
        });
    }
    @PluginMethod public void restorePurchases(PluginCall call) {
        connect(call, () -> billing.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP).build(), (r, items) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("Purchase query failed: " + r.getResponseCode()); return;
                }
                JSObject out = result(r); out.put("purchases", purchases(items)); call.resolve(out);
            }));
    }
    @PluginMethod public void launchPurchase(PluginCall call) {
        String id = call.getString("sku"), selected = call.getString("offerToken");
        String account = call.getString("obfuscatedAccountId"), profile = call.getString("obfuscatedProfileId");
        if (!checkoutEnabled()) { call.reject("Checkout blocked: verified fulfilment not configured"); return; }
        if (!Arrays.asList(CommercialCatalog.PURCHASE_IDS).contains(id) || selected == null || account == null || profile == null || !account.matches("[A-Za-z0-9_-]{1,64}") || !profile.matches("[A-Za-z0-9_-]{1,64}")) {
            call.reject("Invalid product or offer"); return;
        }
        connect(call, () -> billing.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder()
            .setProductList(Arrays.asList(QueryProductDetailsParams.Product.newBuilder().setProductId(id)
                .setProductType(BillingClient.ProductType.INAPP).build())).build(), (r, response) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.reject("Offer unavailable"); return; }
                for (ProductDetails p : response.getProductDetailsList()) {
                    if (!id.equals(p.getProductId()) || p.getOneTimePurchaseOfferDetailsList() == null) continue;
                    for (ProductDetails.OneTimePurchaseOfferDetails offer : p.getOneTimePurchaseOfferDetailsList()) {
                        if (!selected.equals(offer.getOfferToken())) continue;
                        getActivity().runOnUiThread(() -> {
                            BillingResult launched = billing.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder()
                                .setProductDetailsParamsList(Arrays.asList(BillingFlowParams.ProductDetailsParams.newBuilder()
                                .setProductDetails(p).setOfferToken(selected).build())).setObfuscatedAccountId(account).setObfuscatedProfileId(profile).build());
                            if (launched.getResponseCode() == BillingClient.BillingResponseCode.OK)
                                call.resolve(result(launched));
                            else call.reject("Checkout failed: " + launched.getResponseCode());
                        });
                        return;
                    }
                }
                call.reject("Offer changed; refresh prices");
            }));
    }
    // Acknowledgement/consumption must be done by the authenticated verification service after durable grant.
    @PluginMethod public void prepareTestAds(PluginCall call) {
        if (!isDebug()) { call.reject("Test ads disabled in release"); return; }
        getActivity().runOnUiThread(() -> {
            if (consentBusy || adBusy) { call.reject("Consent or ad already in progress"); return; }
            consentBusy = true; consentReady = false;
            consent = UserMessagingPlatform.getConsentInformation(getContext());
            consent.requestConsentInfoUpdate(getActivity(), new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(getActivity(), error -> {
                    consentBusy = false;
                    if (error != null || !consent.canRequestAds()) { call.reject("Consent not available"); return; }
                    consentReady = true;
                    if (adsInitialized) { call.resolve(consentStatus()); return; }
                    MobileAds.initialize(getContext(), status -> {
                        adsInitialized = true; call.resolve(consentStatus());
                    });
                }), error -> { consentBusy = false; call.reject("Consent update failed"); });
        });
    }
    private JSObject consentStatus() {
        JSObject o = new JSObject();
        o.put("canRequestAds", consentReady && consent != null && consent.canRequestAds());
        o.put("privacyOptionsRequired", consent != null && consent.getPrivacyOptionsRequirementStatus()
            == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED);
        return o;
    }
    @PluginMethod public void privacyOptions(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (consent == null || consentBusy || adBusy) { call.reject("Consent not ready"); return; }
            consentBusy = true;
            UserMessagingPlatform.showPrivacyOptionsForm(getActivity(), error -> {
                consentBusy = false; consentReady = error == null && consent.canRequestAds();
                if (error != null) call.reject("Privacy options unavailable"); else call.resolve(consentStatus());
            });
        });
    }
    @PluginMethod public void showRewardedTest(PluginCall call) {
        String session = call.getString("sessionId");
        if (!isDebug() || session == null || !session.matches("[A-Za-z0-9_-]{1,128}")) {
            call.reject("Invalid test session"); return;
        }
        getActivity().runOnUiThread(() -> {
            if (adBusy || consentBusy || !adsInitialized || !consentReady || !consent.canRequestAds()) {
                call.reject("Ad or consent unavailable"); return;
            }
            adBusy = true;
            RewardedAd.load(getContext(), TEST_REWARDED, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
                @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { adBusy = false; call.reject("Test ad load failed: " + e.getCode()); }
                @Override public void onAdLoaded(@NonNull RewardedAd ad) {
                    if (!consent.canRequestAds() || !consentReady) { adBusy = false; call.reject("Consent changed"); return; }
                    ad.setServerSideVerificationOptions(new ServerSideVerificationOptions.Builder().setCustomData(session).build());
                    ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                        @Override public void onAdDismissedFullScreenContent() { adBusy = false; JSObject o = new JSObject(); o.put("sessionId", session); o.put("verified", false); call.resolve(o); }
                        @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { adBusy = false; call.reject("Test ad show failed: " + e.getCode()); }
                    });
                    ad.show(getActivity(), reward -> {
                        JSObject o = new JSObject(); o.put("sessionId", session); o.put("testOnly", true);
                        o.put("verified", false); notifyListeners("rewardObserved", o, true);
                    });
                }
            });
        });
    }
    @Override protected void handleOnDestroy() {
        if (billing != null) billing.endConnection();
        super.handleOnDestroy();
    }
}
