// How people on the wide ground move: speed changes smoothly, feet stay planted and step, arms follow timed plans.
import {Athlete} from '../athlete.js';
import {V,G,turn,lerp,clamp,ease,smooth} from './ground_people.js';
import * as THREE from 'three';
const SD=['R','L'],SG={R:-1,L:1},ANK=.105,t1=V(),t2=V(),t3=V(),t4=V(),UP=V(0,1,0);
export const CH=['lean','side','twist','crouch','hx','hz','hy','hp','hr','tilt','roll','up'];
// where in each walking picture strip the right foot is furthest forward, so that walk, jog and run can be mixed in step
const phase=(kit,sq,a)=>{const o={};for(const c of['walk','jog','run','fast']){let b=-9,at=0;const M=a.M;for(let i=0;i<48;i++){sq.clip(a,c,i/48*kit.d.clips[c][2],M,1);const k=kit.b['R Foot'],z=t1.copy(kit.J[k]).applyMatrix4(M[k]).z,l=kit.b['L Foot'],z2=t1.copy(kit.J[l]).applyMatrix4(M[l]).z;if(z-z2>b){b=z-z2;at=i/48}}o[c]=at}return o};
const CYC={walk:1.214,jog:1.851,run:2.11,fast:3.5};
export const Y0=.078;// height of the playing surface
export function person(o){const a=new Athlete({h:Y0,rate:0,clip:'idle',clip2:null,mix:0,...o});
  Object.assign(a,{vx:0,vy:0,go:null,loco:0,ph:Math.random(),idleT:Math.random()*2.7,base:{},arm:{R:{o:V(),w:0},L:{o:V(),w:0}},act:null,st:{w:.34,s:0,d:.03,open:.2,arms:null},air:null,plan:[],hold:0,acc:7,sp:0,rnd:Math.random(),V0:0,seed:Math.random()*100});for(const c of CH)a.base[c]=0;return a}
const foot=(x,y,yaw)=>({p:V(x,Y0+ANK,-y),w:1,yaw,pitch:0,open:.22,sw:null});
export const home=(a,s,o={})=>{const st=a.st,c=Math.cos(a.f),n=Math.sin(a.f),w=SG[s]*(st.w/2),z=(st.s||0)*(s==='R'?-1:1)*.5+(o.z||0);return[a.x+c*z-n*w,a.y+n*z+c*w,a.f+SG[s]*(st.open??.2)]};
export function setup(sq){for(const a of sq.a){a.pho=a.kit.pho||(a.kit.pho=phase(a.kit,sq,a));place(a)}}
export const place=(a,x=a.x,y=a.y,f=a.f)=>{a.x=x;a.y=y;a.f=f;a.vx=a.vy=0;for(const s of SD){const h=home(a,s);a[s+'F']=foot(...h)}};
// timed plan. keys: {R:[[time,{o:[x,y,z]}|{p:Vector3|fn, pole, aim, face},ease]], lean:[[time,value]], ...} times in seconds of game clock
export function perform(a,now,keys,end){const st={};for(const c of CH)st[c]=a[c]||0;const sn={};for(const s of SD)if(keys[s])sn[s]={o:chestOff(a,s),aim:a[s]?.aim?a[s].aim.clone():null,face:a[s]?.face?a[s].face.clone():null,pole:a[s]?.pole?.clone?.()};
  let e=end||0;if(!end)for(const k in keys)for(const q of keys[k])e=Math.max(e,q[0]);if(a.act)settle(a);a.act={t0:now,keys,st,sn,end:e}}
