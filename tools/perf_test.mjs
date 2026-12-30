// Tests the player's graphics rules using a controlled animation clock, without a GPU.
import assert from 'node:assert/strict';
import {perf} from '../game/perf.js';
let next,now=0,touch=false;
globalThis.requestAnimationFrame=f=>{next=f};
globalThis.performance={now:()=>now};
globalThis.matchMedia=()=>({matches:touch});
globalThis.document={hidden:false,getElementById:()=>({hidden:true})};
function game(name='NVIDIA GeForce'){
 now=0;const changes=[],messages=[];let quality;
 const G={busy:false,R:{shadowMap:{},getContext:()=>({RENDERER:1,getExtension:()=>null,getParameter:()=>name})},scene:{},ctx:{say:s=>messages.push(s)},setQ:q=>{quality=q;changes.push({at:now,q})},set sharp(v){}};
 const control=perf(G);
 return{G,control,changes,messages,get quality(){return quality},run(seconds,fps=20){const end=now+seconds*1000;while(now<end){now=Math.min(end,now+1000/fps);next(now)}}};
}
let g=game();g.run(4.9);assert.equal(g.quality,0,'Keep High before five slow seconds');g.run(.3);assert.equal(g.quality,1,'Lower High to Medium after five slow seconds');assert.equal(g.messages.length,1);g.run(5.2);assert.equal(g.quality,2,'Lower one further quality step after five more slow seconds');
g=game();g.run(12,30);assert.equal(g.quality,0,'30 FPS must not trigger the under-25 rule');
g=game();g.run(4);g.run(1,60);g.run(4);assert.equal(g.quality,0,'A recovery breaks the slow streak');
g=game();g.run(2);g.control.set(0);g.run(20,10);assert.equal(g.quality,0,'Manual High always wins');assert.equal(g.messages.length,0);
g=game();g.run(4);g.G.busy=true;g.run(2);g.G.busy=false;g.run(4);assert.equal(g.quality,0,'Loading time does not count as sustained slow play');
g=game();g.control.stop();g.run(20,10);assert.equal(g.quality,0,'Benchmark stop disables automatic changes');
touch=true;g=game('Adreno 610');assert.equal(g.quality,2,'A weak phone starts on Low');g.control.set(0);g.run(20,10);assert.equal(g.quality,0,'A phone can still choose High');touch=false;
console.log('PASS: five-second slow rule, one quality step, recovery, manual choice, loading, benchmark and phone defaults.');
