'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),m=require('../experimentos/expansion-costos-progresivos/matriz_ce05.json');
const ids=[...Array.from({length:18},(_,i)=>'R'+String(i+1).padStart(2,'0')),...Array.from({length:30},(_,i)=>'T'+String(i+1).padStart(2,'0'))];
assert.deepEqual(m.rows.map(x=>x.id).sort(),ids);assert.equal(m.contractRows.length,48);
const routes={};let refs=0;for(const r of m.rows){assert.deepEqual([r.id,r.requirement,r.acceptance],m.contractRows.find(x=>x[0]===r.id));assert(r.gap&&r.decision&&r.evidence.observedSummary&&r.evidence.fixture);assert.equal(r.status,'evidenceCandidate');assert(r.sourceFiles.length&&r.tests.length);for(const f of [...r.sourceFiles,...r.tests]){assert(fs.existsSync(path.join(root,f)),r.id+' '+f);refs++;}routes[r.route]=(routes[r.route]??0)+1;}
const result={requirements:m.rows.length,T:30,R:18,sourceAndTestReferences:refs,routes,accepted:0,scope:m.scope};fs.writeFileSync(path.join(root,'dist','ce05_matrix_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Matrix:result}));
