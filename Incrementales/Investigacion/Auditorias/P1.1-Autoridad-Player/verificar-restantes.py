"""Verify coverage and both anchors of P1.1m cut 10; not semantic proof.
Usage: verificar-restantes.py matrix.zip inventario-player.zip historical-root current-root resumen-restantes.json
"""
import csv,io,zipfile,json,pathlib,hashlib,collections,sys
matrix,inv,historical,current,summary=sys.argv[1:]
def read_zip(p,name):
 with zipfile.ZipFile(p) as z:return list(csv.DictReader(io.StringIO(z.read(name).decode()),delimiter='\t'))
old=read_zip(inv,'inventario-player.tsv')
new=read_zip(matrix,'dictamen-restantes.tsv')
prefix={'METODO_MUTADOR_CANDIDATO':'MU','LLAMADA_METODO_REVISAR':'LL','ARGUMENTO_REVISAR':'AR','ESCAPE_O_VALOR_REVISAR':'ES','LECTURA_SINTACTICA':'CO','PATRON_REVISAR':'PA'}
old=[r for r in old if r['operacion'] in prefix]
expected=json.load(open(summary))
assert len(old)==len(new)==expected['total']==1523
assert len(set(r['archivo'] for r in old))==expected['historical_files']==279
assert collections.Counter(r['status'] for r in new)==expected['status']
counts=collections.Counter();cache={}
def source(root,p):
 k=(root,p)
 if k not in cache:
  data=(pathlib.Path(root)/p).read_bytes()
  cache[k]=(hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest(),data.decode().splitlines())
 return cache[k]
allowed_moves={'CO-326','CO-327','MU-014','AR-121','LL-066','LL-067','LL-068','MU-018','ES-158'}
moves=set()
for a,b in zip(old,new):
 k=prefix[a['operacion']];counts[k]+=1;assert b['id']==f'{k}-{counts[k]:03}'
 for f in ['archivo','linea','columna','ruta','operacion','prioridad']:assert a[f]==b[f],(b['id'],f)
 h,ls=source(historical,a['archivo']);assert h==b['historical_blob']
 assert ls[int(a['linea'])-1][int(a['columna'])-1:].startswith('player'),b['id']
 h,ls=source(current,b['current_path']);assert h==b['current_blob']
 l=ls[int(b['current_line'])-1];assert l==b['current_text'];assert l[int(b['current_column'])-1:].startswith('player')
 if b['current_path']!=a['archivo']:moves.add(b['id'])
 assert b['status'] and b['reason'] and b['expression'] and b['ast_parent']
assert moves==allowed_moves
assert counts=={'MU':51,'LL':165,'AR':304,'ES':247,'CO':754,'PA':2}
print('P11M_C10_MATRIX_OK',len(new),len(cache),dict(counts))
