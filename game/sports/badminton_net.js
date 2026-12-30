// Badminton against a friend: the match itself. Pure numbers, no 3D and no network code, so it can be tested on its own.
// Both sides run this. On both, player 0 (near, z > 0) is the person at this screen and player 1 is the friend, so the guest sees the court turned round by half a turn.
// The host alone decides rallies, points and serves. A stroke is sent when the key is pressed, before the shuttle is met. The shot that follows is worked out
// from the same numbers on both sides, so both see the same flight without waiting. The host sends the start values of each flight as well, and they win.
// Delay: everybody meets the shuttle at full speed by his own clock. The shuttle that you have hit away flies a little slower on your own screen (this.sl seconds in all),
// so that the friend's answer is here before the shuttle reaches him.
import {Match,Flight,rng,OFF,DT} from './badminton_sim.js';
const hyp=Math.hypot,clamp=(x,a,b)=>x<a?a:x>b?b:x,ok=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,r3=x=>Math.round(x*1e3)/1e3;
const GRADE={Perfect:.4,Good:.75,Early:1.1,Late:1.1},WHY=['in','net','out'],HELD=1.2,GRACE=.1;
export const EQUAL={help:.45,wide:1.95,ease:.85};// the same help for both
const kinds=(y,z)=>y>1.98?['over']:y>1.02?(z<1.9?['netF','netB']:['fore','back']):['lowF','lowB'];
const SHOTS={over:['smash','clear','drop'],rest:['push','lift','drive','net','drop']};
// place on a path, u seconds after the hit, worked out in the same way on both sides
const place=(F,u,s=1)=>{const q=clamp(u/DT,0,F.n-1.001),i=q|0,f=q-i,a=i*6,P=F.p;return{x:P[a]+(P[a+6]-P[a])*f,y:P[a+1]+(P[a+7]-P[a+1])*f,z:P[a+2]+(P[a+8]-P[a+2])*f}};
// a flight as it is shown here: sl = seconds it has to lose on the way, off = small jump at the start that melts away
function shown(raw,sl,off){const W=Object.create(raw),t0=raw.t0;let ref=raw.T*.6;for(let i=0;i<raw.n;i++){const a=i*6,P=raw.p;if(P[a+2]*P[2]<0&&Math.abs(P[a+2])>.45&&P[a+1]<2.8){ref=clamp(i*DT,.12,raw.T);break}}const D=ref+sl;
  W.raw=raw;W.when=u=>t0+(u<ref?u*D/ref:u+sl);W.phi=t=>{const q=t-t0;return q<=0?t:q<D?t0+q*ref/D:t-sl};W.end=W.when(raw.T);if(raw.net)W.net={...raw.net,t:W.when(raw.net.t)-t0};
  W.stop=1e9;/* never fly past a hit that is already planned */W.at=(t,o)=>{t=Math.min(t,W.stop);raw.at(W.phi(t),o);if(off){const k=1-(t-off.t)/.16;if(k>0){const e=k>=1?1:k*k*(3-2*k);o.x+=off.x*e;o.y+=off.y*e;o.z+=off.z*e}}return o};W.vel=(t,o)=>raw.vel(W.phi(t),o);return W}
