// Bodies for the table tennis room: planted feet, quick side steps, bat strokes that meet the ball, looking at the ball.
import * as THREE from 'three';
import {Squad,ease,clamp} from '../athlete.js';
export {ease,clamp};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const FLOOR=.06,GRIP=.62,SWEET=.135;            // GRIP = angle between thumb line and blade, SWEET = fist to middle of the blade
const cg=Math.cos(GRIP),sg=Math.sin(GRIP),tmpM=[new THREE.Matrix4(),new THREE.Matrix4()],oa=V(),nb=V(),X=V(),Y=V(),Z=V(),D=V();
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),toward=(a,b,m)=>a+clamp(b-a,-m,m);
// Squad with three additions: feet stay flat on the floor while the knees bend, a body can lie down (tilt), the head can be hidden (own view)
export class RoomSquad extends Squad{
  constructor(P,list,env){super(P,list,{shadow:false});for(const a of this.a){const set=a.W.setPosition;a.W.setPosition=function(...q){set.apply(this,q);if(a.tilt){tmpM[0].makeRotationX(a.tilt);this.multiply(tmpM[0])}return this}}
    for(const s of this.set){s.m.receiveShadow=true;if(env){s.m.material.envMap=env;s.m.material.envMapIntensity=.75}}this.update(0)}
  reach(a,L,T,w,pole){const lim=a.kit.lim,leg=a.flat&&(L===lim.RF||L===lim.LF);if(!leg)return super.reach(a,L,T,w,pole);const[f,t]=L[2],J=a.kit.J[f],M=a.M;tmpM[0].copy(M[f]);tmpM[1].copy(M[t]);oa.copy(J).applyMatrix4(M[f]);super.reach(a,L,T,w,pole);nb.copy(J).applyMatrix4(M[f]).sub(oa);
    for(const[k,m]of[[f,tmpM[0]],[t,tmpM[1]]]){const e=M[k].copy(m).elements;e[12]+=nb.x;e[13]+=nb.y;e[14]+=nb.z}}
  update(dt){super.update(dt);for(const s of this.set)for(const a of s.l)if(a.noHead){const b=a.kit.b,n=a.kit.d.nb;for(const k of[b.Neck,b.Head])for(let c=0,o=(a.i*n+k)*12;c<12;c++)s.tx[o+c]=0}}
}
// bend between the forearm line and the hand's own axes, measured from the bones
const slant=kit=>kit.slant??=(()=>{const e=kit.J[kit.b['R Forearm']],w=kit.J[kit.b['R Hand']];return Math.asin(clamp(V().subVectors(w,e).normalize().dot(V(0,-1,0)),-1,1))})();
// put the middle of the blade at `at`, blade pointing along d, palm looking along palm
export function holdBat(a,at,d,palm,w=1,pole){Z.copy(palm).negate();D.copy(d).normalize();Z.addScaledVector(D,-Z.dot(D)).normalize();X.crossVectors(Z,D);Y.copy(D).multiplyScalar(cg).addScaledVector(X,sg);const x=V().copy(D).multiplyScalar(sg).addScaledVector(X,-cg),s=slant(a.kit);
  const p=V().copy(at).addScaledVector(D,-SWEET).addScaledVector(x,-.082).addScaledVector(Z,.03);a.R={p,w,aim:V().copy(Y).multiplyScalar(Math.cos(s)).addScaledVector(x,Math.sin(s)),face:Z.clone(),pole}}
