// Everything that shows people the way: name boards and real doors at the building entrances, signposts with walking metres, boards in the canteen, and the hostel lift.
import * as THREE from 'three';
import {Batch,C,inside} from './build.js';
import {side,ROOMS,BOARDS} from './details.js';
import {plant,net,K} from './pots.js';
import {LIST,ROAD,FIELD,GATES,CAN,centre,attach,wallLevel} from './campus.js';
import {rise} from './land.js';
import {toMap} from './canteen.js';
const BLUE='#174f7c',YEL='#ffd23c',FONT='Inter,Arial,sans-serif',room=id=>ROOMS.find(r=>r.id===id);
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},picture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const word=(g,t,x,y,s,c,al='left',mw=0,wt=700)=>{g.font=`${wt} ${s}px ${FONT}`;const w=g.measureText(t).width;if(mw&&w>mw)g.font=`${wt} ${s*mw/w}px ${FONT}`;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
// arrow drawn in a square of size s, turned by a (0 = straight on, + = to the right)
const arrow=(g,x,y,s,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=c;g.lineWidth=s*.16;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(0,s*.36);g.lineTo(0,-s*.34);g.moveTo(-s*.28,-s*.06);g.lineTo(0,-s*.36);g.lineTo(s*.28,-s*.06);g.stroke();g.restore()};

// ---- walking distance: the campus as 1.5 m squares. Walls, buildings and parked things are shut, roads are liked more than grass.
const G0=[-116,-216],GW=156,GH=287,CELL=1.5;
function walkMap(solids){
  const shut=new Uint8Array(GW*GH),slow=new Uint8Array(GW*GH).fill(1),each=(a,b,r,f)=>{const x0=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-G0[0])/CELL)),x1=Math.min(GW-1,Math.ceil((Math.max(a[0],b[0])+r-G0[0])/CELL)),y0=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-G0[1])/CELL)),y1=Math.min(GH-1,Math.ceil((Math.max(a[1],b[1])+r-G0[1])/CELL)),dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy||1;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const x=G0[0]+i*CELL-a[0],y=G0[1]+j*CELL-a[1],t=Math.max(0,Math.min(1,(x*dx+y*dy)/q));if(Math.hypot(x-dx*t,y-dy*t)<r)f(j*GW+i)}};
  for(const s of solids)if(s[0][0]<150)each(s[0],s[1],.8,k=>shut[k]=1);for(const b of LIST)if(!b.base)b.p.forEach((a,i)=>each(a,b.p[(i+1)%b.p.length],.8,k=>shut[k]=1));
  for(const q of Object.values(ROAD))for(let i=0;i<q.length-1;i++)each(q[i],q[i+1],5.5,k=>slow[k]=0);
  for(let k=0;k<shut.length;k++){const x=G0[0]+k%GW*CELL,y=G0[1]+(k/GW|0)*CELL;if(LIST.some(b=>!b.base&&inside(x,y,b.p)))shut[k]=1}
  const N=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>[x,y,y*GW+x]),cell=(x,y)=>{const i=Math.round((x-G0[0])/CELL),j=Math.round((y-G0[1])/CELL);let best=-1,m=1e9;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const a=i+u,b=j+v;if(a<0||b<0||a>=GW||b>=GH||shut[b*GW+a])continue;const d=Math.hypot(G0[0]+a*CELL-x,G0[1]+b*CELL-y);if(d<m){m=d;best=b*GW+a}}return best},at=k=>[G0[0]+k%GW*CELL,G0[1]+(k/GW|0)*CELL];
  // spread out from one place; `to` remembers the next square on the way there
  return{cell,at,flood(x,y){const s=cell(x,y),D=new Int32Array(GW*GH).fill(1e9),to=new Int32Array(GW*GH).fill(-1);if(s<0)return null;const Q=[[s]];D[s]=0;for(let d=0;d<Q.length;d++){const l=Q[d];if(!l)continue;for(const k of l){if(D[k]!==d)continue;const i=k%GW,j=k/GW|0;for(let n=0;n<8;n++){const[a,b,o]=N[n];if(i+a<0||j+b<0||i+a>=GW||j+b>=GH)continue;const m=k+o;if(shut[m]||n>3&&(shut[k+a]||shut[k+b*GW]))continue;const e=d+(n>3?14:10)+(slow[m]?n>3?7:5:0);if(e<D[m]){D[m]=e;to[m]=k;(Q[e]||=[]).push(m)}}}Q[d]=null}return to},
    // metres and first direction from x,y along that spread
    way(to,x,y){let k=cell(x,y);if(k<0||!to)return null;const p=[[x,y]];for(let n=0;n<2000&&to[k]>=0;n++){k=to[k];if(n%7===6)p.push(at(k))}p.push(at(k));let m=0,f=null;for(let i=1;i<p.length;i++){m+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(!f&&m>14)f=p[i]}f||=p[p.length-1];return p.length<2||m<1?null:{m,a:Math.atan2(f[1]-y,f[0]-x),p}}}}

// ---- where the signposts stand: [x, y, way the road runs there (from point, to point), places shown]
export const POSTS=[
 {at:[-80,-107.5],road:'two',go:['it','foot','can','lib','gym']},
 {at:[-39.5,-148.5],road:'main',go:['it','foot','can','lib','gym']},
 {at:[-53,-76.5],road:'two',go:['g1','it','can','bad','gym']},
 {at:[0,-10],road:'two',go:['can','foot','g1','bad','gym']},
 {at:[15.5,-93],road:'main',go:['g2','it','foot','can','lib']},
 {at:[27.5,-62.5],road:'main',go:['foot','can','lib','bad','g2']},
 {at:[43,-8],road:'main',go:['lib','can','bad','gym','g2']},
 {at:[47.5,36.5],road:'main',go:['bad','lib','can','gym','g4']},
 {at:[36.5,52.5],road:'two',go:['can','lib','bad','gym','g1']},
 {at:[65.5,70.5],road:'main',go:['gym','bad','girls','can','g4']},
 {at:[48,125.5],road:'main',go:['gym','girls','bad','can','g4']},
 {at:[19.5,183.5],road:'main',go:['gym','girls','bad','lib','can']},
 {at:[47,152],road:'main',go:['gym','girls','bad','can','g4']}];

