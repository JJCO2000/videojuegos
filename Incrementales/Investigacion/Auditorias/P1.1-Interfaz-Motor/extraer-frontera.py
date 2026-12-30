import csv,json,sys,collections as C,pathlib
p=pathlib.Path(sys.argv[1]);g=json.loads((p/"grafo.json").read_text());r=list(csv.DictReader((p/"referencias-globales.tsv").open(),delimiter="\t"))
def zone(f):return f.split("/")[1]
def sub(f):
 a=f.split("/")
 return "/".join(a[1:4] if a[1]=="sistemas" else a[1:3])
def cross(a,b):return (zone(a)=="interfaz")!=(zone(b)=="interfaz")
def protected(f):return f.startswith("src/adaptadores/") or any(x in f for x in ["shop-purchases.js","progress-checker.js","discord-rich-presence.js"])
st=[(g["files"][a],g["files"][b],line,kind) for a,b,line,kind in g["edges"] if cross(g["files"][a],g["files"][b])]
im=[x for x in r if x["estado"]=="OWNER_CANDIDATE" and x["propietario_candidato"] and x["clasificacion"] not in ("PUBLICACION_GLOBAL","CONTEXTO_PUBLICO_AISLADO") and cross(x["archivo"],x["propietario_candidato"])]
summary=json.loads((p/"resumen-globales.json").read_text())
print("C3_METRICS "+json.dumps({"static":g["summary"],"lex":{k:summary[k] for k in ["implicitReferences","implicitPairs","additionalPairs","combinedModuleSccSizes","combinedSubsystemScc","status","dynamicGlobalSites","errors"]},"crossStatic":len(st),"crossImplicit":len(im),"crossStaticUnique":len(set((a,b) for a,b,_,_ in st)),"crossImplicitPairs":len(set((x["archivo"],x["propietario_candidato"]) for x in im))}))
agg=C.defaultdict(lambda:[0,0,set()])
for a,b,l,k in st:agg[sub(a),sub(b)][0]+=1
for x in im:
 a,b=x["archivo"],x["propietario_candidato"]
 z=agg[sub(a),sub(b)];z[1]+=1;z[2].add((a,b))
for (a,b),(n,m,pairs) in sorted(agg.items()):print("C3_AGG "+json.dumps([a,b,n,m,len(pairs)]))
# Static edges: individual concrete locations. Implicit reverse: every source/owner/symbol group.
for a,b,l,k in st:print("C3_STATIC "+json.dumps([a,b,l,k]))
ig=C.defaultdict(list)
for x in im:
 a,b=x["archivo"],x["propietario_candidato"]
 ig[a,b,x["simbolo"]].append(int(x["linea"]))
for (a,b,k),ls in sorted(ig.items()):
 if zone(a)!="interfaz" or protected(a) or protected(b):print("C3_IMPLICIT "+json.dumps([a,b,k,len(ls),sorted(set(ls))]))
# Ordinary inward dependencies: group by subsystem, owner and symbol for meaningful review
ui=C.defaultdict(lambda:[0,set(),set()])
for x in im:
 a,b=x["archivo"],x["propietario_candidato"]
 if zone(a)=="interfaz" and not(protected(a) or protected(b)):
  z=ui[sub(a),b,x["simbolo"]];z[0]+=1;z[1].add(a);z[2].add(x["acceso"])
for (a,b,k),(n,fs,ac) in sorted(ui.items()):print("C3_INWARD "+json.dumps([a,b,k,n,len(fs),sorted(ac)]))
for x in r:
 if x["estado"]!="OWNER_CANDIDATE" and x["clasificacion"]!="CONTEXTO_PUBLICO_AISLADO" and (zone(x["archivo"])=="interfaz" or any("/interfaz/" in c for c in x["otros_candidatos"].split(";"))):
  print("C3_UNCERTAIN "+json.dumps([x["archivo"],x["linea"],x["simbolo"],x["estado"],x["otros_candidatos"]]))
print("C3_EXTRACT_OK")
