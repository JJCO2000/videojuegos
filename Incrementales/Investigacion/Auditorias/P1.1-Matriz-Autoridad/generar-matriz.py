import csv, pathlib, collections, json, sys
if len(sys.argv) != 4: raise SystemExit('Uso: generar-matriz.py RAIZ_FUENTE_BASE DIRECTORIO_INVENTARIO DIRECTORIO_SALIDA')
base=pathlib.Path(sys.argv[1])
inventario=pathlib.Path(sys.argv[2])
out=pathlib.Path(sys.argv[3]);out.mkdir(exist_ok=True)
def read(p):return list(csv.DictReader(open(p),delimiter='\t'))
def write(p,rows):
 with open(out/p,'w') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
rows=read(inventario/'escrituras-ui.tsv')
def decision(p,n,r):
 b=pathlib.Path(p).name
 def ok(owner,why):return 'AUTORIZADA',owner,why,'Conservar; verificar proyección/configuración'
 def hold(owner,why):return 'PENDIENTE_AUTORIDAD',owner,why,'Auditar contrato y centralizar operación, no cambiar comportamiento sin regresión'
 def protect(owner,why):return 'PROTEGIDA',owner,why,'No modificar por alcance explícito'
 def fix(owner,why,proof):return 'CORREGIDA',owner,why,proof
 if b=='NewsOptionsModal.vue' and n in (84,88,92):return fix('Preferencias de noticias: options.news','Duplicaba el valor en options raíz fuera del esquema canónico','AUTH-03; conservar watcher canónico')
 if b=='AnimationOptionsModal.vue' and n==100:return fix('Preferencias de animación: options.animations','Duplicaba blobSnowflakes fuera de options.animations','AUTH-03; conservar watcher canónico')
 if b=='PreviousSpeedrunTab.vue' and n==28:return fix('Speedrun / historial; proyección local','Getter asignaba ID a registro persistido por alias','AUTH-02; crear proyección sin mutar registro')
 if b=='news-ticker.js' and n==36:return fix('NewsHandler','Consulta hasSeenNews marcaba como vista una noticia; límite de máscara incorrecto','AUTH-01; lectura bitwise AND sin mutación')
 if b=='BlackHoleChargingSliders.vue':return fix('BlackHoles, motor/tiempo/core/black-hole.js','Actualización de intensidad y requisito de progreso sin comando de dominio','AUTH-04; comando setInversionStrength con bloqueo y rango')
 if r.startswith('IAP.') or r in ['options.cloudEnabled','options.forceCloudOverwrite','options.showCloudModal','options.syncSaveIntervals','options.hideGoogleName']:
  return protect('IAP / almacenamiento cloud y cuenta','Configuración de servicio conectado o preferencias asociadas')
 if r in ['options.offlineProgress','options.hibernationCatchup','options.offlineTicks','options.loadBackupWithoutOffline','options.autosaveInterval','blackHoleAutoPauseMode']:
  return protect('GameStorage / GameOptions / BlackHoles','Política de simulación offline o persistencia; conservar exactamente')
 if b=='CreditsContainer.vue':return hold('GameOptions / reloj de actualización','Sobrescribe y restaura temporalmente preferencia global para créditos; contrato de reloj sin certificar')
 if r=='options.news.type':return hold('Preferencias de noticias','Watcher sin consumidor localizado ni propiedad inicial verificada; posible campo muerto')
 if r.startswith('options.'):
  key=r.split('.')[1]
  if key in ['retryChallenge','retryCelestial','respecIntoProtected','autoRealityForFilter','ignoreGlyphEffects','ignoreGlyphRarity','ignoreGlyphLevel']:
   return ok('Configuración solicitada por usuario / '+('desafíos' if 'retry' in key else 'Glyphs / AutoGlyphProcessor'),'Preferencia de política; no ejecuta recompensa o débito por sí sola; el motor interpreta el valor')
  if key in ['updateRate']:return ok('GameOptions / reloj de actualización','Ajuste explícito del intervalo por el usuario; no modificar política offline')
  if key in ['saveFileName','showTimeSinceSave']:return ok('GameStorage / presentación de guardado','Nombre o visualización de guardado, no contenido económico')
  return ok('Preferencias UI / '+key,'Selección de presentación, navegación, entrada o registro; escritura del valor solicitado en su ruta canónica')
 if r in ['respec','reality.respec']:
  return ok('TimeStudy / Eternity' if r=='respec' else 'Glyphs / Reality','Solicitud booleana de respec; no ejecuta reset ni modifica recursos; los sistemas consumen y limpian la bandera')
 if r.startswith('speedrun.'):
  if r=='speedrun.name':return ok('Speedrun / metadatos de partida','Nombre introducido por usuario; no altera tiempos ni récords')
  return ok('Speedrun / proyección','Preferencia de presentación de récords')
 if r.startswith('reality.automator.'):
  if r.endswith('currentInfoPane'):return ok('Editor Automator / panel documental','Selección visual del panel, incluido alias local')
  if '.constants' in r or '.constantSortOrder' in r:return hold('AutomatorData / constantes','Borrado de colección e índice asociado debe ser una operación única del dueño')
  if r.endswith('.content'):return hold('AutomatorBackend / AutomatorData','Rescate de script tras cambio de modo puede afectar código ejecutado y compilación')
  if r.endswith('.editorScript'):return hold('AutomatorBackend / AutomatorData','Selección y reparación de ID repetida en varios editores; coordinar script, undo y lint')
  return ok('AutomatorData / editor','Nombre de script de usuario limitado por MAX_ALLOWED_SCRIPT_NAME_LENGTH')
 if r.startswith('celestials.laitela.singularitySorting') or r.endswith('milestoneGlow') or r.endswith('lastCheckedMilestones'):
  return ok('SingularityMilestones / presentación','Preferencia de orden o marcador de última consulta; no cambia Currency.singularities')
 if r.startswith('timestudy.presets.'):return ok('TimeStudy / presets','Texto y nombre de plantilla guardada por el usuario; compra de estudios sigue en dominio')
 if r=='timestudy.shopMinimized':return ok('TimeStudy / presentación','Minimiza tienda; no compra estudios')
 if r.startswith('reality.glyphs.cosmetics.'):
  if b=='glyph-cosmetics.js':return ok('GlyphAppearanceHandler','Escritura dentro del propietario de desbloqueo/validación estética; no altera estadísticas')
  return ok('GlyphAppearanceHandler / preferencias visuales','Activación, reinicio, color, símbolo o indicador visual; no modifica efecto ni nivel')
 if r.startswith('reality.glyphs.sets.'):
  return hold('Glyphs / conjuntos guardados','Guardado y borrado de conjuntos en varios componentes; revisar copia/referencias e índices')
 if r.startswith('reality.glyphs.filter') or r=='reality.hasCheckedFilter':
  return hold('AutoGlyphProcessor / RealityAutobuyer','Filtro o invalidación de caché afecta selección y auto-reality; requiere contrato conjunto')
 if r.startswith('celestials.effarig.glyphWeights'):
  return hold('AutoGlyphProcessor / Effarig','Cálculo manual de reparto y automático escriben pesos; revisar límites y suma')
 if r=='celestials.effarig.autoAdjustGlyphWeights':return ok('AutoGlyphProcessor / Effarig','Selección de modo automático por el usuario; el dueño calcula pesos')
 if r.startswith('auto.') or r in ['reality.autoEC','reality.autoAchieve','reality.autoSort','reality.autoCollapse','reality.autoAutoClean','reality.applyFilterToPurge','reality.moveGlyphsOnProtection','celestials.v.wantsFlipped','celestials.ra.disCharge','buyUntil10']:
  return ok('Autobuyer / automatización' if r.startswith('auto.') else ('Glyphs / Reality' if r.startswith('reality.auto') or 'Glyphs' in r or 'Purge' in r else {'reality.autoEC':'EternityChallenge','reality.autoAchieve':'Achievements','celestials.v.wantsFlipped':'V','celestials.ra.disCharge':'Ra / InfinityUpgrades','buyUntil10':'AntimatterDimension / política de compra'}.get(r,'Glyphs / Reality')),'Intención/configuración explícita de jugador; no ejecuta compra, prestigio o desbloqueo aquí; reglas de aplicación permanecen en motor')
 if r.startswith('celestials.pelle.collapsed') or r in ['reality.showGlyphSacrifice','reality.showSidebarPanel','shownRuns.*','secretUnlocks.cancerAchievements']:
  return ok('Presentación UI / '+r.split('.')[0],'Estado de panel, apariencia o visibilidad; no altera recurso o requisito')
 if r=='secretUnlocks.viewSecretTS':return ok('SecretTimeStudy / SecretAchievement','Visibilidad explícita; logro se solicita a su propio dueño en transición')
 if r.startswith('celestials.') and r.endswith('quoteBits'):return ok('CelestialQuotes','Setter propio del sistema de citas; persistencia de lectura')
 if r.startswith('news.'):
  if b=='news-ticker.js':return ok('NewsHandler','Registro de noticias vistas dentro del dueño; contador y máscara se actualizan por evento')
  return ok('Noticias / evento interactivo local','Contador o capítulo de interacción de noticias; no transferencia de moneda principal')
 if r=='tabNotifications' or r=='triggeredTabNotificationBits':return ok('TabNotification / Tabs','Alta, retirada y consumo de notificación en los propietarios de navegación')
 if r=='secretUnlocks.themes':return ok('Theme / tryUnlock','Registro de desbloqueo por el propio dueño')
 if r in ['tutorialState','tutorialActive']:return ok('Tutorial','Transición explícita de tutorial dentro de su propio módulo')
 raise ValueError((p,n,r))
