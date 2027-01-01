// Two places on campus: the long line of benches under the white round cover in front of the Academic Building, and the covered drain with parked bikes behind Mechanical.
// Map units are metres: x = east, y = north. In 3D: (x, height, -y).
import {side} from './details.js';
import {bubble} from './fun/talk.js';
import {rise} from './land.js';
import * as THREE from 'three';
import {Batch,inside} from './build.js';
import {ROAD,BOUND} from './campus.js';
import {SCOOTS,BUSHES,UNIFORM} from './details.js';
import {drainEnd,END} from './drain_end.js';
import {Squad} from './athlete.js';
import {dress} from './uniform.js';
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// ---- Benches. From the road towards the building: kerb, narrow plant bed with trees, low wall, benches under the cover, walking path, lawn, building.
// R(d,o): a point d metres along the main road (0 = near the south end of the building), o metres to the building side of its middle line.
const Q=ROAD.main.filter(p=>p[1]>-61&&p[1]<41),R=(d,o)=>{for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];if(d<=l||i===Q.length-2)return{p:[a[0]+u[0]*d+u[1]*o,a[1]+u[1]*d-u[0]*o],u,n:[u[1],-u[0]]};d-=l}};
// [from, to, kind]. x = benches in pairs, face to face, one end at the road. l = two rows that look at each other. Free between them: ways to the lawn, the zebra crossing and the main door.
const PARTS=[[12.6,19.4,'x'],[22.4,33.8,'l'],[36.6,46.4,'x'],[47.8,57.2,'l'],[59.4,64.6,'x'],[72.8,82.8,'x'],[84.6,92.6,'l']];
// yellow-brown, green-blue and dark red benches side by side (college's own video, July 2026)
const RED='#a3222a',WOOD='#d08f2c',TEAL='#1f8a83',STEEL='#aeb4b8',COL=[WOOD,RED,TEAL,WOOD,RED,WOOD,STEEL];
export const BENCHES=[],SHADE=[];
for(const[a,b,k]of PARTS){if(k==='x'){const n=Math.floor((b-a+.1)/2.36),s=(b-a)/n;for(let i=0;i<n;i++)for(const e of[-1,1]){const q=R(a+s*(i+.5)+e*.82,5.95);BENCHES.push({p:q.p,u:e>0?q.n:[-q.n[0],-q.n[1]]})}}
 else{const n=Math.floor((b-a)/1.92),s=(b-a)/n;for(let i=0;i<n;i++)for(const e of[-1,1]){const q=R(a+s*(i+.5),e<0?5.22:7.35);BENCHES.push({p:q.p,u:e<0?[q.u[0],q.u[1]]:[-q.u[0],-q.u[1]]})}}
 for(let d=a+.6,i=0;d<b;d+=2.05,i++)BUSHES.push([...R(d,4).p,.1+rnd()*.035,i%5===3?'p':i%7===5?'r':'g'])}
BENCHES.forEach((b,i)=>{b.c=COL[i%7]});
// shade trees stand on the lawn, on the building side of the path, so no branch goes through the cover
for(const[d,o]of[[18,13.7],[27,13.7],[38.5,14],[47,14],[57.5,14.2],[81,13.6],[89,13.6]])SHADE.push(R(d,o).p);
// the way for people between the benches and the lawn
export const WALK=[12,34,56,66,80,93].map(d=>R(d,11.4).p);
const ZONE=[[11,3.45],[30,3.45],[48.2,3.45],[77.5,3.45],[93.6,3.45],[93.6,9.2],[77.5,9.2],[48.2,9.2],[30,9.2],[11,9.2]].map(q=>R(...q).p);
export const strip=(x,y)=>inside(x,y,ZONE);

// ---- Covered drain in the middle of the lane, bikes along the compound wall. W(s,o): s metres along the wall from its south corner, o metres in from the wall.
const wa=BOUND[11],wb=BOUND[10],wl=Math.hypot(wb[0]-wa[0],wb[1]-wa[1]),wu=[(wb[0]-wa[0])/wl,(wb[1]-wa[1])/wl],wn=[-wu[1],wu[0]],W=(s,o)=>[wa[0]+wu[0]*s+wn[0]*o,wa[1]+wu[1]*s+wn[1]*o];
export const DRAIN={from:68,to:136,in:3.55,out:7.4,W},MID=(DRAIN.in+DRAIN.out)/2,WIDE=DRAIN.out-DRAIN.in;
const RUNS=[];for(let s=68.8,i=0;s<DRAIN.to-3;i++){const n=[10,8,12,9,11][i%5],e=Math.min(DRAIN.to-.6,s+n*.84);RUNS.push([s,e]);s=e+[2.6,3.4,2.2][i%3]}
// concrete slabs across the drain, in line with the free places between the bikes
const SLABS=RUNS.slice(1).map((r,i)=>(RUNS[i][1]+r[0])/2);
// shade trees at the wall, in the same free places. The yellow leaves come from these and from the ones behind the wall
for(const m of SLABS)SHADE.push(W(m,.95));
export const BIKES=[];for(const[a,b]of RUNS)for(let s=a+.42;s<b;s+=.84)if(rnd()>.07)BIKES.push([...W(s,1.24+rnd()*.14),Math.atan2(-wn[1],-wn[0])+(rnd()-.5)*.14]);
SCOOTS.push(...BIKES); // game.js draws them with all the other parked scooters

