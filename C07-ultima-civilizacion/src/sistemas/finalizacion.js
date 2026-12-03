function finishTick(s,prev,ev,tr,income,oldFunds,transport,production){
const {decayed,exported}=transport,{emitted,removed}=production;
 s.funds=round(s.funds+income);s.trades=tr;for(const q of s.queue){q.left--;if(q.left===0){if(q.type==='road')s.edges.find(e=>e.id===q.id).active=true;else if(s.cells[q.id].pop===0){ev.push({kind:'warning',id:q.id,text:'Obra abandonada: ya no hay trabajadores.'});continue;}else s.cells[q.id][q.type]++;ev.push({kind:'build',text:B[q.type].name+' terminada. Operará desde el siguiente ciclo.'})}}s.queue=s.queue.filter(q=>q.left>0);for(const c of s.cells)c.value=value(c,s);s.events=ev;s.mass={before:prev.reduce((a,c)=>a+c.poll,0),after:s.cells.reduce((a,c)=>a+c.poll,0),emitted,removed,decayed,exported};s.income=round(s.funds-oldFunds);return s}