for idx,x in enumerate(rows,1):
 p=x['archivo'];n=int(x['linea']);r=x['ruta'];s,o,m,a=decision(p,n,r)
 x.update(id=f'W{idx:03}',estado=s,propietario=o,justificacion=m,accion_y_verificacion=a,expresion=(base/p).read_text().splitlines()[n-1].strip())
write('matriz-autoridad.tsv',rows)
fac=read(inventario/'candidatos-ui.tsv')
for idx,x in enumerate(fac,1):
 p=x['archivo'];r=x['ruta'];n=int(x['linea']);owner=r.split('.')[0];expr=(base/p).read_text().splitlines()[n-1].strip()
 if owner=='GameStorage' or r in ['Modal.shop','Modal.respecIAP','Modal.cloudSaveConflict','Modal.cloudLoadConflict','Modal.cloudInvalidData','Modal.addCloudConflict']:s='PROTEGIDA';why='Persistencia/offline o integración conectada: sin modificar'
 elif p.endswith('/modal.js') or p.endswith('/themes.js') or p.endswith('/ui.js'):s='AUTORIZADA';why='Declaración/registro o estado local dentro del propietario, no escritura directa de player'
 elif r.startswith('Autobuyer.') or r in ['Ra.petWithRemembrance','Enslaved.boostReality','AutomatorBackend.mode']:s='API_DE_DOMINIO';why='Invocación de propiedad del propietario; distinta de mutación directa; revisar contrato de setter por separado'
 elif r in ['Glyphs.factorsOpen','Pelle.cel.showBought','AutomatorData.isEditorFullscreen']:s='AUTORIZADA';why='Estado de visualización/editor; no modificación económica directa'
 else:s='PENDIENTE_VERIFICAR_FACHADA';why='Propiedad de fachada o objeto interno: confirmar descriptor, validación y consumidores antes de intervenir'
 x.update(id=f'F{idx:03}',estado=s,propietario=owner,justificacion=why,expresion=expr)
write('matriz-fachadas.tsv',fac)
assert len(rows)==212 and len(fac)==131
assert len({(x['archivo'],x['linea'],x['ruta'],x['operador']) for x in rows})==212
print(collections.Counter(x['estado'] for x in rows))
print(collections.Counter(x['estado'] for x in fac))
