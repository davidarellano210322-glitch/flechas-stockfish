import * as chess from './board.mjs';
import {Chess} from './vendor/chess.mjs';
const visible=e=>!!(e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[inert],[aria-hidden="true"]'));
function only(selector){const a=[...document.querySelectorAll(selector)].filter(visible);return a.length===1?a[0]:null;}
function groundPlacement(board,flip){
 const rect=board.getBoundingClientRect();
 if(rect.width<80||rect.height<80||Math.abs(rect.width-rect.height)>3)return null;
 const matrix=Array.from({length:8},()=>Array(8).fill('.'));
 const kinds={king:'k',queen:'q',rook:'r',bishop:'b',knight:'n',pawn:'p'};
 let wk=0,bk=0,n=0;
 for(const el of board.querySelectorAll('piece')){
  if(!visible(el)||el.matches('.ghost,.fading'))continue;
  if(el.matches('.dragging,.anim'))return null;
  const side=el.classList.contains('black')?'black':el.classList.contains('white')?'white':null;
  const role=[...el.classList].find(c=>Object.hasOwn(kinds,c)); if(!side||!role)continue;
  const box=el.getBoundingClientRect(), x=((box.left+box.width*.5-rect.left)/rect.width)*8-.5,y=((box.top+box.height*.5-rect.top)/rect.height)*8-.5;
  const ix=Math.round(x),iy=Math.round(y);
  if(ix<0||ix>7||iy<0||iy>7||Math.abs(x-ix)>.21||Math.abs(y-iy)>.21)return null;
  const col=flip?7-ix:ix,row=flip?7-iy:iy;
  if(matrix[row][col]!=='.')return null;
  matrix[row][col]=side==='white'?kinds[role].toUpperCase():kinds[role];n++;
  if(role==='king')side==='white'?wk++:bk++;
 }
 return wk===1&&bk===1&&n<=32?matrix.map(row=>row.join('').replace(/\.+/g,m=>String(m.length))).join('/'):null;
}
function exactFen(fen,placement){
 if(typeof fen!=='string'||!fen.trim())return null;
 try{const g=new Chess(fen.trim());return !placement||chess.placement(g)===placement?g:null;}catch{return null;}
}
const lichessFen=()=>document.querySelector('input.analyse__underboard__fen, .analyse__underboard__fen input, textarea.analyse__underboard__fen')?.value?.trim();
export function spot(scope){
 if(scope==='chess-bots'||scope==='chess-analysis'||scope==='chess-online'){
  const b=only('wc-chess-board,chess-board');
  if(!b||document.querySelector('.game-over-modal-container,.game-over-header-component')&&scope==='chess-bots')return null;
  const flipped=b.classList.contains('flipped')||['','true'].includes(b.getAttribute('flipped'));
  return {board:b,flipped,placement:chess.readBoard(b),history:chess.readSAN(),exact:null};
 }
 if(scope==='lichess-analysis'||scope==='lichess-online'){
  const b=only('cg-board');
  if(!b)return null;
  const flipped=!!b.closest('.orientation-black');
  const placement=groundPlacement(b,flipped);
  const full=lichessFen();
  return {board:b,flipped,placement,history:chess.readSAN(),exact:placement?exactFen(full,placement):null,waitingForFen:false};
 }
 if(scope==='loopback-practice'){
  const b=only('[data-sf-board="standard"][data-sf-assistance="allowed"][data-sf-fen]');
  if(!b)return null;
  const exact=exactFen(b.getAttribute('data-sf-fen'),null);
  return {board:b,flipped:b.getAttribute('data-sf-orientation')==='black',placement:exact?chess.placement(exact):null,history:[],exact,turnOwner:b.getAttribute('data-sf-turn-owner')};
 }
 return null;
}
export function position(snapshot,previous){
 if(!snapshot?.placement)return null;
 const synced=snapshot.exact??(snapshot.waitingForFen?null:chess.syncGame(snapshot.placement,snapshot.history,previous));
 if(synced)return synced;
 try{
  const turn=snapshot.history?.length%2===1?'b':'w';
  return new Chess(snapshot.placement+' '+turn+' - - 0 1');
 }catch{return null;}
}
export {point} from './board.mjs';