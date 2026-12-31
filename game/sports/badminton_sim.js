// Badminton: shuttle flight, rules, computer players. Pure numbers, no 3D, so it can be tested on its own.
// Flight tracing, the shot solver and the way a computer player reacts, plans and swings are adapted for badminton
// from "pickleball" (MIT, Copyright (c) 2026 panther37027, licenses/pickleball-MIT.txt): no bounce, far more air drag, faster shots.
// Aiming away from the rival, drops against a deep rival and net or wide mistakes follow the rival in
// "DeepSeek-Badminton3D" (MIT, Copyright (c) 2026 epcdiy, licenses/dsbad-MIT.txt).
// Court space: x across, y up, z along the court, net at z = 0. A player on side s (+1 or -1) stands at z*s > 0 and looks to -s.
export const G=9.81,K=.2125,NET=1.524,POST=1.55,HL=6.7,HW=3.05,SW=2.59,SHORT=1.98,LONG2=5.94,DT=1/120;
const abs=Math.abs,hyp=Math.hypot,clamp=(x,a,b)=>x<a?a:x>b?b:x,RAD=Math.PI/180;
export const netH=x=>NET+(POST-NET)*Math.min(1,abs(x)/HW);
export const rng=seed=>{let a=seed>>>0||1;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r.g=(s=1)=>s*Math.sqrt(-2*Math.log(1-r()*.9999))*Math.cos(6.28318*r());r.in=(a,b)=>a+(b-a)*r();return r};

// ---- flight ----
const TR={r:0,t:0,yn:null,v:0};
// flight in its own upright plane: h = way along, y = height. Stops when it comes down to yT.
function trace(y,vh,vy,yT,dn){let h=0,t=0,yn=null;const dt=DT;while(t<6){
  let k=-K*Math.sqrt(vh*vh+vy*vy);const a1=k*vh,b1=k*vy-G,h2=vh+a1*dt/2,v2=vy+b1*dt/2;k=-K*Math.sqrt(h2*h2+v2*v2);const a2=k*h2,b2=k*v2-G,h3=vh+a2*dt/2,v3=vy+b2*dt/2;k=-K*Math.sqrt(h3*h3+v3*v3);const a3=k*h3,b3=k*v3-G,h4=vh+a3*dt,v4=vy+b3*dt;k=-K*Math.sqrt(h4*h4+v4*v4);
  const nh=h+(vh+2*(h2+h3)+h4)*dt/6,ny=y+(vy+2*(v2+v3)+v4)*dt/6;if(yn===null&&nh>=dn)yn=y+(ny-y)*(dn-h)/(nh-h);
  vh+=(a1+2*(a2+a3)+k*h4)*dt/6;vy+=(b1+2*(b2+b3)+k*v4-G)*dt/6;
  if(ny<=yT&&vy<0){const f=(y-yT)/(y-ny||1);TR.r=h+(nh-h)*f;TR.t=t+f*dt;TR.yn=yn;return TR}h=nh;y=ny;t+=dt}TR.r=h;TR.t=t;TR.yn=yn;return TR}
// Start velocity that lands on `to`. Tries the flattest way first (el degrees), goes higher until the net is cleared and the speed is possible.
export function solve(from,to,{el=0,step=2,max=75,cap=60,clear=.12,yT=.03}={}){const dx=to.x-from.x,dz=to.z-from.z,D=hyp(dx,dz)||.01,over=from.z*to.z<0,dn=over?D*abs(from.z)/(abs(from.z)+abs(to.z)):1e9,xn=over?from.x+dx*dn/D:0;let best=null;
  for(let e=el;e<=max;e+=step){const c=Math.cos(e*RAD),s=Math.sin(e*RAD);if(trace(from.y,cap*c,cap*s,yT,dn).r<D)continue;let lo=.5,hi=cap;for(let i=0;i<18;i++){const m=(lo+hi)/2;trace(from.y,m*c,m*s,yT,dn).r<D?lo=m:hi=m}const v=(lo+hi)/2,T=trace(from.y,v*c,v*s,yT,dn);best={v:{x:dx/D*v*c,y:v*s,z:dz/D*v*c},t:T.t,el:e,speed:v};if(!over||T.yn!==null&&T.yn>netH(xn)+clear)return best}
  return best||{v:{x:dx/D*cap*.7,y:cap*.7,z:dz/D*cap*.7},t:2,el:45,speed:cap}}
