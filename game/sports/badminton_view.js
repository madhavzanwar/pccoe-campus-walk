// How the badminton players and gear look and move. Uses athlete.js bodies.
// The stroke tables (KEYS) and the way a swing is bent to meet the ball are adapted from "pickleball"
// (MIT, Copyright (c) 2026 panther37027, licenses/pickleball-MIT.txt); net shots, backhand lifts, footwork, jump and serve are new for badminton.
// Shuttle turning cork first follows shuttle-attitude.js, and the racket and shuttle sizes follow the models, of "3D badminton simulation"
// (MIT, Copyright (c) 2026 microbot, licenses/shuttle-MIT.txt), rebuilt here as light shapes.
import * as THREE from 'three';
import {Squad,Athlete,ease,clamp} from '../athlete.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,k)=>a+(b-a)*k,abs=Math.abs,DEG=Math.PI/180;
export const FLOOR=.056,LEN=.48,TILT=33*DEG;
// ---- feet stay flat and planted: legs bend to them ----
const s0=[new THREE.Matrix4(),new THREE.Matrix4()],a0=V(),a1=V(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),m3=new THREE.Matrix4(),eu=new THREE.Euler();
export class Players extends Squad{
  reach(a,L,T,w,pole){const leg=L===a.kit.lim.RF?'RF':L===a.kit.lim.LF?'LF':null;if(!leg)return super.reach(a,L,T,w,pole);const M=a.M,C=L[2],J=a.kit.J[C[0]];a0.copy(J).applyMatrix4(M[C[0]]);C.forEach((k,i)=>s0[i].copy(M[k]));super.reach(a,L,T,w,pole);a1.copy(J).applyMatrix4(M[C[0]]);
    const o=a[leg],yaw=o&&o.yaw!==undefined?wrap(o.yaw-a.f)*o.w:0,pitch=o?.tip?o.tip*o.w:0;m1.makeRotationFromEuler(eu.set(pitch,yaw,0,'YXZ'));m2.makeTranslation(-a0.x,-a0.y,-a0.z);m3.makeTranslation(a1.x,a1.y,a1.z).multiply(m1).multiply(m2);C.forEach((k,i)=>M[k].copy(s0[i]).premultiply(m3))}
}
// ---- strokes: own frame, metres. x = right, y = up, z = to the net. Seconds from the hit. Turns in degrees, + = to the left ----
const round=t=>[-t[2],.08,t[0]],over=t=>[0,-t[2],t[1]],under=t=>[0,t[2],-t[1]],k=(t,hips,chest,wrist,tip,palm,off)=>({t,hips,chest,wrist,tip,palm:palm(tip),off});
const KEYS={
  fore:[k(-.32,-32,-50,[.42,1.2,-.1],[.4,.75,-.35],round,[.02,1.2,.42]),k(-.16,-38,-68,[.52,1.16,-.3],[.4,.35,-.85],round,[-.02,1.22,.45]),k(-.07,-24,-36,[.58,1.12,-.04],[.6,.05,-.8],round,[-.12,1.22,.42]),k(0,-12,0,[.42,1.14,.36],[.93,.12,.25],round,[-.3,1.2,.26]),k(.05,-6,12,[.25,1.2,.56],[.4,.2,.88],round,[-.36,1.18,.18]),k(.12,2,24,[0,1.28,.54],[-.55,.38,.7],round,[-.38,1.12,.1]),k(.22,8,30,[-.16,1.32,.42],[-.8,.5,.1],round,[-.36,1.1,.08]),k(.36,8,28,[-.14,1.3,.38],[-.7,.62,.1],round,[-.34,1.08,.12])],
  back:[k(-.32,30,48,[-.2,1.2,.26],[-.5,.75,-.25],round,[-.38,1.1,.1]),k(-.16,38,64,[-.32,1.16,.16],[-.5,.35,-.75],round,[-.42,1.06,.02]),k(-.07,32,50,[-.32,1.12,.32],[-.85,.12,-.45],round,[-.46,1.08,-.06]),k(0,24,34,[-.2,1.14,.5],[-.95,.1,.2],round,[-.52,1.08,-.16]),k(.05,20,26,[.02,1.2,.6],[-.6,.2,.75],round,[-.54,1.06,-.2]),k(.12,16,16,[.24,1.26,.56],[.1,.42,.9],round,[-.54,1.04,-.2]),k(.22,10,6,[.4,1.3,.42],[.5,.6,.6],round,[-.5,1.04,-.12]),k(.36,8,4,[.42,1.3,.38],[.4,.75,.5],round,[-.46,1.04,-.02])],
  over:[k(-.32,-48,-66,[.42,1.52,-.1],[0,.95,-.2],over,[-.14,1.84,.36]),k(-.16,-50,-74,[.4,1.66,-.22],[0,.2,-.97],over,[-.14,1.9,.34]),k(-.07,-24,-30,[.32,1.84,-.04],[.05,-.05,-.99],over,[-.22,1.58,.4]),k(0,2,10,[.22,1.92,.2],[.06,.97,.24],over,[-.2,1.25,.3]),k(.05,10,24,[.12,1.76,.48],[-.05,.35,.93],over,[-.18,1.14,.2]),k(.12,18,36,[-.04,1.4,.58],[-.2,-.45,.85],over,[-.2,1.08,.14]),k(.22,22,42,[-.2,1.04,.46],[-.4,-.88,.2],over,[-.24,1.06,.08]),k(.36,20,38,[-.2,1.0,.42],[-.4,-.85,.25],over,[-.26,1.06,.1])],
  lowF:[k(-.32,-14,-24,[.42,1.05,.05],[.35,.6,-.3],under,[-.35,1.1,.1]),k(-.16,-22,-38,[.46,.95,-.14],[.35,-.35,-.8],under,[-.45,1.05,-.05]),k(-.07,-14,-22,[.42,.84,.12],[.3,-.85,-.35],under,[-.5,1.05,-.1]),k(0,-4,0,[.3,.86,.5],[.3,-.62,.68],under,[-.55,1.05,-.15]),k(.05,2,8,[.22,1.02,.6],[.18,-.1,.96],under,[-.55,1.05,-.15]),k(.12,8,16,[.08,1.26,.58],[0,.5,.85],under,[-.5,1.05,-.1]),k(.22,12,24,[-.08,1.44,.46],[-.2,.85,.45],under,[-.42,1.05,0]),k(.36,10,20,[-.08,1.42,.42],[-.2,.88,.4],under,[-.36,1.05,.08])],
  lowB:[k(-.32,14,28,[-.12,1.08,.3],[-.55,.5,.1],round,[-.4,1.1,-.02]),k(-.16,20,40,[-.24,1.0,.28],[-.8,-.1,-.35],round,[-.5,1.05,-.14]),k(-.07,16,30,[-.24,.92,.4],[-.75,-.6,.05],round,[-.55,1.05,-.2]),k(0,10,18,[-.14,.92,.58],[-.5,-.5,.7],round,[-.58,1.05,-.24]),k(.05,8,12,[-.04,1.06,.64],[-.2,.05,.97],round,[-.58,1.05,-.22]),k(.12,4,6,[.1,1.26,.6],[.05,.6,.8],round,[-.54,1.05,-.16]),k(.22,2,0,[.2,1.4,.48],[.2,.88,.4],round,[-.46,1.05,-.04]),k(.36,2,0,[.22,1.38,.42],[.15,.9,.4],round,[-.38,1.05,.05])],
  netF:[k(-.32,-8,-14,[.3,1.15,.42],[.1,.7,.6],under,[-.35,1.12,.05]),k(-.16,-10,-16,[.32,1.14,.5],[.2,.45,.8],under,[-.48,1.08,-.1]),k(-.07,-8,-12,[.3,1.12,.58],[.25,.2,.94],under,[-.52,1.08,-.15]),k(0,-6,-8,[.26,1.12,.64],[.22,.12,.96],under,[-.55,1.08,-.18]),k(.05,-5,-6,[.25,1.14,.66],[.18,.18,.96],under,[-.55,1.08,-.18]),k(.12,-3,-4,[.24,1.17,.64],[.12,.3,.93],under,[-.5,1.08,-.12]),k(.22,-2,-2,[.22,1.18,.56],[.05,.5,.85],under,[-.42,1.08,-.02]),k(.36,0,0,[.2,1.18,.48],[-.05,.65,.75],under,[-.34,1.08,.1])],
  netB:[k(-.32,8,18,[.02,1.15,.42],[-.3,.7,.6],round,[-.4,1.1,0]),k(-.16,10,22,[-.08,1.14,.5],[-.5,.45,.7],round,[-.5,1.08,-.12]),k(-.07,8,18,[-.1,1.12,.6],[-.45,.2,.85],round,[-.54,1.08,-.18]),k(0,6,14,[-.1,1.12,.66],[-.38,.12,.92],round,[-.56,1.08,-.2]),k(.05,5,12,[-.08,1.14,.66],[-.32,.18,.93],round,[-.55,1.08,-.18]),k(.12,4,8,[-.04,1.17,.64],[-.25,.3,.92],round,[-.5,1.08,-.12]),k(.22,2,4,[.04,1.18,.56],[-.2,.5,.85],round,[-.42,1.08,-.02]),k(.36,0,0,[.12,1.18,.48],[-.15,.65,.75],round,[-.34,1.08,.1])],
  serveB:[k(-.32,6,10,[.2,1.16,.24],[-.42,-.55,.55],round,[-.1,1.02,.6]),k(-.16,8,14,[.18,1.17,.16],[-.45,-.6,.4],round,[-.1,1.02,.6]),k(-.07,7,12,[.18,1.16,.2],[-.45,-.6,.45],round,[-.1,1.02,.6]),k(0,5,8,[.2,1.16,.34],[-.42,-.5,.7],round,[-.12,1.02,.6]),k(.05,4,6,[.22,1.17,.42],[-.35,-.25,.88],round,[-.2,1.0,.52]),k(.12,3,4,[.24,1.2,.48],[-.25,.1,.95],round,[-.28,1.0,.45]),k(.22,2,2,[.24,1.22,.48],[-.2,.35,.9],round,[-.3,1.02,.4]),k(.36,0,0,[.24,1.2,.46],[-.2,.5,.85],round,[-.3,1.05,.38])]};
