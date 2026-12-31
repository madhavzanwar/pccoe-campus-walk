// The big building on the left just inside Gate 3 (Girls hostel no. 2) stands on pillars: below it is a parking that is open on three sides.
// Also here: the row of cycles along the compound wall, on the left of Gate 3.
// The student told us about both. GUESS: the number of pillars, the rows, the closed end with the entrance and the canteen, all colours.
// s = metres from the gate end towards the entrance, d = metres in from the side that looks at the drain, h = height.
import * as THREE from 'three';
import {Batch,C,ccw,wall,edge} from './build.js';
import {LIST,BOUND,attach,attachMesh,toLevel} from './campus.js';
import {parkRow} from './vehicles.js';
const T=LIST.find(b=>b.id==='tower'),H=T.lift,[a,b]=edge(T.p,0),L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]],e1=edge(T.p,1),D=Math.hypot(e1[1][0]-e1[0][0],e1[1][1]-e1[0][1]);
const OPEN=22.6,FL=.085,EDGE=.42,P=(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d],at=(x,y)=>[(x-a[0])*u[0]+(y-a[1])*u[1],(x-a[0])*n[0]+(y-a[1])*n[1]];
const open=(x,y)=>{const[s,d]=at(x,y);return s>-1&&s<OPEN&&d>-1&&d<D+1};
const CAR=[2.6,5.3,8.9,11.6,14.3,18.2,20.8].map((s,i)=>[...P(s,12.9),Math.atan2(n[1],n[0])+(i%3?Math.PI:0)]);
// cycles along the wall: metres from the south corner of the campus
export const CYCLES=[[28.6,41],[43.2,56.5],[58.7,73.5],[75.6,90.5]];
export async function build(ctx){const{scene,solids,M,sign}=ctx,B=new Batch(),A=Math.atan2(u[1],u[0]),out=new THREE.Group();scene.add(out);
  const poly=(s0,s1,d0,d1)=>ccw([P(s0,d0),P(s1,d0),P(s1,d1),P(s0,d1)]),rect=(s,d,r)=>{const q=[P(s-r,d-r),P(s+r,d-r),P(s+r,d+r),P(s-r,d+r)];q.forEach((p,i)=>solids.push([p,q[(i+1)%4]]))},box=(s,d,h,l,w,k,c,low=false)=>B.box(...P(s,d),h,u,l,w,k,c,low);
  // floor and ceiling
  B.flat(poly(.05,OPEN,.05,D-.05),FL,'#a3a29b');{const k=B.p.length;B.flat(poly(0,OPEN,0,D),H,'#e6e3d9',[],true);toLevel(B.p,k,T.y)}/* what hangs or stands higher than a person is level with the building, the floor follows the ground */
  // the closed end: stairs, lift and the canteen of the hostel
  const q=[P(OPEN,0),P(L,0),P(L,D),P(OPEN,D)],G=new Batch(true),N=new Batch(true),offs=[B,G,N].map(b=>attach(b,true));q.forEach((p,i)=>{const r=q[(i+1)%4];wall({B,G,N},p,r,{floors:1,fh:H,c:C.cream,bay:3.4,ww:1.5,sill:1.1,wh:1.3,ac:0,blank:i===3});solids.push([p,r])});for(const f of offs)f();attach(B);out.add(G.mesh(M.glass,false),N.mesh(M.lit,false));
  // pillars and beams
  const SS=[EDGE,5.9,11.4,16.9,OPEN-.2],DD=[EDGE,5.35,10.65,D-EDGE];
  for(const s of SS)box(s,D/2,H-.42,.3,D-.1,.42,'#dcd8cc',true);for(const d of DD)box(OPEN/2,d,H-.42,OPEN,.3,.42,'#dcd8cc',true);
  for(const d of[0,D])box(OPEN/2,d,H-.5,OPEN+.2,.16,.62,'#f6c662',true);box(0,D/2,H-.5,.16,D+.2,.62,'#f6c662',true);
  SS.slice(0,4).forEach((s,i)=>DD.forEach((d,j)=>{const outer=!i||!j||j===3,r=.27;box(s,d,FL,2*r,2*r,H-FL,outer?'#f6c662':'#efece3');for(let k=0;k<4;k++)box(s,d,.1+k*.22,2*r+.02,2*r+.02,.11,'#1c1c1c');for(let k=0;k<4;k++)box(s,d,.21+k*.22,2*r+.02,2*r+.02,.11,'#e2b01f');rect(s,d,r)}));
  // painted lines, one bay for every scooter and car
  const paint=(s0,s1,d0,d1,c='#e9e7dd')=>B.flat(poly(s0,s1,d0,d1),FL+.012,c);
  const ROWS=[[1.5,-1],[4.3,1],[6.4,-1]];for(const[d,f]of ROWS){paint(1.2,OPEN-.8,d+f*.98-.035,d+f*.98+.035,'#dcae32');for(let s=1.2;s<OPEN-.7;s+=1.56)paint(s-.03,s+.03,d-.95,d+.95,'#dcae32')}
  for(const s of[1.25,3.95,6.65,7.55,10.25,12.95,15.65,16.85,19.5,22.1])paint(s-.05,s+.05,10.8,D-.6);
  const arrow=(s,d,f)=>{paint(...[s-.9,s+.2].sort((x,y)=>x-y),d-.07,d+.07);B.flat(ccw([P(s+f*.55+(f<0?-.7:.2),d-.28),P(s+f*.55+(f<0?-.7:.2),d+.28),P(s+f*1.25+(f<0?-.7:.2),d)]),FL+.012,'#e9e7dd')};for(const s of[4,11,18])arrow(s,8.9,1);
  // tube lights under the ceiling
  const lamp=new THREE.MeshBasicMaterial({color:'#fffbe9'}),tubes=new Batch();attach(tubes,true);for(const s of[3.2,8.7,14.2,19.7])for(const d of[2.9,8.7,13.3]){box(s,d,H-.1,.1,1.3,.08,'#cfd3d3',true);const p=P(s,d);tubes.box(...p,H-.14,n,1.2,.045,.045,'#ffffff',true)}const tm=tubes.mesh(lamp,false);out.add(tm);
  out.add(B.mesh(M.paint));
  // boards: towards the gate, towards the drain
  const board=(s,d,h,w,k,o,nn)=>{const m=sign('',w,k,o),p=P(s,d);m.position.set(p[0]+nn[0]*.12,h,-(p[1]+nn[1]*.12));m.rotation.y=Math.atan2(nn[0],-nn[1]);out.add(attachMesh(m))},back=[-u[0],-u[1]],side=[-n[0],-n[1]],blue={bg:'#174f7c',ink:'#ffffff'};
  board(0,D/2,H-.19,4.2,.56,{...blue,lines:['P   PARKING']},back);board(8.6,0,H-.19,4.2,.56,{...blue,lines:['P   PARKING']},side);
  board(OPEN-.08,2.6,1.9,2.2,.7,{bg:'#f2c61d',ink:'#1a1a1a',lines:['GO SLOW','Lock your vehicle']},back);
  // two wheelers: three rows
  let seed=5;const put=(from,to,gap,face,kinds,skip,h=FL)=>{const r=parkRow(scene,{from,to,gap,face,kinds,skip,seed:seed+=7,h});solids.push(...r.walls)};
  for(const[d,f]of ROWS)for(const[s0,s1]of[[1.35,5.1],[6.75,10.6],[12.25,16.1],[17.75,21.5]])put(P(s0,d),P(s1,d),.76,Math.atan2(n[1]*-f,n[0]*-f),{scooter:7,motorbike:4},.1);
  for(const c of CAR)ctx.fleet.cars([c]);for(const c of CAR){const v=[Math.cos(c[2]),Math.sin(c[2])],w=[-v[1],v[0]],k=[[1.9,.7],[-1.9,.7],[-1.9,-.7],[1.9,-.7]].map(([x,y])=>[c[0]+v[0]*x+w[0]*y,c[1]+v[1]*x+w[1]*y]);k.forEach((p,i)=>solids.push([p,k[(i+1)%4]]))}
  // cycles only, along the wall
  const i0=BOUND.findIndex(p=>Math.abs(p[0]-43.3)<.1&&Math.abs(p[1]+211.8)<.1),c0=BOUND[i0],c1=BOUND.find(p=>Math.abs(p[0]+38.2)<.1&&Math.abs(p[1]+153.6)<.1),cl=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]),cu=[(c1[0]-c0[0])/cl,(c1[1]-c0[1])/cl],cn=[cu[1],-cu[0]],K=(s,o)=>[c0[0]+cu[0]*s+cn[0]*o,c0[1]+cu[1]*s+cn[1]*o],R=new Batch();
  for(const[s0,s1]of CYCLES){put(K(s0,1.15),K(s1,1.15),.58,Math.atan2(-cn[1],-cn[0]),{bicycle:1},.08,.05);
    // low steel stand that holds the front wheels
    for(const h of[.2,.42])R.box(...K((s0+s1)/2,.42),h,cu,s1-s0+.6,.03,.03,'#7f888d',true);for(let s=s0-.29;s<=s1+.3;s+=.58)R.box(...K(s,.42),.04,cu,.025,.03,.4,'#7f888d');R.box(...K((s0+s1)/2,2.12),.035,cu,s1-s0+.6,.07,.012,'#dcae32')}
  scene.add(R.mesh(M.paint));{const m=sign('',2.4,.6,{bg:'#1f7a4a',ink:'#ffffff',lines:['CYCLES ONLY','No scooters, no cars']}),p=K(42.1,.12);m.position.set(p[0],1.75,-p[1]);m.rotation.y=Math.atan2(cn[0],-cn[1]);scene.add(m)}
  // walking, riding and flying below the building
  const t=ctx.blocks.find(k=>k.p===T.p);t.under=(x,y,h)=>h<H-.4&&open(x,y);t.air=t.under;ctx.roofs.push(open);
  let was=-1;return{always:true,c:P(OPEN/2,D/2),test:{P,open,K,D,L,OPEN},update(){const k=ctx.time();if(k!==was){was=k;lamp.color.set(['#e9e6da','#fff6dc','#fffbea','#f4f1e4'][k])}}}}
