"""Verificación de cobertura/identidad de P1.1m corte 8, no de semántica.
Uso: python verificar-dictamen-alias.py dictamen-alias.tsv inventario-player.zip ruta/Arquitectura-Objetivo resumen-alias.json
Usar árbol del commit base documentado. No ejecuta el juego.
"""
import csv, sys, zipfile, json, pathlib, hashlib, collections, io
matrix, archive, root, summary = sys.argv[1:]
root = pathlib.Path(root)
with zipfile.ZipFile(archive) as z:
    raw = z.read('inventario-player.tsv').decode('utf-8')
historical = [r for r in csv.DictReader(io.StringIO(raw), delimiter='\t') if r['operacion'] == 'ALIAS_O_VALOR_REVISAR']
with open(matrix, encoding='utf-8', newline='') as f:
    reviewed = list(csv.DictReader(f, delimiter='\t'))
expected = json.loads(pathlib.Path(summary).read_text(encoding='utf-8'))
assert len(historical) == len(reviewed) == expected['total'] == 268
assert len(set(r['archivo'] for r in historical)) == expected['archivos_historicos'] == 150
assert collections.Counter(r['status'] for r in reviewed) == expected['dictamen']
checked = {}
for i, (old, new) in enumerate(zip(historical, reviewed), 1):
    assert new['id'] == f'AL-{i:03}'
    for field in ('archivo', 'linea', 'columna', 'ruta', 'prioridad'):
        assert old[field] == new[field], (i, field)
    if new['archivo'] != new['current_path']:
        assert i == 203 and new['current_path'] == 'src/motor/estado/core/news-ticker.js'
    p = new['current_path']
    if p not in checked:
        b = (root / p).read_bytes()
        sha = hashlib.sha1(b'blob ' + str(len(b)).encode() + b'\0' + b).hexdigest()
        checked[p] = (sha, b.decode('utf-8').splitlines())
    sha, lines = checked[p]
    assert sha == new['blob'], (i, p, 'blob')
    line = lines[int(new['current_line']) - 1]
    assert line == new['old_text'], (i, p, 'line')
    assert line[int(new['columna']) - 1:].startswith('player'), (i, p, 'column')
    assert new['status'] and new['reason']
print('P11M_C8_ALIAS_MATRIX_OK', len(reviewed), len(checked))