// trees that would stand right in front of a signpost for somebody coming along the road
export const hides=(x,y)=>POSTS.some(p=>{const q=ROAD[p.road],[a,b]=p.at;let m=1e9,t;for(let i=0;i<q.length-1;i++){const c=q[i],d=q[i+1],l=Math.hypot(d[0]-c[0],d[1]-c[1]),u=[(d[0]-c[0])/l,(d[1]-c[1])/l],k=Math.max(0,Math.min(l,(a-c[0])*u[0]+(b-c[1])*u[1])),e=Math.hypot(c[0]+u[0]*k-a,c[1]+u[1]*k-b);if(e<m){m=e;t=u}}return Math.abs((x-a)*t[0]+(y-b)*t[1])<10&&Math.abs((x-a)*t[1]-(y-b)*t[0])<2.6});

export async function build(ctx){
  const{scene,solids,M}=ctx,P=new Batch(),L=new Batch(),pics=[],glass=[],zones=[];
  // one big picture holds every board
  const AW=2048;let ax=0,ay=0,ar=0;const pic=(w,h,px,draw)=>{const W=Math.round(w*px),H=Math.round(h*px);if(ax+W>AW){ax=0;ay+=ar+6;ar=0}const r={x:ax,y:ay,W,H,w,h,px,draw};ax+=W+6;ar=Math.max(ar,H);pics.push(r);return r};
  let onWall=true;const planes=[],show=(p,x,y,h,n,k=1)=>planes.push([p,x,y,h,n,k,onWall?wallLevel(x,y):h>1.5?wallLevel(x,y,1):undefined]),box=(q,...a)=>P.box(q[0],q[1],...a);
  const nameBoard=(a,b,w=3.2,h=.6,bg=BLUE)=>pic(w,h,210,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=C.yellow;g.fillRect(0,h-.045,w,.045);if(b){word(g,a,w/2,h*.33,h*.44,'#fff','center',w*.94);word(g,b,w/2,h*.71,h*.27,YEL,'center',w*.94)}else word(g,a,w/2,h*.48,h*.62,'#fff','center',w*.92)});
  // what you see through a glass door: a lit corridor
  const hall=pic(1.6,1.6,320,g=>{const w=1.6,q=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i]*w,p[i+1]*w);g.fill()};q('#efe6cd',0,0,1,0,1,1,0,1);q('#f7f3e6',0,0,1,0,.66,.28,.34,.28);q('#c9bfa8',0,1,1,1,.66,.68,.34,.68);q('#e2d6b8',0,0,.34,.28,.34,.68,0,1);q('#d9cdb0',1,0,.66,.28,.66,.68,1,1);q('#f3ead2',.34,.28,.66,.28,.66,.68,.34,.68);
    for(const[a,b,c]of[[.02,.12,.03],[.13,.19,.02],[.21,.245,.012]])q('#ffffff',.5-c*4,a,.5+c*4,a,.5+c*3,b,.5-c*3,b);q('#7a5232',.44,.42,.56,.42,.56,.68,.44,.68);q('#8a5a36',.07,.33,.17,.37,.17,.84,.07,.94);q('#8a5a36',.93,.33,.83,.37,.83,.84,.93,.94);q('#1f7a4a',.22,.42,.31,.44,.31,.56,.22,.57);q('#2766a8',.78,.42,.69,.44,.69,.56,.78,.57);g.strokeStyle='rgba(110,98,76,.4)';g.lineWidth=.006;for(let i=0;i<7;i++){const x=i/6;g.beginPath();g.moveTo(x*w,w);g.lineTo((.34+x*.32)*w,.68*w);g.stroke()}for(const y of[.71,.76,.84,.94]){g.beginPath();g.moveTo(0,y*w);g.lineTo(w,y*w);g.stroke()}
    g.fillStyle='rgba(205,228,240,.16)';g.fillRect(0,0,w,w);g.fillStyle='rgba(255,255,255,.13)';for(const x of[.08,.6]){g.beginPath();g.moveTo(x*w,w);g.lineTo((x+.16)*w,w);g.lineTo((x+.4)*w,0);g.lineTo((x+.24)*w,0);g.fill()}});
  const steel='#c9ced1',dark='#2b3238';
  // double glass door in front of a wall. o = metres out from the wall, h0 = floor height there
  const door=(s,f,o,h0,H,frame,t1,t2,{bw=3.2,bh=.6,w=2.3,lift=0}={})=>{const u=s.u,n=s.n,Q=(a,b=0)=>s.P(f,a,o+b);show({...hall,w:w-.1,h:H-.05},...Q(0,.02),h0+H/2,n);box(Q(0,-.02),h0,u,w,.05,H,dark);
    for(const a of[-w/2,w/2])box(Q(a,.05),h0,u,.12,.16,H+.12,frame);box(Q(0,.05),h0+H,u,w+.12,.16,.12,frame);for(const e of[-1,1]){for(const a of[.05,w/2-.1])box(Q(e*a,.06),h0,u,.07,.08,H,steel);for(const[z,k]of[[0,.16],[H-.08,.08],[H*.44,.05]])box(Q(e*w/4,.06),h0+z,u,w/2-.08,.07,k,steel);
      box(Q(e*.17,.17),h0+.72,u,.035,.035,.62,'#f1f3f4');for(const z of[.78,1.26])box(Q(e*.17,.13),h0+z,u,.03,.09,.03,'#f1f3f4')}
    const z=h0+H+.14+lift;box(Q(0,.06),z,u,bw+.08,.08,bh+.06,'#f1f1ee',true);show(nameBoard(t1,t2,bw,bh),...Q(0,.115),z+.03+bh/2,n);box(Q(0,.3),z+bh+.08,u,bw*.8,.1,.05,dark,true);L.box(...Q(0,.3),z+bh+.06,u,bw*.76,.07,.02,'#fff3d6',true);box(Q(0,.18),z+bh+.09,u,.06,.3,.04,dark);
    box(Q(0,.62),h0,u,w*.8,.75,.025,'#3a4a3f')};
  // doors and their boards stand on the level of the building
  const off1=attach(P,true),off2=attach(L,true);
  {const mech=side('mech',6),off=side('office',3),ac=side('academic',29),sp=side('sports',3),cs=side('hostel3',9),sb=side('sbp',2),ar=side('central',1);
    door(ac,.5,.8,.27,2.3,C.blue,'ACADEMIC BUILDING','Library, Physics lab, Computer lab');door(mech,.27,1.12,.45,2.2,C.blue,'MECHANICAL AND CIVIL','LRDC hall, Seminar hall, Battery lab, Workshop, Innovation centre',{bw:3.8,bh:.56});
    door(off,.5,1.92,.3,2.4,C.blue,'ADMIN AND IT BUILDING','Admin office, IT lab 5309LA',{bh:.66});door(sp,.5,.3,3.2,2.02,'#146c74','BADMINTON HALL','',{bw:3,bh:.4});door(cs,.52,.3,.45,2.15,'#33689b','COMPUTER SCIENCE','Study hall',{bh:.44});door(sb,.5,.95,.45,2.2,C.orange,'MANAGEMENT INSTITUTE','Seminar hall 403');
    // Architecture: the ground floor there is open, so the stairs to the studio get their own small glass lobby between two pillars
    const A=(a,b=0)=>ar.P(.25,a,b);box(A(0,-1.5),.1,ar.u,3.6,2.4,3.15,'#ece8dc');solids.push([A(-1.8,-.3),A(1.8,-.3)],[A(-1.8,-2.7),A(1.8,-2.7)],[A(-1.8,-.3),A(-1.8,-2.7)],[A(1.8,-.3),A(1.8,-2.7)]);door(ar,.25,-.27,.12,2.25,C.blue,'ARCHITECTURE STUDIO','Up the stairs',{bw:3,bh:.56});
    zones.push([mech,.27,3.5,2.3,.45],[sb,.5,5,2.3,.45],[cs,.52,4.5,2.5,.45],[ac,.5,2.7,2.5,.27],[off,.5,9,5.8,.3],[off,.472,23.1,4.35,.15])}
  hostelDoor();off1();off2();onWall=false;
  // poster of the Mechanical department, hung six times
  const poster=pic(1.5,2,150,g=>{g.fillStyle='#f0f0ec';g.fillRect(0,0,1.5,2);['PIMPRI CHINCHWAD','COLLEGE OF ENGINEERING'].forEach((t,i)=>word(g,t,.75,.17+i*.12,.09,'#8a1f1f','center'));word(g,'Department of Mechanical Engineering',.75,.43,.07,'#1c3f66','center',1.4,600);word(g,'OUR RECRUITERS',.75,.6,.08,'#1c3f66','center',1.4,600);for(let k=0;k<12;k++){g.fillStyle=['#33587d','#8a8f94','#a0382c','#2f6b4f'][k*5%4];g.fillRect(.17+(k%3)*.42,.75+(k/3|0)*.28,.32,.07+(k%2)*.05);g.fillStyle='#c4c8ca';g.fillRect(.2+(k%3)*.42,.9+(k/3|0)*.28,.25,.02)}});
  // boards on the canteen beams, seen from the road, and hanging boards inside
  for(const[i,f]of[[9,.3],[9,.72],[0,.25],[0,.72]]){const s=side('central',i),q=s.P(f,0,.3),off=attach(P);box(s.P(f,0,.24),3.24,s.u,3.7,.1,.66,'#f1f1ee',true);show(nameBoard('CANTEEN',i?'Walk in from here':'Under this building',3.6,.6,'#1f7a4a'),...q,3.57,s.n);off()}
  for(const[x,z,l,b]of[[3.4,17.6,[['Coffee, snacks',-Math.PI/2],['Food counter',0]],[['Way out',0]]],[18.6,14.4,[['Food counter',0],['Tables',0]],[['Coffee, Xerox',0],['Way out',0]]],[36,12.6,[['Food counter',0]],[['Coffee, Xerox',0],['Way out',0]]]]){const q=toMap(x,z),d=[.652,.758],v=[-d[1],d[0]];box(q,2.62,v,2.2,.07,.56,'#f1f1ee',true);for(const e of[-.9,.9])box([q[0]+v[0]*e,q[1]+v[1]*e],3.18,v,.03,.03,.72,'#6d7377');
    for(const[t,k]of[[l,-1],[b,1]])show(pic(2.12,.48,210,g=>{g.fillStyle='#1f7a4a';g.fillRect(0,0,2.12,.48);const h=.48/t.length;t.forEach(([a,r],i)=>{arrow(g,.2,h*(i+.5),Math.min(.26,h*.9),r,YEL);word(g,a,.42,h*(i+.53),Math.min(.27,h*.8),'#fff','left',1.6)})}),q[0]+d[0]*k*.045,q[1]+d[1]*k*.045,2.9,[d[0]*k,d[1]*k])}
  signposts();
  for(const[q,h,n,w,H,o]of BOARDS){if(o.poster){show(poster,...q,h,n);continue}const{bg,ink,lines}=o,l=H/lines.length;show(pic(w,H,120,g=>{g.fillStyle=bg;g.fillRect(0,0,w,H);lines.forEach((t,i)=>word(g,t,w/2,l*(i+.54),l*.72,ink,'center',w*.94))}),...q,h,n)}
  corner();plant(ctx);net(scene,P);
  finish();
  const lift=buildLift();
  function night(t){const v=[0,.45,.95,.3][t];boards.emissiveIntensity=[.12,.45,.8,.35][t];glow.color.setScalar([.8,.88,.95,.85][t]);pool.opacity=v*.5}
  let last=-1;const light=()=>{const t=ctx.time();if(t!==last){last=t;night(t)}};light();
  ctx.floor=(x,y)=>{for(const[s,f,w,d,h]of zones){const q=s.P(f,0,0),dx=x-q[0],dy=y-q[1];if(Math.abs(dx*s.u[0]+dy*s.u[1])<w){const o=dx*s.n[0]+dy*s.n[1];if(o>0&&o<d)return h}}return 0};
  return{c:[0,0],range:1e5,update:light,posts:POSTS,lift};

  // ---- boys hostel: glass lobby under the brown balcony, steps, ramp, lamps
  function hostelDoor(){const s=side('boys',0),u=s.u,n=s.n,Q=(a,o)=>s.P(.5,a,o),T='#177a78',F=.3,W=2.9,O=2.1,b=(a,o,h,l,d,k,c,B=P)=>B.box(...Q(a,o),h,u,l,d,k,c,true);
    b(0,1.65,.02,6.6,3.3,F-.02,'#bdb7aa');b(0,3.48,.02,6.6,.36,.13,'#cbc6ba');b(0,3.3,F-.012,6.6,.06,.02,YEL);b(0,3.63,.142,6.6,.06,.014,YEL);
    // ramp on the left, 30 cm up in 3.6 m
    {const a0=-6.9,a1=-3.3,o0=2.25,o1=3.25,q=(a,o,h)=>[...Q(a,o),h];P.quad(q(a0,o0,.03),q(a0,o1,.03),q(a1,o1,F),q(a1,o0,F),[0,0,1],'#aaa498');P.quad(q(a0,o1,.02),q(a1,o1,.02),q(a1,o1,F),q(a0,o1,.03),[n[0],n[1],0],'#8f897d');for(let k=0;k<=4;k++){const a=a0+.1+k*(a1-a0-.1)/4,h=.03+(F-.03)*k/4;b(a,o1-.06,h,.05,.05,.95,steel);if(k<4)for(const z of[.5,.92]){const c=a0+.1+(k+1)*(a1-a0-.1)/4,e=.03+(F-.03)*(k+1)/4,w=.045,A=[...Q(a,o1-.04),h+z],B1=[...Q(c,o1-.04),e+z],t=v=>[v[0],v[1],v[2]+w];P.quad(A,B1,t(B1),t(A),[n[0],n[1],0],steel);P.quad([...Q(a,o1-.08),h+z],[...Q(c,o1-.08),e+z],[...Q(c,o1-.08),e+z+w],[...Q(a,o1-.08),h+z+w],[-n[0],-n[1],0],steel);P.quad(t(A),t(B1),[...Q(c,o1-.08),e+z+w],[...Q(a,o1-.08),h+z+w],[0,0,1],steel)}}solids.push([Q(a0,o1),Q(a1-.1,o1)]);show(pic(.5,.5,150,g=>{g.fillStyle='#1c5fae';g.fillRect(0,0,.5,.5);word(g,'RAMP',.25,.17,.15,'#fff','center',.44);arrow(g,.25,.35,.2,-Math.PI/2,'#fff')}),...Q(-3.42,3.86),1.75,n);b(-3.42,3.83,.02,.05,.04,2,steel)}
    // inside: warm walls, lift, desk, notice board
    b(0,.63,F,W*2,.06,2.75,'#e8dcc0',L);for(const e of[-1,1])b(e*W,1.35,F,.06,1.5,2.75,'#cfc3a6',L);b(0,1.35,3.02,W*2,1.5,.05,'#f4eedd',L);b(0,1.35,F,W*2,1.5,.012,'#b5ad9b',L);for(let k=-4;k<=4;k++)b(k*.7,1.35,F+.012,.02,1.5,.002,'#9a927f',L);b(0,1.35,F+.012,W*2,.02,.002,'#9a927f',L);for(const a of[-1.6,0,1.6])b(a,1.4,2.98,1.1,.14,.04,'#fffdf4',L);
    b(-.2,.69,F,1.9,.06,2.32,'#6f777c',L);for(const e of[-1,1]){b(-.2+e*.38,.73,F,.74,.03,2.1,'#aeb5b9',L);for(let k=0;k<4;k++)b(-.2+e*(.12+k*.17),.748,F,.02,.01,2.1,k%2?'#c5cbce':'#959da2',L)}b(-.2,.75,F,.02,.02,2.1,'#4a5156',L);b(-.2,.74,2.44,.5,.03,.16,'#16191c',L);b(-.2,.76,2.48,.14,.02,.08,'#ff7a2a',L);b(.98,.7,1.3,.12,.03,.24,'#40474c',L);b(.98,.72,1.42,.05,.02,.05,'#ffb43c',L);
    show(pic(1,.24,200,g=>{g.fillStyle='#1f7a4a';g.fillRect(0,0,1,.24);word(g,'LIFT',.5,.125,.17,'#fff','center')}),...Q(1.12,.7),2.2,n,.5);b(2.05,1.15,F,1.2,.5,1,'#8a5a36',L);b(2.05,1.15,F+1,1.32,.6,.05,'#d9c9a4',L);b(2.05,1.41,F+.25,.9,.01,.5,'#a5713f',L);b(2,.68,1.75,1.1,.03,.75,'#7a4a33',L);for(let k=0;k<6;k++)b(1.62+(k%3)*.38,.7,1.82+(k/3|0)*.34,.28,.01,.27,k%2?'#f6f5f0':'#dce7f2',L);
    b(-2.05,.69,F,1.05,.04,2.1,'#6b4527',L);b(-2.05,.72,F+.05,.92,.02,1.98,'#94633a',L);show(pic(.9,.24,200,g=>{g.fillStyle='#a81e2c';g.fillRect(0,0,.9,.24);word(g,'MESS',.45,.125,.17,'#fff','center')}),...Q(-2.05,.74),2.62,n);
    // glass front
    b(0,O,2.66,W*2+.3,.2,1.04,T);for(const a of[-W,-1.25,1.25,W])b(a,O,F,.12,.16,2.4,'#e4e7e8');b(0,O,2.6,W*2,.14,.1,'#e4e7e8');for(const e of[-1,1]){b(e*2.08,O,F,1.56,.1,.12,'#e4e7e8');b(e*2.08,O,F+1.05,1.56,.06,.05,'#e4e7e8');for(const a of[.045,1.15])b(e*a,O+.02,F,.075,.07,2.28,steel);for(const[z,k]of[[0,.2],[2.2,.09]])b(e*.6,O+.02,F+z,1.1,.07,k,steel);b(e*.17,O+.14,F+.7,.04,.04,.85,'#f4f6f7');for(const z of[.78,1.42])b(e*.17,O+.09,F+z,.03,.1,.03,'#f4f6f7');
      glass.push([Q(e*.02,O),Q(e*1.2,O),F+.18,F+2.22],[Q(e*1.3,O),Q(e*2.86,O),F+.1,F+2.3]);show(pic(.3,.1,260,g=>{g.fillStyle='#1c5fae';g.fillRect(0,0,.3,.1);word(g,'PUSH',.15,.053,.075,'#fff','center')}),...Q(e*.42,O+.065),F+1.12,n);
      // lamps beside the door
      b(e*(W+.32),O+.02,1.95,.14,.1,.42,dark);b(e*(W+.32),O+.13,1.99,.16,.16,.34,'#fff1cf',L)}
    show(nameBoard('BOYS HOSTEL','',4.6,.56,T),...Q(0,O+.112),3.39,n);show(pic(5.7,.36,200,g=>{g.fillStyle='#f6f4ea';g.fillRect(0,0,5.7,.36);word(g,'Gym and table tennis: top floor   |   Mess: ground floor',2.85,.19,.215,'#14324e','center',5.5)}),...Q(0,O+.112),2.88,n);
    for(const a of[-1.9,1.9]){b(a,3.05,3.62,1.3,.16,.08,'#d8dadb');b(a,3.05,3.6,1.24,.11,.03,'#fff6de',L)}b(0,2.72,F,2.2,.9,.03,'#2f4a3c');show({...nameBoard('GYM AND TABLE TENNIS INSIDE','',5.6,.42,T)},...Q(0,4.06),3.925,n);
    solids.push([Q(-W-.35,O+.1),Q(W+.35,O+.1)],[Q(-W-.35,O+.1),Q(-W-.35,.7)],[Q(W+.35,O+.1),Q(W+.35,.7)]);zones.push([s,.5,3.3,3.3,F])}

  // ---- signposts
  // the admin door lies behind parked cars, a strip too narrow for the squares: there we measure to a point along that wall and add the rest
  function signposts(){const t0=performance.now(),W=walkMap(solids),gate=k=>{const g=GATES.find(q=>q[0]===k),c=[4,0],l=Math.hypot(g[1]-c[0],g[2]-c[1]);return[g[1]+(c[0]-g[1])/l*3,g[2]+(c[1]-g[2])/l*3]},out=i=>room(i).out,D={can:['Canteen',CAN],lib:['Library',out('lib')],gym:['Gym, table tennis',out('gym')],bad:['Badminton hall',out('sport')],it:['IT building',out('admin'),[-.06,.06,.2,.8,.94,1.06].map(f=>side('office',3).P(f,0,3))],foot:['Football ground',centre(FIELD)],girls:['Girls hostel',side('hostel',7).P(.5,0,3)],g1:['Gate 1',gate('Gate 1')],g2:['Gate 2',gate('Gate 2')],g4:['Gate 4',gate('Gate 4')]},F={};
    const w=2.85,rh=.34;for(const p of POSTS){const[x,y]=p.at,q=ROAD[p.road];let m=1e9,t;for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],k=Math.max(0,Math.min(l,(x-a[0])*u[0]+(y-a[1])*u[1])),d=Math.hypot(a[0]+u[0]*k-x,a[1]+u[1]*k-y);if(d<m){m=d;t=u}}
      p.t=t;p.rows=p.go.map(k=>{F[k]||=[D[k][1],...(D[k][2]||[])].map(q=>[W.flood(...q),Math.hypot(q[0]-D[k][1][0],q[1]-D[k][1][1])]);const r=F[k].map(([to,more])=>{const r=W.way(to,x,y);return r&&{...r,m:r.m+more}}).filter(r=>r&&r.p.length>2).sort((a,b)=>a.m-b.m)[0];return r&&r.m>10&&{id:k,name:D[k][0],m:Math.round(r.m/5)*5,a:r.a,p:r.p}}).filter(Boolean).sort((a,b)=>a.m-b.m);
      const n=p.rows.length,H=n*rh+.3,z=2.1,v=[-t[1],t[0]];P.cyl(x,y,.02,.2,.12,'#8d9498',14);P.cyl(x,y,.1,.065,z+H+.05,'#e4e7e8',12);P.cyl(x,y,z+H+.15,.09,.06,C.yellow,12);P.box(x,y,z-.05,v,w+.1,.17,H+.1,'#e4e7e8',true);
      for(const e of[-1,1]){P.box(x+t[0]*e*.32,y+t[1]*e*.32,z+H+.1,v,w*.8,.1,.05,dark,true);P.box(x+t[0]*e*.18,y+t[1]*e*.18,z+H+.11,t,.3,.05,.03,dark);L.box(x+t[0]*e*.32,y+t[1]*e*.32,z+H+.085,v,w*.76,.07,.018,'#fff3d6',true);
        // somebody reading this side looks along -t*e
        const look=Math.atan2(-t[1]*e,-t[0]*e);show(pic(w,H,175,g=>{g.fillStyle=BLUE;g.fillRect(0,0,w,H);g.fillStyle=C.yellow;g.fillRect(0,0,w,.24);word(g,'PCCOE CAMPUS',.1,.125,.15,'#14243a');word(g,'on foot',w-.1,.125,.12,'#14243a','right',0,600);p.rows.forEach((r,i)=>{const c=.27+rh*(i+.5);if(i){g.fillStyle='rgba(255,255,255,.22)';g.fillRect(.1,.27+rh*i-.005,w-.2,.01)}arrow(g,.23,c,.27,Math.round((look-r.a)/(Math.PI/4))*Math.PI/4,YEL);word(g,r.name,.46,c+.008,.2,'#fff','left',1.68);word(g,r.m+' m',w-.1,c+.008,.19,YEL,'right')})}),x+t[0]*e*.09,y+t[1]*e*.09,z+H/2,[t[0]*e,t[1]*e])}
      solids.push([[x-.15,y],[x+.15,y]])}POSTS.ms=performance.now()-t0}

  // ---- south corner of the green ground: board with the plan of the campus on three black posts, lamp with a cable box (Google Maps photo, Nov 2026)
  function corner(){const n=[.1,-.995],u=[.995,.1],q=K(-1.3,1.3),W=2.4,z=1.15,at=(s,o)=>[q[0]+u[0]*s+n[0]*o,q[1]+u[1]*s+n[1]*o];for(const s of[-1.12,0,1.12])P.box(...at(s,-.06),0,u,.07,.07,z+W+(s?0:-.1),'#17191b');P.box(...at(0,-.01),z,u,W,.03,W,'#f4f3ee',true);solids.push([at(-1.2,0),at(1.2,0)]);
    show(pic(W,W,300,plan),...at(0,.02),z+W/2,n);
    {const p=K(5.1,2.2),v=[-.64,-.77],Y='#6f777b';P.cyl(...p,0,.08,5.4,Y,8,.055,false);let x=0,h=5.4;for(let k=0;k<4;k++){const e=1.35-k*.4,l=.45,x1=x+Math.cos(e)*l,h1=h+Math.sin(e)*l,A=(x,h,w)=>[p[0]+v[0]*x-v[1]*w,p[1]+v[1]*x+v[0]*w,h];for(const m of[-1,1]){const d=m<0?.08:0;P.quad(A(x,h,m*.035),A(x1,h1,m*.035),A(x1,h1-.08,m*.035),A(x,h-.08,m*.035),[-v[1]*m,v[0]*m,0],Y);P.quad(A(x,h-d,-.035),A(x,h-d,.035),A(x1,h1-d,.035),A(x1,h1-d,-.035),[0,0,m],Y)}x=x1;h=h1}
      P.box(p[0]+v[0]*(x+.3),p[1]+v[1]*(x+.3),h-.12,v,.75,.24,.1,'#3a3f43',true);L.box(p[0]+v[0]*(x+.35),p[1]+v[1]*(x+.35),h-.135,v,.5,.18,.015,'#fff3d6',true);P.box(p[0]+.02,p[1]-.13,1.5,[1,0],.24,.14,.42,'#8a9094');P.box(p[0]+.02,p[1]-.21,1.55,[1,0],.18,.02,.3,'#1b1d1f');solids.push([[p[0]-.08,p[1]],[p[0]+.08,p[1]]])}
    // standing board at the end of the institute, small board on the first post of the sports ground net (campus video, Aug 2026, 16:53)
    {const p=[53.1,71.4],m=[.35,-.937],w=[.937,.35];for(const e of[-1,1])P.box(p[0]+w[0]*e*.5,p[1]+w[1]*e*.5,0,w,.05,.3,.2,'#8d9498');P.box(...p,.15,w,1.1,.04,1.85,'#d9dbd9',true);const f=pic(1.06,1.8,190,g=>{g.fillStyle='#f6f6f2';g.fillRect(0,0,1.06,1.8);['#1c5fae','#c0392b','#e0a02a'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(.25+i*.28,.16,.07,0,7);g.fill()});word(g,'An Autonomous Institute',.53,.33,.07,'#1c3f66','center',.95);g.fillStyle='#e2541f';g.beginPath();g.moveTo(.06,.8);g.lineTo(.2,.58);g.lineTo(.86,.58);g.lineTo(1,.8);g.lineTo(.86,1.02);g.lineTo(.2,1.02);g.fill();word(g,'MBA',.53,.8,.26,'#fff','center');g.fillStyle='#1c5fae';g.fillRect(.18,1.08,.7,.24);word(g,'ADMISSIONS OPEN',.53,1.2,.1,'#fff','center',.62);arrow(g,.53,1.56,.3,-Math.PI/2,'#c0392b')});for(const e of[1,-1])show(f,p[0]+m[0]*e*.03,p[1]+m[1]*e*.03,1.075,[m[0]*e,m[1]*e]);solids.push([[p[0]-.5,p[1]],[p[0]+.5,p[1]]]);
     const r=[65.4,84.2],d=[-.3,-.954];P.box(r[0]+d[0]*.08,r[1]+d[1]*.08,2.5,[.954,-.3],1.24,.03,.62,'#e9ebea',true);show(pic(1.2,.58,210,g=>{g.fillStyle='#146c74';g.fillRect(0,0,1.2,.58);['SPORTS GROUND','Volleyball court','Cricket practice net'].forEach((t,i)=>word(g,t,.6,.12+i*.18,i?.11:.13,'#fff','center',1.1,i?600:700))}),r[0]+d[0]*.11,r[1]+d[1]*.11,2.81,d)}}
  // the plan itself: drawn from the same map data as the game
  function plan(g){const W=2.4;g.fillStyle='#fbfaf6';g.fillRect(0,0,W,W);g.strokeStyle='#33363a';g.lineWidth=.01;g.strokeRect(.05,.05,W-.1,W-.1);g.beginPath();g.moveTo(.05,.42);g.lineTo(W-.05,.42);g.stroke();for(const[x,c]of[[.22,'#2f5fa8'],[W-.22,'#2a94b8']]){g.fillStyle=c;g.beginPath();g.arc(x,.23,.11,0,7);g.fill();g.fillStyle='#fbfaf6';g.beginPath();g.arc(x,.23,.065,0,7);g.fill()}
    word(g,"PIMPRI CHINCHWAD EDUCATION TRUST'S",W/2,.15,.07,'#3a3f6b','center',1.7);word(g,'PIMPRI CHINCHWAD COLLEGE OF ENGINEERING',W/2,.26,.095,'#4a3f8f','center',1.7);word(g,'Plan of the campus',W/2,.35,.05,'#55595f','center',1.7,600);
    const k=.0044,X=x=>.68+x*k,Y=y=>1.36-y*k,area=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((a,i)=>g[i?'lineTo':'moveTo'](X(a[0]),Y(a[1])));g.closePath();g.fill()};g.lineWidth=.022;g.strokeStyle='#d5d6d6';for(const r of Object.values(ROAD)){g.beginPath();r.forEach((a,i)=>g[i?'lineTo':'moveTo'](X(a[0]),Y(a[1])));g.stroke()}
    area(FIELD,'#3f9a46');area([[66,86],[99,80],[102,140],[60,140]],'#3f9a46');const B=LIST.filter(b=>b.id!=='util');B.forEach((b,i)=>{area(b.p,'#4b8fd0');const c=centre(b.p);word(g,String(i+1),X(c[0]),Y(c[1])+.005,.055,'#fff','center')});
    const x0=1.33,w=.98,h=.085;g.fillStyle='#8a7fc0';g.fillRect(x0,.62,w,h);word(g,'BUILDINGS',x0+w/2,.665,.05,'#fff','center');g.lineWidth=.004;g.strokeStyle='#6a6e74';B.forEach((b,i)=>{const y=.62+h*(i+1);g.strokeRect(x0,y,w,h);word(g,String(i+1),x0+.05,y+.045,.045,'#2b2e33','center');word(g,b.name,x0+.11,y+.045,.045,'#2b2e33','left',.85,600)});const y=.62+h*(B.length+1.6);g.fillStyle='#8cc47a';g.fillRect(x0,y,w,h);word(g,'YOU ARE HERE: GREEN GROUND, SOUTH CORNER',x0+w/2,y+.045,.045,'#1f3a1c','center',.94);g.fillStyle='#d2301f';g.beginPath();g.arc(X(-26.8),Y(-126),.022,0,7);g.fill()}

  function finish(){const H=ay+ar,c=canvas(AW,H),g=c.getContext('2d');for(const p of pics){g.save();g.beginPath();g.rect(p.x,p.y,p.W,p.H);g.clip();g.translate(p.x,p.y);g.scale(p.px,p.px);p.draw(g);g.restore()}
    const t=picture(c),B={p:[],n:[],u:[],i:[]};for(const[p,x,y,h,n,k,lv]of planes){const r=[-n[1],n[0]],a=p.w*k/2,b=p.h*k/2,o=B.p.length/3,u0=(p.x+1)/AW,u1=(p.x+p.W-1)/AW,v0=1-(p.y+p.H-1)/H,v1=1-(p.y+1)/H;for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=x+r[0]*e*a,Y=y+r[1]*e*a;B.p.push(X,h+f*b+(lv===undefined?0:lv-rise(X,Y)),-Y);B.n.push(n[0],0,-n[1]);B.u.push(e<0?u0:u1,f<0?v0:v1)}B.i.push(o,o+1,o+2,o,o+2,o+3)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));q.setIndex(B.i);
    const m=new THREE.Mesh(q,boards=new THREE.MeshStandardMaterial({map:t,roughness:.8,envMapIntensity:.5,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.1}));m.receiveShadow=true;m.userData.level=true;scene.add(m,P.mesh(M.plain),L.mesh(glow=new THREE.MeshBasicMaterial({vertexColors:true}),false));
    const gb=new Batch();const off=attach(gb,true);for(const[a,b,h,k]of glass)gb.quad([...a,h],[...b,h],[...b,k],[...a,k],[.25,-.97,0],'#cfe6ea');const gm=gb.mesh(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.16,roughness:.05,metalness:.2,envMapIntensity:1.3,depthWrite:false,side:THREE.DoubleSide}),false);scene.add(gm);
    // soft light on the ground in front of the hostel door after dark
    const lc=canvas(128,128),lg=lc.getContext('2d'),gr=lg.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,226,170,1)');gr.addColorStop(1,'rgba(255,226,170,0)');lg.fillStyle=gr;lg.fillRect(0,0,128,128);const s=side('boys',0),pm=new THREE.Mesh(new THREE.PlaneGeometry(11,7),pool=new THREE.MeshBasicMaterial({map:picture(lc),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending})),c0=s.P(.5,0,4.6);pm.rotation.set(-Math.PI/2,0,Math.atan2(s.u[1],s.u[0]));pm.position.set(c0[0],.33,-c0[1]);scene.add(pm)}

  // ---- the lift. The cabin stands behind the south wall of the gym floor, so its doors really open into that room.
  function buildLift(){const r=room('gym');if(!r?.g)return null;const[X,Y]=r.c,y0=Y-r.d/2,TOP=LIST.find(b=>b.id==='boys').o.floors-1,u=[1,0];let env=null;r.g.traverse(o=>{for(const m of[].concat(o.material||[]))env||=m.envMap});
    const metal=new THREE.MeshStandardMaterial({vertexColors:true,metalness:env?.85:.2,roughness:.34,envMap:env,envMapIntensity:1.15}),bright=new THREE.MeshBasicMaterial({vertexColors:true}),plain=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,envMap:env,envMapIntensity:.9});
    const S=new Batch(),E=new Batch(),K=new Batch(),cab=new THREE.Group();cab.visible=false;r.g.add(cab);const HW=.65,HH=2.1;
    // front seen from the room
    const F=new Batch(),FE=new Batch();for(const e of[-1,1])F.box(X+e*(HW+.13),y0+.12,.05,u,.26,.2,HH+.3,'#d3d7d9',true);F.box(X,y0+.12,.05+HH,u,HW*2,.2,.3,'#d3d7d9',true);F.box(X,y0+.13,.05,u,HW*2+.1,.3,.02,'#8d9498');F.box(X+1.12,y0+.06,1.02,u,.16,.04,.34,'#b9bfc3',true);FE.box(X+1.12,y0+.085,1.22,u,.055,.02,.055,'#ffb43c',true);FE.box(X+1.12,y0+.085,1.09,u,.055,.02,.055,'#fff3d6',true);
    r.g.add(F.mesh(metal,false),FE.mesh(bright,false));const sg=ctx.sign('',1.9,.32,{bg:'#1f7a4a',ink:'#ffffff',lines:['LIFT DOWN  -  WAY OUT']});sg.position.set(X,2.72,-(y0+.09));sg.rotation.y=Math.PI;sg.material.emissive=new THREE.Color('#ffffff');sg.material.emissiveMap=sg.material.map;sg.material.emissiveIntensity=.35;r.g.add(sg);
    const leaf=(e,y)=>{const b=new Batch();b.box(0,0,0,u,HW,.035,HH,'#c3c9cc',true);for(let k=-1;k<=1;k++)for(const f of[-1,1])b.box(k*.2,f*.019,.04,u,.012,.004,HH-.08,'#8f979c');b.box(-e*(HW/2-.012),0,0,u,.022,.04,HH,'#5d666b');const m=b.mesh(metal,false);m.position.set(X+e*HW/2,.06,-y);m.userData.e=e;return m},outer=[-1,1].map(e=>leaf(e,y0+.06)),inner=[-1,1].map(e=>leaf(e,y0-.1));r.g.add(...outer);cab.add(...inner);
    // cabin
    const W=.86,D=1.86,H=2.38,b=(x,y,h,l,d,k,c,B=S)=>B.box(X+x,y0+y,h,u,l,d,k,c,true);for(const e of[-1,1]){b(e*(W+.02),-D/2-.14,.05,.04,D,H,'#aab1b5');for(let k=0;k<4;k++)b(e*(W-.004),-.34-k*.44,.12,.012,.4,H-.2,k%2?'#bcc3c6':'#c8ced0');b(e*(W-.05),-D/2-.14,.92,.035,D-.3,.05,'#eef1f2');b(e*(HW+.12),-.16,.05,.24,.05,H,'#b9c0c3')}b(0,-.16,.05+HH,HW*2,.05,H-HH,'#b9c0c3');b(0,-D-.14,.05,W*2,.04,H,'#9aa2a6');b(0,-D/2-.14,.03,W*2,D,.03,'#4a4d50',K);b(0,-D/2-.14,.05+H,W*2+.1,D+.1,.04,'#e9ebea',K);for(const e of[-.42,.42])b(e,-D/2-.14,H+.02,.2,1.3,.03,'#fffaf0',E);b(0,-.1,.045,HW*2,.2,.016,'#777f84');
    // button panel on the right wall
    b(W-.02,-.62,.95,.03,.26,.78,'#e3e6e7');for(let k=0;k<=TOP;k++)b(W-.04,-.55-(k%3)*.07,1.02+(k/3|0)*.115,.02,.045,.045,k===TOP?'#ffb43c':'#f7f4ea',E);cab.add(S.mesh(metal,false),E.mesh(bright,false),K.mesh(plain,false));
    const nc=canvas(256,96),ng=nc.getContext('2d'),nt=picture(nc),num=new THREE.Mesh(new THREE.PlaneGeometry(.5,.19),new THREE.MeshBasicMaterial({map:nt}));num.position.set(X,.05+HH+.13,-(y0-.19));cab.add(num);
    const num2=new THREE.Mesh(new THREE.PlaneGeometry(.42,.16),num.material);num2.position.set(X,2.29,-(y0+.226));num2.rotation.y=Math.PI;r.g.add(num2);let shown='';const floor=(f,dir)=>{const k=f+'|'+dir;if(k===shown)return;shown=k;ng.fillStyle='#0f1113';ng.fillRect(0,0,256,96);word(ng,f?String(f):'G',150,50,80,'#ff8a2a','center');if(dir)arrow(ng,62,48,62,dir>0?0:Math.PI,'#ff8a2a');nt.needsUpdate=true};floor(TOP,0);
    // the ground floor lobby as seen from the lift
    const vc=canvas(512,512),vt=picture(vc),view=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:vt}));view.position.set(X,1.62,-(y0+1.05));cab.add(view);const paintView=()=>{const g=vc.getContext('2d'),t=ctx.time(),f=(c,...q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};f('#e8dcc0',0,0,512,0,512,512,0,512);f('#f4eedd',0,0,512,0,400,110,112,110);f('#b5ad9b',0,512,512,512,400,372,112,372);const sky=['#a9cbe8','#e8b48a','#141c30','#a7b0b6'][t],gd=['#c9b489','#b08a62','#26241f','#8d8878'][t];f(sky,120,130,392,130,392,290,120,290);f(['#6f9450','#6a7038','#121a14','#5c7a50'][t],120,262,392,262,392,310,120,310);f(gd,120,300,392,300,392,368,120,368);g.strokeStyle='#e4e7e8';g.lineWidth=9;for(const x of[120,190,256,322,392]){g.beginPath();g.moveTo(x,128);g.lineTo(x,370);g.stroke()}g.beginPath();g.moveTo(118,132);g.lineTo(394,132);g.moveTo(118,370);g.lineTo(394,370);g.stroke();f('#fffdf4',220,40,292,40,284,58,228,58);f('#8a5a36',420,330,512,350,512,470,420,410);vt.needsUpdate=true};
    // the ride: takes the camera like a game does, so Esc, Space and tap all end it safely
    const cam=ctx.cam,me=ctx.me,ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},doors=k=>{for(const m of[...outer,...inner])m.position.x=X+m.userData.e*(HW/2+k*(HW-.02))};let tap=null;
    const clean=()=>{cab.visible=false;doors(0);floor(TOP,0);if(tap){ctx.cv.removeEventListener('pointerdown',tap);tap=null}const q=document.getElementById('quit');if(q)q.style.visibility=''};
    const ride=down=>({mod:{room:'gym'},label:'',t:0,down,at:0,start(){const G=window.__g;if(!down)G.enter(r);this.t=0;this.at=performance.now();paintView();cab.visible=true;floor(down?TOP:0,0);document.getElementById('quit').style.visibility='hidden';tap=()=>G.match===this&&G.endMatch();ctx.cv.addEventListener('pointerdown',tap);
        const d=document.createElement('div');d.textContent=down?'Going down. Space or tap to skip':'Going up to the top floor. Space or tap to skip';d.style.cssText='position:absolute;left:50%;bottom:28px;transform:translateX(-50%);background:var(--bg,#f5f5f0);color:var(--ink,#16202e);border-radius:10px;padding:10px 16px;font-weight:600;text-align:center;width:max-content;max-width:calc(100% - 48px)';const k=this.dim=document.createElement('div');k.style.cssText='position:absolute;inset:-60px;background:#0b0d10;opacity:0';ctx.ui.append(k,d);
        const go=down?.55:1,run=down?.95:1.35;ctx.beep(150,down?.05:.4,.5,.05,'triangle',95);ctx.beep(58,go,run,.16,'sawtooth',down?46:74);ctx.beep(116,go,run,.07,'triangle',down?92:148);for(let i=0;i<4;i++)ctx.beep(61+i,go+i*run/4,run/3,.09,'triangle');ctx.beep(1040,go+run,.5,.12);ctx.beep(780,go+run+.16,.7,.12);ctx.beep(95,go+run+.05,.5,.05,'triangle',150);
        // if anything else takes over (a game with a friend, the big map), put the lift away
        const watch=()=>{if(G.match===this)requestAnimationFrame(watch);else if(!G.match||G.match.lift!==1)clean()};requestAnimationFrame(watch);this.draw()},lift:1,
      update(dt){const G=window.__g,n=performance.now();this.t+=Math.max(dt,Math.min(.2,(n-this.at)/1000));this.at=n;if(G.room!==r||ctx.key.Space||ctx.key.Enter||this.t>(down?2.15:3.35))return G.endMatch();this.draw()},
      draw(){const t=this.t,shutAt=down?.55:1,openAt=down?1.5:2.35;view.visible=down?t>1:t<1.5;doors(t<openAt?1-ease((t-(down?.05:.4))/(shutAt-(down?.05:.4))):ease((t-openAt)/.6));const k=Math.max(0,Math.min(1,(t-shutAt)/(openAt-.1-shutAt)));floor(Math.round((down?1-ease(k):ease(k))*TOP),k>0&&k<1?down?-1:1:0);
        const w=down?0:ease((t-2.65)/.7),j=k>0&&k<1?Math.sin(t*47)*.0022:0;cam.position.set(X,1.62+.08*w+j,-(y0-1.62+(1.62+1.4)*w));cam.rotation.set(.06*(1-w),0,0,'YXZ');me.x=X;me.y=r.start[1];me.yaw=0;this.dim.style.opacity=down?ease((t-1.9)/.25):0},
      stop(){clean();const G=window.__g;if(G.room!==r)return;if(down)G.leave();else{[me.x,me.y]=r.start;me.yaw=0}}});
    // game.js asks this first when a door is used. true = the lift takes care of it
    ctx.lift=(q,down)=>{if(q!==r||down&&window.__g.room!==r)return false;window.__g.startMatch(ride(!!down));return true};return{doors,cab,clean}}
}
let boards,glow,pool;
