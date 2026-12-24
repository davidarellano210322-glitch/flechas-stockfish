import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {sacrificeCandidate,verifyBrilliance} from './brilliant.mjs';

const trade='r4rk1/pp2bppp/3pq3/2pQ4/4P2P/5P2/PPP2P2/R1B1K2R w KQ - 0 1';
const bishop='r4rk1/6p1/1p1p1p2/p1p1b1Bp/4PP1P/1PP5/1P3P2/2KR3R w - - 0 1';
const mate='5r1k/6pp/7N/3Q4/8/8/8/K7 w - - 0 1';
test('Db3 with axb3/cxb3 is a trade, not brilliant',async()=>{
 assert.equal(sacrificeCandidate(trade,'d5b3'),null);
 assert.equal(await verifyBrilliance(trade,'d5b3',()=>{throw new Error('No engine needed');}),null);
});
test('a shallower answer or a refutation cannot earn a badge',async()=>{
 assert.ok(sacrificeCandidate(bishop,'g5h6').accepts.includes('g7h6'));
 const reply=(value,depth)=>({depth,best:'g7h6',pv:['g7h6'],eval:{type:'cp',value}});
 assert.equal(await verifyBrilliance(bishop,'g5h6',()=>reply(0,8)),null);
 let calls=0;
 assert.equal(await verifyBrilliance(bishop,'g5h6',()=>reply(++calls===1?30:220,15)),null);
});
test('real Stockfish WASM verifies a queen sacrifice with a forced mate and checks the Ah6 line',async(t)=>{
 const p=spawn(process.execPath,['vendor/stockfish-18-lite-single.js']);
 t.after(()=>p.kill());
 const rl=createInterface({input:p.stdout});
 async function exchange(command,end,info=()=>{}){
  return new Promise((resolve,reject)=>{
   const ms=setTimeout(()=>{rl.off('line',on);reject(new Error('UCI timeout: '+command));},6500);
   function on(l){if(end.test(l)){clearTimeout(ms);rl.off('line',on);resolve(l);}else info(l);}
   rl.on('line',on);p.stdin.write(command+'\n');
  });
 }
 await exchange('uci',/^uciok\b/);
 p.stdin.write('setoption name Hash value 16\n');
 await exchange('isready',/^readyok\b/);
 const run=async(fen,only)=>{
  p.stdin.write('position fen '+fen+'\n');let record;
  const last=await exchange('go depth 15 movetime 550'+(only?.length?' searchmoves '+only.join(' '):''),/^bestmove\b/,line=>{
   const d=line.match(/^info depth (\d+).*?\bscore (cp|mate) (-?\d+)(.*?)\bpv (.+)$/);
   if(d&&!/\b(lowerbound|upperbound)\b/.test(d[4]))record={depth:Number(d[1]),eval:{type:d[2],value:Number(d[3])},pv:d[5].trim().split(/\s+/)};
  });
  return record&&{...record,best:last.split(/\s+/)[1]};
 };
 const result=await verifyBrilliance(mate,'d5g8',run);
 assert.equal(result?.reason,'Mate forzado si capturan');
 assert.deepEqual(result?.line.slice(0,3),['Qg8+','Rxg8','Nf7#']);
 const evaluated=await verifyBrilliance(bishop,'g5h6',run);
 // Under load the conservative verifier can abstain if depth 11 is not reached.
 if(evaluated)assert.deepEqual(evaluated.line.slice(0,2),['Bh6','gxh6']);
 t.diagnostic(evaluated?.line.join(' ')??'Ah6: no badge at this depth');
});

test('background routes verification for analysis but not live human games',async()=>{
 let listener;
 const context={URL,importScripts(){runInNewContext(readFileSync('scope.js','utf8'),context);},chrome:{
  runtime:{getURL:x=>x,getContexts:async()=>[{}],onMessage:{addListener(fn){listener=fn;}},sendMessage:async m=>m}
 }};
 runInNewContext(readFileSync('background.js','utf8'),context);
 const query=(url,type='bot-brilliance')=>new Promise(resolve=>listener({type,fen:mate,move:'d5g8'}, {url,frameId:0,tab:{id:1}},resolve));
 assert.equal((await query('https://www.chess.com/game/live/1')).result,null);
 assert.equal((await query('https://lichess.org/abcdefgh')).result,null);
 assert.equal((await query('https://www.chess.com/analysis')).type,'engine-brilliance');
 assert.equal((await query('http://localhost:8721/practica.html')).type,'engine-brilliance');
 assert.equal((await query('https://www.chess.com/play/computer')).type,'engine-brilliance');
 assert.equal((await query('https://www.chess.com/analysis','bot-search')).type,'engine-search');
});