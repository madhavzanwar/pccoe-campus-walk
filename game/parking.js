// Two parkings: the open one on the ground below the sports complex, between posts (with the side gate of the Academic Building facing it), and the bigger one under the ground below the Computer Science building, with a real ramp.
// GUESS: the ramp places, the size and the look inside (see docs/FACTS.md). Everything that differs between the two stands in SPORTS and CSB just below.
// Local axes: s = metres along the lane wall from its west corner, d = metres into the building, h = height.
import * as THREE from 'three';
import {Batch,C,ccw} from './build.js';
import {LIST} from './campus.js';
import {rise} from './land.js';
import {side,ROOMS,UNIFORM} from './details.js';
import {Squad,local,ease,clamp} from './athlete.js';
import {lens,seen} from './speed.js';
import {UP,POSTS,STAIR,stairAt} from './bld/sports.js';
const PI=Math.PI;
// ==== SETTINGS. Each building has its own ramp, steps, size, rows and people. s = metres along its lane wall, d = metres into the building.
export const RAMP=2,STEPS=1;                       // sports complex: the bays that stay free as the way in for vehicles and for people, of the 8 between the posts (0 = west end)
// GUESS: ramp of the Computer Science parking. Metres along the lane wall from the corner nearest to gate 3 to the near edge of the ramp. Move it with this one number (1.75 to 5 is tested).
export const CS_RAMP=1.75;
const bay=(k,e)=>[k*35.963/8+e,(k+1)*35.963/8-e];
// open = height of the ceiling: no ramp, no walls, floor on the ground (campus knowledge of a contributor, 31 December 2026)
const SPORTS={id:'sports',open:UP,wall:0,D:20.8,bays:8,pil:[7,14],gate:true,range:130,title:'SPORTS COMPLEX PARKING',tubeD:[3.7,10.5,17.2],tubeE:[0],flick:[6,10.5],pipes:[5.15,5.32,12,18.35,18.6],res:78,pboard:.3};
const CSB={id:'hostel3',wall:1,W:32.1,D:32.5,bays:6,pil:[7.3,14.6,21.9,27.5],ramp:[CS_RAMP,CS_RAMP+4.6],steps:[27.9,31.3],sw:1.7,door:22.75,block:[29.4,32.1,21.85,25.5],range:75,near:26,title:'COMPUTER SCIENCE PARKING',vent:.75,tubeD:[3.7,11,18.25,25.6],tubeE:[-1.35,1.35],flick:[4,11],pipes:[5.5,5.68,12,19,19.25],res:56,foot:[1.52,.72,'#e4e3dc'],pboard:.75,plan:csPlan,
// the second hall: under the gap and Girls hostel no. 2. s = e0..e1, d = d0..dj (below zero = towards the hostel); pa..pb = the wide passage through the lane wall
ext:{e0:4.7,e1:33.7,d0:-21.3,dj:-6.1,pa:11.2,pb:20.8,top:-.12,pil:[10.7,16.05,21.4,26.75],pilD:-13.95,rows:[[-20.3,PI/2,5.2,33.2],[-15.2,-PI/2,7.2,31.2],[-12.7,PI/2,7.2,31.2],[-7.2,-PI/2,5.2,10.4],[-7.2,-PI/2,21.6,33.2]]}};
function make(K){
const S=side(K.id,K.wall),A=K.gate?side('academic',0):null,W=K.W||S.l,D=K.D,NB=K.bays,PS=W/NB,O=!!K.open,FL=O?.085:-2.75,CE=O?K.open-.01:.35,TOP=2.5,TH=Math.atan2(S.u[1],S.u[0]);
const R0=K.ramp?K.ramp[0]:RAMP*PS+.3,R1=K.ramp?K.ramp[1]:(RAMP+1)*PS-.3,RC=(R0+R1)/2,RL=15,SC=K.steps?(K.steps[0]+K.steps[1])/2:(STEPS+.5)*PS,S0=SC-(K.sw||1.05),S1=SC+(K.sw||1.05),ND=17,RUN=.3,RISE=-FL/ND,SD=.15,SL=SD+ND*RUN,IN=O?0:.25,BL=K.block;
const RES=K.res,GC=A?A.l*.7096:0,GW=1.5,GH=2.6;               // side gate: middle, half width, height
const P=(s,d)=>[S.a[0]+S.u[0]*s-S.n[0]*d,S.a[1]+S.u[1]*s-S.n[1]*d],L2=(x,y)=>{const a=x-S.a[0],b=y-S.a[1];return[a*S.u[0]+b*S.u[1],-(a*S.n[0]+b*S.n[1])]};
const VENT=[];if(!O)for(const[a,b]of[[1.7,R0-.4],[R1+.6,S0-.5]]){const n=Math.floor((b-a)/3.6);for(let k=0;k<n;k++)VENT.push([a+(b-a)*k/n+.35,a+(b-a)*(k+1)/n-.35,.08,.33])}
const HOLE=BL?[P(IN+.02,0),P(W-IN-.02,0),P(W-IN-.02,BL[2]),P(BL[0],BL[2]),P(BL[0],BL[3]),P(W-IN-.02,BL[3]),P(W-IN-.02,D-IN-.02),P(IN+.02,D-IN-.02)]:[P(IN+.02,0),P(W-IN-.02,0),P(W-IN-.02,D-IN-.02),P(IN+.02,D-IN-.02)];
// the ground under the building is left out, so that the ramp is a true opening
const hole=()=>[...HOLE].reverse(),parts=()=>BL?[[P(IN+.02,0),P(W-IN-.02,0),P(W-IN-.02,BL[2]),P(IN+.02,BL[2])],[P(IN+.02,BL[2]),P(BL[0],BL[2]),P(BL[0],BL[3]),P(IN+.02,BL[3])],[P(IN+.02,BL[3]),P(W-IN-.02,BL[3]),P(W-IN-.02,D-IN-.02),P(IN+.02,D-IN-.02)]]:[HOLE];
// real openings in the walls; called before the buildings are made
function prepare(){const f=(id,i,g)=>{const b=LIST.find(q=>q.id===id);b.per={...b.per,[i]:{...b.per?.[i],gap:g}}};if(!O)f(K.id,K.wall,[[R0,R1,0,TOP],[S0,S1,0,TOP],...VENT]);if(A)f('academic',0,[[GC-GW,GC+GW,0,GH]])}
const gateAt=A?A.P(0,GC,3):null,rampAt=P(RC,-4.4),place={x:rampAt[0],y:rampAt[1],yaw:Math.atan2(S.n[0],-S.n[1])},sidegate=A&&{x:gateAt[0],y:gateAt[1],yaw:Math.atan2(A.n[0],-A.n[1])};

// ---- heights. The building stands on top, so every place inside its outline has just one floor
const rampH=d=>FL*clamp(d/RL),stepH=d=>clamp(-((d-SD)/RUN+.5)*RISE,FL,0),inRamp=(s,d)=>!O&&s>R0-.1&&s<R1+.1&&d<RL,inSteps=(s,d)=>!O&&s>S0-.1&&s<S1+.1&&d<SL,floorAt=(s,d)=>d<=0?0:inRamp(s,d)?rampH(d):inSteps(s,d)?stepH(d):FL;
const insideP=(s,d)=>O?s>-.9&&s<W+.9&&d>-.9&&d<D+.9:!(BL&&s>BL[0]&&d>BL[2]&&d<BL[3])&&(s>IN&&s<W-IN&&d>IN&&d<D-IN||d>-.01&&d<=IN&&(s>R0&&s<R1||s>S0&&s<S1));
const soff=d=>Math.max(CE,TOP+(CE-TOP)*Math.max(0,d-.3)/11.2),soffS=d=>Math.max(CE,TOP+(CE-TOP)*Math.max(0,d-.3)/3.7);

const XT=K.ext,inE=(s,d)=>!!XT&&d<=.35&&(s>XT.e0&&s<XT.e1&&d>XT.d0&&d<=XT.dj||s>XT.pa&&s<XT.pb&&d>XT.dj);

async function build(ctx){
const{scene,solids,M}=ctx,n0=solids.length,upOnly=new Set;let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0],canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- who stands where
const PIL=[];for(let i=1;i<NB;i++)for(const d of K.pil)if(O||!(i*PS>R0-.4&&i*PS<R1+.4&&d<RL))PIL.push([i*PS,d]);
const walls=(q,shut=true)=>{for(let i=0;i<q.length-(shut?0:1);i++)solids.push([P(...q[i]),P(...q[(i+1)%q.length])])},rect=(a,b,c,d)=>walls([[a,c],[b,c],[b,d],[a,d]]);
const TWO=[],CAR=[],EMPTY=[],cross=R1+3.3,X0={P,W,D,PS,R0,R1,RC,RL,S0,S1,SC,SL,IN,FL,TH,rnd,pick,PIL,TWO,CAR,EMPTY,rect,cross},row=(d,a,from,to)=>{let run=null;const end=()=>{if(run)rect(run[0]-.3,run[1]+.3,d-.85,d+.85);run=null};
  for(let s=from+.39;s<to;s+=.78){if(PIL.some(p=>Math.abs(p[0]-s)<.62&&Math.abs(p[1]-d)<1.2)||s>S0-1&&s<S1+1&&d<SL+1.2||s>R0-1&&s<R1+1&&d<RL+3){if(run&&s-run[1]>1.3)end();continue}if(rnd()<.1){EMPTY.push([s,d,a]);if(run&&s-run[1]>.9)end();continue}if(run&&s-run[1]>1.7)end();run?run[1]=s:run=[s,s];TWO.push([s,d,a,rnd()<.8?'scooter':'motorbike'])}end()};
const Z=K.plan?.(X0);if(!Z){row(1.35,-PI/2,R1+.9,W-.5);row(5.95,PI/2,cross,W-.6);row(8.05,-PI/2,cross,W-.6);row(12.95,PI/2,cross,W-.6);
}
// row E keeps one bay free for the student who rides in
const BAY=Z?.BAY||[cross+7.41,15.05];if(!Z){row(15.05,-PI/2,cross,BAY[0]-.8);row(15.05,-PI/2,BAY[0]+.8,W-.6);row(19.45,PI/2,5,W-.5);
if(S0>4.8){for(let d=1.1;d<7.6;d+=.92)TWO.push([1.4,d,PI,d>4&&d<5?'bicycle':'motorbike']);rect(.4,2.3,.6,7.8);for(let k=0;k<4;k++){const d=9.4+k*2.75;CAR.push([2.8,d,k%2?PI:0,['hatch','sedan','suv','hatch'][k]]);rect(.75,4.85,d-.85,d+.85)}}}
// ---------- walls for the walker (they take the place of the plain building outline)
if(O)for(const[s,d]of[...PIL,...POSTS])rect(s-.12,s+.12,d-.12,d+.12);else{const o=-.25,i=IN,ring=[];if(K.block){/* the real outline of the building, 25 cm further out */const q=ccw(LIST.find(b=>b.id===K.id).p).map(p=>L2(...p)),n=q.length,k=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l,-(b[0]-a[0])/l]};q.forEach((p,j)=>{const e=k(q[(j+n-1)%n],p),f=k(p,q[(j+1)%n]),m=1+e[0]*f[0]+e[1]*f[1];ring.push([p[0]+(e[0]+f[0])/m*.25,p[1]+(e[1]+f[1])/m*.25])});const z=ring.reduce((m,p,j)=>Math.hypot(p[0]+.25,p[1]+.25)<Math.hypot(ring[m][0]+.25,ring[m][1]+.25)?j:m,0),a=ring[z],t=[...ring.slice(z+1),...ring.slice(0,z)];walls([...t,a],false);walls([[W-.05,t[0][1]],t[0]],false);rect(BL[0],BL[1],BL[2],BL[3])}else walls([[W-o,o],[W-o,D-o],[o,D-o],[o,o]],false);for(const[a,b]of[[o,Math.min(S0,R0)],...(XT?[[R1,XT.pa],[XT.pb,S0]]:[[Math.min(S1,R1),Math.max(S0,R0)]]),[Math.max(S1,R1),W-o]])walls([[a,o],[b,o]],false);
 if(XT){walls([[XT.pa,o],[XT.pb,o]],false);upOnly.add(solids.at(-1))}// stops you from the lane, not from below

 walls([[i,i],[i,D-i],[W-i,D-i],[W-i,i]],false);for(const[a,b]of[[i,Math.min(S0,R0)],...(XT?[[R1,XT.pa],[XT.pb,S0]]:[[Math.min(S1,R1),Math.max(S0,R0)]]),[Math.max(S1,R1),W-i]])walls([[a,i],[b,i]],false);
 for(const s of[R0,R1])walls([[s,o],[s,RL]],false);for(const s of[R0-.2,R1+.2])walls([[s,i],[s,RL]],false);for(const s of[S0,S1])walls([[s,o],[s,SL]],false);for(const[s,d]of PIL)rect(s-.12,s+.12,d-.12,d+.12)}
const PIL2=XT?XT.pil.map(s=>[s,XT.pilD]):[];if(XT){const k=solids.length;walls([[XT.pa,IN],[XT.pa,XT.dj],[XT.e0,XT.dj],[XT.e0,XT.d0],[XT.e1,XT.d0],[XT.e1,XT.dj],[XT.pb,XT.dj],[XT.pb,IN]],false);for(const[s,d]of PIL2)rect(s-.12,s+.12,d-.12,d+.12);
 for(const[d,a,from,to]of XT.rows){let run=null;const end=()=>{if(run)rect(run[0]-.3,run[1]+.3,d-.85,d+.85);run=null};for(let s=from+.3;s<=to-.3;s+=.8){if(rnd()<.15){end();continue}run?run[1]=s:run=[s,s];const t=rnd();TWO.push([s,d,a,t<.7?'scooter':t<.96?'motorbike':'bicycle'])}end()}
 for(let i=k;i<solids.length;i++)solids[i].lv=1}// lv 1: only in your way below ground
