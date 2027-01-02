// Sports people: Rocketbox bodies (MIT) that run, reach, crouch, lean, kick and hold things. All sizes in metres.
// Three axes: x = east, y = up, z = -north. A person with heading `f` (map angle, 0 = east, PI/2 = north) looks along (cos f, 0, -sin f).
import * as THREE from 'three';
import {tailor,dressSquad,flesh} from './uniform.js';
import {loadPack} from './pack.js';
import {fixedGround} from './land.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export {ease,clamp};
let kits;
export const loadAthletes=TL=>kits||=(async()=>{const D=await loadPack('athletes.bin');return Promise.all(D.map(async(d,i)=>{
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d.pos,4));g.setAttribute('normal',new THREE.BufferAttribute(d.nor,4,true));g.setAttribute('uv',new THREE.BufferAttribute(d.uv,2,true));g.setIndex(new THREE.BufferAttribute(d.idx,1));
  const si=d.si,sw=d.sw,n=si.length/4,part=new Float32Array(n),N=d.names,top=N.map(q=>/Spine|Clavicle|UpperArm|Neck/.test(q)||i>2&&i!==5&&/Forearm/.test(q)?1:/Pelvis|Thigh/.test(q)||i>2&&/Calf/.test(q)?2:/Calf|Foot|Toe/.test(q)?3:0);
  for(let v=0;v<n;v++){const t=[0,0,0,0];for(let c=0;c<4;c++)t[top[si[v*4+c]]]+=sw[v*4+c];part[v]=t.indexOf(Math.max(...t))}
  g.setAttribute('bi',new THREE.BufferAttribute(si,4));g.setAttribute('bw',new THREE.BufferAttribute(sw,4,true));g.setAttribute('part',new THREE.BufferAttribute(part,1));
  const h=d.anim,a=new Float32Array(h.length);for(let q=0;q<h.length;q++)a[q]=THREE.DataUtils.fromHalfFloat(h[q]);
  const map=await TL.loadAsync(({3:"p0",4:"p2",6:"p6"}[i]||"a"+i)+".webp");map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const b={};N.forEach((q,k)=>b[q]=k);const all=re=>N.map((q,k)=>re.test(q)?k:-1).filter(k=>k>=0);
  return{d,g,a,map,b,J:d.J.map(j=>V(...j)),up:all(/Spine|Neck|Head|Clavicle|Arm|Forearm|Hand/),head:all(/Neck|Head/),
   lim:{R:[[b['R UpperArm']],[b['R Forearm']],[b['R Hand']]],L:[[b['L UpperArm']],[b['L Forearm']],[b['L Hand']]],RF:[[b['R Thigh']],[b['R Calf']],[b['R Foot'],b['R Toe0']]],LF:[[b['L Thigh']],[b['L Calf']],[b['L Foot'],b['L Toe0']]]}}}))})();
