import test from 'node:test';
import assert from 'node:assert/strict';
import './scope.js';

const scope=globalThis.sfScope;

test('recognizes supported Chess.com and Lichess board routes including gameId and online boards',()=>{
 assert.equal(scope('https://www.chess.com/play/computer'),'chess-bots');
 assert.equal(scope('https://www.chess.com/analysis'),'chess-analysis');
 assert.equal(scope('https://www.chess.com/analysis?gameId=123'),'chess-analysis');
 assert.equal(scope('https://www.chess.com/game/live/123'),'chess-online');
 assert.equal(scope('https://www.chess.com/play/online'),'chess-online');
 assert.equal(scope('https://chess.com/analysis'),'chess-analysis');
 assert.equal(scope('https://lichess.org/analysis/standard#12'),'lichess-analysis');
 assert.equal(scope('https://lichess.org/analysis/chess960'),'lichess-analysis');
 assert.equal(scope('https://lichess.org/abcdefghijkl'),'lichess-online');
 for(const url of ['https://lichess.org.evil.example/analysis','https://example.com/practice','https://user:pass@www.chess.com/analysis']){
  assert.equal(scope(url),null,url);
 }
});

test('recognizes loopback only; the local board adapter then requires explicit opt-in',()=>{
 assert.equal(scope('http://127.0.0.1:8721/practica.html'),'loopback-practice');
 assert.equal(scope('http://localhost:8721/practica.html'),'loopback-practice');
 for(const url of ['file:///a/practica.html','http://localhost.example','http://192.168.1.1:8721/practica.html']){
  assert.equal(scope(url),null,url);
 }
});