const settle=a=>{const A=a.act;a.act=null;for(const c of CH)if(A.keys[c])a.base[c]=a[c];for(const s of SD)if(A.keys[s]){a.arm[s].o.copy(chestOff(a,s));a.arm[s].w=1;a.arm[s].pole=a[s]?.pole?.clone?.()||null}};
export const stopAct=a=>{if(a.act)settle(a)};
// present wrist place measured from the shoulder, in chest directions
export const chestOff=(a,s)=>{const M=a.M,k=a.kit,b=k.b;t1.copy(k.J[b[s+' Hand']]).applyMatrix4(M[b[s+' Hand']]);t2.copy(k.J[b[s+' UpperArm']]).applyMatrix4(M[b[s+' UpperArm']]);return t1.sub(t2).applyAxisAngle(UP,-((a.hy||0)+a.twist)).clone()};
const EZ={in:x=>x*x,out:x=>1-(1-x)*(1-x),lin:x=>x,io:ease,hit:x=>x*x*x*.6+x*.4};
const seg=(K,now,t0)=>{let i=0;while(i<K.length&&K[i][0]<=now)i++;const b=K[Math.min(i,K.length-1)],a=i?K[i-1]:null;if(i>=K.length)return[a,a,1];const T0=a?a[0]:t0,k=clamp((now-T0)/Math.max(.001,b[0]-T0));return[a,b,(EZ[b[2]]||ease)(k)]};
const arr=v=>typeof v==='function'?v():v.isVector3?v:V(...v);
export function drive(a,dt,now){if(dt<1e-5)return;
  // ---- where to
  const g=a.go;let dx=0,dy=0,d=0,sp=0;
  if(a.air){sp=Math.hypot(a.vx,a.vy)}
  else{let wx=0,wy=0;if(g){dx=g.x-a.x;dy=g.y-a.y;d=Math.hypot(dx,dy);const v=g.pass?g.v:Math.min(g.v||2,Math.sqrt(2*a.acc*.55*Math.max(0,d-.015)),d*7);if(d>.015){wx=dx/d*v;wy=dy/d*v}}
    let ax=wx-a.vx,ay=wy-a.vy;const l=Math.hypot(ax,ay),mx=a.acc*dt;if(l>mx){ax*=mx/l;ay*=mx/l}a.vx+=ax;a.vy+=ay;sp=Math.hypot(a.vx,a.vy)}
  a.x+=a.vx*dt;a.y+=a.vy*dt;a.sp=sp;a.run=(a.run||0)+sp*dt;
  // ---- which way to look with the body
  const mv=Math.atan2(a.vy,a.vx),walkish=g&&g.walk,want=g?.face!=null?g.face:a.face!=null?a.face:a.f;const legs=!a.air&&!a.noLoco&&(walkish?sp>.3:sp>(a.loco>.5?1.5:2.05))&&(walkish||Math.abs(turn(mv-want))<1.0||sp>2.4||g?.face==null);
  a.loco=clamp(a.loco+(legs?dt/.2:-dt/.22));if(!a.lockF){const goal=legs&&sp>.4?mv:want,df=turn(goal-a.f),mxr=(a.tr||(legs?6.5:5.5))*dt;a.fv=lerp(a.fv||0,clamp(df*9,-mxr/dt,mxr/dt),Math.min(1,dt*16));a.f+=Math.abs(a.fv*dt)>Math.abs(df)&&Math.sign(a.fv)===Math.sign(df)?df:a.fv*dt}
  // ---- legs from the walking and running pictures
  if(a.loco>0){let A='walk',B=null,m=0;if(sp>1.4&&sp<=2.1){B='jog';m=(sp-1.4)/.7}else if(sp>2.1){A='jog';if(sp>2.6){B='fast';m=clamp((sp-2.6)/2.6)}}
    // smooth the choice so that legs never jump
    const wv=a.wv||=[1,0,0],tg=A==='walk'?(B?[1-m,m,0]:[1,0,0]):(B?[0,1-m,m]:[0,1,0]);let s=0;for(let i=0;i<3;i++){wv[i]+=(tg[i]-wv[i])*Math.min(1,dt*9);s+=wv[i]}for(let i=0;i<3;i++)wv[i]/=s;
    const cyc=wv[0]*CYC.walk+wv[1]*CYC.jog+wv[2]*CYC.fast;a.ph+=Math.max(sp,.25)*dt/cyc;const N=['walk','jog','fast'],r=[0,1,2].sort((i,j)=>wv[j]-wv[i]);a.lc=[N[r[0]],N[r[1]],wv[r[1]]/(wv[r[0]]+wv[r[1]])]}
  a.idleT+=dt;const C=a.kit.d.clips,ck=(n)=>(a.ph+a.pho[n])*C[n][2];
  if(a.loco>=1){a.clip=a.lc[0];a.t=ck(a.clip);a.clip2=a.lc[1];a.t2=ck(a.clip2);a.mix=a.lc[2]}
  else if(a.loco>0){a.clip=a.pose0||'idle';a.t=a.idleT;a.clip2=a.lc[0];a.t2=ck(a.lc[0]);a.mix=ease(a.loco)}
  else{a.clip=a.pose0||'idle';a.t=a.idleT;if(a.pose1){a.clip2=a.pose1;a.t2=a.idleT+3;a.mix=a.posek||0}else a.mix=0}
  // ---- feet
  const inAir=a.air&&now>=a.air.t0;let fw=a.freeLegs?0:a.plant?1:1-ease(a.loco);a.lw=a.freeLegs!=null||a.lw!=null?lerp(a.lw??1,fw,Math.min(1,dt*(a.freeRate||7))):fw;if(a.freeLegs==null)a.lw=fw;fw=a.lw;
  if(a.loco>=.999&&!a.plant){for(const s of SD){a[s+'F'].w=0;a[s+'F'].sw=null}}
  else{const st=a.st,F={R:a.RF,L:a.LF};
    if(a.loco>0&&a.locoWas>a.loco&&F.R.w<=0){for(const s of SD){const k=a.kit.b[s+' Foot'],p=a.joint(s+' Foot',t1);F[s].p.set(p.x,Y0+ANK,p.z);F[s].yaw=a.f+SG[s]*.12;F[s].pitch=0;F[s].sw=null}}
    if(inAir){const A=a.air,u=(now-A.t0)/A.T,h=A.v0*(now-A.t0)-G/2*(now-A.t0)**2;a.jump=Math.max(0,h);for(const s of SD){const f=F[s],H=home(a,s),tuck=A.tuck||.12,k=ease(u/.35)*(1-ease((u-.75)/.25)),bz=-(A.back||.18)*(s===(A.lead||'R')?1.3:.6);const c=Math.cos(a.f),n=Math.sin(a.f),q=ease(clamp(u/.3));f.p.set(lerp(f.p.x,H[0]+c*bz*k,q),Y0+ANK+a.jump+tuck*k+.03*Math.sin(Math.PI*clamp(u)),lerp(f.p.z,-(H[1]+n*bz*k),q));f.pitch=lerp(.55*clamp(1-Math.abs(u*2-1)*.3),.18,ease((u-.75)/.25));f.yaw=H[2];f.w=1;f.sw=null}
      if(u>=1){a.air=null;a.jump=0;a.cv=1.9+A.v0*.35;for(const s of SD){F[s].pitch=0;F[s].p.y=Y0+ANK}}}
    else{a.jump=0;
      // planned steps first
      while(a.plan.length&&a.plan[0].t0<=now){const q=a.plan.shift(),f=F[q.s];f.sw={x0:f.p.x,z0:f.p.z,y0:f.yaw,x1:q.x,z1:-q.y,y1:q.yaw??a.f,t:now,T:Math.max(.08,q.t1-now),lift:q.lift??.08,fix:true,pe:q.pitch||0}}
      const sw=(F.R.sw?1:0)+(F.L.sw?1:0);
      if(a.plant&&sp>.6&&!a.plan.length){// running: the feet take turns, each lands in front and stays where it is until it lifts again
        const T=clamp(.27-sp*.028,.15,.25),other=F[a.foot==='R'?'L':'R'].sw,f=F[a.foot||='R'];if(!f.sw&&(!other||(now-other.t)/other.T>(sp>2.4?.72:.96))){const h=home(a,a.foot),m=Math.min(.55,sp*T*1.35);f.sw={s:a.foot,run:1,x0:f.p.x,z0:f.p.z,y0:f.yaw,x1:h[0]+a.vx/sp*m,z1:-(h[1]+a.vy/sp*m),y1:h[2],t:now,T,lift:.07+sp*.028,pe:0};a.foot=a.foot==='R'?'L':'R'}}
      else if(now>a.hold&&!a.plan.length){let best=null,bd=0;const lead=Math.min(.24,.09+sp*.05),moving=sp>.25;for(const s of SD){const f=F[s];if(f.sw)continue;const h=home(a,s),X=h[0]+a.vx*lead*1.7,Yy=h[1]+a.vy*lead*1.7,e=Math.hypot(X-f.p.x,Yy+f.p.z)+Math.abs(turn(h[2]-f.yaw))*.16;if(e>bd){bd=e;best=[s,X,Yy,h[2]]}}
        const other=best&&F[best[0]==='R'?'L':'R'].sw,can=best&&(!other||(now-other.t)/other.T>.72&&sp>1);
        if(best&&can&&bd>(moving?.13:.085+a.rnd*.03)){const f=F[best[0]],T=clamp(.3-sp*.06,.15,.3);f.sw={s:best[0],x0:f.p.x,z0:f.p.z,y0:f.yaw,x1:best[1],z1:-best[2],y1:best[3],t:now,T,lift:clamp(.035+bd*.12+sp*.012,.03,.11),pe:0}}}
      for(const s of SD){const f=F[s];if(f.sw){const w=f.sw,u=clamp((now-w.t)/w.T);if(!w.fix&&u<.75){const h=home(a,s),l=w.run&&sp>.01?(1-u)*w.T+Math.min(.34,sp*w.T*.6)/sp:Math.min(.24,.09+sp*.05)*1.2;w.x1=lerp(w.x1,h[0]+a.vx*l,.25);w.z1=lerp(w.z1,-(h[1]+a.vy*l),.25);w.y1=h[2]}const k=smooth(u),q=Math.sin(Math.PI*Math.pow(u,.85));f.p.set(lerp(w.x0,w.x1,k),Y0+ANK+w.lift*q,lerp(w.z0,w.z1,k));f.yaw=w.y0+turn(w.y1-w.y0)*k;f.pitch=.55*Math.sin(Math.PI*clamp(u*1.5))*(w.lift>.05?1:.6)*(u<.67?1:0)+(w.pe||0)*ease(u);if(u>=1){f.sw=null;f.p.y=Y0+ANK;f.pitch=w.pe||0}}
        else if(!a.toes){/* heel comes up when the foot is left far behind */const L=Math.hypot(f.p.x-a.x,f.p.z+a.y),up=clamp((L-.52)*1.5,0,.5);f.pitch=lerp(f.pitch,Math.max(up,f.keep||0),Math.min(1,dt*14));f.p.y=Y0+ANK+Math.sin(f.pitch)*.13}
        else{f.pitch=lerp(f.pitch,a.toes,Math.min(1,dt*10));f.p.y=Y0+ANK+Math.sin(f.pitch)*.13}}}
    for(const s of SD){F[s].w=fw;F[s].open=st.knee??.24}}
  a.locoWas=a.loco;
  // ---- body channels
  const A=a.act,lk=1-ease(a.loco),br=Math.sin(now*1.9+a.seed)*.012,st=a.st;{// springy knees
    const ct=lk*(st.d||0)+(a.air?.02:0)+Math.max(0,sp-.2)*lk*.022+(a.plant?a.loco*(.03+sp*.018):0),k=130;a.cv=(a.cv||0)+((ct-a.base.crouch)*k-(a.cv||0)*19)*dt;a.base.crouch=clamp(a.base.crouch+a.cv*dt,-.01,.62)}
  const tl={lean:lk*(st.lean||0)+br+a.loco*clamp((sp-2)*.03,0,.12),side:lk*(st.side||0)*1+Math.sin(now*.6+a.seed)*.012*lk,twist:lk*(st.twist||0),hx:0,hz:-(st.lean||0)*.12*lk,hy:0,hp:lk*(st.hp||0),hr:0,tilt:0,roll:0,up:0};
  for(const c in tl)a.base[c]+=(tl[c]-a.base[c])*Math.min(1,dt*7);
  if(A&&now>=A.end)settle(a);
  for(const c of CH){const K=a.act?.keys[c];if(K){const[p,n,k]=seg(K,now,A.t0);a[c]=lerp(p?p[1]:A.st[c],n[1],k)}else a[c]=a.base[c]}
  if(a.crouch>0&&!a.tilt)a.crouch*=fw;/* running legs are not planted, so the hips stay up */
  if(a.jump)a.up=(a.up||0)+a.jump;
  // ---- arms
  for(const s of SD){const K=a.act?.keys[s],Q=a.arm[s],out=a['T'+s]||(a['T'+s]={o:V(),p:V(),w:0,k:0,aim:V(),face:V(),pole:V()});a[s]=out;out.aw=undefined;
    if(K){const[p,n,k]=seg(K,now,A.t0),P=p?p[1]:A.sn[s],N=n[1];out.w=1;const get=q=>q.p?(typeof q.p==='function'?q.p():q.p):null,wp=get(P),wn=get(N);
      if(wn&&wp){out.o=null;out.p=t3.copy(wp).lerp(wn,k).clone();out.k=1}else if(wn){out.o=arr(P.o);out.p=wn;out.k=k}else if(wp){out.o=arr(N.o);out.p=wp;out.k=1-k}else{out.o=t4.copy(arr(P.o)).lerp(arr(N.o),k).clone();
        // arms swing round the shoulder, not through it
        const l=lerp(arr(P.o).length(),arr(N.o).length(),k),c=out.o.length();if(c>.05)out.o.multiplyScalar(lerp(1,l/c,.85));out.p=null}
      const mix=(x,y,nm)=>{const X=x[nm]?arr(x[nm]):null,Yv=y[nm]?arr(y[nm]):null;if(!X&&!Yv)return null;return X&&Yv?V().copy(X).lerp(Yv,k).normalize():(X||Yv).clone().normalize()};out.aim=mix(P,N,'aim');out.face=mix(P,N,'face');out.pole=mix(P,N,'pole');out.aw=P.aim&&N.aim?1:P.aim?1-k:k}
    else{const b=st.arms&&(a.loco<.5||st.armsRun)?st.arms[s]:null;if(b){if(Q.w<.05)Q.o.copy(chestOff(a,s));const o=b.p?null:arr(b.o);if(o){const wob=Math.sin(now*2.3+a.seed+(s==='R'?1:0))*.012;Q.o.x+=(o.x-Q.o.x)*Math.min(1,dt*8);Q.o.y+=(o.y+wob-Q.o.y)*Math.min(1,dt*8);Q.o.z+=(o.z-Q.o.z)*Math.min(1,dt*8)}Q.w=Math.min(1,Q.w+dt*4.5)}else Q.w=Math.max(0,Q.w-dt*4);
      out.o=Q.o;out.w=ease(Q.w);out.p=null;out.k=0;out.pole=b?.pole?arr(b.pole):Q.pole||null;out.aim=out.face=null;if(b?.p){out.p=b.p;out.k=b.k??1;if(b.aim)out.aim=b.aim;if(b.face)out.face=b.face;Q.pk=1}}}
  a.gk=Math.min(1,dt*(a.gazeRate||7));
}
export const jump=(a,t0,T,o={})=>{a.air={t0,T,v0:G*T/2,...o}};
// push people apart so that no one stands inside another
export const spread=(l,r=.62)=>{for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(a.solo||b.solo)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),R=Math.min(a.gap||r,b.gap||r);if(d<R&&d>1e-4){const k=(R-d)*.06,ux=dx/d*k,uy=dy/d*k;if(!a.air){a.x-=ux;a.y-=uy}if(!b.air){b.x+=ux;b.y+=uy}}}};
// ball flight with air drag that starts at p and is at q after T seconds
export class Ball{constructor(){this.p=V();this.v=V();this.k=.12;this.g=G;this.t=0;this.c=V();this.s=V();this.T=1;this.q=new THREE.Quaternion();this.w=V(3,1,2)}
  fly(p,q,T,t,{k=.12,g=G}={}){this.s.copy(p);this.k=k;this.g=g;this.t=t;this.T=T;const e=1-Math.exp(-k*T);this.c.set((q.x-p.x)/e,(q.y-p.y+g*T/k)/e,(q.z-p.z)/e);return this}
  shoot(p,v,t,{k=.12,g=G}={}){this.s.copy(p);this.k=k;this.g=g;this.t=t;this.T=9;this.c.set(v.x/k,(v.y+g/k)/k,v.z/k);return this}
  at(t,out=V()){const u=t-this.t,e=1-Math.exp(-this.k*u);return out.set(this.s.x+this.c.x*e,this.s.y+this.c.y*e-this.g/this.k*u,this.s.z+this.c.z*e)}
  vel(t,out=V()){const e=Math.exp(-this.k*(t-this.t))*this.k;return out.set(this.c.x*e,this.c.y*e-this.g/this.k,this.c.z*e)}
  spin(dt,o){const l=this.w.length();if(l>.01){this.Q||=new THREE.Quaternion();this.Q.setFromAxisAngle(t1.copy(this.w).divideScalar(l),l*dt);o.quaternion.premultiply(this.Q)}}}