const block=ctx.blocks?.find(b=>b.p===LIST.find(q=>q.id===K.id).p);const LV=ctx.lv||{},me=ctx.me;let below=false,was=[me.x,me.y];
if(block)block.under=(x,y,h)=>{const[s,d]=L2(x,y);return h<2.4&&(insideP(s,d)||!!LV.under&&inE(s,d))};
if(XT){const t=ctx.blocks?.find(b=>b.p===LIST.find(q=>q.id==='tower').p);if(t)t.below=(x,y)=>inE(...L2(x,y))}
// under the gap there are two floors, the lane and the hall: you are below only when you walked there from below
const level=()=>{const[s,d]=L2(me.x,me.y);if(Math.hypot(me.x-was[0],me.y-was[1])>3||me.mode==='fly')below=false;was=[me.x,me.y];
  if(d>.35&&insideP(s,d)){const f=floorAt(s,d);if(f<-1.8)below=true;else if(f>-.8)below=false}else if(!inE(s,d))below=false;LV.under=below&&d<1.2}
const low0=ctx.low,tilt0=ctx.tilt,deep=(x,y)=>{if(O)return 0;const[s,d]=L2(x,y);return below&&inE(s,d)?FL:d>0&&insideP(s,d)?floorAt(s,d)-.05*clamp(d/2):0};ctx.low=(x,y)=>{if(XT&&x===me.x&&y===me.y)level();return deep(x,y)||low0?.(x,y)||0};
ctx.tilt=(x,y,f)=>{const[s,d]=L2(x,y);return d>0&&d<RL&&inRamp(s,d)?Math.atan(FL/RL)*Math.sin(f-TH):tilt0?.(x,y,f)||0};
// ---------- light worked out once for every corner point: x = tube lights, y = daylight, z = the tube that flickers
const TUBE=[];for(let k=0;k<NB;k++)for(const d of K.tubeD)for(const e of K.tubeE){const s=(k+.5)*PS+e;if(!O&&(s>R0-.9&&s<R1+.9&&d<RL||s>S0-.9&&s<S1+.9&&d<5||BL&&s>BL[0]-.9&&d>BL[2]&&d<BL[3]+.4))continue;TUBE.push([s,d,CE-.13,k===K.flick[0]&&d===K.flick[1]&&e<=0?1:0])}
if(XT){for(let k=0;k<5;k++)for(const d of[-17.9,-9.6])TUBE.push([XT.e0+2.9+k*5.8,d,XT.top-.13,0]);for(const s of[13.6,18.4])TUBE.push([s,-2.8,XT.top-.13,0])}
if(!O)TUBE.push([RC,3.4,soff(3.4)-.1,0],[RC,9,soff(9)-.1,0],[SC,2.2,soffS(2.2)-.1,0]);
const DAY=[];if(!O)for(const h of[.5,1.2,1.9])for(const s of[R0+.8,RC,R1-.8])DAY.push([s,-.1,h,1.15]);if(!O)for(const h of[.6,1.6])DAY.push([SC,-.1,h,1.4]);for(const v of VENT)for(const e of[.25,.75])DAY.push([v[0]+(v[1]-v[0])*e,-.05,.2,.34]);
const shut=(s,d,h,a,b,c)=>{if(O||XT&&d<0&&b<0)return false;for(const w of[R0-.1,R1+.1])if((s-w)*(a-w)<0){const t=(w-s)/(a-s),q=d+(b-d)*t,z=h+(c-h)*t;if(q<8.2||q<RL&&z<rampH(q)+.95)return true}return false};
const lamp=(s,d,h,n)=>{let t=.2+.06*n[2],y=0,z=0;for(const[a,b,c,f]of TUBE)for(const e of[-.4,.4]){const v=[a+e-s,b-d,c-h],r2=v[0]*v[0]+v[1]*v[1]+v[2]*v[2];if(r2>110)continue;const r=Math.sqrt(r2),q=(v[0]*n[0]+v[1]*n[1]+v[2]*n[2])/r;if(q<=0||shut(s+n[0]*.02,d,h,a,b,c))continue;const I=.92*q*(.3+.7*Math.max(0,v[2]/r))/Math.max(.5,r2);f?z+=I:t+=I}
  for(const[a,b,c,k]of DAY){const v=[a-s,b-d,c-h],r2=v[0]*v[0]+v[1]*v[1]+v[2]*v[2],r=Math.sqrt(r2)||1,q=(v[0]*n[0]+v[1]*n[1]+v[2]*n[2])/r;if(shut(s,d,h,a,b,c))continue;y+=k*(.12+Math.max(0,q))*Math.max(0,-v[1]/r)/Math.max(.7,r2)}
  // open on all sides: daylight comes in at the edges and gets weaker towards the middle
  if(O)return[t,(.2+.6*Math.exp(-Math.max(0,Math.min(s,W-s,d,D-d))/4))*(n[2]>.5?1:n[2]<-.5?.6:.85),z];
  // corners get less
  const e=Math.min(1,.55+.45*Math.min(1,(n[2]>.5?d<0?9:Math.min(Math.abs(s-IN),W-IN-s,D-IN-d,inRamp(s,d)||inSteps(s,d)?9:d-IN+.0):Math.max(0,h-FL)+.15)/.9));return[t*e,y*e+.012,z*e]};
class Lit{constructor(){this.p=[];this.c=[];this.l=[];this.u=[];this.i=[]}
  // a,b,c,d = corners [s,d,h] in a ring, n = way it looks, cut = pieces along ab and ad
  quad(a,b,c,d,n,color,o={}){const k=new THREE.Color(color),len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),st=o.step||1.1,N=Math.max(1,Math.ceil(len(a,b)/st)),K=Math.max(1,Math.ceil(len(a,d)/st)),i0=this.p.length/3,uv=o.uv;
    for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){const x=i/N,y=j/K,q=[0,1,2].map(r=>(a[r]*(1-x)+b[r]*x)*(1-y)+(d[r]*(1-x)+c[r]*x)*y),m=P(q[0],q[1]);this.p.push(m[0],q[2],-m[1]);this.c.push(k.r,k.g,k.b);this.l.push(...(o.lm||lamp(q[0],q[1],q[2],n)));this.u.push(...(uv?[uv[0]+(uv[2]-uv[0])*x,uv[1]+(uv[3]-uv[1])*y]:Math.abs(n[2])>.6?[q[0],q[1]]:[q[0]+q[1],q[2]]))}
    const e=(p,q)=>[q[0]-p[0],q[1]-p[1],q[2]-p[2]],U=e(a,b),V=e(a,d),w=(U[1]*V[2]-U[2]*V[1])*n[0]+(U[2]*V[0]-U[0]*V[2])*n[1]+(U[0]*V[1]-U[1]*V[0])*n[2];
    for(let j=0;j<K;j++)for(let i=0;i<N;i++){const v=i0+j*(N+1)+i,r=v+N+1;w>0?this.i.push(v,v+1,r+1,v,r+1,r):this.i.push(v,r+1,v+1,v,r,r+1)}return this}
  box(s,d,h,a,b,k,c,o={}){const x0=s-a/2,x1=s+a/2,y0=d-b/2,y1=d+b/2,z=h+k;this.quad([x0,y0,h],[x1,y0,h],[x1,y0,z],[x0,y0,z],[0,-1,0],c,o).quad([x0,y1,h],[x1,y1,h],[x1,y1,z],[x0,y1,z],[0,1,0],c,o).quad([x0,y0,h],[x0,y1,h],[x0,y1,z],[x0,y0,z],[-1,0,0],c,o).quad([x1,y0,h],[x1,y1,h],[x1,y1,z],[x1,y0,z],[1,0,0],c,o);if(!o.open)this.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[0,0,1],c,o);if(h>FL+.02)this.quad([x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h],[0,0,-1],c,o);return this}
  // round pipe from a to b
  pipe(a,b,r,c,n=7){const x=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...x),t=x.map(v=>v/l),q=Math.abs(t[2])>.9?[1,0,0]:[0,0,1],cr=(m,k)=>[m[1]*k[2]-m[2]*k[1],m[2]*k[0]-m[0]*k[2],m[0]*k[1]-m[1]*k[0]],e=cr(t,q),f=cr(t,e);for(let i=0;i<n;i++){const g=i/n*2*PI,j=(i+1)/n*2*PI,m=(g+j)/2,V=(w,p)=>p.map((v,k)=>v+(e[k]*Math.cos(w)+f[k]*Math.sin(w))*r);this.quad(V(g,a),V(g,b),V(j,b),V(j,a),e.map((v,k)=>v*Math.cos(m)+f[k]*Math.sin(m)),c,{step:3})}return this}
  geo(){const g=new THREE.BufferGeometry(),F=(k,a,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));F('position',this.p,3);F('color',this.c,3);F('lm',this.l,3);F('uv',this.u,2);g.setIndex(this.i);return g}}
