// Table tennis against a friend over net/room.js. Each player is side 1 in his own copy of the table and sees the friend on the far side.
// Every flight of the ball is worked out from the same start numbers on both computers, so only strokes travel, not the ball:
//  - your own stroke counts at once on your screen and is sent with its step number in the flight;
//  - the maker of the room (host) goes back to that step, checks that the ball could really be hit there and then, and works out the same stroke;
//  - a ball that flies to the friend is drawn a little slower, so that it reaches his bat when his answer can be here.
// Only the host gives points. The guest shows what the host says.
import {num} from '../net/room.js';
import {STEP,LEVELS,clamp} from './tt_engine.js';
import {V} from './tt_body.js';
const SX=1.525/8,FAST=26,WHY=['net','out','twice','missed','serve'],B=['x','y','z','vx','vy','vz','sx','ts'],LIM=[9,9,14,70,70,70,1,1],GRACE=.25;
const pack=b=>B.map(k=>b[k]),unpack=a=>{const o={};B.forEach((k,i)=>o[k]=num(a?.[i],-LIM[i],LIM[i]));return o},near=(b,a)=>B.every((k,i)=>Math.abs(b[k]-a[k])<.02*LIM[i]);
export class Duel{
  // o: help (HELP.friend), onnew(), onagain(), onaway(on)
  constructor(room,r,o){Object.assign(this,{room,r,o,no:0,seed:0,t:0,off:V(),pend:null,gave:-1,tossX:null,srv:null,slow:1,sent:0,mine:false,his:false,away:false,next:0,got:null,pull:0,pp:V(),shown:V(),stats:{jump:[],refused:[],fixed:0,ok:0,late:0}});this.host=room.host;
    this.offs=Object.entries({new:d=>this.isNew(d),ready:()=>this.host&&this.fresh(),toss:d=>{if(this.now(d))this.tossX=num(d.x,-.7,.7)},srv:d=>{if(this.now(d))this.srv=d},hit:d=>this.hisHit(d),miss:d=>{if(this.host&&this.now(d)&&d.i===this.S.rallyHits){this.gave=d.i;if(this.pend)this.pend.at=0}},pt:d=>this.told(d),fix:d=>this.fix(d),again:()=>{this.his=true;this.both()},away:d=>{this.away=d?.on===true;o.onaway?.(this.away)},s:d=>this.pose(d)}).map(([t,f])=>room.on('tt.'+t,f));
    this.vis=()=>this.say('away',{on:document.hidden});document.addEventListener('visibilitychange',this.vis);r.duel=this;if(!this.host)this.say('ready',{})}
  get S(){return this.r.m.state}
  get g(){const s=this.S.scores;return this.no*1000+s[0]+s[1]}
  now(d){return !!this.no&&d&&typeof d==='object'&&d.g===this.g}
  say(t,d){this.room.send('tt.'+t,d)}
  end(){for(const f of this.offs)f();document.removeEventListener('visibilitychange',this.vis);this.r.duel=null}
  // ---------- a new match
  fresh(){if(this.no&&!(this.mine&&this.his)&&this.S.phase!=='over'&&this.S.scores.some(q=>q))return;this.first=this.no?3-this.first:1+(Math.random()*2|0);this.seed=Math.random()*1e9|0;this.no++;this.say('new',{no:this.no,seed:this.seed,first:this.first});this.go(this.first)}
  isNew(d){if(this.host)return;const f=d?.first===1?1:2;this.no=num(d?.no,1,1e5,1)|0;this.seed=num(d?.seed,0,1e9)|0;this.go(3-f)}
  go(first){this.mine=this.his=false;this.pend=this.tossX=this.srv=null;this.gave=-1;this.off.set(0,0,0);this.r.newMatch(first);this.r.ls=0;this.r.srv=[0,0];this.o.onnew?.()}
  again(){if(this.mine)return;this.mine=true;this.say('again',{});this.both()}
  both(){if(this.mine&&this.his&&this.host)this.fresh();else this.o.onagain?.()}
  seedFor(hits){this.r.m.seed(this.seed+this.g*131+hits*7919)}
  // ---------- what I do
  toss(x){this.say('toss',{g:this.g,x})}
  serve(a){const m=this.r.m;m.serve(a);m.mark();this.flown();this.say('srv',{g:this.g,a,b:pack(this.S.ball)})}
  // called inside my own stroke, before the ball changes
  own(w,x){this.w={g:this.g,i:this.S.rallyHits,n:this.S.n-this.S.f0,x,w};this.seedFor(this.S.rallyHits);return w}
  hit(){this.r.m.mark();this.flown();this.say('hit',{...this.w,b:pack(this.S.ball)})}
  // a ball leaves to the friend: how long will it need, and how much slower do I draw it
  flown(){const c=this.r.m.cross(7.6),D=Math.max(.25,(c?.t||.6)/this.r.k),w=clamp(this.room.ping/1000,0,.9)+.012;this.slow=clamp(D/(D+w),.45,1);this.sent=performance.now();this.gave=-1;this.pend=null}
  rate(){return this.S.lastHitter===1?this.slow:1}
  // ---------- what the friend does
  // the ball changes its way: remember the difference to what is on the screen and let it fade
  jump(f){this.shown.copy(this.r.ball);f();const b=this.S.ball,r=this.r;r.acc=0;r.st='rally';r.world(b.x,b.y,b.z,this.off);this.off.subVectors(this.shown,this.off);const j=this.off.length();this.stats.jump.push(+j.toFixed(3));if(j>1.5)this.off.set(0,0,0);r.ball.copy(this.shown);this.pp.copy(this.shown).sub(this.off);this.pull=.12;this.pend=null}
  soft(ball,dt){if(this.off.lengthSq()<1e-6)return;this.off.multiplyScalar(Math.exp(-dt*14));ball.add(this.off)}
  hisHit(d){const s=this.S,m=this.r.m;if(!this.now(d)||!Number.isInteger(d.i)||s.rallyHits!==d.i||s.lastHitter!==1||!['rally','hold'].includes(this.r.st))return this.host&&d?.g!==undefined&&this.stats.refused.push('too late, point already given');
    const h=this.o.help,q=d.w||{},w={aim:num(q.aim,-1,1),power:num(q.power,0,1),tech:[0,1,2].includes(q.tech)?q.tech:0,targetX:num(q.targetX,-3.6,3.6),spin:num(q.spin,-.6,.6),error:num(q.error,h.err,3,h.err),safe:num(q.safe,0,h.safe)};
    if(!this.host){const b=unpack(d.b);this.jump(()=>m.adopt(b,d.i+1,false));return this.r.sound('bat',.6)}
    // could it be? the time first, then the ball, then the bat
    const n=Number.isInteger(d.n)?d.n:0,el=(performance.now()-this.sent)/1000,fly=n*STEP/this.r.k,ping=this.room.ping/1000;if(el<fly-.06)return this.stats.refused.push('too early');if(el>fly+ping+GRACE+.05)return this.stats.refused.push('too late');
    const x=num(d.x,-9,9,99);if(this.got&&Math.abs(x*SX-this.got[2])>1.1)return this.stats.refused.push('bat was not there');
    this.shown.copy(this.r.ball);const undo=m.rewind(n);if(!undo)return this.stats.refused.push('ball was not there');
    if(Math.abs(-s.ball.x-x)>h.reach*1.3+.4){undo();return this.stats.refused.push('bat too far')}
    this.seedFor(d.i);this.jump(()=>m.friendHit(w));this.stats.ok++;this.r.events(this.r.now);
    const b=unpack(d.b),me={...s.ball};for(const k of['x','z','vx','vz','sx'])me[k]=-me[k];if(!near(b,me)){this.stats.fixed++;this.say('fix',{g:this.g,i:d.i+1,b:pack(s.ball)})}}
  // the host worked out something else for my stroke
  fix(d){const s=this.S;if(this.host||!this.now(d)||s.rallyHits!==d.i||s.lastHitter!==1)return;this.stats.fixed++;const at=s.n-s.f0,b=unpack(d.b);this.jump(()=>{const m=this.r.m;m.adopt(b,d.i,false);s.lastHitter=1;m.mark();for(let i=0;i<at&&s.phase==='rally';i++)m.step()});this.pull=0}
  // his toss has reached the top and his serve is here
  tossed(now){const d=this.srv,r=this.r,m=r.m;if(!d)return;this.srv=null;const a=d.a||{};r.held=null;r.P[1][0].ball=0;r.st='rally';r.acc=0;
    if(this.host)m.friendServe({x:num(a.x,-4,4),y:num(a.y,0,3,1.5),z:num(a.z,6.5,10,8),tx:num(a.tx,-3.1,3.1),depth:num(a.depth,.3,.85,.5),spin:num(a.spin,-.6,.6),ts:num(a.ts,-1,1),pace:num(a.pace,0,1,.5)});else m.adopt(unpack(d.b),0,true);r.sound('bat',.4)}
  // ---------- points
  // my copy of the rally ended
  ended(w,why){if(!this.host){if(w===2&&this.S.lastHitter===2)this.say('miss',{g:this.g,i:this.S.rallyHits});return}
    const his=w===1&&this.S.lastHitter===1&&(why==='twice'||why==='missed'),fly=(this.S.n-this.S.f0)*STEP/this.r.k;this.pend={w,why,at:his&&this.gave!==this.S.rallyHits?this.t+clamp(fly+this.room.ping/1000+GRACE-(performance.now()-this.sent)/1000,.12,1.5):0}}
  settle(){const{w,why}=this.pend,g=this.g,s=this.S;this.pend=null;this.r.m.point(w,why);this.say('pt',{g,w,why,sc:[...s.scores],sv:s.server,over:s.phase==='over'});this.r.events(this.r.now)}
  told(d){if(this.host||!d||d.g!==this.g)return;const w=d.w===1?2:1,a=num(d.sc?.[0],0,99)|0,b=num(d.sc?.[1],0,99)|0;this.r.m.setPoint(w,WHY.includes(d.why)?d.why:'missed',[b,a],d.sv===1?2:1,d.over===true);this.r.events(this.r.now)}
  // ---------- the friend's body and bat
  pose(d){if(!Array.isArray(d)||d.length!==12)return;const q=d.map((v,i)=>num(v,i<5?-4:-1.5,i<5?4:1.5));q[1]=clamp(q[1],-3.6,-1.5);q[0]=clamp(q[0],-1.8,1.8);this.got=q}
  body(dt,now){const r=this.r,p=r.P[1][0],q=this.got;if(!q)return;const k=1-Math.exp(-dt*22);p.max=4;p.go(r.x-q[0],r.y-q[1],-Math.PI/2,now+.12);
    const M=p.manual||={at:V(r.x-q[2],q[3],-r.y-q[4]),d:V(-q[5],q[6],-q[7]),n:V(-q[8],q[9],-q[10]),tw:0},l=(v,x,y,z)=>{v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.z+=(z-v.z)*k};
    l(M.at,r.x-q[2],q[3],-r.y-q[4]);l(M.d,-q[5],q[6],-q[7]);l(M.n,-q[8],q[9],-q[10]);M.tw+=(q[11]-M.tw)*k;if(this.pull>0){M.at.lerp(this.pp,this.pull/.12*.8);this.pull-=dt}if(M.d.lengthSq()<.05)M.d.set(.5,.5,.5);if(M.n.lengthSq()<.05)M.n.set(0,0,1)}
  tick(dt,now){this.t+=dt;const r=this.r;if(!this.no)return;
    if(this.tossX!==null&&(r.st==='wait'||r.st==='talk')&&this.S.phase!=='over'){if(r.st==='talk'){r.m.ready();r.nextServer();r.give();r.ready();r.st='wait'}if(r.server()!==r.human){const x=this.tossX;this.tossX=null;r.toss(now,-x)}else this.tossX=null}
    if(this.pend&&this.t>=this.pend.at&&!(this.away&&this.pend.at))this.settle();
    this.body(dt,now);if((this.next-=dt)<=0){this.next=1/FAST;const a=r.human.a,M=r.human.manual;if(M){const f=v=>Math.round(v*1000)/1000;this.room.fast('tt.s',[a.x-r.x,a.y-r.y,M.at.x-r.x,M.at.y,M.at.z+r.y,M.d.x,M.d.y,M.d.z,M.n.x,M.n.y,M.n.z,M.tw||0].map(f))}}}
}
