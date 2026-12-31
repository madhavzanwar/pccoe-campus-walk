// Moving bodies for the wide ground: volleyball, cricket and kabaddi players.
// Built on the shared sports people (athlete.js). Adds: planted feet that step, bent backs, eyes that follow the ball, jumps, falls and timed actions.
// Body space: x = to the person's left, y = up, z = forward.
import * as THREE from 'three';
import {Squad,Athlete,ease,clamp} from '../athlete.js';
export {ease,clamp};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),G=9.81,turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,k)=>a+(b-a)*k,smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),v7=V(),v8=V(),v9=V(),UP=V(0,1,0),X1=V(1,0,0);
const S1=V(),S2=V(),S3=V(),S4=V(),S5=V(),S6=V(),S7=V(),S8=V();
// ---------- the skeleton ----------
const bones=p=>p.gb||=(()=>{const N=p.d.names,all=re=>N.map((q,k)=>re.test(q)?k:-1).filter(k=>k>=0),b=p.b,F=s=>V().subVectors(p.J[b[s+' Toe0']],p.J[b[s+' Foot']]);
  const ft=s=>{const d=F(s);return Math.atan2(d.x,-d.y)};/* bind toes point -y; angle to the left */
  return{s0:all(/Spine|Neck|Head|Clavicle|Arm|Forearm|Hand/),s1:all(/Spine1|Spine2|Neck|Head|Clavicle|Arm|Forearm|Hand/),s2:all(/Spine2|Neck|Head|Clavicle|Arm|Forearm|Hand/),nk:all(/Neck|Head/),hd:[b.Head],every:N.map((_,i)=>i),out:{R:ft('R'),L:ft('L')},
   leg:{R:[b['R Thigh'],b['R Calf'],b['R Foot'],b['R Toe0']],L:[b['L Thigh'],b['L Calf'],b['L Foot'],b['L Toe0']]},arm:{R:[b['R UpperArm'],b['R Forearm'],b['R Hand']],L:[b['L UpperArm'],b['L Forearm'],b['L Hand']]},
   cl:{R:[b['R Clavicle'],b['R UpperArm'],b['R Forearm'],b['R Hand']],L:[b['L Clavicle'],b['L UpperArm'],b['L Forearm'],b['L Hand']]},ch:{R:[b['R UpperArm'],b['R Forearm'],b['R Hand']],L:[b['L UpperArm'],b['L Forearm'],b['L Hand']]},fh:{R:[b['R Forearm'],b['R Hand']],L:[b['L Forearm'],b['L Hand']]},h:{R:[b['R Hand']],L:[b['L Hand']]},lt:{R:[b['R Thigh'],b['R Calf'],b['R Foot'],b['R Toe0']],L:[b['L Thigh'],b['L Calf'],b['L Foot'],b['L Toe0']]},lc:{R:[b['R Calf'],b['R Foot'],b['R Toe0']],L:[b['L Calf'],b['L Foot'],b['L Toe0']]}}})();
const rot=(M,ks,o,q)=>{m1.makeRotationFromQuaternion(q);const e=m1.elements;e[12]=o.x-(e[0]*o.x+e[4]*o.y+e[8]*o.z);e[13]=o.y-(e[1]*o.x+e[5]*o.y+e[9]*o.z);e[14]=o.z-(e[2]*o.x+e[6]*o.y+e[10]*o.z);for(let i=0;i<ks.length;i++)M[ks[i]].premultiply(m1)};
const at=(p,M,k,out)=>out.copy(p.J[k]).applyMatrix4(M[k]);
// two bone reach: moves joint c of chain a-b-c to T with the middle joint bending toward `pole`
const reach=(p,M,[A,B,C],all,low,T,pole)=>{const S=at(p,M,A,S1),E=at(p,M,B,S2),H=at(p,M,C,S3),D=S4.subVectors(T,S),l1=S.distanceTo(E),l2=E.distanceTo(H);let d=D.length();const mx=(l1+l2)*.9985,mn=Math.abs(l1-l2)+.05;d=Math.max(mn,Math.min(mx,d));D.normalize();
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),P=S5.copy(pole).addScaledVector(D,-pole.dot(D));if(P.lengthSq()<1e-5)P.set(.3,.2,1).addScaledVector(D,-(D.x*.3+D.y*.2+D.z));P.normalize();const E2=S6.copy(S).addScaledVector(D,x).addScaledVector(P,h);
  q1.setFromUnitVectors(S7.subVectors(E,S).normalize(),S8.subVectors(E2,S).normalize());rot(M,all,S,q1);at(p,M,C,S3);S8.copy(S).addScaledVector(D,d).sub(E2).normalize();q1.setFromUnitVectors(S7.subVectors(S3,E2).normalize(),S8);rot(M,low,E2,q1)};