// matrix for a bat mesh whose blade points along +Y and whose red side looks to -Z
const hm=new THREE.Matrix4();
export function batMatrix(a,out){a.hand('R',hm);const e=hm.elements;X.set(e[0],e[1],e[2]);Y.set(e[4],e[5],e[6]);Z.set(e[8],e[9],e[10]);D.copy(Y).multiplyScalar(cg).addScaledVector(X,sg).normalize();X.crossVectors(D,Z).normalize();return out.makeBasis(X,D,Z).setPosition(e[12],e[13],e[14])}
export const sweet=(m,out=V())=>out.set(0,SWEET,0).applyMatrix4(m);
const dirs=(P,l,u,f,out=V())=>{const c=Math.cos(P.f),s=Math.sin(P.f);return out.set(-s*l+c*f,u,-(c*l+s*f))};
// key positions of a stroke in the player's own frame: [left, up, forward] for blade middle, blade direction and palm direction
const READY={p:[-.1,1.06,.5],d:[.3,.5,.75],n:[.9,-.1,.35]};
const KEYS={
 fh:{b:{p:[-.66,.92,-.02],d:[-.85,-.15,-.45],n:[-.35,-.2,.8]},h:{d:[-.9,-.12,.3]},e:{p:[.02,1.42,.5],d:[.35,.75,.5],n:[.75,-.45,.4]}},
 smash:{b:{p:[-.6,1.35,-.12],d:[-.6,.6,-.5],n:[-.3,-.1,.9]},h:{d:[-.8,.45,.35]},e:{p:[.12,.98,.55],d:[.5,-.1,.8],n:[.6,-.75,.2]}},
 bh:{b:{p:[.2,.92,.26],d:[.85,-.2,.35],n:[-.25,.25,-.9]},h:{d:[.86,.12,.34]},e:{p:[-.32,1.28,.62],d:[-.35,.65,.65],n:[.75,.5,-.3]}},
 fchop:{b:{p:[-.5,1.28,.12],d:[-.6,.65,.1],n:[-.1,.35,.85]},h:{d:[-.86,.1,.35]},e:{p:[-.2,.92,.66],d:[-.55,-.1,.8],n:[.2,.9,.45]}},
 bchop:{b:{p:[.22,1.3,.24],d:[.6,.7,.1],n:[-.1,-.35,-.85]},h:{d:[.86,.1,.35]},e:{p:[-.02,.93,.66],d:[.5,-.05,.85],n:[-.1,-.85,-.45]}},
 serve:{b:{p:[-.62,1.24,-.02],d:[-.75,.5,-.3],n:[-.2,.2,.9]},h:{d:[-.85,-.1,.4]},e:{p:[.02,.94,.56],d:[.1,-.2,.95],n:[.8,.35,.4]}}};
