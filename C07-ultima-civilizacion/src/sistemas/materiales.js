// Experimental XXXV. One raw resource; no duplicate workers or routing network.
function initializeMaterials(s){s.materialMode=true;for(const c of s.cells){c.ore=0;c.oreDeposit=c.minerals*MATERIAL_RULES.depositMultiplier;c.materials={workers:0,extracted:0,required:0,consumed:0,short:0,throughput:0,imports:0,exports:0};}s.history=[snapshot(s)];return s;}
function extractionPotential(c,workers,other=(1-.35*c.stress)*(1-.45*(c.conflict?1:0))*condition(c)*(1-.65*c.flood)){return Math.max(0,Math.min(c.oreDeposit,MATERIAL_RULES.stockLimit-c.ore,workers*c.minerals/100*MATERIAL_RULES.extractionPerWorker*other));}
function materialPlan(c){
 const l=c.labor,workers=l.unemployed,other=(1-.35*c.stress)*(1-.45*(c.conflict?1:0))*condition(c)*(1-.65*c.flood);
 // Prior-cycle potable water: avoids circular same-cycle pollution -> water -> emissions.
 const waterRatio=Math.min(1,c.water/Math.max(1,need(c)));
 const desired=c.industry*damagedLaborCoverage(c,'industry')*other*waterRatio;
 const extracted=extractionPotential(c,workers,other);
 c.oreDeposit-=extracted;c.ore+=extracted;
 const required=desired*MATERIAL_RULES.orePerCapacity,consumed=Math.min(required,c.ore),throughput=consumed/MATERIAL_RULES.orePerCapacity;
 c.ore-=consumed;
 c.materials={workers,extracted,required,consumed,short:Math.max(0,required-consumed),throughput,imports:0,exports:0,waterRatio};
 // Only workers actually needed for extraction are employed; remaining labor stays unemployed.
 const rate=c.minerals/100*MATERIAL_RULES.extractionPerWorker*other;
 const used=rate>0?Math.min(workers,Math.ceil(extracted/rate-1e-9)):0;
 c.materials.workers=used;c.labor.unemployed-=used;c.labor.employed+=used;c.labor.assigned.extraction=used;c.labor.demands.extraction=workers;c.labor.coverage.extraction=workers?used/workers:0;
 return throughput;
}
function materialDemand(c){return Math.min(MATERIAL_RULES.stockLimit,c.materials?.required??0);}
function finishMaterials(s,prev,tr){for(const c of s.cells){const m=c.materials;m.imports=tr.filter(x=>x.resource==='ore'&&x.to===c.id).reduce((n,x)=>n+x.amount,0);m.exports=tr.filter(x=>x.resource==='ore'&&x.from===c.id).reduce((n,x)=>n+x.amount,0);}const sum=(a,k)=>a.reduce((n,c)=>n+c[k],0);const total=k=>s.cells.reduce((n,c)=>n+c.materials[k],0);s.materialBalance={before:sum(prev,'ore'),after:sum(s.cells,'ore'),depositBefore:sum(prev,'oreDeposit'),depositAfter:sum(s.cells,'oreDeposit'),extracted:total('extracted'),consumed:total('consumed'),imports:total('imports'),exports:total('exports')};}
