let worker=null, chain=Promise.resolve(),lastCount=0,lastElo=-1,lastStyle=null,last960=null;
const maxCount=n=>Number.isInteger(n)?Math.min(5,Math.max(1,n)):5;
const skillForElo=e=>e<=600?0:e<=800?2:e<=1000?4:e<=1200?7:10;
const depthForElo=e=>e<=600?2:e<=800?3:e<=1000?4:e<=1200?6:0;
function exchange(message,pattern,timeout,onLine){
 return new Promise((resolve,reject)=>{
  const w=worker;
  const finish=(e,value)=>{clearTimeout(timer);w.removeEventListener('message',event);w.removeEventListener('error',failure);e?reject(e):resolve(value);};
  const event=e=>{for(const line of String(e.data).split(/\r?\n/)){if(pattern.test(line))return finish(null,line);onLine?.(line);}};
  const failure=()=>finish(new Error('Stockfish no pudo cargar'));
  const timer=setTimeout(()=>finish(new Error('Stockfish no respondió a tiempo')),timeout);
  w.addEventListener('message',event);w.addEventListener('error',failure);w.postMessage(message);
 });
}
async function search(fen,rawCount,rawElo=0,rawStyle=0,raw960=false){
 try {
  const count=maxCount(rawCount),elo=Number.isInteger(rawElo)&&rawElo>0?rawElo:0,style=Number.isInteger(rawStyle)?Math.min(100,Math.max(-100,rawStyle)):0,is960=!!raw960;
  if(!worker){
   worker=new Worker('vendor/stockfish-18-lite-single.js');lastCount=0;lastElo=-1;lastStyle=null;last960=null;
   await exchange('uci',/^uciok\s*$/,9000);
   worker.postMessage('setoption name Hash value 32');
   await exchange('isready',/^readyok\s*$/,3000);
  }
  if(lastCount!==count){worker.postMessage('setoption name MultiPV value '+count);lastCount=count;}
  if(lastStyle!==style){worker.postMessage('setoption name Contempt value '+style);lastStyle=style;}
  if(last960!==is960){worker.postMessage('setoption name UCI_Chess960 value '+(is960?'true':'false'));last960=is960;}
  if(lastElo!==elo){
   if(elo===0){worker.postMessage('setoption name UCI_LimitStrength value false');worker.postMessage('setoption name Skill Level value 20');}
   else if(elo<1320){worker.postMessage('setoption name UCI_LimitStrength value false');worker.postMessage('setoption name Skill Level value '+skillForElo(elo));}
   else{worker.postMessage('setoption name Skill Level value 20');worker.postMessage('setoption name UCI_LimitStrength value true');worker.postMessage('setoption name UCI_Elo value '+Math.min(3190,elo));}
   lastElo=elo;
  }
  worker.postMessage('position fen '+fen);
  const depths=new Map(),complete=[];
  let evalScore=null,bestPv=[];
  const goCmd=elo>0&&elo<1320?'go depth '+depthForElo(elo)+' movetime '+(count===1?160:210):'go movetime '+(count===1?160:210);
  const line=await exchange(goCmd,/^bestmove\s/,5000,info=>{
   if(!info.startsWith('info depth '))return;
   const depth=Number(info.match(/\bdepth (\d+)/)?.[1]), rank=Number(info.match(/\bmultipv (\d+)/)?.[1]);
   const move=info.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)(?:\s|$)/)?.[1];
   if(!depth||!rank||rank>count||!move)return;
   if(rank===1){
    const sc=info.match(/\bscore (cp|mate) (-?\d+)/);
    if(sc)evalScore={type:sc[1],value:Number(sc[2])};
    const pvStr=info.match(/\bpv (.+)$/)?.[1];
    if(pvStr)bestPv=pvStr.trim().split(/\s+/).slice(0,4);
   }
   if(!depths.has(depth))depths.set(depth,new Map());
   const group=depths.get(depth); group.set(rank,move); if(rank===count&&group.size===count&&new Set(group.values()).size===count){complete.push([depth,new Map(group)]);}
  });
  const best=line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)(?:\s|$)/)?.[1];
  if(!best)return {moves:[]};
  const choices=[...depths].sort(([a],[b])=>b-a).map(([,m])=>m);
  const stable=complete.sort(([a],[b])=>b-a).map(([,m])=>m); const selected=stable.find(m=>m.get(1)===best)??stable[0]??choices.find(m=>m.get(1)===best);
  const ordered=selected?[...selected].sort(([a],[b])=>a-b).map(([,m])=>m):[];
  return {moves:[...new Set([best,...ordered,...choices.flatMap(m=>[...m].sort(([a],[b])=>a-b).map(([,x])=>x))])].slice(0,count),eval:evalScore,pv:bestPv};
 }catch(e){worker?.terminate();worker=null;return {error:e.message};}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m?.type!=='engine-search'||s.tab||s.id!==chrome.runtime.id||typeof m.fen!=='string'||m.fen.length>110||!/^[-a-zA-Z0-9\/ ]+$/.test(m.fen))return;
 chain=chain.catch(()=>{}).then(()=>search(m.fen,m.count,m.elo,m.style,m.chess960)).then(reply);return true;
});