// kinds of people: 0,1 = football kit men, 2 = sleeveless shirt man, 3,4 = ordinary men, 5 = sports woman, 6 = ordinary woman
const POSE=`attribute vec4 bi;attribute vec4 bw;attribute float part;attribute vec4 shirt;attribute vec4 shorts;attribute vec4 skin;uniform sampler2D uB;varying float vPart;varying vec3 vShirt;varying vec3 vShorts;varying vec4 vSkin;vec4 R0,R1,R2;
void pose(){R0=R1=R2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;R0+=bw[i]*texelFetch(uB,ivec2(j,gl_InstanceID),0);R1+=bw[i]*texelFetch(uB,ivec2(j+1,gl_InstanceID),0);R2+=bw[i]*texelFetch(uB,ivec2(j+2,gl_InstanceID),0);}}
`;
const q1=new THREE.Quaternion(),t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),m3=new THREE.Matrix4(),Y=V(0,1,0);
export class Athlete{
  constructor(o){Object.assign(this,{k:0,x:0,h:.05,y:0,f:0,s:1,clip:'idle',clip2:null,mix:0,t:Math.random()*3,rate:1,lean:0,side:0,twist:0,crouch:0,look:0,pitch:0,visible:true,R:null,L:null,RF:null,LF:null,act:null},o)}
  // hand or foot target: a.R={p:Vector3 (world), w:0..1, aim:Vector3 (way the held handle points), face:Vector3 (way the palm faces), pole:Vector3 (way the elbow points)}
  joint(name,out=V()){const p=this.kit,k=p.b[name];return out.copy(p.J[k]).applyMatrix4(this.M[k]).applyMatrix4(this.W)}
  // world matrix of a closed hand: origin in the fist, +Y along the handle (thumb side), +Z = back of the hand (the palm looks to -Z)
  hand(side='R',out=new THREE.Matrix4()){const p=this.kit,k=p.b[side+' Hand'],M=this.M[k],sg=side==='R'?-1:1;const y=t1.set(0,-1,0).transformDirection(M),e=p.J[p.b[side+' Forearm']],w=p.J[k],x=t2.subVectors(w,e).normalize().transformDirection(M),z=t3.crossVectors(x,y).multiplyScalar(-sg).normalize();y.crossVectors(z,x).multiplyScalar(1).normalize();if(y.dot(t4.set(0,-1,0).transformDirection(M))<0)y.negate();x.crossVectors(y,z);const o=t4.copy(w).applyMatrix4(M).addScaledVector(t5.subVectors(w,e).normalize().transformDirection(M),.082).addScaledVector(z,-.03);out.makeBasis(x,y,z).setPosition(o);return out.premultiply(this.W)}
}
export class Squad{
  static all=[];// every group made while the game loads, so that nobody walks through them (bump.js)
  // list: Athlete options, each may have kit colours: shirt, shorts (css colours or null to keep the picture), tone 0..1 (skin, 1 = dark)
  constructor(P,list,{shadow=true,rigidGround=false}={}){this.g=new THREE.Group();this.a=list.map(o=>o instanceof Athlete?o:new Athlete(o));Squad.all?.push(this);this.set=[];
    P.forEach((p,k)=>{const l=this.a.filter(a=>a.k===k);if(!l.length)return;const n=p.d.nb,tx=new Float32Array(n*3*l.length*4),t=new THREE.DataTexture(tx,n*3,l.length,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;
      const wear=l.some(a=>a.wear),g=(wear?tailor(p):p.g).clone(),c=new THREE.Color(),A=(nm,s,f)=>{const q=new Float32Array(l.length*s);l.forEach((a,i)=>q.set(f(a),i*s));g.setAttribute(nm,new THREE.InstancedBufferAttribute(q,s))};
      A('shirt',4,a=>[...(a.shirt?c.set(a.shirt).toArray():[-1,0,0]),a.wear?.[0]||0]);A('shorts',4,a=>[...(a.shorts?c.set(a.shorts).toArray():[-1,0,0]),a.wear?.[2]||0]);A('skin',4,a=>{const q=a.tone??.35+Math.random()*.45;return[1-.42*q,1-.56*q,1-.66*q,a.wear?.[1]??.4]});
      const patch=s=>{s.uniforms.uB={value:t};s.uniforms.uPs={value:p.d.ps};s.uniforms.uKit={value:k===2?1:0};if(wear)dressSquad(s,p.d);s.vertexShader='uniform float uPs;\n'+(wear?POSE.replace('attribute float part;',''):POSE)+s.vertexShader.replace('#include <beginnormal_vertex>','pose();vec3 objectNormal=normalize(vec3(dot(R0.xyz,normal),dot(R1.xyz,normal),dot(R2.xyz,normal))+vec3(1e-4,2e-4,1e-4));').replace('#include <begin_vertex>',`${s.vertexShader.includes('beginnormal_vertex')?'':'pose();'}vPart=part;vShirt=shirt.rgb;vShorts=shorts.rgb;vSkin=skin;vec4 pq=vec4(position*uPs,1.);vec3 transformed=vec3(dot(R0,pq),dot(R1,pq),dot(R2,pq));`);
       if(rigidGround)fixedGround(s,'landRise((modelMatrix*instanceMatrix[3]).xyz)');
       if(s.fragmentShader.includes('#include <color_fragment>'))s.fragmentShader='uniform float uKit;varying float vPart;varying vec3 vShirt;varying vec3 vShorts;varying vec4 vSkin;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 c=sqrt(max(diffuseColor.rgb,0.));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.02);bool sk=c.r>c.g*1.06&&c.g>c.b*1.02&&sa>.2&&sa<.72&&mx>.3;skinK=sk?1.:0.;float lu=dot(c,vec3(.3,.55,.15));
if(sk||vPart<.5&&mx>.3)diffuseColor.rgb*=vSkin.rgb;else if(uKit>.5&&vPart>.5&&vPart<2.5&&vShirt.r>=0.)diffuseColor.rgb=(c.b>c.r*1.25?vShirt:vShorts)*(.82+.3*lu);else if(vPart>.5&&vPart<1.5&&vShirt.r>=0.)diffuseColor.rgb=vShirt*(.82+.3*lu);else if(vPart>1.5&&vPart<2.5&&vShorts.r>=0.)diffuseColor.rgb=vShorts*(.82+.3*lu);}`);flesh(s)};
      const mat=new THREE.MeshStandardMaterial({map:p.map,roughness:.78,alphaTest:.35,side:THREE.DoubleSide});mat.onBeforeCompile=patch;mat.customProgramCacheKey=()=>'ath'+wear+rigidGround;const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:p.map,alphaTest:.35});dep.onBeforeCompile=patch;dep.customProgramCacheKey=()=>'athd'+wear+rigidGround;
      const m=new THREE.InstancedMesh(g,mat,l.length);m.customDepthMaterial=dep;m.castShadow=shadow;m.receiveShadow=true;m.boundingSphere=new THREE.Sphere();this.g.add(m);
      l.forEach((a,i)=>{a.kit=p;a.i=i;a.M=Array.from({length:n},()=>new THREE.Matrix4());a.W=new THREE.Matrix4()});this.set.push({p,l,m,t,tx})});
    this.update(0)}
  clip(a,name,t,M,w){const C=a.kit.d.clips[name]||a.kit.d.clips.idle,n=C[1],lo=['walk','run','fast','jog'].includes(name),x=lo?((t/C[2]*n)%n+n)%n:Math.abs(((t/C[2]*n)%(2*n-2)+2*n-2)%(2*n-2)-(n-1)),f0=Math.floor(x),f1=lo?(f0+1)%n:Math.min(f0+1,n-1),k=x-f0,A=a.kit.a,nb=a.kit.d.nb,o0=(C[0]+f0)*nb*12,o1=(C[0]+f1)*nb*12;
    const g=1-w;for(let b=0,i=o0,j=o1;b<nb;b++,i+=8,j+=8){const e=M[b].elements;for(let q=0;q<16;q+=4,i++,j++){const x=A[i]+(A[j]-A[i])*k,y=A[i+4]+(A[j+4]-A[i+4])*k,z=A[i+8]+(A[j+8]-A[i+8])*k;if(w===1){e[q]=x;e[q+1]=y;e[q+2]=z}else{e[q]=e[q]*g+x*w;e[q+1]=e[q+1]*g+y*w;e[q+2]=e[q+2]*g+z*w}}e[3]=e[7]=e[11]=0;e[15]=1}}
  spin(M,ks,o,q){m1.makeRotationFromQuaternion(q);m2.makeTranslation(-o.x,-o.y,-o.z);m3.makeTranslation(o.x,o.y,o.z).multiply(m1).multiply(m2);for(const k of ks)M[k].premultiply(m3)}
  reach(a,L,T,w,pole){const M=a.M,J=a.kit.J,[[A],[B],C]=L,S=V().copy(J[A]).applyMatrix4(M[A]),E=V().copy(J[B]).applyMatrix4(M[B]),H=V().copy(J[C[0]]).applyMatrix4(M[C[0]]),G=V().copy(H).lerp(T,w),l1=S.distanceTo(E),l2=E.distanceTo(H),D=V().subVectors(G,S);let d=D.length();const mx=(l1+l2)*.998;if(d>mx){D.multiplyScalar(mx/d);d=mx}if(d<Math.abs(l1-l2)+.02){d=Math.abs(l1-l2)+.02;D.setLength(d)}G.addVectors(S,D);D.normalize();
    const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),P=pole?pole.clone():V().subVectors(E,S);P.addScaledVector(D,-P.dot(D));if(P.lengthSq()<1e-6)P.set(0,0,1).addScaledVector(D,-D.z);P.normalize();const E2=V().copy(S).addScaledVector(D,x).addScaledVector(P,h);
    q1.setFromUnitVectors(V().subVectors(E,S).normalize(),V().subVectors(E2,S).normalize());this.spin(M,[A,B,...C],S,q1);const H1=V().copy(J[C[0]]).applyMatrix4(M[C[0]]);q1.setFromUnitVectors(V().subVectors(H1,E2).normalize(),V().subVectors(G,E2).normalize());this.spin(M,[B,...C],E2,q1)}
  update(dt){for(const s of this.set){const{p,l,tx,t}=s,n=p.d.nb,b=p.b;for(const a of l){a.t+=dt*a.rate;a.keep?.(a);const M=a.M;a.W.makeRotationY(a.f+Math.PI/2).scale(t1.set(a.s,a.s,a.s)).setPosition(a.x,a.h,-a.y);const inv=new THREE.Matrix4().copy(a.W).invert();
     this.clip(a,a.clip,a.t,M,1);if(a.clip2&&a.mix>0)this.clip(a,a.clip2,a.t,M,Math.min(.999,a.mix));
     const foot={};if(a.crouch)for(const q of['RF','LF'])foot[q]=V().copy(p.J[p.lim[q][2][0]]).applyMatrix4(M[p.lim[q][2][0]]);
     if(a.crouch)for(const m of M)m.elements[13]-=a.crouch;
     const pel=V().copy(p.J[b.Pelvis]).applyMatrix4(M[b.Pelvis]);
     if(a.lean||a.side||a.twist){q1.setFromEuler(new THREE.Euler(a.lean,a.twist,a.side,'YXZ'));this.spin(M,p.up,pel,q1)}
     if(a.look||a.pitch){const nk=V().copy(p.J[b.Neck]).applyMatrix4(M[b.Neck]);q1.setFromEuler(new THREE.Euler(a.pitch,a.look,0,'YXZ'));this.spin(M,p.head,nk,q1)}
     for(const q of['RF','LF']){const T=a[q],o=foot[q];if(T&&T.w>0)this.reach(a,p.lim[q],V().copy(T.p).applyMatrix4(inv),T.w,V(0,0,1));else if(o)this.reach(a,p.lim[q],o,1,V(0,0,1))}
     for(const q of['R','L']){const T=a[q];if(!T||!(T.w>0))continue;const L=p.lim[q],hk=L[2][0],sg=q==='R'?-1:1;this.reach(a,L,V().copy(T.p).applyMatrix4(inv),T.w,T.pole?T.pole.clone().transformDirection(inv):V(sg*.55,-.75,-.35));
       if(T.aim){const w=V().copy(p.J[hk]).applyMatrix4(M[hk]),cur=V(0,-1,0).transformDirection(M[hk]),goal=T.aim.clone().transformDirection(inv);q1.setFromUnitVectors(cur,goal);if(T.w<1)q1.slerp(new THREE.Quaternion(),1-T.w);this.spin(M,[hk],w,q1);
        if(T.face){const e=p.J[b[q+' Forearm']],x=V().subVectors(p.J[hk],e).normalize().transformDirection(M[hk]),y=V(0,-1,0).transformDirection(M[hk]),z=V().crossVectors(x,y).multiplyScalar(-sg).normalize(),g=T.face.clone().transformDirection(inv);g.addScaledVector(y,-g.dot(y));if(g.lengthSq()>1e-4){g.normalize();let an=Math.atan2(V().crossVectors(z,g).dot(y),z.dot(g));q1.setFromAxisAngle(y,an*T.w);this.spin(M,[hk],w,q1)}}}}
     let o=a.i*n*12;const z=a.visible?1:0;for(let k=0;k<n;k++){const e=M[k].elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)tx[o++]=e[c*4+r]*z}
     s.m.setMatrixAt(a.i,a.W)}t.needsUpdate=true;s.m.instanceMatrix.needsUpdate=true;
     this.ball(s)}}
  // one ball round the group, so that a group you cannot see is not drawn
  ball(s){const l=s.l;let x=0,y=0,h=0,R=0;for(const a of l){x+=a.x;y+=a.y;h+=a.h}x/=l.length;y/=l.length;h/=l.length;for(const a of l)R=Math.max(R,Math.hypot(a.x-x,a.y-y,a.h-h));s.m.boundingSphere.center.set(x,h+.9,-y);s.m.boundingSphere.radius=R+1.7}
}
// Racket, bat or bare hand strokes. Call swing(a,opts) when a stroke is planned, then stroke(a,now) every frame BEFORE squad.update.
// opts: at = world point where the ball or shuttle is met, when = time it is met, dir = way the ball goes after it (Vector3), len = fist to hitting point (racket .52, table tennis bat .1, bare hand .08),
//       kind = 'over' (smash, clear) | 'fore' | 'back' | 'under' (lift, serve) | 'net', side = 'R', dur = whole stroke length in seconds
export const swing=(a,o)=>{a.act={kind:'fore',side:'R',dur:.75,len:.52,dir:V(1,0,0),...o}};
const REST={R:[-.28,1.12,.42],L:[.3,1.15,.36]};
export const local=(a,x,y,z,out=V())=>{const c=Math.cos(a.f),s=Math.sin(a.f);/* x = to the person's left, y = up, z = forward */return out.set(a.x+c*z-s*x*1,a.h+y,-(a.y+s*z+c*x))};
export function stroke(a,now,{rest=REST.R,aim=null,len}={}){
  const F=V(Math.cos(a.f),0,-Math.sin(a.f)),Lf=V(-Math.sin(a.f),0,-Math.cos(a.f)),restAim=aim||F.clone().multiplyScalar(.55).addScaledVector(Y,.8).addScaledVector(Lf,.25).normalize(),rp=local(a,...rest),S=a.act;let p=rp,am=restAim,fc=F.clone();
  if(S){const d=S.dur,u=(now-S.when)/d;if(u>.55){a.act=null}else if(u>-.6){const o=S.kind,dir=S.dir.clone().normalize(),wd=V(dir.x,0,dir.z).normalize(),sg=S.side==='R'?-1:1,out=Lf.clone().multiplyScalar(sg);
    const K=o==='over'?{sh:Y.clone().addScaledVector(wd,.18).addScaledVector(out,.15),b:Y.clone().multiplyScalar(-.55).addScaledVector(F,-.8),e:F.clone().multiplyScalar(.75).addScaledVector(Y,-.7).addScaledVector(out,-.25),bp:[sg*.3,1.72,-.18],ep:[-sg*.05,1.0,.5]}
     :o==='back'?{sh:out.clone().multiplyScalar(-.85).addScaledVector(F,.35).addScaledVector(Y,.2),b:out.clone().multiplyScalar(-.7).addScaledVector(F,-.6).addScaledVector(Y,.35),e:F.clone().multiplyScalar(.6).addScaledVector(out,.7).addScaledVector(Y,.4),bp:[-sg*.28,1.12,.22],ep:[sg*.45,1.3,.45]}
     :o==='under'?{sh:F.clone().multiplyScalar(.45).addScaledVector(Y,-.8).addScaledVector(out,.25),b:F.clone().multiplyScalar(-.75).addScaledVector(Y,-.5).addScaledVector(out,.35),e:F.clone().multiplyScalar(.45).addScaledVector(Y,.85),bp:[sg*.38,.88,-.2],ep:[-sg*.05,1.45,.45]}
     :o==='net'?{sh:F.clone().multiplyScalar(.9).addScaledVector(Y,.35),b:F.clone().multiplyScalar(.6).addScaledVector(Y,.75),e:F.clone().addScaledVector(Y,.3),bp:[sg*.25,1.15,.45],ep:[sg*.15,1.15,.5]}
     :{sh:out.clone().multiplyScalar(.85).addScaledVector(F,.35).addScaledVector(Y,.15),b:out.clone().multiplyScalar(.7).addScaledVector(F,-.65).addScaledVector(Y,.3),e:F.clone().multiplyScalar(.7).addScaledVector(out,-.6).addScaledVector(Y,.4),bp:[sg*.5,1.08,-.22],ep:[-sg*.12,1.4,.42]};
    for(const q of['sh','b','e'])K[q].normalize();{const sh=local(a,sg*.2,1.42,.05),to=S.at.clone().sub(sh),far=to.length()-(.5+S.len*.75);if(far>0)K.sh.lerp(to.normalize(),clamp(far/.12)).normalize()}const hit=S.at.clone().addScaledVector(K.sh,-S.len),bp=local(a,...K.bp),ep=local(a,...K.ep);
    const mixD=(x,y,k)=>x.clone().lerp(y,k).normalize();
    if(u<-.28){const k=ease((u+.6)/.32);p=rp.clone().lerp(bp,k);am=mixD(restAim,K.b,k)}else if(u<0){const k=(u+.28)/.28,e=k*k;p=bp.clone().lerp(hit,e);am=mixD(K.b,K.sh,e)}else if(u<.22){const k=ease(u/.22*.5+.5)*2-1;p=hit.clone().lerp(ep,k);am=mixD(K.sh,K.e,k)}else{const k=ease((u-.22)/.33);p=ep.clone().lerp(rp,k);am=mixD(K.e,restAim,k)}
    fc=dir;a.twist=(o==='back'?1:-1)*(S.side==='R'?1:-1)*(u<-.28?ease((u+.6)/.32)*.5:u<.1?.5-(u+.28)/.38*.8:-.3*(1-ease((u-.1)/.45)));a.lean=(o==='over'?(u<0?-.14*ease((u+.6)/.4):.22*(1-ease((u-.05)/.5))):.1)}}
  else{a.twist*=.8;a.lean+=(.12-a.lean)*.15}
  a[S?.side||'R']={p,w:1,aim:am,face:fc}}