// one metal bench like the ones on campus: flat bars, arm rests, all in one colour. u = along the seat, the back is on its left. archfront.js uses it too
// Only the faces that can be seen are drawn: t top, f and k the two long sides, e both ends
export const bench=(B,solids,{p,u,c})=>{const v=[-u[1],u[0]],P=(s,t)=>[p[0]+u[0]*s+v[0]*t,p[1]+u[1]*s+v[1]*t],bar=(s,t,h,l,d,H,c,show)=>{const Q=(a,b,z)=>[...P(s+a*l/2,t+b*d/2),h+z*H];if(show.includes('t'))B.quad(Q(-1,-1,1),Q(1,-1,1),Q(1,1,1),Q(-1,1,1),[0,0,1],c);if(show.includes('f'))B.quad(Q(-1,-1,0),Q(1,-1,0),Q(1,-1,1),Q(-1,-1,1),[-v[0],-v[1],0],c);if(show.includes('k'))B.quad(Q(-1,1,0),Q(1,1,0),Q(1,1,1),Q(-1,1,1),[v[0],v[1],0],c);if(show.includes('e'))for(const e of[-1,1])B.quad(Q(e,-1,0),Q(e,1,0),Q(e,1,1),Q(e,-1,1),[u[0]*e,u[1]*e,0],c)};
    for(let k=0;k<5;k++)bar(0,-.23+k*.1,.425-(k===4?.012:0),1.6,.075,.025,c,k===0?'tf':k===4?'tk':'t');for(let k=0;k<4;k++)bar(0,.265+k*.03,.53+k*.115,1.6,.022,.085,c,'tfk');
    for(const s of[-.81,.81]){bar(s,-.23,0,.035,.045,.64,STEEL,'fke');bar(s,.25,0,.035,.05,.64,STEEL,'fke');bar(s,.33,.62,.035,.05,.33,c,'tfke');bar(s,.02,.625,.05,.56,.03,c,'tfke');bar(s,.01,.39,.035,.46,.035,c,'e')}
    solids.push([P(-.7,.02),P(.7,.02)])};
export const benchPaint=std=>std({roughness:.5,metalness:.05,side:THREE.DoubleSide}),benchColour=i=>COL[i%7];
// flower pot with long leaves
export const pot=(B,solids,q)=>{B.cyl(...q,0,.2,.4,'#a9532f',14,.29);B.cyl(...q,.4,.31,.06,'#b86138',14);solids.push([[q[0]-.05,q[1]],[q[0]+.05,q[1]]]);for(let k=0;k<26;k++){const t=k*2.4,h=.42+(k%7)*.03,l=.28+rnd()*.3,e=[Math.cos(t),Math.sin(t)],w=[-e[1]*.05,e[0]*.05],T=(f,z,s)=>[q[0]+e[0]*l*f+w[0]*s,q[1]+e[1]*l*f+w[1]*s,z],up=.3+rnd()*.45;B.quad(T(.1,h,0),T(.6,h+up*.7,-1),T(1.1,h+up,0),T(.6,h+up*.7,1),[-e[0]*.4,-e[1]*.4,.8],k%3?'#3f7a33':'#6d9a3c')}};

