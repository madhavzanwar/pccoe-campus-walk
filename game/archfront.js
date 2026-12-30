// The paved ground between the green ground and the front of the Architecture college: benches like the ones at the Academic Building, under three square tents.
// a(x,z): x = metres from the building front (minus = towards the football ground), z = metres along the front from its left end, seen from outside.
import * as THREE from 'three';
import {Batch} from './build.js';
import {bench,benchPaint,benchColour,pot} from './places.js';
import {UNIFORM} from './details.js';
import {Squad} from './athlete.js';
import {dress} from './uniform.js';
const O=[-8.6,-25],AX=[.652,.758],AZ=[.758,-.652];
export const at=(x,z)=>[O[0]+AX[0]*x+AZ[0]*z,O[1]+AX[1]*x+AZ[1]*z];
// the football wall is at x = -16.4, the lowest step at x = -7.4. Sizes and places are guesses
export const TENTS=[18.5,25,31.5].map(z=>[-13.7,z]),HALF=2.2;
// people walk here, between the tents and the steps
export const LANE=[at(-9.5,6),at(-9.5,45)];
export const SEATS=TENTS.flatMap(([x,z])=>[-1,1].flatMap(e=>[-.97,.97].map(d=>({p:at(x+e*1.22,z+d),u:e<0?[-AZ[0],-AZ[1]]:AZ}))));
SEATS.forEach((b,i)=>{b.c=benchColour(i)});
export function build(ctx){const{scene,std,solids,M,PP}=ctx,B=new Batch(),K=new Batch(),T=new Batch(),H=2.45,up=1.15,W=HALF+.12,N=8;
  SEATS.forEach(b=>bench(B,solids,b));
  // square cloth roof that rises to a point, a little hollow like real cloth, with a short hanging edge
  const top=m=>H+up*Math.pow(1-m,1.3);
  for(const[x,z]of TENTS){const P=(s,t,h)=>[...at(x+s*W,z+t*W),h];
    for(const s of[-1,1])for(const t of[-1,1]){const q=at(x+s*HALF,z+t*HALF);K.cyl(...q,0,.035,H,'#f1f1ee',10,.035);K.cyl(...q,0,.09,.02,'#d5d6d3',10);solids.push([[q[0]-.03,q[1]],[q[0]+.03,q[1]]])}
    for(const[s,t]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[AX[0]*s+AZ[0]*t,AX[1]*s+AZ[1]*t],E=(m,k)=>s?P(s*m,k*m,top(m)):P(k*m,t*m,top(m)),C=(k,h)=>s?P(s,k,h):P(k,t,h);
      for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,g=(top(a)-top(b))/((b-a)*W);T.quad(E(b,-1),E(b,1),E(a,1),E(a,-1),[n[0]*g,n[1]*g,1],i%4===3?'#f3f3ee':'#fafaf6')}
      for(let k=0;k<9;k++)T.quad(C(-1+k*2/9,H-.24),C(-1+(k+1)*2/9,H-.24),C(-1+(k+1)*2/9,H),C(-1+k*2/9,H),[...n,0],k%2?'#eeeee8':'#f8f8f3');
      K.box(...at(x+s*HALF,z+t*HALF),H-.05,s?AZ:AX,HALF*2,.03,.03,'#e4e4df',true)}
    K.cyl(...at(x,z),H+up-.06,.04,.2,'#e4e4df',8,.015)}
  // flower pots between the tents and at both ends
  for(const q of[[-15.6,15],[-12.2,15],[-15.6,21.75],[-15.6,28.25],[-15.6,35],[-12.2,35]])pot(K,solids,at(...q));
  const cloth=std({roughness:.8,side:THREE.DoubleSide,emissive:'#fff8ea'}),roof=T.mesh(cloth),seats=B.mesh(benchPaint(std)),posts=K.mesh(std({roughness:.6,side:THREE.DoubleSide}));
  roof.name='square tents';seats.name='benches at Architecture';posts.name='tent posts';roof.onBeforeRender=()=>{cloth.emissiveIntensity=[.16,.1,.05,.1][ctx.time()]};scene.add(roof,seats,posts);
  // students: 14 sit and chat, 3 stand
  const g=new THREE.Group(),dir=v=>Math.atan2(v[1],v[0]),sit=(i,s,k)=>{const b=SEATS[i],v=[-b.u[1],b.u[0]];return{k:[3,6,4,6][k%4],clip:'sit',x:b.p[0]+b.u[0]*s+v[0]*.1,y:b.p[1]+b.u[1]*s+v[1]*.1,f:dir([-v[0],-v[1]]),h:0,t:k*1.7,tone:.6,...UNIFORM[k%UNIFORM.length]}},
    stand=(x,z,X,Z,k)=>{const p=at(x,z),q=at(X,Z);return{k,clip:k===4?'talk':'idle',x:p[0],y:p[1],f:Math.atan2(q[1]-p[1],q[0]-p[0]),h:.02,t:k*2.3,tone:.6,...UNIFORM[k%UNIFORM.length]}};
  const people=[[0,-.4],[0,.4],[2,.4],[3,-.35],[4,.4],[5,-.4],[6,-.4],[6,.4],[7,0],[8,.4],[9,-.4],[9,.4],[10,-.4],[11,.35]].map(([i,s],k)=>sit(i,s,k));
  people.push(stand(-13.7,21.3,-13.1,22.2,4),stand(-13,22.35,-13.8,21.5,3),stand(-14.2,22.2,-13.3,21.6,6));
  const sq=new Squad(PP,dress(people,'benches'));g.add(sq.g);scene.add(g);sq.a.forEach((a,i)=>{a.s0=i*1.9});
  const C=at(-13.7,25),{cam,me}=ctx;let t=0,n=0;
  return{always:true,c:C,update(dt){g.visible=me.x<600&&cam.position.y<120&&Math.hypot(cam.position.x-C[0],-cam.position.z-C[1])<85;if(!g.visible)return;t+=dt;n+=dt;if(t<.1)return;
    // they look at each other and nod now and then
    for(const a of sq.a){a.look=.4*Math.sin(n*.37+a.s0)+.12*Math.sin(n*1.1+a.s0*2);a.pitch=.05+.1*Math.max(0,Math.sin(n*.6+a.s0*3))}sq.update(t);t=0}}}
