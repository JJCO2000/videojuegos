"""Generate a debug-only native commerce candidate from the existing Capacitor project.
Run after npm run build, npm install, cap add android (first time) and cap sync android.
No edits to core or dist; all generated native files are reproducible from this source.
"""
from pathlib import Path
import json, subprocess, shutil, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
here=Path(__file__).resolve().parent
app=root/'android/app'
assert (app/'build.gradle').is_file(), 'Generate Capacitor Android project first'
catalog=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(Object.values(require('./experimentos/monetizacion/catalogo_ledger.cjs').CATALOG).filter(x=>x.kind!=='reward').map(x=>x.id)))"],cwd=root))
assert len(catalog)==13 and len(set(catalog))==13
java=app/'src/main/java/com/jjco2000/ultimacivilizacion'
java.mkdir(parents=True,exist_ok=True)
shutil.copyfile(here/'UltimaCommercePlugin.java',java/'UltimaCommercePlugin.java')
(java/'CommercialCatalog.java').write_text('package com.jjco2000.ultimacivilizacion;\nfinal class CommercialCatalog { static final String[] PURCHASE_IDS = {'+','.join(json.dumps(x) for x in catalog)+'}; }\n')
(java/'MainActivity.java').write_text('''package com.jjco2000.ultimacivilizacion;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(UltimaCommercePlugin.class);
        super.onCreate(state);
    }
}
''')
gradle=app/'build.gradle'
s=gradle.read_text()
deps=['com.android.billingclient:billing:9.1.0','com.google.android.gms:play-services-ads:25.5.0','com.google.android.ump:user-messaging-platform:4.0.0']
for dep in deps:
    if dep not in s:
        assert s.count('dependencies {')==1
        s=s.replace('dependencies {','dependencies {\n    implementation "'+dep+'"',1)
# Do not permit a release build from the test-only project.
guard='androidComponents { beforeVariants(selector().withBuildType("release")) { v -> v.enable = false } }'
if guard not in s: s+='\n'+guard+'\n'
gradle.write_text(s)
debug=app/'src/debug/AndroidManifest.xml'
debug.parent.mkdir(parents=True,exist_ok=True)
ns='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',ns)
manifest=ET.parse(debug).getroot() if debug.exists() else ET.Element('manifest')
application=manifest.find('application')
if application is None: application=ET.SubElement(manifest,'application')
for name,value in [('com.google.android.gms.ads.APPLICATION_ID','ca-app-pub-3940256099942544~3347511713'),('com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT','true')]:
    node=next((n for n in application.findall('meta-data') if n.get('{'+ns+'}name')==name),None)
    if node is None: node=ET.SubElement(application,'meta-data')
    node.set('{'+ns+'}name',name);node.set('{'+ns+'}value',value)
ET.ElementTree(manifest).write(debug,encoding='utf-8',xml_declaration=True)
public=app/'src/main/assets/public'
assert (public/'index.html').is_file(),'Run cap sync before preparing bridge'
shutil.copyfile(here/'commercial.js',public/'commercial.js')
index=public/'index.html';html=index.read_text()
tag='<script src="./commercial.js"></script>'
if tag not in html:
    assert '</body>' in html
    index.write_text(html.replace('</body>',tag+'\n</body>',1))
print(json.dumps({'androidCommercePrepared':{'products':len(catalog),'sdk':deps,'checkoutEnabled':False,'testAdsOnly':True,'releaseDisabled':True}}))
