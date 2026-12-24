import test from 'node:test';
import assert from 'node:assert/strict';
import {start,syncGame,placement,point} from './board.mjs';
test('legal SAN history keeps castling rights and en passant state',()=>{
 const g=start(); const sans=['e4','a6','e5','d5','exd6','Nf6','Nf3','e6','Be2','Be7','O-O'];
 for(const san of sans)g.move(san);
 assert.equal(syncGame(placement(g),sans,null).fen(),g.fen());
 assert.equal(syncGame(placement(g),[],null),null);
});
test('single legal transition and arrow orientation',()=>{
 const g=start(),newG=start(); newG.move('e4');
 assert.equal(syncGame(placement(newG),[],g).fen(),newG.fen());
 assert.deepEqual(point('a1',false),[.5,7.5]);
 assert.deepEqual(point('a1',true),[7.5,.5]);
});