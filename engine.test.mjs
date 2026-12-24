import test from 'node:test';
import assert from 'node:assert/strict';

const skillForElo=e=>e<=600?0:e<=800?2:e<=1000?4:e<=1200?7:10;
const depthForElo=e=>e<=600?2:e<=800?3:e<=1000?4:e<=1200?6:0;

test('Elo mapping scales skill and depth for lower ratings',()=>{
 assert.equal(skillForElo(600),0);
 assert.equal(depthForElo(600),2);
 assert.equal(skillForElo(1000),4);
 assert.equal(depthForElo(1000),4);
 assert.equal(skillForElo(1200),7);
 assert.equal(depthForElo(1200),6);
 assert.equal(depthForElo(1500),0);
});
