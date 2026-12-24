importScripts('scope.js');
chrome.sidePanel?.setPanelBehavior?.({openPanelOnActionClick:true}).catch(()=>{});
let creating;
async function ready(){
 const url=chrome.runtime.getURL('engine.html');
 if((await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[url]})).length)return;
 if(!creating)creating=chrome.offscreen.createDocument({url:'engine.html',reasons:['WORKERS'],justification:'Ejecutar Stockfish WASM para la práctica contra bots.'}).finally(()=>creating=null);
 await creating;
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(!['bot-search','bot-brilliance'].includes(m?.type))return;
 if(s.frameId!==0||!s.tab?.id||!globalThis.sfScope(s.url)||typeof m.fen!=='string'||m.fen.length>110){reply({error:'Modo no permitido'});return;}
 const verify=m.type==='bot-brilliance';
 if(verify&&(!['chess-bots','chess-analysis','lichess-analysis','loopback-practice'].includes(globalThis.sfScope(s.url))||typeof m.move!=='string'||! /^[a-h][1-8][a-h][1-8][nbrq]?$/.test(m.move))){reply({result:null});return;}
 (async()=>{await ready();return chrome.runtime.sendMessage(verify?{type:'engine-brilliance',fen:m.fen,move:m.move}:{type:'engine-search',fen:m.fen,count:m.count,elo:m.elo,style:m.style});})()
 .then(reply,e=>reply({error:e.message||'No se pudo iniciar Stockfish'}));return true;
});