export function build(ctx){const{scene,M,std,solids,PP}=ctx;
  const g=new THREE.Group(),B=new Batch(),SOLID=(a,b)=>solids.push([a,b]);
  BENCHES.forEach(b=>bench(B,solids,b));
  // the white round cover on thin white posts, over the whole bench line
  const mid=6.635,half=2.3,H=2.6,up=.95,N=10,pos=[],nor=[],uvs=[],cols=[],idx=[],tubes=new Batch();
  for(const[a,b]of PARTS){const n=Math.round((b-a)/3),s=(b-a)/n,A=(d,k,o=0)=>{const t=k/N*Math.PI,q=R(d,mid-Math.cos(t)*(half-o));return[...q.p,H+Math.sin(t)*(up-o)]};
    for(let i=0;i<=n;i++){const d=Math.min(b-.12,Math.max(a+.12,a+i*s)),r=R(d,mid);for(const o of[4.72,8.55]){const q=R(d,o).p;B.cyl(...q,0,.05,H+.42,'#f1f1ee',8,.05,false);if(o>8)SOLID([q[0]-.03,q[1]],[q[0]+.03,q[1]])}
      for(let k=0;k<N;k++){const t=(k+.5)/N*Math.PI,m=[r.n[0]*Math.cos(t),r.n[1]*Math.cos(t),-Math.sin(t)];B.quad(A(d-.035,k,.07),A(d+.035,k,.07),A(d+.035,k+1,.07),A(d-.035,k+1,.07),m,'#e4e4df');for(const e of[-1,1])B.quad(A(d+e*.035,k,.07),A(d+e*.035,k,0),A(d+e*.035,k+1,0),A(d+e*.035,k+1,.07),[r.u[0]*e,r.u[1]*e,0],'#e4e4df')}}
    for(let i=0;i<n;i++){const x=a+i*s-(i?0:.22),y=a+(i+1)*s+(i<n-1?.03:.22),r=R((x+y)/2,mid),S=20,o=pos.length/3;
      for(const d of[x,y])for(let k=0;k<=S;k++){const t=k/S*Math.PI,e=R(d,mid-Math.cos(t)*half).p,z=H+Math.sin(t)*up+(i%2)*.006,dirt=1-.2*Math.pow(Math.abs(Math.cos(t)),6)-((i*7+k*3)%5)*.012;pos.push(e[0],z,-e[1]);nor.push(-r.n[0]*Math.cos(t)*up/half,1,r.n[1]*Math.cos(t)*up/half);uvs.push(d,t*1.6);cols.push(.97*dirt,.97*dirt,.93*dirt)}
      for(let k=0;k<S;k++)idx.push(o+k,o+S+1+k,o+k+1,o+k+1,o+S+1+k,o+S+2+k);
      for(const k of[N/2,1.2,N-1.2]){const p=A((x+y)/2,k,.045);B.box(p[0],p[1],p[2]-.03,r.u,y-x,.05,.05,'#e4e4df',true)}
      if(i%2===0){const p=A((x+y)/2,N/2,.045);B.box(p[0],p[1],p[2]-.1,r.u,1.24,.09,.06,'#d9dbd9',true);tubes.box(p[0],p[1],p[2]-.13,r.u,1.18,.045,.035,'#ffffff',true)}}}
  // the sheet itself: ribbed white plastic that lets some daylight through
  {const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));G.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));G.setIndex(idx);G.normalizeNormals();
   const c=document.createElement('canvas');c.width=64;c.height=4;const q=c.getContext('2d');for(let x=0;x<64;x++){q.fillStyle=`rgb(${128+Math.round(Math.sin(x/64*6.2832)*62)},128,235)`;q.fillRect(x,0,1,4)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/.19,1);t.anisotropy=8;
   const m=std({roughness:.55,side:THREE.DoubleSide,transparent:true,opacity:.86,normalMap:t,emissive:'#fff8ea'}),sheet=new THREE.Mesh(G,m);sheet.name='bench cover';sheet.castShadow=sheet.receiveShadow=true;sheet.renderOrder=5;
   const tm=new THREE.MeshStandardMaterial({color:'#f4f4f0',emissive:'#fff3dc'}),tube=tubes.mesh(tm,false);tube.name='bench lights';
   sheet.onBeforeRender=()=>{const k=ctx.time();m.emissiveIntensity=[.3,.16,.13,.16][k];tm.emissiveIntensity=[0,.5,2.2,.7][k]};scene.add(sheet,tube)}
  // plant bed, low cream wall behind it, long narrow leaves
  for(const[a,b]of PARTS){const c=[a];for(const x of[48.2,77.5])if(x>a&&x<b)c.push(x);c.push(b);for(let i=0;i<c.length-1;i++){const m=(c[i]+c[i+1])/2,L=c[i+1]-c[i],w=R(m,4.72);B.box(...w.p,0,w.u,L+.05,.17,.4,'#ddd5c0');B.box(...w.p,.4,w.u,L+.09,.23,.05,'#c9c1ae');B.quad([...R(c[i]+.01,3.42).p,.17],[...R(c[i+1]-.01,3.42).p,.17],[...R(c[i+1]-.01,4.66).p,.17],[...R(c[i]+.01,4.66).p,.17],[0,0,1],'#54402c');SOLID(R(c[i],4.72).p,R(c[i+1],4.72).p)}
   for(const d of[a,b]){const w=R(d,4.05);B.box(...w.p,0,w.n,1.4,.17,.4,'#ddd5c0')}
   for(let d=a+.5;d<b-.3;d+=.95){const q=R(d+rnd()*.3,3.75+rnd()*.6).p;for(let k=0;k<7;k++){const t=k*.9+rnd(),r=.2+rnd()*.14,h=.3+rnd()*.22,w=[-Math.sin(t)*.022,Math.cos(t)*.022],o=(f,z,s)=>[q[0]+Math.cos(t)*r*f+w[0]*s,q[1]+Math.sin(t)*r*f+w[1]*s,z],col=k%3?'#4c7d34':'#6a9a45';B.quad(o(0,.16,-1),o(0,.16,1),o(.55,.16+h,1),o(.55,.16+h,-1),[-Math.cos(t)*.5,-Math.sin(t)*.5,.7],col);B.quad(o(.55,.16+h,-1),o(.55,.16+h,1),o(1.3,.12+h*.75,.2),o(1.3,.12+h*.75,-.2),[Math.cos(t)*.3,Math.sin(t)*.3,.9],col)}}}
  // school bags, bottles and note books left on the benches; dustbins and flower pots where the line stops
  BENCHES.forEach((b,i)=>{const v=[-b.u[1],b.u[0]],P=(s,t)=>[b.p[0]+b.u[0]*s+v[0]*t,b.p[1]+b.u[1]*s+v[1]*t];if(i%4===1){const c=['#22304a','#3a3d42','#5b2430','#2c4a3c'][i%4+(i>>2)%3-1]||'#22304a',q=P(.56,.06);B.box(...q,.45,b.u,.3,.17,.3,c);B.box(...q,.75,b.u,.24,.13,.07,c);B.box(...P(.56,-.06),.49,b.u,.22,.07,.17,c);B.box(...P(.56,-.03),.82,b.u,.08,.02,.05,'#16181b')}
    if(i%7===3)B.cyl(...P(-.6,.05),.45,.033,.19,'#6fa3bd',8,.028),B.cyl(...P(-.6,.05),.64,.02,.03,'#2356a8',6);if(i%6===2){B.box(...P(-.35,0),.45,[b.u[0]*.96-b.u[1]*.28,b.u[1]*.96+b.u[0]*.28],.21,.28,.03,'#f1efe6');B.box(...P(-.35,.01),.48,b.u,.2,.27,.025,'#27508a')}});
  for(const[d,c]of[[20.1,'#2f7a4b'],[20.75,'#24578f'],[58,'#2f7a4b'],[58.65,'#24578f'],[83.5,'#2f7a4b']]){const q=R(d,4.95).p;B.cyl(...q,.02,.2,.78,c,14,.25);B.cyl(...q,.8,.265,.05,c,14);B.cyl(...q,.85,.17,.012,'#15181a',12);SOLID([q[0]-.05,q[1]],[q[0]+.05,q[1]])}
  for(const[d,o]of[[65.3,5],[72.1,5],[65.3,8.4],[72.1,8.4]])pot(B,solids,R(d,o).p);
  const seats=B.mesh(benchPaint(std));seats.name='benches';scene.add(seats);
  // drain: concrete edges, end pieces, fallen leaves
  const D=new Batch(),L=DRAIN.to-DRAIN.from;
  for(let s=DRAIN.from;s<DRAIN.to;s+=2){const l=Math.min(2,DRAIN.to-s),t=['#a29d91','#969185','#aaa598'][rnd()*3|0];for(const o of[DRAIN.out+.13,DRAIN.in-.13])D.box(...W(s+l/2,o),0,wu,l-.015,.26,.055,t)}
  for(const s of[DRAIN.from,DRAIN.to])D.box(...W(s,MID),0,wu,.3,WIDE+.52,.06,'#9b968a');
  // slabs to step on
  for(const s of SLABS)for(let k=0;k<4;k++)for(const e of[-.46,.46]){const w=(WIDE+.4)/4;D.box(...W(s+e,DRAIN.in-.2+w*(k+.5)),0,wu,.895,w-.02,.068+rnd()*.008,['#aca699','#a09a8c','#a6a093'][rnd()*3|0])}
  // the end: a flat concrete cover with a round iron lid beside the small white building, level with the ground
  {const q=W(DRAIN.to+.95,MID);D.box(...q,0,wu,1.6,WIDE+.5,.06,'#a8a294');D.cyl(...q,.06,.46,.012,'#4a4440',24);D.cyl(...q,.072,.37,.006,'#5b534c',24)}
  // rubbish on the ground: cups, wrappers, crushed bottles
  for(let i=0;i<34;i++){const q=W(DRAIN.from+rnd()*L,i%2?.2+rnd()*2.6:DRAIN.in-.3+rnd()*(WIDE+.6)),a=rnd()*6.3,u=[Math.cos(a),Math.sin(a)];if(i%3)D.box(...q,.08,u,.1+rnd()*.07,.07,.012,['#d8d8d2','#b8432f','#d9a52a','#3d6ea5'][i%4]);else D.box(...q,.08,u,.19,.055,.05,i%2?'#a9c4c9':'#7fa58a')}
  leaves(ctx,L);
  // compound wall: rain streaks, damp and moss, and three wires on leaning iron posts
  {const w=1024,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),X=(x,f)=>{f(x);f(x-w);f(x+w)};
   for(let i=0;i<150;i++){const x=rnd()*w,l=30+Math.pow(rnd(),2)*190,b=2+rnd()*9,k=.1+rnd()*.26;X(x,x=>{const g=q.createLinearGradient(0,0,0,l);g.addColorStop(0,`rgba(38,36,28,${k})`);g.addColorStop(1,'rgba(38,36,28,0)');q.fillStyle=g;q.fillRect(x,0,b,l)})}
   for(let i=0;i<900;i++){const x=rnd()*w,d=Math.pow(rnd(),2.2),y=h-d*150,r=3+rnd()*13*(1-d);X(x,x=>{const g=q.createRadialGradient(x,y,0,x,y,r),k=.32*(1-d);const o=i%5<3?`52,66,24`:`40,36,24`;g.addColorStop(0,`rgba(${o},${k})`);g.addColorStop(1,`rgba(${o},0)`);q.fillStyle=g;q.fillRect(x-r,y-r,2*r,2*r)})}
   for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*14;X(x,x=>{q.fillStyle=`rgba(58,72,28,${.2+rnd()*.3})`;q.beginPath();q.ellipse(x,y,4+rnd()*12,2+rnd()*5,0,0,6.3);q.fill()})}
   const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const G=new THREE.BufferGeometry(),a=DRAIN.from-9,b=wl-1,P=[[a,.03],[b,.03],[b,2],[a,2]];G.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(([s,z])=>{const p=W(s,.128);return[p[0],z,-p[1]]}),3));G.setAttribute('normal',new THREE.Float32BufferAttribute(P.flatMap(()=>[wn[0],0,-wn[1]]),3));G.setAttribute('uv',new THREE.Float32BufferAttribute([a/12,0,b/12,0,b/12,1,a/12,1],2));G.setIndex([0,1,2,0,2,3]);
   const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.receiveShadow=true;m.renderOrder=4;m.name='wall moss';scene.add(m);
   const I=new Batch(),n=Math.round((b-a)/3),st=(b-a)/n,at=(s,k)=>{const p=W(s,.02-k*.24);return[...p,2.08+k*.5]};for(let i=0;i<=n;i++){const s=a+i*st,A=at(s-.02,-.04),D=at(s+.02,-.04),e=at(s-.02,1.02),f=at(s+.02,1.02),c=i%4?'#6d5a4a':'#7f8487',o=q=>[q[0]-wn[0]*.04,q[1]-wn[1]*.04,q[2]];I.quad(A,D,f,e,[wn[0],wn[1],.3],c);I.quad(A,o(A),o(e),e,[-wu[0],-wu[1],0],c);I.quad(D,o(D),o(f),f,[wu[0],wu[1],0],c)}
   for(const k of[.25,.6,.95])for(let i=0;i<n;i++){const s=a+(i+.5)*st,p=at(s,k),d=.012;I.box(p[0],p[1],p[2]-d/2,wu,st,d,d,'#73706a',true);for(let j=-3;j<=3;j++){const q=(x,z)=>[...W(s+j*.4+x,.03-k*.24),p[2]+z];I.quad(q(-.022,-.028),q(-.01,-.028),q(.022,.028),q(.01,.028),[wn[0],wn[1],.2],'#73706a')}}
   const wire=I.mesh(M.paint,false);wire.name='wall wire';scene.add(wire)}
  const edge=D.mesh(M.paint,false);edge.name='drain edge';scene.add(edge);
  // lamps on the compound wall, so that the lane behind Mechanical can be used at night (GUESS: the real lamps are not known)
  const LAMPS=RUNS.map(([a,b])=>(a+b)/2),lm=new THREE.MeshBasicMaterial({color:'#3a3d40'}),PB=new Batch(),GB=new Batch();
  for(const s of LAMPS){PB.box(...W(s,.2),2.38,wu,.08,.4,.06,'#2b3238');PB.box(...W(s,.42),2.36,wu,.46,.24,.1,'#2b3238');GB.box(...W(s,.42),2.32,wu,.38,.18,.04,'#ffffff')}
  scene.add(PB.mesh(M.paint,false),GB.mesh(lm,false));
  const pc=document.createElement('canvas');pc.width=pc.height=64;{const q=pc.getContext('2d'),r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.45,'#777');r.addColorStop(1,'#000');q.fillStyle=r;q.fillRect(0,0,64,64)}
  const pm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pc),color:'#ffc878',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),pools=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),pm,LAMPS.length*2),dm=new THREE.Object3D();
  LAMPS.forEach((s,i)=>{const p=W(s,3.6);dm.position.set(p[0],.065,-p[1]);dm.rotation.set(-Math.PI/2,0,Math.atan2(wu[1],wu[0]),'XYZ');dm.scale.set(12,7.6,1);dm.updateMatrix();pools.setMatrixAt(i*2,dm.matrix);
    const w=W(s,.135);dm.position.set(w[0],1.25,-w[1]);dm.rotation.set(0,Math.atan2(wn[0],-wn[1]),0);dm.scale.set(5,2.6,1);dm.updateMatrix();pools.setMatrixAt(i*2+1,dm.matrix)});
  pools.name='drain lamp light';scene.add(pools);
  let night=false;const lampLight=()=>{const t=ctx.time(),k=[0,.45,1,.2][t];pools.visible=k>0;pm.opacity=.26*k;lm.color.set(k?'#ffe9bd':'#8d9498');if(k)lm.color.multiplyScalar(1+2*k);
    const l=ctx.light;if(!l||window.__g?.room)return;const x=ctx.cam.position.x,y=-ctx.cam.position.z;let best=null,d=45;for(const s of LAMPS){const p=W(s,2.4),e=Math.hypot(p[0]-x,p[1]-y);if(e<d){d=e;best=p}}
    if(best&&t===2){night=true;l.position.set(best[0],3.4+rise(...best),-best[1]);l.intensity=16*Math.min(1,(45-d)/12)}else if(night){night=false;l.intensity=0}};
  // one piece of net between each two crossings
  const G=new THREE.BufferGeometry(),E=[DRAIN.from,...SLABS.flatMap(s=>[s-.9,s+.9]),DRAIN.to],c=[],J=[];for(let i=0;i<E.length;i+=2){const k=c.length;c.push([E[i],DRAIN.in],[E[i+1],DRAIN.in],[E[i+1],DRAIN.out],[E[i],DRAIN.out]);J.push(k,k+1,k+2,k,k+2,k+3)}
  G.setAttribute('position',new THREE.Float32BufferAttribute(c.flatMap(q=>{const p=W(...q);return[p[0],.045,-p[1]]}),3));G.setAttribute('normal',new THREE.Float32BufferAttribute(c.flatMap(()=>[0,1,0]),3));G.setAttribute('run',new THREE.Float32BufferAttribute(c.flatMap(q=>[q[0]-DRAIN.from,q[1]-DRAIN.in]),2));G.setIndex(J);
  const gm=grating(WIDE),net=new THREE.Mesh(G,gm);net.onBeforeRender=()=>gm.userData.t.value=performance.now()/1000%3600;net.receiveShadow=true;net.name='drain grating';scene.add(net);
  drainEnd(ctx,W,wu,wn,grating);
  for(const[a,b]of RUNS){SOLID(W(a,1.85),W(b,1.85));SOLID(W(a,.4),W(a,1.85));SOLID(W(b,.4),W(b,1.85))}
  // a few students on the benches
  const list=BENCHES.map((b,i)=>i).filter(i=>i%4!==1&&i%5<2||i%9===5).flatMap((i,j)=>{const b=BENCHES[i],v=[-b.u[1],b.u[0]],f=Math.atan2(-v[1],-v[0]),one=(s,k)=>({k:[3,6,4,6][k%4],clip:'sit',x:b.p[0]+b.u[0]*s+v[0]*.1,y:b.p[1]+b.u[1]*s+v[1]*.1,f,h:0,t:k*1.7,look:s?-Math.sign(s)*.35:0,pitch:s?0:.3,...UNIFORM[k%UNIFORM.length]});return j%2?[one(-.4,j),one(.4,j+1)]:[one(.2,j)]});
  const sq=new Squad(PP,dress(list,'benches'));g.add(sq.g);scene.add(g);let t=0;
  const watchman=guard(ctx),second=guard(ctx,GUARD2);let line=Math.random()*6|0,wait=0;
  // always on, because the drain is far from the benches: the students are only there near the benches, the water is only heard near the drain
  const C=R(52,6).p,{cam,me}=ctx;let heard=null;
  return{always:true,c:C,update(dt){lampLight();const x=cam.position.x,y=-cam.position.z,out=me.x<600;g.visible=out&&cam.position.y<120&&Math.hypot(x-C[0],y-C[1])<85;if(g.visible){t+=dt;if(t>.1){sq.update(t);t=0}}
    watchman(dt,x,y,out);second(dt,x,y,out);
    if((HUSH.t-=dt)>0)wait=Math.max(wait,1);
    if(out&&(wait-=dt)<0&&Math.hypot(me.x-GUARD2[0],me.y-GUARD2[1])<8){bubble(()=>[GUARD2[0],GUARD2[1],1.75],LINES[line++%LINES.length],4.5,'guard2');wait=7}
    const f=ctx.sfx;if(!f)return;if(heard!==f){heard=f;f.add('drain water',flow)}if(!out)return;
    // the nearest point of the water
    const s=Math.min(DRAIN.to,Math.max(END.from,(x-wa[0])*wu[0]+(y-wa[1])*wu[1])),o=Math.min(DRAIN.out,Math.max(DRAIN.in,(x-wa[0])*wn[0]+(y-wa[1])*wn[1])),p=W(s,o);if(Math.hypot(x-p[0],y-p[1],cam.position.y)<32)f.hold('drain water','drain water',{x:p[0],y:p[1],g:.34,ref:3.2,steady:true})}}}

