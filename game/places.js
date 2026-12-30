// Two places on campus: the long line of benches under the white round cover in front of the Academic Building, and the covered drain with parked bikes behind Mechanical.
// Map units are metres: x = east, y = north. In 3D: (x, height, -y).
import * as THREE from 'three';
import {Batch,inside} from './build.js';
import {ROAD,BOUND} from './campus.js';
import {SCOOTS,BUSHES,UNIFORM} from './details.js';
import {Squad} from './athlete.js';
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// ---- Benches. From the road towards the building: kerb, narrow plant bed with trees, low wall, benches under the cover, walking path, lawn, building.
// R(d,o): a point d metres along the main road (0 = near the south end of the building), o metres to the building side of its middle line.
const Q=ROAD.main.filter(p=>p[1]>-61&&p[1]<41),R=(d,o)=>{for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];if(d<=l||i===Q.length-2)return{p:[a[0]+u[0]*d+u[1]*o,a[1]+u[1]*d-u[0]*o],u,n:[u[1],-u[0]]};d-=l}};
// [from, to, kind]. x = benches in pairs, face to face, one end at the road. l = two rows that look at each other. Free between them: ways to the lawn, the zebra crossing and the main door.
const PARTS=[[12.6,19.4,'x'],[22.4,33.8,'l'],[36.6,46.4,'x'],[47.8,57.2,'l'],[59.4,64.6,'x'],[72.8,82.8,'x'],[84.6,92.6,'l']];
const RED='#b5232b',YEL='#e3ad1d',GRN='#1f7a55',COL=[RED,YEL,GRN,RED,YEL,RED,GRN];
export const BENCHES=[],SHADE=[];
for(const[a,b,k]of PARTS){if(k==='x'){const n=Math.floor((b-a+.1)/2.36),s=(b-a)/n;for(let i=0;i<n;i++)for(const e of[-1,1]){const q=R(a+s*(i+.5)+e*.82,5.95);BENCHES.push({p:q.p,u:e>0?q.n:[-q.n[0],-q.n[1]]})}}
 else{const n=Math.floor((b-a)/1.92),s=(b-a)/n;for(let i=0;i<n;i++)for(const e of[-1,1]){const q=R(a+s*(i+.5),e<0?5.22:7.35);BENCHES.push({p:q.p,u:e<0?[q.u[0],q.u[1]]:[-q.u[0],-q.u[1]]})}}
 for(let d=a+2;d<b-.8;d+=6.2)SHADE.push(R(d,4.02).p);for(let d=a+.6,i=0;d<b;d+=2.05,i++)if(!SHADE.some(t=>Math.hypot(t[0]-R(d,4.02).p[0],t[1]-R(d,4.02).p[1])<.9))BUSHES.push([...R(d,4).p,.1+rnd()*.035,i%5===3?'p':i%7===5?'r':'g'])}
BENCHES.forEach((b,i)=>{b.c=COL[i%7];b.top=i%9===4?GRN:b.c});
// the way for people between the benches and the lawn
export const WALK=[12,34,56,66,80,93].map(d=>R(d,11.1).p);
const ZONE=[[11,3.45],[30,3.45],[48.2,3.45],[77.5,3.45],[93.6,3.45],[93.6,9.2],[77.5,9.2],[48.2,9.2],[30,9.2],[11,9.2]].map(q=>R(...q).p);
export const strip=(x,y)=>inside(x,y,ZONE);

// ---- Covered drain along the compound wall. W(s,o): s metres along the wall from its south corner, o metres in from the wall.
const wa=BOUND[11],wb=BOUND[10],wl=Math.hypot(wb[0]-wa[0],wb[1]-wa[1]),wu=[(wb[0]-wa[0])/wl,(wb[1]-wa[1])/wl],wn=[-wu[1],wu[0]],W=(s,o)=>[wa[0]+wu[0]*s+wn[0]*o,wa[1]+wu[1]*s+wn[1]*o];
export const DRAIN={from:62,to:130.5,in:.34,out:1.64,W};
const RUNS=[];for(let s=DRAIN.from+.8,i=0;s<DRAIN.to-3;i++){const n=[10,8,12,9,11][i%5],e=Math.min(DRAIN.to-.6,s+n*.84);RUNS.push([s,e]);s=e+[1.7,2.3,1.5][i%3]}
export const BIKES=[];for(const[a,b]of RUNS)for(let s=a+.42;s<b;s+=.84)if(rnd()>.07)BIKES.push([...W(s,1.27+rnd()*.12),Math.atan2(-wn[1],-wn[0])+(rnd()-.5)*.14]);
SCOOTS.push(...BIKES); // game.js draws them with all the other parked scooters

