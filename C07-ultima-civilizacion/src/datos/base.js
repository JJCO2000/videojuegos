const N=4,COUNT=N*N,MAX=1000;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>Math.round(x*10)/10,clone=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function neighbors(i){let x=i%N,y=Math.floor(i/N);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
function key(a,b){return [Math.min(a,b),Math.max(a,b)].join('-')}