// The security guard on a plastic chair beside the old blue car. To move him change GUARD: x, y, way he looks (0 = east, PI/2 = north).
export const GUARD=[38.75,-74.35,1.95];
// The guard at the Polytechnic end wall, and what he says when you come near
const WALL=side('long',1),GUARD2=[...WALL.P(.5,0,5.4),Math.atan2(WALL.n[1],WALL.n[0])];export{GUARD2};export const HUSH={t:0};// seconds in which the guard says no line of his own
const LINES=['ATM? There was never an ATM here. Go to class.','Stationery? Borrow a pen like everyone else.','I guard this wall. So far nobody has stolen it.','No money comes out of me. Do not press anything.','Looking for the ATM? It left. Even it wanted a holiday.','Why are you standing? Attendance is that side.'];
export function guard({scene,M,PP,solids},at=GUARD){const[x,y,a]=at,g=new THREE.Group(),B=new Batch(),f=[Math.cos(a),Math.sin(a)],l=[-f[1],f[0]],P=(s,t)=>[x+f[0]*s+l[0]*t,y+f[1]*s+l[1]*t],c='#7c2a2c';scene.add(g);
  B.box(...P(0,0),.43,f,.45,.45,.035,c);for(let k=0;k<4;k++)B.box(...P(-.215-k*.014,0),.53+k*.1,f,.025,.43-k*.02,.075,c);for(const e of[-.24,.24]){B.box(...P(-.02,e),.64,f,.43,.05,.03,c);B.box(...P(.19,e),.03,f,.036,.036,.61,c);B.box(...P(-.215,e),.03,f,.036,.036,.87,c)}
  // his water bottle and lunch bag on the ground, his stick against the chair
  B.cyl(...P(.12,-.5),.03,.036,.2,'#7fb0c8',10,.032);B.cyl(...P(.12,-.5),.23,.02,.03,'#24508c',8);B.box(...P(-.12,-.52),.03,f,.24,.13,.22,'#3b4a3a');B.box(...P(-.12,-.52),.25,f,.1,.02,.07,'#262d25');
  const chair=B.mesh(M.paint);chair.name='guard chair';g.add(chair);const stick=new THREE.Mesh(new THREE.CylinderGeometry(.014,.016,1.15,8),new THREE.MeshStandardMaterial({color:'#8a6236',roughness:.7})),p=P(-.02,.36);stick.position.set(p[0],.6,-p[1]);stick.rotation.set(.1,a,.12);stick.castShadow=true;g.add(stick);
  const sq=new Squad(PP,[{k:3,clip:'sit',x:x+f[0]*.02,y:y+f[1]*.02,f:a,h:.03,t:2.2,tone:.8,shirt:'#aeb9c6',shorts:'#1d2536',staff:true}]),m=sq.a[0],kit=m.kit;g.add(sq.g);
  // cap: sized on the head of the body itself and moved together with it
  const H=kit.b.Head,G=kit.g.attributes,v=[],rest=m.M[H].clone(),back=rest.clone().invert();for(let i=0;i<G.position.count;i++){let w=0;for(let k=0;k<4;k++)if(G.bi.getComponent(i,k)===H)w+=G.bw.getComponent(i,k);if(w>.6)v.push(new THREE.Vector3(G.position.getX(i),G.position.getY(i),G.position.getZ(i)).multiplyScalar(kit.d.ps).applyMatrix4(rest).toArray())}
  const top=Math.max(...v.map(q=>q[1])),U=v.filter(q=>q[1]>top-.1),lo=k=>Math.min(...U.map(q=>q[k])),hi=k=>Math.max(...U.map(q=>q[k])),mx=(lo(0)+hi(0))/2,mz=(lo(2)+hi(2))/2,rx=(hi(0)-lo(0))/2+.012,rz=(hi(2)-lo(2))/2+.012,cap=new THREE.Group(),navy=new THREE.MeshStandardMaterial({color:'#1b2335',roughness:.85}),shine=new THREE.MeshStandardMaterial({color:'#0c0e13',roughness:.25,side:THREE.DoubleSide});
  const crown=new THREE.Mesh(new THREE.LatheGeometry([[1,0],[1,.035],[1.17,.062],[1.12,.08],[.6,.092],[0,.094]].map(q=>new THREE.Vector2(...q)),28),navy);crown.scale.set(rx,1,rz);const band=new THREE.Mesh(new THREE.CylinderGeometry(1.012,1.012,.014,28,1,true),new THREE.MeshStandardMaterial({color:'#b79a4a',roughness:.4,metalness:.4}));band.scale.set(rx,1,rz);band.position.y=.012;
  const peak=new THREE.Mesh(new THREE.RingGeometry(.94,1.5,24,1,Math.PI*1.18,Math.PI*.64).rotateX(-Math.PI/2),shine);peak.scale.set(rx,1,rz);peak.rotation.x=.16;peak.position.y=-.004;for(const q of[crown,band,peak]){q.castShadow=true;const o=new THREE.Group();o.add(q);o.position.set(mx,top-.075,mz);cap.add(o)}
  cap.matrixAutoUpdate=false;g.add(cap);let t=1,n=0;
  // he looks around slowly, sometimes down
  solids.push([P(.25,-.25),P(.25,.25)],[P(.25,.25),P(-.25,.25)],[P(-.25,.25),P(-.25,-.25)],[P(-.25,-.25),P(.25,-.25)]);
  return(dt,cx,cy,out)=>{g.visible=out&&Math.hypot(cx-x,cy-y)<75;if(!g.visible)return;t+=dt;n+=dt;if(t<.05)return;m.look=.55*Math.sin(n*.31)+.2*Math.sin(n*.83);m.pitch=.06+.12*Math.max(0,Math.sin(n*.17));sq.update(t);t=0;cap.matrix.multiplyMatrices(m.W,m.M[H]).multiply(back)}}