export function build(ctx){const{scene,M,std,solids,PP}=ctx;
  const g=new THREE.Group(),B=new Batch(),SOLID=(a,b)=>solids.push([a,b]);
  // one metal bench like the ones on campus: flat bars, arm rests, all in one colour. u = along the seat, the back is on its left
  const bench=({p,u,c,top})=>{const v=[-u[1],u[0]],P=(s,t)=>[p[0]+u[0]*s+v[0]*t,p[1]+u[1]*s+v[1]*t];for(let k=0;k<5;k++)B.box(...P(0,-.23+k*.1),.425-(k===4?.012:0),u,1.6,.075,.025,c);for(let k=0;k<4;k++)B.box(...P(0,.265+k*.03),.53+k*.115,u,1.6,.022,.085,k===3?top:c);
    for(const s of[-.81,.81]){B.box(...P(s,-.23),0,u,.035,.045,.64,c);B.box(...P(s,.25),0,u,.035,.05,.64,c);B.box(...P(s,.33),.62,u,.035,.05,.33,c);B.box(...P(s,.02),.625,u,.05,.56,.03,c);B.box(...P(s,.01),.39,u,.035,.46,.035,c)}
    SOLID(P(-.7,.02),P(.7,.02))};
  BENCHES.forEach(bench);
  // the white round cover on thin white posts, over the whole bench line
  const mid=6.635,half=2.3,H=2.6,up=.95,N=10;
  for(const[a,b]of PARTS){const n=Math.round((b-a)/3),s=(b-a)/n,A=(d,k,o=0)=>{const t=k/N*Math.PI,q=R(d,mid-Math.cos(t)*(half-o));return[...q.p,H+Math.sin(t)*(up-o)]};
    for(let i=0;i<=n;i++){const d=Math.min(b-.12,Math.max(a+.12,a+i*s)),r=R(d,mid);for(const o of[4.72,8.55]){const q=R(d,o).p;B.cyl(...q,0,.05,H+.42,'#f1f1ee',8,.05,false);if(o>8)SOLID([q[0]-.03,q[1]],[q[0]+.03,q[1]])}
      for(let k=0;k<N;k++){const t=(k+.5)/N*Math.PI,m=[r.n[0]*Math.cos(t),r.n[1]*Math.cos(t),-Math.sin(t)];B.quad(A(d-.035,k,.07),A(d+.035,k,.07),A(d+.035,k+1,.07),A(d-.035,k+1,.07),m,'#e4e4df');for(const e of[-1,1])B.quad(A(d+e*.035,k,.07),A(d+e*.035,k,0),A(d+e*.035,k+1,0),A(d+e*.035,k+1,.07),[r.u[0]*e,r.u[1]*e,0],'#e4e4df')}}
    for(let i=0;i<n;i++){const x=a+i*s+(i?.05:-.2),y=a+(i+1)*s-(i<n-1?.05:-.2),r=R((x+y)/2,mid);for(let k=0;k<N;k++){const t=(k+.5)/N*Math.PI;B.quad(A(x,k),A(y,k),A(y,k+1),A(x,k+1),[-r.n[0]*Math.cos(t),-r.n[1]*Math.cos(t),Math.sin(t)],k%2?'#f4f4f0':'#eeeeea')}
      for(const k of[N/2,1.2,N-1.2]){const p=A((x+y)/2,k,.045);B.box(p[0],p[1],p[2]-.03,r.u,y-x,.05,.05,'#e4e4df',true)}}}
  // plant bed, low cream wall behind it, long narrow leaves
  for(const[a,b]of PARTS){const c=[a];for(const x of[48.2,77.5])if(x>a&&x<b)c.push(x);c.push(b);for(let i=0;i<c.length-1;i++){const m=(c[i]+c[i+1])/2,L=c[i+1]-c[i],w=R(m,4.72);B.box(...w.p,0,w.u,L+.05,.17,.4,'#ddd5c0');B.box(...w.p,.4,w.u,L+.09,.23,.05,'#c9c1ae');B.quad([...R(c[i]+.01,3.42).p,.17],[...R(c[i+1]-.01,3.42).p,.17],[...R(c[i+1]-.01,4.66).p,.17],[...R(c[i]+.01,4.66).p,.17],[0,0,1],'#54402c');SOLID(R(c[i],4.72).p,R(c[i+1],4.72).p)}
   for(const d of[a,b]){const w=R(d,4.05);B.box(...w.p,0,w.n,1.4,.17,.4,'#ddd5c0')}
   for(let d=a+.5;d<b-.3;d+=.95){const q=R(d+rnd()*.3,3.75+rnd()*.6).p;for(let k=0;k<7;k++){const t=k*.9+rnd(),r=.2+rnd()*.14,h=.3+rnd()*.22,w=[-Math.sin(t)*.022,Math.cos(t)*.022],o=(f,z,s)=>[q[0]+Math.cos(t)*r*f+w[0]*s,q[1]+Math.sin(t)*r*f+w[1]*s,z],col=k%3?'#4c7d34':'#6a9a45';B.quad(o(0,.16,-1),o(0,.16,1),o(.55,.16+h,1),o(.55,.16+h,-1),[-Math.cos(t)*.5,-Math.sin(t)*.5,.7],col);B.quad(o(.55,.16+h,-1),o(.55,.16+h,1),o(1.3,.12+h*.75,.2),o(1.3,.12+h*.75,-.2),[Math.cos(t)*.3,Math.sin(t)*.3,.9],col)}}}
  const seats=B.mesh(std({roughness:.5,metalness:.05,side:THREE.DoubleSide}));seats.name='benches';scene.add(seats);
  // drain: concrete edges, end pieces, fallen leaves
  const D=new Batch(),L=DRAIN.to-DRAIN.from;
  for(let s=DRAIN.from;s<DRAIN.to;s+=2){const l=Math.min(2,DRAIN.to-s),t=['#a29d91','#969185','#aaa598'][rnd()*3|0];D.box(...W(s+l/2,DRAIN.out+.1),0,wu,l-.015,.2,.075,t);D.box(...W(s+l/2,DRAIN.in-.11),0,wu,l-.015,.22,.075,t)}
  for(const s of[DRAIN.from,DRAIN.to])D.box(...W(s,.99),0,wu,.3,1.7,.08,'#9b968a');
  for(let i=0;i<190;i++){const q=W(DRAIN.from+rnd()*L,.2+Math.pow(rnd(),1.4)*2.6),a=rnd()*6.3,c=Math.cos(a)*.055,s=Math.sin(a)*.055,h=.081+rnd()*.012;D.quad([q[0]-c,q[1]-s,h],[q[0]+s*.45,q[1]-c*.45,h+.008],[q[0]+c,q[1]+s,h],[q[0]-s*.45,q[1]+c*.45,h+.012],[0,0,1],['#a8843a','#7d6a2c','#6b4f2a','#b89a4e','#8d8a3c'][i%5])}
  const edge=D.mesh(M.paint,false);edge.name='drain edge';scene.add(edge);
  const G=new THREE.BufferGeometry(),c=[[DRAIN.from,DRAIN.in],[DRAIN.to,DRAIN.in],[DRAIN.to,DRAIN.out],[DRAIN.from,DRAIN.out]];
  G.setAttribute('position',new THREE.Float32BufferAttribute(c.flatMap(q=>{const p=W(...q);return[p[0],.066,-p[1]]}),3));G.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));G.setAttribute('run',new THREE.Float32BufferAttribute(c.flatMap(q=>[q[0]-DRAIN.from,q[1]-DRAIN.in]),2));G.setIndex([0,1,2,0,2,3]);
  const net=new THREE.Mesh(G,grating(DRAIN.out-DRAIN.in));net.receiveShadow=true;net.name='drain grating';scene.add(net);
  for(const[a,b]of RUNS){SOLID(W(a,1.7),W(b,1.7));SOLID(W(a,.5),W(a,1.7));SOLID(W(b,.5),W(b,1.7))}
  // a few students on the benches
  const list=[3,4,12,17,23,30,37,44,51].filter(i=>BENCHES[i]).flatMap((i,j)=>{const b=BENCHES[i],v=[-b.u[1],b.u[0]],f=Math.atan2(-v[1],-v[0]),one=(s,k)=>({k:[3,6,4][k%3],clip:'sit',x:b.p[0]+b.u[0]*s+v[0]*.1,y:b.p[1]+b.u[1]*s+v[1]*.1,f,h:0,t:k*1.7,look:s?-Math.sign(s)*.35:0,pitch:s?0:.3,...UNIFORM[k%UNIFORM.length]});return j%2?[one(-.4,j),one(.4,j+1)]:[one(.2,j)]});
  const sq=new Squad(PP,list);g.add(sq.g);scene.add(g);let t=0;
  return{c:R(52,6).p,range:85,live:g,update(dt){t+=dt;if(t>.1){sq.update(t);t=0}}}}

