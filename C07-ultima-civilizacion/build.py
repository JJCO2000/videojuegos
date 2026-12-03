"""One source tree -> Node tests, standalone HTML and web distribution."""
from pathlib import Path
import json
p=Path(__file__).resolve().parent;src=p/'src';dist=p/'dist';dist.mkdir(exist_ok=True)
names=['sistemas/tinyqueue.js','datos/base.js','datos/entidades.js','probabilidades/catalogo.js','datos/reglas.js','ambientes/catalogo.js','sistemas/eventos.js','ambientes/clima.js','sistemas/geografia.js','sistemas/economia.js','sistemas/construccion.js','sistemas/infraestructura.js','sistemas/trabajadores.js','sistemas/hidrologia.js','sistemas/contaminacion.js','sistemas/produccion.js','sistemas/intercambio.js','sistemas/demografia.js','sistemas/finalizacion.js','sistemas/ciclo.js','sistemas/sociedad.js','sistemas/ciencia.js','sistemas/diagnostico.js','historia/cronologia.js','dialogos/reacciones.js','background/proyeccion.js','background/motor.js']
core='\n'.join((src/n).read_text() for n in names)
assert set(names)=={str(f.relative_to(src)) for f in src.rglob('*.js') if f.parent.name!='diseño' and f.name!='worker.js'},'Unregistered core file'
(p/'pruebas/motor.cjs').write_text(core+'\nmodule.exports={newWorld,cycle,action,view,RULES,qualityLoss,need,project,forecast,baseTick,BIOMES,SETTLEMENTS,regionProjection,regionName,climate,catalog,probability,propose,EVENT_RULES,ACTIVE_EVENTS,eventContext,eventStart,eventActive,eventWaterInput,eventRouteFactor,eventCropFactor,afterWaterEvents,order,allocateLabor,LABOR};\n')
ui=src/'diseño'; worker=core+'\n'+(src/'background/worker.js').read_text(); visual=(ui/'visuales.js').read_text(); script=visual+'\n'+(ui/'ui.js').read_text(); style=(ui/'style.css').read_text(); template=(ui/'index.html').read_text()
html=template.replace('/*STYLE*/',style).replace('/*WORKER*/',json.dumps(worker).replace('</script','<\\/script')).replace('/*UI*/',script)
(dist/'autonomo.html').write_text(html)
old="new Worker(URL.createObjectURL(new Blob([WORKER_SOURCE],{type:'text/javascript'})))";assert script.count(old)==1
web=template.replace('<style>/*STYLE*/</style>','<link rel="stylesheet" href="./style.css">').replace('<script>const WORKER_SOURCE=/*WORKER*/;/*UI*/</script>','<script src="./ui.js"></script>')
for n,v in [('index.html',web),('ui.js',script.replace(old,"new Worker('./worker.js')")),('worker.js',worker),('style.css',style)]: (dist/n).write_text(v)
print('Built dist/ from single source tree')