const uT={value:new THREE.Color(1,1,1)},uD={value:new THREE.Color(1,1,1)},uK={value:1},uni={uT,uD,uK};
const litM=(o,wide)=>{const m=new THREE.MeshBasicMaterial({vertexColors:true,...o});m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,wide?{uW:{value:wide}}:{});s.vertexShader='attribute vec3 lm;varying vec3 vLm;varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLm=lm;vQ=uv;');s.fragmentShader='varying vec3 vLm;varying vec2 vQ;uniform vec3 uT,uD;uniform float uK;'+(wide?'uniform sampler2D uW;':'')+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(wide?`diffuseColor.rgb*=texture2D(uW,vec2(vQ.x/${W.toFixed(3)},vQ.y/${D.toFixed(3)})).rgb*1.9;`:'')+'diffuseColor.rgb*=uT*(vLm.x+vLm.z*uK)+uD*vLm.y;')};m.customProgramCacheKey=()=>'park'+(wide?W+'x'+D:0);return m};
// ---------- pictures: rough concrete, the painted floor, all boards
const concrete=CONCRETE||=(()=>{const[c,g]=canvas(512,512);g.fillStyle='#e9e8e4';g.fillRect(0,0,512,512);const wrap=(x,y,r,f)=>{for(const a of[-512,0,512])for(const b of[-512,0,512])if(x+a>-r&&x+a<512+r&&y+b>-r&&y+b<512+r)f(x+a,y+b)};for(let i=0;i<90;i++){const r=30+rnd()*90,v=rnd()<.5?'60,58,52':'255,255,250',al=.02+rnd()*.05;wrap(rnd()*512,rnd()*512,r,(x,y)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${v},${al})`);q.addColorStop(1,`rgba(${v},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)})}
  for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rnd()<.6?'40,38,34':'255,255,255'},${rnd()*.13})`;g.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1+rnd()*2)}for(let i=0;i<26;i++){g.fillStyle=`rgba(40,38,34,${.1+rnd()*.2})`;g.beginPath();g.arc(rnd()*512,rnd()*512,1+rnd()*2.4,0,7);g.fill()}const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/2.6,1/2.6);return t})();
const wide=(()=>{const K=ctx.quality()>1?44:RES,[c,g]=canvas(Math.round(W*K),Math.round(D*K));g.setTransform(K,0,0,-K,0,c.height);g.fillStyle='#8a8a85';g.fillRect(0,0,W,D);
  for(let i=0;i<170;i++){const x=rnd()*W,y=rnd()*D,r=.5+rnd()*2.6,q=g.createRadialGradient(x,y,0,x,y,r),v=rnd()<.55?'50,46,40':'176,168,150';q.addColorStop(0,`rgba(${v},${.04+rnd()*.1})`);q.addColorStop(1,`rgba(${v},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  g.strokeStyle='rgba(40,38,35,.35)';g.lineWidth=.02;for(let k=1;k<NB;k++){g.beginPath();g.moveTo(k*PS,0);g.lineTo(k*PS,D);g.stroke()}for(const y of Z?[3.7,7.3,11,14.6,18.2,21.9,25.5,29]:[3.7,7,10.5,14,17.2]){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  for(let i=0;i<16;i++){let x=rnd()*W,y=rnd()*D,a=rnd()*7;g.strokeStyle='rgba(30,28,26,.4)';g.lineWidth=.012;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){a+=(rnd()-.5)*1.1;x+=Math.cos(a)*.22;y+=Math.sin(a)*.22;g.lineTo(x,y)}g.stroke()}
  // tyre marks: down the ramp, round the corner, along the lanes, into the bays
  const mark=(q,al,w=.09)=>{g.strokeStyle=`rgba(24,22,21,${al})`;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...q[0]);for(let i=1;i<q.length;i+=2)g.quadraticCurveTo(...q[i],...q[i+1]);g.stroke()};
  if(Z)Z.marks(mark);else{for(let i=0;i<34;i++){const o=(rnd()-.5)*2.2,y=17.2+(rnd()-.5)*1.5,x=R1+4+rnd()*18;mark([[RC+o,0],[RC+o,9],[RC+o,14.4],[RC+o,y],[RC+o+2.6,y],[x,y],[x+1,y]],.05+rnd()*.09)}for(const y of[3.7,10.5])for(let i=0;i<16;i++){const q=y+(rnd()-.5)*1.4,x=cross+rnd()*16;mark([[R1+1.7+rnd(),17],[R1+1.7,q+4],[R1+1.8+rnd()*.5,q+1.6],[R1+2,q],[R1+3.4,q],[x,q],[x+1.5,q]],.04+rnd()*.07)}
  for(let i=0;i<6;i++){const x=16+rnd()*17,y=pick([3.7,10.5,17.2]);mark([[x,y],[x+.9,y+(rnd()-.5)*.4],[x+1.7,y+(rnd()-.5)]],.3,.11)}}
  // oil and water
  for(let i=0;i<46;i++){const t=pick(TWO),x=t[0]+(rnd()-.5)*.4,y=t[1]+(rnd()-.5)*.6,r=.07+rnd()*.17;g.fillStyle=`rgba(20,18,17,${.16+rnd()*.25})`;g.beginPath();g.ellipse(x,y,r,r*(.5+rnd()*.5),rnd()*3,0,7);g.fill()}
  // yellow bay lines, worn
  const line=(x0,y0,x1,y1,w=.075,col='226,178,46')=>{const l=Math.hypot(x1-x0,y1-y0),n=Math.ceil(l/.11);g.lineCap='butt';g.lineWidth=w;for(let k=0;k<n;k++){g.strokeStyle=`rgba(${col},${.62+rnd()*.34-(rnd()<.06?.4:0)})`;g.beginPath();g.moveTo(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n);g.lineTo(x0+(x1-x0)*(k+1.03)/n,y0+(y1-y0)*(k+1.03)/n);g.stroke()}};
  if(Z)Z.lines(line);else{for(const[d,x0,back]of[[1.35,R1+.9,.45],[5.95,cross,6.95],[8.05,cross,7.05],[12.95,cross,13.95],[15.05,cross,14.05],[19.45,5,20.35]]){const f=d+(d-back)*1;line(x0,back,W-.5,back);for(let x=x0;x<W-.45;x+=.78*(d===19.45||d===1.35?2:1))if(!(x>R0-.8&&x<R1+.8&&d<17))line(x,back,x,f)}
  for(const q of CAR){line(.45,q[1]-1.3,4.75,q[1]-1.3,.09,'240,240,236');line(.45,q[1]+1.3,4.75,q[1]+1.3,.09,'240,240,236')}}
  // white arrows
  const arrow=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(238,238,232,.82)';g.fillRect(-.8,-.07,1.05,.14);g.beginPath();g.moveTo(.2,-.26);g.lineTo(.85,0);g.lineTo(.2,.26);g.fill();g.restore()};if(Z)Z.arrows(arrow);else{for(const x of[cross+2,cross+10,W-4])for(const[y,a]of[[3.7,0],[10.5,PI],[17.7,0]])arrow(x,y,a);arrow(R1+1.8,12.6,-PI/2);arrow(R1+1.8,6.4,-PI/2)}arrow(RC-.95,5.4,PI/2);arrow(RC-.95,11.8,PI/2);arrow(RC+.95,3.6,-PI/2);arrow(RC+.95,9.6,-PI/2);
  // ramp: cut lines against slipping, white middle line, yellow and black edges
  if(!O){g.fillStyle='rgba(28,27,25,.42)';for(let y=.25;y<RL;y+=.2)g.fillRect(R0,y,R1-R0,.045);for(let y=.6;y<RL-.6;y+=1.5)line(RC,y,RC,y+.8,.1,'238,238,232');for(let y=0,k=0;y<RL;y+=.5,k++)for(const x of[R0,R1-.16]){g.fillStyle=k%2?'#e0ad22':'#1d1d1c';g.fillRect(x,y,.16,.5)}}
  // darker under every vehicle and round the pillars: they keep the light away
  const dark=(x,y,a,l,w,al)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(l,w);const q=g.createRadialGradient(0,0,.15,0,0,1);q.addColorStop(0,`rgba(12,11,10,${al})`);q.addColorStop(.55,`rgba(12,11,10,${al*.62})`);q.addColorStop(1,'rgba(12,11,10,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  for(const t of TWO)dark(t[0],t[1],t[2],1.08,.42,.72);for(const t of CAR)dark(t[0],t[1],t[2],2.45,1.25,.85);for(const p of PIL)dark(p[0],p[1],0,.75,.75,.6);
  // drain across the foot of the ramp
  if(!O){g.fillStyle='#1a1a19';g.fillRect(R0+.02,RL+.1,R1-R0-.04,.3);g.fillStyle='#85898a';for(let x=R0+.05;x<R1-.04;x+=.075)g.fillRect(x,RL+.1,.034,.3);g.fillRect(R0,RL+.08,R1-R0,.035);g.fillRect(R0,RL+.39,R1-R0,.035)}
  const t=tex(c);t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
// boards on one sheet: name -> [x,y,w,h] in dots
const [ac,ag]=canvas(1024,1024),AT={},FONT='Inter,Arial,sans-serif',put=(k,x,y,w,h,f)=>{AT[k]=[x,y,w,h];ag.save();ag.beginPath();ag.rect(x,y,w,h);ag.clip();ag.translate(x,y);f(ag,w,h);ag.restore()},say=(g,t,x,y,s,c,mw=0,wt=800)=>{g.font=`${wt} ${s}px ${FONT}`;const w=g.measureText(t).width;if(mw&&w>mw)g.font=`${wt} ${s*mw/w}px ${FONT}`;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
const slant=(g,w,h,p=h)=>{g.fillStyle='#e8b21f';g.fillRect(0,0,w,h);g.fillStyle='#1a1a1a';for(let x=-h;x<w+h;x+=p*1.5){g.beginPath();g.moveTo(x,h);g.lineTo(x+p*.75,h);g.lineTo(x+p*.75+h,0);g.lineTo(x+h,0);g.fill()}};
put('bar',0,0,1024,64,(g,w,h)=>{slant(g,w,h,64)});put('name',0,72,1024,150,(g,w,h)=>{g.fillStyle='#174f7c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(12,12,126,126);say(g,'P',75,80,118,'#174f7c');say(g,K.title,580,54,70,'#fff',850);say(g,'Two wheelers and cars'+(O?'':'   |   Basement'),580,113,38,'#ffd23c',850,700)});
put('height',0,230,512,84,(g,w,h)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,w,h);say(g,'PARKING   MAX HEIGHT 2.2 m',w/2,h*.53,40,'#b3261e',w*.95)});put('walk',520,230,500,84,(g,w,h)=>{g.fillStyle='#1f7a4a';g.fillRect(0,0,w,h);say(g,'STEPS TO PARKING',w/2,h*.53,44,'#fff',w*.92)});
put('P',0,322,200,240,(g,w,h)=>{g.fillStyle='#1c5fae';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);say(g,'P',w/2,100,150,'#fff');g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(40,200);g.lineTo(150,200);g.moveTo(66,176);g.lineTo(40,200);g.lineTo(66,224);g.stroke()});
put('exit',210,322,400,100,(g,w,h)=>{g.fillStyle='#1f7a4a';g.fillRect(0,0,w,h);say(g,'WAY OUT',w/2,h*.53,62,'#fff',w*.9)});put('slow',210,430,240,130,(g,w,h)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,w,h);g.strokeStyle='#b3261e';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);say(g,'GO SLOW',w/2,45,42,'#1a1a1a',w*.8);say(g,'10 km/h',w/2,92,38,'#b3261e',w*.8)});
put('helmet',620,322,400,240,(g,w,h)=>{g.fillStyle='#f2c61d';g.fillRect(0,0,w,h);say(g,'WEAR YOUR HELMET',w/2,48,40,'#1a1a1a',w*.92);g.fillStyle='#1c5fae';g.beginPath();g.arc(w/2,158,62,PI,0);g.lineTo(w/2+62,186);g.lineTo(w/2-62,186);g.fill();g.fillStyle='#cfe4f4';g.fillRect(w/2+4,142,60,26);say(g,'Lock your vehicle',w/2,218,26,'#1a1a1a',w*.9,700)});
PIL.forEach((p,i)=>put('n'+i,(i%8)*124,572+(i/8|0)*110,120,104,(g,w,h)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,w,h);say(g,'ABCD'[K.pil.indexOf(p[1])]+Math.round(p[0]/PS),w/2,h*.54,70,'#174f7c')}));
if(A)put('board',0,800,1024,150,(g,w,h)=>{g.fillStyle='#174f7c';g.fillRect(0,0,w,h);g.fillStyle='#ee9f1c';g.fillRect(0,h-10,w,10);say(g,'ACADEMIC BUILDING',w/2,42,50,'#ffffff',w*.94);say(g,'Study hall and library   |   Ground floor',w/2,100,52,'#ffd23c',w*.94)});if(A)put('time',460,430,150,130,(g,w,h)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,w,h);say(g,'SILENCE',w/2,44,30,'#174f7c',w*.9);say(g,'PLEASE',w/2,86,30,'#174f7c',w*.9)});if(Z)put('way',0,910,1024,110,(g,w,h)=>{g.fillStyle='#1c5fae';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(10,10,90,90);say(g,'P',55,58,84,'#1c5fae');say(g,'PARKING',345,57,76,'#fff',420);say(g,'Computer Science',735,34,42,'#ffd23c',320,700);say(g,'building',735,80,42,'#ffd23c',320,700);g.strokeStyle='#fff';g.lineWidth=13;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(962,92);g.lineTo(962,22);g.moveTo(934,50);g.lineTo(962,20);g.lineTo(990,50);g.stroke()});
if(K.door)put('csdoor',500,800,520,104,(g,w,h)=>{g.fillStyle='#1f7a4a';g.fillRect(0,0,w,h);say(g,'To Computer Science building',w/2,h*.53,40,'#fff',w*.94)});
const atlas=tex(ac),uvOf=k=>{const[x,y,w,h]=AT[k];return[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024]};
// ---------- the room
const B=new Lit(),F=new Lit(),T=new Lit(),E=new Batch(),cream='#d9d6cc',wall='#cfccc2',low='#6f9db8',band=(l,a,b,n,lo,hi)=>{/* long wall in two colours */l.quad([...a,FL],[...b,FL],[...b,FL+1.05],[...a,FL+1.05],n,low,{step:.8});l.quad([...a,FL+1.05],[...b,FL+1.05],[...b,hi],[...a,hi],n,wall,{step:.8})};
if(O)F.quad([0,0,FL],[W,0,FL],[W,D,FL],[0,D,FL],[0,0,1],'#ffffff',{step:.6});else{F.quad([IN,RL,FL],[W-IN,RL,FL],[W-IN,D-IN,FL],[IN,D-IN,FL],[0,0,1],'#ffffff',{step:.6});for(const[a,b,c]of[[IN,Math.min(R0,S0),0],[Math.min(R1,S1),Math.max(R0,S0),0],[Math.max(R1,S1),W-IN,0]])if(b-a>.01)F.quad([a,IN,FL],[b,IN,FL],[b,RL,FL],[a,RL,FL],[0,0,1],'#ffffff',{step:.6});F.quad([S0,SL-RUN,FL],[S1,SL-RUN,FL],[S1,RL,FL],[S0,RL,FL],[0,0,1],'#ffffff',{step:.6});F.quad([R0,0,.03],[R1,0,.03],[R1,RL,FL],[R0,RL,FL],[0,-.18,.98],'#ffffff',{step:.5})}
// ceiling, left open over the ramp and the steps
const CEIL=O?[[0,W,0,D]]:BL?[[IN,W-IN,11.5,BL[2]],[IN,BL[0],BL[2],BL[3]],[IN,W-IN,BL[3],D-IN]]:[[IN,W-IN,11.5,D-IN]],xs=[IN,...[[R0-.2,R1+.2],[S0-.12,S1+.12]].sort((a,b)=>a[0]-b[0]).flat(),W-IN];if(!O){for(let i=0;i<xs.length;i+=2)CEIL.push([xs[i],xs[i+1],IN,11.5]);CEIL.push([S0-.12,S1+.12,4,11.5])}for(const[a,b,c,d]of CEIL)if(b>a)B.quad([a,c,CE],[b,c,CE],[b,d,CE],[a,d,CE],[0,0,-1],'#e6e4dc',{step:.8});
if(!O){band(B,[IN,IN],[IN,D-IN],[1,0,0],0,CE);if(BL){const[a,,c,d]=BL;band(B,[W-IN,IN],[W-IN,c],[-1,0,0],0,CE);band(B,[W-IN,d],[W-IN,D-IN],[-1,0,0],0,CE);band(B,[a,c],[a,d],[-1,0,0],0,CE);band(B,[a,c],[W-IN,c],[0,-1,0],0,CE);band(B,[a,d],[W-IN,d],[0,1,0],0,CE)}else band(B,[W-IN,IN],[W-IN,D-IN],[-1,0,0],0,CE);band(B,[IN,D-IN],[W-IN,D-IN],[0,-1,0],0,CE);
const f=(a,b)=>{if(b-a<.05)return;B.quad([a,IN,FL],[b,IN,FL],[b,IN,FL+1.05],[a,IN,FL+1.05],[0,1,0],low,{step:.8});B.quad([a,IN,FL+1.05],[b,IN,FL+1.05],[b,IN,.08],[a,IN,.08],[0,1,0],wall,{step:.8})};f(IN,Math.min(R0,S0));if(XT){f(Math.min(R1,S1),XT.pa);f(XT.pb,Math.max(R0,S0))}else f(Math.min(R1,S1),Math.max(R0,S0));f(Math.max(R1,S1),W-IN);let x=IN;const solid=(a,b)=>{if(b-a>.01)B.quad([a,IN,.08],[b,IN,.08],[b,IN,CE],[a,IN,CE],[0,1,0],wall)};for(const[a,b,h0,h1]of[...VENT,[R0,R1],[S0,S1]].sort((p,q)=>p[0]-q[0])){solid(x,a);x=b;if(h0)for(const[z,n]of[[h0,1],[h1,-1]])B.quad([a,0,z],[b,0,z],[b,IN,z],[a,IN,z],[0,0,n],wall,{lm:[.3,.5,0]});if(h0)solidTop(a,b,h1)}solid(x,W-IN)}
function solidTop(a,b,h){B.quad([a,IN,h],[b,IN,h],[b,IN,CE],[a,IN,CE],[0,1,0],wall)}
// the second hall under the gap and the hostel
if(XT){const{e0,e1,d0,dj,pa,pb,top}=XT,up=[0,0,1],dn=[0,0,-1],flat=(l,a,b,c,d,h,n,col,o)=>l.quad([a,c,h],[b,c,h],[b,d,h],[a,d,h],n,col,o);
 for(const[a,b,c,d]of[[e0,e1,d0,dj],[pa,pb,dj,IN]]){flat(B,a,b,c,d,FL,up,'#b4b4ac',{step:.8});flat(B,a,b,c,d,top,dn,'#e6e4dc',{step:.8})}
 for(const[a,b,n]of[[[pa,IN],[pa,dj],[1,0,0]],[[pa,dj],[e0,dj],[0,-1,0]],[[e0,dj],[e0,d0],[1,0,0]],[[e0,d0],[e1,d0],[0,1,0]],[[e1,d0],[e1,dj],[-1,0,0]],[[e1,dj],[pb,dj],[0,-1,0]],[[pb,dj],[pb,IN],[-1,0,0]]])band(B,a,b,n,0,top);
 B.quad([pa,IN,top],[pb,IN,top],[pb,IN,CE],[pa,IN,CE],[0,-1,0],wall).quad([pa,IN,top],[pb,IN,top],[pb,IN,.08],[pa,IN,.08],[0,1,0],wall);
 for(let k=0;k<10;k++)B.quad([pa+k*(pb-pa)/10,IN,top-.001],[pa+(k+1)*(pb-pa)/10,IN,top-.001],[pa+(k+1)*(pb-pa)/10,IN+.12,top-.001],[pa+k*(pb-pa)/10,IN+.12,top-.001],dn,k%2?'#e0ad22':'#1d1d1c');
 for(const s of XT.pil)B.box(s,(d0+dj)/2,top-.24,.3,dj-d0,.24,'#dedbd1',{step:1.4,open:true});
 PIL2.forEach(([s,d])=>{B.box(s,d,FL,.5,.5,top-FL,'#ebe9e2',{step:.7,open:true});for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const w=[-b,a],q=(e,z)=>[s+a*.254+w[0]*e,d+b*.254+w[1]*e,FL+z],[u0,v0,u1,v1]=uvOf('bar');for(const z of[.12,.62])T.quad(q(-.25,z),q(.25,z),q(.25,z+.3),q(-.25,z+.3),[a,b,0],'#ffffff',{uv:[u0,v0,u0+(u1-u0)*.055,v1],step:.6})}});
 // painted bays, a darker strip under every row, arrows
 for(const[d,a,from,to]of XT.rows){const e=Math.sin(a),b=d+e*.95,f=d-e*.95;flat(B,from,to,d-.55,d+.55,FL+.004,up,'#8c8c85');flat(B,from,to,b-.04,b+.04,FL+.008,up,'#dcae32');for(let s=from-.1;s<=to+.01;s+=1.6)flat(B,s-.035,s+.035,Math.min(b,f),Math.max(b,f),FL+.008,up,'#dcae32')}
 const arrow=(s,d,u,v)=>{const q=(x,y)=>[s+u*x-v*y,d+v*x+u*y,FL+.01],w='#eeeee6';B.quad(q(-.8,-.07),q(.2,-.07),q(.2,.07),q(-.8,.07),up,w);B.quad(q(.2,-.26),q(.85,0),q(.85,0),q(.2,.26),up,w)};
 for(const s of[9,16,23,29]){arrow(s,-17.7,1,0);arrow(s,-9.6,-1,0)}arrow(14,-2.8,0,-1);arrow(18,-2.8,0,1);}