export class NetMatch extends Match{
  // send(message) arrives always and in order, fast(message) may get lost, now() = milliseconds
  constructor({host,send,fast,now=()=>performance.now(),seed=Math.random()*1e9|0}){super({teams:[['me'],['me']],human:true,seed});this.net=true;this.host=host;this.out=send;this.quick=fast;this.now=now;this.seed=seed;this.last0=now();this.p[1].me=false;Object.assign(this,EQUAL);
    this.live=false;this.rally=0;this.game=1;this.sl=0;this.Q=[];this.R1=null;this.rtts=[];this.echo=null;this.sent=0;this.hiAt=-1e9;this.cf=null;this.offP=this.offF=false;this.againMe=this.againF=false;this.bad=0;this.server0();this.p.forEach((p,i)=>{p.goal=null;p.x=i?-1.2:.6;p.z=p.s*(i?3:5)})}
  server0(){this.phase='set';this.hold=null}
  get paused(){return this.offP||this.offF}
  // time of this side right now, also between two pictures
  clock(){return this.t+(this.acc||0)+(this.paused?0:Math.min(.5,(this.now()-this.last0)/1000))}
  get rtt(){const a=this.rtts;if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,b.length*.85|0)]}
  update(){const n=this.now(),el=Math.min(.5,Math.max(0,(n-this.last0)/1000));this.last0=n;
    if(!this.live&&n-this.hiAt>700){this.hiAt=n;this.out({k:'hi'})}
    if(!this.live&&this.hello!==undefined&&(this.rtts.length>=8||n-this.hello>1500))this.first();
    this.read();if(this.live&&!this.paused){this.acc=(this.acc||0)+el;while(this.acc>=DT){this.acc-=DT;this.step();if(this.Q.length)this.read()}}
    if(n-this.sent>38){this.sent=n;const p=this.p[0],e=this.echo;this.quick({x:r3(p.x),z:r3(p.z),a:r3(p.vx),b:r3(p.vz),c:Math.round(n),e:e?e.c:-1,h:e?Math.round(n-e.t):0})}}
  // ---- what comes in ----
  gotFast(m){if(!m||typeof m!=='object')return;const n=this.now();if(ok(m.c,0,1e13))this.echo={c:m.c,t:n};if(ok(m.e,0,1e13)&&ok(m.h,0,2000)){const r=(n-m.e-m.h)/1000;if(r>=0&&r<3){this.rtts.push(r);if(this.rtts.length>50)this.rtts.shift()}}
    if(ok(m.x,-6,6)&&ok(m.z,.2,9)&&ok(m.a,-12,12)&&ok(m.b,-12,12))this.R1={x:-m.x,z:-m.z,vx:-m.a,vz:-m.b,t:this.clock()}}
  got(m){if(!m||typeof m!=='object'||this.Q.length>60)return;
    if(m.k==='ps'){this.offF=m.on===true;this.after();return}
    if(m.k==='hi'){if(this.host&&!this.live)this.hello??=this.now();else if(this.host&&this.rally===1&&this.phase==='set'&&!this.p.some(p=>p.stroke))this.sayset();return}
    if(m.k==='ag'){this.againF=true;this.rematch();return}
    this.Q.push({m,t:this.clock(),w:this.now()})}
  read(){while(this.Q.length){const q=this.Q[0];if(this.take(q.m,q)===false&&this.now()-q.w<HELD*1000)return;this.Q.shift()}}
  // false = keep it for a moment
  take(m,q){const H=this.host;
    if(m.k==='set'&&!H)return this.onSet(m);if(!this.live||m.r!==this.rally)return;
    if(m.k==='sw')return this.onSwing(m,q);if(m.k==='wf')return this.onWhiff();if(H)return;
    if(m.k==='hit')return this.onHit(m);
    if(m.k==='pt'){const F=this.fl;if(F&&this.t<F.end&&!this.paused&&this.now()-q.w<450)return false;this.onPoint(m)}}
  // ---- start, pause, rematch ----
  first(){this.live=true;this.serving=this.R()<.5?0:1;this.begin(true)}
  begin(now){if(!this.net)return super.begin(now);this.rally++;this.sl=clamp(this.rtt-.05,0,.42);this.lay(now);this.sayset(now)}
  sayset(now){this.out({k:'set',r:this.rally,g:this.game,a:this.score[0],b:this.score[1],v:this.serving,l:this.sl,s:this.seed,n:now?1:0})}
  lay(now){const f=this.p[1],x=f.x,z=f.z;f.me=true;super.begin(now);f.me=false;this.spot1=f.goal;f.goal=null;if(!now||this.R1){f.x=x;f.z=z}for(const p of this.p)p.high=false;this.waiting=false;this.rt=0;this.cf=null}
  onSet(m){if(!ok(m.r,1,1e6)||!ok(m.a,0,99)||!ok(m.b,0,99)||m.v!==0&&m.v!==1||!ok(m.l,0,.5)||!ok(m.s,0,2**32)||!ok(m.g,1,1e5))return;const fresh=!this.live||m.g!==this.game;this.live=true;this.rally=m.r;this.game=m.g;this.score=[m.b,m.a];this.serving=1-m.v;this.sl=m.l;this.seed=m.s;this.over=0;if(fresh)this.againMe=this.againF=false;this.lay(m.n===1);this.emit('set',{fresh})}
  pause(on){if(this.offP===on)return;this.offP=on;this.out({k:'ps',on});this.after()}
  // after a break the rally is played again
  after(){this.last0=this.now();const was=this.wasOff;this.wasOff=this.paused;if(was&&!this.paused&&this.host&&this.live&&this.phase!=='dead')this.begin()}
  again(){if(!this.over||this.againMe)return;this.againMe=true;this.out({k:'ag'});this.rematch()}
  rematch(){if(!this.host||!this.againMe||!this.againF||!this.over)return;this.againMe=this.againF=false;this.serving=2-this.over;/* the loser serves first */this.over=0;this.score=[0,0];this.game++;this.begin();this.emit('set',{fresh:true})}
  // ---- before the serve ----
  stepSet(){const S=this.server,me=this.p[0],f=this.p[1],g=me.goal,h=this.spot1,t=this.t;const near=!g||hyp(g.x-me.x,g.z-me.z)<=.12;if(!near&&this.pt>6){me.x=g.x;me.z=g.z}
    if(S.stroke){if(t>=S.stroke.T)this.contact(S);return}
    if(!S.me){this.waiting=false;this.want=null;return}
    const ready=near&&(!h||hyp(h.x-f.x,h.z-f.z)<.6||this.pt>3.5);this.waiting=ready;if(ready&&this.want){this.serve(S,this.want);this.want=null}else if(this.want&&t-this.want.t>1.5)this.want=null}
  serve(p,w){super.serve(p,w);const S=p.stroke;S.ax=clamp(+S.ax||0,-1,1);if(p.me)this.out({k:'sw',r:this.rally,n:0,s:1,x:p.x,z:p.z,l:S.T-S.t0,sh:S.shot,ax:S.ax})}
  // ---- a stroke of the friend ----
  onSwing(m,q){const f=this.p[1],F=this.fl,H=this.host;if(!ok(m.ax,-1,1)||!ok(m.n,0,9999))return;if(this.paused)return;
    if(m.s===1){if(this.phase!=='set'||this.server!==f||f.stroke||m.sh!=='high'&&m.sh!=='short')return this.no();const left=clamp(ok(m.l,.3,.8)?m.l:.5,.3,.8)-(H?this.rtt-this.sl:0);const h=this.spot1;if(!ok(m.x,-3,3)||!ok(m.z,1,6)||h&&hyp(-m.x-h.x,-m.z-h.z)>.6)return this.no();f.x=-m.x;f.z=-m.z;f.vx=f.vz=0;super.serve(f,{shot:m.sh==='high'?'clear':'auto',ax:m.ax});f.stroke.T=Math.max(this.t+.02,q.t+left);return}
    if(m.n>this.shots&&this.phase!=='dead')return false;// my own hit comes first
    if(this.phase!=='rally'||m.n!==this.shots||!F||F.by.me===false||f.stroke&&!f.stroke.done&&!f.stroke.miss)return this.no();
    const raw=F.raw,N=raw.net;if(N&&(!N.tape||m.ns!==1))return;const path=N?raw:raw.ghost;
    if(!ok(m.u,.05,path.T)||!Object.hasOwn(GRADE,m.g)||!ok(m.p,0,.6)||!ok(m.j,0,.6))return this.no();
    const at=place(path,m.u),z=-at.z;if(z<.28||at.y>2.88||at.y<.17||!kinds(at.y,z).includes(m.ki)||!(m.ki==='over'?SHOTS.over:SHOTS.rest).includes(m.sh))return this.no();
    const body=this.body(f,m.ki,at),g=this.R1;if(g&&hyp(body.x-g.x,body.z-g.z)>2.9+3*this.rtt)return this.no();
    const T=Math.max(this.t+.01,F.when(m.u));f.stroke={kind:m.ki,shot:m.sh,T,t0:Math.min(this.t,T-.01),at,body,F,ax:m.ax,q:GRADE[m.g]*this.ease,grade:m.g,press:m.p,jump:m.j};F.stop=T}
  no(){this.bad++}
  body(p,k,at){const o=OFF[k];return{x:at.x-p.s*o[0],z:at.z+p.s*o[1]}}
  onWhiff(){const p=this.p[1],o=OFF.fore,t=this.t;if(p.stroke)return;p.stroke={kind:'fore',shot:'drive',T:t+.12,t0:t,at:{x:p.x+p.s*o[0],y:1.3,z:p.z-p.s*o[1]},body:{x:p.x,z:p.z},miss:true}}
  // ---- the hit ----
  contact(p){const n=this.shots,F0=this.fl,was=p.me;this.R=rng(this.seed+this.rally*7919+n*104729);p.me=true;if(!p.stroke.serve&&F0)p.stroke.T=Math.min(p.stroke.T,this.t);super.contact(p);p.me=was;p.goal=null;
    if(this.host){const F=this.fl.raw,V=F.v0;this.out({k:'hit',r:this.rally,n,by:p.i,a:[F.p0.x,F.p0.y,F.p0.z],v:[V.x,V.y,V.z],sh:F.shot})}
    else if(this.cf&&this.cf.n===n)this.same(this.cf)}
  launch(at,V,T,p,S){const old=this.fl&&this.phase==='rally'?this.fl.at(T,{x:0,y:0,z:0}):null;super.launch(at,V,T,p,S);const raw=this.fl;raw.p0={...at};raw.v0={...V};this.dress(raw,old,T)}
  dress(raw,old,t=this.t){let off=null;if(old){const a=shown(raw,raw.by===this.p[0]?this.sl:0).at(t,{x:0,y:0,z:0});off={x:old.x-a.x,y:old.y-a.y,z:old.z-a.z,t};this.jump=hyp(off.x,off.y,off.z)}this.fl=shown(raw,raw.by===this.p[0]?this.sl:0,off)}
  // guest: the start values from the host. Only used when they are not the same as ours
  onHit(m){if(!Array.isArray(m.a)||!Array.isArray(m.v)||m.a.length!==3||m.v.length!==3||!m.a.every(q=>ok(q,-12,12))||!m.v.every(q=>ok(q,-80,80))||!ok(m.n,0,9999)||m.by!==0&&m.by!==1)return;
    const p=this.p[1-m.by];if(m.n===this.shots-1)return this.same(m);if(m.n<this.shots)return;const S=p.stroke;if(S&&!S.done&&!S.miss&&m.n===this.shots){this.cf=m;return}if(m.n!==this.shots)return false;
    // the stroke did not come through: begin the flight now
    p.stroke={kind:'fore',shot:'drive',T:this.t,t0:this.t-.02,at:this.turn(m.a),body:{x:p.x,z:p.z},done:true};const F=this.launch(this.turn(m.a),this.turn(m.v),this.t,p,p.stroke);void F}
  turn(a){return{x:-a[0],y:a[1],z:-a[2]}}
  same(m){const raw=this.fl?.raw;if(!raw)return;this.cf=null;const a=this.turn(m.a),v=this.turn(m.v),A=raw.p0,V=raw.v0;if(hyp(a.x-A.x,a.y-A.y,a.z-A.z)<1e-4&&hyp(v.x-V.x,v.y-V.y,v.z-V.z)<1e-4)return;
    this.fixed=(this.fixed||0)+1;const old=this.fl.at(this.t,{x:0,y:0,z:0}),F=new Flight(a,v,raw.t0);Object.assign(F,{by:raw.by,shot:raw.shot,serve:raw.serve,p0:a,v0:v});F.ghost=F.net?new Flight(a,v,raw.t0,false):F;const o=this.fl;this.dress(F,old);for(const p of this.p)if(p.stroke?.F===o)p.stroke.F=this.fl}
  // ---- the rally ----
  stepRally(){const t=this.t,F=this.fl,raw=F.raw,me=this.p[0];
    for(const p of this.p){const S=p.stroke;if(S&&!S.done&&!S.miss&&!S.serve&&t>=S.T&&S.F===F){this.contact(p);return}}
    if(F.net&&!this.netSeen&&t>=F.t0+F.net.t){this.netSeen=true;F.stop=1e9;this.emit('net',{tape:F.net.tape,x:F.net.x,y:F.net.y});for(const p of this.p)if(p!==F.by||!F.net.tape){p.hint=null;if(p.stroke&&!p.stroke.done)p.stroke.miss=p.stroke.done=p.stroke.soft=true}}
    if(F.by.me){if(t>=F.end+(F.net&&!F.net.tape?0:GRACE)&&this.host)this.resolve();return}
    if(t>=F.end){this.want=null;if(this.host)this.resolve();return}
    const path=this.netSeen?raw:raw.ghost,was=me.stroke;if(t>=F.t0)this.humanTurn(me,path);const S=me.stroke;
    if(S&&S!==was){if(S.miss)this.out({k:'wf',r:this.rally});else{S.F=F;const u=Math.round((S.T-raw.t0)*1e4)/1e4;F.stop=S.T=raw.t0+u;S.at=place(path,u);S.body=this.body(me,S.kind,S.at);S.ax=clamp(+S.ax||0,-1,1);this.out({k:'sw',r:this.rally,n:this.shots,u,ki:S.kind,sh:S.shot,ax:S.ax,g:S.grade,p:S.press,j:S.jump,ns:this.netSeen?1:0})}}}
  // ---- points: only the host counts ----
  resolve(){super.resolve();const F=this.fl;this.out({k:'pt',r:this.rally,w:this.serving,y:WHY.indexOf(this.why),by:F.by.i,a:this.score[0],b:this.score[1],o:this.over?1:0,n:this.shots})}
  onPoint(m){if(this.phase==='dead'||m.w!==0&&m.w!==1||m.by!==0&&m.by!==1||!ok(m.y,0,2)||!ok(m.a,0,99)||!ok(m.b,0,99))return;const w=1-m.w;this.score=[m.b,m.a];this.serving=w;this.phase='dead';this.pt=0;this.why=WHY[m.y|0];this.want=null;this.waiting=false;this.over=m.o===1?w+1:0;
    for(const p of this.p){p.hint=p.home=null;if(p.stroke&&!p.stroke.done)p.stroke.done=p.stroke.miss=p.stroke.soft=true}this.emit('point',{team:w,why:this.why,by:this.p[1-m.by],end:!!this.over,shots:ok(m.n,0,9999)?m.n:0,land:this.fl?.land})}
  stepDead(){if(this.host)super.stepDead()}
  // ---- walking: my own at once, the friend's from what he sends ----
  move(p){if(!this.net||p===this.p[0])return super.move(p);const t=this.t,S=p.stroke,g=this.R1;p.mode='play';let vx=0,vz=0,k=DT*16,mx=7;
    if(S&&!S.done&&!S.serve&&!S.miss){const l=Math.max(.02,S.T-t);vx=(S.body.x-p.x)/l;vz=(S.body.z-p.z)/l;k=DT*40;mx=9}
    else if(S&&S.serve&&!S.done){vx=vz=0}
    else if(g){const e=clamp(t-g.t,0,.1);vx=g.vx+(g.x+g.vx*e-p.x)*7;vz=g.vz+(g.z+g.vz*e-p.z)*7;if(hyp(g.x-p.x,g.z-p.z)>4){p.x=g.x;p.z=g.z}}
    const v=hyp(vx,vz);if(v>mx){vx*=mx/v;vz*=mx/v}k=Math.min(1,k);p.vx+=(vx-p.vx)*k;p.vz+=(vz-p.vz)*k;p.x+=p.vx*DT;p.z=Math.min(-.3,p.z+p.vz*DT)}
}