const OUTFIT=`attribute vec3 foot;varying vec3 vFoot;`;
// open hands (straight fingers) for people who hold nothing: only the hand points of the same bodies (Microsoft Rocketbox, MIT)
let HD;const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
export const loadHands=()=>HD?Promise.resolve():fetch('sports/ground_hands.json').then(r=>r.json()).then(j=>{HD=j.map(k=>['R','L'].map(s=>({i:dec(k[s].i,Uint16Array),p:dec(k[s].p,Int16Array),n:dec(k[s].n,Int8Array)})))});
const openHands=(g,k)=>{const p=g.attributes.position.clone(),n=g.attributes.normal.clone();for(const h of HD[k])h.i.forEach((v,j)=>{for(let c=0;c<3;c++){p.array[v*p.itemSize+c]=h.p[j*3+c];n.array[v*n.itemSize+c]=h.n[j*3+c]}});g.setAttribute('position',p);g.setAttribute('normal',n)};
export class Players extends Squad{
  constructor(P,list,o){super(P,list,o);if(o?.open&&HD)this.set.forEach((s,i)=>openHands(this.g.children[i].geometry,P.indexOf(s.p)));this.g.children.forEach((m,i)=>{const set=this.set[i],mat=m.material,old=mat.onBeforeCompile,l=set.l,q=new Float32Array(l.length*3),c=new THREE.Color();l.forEach((a,j)=>q.set(a.foot?c.set(a.foot).toArray():[-1,0,0],j*3));m.geometry.setAttribute('foot',new THREE.InstancedBufferAttribute(q,3));
     mat.onBeforeCompile=(s,r)=>{old(s,r);s.vertexShader=OUTFIT+s.vertexShader.replace('vPart=part;','vPart=part;vFoot=foot;');s.fragmentShader='varying vec3 vFoot;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vPart>2.5&&vFoot.r>=0.){float lw=dot(sqrt(max(diffuseColor.rgb,0.)),vec3(.3,.55,.15));diffuseColor.rgb=vFoot*(.9+.12*lw);}')};mat.customProgramCacheKey=()=>'grd'+set.p.d.ps+l[0].k});this.ok=true}
  update(dt=0){if(!this.ok)return super.update(dt);
    for(const s of this.set){const{p,l,tx,t}=s,n=p.d.nb;for(const a of l){a.t+=dt*a.rate;a.keep?.(a);if(a.skip)continue;this.pose(p,a);let o=a.i*n*12;const z=a.visible?1:0;for(let k=0;k<n;k++){const e=a.M[k].elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)tx[o++]=e[c*4+r]*z}s.m.setMatrixAt(a.i,a.W)}t.needsUpdate=true;s.m.instanceMatrix.needsUpdate=true;this.ball?.(s)}}
  pose(p,a){const M=a.M,b=p.b,B=bones(p);
    a.W.makeRotationY(a.f+Math.PI/2);if(a.tilt||a.roll){m2.makeRotationFromEuler(e1.set(a.tilt||0,0,a.roll||0,'XYZ'));a.W.multiply(m2)}a.W.scale(v1.set(a.s,a.s,a.s)).setPosition(a.x,a.h+(a.up||0),-a.y);const inv=(a.inv||=new THREE.Matrix4()).copy(a.W).invert();
    this.clip(a,a.clip,a.t,M,1);if(a.clip2&&a.mix>.003)this.clip(a,a.clip2,a.t2??a.t,M,Math.min(.9999,a.mix));
    if(a.crouch||a.hx||a.hz)for(let i=0;i<M.length;i++){const e=M[i].elements;e[12]+=a.hx||0;e[13]-=a.crouch;e[14]+=a.hz||0}
    if(a.hy||a.hp||a.hr){at(p,M,b.Pelvis,v1);q1.setFromEuler(e1.set(a.hp||0,a.hy||0,a.hr||0,'YXZ'));rot(M,B.every,v1,q1)}
    if(a.lean||a.side||a.twist){q2.setFromEuler(e1.set(a.lean/3,a.twist/3,a.side/3,'YXZ'));for(const[j,k]of[['Spine',B.s0],['Spine1',B.s1],['Spine2',B.s2]]){at(p,M,b[j],v1);q1.copy(q2);rot(M,k,v1,q1)}}
    // eyes
    if(a.gaze){const e=M[b.Head].elements,H=at(p,M,b.Head,v1),cy=Math.atan2(-e[4],-e[6]),D=v2.copy(a.gaze).applyMatrix4(inv).sub(H);D.y-=.1;const chest=(a.hy||0)+a.twist,ry=turn(Math.atan2(D.x,D.z)-chest),yw=clamp(ry,-1.25,1.25),pt=clamp(-Math.atan2(D.y,Math.hypot(D.x,D.z)),-1,.8);a.gy??=0;a.gp??=0;/* also for a person whose first look is straight behind: without a number the head is gone */if(Math.abs(ry)<2.6){a.gy=lerp(a.gy,yw,a.gk??.2);a.gp=lerp(a.gp,pt,a.gk??.2)}
      const fw=v3.set(Math.sin(a.gy+chest)*Math.cos(a.gp),-Math.sin(a.gp),Math.cos(a.gy+chest)*Math.cos(a.gp)),cur=v4.set(-e[4],-e[5],-e[6]).normalize();q1.setFromUnitVectors(cur,fw);q2.identity();q2.slerp(q1,.45);at(p,M,b.Neck,v1);q1.copy(q2);rot(M,B.nk,v1,q1);{const e=M[b.Head].elements;cur.set(-e[4],-e[5],-e[6]).normalize();q1.setFromUnitVectors(cur,fw);at(p,M,b.Head,v1);rot(M,B.hd,v1,q1);
       // keep the head from rolling
       const e2=M[b.Head].elements,up=v5.set(e2[8],e2[9],e2[10]).normalize(),wantUp=v6.set(0,1,0).addScaledVector(fw,-fw.y).normalize(),an=Math.atan2(v7.crossVectors(up,wantUp).dot(fw),up.dot(wantUp));q1.setFromAxisAngle(fw,an*.6);rot(M,B.hd,v1,q1)}}
    // legs
    for(const q of['R','L']){const T=a[q+'F'];if(!T||!(T.w>.002))continue;const L=B.leg[q],sg=q==='R'?-1:1,cur=at(p,M,L[2],v1),g=v2.copy(T.p).applyMatrix4(inv);if(T.w<1)g.lerpVectors(cur,g,T.w);const yw=turn(T.yaw-a.f)*1;/* toe way in body space, 0 = forward, + = left */
      const pole=v3.set(Math.sin(yw)*.8+sg*(T.open??.22),.05,Math.cos(yw)*.9+.25);if(T.pole)pole.copy(T.pole);if(T.w<1&&!T.pole){at(p,M,L[1],v4);at(p,M,L[0],v5);v4.sub(v5).sub(v6.subVectors(cur,v5).multiplyScalar(.5)).normalize();pole.normalize().lerp(v4,1-T.w)}
      const keep=(a.fm||=new THREE.Matrix4()).copy(M[L[2]]);reach(p,M,L,B.lt[q],B.lc[q],g,pole);
      if(!T.free){at(p,M,L[2],v1);const m=M[L[2]],J=p.J[L[2]],out=B.out[q],ca=Math.cos(yw-out),sa=Math.sin(yw-out),pt=T.pitch||0,cp=Math.cos(pt),sp=Math.sin(pt);/* bind -> body: x, y->-z, z->y ; then pitch (heel up +) about x, then yaw */
        const S=.01,c=(x,y,z,o)=>{const Y=z,Z=-y,y2=Y*cp-Z*sp,z2=Y*sp+Z*cp;o[0]=(x*ca+z2*sa)*S;o[1]=y2*S;o[2]=(-x*sa+z2*ca)*S},A1=a.ta||=[0,0,0],A2=a.tb||=[0,0,0],A3=a.tc||=[0,0,0];c(1,0,0,A1);c(0,1,0,A2);c(0,0,1,A3);const k=1/a.s*a.s;m2.set(A1[0]*k,A2[0]*k,A3[0]*k,0,A1[1]*k,A2[1]*k,A3[1]*k,0,A1[2]*k,A2[2]*k,A3[2]*k,0,0,0,0,1);v4.copy(J).applyMatrix4(m2);m2.setPosition(v1.x-v4.x,v1.y-v4.y,v1.z-v4.z);
        const toe=M[L[3]];if(T.w>=1)m.copy(m2);else{const E=m.elements,F=m2.elements;for(let i=0;i<15;i++)E[i]=lerp(E[i],F[i],T.w)}
        toe.copy(m);if(pt>.05){v5.copy(p.J[L[3]]).applyMatrix4(m);q1.setFromAxisAngle(v6.set(ca,0,-sa),-Math.min(pt,.9)*.85);rot(M,[L[3]],v5,q1)}}}
    // arms
    for(const q of['R','L']){const T=a[q];if(!T||!(T.w>.002))continue;const L=B.arm[q],hk=L[2],sg=q==='R'?-1:1,sh=at(p,M,L[0],v1),g=v2;if(T.o){/* offset from the shoulder, in chest directions */v7.copy(T.o);e1.set(0,(a.hy||0)+a.twist,0);v7.applyEuler(e1);g.copy(sh).add(v7)}if(T.p){v8.copy(T.p).applyMatrix4(inv);if(T.o)g.lerp(v8,T.k??1);else g.copy(v8)}
      if(T.w<1){at(p,M,hk,v3);g.lerpVectors(v3,g,T.w)}
      {/* the shoulder lifts with a high reach */const d=v3.subVectors(g,sh),up=clamp((d.y+.05)/.5)*.42;if(up>.01){const c=at(p,M,L[0]===b['R UpperArm']?b['R Clavicle']:b['L Clavicle'],v4);q1.setFromAxisAngle(v5.set(Math.sin((a.hy||0)+a.twist),0,Math.cos((a.hy||0)+a.twist)),sg*up);rot(M,B.cl[q],c,q1);at(p,M,L[0],v1)}}const pole=T.pole?v3.copy(T.pole):v3.set(sg*.55,-.75,-.35);if(T.pole&&T.worldPole)pole.transformDirection(inv);else pole.applyAxisAngle(UP,(a.hy||0)+a.twist);
      if(T.w<1){at(p,M,L[1],v4);v4.sub(sh);at(p,M,hk,v5).sub(sh);v4.addScaledVector(v5,-.5).normalize();pole.normalize().lerp(v4,1-T.w)}
      reach(p,M,L,B.ch[q],B.fh[q],g,pole);
      if(T.aim){const w=at(p,M,hk,v1),cur=v4.set(0,-1,0).transformDirection(M[hk]),goal=v5.copy(T.aim).transformDirection(inv);q1.setFromUnitVectors(cur,goal);const aw=T.w*(T.aw??1);if(aw<1)q1.slerp(q2.identity(),1-aw);rot(M,B.h[q],w,q1);
        if(T.face){const e=p.J[L[1]],x=v6.subVectors(p.J[hk],e).normalize().transformDirection(M[hk]),y=v7.set(0,-1,0).transformDirection(M[hk]),z=v8.crossVectors(x,y).multiplyScalar(-sg).normalize(),f=v9.copy(T.face).transformDirection(inv);f.addScaledVector(y,-f.dot(y));if(f.lengthSq()>1e-4){f.normalize();const an=Math.atan2(v2.crossVectors(z,f).dot(y),z.dot(f));q1.setFromAxisAngle(y,an*aw);at(p,M,hk,v1);rot(M,B.h[q],v1,q1)}}}}
  }}