// ramp and steps: side walls from the slope up to the slanting roof
const strip=(s,n,d0,d1,lo,hi,c,o={})=>{const N=Math.ceil((d1-d0)/.75);for(let i=0;i<N;i++){const a=d0+(d1-d0)*i/N,b=d0+(d1-d0)*(i+1)/N;if(hi(a)-lo(a)<.004&&hi(b)-lo(b)<.004)continue;B.quad([s,a,lo(a)],[s,b,lo(b)],[s,b,Math.max(lo(b),hi(b))],[s,a,Math.max(lo(a),hi(a))],[n,0,0],typeof c==='function'?c(i):c,o)}},DS=8.2,par=d=>rampH(d)+.95;
if(!O){for(const[s,n]of[[R0,1],[R1,-1]]){const o=s-n*.2,z=d=>rampH(d)+.03*(1-d/RL);strip(s,n,0,DS,z,d=>z(d)+.95,'#dcd9cf');strip(s,n,0,DS,d=>z(d)+.95,soff,cream);strip(s,n,DS,11.5,()=>CE,soff,cream);strip(s,n,DS,RL,z,par,'#dcd9cf');strip(o,-n,IN,DS,()=>FL,()=>FL+1.05,low);strip(o,-n,IN,DS,()=>FL+1.05,()=>CE,wall);strip(o,-n,DS,RL,()=>FL,par,'#c9c6bb');
  // yellow and black line on the wall, top of the low wall, steel rail
  strip(s+n*.006,n,0,RL,d=>z(d)+.28,d=>z(d)+.46,i=>i%2?'#e0ad22':'#1d1d1c');const q=(d,x)=>[x,d,par(d)];B.quad(q(DS,s),q(RL,s),q(RL,o),q(DS,o),[0,0,1],'#e0ad22');B.quad([s,RL,FL],[o,RL,FL],[o,RL,par(RL)],[s,RL,par(RL)],[0,1,0],'#e0ad22');B.quad([s,DS,par(DS)],[o,DS,par(DS)],[o,DS,CE],[s,DS,CE],[0,1,0],wall);B.pipe([(s+o)/2,DS,par(DS)+.22],[(s+o)/2,RL,par(RL)+.22],.028,'#b9bfc2');for(const d of[9.5,11.3,13.1,14.8])B.pipe([(s+o)/2,d,par(d)],[(s+o)/2,d,par(d)+.22],.02,'#b9bfc2',5)}
B.quad([R0,0,TOP],[R1,0,TOP],[R1,.3,TOP],[R0,.3,TOP],[0,0,-1],cream);B.quad([R0-.2,.3,TOP],[R1+.2,.3,TOP],[R1+.2,11.5,CE],[R0-.2,11.5,CE],[0,.19,-.98],cream,{step:.8});
for(const[s,n]of[[S0,1],[S1,-1]]){strip(s,n,0,IN,()=>-.2,()=>TOP,cream);strip(s,n,IN,4,()=>CE,soffS,cream);strip(s-n*.12,-n,IN,SL,()=>FL,stepH,'#c4c1b6');
  for(const z of[.9,.5])B.pipe([s+n*.06,IN,stepH(IN)+z],[s+n*.06,SL,FL+z],z>.6?.026:.016,'#c9ced1');for(let d=.3;d<=SL+.01;d+=1.2)B.pipe([s+n*.06,d,stepH(d)-.05],[s+n*.06,d,stepH(d)+.9],.019,'#c9ced1',6)}
B.quad([S0,0,TOP],[S1,0,TOP],[S1,.3,TOP],[S0,.3,TOP],[0,0,-1],cream);B.quad([S0-.12,.3,TOP],[S1+.12,.3,TOP],[S1+.12,4,CE],[S0-.12,4,CE],[0,.5,-.86],cream,{step:.8});
for(let k=0;k<ND;k++){const d=SD+k*RUN,z=-(k+1)*RISE;if(k<ND-1)B.quad([S0,d,z],[S1,d,z],[S1,d+RUN,z],[S0,d+RUN,z],[0,0,1],'#b9b5a9');B.quad([S0,d,z],[S1,d,z],[S1,d,z+RISE],[S0,d,z+RISE],[0,1,0],'#8f8b80');B.quad([S0,d-.05,z+RISE+.004],[S1,d-.05,z+RISE+.004],[S1,d,z+RISE+.004],[S0,d,z+RISE+.004],[0,0,1],'#e0ad22')}B.quad([S0,0,0],[S1,0,0],[S1,SD,0],[S0,SD,0],[0,0,1],'#b9b5a9')}
// beams, pillars, pipes, cable tray
const Z0=CE-.35,over=(s,d)=>!O&&(s>R0-.25&&s<R1+.25&&d<11.6||s>S0-.2&&s<S1+.2&&d<4.1);for(let k=1;k<NB;k++){const s=k*PS;B.box(s,(IN+D-IN)/2,Z0+.02,.3,D-2*IN,CE-Z0-.02,'#dedbd1',{step:1.4,open:true})}
for(const d of K.pil){for(let k=0;k<NB;k++)if(!over((k+.5)*PS,d))B.box((k+.5)*PS,d,Z0+.06,PS-.3,.28,CE-Z0-.06,'#dedbd1',{step:1.4,open:true})}
PIL.forEach(([s,d],i)=>{B.box(s,d,FL,.5,.5,CE-FL,'#ebe9e2',{step:.7,open:true});for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const w=[-b,a],q=(e,z,o)=>[s+a*(.25+o)+w[0]*e,d+b*(.25+o)+w[1]*e,FL+z],[u0,v0,u1,v1]=uvOf('bar'),m=(k,e,z0,z1,o,uv)=>T.quad(q(-e,z0,o),q(e,z0,o),q(e,z1,o),q(-e,z1,o),[a,b,0],'#ffffff',{uv,step:.6});for(const z of[.12,.62])m('bar',.25,z,z+.3,.004,[u0,v0,u0+(u1-u0)*.055,v1]);m('n',.15,1.45,1.71,.006,uvOf('n'+i))}});
const PD=K.pipes;for(const[d,h,r,c]of[[PD[0],.2,.055,'#b3261e'],[PD[1],.23,.025,'#b3261e'],[PD[2],.2,.055,'#b3261e'],[PD[3],.16,.075,'#8e9497'],[PD[4],.2,.04,'#5d7f9a']].map(q=>[q[0],q[1]+Z0,q[2],q[3]])){const a=d<11.5&&!O?R1+.25:IN+.1;B.pipe([a,d,h],[W-IN-.05,d,h],r,c);if(d<13&&r>.05)for(let s=a+1;s<W-1;s+=3){B.pipe([s,d,h-.05],[s,d,h-.2],.014,'#b3261e',5);B.box(s,d,h-.22,.05,.05,.02,'#c9ced1')}}B.pipe([W-IN-.12,PD[2],Z0+.2],[W-IN-.12,PD[2],FL],.055,'#b3261e');B.pipe([IN+.12,PD[3],Z0+.16],[IN+.12,PD[3],FL],.075,'#8e9497');B.box((W+R1)/2,9.2,Z0+.1,W-R1-1,.3,.05,'#9aa0a2',{step:2});
// hose box, switch box, exhaust fan house, wheel stops, guard corner
if(!O)B.box(W-IN-.1,13,FL+.8,.18,.7,.8,'#b3261e');if(!O)B.box(R1+.28,11,FL+1.1,.14,.5,.8,'#8d9498');if(!O)B.box(W-IN-.08,10.5,-.92,.12,1.24,1.24,'#4a5054');if(Z)Z.things(B,T,uvOf);else for(const c of CAR)B.box(c[2]?.95:.95,c[1],FL,.14,1.5,.1,'#e0ad22');
const GUARD=[R1+.95,14.1];{const[s,d]=GUARD;for(const a of[-.2,.2])for(const b of[-.2,.2])B.box(s+a,d+b,FL,.035,.035,.44,'#7d2233');B.box(s,d,FL+.42,.46,.46,.04,'#8d2734');B.box(s-.22,d,FL+.46,.04,.44,.46,'#8d2734');B.box(s+.05,d-1.05,FL,.55,.85,.72,'#7a5232');B.box(s+.05,d-1.05,FL+.72,.65,.95,.04,'#a5713f');B.box(s+.05,d-1.15,FL+.76,.24,.34,.03,'#f6f5f0');rect(s-.35,s+.3,d-1.5,d+.2)}
// tube lights
TUBE.forEach(([s,d,h,f])=>{B.box(s,d,h+.05,1.35,.12,.05,'#c9ccca',{lm:[.6,0,0]});for(const e of[-.5,.5])B.pipe([s+e,d,h+.1],[s+e,d,Math.max(CE,h+.2)],.008,'#777',4)});
const glowT=new Lit();TUBE.forEach(([s,d,h,f])=>glowT.box(s,d,h,1.22,.05,.05,'#ffffff',{lm:f?[0,0,1.6]:[1.6,0,0],step:3}));
// boards inside
const show=(k,s,d,h,n,w,H,l=T,o={})=>{const t=[-n[1],n[0]];l.quad([s-t[0]*w/2,d-t[1]*w/2,h-H/2],[s+t[0]*w/2,d+t[1]*w/2,h-H/2],[s+t[0]*w/2,d+t[1]*w/2,h+H/2],[s-t[0]*w/2,d-t[1]*w/2,h+H/2],[n[0],n[1],0],'#ffffff',{uv:uvOf(k),step:9,...o})},br={lm:[.95,.02,0]};
if(O)show('helmet',RC+6.7,13.85,CE-.72,[0,-1],1.2,.72);else{show('exit',RC,11.62,.02,[0,1],1.7,.4,T,br);B.box(RC,11.55,-.19,1.8,.1,.44,'#d3d7d9');show('exit',SC,4.11,.03,[0,1],1.5,.36,T,br);B.box(SC,4.05,-.16,1.6,.1,.4,'#d3d7d9');show('helmet',RC+5.5,D-IN-.01,-.75,[0,-1],1.5,.9);show('helmet',R1+.21,6,-.95,[1,0],1.2,.72);show('slow',R1-.012,2.6,.75,[-1,0],1,.54);show('slow',W-IN-.01,3.7,-.8,[-1,0],1,.54);show('walk',S0-.9,IN+.01,-.4,[0,1],1.4,.24)}
if(XT){B.box(16,XT.dj+.05,XT.top-.45,1.8,.08,.44,'#d3d7d9');show('exit',16,XT.dj,XT.top-.23,[0,-1],1.7,.4,T,br)}
if(K.door){const s=BL[0],d=K.door;B.box(s-.03,d,FL,.06,1.7,2.3,'#3a2a1e',{lm:[.55,0,0]});for(const e of[-.37,.37]){B.box(s-.07,d+e,FL,.04,.71,2.2,'#a5713f',{lm:[.8,0,0]});B.box(s-.095,d+e,FL+1.3,.012,.36,.55,'#cfe4f4',{lm:[1.1,0,0]});B.box(s-.11,d+e*.2,FL+.95,.04,.04,.3,'#d8dadb',{lm:[1,0,0]})}show('csdoor',s-.09,d,FL+2.57,[-1,0],2.3,.46,T,br)}
const inner=new THREE.Group();inner.name='parking';scene.add(inner);const mk=(l,m)=>{const q=new THREE.Mesh(l.geo(),m);q.geometry.computeBoundingSphere();inner.add(q);return q};const mWall=litM({map:concrete}),mBoard=litM({map:atlas});mk(B,mWall);mk(F,litM({map:concrete},wide));mk(T,mBoard);mk(glowT,litM({}));
// one dark sheet over the room keeps sun and sky light away from the things inside
{const b=new Batch();for(const[a,c,d0,d1]of CEIL)if(c>a)b.quad([...P(a,d0),CE+.02],[...P(c,d0),CE+.02],[...P(c,d1),CE+.02],[...P(a,d1),CE+.02],[0,0,-1],'#555');if(XT)for(const[a,c,d0,d1]of[[XT.e0,XT.e1,XT.d0,XT.dj],[XT.pa,XT.pb,XT.dj,IN]])b.quad([...P(a,d0),XT.top+.02],[...P(c,d0),XT.top+.02],[...P(c,d1),XT.top+.02],[...P(a,d1),XT.top+.02],[0,0,-1],'#555');if(!O)b.quad([...P(R0-.2,.3),TOP+.02],[...P(R1+.2,.3),TOP+.02],[...P(R1+.2,11.5),CE+.02],[...P(R0-.2,11.5),CE+.02],[0,0,-1],'#555');const m=b.mesh(new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));inner.add(m)}
const fan=O?null:(()=>{const g=new Batch();for(let k=0;k<6;k++){const a=k/6*2*PI,u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]],q=(r,w,z)=>[u[0]*r+v[0]*w,u[1]*r+v[1]*w,z];for(const e of[1,-1])g.quad(q(.08,-.05,0),q(.5,-.12,.05),q(.5,.14,-.05),q(.08,.05,0),[0,0,e],'#7f878b')}g.cyl(0,0,-.05,.1,.1,'#33383b',12);const m=g.mesh(new THREE.MeshBasicMaterial({vertexColors:true,color:'#8a8d8c'}),false),h=new THREE.Group(),p=P(W-IN-.17,10.5);h.position.set(p[0],-.3,-p[1]);h.rotation.set(0,TH,PI/2);h.add(m);inner.add(h);return m})();
// ---------- vehicles: the better models of vehicles.js when they are there, else the plain ones
const wheels=new THREE.Group();// the scooter of the rider who comes from far outside is not part of the room
const fleet=(list=>{const mapped=list.map(([s,d,a,k])=>[...P(s,d),a+TH,k]);if(ctx.Fleet){const f=new ctx.Fleet(scene,()=>Math.min(2,ctx.quality()+1));inner.add(f.g);for(const[x,y,a,k]of mapped){const two=/scooter|motor|bicycle/.test(k);f.add({kind:k,x:x+(rnd()-.5)*.08,y:y+(rnd()-.5)*.1,a:a+(rnd()-.5)*(two?.12:.03),h:FL,lean:two?-.12-rnd()*.04:0})}const own=K.near?new ctx.Fleet(wheels,()=>Math.min(2,ctx.quality()+1)):f,r=own.add({kind:'scooter',x:0,y:0,a:0,h:FL,color:'#2563EB',show:false});return{update:(c,h=false)=>{lens(c);f.update(c,h)},ride:c=>{if(own!==f){lens(c);own.update(c,false)}},place(x,y,h,a,t,v,on){r.show=on;r.x=x;r.y=y;r.h=h;r.a=a;r.lean=0;r.roll+=v/.225;f.place(r);r.m.multiply(tm.makeRotationZ(t))}}}
  const mat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.38,metalness:.1,clearcoat:1,clearcoatRoughness:.06}),dm=new THREE.Object3D(),col=['#f2f2f0','#a3231f','#1d2b45','#33363a','#c9ccce','#2563EB'],mk=(g,l)=>{const m=new THREE.InstancedMesh(g,mat,l.length);l.forEach(([x,y,a,k],i)=>{dm.position.set(x,FL,-y);dm.rotation.set(/hatch|sedan|suv/.test(k)?0:-.12,a,0,'YXZ');dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,new THREE.Color(pick(col)))});m.computeBoundingSphere();inner.add(m);return m},isC=q=>/hatch|sedan|suv/.test(q[3]);if(ctx.scootG){mk(ctx.scootG,mapped.filter(q=>!isC(q)));mk(ctx.carG,mapped.filter(isC))}const r=ctx.scootG?mk(ctx.scootG,[[0,0,0,'']]):null;if(r)r.frustumCulled=false;return{update(){},ride(){},place(x,y,h,a,t,v,on){if(!r)return;r.visible=on;dm.position.set(x,h,-y);dm.rotation.set(0,a,0);dm.updateMatrix();dm.matrix.multiply(tm.makeRotationZ(t));r.setMatrixAt(0,dm.matrix);r.instanceMatrix.needsUpdate=true}}});
