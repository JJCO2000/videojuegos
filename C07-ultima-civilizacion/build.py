"""One source tree -> Node tests, standalone HTML and web distribution."""
from pathlib import Path
import json, subprocess, shutil, re, base64, mimetypes
p=Path(__file__).resolve().parent;src=p/'src';dist=p/'dist';dist.mkdir(exist_ok=True)
names=['sistemas/tinyqueue.js','datos/base.js','formulas/costos.js','formulas/trabajadores.js','formulas/poblacion.js','formulas/ambiente.js','formulas/contaminacion.js','formulas/produccion.js','formulas/materiales.js','formulas/comercio.js','formulas/redes.js','formulas/clima.js','formulas/infraestructura.js','formulas/dificultad.js','formulas/sociedad.js','formulas/ciencia.js','formulas/geografia.js','formulas/expansion.js','formulas/guerra.js','datos/entidades.js','probabilidades/catalogo.js','probabilidades/migracion.js','datos/reglas.js','datos/recursos.js','datos/expansion.js','datos/migracion.js','ambientes/catalogo.js','datos/eventos.js','sistemas/eventos.js','ambientes/clima.js','sistemas/geografia.js','sistemas/economia.js','sistemas/entidades.js','sistemas/construccion.js','sistemas/infraestructura.js','sistemas/trabajadores.js','sistemas/hidrologia.js','sistemas/contaminacion.js','sistemas/materiales.js','sistemas/produccion.js','sistemas/intercambio.js','sistemas/demografia.js','sistemas/finalizacion.js','sistemas/ciclo.js','sistemas/sociedad.js','sistemas/migracion.js','sistemas/civilizaciones.js','sistemas/guerra.js','sistemas/ciencia.js','sistemas/expansion.js','sistemas/diagnostico.js','historia/cronologia.js','historia/desenlaces.js','dialogos/reacciones.js','background/proyeccion.js','datos/acciones.js','datos/formulas.js','datos/mantenimiento.js','datos/identidades.js','datos/registro.js','background/motor.js']
core='\n'.join((src/n).read_text() for n in names)
assert set(names)=={str(f.relative_to(src)) for f in src.rglob('*.js') if f.parent.name!='diseño' and f.name!='worker.js'},'Unregistered core file'
(p/'pruebas/motor.cjs').write_text(core+'\nmodule.exports={ORIENTATIONS,MUTATION_RULES,orientationFactor,orientationBranch,discoverMutation,collectEventConsequences,FOREIGN_TRADE,SUCCESSION_RULES,foreignTradeAllowed,tradeRouteCapacity,stepForeignTrade,createSecession,successionStep,ENDING_DEFINITIONS,LEGACY_RULES,LEGACY_TRIALS,endingStatus,legacyEconomicObservation,legacyObservation,recordLegacies,civilizationEnding,governmentStatus,rivalMilitaryIntent,warInitiativeChance,MILITARY_AI_RULES,MILITARY_RULES,recruitable,campaignFood,militaryStrength,battleChance,battleLosses,atWar,militarySupply,resolveCampaigns,transferTerritory,supplyPotential,civilizationAccount,civilizationScope,ownedCells,canGovernRegion,canGovernEdge,initializeCivilizations,civilizationProjection,validateActorAction,paths,SCIENCE_OFFER_RULES,scienceOfferWeight,scienceOpportunityContext,drawResearch,DYNAMIC_PROBABILITY_RULES,probabilityByPressure,eventPressure,EVENT_PRESSURE_FORMULAS,automaticConstructionCost,expansionSaturation,regionalSameTypeCount,DIFFICULTIES,difficultyWear,difficultyExtraHazard,MAINTENANCE_LINKS,shortestNetworkPaths,route,expansionEligibility,constructionWorkRemaining,waterBalance,pollutionBalance,mineralBalance,journeyFatalities,demographicFlows,tradeSurplus,tradeTransfer,tradeIncome,mineralConsumption,terrainHeight,terrainRain,assignedStructureLabor,conditionedLaborCoverage,expansionProbability,newWorld,cycle,action,view,RULES,qualityLoss,need,project,forecast,baseTick,BIOMES,SETTLEMENTS,regionProjection,regionName,climate,catalog,probability,propose,EVENT_RULES,ACTIVE_EVENTS,eventContext,eventStart,eventActive,eventWaterInput,eventRouteFactor,eventCropFactor,afterWaterEvents,order,allocateLabor,LABOR,registrySnapshot,EVENT_RUNTIME,EVENT_EFFECTS,EVENT_CONTEXTS,RESOURCES,TRADE_RESOURCES,techValue,STRUCTURE_TYPES,STRUCTURE_SCALE,STRUCTURE_LIMITS,structurePrototype,footprintUsed,structureProjection,breakdownCandidates,damagedLaborCoverage,structureRepairQuote,MATERIAL_RULES,MATERIAL_RECIPE,materialPlan,validateOrder,EXPANSION_RULES,EXPANSION_TYPES,EXPANSION_POLICIES,expansionCandidate,expansionStep,setExpansionPolicy,populationTotal,migrationExposure,migrationStep,MIGRATION_RULES,MORTALITY_PROFILES,sanitaryRisk,migrationTravelRisk,FORMULA_DOMAINS,DEMOGRAPHY,constructionCost,constructionTerrainMultiplier,constructionDuration,demographicStress,mortalityComponents,demographicHazard,demographicBirthRate,lakeWaterBalance,floodIntensity,waterQualityLoss,pollutionFraction,productiveEnvironment,legacyProductionWork,extractionPotential,tradeScore,roadTerrainCost,repairEntityCost,droughtCalendar,floodCalendar,infrastructureDamage,socialUnrest,researchProgress};\n')
# Generate reserved context visual aliases and index from the exact compiled motor.
reg=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./pruebas/motor.cjs').registrySnapshot()))"],cwd=p))
(dist/'registro.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2))
aliases={e['visualId']:{'alias':e['fallbackVisualId']} for e in reg['eventContexts'] if e['fallbackVisualId']}
for e in reg['expansions'].values(): aliases[e['visualId']]={'alias':e['fallbackVisualId']}
for e in reg['entities'].values():
 if e.get('prototype'):
  for tier in reg['structureScale']: aliases[e['visualId']+'.'+tier]={'alias':e['visualId']}
ui=src/'diseño'; worker=core+'\n'+(src/'background/worker.js').read_text(); visual=(ui/'visuales.js').read_text()
# Resolve all registered visual references to existing artwork or a neutral placeholder.
keys=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm');console.log(JSON.stringify(vm.runInNewContext(fs.readFileSync('src/diseño/visuales.js','utf8')+'\\nObject.keys(VISUALS)')))"] ,cwd=p))
cards=reg['identityCards']; covered={c['visualId'] for c in cards.values()}
for key in keys:
 if key not in covered: cards['visual.'+key]={'id':'visual.'+key,'sourceId':key,'category':'visual','name':key,'status':'runtime','scope':'presentation','layer':'presentation','systemId':'renderer','visualId':key,'fallbackVisualId':'visual.placeholder','conditionIds':[],'effectIds':[]}
for card in cards.values():
 key=card['visualId']; fallback=card['fallbackVisualId']
 if key not in keys and key not in aliases: aliases[key]={'alias':fallback if fallback in keys or fallback in aliases else 'visual.placeholder'}
(dist/'registro.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2))
visual=visual.replace('const VISUALS=Object.freeze({','const VISUALS=Object.freeze({\n ...'+json.dumps(aliases)+',',1); identity='\nconst IDENTITY_CARDS='+json.dumps(cards,ensure_ascii=False)+';\n'; script=visual+identity+(ui/'ui.js').read_text(); style=(ui/'style.css').read_text(); template=(ui/'index.html').read_text(); template=template.replace('/*DIFFICULTIES*/',''.join('<option value="'+d['id']+'">'+d['name']+' (daño ×'+str(d['wear'])+', carencias ×'+str(d['scarcity'])+')</option>' for d in reg['difficulties'].values() if d['id']!='reference'))
assets=ui/'assets'
if assets.is_dir(): shutil.copytree(assets,dist/'assets',dirs_exist_ok=True)
embedded={}
for path in re.findall(r"image\s*:\s*['\"](assets/[A-Za-z0-9_./-]+)['\"]",visual):
 f=ui/path
 if not f.is_file() or not f.resolve().is_relative_to(assets.resolve()): raise ValueError('Missing or invalid visual asset: '+path)
 embedded[path]='data:'+str(mimetypes.guess_type(f.name)[0])+';base64,'+base64.b64encode(f.read_bytes()).decode()
standaloneScript=visual+identity+'\nconst EMBEDDED_VISUALS='+json.dumps(embedded)+';\n'+(ui/'ui.js').read_text()
html=template.replace('/*STYLE*/',style).replace('/*WORKER*/',json.dumps(worker).replace('</script','<\\/script')).replace('/*UI*/',standaloneScript)
(dist/'autonomo.html').write_text(html)
old="new Worker(URL.createObjectURL(new Blob([WORKER_SOURCE],{type:'text/javascript'})))";assert script.count(old)==1
web=template.replace('<style>/*STYLE*/</style>','<link rel="stylesheet" href="./style.css">').replace('<script>const WORKER_SOURCE=/*WORKER*/;/*UI*/</script>','<script src="./ui.js"></script>')
for n,v in [('index.html',web),('ui.js',script.replace(old,"new Worker('./worker.js')")),('worker.js',worker),('style.css',style)]: (dist/n).write_text(v)
print('Built dist/ from single source tree')