KEYS.serveF=[k(-.32,-26,-36,[.44,1.02,-.12],[.2,-.2,-.95],under,[.12,1.15,.5]),k(-.16,-24,-34,[.44,.92,-.22],[.2,-.6,-.75],under,[.05,1.15,.48]),k(-.07,-14,-20,[.38,.84,.02],[.18,-.92,-.3],under,[-.15,1.12,.4]),...KEYS.lowF.slice(3)];
const ELBOW={fore:[.6,-.8,-.35],back:[.35,-.95,.1],over:[.85,-.1,-.4],lowF:[.6,-.5,-.6],lowB:[.55,-.75,-.1],netF:[.6,-.8,-.1],netB:[.6,-.8,0],serveB:[.9,-.1,0],serveF:[.6,-.4,-.7]};
// how big the swing is before and after the hit
const SIZE={clear:[1,1],smash:[1,1.05],drop:[.85,.45],drive:[.8,.8],lift:[.75,.85],net:[.7,.6],push:[.85,1],short:[1,1],high:[1,1],pass:[.7,.6]};
const unit=v=>{const n=Math.hypot(...v);return v.map(q=>q/n)};
// channels: 0 hips, 1 chest, 2-4 middle of the racket head, 5-7 racket pointing, 8-10 palm, 11-13 free hand
const TAB={};for(const n in KEYS){const K=KEYS[n],t=K.map(q=>q.t),v=K.map(q=>{const d=unit(q.tip);return[q.hips*DEG,q.chest*DEG,...q.wrist.map((w,i)=>w+d[i]*LEN),...d,...unit(q.palm),...q.off]}),s=v.map((a,i)=>a.map((_,c)=>i===0||i===t.length-1?0:(v[i+1][c]-v[i-1][c])/(t[i+1]-t[i-1])));TAB[n]={t,v,s}}
const sample=(T,tau,out,a,b,size)=>{const{t,v,s}=T;let i=0;while(i<t.length-2&&tau>t[i+1])i++;const h=t[i+1]-t[i],x=(tau-t[i])/h,x2=x*x,x3=x2*x,h2=3*x2-2*x3,p=(x3-2*x2+x)*h,q=(x3-x2)*h;for(let c=a;c<b;c++){const y=(1-h2)*v[i][c]+h2*v[i+1][c]+p*s[i][c]+q*s[i+1][c],k=v[3][c];out[c]=k+(y-k)*size}};
const pose=(f,tip,palm,off,h=0,c=0)=>{const d=unit(tip);return[h,c,...f.map((w,i)=>w+d[i]*LEN),...d,...unit(palm),...off]};
const READY=pose([.2,1.13,.4],[-.3,.72,.62],[-.9,.1,-.35],[-.26,1.14,.38]),SERVE=pose([.24,1.1,.2],[-.4,-.5,.55],[-.7,.1,-.7],[-.1,1.04,.52]),SERVEF=pose([.4,1.02,0],[.2,-.1,-.6],[0,-.9,.1],[.1,1.15,.46],-.4,-.6);
const T0=V(),T1=V(),T2=V(),X0=V(),R0=V(),O0=V(),Y0=V(),Z0=V(),C0=V(),SH=V(),D0=V(),UP=V(0,1,0),H=new THREE.Matrix4(),TQ=new THREE.Matrix4().makeRotationZ(-TILT);
const STANCE={RF:[.2,-.06,-.22],LF:[-.2,.06,.22]};// right, forward, turned out
const LEGS=['RF','LF'];
export class Look{
  // one player: a = Athlete, c = {X,Y} middle of the court on the map
  constructor(a,c){this.a=a;this.c=c;this.P=Float64Array.from(READY);this.S=new Float64Array(14);this.feet={RF:{x:0,z:0,yaw:0,u:1,lift:0,tip:0},LF:{x:0,z:0,yaw:0,u:1,lift:0,tip:0}};this.init=false;this.pw=1;this.f=null;this.cr=.08;this.sp=0;a.R={p:V(),w:1,aim:V(0,1,0),face:V(1,0,0),pole:V()};a.L={p:V(),w:1,pole:V()};a.RF={p:V(),w:0};a.LF={p:V(),w:0};a.R.w=a.L.w=0;a.side=a.lean=a.twist=0;this.lk=0;this.pt=0;this.root=V();this.sv=V();this.sx=null}
  // t = time to show, dt = since the last picture, look = shuttle place in the 3D world or null
  pre(p,m,t,dt,look){const a=this.a,c=this.c,ex=t-m.t,x=p.x+p.vx*ex,z=p.z+p.vz*ex,sp=Math.hypot(p.vx,p.vz),S=p.stroke,E=k=>1-Math.exp(-k*dt);
    // which way the body looks
    let dx=0,dz=-p.s;const walk=p.mode==='walk'&&!S&&!p.pick;if(S?.head){dx=S.head[0];dz=S.head[1]}else if(p.pick||p.grab||(!walk||sp<.25)&&p.face){const q=p.pick?p.pick.at:p.face;if(q){dx=q.x-x;dz=q.z-z}}else if(walk&&sp>.25){dx=p.vx;dz=p.vz}else if(look&&!walk){const lx=-(look.z+c.Y)-x,lz=look.x-c.X-z;if(lz*-p.s>.5)dx=clamp(lx/Math.max(2.5,abs(lz)),-.7,.7)}
    const want=Math.atan2(dx,dz);if(this.f===null)this.f=want;const turn=wrap(want-this.f),rate=walk||p.pick||p.grab||S?.head?4.5:6;this.f=wrap(this.f+clamp(turn*E(rate*1.6),-rate*1.4*dt,rate*1.4*dt));const f=this.f;
    this.pw+=clamp((walk?0:1)-this.pw,-3.6*dt,4.5*dt);const pw=ease(this.pw);this.sp+=(sp-this.sp)*E(9);
    a.clip='idle';a.clip2='walk';a.mix=(1-pw)*ease((this.sp-.08)/.45);a.rate=a.mix>.02?Math.max(.55,this.sp):1;
    const F=X0.set(Math.cos(f),0,-Math.sin(f)),Rv=R0.set(Math.sin(f),0,Math.cos(f)),O=O0.set(c.X+z,FLOOR,-c.Y-x),own=(r,u,w,o)=>o.copy(O).addScaledVector(Rv,r).addScaledVector(F,w).setY(FLOOR+u);
    // pose of the arms and trunk
    let base=READY,el=ELBOW.fore,crouch=.1,side=0,lean=.16,jump=0,meet=0,lunge=0,tau=9;const srv=m.phase==='set'&&m.server===p&&m.hold===p&&!walk&&sp<.5;if(srv&&!S)base=p.high&&!m.doubles&&!p.me?SERVEF:SERVE;const P=this.P;for(let i=0;i<14;i++)P[i]+=(base[i]-P[i])*E(7);
    if(S&&!S.soft){tau=t-S.T;const kind=S.kind,sz=SIZE[S.shot]||[1,1],T=TAB[kind],u=clamp(tau,-.32,.36),size=u<0?sz[0]:sz[1],st=this.S;if(this.s!==S){this.s=S;this.from=Float64Array.from(P)}
      sample(T,u,st,0,5,size);sample(T,u*size,st,5,11,1);sample(T,u,st,11,14,size);el=ELBOW[kind];
      const K=T.v[3];let bx=K[2],by=K[3],bz=K[4];if(!S.miss){const q=tau<0?ease(1+tau/.2):1;T0.set(c.X+S.at.z,FLOOR+S.at.y,-c.Y-S.at.x).sub(T1.set(c.X+lerp(S.body.z,z,q),FLOOR,-c.Y-lerp(S.body.x,x,q)));bx=T0.dot(Rv);by=T0.y;bz=T0.dot(F)}
      const ov=kind==='over';jump=ov&&S.jump?S.jump:0;meet=u<0?ease(1+u/.17):1-ease(u/.3);const body=u<0?ease(1+u/.34):1-ease((u-.06)/.34),level=u<0?ease(1+u/.3):meet,low=clamp(1.05-by,0,.95);
      st[2]+=(bx-K[2])*meet;st[3]+=(by-K[3])*level;st[4]+=(bz-K[4])*meet;if(S.shot==='lift'&&u>0)st[3]+=.12*ease(u/.25);
      const LW=kind[0]==='l'||kind[0]==='n';lunge=LW&&S.shot!=='pass'?body:0;crouch=.1+low*.3*body+lunge*.13;lean=.12+body*(LW?.12+low*.3:0);
      if(kind==='fore'||kind==='back')side=clamp((abs(bx)-.75)*.5,0,.35)*Math.sign(bx)*body;
      if(ov){lean+=u<0?-.2*Math.min(1,-u/.12):.26*ease(u/.15)*sz[1];side=clamp((bx-.3)*.6,-.4,.4)*body;st[5]+=clamp(bx-K[2],-.6,.6)*meet}
      if(S.serve){crouch=.07;lean=.1}
      const t0=S.T-S.t0,wi=ease((t-S.t0)/Math.min(.2,t0*.6)),wo=1-ease((tau-.3)/.25),fr=this.from;for(let i=0;i<14;i++)P[i]=lerp(READY[i],lerp(fr[i],st[i],wi),wo)}
    else this.s=null;
    // a jump for high shuttles: highest at the hit
    let air=0;if(jump){const T=.27,q=1-(tau*tau)/(T*T);air=q>0?jump*q:0;if(tau<-T&&tau>-T-.2)crouch+=.12*Math.sin((tau+T+.2)/.2*Math.PI);if(tau>T&&tau<T+.25)crouch+=.14*Math.sin((tau-T)/.25*Math.PI)}
    // small ready hop when the other side hits
    const hp=t-p.hop;if(hp>-.02&&hp<.34&&!S&&!walk){crouch+=.07*Math.sin(clamp((hp-.1)/.24,0,1)*Math.PI);if(hp<.16)air=Math.max(air,.035*Math.sin(clamp(hp/.16,0,1)*Math.PI))}
    crouch+=clamp(this.sp*.018,0,.07);if(!S)lean+=clamp(this.sp*.02,0,.08);
    // picking the shuttle up from the floor
    let pk=0;if(p.pick){const q=(t-p.pick.t0)/1.15;pk=q<=0?0:q<.45?ease(q/.45):q<1?1-ease((q-.45)/.55):0}
    this.cr+=(crouch-this.cr)*E(S?26:12);a.crouch=lerp(0,this.cr,pw)+pk*.42;a.lean+=(lerp(.02,lean,pw)+pk*.62-a.lean)*(S?1:E(12));a.side+=(side*pw-a.side)*(S?1:E(10));
    // racket direction, palm, then the wrist so that the racket head is just at the wanted place
    const tip=T0.set(0,0,0).addScaledVector(Rv,P[5]).addScaledVector(UP,P[6]).addScaledVector(F,P[7]).normalize(),pal=T1.set(0,0,0).addScaledVector(Rv,P[8]).addScaledVector(UP,P[9]).addScaledVector(F,P[10]);pal.addScaledVector(tip,-pal.dot(tip));if(pal.lengthSq()<1e-4)pal.copy(F).addScaledVector(tip,-F.dot(tip));pal.normalize();
    C0.crossVectors(pal,tip);const cT=Math.cos(TILT),sT=Math.sin(TILT),yh=Y0.copy(tip).multiplyScalar(cT).addScaledVector(C0,-sT),xh=Z0.copy(tip).multiplyScalar(sT).addScaledVector(C0,cT);
    const wr=own(P[2],P[3],P[4],T2).addScaledVector(tip,-LEN).addScaledVector(xh,-.082).addScaledVector(pal,-.03);
    // if the arm is too short, the whole body goes a bit nearer
    const ch=P[1]*pw,sh=own(.2*Math.cos(ch)+Math.sin(a.side)*.45,1.43-a.crouch-(1-Math.cos(a.lean))*.45+air,.2*Math.sin(ch)+Math.sin(a.lean)*.45,SH),d=D0.subVectors(wr,sh),L=d.length(),root=this.root;let up=0;root.set(0,0,0);if(meet>0&&L>.45&&S&&!S.miss){const e=(L-.45)*meet/L;root.set(d.x*e,0,d.z*e);up=d.y*e;const rl=Math.hypot(root.x,root.z);if(rl>.5)root.multiplyScalar(.5/rl)}
    if(up<0)a.crouch=Math.min(.55,a.crouch-up);else if(up>0){const q=Math.min(up,a.crouch*.9);a.crouch-=q;up-=q}const h=air+Math.max(0,up);
    a.x=O.x+root.x;a.y=-(O.z+root.z);a.h=FLOOR+h;a.f=wrap(f+P[0]*pw);a.twist=(P[1]-P[0])*pw;
    a.R.p.copy(wr);{const K=a.kit,q=K.cx??=-T0.subVectors(K.J[K.b['R Hand']],K.J[K.b['R Forearm']]).normalize().y;a.R.aim.copy(yh).multiplyScalar(Math.sqrt(1-q*q)).addScaledVector(xh,q)}a.R.face.copy(pal).negate();a.R.pole.set(0,0,0).addScaledVector(Rv,el[0]).addScaledVector(UP,el[1]).addScaledVector(F,el[2]);a.R.w=pw;
    own(P[11],P[12]-Math.max(0,a.crouch-.1),P[13],a.L.p).add(root);a.L.p.y+=h*.6;a.L.pole.set(0,0,0).addScaledVector(Rv,-.6).addScaledVector(UP,-.7).addScaledVector(F,-.3);a.L.w=pw*.95;
    // free hand holds the shuttle, then lets it go just before the serve
    this.sx=null;if(m.hold===p&&S&&S.serve&&!S.done){const B=S.kind==='serveB',r=B?-.035:-.25,s=this.sv.set(c.X+S.at.z,FLOOR+S.at.y,-c.Y-S.at.x);if(tau>r){if(!B)s.y+=4.905*(.0625-(tau+.25)*(tau+.25))+.0;this.sx=s}else{const k=ease((t-S.t0)/.22);if(!B)s.y+=.306;a.L.p.lerp(D0.copy(s).addScaledVector(F,-.05).addScaledVector(Rv,-.045).setY(s.y+.055),k);a.L.w=1;this.k=k;this.sx=s}}
    if(pk>0){a.L.p.set(c.X+p.pick.at.z,FLOOR+.1,-c.Y-p.pick.at.x);a.L.w=pk;a.R.w*=1-pk*.6}
    if(p.grab){const g=p.grab,u=t-g.T,q=u<0?ease(1+u/.45):1-ease((u-.1)/.4);if(q>0){const G=D0.set(c.X+g.at.z,FLOOR+g.at.y-.02,-c.Y-g.at.x);if(a.L.w<.5){a.L.p.copy(G);a.L.w=q}else a.L.p.lerp(G,q)}}
    // eyes on the shuttle
    let lk=0,pi=-a.lean*.5;if(look){const ex=look.x-a.x,ez=look.z+a.y,ang=wrap(Math.atan2(-ez,ex)-a.f-a.twist);lk=abs(ang)>2.2?0:clamp(ang,-1.1,1.1);pi=clamp(-Math.atan2(look.y-FLOOR-1.6,Math.max(.6,Math.hypot(ex,ez)))-a.lean*.8,-.8,.5)}const g=E(walk?4:11);this.lk+=(lk-this.lk)*g;this.pt+=(pi-this.pt)*g;a.look=this.lk;a.pitch=this.pt;
    this.step(p,O,F,Rv,sp,dt,tau,S,lunge,h,pw,a.f,root)}
  // footwork: each foot stays where it is until the body has moved, then takes a quick step
  step(p,O,F,Rv,sp,dt,tau,S,lunge,air,pw,yaw,root){const a=this.a,q=this.feet,ank=a.kit.ank??=a.joint('R Foot').y-a.h,vx=p.vz,vz=-p.vx,fx=Math.cos(yaw),fz=-Math.sin(yaw),rx=Math.sin(yaw),rz=Math.cos(yaw),wide=S&&!S.serve?1.35:1.12;
    const want=(n,la)=>{const o=STANCE[n],r=o[0]*wide,f=o[1]*wide,T=T0.copy(O);if(lunge>0)n==='RF'?T.addScaledVector(Rv,.16).addScaledVector(F,.2+lunge*.42):T.addScaledVector(Rv,-.16).addScaledVector(F,-.28*lunge);else{T.x+=rx*r+fx*f;T.z+=rz*r+fz*f}T.x+=vx*la+root.x*.8;T.z+=vz*la+root.z*.8;return T};
    if(!this.init||pw<.02){for(const n of LEGS){const T=want(n,0),g=q[n];g.x=T.x;g.z=T.z;g.yaw=yaw+STANCE[n][2];g.u=1;g.lift=g.tip=0}this.init=true}
    const fly=air>.045;
    for(const n of LEGS){const g=q[n];if(fly){const T=want(n,.05),e=Math.min(1,dt*14);g.x+=(T.x-g.x)*e;g.z+=(T.z-g.z)*e;g.u=1;g.lift=air;g.tip=.5;g.yaw+=wrap(yaw+STANCE[n][2]-g.yaw)*e;g.air=true;continue}if(g.air){g.air=false;g.lift=0;g.tip=0}
      if(g.u<1){g.u=Math.min(1,g.u+dt/g.d);const T=want(n,(1-g.u)*g.d+g.d*.42),k=ease(g.u);g.x=lerp(g.x0,T.x,k);g.z=lerp(g.z0,T.z,k);g.yaw=g.y0+wrap(yaw+STANCE[n][2]-g.y0)*k;g.lift=g.h*Math.sin(Math.PI*g.u);g.tip=sp>1.2?.45*Math.sin(Math.PI*Math.min(1,g.u*1.6))*(1-g.u)-.5*g.u*(1-g.u):0}else{g.lift*=.6;g.tip*=.6}}
    if(!fly){const go=n=>{const g=q[n];g.u=0;g.x0=g.x;g.z0=g.z;g.y0=g.yaw;g.d=clamp(.29-.034*sp,.15,.29);g.h=.035+.028*Math.min(4,sp)},er=n=>{const g=q[n],T=want(n,.03);return g.u<1?-1:Math.hypot(T.x-g.x,T.z-g.z)+abs(wrap(yaw+STANCE[n][2]-g.yaw))*.14},ea=er('RF'),eb=er('LF'),th=(sp>.5?.1:.13)*(S&&tau>-.16&&tau<.12&&!S.serve?3:1),free=g=>g.u>=1||g.u>.72&&sp>2;
      if(ea>=eb&&ea>th&&free(q.LF))go('RF');else if(eb>ea&&eb>th&&free(q.RF))go('LF')}
    for(const n of LEGS){const g=q[n],T=a[n];T.p.set(g.x,FLOOR+ank+g.lift+Math.max(0,g.tip)*.05,g.z);T.w=pw;T.yaw=g.yaw;T.tip=g.tip}}
  // the racket really is where the hand is
  racket(M){this.a.hand('R',H);return M.multiplyMatrices(H,TQ)}
  sweet(o){return o.set(0,LEN,0).applyMatrix4(this.racket(m1))}
  // shuttle in the free hand
  shuttle(o){if(this.sx&&(this.k>=1||this.s?.kind==='serveF'&&false))return o.copy(this.sx);const h=this.a.hand('L',H).elements;o.set(h[12]+h[0]*.05,h[13]+h[1]*.05-.02,h[14]+h[2]*.05);return this.sx?o.lerp(this.sx,this.k??1):o}
}
// ---- racket, strings, shuttle ----
export const canvas=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(!o.raw)t.colorSpace=THREE.SRGBColorSpace;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const merge=L=>{const p=[],n=[],u=[],c=[],ix=[],v=V(),q=new THREE.Color(),nm=new THREE.Matrix3();for(const{g,m,col='#ffffff'}of L){const b=p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;q.set(col);if(m)nm.getNormalMatrix(m);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(m)v.applyMatrix4(m);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i);if(m)v.applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);u.push(U?U.getX(i):0,U?U.getY(i):0);c.push(q.r,q.g,q.b)}if(g.index)for(const i of g.index.array)ix.push(i+b);else for(let i=0;i<P.count;i++)ix.push(i+b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g};
export const mat=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz));
// racket: middle of the fist at 0, +Y to the head, strings face +Z. 0.675 m long, head 0.23 x 0.29
export function racketGeo(){const e=[],A=.112,B=.142,cy=LEN;class El extends THREE.Curve{getPoint(t,o=V()){const a=t*6.28318-Math.PI/2;return o.set(A*Math.cos(a)*(1-.05*Math.sin(a)),cy+B*Math.sin(a),0)}}
  const cl=(r1,r2,y0,y1,s=10)=>({g:new THREE.CylinderGeometry(r2,r1,y1-y0,s,1),m:mat(0,(y0+y1)/2,0)});
  e.push({g:new THREE.TubeGeometry(new El(),44,.0056,6,true),m:mat(0,0,0,0,0,0,1,1,1.15)},{...cl(.0042,.0036,.11,cy-B+.004,8),col:'#d8dce0'},{...cl(.0052,.009,cy-B-.028,cy-B+.006,8)},{...cl(.0135,.0085,.075,.115),col:'#e9e9e9'},{...cl(.0142,.0138,-.075,.08),col:'#2a2c30'},{...cl(.0165,.0165,-.085,-.072),col:'#2a2c30'});for(let i=0;i<9;i++)e.push({g:new THREE.TorusGeometry(.0141,.0007,4,12),m:mat(0,-.066+i*.016,0,Math.PI/2+.22),col:'#4a4d53'});return merge(e)}