const herm=(a,va,b,vb,T,u,out)=>{const u2=u*u,u3=u2*u;return out.copy(a).multiplyScalar(2*u3-3*u2+1).addScaledVector(va,(u3-2*u2+u)*T).addScaledVector(b,-2*u3+3*u2).addScaledVector(vb,(u3-u2)*T)};
const O=V(),pB=V(),pH=V(),pE=V(),pR=V(),vH=V(),P0=V(),dd=V(),nn=V(),d1=V(),d2=V();
export class Player{
  constructor(a,{f=0,home=[a.x,a.y]}={}){Object.assign(this,{a,f,vx:0,vy:0,gx:a.x,gy:a.y,gf:f,gT:0,stance:1,want:1,home,st:null,now:0,bat:new THREE.Matrix4(),look:V(a.x+Math.cos(f)*3,1.2,-(a.y+Math.sin(f)*3)),lk:0,lp:0,mode:'play',max:4.6,ball:0,bend:0,wBend:0,grab:null,foot:[null,null],sm:V(),fidget:Math.random()*9,armW:1});a.f=f;a.flat=true;a.h=.05;this.sm.set(0,0,0);this.side=.27+Math.random()*.03}
  loc(l,u,f,out=V()){const a=this.a,c=Math.cos(a.f),s=Math.sin(a.f);return out.set(a.x-s*l+c*f,a.h+u,-(a.y+c*l+s*f))}
  go(x,y,f=this.gf,T=0){this.gx=x;this.gy=y;this.gf=f;this.gT=T}
  // plan a stroke: blade middle is at `at` at time `when`, ball then leaves along dir
  stroke(kind,at,when,dir,{pre=.34,post=.42,power=.5}={}){this.st={kind,at:at.clone(),when,dir:dir.clone().normalize(),pre,post,power,p0:null}}
  poseBat(now,dt){if(this.manual){const m=this.manual;holdBat(this.a,m.at,m.d,m.n,1);this.tw(m.tw||0,dt);return}
    const S=this.st,a=this.a,R=READY,sw=Math.sin(now*2.1+this.fidget)*.012;this.loc(R.p[0]+sw,R.p[1]-a.crouch*.55+sw,R.p[2],pR);
    if(!S){const w=this.armW*ease(this.stance*1.6-.4);if(w<=0){a.R=null;return}dirs(a,...R.d,dd);dirs(a,...R.n,nn);holdBat(a,pR,dd,nn,w);a.R.w=w;this.tw(0,dt);return}
    const K=KEYS[S.kind],t=now-S.when,T1=S.pre*.46,T0=S.pre-T1,T2=.17,T3=S.post-T2,far=clamp(S.power,0,1);
    this.loc(...K.b.p,pB);this.loc(...K.e.p,pE);pB.lerp(S.at,.28*(1-far));pE.lerp(S.at,.35*(1-far));
    // the blade must reach the ball: keep start and end near the meeting point
    pB.x+=(S.at.x-this.loc(...(this.idealP(S.kind)),P0).x)*.6;pB.z+=(S.at.z-P0.z)*.6;pB.y+=(S.at.y-P0.y)*.5;pH.copy(S.at);vH.subVectors(pE,pB).multiplyScalar(1.15/(T1+T2));
    if(!S.p0)S.p0=sweet(this.bat,V());
    if(t<-T1){const u=ease((t+S.pre)/T0);O.lerpVectors(S.p0,pB,u);dirs(a,...R.d,dd).lerp(dirs(a,...K.b.d,d1),u);dirs(a,...R.n,nn).lerp(dirs(a,...K.b.n,d1),u)}
    else if(t<0){const u=(t+T1)/T1;herm(pB,P0.set(0,0,0),pH,vH,T1,u,O);const k=ease(u*1.15);dirs(a,...K.b.d,dd).lerp(dirs(a,...K.h.d,d1),k);dirs(a,...K.b.n,nn).lerp(this.face(S,d2),k)}
    else if(t<T2){const u=t/T2;herm(pH,vH,pE,P0.set(0,0,0),T2,u,O);const k=ease(u);dirs(a,...K.h.d,dd).lerp(dirs(a,...K.e.d,d1),k);this.face(S,nn).lerp(dirs(a,...K.e.n,d1),k)}
    else{const u=ease((t-T2)/T3);O.lerpVectors(pE,pR,u);dirs(a,...K.e.d,dd).lerp(dirs(a,...R.d,d1),u);dirs(a,...K.e.n,nn).lerp(dirs(a,...R.n,d1),u)}
    holdBat(a,O,dd,nn,1);const bk=S.kind[0]==='b',q=bk?-.6:1;this.tw(t<-T1?-.5*q*ease((t+S.pre)/T0):t<0?-.5*q+.42*q*ease((t+T1)/T1):t<T2?-.08*q+.4*q*ease(t/T2):.32*q*(1-ease((t-T2)/T3)),1);
    if(t>S.post)this.st=null}
  idealP(k){return k==='serve'?[-.3,1,.5]:k[0]==='b'?[.04,1.06,.5]:[-.46,1.04,.42]}
  face(S,out){const o=S.kind,up=o.includes('chop')?.45:o==='smash'?-.3:o==='serve'?.15:-.22;out.copy(S.dir);out.y=out.y*.4+up;out.normalize();if(o[0]==='b')out.negate();return out}
  tw(t,dt){this.a.twist+=(t-this.a.twist)*(dt===1?1:Math.min(1,dt*9))}
  feet(dt){const a=this.a,w=ease(this.stance*2-.3),legs=['RF','LF'];if(w<=0){a.RF=a.LF=null;this.foot[0]=this.foot[1]=null;return}
    const sp=Math.hypot(this.vx,this.vy),F=this.foot,mov=F.findIndex(q=>q&&q.t<1);
    for(let i=0;i<2;i++){const o=i?1:-1,wide=.13+this.side*.62*this.stance,fw=i?.03:-.09*this.stance,ld=.13,c=Math.cos(a.f),s=Math.sin(a.f),ix=a.x-s*wide*o+c*fw,iy=a.y+c*wide*o+s*fw;let q=F[i];
      if(!q){const j=a.joint(i?'L Foot':'R Foot');const old=Math.hypot(ix-j.x,iy+j.z)>.4;/* the body was just put here: do not drag the feet from the old place */q=F[i]={x:old?ix:j.x,y:old?iy:-j.z,t:1,ax:0,ay:0,bx:0,by:0,d:.16}}
      const e=Math.hypot(ix-q.x,iy-q.y),n=F[1-i],far=e>.42;
      if(q.t>=1&&e>.075+(sp<.15?.03:0)&&(!n||n.t>=1||far&&n.t>.5)&&(mov<0||far)&&(i?!(F[0]&&F[0].t>=1&&Math.hypot(a.x+s*wide+c*-.09-F[0].x,a.y-c*wide+s*-.09-F[0].y)>e+.02):true)){q.t=0;q.ax=q.x;q.ay=q.y;q.d=clamp(.2-sp*.03,.1,.2);q.lift=clamp(.03+e*.12,.03,.09)}
      if(q.t<1){q.t=Math.min(1,q.t+dt/q.d);const k=ease(q.t),rem=(1-q.t)*q.d+ld*.5;q.bx=ix+this.vx*rem;q.by=iy+this.vy*rem;q.x=q.ax+(q.bx-q.ax)*k;q.y=q.ay+(q.by-q.ay)*k}
      const T=a[legs[i]]||(a[legs[i]]={p:V(),w:0});T.p.set(q.x,a.h+.115+(q.t<1?Math.sin(q.t*Math.PI)*q.lift:0),-q.y);T.w=w}}
  update(dt,now){this.now=now;const a=this.a;
    // move
    let dx=this.gx-a.x,dy=this.gy-a.y,d=Math.hypot(dx,dy),sp=this.mode==='walk'?1.35:this.max,acc=this.mode==='walk'?3.5:26,rem=this.gT-now,v=this.gT&&rem>.03?Math.min(sp,d/Math.max(.05,rem-.04)*1.15):Math.min(sp*(this.gT?1:.55),Math.sqrt(2*acc*.45*d),d*9);
    const wx=d>.004?dx/d*v:0,wy=d>.004?dy/d*v:0,ex=wx-this.vx,ey=wy-this.vy,el=Math.hypot(ex,ey),m=Math.min(1,acc*dt/(el||1));this.vx+=ex*m;this.vy+=ey*m;a.x+=this.vx*dt;a.y+=this.vy*dt;
    const vv=Math.hypot(this.vx,this.vy),walk=this.mode==='walk'&&vv>.12;
    const gf=walk&&d>.3?Math.atan2(this.vy,this.vx):this.gf;a.f+=clamp(wrap(gf-a.f)*Math.min(1,dt*7),-dt*5,dt*5);
    this.stance=toward(this.stance,this.want,dt*3.2);const s=ease(this.stance);
    a.clip=this.want||s>.3?'idle':this.talk?'talk':'idle';a.clip2='walk';const wm=clamp(vv/.55)*(1-s);a.mix+=(wm-a.mix)*Math.min(1,dt*9);a.rate=a.mix>.05?clamp(vv/1.012,.35,1.7):1;
    this.bend=toward(this.bend,this.wBend,dt*2.6);const bn=ease(this.bend),S=this.st,low=S?clamp((1.02-S.at.y+.05)*1.2,0,.3):0;
    a.crouch+=((.17*s+low*s+.44*bn+(s>.5?Math.sin(now*7+this.fidget)*.006:0))-a.crouch)*Math.min(1,dt*14);a.lean+=(((this.up?.02:.36)*s+low*.6*s+.95*bn)-a.lean)*Math.min(1,dt*12);a.side+=((clamp(-(this.vx*-Math.sin(a.f)+this.vy*Math.cos(a.f))*.045,-.16,.16)*s)-a.side)*Math.min(1,dt*8);
    if(this.bend>.05&&this.stance<.5&&!walk)this.legs=1;else if(this.stance>.5||walk)this.legs=0;
    if(this.legs){const k=this.stance;this.stance=.65*Math.min(1,this.bend*3);this.feet(dt);this.stance=k}else this.feet(dt);
    this.poseBat(now,dt);
    // left hand: ready in front, holds the ball, or picks it up
    if(this.grab){a.L=this.grab}else{const w=Math.max(ease(this.stance*1.6-.4)*.92,this.ball);if(w>0){const fh=S&&S.kind[0]!=='b';this.lh??=V();this.loc(.2+(fh?.08:0),1.04-a.crouch*.5+(this.ball?.06:0)+(fh?.08:0),.36+(this.ball?.08:0),this.lh);dirs(a,.2,.55,.7,dd);a.L={p:this.lh,w,aim:this.ball?dirs(a,.95,.1,.25):dd.clone(),face:this.ball?V(0,-1,0):dirs(a,.8,.1,-.3)}}else a.L=null}
    // eyes on the ball
    const hx=a.x+Math.cos(a.f)*.25*s,hy=a.h+1.6-a.crouch-.1*s,hz=-(a.y+Math.sin(a.f)*.25*s),L=this.look,ang=wrap(Math.atan2(-(L.z-hz),L.x-hx)-a.f),ds=Math.hypot(L.x-hx,L.z-hz);const ty=clamp(ang-a.twist*.8,-1.15,1.15),tp=clamp(Math.atan2(hy-L.y,Math.max(.25,ds))-a.lean,-.85,.6);this.lk+=(ty-this.lk)*Math.min(1,dt*9);this.lp+=(tp-this.lp)*Math.min(1,dt*9);a.look=this.lk;a.pitch=this.lp}
  after(){batMatrix(this.a,this.bat)}
}
