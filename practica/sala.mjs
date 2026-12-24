import {Chess} from './chess.mjs';
const by=id=>document.getElementById(id);
const game=new Chess(),board=by('board'),pieces={w:'♔♕♖♗♘♙',b:'♚♛♜♝♞♟'};
const squares=[...'87654321'].flatMap(r=>[...'abcdefgh'].map(f=>f+r));
let side=null,pc=null,channel=null,own=false,peer=false,selection=null,lastHeard=0,busy=false;
const live=()=>channel?.readyState==='open'&&Date.now()-lastHeard<6500;
const useHelp=()=>live()&&own&&peer&&!game.isGameOver();
const plies=()=>game.history().length;
function sync(){
 board.setAttribute('data-sf-assistance',useHelp()?'allowed':'denied');
 board.setAttribute('data-sf-fen',game.fen());
 board.setAttribute('data-sf-turn-owner',side??'none');
 board.setAttribute('data-sf-orientation',side==='b'?'black':'white');
 by('consent').disabled=!live();
 by('consent').checked=own;
 by('leave').disabled=!pc;
 by('state').textContent=game.isGameOver()?'Partida terminada.':live()?((side===game.turn()?'Tu turno.':'Turno de tu rival.')+' '+(useHelp()?'Stockfish permitido por ambos.':'Stockfish apagado: se requiere el consentimiento de ambos.')):'Esperando al otro jugador.';
}
function render(){
 const ordered=side==='b'?[...squares].reverse():squares;
 board.replaceChildren(...ordered.map(s=>{
  const p=game.get(s),b=document.createElement('button');b.type='button';b.dataset.sq=s;b.setAttribute('aria-label',s);
  b.className=((s.charCodeAt(0)-97+8-Number(s[1]))%2?'dark':'light')+(selection===s?' selected':'')+(p?' '+p.color:'');
  b.textContent=p?pieces[p.color]['kqrbnp'.indexOf(p.type)]:'';
  return b;
 }));sync();
}
function send(x){if(channel?.readyState!=='open')return false;try{channel.send(JSON.stringify(x));return true;}catch{return false;}}
function finish(message){
 const old=pc;if(!old)return;
 pc=null; own=peer=false;lastHeard=0;
 const ch=channel;channel=null;
 ch?.close();old.close();sync();
 by('network').textContent=message;
 by('connection').hidden=true;
 const reload=document.createElement('button');reload.textContent='Abrir una sala nueva';reload.onclick=()=>location.reload();
 by('network').after(reload);
}
function listen(ch,conn){
 channel=ch;ch.binaryType='arraybuffer';
 ch.addEventListener('open',()=>{
  if(pc!==conn)return;
  lastHeard=Date.now();by('network').textContent='Conexión P2P establecida. Tu color: '+(side==='w'?'blancas.':'negras.');
  by('connection').hidden=true;
  send({t:'ping',enabled:own});render();
 });
 ch.addEventListener('close',()=>{if(pc===conn)finish('Tu rival salió o se perdió la conexión. Flechas apagadas.');});
 ch.addEventListener('message',e=>{
  if(pc!==conn||typeof e.data!=='string'||e.data.length>240)return;
  let m;try{m=JSON.parse(e.data);}catch{return;}
  if(!m||typeof m!=='object')return;
  if(m.t==='ping'&&typeof m.enabled==='boolean'){lastHeard=Date.now();peer=m.enabled;sync();return;}
  if(m.t==='consent'&&typeof m.enabled==='boolean'){lastHeard=Date.now();peer=m.enabled;sync();return;}
  if(m.t!=='move')return;
  if(m.n!==plies()||game.turn()===side||game.isGameOver()||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m.uci??'')){
   finish('La jugada recibida no corresponde a esta posición. Sala cerrada.');return;
  }
  try{game.move({from:m.uci.slice(0,2),to:m.uci.slice(2,4),promotion:m.uci[4]});}
  catch{finish('Se recibió una jugada ilegal. Sala cerrada.');return;}
  lastHeard=Date.now();selection=null;render();
 });
}
function setup(color){
 side=color;
 const config=by('stun').checked?{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}:{iceServers:[]};
 const conn=new RTCPeerConnection(config);pc=conn;
 conn.addEventListener('connectionstatechange',()=>{
  if(pc!==conn)return;
  if(['failed','closed'].includes(conn.connectionState))finish('No se pudo mantener la conexión. Flechas apagadas.');
  if(conn.connectionState==='disconnected'){lastHeard=0;peer=false;own=false;sync();}
 });
 if(color==='w')listen(conn.createDataChannel('sf-room',{ordered:true}),conn);
 else conn.addEventListener('datachannel',e=>{if(!channel&&pc===conn&&e.channel.label==='sf-room')listen(e.channel,conn);else e.channel.close();});
 render();return conn;
}
function readCode(expected){
 const raw=by('incoming').value.trim(),match=raw.match(/^SFR1\.([A-Za-z0-9_-]{1,38000})$/);
 if(!match)throw new Error('Código incorrecto. Copia el código completo de la sala.');
 let obj;try{obj=JSON.parse(atob(match[1].replace(/-/g,'+').replace(/_/g,'/')));}catch{throw new Error('El código está dañado.');}
 if(obj?.type!==expected||typeof obj.sdp!=='string'||!obj.sdp.startsWith('v=0')||obj.sdp.length>28000)throw new Error(expected==='offer'?'Necesitas la invitación creada por blancas.':'Necesitas la respuesta generada por negras.');
 return {type:obj.type,sdp:obj.sdp};
}
function waitIce(conn){
 if(conn.iceGatheringState==='complete')return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const done=()=>{clearTimeout(t);conn.removeEventListener('icegatheringstatechange',on);};
  const on=()=>{if(conn.iceGatheringState==='complete'){done();resolve();}};
  const t=setTimeout(()=>{done();if(conn.localDescription?.sdp?.includes('a=candidate:'))resolve();else reject(new Error('No se encontraron candidatos de conexión.'));},6500);
  conn.addEventListener('icegatheringstatechange',on);on();
 });
}
async function publish(conn){
 await waitIce(conn);
 if(pc!==conn)return;
 const {type,sdp}=conn.localDescription;
 by('outgoing').value='SFR1.'+btoa(JSON.stringify({type,sdp})).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 by('outgoing').select();
}
function buttons(){
 by('host').disabled=busy||!!pc;
 by('join').disabled=busy||!!pc;
 by('accept').disabled=busy||!pc||side!=='w'||pc.signalingState!=='have-local-offer';
 by('stun').disabled=busy||!!pc;
}
async function act(fn){
 if(busy)return;busy=true;buttons();
 try{await fn();}catch(e){by('network').textContent=e.message; if(pc&&!pc.localDescription)finish(e.message);}
 finally{busy=false;buttons();sync();}
}
by('host').onclick=()=>act(async()=>{
 const conn=setup('w');await conn.setLocalDescription(await conn.createOffer());await publish(conn);
 if(pc===conn)by('network').textContent='Invitación lista. Pásala a tu rival y pega su respuesta.';
});
by('join').onclick=()=>act(async()=>{
 const offer=readCode('offer'),conn=setup('b');
 await conn.setRemoteDescription(offer);await conn.setLocalDescription(await conn.createAnswer());await publish(conn);
 if(pc===conn&&!live())by('network').textContent='Respuesta lista. Pásala a blancas.';
});
by('accept').onclick=()=>act(async()=>{const answer=readCode('answer');await pc.setRemoteDescription(answer);if(!live())by('network').textContent='Conectando con tu rival…';});
by('leave').onclick=()=>finish('Saliste de la sala. Flechas apagadas.');
by('consent').onchange=e=>{own=live()&&e.target.checked&&!game.isGameOver();if(!send({t:'consent',enabled:own})){own=false;peer=false;}sync();};
board.addEventListener('click',e=>{
 const sq=e.target.closest('button')?.dataset.sq;
 if(!sq||!live()||game.turn()!==side||game.isGameOver())return;
 if(selection===sq){selection=null;render();return;}
 if(game.get(sq)?.color===side){selection=sq;render();return;}
 if(!selection)return;
 try{
  const move=game.move({from:selection,to:sq,promotion:by('promotion').value});
  if(!send({t:'move',n:plies()-1,uci:move.from+move.to+(move.promotion??'')})){game.undo();finish('No se pudo enviar la jugada. Sala cerrada.');}
  selection=null;render();
 }catch{}
});
setInterval(()=>{
 if(channel?.readyState!=='open')return;
 if(!live()){own=peer=false;sync();}
 send({t:'ping',enabled:own});
},1800);
window.addEventListener('pagehide',()=>{own=peer=false;send({t:'consent',enabled:false});channel?.close();pc?.close();});
render();buttons();