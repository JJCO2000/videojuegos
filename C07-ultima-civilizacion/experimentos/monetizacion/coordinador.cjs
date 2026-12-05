'use strict';
// MC03 laboratory: single-process durable envelope. No remote payment or production authority.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const v8=require('node:v8');
const {ledger,CATALOG}=require('./catalogo_ledger.cjs');
const {applyDelivery}=require('./entrega.cjs');
const {commercialOperations}=require('./operaciones.cjs');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const clone=x=>v8.deserialize(v8.serialize(x));
function saveAtomic(file,data){
 const bytes=v8.serialize(data),digest=crypto.createHash('sha256').update(bytes).digest('hex');
 const tmp=file+'.tmp-'+crypto.randomUUID(),fd=fs.openSync(tmp,'wx',0o600);
 try{fs.writeFileSync(fd,v8.serialize({digest,bytes}));fs.fsyncSync(fd);}finally{fs.closeSync(fd)}
 fs.renameSync(tmp,file);const dir=fs.openSync(path.dirname(file),'r');try{fs.fsyncSync(dir)}finally{fs.closeSync(dir)}
}
function load(file){
 const {bytes,digest}=v8.deserialize(fs.readFileSync(file));check(crypto.createHash('sha256').update(bytes).digest('hex')===digest,'checkpoint checksum');
 const d=v8.deserialize(bytes);check(d.version===1,'checkpoint version');return d;
}
function coordinator(file,motor,canon,verify,initial=null,{dailyLimit=3,clock=()=>new Date().toISOString().slice(0,10)}={}){
 check(Number.isSafeInteger(dailyLimit)&&dailyLimit>0,'invalid quota');
 if(!fs.existsSync(file)){check(initial&&initial.world&&initial.account&&initial.gameId,'initial world required');saveAtomic(file,{version:1,...clone(initial),ledger:null,journal:[],adSessions:[],stages:[]});}
 // Local synchronous single writer only; callers may not run multiple processes against this file.
 function transaction(fn){const d=load(file),l=ledger(verify,d.ledger),j=new Map(d.journal);const out=fn(d,l,j);d.ledger=l.snapshot();d.journal=[...j];saveAtomic(file,d);return clone(out);}
 return {read:()=>clone(load(file)),...commercialOperations({motor,canon,verify,transaction,CATALOG,applyDelivery,dailyLimit,clock,clone})};
}
// Account-level lab envelope: one wallet, quota and receipt index across distinct games.
function accountCoordinator(file,motor,canon,verify,account,{dailyLimit=3,clock=()=>new Date().toISOString().slice(0,10)}={}){
 check(typeof account==='string'&&account.length>0,'invalid account');
 if(!fs.existsSync(file))saveAtomic(file,{version:1,scope:'account',account,games:[],ledger:null,journal:[],adSessions:[]});
 function read(){const d=load(file);check(d.scope==='account'&&d.account===account,'account mismatch');return d;}
 function createGame(gameId,world){const d=read();check(typeof gameId==='string'&&gameId.length>0&&world?.civilizations&&!d.games.some(x=>x.gameId===gameId),'invalid game');d.games.push({gameId,world:clone(world),stages:[]});saveAtomic(file,d);}
 function game(gameId){
  const transaction=fn=>{const d=read(),g=d.games.find(x=>x.gameId===gameId);check(g,'unknown game');const l=ledger(verify,d.ledger),all=new Map(d.journal),j=new Map([...all].filter(([,x])=>x.gameId===gameId));const out=fn({world:g.world,account,gameId,stages:g.stages,adSessions:d.adSessions},l,j);
   for(const [id,x] of j){check(!all.has(id)||all.get(id).gameId===gameId,'cross-game delivery replay');all.set(id,x);}
   d.ledger=l.snapshot();d.journal=[...all];saveAtomic(file,d);return clone(out);};
  const operations=commercialOperations({motor,canon,verify,transaction,CATALOG,applyDelivery,dailyLimit,clock,clone});
  return {read(){const d=read(),g=d.games.find(x=>x.gameId===gameId);check(g,'unknown game');const entries=d.journal.map(([,v])=>v).filter(x=>x.gameId===gameId&&x.applied>0);return clone({...g,assistance:{purchase:entries.some(x=>x.origins.purchase>0),ad:entries.some(x=>x.origins.ad>0)},ledger:d.ledger});},...operations};
 }
 return {createGame,game,read:()=>clone(read())};
}
module.exports={coordinator,accountCoordinator};