const tm=new THREE.Matrix4(),cars=fleet([...TWO,...CAR]);
// ---------- people
const live=new THREE.Group();scene.add(live);live.add(inner);if(K.near)live.add(wheels);
const near=EMPTY.filter(e=>e[1]>15&&e[0]>cross).concat(EMPTY),U=k=>UNIFORM[k%4],m2=(s,d)=>{const q=P(s,d);return{x:q[0],y:q[1]}},H=.0;
const HELM=[[cross-(Z?.15:.55),Z?13.4:13.2,0],[cross-(Z?.15:.5),Z?6.05:5.4,.3]],TK=Z?.talk||[W-5,17.6];// two students beside the ends of the rows
const ppl=[{k:4,...m2(...GUARD),f:TH,h:FL+.0,clip:'sit',shirt:'#9db4cf',shorts:'#20283c',tone:.7,pitch:.1},{k:3,...m2(...HELM[0]),f:TH+PI*.62,h:FL,clip:'idle',...U(0)},{k:6,...m2(...HELM[1]),f:TH-PI*.55,h:FL,clip:'idle',...U(1)},{k:3,...m2(...TK),f:TH+.2,h:FL,clip:'talk',...U(1)},{k:6,...m2(TK[0]+.9,TK[1]+.2),f:TH+PI+.2,h:FL,clip:'idle',...U(0)},{k:4,...m2(SC,0),h:0,clip:'idle',clip2:'walk',...U(2)},{k:6,...m2(SC,0),h:0,clip:'idle',clip2:'walk',...U(1)},{k:3,...m2(SC,0),h:0,clip:'idle',clip2:'walk',...U(3)},{k:3,...m2(RC,0),h:0,clip:'sit',rate:.4,...U(0)}];
const sq=new Squad(ctx.PP,ppl,{shadow:false}),[guard,h1,h2,t1,t2,w1,w2,w3,rider]=sq.a;live.add(sq.g);
let gateStep=()=>0;const dyn=()=>{const q=[[1e4,1e4],[1e4,1e4]];solids.push(q);return q},still=a=>solids.push([[a.x-.05,a.y],[a.x+.05,a.y]]);[h1,h2,t1,t2].forEach(still);
// helmets: two in use, a few left on the seats
const SEAT=Z?TWO.filter(t=>t[3]!=='bicycle'):TWO;
const HG=(()=>{const g=new THREE.SphereGeometry(.15,18,12,0,2*PI,0,PI*.66).toNonIndexed(),n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const p=g.attributes.position,y=(p.getY(i-i%3)+p.getY(i-i%3+1)+p.getY(i-i%3+2))/3,x=(p.getX(i-i%3)+p.getX(i-i%3+1)+p.getX(i-i%3+2))/3,v=x>.085&&y>-.05&&y<.075;c.set(v?[.02,.025,.03]:[1,1,1],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})(),hm=new THREE.InstancedMesh(HG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,side:THREE.DoubleSide}),14),hq=new THREE.Object3D();
hm.frustumCulled=false;live.add(hm);for(let i=0;i<14;i++){const t=SEAT[(i*37+11)%SEAT.length],k=t[3]==='scooter'?.93:.95,p=P(t[0]-Math.cos(t[2])*.25,t[1]-Math.sin(t[2])*.25);hq.position.set(p[0],FL+k,-p[1]);hq.rotation.set(0,rnd()*6,0);hq.updateMatrix();hm.setMatrixAt(i,hq.matrix);hm.setColorAt(i,new THREE.Color(['#1d2b45','#b3261e','#1a1a1a','#e8e8e4','#2563EB'][i%5]))}
const helmet=(i,p,f)=>{hq.position.copy(p);hq.rotation.set(0,f,0);hq.updateMatrix();hm.setMatrixAt(i,hq.matrix);hm.instanceMatrix.needsUpdate=true};
// soft dark spots under moving people (the floor light is painted, so it takes no real shadow)
const blob=(()=>{const[c,g]=canvas(64,64),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),11);m.frustumCulled=false;m.renderOrder=6;live.add(m);return m})();
// paths: from the side gate over the lane, down the steps, along the lane to a bike and back
const gateL=A?L2(...A.P(0,GC,-2.2)):[0,0],gateO=A?L2(...A.P(0,GC,2)):[0,0],path=q=>{const c=new THREE.CatmullRomCurve3(q.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');return{c,L:c.getLength(),at:(l,o)=>{const v=c.getPointAt(clamp(l/o.L));return[v.x,v.z]}}};
const mid=(S1+R0)/2>S1?Math.min(R0-.9,SC+.4):SC,land=[[SC,SL+.4],[mid,SL+2],[mid,14.5],[mid+.8,16.3]],byGate=e=>[[gateL[0]+e,gateL[1]],[gateO[0]+e,gateO[1]],[SC+(gateO[0]-SC)*.35,-3.2],[SC+e*.6,-1.2],[SC+e*.6,.3],[SC+e*.6,SL-.2]];
const WP=(Z?.walk.map((q,i)=>[[w1,w2,w3][i],...q])||[[w1,[...byGate(.35),...land,[R1+2,16.5],[cross+3.2,16.5]],1.25,0],[w2,[...byGate(-.35),...land,[R1+2,16.6],[cross+11.5,16.6]],1.1,34],[w3,[...byGate(.1),...land.slice(0,3),[mid,17.6],[6.2,18.05]],1.3,62]]).map(([a,q,v,off])=>{const p=path(q);return{a,p,v,l:off%p.L,dir:1,wait:0,sp:0,hold:0,seg:dyn(),i:solids.length-1,f:0,off}});
// scooter rider: lane - ramp - lane inside - bay, stops, backs out, rides away
const Yl=-3.1,SP=Z?.rin[0]||[-13,Yl+.4],rin=path(Z?.rin||[[-13,Yl+.4],[-6,Yl],[RC-4,Yl-.1],[RC-1.1,Yl+.7],[RC-.5,-.4],[RC-.6,4],[RC-.6,13.4],[RC+.2,16.2],[RC+2.6,17.4],[BAY[0]-3.5,17.45],[BAY[0]-1,17.2],[BAY[0],16.3],[BAY[0],BAY[1]]]),rback=path(Z?.rback||[[BAY[0],BAY[1]],[BAY[0],16.2],[BAY[0]+.9,17.2],[BAY[0]+2.6,17.5]]),rout=path(Z?.rout||[[BAY[0]+2.6,17.5],[BAY[0]-2,17.5],[RC+3.2,17.4],[RC+.9,16.2],[RC+.6,13.4],[RC+.6,3],[RC+.5,-.6],[RC-1,-2.5],[RC-4,Yl-.2],[-6,Yl-.3],[-13,Yl-.3]]);
const R={st:'in',l:0,v:0,t:0,x:0,y:0,f:0,seg:dyn(),show:true},GR=[.37,1.0,.285],FT=[.13,.43,.115];
const hv=new THREE.Vector3(),pv=new THREE.Vector3();
const nearMe=(s,d,r)=>{if(me.mode==='fly')return false;const G=window.__g;if(G?.room)return false;const[a,b]=L2(me.x,me.y);return Math.hypot(a-s,b-d)<r&&[a,b]};
function walkers(dt){for(const w of WP){const[s,d]=w.p.at(w.l,w.p),[s2,d2]=w.p.at(clamp(w.l+.25*w.dir,0,w.p.L),w.p),q=nearMe(s,d,1.35),ahead=q&&(q[0]-s)*(s2-s)+(q[1]-d)*(d2-d)>0;
    let go=w.v;if(w.wait>0){w.wait-=dt;go=0}else if(ahead){go=0;w.hold+=dt;if(w.hold>3){w.hold=0;w.dir*=-1}}else w.hold=0;const st=inSteps(s,d)&&d>0;if(st)go*=.62;w.sp+=clamp(go-w.sp,-3*dt,2*dt);w.l+=w.sp*w.dir*dt;if(w.l>=w.p.L){w.l=w.p.L;w.dir=-1;w.wait=5+w.v*3;w.sp=0}else if(w.l<=0){w.l=0;w.dir=1;w.wait=7+w.v*4;w.sp=0}
    const a=w.a,[x,y]=P(s,d);if(w.sp>.05){const f=Math.atan2(d2-d,s2-s)+TH;a.f+=Math.atan2(Math.sin(f-a.f),Math.cos(f-a.f))*Math.min(1,dt*6)}a.x=x;a.y=y;const lob=d<-5.2-0?.31:0;a.h=d>0?floorAt(s,d)+.005:gateStep(x,y)+.045;a.mix=clamp(w.sp/.8);a.rate=a.mix>.1?Math.max(.5,w.sp/(a.k===6?.95:1.01)):1;a.visible=!!Z||!(w.l<.05&&w.dir>0);w.seg[0][0]=x-.05;w.seg[0][1]=y;w.seg[1][0]=x+.05;w.seg[1][1]=y;if(!a.visible)w.seg[0][0]=w.seg[1][0]=1e4}}
function ride(dt){const go=(p,back)=>{const[s,d]=p.at(R.l,p),e=.3,[s0,d0]=p.at(clamp(R.l-e,0,p.L),p),[s1,d1]=p.at(clamp(R.l+e,0,p.L),p),g=back?-1:1,f=Math.atan2((d1-d0)*g,(s1-s0)*g);
      // stop for people in front
      const mv=back?-1:1,block=(a,b,r)=>{const x=a-s,y=b-d,u=(x*Math.cos(f)+y*Math.sin(f))*mv,v=Math.abs(-x*Math.sin(f)+y*Math.cos(f));return u>-.3&&u<r&&v<1.05};let stop=false;const q=nearMe(s,d,5);if(q&&block(...q,3.6))stop=true;for(const w of WP){const k=w.p.at(w.l,w.p);if(w.a.visible&&block(...k,2.8))stop=true}
      const left=p.L-R.l,turn=Math.abs(Math.sin(f-R.lf||0)),max=stop?0:back?.7:Math.min(d<-2?4.2:2.9,.45+Math.sqrt(Math.max(0,2*1.3*left)));R.lf=f;R.v+=clamp(max-R.v,-6*dt,1.5*dt);const was=R.l;R.l=Math.min(p.L,R.l+R.v*dt);R.s=s;R.d=d;R.f=f;const slope=d>0&&inRamp(s,d)&&d<RL?Math.atan(FL/RL)*Math.sin(f):0;R.p=slope;R.go=(R.l-was)*mv;return R.l>=p.L-.02};
  const p=P(R.s??SP[0],R.d??SP[1]);
  if(R.st==='in'){if(go(rin)){R.st='park';R.t=0;R.v=0}}else if(R.st==='park'){R.t+=dt;R.go=0;if(R.t>9){R.st='back';R.l=0;R.v=0}}else if(R.st==='back'){if(go(rback,true)){R.st='out';R.l=0;R.v=0}}else if(R.st==='out'){if(go(rout)){R.st='away';R.t=0;R.v=0}}
  else{R.t+=dt;R.go=0;const far=Math.hypot(p[0]-ctx.cam.position.x,p[1]+ctx.cam.position.z)>32||!seen(ctx.cam,p[0],1,-p[1],1.5,3);if(R.show&&far)R.show=false;if(!R.show&&R.t>14){const q=P(...SP);if(Math.hypot(q[0]-ctx.cam.position.x,q[1]+ctx.cam.position.z)>32||!seen(ctx.cam,q[0],1,-q[1],1.5,3)){R.show=true;R.st='in';R.l=0}}}
  const[x,y]=P(R.s,R.d),h=R.d>0?floorAt(R.s,R.d)+.005:.05,a=R.f+TH,fx=Math.cos(a),fy=Math.sin(a),park=R.st==='park'?ease(clamp(Math.min(R.t/1,(9-R.t)/1))):0;cars.place(x,y,h,a,R.p||0,R.go||0,R.show);const r=rider;r.visible=R.show;r.x=x-fx*.24;r.y=y-fy*.24;r.f=a;r.h=h+.22-(R.p||0)*.0;r.lean=.12;const V=(z,up,w)=>new THREE.Vector3(x+fx*z-fy*w,h+up+Math.tan(R.p||0)*z,-(y+fy*z+fx*w));
  r.R={p:V(GR[0]-.08,GR[1]+.02,-GR[2]),w:1};r.L={p:V(GR[0]-.08,GR[1]+.02,GR[2]),w:1};r.RF={p:V(FT[0],FT[1],-FT[2]),w:1};r.LF={p:V(FT[0],FT[1],FT[2]),w:1};
  // while standing in the bay: one hand up to the helmet, the foot on the ground
  if(park>0){r.LF.p.lerp(V(.12,.07,.3),park);r.look=Math.sin(R.t*.8)*.5*park;const up=clamp(Math.sin((R.t-2.5)*.9))*(R.t>2.5&&R.t<6?1:0);r.R.p.lerp(V(-.02,1.5,-.13),up)}else r.look=0;
  const s=R.seg;if(R.show){s[0][0]=x-fx*.7;s[0][1]=y-fy*.7;s[1][0]=x+fx*.55;s[1][1]=y+fy*.55}else s[0][0]=s[1][0]=1e4}
function helmets(now){[[h1,0,0],[h2,1,4.3]].forEach(([a,i,o])=>{const c=(now+o)%13,up=ease(clamp((c-2)/1.6))*(1-ease(clamp((c-9.5)/1.6))),hd=ease(clamp((up-.15)/.85)),y=a.k===6?1.55:1.64,at=local(a,0,1.02+hd*(y-1.02),.33-hd*.315,hv.clone()),w=.135;a.R={p:local(a,-w,1.0+hd*(y-1.02),.33-hd*.27),w:1-.97*ease(clamp((c-4.3)/.8))*(1-ease(clamp((c-8.6)/.8)))};a.L={p:local(a,w,1.0+hd*(y-1.02),.33-hd*.27),w:a.R.w};a.pitch=.35*(1-hd);if(hd>.97){a.joint?.('Head',pv);if(isFinite(pv.x)){at.copy(pv).y+=.1;at.x+=Math.cos(a.f)*.02;at.z-=Math.sin(a.f)*.02}}helmet(i,at,a.f)})}
// ---------- outside: the two openings in the lane wall
const pr=new Batch(),pl=new Batch(),ln=new Batch(),bright=new Batch(),out=(s,o)=>P(s,-o),u=S.u,X=(B,s,o,h,l,w,k,c,b=true)=>B.box(...out(s,o),h,u,l,w,k,c,b);
if(!O){const cuts=[[R0,R1],[S0,S1]].sort((a,b)=>a[0]-b[0]);let x=K.foot[0];const fh=K.foot[1],blue=K.foot[2];for(const[a,b]of[...cuts,[S.l-K.foot[0]]]){// light blue foot of the wall with low air openings
   const vs=VENT.filter(v=>v[0]>=x-.3&&v[1]<=a+.1);let q=x;if(a-x>.05){X(pr,(x+a)/2,.06,0,a-x,.14,.08,blue);X(pr,(x+a)/2,.06,.33,a-x,.14,fh-.33,blue);for(const v of vs){if(v[0]-q>.01)X(pr,(q+v[0])/2,.06,.08,v[0]-q,.14,.25,blue);for(let s=v[0]+.1;s<v[1];s+=.13)X(pl,s,.05,.08,.018,.018,.25,'#3a4145');q=v[1]}if(a-q>.01)X(pr,(q+a)/2,.06,.08,a-q,.14,.25,blue)}x=b}
 // frames, lintel, name board, height bar
 for(const s of[R0-.11,R1+.11])for(let k=0;k<5;k++)X(pr,s,.16,k*.5,.22,.34,.5,k%2?'#1d1d1c':'#e0ad22');for(const s of[S0-.08,S1+.08])X(pr,s,.12,0,.16,.24,TOP,'#e4e7e8');
 const a=Math.min(R0,S0)-.3,b=Math.max(R1,S1)+.3;if(K.gate)X(pr,(a+b)/2,.2,TOP,b-a,.44,.16,C.white);else for(const[a,b]of[[R0-.3,R1+.3],[S0-.2,S1+.2]])X(pr,(a+b)/2,.2,TOP,b-a,.44,.16,'#175a6e');
 // apron from the wall to the road, two low humps, arrows on the road
 const q=(s,o,h)=>[...out(s,o),h];ln.quad(q(R0,0,.034),q(R1,0,.034),q(R1+.35,1.12,.052),q(R0-.35,1.12,.052),[0,0,1],'#a5a299');for(let k=0;k<13;k++)X(ln,R0+(k+.5)*(R1-R0)/13,.35,.045,(R1-R0)/13,.3,.035,k%2?'#1d1d1c':'#e0ad22');ln.quad(q(S0,0,.034),q(S1,0,.034),q(S1,1.12,.05),q(S0,1.12,.05),[0,0,1],'#b9b5a9');
 // posts beside the ramp mouth, round mirror, lamps
 for(const s of[R0-.35,R1+.35]){pl.cyl(...out(s,.75),0,.06,.95,'#e0ad22',10);pl.cyl(...out(s,.75),.6,.063,.16,'#1d1d1c',10);solids.push([[out(s,.75)[0]-.03,out(s,.75)[1]],[out(s,.75)[0]+.03,out(s,.75)[1]]])}
 for(const s of[(R0+R1)/2-1.2,(R0+R1)/2+1.2,SC]){X(pl,s,.5,3.62,.5,.16,.06,'#2b3238');X(pl,s,.28,3.66,.04,.5,.04,'#2b3238');X(bright,s,.5,3.6,.44,.12,.02,'#fff3d6')}}
const BP=[],face=(k,s,o,h,n,w,H)=>BP.push([k,...out(s,o),h,n,w,H]);const nz=O?2.72:2.8,no=O?.2:.41;face('name',(R0+R1)/2,no+.03,nz+.3,S.n,3.9,.57);X(pl,(R0+R1)/2,no,nz,4,.05,.63,'#f1f1ee');if(!O)face('walk',SC,.44,2.94,S.n,2,.336);if(!O)X(pl,SC,.41,2.76,2.06,.05,.38,'#f1f1ee');
// swinging height bar
if(!O){const c=RC,o=.62;for(const e of[-1.5,1.5]){X(pl,c+e,.45,TOP+.1,.04,.5,.04,'#8d9498');X(pl,c+e,o,2.34,.015,.015,.28,'#8d9498')}X(pl,c,o,2.2,3.5,.07,.14,'#e0ad22');for(const e of[-1,1])face('bar',c,o+e*.037,2.27,[S.n[0]*e,S.n[1]*e],3.5,.14);X(pl,c,o,2.35,1.7,.035,.26,'#f4f2ea');for(const e of[-1,1])face('height',c,o+e*.02,2.48,[S.n[0]*e,S.n[1]*e],1.66,.25)}
// P board standing out from the wall, seen from both ends of the lane
{const s=(K.gate?Math.max(R1,S1):R1)+K.pboard,q=out(s,.95);X(pl,s,.55,3.95,.05,1.1,.05,'#8d9498');pl.box(...q,3,S.n,.72,.07,.9,'#e4e7e8',true);for(const e of[-1,1])BP.push(['P',q[0]+u[0]*e*.04,q[1]+u[1]*e*.04,3.45,[u[0]*e,u[1]*e],.68,.86])}
if(K.door){X(pr,SC,.8,TOP+.18,S1-S0+.5,1.5,.1,'#175a6e');for(const e of[-1,1]){X(bright,SC+e*.9,.8,TOP+.15,.9,.14,.03,'#fff3d6');X(pl,SC+e*1.8,.06,0,.14,.2,TOP+.2,'#175a6e')}}
if(Z)Z.outside({X,pl,pr,ln,BP,out,solids,S});
// ---------- the outside stairs to the hall door: what stops you, and the height under your feet
if(O){const{foot,top,end,o0,o1}=STAIR,E=side(K.id,3),q=(s,o)=>[E.a[0]+E.u[0]*s+E.n[0]*o,E.a[1]+E.u[1]*s+E.n[1]*o],l=[[foot,o0],[end,o0],[end,o1],[foot,o1]];for(let i=0;i<3;i++)solids.push([q(...l[i]),q(...l[i+1])]);
 const base=ctx.floor;ctx.floor=(x,y)=>stairAt((x-E.a[0])*E.u[0]+(y-E.a[1])*E.u[1],(x-E.a[0])*E.n[0]+(y-E.a[1])*E.n[1])||base?.(x,y)||0;
 if(block)block.air=block.under;ctx.roofs?.push((x,y)=>insideP(...L2(x,y)))}
// ---------- side gate of the Academic Building
if(A){const Q=(a,o)=>A.P(0,GC+a,o),au=A.u,an=A.n,G=(a,o,h,l,w,k,c,b=pr)=>b.box(...Q(a,o),h,au,l,w,k,c,true),GF=.3,LD=3;
gateStep=(x,y)=>{const a=(x-A.a[0])*A.u[0]+(y-A.a[1])*A.u[1]-GC,o=(x-A.a[0])*A.n[0]+(y-A.a[1])*A.n[1];return Math.abs(a)>2.3||o>1.95||o<-LD-.5?0:o>1.6?.15-.02:GF-.045};
{const base=ctx.floor;ctx.floor=(x,y)=>base?.(x,y)||gateStep(x,y);
 G(0,.8,.02,4.6,1.6,GF-.02,'#bdb7aa');G(0,1.77,.02,4.6,.34,.13,'#cbc6ba');G(0,1.56,GF-.004,4.6,.06,.01,C.yellow);for(let k=-3;k<=3;k++)G(k*.65,.8,GF+.001,.015,1.55,.002,'#8f897d');
 G(0,.85,GH+.05,4.8,1.9,.26,C.blue);G(0,.85,GH+.03,4.5,1.7,.03,'#e9e6dc');for(const e of[-2.1,2.1]){pl.cyl(...Q(e,1.5),GF,.07,GH-GF+.05,'#d8dadb',14);pl.cyl(...Q(e,1.5),GF,.1,.08,'#8d9498',14);const q=Q(e,1.5);solids.push([[q[0]-.05,q[1]],[q[0]+.05,q[1]]])}
 for(const e of[-1,1])G(e*(GW+.12),.06,GF,.24,.2,GH-GF,C.blue);G(-.95,.95,GH-.0,1,.12,.035,'#fff6e0',bright);G(.95,.95,GH-.0,1,.12,.035,'#fff6e0',bright);
 // folding steel gate, pushed open to both sides
 G(0,.1,GH-.09,GW*2,.07,.07,'#5b6468',pl);G(0,.1,GF,GW*2,.06,.015,'#5b6468',pl);for(const e of[-1,1]){for(let k=0;k<7;k++)G(e*(GW-.05-k*.075),.1,GF+.02,.022,.035,GH-GF-.12,'#8b9498',pl);for(let k=0;k<6;k++)for(const o of[.075,.125])G(e*(GW-.275),o,GF+.25+k*.36,.47,.012,.028,'#7c868a',pl)}
 // lobby: made with the lamp light painted in
 const K=new Lit(),v=(a,o)=>L2(...Q(a,o)),z=(a0,o0,h0,a1,o1,h1,n,c,l)=>{const p=v(a0,o0),q=v(a1,o1);K.quad([...p,h0],[...q,h0],[...q,h1],[...p,h1],n,c,{lm:[l,.08,0],step:9})},N=(x,y)=>[(x*au[0]+y*an[0])*S.u[0]+(x*au[1]+y*an[1])*S.u[1],-((x*au[0]+y*an[0])*S.n[0]+(x*au[1]+y*an[1])*S.n[1]),0],W2=GW+.5,fl=(o0,o1,h,n,c,l)=>{const p=[[-W2,o0],[W2,o0],[W2,o1],[-W2,o1]].map(q=>[...v(...q),h]);K.quad(...p,[0,0,n],c,{lm:[l,.12,0],step:9})};
 fl(0,-LD,GF,1,'#c9c4b4',.85);fl(0,-LD,2.95,-1,'#f3f0e6',.95);z(-W2,-LD,GF,W2,-LD,2.95,N(0,1),'#efe6cd',.9);for(const e of[-1,1]){z(e*W2,0,GF,e*W2,-LD,2.95,N(-e,0),'#e8dcc0',.78);z(e*GW,0,GF,e*GW,-.28,GH,N(-e,0),'#ece5d2',.7);z(e*W2,-.28,GF,e*GW,-.28,2.95,N(0,-1),'#ddd5c0',.6)}z(-GW,-.28,GH,GW,-.28,2.95,N(0,-1),'#ddd5c0',.6);z(-W2,-LD+.02,GF,W2,-LD+.02,GF+.14,N(0,1),'#8b8170',.8);
 for(const e of[-1,1])z(e*(W2-.01),-.3,GF,e*(W2-.01),-LD,GF+1.1,N(-e,0),'#7fb0c4',.72);for(let k=1;k<6;k++)for(const w of[.006]){const o=-LD*k/6,p=[v(-W2,o),v(W2,o),v(W2,o-.012),v(-W2,o-.012)].map(q=>[...q,GF+.003]);K.quad(...p,[0,0,1],'#9a9484',{lm:[.8,0,0],step:9})}
 mk2(K,litM({}));function mk2(l,m){const q=new THREE.Mesh(l.geo(),m);scene.add(q)}
 // what you see through the open double door: the hall with the white and yellow tables
 const[c,g]=canvas(512,480);{const f=(k,...p)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};f('#f1ecdf',0,0,512,0,512,480,0,480);f('#f8f6ee',0,0,512,0,400,120,112,120);f('#6a6f62',0,480,512,480,400,262,112,262);f('#e6dfcd',112,120,400,120,400,262,112,262);for(const x of[132,222,312]){f('#dbe8f2',x,146,x+66,146,x+66,214,x,214);f('#a52b26',x-8,140,x+8,140,x+4,226,x-8,226);f('#a52b26',x+58,140,x+74,140,x+74,226,x+62,226)}for(const[y,s]of[[20,1.3],[58,.9],[86,.62]]){f('#fff',256-90*s,y,256+90*s,y,256+82*s,y+9*s,256-82*s,y+9*s)}
  for(const[y,s]of[[272,.42],[306,.66],[362,1.05]])for(const e of[-1,1]){const x=256+e*112*s*1.15,w=84*s,h=26*s;for(const k of[-.6,.6]){f('#24211f',x+k*w-13*s,y-34*s,x+k*w+13*s,y-34*s,x+k*w+13*s,y+2,x+k*w-13*s,y+2)}f('#ecebe6',x-w*.7,y+h,x-w*.55,y+h,x+w*.1,y+h+52*s,x-w*.06,y+h+52*s);f('#ecebe6',x+w*.7,y+h,x+w*.55,y+h,x-w*.1,y+h+52*s,x+w*.06,y+h+52*s);f('#e3c81f',x-w*1.03,y+h,x+w*1.03,y+h,x+w*1.03,y+h+8*s,x-w*1.03,y+h+8*s);f('#f6f6f2',x-w*.86,y,x+w*.86,y,x+w*1.03,y+h,x-w*1.03,y+h);f('#a9bfe0',x-w*.5,y-30*s,x-w*.12,y-30*s,x-w*.1,y+4*s,x-w*.54,y+4*s);g.fillStyle='#2a1c15';g.beginPath();g.arc(x-w*.31,y-44*s,13*s,0,7);g.fill()}g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,0,512,480)}
 const view=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.05),new THREE.MeshBasicMaterial({map:tex(c)}));const vq=Q(0,-LD+.03);view.position.set(vq[0],GF+1.03,-vq[1]);view.rotation.y=Math.atan2(an[0],-an[1]);scene.add(view);for(const e of[-1,1]){G(e*1.08,-LD+.08,GF,.1,.12,2.13,'#7a5232',pl);G(e*1.33,-LD+.32,GF,.05,.62,2.05,'#8a5a36',pl)}G(0,-LD+.08,GF+2.05,2.26,.12,.09,'#7a5232',pl);
 // real wall board above the porch, notice and mat
 const bq=(k,a,o,h,w,H)=>BP.push([k,...Q(a,o),h,an,w,H]);G(0,1.83,GH+.02,4.35,.06,.7,'#f1f1ee',pl);bq('board',0,1.865,GH+.37,4.25,.622);bq('time',-1.62,-LD+.04,1.75,.5,.43);G(0,.45,GF+.004,1.7,.8,.012,'#3a4a3f',pl);
 for(const e of[-1.75,1.75]){pl.cyl(...Q(e,1),GF,.2,.36,'#b23f2a',12,.26);for(let k=0;k<9;k++){const a=k*2.4,q=Q(e,1);pl.cyl(q[0]+Math.cos(a)*(.04+k*.014),q[1]+Math.sin(a)*(.04+k*.014),GF+.36,.05,.72-k*.05,k%2?'#3d6b2e':'#55863c',5,.006,false)}}}}
{const g={p:[],n:[],u:[],i:[]};for(const[k,x,y,h,n,w,H]of BP){const t=[-n[1],n[0]],o=g.p.length/3,[a,b,c,d]=uvOf(k);for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.p.push(x+t[0]*e*w/2,h+f*H/2,-(y+t[1]*e*w/2));g.n.push(n[0],0,-n[1]);g.u.push(e<0?a:c,f<0?b:d)}g.i.push(o,o+1,o+2,o,o+2,o+3)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));q.setIndex(g.i);var boardM=new THREE.MeshStandardMaterial({map:atlas,roughness:.8,envMapIntensity:.5,emissive:'#ffffff',emissiveMap:atlas,emissiveIntensity:.1});scene.add(new THREE.Mesh(q,boardM))}
const glowM=new THREE.MeshBasicMaterial({vertexColors:true});scene.add(pr.mesh(M.paint),pl.mesh(M.plain),bright.mesh(glowM,false));{const m=ln.mesh(M.line,false);m.renderOrder=3;scene.add(m)}
// round mirror at the mouth
if(!O){const sM=Math.min(R0,S0+99)-.33,q=out(sM,.62),w=out(sM,.05),m=new THREE.Mesh(new THREE.SphereGeometry(.62,20,8,0,2*PI,0,.46),new THREE.MeshStandardMaterial({color:'#dfe6ea',metalness:1,roughness:.04}));m.scale.set(1,.6,1);const g=new THREE.Group();g.add(m);m.position.y=-.33;const o=new THREE.Mesh(new THREE.TorusGeometry(.275,.02,8,24).rotateX(PI/2),new THREE.MeshStandardMaterial({color:'#e8641c',roughness:.5}));g.add(o);g.position.set(q[0],2.95,-q[1]);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(S.n[0]*.8-S.u[0]*.55,-.25,-(S.n[1]*.8-S.u[1]*.55)).normalize());scene.add(g);const br=new Batch();br.box((q[0]+w[0])/2,(q[1]+w[1])/2,2.93,S.n,.58,.04,.04,'#6d757a',true);scene.add(br.mesh(M.plain,false))}
// ---------- second way into the study hall and library: the same room, another door
const lib=A&&ROOMS.find(r=>r.id==='lib');if(lib?.g){const[X0,Y0]=lib.c,wx=8.4,y0=Y0-lib.d/2,b=new Batch(),e=[1,0];b.box(X0+wx,y0+.05,.05,e,2.4,.1,2.4,'#3a2a1e');for(const k of[-.56,.56]){b.box(X0+wx+k,y0+.12,.1,e,1.05,.06,2.25,'#8a5a36');b.box(X0+wx+k*.18,y0+.17,1,e,.04,.04,.3,'#c9ced1');b.box(X0+wx+k,y0+.155,1.45,e,.4,.012,.55,'#bcd3df')}lib.g.add(b.mesh(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6})));const m=ctx.sign('',2.6,.35,{bg:'#1f7a4a',ink:'#ffffff',lines:['EXIT TO SPORTS COMPLEX']});m.position.set(X0+wx,2.75,-(y0+.16));m.rotation.y=PI;lib.g.add(m);
 (ctx.ways||=[]).push(Object.assign(Object.create(lib),{at:['academic',0,GC/A.l,3],out:gateAt,n:A.n,start:[X0+wx,y0+1.4],name:'Study hall and library (ground floor)'}))}
