const N=4,COUNT=N*N,MAX=1000;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>Math.round(x*10)/10,clone=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function neighbors(i,graph=HISTORICAL_GEOGRAPHY){return [...(graph[i]??[])]}
function key(a,b){return [Math.min(a,b),Math.max(a,b)].join('-')}

/* CE05.05: finite geographic graph; dense region IDs match existing cells.
 * Preserve neighbor iteration order for historical deterministic generation.
 * Roads, ownership, capacities and rendering are separate concerns.
 */
function geographicGraph(adjacency){
 if(!Array.isArray(adjacency)||!adjacency.length)throw Error('Invalid geographic graph');
 const size=adjacency.length;
 const lists=adjacency.map((list,i)=>{
  if(!Array.isArray(list)||list.some(j=>!Number.isInteger(j)||j<0||j>=size||j===i)||new Set(list).size!==list.length)throw Error('Invalid geographic neighbors');
  return Object.freeze([...list]);
 });
 for(let i=0;i<size;i++)for(const j of lists[i])if(!lists[j].includes(i))throw Error('Asymmetric geographic graph');
 return Object.freeze(lists);
}
function rectangularGraph(width,height){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height))throw Error('Invalid rectangular dimensions');
 return geographicGraph(Array.from({length:width*height},(_,i)=>{
  const x=i%width,y=Math.floor(i/width);
  return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<width&&b>=0&&b<height).map(([a,b])=>b*width+a);
 }));
}
const HISTORICAL_GEOGRAPHY=rectangularGraph(N,N);
