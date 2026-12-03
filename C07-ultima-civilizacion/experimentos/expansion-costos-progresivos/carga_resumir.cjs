'use strict';
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const dir=process.argv[2],groups={},totals={games:0,cycles:0,checks:0},seeds=new Set();const mean=(rs,k)=>rs.reduce((s,r)=>s+k(r),0)/rs.length;
for(const name of fs.readdirSync(dir).filter(n=>/^(screen|holdout|alert|confirm|reference)_.*\.json$/.test(n)).sort()){
 const x=JSON.parse(fs.readFileSync(path.join(dir,name))),rows=x.rows;
 a.equal(rows.length,new Set(rows.map(r=>[r.id,r.seed,r.strategy].join('/'))).size);a.equal(rows.reduce((s,r)=>s+r.cycles,0),x.cycles);
 for(const r of rows){a.equal(r.trajectory.length,r.cycles+1);a(r.trajectory.at(-1)>=0);a.equal(r.trajectory.at(-1)===0,r.extinct);a.equal(r.gameOver,r.extinct);a.equal(r.playerDecisions,r.renewals+r.playerOrders);a(Math.abs(r.delegatedCost-r.delegated*10)<1e-6);a(r.delegated<=r.cycles&&r.manual>=r.delegated);seeds.add(r.seed);}
 totals.games+=rows.length;totals.cycles+=x.cycles;totals.checks+=x.checks;
 const strategies=[];for(const d of x.ids)for(const k of x.strategies){const rs=rows.filter(r=>r.id===d&&r.strategy===k);a.equal(rs.length,x.n);const m=key=>mean(rs,r=>r[key]);strategies.push({difficulty:d,strategy:k,n:rs.length,p20:m('p20'),p60:m('p60'),p115:m('p115'),minP115:Math.min(...rs.map(r=>r.p115)),growth:rs.filter(r=>r.p115>=100).length,extinct:rs.filter(r=>r.extinct).length,decisions:m('playerDecisions'),reviewCycles:mean(rs,r=>r.decisionCycles.length),renewals:m('renewals'),delegated:m('delegated'),delegatedCost:m('delegatedCost'),manualRepairs:m('repairOrders'),rejections:mean(rs,r=>Object.values(r.reject).reduce((a,b)=>a+b,0))});}
 groups[name.slice(0,-5)]={games:rows.length,cycles:x.cycles,checks:x.checks,strategies};
}
totals.seeds=seeds.size;totals.mathChecks=JSON.parse(fs.readFileSync(path.join(dir,'formulas_test.json'))).checks;
console.log(JSON.stringify({base:'ddbc35e46980abfe82ecabee08c273d4f753b77a',totals,groups},null,2));