// ---------- door from the parking into the study hall of the Computer Science building
if(K.door){const room=ROOMS.find(r=>r.id==='cs'),o=P(BL[0]-.6,K.door);if(room?.g){// its own door in the study hall, so that you come out where you went in
 const[X0,Y0]=room.c,wx=10.5,y0=Y0-room.d/2,b=new Batch(),e=[1,0];b.box(X0+wx,y0+.05,.05,e,2.4,.1,2.4,'#3a2a1e');for(const k of[-.56,.56]){b.box(X0+wx+k,y0+.12,.1,e,1.05,.06,2.25,'#8a5a36');b.box(X0+wx+k*.18,y0+.17,1,e,.04,.04,.3,'#c9ced1');b.box(X0+wx+k,y0+.155,1.45,e,.4,.012,.55,'#bcd3df')}room.g.add(b.mesh(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6})));const m=ctx.sign('',2.2,.35,{bg:'#1f7a4a',ink:'#ffffff',lines:['TO THE PARKING']});m.position.set(X0+wx,2.75,-(y0+.16));m.rotation.y=PI;room.g.add(m);
 (ctx.ways||=[]).push(Object.assign(Object.create(room),{at:['parking',0,0],under:true,r:2.2,out:o,n:[-S.u[0],-S.u[1]],start:[X0+wx,y0+1.4],exit:'Back to the parking (E)',name:'Computer Science building'}))}}