export function stringsGeo(){const s=new THREE.Shape(),A=.108,B=.138;for(let i=0;i<=36;i++){const a=i/36*6.28318;s[i?'lineTo':'moveTo'](A*Math.cos(a)*(1-.05*Math.sin(a)),B*Math.sin(a))}const g=new THREE.ShapeGeometry(s),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,(P.getX(i)+.15)/.3,(P.getY(i)+.15)/.3);g.translate(0,LEN,0);return g}
export const stringsTex=()=>canvas(512,512,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,0,w,w);g.strokeStyle='rgba(250,250,245,.95)';g.lineWidth=2.4;for(let i=0;i<26;i++){const q=6+i*20;g.beginPath();g.moveTo(q,0);g.lineTo(q,w);g.moveTo(0,q);g.lineTo(w,q);g.stroke()}});
// feather shuttle: cork at -Y, 16 feathers, about 8.7 cm long
export function shuttleGeo(){const e=[],cork=new THREE.LatheGeometry([[.0001,-.0265],[.006,-.0255],[.0105,-.022],[.0128,-.016],[.0132,-.008],[.013,0],[.0001,0]].map(q=>new THREE.Vector2(...q)),14);e.push({g:cork,col:'#f3efe2'},{g:new THREE.CylinderGeometry(.0134,.0134,.005,14,1,true),m:mat(0,-.0035,0),col:'#2c8a4b'});
  for(let i=0;i<16;i++){const r=new THREE.Matrix4().makeRotationY(i/16*6.28318);e.push({g:new THREE.CylinderGeometry(.0006,.0009,.066,4),m:r.clone().multiply(mat(.0232,.031,0,0,0,-.36)),col:'#fbfbf6'});const w=new THREE.BufferGeometry(),p=[],ix=[],nn=[];for(let j=0;j<=5;j++){const y=.026+j/5*.037,ww=[.0025,.0052,.0064,.0068,.0062,.003][j],rr=.0112+(y+.002)*.3766;for(const s of[-1,1]){p.push(rr+.0006*s,y,s*ww);nn.push(.93,-.35,.15*s)}if(j){const q=j*2;ix.push(q-2,q,q-1,q-1,q,q+1)}}w.setAttribute('position',new THREE.Float32BufferAttribute(p,3));w.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));w.setIndex(ix);e.push({g:w,m:r})}
  for(const y of[.012,.022])e.push({g:new THREE.TorusGeometry(.0128+y*.36,.0006,4,20),m:mat(0,y,0,Math.PI/2),col:'#e8e6da'});const g=merge(e);g.translate(0,-.012,0);return g}
export {Athlete,V,wrap,lerp};
