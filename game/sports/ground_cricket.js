// College tennis ball cricket in the middle of the wide ground: run up, straight arm bowling, one bounce, real bat contact, fielding, catches, runs.
import * as THREE from 'three';
import {Players,V,G,turn,clamp,ease} from './ground_people.js';
import {person,setup,place,perform,drive,jump,spread,Ball,Y0,stopAct} from './ground_move.js';
export const PC=[80.8,105.2],PA=-.14;
const c0=Math.cos(PA),s0=Math.sin(PA);
// pitch places: s along the pitch (+ = batting end, east), t to the north (off side of a right hand batter)
export const px=(s,t)=>PC[0]+c0*s-s0*t,py=(s,t)=>PC[1]+s0*s+c0*t,P=(s,t,h)=>V(px(s,t),Y0+h,-py(s,t)),toS=(x,y)=>(x-PC[0])*c0+(y-PC[1])*s0,toT=(x,y)=>-(x-PC[0])*s0+(y-PC[1])*c0;
const R=Math.random,rr=(a,b)=>a+R()*(b-a),BR=.033,ST=10.06,both=(f,g={})=>({R:f(-1),L:f(1),...g}),EAST=98.6;
const EASY={w:.3,s:.05,d:.015,open:.22,lean:.03,knee:.2,arms:null},SET={w:.62,s:.05,d:.2,open:.28,lean:.62,knee:.34,arms:{R:{o:[.02,-.5,.18],pole:[-.9,-.2,-.3]},L:{o:[-.02,-.5,.18],pole:[.9,-.2,-.3]}}},ALERT={w:.56,s:.1,d:.17,open:.26,lean:.42,knee:.34,arms:{R:{o:[.04,-.42,.32]},L:{o:[-.04,-.42,.32]}}},SQUAT={w:.52,s:.02,d:.43,open:.42,lean:.55,knee:.75,arms:{R:{o:[.1,-.46,.3],pole:[-.9,-.4,0]},L:{o:[-.1,-.46,.3],pole:[.9,-.4,0]}}},HALF={w:.54,s:.02,d:.2,open:.3,lean:.45,knee:.45,arms:{R:{o:[.09,-.36,.36],pole:[-.9,-.4,0]},L:{o:[-.09,-.36,.36],pole:[.9,-.4,0]}}},CARRY={...EASY,arms:{R:{o:[-.06,-.5,.1]}}};
// the bat: origin at the top hand, +Y toward the toe, +Z out of the flat face
export function batMesh(){const p=[],c=[],ix=[],K=new THREE.Color(),ring=(y,pts,col)=>{const k=p.length/3;K.set(col);for(const[x,z]of pts){p.push(x,y,z);c.push(K.r,K.g,K.b)}return k},N=16,join=(a,b)=>{for(let i=0;i<N;i++){const j=(i+1)%N;ix.push(a+i,b+j,b+i,a+i,a+j,b+j)}},oval=(rx,rz)=>Array.from({length:N},(_,i)=>{const a=i/N*6.2832;return[Math.cos(a)*rx,Math.sin(a)*rz]});
  const blade=(w,e,sp)=>Array.from({length:N},(_,i)=>{const a=i/N*6.2832,x=Math.cos(a),z=Math.sin(a),X=Math.sign(x)*Math.pow(Math.abs(x),.35)*w/2;return z>0?[X,Math.pow(z,.35)*.012]:[X,-(e*Math.pow(-z,.4)+(sp-e)*Math.max(0,1-Math.abs(X)/(w/2)))]});
  let q=ring(-.075,oval(.004,.004),'#1f57a8');const add=(y,pts,col)=>{const n=ring(y,pts,col);join(q,n);q=n};add(-.072,oval(.019,.02),'#1f57a8');for(let i=0;i<=13;i++)add(-.06+i*.022,oval(i%2?.0165:.0185,i%2?.0175:.0195),i%2?'#17427f':'#1f57a8');add(.228,oval(.0155,.0165),'#ece3c9');add(.24,oval(.018,.018),'#e6cd98');add(.262,blade(.07,.014,.03),'#e2c58c');add(.29,blade(.106,.017,.036),'#e2c58c');add(.45,blade(.108,.021,.045),'#dfc187');add(.64,blade(.108,.028,.058),'#dbbb80');add(.76,blade(.108,.024,.046),'#d8b77b');add(.8,blade(.102,.016,.026),'#cfab6e');add(.812,blade(.08,.008,.012),'#b99257');add(.813,oval(.001,.001),'#b99257');
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}));m.castShadow=true;m.matrixAutoUpdate=false;m.frustumCulled=false;return m}
const EZ={in:x=>x*x,out:x=>1-(1-x)*(1-x),io:ease,lin:x=>x};
// where each foot is during one round of the walking and running pictures (body space), used to pin a foot while it stands on the ground
const NL=48,LV=V(),legTable=(kit,sq,a)=>kit.legs||=(()=>{const o={};for(const c of['walk','jog','fast']){const q={R:[],L:[],min:9};for(let i=0;i<NL;i++){sq.clip(a,c,i/NL*kit.d.clips[c][2],a.M,1);for(const s of['R','L']){const k=kit.b[s+' Foot'];LV.copy(kit.J[k]).applyMatrix4(a.M[k]);q[s].push([LV.x,LV.y,LV.z]);q.min=Math.min(q.min,LV.y)}}o[c]=q}sq.clip(a,'idle',0,a.M,1);const J=n=>V().copy(kit.J[kit.b[n]]).applyMatrix4(a.M[kit.b[n]]),h=J('R Thigh'),k=J('R Calf');o.hip=h.y;o.side=Math.abs(h.x);o.len=h.distanceTo(k)+k.distanceTo(J('R Foot'));return o})();
const footAt=(L,s,u,k,o)=>{const x=((u%1)+1)%1*NL,i=x|0,A=L[s][i],B=L[s][(i+1)%NL],f=x-i;for(let c=0;c<3;c++)o[c]+=(A[c]+(B[c]-A[c])*f)*k;o[3]+=L.min*k};
const F4=[0,0,0,0];
// running and walking feet: the foot that is down stays exactly where it came down
const pinFeet=(a,dt)=>{const K=a.pin||={R:{on:0,x:0,z:0,ox:0,oz:0},L:{on:0,x:0,z:0,ox:0,oz:0}};if(a.loco<1||a.air){K.R.on=K.L.on=0;K.R.ox=K.R.oz=K.L.ox=K.L.oz=0;a.RF.free=a.LF.free=false;return}
  const C=a.kit.d.clips,c=Math.cos(a.f),n=Math.sin(a.f);for(const s of['R','L']){F4.fill(0);footAt(a.legs[a.clip],s,a.t/C[a.clip][2],1-a.mix,F4);if(a.mix>.003)footAt(a.legs[a.clip2],s,a.t2/C[a.clip2][2],a.mix,F4);const x=a.x+(c*F4[2]-n*F4[0])*a.s,z=-(a.y+(n*F4[2]+c*F4[0])*a.s),q=K[s],down=F4[1]-F4[3]<.03;
    if(down){if(!q.on){q.on=1;q.x=x+q.ox;q.z=z+q.oz}let ox=q.x-x,oz=q.z-z;const l=Math.hypot(ox,oz),m=.17;if(l>m){ox*=m/l;oz*=m/l;q.x=x+ox;q.z=z+oz}q.ox=ox;q.oz=oz}else{q.on=0;const e=Math.exp(-dt*11);q.ox*=e;q.oz*=e}
    const f=a[s+'F'],w=.34;f.w=w;f.free=true;f.p.set(x+q.ox/w,a.h+F4[1]*a.s,z+q.oz/w)}};