// ---------- every frame
const mouth=P(RC,0);let last=-1,fl=0,on=1;
const light=()=>{const t=ctx.time();if(t===last)return;last=t;uT.value.setRGB(1,1.0,.95).multiplyScalar([1.25,1.3,1.35,1.3][t]);uD.value.set(['#fff6e6','#ffb27a','#3b4c7a','#dfe8ee'][t]).multiplyScalar([1.5,1.0,.10,.9][t]);boardM.emissiveIntensity=[.1,.4,.75,.3][t];glowM.color.setScalar([.8,1,1.3,.9][t])};light();
function shadows(){const l=[...sq.a.slice(1)];let i=0;for(const a of l){const[s,d]=L2(a.x,a.y),k=a.visible?a===rider?1.25:.62:0;hq.position.set(a.x,a===rider?(d>0?floorAt(s,d):.05)+.012:a.h+.008,-a.y);hq.rotation.set(d>0&&a===rider&&inRamp(s,d)?0:0,0,0);hq.scale.set(k,1,k);hq.updateMatrix();blob.setMatrixAt(i++,hq.matrix)}const y=deep(me.x,me.y),k=y<-.3&&me.mode!=='fly'?me.mode==='ride'?1.3:.62:0;hq.position.set(me.x,y+.062,-me.y);hq.scale.set(k,1,k);hq.updateMatrix();blob.setMatrixAt(i,hq.matrix);hq.scale.set(1,1,1);blob.count=i+1;blob.instanceMatrix.needsUpdate=true}
let lampOn=false;
// everything of this parking is in the way on both floors, but the wall towards the lane only from above
if(XT)for(let i=n0;i<solids.length;i++){const q=solids[i];q.lv??=upOnly.has(q)?0:2}
return{id:K.id,ext:XT,inE,c:P(W/2,D/2),range:K.range,live,parked:{two:TWO.length,cars:CAR.length},floorAt,L2,P,RC,SC,BAY,R,WP,sq,box:{W,D,R0,R1,S0,S1,RL,SL,FL},TWO,CAR,insideP,inner,
 update(dt,now){light();const cp=ctx.cam.position,[s,d]=L2(cp.x,-cp.z),under=!!LV.under&&inE(s,d),below=under||d>0&&insideP(s,d)&&cp.y<2.4,front=d<=.3&&cp.y<30;
  // from outside the room is only drawn when you stand on the lane side, where the openings are
  inner.visible=below||O&&cp.y<60||front&&Math.hypot(cp.x-mouth[0],-cp.z-mouth[1])<60;hm.visible=inner.visible;
  if(fan)fan.rotation.y+=dt*4.5;
  const L=ctx.light;if(L){if(below){L.position.set(cp.x,CE-.4+rise(cp.x,-cp.z),cp.z);L.intensity=O?[0,1.5,7,.5][ctx.time()]:ctx.time()===2?7:ctx.time()?4:2.2;lampOn=true}else if(lampOn){lampOn=false;L.intensity=0}}
  walkers(dt);ride(dt);for(const w of WP){const d=L2(w.a.x,w.a.y)[1];solids[w.i].lv=d>0?2:0}if(inner.visible)helmets(now);guard.look=Math.sin(now*.35)*.6;sq.update(dt);shadows();// from far away the ramp mouth shows no vehicles worth drawing
  cars.ride(ctx.cam);if(inner.visible)cars.update(ctx.cam,!below&&!!K.near&&Math.hypot(cp.x-mouth[0],-cp.z-mouth[1])>K.near)}}
}
return{prepare,hole,parts,build,place,sidegate}}
let CONCRETE=null;// the concrete picture is shared

