(()=> {
 const currentMode=()=>globalThis.sfScope?.(location.href)||null; const allowed=()=>!!currentMode();
 const initKey=Symbol.for('sf_init');
 if(!allowed()||globalThis[initKey])return;
 globalThis[initKey]=true;
 let drawnKey='',enabled=false,status='Flechas apagadas.',previous=null, current='',last=[],lastPv=[],lastBrilliants=[],lastEval=null,limit=5,elo=0,style=0,book='auto',customBook='',theme='gold',showPv=false,hunter=false,radar=false,automove=false,autoDelay='300',onlyMyTurn=false,threat=false,lastAutoFen='',lastAutoAt=0,autoTimer=null,arrow=null,evalBar=null,eloBadge=null,openBadge=null,tacRing=null,mateBadge=null,radarDots=[],uiHost=null,uiShadow=null,lastOpen='',ponderCache=new Map(), brilliantCache=new Map(), timer,seq=0,retryAt=0;
 function uiRoot(){
  if(!uiHost||!uiHost.isConnected){
   uiHost=document.createElement('div');
   uiHost.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483000;';
   uiShadow=uiHost.attachShadow({mode:'closed'});
   (document.body||document.documentElement).append(uiHost);
  }
  return uiShadow;
 }
 let loaded=null; const entry=import(chrome.runtime.getURL('adapters.mjs')).then(m=>(loaded=m));
 const ns='http://www.w3.org/2000/svg';
 function clear(){arrow?.remove();arrow=null;drawnKey='';}
 function hideEval(){evalBar?.remove();evalBar=null;eloBadge?.remove();eloBadge=null;openBadge?.remove();openBadge=null;tacRing?.remove();tacRing=null;mateBadge?.remove();mateBadge=null;radarDots.forEach(d=>d.remove());radarDots=[];}
 function reset(){seq++;current='';last=[];lastBrilliants=[];clearTimeout(autoTimer);autoTimer=null;clear();}
 function drawEval(rect,ev,flipped){
  if(!ev)return;
  let bar=evalBar;
  const root=uiRoot();
  if(bar&&bar.parentNode!==root){bar.remove();bar=null;}
  if(!bar||!bar.isConnected){
   bar=document.createElement('div');
   bar.innerHTML='<div style="width:100%;height:50%;background:#f4f4f4;transition:height .25s ease;"></div><span style="position:absolute;left:0;right:0;text-align:center;letter-spacing:-0.3px;"></span>';
   root.append(bar);
   evalBar=bar;
  }
  const left=rect.left>=28?rect.left-26:rect.left+2;
  bar.style.cssText='position:fixed;pointer-events:none;z-index:2147483000;left:'+left+'px;top:'+rect.top+'px;width:22px;height:'+rect.height+'px;border-radius:4px;overflow:hidden;border:1px solid rgba(0,0,0,0.65);background:#222;display:flex;flex-direction:'+(flipped?'column':'column-reverse')+';box-shadow:0 2px 5px rgba(0,0,0,0.4);font:bold 10px/1.2 system-ui,sans-serif;';
  let pct=50,label='0.0';
  if(ev.type==='mate'){
   pct=ev.value>0?100:0;
   label=(ev.value>0?'M':'-M')+Math.abs(ev.value);
  }else{
   pct=Math.min(97,Math.max(3,50+50*(2/(1+Math.exp(-0.0038*ev.value))-1)));
   label=(ev.value>0?'+':'')+(ev.value/100).toFixed(1);
  }
  const fill=bar.firstElementChild,txt=bar.lastElementChild;
  fill.style.height=pct.toFixed(1)+'%';
  txt.textContent=label;
  txt.style.top=ev.value>=0?(flipped?'4px':'auto'):(flipped?'auto':'4px');
  txt.style.bottom=ev.value>=0?(flipped?'auto':'4px'):(flipped?'4px':'auto');
  txt.style.color=ev.value>=0?'#111':'#f4f4f4';
 }
 const OPENINGS=[
  ['e4 e5 Nf3 Nc6 Bb5','Apertura Española (Ruy López)'],
  ['e4 e5 Nf3 Nc6 Bc4','Apertura Italiana'],
  ['e4 e5 Nf3 Nc6 d4','Apertura Escocesa'],
  ['e4 e5 f4','Gambito de Rey'],
  ['e4 e5 Bc4','Apertura de Alfil'],
  ['e4 c5','Defensa Siciliana'],
  ['e4 e6','Defensa Francesa'],
  ['e4 c6','Defensa Caro-Kann'],
  ['e4 d5','Defensa Escandinava'],
  ['e4 d6','Defensa Pirc'],
  ['e4 Nf6','Defensa Alekhine'],
  ['d4 d5 c4','Gambito de Dama'],
  ['d4 d5 Bf4','Sistema Londres'],
  ['d4 Nf6 c4 g6','Defensa India de Rey'],
  ['d4 Nf6 c4 e6','Defensa Nimzoindia / India de Dama'],
  ['c4','Apertura Inglesa'],
  ['Nf3','Apertura Réti']
 ];
 const BOOK_LINES={
  italiana:['e4','e5','Nf3','Nc6','Bc4','Bc5','c3','Nf6'],
  espanola:['e4','e5','Nf3','Nc6','Bb5','a6','Ba4','Nf6'],
  siciliana:['e4','c5','Nf3','d6','d4','cxd4','Nxd4','Nf6'],
  francesa:['e4','e6','d4','d5','Nc3','Nf6'],
  carokann:['e4','c6','d4','d5','Nc3','dxe4','Nxe4'],
  gambito_dama:['d4','d5','c4','e6','Nc3','Nf6'],
  londres:['d4','d5','Bf4','Nf6','e3','c5','c3'],
  india_rey:['d4','Nf6','c4','g6','Nc3','Bg7','e4','d6']
 };
 function bookMove(hist,verboseMoves){
  const line=customBook.trim()?customBook.trim().split(/\s+/):(book!=='auto'&&BOOK_LINES[book]?BOOK_LINES[book]:null);
  if(!line||hist.length>=line.length)return null;
  for(let i=0;i<hist.length;i++)if(hist[i]!==line[i])return null;
  const targetSan=line[hist.length];
  const m=verboseMoves.find(v=>v.san===targetSan);
  return m?m.from+m.to+(m.promotion??''):null;
 }
 function drawRadar(rect,g,point,flipped){
  radarDots.forEach(d=>d.remove());radarDots=[];
  if(!radar||!g)return;
  const files='abcdefgh';
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
   const sq=files[c]+(8-r),p=g.get(sq);
   if(!p||p.type==='k')continue;
   const opp=p.color==='w'?'b':'w';
   if(g.isAttacked(sq,opp)&&!g.isAttacked(sq,p.color)){
    const pt=point(sq,flipped),sz=rect.width/8,d=document.createElement('div');
    d.style.cssText='position:fixed;pointer-events:none;z-index:2147483001;left:'+(rect.left+(pt[0]/8)*rect.width-sz*0.36)+'px;top:'+(rect.top+(pt[1]/8)*rect.height-sz*0.36)+'px;width:12px;height:12px;border-radius:50%;background:#ff3b3b;border:2px solid #fff;box-shadow:0 0 8px #ff3b3b;';
    uiRoot().append(d);radarDots.push(d);
   }
  }
 }

 function explainMove(verboseMoves,uci){
  const m=verboseMoves.find(v=>(v.from+v.to+(v.promotion??''))===uci);
  if(!m)return {tag:'',tactic:false};
  if(m.san.includes('#'))return {tag:'Jaque mate',tactic:true};
  if(m.san.includes('+'))return {tag:'Jaque',tactic:true};
  if(m.promotion)return {tag:'Promoción',tactic:true};
  if(m.captured)return {tag:'Captura',tactic:true};
  if(m.flags.includes('k')||m.flags.includes('q'))return {tag:'Enroque',tactic:false};
  return {tag:'Desarrollo',tactic:false};
 }
 const THEMES={gold:['#ffd15c','#64dfdf'],neon:['#ff2a85','#00f0ff'],emerald:['#38ef7d','#a8ff78'],fire:['#ff512f','#f09819']};
 function drawMateBadge(rect,ev){
  if(!ev||ev.type!=='mate'||!ev.value){mateBadge?.remove();mateBadge=null;return;}
  let b=mateBadge;
  if(!b||!b.isConnected){b=document.createElement('div');uiRoot().append(b);mateBadge=b;}
  const n=Math.abs(ev.value);
  b.style.cssText='position:fixed;pointer-events:none;z-index:2147483001;left:'+(rect.left+rect.width/2-48)+'px;top:'+(rect.top+6)+'px;width:96px;text-align:center;padding:3px 8px;border-radius:12px;background:'+(ev.value>0?'rgba(255,209,92,0.95)':'rgba(255,75,75,0.95)')+';color:#111;font:900 11px/1.2 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.45);letter-spacing:0.3px;';
  b.textContent='MATE EN '+n;
 }
 function sparkBrilliant(rect,sq,point,flipped){
  if(!sq)return;
  const pt=point(sq,flipped),sz=rect.width/8;
  const el=document.createElement('div');
  el.style.cssText='position:fixed;pointer-events:none;z-index:2147483002;left:'+(rect.left+(pt[0]/8)*rect.width-sz/2)+'px;top:'+(rect.top+(pt[1]/8)*rect.height-sz/2)+'px;width:'+sz+'px;height:'+sz+'px;border-radius:50%;border:3px solid #1baca6;box-shadow:0 0 16px #1baca6;transform:scale(0.6);opacity:1;transition:transform .55s ease-out,opacity .55s ease-out;';
  uiRoot().append(el);
  requestAnimationFrame(()=>{el.style.transform='scale(1.35)';el.style.opacity='0';});
  setTimeout(()=>el.remove(),600);
 }
 function drawTacRing(rect,sq,point,flipped,show){
  if(!show||!sq){tacRing?.remove();tacRing=null;return;}
  let r=tacRing;
  if(!r||!r.isConnected){r=document.createElement('div');uiRoot().append(r);tacRing=r;}
  const pt=point(sq,flipped),sz=rect.width/8;
  r.style.cssText='position:fixed;pointer-events:none;z-index:2147482999;left:'+(rect.left+(pt[0]/8)*rect.width-sz/2)+'px;top:'+(rect.top+(pt[1]/8)*rect.height-sz/2)+'px;width:'+sz+'px;height:'+sz+'px;box-sizing:border-box;border:2px solid rgba(255,209,92,0.85);border-radius:4px;box-shadow:inset 0 0 8px rgba(255,209,92,0.45);';
 }
 function detectOpening(hist){
  if(!Array.isArray(hist)||!hist.length)return '';
  const line=hist.slice(0,8).join(' ');
  for(const [p,name] of OPENINGS)if(line.startsWith(p))return name;
  return '';
 }
 function drawOpenBadge(rect,name){
  if(!name){openBadge?.remove();openBadge=null;return;}
  let b=openBadge;
  if(!b||!b.isConnected){b=document.createElement('div');uiRoot().append(b);openBadge=b;}
  b.style.cssText='position:fixed;pointer-events:none;z-index:2147483000;left:'+(rect.left+4)+'px;top:'+(rect.bottom-22)+'px;padding:2px 6px;border-radius:4px;background:rgba(16,32,31,0.85);color:#8be3d8;border:1px solid rgba(139,227,216,0.35);font:bold 10px/1.2 system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,0.4);max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  b.textContent=name;
 }
 function lowClock(){
  const el=document.querySelector('.clock-bottom .clock-time-monospace, .rclock-bottom .time');
  if(!el)return false;
  const parts=el.textContent.trim().split(':').map(Number);
  if(parts.some(Number.isNaN))return false;
  const sec=parts.length===2?parts[0]*60+parts[1]:parts.length===3?parts[0]*3600+parts[1]*60+parts[2]:parts[0];
  return sec>0&&sec<15;
 }
 function drawEloBadge(rect,val){
  let badge=eloBadge;
  if(!badge||!badge.isConnected){
   badge=document.createElement('div');
   uiRoot().append(badge);
   eloBadge=badge;
  }
  badge.style.cssText='position:fixed;pointer-events:none;z-index:2147483000;left:'+(rect.right-66)+'px;top:'+(rect.top+4)+'px;padding:2px 6px;border-radius:4px;background:rgba(16,32,31,0.85);color:#ffd15c;border:1px solid rgba(255,209,92,0.4);font:bold 10px/1.2 system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,0.4);';
  badge.textContent='Elo: '+(val>0?val:'Máx');
 }
 function playMove(board,move,point,flipped){
  const rect=board.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const p1=point(move.slice(0,2),flipped),p2=point(move.slice(2,4),flipped);
  const j=()=>((Math.random()-0.5)*0.36)*(rect.width/8);
  const x1=rect.left+(p1[0]/8)*rect.width+j(),y1=rect.top+(p1[1]/8)*rect.height+j();
  const x2=rect.left+(p2[0]/8)*rect.width+j(),y2=rect.top+(p2[1]/8)*rect.height+j();
  const el1=document.elementFromPoint(x1,y1)||board,el2=document.elementFromPoint(x2,y2)||board;
  const opts=(x,y)=>({bubbles:true,cancelable:true,view:window,clientX:x,clientY:y,button:0,buttons:1});
  el1.dispatchEvent(new PointerEvent('pointerdown',opts(x1,y1)));
  el1.dispatchEvent(new MouseEvent('mousedown',opts(x1,y1)));
  const cx=(x1+x2)/2+(Math.random()-0.5)*18,cy=(y1+y2)/2+(Math.random()-0.5)*18;
  const step1=12+Math.floor(Math.random()*12),step2=step1+12+Math.floor(Math.random()*14),step3=step2+15+Math.floor(Math.random()*25);
  setTimeout(()=>{
   const m1=document.elementFromPoint(cx,cy)||board;
   m1.dispatchEvent(new PointerEvent('pointermove',opts(cx,cy)));
   m1.dispatchEvent(new MouseEvent('mousemove',opts(cx,cy)));
  },step1);
  setTimeout(()=>{
   el2.dispatchEvent(new PointerEvent('pointermove',opts(x2,y2)));
   el2.dispatchEvent(new MouseEvent('mousemove',opts(x2,y2)));
  },step2);
  setTimeout(()=>{
   el2.dispatchEvent(new PointerEvent('pointerup',{...opts(x2,y2),buttons:0}));
   el2.dispatchEvent(new MouseEvent('mouseup',{...opts(x2,y2),buttons:0}));
   el2.dispatchEvent(new MouseEvent('click',{...opts(x2,y2),buttons:0}));
   if(move.length===5){
    const p=move[4],names={q:'queen',r:'rook',b:'bishop',n:'knight'};
    setTimeout(()=>{
     const sel='.promotion-piece.w'+p+', .promotion-piece.b'+p+', .promotion-choice square piece.'+names[p];
     document.querySelector(sel)?.click();
    },70);
   }
  },step3);
 }
 function draw(board,moves,point,flipped,isThreat=false,brilliants=[]){
  const rect=board.getBoundingClientRect();
  if(!rect.width||!rect.height||Math.abs(rect.width-rect.height)>3){clear();return;}
  const pal=THEMES[theme]||THEMES.gold;
  const key=[moves.join(','),flipped,rect.x,rect.y,rect.width,rect.height,theme,isThreat,brilliants.map(b=>b?.reason||'').join(','),showPv?lastPv.join(','):''].join('|');
  if(arrow?.isConnected&&drawnKey===key)return;
  clear();drawnKey=key;
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 8 8');svg.setAttribute('aria-hidden','true');
  svg.style.cssText='position:fixed;pointer-events:none;z-index:2147483000;inset:auto;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.45));opacity:0;transition:opacity .12s ease-out;';
  const widths=[.155,.121,.100,.083,.069],heads=[.212,.175,.153,.137,.124],lengths=[.34,.29,.26,.235,.215];
  const shapes=moves.map(move=>{
   const a=point(move.slice(0,2),flipped),b=point(move.slice(2,4),flipped),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   return {a,b,x:dx/len,y:dy/len,len};
  });
  const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const format=pair=>pair.map(x=>x.toFixed(3)).join(' ');
  for(let i=moves.length-1;i>=0;i--){
   const {a,b,x,y,len}=shapes[i];if(!len)continue;
   const collide=shapes.slice(0,i).filter(p=>(equal(p.a,a)||equal(p.b,b))&&Math.abs(p.x*y-p.y*x)<.01&&p.x*x+p.y*y>.99).length;
   const lane=collide===0?0:([0,.23,-.23,.34,-.34][collide]??0);
   const width=widths[i],head=heads[i],neck=len-.115-lengths[i],tip=len-.115;
   const at=(s,t)=>[a[0]+x*s-y*(t+lane),a[1]+y*s+x*(t+lane)];
   const tail=.21,half=width/2;
   const path=document.createElementNS(ns,'path');
   path.setAttribute('d','M '+format(at(tail,-half))+' L '+format(at(neck,-half))+' L '+format(at(neck,-head))+' L '+format(at(tip,0))+' L '+format(at(neck,head))+' L '+format(at(neck,half))+' L '+format(at(tail,half))+' Q '+format(at(tail-half*1.6,0))+' '+format(at(tail,-half))+' Z');
   path.setAttribute('fill',isThreat?'#ff5c5c':i===0?pal[0]:pal[1]);
   path.setAttribute('stroke','#10201f');path.setAttribute('stroke-width',i===0?'.052':'.038');path.setAttribute('stroke-linejoin','round');path.setAttribute('paint-order','stroke fill');
   const g=document.createElementNS(ns,'g');
   g.setAttribute('opacity',String([1,.93,.86,.79,.72][i]));g.append(path);
   if(brilliants[i]&&!isThreat){
    const c=document.createElementNS(ns,'circle');c.setAttribute('cx',b[0].toFixed(3));c.setAttribute('cy',b[1].toFixed(3));c.setAttribute('r','.22');c.setAttribute('fill','#1baca6');c.setAttribute('stroke','#fff');c.setAttribute('stroke-width','.035');
    const t=document.createElementNS(ns,'text');t.setAttribute('x',b[0].toFixed(3));t.setAttribute('y',(b[1]+.085).toFixed(3));t.setAttribute('text-anchor','middle');t.setAttribute('fill','#fff');t.setAttribute('font-size','.24');t.setAttribute('font-weight','bold');t.setAttribute('font-family','system-ui,sans-serif');t.textContent='!!';
    const label=document.createElementNS(ns,'title');label.textContent=brilliants[i].reason+': '+brilliants[i].line.join(' ');g.append(label,c,t);
   }
   svg.append(g);
  }
  if(showPv&&lastPv.length>1&&!isThreat){
   lastPv.slice(1,4).forEach((m,idx)=>{
    const pa=point(m.slice(0,2),flipped),pb=point(m.slice(2,4),flipped),col=idx%2===0?'#ff6b6b':pal[0];
    const l=document.createElementNS(ns,'line');
    l.setAttribute('x1',pa[0].toFixed(3));l.setAttribute('y1',pa[1].toFixed(3));l.setAttribute('x2',pb[0].toFixed(3));l.setAttribute('y2',pb[1].toFixed(3));
    l.setAttribute('stroke',col);l.setAttribute('stroke-width','.09');l.setAttribute('stroke-dasharray','.15 .11');l.setAttribute('stroke-linecap','round');l.setAttribute('opacity','0.92');
    const dot=document.createElementNS(ns,'circle');
    dot.setAttribute('cx',pb[0].toFixed(3));dot.setAttribute('cy',pb[1].toFixed(3));dot.setAttribute('r','.12');dot.setAttribute('fill',col);dot.setAttribute('opacity','0.92');
    svg.append(l,dot);
   });
  }
  uiRoot().append(svg);arrow=svg;
  requestAnimationFrame(()=>{if(svg.isConnected)svg.style.opacity='1';});
  drawEval(rect,lastEval,flipped);
  drawEloBadge(rect,elo);
  drawOpenBadge(rect,lastOpen);
  drawMateBadge(rect,lastEval);
 }
 async function tick(){
  if(!enabled||!allowed()||document.hidden){if(!allowed()){enabled=false;previous=null;}reset();return;}
  let mod;
  try {mod=await entry;}catch{reset();status='No se pudo cargar el lector.';return;}
  if(!enabled||!allowed()||document.hidden)return;
  const mode=currentMode();
  if(/crazyhouse|3check|three-check|kingofthehill|king-of-the-hill|antichess|atomic|horde|racingkings|bughouse|fog-of-war|4-player/i.test(location.href)||document.querySelector('[data-variant="crazyhouse"],[data-variant="threeCheck"],[data-variant="kingOfTheHill"],[data-variant="antichess"],[data-variant="atomic"],[data-variant="horde"],[data-variant="racingKings"]')){
   reset();hideEval();status='Variante no compatible (solo Estándar y 960).';return;
  }
  const snapshot=mod.spot(mode);
  if(!snapshot){previous=null;reset();status=mode==='loopback-practice'&&location.pathname==='/sala.html'?'Esperando la autorización de ambos jugadores.':'Esperando un tablero compatible.';return;}
  if(snapshot.history?.length===0&&previous?.history?.().length>1){previous=null;lastAutoFen='';}
  const {board,flipped,placement:fenBoard}=snapshot;
  const g=mod.position(snapshot,previous);
  if(!g){reset();status='No pude verificar la posición del tablero.';return;}
  previous=g;
  if(g.isGameOver()){reset();status='No hay jugadas en esta posición.';return;}
  const myTurn=g.turn()===(flipped?'b':'w');
  if(((currentMode()==='chess-bots'||onlyMyTurn)&&!myTurn&&!threat)||(snapshot.turnOwner&&snapshot.turnOwner!==g.turn())){reset();status='Esperando tu turno.';return;}
  const fen=g.fen(),tag=fen+'|'+flipped+'|'+limit+'|'+elo+'|'+style;
  lastOpen=detectOpening(snapshot.history?.length?snapshot.history:g.history());
  if(current===tag){
   if(last.length){draw(board,last,mod.point,flipped,!myTurn&&threat,lastBrilliants);drawRadar(board.getBoundingClientRect(),g,mod.point,flipped);}
   return;
  }
  if(Date.now()<retryAt)return;
  reset();current=tag;const job=seq;status='Calculando con Stockfish…';
  try{
   const verboseMoves=g.moves({verbose:true});
   const legalMoves=verboseMoves.map(m=>m.from+m.to+(m.promotion??''));
   const count=Math.min(limit,legalMoves.length);
   const is960=/chess960|960/i.test(location.href)||!!document.querySelector('[data-variant="chess960"], .variant-chess960');
   const bm=myTurn&&!is960?bookMove(g.history(),verboseMoves):null;
   const cacheKey=fen+'|'+count+'|'+elo+'|'+style+'|'+(is960?1:0);
   const result=bm?{moves:[bm],eval:lastEval}:(ponderCache.get(cacheKey)||await chrome.runtime.sendMessage({type:'bot-search',fen,count,elo,style,chess960:is960}));
   if(!bm&&result&&!result.error){if(ponderCache.size>40)ponderCache.clear();ponderCache.set(cacheKey,result);}
   if(job!==seq||!enabled||!allowed()||document.hidden)return;
   const latest=mod.spot(currentMode()); if(latest?.board!==board||latest.placement!==fenBoard||latest.flipped!==flipped||latest.exact&&latest.exact.fen()!==fen){reset();return;}
   if(result?.error){status=result.error;retryAt=Date.now()+2500;reset();return;}
   const legal=new Set(legalMoves),seen=new Set();
   const moves=(Array.isArray(result?.moves)?result.moves:[]).filter(m=>{
    if(!legal.has(m)||seen.has(m.slice(0,4)))return false;
    seen.add(m.slice(0,4));return true;
   }).slice(0,limit);
   if(!moves.length){status='Sin sugerencia verificable.';return;}
   const isThreat=!myTurn&&threat;
   last=moves;
   lastPv=Array.isArray(result?.pv)?result.pv:[];
   lastEval=result?.eval?{type:result.eval.type,value:g.turn()==='b'?-result.eval.value:result.eval.value}:null;
   const info=explainMove(verboseMoves,moves[0]);
   const brilliants=[];
   lastBrilliants=brilliants;
   draw(board,moves,mod.point,flipped,isThreat,brilliants);
   drawTacRing(board.getBoundingClientRect(),moves[0].slice(2,4),mod.point,flipped,info.tactic);
   status=isThreat?'Amenaza del rival.':(brilliants[0]?'!! Brillante · ':bm?'Libro: '+book+' · ':info.tag?info.tag+' · ':'')+(moves.length===1?'1 flecha activa.':moves.length+' flechas activas.');
   if(!bm&&!isThreat&&['chess-bots','chess-analysis','lichess-analysis','loopback-practice'].includes(mode)){
    const key=fen+'|'+moves[0];
    const pending=brilliantCache.has(key)?Promise.resolve(brilliantCache.get(key)):chrome.runtime.sendMessage({type:'bot-brilliance',fen,move:moves[0]}).then(r=>{
     if(!r||r.skipped||r.error)return null;
     if(brilliantCache.size>=80)brilliantCache.clear();
     brilliantCache.set(key,r.result??null);return r.result;
    });
    pending.then(b=>{
     if(!b||job!==seq||!enabled||currentMode()!==mode||document.hidden)return;
     const now=mod.spot(mode);
     if(now?.board!==board||now.flipped!==flipped||mod.position(now,previous)?.fen()!==fen)return;
     brilliants[0]=b;
     draw(board,moves,mod.point,flipped,false,brilliants);
     status='!! '+b.reason+': '+b.line.join(' ');
    }).catch(()=>{});
   }
   if(automove&&myTurn&&(lastAutoFen!==fen||Date.now()-lastAutoAt>750)){
    lastAutoFen=fen;lastAutoAt=Date.now();
    clearTimeout(autoTimer);
    let ms=autoDelay==='human'?(lastOpen||g.history().length<6?250+Math.floor(Math.random()*400):450+Math.floor(Math.random()*850)+(Math.random()<0.12?1500+Math.floor(Math.random()*1500):0)):Math.max(0,Number(autoDelay)||0);
    if(lowClock())ms=Math.min(ms,80);
    let chosen=moves[0];
    if(elo>0&&elo<=1200&&moves.length>1&&Math.random()<0.22)chosen=moves[elo<=800&&moves.length>2&&Math.random()<0.4?2:1];
    autoTimer=setTimeout(()=>{if(enabled&&automove&&current.startsWith(fen)){playMove(board,chosen,mod.point,flipped);if(brilliants[0])sparkBrilliant(board.getBoundingClientRect(),chosen.slice(2,4),mod.point,flipped);}},ms);
   }
  }catch{if(job===seq){status='No pude comunicarme con Stockfish.';retryAt=Date.now()+2500;reset();}}
 }
 chrome.runtime.onMessage.addListener((m,s,reply)=>{
  if(s.id!==chrome.runtime.id||m?.type!=='panel')return;
  if(!allowed()){enabled=false;previous=null;reset();reply({enabled:false,denied:true,status:'Bloqueado fuera del modo contra bots.'});return;}
  if(Number.isInteger(m.limit)&&m.limit>=1&&m.limit<=5&&m.limit!==limit){limit=m.limit;reset();if(enabled)tick();}
  if(Number.isInteger(m.elo)&&m.elo>=0&&m.elo!==elo){elo=m.elo;reset();if(enabled)tick();}
  if(Number.isInteger(m.style)&&m.style!==style){style=m.style;reset();if(enabled)tick();}
  if(typeof m.book==='string'&&m.book!==book){book=m.book;reset();if(enabled)tick();}
  if(typeof m.theme==='string'&&m.theme!==theme){theme=m.theme;drawnKey='';if(enabled&&last.length)tick();}
  if(m.autoDelay!==undefined)autoDelay=String(m.autoDelay);
  if(typeof m.onlyMyTurn==='boolean'&&m.onlyMyTurn!==onlyMyTurn){onlyMyTurn=m.onlyMyTurn;reset();if(enabled)tick();}
  if(typeof m.threat==='boolean'&&m.threat!==threat){threat=m.threat;reset();if(enabled)tick();}
  if(typeof m.automove==='boolean'&&m.automove!==automove){
   automove=m.automove;
   clearTimeout(autoTimer);autoTimer=null;
   if(!automove){lastAutoFen='';}
   else if(enabled&&last.length&&current){lastAutoFen='';reset();tick();}
  } if(typeof m.enabled==='boolean'){
   enabled=m.enabled;
   if(!enabled){reset();hideEval();previous=null;status='Flechas apagadas.';}
   else{status='Buscando el tablero…';retryAt=0;tick();}
  }
  reply({enabled,status});
 });
 const obs=new MutationObserver(changes=>{
  if(!enabled)return;
  if(!allowed()){enabled=false;reset();previous=null;return;}
  const snapshot=loaded?.spot(currentMode()),b=snapshot?.board; if(!snapshot&&current)reset(); if(b&&changes.some(c=>b.contains(c.target))){if(current&&snapshot.placement!==current.split(' ')[0])reset();clearTimeout(timer);timer=setTimeout(tick,15);}
 });
 obs.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','flipped','style','data-sf-fen','data-sf-orientation','data-sf-assistance','data-sf-turn-owner']});
 setInterval(()=>{if(enabled)tick();},115);
 window.addEventListener('keydown',e=>{
  if(!e.altKey||e.ctrlKey||e.metaKey||!allowed())return;
  const k=e.key.toLowerCase();
  if(k==='s'){e.preventDefault();enabled=!enabled;if(!enabled){reset();hideEval();previous=null;status='Flechas apagadas.';}else{status='Buscando el tablero…';retryAt=0;tick();}}
  if(k==='a'){e.preventDefault();automove=!automove;clearTimeout(autoTimer);autoTimer=null;if(!automove)lastAutoFen='';else if(enabled&&last.length&&current){lastAutoFen='';reset();tick();}}
  if(k==='v'){e.preventDefault();showPv=!showPv;drawnKey='';if(enabled&&last.length)tick();}
 });
 window.addEventListener('pagehide',()=>{enabled=false;reset();hideEval();previous=null;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();hideEval();}else if(enabled)tick();});
})();