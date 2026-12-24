import {verifyBrilliance,sacrificeCandidate} from './brilliant.mjs';

let busy=false;
function exchange(w,command,done,ms,info=()=>{}){
 return new Promise((resolve,reject)=>{
  function finish(error,result){clearTimeout(timer);w.removeEventListener('message',message);w.removeEventListener('error',failure);error?reject(error):resolve(result);}
  function message(e){for(const line of String(e.data).split(/\r?\n/)){if(done.test(line)){finish(null,line);return;}info(line);}}
  function failure(){finish(new Error('Worker failed'));}
  const timer=setTimeout(()=>finish(new Error('Worker deadline')),ms);
  w.addEventListener('message',message);w.addEventListener('error',failure);w.postMessage(command);
 });
}
async function verify(fen,move){
 let w;
 try{
  // Verifica aparte: no cambia el nivel ni la cola de las flechas normales.
  if(!sacrificeCandidate(fen,move))return null;
  w=new Worker('vendor/stockfish-18-lite-single.js');
  await exchange(w,'uci',/^uciok\b/,3500);
  w.postMessage('setoption name Hash value 16');
  await exchange(w,'isready',/^readyok\b/,2000);
  return await verifyBrilliance(fen,move,async (position,only)=>{
   w.postMessage('position fen '+position);
   let record=null;
   const last=await exchange(w,'go depth 15 movetime 550'+(only?.length?' searchmoves '+only.join(' '):''),/^bestmove\b/,2500,line=>{
    const d=line.match(/^info depth (\d+).*?\bscore (cp|mate) (-?\d+)(.*?)\bpv (.+)$/);
    if(d&&!/\b(lowerbound|upperbound)\b/.test(d[4]))record={depth:Number(d[1]),eval:{type:d[2],value:Number(d[3])},pv:d[5].trim().split(/\s+/)};
   });
   return record&&{...record,best:last.split(/\s+/)[1]};
  });
 }catch{return null;}finally{w?.terminate();}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(s.id!==chrome.runtime.id||m?.type!=='engine-brilliance')return;
 if(busy){reply({skipped:true});return;}
 busy=true;
 verify(m.fen,m.move).then(result=>{busy=false;reply({result});});
 return true;
});