// ==== layout of the parking below the Computer Science building
// rows run along the lane wall, two and two back to back with the pillars between them; cars stand along the back wall
function csPlan({P,W,D,PS,R0,R1,RC,RL,SC,SL,IN,FL,rnd,pick,PIL,TWO,CAR,EMPTY,rect,cross}){
  const PI=Math.PI,G=.61,BAY=[cross+7.41,15.85],SPOT=[],L1=18.25,L2=11,L3=25.6;
  // long = true: row along the lane wall at depth c. false: row into the building at place c
  const row=(long,c,a,from,to)=>{let run=null;const end=()=>{if(run)long?rect(run[0]-.3,run[1]+.3,c-.85,c+.85):rect(c-.85,c+.85,run[0]-.3,run[1]+.3);run=null};SPOT.push([long,c,a,from,to]);
    for(let t=from;t<to;t+=G){const s=long?t:c,d=long?c:t;if(PIL.some(p=>Math.abs(p[long?0:1]-t)<.6&&Math.abs(p[long?1:0]-c)<1.15)||long&&c===BAY[1]&&Math.abs(t-BAY[0])<.8){end();continue}
      if(rnd()<.3){EMPTY.push([s,d,a]);if(run&&t-run[1]>.9)end();continue}if(run&&t-run[1]>1.6)end();run?run[1]=t:run=[t,t];const k=rnd();TWO.push([s,d,a,k<.7?'scooter':k<.965?'motorbike':'bicycle'])}end()};
  row(true,1.35,-PI/2,R1+.95,10.6);row(true,1.35,-PI/2,21.4,26.7);
  for(const[d,a,to]of[[6.05,PI/2,26.7],[8.55,-PI/2,28.2],[13.35,PI/2,28.2],[15.85,-PI/2,28.2],[20.65,PI/2,26.5],[23.15,-PI/2,26.5]])row(true,d,a,cross+.35,to);
  row(false,1.35,PI,16.6,26.6);row(false,R1-.85,0,20.2,26.6);
  // bicycles along the outer side of the ramp wall
  if(R0-.2-IN<2.4){for(let d=5.2;d<14.4;d+=1.95)TWO.push([(IN+R0-.2)/2,d,PI/2,'bicycle']);rect(IN,R0-.2,.3,14.9)}
  const KIND=['hatch','sedan','suv','hatch','hatch','suv','sedan','','hatch','sedan','hatch','suv'];for(let i=0;i<12;i++){if(!KIND[i])continue;const s=(i>>1)*PS+(i%2?3.95:1.4),d=29.85;CAR.push([s,d,i%3?PI/2:-PI/2,KIND[i]]);rect(s-.85,s+.85,d-2.05,d+2.05)}
  const B0=BAY[0],white='240,240,236';
  return{BAY,talk:[30.6,10.2],
   walk:[[[[36.5,-2.6],[31.6,-2.5],[SC+.2,-1.1],[SC,.3],[SC,SL-.2],[SC,6.3],[29.2,8.8],[27.2,10.9],[18,10.8],[17.6,10.2]],1.2,0],[[[19,-2.2],[27.4,-2.3],[SC-.2,-1.1],[SC-.1,.3],[SC-.1,SL-.2],[29.4,7],[29.3,16.6],[28,18.1],[22.5,18.2]],1.1,34],[[[37,-3.6],[31.5,-3.2],[SC,-1.2],[SC+.1,.3],[SC+.1,SL-.2],[29.5,7],[29.2,18.5],[28.1,21.5],[27.9,24.6],[25.3,26.2]],1.3,20]],
   rin:[[-2.7,-30],[-2.5,-22],[.6,-9],[RC-1,-3.6],[RC-.7,-.4],[RC-.6,4],[RC-.6,13.8],[RC,16.8],[RC+2.4,18.1],[B0-3.5,18.25],[B0-1,18],[B0,17.1],BAY],
   rback:[BAY,[B0,17],[B0+.9,18],[B0+2.6,18.35]],
   rout:[[B0+2.6,18.35],[B0-2,18.45],[RC+3.4,18.4],[RC+1,17],[RC+.6,13.8],[RC+.6,3],[RC+.5,-.6],[RC-.6,-3.6],[1.6,-10],[-.8,-22],[-1.3,-30]],
   marks(mark){const j=k=>(rnd()-.5)*k;
     for(let i=0;i<40;i++){const o=j(2.6),y=L1+j(1.4),x=R1+4+rnd()*15;mark([[RC+o,0],[RC+o,9],[RC+o,14.6],[RC+o,y],[RC+o+2.6,y],[x,y],[x+1,y]],.05+rnd()*.08)}
     for(const y of[3.7,L2,L3])for(let i=0;i<14;i++){const q=y+j(1.4),x=cross+rnd()*13,e=y>L1?-1:1;mark([[R1+1.7+rnd(),L1],[R1+1.7,q+4*e],[R1+1.8+rnd()*.5,q+1.6*e],[R1+2,q],[R1+3.4,q],[x,q],[x+1.5,q]],.04+rnd()*.07)}
     for(let i=0;i<10;i++){const s=30+j(1.4);mark([[25,L1+j(1)],[s,L1],[s,L2+2],[s,L2+j(1)],[26,L2]],.05+rnd()*.05)}for(let i=0;i<8;i++)mark([[4+j(1),L1],[3.6+j(1),21],[3.5+j(1),26]],.05+rnd()*.05);
     for(let i=0;i<9;i++){const x=12+rnd()*15,y=pick([3.7,L2,L1,L3]);mark([[x,y],[x+.9,y+j(.4)],[x+1.7,y+j(1)]],.3,.11)}},
   lines(line){for(const[long,c,a,from,to]of SPOT){const e=Math.sin(a)+Math.cos(a)>0?1:-1,b=c+e*.95,f=c-e*.95;const l=(x0,y0,x1,y1)=>long?line(x0,y0,x1,y1):line(y0,x0,y1,x1);l(from-.35,b,to+.3,b);for(let t=from-.33;t<to+.4;t+=G*2)l(t,b,t,f)}
     for(const c of CAR)for(const e of[-1.24,1.24])line(c[0]+e,27.7,c[0]+e,D-IN-.1,.09,white)},
   arrows(arrow){for(const x of[cross+2,cross+9,26])for(const[y,a]of[[3.7,0],[L2,PI],[L1,0],[L3,PI]])arrow(x,y,a);for(const[x,y,a]of[[R1+1.7,12,-PI/2],[R1+1.7,6.4,-PI/2],[R1+1.7,22.6,PI/2],[30.2,14.6,-PI/2],[28,22.6,PI/2],[RC-1.15,5.4,PI/2],[RC-1.15,11.8,PI/2],[RC+1.15,3.6,-PI/2],[RC+1.15,9.6,-PI/2]])arrow(x,y,a)},
   things(B){for(const c of CAR)B.box(c[0],D-IN-.55,FL,1.5,.14,.1,'#e0ad22');
     // red fire buckets on their stand, three times; door of the pump room
     const buckets=(s,d,a,b)=>{const at=t=>[s+a*t,d+b*t];B.box(...at(0),FL+1.32,a?1.7:.05,b?1.7:.05,.05,'#8f1d1a');for(const t of[-.6,-.2,.2,.6]){const q=at(t);B.pipe([...q,FL+.86],[...q,FL+1.12],.12,'#c2261d',9);B.box(...q,FL+1.12,.2,.2,.012,'#8a7a5a');B.box(...q,FL+1.12,.02,.02,.2,'#33383b')}};
     buckets(W-IN-.2,8.2,0,1);buckets(9.35,D-IN-.2,1,0);buckets(29.2,24.5,0,1)},
   // signpost between gate 3 and the ramp
   outside({X,pl,BP,out,solids,S}){const s=2.9,o=23.6;for(const e of[-1.35,1.35]){X(pl,s+e,o,0,.07,.07,2.75,'#8d9498');const q=out(s+e,o);solids.push([[q[0]-.03,q[1]],[q[0]+.03,q[1]]])}X(pl,s,o,2.2,3.2,.05,.38,'#e4e7e8');BP.push(['way',...out(s,o+.035),2.39,S.n,3.14,.337])}}}
const sports=make(SPORTS),cs=make(CSB);
export const PLACES={parking:sports.place,sidegate:sports.sidegate,csparking:cs.place},build=sports.build,second={build:cs.build};
export const prepare=()=>{sports.prepare();cs.prepare()},holes=()=>[cs.hole()];
// lays the grass square that starts at x,y when a parking lies below it, and says so
export function tile(g,x,y){
  let l=[[[x,y],[x+100,y],[x+100,y+100],[x,y+100]]],cut=false;for(const h of cs.parts()){const n=[];for(let q of l){for(let i=0;i<h.length&&q.length>2;i++){const a=h[i],b=h[(i+1)%h.length],f=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),half=k=>{const o=[];q.forEach((p,j)=>{const r=q[(j+1)%q.length],u=f(p)*k,v=f(r)*k;if(u>=0)o.push(p);if(u*v<0)o.push([p[0]+(r[0]-p[0])*u/(u-v),p[1]+(r[1]-p[1])*u/(u-v)])});return o};const out=half(-1);if(out.length>2)n.push([i,out]);q=half(1)}
      if(q.length>2)cut=true}l=n.map(p=>p[1])}
  if(cut)for(const q of l)g.flat(q,-.04,'#ffffff');return cut}
