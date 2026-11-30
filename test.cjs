const assert=require('node:assert/strict');
const {fresh,roll,move}=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/assets/game.js','utf8')+';({fresh,roll,move})');
let s=fresh();roll(s,2);assert.equal(s.turn,1);roll(s,6);assert(move(s,0));assert.equal(s.turn,1);
s=fresh();s.p[0][0]=26;s.p[1][0]=1;roll(s,1);move(s,0);assert.equal(s.p[1][0],-1);
s.p[1]=[55,56,56,56];roll(s,1);move(s,0);assert.equal(s.win,1);assert(!roll(s,6));console.log('Ludo checks passed');