// Fallen leaves: most are yellow, some brown. They lie everywhere in the lane, more at the kerbs of the drain and along the wall.
function leaves({scene,cam,near2},L){const n=5200,pts=[[0,-.5],[.2,-.2],[.23,.08],[0,.5],[-.23,.08],[-.2,-.2]],P=[],I=[];P.push(0,.0,0);for(const[x,y]of pts)P.push(x,.05+Math.abs(x)*.55,y);for(let k=1;k<=6;k++)I.push(0,k%6+1,k);
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));G.setIndex(I);
  const m=new THREE.InstancedMesh(G,new THREE.MeshStandardMaterial({roughness:.75,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-40}),n),o=new THREE.Object3D(),c=new THREE.Color(),T=['#e0b32a','#d9a21f','#e8c545','#c98f1d','#d8b53c','#b9a032','#a8742a','#7c5426'];
  // heaps, as the wind leaves them
  const H=Array.from({length:46},()=>[DRAIN.from+rnd()*L,[.3,DRAIN.in-.1,DRAIN.out+.1,DRAIN.out+1.9][rnd()*4|0],.5+rnd()*1.3]);
  for(let i=0;i<n;i++){let s,w;if(i%5<2){const h=H[i%46],a=rnd()*6.28,d=Math.pow(rnd(),.8)*h[2];s=h[0]+Math.cos(a)*d*1.7;w=h[1]+Math.sin(a)*d*.45}else if(i%5===2){s=DRAIN.from+rnd()*L;w=(i%2?DRAIN.in-.12:DRAIN.out+.12)+(rnd()-.5)*.5}else{s=DRAIN.from-3+rnd()*(L+4);w=.2+rnd()*9.6}
    w=Math.max(.18,Math.min(10,w));if(s>125&&w>8.1)w=8.1-rnd()*3;const p=W(s,w),z=.056+rnd()*.018,k=.1+rnd()*.075;o.position.set(p[0],z,-p[1]);o.rotation.set((rnd()-.5)*.35,rnd()*6.28,(rnd()-.5)*.35);o.scale.set(k,k*(.5+rnd()*.7),k);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(T[Math.pow(rnd(),1.35)*8|0]).multiplyScalar(.82+rnd()*.3))}
  m.computeBoundingSphere();m.receiveShadow=true;m.name='fallen leaves';scene.add(m);
  // farther than 60 m a leaf is smaller than a dot on the screen
  const A=m.instanceMatrix.array.slice(),C=m.instanceColor.array.slice(),R=60;let x=1e9,z=0;near2.push(()=>{const p=cam.position;if(Math.hypot(p.x-x,p.z-z)<4)return;x=p.x;z=p.z;let k=0;for(let i=0;i<n;i++)if(Math.hypot(A[i*16+12]-x,A[i*16+14]-z)<R+4){m.instanceMatrix.array.set(A.subarray(i*16,i*16+16),k*16);m.instanceColor.array.set(C.subarray(i*3,i*3+3),k*3);k++}
    m.count=k;m.visible=k>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true})}

