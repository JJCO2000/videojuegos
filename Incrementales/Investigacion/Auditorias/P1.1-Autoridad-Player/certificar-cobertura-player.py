"""Reconcile archived P1.1m evidence; does not rescan source or redictate sites."""
import collections as C
import csv, hashlib, io, json, pathlib, sys, zipfile
p=pathlib.Path(sys.argv[1])
def sha(data): return hashlib.sha256(data).hexdigest()
def rows(data): return list(csv.DictReader(io.StringIO(data.decode()),delimiter="\t"))
def checked(name,digest,entry=None):
    data=(p/name).read_bytes()
    if entry:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            data=z.read(entry)
    assert sha(data)==digest, name
    return rows(data)
assert sha((p/"inventario-player.zip").read_bytes())=="3590abdd4e81bf632ad3e263d59e837d693fbad126c420a441144300ead9f182"
with zipfile.ZipFile(p/"inventario-player.zip") as z:
    inv=rows(z.read("inventario-player.tsv"))
pw=checked("dictamen-164.tsv","6e75d52bd64293f59a81bc6fb19b1d8ec2e824a84ee2d9422992e3bf9972948a")
dw=checked("dictamen-594.tsv","a6a54ae00c5a1fa91661de5c3f59202ef60a3a47f60128c57f6ca1aac2015e32")
al=checked("dictamen-alias.tsv","0a90ff8df31a96089c82d2a0b811e51a46250a0a46fd09259bbf61d074dd5752")
rest=checked("dictamen-restantes.zip","8d18ab7f31c5928fa1c657108ddb5ecc04627883bb648c3792652fa054f14390","dictamen-restantes.tsv")
def key(r,d=False): return (r["archivo"],r["linea_base" if d else "linea"],r["columna_base" if d else "columna"])
base={key(r):r for r in inv}
assert len(base)==len(inv)==2603
assert [len(x) for x in [pw,dw,al,rest]]==[164,594,268,1523]
covered=set()
for group in [pw,dw,al,rest]:
    ks={key(r,group is dw) for r in group}
    assert len(ks)==len(group) and ks<=base.keys() and not covered&ks
    assert len({r["id"] for r in group})==len(group)
    for r in group:
        assert r["ruta"]==base[key(r,group is dw)]["ruta"],r["id"]
    covered|=ks
assert len(covered)==2549
remaining=[base[k] for k in base.keys()-covered]
assert C.Counter(r["prioridad"] for r in remaining)=={"PROTEGIDA_NO_MODIFICAR":53,"PUBLICACION_RAIZ_EXISTENTE":1}
assert C.Counter(r["archivo"] for r in remaining)=={"src/adaptadores/persistencia/core/storage/storage.js":10,"src/adaptadores/plataforma/core/devtools.js":38,"src/adaptadores/servicios/core/payments.js":5,"src/motor/estado/core/player.js":1}
assert all(r["archivo"].startswith("src/adaptadores/") for r in remaining if r["prioridad"]=="PROTEGIDA_NO_MODIFICAR")
def ids(group,col,status):return {r["id"] for r in group if r[col] in status}
assert C.Counter(r["estado"] for r in pw)=={"LEGITIMA_ESTATICA":141,"PROTEGIDA":14,"CORREGIR_AUTORIDAD":5,"CANALIZADA_P11N":4}
assert ids(pw,"estado",{"CORREGIR_AUTORIDAD"})=={"PW-001","PW-004","PW-141","PW-142","PW-143"}
assert ids(pw,"estado",{"CANALIZADA_P11N"})=={"PW-002","PW-003","PW-147","PW-150"}
assert C.Counter(r["dictamen"] for r in dw)=={"LEGITIMA_LOCAL_ESTATICA":247,"LEGITIMA_TRANSACCION_ESTATICA":330,"EVIDENCIA_PENDIENTE":13,"DUPLICACION_CONFIRMADA":4}
assert ids(dw,"dictamen",{"DUPLICACION_CONFIRMADA"})=={"DW-182","DW-246","DW-438","DW-444"}
assert ids(dw,"dictamen",{"EVIDENCIA_PENDIENTE"})=={f"DW-{n:03}" for n in [47,61,59,60,73,74,75,76,124,439,445,515,516]}
assert ids(al,"status",{"FRONTERA_COSMETICA","ESCAPE_SUPERFICIAL","ESCAPE_VIVO"})=={"AL-050","AL-051","AL-168","AL-220"}
assert ids(al,"status",{"PROTEGIDA_COSMETICA"})=={"AL-202"}
assert ids(rest,"status",{"CANDIDATO_AUTORIDAD","ESCAPE_FRONTERA","CANDIDATO_CONSULTA_PROTEGIDA"})=={"MU-012","MU-051","ES-050","ES-023","ES-024","ES-027","LL-034","ES-028","ES-056","ES-057","ES-196","CO-110"}
assert len(covered)+len(remaining)==len(inv)
print("P11M_FINAL_COVERAGE_OK",json.dumps({"historical":2603,"detailed":2549,"protected_remainder":53,"root_publication":1,"overlaps":0,"unassigned":0,"remainder_by_file":dict(C.Counter(r["archivo"] for r in remaining))},sort_keys=True))
