import {Chess} from './vendor/chess.mjs';

const value={p:100,n:320,b:330,r:500,q:900,k:0};
const uci=m=>m.from+m.to+(m.promotion??'');
const play=(g,m)=>g.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
const balance=(g,side)=>g.board().flat().reduce((s,p)=>s+(p?(p.color===side?1:-1)*value[p.type]:0),0);
const score=s=>s?.type==='cp'?s.value:s?.type==='mate'&&s.value?Math.sign(s.value)*(100000-Math.abs(s.value)):null;
const reliable=r=>r?.depth>=11&&score(r.eval)!==null&&r.best===r.pv?.[0];

export function sacrificeCandidate(fen,move){
 const g=new Chess(fen),side=g.turn(),initial=balance(g,side),m=play(g,move);
 if(!m||value[m.piece]<320||g.isGameOver())return null;
 const later=g.fen(),accepts=[];
 for(const capture of g.moves({verbose:true}).filter(x=>x.to===m.to&&x.captured)){
  const reply=new Chess(later); play(reply,uci(capture));
  if(initial-balance(reply,side)<180)continue;
  // Un cambio con recaptura en la misma casilla no es un sacrificio.
  const tradesBack=reply.moves({verbose:true}).filter(x=>x.to===m.to&&x.captured).some(x=>{
   const copy=new Chess(reply.fen()); play(copy,uci(x));
   return initial-balance(copy,side)<180;
  });
  if(!tradesBack)accepts.push(uci(capture));
 }
 return accepts.length?{later,accepts}:null;
}

export async function verifyBrilliance(fen,move,search){
 const c=sacrificeCandidate(fen,move);
 if(!c)return null;
 const root=await search(fen), after=await search(c.later);
 if(!reliable(root)||!reliable(after))return null;
 const before=score(root.eval), actual=-score(after.eval);
 if(actual < -65||actual < before-40)return null;
 const accepted=c.accepts.includes(after.best)?after:await search(c.later,c.accepts);
 if(!reliable(accepted)||!c.accepts.includes(accepted.best))return null;
 const compensation=-score(accepted.eval);
 if(compensation < -35||compensation < before-35)return null;
 // En una posición ya ganada, no premiar regalar material si solo conserva ventaja.
 if(before>320&&compensation<99000)return null;
 // Si ya había mate forzado, no destacar un sacrificio que lo alarga.
 if(before>=99000&&actual<before-1)return null;
 const g=new Chess(fen), line=[];
 for(const m of [move,...accepted.pv.slice(0,8)])line.push(play(g,m).san);
 return {line,reason:compensation>=99000?'Mate forzado si capturan':'Compensación verificada si capturan'};
}