// The sound of slow water in a covered drain: a soft low rush and many small bubbles. Worked out in code, 7 seconds that join up without a gap.
function flow(sr){const n=7*sr|0,f=sr*.6|0,N=new Float32Array(n+f),a=new Float32Array(n);let l1=0,l2=0,h=0;const k1=1-Math.exp(-6.283*750/sr),k2=1-Math.exp(-6.283*1100/sr),k3=1-Math.exp(-6.283*170/sr);
  for(let i=0;i<n+f;i++){l1+=(Math.random()*2-1-l1)*k1;l2+=(l1-l2)*k2;h+=(l2-h)*k3;N[i]=l2-h}for(let i=0;i<n;i++){const u=i<f?i/f:1,w=1+.22*Math.sin(i/n*6.283*3)+.16*Math.sin(i/n*6.283*8+1);a[i]=(N[i]*Math.sqrt(u)+(i<f?N[n+i]*Math.sqrt(1-u):0))*w}
  let e=0;for(const v of a)e+=v*v;let g=.05/Math.sqrt(e/n);for(let i=0;i<n;i++)a[i]*=g;
  // one bubble: a short tone that climbs a little while it fades
  for(let b=0;b<230;b++){const at=Math.random()*n|0,big=Math.random(),F=260+Math.pow(big,1.7)*1250,d=.012+.05*(1-big)*Math.random()+.008,up=.15+Math.random()*.9,v=.035+Math.pow(Math.random(),3)*.15,m=Math.min(n,d*6*sr|0);let p=0;for(let i=0;i<m;i++){const t=i/sr;p+=6.283*F*(1+up*t/(d*6))/sr;a[(at+i)%n]+=Math.sin(p)*v*Math.min(1,t/.002)*Math.exp(-t/d)}}
  let q=0;for(const v of a)q=Math.max(q,Math.abs(v));if(q>.88)for(let i=0;i<n;i++)a[i]*=.88/q;return a}

