'use strict';
/*
Adapted from Aurion packages/engine/scripts/sim-balance.ts, runMany,
commit b38133bc0080f68238b096c9c4ec14871878eaf7.
MIT License

Copyright (c) 2026 Francesco Giannicola and Aurion contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// Input is one outcome per completed simulation. Crashes are explicit.
function outcomeDistribution(results){
  const counts = { won: 0, lost: 0, timeout: 0 };
  let totalTicks = 0;
  let crashes = 0;
  const runs=results.length;
  for (const res of results) {
    if(res.crashed){crashes++;continue;}
    if(!Object.hasOwn(counts,res.outcome)||!Number.isInteger(res.ticks)||res.ticks<0)throw Error('Invalid outcome');
    counts[res.outcome]++;
    totalTicks += res.ticks;
  }
  const completed = runs - crashes;
  const denom = completed > 0 ? completed : 1;
  return {
    runs, counts, crashes, completed,
    avgTicks: completed > 0 ? totalTicks / completed : null,
    winRatePct: completed>0?(counts.won / denom) * 100:null,
    lossRatePct: completed>0?(counts.lost / denom) * 100:null,
    timeoutRatePct: completed>0?(counts.timeout / denom) * 100:null,
  };
}
module.exports={outcomeDistribution};
