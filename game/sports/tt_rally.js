// One table with its players: links the rules engine (tt_engine.js) to 3D bodies, and lets the ball fall, roll and be picked up between points.
import {createMatch,LEVELS,STEP,clamp} from './tt_engine.js';
import {Matrix4} from "three";
import {Player,V,ease,sweet} from './tt_body.js';
export const SX=1.525/8,SY=.1525,SZ=2.74/14,TOP=.81,R=.02;   // engine units to metres; table top is .76 m above a floor at .05
const H=new Matrix4(),pick=a=>a[Math.random()*a.length|0],rn=(a,b)=>a+Math.random()*(b-a);
export class Rally{
  // o: {x,y (table centre, map metres), sides:[[athlete..],[athlete..]], level, sound(kind,strength), human}
  constructor(o){Object.assign(this,{level:LEVELS.club,sound:()=>{},human:null,lane:[2.3,-5.2,5.2]},o);this.P=this.sides.map((l,i)=>l.map((a,j)=>{const[x,y]=this.home(i+1,j,l.length);a.x=x;a.y=y;return new Player(a,{f:i?-Math.PI/2:Math.PI/2})}));this.all=this.P.flat();
    this.ball=V();this.bv=V();this.acc=0;this.held=null;this.st='wait';this.tm=rn(.3,1.5);this.ev=[];this.stats={hits:0,far:0,sum:0,points:0,pick:0,spare:0,worst:0};this.newMatch(1+(Math.random()*2|0))}
  get k(){return this.level.k}
  newMatch(first){this.m=createMatch({net:!!this.duel,ai:this.duel?[null,null]:this.human?[null,this.level]:[this.level,this.level],firstServer:first});this.turn=[0,0];this.srv=[0,0];this.held=null;this.st='wait';this.tm=rn(.6,1.4);this.last=null;this.give()}
  // engine place → world, and back
  world(x,y,z,out=V()){return out.set(this.x+x*SX,TOP+R+(y-.22)*SY,-this.y+z*SZ)}
  home(side,j,n){const s=side===1?1:-1;return n===1?[this.x-s*.16,this.y-s*2.06]:j?[this.x-s*.72,this.y-s*2.72]:[this.x+s*.12,this.y-s*2.02]}
  who(side){const l=this.P[side-1];return l[this.turn[side-1]%l.length]}
  server(){const p=this.m.state.server,l=this.P[p-1];return l[this.srv[p-1]%l.length]}
  give(){this.held=this.server();this.held.ball=1}
  spots(serve){const s=this.m.state;for(let i=0;i<2;i++){const l=this.P[i],sg=i?-1:1;if(this.human&&!i||this.duel)continue;l.forEach((p,j)=>{const act=l.length===1||(serve&&s.server===i+1?p===this.server():p===this.who(i+1));let x,y;if(l.length===1)[x,y]=this.home(i+1,0,1);else[x,y]=this.home(i+1,act?0:1,2);
      if(serve&&s.server===i+1&&act){x=this.x+sg*(l.length>1?.02:-.62);y=this.y-sg*2.06;p.go(x,y,(i?-1:1)*Math.PI/2-.5)}else p.go(x,y,(i?-1:1)*Math.PI/2)})}}
  ready(){for(const p of this.all)if(p!==this.human){p.want=1;p.mode='play';p.talk=false;p.grab=null;p.wBend=0}}
  launch(){const s=this.m.state,sv=this.server(),sg=s.server===1?1:-1,pr=this.P[0].length>1,C=this.servePt;const side=pr?-sg:pick([-1,1]);const c=this.level;
    if(sv===this.human){this.held=null;sv.ball=0;this.st='rally';const a={x:(C.x-this.x)/SX,y:(C.y-TOP-R)/SY+.22,z:(C.z+this.y)/SZ,...this.humanServe()};if(this.duel)this.duel.serve(a);else this.m.serve(a);return}
    this.m.serve({x:(C.x-this.x)/SX,y:(C.y-TOP-R)/SY+.22,z:(C.z+this.y)/SZ,tx:side*rn(pr?1:.3,3),depth:rn(.38,.8),spin:rn(-.4,.4)*(c.spin+.3),ts:rn(-.4,.4),pace:Math.random(),fault:Math.random()<.03});this.held=null;sv.ball=0;this.st='rally';this.turn[s.server-1]++}
  update(dt,now){const s=this.m.state;this.tm-=dt;this.now=now;const sv=this.server();
    if(this.st==='wait'){this.ready();this.spots(true);if(this.tm<=0&&this.held===sv&&!(this.duel&&sv!==this.human)&&(this.human===sv?this.wantServe:Math.hypot(sv.vx,sv.vy)<.12&&Math.hypot(sv.gx-sv.a.x,sv.gy-sv.a.y)<.1&&sv.stance>.95)){this.wantServe=false;this.toss(now)}}
    else if(this.st==='toss'){const t=now-this.t0,u=t/this.tT;this.ball.set(this.b0.x+(this.servePt.x-this.b0.x)*u,this.b0.y+this.tv*t-4.905*t*t,this.b0.z+(this.servePt.z-this.b0.z)*u);if(u>=1){if(this.duel&&sv!==this.human){this.ball.copy(this.servePt);this.duel.tossed(now)}else{this.check(sv,this.servePt);this.launch();this.sound('bat',.4)}}}
    if(this.st==='rally'){this.acc+=dt*this.k*(this.duel?this.duel.rate():1);const man=this.man;while(this.acc>=STEP&&s.phase==='rally'){this.acc-=STEP;this.m.step(man);this.events(now)}
      const b=s.ball;if(this.st==='rally')this.world(b.x+b.vx*this.acc,Math.max(.22,b.y+b.vy*this.acc)*(Math.abs(b.x)<4.1&&Math.abs(b.z)<7.1&&b.y>0?1:0)+(Math.abs(b.x)<4.1&&Math.abs(b.z)<7.1&&b.y>0?0:b.y+b.vy*this.acc),b.z+b.vz*this.acc,this.ball);if(this.duel)this.duel.soft(this.ball,dt);this.follow(now)}
    else if(this.st!=='toss')this.loose(dt,now);
    // bodies
    for(const p of this.all){if(this.st==='talk'||this.st==='fetch'){const o=this.all[(this.all.indexOf(p)+1)%this.all.length];if(p===this.picker||p.stare)p.look.copy(this.ball);else p.look.set(o.a.x,1.5,-o.a.y)}else if(this.held&&this.st==='wait'&&p!==this.held)p.look.lerp(this.ball,.2);else p.look.copy(this.ball)}
    if(this.P[0].length>1)for(const l of this.P){const[a,b]=l,dx=b.a.x-a.a.x,dy=b.a.y-a.a.y,d=Math.hypot(dx,dy);if(d<.72){const act=this.who(this.P.indexOf(l)+1),q=act===a?b:a,sgn=q===b?1:-1,k=(.72-d)*dt*7;q.a.x+=dx/(d||1)*sgn*k;q.a.y+=dy/(d||1)*sgn*k}}
    for(const p of this.all)p.update(dt,now)}
  // after the squad has moved: bats, and a ball that lies in a hand
  after(){for(const p of this.all)p.after();const h=this.held;if(h&&this.st!=='toss'){h.a.hand('L',H);this.ball.setFromMatrixPosition(H);this.ball.x-=H.elements[8]*.012;this.ball.y+=.035;this.ball.z-=H.elements[10]*.012}}
  toss(now,X){const s=this.m.state,p=this.server(),sg=s.server===1?1:-1;this.b0=this.ball.clone();this.tT=.52;this.t0=now;const c=X!=null?V(this.x+X,0,-this.y+sg*1.62):p===this.human?this.humanToss():p.loc(-.34,1.0,.46);c.z=-this.y+sg*Math.max(1.5,Math.min(1.75,sg*(c.z+this.y)));c.x=this.x+clamp(c.x-this.x,-.7,.7);if(this.P[0].length>1)c.x=this.x+sg*Math.max(.12,sg*(c.x-this.x));c.y=TOP+.2;this.servePt=c;this.tv=(c.y-this.b0.y+4.905*this.tT*this.tT)/this.tT;this.st='toss';p.ball=0;if(this.duel){if(p===this.human)this.duel.toss(c.x-this.x)}else if(p!==this.human)p.stroke('serve',c,now+this.tT,V((this.x-c.x)*.3,-.15,-sg),{pre:.46,post:.4,power:.25})}
  // measured distance between the middle of the bat and the ball when they meet
  check(p,at){if(!this.measure)return;this.measure(p);const d=sweet(p.bat).distanceTo(at),S=this.stats;S.hits++;S.sum+=d;S.worst=Math.max(S.worst,d);if(d>.08)S.far++;(S.log||=[]).push([+d.toFixed(3),p.lastKind])}
  events(now){const s=this.m.state,n=this.m.drain(this.ev);for(let i=0;i<n;i++){const e=this.ev[i],b=s.ball;
      if(e.type==='hit'){const p=this.who(e.a);this.check(p,this.world(b.x,b.y,b.z));this.turn[e.a-1]++;this.sound('bat',clamp(e.b/45,.25,1));this.onhit?.(e);if(this.duel&&e.a===1)this.duel.hit()}
      else if(e.type==='bounce')this.sound('table',clamp(e.b/14,.2,.8));else if(e.type==='net'||e.type==='netcord')this.sound('net',.5);
      else if(e.type==='end'){this.st='hold';this.drop();this.duel.ended(e.a,e.b)}
      else if(e.type==='point'){const far=this.st==='hold';this.stats.points++;this.st='talk';this.tm=rn(1.1,1.9);this.tDead=0;if(!far)this.drop();this.picker=null;this.winner=e.a;for(const p of this.all){if(p===this.human||this.duel)continue;p.want=Math.random()<.35?1:0;p.talk=Math.random()<.6;p.stare=Math.random()<.6}this.onpoint?.(e)}
      else if(e.type==='over')this.onover?.(e)}}
  // from here on the ball is only a falling ball
  drop(){const b=this.m.state.ball;this.acc=0;this.world(b.x,b.y,b.z,this.ball);this.bv.set(b.vx*SX*this.k,b.vy*SY*this.k,b.vz*SZ*this.k)}
  // send each body to the place where it will meet the ball
  follow(now){const s=this.m.state,pl=s.plan;
    if(pl&&pl!==this.last){this.last=pl;const p=this.who(pl.player),sg=pl.player===1?1:-1,C=this.world(pl.x,pl.y,pl.z),when=now+((pl.n-s.n)*STEP-this.acc)/this.k,left=when-now,off=(C.x-p.a.x)*sg;
      // forehand on the right side, backhand on the left, but only change when there is time
      const fh=off>(left>.5?.06:.14);let kind=fh?'fh':'bh';if(pl.tech===1)kind=fh?'fchop':'bchop';else if(fh&&pl.power>.4&&C.y>TOP+.3)kind='smash';
      const f=sg*Math.PI/2,bx=C.x-sg*(fh?.45:-.03),by=-C.z-sg*(fh?.42:.5),miny=1.37+.4;p.go(bx,this.y-sg*Math.max(miny,sg*(this.y-by)),f+(fh?-.22:.06)*1,when-.03);
      const at=C.clone();if(!pl.hit){at.x+=(pl.aimX<pl.x?-1:1)*.24;at.y+=.05}
      p.lastKind=kind;p.stroke(kind,at,when,V((-at.x+this.x)*.5+(pl.tx||0)*.08,.18,-sg*1.6),{pre:Math.min(left*.96,rn(.34,.42)),post:rn(.38,.46),power:clamp(.35+pl.power+(pl.tech===2?.25:0),.3,1)});
      const mate=this.P[pl.player-1].find(q=>q!==p);if(mate){const side=p.gx-this.x>0?-1:1;mate.go(this.x+side*.62,this.y-sg*2.75,f)}}
    // after a stroke go back to the middle
    if(!pl||pl.player!==this.lastBack){}
    if(!this.duel)for(let i=0;i<2;i++){const l=this.P[i];for(const p of l){if(p===this.human)continue;if(p.st||p.gT>now)continue;p.gT=0;const act=l.length===1||p===this.who(i+1),[x,y]=this.home(i+1,act?0:1,l.length);if(!(pl&&pl.player===i+1&&act))p.go(x,y,(i?-1:1)*Math.PI/2)}}}
  // ball after the point: falls, bounces, rolls, somebody brings it back
  loose(dt,now){const b=this.ball,v=this.bv,s=this.m.state;if(!this.held&&this.st!=='throw')this.fall(dt);
    if(this.st==='talk'){this.tDead+=dt;const slow=v.length()<.9&&b.y<.2;if(s.phase==='over'){if(this.tm<-2.5&&!this.human){this.newMatch(3-this.m.state.server);return}if(this.human)return}
      if(this.human){if(this.tm<-.1&&this.tDead>1.15){this.m.ready();this.nextServer();this.give();this.ready();this.st='wait';this.tm=rn(.7,1.1)}return}
      if(this.tm<=0&&(slow||this.tDead>3)){const x=b.x-this.x,z=b.z+this.y,under=Math.abs(x)<.95&&Math.abs(z)<1.55,out=Math.abs(x)>this.lane[0]||-z<this.lane[1]||-z>this.lane[2]||b.y>.2;
        if(under||out||this.tDead>3){this.stats.spare++;this.end();return}
        const l=this.P[z>0?0:1];this.picker=l.reduce((a,c)=>Math.hypot(c.a.x-b.x,c.a.y+b.z)<Math.hypot(a.a.x-b.x,a.a.y+b.z)?c:a);this.st='fetch';this.fs=0;this.tm=6;this.picker.want=0;this.picker.talk=false;this.picker.mode='walk'}}
    else if(this.st==='fetch'){const p=this.picker,a=p.a,sg=this.P[0].includes(p)?1:-1;
      if(this.fs===0){let tx=b.x,ty=-b.z;const d=Math.hypot(tx-a.x,ty-a.y),front=sg*(this.y-ty)<1.75;let gx=tx-(tx-a.x)/(d||1)*.27,gy=ty-(ty-a.y)/(d||1)*.27;
        if(front&&sg*(this.y-a.y)>1.7&&Math.abs(a.x-this.x)<1.1){gx=this.x+Math.sign(tx-this.x)*1.3;gy=this.y-sg*1.85}
        p.go(gx,gy,Math.atan2(ty-a.y,tx-a.x));if(d<.33){this.fs=1;this.ft=0;v.multiplyScalar(.2);p.go(a.x,a.y,Math.atan2(ty-a.y,tx-a.x))}}
      else{this.ft+=dt;const u=this.ft;p.wBend=u<.75?1:0;if(u<.62)v.multiplyScalar(.8);const w=ease(clamp(u<.75?u/.5:(1.35-u)/.55));if(u<.62)this.gp=b.clone();p.grab=w>0?{p:this.gp.clone().add(V(0,.09,0)),w,aim:V(-Math.sin(a.f),0,-Math.cos(a.f)),face:V(0,1,0)}:null;if(u>=.62&&!this.held){this.held=p;this.stats.pick++}if(u>1.4){p.grab=null;p.ball=1;this.st='back';this.tm=4;this.m.ready();this.nextServer()}}
      if(this.tm<0){p.grab=null;p.wBend=0;this.stats.spare++;this.end()}}
    else if(this.st==='back'){const p=this.held,sv=this.server();this.ready();this.spots(true);p.mode='walk';p.want=0;if(p!==sv&&this.home1(p)){this.throwTo(sv,now);return}if(p===sv&&this.home1(p)){p.mode='play';this.st='wait';this.tm=rn(.5,1.1)}if(this.tm<0){p.ball=0;this.give();this.ready();this.st='wait';this.tm=.4}}
    else if(this.st==='throw'){const t=now-this.t0,u=t/this.tT,p=this.catcher;p.a.hand('L',H);const e=H.elements,q=V(e[12],e[13]+.03,e[14]);b.set(this.b0.x+(q.x-this.b0.x)*u,this.b0.y+(q.y-this.b0.y)*u+4.905*this.tT*this.tT*u*(1-u),this.b0.z+(q.z-this.b0.z)*u);if(u>=1){this.held=p;p.ball=1;this.st='wait';this.tm=rn(.5,1.2)}}}
  home1(p){return Math.hypot(p.gx-p.a.x,p.gy-p.a.y)<.5}
  throwTo(sv,now){this.b0=this.ball.clone();this.held.ball=0;this.held.mode='play';this.held.want=1;this.held=null;this.catcher=sv;sv.ball=1;this.t0=now;this.tT=.55+.09*this.b0.distanceTo(V(sv.a.x,1,-sv.a.y));this.st='throw'}
  nextServer(){const s=this.m.state;if(s.server!==this.ls){this.ls=s.server;this.srv[s.server-1]++}if(this.P[0].length>1){this.turn[s.server-1]=this.srv[s.server-1];this.turn[2-s.server]=this.srv[2-s.server]+(s.scores[0]+s.scores[1]>>1)}}
  end(){for(const p of this.all){p.ball=0;p.grab=null;p.wBend=0}this.m.ready();this.nextServer();this.give();this.ready();this.st='wait';this.tm=rn(1.2,2)}
  fall(dt){const b=this.ball,v=this.bv,n=Math.max(1,Math.ceil(dt/.006)),h=dt/n,cx=this.x,cz=-this.y,fl=.05+R;
    for(let i=0;i<n;i++){const px=b.x-cx,py=b.y,pz=b.z-cz,sp=v.length();v.multiplyScalar(1-.11*sp*h);v.y-=9.81*h;b.addScaledVector(v,h);let x=b.x-cx,z=b.z-cz;
      if(b.y<fl){b.y=fl;if(v.y<-.35){if(v.y<-.8)this.sound('floor',clamp(-v.y/6,.1,.5));v.y*=-.72;v.x*=.92;v.z*=.92}else{v.y=0;const q=Math.exp(-h*1.1);v.x*=q;v.z*=q}}
      const inX=Math.abs(x)<.7625+R*.6,inZ=Math.abs(z)<1.37+R*.6;
      if(inX&&inZ&&b.y<TOP+R&&b.y>TOP-.06){if(py>=TOP+R-.004){b.y=TOP+R;if(v.y<-.3){this.sound('table',clamp(-v.y/6,.1,.6));v.y*=-.82}else{v.y=0;v.x*=1-.4*h;v.z*=1-.4*h;if(Math.hypot(v.x,v.z)<.25){v.z+=(z>0?1:-1)*.12*h*8}}}else if(Math.abs(pz)>=1.37+R*.6){b.z=cz+pz;v.z*=-.5}else if(Math.abs(px)>=.7625+R*.6){b.x=cx+px;v.x*=-.5}else if(v.y>0){b.y=TOP-.06;v.y*=-.4}}
      if(pz*(b.z-cz)<0&&Math.abs(x)<.9&&b.y<TOP+.1525+R*.5&&b.y>TOP-.02){b.z=cz+Math.sign(pz)*(R+.004);v.z*=-.15}
      for(const w of this.lane.length?[1,-1]:[])if(b.y<.74&&Math.abs(b.x-cx)>this.lane[0]&&Math.abs(px)<=this.lane[0]&&w*(b.x-cx)>0){b.x=cx+w*this.lane[0];v.x*=-.35}
      if(-b.z+0>this.wallN-R){b.z=-(this.wallN-R);v.z*=-.6}if(-b.z<this.wallS+R){b.z=-(this.wallS+R);v.z*=-.6}if(b.x>this.wallE-R){b.x=this.wallE-R;v.x*=-.6}}}
}
