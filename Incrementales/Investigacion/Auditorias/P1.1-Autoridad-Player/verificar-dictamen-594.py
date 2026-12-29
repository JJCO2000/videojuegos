"""Validate historical coverage and exact current source anchors without executing game code."""
import argparse,csv,hashlib,io,json,pathlib,subprocess,zipfile
p=argparse.ArgumentParser()
p.add_argument('matrix',type=pathlib.Path);p.add_argument('inventory',type=pathlib.Path)
p.add_argument('source',type=pathlib.Path)
a=p.parse_args()
with zipfile.ZipFile(a.inventory) as z:
 historical=[r for r in csv.DictReader(io.StringIO(z.read('inventario-player.tsv').decode()),delimiter='\t') if r['prioridad']=='P2_ESCRITURA_DOMINIO_REVISAR']
with a.matrix.open() as f: rows=list(csv.DictReader(f,delimiter='\t'))
assert len(historical)==len(rows)==594
assert len({r['archivo'] for r in rows})==64
sources={}
counts={}
for i,(old,r) in enumerate(zip(historical,rows),1):
 assert r['id']==f'DW-{i:03d}'
 assert (r['archivo'],r['linea_base'],r['columna_base'],r['ruta'],r['operacion'])==(old['archivo'],old['linea'],old['columna'],old['ruta'],old['operacion']),r['id']
 f=r['archivo']
 if f not in sources:
  b=(a.source/f).read_bytes();sources[f]=(hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest(),b.decode().splitlines())
 blob,ls=sources[f];line=ls[int(r['linea_actual'])-1]
 assert blob==r['blob_actual'],f
 assert line[int(r['columna_actual'])-1:].startswith('player'),r['id']
 assert hashlib.sha256(line.encode()).hexdigest()==r['sha256_linea'],r['id']
 assert r['propietario_o_contrato'] and r['evidencia']
 counts[r['dictamen']]=counts.get(r['dictamen'],0)+1
assert counts=={'LEGITIMA_LOCAL_ESTATICA':247,'LEGITIMA_TRANSACCION_ESTATICA':330,'EVIDENCIA_PENDIENTE':13,'DUPLICACION_CONFIRMADA':4},counts
assert [r['id'] for r in rows if r['dictamen']=='DUPLICACION_CONFIRMADA']==['DW-182','DW-246','DW-438','DW-444']
print('P11M_C5_MATRIX_OK',len(rows),len(sources),json.dumps(counts,sort_keys=True))
