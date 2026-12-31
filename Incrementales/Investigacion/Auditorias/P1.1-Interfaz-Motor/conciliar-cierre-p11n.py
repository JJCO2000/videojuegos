"""Conciliación documental P1.1n: mantiene las clasificaciones históricas, no infiere semántica."""
import csv,json,collections as C,sys,pathlib
audit=pathlib.Path(sys.argv[1]); scan=pathlib.Path(sys.argv[2])
old=list(csv.DictReader((audit/"dictamen-frontera.tsv").open(),delimiter="\t"))
hist6=list(csv.DictReader((audit/"inventario-corte-6A.tsv").open(),delimiter="\t"))
def key(r): return (r["tipo"],r["origen"],r["destino_candidato"],r["simbolo_o_tipo"])
def num(r): return int(r["referencias"])
def closed(r):
 return r["dictamen"]=="INDEBIDA" and (r["simbolo_o_tipo"]=="GameUI" or (r["origen"]=="src/sistemas/economia/recursos/core/currency.js" and r["simbolo_o_tipo"]=="TabNotification"))
historical=C.Counter();expected=C.Counter();actual=C.Counter();locations={};counts=C.Counter();removed=C.Counter()
for r in old:
 historical[key(r)]+=num(r)
 if closed(r):removed[r["simbolo_o_tipo"]]+=num(r)
 else:expected[key(r)]+=num(r);counts[r["dictamen"]]+=num(r)
metrics=None;uncertain=[]
for l in scan.read_text().splitlines():
 tag,_,payload=l.partition(" ")
 if tag=="C3_METRICS":metrics=json.loads(payload)
 if tag=="C3_STATIC":
  a,b,line,k=json.loads(payload);actual["IMPORT",a,b,k]+=1
 if tag=="C3_IMPLICIT":
  a,b,k,n,ls=json.loads(payload);actual["GLOBAL",a,b,k]+=n;locations["GLOBAL",a,b,k]=ls
 if tag=="C3_INWARD":
  a,b,k,n,files,access=json.loads(payload);actual["GLOBAL_AGRUPADO",a,b,k]+=n
 if tag=="C3_UNCERTAIN":uncertain.append(json.loads(payload))
assert sum(historical.values())==6278 and len(old)==856
assert removed=={"GameUI":39,"TabNotification":2},removed
assert counts=={"LEGITIMA":5372,"INDEBIDA":281,"PROTEGIDA":584},counts
diff=[{"key":list(k),"expected":expected[k],"observed":actual[k]} for k in sorted(set(expected)|set(actual)) if expected[k]!=actual[k]]
print("FN_KEY_DIFF "+json.dumps(diff,separators=(",",":")))
assert not diff,diff
assert sum(actual.values())==6237
assert metrics["crossStatic"]==226 and metrics["crossImplicit"]==6011
assert metrics["static"]["files"]==743 and metrics["static"]["moduleReferences"]==1614
for k in ("moduleCycles","unresolved","parseErrors","nonliteralDynamic"):assert not metrics["static"][k],(k,metrics)
assert metrics["lex"]["status"]["UNRESOLVED_CANDIDATE"]==52
assert metrics["lex"]["status"]["EXPORT_NOT_REGISTERED_CANDIDATE"]==1
assert metrics["lex"]["status"]["MULTIPLE_PUBLICATION_SITES"]==1
assert metrics["lex"]["dynamicGlobalSites"]==2 and not metrics["lex"]["errors"]
r6={key(r):r for r in hist6}
pending=[];reason=C.Counter();zone=C.Counter();fam6=C.Counter();bySymbol=C.Counter();outsideReason=C.Counter();outsideZone=C.Counter()
for r in old:
 if r["dictamen"]!="INDEBIDA" or closed(r):continue
 k=key(r);n=num(r)
 fam=r6[k]["familia_c6"] if k in r6 else None
 z="/".join(r["origen"].split("/")[1:3])
 reason[r["razon"]]+=n;zone[z]+=n;bySymbol[r["simbolo_o_tipo"]]+=n
 if fam: fam6[fam]+=n
 else:outsideReason[r["razon"]]+=n;outsideZone[z]+=n
 pending.append({"source":r["origen"],"ownerCandidate":r["destino_candidato"],"symbol":r["simbolo_o_tipo"],"count":n,"currentLines":locations.get(k,[]),"historicalReason":r["razon"],"family6A":fam,"status":"PENDIENTE_DICTAMEN_SEMANTICO"})
assert sum(fam6.values())==177 and sum(outsideReason.values())==104
assert reason=={"D05":121,"D08":100,"D09":50,"D10":10}
for x in pending:print("FN_PENDING "+json.dumps(x,separators=(",",":")))
out={"historicalRows":len(old),"historicalObservations":sum(historical.values()),"historicalUniqueGroups":len(historical),"currentUniqueGroups":len(actual),"currentObservations":sum(actual.values()),"keyDifferences":len(diff),"removed":dict(removed),"classification":dict(counts),"pendingRows":len(pending),"pendingByReason":dict(reason),"pendingByZone":dict(zone),"pendingBySymbol":dict(bySymbol),"family6A":dict(fam6),"outside6AByReason":dict(outsideReason),"outside6AByZone":dict(outsideZone),"uncertainBoundary":uncertain,"metrics":metrics,"verdict":"CIERRE_PARCIAL_CERTIFICADO_P1_1N_ABIERTA"}
print("FN_RECONCILIATION "+json.dumps(out,separators=(",",":")))
