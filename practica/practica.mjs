import {Chess} from './chess.mjs';
const by=id=>document.getElementById(id);
const g=new Chess(),board=by('board'),pieces={w:'♔♕♖♗♘♙',b:'♚♛♜♝♞♟'};
let select=null,rotate=false;
function render(){
 const squares=[...'87654321'].flatMap(rank=>[...'abcdefgh'].map(file=>file+rank));if(rotate)squares.reverse();
 board.replaceChildren();
 for(const square of squares){
  const p=g.get(square),b=document.createElement('button');b.type='button';b.dataset.sq=square;b.setAttribute('aria-label',square);
  b.className=((square.charCodeAt(0)-97+8-Number(square[1]))%2?'dark':'light')+(select===square?' selected':'')+(p?' '+p.color:'');
  b.textContent=p?pieces[p.color]['kqrbnp'.indexOf(p.type)]:'';
  board.append(b);
 }
 board.setAttribute('data-sf-fen',g.fen());board.setAttribute('data-sf-orientation',rotate?'black':'white');
 by('state').textContent=g.isGameOver()?'Partida terminada':(g.turn()==='w'?'Turno de blancas':'Turno de negras')+(g.inCheck()?' · Jaque':'');
 by('undo').disabled=g.history().length===0;
}
board.addEventListener('click',e=>{
 const target=e.target.closest('button')?.dataset.sq;if(!target||g.isGameOver())return;
 if(select===target){select=null;render();return;}
 if(g.get(target)?.color===g.turn()){select=target;render();return;}
 if(!select)return;
 try{g.move({from:select,to:target,promotion:by('promotion').value});select=null;}catch{}
 render();
});
by('undo').onclick=()=>{g.undo();select=null;render();};by('flip').onclick=()=>{rotate=!rotate;render();};by('reset').onclick=()=>{g.reset();select=null;render();};render();