export class Flight{
  // whole path worked out at the moment of the hit, so every frame rate sees the same shuttle
  constructor(p,v,t0,net=true){this.t0=t0;this.by=null;const P=[],S=t=>t;let{x,y,z}=p,vx=v.x,vy=v.y,vz=v.z,t=0;this.net=null;this.apex=y;P.push(x,y,z,vx,vy,vz);
    while(t<7){let k=-K*Math.sqrt(vx*vx+vy*vy+vz*vz);const a1=k*vx,b1=k*vy-G,c1=k*vz,x2=vx+a1*DT/2,y2=vy+b1*DT/2,z2=vz+c1*DT/2;k=-K*Math.sqrt(x2*x2+y2*y2+z2*z2);const a2=k*x2,b2=k*y2-G,c2=k*z2,x3=vx+a2*DT/2,y3=vy+b2*DT/2,z3=vz+c2*DT/2;k=-K*Math.sqrt(x3*x3+y3*y3+z3*z3);const a3=k*x3,b3=k*y3-G,c3=k*z3,x4=vx+a3*DT,y4=vy+b3*DT,z4=vz+c3*DT;k=-K*Math.sqrt(x4*x4+y4*y4+z4*z4);
      let nx=x+(vx+2*(x2+x3)+x4)*DT/6,ny=y+(vy+2*(y2+y3)+y4)*DT/6,nz=z+(vz+2*(z2+z3)+z4)*DT/6;vx+=(a1+2*(a2+a3)+k*x4)*DT/6;vy+=(b1+2*(b2+b3)+k*y4-G)*DT/6;vz+=(c1+2*(c2+c3)+k*z4)*DT/6;
      if(net&&!this.net&&z*nz<=0&&z!==nz){const f=z/(z-nz),X=x+(nx-x)*f,Y=y+(ny-y)*f,h=netH(X);if(abs(X)<HW+.03&&Y<h+.028){const s=Math.sign(z)||1;this.net={t:t+DT,x:X,y:Y,tape:Y>h-.012};if(this.net.tape){nx=X;ny=h+.03;nz=-s*.012;vx*=.3;vz=-s*(.55+abs(vz)*.05);vy=.55+abs(vy)*.05}else{nx=X;ny=Y;nz=s*.05;vx*=.08;vz=s*.35;vy=Math.min(0,vy)*.2}}}
      t+=DT;x=nx;y=ny;z=nz;P.push(x,y,z,vx,vy,vz);if(y>this.apex)this.apex=y;if(y<=.03)break}
    this.p=Float32Array.from(P);this.n=P.length/6;this.T=t;this.land={x,z,t:t0+t};this.end=t0+t}
  at(t,o){let q=(t-this.t0)/DT;const m=this.n-1;if(q>=m){// lies down on the floor after one small hop
      const b=m*6,w=t-this.end,P=this.p,vx=P[b+3],vz=P[b+5],k=Math.min(1,w/.34);o.x=P[b]+vx*.035*(1-(1-k)*(1-k));o.z=P[b+2]+vz*.035*(1-(1-k)*(1-k));o.y=.032+(k<1?.09*4*k*(1-k)*Math.min(1,abs(P[b+4])/6):0);return o}
    if(q<0)q=0;const i=q|0,f=q-i,a=i*6,P=this.p;o.x=P[a]+(P[a+6]-P[a])*f;o.y=P[a+1]+(P[a+7]-P[a+1])*f;o.z=P[a+2]+(P[a+8]-P[a+2])*f;return o}
  vel(t,o){const i=clamp((t-this.t0)/DT|0,0,this.n-1)*6,P=this.p;o.x=P[i+3];o.y=P[i+4];o.z=P[i+5];return o}
}

// ---- people ----
// react = seconds before moving, v = running speed, dir/spd/el = how far off a shot goes, agg = love of attack, corner = how near the lines, slip = chance to misjudge
export const LEVELS={
  easy:{react:.44,v:3.1,dir:2.6,spd:.045,el:1.5,agg:.14,corner:.42,slip:.075,cap:36,swing:.5},
  medium:{react:.33,v:3.7,dir:1.8,spd:.03,el:1.0,agg:.4,corner:.76,slip:.025,cap:56,swing:.46},
  hard:{react:.24,v:4.45,dir:1.2,spd:.019,el:.65,agg:.62,corner:.92,slip:.006,cap:66,swing:.42},
  me:{react:.1,v:4.7,dir:1.3,spd:.02,el:.8,agg:.4,corner:.9,slip:0,cap:56,swing:.4}};
