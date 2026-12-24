import {Chess} from './vendor/chess.mjs';
export const placement=g=>g.fen().split(' ')[0];
export const start=()=>new Chess();
export function syncGame(fen,sans,previous){
 if(!fen)return null;
 if(sans.length){
  const g=start();
  try {for(const san of sans)g.move(san,{strict:true});if(placement(g)===fen)return g;} catch {}
 }
 if(previous && placement(previous)===fen)return previous;
 if(previous){
  let matched=null;
  for(const move of previous.moves({verbose:true})){
   if(move.after.split(' ')[0]===fen){if(matched)return null;matched=move;}
  }
  if(matched){previous.move(matched.san);return previous;}
 }
 return fen===placement(start())?start():null;
}
export function readBoard(board){
 const root=board.shadowRoot??board;
 const m=new Map();
 for(const e of root.querySelectorAll('.piece')){
  if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;
  if(e.classList.contains('dragging'))return null;
  const cs=[...e.classList];
  const code=cs.find(v=>/^[bw][pnbrqk]$/.test(v));
  const square=cs.find(v=>/^square-[1-8][1-8]$/.test(v))?.slice(-2);
  if(!code||!square)continue;
  if(m.has(square))return null;
  m.set(square,code[0]==='w'?code[1].toUpperCase():code[1]);
 }
 const p=[...m.values()];
 if(p.length<2||p.length>32||p.filter(x=>x==='K').length!==1||p.filter(x=>x==='k').length!==1)return null;
 return Array.from({length:8},(_,r)=>Array.from({length:8},(_,f)=>m.get(''+(f+1)+(8-r))??'.').join('').replace(/\.+/g,s=>s.length)).join('/');
}
export function readSAN(){
 const nodes=document.querySelectorAll('wc-simple-move-list .node, .move-list-wrapper .node, [data-whole-move-number] .node');
 const sans=[];
 for(const n of nodes){
  const c=n.cloneNode(true);
  c.querySelectorAll('[data-figurine]').forEach(e=>{e.textContent=e.getAttribute('data-figurine')??'';});
  const text=c.textContent.replace(/\s+/g,'').replace(/^[0-9]+\.+/,'').replace(/[!?]+$/,'');
  if(!text||/^(?:1-0|0-1|1\/2-1\/2|\*)$/.test(text))continue;
  if(!/^(?:O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[+#]?$/.test(text))return [];
  sans.push(text);
 }
 return sans;
}
export function point(square,flip){const f=square.charCodeAt(0)-97,r=Number(square[1])-1;return flip?[7.5-f,r+.5]:[f+.5,7.5-r];}