// Steel net over dark water in one flat sheet: for each dot the picture works out whether the eye meets a bar, or goes on down between the bars to the side wall or the water.
// The bars are measured over the size of the dot, so far away they melt into an even grey and do not flicker.
function grating(wide,plain=false){/* plain: dark steel with little rust and no frames, as at Gate 3 */const m=new THREE.MeshStandardMaterial({roughness:.72,metalness:0,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-18});
  m.userData.t={value:0};m.onBeforeCompile=s=>{s.uniforms.uNow=m.userData.t;s.uniforms.uU={value:new THREE.Vector2(wu[0],-wu[1])};s.uniforms.uN={value:new THREE.Vector2(wn[0],-wn[1])};
   s.vertexShader='attribute vec2 run;varying vec2 vR;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=run;vP=position;vP.y+=landRise((modelMatrix*vec4(position,1.)).xyz);');
   s.fragmentShader=`varying vec2 vR;varying vec3 vP;uniform vec2 uU,uN;uniform float uNow;
float bars(float x,float p,float w){float f=max(fwidth(x),1e-4),a=x-f*.5,b=x+f*.5;return clamp((floor(b/p)*w+min(mod(b,p),w)-floor(a/p)*w-min(mod(a,p),w))/f,0.,1.);}
float side0(float a,float b){return a>b?1.:0.;}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`
vec3 d=normalize(vP-cameraPosition);float dn=max(-d.y,.03),ds=dot(d.xz,uU)/dn,dv=dot(d.xz,uN)/dn;
float deep=.8,tw=dv>0.?(${wide.toFixed(3)}-vR.y)/max(dv,1e-3):vR.y/max(-dv,1e-3),t=min(deep,tw);vec2 q=vR+vec2(ds,dv)*t;
float side=step(tw,deep),k=t/deep,fl=uNow*.22,n1=nz(q*vec2(3.,7.)-vec2(fl*3.,0.)),n2=nz(q*11.-vec2(fl*side0(tw,deep)*11.,0.));
vec3 wall=mix(vec3(.17,.16,.135),vec3(.035,.04,.028),smoothstep(.25,.95,k+n1*.3))*(.7+.4*n2);
vec3 water=mix(vec3(.012,.016,.012),vec3(.055,.062,.035),smoothstep(.45,.8,n1))+vec3(.09,.11,.12)*pow(1.-dn,2.)*(.6+.4*n2);
// thick grey-green water, a skin of scum that drifts, and rubbish that floats with it
water+=vec3(.022,.03,.018)*smoothstep(.55,.75,nz(q*vec2(9.,26.)-vec2(fl*13.,0.)));
float sc=nz(q*vec2(1.3,3.)-vec2(fl*1.3,3.))*.65+nz(q*vec2(6.,9.)-vec2(fl*6.,0.))*.35;water=mix(water,vec3(.15,.155,.085)*(.75+.5*n2),smoothstep(.56,.68,sc));
vec2 lq=vec2(q.x-fl,q.y)/vec2(.7,.37),li=floor(lq),lf=fract(lq)-.5;float lr=h1(li+7.),la=h1(li+3.)*6.28;vec2 lp=mat2(cos(la),sin(la),-sin(la),cos(la))*(lf*vec2(.7,.37))*vec2(1.,1.9);
water=mix(water,(lr>.93?vec3(.42,.43,.4):lr>.87?vec3(.3,.06,.04):lr>.84?vec3(.09,.2,.26):lr>.62?vec3(.5,.36,.05):vec3(.2,.13,.04))*(.7+.4*n2),step(.5,lr)*step(length(lp),.075+.05*h1(li+1.)));
wall=mix(wall,vec3(.05,.075,.025),smoothstep(.5,.75,nz(q*vec2(4.,2.)+vec2(0.,k*5.)))*.7);
vec3 col=mix(water,wall,side);
float P=.04,wb=.0065,xt=min(.026*abs(ds),P-wb);
float top=max(bars(vR.x,P,wb),bars(vR.y,.1,.008)),lip=bars(vR.x+(ds>0.?xt:0.),P,wb+xt);
float row=${(wide/3).toFixed(4)},pn=floor(vR.x)+floor(vR.y/row)*17.,fr=max(max(bars(vR.x+.025,1.,.05),bars(vR.y+.035,row,.07)),1.-smoothstep(.035,.04,min(vR.y,${wide.toFixed(3)}-vR.y)));${plain?'':'top=max(top,fr);'}
float ru=nz(vR*vec2(5.,4.)+pn*7.)*.6+nz(vR*23.)*.4,old=${plain?'.3*':''}smoothstep(.47,.82,ru+(h1(vec2(pn,3.))-.5)*.35);
vec3 steel=mix(${plain?'vec3(.125,.12,.118)':'vec3(.30,.31,.31)'},vec3(.22,.105,.05),old)*(.8+.35*h1(vec2(pn,9.)));
diffuseColor.rgb=mix(mix(col,steel*.38,lip),steel,top);`)};
  m.customProgramCacheKey=()=>'grating'+wide+plain;return m}