// where the shuttle is met, seen from the body: [to the right, forward]
export const OFF={over:[.3,.3],fore:[.8,.34],back:[-.66,.42],lowF:[.5,.86],lowB:[-.4,.9],netF:[.36,1.06],netB:[-.26,1.08],serveB:[-.02,.62],serveF:[.4,.52]};
const ACC=13,run=(d,v)=>d<v*v/ACC?2*Math.sqrt(d/ACC):d/v+v/ACC;
const bodyFor=(kind,at,s,o)=>{const q=OFF[kind];o.x=at.x-s*q[0];o.z=at.z+s*q[1];return o};
const tmp={x:0,y:0,z:0},tb={x:0,z:0};
let pid=0;
export class Match{
  // teams: [[level...],[level...]], human: true when team 0 player 0 is the person playing
  constructor({teams=[['medium'],['medium']],human=false,to=11,cap=Infinity,seed=1,fast=human,score}={}){this.R=rng(seed);this.t=0;this.human=human;this.to=to;this.cap=cap;this.fast=fast;this.doubles=teams[0].length>1;this.W=this.doubles?HW:SW;this.score=score||[0,0];this.games=[0,0];this.serving=this.R()<.5?0:1;this.fl=null;this.hold=null;this.phase='set';this.pt=0;this.ev=[];this.shots=0;this.last=null;this.stats={rallies:0,shots:0,net:0,out:0,winner:0,serveFault:0,len:[],gap:[]};
    this.p=teams.flatMap((T,i)=>T.map((l,j)=>({id:pid++,i:i*T.length+j,team:i,s:i?-1:1,L:{...LEVELS[l]},level:l,x:0,z:(i?-1:1)*4,vx:0,vz:0,mode:'play',stroke:null,plan:null,re:0,hop:-9,goal:null,way:[],pick:null,grab:null,face:null,me:human&&i===0&&j===0})));
    this.team=i=>this.p.filter(q=>q.team===i);this.pos=[[0,this.doubles?1:0],[0,this.doubles?1:0]].map((a,i)=>a.map(j=>this.team(i)[j]));this.begin(true)}
  emit(type,o={}){this.ev.push({type,t:this.t,...o})}
  get server(){const e=this.score[this.serving]%2;return this.doubles?this.pos[this.serving][e]:this.team(this.serving)[0]}
  get receiver(){const e=this.score[this.serving]%2;return this.doubles?this.pos[1-this.serving][e]:this.team(1-this.serving)[0]}
  // which way is this player's right court? right hand side = +x for s = 1
  half(){return this.score[this.serving]%2?-1:1}
  begin(now){this.phase='set';this.pt=0;this.shots=0;this.fl=null;this.serveAt=null;this.want=null;const S=this.server,R=this.receiver,h=this.half(),short=this.doubles||this.R()<.45;S.high=!short;
    for(const p of this.p){p.plan=null;p.stroke=null;p.pick=null;p.hint=null;const front=p===S||p===R;let x,z;
      if(p===S){x=p.s*h*(this.doubles?.45:.6);z=p.s*(this.doubles?2.35:this.human&&p.me?2.9:2.7)}else if(p===R){x=p.s*h*(this.doubles?1.3:1.25);z=p.s*(this.doubles?2.9:3.9)}else if(p.team===S.team){x=p.s*h*.1;z=p.s*4.7}else{x=-p.s*h*1.5;z=p.s*4.3}
      p.goal={x,z,v:this.fast?3.2:1.35,walk:!this.fast};if(now){p.x=x;p.z=z}}this.hold=S;this.wait=this.fast?.75+this.R()*.5:1.0+this.R()*1.4}
  // ---- time ----
  update(dt){this.acc=(this.acc||0)+Math.min(dt,.1);while(this.acc>=DT){this.acc-=DT;this.step()}}
  step(){this.t+=DT;this.pt+=DT;const t=this.t;
    if(this.phase==='set')this.stepSet();else if(this.phase==='rally')this.stepRally();else if(this.phase==='dead')this.stepDead();
    for(const p of this.p){this.move(p);if(p.stroke&&t>p.stroke.T+(p.stroke.miss?.4:.55))p.stroke=null}}
  stepSet(){const S=this.server,R=this.receiver,t=this.t;let ready=true;for(const p of this.p){if(p.goal&&hyp(p.goal.x-p.x,p.goal.z-p.z)>.12)ready=false}
    if(ready){this.rt=(this.rt||0)+DT}else this.rt=0;if(this.pt>25&&!ready){for(const p of this.p)if(p.goal){p.x=p.goal.x;p.z=p.goal.z}}
    if(S.stroke){if(t>=S.stroke.T)this.contact(S);return}
    if(S.me){this.waiting=ready;if(ready&&this.want){this.serve(S,this.want);this.want=null}else if(this.want&&t-this.want.t>1.5)this.want=null;return}
    this.want=null;/* a key pressed before the serve is not a stroke */if(ready&&this.rt>this.wait)this.serve(S,null)}
  serve(p,w){const high=w?w.shot==='clear'||w.shot==='smash':p.high,kind=high&&!this.doubles?'serveF':'serveB',q=OFF[kind],at={x:p.x+p.s*q[0],y:kind==='serveF'?.78:1.0,z:p.z-p.s*q[1]};this.waiting=false;for(const o of this.p){o.goal=null;o.mode='play'}
    p.stroke={kind,shot:high?'high':'short',T:this.t+(kind==='serveF'?.62:.5),t0:this.t,at,body:{x:p.x,z:p.z},serve:true,ax:w?.ax||0,q:w?.6:1}}
  // ---- a hit ----
  contact(p){const S=p.stroke,L=p.L,R=this.R,s=p.s,opp=this.team(1-p.team),W=this.W,at=S.at,T=S.T;S.done=true;let to={x:0,z:0},o={};
    const cx=opp.reduce((a,q)=>a+q.x,0)/opp.length,cz=opp.reduce((a,q)=>a+abs(q.z),0)/opp.length,mine=p.me;let side=mine?S.ax:0;
    if(!mine){const gap=opp.length>1?(R()<.5?R.in(-.35,.35):(R()<.5?-1:1)*R.in(.5,1)):(cx>0?-1:1)*(R()<.8?1:-1)*R.in(.35,1);side=gap}
    const X=(k=1)=>clamp(side*(mine?s:1),-1,1)*(W-.32)*(mine?.95:L.corner)*k;let deep=mine?.7:L.corner;
    switch(S.shot){
      case'high':{const b=this.box(p);to={x:clamp((b[0]+b[1])/2+(mine?S.ax*s*.8:R.in(-.6,.6)),b[0]+.35,b[1]-.35),z:-s*(this.doubles?5.4:R.in(5.4,6.15))};o={el:58,step:3,cap:50,clear:.5};break}
      case'short':{const b=this.box(p),T0=b[0]<0&&b[1]<=.01?b[1]-.35:b[0]+.35;to={x:mine?clamp((b[0]+b[1])/2+S.ax*s*.9,b[0]+.3,b[1]-.3):R()<.65?T0:R.in(b[0]+.4,b[1]-.4),z:-s*R.in(2.25,2.65)};o={el:12,step:2,cap:22,clear:mine?.14:.09};break}
      case'clear':to={x:X(),z:-s*(5.5+.75*deep)};o={el:44,step:3,cap:62,clear:.6};break;
      case'lift':to={x:X(),z:-s*(5.2+.55*deep)};o={el:56,step:3,cap:55,clear:.6};break;
      case'drop':to={x:X(.95),z:-s*R.in(1.35,2.3)};o={el:-2,step:1,cap:32,clear:mine?.2:.17+.1*(1-L.agg)};break;
      case'smash':to={x:X(),z:-s*R.in(3.9,5.7)};o={el:-20,step:1,cap:L.cap,clear:.1};break;
      case'drive':to={x:X(.95),z:-s*R.in(4.0,5.5)};o={el:-4,step:1,cap:Math.min(30,L.cap*.62),clear:.14};break;
      case'net':to={x:clamp(at.x+R.in(-.5,.5)*(mine?s:1)+(mine?side*s*1.2:0),-W+.3,W-.3),z:-s*R.in(.45,1.0)};o={el:22,step:4,cap:16,clear:mine?.16:.16};break;
      case'push':to={x:X(.9),z:-s*R.in(4.2,5.4)};o={el:4,step:2,cap:19,clear:.12};break}
    const f=solve(at,to,o),v=f.v;
    // small human errors in direction, speed and height of the shot, bigger when stretched
    // people get tired: from the 10th shot of a rally on, mistakes grow little by little
    const tired=1+Math.max(0,this.shots-9)*.16,e=(S.q||1)*Math.min(1.8,.85+tired*.15)*(1+(S.press||0)*(S.shot==='net'?.6:1.4)),da=R.g(L.dir*RAD)*e,dv=1+R.g(L.spd)*e,de=R.g(L.el*RAD)*e*(S.shot==='net'?.55:S.shot==='short'?.7:S.shot==='clear'||S.shot==='lift'||S.shot==='high'?1.2:.75);
    const c=Math.cos(da),n=Math.sin(da),h=hyp(v.x,v.z),nh=Math.max(.2,h*Math.cos(de)-v.y*Math.sin(de)),ny=v.y*Math.cos(de)+h*Math.sin(de),ux=v.x/h,uz=v.z/h;let V={x:(ux*c-uz*n)*nh*dv,y:ny*dv,z:(uz*c+ux*n)*nh*dv};
    if(!mine&&!S.serve&&R()<L.slip*tired*(1+(S.press||0))){R()<.5?V.y-=1.2+R()*1.5:V={x:V.x*1.05,y:V.y*1.15+.6,z:V.z*(1.2+R()*.15)}}
    this.launch(at,V,T,p,S)}
  launch(at,V,T,p,S){const t=T,F=new Flight(at,V,t);F.by=p;F.shot=S.shot;F.serve=!!S.serve;F.ghost=F.net?new Flight(at,V,t,false):F;this.fl=F;this.hold=null;S.dir=V;this.shots++;this.last=p;this.netSeen=false;if(this.phase!=='rally'){this.phase='rally';this.pt=0}
    this.emit('hit',{p,shot:S.shot,speed:hyp(V.x,V.y,V.z),at,kind:S.kind,grade:S.grade});p.plan=null;p.hint=null;
    for(const o of this.p){o.goal=null;if(o.team!==p.team){o.re=t+Math.max(.08,o.L.react*(1+this.R.g(.18))-(S.serve?.05:0));o.hop=t;o.plan=null;o.leave=false;o.hint=null;o.read=false}else if(o!==p)o.plan=null}
    this.homes(p,S.shot)}
  box(p){const s=-p.s,h=this.half();/* diagonal court: receiver's own right when even */const a=s*h;return a>0?[0,this.W]:[-this.W,0]}
  // where to wait for the next shot
  homes(h,shot){const at=this.fl.land;for(const p of this.p){const mates=this.team(p.team),up=p.team===h.team;if(mates.length<2){let z=3.55;if(up&&(shot==='net'||shot==='drop'))z=3.0;if(up&&(shot==='clear'||shot==='lift'||shot==='high'))z=3.9;p.home={x:up?clamp(at.x*.16,-.45,.45):0,z:p.s*z};continue}
      const m=mates.find(q=>q!==p);let atk=up?['smash','drop','drive','net','push','short'].includes(shot):['clear','lift','high'].includes(shot);
      if(atk){const rear=abs(p.z)+(p===h&&abs(p.z)>3?1.5:0)>abs(m.z)+(m===h&&abs(m.z)>3?1.5:0);p.home={x:rear?clamp(at.x*.25,-1,1):clamp(at.x*.35,-1,1),z:p.s*(rear?4.7:2.1)}}else{const right=p.x*p.s>m.x*m.s||(p.x*p.s===m.x*m.s&&p.i<m.i);p.home={x:(right?1:-1)*p.s*1.45,z:p.s*3.9}}}}
  good(l,F){const s=F.by.s;if(l.z*s>0)return false;if(F.serve){const b=this.boxOf||this.box(F.by),z=abs(l.z);return l.x>b[0]-.03&&l.x<b[1]+.03&&z>SHORT-.03&&z<(this.doubles?LONG2:HL)+.03}return abs(l.x)<this.W+.03&&abs(l.z)<HL+.03}
  // all ways to meet the shuttle on a path, best first by score
  find(p,F,from,{vmax=p.L.v,slack=.3,until=1e9,want=null}={}){const s=p.s;let best=null,late=null;const i0=Math.max(0,Math.ceil((from-F.t0)/DT));for(let i=i0;i<F.n;i+=2){const a=i*6,P=F.p,x=P[a],y=P[a+1],z=P[a+2],ti=F.t0+i*DT;if(ti>until)break;if(z*s<.3||y>2.86||y<.2)continue;if(P[a+4]>1&&y<1.9)continue;tmp.x=x;tmp.y=y;tmp.z=z;
      const ks=y>1.98?['over']:y>1.02?(abs(z)<1.9?['netF','netB']:['fore','back']):['lowF','lowB'];
      for(const k of ks){if(k==='over'&&y>2.6&&!(p.L.agg>.3&&abs(z)<5.6))continue;bodyFor(k,tmp,s,tb);if(tb.z*s<.45)continue;if(k==='over'&&tb.z*s>HL+1.1)continue;const d=hyp(tb.x-p.x,tb.z-p.z),need=run(Math.max(0,d-slack),vmax)+.14,have=ti-this.t,m=have-need;
        let sc=(k==='over'?2.4+(y>2.25&&y<2.75?.8:0):k[0]==='n'?1.7+y*.6:k[0]==='l'?y*.7:1.1+y*.3)-(k.endsWith('B')||k==='back'?.4:0)-d*.18-have*.55+Math.min(.5,m)*.8;if(want==='smash')sc+=y>2?3:y;
        if(m>=0){if(!best||sc>best.sc)best={sc,k,T:ti,at:{x,y,z},body:{x:tb.x,z:tb.z},press:clamp(1-m/.35,0,1),d}}else if(!best&&(!late||m>late.m))late={m,sc,k,T:ti,at:{x,y,z},body:{x:tb.x,z:tb.z},press:1.4,d,late:true}}}
    return best||late}
  choose(p,q){const R=this.R,A=p.L.agg,y=q.at.y,z=abs(q.at.z),d2=this.doubles,opp=this.team(1-p.team),deep=opp.every(o=>abs(o.z)>4.2),front=opp.some(o=>abs(o.z)<2.6),r=R();
    if(q.k==='over'){if(z<2.6)return r<.75+A*.2?'smash':'drop';if(z<4.7)return r<.3+A*.6?'smash':r<.72+A*.18?'drop':'clear';return r<(d2?.25:.08)+A*.35?'smash':r<(d2?.6:.36)+A*.2+(deep?.12:0)?'drop':'clear'}
    if(q.k[0]==='n')return r<.42?'net':r<.7?'push':'lift';
    if(q.k[0]==='l')return z<2.7?(r<(y<.6?.12:front?.25:.45)?'net':'lift'):r<.62?'lift':r<.85?'drop':'drive';
    return r<.5+A*.15?'drive':r<.75?'drop':'lift'}
  stepRally(){const t=this.t,F=this.fl;
    for(const p of this.p)if(p.stroke&&!p.stroke.done&&!p.stroke.miss&&t>=p.stroke.T){const S=p.stroke,d=hyp(S.body.x-p.x,S.body.z-p.z);if(d>.42||S.F!==F){S.miss=true;S.done=true;this.emit('miss',{p})}else{this.stats.gap.push(d);this.contact(p);return}}
    if(F.net&&!this.netSeen&&t>=F.t0+F.net.t){this.netSeen=true;this.emit('net',{tape:F.net.tape,x:F.net.x,y:F.net.y});for(const p of this.p)if(p.team!==F.by.team||!F.net.tape){p.plan=null;p.hint=null;if(p.stroke&&!p.stroke.done){p.stroke.miss=true;p.stroke.done=true;p.stroke.soft=true}p.re=t+.16;p.read=false;if(!F.net.tape)p.leave=true}}
    if(t>=F.end){this.resolve();return}
    const path=this.netSeen?F:F.ghost,rt=1-F.by.team,T=this.team(rt);
    if(this.human&&rt===0)this.humanTurn(T[0],path);
    else if(T.some(p=>t>=p.re)&&!T.some(p=>p.read)&&!(this.netSeen&&!F.net.tape)){for(const p of T)p.read=true;const g=this.R,l=path.land,out=!this.good(l,F),far=out?Math.max(abs(l.x)-this.W,abs(l.z)-HL,F.serve?.2:0):0;
      const L=T[0].L;if(out&&far>.1+g.in(0,.28)/L.corner&&!(F.serve&&far<.3&&g()<.5)){for(const p of T)p.leave=true}
      else{let q=null,who=null;const C=F.serve?[this.receiver]:T;for(const p of C){const f=this.find(p,path,t+.1);if(!f)continue;f.sc-=(f.late?9:0)-(p.home&&abs(p.home.z-f.body.z)<2?.3:0);if(!q||f.sc>q.sc){q=f;who=p}}if(q){who.plan={...q,F}}else for(const p of T)p.leave=true}}
    // start the swing
    for(const p of this.p)if(p.plan&&!p.stroke?.serve&&!(p.stroke&&!p.stroke.done)&&t>=p.plan.T-p.L.swing&&t<p.plan.T){const q=p.plan,shot=this.choose(p,q);p.stroke={kind:q.k,shot,T:q.T,t0:t,at:q.at,body:q.body,F,q:1,press:q.press,jump:q.k==='over'?clamp(q.at.y-2.42,0,.4)+(shot==='smash'&&p.L.agg>.3?.08:0):0};if(q.at.y>2.6||shot==='smash'&&q.at.y>2.45)p.stroke.jump=Math.max(p.stroke.jump,.14)}}
  // ---- the person playing ----
  press(shot,ax,auto){this.want={shot,ax,t:this.t};if(this.phase==='rally'&&this.fl&&this.fl.by.me)this.want=null}
  humanTurn(p,F){const t=this.t;if(!p.hint&&t>F.t0+.12&&!(this.netSeen&&!this.fl.net.tape)){const q=this.find(p,F,t+.1);p.hint=q||{none:true}}
    const w=this.want;if(!w)return;if(p.stroke&&!p.stroke.done)return;if(t-w.t>.62){this.want=null;const o=OFF.fore;p.stroke={kind:'fore',shot:'drive',T:t+.12,t0:t,at:{x:p.x+p.s*o[0],y:1.3,z:p.z-p.s*o[1]},body:{x:p.x,z:p.z},miss:true};this.emit('whiff',{p});return}
    // first moment the shuttle can really be reached from here, with one quick step
    const q=this.reach(p,F,t,w);if(!q)return;const lead=q.T-w.t,h=p.hint&&p.hint.at;let grade=lead<.36?'Perfect':lead<.5?'Good':'Early';if(h&&q.at.y<h.y-.75&&h.y>1.4)grade='Late';
    let shot=w.shot;const hi=q.k==='over',z=abs(q.at.z);if(shot==='auto')shot=hi?(z<3.2?'smash':'clear'):q.k[0]==='n'?'push':q.k[0]==='l'?'lift':'drive';else if(shot==='smash')shot=hi?'smash':q.k[0]==='l'?'lift':q.k[0]==='n'?'push':'drive';else if(shot==='clear')shot=hi?'clear':'lift';else if(shot==='drop')shot=z<2.7&&!hi?'net':'drop';
    p.stroke={kind:q.k,shot,T:q.T,t0:t,at:q.at,body:q.body,F:this.fl,ax:w.ax,q:{Perfect:.4,Good:.75,Early:1.1,Late:1.1}[grade]*(this.ease||1),grade,press:clamp((q.d-.8)/1.2,0,.6),jump:hi?clamp(q.at.y-2.42,0,.4)+(shot==='smash'?.08:0):0};if(hi&&shot==='smash')p.stroke.jump=Math.max(.16,p.stroke.jump);this.want=null}
  reach(p,F,t,w){const s=p.s;let best=null;const big=this.wide||1.9;for(let ti=t+.11;ti<Math.min(t+.6,F.end-.02);ti+=DT*2){F.at(ti,tmp);const{x,y,z}=tmp;if(z*s<.3||y>2.86||y<.18)continue;const ks=y>1.98?['over']:y>1.02?(abs(z)<1.9?['netF','netB']:['fore','back']):['lowF','lowB'];for(const k of ks){bodyFor(k,tmp,s,tb);if(tb.z*s<.42)continue;const d=hyp(tb.x-p.x,tb.z-p.z),dt=ti-t;if(d>Math.min(big,.12+5.2*Math.max(0,dt-.02)))continue;
        let sc=-d*.7-(k==='back'||k.endsWith('B')?.25:0)-(ti-w.t>.2?(ti-w.t-.2)*2.2:(.2-(ti-w.t))*2)+(k==='over'?.7:k[0]==='l'?-.5:0)+(w.shot==='smash'&&k==='over'?1.2:0);if(!best||sc>best.sc)best={sc,k,T:ti,at:{x,y,z},body:{x:tb.x,z:tb.z},d}}}
    // an early press waits for the shuttle to come nearer
    return best&&(best.T-t<.34||best.k==='over'&&best.T-t<.42)?best:null}
  // ---- end of a rally ----
  resolve(){const F=this.fl,l=F.land,ok=this.good(l,F),h=F.by,w=ok?h.team:1-h.team;this.st=this.stats;const s=this.st;s.rallies++;s.shots+=this.shots;s.len.push(this.shots);const why=ok?'in':F.net&&!F.net.tape||l.z*h.s>0?'net':'out';if(ok)s.winner++;else{s[why]++;if(F.serve)s.serveFault++}
    this.score[w]++;const swap=this.doubles&&w===this.serving;if(swap)this.pos[w].reverse();const was=this.serving;this.serving=w;this.phase='dead';this.pt=0;this.why=why;this.want=null;const A=this.score[w],B=this.score[1-w],end=A>=this.to&&A-B>=2||A>=this.cap;this.over=end?w+1:0;
    this.emit('point',{shot0:F.shot,team:w,why,by:h,end,land:l,shots:this.shots,swap:was!==w});
    for(const p of this.p){p.plan=null;p.hint=null;p.home=null;p.leave=false;if(p.stroke&&!p.stroke.done){p.stroke.done=p.stroke.miss=p.stroke.soft=true}}
    this.plot=this.fast?{k:'quick',until:end?1e9:2.1}:{k:'fetch',n:0,d:.7+this.R()*.9}}
  stepDead(){const t=this.t,Q=this.plot;if(Q.k==='quick'){if(this.pt>Q.until)this.begin();return}
    const F=this.fl,l=Q.l||(Q.l=F.at(F.end+1,{x:0,y:0,z:0})),S=this.server;
    if(this.pt>34){this.reset2();return}
    if(Q.n===0){if(this.pt<Q.d)return;const c=this.p.filter(p=>p.s*l.z>0),a=c.length?c:this.p;a.sort((p,q)=>hyp(p.x-l.x,p.z-l.z)-hyp(q.x-l.x,q.z-l.z));const p=Q.p=a[0],dx=p.x-l.x,dz=p.z-l.z,d=hyp(dx,dz)||1,o=d<.3?0:.42;p.goal={x:l.x+dx/d*o,z:l.z+dz/d*o,v:1.4,walk:true};if(p.goal.z*p.s<.35)p.goal.z=p.s*.35;for(const q of this.p)if(q!==p&&this.R()<.7)q.goal={x:clamp(q.x+this.R.in(-.9,.9),-2.6,2.6),z:q.s*clamp(abs(q.z)+this.R.in(-.5,.9),1.2,6.2),v:.95,walk:true};Q.n=1}
    else if(Q.n===1){const p=Q.p;if(hyp(p.goal.x-p.x,p.goal.z-p.z)<.12){p.face={x:l.x,z:l.z};p.pick={t0:t+.12,at:{...l,y:.05}};Q.n=2;Q.w=t+.12+.52}}
    else if(Q.n===2){if(t>=Q.w){this.fl=null;this.hold=Q.p;Q.n=3;Q.w=t+.6;if(this.over){Q.n=9;Q.w=t+7+this.R()*5;for(const p of this.p){p.pick&&p===Q.p||0;p.goal={x:clamp(p.x*.5+p.i%2*.7-.3,-1.8,1.8),z:p.s*.75,v:1.2,walk:true}}}}}
    else if(Q.n===3){if(t<Q.w)return;const p=Q.p;p.pick=null;const S=this.server,h=this.half();if(p===S){this.toServe(true);return}
      // walk a little if it is far, then hit it gently over to the server
      S.goal={x:S.s*h*(this.doubles?.45:.6),z:S.s*(this.doubles?2.35:2.7),v:1.35,walk:true};const far=abs(p.z)>4.6;p.goal=far?{x:clamp(p.x,-2.4,2.4),z:p.s*4.2,v:1.4,walk:true}:{x:p.x,z:p.z,v:1.3,walk:true};Q.n=4;Q.w=t+8;p.face={x:S.goal.x,z:S.goal.z};S.face={x:p.goal.x,z:p.goal.z}}
    else if(Q.n===4){const p=Q.p,S=this.server;const there=hyp(p.goal.x-p.x,p.goal.z-p.z)<.12&&hyp(S.goal.x-S.x,S.goal.z-S.z)<.12;if(there||t>Q.w){if(!Q.s){Q.s=t+.45;return}if(t<Q.s)return;p.goal=S.goal=null;p.mode=S.mode='play';const u=this.aimAt(p,S),q=OFF.serveF,at={x:p.x+u.r[0]*q[0]+u.f[0]*q[1],y:.85,z:p.z+u.r[1]*q[0]+u.f[1]*q[1]};p.stroke={kind:'serveF',shot:'pass',T:t+.6,t0:t,at,body:{x:p.x,z:p.z},serve:true,pass:true,head:[u.f[0],u.f[1]]};Q.n=5}}
    else if(Q.n===5){const p=Q.p,S=this.server;if(t>=p.stroke.T){const st=p.stroke;st.done=true;const u=this.aimAt(S,p),to={x:S.x+u.f[0]*.42-u.r[0]*.16,y:1.22,z:S.z+u.f[1]*.42-u.r[1]*.16},o=solve(st.at,to,{el:40,step:4,cap:30,clear:.35,yT:1.22});st.dir=o.v;const F=new Flight(st.at,o.v,st.T,false);F.by=p;F.pass=true;this.fl=F;this.hold=null;this.emit('hit',{p,shot:'pass',speed:o.speed,at:st.at,kind:'serveF'});let bt=0,bd=9;const m={x:0,y:0,z:0};for(let u=.25;u<F.T;u+=DT){F.at(F.t0+u,m);const d=hyp(m.x-to.x,m.y-to.y,m.z-to.z);if(d<bd){bd=d;bt=u}}F.at(F.t0+bt,m);S.grab={T:F.t0+bt,at:m};S.face={x:p.x,z:p.z};Q.n=6}}
    else if(Q.n===6){const S=this.server;if(t>=S.grab.T){this.fl=null;this.hold=S;Q.n=7;Q.w=t+.35}}
    else if(Q.n===7){if(t>=Q.w){this.server.grab=null;this.toServe(false)}}
    else if(Q.n===9){if(!Q.m&&this.p.every(p=>hyp(p.goal.x-p.x,p.goal.z-p.z)<.15)){Q.m=1;for(const p of this.p)p.chat=t+Q.w}if(t>Q.w){for(const p of this.p)p.chat=0;this.reset2()}}}
  aimAt(p,q){const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||1,f=[dx/d,dz/d];return{f,r:[-f[1],f[0]]}}
  toServe(self){this.over&&this.reset();this.begin();for(const p of this.p){p.face=null;p.pick=null;p.grab=null}}
  reset(){this.games[this.over-1]++;this.score=[0,0];this.over=0}
  reset2(){const o=this.over;if(o)this.reset();this.fl=null;for(const p of this.p){p.face=p.pick=p.grab=null;p.chat=0}this.begin()}
  // ---- walking and running ----
  move(p){const t=this.t,S=p.stroke;let gx=null,gz=0,vm=p.L.v,ac=ACC;p.auto=false;
    if(S&&!S.done&&!S.serve){const left=S.T-t;if(left>.012){// steer so that feet arrive just when the shuttle does
        const rx=S.body.x-p.x,rz=S.body.z-p.z,k=Math.max(left,.05);let ax=6*rx/(k*k)-4*p.vx/k,az=6*rz/(k*k)-4*p.vz/k;const a=hyp(ax,az),m=p.me?70:46;if(a>m){ax*=m/a;az*=m/a}p.vx+=ax*DT;p.vz+=az*DT;const v=hyp(p.vx,p.vz),q=p.me?7:6.2;if(v>q){p.vx*=q/v;p.vz*=q/v}}p.x+=p.vx*DT;p.z+=p.vz*DT;return}
    if(S&&(S.serve||t<S.T+.14)){const k=Math.exp(-14*DT);p.vx*=k;p.vz*=k;p.x+=p.vx*DT;p.z+=p.vz*DT;return}
    if(p.goal){gx=p.goal.x;gz=p.goal.z;vm=p.goal.v;ac=p.goal.walk?3.2:9;p.mode=p.goal.walk?'walk':'play'}
    else if(this.phase==='rally'){p.mode='play';if(p.me){const i=this.input||{x:0,z:0};let vx=i.x*p.s*vm,vz=-i.z*p.s*vm;const moving=hyp(i.x,i.z)>.15,h=p.hint;
          if(h&&h.body){const dx=h.body.x-p.x,dz=h.body.z-p.z,d=hyp(dx,dz),k=moving?0:d<1.1?Math.max(.55,this.help||0):this.help||0;if(!moving&&d>.04){const v=Math.min(vm*k,Math.sqrt(2*ACC*.7*d));vx=dx/d*v;vz=dz/d*v}}else if(!moving&&this.fl.by.me&&(this.help||0)>0&&p.home){const dx=p.home.x-p.x,dz=p.home.z-p.z,d=hyp(dx,dz);if(d>.1){const v=Math.min(vm*this.help*.8,Math.sqrt(2*8*d));vx=dx/d*v;vz=dz/d*v}}
          const ex=vx-p.vx,ez=vz-p.vz,e=hyp(ex,ez),m=24*DT;const k=e>m?m/e:1;p.vx+=ex*k;p.vz+=ez*k;p.x=clamp(p.x+p.vx*DT,-HW-1.1,HW+1.1);p.z=p.s*clamp((p.z+p.vz*DT)*p.s,.5,HL+1.2);return}
      if(p.plan&&t>=p.re){const q=p.plan,left=q.T-t;if(left>.02){gx=q.body.x;gz=q.body.z;const d=hyp(gx-p.x,gz-p.z);ac=ACC*1.15;vm=Math.min(vm*1.05,Math.max(1.2,d/Math.max(.12,left-.28)))}}
      else if(p.leave){gx=p.x;gz=p.z;vm=.1;ac=7}else if(p.home&&(this.fl.by.team===p.team||t>=p.re)){gx=p.home.x;gz=p.home.z;vm*=.82}else{gx=p.x;gz=p.z}}
    if(gx===null){gx=p.x;gz=p.z}
    const mate=this.doubles?this.p.find(q=>q.team===p.team&&q!==p):null;let dx=gx-p.x,dz=gz-p.z,d=hyp(dx,dz),v=d<.03?0:Math.min(vm,Math.sqrt(2*ac*.6*d)),wx=d?dx/d*v:0,wz=d?dz/d*v:0;
    if(mate){const mx=p.x-mate.x,mz=p.z-mate.z,m=hyp(mx,mz);if(m<.95&&m>1e-3&&!p.plan){const k=(.95-m)*2.5;wx+=mx/m*k;wz+=mz/m*k}}
    const ex=wx-p.vx,ez=wz-p.vz,e=hyp(ex,ez),m=ac*DT,k=e>m?m/e:1;p.vx+=ex*k;p.vz+=ez*k;p.x+=p.vx*DT;p.z+=p.vz*DT;if(p.z*p.s<.3)p.z=p.s*.3}
}