// Steel net over dark water in one flat sheet: for each dot the picture works out whether the eye meets a bar, or goes on down between the bars to the side wall or the water.
// The bars are measured over the size of the dot, so far away they melt into an even grey and do not flicker.
function grating(wide){const m=new THREE.MeshStandardMaterial({roughness:.72,metalness:0,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-18});
  m.onBeforeCompile=s=>{s.uniforms.uU={value:new THREE.Vector2(wu[0],-wu[1])};s.uniforms.uN={value:new THREE.Vector2(wn[0],-wn[1])};
   s.vertexShader='attribute vec2 run;varying vec2 vR;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=run;vP=position;');
   s.fragmentShader=`varying vec2 vR;varying vec3 vP;uniform vec2 uU,uN;
float bars(float x,float p,float w){float f=max(fwidth(x),1e-4),a=x-f*.5,b=x+f*.5;return clamp((floor(b/p)*w+min(mod(b,p),w)-floor(a/p)*w-min(mod(a,p),w))/f,0.,1.);}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`
vec3 d=normalize(vP-cameraPosition);float dn=max(-d.y,.03),ds=dot(d.xz,uU)/dn,dv=dot(d.xz,uN)/dn;
float deep=.5,tw=dv>0.?(${wide.toFixed(3)}-vR.y)/max(dv,1e-3):vR.y/max(-dv,1e-3),t=min(deep,tw);vec2 q=vR+vec2(ds,dv)*t;
float side=step(tw,deep),k=t/deep,n1=nz(q*vec2(3.,7.)),n2=nz(q*11.);
vec3 wall=mix(vec3(.17,.16,.135),vec3(.035,.04,.028),smoothstep(.25,.95,k+n1*.3))*(.7+.4*n2);
vec3 water=mix(vec3(.012,.016,.012),vec3(.055,.062,.035),smoothstep(.45,.8,n1))+vec3(.09,.11,.12)*pow(1.-dn,2.)*(.6+.4*n2);
vec3 col=mix(water,wall,side);
float P=.04,wb=.0065,xt=min(.026*abs(ds),P-wb);
float top=max(bars(vR.x,P,wb),bars(vR.y,.1,.008)),lip=bars(vR.x+(ds>0.?xt:0.),P,wb+xt);
float pn=floor(vR.x),fr=max(bars(vR.x+.025,1.,.05),1.-smoothstep(.035,.04,min(vR.y,${wide.toFixed(3)}-vR.y)));top=max(top,fr);
float ru=nz(vR*vec2(5.,4.)+pn*7.)*.6+nz(vR*23.)*.4,old=smoothstep(.38,.72,ru+(h1(vec2(pn,3.))-.5)*.35);
vec3 steel=mix(vec3(.30,.31,.31),vec3(.22,.105,.05),old)*(.8+.35*h1(vec2(pn,9.)));
diffuseColor.rgb=mix(mix(col,steel*.38,lip),steel,top);`)};
  m.customProgramCacheKey=()=>'grating';return m}