// the hips sink when a planted foot is far from the body, so a leg never has to pull its foot along
const sink=a=>{if(a.loco>=1||a.air)return;const L=a.legs,c=Math.cos(a.f),n=Math.sin(a.f);let m=0;for(const s of['R','L']){const f=a[s+'F'];if(f.sw)continue;const o=(s==='R'?-1:1)*L.side*a.s,z=(a.hz||0)*a.s,r=Math.hypot(f.p.x-(a.x+c*z-n*o),-f.p.z-(a.y+n*z+c*o)),l=L.len*a.s*.995,y=f.p.y-a.h;m=Math.max(m,L.hip*a.s-y-Math.sqrt(Math.max(.05,l*l-r*r)))}a.crouch=Math.max(a.crouch,Math.min(.5,m)*(1-ease(a.loco)))};
// standing, walking and running are mixed together (three pictures, not two), so arms and legs do not jump when a run ends
class Crew extends Players{clip(a,name,t,M,w){if(w<1&&a.lc&&a.loco>0&&a.loco<1){const[A,B,m]=a.lc,L=ease(a.loco),C=a.kit.d.clips,b=Math.min(.999,L*m),p=n=>(a.ph+a.pho[n])*C[n][2];super.clip(a,A,p(A),M,Math.min(.9999,Math.max(0,1-(1-L)/(1-b))));if(b>.002)super.clip(a,B,p(B),M,b)}else super.clip(a,name,t,M,w)}}
export function cricket(ctx,group,sounds){
  const cols=['#e9e7df','#2d6b4f','#c9552b','#33506f','#8a2f3a','#e0b63a','#5a6b3c','#d7d9dc','#23415e','#7a5a9c','#c43b36','#3b7d8c'],sh=['#2a2d33','#3c4048','#1d2436','#4a4136','#2b3340','#565b60'];
  const mk=(k,i,o={})=>person({k,shirt:cols[i%12],shorts:sh[(i*5+1)%6],tone:rr(.45,.9),s:rr(.97,1.05),...o});
  const bowler=mk(0,0),keeper=mk(2,1),ump=mk(4,7,{shirt:'#ece9df',shorts:'#22252b'}),field=[[-1,11.4,3],[-13,7.6,4],[-13.4,-7.4,1],[-1,-11,0],[9.6,12.2,2],[10.5,-11.4,4]].map(([s,t,k],i)=>{const a=mk(k,i+2);a.pos=[s,t];return a}),bats=[mk(3,8),mk(4,10),mk(3,3)];
  bowler.pos=[-18.4,.95];keeper.pos=[14.4,.25];const men=[bowler,keeper,...field],all=[...men,...bats,ump],sq=new Crew(ctx.PP,men,{open:true}),sb=new Crew(ctx.PP,[...bats,ump]);group.add(sq.g,sb.g);
  const go=(a,s,t,o={})=>{a.go={x:px(s,t),y:py(s,t),v:3,...o}},aim=(a,s,t)=>Math.atan2(py(s,t)-a.y,px(s,t)-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  for(const a of men){a.x=px(...a.pos);a.y=py(...a.pos);a.f=aim(a,9,0);a.st=EASY}ump.x=px(-12.4,-.75);ump.y=py(-12.4,-.75);ump.f=PA;ump.st={...EASY,arms:{R:{o:[.14,-.42,.2]},L:{o:[-.14,-.42,.2]}}};
  let on=bats[0],off=bats[1],wait3=bats[2];const seat=[14.8,13.6];on.x=px(9,-.62);on.y=py(9,-.62);on.f=PA+Math.PI/2;off.x=px(-9.3,-1.5);off.y=py(-9.3,-1.5);off.f=PA;wait3.x=px(...seat);wait3.y=py(...seat);wait3.f=aim(wait3,2,0);for(const a of bats)a.st=CARRY;setup(sq);setup(sb);for(const a of all)a.legs=legTable(a.kit,sq,a);
  for(const a of bats){const m=batMesh();group.add(m);a.bat={m,two:false,k:0,g:V(),d:V(0,-1,0),n:V(0,0,1),lg:V(),ld:V(0,-1,0),ln:V(0,0,1),keys:null}}
  const ball=new THREE.Mesh(new THREE.SphereGeometry(BR,18,12),new THREE.MeshStandardMaterial({color:'#c9df3c',roughness:.95,emissive:'#4a5510',emissiveIntensity:.35}));ball.castShadow=true;group.add(ball);const bp=V(),vel=V(),B=new Ball(),tv=V(),tw=V(),m4=new THREE.Matrix4();
  let now=0,mode='held',holder=bowler,tasks=[],posts=[],phase='idle',score=0,wk=0,balls=0,chaser=null;const log=[],stat={balls:0,hits:0,out:{},wk:{},hand:{},far:0};
  const later=(t,f)=>{let i=tasks.length;while(i&&tasks[i-1][0]>t)i--;tasks.splice(i,0,[t,f])},after=(t,f)=>{let i=posts.length;while(i&&posts[i-1][0]>t)i--;posts.splice(i,0,[t,f])},wait=(c,f,max)=>{const e=now+max,k=()=>{c()||now>e?f():later(now+.08,k)};k()},show=()=>api.onScore?.(score,wk,balls);
  // loose stumps at the batting end
  const wood=new THREE.MeshStandardMaterial({color:'#d9b26a',roughness:.6}),fallAx=V(-s0,0,-c0),acrossQ=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),fallAx),stp=[-.114,0,.114].map(t=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.71,12),wood);m.position.y=.355;m.castShadow=true;g.add(m);g.position.copy(P(ST,t,0));group.add(g);return{g,a:0,v:0}}),bail=[-.057,.057].map(t=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.11,8),wood);m.castShadow=true;group.add(m);return{m,t,v:null}});
  const setStumps=()=>{for(const q of stp){q.a=q.v=0;q.g.rotation.set(0,0,0)}for(const b of bail){b.v=null;b.m.position.copy(P(ST,b.t,.722));b.m.quaternion.copy(acrossQ)}};setStumps();
  const down=d=>{const o=R()*3|0;stp.forEach((q,i)=>q.v=[1.5,3.2,.7][(i+o)%3]);for(const b of bail)b.v=V(d.x*rr(1,2.4)+rr(-.8,.8),rr(1.8,3.2),d.z*rr(1,2.4)+rr(-.8,.8))};
  // ---------- bat
  const loc=(a,v,o)=>{const c=Math.cos(a.f),s=Math.sin(a.f);return o.set(a.x+c*v[2]-s*v[0],a.h+v[1],-(a.y+s*v[2]+c*v[0]))},dirL=(a,v,o)=>{const c=Math.cos(a.f),s=Math.sin(a.f);return o.set(c*v[2]-s*v[0],v[1],-(s*v[2]+c*v[0])).normalize()};
  const TAP={g:[.02,.83,.36],d:[-.3,-.95,.06],n:[1,-.2,.12]},LIFT={g:[-.2,1.0,.33],d:[-.72,.66,.16],n:[.66,.72,.1]};
  const swingBat=(a,keys)=>{const b=a.bat;b.from={g:b.g.clone(),d:b.d.clone(),n:b.n.clone()};b.t0=now;b.keys=keys};
  const g1=V(),d1=V(),n1=V(),g2=V(),d2=V(),n2=V(),X=V(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
  const bq=new THREE.Quaternion(),bq2=new THREE.Quaternion(),one=V(1,1,1),bm=new THREE.Matrix4(),bv=V(),toLoc=(a,w,o)=>{const c=Math.cos(a.f),s=Math.sin(a.f),x=w.x,z=-w.z;return o.set(-s*x+c*z,w.y,c*x+s*z)};
  const both2=(a,v)=>{const b=a.bat;if(b.two===v)return;b.two=v;b.keys=null;if(!v){toLoc(a,bv.set(b.g.x-a.x,b.g.y-a.h,b.g.z+a.y),b.lg);toLoc(a,b.d,b.ld);toLoc(a,b.n,b.ln)}};
  const poseBat=a=>{const b=a.bat,e=ease(b.k);if(e<1){a.hand('R',b.m.matrix);if(e<=0){const E=b.m.matrix.elements;b.g.set(E[12],E[13],E[14]);b.d.set(E[4],E[5],E[6]);b.n.set(E[8],E[9],E[10]);return}}
    bm.makeBasis(X.crossVectors(b.d,b.n).normalize(),b.d,b.n).setPosition(b.g);if(e>=1){b.m.matrix.copy(bm);return}
    b.m.matrix.decompose(tv,bq,tw);bm.decompose(bv,bq2,tw);b.m.matrix.compose(tv.lerp(bv,e),bq.slerp(bq2,e),one)};
  const moveBat=(a,dt)=>{const b=a.bat;b.k=clamp(b.k+(b.two?dt/.4:-dt/.35));if(!b.two&&b.k<=0)return;if(!b.two){loc(a,[b.lg.x,b.lg.y,b.lg.z],b.g);dirL(a,[b.ld.x,b.ld.y,b.ld.z],b.d);dirL(a,[b.ln.x,b.ln.y,b.ln.z],b.n)}else steer(a,b,b.keys,dt);
    // both hands on the handle, the left one on top; they come and go softly
    const e=ease(b.k);for(const[s,o]of[['L',0],['R',.125]]){a.hand(s,m4);const T=a[s],w0=T&&T.w||0,W=1-(1-w0)*(1-e),sg=s==='R'?-1:1,pole=V(sg*.75,-.5,-.1);if(e<1)pole.lerp(T?.pole||tv.set(sg*.55,-.75,-.35),1-e);const p=V().copy(b.g).addScaledVector(b.d,o).add(a.joint(s+' Hand',tw)).sub(tv.setFromMatrixPosition(m4));a[s]={p,o:e<1&&T?.o?V().copy(T.o):null,w:W,k:e/W,aim:b.d.clone(),face:null,pole,aw:e/W}}};
  const steer=(a,b,K,dt)=>{const val=(q,g,d,n)=>{if(q.gw)g.copy(q.gw);else loc(a,q.g,g);if(q.dw)d.copy(q.dw);else dirL(a,q.d,d);if(q.nw)n.copy(q.nw);else dirL(a,q.n,n)};
    if(K){let i=0;while(i<K.length&&K[i][0]<=now)i++;const q=K[Math.min(i,K.length-1)];val(q[1],g2,d2,n2);let k=1;if(i<K.length){if(i)val(K[i-1][1],g1,d1,n1);else{g1.copy(b.from.g);d1.copy(b.from.d);n1.copy(b.from.n)}const t0=i?K[i-1][0]:b.t0;k=(EZ[q[2]]||ease)(clamp((now-t0)/Math.max(.001,q[0]-t0)))}else{g1.copy(g2);d1.copy(d2);n1.copy(n2)}
      b.g.lerpVectors(g1,g2,k);q1.setFromUnitVectors(d1,d2);q2.identity().slerp(q1,k);b.d.copy(d1).applyQuaternion(q2);n1.applyQuaternion(q2);n1.lerp(n2,k)}
    else{const tp=Math.max(0,Math.sin(now*4.2+a.seed))**3*.07,e=Math.min(1,dt*9);loc(a,[TAP.g[0],TAP.g[1]+tp*.35,TAP.g[2]],g2);dirL(a,[TAP.d[0]-tp*2.2,TAP.d[1]+tp,TAP.d[2]],d2);dirL(a,TAP.n,n1);b.g.lerp(g2,e);b.d.lerp(d2,e);n1.lerpVectors(b.n,n1.clone(),e)}
    b.d.normalize();b.n.copy(n1).addScaledVector(b.d,-n1.dot(b.d)).normalize();
    // the handle stays where both arms can hold it
    for(let i=0;i<3;i++)for(const[s,o]of[['L',0],['R',.125]]){const h=a.joint(s+' UpperArm',tw),q=tv.copy(b.g).addScaledVector(b.d,o).sub(h),l=q.length();if(l>.635)b.g.addScaledVector(q,-(l-.635)/l)}};
  // ---------- ball
  const inHand=(a,s,o)=>{a.hand(s,m4);return o.setFromMatrixPosition(m4)};
  const integrate=(p,v,dt,taps,t)=>{v.y-=G*dt;v.multiplyScalar(1-.022*v.length()*dt);p.addScaledVector(v,dt);const f=Y0+BR;if(p.y<f){p.y=f;if(v.y<-.7){v.y*=-.58;v.x*=.86;v.z*=.86;if(v.y>1)taps.push(t)}else{v.y=0;const l=Math.hypot(v.x,v.z);if(l>.01){const q=Math.max(0,l-2.4*dt-l*.26*dt)/l;v.x*=q;v.z*=q}}}
    // side nets
    const x=p.x,y=-p.z;if(x>99.6&&v.x>0){v.x*=-.25;v.z*=.5;p.x=99.6}const w=66-(y-84.2)*.3315;if(x<w&&v.x<0){v.x*=-.25;v.z*=.5;p.x=w}};
  // a loose ball follows one path that is worked out when it starts, so fielders can go to where it will really be
  const NP=1080,PH=1/120,pts=new Float32Array(NP*3);let pt0=0,pn=1,taps=[];const wp=V(),wv=V();
  const loose=(C,v,t)=>{wp.copy(C);wv.copy(v);pt0=t;taps=[];pn=0;for(let i=0;i<NP;i++){pts[i*3]=wp.x;pts[i*3+1]=wp.y;pts[i*3+2]=wp.z;pn=i+1;if(i>9&&wv.y===0&&Math.hypot(wv.x,wv.z)<.012)break;integrate(wp,wv,PH,taps,t+i*PH)}mode='free';holder=null};
  const along=(t,o)=>{const x=clamp((t-pt0)/PH,0,pn-1),i=Math.min(x|0,pn-1),j=Math.min(i+1,pn-1),f=x-i;return o.set(pts[i*3]+(pts[j*3]-pts[i*3])*f,pts[i*3+1]+(pts[j*3+1]-pts[i*3+1])*f,pts[i*3+2]+(pts[j*3+2]-pts[i*3+2])*f)},u1=V(),speedAt=(t,o)=>along(t+.02,o).sub(along(t-.02,u1)).multiplyScalar(25);
  // free way from C toward d before the other games or the nets
  const room=(C,d)=>{let l=1;for(;l<40;l+=.5){const x=C.x+d.x*l,y=-(C.z+d.z*l);if(x<67-(y-84.2)*.3315||x>EAST||y<90.5||y>121)break}return l};
  // the ball in the hands: starts where it was caught, settles in the right hand
  let hold={t0:-9,off:V(),two:false},gazeTo=null;const h1=V(),h2=V();
  const inHands=(a,o)=>{inHand(a,'R',o);if(hold.two){const k=1-ease((now-hold.t0-.12)/.22);if(k>0)o.lerp(inHand(a,'L',h2),.5*k)}return o};
  const take=(a,C,two,kind)=>{mode='held';holder=a;hold.t0=now;hold.two=two;hold.off.copy(C).sub(inHands(a,h1));const e=hold.off.length(),z=stat.hand[kind]||=[0,0,0];z[0]++;z[1]+=e;z[2]=Math.max(z[2],e)};
  // wrist place that puts the closed or open palm at C
  const palm=(a,s,C,d=0)=>{const o=V();return()=>{const l=s==='R'?-d:d;a.hand(s,m4);o.setFromMatrixPosition(m4).negate().add(a.joint(s+' Hand',h2)).add(C);o.x-=Math.sin(a.f)*l;o.z-=Math.cos(a.f)*l;return o}};
  const LOW={...ALERT,w:.42,s:.34,d:.05};
  // how the body bends to take a ball at height h
  const bend=h=>{const q=clamp((1.2-h)/1.17);return{lean:.05+1.17*q,crouch:.03+.53*q,hp:.44*q*q*q,hz:-.08*q,far:.41}};
  // first moment when this person can stand by the ball; the place, the way to face
  const mp=V(),mv=V();
  const meet=(a,react,keep)=>{const lim=a===keeper?4.4:5.3,x0=a.x+a.vx*.15,y0=a.y+a.vy*.15;for(let t=Math.max(now,pt0)+.36;;t+=.06){const last=t-pt0>(pn-1)*PH;along(t,mp);if(mp.y>Y0+1.7&&!last)continue;speedAt(t,mv);let f=keep;if(f==null){let cx=mp.x-a.x,cy=-mp.z-a.y;const l=Math.hypot(cx,cy)||1,v=Math.hypot(mv.x,mv.z);cx/=l;cy/=l;if(v>1.2){const bx=-mv.x/v,by=mv.z/v,k=cx*bx+cy*by;if(k>-.2){cx+=bx*.9;cy+=by*.9}}f=Math.atan2(cy,cx)}
      const r=bend(mp.y-Y0).far,x=mp.x-Math.cos(f)*r,y=-mp.z-Math.sin(f)*r,d=Math.hypot(x-x0,y-y0),need=.34+react+d/lim+(d>.6?.26:0);if(need<=t-now||last&&t-now>need||t-now>14)return{t,p:mp.clone(),x,y,f,d}}};
  // bend, reach and take the ball that will be at C at time t
  const collect=(a,C,t,f,kind,then,o={})=>{const b=bend(C.y-Y0),two=o.two??(C.y>Y0+.2),x=C.x-Math.cos(f)*b.far,y=-C.z-Math.sin(f)*b.far;a.solo=true;a.lockF=a.noLoco=false;a.go={x,y,v:Math.max(1.6,Math.hypot(x-a.x,y-a.y)/Math.max(.1,t-now-.12)),face:f};a.acc=8;const up=kind==='pickup'?[.02,-.3,.34]:[.08,-.26,.34],K={R:[[t-.03,{p:palm(a,'R',C,two?.045:0)}],[t+.05,{p:palm(a,'R',C,two?.045:0)}],[t+.42,{o:up}]],lean:[[t-.08,b.lean],[t+.06,b.lean],[t+.5,.1]],crouch:[[t-.08,b.crouch],[t+.06,b.crouch],[t+.45,.04]],hp:[[t-.08,b.hp],[t+.06,b.hp],[t+.45,0]],hz:[[t-.08,b.hz],[t+.06,b.hz],[t+.45,0]]};if(C.y<Y0+.6)a.st=LOW;
    if(two)K.L=[[t-.03,{p:palm(a,'L',C,.045)}],[t+.05,{p:palm(a,'L',C,.045)}],[t+.42,{o:[-up[0],up[1],up[2]]}]];else{K.L=[[t-.05,{o:[.12,-.4,-.05]}],[t+.45,{o:[.03,-.46,.16]}]];K.twist=[[t-.08,.22],[t+.06,.22],[t+.5,0]]}
    perform(a,now,K);after(t,()=>{take(a,C,two,kind);a.solo=false;if(a.st===LOW)a.st=EASY;then()})};
  const goHome=(a,v)=>{const x=px(...a.pos)+rr(-.5,.5),y=py(...a.pos)+rr(-.5,.5),d=Math.hypot(x-a.x,y-a.y);a.go={x,y,v:v||(d>8?2.4:rr(1.25,1.8)),walk:true,face:Math.atan2(py(9,0)-y,px(9,0)-x)};a.st=EASY},homeAll=()=>{for(const a of[keeper,...field]){if(a===chaser)continue;const n=balls;later(now+rr(0,1.3),()=>{if(phase==='mark'&&balls===n)goHome(a)})}};
  // small life between balls: clap, hands on hips, arm stretch, "come on"
  const fidget=a=>{if(a.act||a.solo||a.sp>.6&&a.sp<1)return;const k=R()*4|0,t=now;if(k===0){const q=n=>both(s=>[[t+.35,{o:[-s*.17,-.22,.36]}],...Array.from({length:n},(_,i)=>[t+.35+(i+1)*.17,{o:[-s*(i%2?.17:.08),-.22,.37]}]),[t+.9+n*.17,{o:[s*.04,-.5,.1]}]]);perform(a,now,q(4+(R()*3|0)*2))}else if(k===1)perform(a,now,both(s=>[[t+.6,{o:[s*.1,-.36,-.02],pole:[s,-.1,-.4]}],[t+2.6,{o:[s*.1,-.36,-.02],pole:[s,-.1,-.4]}],[t+3.2,{o:[s*.04,-.5,.1]}]]));else if(k===2)perform(a,now,{R:[[t+.4,{o:[-.12,.38,.2]}],[t+.75,{o:[.06,.4,.24]}],[t+1.1,{o:[-.12,.38,.2]}],[t+1.7,{o:[-.04,-.5,.1]}]]});else perform(a,now,{lean:[[t+.7,.55],[t+1.3,.6],[t+2,.03]],R:[[t+.7,{o:[.03,-.5,.2]}],[t+1.4,{o:[.05,-.52,.22]}],[t+2.1,{o:[-.04,-.5,.1]}]]})};
  // hands on the head: a near miss
  const ouch=(a,w=0)=>later(now+w,()=>{if(!a.act&&holder!==a)perform(a,now,{...both(s=>[[now+.3,{o:[-s*.1,.26,.12],pole:[s,.2,.2]}],[now+1,{o:[-s*.1,.25,.1],pole:[s,.2,.2]}],[now+1.6,{o:[s*.04,-.5,.1]}]]),lean:[[now+.35,-.1],[now+1,-.06],[now+1.5,.03]]})});
  // ---------- one ball
  function mark(){phase='mark';runsOn=null;setStumps();homeAll();for(const a of[...men,...bats]){a.noLoco=a.lockF=a.solo=false;a.plan=[];a.hold=0;a.acc=7}bowler.st=EASY;go(bowler,...bowler.pos,{v:2.1,walk:true,face:PA});go(off,-9.35,-1.5,{v:1.4,walk:true,face:PA});off.st=CARRY;both2(off,false);
    go(on,9,-.62,{v:1.5,walk:true,face:PA+Math.PI/2});const me=on;wait(()=>Math.hypot(me.x-px(9,-.62),me.y-py(9,-.62))<.12&&Math.abs(turn(me.f-PA-Math.PI/2))<.12,()=>{me.st={w:.42,s:0,d:.13,open:.1,lean:.42,knee:.2,arms:null};both2(me,true);me.solo=true},16);
    wait(()=>Math.hypot(bowler.x-px(...bowler.pos),bowler.y-py(...bowler.pos))<.25&&Math.abs(turn(bowler.f-PA))<.3&&on.bat.two&&dist(off,{x:px(-9.35,-1.5),y:py(-9.35,-1.5)})<.6,()=>later(now+rr(.6,1.4),run),18);
    for(let i=0;i<3;i++){const a=field[R()*field.length|0];later(now+rr(.8,5.5),()=>{if(phase==='mark')fidget(a)})}
    // rub the ball on the way
    later(now+1.2,()=>{if(phase==='mark')perform(bowler,now,{R:[[now+.4,{o:[-.02,-.44,.16]}],...[0,1,2,3,4].map(i=>[now+.6+i*.22,{o:[-.02+(i%2)*.05,-.47+(i%2)*.09,.17]}]),[now+2.1,{o:[-.06,-.5,.08]}]]})})}
  function run(){phase='run';stat.balls++;for(const a of[keeper,...field])later(now+rr(0,.7),()=>{if(phase!=='run')return;if(a===keeper){a.st=SQUAT;go(a,...a.pos,{v:1.5,walk:true,face:aim(a,-6,0)});return}a.st=ALERT;const d=aim(a,9,0),k=rr(.8,1.6);a.go={x:a.x+Math.cos(d)*k,y:a.y+Math.sin(d)*k,v:rr(.6,.85),face:d};later(now+rr(1.2,1.9),()=>{if(phase==='run')a.st=SET})});bowler.go={x:px(-9,.62),y:py(-9,.62),v:5,pass:true,face:PA};bowler.acc=2.8}
  const STRIDE={...EASY,open:.85,w:.24};
  function deliver(){phase='ball';const a=bowler,tb=now+.02,Ta=.3,tr=tb+Ta+.19,v=Math.min(4.3,Math.max(3.8,a.sp));a.noLoco=a.lockF=true;a.acc=0;const l=Math.hypot(a.vx,a.vy)||1;a.vx*=v/l;a.vy*=v/l;a.go=null;a.st=STRIDE;jump(a,tb,Ta,{tuck:.2,back:.05,lead:'L'});a.hold=tr+.5;
    later(tb+Ta+.02,()=>{const f=a.RF,g=a.LF,sR=toS(f.p.x,-f.p.z),t=toT(f.p.x,-f.p.z)+.05,sF=sR+.92;f.sw=null;g.sw=null;a.st=EASY;a.plan=[{s:'L',x:px(sF,t+.06),y:py(sF,t+.06),yaw:PA-.1,t0:now,t1:tr-.04,lift:.16},{s:'R',x:px(sF+.8,t-.12),y:py(sF+.8,t-.12),yaw:PA,t0:tr-.07,t1:tr+.24,lift:.2},{s:'L',x:px(sF+1.6,t+.14),y:py(sF+1.6,t+.14),yaw:PA+.1,t0:tr+.21,t1:tr+.48,lift:.1}];a.acc=5.5;a.go={x:px(sF+1.6,t),y:py(sF+1.6,t),v:3.6,face:PA}});
    perform(a,now,{R:[[tb+.12,{o:[.14,-.12,.3]}],[tb+Ta-.02,{o:[-.12,-.52,.06]}],[tr-.12,{o:[-.2,-.05,-.52]},'lin'],[tr-.05,{o:[-.22,.4,-.34]},'lin'],[tr,{o:[-.12,.56,.1]},'lin'],[tr+.07,{o:[.02,.2,.54]},'lin'],[tr+.17,{o:[.24,-.36,.36]},'out'],[tr+.36,{o:[.3,-.42,-.02]}],[tr+.8,{o:[-.04,-.5,.1]}]],
      L:[[tb+.12,{o:[-.02,.1,.36]}],[tb+Ta,{o:[.02,.5,.26]}],[tr-.08,{o:[.14,.2,.5]}],[tr+.04,{o:[.12,-.42,.06]},'in'],[tr+.2,{o:[.2,-.2,-.45]}],[tr+.8,{o:[.04,-.5,.1]}]],
      hy:[[tb+.1,-.3],[tb+Ta,-.95],[tr-.03,-.35,'in'],[tr+.12,.35,'lin'],[tr+.35,.45,'out'],[tr+.85,0]],twist:[[tb+Ta,-.35],[tr+.05,.2,'in'],[tr+.25,.4,'out'],[tr+.8,0]],lean:[[tb+.15,-.1],[tb+Ta,-.2],[tr,.12,'in'],[tr+.16,.72,'out'],[tr+.4,.6],[tr+1,.08]],side:[[tb+Ta,-.18],[tr,-.34],[tr+.3,-.1],[tr+.8,0]],crouch:[[tb,.02],[tb+Ta,.04],[tb+Ta+.08,.13],[tr,.02],[tr+.14,.15],[tr+.45,.12],[tr+.9,.02]]});
    later(tr-.42,()=>swingBat(on,[[tr-.02,LIFT],[tr+.5,LIFT]]));for(const f of field)later(now+rr(0,.25),()=>{f.st=ALERT});later(tr+rr(.02,.12),()=>{keeper.st=HALF});
    log.push({k:'stride',a,t:tr});after(tr,release);later(tr+1.1,()=>{a.lockF=a.noLoco=false;a.acc=7});later(tr+.2,()=>{if(phase==='ball')go(off,-7.2,-1.6,{v:2,walk:true,face:PA})})}
  const KIND=[['bowled',.05],['miss',.12],['block',.15],['drive',.22],['pull',.2],['cut',.17],['catch',.09]];
  function release(){const p=inHand(bowler,'R',V());let x=R(),kind='drive';for(const[k,w]of KIND){if(x<w){kind=k;break}x-=w}if(api.force)kind=api.force;stat.out[kind]=(stat.out[kind]||0)+1;log.push({k:'bowl',a:bowler,t:now});
    // the line runs from the hand to where the bat (or the stumps) will be
    const short=kind==='pull'||kind==='cut',len=kind==='pull'?rr(3,4):kind==='cut'?rr(3.2,4.1):kind==='bowled'?rr(5,6):rr(5.6,6.7),sC=kind==='pull'?8.68:kind==='cut'?8.8:8.58,sE=kind==='bowled'?ST:sC,tE=kind==='bowled'?rr(-.08,.08):kind==='pull'?rr(-.1,0):kind==='cut'?rr(.4,.52):rr(-.03,.12),s1=toS(p.x,-p.z),t1=toT(p.x,-p.z),lp=P(len,t1+(tE-t1)*(len-s1)/(sE-s1),BR),T=Math.hypot(lp.x-p.x,lp.z-p.z)/rr(15.6,18);B.fly(p,lp,T,now,{k:.1});mode='fly';holder=null;
    const tb=now+T;later(tb,()=>{const v=B.vel(tb,V());sounds?.('tap',lp);v.y=Math.abs(v.y)*(short?.68:.5);v.x*=.87;v.z*=.87;const sp=v.x*c0-v.z*s0,dt=(sC-len)/sp;B.shoot(lp,v,tb,{k:.1});const tc=tb+dt,C=B.at(tc,V());log.push({k:kind,a:on,t:tc,C});if(log.length>40)log.shift();bat(kind,C,tc,sp)});
    // weight goes forward or back as the length is read
    later(now+T*.45,()=>{const e=tb+.02;on.hold=now+1.6;on.plan=kind==='pull'?[{s:'R',x:px(9.3,-.5),y:py(9.3,-.5),yaw:PA+Math.PI*.55,t0:now,t1:now+.2,lift:.07},{s:'L',x:px(8.8,-1.0),y:py(8.8,-1.0),yaw:PA+Math.PI*.82,t0:now+.21,t1:now+.4,lift:.06}]:kind==='cut'?[{s:'R',x:px(9.42,-.34),y:py(9.42,-.34),yaw:PA+Math.PI*.4,t0:now,t1:now+.22,lift:.07},{s:'L',x:px(8.78,-.5),y:py(8.78,-.5),yaw:PA+Math.PI*.55,t0:now+.23,t1:now+.42,lift:.05}]:[{s:'L',x:px(8.22,-.3),y:py(8.22,-.3),yaw:PA+Math.PI*.68,t0:now+.04,t1:Math.max(now+.22,e),lift:.1}];
      on.go=kind==='pull'?{x:px(9.02,-.74),y:py(9.02,-.74),v:1.5,face:PA+Math.PI*.6}:kind==='cut'?{x:px(9.08,-.42),y:py(9.08,-.42),v:1.5,face:PA+Math.PI*.46}:{x:px(8.7,-.44),y:py(8.7,-.44),v:1.6,face:PA+Math.PI*.56}})}
  const W3=(s,t,y)=>P(s,t,0).sub(P(0,0,0)).setY(y).normalize();
  function bat(kind,C,tc,sp){const a=on;a.kindNow=kind;const H=C.clone(),miss=kind==='miss'||kind==='bowled',h=C.y-Y0;if(miss)H.add(P(0,kind==='miss'?-.17:.16,0).sub(P(0,0,0)));let D,N,ks,g;
    if(kind==='pull'){D=W3(-.22,.93,clamp((h-1.05)*.6-.12,-.35,.1));N=W3(-.95,-.3,-.12);g=H.clone().addScaledVector(D,-.62);ks=[[tc-.24,{g:[-.26,1.22,.24],d:[-.8,.5,-.1],n:[.5,.8,.1]}],[tc-.07,{gw:g.clone().add(W3(.6,.5,.1).multiplyScalar(.16)),d:[-.5,.06,.86],nw:N},'in'],[tc,{gw:g,dw:D,nw:N},'lin'],[tc+.1,{g:[.34,1.18,.28],d:[.86,.12,.3],n:[.2,0,-1]},'lin'],[tc+.27,{g:[.2,1.36,.12],d:[.1,.5,-.86],n:[-.6,.5,-.3]},'out'],[tc+.75,{g:[.18,1.34,.14],d:[.05,.6,-.8],n:[-.6,.5,-.3]}],[tc+1.3,TAP]]}
    else if(kind==='cut'){D=W3(-.12,.93,clamp((h-1.05)*.6-.16,-.4,.05));N=W3(-.8,.45,.12);g=H.clone().addScaledVector(D,-.62);ks=[[tc-.24,{g:[-.24,1.28,.2],d:[-.62,.76,-.1],n:[.6,.6,.4]}],[tc-.07,{gw:g.clone().add(W3(.7,-.1,.5).multiplyScalar(.14)),d:[-.62,.1,.78],nw:N},'in'],[tc,{gw:g,dw:D,nw:N},'lin'],[tc+.1,{g:[.24,1.02,.42],d:[.72,-.22,.62],n:[-.5,.5,.6]},'lin'],[tc+.3,{g:[.3,1.24,.22],d:[.7,.6,-.25],n:[-.5,.7,.3]},'out'],[tc+.8,{g:[.28,1.22,.24],d:[.62,.68,-.2],n:[-.5,.7,.3]}],[tc+1.4,TAP]]}
    else if(kind==='block'){D=W3(.16,.02,-.98);N=W3(-.97,.05,-.2);g=H.clone().addScaledVector(D,-.6);ks=[[tc-.2,{g:[-.05,.98,.34],d:[-.7,-.4,.1],n:[.7,.3,.1]}],[tc,{gw:g,dw:D,nw:N}],[tc+.45,{gw:g,dw:D,nw:N}],[tc+1.1,TAP]]}
    else{D=W3(.07,.12,-.98);N=W3(-.98,.12,.05);g=H.clone().addScaledVector(D,-.62);ks=[[tc-.2,{g:[-.24,1.12,.3],d:[-.8,.55,.05],n:[.55,.8,.05]}],[tc-.05,{gw:g.clone().add(W3(1,0,.05).multiplyScalar(.1)),d:[-.62,-.78,.05],n:[.8,-.5,.1]},'in'],[tc,{gw:g,dw:D,nw:N},'lin'],[tc+.08,{gw:g.clone().add(W3(-.8,-.05,.35).multiplyScalar(.15)),d:[.7,-.6,.1],n:[.6,.75,0]},'lin'],[tc+.26,{g:[.42,1.46,.3],d:[.35,.88,-.25],n:[-.8,.35,.2]},'out'],[tc+.8,{g:[.36,1.42,.3],d:[.2,.9,-.35],n:[-.8,.3,.2]}],[tc+1.4,TAP]]}
    swingBat(a,ks);const pl=kind==='pull'||kind==='cut',low=pl?.07:.2,tw1=kind==='pull'?[.15,1,.9]:kind==='cut'?[-.12,.3,.2]:[0,.35,.3];perform(a,now,{lean:[[tc,kind==='pull'?.16:kind==='cut'?.34:.5],[tc+.5,pl?.12:.32],[tc+1.3,.42]],twist:[[tc-.18,-.35],[tc,tw1[0],'in'],[tc+.25,tw1[1],'out'],[tc+.8,tw1[2]],[tc+1.3,0]],crouch:[[tc,low],[tc+.5,low*.7],[tc+1.2,.13]]});
    if(kind==='bowled'){later(tc+(ST-toS(C.x,-C.z)-.02)/sp,()=>{B.vel(now,vel);B.at(now,bp);sounds?.('stump',bp);down(tv.copy(vel).setY(0).normalize());vel.multiplyScalar(.42);vel.y+=.6;loose(bp,vel,now);wicket('bowled',null,a)});return}
    if(kind==='miss'){// past the bat: it may bounce again before it reaches the keeper
      const v=B.vel(tc,V());missAt(a,C,v,tc);return}
    later(tc,()=>struck(kind,C.clone(),tc))}
  // the keeper moves sideways and takes the ball in both hands
  function missAt(a,C,v,tc){loose(C,v,tc);mode='fly';let t=tc;const sk=toS(keeper.x,keeper.y)-.42;while(t<tc+2&&toS(along(t,mp).x,-mp.z)<sk)t+=.004;const q=along(t,V()),f=PA+Math.PI;later(tc,()=>{mode='free'});collect(keeper,q,t,f,'keeper',()=>{sounds?.('clap',q);if(R()<.6){ouch(bowler,.15);if(R()<.4)ouch(field[R()*field.length|0],.35)}later(now+.55,()=>back(keeper))},{two:true})}
  const clearWay=()=>{for(let i=0;i<150;i+=4){const x=pts[i*3],y=-pts[i*3+2];if(i*3>=pn*3||pts[i*3+1]>Y0+1.9)break;for(const o of[ump,off])if(Math.hypot(o.x-x,o.y-y)<.5)return false}return true};
  function struck(kind,C,tc){stat.hits++;sounds?.('bat',C);phase='field';const dirTo=(s,t)=>V(px(s,t)-C.x,0,-py(s,t)-C.z).normalize();
    if(kind==='catch'){const a=field[R()*4|0],Q=V(a.x+rr(-1.6,1.6),Y0+rr(1.15,1.8),-a.y+rr(-1.2,1.2)),T=rr(1.7,2.3)+C.distanceTo(Q)*.02;B.fly(C,Q,T,tc,{k:.16});mode='fly';const f=Math.atan2(Q.z-C.z,C.x-Q.x),b=bend(Q.y-Y0).far;later(now+rr(.22,.4),()=>{a.st=ALERT;a.go={x:Q.x-Math.cos(f)*b,y:-Q.z-Math.sin(f)*b,v:4.6,face:f}});chaser=a;for(const o of field)if(o!==a)later(now+rr(.3,.9),()=>{if(phase==='field'&&o!==chaser){const d=Math.atan2(-Q.z-o.y,Q.x-o.x),k=rr(.6,2);o.st=ALERT;o.go={x:o.x+Math.cos(d)*k,y:o.y+Math.sin(d)*k,v:1.6,face:d}}});
      const drop=R()<.25;later(tc+T-.45,()=>{if(!drop){collect(a,Q,tc+T,f,'catch',()=>{sounds?.('clap',Q);wicket('caught',a,on)},{two:true});return}
        perform(a,now,both(s=>[[tc+T-.02,{p:palm(a,s<0?'R':'L',Q,.05)}],[tc+T+.18,{o:[-s*.02,-.2,.42]}],[tc+T+.6,{o:[-s*.1,-.3,.3]}]]));later(tc+T,()=>{stat.drop=(stat.drop||0)+1;loose(Q,tv.set(Math.cos(f)*rr(.4,1.4)+rr(-.6,.6),rr(.6,1.4),-Math.sin(f)*rr(.4,1.4)+rr(-.6,.6)),now);ouch(bowler,.2);later(now+.3,()=>{chaser=null;fielding()})})});if(drop)tryRun(tc+T+1.6);return}
    for(let i=0;i<7;i++){if(kind==='block')vel.copy(dirTo(-2,rr(-6,6))).multiplyScalar(rr(1.6,3.4)).setY(rr(-.6,.3));
      else{const d=kind==='pull'?dirTo(rr(-8,9),rr(-13,-7)):kind==='cut'?dirTo(rr(3,13.5),rr(8,13)):dirTo(rr(-16,-8),rr(-9,10));vel.copy(d).multiplyScalar(Math.min(rr(8.5,15.5),Math.sqrt(6.4*room(C,d))+1));vel.y=R()<.28?rr(2.4,4.4):rr(-1.2,1.2)}
      loose(C,vel,tc);if(clearWay())break}
    fielding()}
  // the nearest fielder (in time) goes for the ball, the others move a little and get ready
  function fielding(){let a=null,q=null;for(const m of men){if(m===keeper&&Math.hypot(pts[(pn-1)*3]-m.x,pts[(pn-1)*3+2]+m.y)>7)continue;const k=meet(m,m===bowler?.75:.25);if(!q||k.t<q.t){q=k;a=m}}
    chaser=a;a.lockF=a.noLoco=false;a.hold=0;a.plan=[];a.acc=7.5;a.chasing=true;a.from=now;a.nx=now+(a===bowler?.45:rr(.12,.24));a.aimF=null;later(a.nx,()=>{stopAct(a);a.st=ALERT});
    for(const f of field)if(f!==a)later(now+rr(.15,.7),()=>{if(phase!=='field'||f===chaser)return;const d=Math.atan2(-q.p.z-f.y,q.p.x-f.x),k=rr(.8,2.6);f.st=ALERT;f.go={x:f.x+Math.cos(d)*k,y:f.y+Math.sin(d)*k,v:rr(1.6,2.4),face:d}});
    keeper.st=HALF;if(a!==keeper&&phase==='field')later(now+rr(.1,.3),()=>{if(phase==='field')go(keeper,...KS,{v:3.6,face:Math.atan2(-q.p.z-py(...KS),q.p.x-px(...KS))})});
    if(phase==='field'&&!runsOn)tryRun(q.t)}
  const KS=[10.62,.34];
  // every moment of the chase: where can I meet the ball?
  function chaseBall(a){if(now<a.nx)return;a.nx=now+.1;const q=meet(a,0,a.aimF);if(q.d<1.3)a.aimF??=q.f;else a.aimF=null;const left=q.t-now;a.go={x:q.x,y:q.y,v:clamp(q.d/Math.max(.15,left-.55)*1.1,q.d>2?3.4:1.8,5.7),face:q.d<2.6?q.f:null};a.acc=8;
    if(left<.56&&q.d<.42&&a.sp<2.3||now-a.from>13&&q.d<1.2){a.chasing=false;speedAt(q.t,mv);collect(a,q.p,q.t,q.f,'pickup',()=>{const hot=runsOn&&phase==='field';later(now+(hot?.16:.42),()=>back(a))},{two:q.p.y>Y0+.2||Math.hypot(mv.x,mv.z)>2.2})}}
  // ---------- runs between the wickets
  let runsOn=null;const T1=3.95;
  // tPick: when the ball will be picked up. The batters judge if there is time, and sometimes judge wrong
  function tryRun(tPick){if(on.bat.k<.9&&!runsOn)return;const safe=tPick+1.9-now,brave=R()<.16?.9:rr(-.35,.25);if(safe+brave<T1+.3)return;later(now+rr(.25,.4),()=>startRun(safe+brave>T1*2+.6))}
  function startRun(more){if(runsOn||phase!=='field')return;for(const a of[on,off]){stopAct(a);both2(a,false);a.st=CARRY;a.solo=a.lockF=false;a.hold=0;a.plan=[];a.acc=6}runsOn={more,n:0};leg(on,off,-.95,-2.2)}
  // one run: `a` goes to the bowling end, `b` to the batting end
  function leg(a,b,la,lb){const r=runsOn;r.a=a;r.b=b;r.ta=r.tb=0;const reach=x=>perform(x,now,{R:[[now+.22,{o:[-.12,-.3,.5]}],[now+.5,{o:[-.12,-.34,.42]}],[now+.95,{o:[-.06,-.5,.1]}]],lean:[[now+.25,.55],[now+.5,.45],[now+.9,.05]]});a.go={x:px(-8.75,la),y:py(-8.75,la),v:5.3,face:null};b.go={x:px(8.9,lb),y:py(8.9,lb),v:rr(5.2,5.5),face:null};
    wait(()=>runsOn!==r||toS(a.x,a.y)<-7.3,()=>{if(runsOn===r)reach(a)},7);wait(()=>runsOn!==r||toS(b.x,b.y)>7.3,()=>{if(runsOn===r)reach(b)},7);
    wait(()=>runsOn!==r||toS(a.x,a.y)<-8.5&&toS(b.x,b.y)>8.6,()=>{if(runsOn!==r)return;r.n++;on=b;off=a;score++;stat.runs=(stat.runs||0)+1;show();if(r.more&&r.n<2&&chaser&&(chaser.chasing||R()<.35)&&phase==='field'){leg(b,a,lb,la)}else runsOn=null},7)}
  // overarm or gentle throw to a team mate
  function toss(a,b,then,quick){let f=Math.atan2(b.y-a.y,b.x-a.x);const d=dist(a,b),hard=d>11||quick&&d>6;for(const q of[a,b]){q.solo=q.lockF=q.noLoco=false}a.go={x:a.x+Math.cos(f)*.25,y:a.y+Math.sin(f)*.25,v:.9,face:f};a.st=EASY;if(!quick)b.go={x:b.x+b.vx*.2,y:b.y+b.vy*.2,v:1,face:f+Math.PI};b.st=HALF;gazeTo=b;wait(()=>Math.abs(turn(a.f-f))<.25&&a.sp<.8&&(b.sp<.5||quick&&now>0&&b.sp<2.2),()=>{f=Math.atan2(b.y-a.y,b.x-a.x);const t=now+(hard?.62:.5);
      if(hard){a.hold=t+.4;a.plan=[{s:'L',x:a.x+Math.cos(f)*.55-Math.sin(f)*.1,y:a.y+Math.sin(f)*.55+Math.cos(f)*.1,yaw:f,t0:t-.3,t1:t-.07,lift:.1}];later(t-.28,()=>{a.go={x:a.x+Math.cos(f)*.3,y:a.y+Math.sin(f)*.3,v:1.4,face:f}});perform(a,now,{R:[[t-.3,{o:[-.3,-.3,-.25]}],[t-.12,{o:[-.36,.24,-.3],pole:[-.9,.3,-.3]}],[t,{o:[-.2,.42,.26],pole:[-.9,.3,.1]},'in'],[t+.12,{o:[.05,-.02,.54]},'lin'],[t+.3,{o:[.25,-.42,.2]},'out'],[t+.8,{o:[-.04,-.5,.1]}]],L:[[t-.28,{o:[-.05,-.1,.4]}],[t-.12,{o:[.05,.15,.5]}],[t+.08,{o:[.2,-.3,.05]}],[t+.8,{o:[.04,-.5,.1]}]],twist:[[t-.14,-.8],[t+.02,.15,'in'],[t+.25,.5,'out'],[t+.8,0]],lean:[[t-.15,-.15],[t+.05,.2,'in'],[t+.3,.45],[t+.9,.03]],crouch:[[t-.15,.1],[t+.1,.05],[t+.9,.02]]})}
      else perform(a,now,{R:[[t-.18,{o:[-.08,-.48,-.22]}],[t,{o:[-.02,-.2,.48]},'in'],[t+.2,{o:[0,.08,.52]},'out'],[t+.7,{o:[-.04,-.5,.1]}]],L:[[t-.1,{o:[.06,-.46,.15]}],[t+.5,{o:[.04,-.5,.1]}]],lean:[[t-.15,.25],[t+.1,.05],[t+.5,.03]]});
      after(t,()=>{b.solo=true;const p=inHand(a,'R',V()),X=quick?px(...KS):b.x+b.vx*.1,Y=quick?py(...KS):b.y+b.vy*.1,fb=Math.atan2(a.y-Y,a.x-X),h=rr(.95,1.35),r=bend(h).far,C=V(X+Math.cos(fb)*r,Y0+h,-(Y+Math.sin(fb)*r)),T=hard?.12+d/17:clamp(.45+d*.055,.5,1.15);const t0=now;B.fly(p,C,T,t0,{k:.1});mode='fly';holder=null;gazeTo=null;stat.throws=(stat.throws||0)+1;b.go={x:X,y:Y,v:2,face:fb};const n=balls;later(t+.95,()=>{if(balls===n&&a!==keeper&&phase!=='cheer'&&!a.solo&&a!==bowler)goHome(a)});
        later(now+Math.max(0,T-.45),()=>collect(b,C,t0+T,fb,'catch',()=>{sounds?.('clap',C);then()},{two:true}))})},4)}
  function back(a){a.chasing=false;if(a===chaser)chaser=null;const done=()=>wait(()=>!runsOn,()=>later(now+.35,end),6);
    // batters still running: straight to the keeper at the stumps
    if(runsOn&&phase==='field'&&a!==keeper&&toS(runsOn.b.x,runsOn.b.y)<8){toss(a,keeper,()=>breakWicket(()=>later(now+.4,()=>back(keeper))),true);return}
    phase='held';if(a===bowler)return done();if(dist(a,bowler)<16||a===keeper||dist(a,bowler)<dist(a,keeper)+6)toss(a,bowler,done);else toss(a,keeper,()=>later(now+.5,()=>toss(keeper,bowler,done)))}
  // the keeper has the ball at the stumps and the batter is still out of the ground
  function breakWicket(no){const r=runsOn,out=()=>runsOn&&r===runsOn&&toS(r.b.x,r.b.y)<8.75;if(!out())return no();const k=keeper,W=P(ST+.02,.1,.64),t=now+.4;k.solo=true;k.go={x:px(ST+.4,.24),y:py(ST+.4,.24),v:2.2,face:PA+Math.PI};perform(k,now,{R:[[t,{p:palm(k,'R',W)}],[t+.12,{p:palm(k,'R',P(ST-.12,.02,.62))},'lin'],[t+.7,{o:[-.05,-.4,.2]}]],L:[[t,{o:[.1,-.35,.2]}],[t+.7,{o:[.04,-.5,.1]}]],lean:[[t-.04,.7],[t+.15,.75],[t+.7,.05]],crouch:[[t-.04,.2],[t+.7,.03]]});
    after(t,()=>{k.solo=false;sounds?.('stump',W);down(W3(-1,0,0));stat.stumpGap=Math.max(stat.stumpGap||0,inHand(k,'R',tv).distanceTo(W));if(out()){const m=r.b;off=r.a;on=m;runsOn=null;off.go={x:px(-8.9,-1.5),y:py(-8.9,-1.5),v:3,walk:true,face:PA};wicket('runout',null,m)}else no()})}
  function wicket(how,by,man){wk++;show();stat.wk[how]=(stat.wk[how]||0)+1;phase='cheer';sounds?.('cheer',bp);for(const a of men){if(a===by)continue;if(a!==chaser||how!=='bowled'){a.lockF=a.noLoco=false}if(how==='runout'&&a===keeper){later(now+.75,()=>perform(a,now,{R:[[now+.35,{o:[-.12,.55,.12]}],[now+1.1,{o:[-.12,.52,.16]}],[now+1.7,{o:[-.05,-.4,.2]}]]}));continue}later(now+rr(.12,.6),()=>{perform(a,now,both(s=>[[now+.2,{o:[s*.12,-.12,.46]}],[now+.42,{o:[s*.14,.5,.12]}],[now+.65,{o:[s*.12,.42,.2]}],[now+.9,{o:[s*.15,.52,.1]}],[now+1.5,{o:[s*.1,.4,.2]}],[now+2.2,{o:[s*.04,-.5,.1]}]]));if(R()<.55&&!a.air&&a.sp<1){a.st=EASY;later(now+.2,()=>{if(a.sp<1&&!a.air)jump(a,now+.02,.42,{tuck:.05,back:.15})})}})}
    if(by)later(now+.5,()=>perform(by,now,{R:[[now+.35,{o:[-.12,.55,.12]}],[now+1.2,{o:[-.14,.52,.14]}],[now+1.8,{o:[-.05,-.4,.2]}]]}));
    // the batter who is out looks down, then walks off
    later(now+.55,()=>{if(man.bat.two)swingBat(man,[[now+.6,{g:[.05,.8,.3],d:[-.1,-.98,.12],n:[1,0,.1]}]]);perform(man,now,{lean:[[now+.5,.3],[now+1.6,.25]]})});
    const c=by?[toS(by.x,by.y),toT(by.x,by.y)]:how==='runout'?[8.2,2.8]:[1,2.8],x0=px(...c),y0=py(...c);later(now+1.5,()=>men.filter(a=>a!==by&&(a!==keeper||how!=='bowled')).sort((a,b)=>Math.hypot(a.x-x0,a.y-y0)-Math.hypot(b.x-x0,b.y-y0)).slice(0,4).forEach((a,i,l)=>{const s=Math.atan2(a.y-y0,a.x-x0);a.want=s;l[i]=a;later(now+rr(0,.4),()=>{const an=ring(l,a);a.st=EASY;a.go={x:x0+Math.cos(an)*1.05,y:y0+Math.sin(an)*1.05,v:rr(2.5,3.1),face:an+Math.PI}})}));
    later(now+1.8,()=>{both2(man,false);stopAct(man);man.solo=false;man.hold=0;man.plan=[];man.st=CARRY;go(man,...seat,{v:1.45,walk:true,face:null});const nx=wait3;go(nx,9.2,-.6,{v:1.9,walk:true,face:PA+Math.PI/2});wait3=man;on=nx;wait(()=>dist(man,{x:px(...seat),y:py(...seat)})<.3,()=>{if(wait3===man)man.go={x:man.x,y:man.y,v:1,face:aim(man,2,0)}},24)});
    later(now+3.6,()=>{if(by)back(by);else if(how==='runout')back(keeper);else{chaser=keeper;keeper.chasing=true;keeper.from=keeper.nx=now;keeper.aimF=null;keeper.acc=6}})}
  // places round a circle in the order people come from, so nobody has to cross
  const ring=(l,a)=>{const o=[...l].sort((p,q)=>p.want-q.want),i=o.indexOf(a);return o[0].want+i*Math.PI*2/o.length};
  function end(){balls++;if(wk>=10||score>=90)score=wk=balls=0;show();holder=bowler;mode='held';mark()}
  // walk round others and the stumps instead of into them
  const wall=[[px(ST,0),py(ST,0),.55],[px(-ST,0),py(-ST,0),.55],[ump.x,ump.y,.8]];
  const goSafe=(a,dt)=>{const g=a.go;let want=0;if(g&&a.sp>.25&&!a.air&&!a.solo&&!g.pass&&!a.noLoco){const dx=g.x-a.x,dy=g.y-a.y,d=Math.hypot(dx,dy);if(d>.7){const ux=dx/d,uy=dy/d,sp=Math.max(a.sp,.8);let best=0;const chk=(ox,oy,vx,vy,r)=>{const rx=ox-a.x,ry=oy-a.y,wx=ux*sp-vx,wy=uy*sp-vy,w2=wx*wx+wy*wy;if(w2<.02)return;const t=(rx*wx+ry*wy)/w2,D0=Math.hypot(rx,ry);if(t<=0||t>1.7||t*sp>d+.3)return;const mx=rx-wx*t,my=ry-wy*t,m=Math.hypot(mx,my);if(m>=r)return;const side=ux*my-uy*mx>0?-1:1,k=side*Math.min(1,(r-m)/r+.25)*Math.min(1.1,1.5/Math.max(.6,D0))*1.1;if(Math.abs(k)>Math.abs(best))best=k};
        for(const b of all)if(b!==a)chk(b.x,b.y,b.vx,b.vy,.85);for(const w of wall)chk(w[0],w[1],0,0,w[2]);want=best}}
    a.av=(a.av||0)+(want-(a.av||0))*Math.min(1,dt*7);if(!g||Math.abs(a.av)<.01){drive(a,dt,now);return}const dx=g.x-a.x,dy=g.y-a.y,c=Math.cos(a.av),n=Math.sin(a.av);a.go={...g,x:a.x+dx*c-dy*n,y:a.y+dx*n+dy*c};drive(a,dt,now);a.go=g};
  const gz=new Map(all.map(a=>[a,V()]));
  const look=a=>{const o=gz.get(a);let g=bp;if(a===bowler&&phase==='run')g=P(8,0,.8);else if(holder===a)g=gazeTo&&now-hold.t0>.25?o.set(gazeTo.x,Y0+1.4,-gazeTo.y):now-hold.t0<.3?bp:loc(a,[0,1.35,5],o);else if(runsOn&&(a===runsOn.a||a===runsOn.b)&&(now*.7+a.seed)%1<.6)g=loc(a,[0,1.35,8],o);else if(phase==='mark'&&a!==on&&(now*.13+a.seed)%1<.45)g=loc(a,[Math.sin(a.seed*9+Math.floor(now*.13+a.seed)*2.4)*4,1.3,6],o);a.gaze=g};
  const api={sq,all,men,bats,stat,log,ball,force:null,get on(){return on},get off(){return off},get phase(){return phase},get chaser(){return chaser},get bp(){return bp},get mode(){return mode},get holder(){return holder},onScore:null,bowler,keeper,ump,
    start(){place(bowler,px(-14.5,2),py(-14.5,2),PA+Math.PI);mark()},
    update(dt,t){now=t;while(tasks.length&&tasks[0][0]<=now)tasks.shift()[1]();
      if(phase==='run'&&toS(bowler.x,bowler.y)>-11.6)deliver();
      if(mode==='fly')B.at(now,bp);else if(mode==='free'){along(now,bp);while(taps.length&&taps[0]<=now){taps.shift();sounds?.('tap',bp)}}
      if(chaser&&chaser.chasing&&mode==='free')chaseBall(chaser);
      for(const a of all){look(a);if(a.loco>=1&&a.RF)a.RF.w=a.LF.w=0;goSafe(a,dt);pinFeet(a,dt);sink(a)}
      spread(all,.66);for(const a of bats)moveBat(a,dt);sq.update(dt);sb.update(dt);for(const a of bats)poseBat(a);
      if(mode==='held'&&holder)inHands(holder,bp).addScaledVector(hold.off,1-ease((now-hold.t0)/.18));while(posts.length&&posts[0][0]<=now)posts.shift()[1]();
      ball.position.copy(bp);stat.far=Math.max(stat.far,Math.hypot(bp.x-PC[0],bp.z+PC[1]));
      for(const q of stp)if(q.v||q.a){q.a+=q.v*dt;if(q.a>.05)q.v+=2.5*Math.sin(q.a)*dt;if(q.a>1.5){q.a=1.5;q.v=0}q.g.quaternion.setFromAxisAngle(fallAx,q.a)}
      for(const b of bail)if(b.v){b.v.y-=G*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=9*dt;b.m.rotation.z+=6*dt;if(b.m.position.y<Y0+.01){b.m.position.y=Y0+.01;if(b.v.length()>2)b.v.multiplyScalar(.4).setY(.8);else{b.v=null;b.m.rotation.set(0,rr(0,3),Math.PI/2)}}}}};
  return api}
