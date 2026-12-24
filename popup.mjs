const status=document.querySelector('#status'),on=document.querySelector('#on'),off=document.querySelector('#off'),pin=document.querySelector('#pin'),compactBtn=document.querySelector('#compact'),evalNum=document.querySelector('#evalnum'),select=document.querySelector('#limit'),eloSelect=document.querySelector('#elo'),autoBox=document.querySelector('#automove'),autoDelaySelect=document.querySelector('#autodelay'),myTurnBox=document.querySelector('#myturn'),threatBox=document.querySelector('#threat'),styleSelect=document.querySelector('#style'),bookSelect=document.querySelector('#book'),themeSelect=document.querySelector('#theme'),hunterBox=document.querySelector('#hunter'),radarBox=document.querySelector('#radar'),futureBox=document.querySelector('#future'),customBookInput=document.querySelector('#custombook'),evalChart=document.querySelector('#evalchart');
try{if(localStorage.getItem('arrow-compact')==='1')document.body.classList.add('compact');}catch{}
if(compactBtn)compactBtn.onclick=()=>{const c=document.body.classList.toggle('compact');try{localStorage.setItem('arrow-compact',c?'1':'0');}catch{}};
const evalHistory=[];
function drawChart(ev){
 if(evalNum&&ev){
  evalNum.textContent=ev.type==='mate'?(ev.value>0?'M':'-M')+Math.abs(ev.value):(ev.value>0?'+':'')+(ev.value/100).toFixed(1);
  evalNum.style.color=ev.type==='mate'?'#ffd15c':ev.value>30?'#8be3d8':ev.value<-30?'#ff7b7b':'#f0f4eb';
 }
 if(!evalChart||!ev)return;
 const v=ev.type==='mate'?(ev.value>0?1000:-1000):Math.max(-1000,Math.min(1000,ev.value));
 if(!evalHistory.length||evalHistory[evalHistory.length-1]!==v){evalHistory.push(v);if(evalHistory.length>40)evalHistory.shift();}
 const ctx=evalChart.getContext('2d'),w=evalChart.width,h=evalChart.height;
 ctx.clearRect(0,0,w,h);
 ctx.strokeStyle='rgba(255,255,255,0.15)';ctx.beginPath();ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);ctx.stroke();
 if(evalHistory.length<2)return;
 ctx.strokeStyle='#ffd15c';ctx.lineWidth=1.8;ctx.beginPath();
 evalHistory.forEach((val,i)=>{const x=(i/(evalHistory.length-1))*w,y=h/2-(val/1000)*(h/2-4);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);});
 ctx.stroke();
}
let busy=false,tabId=null,queued=false,autoEnable=false;
try {autoEnable=localStorage.getItem('arrow-enabled')==='1';}catch{}
try {select.value=localStorage.getItem('arrow-limit')||'5';}catch{}
if(!select.value)select.value='5';
try {eloSelect.value=localStorage.getItem('arrow-elo')||'0';}catch{}
if(!eloSelect.value)eloSelect.value='0';
try {if(autoBox)autoBox.checked=localStorage.getItem('arrow-automove')==='1';}catch{}
try {if(autoDelaySelect)autoDelaySelect.value=localStorage.getItem('arrow-autodelay')||'300';}catch{}
try {if(myTurnBox)myTurnBox.checked=localStorage.getItem('arrow-myturn')==='1';}catch{}
try {if(threatBox)threatBox.checked=localStorage.getItem('arrow-threat')==='1';}catch{}
try {if(styleSelect)styleSelect.value=localStorage.getItem('arrow-style')||'0';}catch{}
try {if(bookSelect)bookSelect.value=localStorage.getItem('arrow-book')||'auto';}catch{}
try {if(themeSelect)themeSelect.value=localStorage.getItem('arrow-theme')||'gold';}catch{}
try {if(hunterBox)hunterBox.checked=localStorage.getItem('arrow-hunter')==='1';}catch{}
try {if(radarBox)radarBox.checked=localStorage.getItem('arrow-radar')==='1';}catch{}
try {if(futureBox)futureBox.checked=localStorage.getItem('arrow-future')==='1';}catch{}
try {if(customBookInput)customBookInput.value=localStorage.getItem('arrow-custombook')||'';}catch{}
const allowed=raw=>!!globalThis.sfScope?.(raw);
async function run(enabled,ready=false){
 if(busy){if(ready)queued=true;return;}busy=true;
 try{
   const [t]=await chrome.tabs.query({active:true,currentWindow:true});
   if(!t?.id||!allowed(t.url)){tabId=null;status.textContent='Modo no compatible. Abre un tablero de práctica o análisis admitido.';return;}
   if(tabId!==t.id){
    await chrome.scripting.executeScript({target:{tabId:t.id},files:['scope.js','content.js']});
    tabId=t.id;
   }
   const payload={type:'panel',enabled,limit:Number(select.value),elo:Number(eloSelect.value),automove:!!autoBox?.checked,autoDelay:autoDelaySelect?.value||'300',onlyMyTurn:!!myTurnBox?.checked,threat:!!threatBox?.checked,style:Number(styleSelect?.value||0),book:bookSelect?.value||'auto',theme:themeSelect?.value||'gold',hunter:!!hunterBox?.checked,radar:!!radarBox?.checked,future:!!futureBox?.checked,customBook:customBookInput?.value||''};
   let r;
   try{r=await chrome.tabs.sendMessage(tabId,payload,{frameId:0});}
   catch{
    await chrome.scripting.executeScript({target:{tabId:t.id},files:['scope.js','content.js']});
    r=await chrome.tabs.sendMessage(tabId,payload,{frameId:0});
   }
   if(!r||r.denied)throw new Error();
   if(r.eval)drawChart(r.eval);
   status.textContent=r.status;on.disabled=r.enabled;off.disabled=!r.enabled;select.disabled=false;eloSelect.disabled=false;if(autoBox)autoBox.disabled=false;if(autoDelaySelect)autoDelaySelect.disabled=false;if(myTurnBox)myTurnBox.disabled=false;if(threatBox)threatBox.disabled=false;if(styleSelect)styleSelect.disabled=false;if(bookSelect)bookSelect.disabled=false;if(themeSelect)themeSelect.disabled=false;if(hunterBox)hunterBox.disabled=false;if(radarBox)radarBox.disabled=false;if(futureBox)futureBox.disabled=false;if(customBookInput)customBookInput.disabled=false;
  }catch{tabId=null;status.textContent='No pude acceder al tablero. Recarga la página del tablero y vuelve a abrir el menú.';on.disabled=off.disabled=select.disabled=eloSelect.disabled=true;if(autoBox)autoBox.disabled=true;if(autoDelaySelect)autoDelaySelect.disabled=true;if(myTurnBox)myTurnBox.disabled=true;if(threatBox)threatBox.disabled=true;if(styleSelect)styleSelect.disabled=true;if(bookSelect)bookSelect.disabled=true;if(themeSelect)themeSelect.disabled=true;if(hunterBox)hunterBox.disabled=true;if(radarBox)radarBox.disabled=true;if(futureBox)futureBox.disabled=true;if(customBookInput)customBookInput.disabled=true;}
 finally{busy=false;if(queued){queued=false;run(null);}}
}
on.onclick=()=>{try{localStorage.setItem('arrow-enabled','1');}catch{}run(true);};
off.onclick=()=>{try{localStorage.setItem('arrow-enabled','0');}catch{}run(false);};
if(pin)pin.onclick=async()=>{try{const [t]=await chrome.tabs.query({active:true,currentWindow:true});if(t?.windowId&&chrome.sidePanel?.open){await chrome.sidePanel.open({windowId:t.windowId});window.close();}}catch{}};
select.onchange=()=>{try{localStorage.setItem('arrow-limit',select.value);}catch{}run(null,true);};
eloSelect.onchange=()=>{try{localStorage.setItem('arrow-elo',eloSelect.value);}catch{}run(null,true);};
if(autoBox)autoBox.onchange=()=>{try{localStorage.setItem('arrow-automove',autoBox.checked?'1':'0');}catch{}run(null,true);};
if(autoDelaySelect)autoDelaySelect.onchange=()=>{try{localStorage.setItem('arrow-autodelay',autoDelaySelect.value);}catch{}run(null,true);};
if(myTurnBox)myTurnBox.onchange=()=>{try{localStorage.setItem('arrow-myturn',myTurnBox.checked?'1':'0');}catch{}run(null,true);};
if(threatBox)threatBox.onchange=()=>{try{localStorage.setItem('arrow-threat',threatBox.checked?'1':'0');}catch{}run(null,true);};
if(styleSelect)styleSelect.onchange=()=>{try{localStorage.setItem('arrow-style',styleSelect.value);}catch{}run(null,true);};
if(bookSelect)bookSelect.onchange=()=>{try{localStorage.setItem('arrow-book',bookSelect.value);}catch{}run(null,true);};
if(themeSelect)themeSelect.onchange=()=>{try{localStorage.setItem('arrow-theme',themeSelect.value);}catch{}run(null,true);};
if(hunterBox)hunterBox.onchange=()=>{try{localStorage.setItem('arrow-hunter',hunterBox.checked?'1':'0');}catch{}run(null,true);};
if(radarBox)radarBox.onchange=()=>{try{localStorage.setItem('arrow-radar',radarBox.checked?'1':'0');}catch{}run(null,true);};
if(futureBox)futureBox.onchange=()=>{try{localStorage.setItem('arrow-future',futureBox.checked?'1':'0');}catch{}run(null,true);};
if(customBookInput)customBookInput.onchange=()=>{try{localStorage.setItem('arrow-custombook',customBookInput.value);}catch{}run(null,true);};
run(autoEnable?true:null);setInterval(()=>{if(tabId)run(null);},850);