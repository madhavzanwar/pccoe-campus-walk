// All vehicles: scooters, motorbikes, bicycles, cars, auto rickshaws, and the old blue car. Every shape is made here in code.
// Own axes of a vehicle: +x = front, y = up, z = right side, wheels stand on y = 0. Sizes in metres.
// Every kind has three shapes: full (close), middle and simple (far). All vehicles of a kind are drawn together, and all kinds share one material.
import * as THREE from 'three';
import {seen,lens} from './speed.js';
import {U} from './look.js';
const PI=Math.PI,lin=new THREE.Color(),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// looks: colour, roughness, metal, kind (0 plain, 1 painted: takes the colour of that vehicle, 2 number plate, 3 lamp)
const K=(c,r,m=0,k=0)=>{lin.set(c);return{c:[lin.r,lin.g,lin.b],r,m,k}};
const paint=K('#ffffff',.3,.12,1),dark=K('#1b1c1f',.62),black=K('#0d0e10',.5),rubber=K('#17181a',.93),seat=K('#1d1c1d',.72),glass=K('#10161b',.06,.35),chrome=K('#d3d7da',.16,.95),steel=K('#8d9296',.42,.8),engine=K('#6c7073',.55,.6),plate=K('#f3f3ee',.5,0,2),plateY=K('#f2c418',.5,0,2),lamp=K('#e9ecea',.1,.3,3),tail=K('#a3130f',.2,0,3),amber=K('#d9760f',.25),gap=K('#0b0c0d',.9),mat=K('#26272a',.9),alloy=K('#a4a9ad',.35,.75),grey=K('#55595d',.6,.1),red=K('#a3231f',.35);
// smooth line through points [x,v]
const FACES={alloy:[1036,1536],steel:[1036,1792],moto:[1280,1536],scoot:[1280,1792],lamp:[0,1791]};
const curve=q=>{const p=[...q].sort((a,b)=>a[0]-b[0]);return x=>{const n=p.length;if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const s=j=>j<=0||j>=n-1?0:(()=>{const a=(p[j][1]-p[j-1][1])/(p[j][0]-p[j-1][0]),b=(p[j+1][1]-p[j][1])/(p[j+1][0]-p[j][0]);return a*b<=0?0:2*a*b/(a+b)})();
  const e=j=>(p[j+1][1]-p[j][1])/(p[j+1][0]-p[j][0]),h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,A=i===0?e(0):s(i),B=i===n-2?e(n-2):s(i+1),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p[i][1]+(t3-2*t2+t)*h*A+(3*t2-2*t3)*p[i+1][1]+(t3-t2)*h*B}};
class Shape{
  constructor(){this.p=[];this.n=[];this.c=[];this.l=[];this.u=[];this.a=[];this.i=[];this.ax=null}
  vert(p,n,m,uv){const k=this.p.length/3;this.p.push(...p);this.n.push(...n);this.c.push(...m.c);this.l.push(m.r,m.m,m.k===1||m.k===4?1:0,m.k===3||m.k===4?1:0);this.u.push(...(uv||[.985,.02]));this.a.push(...(this.ax||[0,0,0]));return k}
  // a net of points P[row][col] with smooth light. m = look, or (row,col)=>look (null leaves a hole). Faces look away from the middle; turn = the other way
  net(P,m,{turn=false,wrap=false,uv=null}={}){const R=P.length,C=P[0].length,f=typeof m==='function'?m:()=>m,N=P.map(r=>r.map(()=>[0,0,0])),same=new Map(),key=p=>p.map(v=>Math.round(v*2e4)).join();
    let mx=0,my=0,mz=0;for(const r of P)for(const p of r){mx+=p[0];my+=p[1];mz+=p[2]}mx/=R*C;my/=R*C;mz/=R*C;
    const tri=[],fn=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2];return[y*Z-z*Y,z*X-x*Z,x*Y-y*X]};let sgn=0;
    for(let i=0;i<R-1;i++)for(let j=0;j<(wrap?C:C-1);j++){const J=(j+1)%C,q=[[i,j],[i,J],[i+1,J],[i+1,j]];for(const t of[[0,1,2],[0,2,3]]){const v=t.map(k=>q[k]),[a,b,c]=v.map(k=>P[k[0]][k[1]]),w=fn(a,b,c);if(Math.hypot(...w)<1e-9)continue;tri.push([v,i,j]);sgn+=w[0]*(a[0]-mx)+w[1]*(a[1]-my)+w[2]*(a[2]-mz);for(const k of v){const o=N[k[0]][k[1]];o[0]+=w[0];o[1]+=w[1];o[2]+=w[2]}}}
    for(let i=0;i<R;i++)for(let j=0;j<C;j++){const k=key(P[i][j]),o=same.get(k);if(o){const n=N[i][j];o[0]+=n[0];o[1]+=n[1];o[2]+=n[2];N[i][j]=o}else same.set(k,N[i][j])}
    const s=(sgn<0?-1:1)*(turn?-1:1),id=new Map();for(const[v,i,j]of tri){const M=f(i,j);if(!M)continue;const w=v.map(([a,b])=>{const t=uv?.(i,j,P[a][b]),k=a+','+b+','+M.c+M.r+M.k+(t||'');if(!id.has(k)){const n=N[a][b],l=Math.hypot(...n)||1;id.set(k,this.vert(P[a][b],n.map(x=>s*x/l),M,t))}return id.get(k)});s>0?this.i.push(w[0],w[1],w[2]):this.i.push(w[0],w[2],w[1])}
    return this}
  // skin over rings. q = [[at,low,high,half width,roundness],...] along axis 'x' (default) or 'y' (then low/high = back/front)
  skin(q,m,seg=12,{ax='x',cap=true,n=2.6,mid=0}={}){const ring=([x,a,b,w,e=n],k=1)=>Array.from({length:seg},(_,j)=>{const t=(j+.5)/seg*2*PI,c=Math.cos(t),s=Math.sin(t),z=mid+Math.sign(c)*Math.abs(c)**(2/e)*w*k,y=(a+b)/2+Math.sign(s)*Math.abs(s)**(2/e)*(b-a)/2*k;return ax==='x'?[x,y,z]:[y,x,z]});
    const P=q.map(r=>ring(r));if(cap){P.unshift(ring(q[0],0));P.push(ring(q[q.length-1],0))}return this.net(P,m,{wrap:true})}
  ball(x,y,z,a,b,c,m,u=10,v=6){const P=[];for(let i=0;i<=v;i++){const t=i/v*PI;P.push(Array.from({length:u},(_,j)=>{const k=j/u*2*PI;return[x+Math.cos(t)*a,y+Math.sin(t)*Math.cos(k)*b,z+Math.sin(t)*Math.sin(k)*c]}))}return this.net(P,m,{wrap:true})}
  lens(x,y,z,a,b,c,u=14,v=4){const P=[];for(let i=0;i<=v;i++){const t=i/v*PI*.5;P.push(Array.from({length:u},(_,j)=>{const k=j/u*2*PI;return[x+Math.cos(t)*a,y+Math.sin(t)*Math.cos(k)*b,z+Math.sin(t)*Math.sin(k)*c]}))}const o=FACES.lamp;return this.net(P,{c:[1,1,1],r:1,m:.1,k:3},{wrap:true,uv:(i,j,p)=>[(o[0]+128+(p[2]-z)/c*122)/2048,1-(o[1]+128-(p[1]-y)/b*122)/2048]})}
  // round bar along points
  bar(p,r,m,seg=6,cap=true){const P=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),x=new THREE.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),y=d.clone().cross(x),R=Array.isArray(r)?r[i]:r;return Array.from({length:seg},(_,j)=>{const t=j/seg*2*PI,c=Math.cos(t)*R,s=Math.sin(t)*R;return[q[0]+x.x*c+y.x*s,q[1]+x.y*c+y.y*s,q[2]+x.z*c+y.z*s]})});
    this.net(P,m,{wrap:true});if(cap)for(const e of[0,P.length-1])this.net([P[e].map(()=>p[e]),P[e]],m,{wrap:true,turn:this.away(P[e],p[e],p[e?e-1:1])});return this}
  away(R,c,back){/* a flat end must look away from the bar */const a=R[0],b=R[1],w=[(a[1]-c[1])*(b[2]-c[2])-(a[2]-c[2])*(b[1]-c[1]),(a[2]-c[2])*(b[0]-c[0])-(a[0]-c[0])*(b[2]-c[2]),(a[0]-c[0])*(b[1]-c[1])-(a[1]-c[1])*(b[0]-c[0])],d=w[0]*(c[0]-back[0])+w[1]*(c[1]-back[1])+w[2]*(c[2]-back[2]);return d>0}
  box(x,y,z,a,b,c,m){const f=(p,n)=>{const k=p.map(q=>this.vert(q,n,m));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])},A=a/2,B=b/2,D=c/2;
    for(const s of[-1,1]){const w=q=>s>0?q:q.reverse();f(w([[x+s*A,y-B,z+D],[x+s*A,y-B,z-D],[x+s*A,y+B,z-D],[x+s*A,y+B,z+D]]),[s,0,0]);f(w([[x-A,y+s*B,z+D],[x+A,y+s*B,z+D],[x+A,y+s*B,z-D],[x-A,y+s*B,z-D]]),[0,s,0]);f(w([[x-A,y-B,z+s*D],[x+A,y-B,z+s*D],[x+A,y+B,z+s*D],[x-A,y+B,z+s*D]]),[0,0,s])}return this}
  // number plate, looking to the front (s=1) or back (s=-1), leaning back by t. two = two lines of text
  plate(x,y,s,w,h,m=plate,two=false,t=0){const n=[s*Math.cos(t),Math.sin(t),0],d=Math.sin(t)*h/2*s,U0=.75+(two?.408:.004)/4,U1=.75+(two?.59:.388)/4,q=[[x+d,y-h/2,s*w/2,U0,1/8],[x+d,y-h/2,-s*w/2,U1,1/8],[x-d,y+h/2,-s*w/2,U1,0],[x-d,y+h/2,s*w/2,U0,0]],k=q.map(v=>this.vert(v.slice(0,3),n,m,[v[3],.25-v[4]*.245-.0005]));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3]);return this}
  // wheel round an axle (x,z), r = outside, w = wide. style: 'alloy' | 'steel' | 'wire' ; all its points turn when the vehicle rolls
  wheel(x,z,r,w,d,style,rim=.66,hub=alloy){this.ax=[x,r,1];const s=[24,14,8][d],R=r*rim,h=w/2,pr=d===2?[[R,-h],[r,-h],[r,h],[R,h]]:d===1?[[R,-h*.8],[r*.93,-h],[r,-h*.5],[r,h*.5],[r*.93,h],[R,h*.8]]:[[R,-h*.72],[r*.8,-h],[r*.94,-h*.9],[r,-h*.45],[r,h*.45],[r*.94,h*.9],[r*.8,h],[R,h*.72]];
    const turn=(a,b)=>Array.from({length:s},(_,j)=>{const t=j/s*2*PI;return[x+Math.cos(t)*a,r+Math.sin(t)*a,z+b]});this.net(pr.map(([a,b])=>turn(a,b)),rubber,{wrap:true});
    const face=(b,sd)=>{const M={c:[1,1,1],r:1,m:.55,k:5},o=this.fa||[...(FACES[style]||FACES.steel),256,2048],U=(c,e)=>[(o[0]+o[2]*(.5+c*.484))/o[3],1-(o[1]+o[2]*(.5-e*.484))/o[3]],k=turn(R*1.01,b).map((p,j)=>this.vert(p,[0,0,sd],M,U(Math.cos(j/s*2*PI),Math.sin(j/s*2*PI)))),m=this.vert([x,r,z+b],[0,0,sd],M,U(0,0));for(let j=0;j<s;j++)sd>0?this.i.push(m,k[j],k[(j+1)%s]):this.i.push(m,k[(j+1)%s],k[j])};
    if(style==='wire'&&d<2){for(let j=0,n=d?8:18;j<n;j++){const t=j/n*2*PI,q=t+(j%2?.35:-.35);this.bar([[x+Math.cos(t)*R,r+Math.sin(t)*R,z],[x+Math.cos(q)*r*.1,r+Math.sin(q)*r*.1,z+(j%4<2?1:-1)*h*.5]],d?.004:.0022,steel,3,false)}this.net([[R*1.02,-h*.6],[R*.95,0],[R*1.02,h*.6]].map(([a,b])=>turn(a,b)),chrome,{wrap:true,turn:true});this.bar([[x,r,z-h*.9],[x,r,z+h*.9]],r*.13,steel,8)}
    else for(const sd of[-1,1]){face(sd*h*(d===2?.98:.52),sd);if(d===0){this.net([[R*1.03,h*.74],[R*.965,h*.8],[R*.93,h*.52]].map(([e,b])=>turn(e,sd*b)),hub,{wrap:true});this.ball(x,r,z+sd*h*.5,R*.17,R*.17,h*.22,hub,8,4)}}
    this.ax=null;return this}
  done(){const g=new THREE.BufferGeometry(),A=(n,a,s,T=Float32Array,z=1)=>g.setAttribute(n,z===1?new THREE.BufferAttribute(new T(a),s):new THREE.BufferAttribute(new T(a.map(v=>Math.round(cl(v,-1)*z))),s,true));A('position',this.p,3);A('normal',this.n.length?this.n.flatMap((v,i)=>i%3===2?[v,0]:[v]):[],4,Int8Array,127);A('color',this.c,3,Uint16Array,65535);A('look',this.l,4,Uint8Array,255);A('uv',this.u,2);A('axle',this.a,3);g.setIndex(this.i);g.computeBoundingSphere();return g}
}
// ---------- two wheels ----------
export const GRIP=[.37,1.0,.285],FOOT=[.13,.43,.115];// where the hands and the ankles of a scooter rider go
const mirror=(g,d,x,y,z,s,m=dark)=>{g.bar([[x,y,s*z],[x-.01,y+.1,s*(z+.045)],[x-.03,y+.16,s*(z+.06)]],.006,m,5,false);if(d<2)g.ball(x-.035,y+.19,s*(z+.075),.018,.042,.062,m,d?7:12,d?4:6);if(d===0){const k=g.p.length;g.ball(x-.047,y+.19,s*(z+.075),.008,.036,.055,chrome,12,4)}};
const bars=(g,d)=>{// handlebar cover, meter, grips, levers and mirrors of the scooter
  g.net((d===2?[-.13,.13]:d?[-.15,-.07,.07,.15]:[-.17,-.13,-.07,0,.07,.13,.17]).map((z,i,a)=>{const k=1-.62*(Math.abs(z)/.17)**2.2;return Array.from({length:d?8:14},(_,j)=>{const t=j/(d?8:14)*2*PI;return[.395+Math.cos(t)*.085*k+(Math.cos(t)>0?.03*k:0),.985+Math.sin(t)*.075*k,z]})}),paint,{wrap:true});
  g.lens(.475,.985,0,.058,.064,.1,d?8:16,d?2:4);if(d<2)g.ball(.33,1.035,0,.05,.022,.085,black,d?6:12,4);if(!d){g.ball(.322,1.047,0,.034,.015,.058,K('#cfd8da',.15),12,4);g.box(.3,1.02,.13,.02,.02,.03,red)}
  for(const s of[-1,1]){g.bar([[.385,.99,s*.13],[.378,1,s*.2],[.365,1,s*.36]],.0165,d<2?rubber:dark,d?6:10);if(d===0){g.bar([[.41,.995,s*.17],[.44,.99,s*.21],[.43,.985,s*.345]],.0055,chrome,5);g.ball(.365,1,s*.362,.02,.02,.012,black,8,4);g.box(.385,1,s*.185,.045,.05,.04,black)}if(d<2)mirror(g,d,.385,1.01,.16,s)}};
const stand=(g,d)=>{if(d<2)g.bar([[-.12,.27,-.1],[-.04,.0,-.24]],.009,steel,5)};
export const scooter=d=>{const g=new Shape(),S=[16,10,6][d],q=[
   // body under the seat, rising to the tail
   ];
  g.skin([[-.905,.655,.71,.035],[-.88,.6,.745,.085],[-.8,.51,.775,.135],[-.66,.42,.785,.17],[-.48,.36,.775,.182],[-.3,.325,.75,.17],[-.17,.31,.71,.13],[-.1,.31,.64,.1]].filter((_,i)=>d<2||i%2===0||i===7),paint,S,{n:3});
  g.skin([[-.8,.765,.815,.08],[-.76,.765,.85,.125],[-.6,.765,.862,.15],[-.42,.765,.845,.15],[-.33,.755,.808,.15],[-.16,.735,.8,.135],[-.05,.715,.775,.1],[-.02,.71,.74,.06]].filter((_,i)=>d<2||i%2===1),seat,S,{n:3.2});
  g.skin([[-.2,.255,.33,.13],[-.12,.255,.335,.165],[.1,.255,.33,.17],[.26,.26,.335,.165],[.33,.29,.4,.15]],paint,d?6:10,{n:4});if(d<2)g.skin([[-.13,.33,.342,.14],[.27,.332,.346,.145]],mat,8,{n:7});
  // leg shield, curved from the floor to the handle
  g.skin([[.3,.27,.4,.14],[.36,.27,.455,.175],[.5,.285,.49,.2],[.66,.285,.475,.205],[.8,.295,.455,.185],[.89,.32,.43,.14],[.94,.345,.42,.08]].filter((_,i)=>d<2||i%2===0),paint,S,{ax:'y',n:2.7});
  if(d<2){g.skin([[.36,.255,.3,.13],[.42,.258,.3,.165],[.52,.268,.31,.186],[.66,.268,.31,.19],[.8,.28,.32,.168],[.87,.3,.33,.13]].filter((_,i)=>!d||i%2),dark,d?8:16,{ax:'y',n:3.4});if(!d){g.skin([[.5,.225,.28,.13],[.6,.222,.28,.14],[.63,.24,.28,.12]],dark,12,{ax:'y',n:4});for(const s of[-1,1]){g.bar([[-.2,.665,s*.128],[-.45,.7,s*.174],[-.7,.715,s*.158],[-.88,.7,s*.075]],.006,gap,4,false);g.bar([[-.19,.45,s*.137],[-.45,.47,s*.186],[-.7,.52,s*.166],[-.86,.6,s*.09]],.006,gap,4,false)}}g.skin([[-.74,.385,.44,.12],[-.5,.33,.41,.172],[-.28,.3,.38,.165],[-.17,.29,.35,.13]],dark,d?8:12,{n:3.4});for(const s of[-1,1])g.ball(.45,.7,s*.13,.035,.03,.045,d?amber:lamp,8,4);g.skin([[.58,.47,.505,.05],[.74,.46,.5,.075],[.78,.45,.485,.05]],dark,8,{ax:'y',n:3})}
  g.bar([[.615,.24,.055],[.5,.6,.045],[.41,.93,.02]],.014,steel,d?4:7,false);if(d<2)g.bar([[.615,.24,-.055],[.5,.6,-.045]],.014,steel,d?4:7,false);
  // front mudguard over the wheel
  {const P=[],n=d===2?4:d?7:12,c=d?5:9;for(let i=0;i<=n;i++){const a=lerp(-.05,2.75,i/n),k=.55+.45*Math.sin(cl(i/n,.06,.94)*PI);P.push(Array.from({length:c},(_,j)=>{const t=lerp(-1,1,j/(c-1)),r=.262+(1-t*t)*.035-(Math.abs(t)>.9?.05:0);return[.615+Math.cos(a)*r,.225+Math.sin(a)*r,t*.078*k]}))}g.net(P,paint)}
  bars(g,d);
  g.wheel(.615,0,.225,.092,d,'scoot',.64);g.wheel(-.6,0,.222,.1,d,'scoot',.64);
  // engine cover on the left, silencer on the right
  g.skin([[-.68,.16,.29,.03],[-.6,.13,.33,.045],[-.42,.15,.36,.05],[-.22,.18,.36,.045],[-.16,.22,.33,.03]],engine,d?6:10,{mid:-.115,n:3});
  if(d<2){g.skin([[-.9,.24,.33,.03],[-.86,.22,.345,.052],[-.55,.19,.31,.052],[-.45,.19,.27,.03]],d?engine:dark,d?6:10,{mid:.14});if(!d){g.skin([[-.83,.235,.35,.012],[-.6,.21,.325,.012]],chrome,8,{mid:.19,n:4});g.bar([[-.91,.285,.14],[-.93,.285,.14]],.015,black,6)}
   g.bar([[-.5,.8,.165],[-.72,.84,.17],[-.88,.83,.1],[-.88,.83,-.1],[-.72,.84,-.17],[-.5,.8,-.165]],.011,d?dark:steel,d?4:6);
   g.skin([[-.79,.3,.47,.055],[-.74,.32,.5,.06]],dark,6,{n:5})}
  g.ball(-.895,.69,0,.03,.04,.085,tail,d?6:12,d?3:5);if(d<2){for(const s of[-1,1])g.ball(-.865,.665,s*.115,.03,.025,.03,amber,7,4);g.plate(-.918,.55,-1,.2,.1,plate,true,.12);g.bar([[-.905,.6,0],[-.905,.47,0]],.02,dark,4);g.plate(.505,.42,1,.2,.06,plate,false,.15)}
  stand(g,d);return g};
export const motorbike=d=>{const g=new Shape(),S=[14,9,6][d],W=.64;
  g.wheel(W,0,.3,.08,d,'moto',.76,grey);g.wheel(-W,0,.3,.095,d,'moto',.74,grey);
  // tank, side panel, seat, tail
  g.skin([[-.12,.7,.8,.07],[-.05,.68,.87,.11],[.08,.68,.915,.145],[.22,.7,.92,.15],[.33,.73,.89,.12],[.39,.77,.85,.06]].filter((_,i)=>d<2||i%2),paint,S,{n:2.5});if(!d)g.ball(.16,.925,0,.045,.012,.045,chrome,10,4);
  g.skin([[-.86,.795,.845,.08],[-.8,.785,.862,.12],[-.5,.755,.84,.135],[-.3,.735,.805,.14],[-.14,.735,.8,.115],[-.05,.76,.8,.06]].filter((_,i)=>d<2||i%2),seat,S,{n:3.4});
  g.skin([[-.95,.76,.81,.04],[-.85,.69,.79,.095],[-.6,.6,.77,.115],[-.38,.5,.74,.12],[-.2,.5,.72,.09]],paint,d?7:12,{n:3});
  // frame, engine with fins, silencer
  g.bar([[.42,.86,0],[.3,.52,0],[.2,.24,0],[-.2,.24,0]],.022,dark,d?4:7,false);g.bar([[-.2,.3,.08],[-W,.3,.09]],.018,dark,4);g.bar([[-.2,.3,-.08],[-W,.3,-.09]],.018,dark,4);
  g.skin([[-.2,.25,.42,.1],[-.12,.22,.46,.13],[.08,.22,.45,.13],[.16,.26,.4,.1]],engine,d?7:12,{n:3.2});
  if(d<2){for(let i=0,n=d?3:8;i<n;i++)g.skin([[.045+i*(d?.022:.0082),0,1,1]].flatMap(()=>[[.06+i*(d?.02:.008),.45+i*(d?.065:.026),.45+i*(d?.065:.026)+(d?.03:.009),.082],[.215+i*(d?.02:.008),.455+i*(d?.065:.026),.455+i*(d?.065:.026)+(d?.03:.009),.082]]),K('#3c3f42',.5,.5),8,{n:8});g.box(.15,.54,0,.11,.2,.12,dark);if(!d)for(const s of[-1,1])g.ball(-.05,.33,s*.13,.075,.075,.03,steel,12,5)}else g.box(.14,.55,0,.14,.22,.15,engine);
  g.bar([[.2,.5,.05],[.27,.34,.09],[.1,.2,.12],[-.3,.22,.15]],.017,d?steel:chrome,d?4:7,false);g.bar([[-.28,.215,.15],[-.36,.22,.155],[-.8,.32,.17],[-.84,.33,.17]],[.02,.042,.045,.025],d?steel:chrome,d?6:10);
  // forks, shocks, mudguards
  for(const s of d<2?[-1,1]:[1]){g.bar([[W,.3,s*.065],[.52,.58,s*.065]],.022,d?dark:grey,d?4:8,false);g.bar([[.52,.58,s*.065],[.4,.9,s*.065]],.014,chrome,d?4:7,false);if(d<2){g.bar([[-.6,.34,s*.1],[-.5,.7,s*.11]],.013,chrome,5,false);g.bar([[-.585,.4,s*.1],[-.515,.64,s*.11]],d?.028:.026,d?dark:red,d?5:8);g.bar([[-.02,.25,s*.12],[-.02,.25,s*.24]],.013,rubber,6)}}
  const guard=(x,a0,a1,r,w,m)=>{const P=[],n=d===2?3:d?6:10;for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);P.push([-1,-.6,0,.6,1].map(t=>[x+Math.cos(a)*(r+(1-t*t)*.018),.3+Math.sin(a)*(r+(1-t*t)*.018),t*w]))}g.net(P,m)};guard(W,.35,2.5,.325,.06,paint);guard(-W,1.1,3.3,.335,.07,dark);
  // lamp cover, handle, meters
  g.skin([[.4,.83,.98,.07],[.48,.8,1.01,.11],[.55,.82,.99,.105]],paint,d?7:12,{n:2.6});g.lens(.545,.9,0,.05,.078,.092,d?8:16,d?2:4);
  g.bar([[.28,.985,.36],[.33,1,.24],[.4,.97,.08],[.4,.97,-.08],[.33,1,-.24],[.28,.985,-.36]],.012,d?dark:steel,d?4:6);for(const s of[-1,1]){g.bar([[.325,1,s*.25],[.28,.985,s*.37]],.017,rubber,d?5:9);if(!d)g.bar([[.36,1,s*.22],[.35,.985,s*.35]],.005,chrome,4);if(d<2){mirror(g,d,.33,1.005,.2,s);g.bar([[.5,.86,s*.1],[.5,.86,s*.17]],.01,dark,4);g.ball(.5,.86,s*.185,.035,.022,.025,amber,7,4);g.bar([[-.88,.72,s*.06],[-.88,.72,s*.14]],.01,dark,4);g.ball(-.88,.72,s*.155,.035,.022,.025,amber,7,4)}}
  if(!d){for(const s of[-1,1])g.ball(.42,1.025,s*.045,.02,.035,.038,black,10,4);g.skin([[-.6,.36,.44,.012],[-.25,.3,.42,.012]],dark,8,{mid:-.115,n:4})}
  g.ball(-.95,.785,0,.03,.035,.065,tail,d?6:10,4);if(d<2){g.bar([[-.62,.85,.12],[-.85,.9,.11],[-.93,.88,0],[-.85,.9,-.11],[-.62,.85,-.12]],.011,d?dark:chrome,d?4:6);g.plate(-.975,.62,-1,.2,.1,plate,true,.2);g.bar([[-.95,.77,0],[-.955,.56,0]],.02,dark,4);g.plate(.72,.64,1,.2,.06,plate,false,.2)}
  stand(g,d);return g};
export const bicycle=d=>{const g=new Shape(),t=(a,b,r=.015,m=paint)=>g.bar([a,b],r,m,d?4:7,false);
  for(const x of[.52,-.52])g.wheel(x,0,.34,.04,d,d===2?'steel':'wire',.88,grey);
  t([.4,.8,0],[-.1,.3,0],.017);t([.38,.82,0],[-.2,.78,0]);t([-.1,.3,0],[-.23,.88,0]);t([.42,.9,0],[.38,.72,0],.018);if(d<2){for(const s of[-1,1]){t([-.1,.3,s*.03],[-.52,.34,s*.05],.009);t([-.2,.76,s*.03],[-.52,.34,s*.05],.009);t([.38,.72,s*.045],[.52,.34,s*.045],.01,d?steel:chrome)}g.bar([[-.1,.3,.05],[-.1,.3,.07]],.085,steel,d?8:16);t([-.1,.3,.06],[-.05,.15,.09],.009,steel);t([-.1,.3,-.06],[-.15,.45,-.09],.009,steel);g.box(-.05,.14,.14,.07,.02,.09,rubber);g.box(-.15,.46,-.14,.07,.02,.09,rubber);g.net([[-.5,.72],[-.62,.72]].map(([a])=>[-.07,.07].map(z=>[a,.72,z])),steel)}else t([-.1,.3,0],[-.52,.34,0]);
  g.bar([[.3,.95,.28],[.38,.97,.12],[.42,.94,0],[.38,.97,-.12],[.3,.95,-.28]],.011,steel,d?4:6);if(d<2)for(const s of[-1,1])g.bar([[.33,.957,s*.2],[.29,.948,s*.3]],.016,rubber,6);
  g.skin([[-.38,.87,.93,.07],[-.3,.88,.935,.075],[-.14,.89,.925,.03],[-.09,.895,.92,.015]],seat,d?6:10);return g};
// a rider or driver made of simple rounded parts, only for the traffic outside
const person=(g,d,{hip,hands,feet,shirt,trouser,helmet})=>{const s=d?5:9,[x,y]=hip,C=K('#8a5a3c',.75),Q=K(shirt,.85),T=K(trouser,.85),nk=[x+.16,y+.56];
  g.skin([[y-.06,x-.13,x+.12,.15],[y+.1,x-.09,x+.15,.15],[y+.32,x-.03,x+.2,.18],[y+.48,x+.03,x+.21,.19],[y+.56,x+.08,x+.18,.08]],Q,d?7:12,{ax:'y',n:2.4});
  for(const k of[-1,1]){const h=[hands[0],hands[1],k*hands[2]],f=[feet[0],feet[1],k*feet[2]],kn=[lerp(x,f[0],.95)+.06,y+.03,k*.17];g.bar([[x,y+.02,k*.09],kn,[f[0],f[1],f[2]]],d?.06:[.08,.06,.045],T,s);const e=[lerp(nk[0],h[0],.45)-.05,lerp(nk[1],h[1],.65)-.08,k*(hands[2]+.05)];g.bar([[nk[0]-.03,nk[1]-.08,k*.18],e],[.052,.045],Q,s);g.bar([e,h],[.04,.032],C,s);if(d<2){g.ball(h[0],h[1],h[2],.045,.035,.045,C,7,4);g.ball(f[0]+.06,f[1]-.03,f[2],.13,.04,.045,black,8,4)}}
  g.bar([[nk[0],nk[1]-.03,0],[nk[0]+.02,nk[1]+.08,0]],.05,C,s,false);if(helmet){g.ball(nk[0]+.03,nk[1]+.2,0,.145,.145,.125,K(helmet,.25),d?8:14,d?5:8);g.ball(nk[0]+.075,nk[1]+.195,0,.108,.062,.105,glass,d?6:12,5)}else{g.ball(nk[0]+.03,nk[1]+.18,0,.1,.125,.08,C,d?7:12,d?5:8);g.ball(nk[0]+.012,nk[1]+.215,0,.105,.105,.088,black,d?7:12,d?4:7)}};
// ---------- four wheels ----------
// The body is one smooth skin round the outline of the car. Lamps, glass, door gaps, grille and seats behind the glass are drawn on it from the side, the front and the back (see ART).
// xf,xr ends, W half width, wf,wr wheels with size R, top = line of bonnet, belt and boot, a,b = foot and top of the windscreen, c,e = top and foot of the rear glass, H height
const HATCH={xf:1.86,xr:-1.84,W:.835,wf:1.19,wr:-1.2,R:.292,sill:.2,Lf:.62,Lr:.42,top:[[-1.84,.9],[-1.2,.93],[-.2,.915],[.75,.9],[1.05,.885],[1.45,.82],[1.86,.68]],a:1.06,b:.26,c:-1.3,e:-1.74,H:1.5,wt:.585,py:.7,rim:'alloy'};
const SEDAN={xf:2.06,xr:-2.02,W:.85,wf:1.3,wr:-1.26,R:.302,sill:.2,Lf:.66,Lr:.5,top:[[-2.02,.93],[-1.6,.985],[-1.2,.95],[-.3,.92],[.75,.9],[1.1,.885],[1.6,.81],[2.06,.67]],a:1.08,b:.28,c:-.78,e:-1.52,H:1.475,wt:.575,py:.74,rim:'alloy'};
const SUV={xf:1.98,xr:-1.98,W:.885,wf:1.26,wr:-1.26,R:.34,sill:.27,Lf:.52,Lr:.42,top:[[-1.98,1.0],[-1.2,1.04],[-.2,1.02],[.8,1.01],[1.1,1.0],[1.55,.955],[1.98,.84]],a:1.02,b:.38,c:-1.48,e:-1.86,H:1.655,wt:.65,py:.8,rim:'alloy',rails:true,clad:true};
const BUS={xf:4.45,xr:-4.45,W:1.2,wf:2.75,wr:-2.45,R:.47,sill:.42,Lf:.42,Lr:.3,top:[[-4.45,2.9],[-3.9,2.98],[3.8,2.98],[4.45,2.86]],H:3,py:.86,bus:true,rim:'steel',tw:.3,arch:.1};
const OLD={xf:1.8,xr:-1.74,W:.78,wf:1.13,wr:-1.1,R:.285,sill:.17,Lf:.6,Lr:.46,top:[[-1.74,.78],[-1.4,.83],[-.9,.81],[-.3,.775],[.5,.745],[.95,.715],[1.4,.64],[1.8,.5]],a:.86,b:.1,c:-.55,e:-1.32,H:1.17,wt:.52,rim:'steel',old:true};
// where each drawing sits in the shared picture (pixels of 2048), v = pixels for one metre. Order: side, front, back
const spot=(x,y,q,v,h=1.7)=>{const l=(q.xf-q.xr+.1)*v,w=(q.W*2+.1)*v;return{v,h,side:[x,y,l],front:[x,y+h*v,w],back:[x+w+6,y+h*v,w]}};
// Body ends and half width in model metres. Include the mudguard, tail and grips on two-wheelers.
export const SCOOTER={xf:.912,xr:-.93,W:.375};
const sizes={bus:BUS,hatch:HATCH,sedan:SEDAN,suv:SUV,old:OLD,scooter:SCOOTER,rickshaw:{xf:1.245,xr:-1.33,W:.73},
  motorbike:{xf:.965,xr:-.995,W:.38},bicycle:{xf:.86,xr:-.86,W:.31}};
// Use the final pose, including the small random turn and offset in a row.
export function parkedWalls({x,y,a,kind}){
  const {xf,xr,W}=sizes[kind],c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
  const p=[at(xf,W),at(xr,W),at(xr,-W),at(xf,-W)],walls=p.map((q,i)=>Object.assign([q,p[(i+1)%4]],{parked:true}));
  walls[0].outline=p; // also check the inside when landing from drone mode
  return walls
}
const ART={hatch:spot(0,0,HATCH,264),sedan:spot(1030,0,SEDAN,240),suv:spot(0,906,SUV,250,1.75),bus:spot(1030,826,BUS,112,3.1),old:spot(0,0,OLD,280,1.4)};
const car=(d,q,art)=>{const g=new Shape();g.fa=art.face;const {xf,xr,W,wf,wr,R,sill,Lf,Lr,H}=q,N=art.size||2048,Ra=R+(q.arch||.05),T=curve(q.top),V=(b,x,y)=>[(b[0]+x*art.v)/N,1-(b[1]+(art.h-y)*art.v)/N];
  const uvs=(x,y,z,k)=>k===0?V(art.front,W+.05-z,y):k===2?V(art.back,z+W+.05,y):V(art.side,x-xr+.05,y),skinM={c:[1,1,1],r:1,m:.08,k:4};
  // outline seen from above: half of it, from the middle of the front to the middle of the back, then mirrored
  const ex=2.9,end=(z,L,e=ex)=>L*(1-(1-cl(z)**e)**(1/e)),zAt=(k,L,e=ex)=>(1-cl(1-k/L)**e)**(1/e),nf=[6,3,2][d],half=[];
  for(let i=0;i<=nf;i++)half.push({f:1,s:i/nf*.8});const near=[];for(const w of[wf,wr]){const n=[10,6,4][d];for(let i=0;i<=n;i++)near.push(w+(Ra+(i===0||i===n?.012:0))*Math.cos(i/n*PI))}
  const x0=xf-end(.8,Lf),x1=xr+end(.8,Lr);for(let x=x0-.12;x>x1+.1;x-=q.bus?[.8,1.6,3][d]:[.22,.5,1.2][d])if(!near.some(n=>Math.abs(n-x)<(d?.2:.07)))near.push(x);
  near.filter(x=>x<x0-.02&&x>x1+.02).sort((m,n)=>n-m).forEach(x=>half.push({x}));for(let i=nf;i>=0;i--)half.push({f:-1,s:i/nf*.8});
  // rows from the sill up: [height 0..1, in from the side, in from the front, in from the back]
  const rows=(q.bus?[[0,.03,.05,.04],[.1,0,0,0],[.42,0,0,0],[.62,.015,.03,.01],[.9,.05,.12,.03],[.965,.1,.2,.08],[1,.24,.36,.22]]:[[0,.035,.07,.06],[.1,.012,.012,.01],[.3,0,0,0],[.52,.004,.006,.004],[.6,.012,.03,.03],[.8,.02,.05,.04],[.92,.045,.09,.06],[1,.1,.17,.11]]).filter((_,i,l)=>d===0||(d===1?![2,5].includes(i)||q.bus:[0,1,3,5,l.length-1].includes(i)));
  const col=(h,[f,os,of,or])=>{const w=W-os;let x,z;if(h.x!==undefined){x=h.x;z=x>xf-Lf?w*zAt(xf-x,Lf):x<xr+Lr?w*zAt(x-xr,Lr):w}else{z=h.s*w;x=h.f>0?xf-of-end(h.s,Lf-of*.6):xr+or+end(h.s,Lr-or*.6)}
    let y=lerp(sill+(h.f?.04:0),T(x)-(q.bus?.12:0),f);for(const v of[wf,wr]){const k=x-v;if(Math.abs(k)<Ra)y=Math.max(y,R+Math.sqrt(Ra*Ra-k*k))}return[x,y,z]};
  const full=[...half.map(h=>({...h,m:1})),...half.slice(1,-1).reverse().map(h=>({...h,m:-1}))],tf=half.length,zone=j=>{const a=full[j%full.length],b=full[(j+1)%full.length];return a.f>0&&b.f>0?0:a.f<0&&b.f<0?2:1},side=p=>p.map((v,j)=>[v[0],v[1],v[2]*full[j].m]);
  const P=rows.map(r=>side(full.map(h=>col(h,r)))),last=P[P.length-1],crown=q.bus?.06:.035;for(const k of d===2?[1]:[.4,1])P.push(last.map(([x,,z])=>{const X=lerp(x,cl(x,xr+.4,xf-.45),k*k);return[X,T(X)-(q.bus?.05:0)+crown*(1-(1-k)**2)*1,z*(1-k)]}));
  const flat=rows.length-1;g.net(P,(i,j)=>i>=flat?(q.bus?K('#ffffff',.4,.05,1):paint):skinM,{wrap:true,uv:(i,j,p,a)=>i>=flat?null:uvs(p[0],p[1],p[2],zone(j))});
  {const F=x=>[x,sill+.03,Math.min(R*2+.04,T(x)-.13),W-(q.tw||.19)-.1,9];g.skin([xr+.14,wr,wf,wf+Ra*.6,xf-.16].map(F),gap,8)}
  // glass house and roof
  if(!q.bus){const{a,b,c,e,wt}=q,h2=[],n=[4,2,1][d];for(let i=0;i<=n;i++)h2.push({f:1,s:i/n*.86});for(const k of d===2?[.5]:d?[.06,.4,.72,.95]:[.04,.14,.3,.5,.7,.86,.96])h2.push({k});for(let i=n;i>=0;i--)h2.push({f:-1,s:i/n*.86});
    const wb=W-.075,bow=.13,rb=.07,foot=h=>{const x=h.k===undefined?(h.f>0?a-bow*h.s**2.4*1.1:e+.06*h.s**3):lerp(a-bow*.82-.03,e+.075,h.k),z=h.k===undefined?h.s*wb*1.02:wb*(1-.05*(2*h.k-1)**4);return[x,T(x)-.02-(h.f>0?0:0),z]},roof=h=>{const x=h.k===undefined?(h.f>0?b-.09*h.s**2.4:c+.05*h.s**3):lerp(b-.1,c+.05,h.k),z=h.k===undefined?h.s*wt*1.03:wt*(1-.03*(2*h.k-1)**4);return[x,H-.03-(2*(x-(b+c)/2)/(b-c))**2*.03,z]};
    const f2=[...h2.map(h=>({...h,m:1})),...h2.slice(1,-1).reverse().map(h=>({...h,m:-1}))],zo=j=>{const A=f2[j%f2.length],B=f2[(j+1)%f2.length];return A.f>0&&B.f>0?0:A.f<0&&B.f<0?2:1},up=d===2?[0,1]:d?[0,.55,.96]:[0,.3,.6,.86,.97],G=up.map(t=>f2.map(h=>{const A=foot(h),B=roof(h),u=.045*4*t*(1-t);return[lerp(A[0],B[0],t)+(h.f||0)*u*.7,lerp(A[1],B[1],t)+(h.f?u*.45:0),(lerp(A[2],B[2],t)+(h.f?0:u*.7))*h.m]}));
    const gl=G.length-1,cx=(b+c)/2,ed=f2.map(roof);for(const k of d===2?[1]:d?[.12,1]:[.06,.2,.55,1])G.push(ed.map(([x,y,z],j)=>[lerp(x,cx+(x-cx)*.72,k*k),lerp(y,H,1-(1-k)**2.2),z*f2[j].m*(1-k)]));
    g.net(G,(i,j)=>i>=gl?paint:skinM,{wrap:true,uv:(i,j,p)=>i>=gl?null:uvs(p[0],p[1],p[2],zo(j))})}
  const tw=q.tw||.19;for(const x of[wf,wr])for(const s of[-1,1])g.wheel(x,s*(W-tw/2-.02),R,tw,d,q.rim,q.bus?.6:.68,q.old?grey:alloy);
  if(d<2&&!q.old){g.plate(xf+.012,q.bus?.72:sill+.24,1,.46,.105,q.bus?plateY:plate);g.plate(xr-.012,q.py,-1,.46,.105,q.bus?plateY:plate,false,.04)}
  if(d<2&&q.bus)for(const s of[-1,1]){g.bar([[4.3,2.45,s*1.05],[4.62,2.4,s*1.3],[4.62,2.2,s*1.32]],.014,black,5);g.ball(4.62,2.05,s*1.32,.05,.19,.1,black,10,6)}
  else if(d<2)for(const s of[-1,1]){const x=q.a-.3,y=T(x)+.08,z=s*(W+.055);g.ball(x,y,z,.062,.062,.098,q.old?dark:paint,d?8:14,d?5:8);g.bar([[x+.03,y-.06,s*(W-.09)],[x+.02,y-.035,s*(W+.0)]],[.03,.02],black,5);if(!d)g.ball(x-.036,y,z,.032,.048,.08,chrome,12,5)}
  if(q.rails&&d<2)for(const s of[-1,1])g.bar([[q.b-.12,H-.02,s*q.wt*.9],[q.b-.24,H+.03,s*q.wt*.9],[q.c+.18,H+.025,s*q.wt*.9],[q.c+.06,H-.03,s*q.wt*.9]],.014,d?dark:steel,d?4:6);
  return g};
export const rickshaw=d=>{const g=new Shape(),S=[16,10,6][d];
  // tub: narrow nose, wide middle, passenger part. Black body, yellow hood
  g.skin([[-1.3,.42,.9,.56],[-1.24,.34,1.0,.62],[-.9,.32,1.02,.645],[-.55,.32,.98,.645],[-.5,.32,.5,.64]],black,S,{n:7});g.skin([[-.55,.32,.4,.63],[.45,.32,.4,.62],[.62,.34,.44,.55]],black,d?6:10,{n:7});
  {const f=[[.5,.36,.98,.6,5],[.62,.36,1.0,.56,4],[.78,.38,.985,.46,3.2],[.95,.44,.94,.34,2.8],[1.1,.52,.88,.25,2.6],[1.2,.6,.82,.15,2.4]];g.skin(d===2?f.filter((_,i)=>i%2===0||i===5):f,black,S)}
  if(d<2){g.lens(1.165,.75,0,.08,.095,.1,d?8:16,d?2:4);if(!d)g.net([[1.16,.1],[1.185,.104],[1.18,.088]].map(([x,q])=>Array.from({length:16},(_,j)=>[x,.75+Math.cos(j/8*PI)*q,Math.sin(j/8*PI)*q*1.04])),chrome,{wrap:true});for(const s of[-1,1]){g.ball(.93,.86,s*.31,.06,.035,.045,amber,8,4);g.ball(-1.3,.72,s*.5,.03,.07,.05,tail,8,4)}g.plate(1.235,.56,1,.3,.09,plateY,false,.1);g.plate(-1.318,.62,-1,.34,.11,plateY,false);g.box(-1.3,.36,0,.06,.05,1.2,steel);g.skin([[1.24,.4,.47,.05],[.9,.41,.47,.1]],black,6)}
  // hood: open sides, closed corners at the back
  {const xs=[-1.27,-1.2,-1.0,-.86,-.84,-.5,0,.4,.66,.74].filter((_,i)=>d<2||[0,1,3,4,7,9].includes(i)),top=curve([[-1.27,1.55],[-1.2,1.66],[-.8,1.72],[.2,1.72],[.66,1.68],[.74,1.62]]),P=xs.map(x=>{const lo=x<-.85?.98:1.52,t=top(x),h=[[.645,lo],[.645,Math.max(lo,1.3)],[.63,Math.max(lo,1.55)],[.57,t-.045],[.42,t-.005],[0,t+.015]].map(([z,y])=>[x,Math.min(y,t+.02),z*(x<-1.25?.96:1)]);return[...h,...h.slice(0,-1).reverse().map(p=>[p[0],p[1],-p[2]])]});{const l=P[0];P.unshift(l.map(p=>[p[0]-.02,lerp(.99,p[1],.97),p[2]*.93]),l.map((p,j)=>[p[0]-.025,.985,p[2]*.9]))}g.net(P,paint);
   g.net([[-1.0,1.69],[-.5,1.7],[.2,1.7],[.66,1.655]].map(([x,y])=>[-.55,.55].map(z=>[x,y-.09,z])),dark,{turn:false});if(d<2)g.box(-1.285,1.3,0,.02,.2,.62,glass)}
  // windscreen frame, seats, handle, wheels
  if(d<2){g.bar([[.77,1.0,-.53],[.8,1.0,0],[.77,1.0,.53]],.016,black,5,false);g.bar([[.68,1.6,-.55],[.71,1.6,0],[.68,1.6,.55]],.02,black,5,false);if(!d)g.bar([[.79,1.02,.1],[.755,1.25,-.12]],.007,black,4);for(const s of[-1,1]){g.bar([[.76,.98,s*.54],[.68,1.62,s*.57]],.022,black,5,false);g.bar([[-.5,.95,s*.62],[-.5,1.55,s*.62]],.016,black,5,false);g.ball(.78,1.2,s*.68,.02,.07,.05,black,8,4);g.bar([[.72,1.18,s*.56],[.78,1.2,s*.68]],.008,black,4,false)}}
  const brown=K('#4a2e22',.7);g.skin([[-1.18,.62,.98,.56],[-1.05,.6,1.3,.56],[-.98,.55,.8,.56],[-.6,.55,.72,.56]],brown,d?6:10,{n:6});g.skin([[-.35,.42,.66,.2],[-.02,.42,.68,.2]],brown,d?6:10,{n:5});
  g.bar([[.42,1.0,.24],[.5,1.02,0],[.42,1.0,-.24]],.013,steel,5);g.bar([[.5,1,0],[.62,.5,0]],.03,black,5,false);
  g.wheel(1.0,0,.205,.1,d,'steel',.55,grey);for(const s of[-1,1])g.wheel(-.88,s*.54,.205,.11,d,'steel',.55,grey);if(d<2)g.net(Array.from({length:7},(_,i)=>{const a=.2+i/6*2.6;return[-.07,0,.07].map(z=>[1+Math.cos(a)*(.235-Math.abs(z)*.2),.205+Math.sin(a)*(.235-Math.abs(z)*.2),z])}),black);
  person(g,d,{hip:[-.2,.74],hands:[.42,1.02,.22],feet:[.36,.46,.16],shirt:'#a78d5c',trouser:'#8a744b'});return g};
const ridden=d=>{const g=scooter(d);person(g,d,{hip:[-.3,.9],hands:[GRIP[0],GRIP[1]+.02,GRIP[2]],feet:FOOT,shirt:['#5d7fa3'][0],trouser:'#23262c',helmet:'#25282d'});return g};
const KINDS={scooter,motorbike,bicycle,rickshaw,ridden,hatch:d=>car(d,HATCH,ART.hatch),sedan:d=>car(d,SEDAN,ART.sedan),suv:d=>car(d,SUV,ART.suv),bus:d=>car(d,BUS,ART.bus)};
// ---------- drawings for the car bodies ----------
// two pictures: `col` the colours, `inf` red = takes the paint colour, green = roughness, blue = shines when lamps are on
const pen=(col,inf,q,art,face)=>{const b=art[face],on=f=>{for(const c of[col,inf]){c.save();c.beginPath();c.rect(b[0],b[1],b[2],art.h*art.v);c.clip();c.translate(b[0],b[1]+art.h*art.v);c.scale(art.v,-art.v);if(face==='front'){c.translate(q.W+.05,0);c.scale(-1,1)}else if(face==='back')c.translate(q.W+.05,0);else c.translate(.05-q.xr,0);f(c,c===inf);c.restore()}},
  inK=([p,r,l=0])=>`rgb(${p*255|0},${r*255|0},${l*255|0})`,
  // p = points [x,y,round corner]; look = [paint, rough, lamp]
  path=(c,p)=>{c.beginPath();const n=p.length,l=p[n-1],s=p[0];c.moveTo((l[0]+s[0])/2,(l[1]+s[1])/2);for(let i=0;i<n;i++){const a=p[i],e=p[(i+1)%n];c.arcTo(a[0],a[1],e[0],e[1],a[2]??.02)}c.closePath()},
  A={fill:(p,color,look)=>on((c,k)=>{if(A.cl){path(c,A.cl);c.clip()}path(c,p);c.fillStyle=k?inK(look):color;c.fill()}),
   grad:(p,y0,y1,stops)=>on((c,k)=>{if(k)return;path(c,p);const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([t,s])=>g.addColorStop(t,s));c.fillStyle=g;c.fill()}),
   line:(p,w,color,look)=>on((c,k)=>{if(k&&!look)return;c.beginPath();p.forEach((a,i)=>i?(a.length>2?c.quadraticCurveTo(...a):c.lineTo(...a)):c.moveTo(...a));c.lineWidth=w;c.lineJoin=c.lineCap='round';c.strokeStyle=k?inK(look):color;c.stroke()}),
   dot:(x,y,a,h,color,look)=>on((c,k)=>{if(k&&!look)return;c.beginPath();c.ellipse(x,y,a,h,0,0,7);c.fillStyle=k?inK(look):color;c.fill()}),
   shine:(x,y,a,h,s)=>on((c,k)=>{if(k)return;c.save();c.translate(x,y);c.scale(a,h);const g=c.createRadialGradient(0,0,0,0,0,1);s.forEach(([t,v])=>g.addColorStop(t,v));c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}),
   clip:(p,f)=>{A.cl=p;f();A.cl=null;},
   gap:p=>A.line(p,.0095,'#0d0e10',[1,.8]),rim:(p,color,look)=>{A.line([...p,p[0]].map(v=>v.slice(0,2)),.022,'#0d0e10',[1,.3]);A.fill(p,color,look)}};return A};
// dark things keep the paint flag (dark times any colour stays dark), so no white rim shows round them
const PAINT=[1,.27],GLASS=[0,.05],BLK=[1,.55],GLOSS=[1,.12],LENS=[0,.08,1];
// headlamp: dark house, two bright bowls, clear cover
const headlamp=(A,s,p,bowls)=>{A.fill(p,'#15171a',GLOSS);for(const[x,y,r]of bowls){A.dot(s*x,y,r*1.12,r*1.12,'#5d6368',[0,.2]);A.shine(s*x,y,r,r,[[0,'#ffffff'],[.3,'#dfe5ea'],[.62,'#7f8890'],[.85,'#c9d0d6'],[1,'#4a5056']]);A.dot(s*x,y,r*.42,r*.42,'#f7fafc',LENS)}};
const seatsSide=(A,x,y,H,k)=>{for(const o of k){A.fill([[x+o-.2,y-.1,.05],[x+o+.14,y-.1,.05],[x+o+.03,H-.4,.07],[x+o-.2,H-.4,.07]],'#24272a',GLASS);A.fill([[x+o-.18,H-.38,.04],[x+o-.02,H-.38,.04],[x+o-.05,H-.2,.05],[x+o-.17,H-.2,.05]],'#282b2f',GLASS)}};
const carArt=(col,inf,q,art,kind)=>{const T=curve(q.top),{xf,xr,W,wf,wr,R,sill,a,b,c,e,H,wt}=q,Ra=R+(q.arch||.05);let A=pen(col,inf,q,art,'side');const all=[[xr-.1,0,0],[xf+.1,0,0],[xf+.1,art.h,0],[xr-.1,art.h,0]];A.fill(all,'#ffffff',PAINT);
  // --- side
  const Y0=sill+.02,belt=x=>T(x);A.grad(all,sill,sill+.5,[[0,'rgba(40,42,46,.55)'],[.5,'rgba(90,94,100,.16)'],[1,'rgba(120,124,130,0)']]);
  for(const w of[wf,wr])A.shine(w,R,Ra*1.35,Ra*1.35,[[0,'#101113'],[Ra/(Ra*1.35)*.99,'#101113'],[.75,'rgba(20,21,24,.6)'],[1,'rgba(60,62,66,0)']]);
  if(q.clad){const y=sill+.17;A.fill([[xr-.1,0,0],[xf+.1,0,0],[xf+.1,y+.02,0],[xr-.1,y+.02,0]],'#232528',BLK);for(const w of[wf,wr])A.dot(w,R,Ra+.055,Ra+.055,'#232528',BLK);A.line([[wr+Ra+.12,y-.05],[wf-Ra-.12,y-.05]],.012,'#4a4d51',BLK)}else A.fill([[xr-.1,0,0],[xf+.1,0,0],[xf+.1,sill+.035,0],[xr-.1,sill+.035,0]],'#1d1e21',BLK);
  // pressed line under the door handles
  {const y=x=>T(x)-.155+.02*x;A.line(Array.from({length:14},(_,i)=>{const x=lerp(xr+.35,xf-.55,i/13);return[x,y(x)]}),.012,'rgba(255,255,255,.6)');A.line(Array.from({length:14},(_,i)=>{const x=lerp(xr+.35,xf-.55,i/13);return[x,y(x)-.017]}),.02,'rgba(60,64,72,.35)');A.line([[wr+Ra+.1,sill+.16],[wf-Ra-.1,sill+.13]],.014,'rgba(60,64,72,.35)')}
  const two=q.old,dF=two?[a-.36,-.5]:[a-.34,-.12],dR=two?null:[-.12,-1.0],gy=sill+.055;
  // doors
  {const x=dF[0],z=dF[1],B=v=>T(v)+.01;A.gap([[x+.1,B(x+.1)],[x+.07,.62],[x+.03,gy+.05],[x-.05,gy],[z+.04,gy],[z,gy+.05],[z,B(z)]]);if(dR){const w=dR[1];A.gap([[z,gy+.05],[z-.04,gy],[wr+Ra+.06,gy],[wr+Ra+.03,gy+.09],[wr+Ra-.02,R+.24],[wr+Ra*.55,R+Ra+.09],[w-.18,B(w)]])}
   for(const h of two?[z+.16]:[z+.16,dR[1]+.02]){const y=T(h)-.115;A.fill([[h-.085,y-.026,.02],[h+.085,y-.026,.02],[h+.085,y+.022,.02],[h-.085,y+.022,.02]],'rgba(35,37,42,.75)',[.5,.4]);A.fill([[h-.075,y-.004,.01],[h+.075,y-.004,.01],[h+.075,y+.016,.01],[h-.075,y+.016,.01]],'#ffffff',PAINT)}}
  // bumper joints, bonnet joint, fuel flap
  A.gap([[wf+Ra-.02,R+.17],[xf-.33,T(xf-.3)-.17]]);A.gap([[wr-Ra+.02,R+.16],[xr+.2,.62]]);A.line([[a+.02,T(a)-.055],[xf-.32,T(xf-.32)-.05]],.008,'#17181b',[1,.8]);if(!two){const X=wr+.02,Y=R+Ra+.16;A.line([[X-.07,Y-.07],[X+.07,Y-.07],[X+.07,Y+.07],[X-.07,Y+.07],[X-.07,Y-.07]],.006,'#2a2c30',[1,.8])}
  if(q.bus)return;
  // side windows: black edge, dark glass, seats, door post
  {const z=dF[1],sl=(a-b)/(H-T(a)),yT=H-.105,foot=a-.27,ba=x=>T(x)+.025,back=two?c-.18:kind==='hatch'?c-.0:kind==='suv'?e+.26:c-.27,topB=two?c+.12:kind==='suv'?e+.36:kind==='hatch'?c+.14:c+.12,win=(k)=>[[foot-k,ba(foot)+k,.03],[b-.12-k*.5,yT-k,.12],[topB+k*.5,yT-k-(two?.02:.012),.06],[back+k,ba(back)+k,.03]];A.fill(win(0),'#0b0c0d',[1,.3]);const w=win(.024);A.fill(w,'#14181b',GLASS);
   A.grad(w,ba(0),yT,[[0,'#0c0e10'],[.45,'#161b1f'],[1,'#2b343b']]);A.clip(w,()=>seatsSide(A,0,T(0)+.12,H,two?[-.12]:[.12,-.82]));A.line([[foot-.42,ba(0)+.02],[foot-.36,ba(0)+.13],[foot-.44,ba(0)+.2]],.014,'#2c3034',GLASS);A.grad(w,yT,yT-.3,[[0,'rgba(150,172,190,.28)'],[1,'rgba(150,172,190,0)']]);
   if(!two){A.fill([[z-.045,ba(z),.005],[z+.04,ba(z),.005],[z+.02,yT+.01,.005],[z-.055,yT+.01,.005]],'#0a0b0c',[1,.3]);const v=dR[1];if(kind!=='hatch')A.line([[v-.02,ba(v)],[v+.02,yT]],.035,'#0a0b0c',[1,.3]);else A.line([[v-.1,ba(v)],[v-.02,yT]],.028,'#0a0b0c',[1,.3])}A.line([[foot+.02,ba(foot)-.012],[back-.03,ba(back)-.012]],.016,kind==='sedan'?'#c6cbcf':'#0b0c0d',[0,kind==='sedan'?.18:.5])}
  // lamps that go round the corner
  const hy=T(xf-.12)-.105,ty=kind==='sedan'?T(xr+.1)-.13:T(xr+.1)-.09;if(!two){A.fill([[xf+.1,hy-.075,.01],[xf-.2,hy-.06,.03],[xf-.46,hy+.085,.02],[xf-.1,hy+.07,.02],[xf+.1,hy+.05,.01]],'#15171a',GLOSS);A.shine(xf-.13,hy,.05,.05,[[0,'#ffffff'],[.4,'#ccd3d8'],[.8,'#6d757c'],[1,'#2c3136']]);A.fill([[xf-.23,hy+.0,.01],[xf-.3,hy+.045,.01],[xf-.36,hy+.055,.01],[xf-.25,hy-.02,.01]],'#a8651c',[0,.1,.4]);
   A.rim(kind==='sedan'?[[xr-.1,ty-.09,.01],[xr+.24,ty-.07,.03],[xr+.33,ty+.07,.03],[xr-.1,ty+.075,.01]]:[[xr-.1,ty-.17,.01],[xr+.19,ty-.13,.04],[xr+.2,ty+.1,.04],[xr-.1,ty+.11,.01]],'#8e1210',LENS);A.fill([[xr-.1,.5,.01],[xr+.07,.5,.01],[xr+.07,.53,.01],[xr-.1,.53,.01]],'#a3130f',[0,.15])}else A.fill([[xr-.1,.56,.01],[xr+.12,.57,.02],[xr+.13,.68,.02],[xr-.1,.69,.01]],'#6d1512',LENS);
  // --- front
  A=pen(col,inf,q,art,'front');const wide=[[-W-.1,0,0],[W+.1,0,0],[W+.1,art.h,0],[-W-.1,art.h,0]];A.fill(wide,'#ffffff',PAINT);A.grad(wide,sill,sill+.4,[[0,'rgba(40,42,46,.5)'],[1,'rgba(120,124,130,0)']]);A.fill([[-W-.1,0,0],[W+.1,0,0],[W+.1,sill+(q.clad?.13:.05),0],[-W-.1,sill+(q.clad?.13:.05),0]],'#1d1e21',BLK);
  {const yb=T(a)-.0,wB=W-.1,y1=H-.075,tz=wt-.045,g=k=>[[-wB+k,yb+k*.4,.03],[wB-k,yb+k*.4,.03],[tz-k*.8,y1-k*.5,.05],[-tz+k*.8,y1-k*.5,.05]];A.fill(g(0),'#0a0b0c',[1,.25]);const G=g(.04);A.fill(G,'#14181b',GLASS);A.grad(G,yb,y1,[[0,'#23272a'],[.24,'#1a1e21'],[.3,'#0f1214'],[1,'#222a30']]);
   for(const s of[-1,1]){A.fill([[s*.36-.2,yb+.13,.05],[s*.36+.2,yb+.13,.05],[s*.35+.16,yb+(y1-yb)*.7,.08],[s*.35-.16,yb+(y1-yb)*.7,.08]],'#23272a',GLASS);A.fill([[s*.35-.09,yb+(y1-yb)*.68,.03],[s*.35+.09,yb+(y1-yb)*.68,.03],[s*.35+.08,yb+(y1-yb)*.88,.05],[s*.35-.08,yb+(y1-yb)*.88,.05]],'#272b2f',GLASS)}A.line([[.2,yb+.1],[.24,yb+.24],[.36,yb+.28],[.48,yb+.24],[.52,yb+.1]],.022,'#0a0b0c',GLASS);A.fill([[-.1,y1-.1,.02],[.1,y1-.1,.02],[.1,y1-.05,.02],[-.1,y1-.05,.02]],'#0a0b0c',GLASS);A.grad(G,y1,yb+.2,[[0,'rgba(160,182,200,.3)'],[1,'rgba(160,182,200,0)']]);for(const s of[.12,-.42])A.line([[s,yb+.02],[s+.42,yb+.075]],.014,'#08090a',BLK)}
  if(two){// two lamps, thin mouth
   for(const s of[-1,1]){A.fill([[s*.36,.45,.02],[s*.7,.455,.03],[s*.68,.555,.03],[s*.36,.545,.02]],'#2a2622',BLK);headlamp(A,s,[[s*.38,.46,.02],[s*.68,.465,.03],[s*.66,.545,.03],[s*.38,.54,.02]],[[.46,.502,.036],[.58,.505,.036]])}A.fill([[-.3,.46,.02],[.3,.46,.02],[.3,.53,.02],[-.3,.53,.02]],'#121314',BLK);A.fill([[-.52,.25,.03],[.52,.25,.03],[.46,.34,.03],[-.46,.34,.03]],'#121314',BLK);A.line([[-W,.415],[W,.415]],.012,'#1a1a1a',BLK)}
  else{const gy2=hy-.02;A.fill([[-.46,gy2-.055,.03],[.46,gy2-.055,.03],[.52,gy2+.055,.03],[-.52,gy2+.055,.03]],'#0c0d0e',BLK);for(let k=0;k<3;k++)A.line([[-.45,gy2-.03+k*.03],[.45,gy2-.03+k*.03]],.007,k===1?'#c3c9cd':'#3a3e42',[0,.2]);
   for(const s of[-1,1]){headlamp(A,s,[[s*.47,hy-.06,.02],[s*(W+.1),hy-.085,.01],[s*(W+.1),hy+.09,.01],[s*.5,hy+.055,.02]],[[.575,hy-.004,.05],[.685,hy,.048]]);const f=sill+.16;A.fill([[s*.56,f-.06,.03],[s*.74,f-.05,.03],[s*.75,f+.07,.03],[s*.54,f+.05,.03]],'#141517',BLK);A.shine(s*.65,f+.004,.036,.036,[[0,'#ffffff'],[.6,'#8e979e'],[1,'#444a50']])}
   A.fill([[-.5,sill+.07,.04],[.5,sill+.07,.04],[.44,sill+.18,.04],[-.44,sill+.18,.04]],'#0e0f10',BLK);for(let k=0;k<3;k++)A.line([[-.46,sill+.095+k*.03],[.46,sill+.095+k*.03]],.006,'#34373b',BLK);if(q.clad)A.fill([[-.4,sill+.045,.02],[.4,sill+.045,.02],[.36,sill+.1,.02],[-.36,sill+.1,.02]],'#a9aeb2',[0,.3]);
   A.line([[-W,T(xf-.05)-.02],[W,T(xf-.05)-.02]],.008,'#17181b',[1,.8]);A.line([[-W,hy-.115],[-.5,hy-.085],[.5,hy-.085],[W,hy-.115]],.006,'rgba(20,21,24,.65)')}
  // --- back
  A=pen(col,inf,q,art,'back');A.fill(wide,'#ffffff',PAINT);A.grad(wide,sill,sill+.4,[[0,'rgba(40,42,46,.55)'],[1,'rgba(120,124,130,0)']]);A.fill([[-W-.1,0,0],[W+.1,0,0],[W+.1,sill+(q.clad?.2:.09),0],[-W-.1,sill+(q.clad?.2:.09),0]],'#1d1e21',BLK);
  {const yb=T(e)+(kind==='sedan'||two?.03:.05),y1=H-.085,wB=W-(kind==='sedan'||two?.17:.2),tz=wt-.07,g=k=>[[-wB+k,yb+k*.7,.06],[wB-k,yb+k*.7,.06],[tz-k*.8,y1-k*.5,.06],[-tz+k*.8,y1-k*.5,.06]];A.fill(g(0),'#0a0b0c',[1,.25]);const G=g(.035);A.fill(G,'#14181b',GLASS);A.grad(G,yb,y1,[[0,'#0e1113'],[1,'#222a30']]);if(!two)for(const s of[-.36,0,.36])A.fill([[s-.09,yb+.05,.03],[s+.09,yb+.05,.03],[s+.08,yb+.19,.05],[s-.08,yb+.19,.05]],'#24282b',GLASS);A.grad(G,y1,yb,[[0,'rgba(160,182,200,.26)'],[1,'rgba(160,182,200,0)']]);for(let k=1;k<7;k++)A.line([[-wB+.1,lerp(yb,y1,k/7.5)],[wB-.1,lerp(yb,y1,k/7.5)]],.003,'rgba(120,80,50,.4)');if(kind!=='sedan'&&!two)A.line([[0,yb+.03],[.34,yb+.06]],.016,'#08090a',BLK)}
  const lampB=(p,q2)=>{A.rim(p,'#8e1210',LENS);A.fill(q2,'#d8d2cc',[0,.1])};
  for(const s of[-1,1])if(two){A.fill([[s*.36,.57,.02],[s*(W+.1),.57,.01],[s*(W+.1),.68,.01],[s*.36,.68,.02]],'#141414',BLK);for(const x of[.46,.6])A.shine(s*x,.625,.045,.045,[[0,'#8d2a22'],[.7,'#5f1613'],[1,'#2a0c0a']])}
   else if(kind==='sedan')lampB([[s*.4,ty-.05,.02],[s*(W+.1),ty-.09,.01],[s*(W+.1),ty+.075,.01],[s*.38,ty+.06,.02]],[[s*.42,ty-.03,.01],[s*.6,ty-.045,.01],[s*.6,ty-.005,.01],[s*.41,ty+.005,.01]]);
   else{lampB([[s*(W-.2),ty-.17,.03],[s*(W+.1),ty-.18,.01],[s*(W+.1),ty+.11,.01],[s*(W-.17),ty+.1,.03]],[[s*(W-.18),ty-.09,.01],[s*(W+.1),ty-.1,.01],[s*(W+.1),ty-.05,.01],[s*(W-.175),ty-.04,.01]])}
  if(!two){const y=q.py;A.fill([[-.3,y-.075,.03],[.3,y-.075,.03],[.33,y+.075,.03],[-.33,y+.075,.03]],'rgba(70,74,80,.6)',PAINT);A.fill([[-.32,y+.075,.01],[.32,y+.075,.01],[.32,y+.1,.01],[-.32,y+.1,.01]],kind==='sedan'?'#cfd4d8':'#ffffff',kind==='sedan'?[0,.15]:PAINT);const g0=.56;A.gap([[-W+.17,T(e)+.04],[-W+.2,g0+.03],[-W+.26,g0],[W-.26,g0],[W-.2,g0+.03],[W-.17,T(e)+.04]]);A.line([[-W,.565],[-W+.2,.565]],.007,'#141517',[1,.8]);A.line([[W,.565],[W-.2,.565]],.007,'#141517',[1,.8]);for(const s of[-1,1])A.fill([[s*.56,sill+.2,.01],[s*.74,sill+.2,.01],[s*.74,sill+.235,.01],[s*.56,sill+.235,.01]],'#a3130f',[0,.15])}
  else{A.gap([[-.6,T(xr+.2)-.02],[-.6,.55],[.6,.55],[.6,T(xr+.2)-.02]]);A.fill([[-.26,.4,.01],[.26,.4,.01],[.26,.52,.01],[-.26,.52,.01]],'#d5cfba',[0,.7])}};
// school bus: yellow with a dark band of windows, bars and a brown line (its real look is a guess)
const busArt=(col,inf,q,art)=>{let A=pen(col,inf,q,art,'side');const{xf,xr,W,sill,wf,wr,R}=q,Ra=R+.1,box=(x,y,X,Y,r=.02)=>[[x,y,r],[X,y,r],[X,Y,r],[x,Y,r]],PA=[1,.35];A.fill(box(xr-.1,0,xf+.1,3.2,0),'#ffffff',PA);A.grad(box(xr-.1,0,xf+.1,3.2,0),sill,1.2,[[0,'rgba(60,50,30,.5)'],[1,'rgba(90,80,60,0)']]);A.fill(box(xr-.1,0,xf+.1,sill+.05,0),'#1d1e21',BLK);
  A.line([[xr,1.42],[xf,1.42]],.14,'#6a2c1c',[1,.4]);A.line([[xr,1.05],[xf,1.05]],.03,'rgba(70,60,40,.5)');A.line([[xr,.78],[xf,.78]],.03,'#2b2c2e',BLK);for(const w of[wf,wr]){A.dot(w,R,Ra+.05,Ra+.05,'#1b1c1e',BLK)}
  A.fill(box(xr+.18,1.6,xf-.35,2.52,.06),'#17191b',[1,.4]);const n=7;for(let i=0;i<n;i++){const x=xr+.25+i*1.08;A.fill(box(x,1.66,x+1.0,2.46,.05),'#15191c',GLASS);A.grad(box(x,1.66,x+1.0,2.46,.05),1.66,2.46,[[0,'#101315'],[1,'#36424a']]);for(const s of[.24,.74])A.fill(box(x+s-.13,1.66,x+s+.13,2.02,.07),'#33425a',GLASS);A.line([[x+.5,1.66],[x+.5,2.46]],.035,'#a9aeb1',[0,.3]);for(const y of[1.8,1.93])A.line([[x,y],[x+1,y]],.016,'#b4b8ba',[0,.35])}
  const D=xf-.98;A.fill(box(D+.02,.62,D+.72,2.5,.05),'#ffffff',PA);A.gap([[D,.6],[D+.74,.6],[D+.74,2.54],[D,2.54],[D,.6]]);A.line([[D+.37,.6],[D+.37,2.54]],.014,'#121314',BLK);for(const s of[.07,.42])A.fill(box(D+s,1.3,D+s+.25,2.42,.04),'#1b2024',GLASS);for(let k=0;k<4;k++)A.gap([[xr+.4+k*.55,.55],[xr+.4+k*.55,1.0]]);
  for(const f of['front','back']){A=pen(col,inf,q,art,f);const F=f==='front';A.fill(box(-1.3,0,1.3,3.2,0),'#ffffff',PA);A.fill(box(-1.3,0,1.3,sill+.08,0),'#1d1e21',BLK);A.fill(box(-1.3,sill+.05,1.3,sill+.4,0),F?'#c9cccd':'#3a3c3f',BLK);const g=box(-1.05,F?1.42:1.62,1.05,2.48,.12);A.fill(g,'#101315',GLASS);A.grad(g,1.42,2.48,[[0,'#0d1012'],[.3,'#171c20'],[1,'#3d4a54']]);
   if(F){A.line([[0,1.42],[0,2.48]],.03,'#0a0b0c',BLK);for(const s of[-1,1]){A.line([[s*.1,1.45],[s*.75,1.5]],.02,'#050606',BLK);headlamp(A,s,box(s*.72-.24,.88,s*.72+.24,1.12,.05),[[.62,1,.09],[.83,1,.09]]);A.fill(box(s*1.08-.05,.9,s*1.08+.05,1.1,.02),'#d9760f',[0,.2,.5])}A.fill(box(-.42,.9,.42,1.14,.04),'#17181a',BLK);for(let k=0;k<4;k++)A.line([[-.4,.94+k*.055],[.4,.94+k*.055]],.012,'#5a5e61',BLK);A.fill(box(-.72,2.58,.72,2.84,.03),'#5b2a1c',[1,.55])}
   else{for(const s of[-1,1]){A.fill(box(s*1.02-.08,.95,s*1.02+.08,1.45,.03),'#8e1210',LENS);A.fill(box(s*1.02-.07,1.2,s*1.02+.07,1.3,.02),'#d9760f',LENS)}A.gap([[-.6,.86],[.6,.86],[.6,1.4],[-.6,1.4],[-.6,.86]]);for(let k=0;k<5;k++)A.line([[-.4,1+k*.07],[.4,1+k*.07]],.02,'#4a3a20',BLK)}
   for(const c of[col]){const b=art[f];c.save();c.fillStyle='#fff';c.font=`700 ${.17*art.v}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';if(F)c.fillText('COLLEGE BUS',b[0]+b[2]/2,b[1]+(art.h-2.71)*art.v);c.restore()}}};
// wheels (and a round lamp) seen from the front, S pixels wide
const wheelArt=(q,I,k,X,Y,S)=>{const n={alloy:5,steel:9,moto:6,scoot:5}[k],w=f=>{q.save();q.beginPath();q.rect(X,Y,S,S);q.clip();q.translate(X+S/2,Y+S/2);q.scale(S*.484,S*.484);f(q);q.restore()};I.fillStyle='rgb(0,90,0)';I.fillRect(X,Y,S,S);
    if(k==='lamp'){I.fillStyle='rgb(0,25,255)';I.fillRect(X,Y,S,S);return w(c=>{c.fillStyle='#8d959b';c.fillRect(-1.1,-1.1,2.2,2.2);const g=c.createRadialGradient(0,.1,.05,0,0,1);[[0,'#ffffff'],[.2,'#f4f7f9'],[.34,'#8e989f'],[.55,'#dfe5e9'],[.75,'#97a1a8'],[.93,'#d6dce0'],[1,'#565c61']].forEach(v=>g.addColorStop(...v));c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.lineWidth=.012;c.strokeStyle='rgba(70,78,84,.5)';for(let i=-4;i<5;i++){c.beginPath();c.moveTo(i*.2,-1);c.lineTo(i*.2,1);c.stroke()}})}
    w(c=>{c.fillStyle=k==='moto'?'#33363a':'#9ea3a7';c.fillRect(-1.03,-1.03,2.06,2.06);const g=c.createRadialGradient(0,0,.1,0,0,.95);g.addColorStop(0,'#26282b');g.addColorStop(.8,'#0b0c0d');g.addColorStop(1,'#1c1e20');const C=(r,f)=>{c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=f;c.fill()};C(.92,k==='steel'?'#8b9094':g);
      if(k==='steel'){const e=c.createRadialGradient(-.2,.25,.1,0,0,.92);e.addColorStop(0,'#c0c4c7');e.addColorStop(.55,'#8f9498');e.addColorStop(.8,'#a9aeb1');e.addColorStop(1,'#4c5053');C(.92,e);for(let i=0;i<n;i++){c.save();c.rotate(i/n*2*PI);c.beginPath();c.ellipse(.68,0,.075,.12,0,0,7);c.fillStyle='#0d0e0f';c.fill();c.restore()}C(.3,'#b9bdc0')}
      else{if(k!=='scoot'){C(.52,'#4d5154');C(.46,'#5f6467')}for(let i=0;i<n;i++){c.save();c.rotate(i/n*2*PI+PI/2);const e=c.createLinearGradient(0,-.2,0,.2),t=k==='moto'?['#53575b','#25272a']:['#d9dddf','#858b90'];e.addColorStop(0,t[1]);e.addColorStop(.3,t[0]);e.addColorStop(.7,t[0]);e.addColorStop(1,t[1]);c.fillStyle=e;const a=k==='moto'?.09:.15;c.beginPath();c.moveTo(.12,-.13);c.quadraticCurveTo(.5,-a*.7,.95,-a*1.45);c.lineTo(.95,a*1.45);c.quadraticCurveTo(.5,a*.7,.12,.13);c.fill();c.fillStyle='rgba(12,13,14,.85)';if(k==='alloy'){c.beginPath();c.moveTo(.45,0);c.lineTo(.93,-.085);c.lineTo(.93,.085);c.fill()}c.restore()}C(.21,k==='moto'?'#3b3e41':'#b4b9bd');for(let i=0;i<5;i++){const a=i/5*2*PI+.6;c.beginPath();c.arc(Math.cos(a)*.14,Math.sin(a)*.14,.026,0,7);c.fillStyle='#2b2d30';c.fill()}C(.08,'#5c6165')}
      c.lineWidth=.07;c.strokeStyle=k==='moto'?'#4a4e52':'#c3c8cb';c.beginPath();c.arc(0,0,.95,0,7);c.stroke();c.lineWidth=.02;c.strokeStyle='#1c1d1f';c.beginPath();c.arc(0,0,.905,0,7);c.stroke()})};
let MAPS;const maps=()=>{if(MAPS)return MAPS;const mk=()=>{const c=document.createElement('canvas');c.width=c.height=2048;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,2048,2048);return q},q=mk(),I=mk();carArt(q,I,HATCH,ART.hatch,'hatch');carArt(q,I,SEDAN,ART.sedan,'sedan');carArt(q,I,SUV,ART.suv,'suv');busArt(q,I,BUS,ART.bus);
  for(const k in FACES)wheelArt(q,I,k,...FACES[k],256);
  // number plates, eight of them, bottom right
  q.save();q.translate(1536,1536);q.fillStyle='#17191c';q.textAlign='center';q.textBaseline='middle';for(let k=0;k<8;k++){const y=k*64,L='ABCDEFGHJK'[k]+'KLMNPRST'[k],n=String(1040+k*1137%8900).padStart(4,'0');/* "00" is no real district, so no plate belongs to anyone */q.lineWidth=2;q.strokeStyle='#33363a';q.strokeRect(5,y+4,190,56);q.strokeRect(211,y+4,90,56);q.font='700 33px Arial,sans-serif';q.fillText(`MH00${L}${n}`,100,y+34,176);q.font='700 24px Arial,sans-serif';q.fillText(`MH00${L}`,256,y+20,80);q.fillText(n,256,y+45,80)}q.restore();
  const s=document.createElement('canvas');s.width=s.height=1024;s.getContext('2d').drawImage(I.canvas,0,0,1024,1024);const t=new THREE.CanvasTexture(q.canvas),u=new THREE.CanvasTexture(s);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;u.anisotropy=4;return MAPS=[t,u]};
let MAT;export const material=()=>{if(MAT)return MAT;const[map,inf]=maps();MAT=new THREE.MeshPhysicalMaterial({vertexColors:true,map,roughness:1,metalness:1,envMapIntensity:1.1,clearcoat:1,clearcoatRoughness:.05});
  MAT.onBeforeCompile=s=>{s.uniforms.uNight=U.night;s.uniforms.uInf={value:inf};s.vertexShader='attribute vec4 look;attribute vec3 axle;attribute vec4 iv;varying vec4 vLk;varying vec3 vPt;varying float vDu;varying float vOn;\n'+s.vertexShader
    .replace('#include <uv_vertex>','#include <uv_vertex>\nif(uv.x>.75&&uv.y<.25&&uv.x<.902)vMapUv.y-=iv.x*.03125;')
    .replace('#include <color_vertex>','vLk=look;vOn=iv.w;vColor=color;vPt=instanceColor.rgb;vDu=iv.y*(smoothstep(.75,.12,position.y)*.55+max(normal.y,0.)*.28);')
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;float cR=cos(iv.z),sR=sin(iv.z);if(axle.z>.5)objectNormal.xy=mat2(cR,-sR,sR,cR)*objectNormal.xy;')
    .replace('#include <begin_vertex>','vec3 transformed=position;if(axle.z>.5)transformed.xy=axle.xy+mat2(cR,-sR,sR,cR)*(transformed.xy-axle.xy);');
   s.fragmentShader='uniform float uNight;uniform sampler2D uInf;varying vec4 vLk;varying vec3 vPt;varying float vDu;varying float vOn;\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\nvec3 iF=texture2D(uInf,vMapUv).rgb;float pT=iF.r*vLk.z,dU=clamp(vDu,0.,.8);diffuseColor.rgb*=mix(vec3(1.),vPt,pT);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.24,.17),dU*(iF.g<.1?.45:1.));')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vLk.x*iF.g,.95,min(dU*1.3,1.));').replace('#include <metalnessmap_fragment>','float metalnessFactor=vLk.y*(1.-min(dU*1.3,1.));')
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=pT*(1.-min(dU*1.6,1.))*smoothstep(.5,.4,vLk.w>.5?iF.g:0.);')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vLk.w*iF.b*vOn*(.15+max(uNight-.7,0.)*2.4);')};
  MAT.customProgramCacheKey=()=>'vehicles';return MAT};
// ---------- the whole crowd of vehicles ----------
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const rnd=dice(4242),pick=l=>l[rnd()*l.length|0],E=new THREE.Euler(),Qn=new THREE.Quaternion(),Vp=new THREE.Vector3(),One=new THREE.Vector3(1,1,1);
const WHITE='#e9e9e6',COL={scooter:[WHITE,WHITE,'#8f1d1a','#1b2a44','#3a3d41','#9da1a4','#4d1220','#24406e','#14161a'],motorbike:['#101114','#101114','#8f1d1a','#1c2f55','#33363a','#5c1016'],bicycle:['#1d3f7a','#7d1f1b','#16181b','#2d5a3a'],car:[WHITE,WHITE,WHITE,'#a9adb0','#a9adb0','#6b1a18','#23394f','#33363a','#5a5148'],rickshaw:['#d9a514'],bus:['#e0ab1a']};
const SHAPES={},shape=(name,d)=>{const s=SHAPES[name+d]||=KINDS[name](d).done(),g=new THREE.BufferGeometry();for(const n in s.attributes)g.setAttribute(n,s.attributes[n]);g.setIndex(s.index);g.boundingSphere=s.boundingSphere;return g},shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const ROWS=[];let quality0=()=>0;// rows made by parkRow, kept up to date together with the big fleet
export class Fleet{
  constructor(scene,quality){this.q=quality;if(quality)quality0=quality;else this.q=()=>quality0();this.k={};this.g=new THREE.Group();this.g.name='vehicles';scene.add(this.g)}
  // o: kind,x,y (map metres),a = heading,h = ground height,color,dirt 0..1,lean, move (roll angle grows)
  add(o){const p=Object.assign({h:.05,dirt:.12+rnd()*.45,plate:rnd()*8|0,roll:rnd()*6,on:0,show:true,color:pick(COL[o.kind]||COL.car),lean:0,rad:o.kind==='bus'?5:/hatch|sedan|suv/.test(o.kind)?2.3:1.5},o);p.c=new THREE.Color(p.color);p.position={get x(){return p.x},get y(){return p.h},get z(){return -p.y}};/* the sound file asks for this */p.m=new THREE.Matrix4();this.place(p);const k=this.k[p.kind]||={l:[],lod:null};k.l.push(p);if(k.lod){k.lod.forEach(m=>{this.g.remove(m);m.dispose()});k.lod=null}return p}
  place(p){p.m.compose(Vp.set(p.x,p.h,-p.y),Qn.setFromEuler(E.set(p.lean,p.a,p.tip||0,'YXZ')),One)}
  two(list,solids){/* parked two wheelers from [x,y,angle,(kind)]. The angle is first set straight across the row they stand in, so none stands inside the next one */for(const v of list){let b=null,m=1.6;for(const w of list){const d=Math.hypot(w[0]-v[0],w[1]-v[1]);if(w!==v&&d<m){m=d;b=w}}if(b){const t=Math.atan2(b[1]-v[1],b[0]-v[0])+PI/2;v[2]=(Math.cos(t-v[2])<0?t+PI:t)}}for(const[x,y,a,kind,h=.05]of list){const k=kind||(rnd()<.62?'scooter':rnd()<.9?'motorbike':'bicycle');const p=this.add({kind:k,x:x+(rnd()-.5)*.1,y:y+(rnd()-.5)*.1,a:a+(rnd()-.5)*.13,h,lean:-.11-rnd()*.05});solids.push(...parkedWalls(p))}}
  cars(list,solids){for(const[x,y,a,kind]of list)solids.push(...parkedWalls(this.add({kind:kind||pick(['hatch','hatch','hatch','sedan','suv','suv']),x,y,a:a+(rnd()<.35?PI:0)+(rnd()-.5)*.04})))}
  build(k,name){k.lod=[0,1,2].map(d=>{const n=k.l.length,g=shape(name,d),m=new THREE.InstancedMesh(g,material(),n);m.setColorAt(0,lin.set('#fff'));const iv=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);iv.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iv',iv);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=d<2;m.receiveShadow=true;m.name=name+d;m.count=0;m.visible=false;this.g.add(m);return m})}
  // every frame: choose which ones are on screen and which shape each one gets. Run lens(cam) before.
  update(cam,hide){if(!this.row&&ROWS.length){lens(cam);for(const f of ROWS)f.update(cam,!shown(f.g.parent))}this.g.visible=!hide;if(hide)return;const Q=this.q(),near=[15,9,3.4][Q],mid=[42,30,20][Q],end=[420,320,230][Q];
    for(const name in this.k){const k=this.k[name];if(!k.lod)this.build(k,name);const L=k.lod,n=[0,0,0];for(const p of k.l){if(!p.show)continue;const s=seen(cam,p.x,p.h+.7,-p.y,p.rad,22,p.rad<2&&name!=='rickshaw'?end*.45:end);if(!s)continue;const d=p.full||s<near?0:s<mid?1:2,m=L[d],i=n[d]++;p.m.toArray(m.instanceMatrix.array,i*16);p.c.toArray(m.instanceColor.array,i*3);const v=m.geometry.attributes.iv.array;v[i*4]=p.plate;v[i*4+1]=p.dirt;v[i*4+2]=p.roll;v[i*4+3]=p.on}
      for(let d=0;d<3;d++){const m=L[d];m.count=n[d];m.visible=n[d]>0;if(n[d]){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=m.geometry.attributes.iv.needsUpdate=true}}}}
}
// A row of parked two-wheelers anywhere, also inside an indoor room. Drawn, thinned out far away and hidden together with `parent` by itself: nothing to call each frame.
// parent = scene, or r.g of a room (it must stand at 0,0,0 like all rooms do). from, to = the two ends in map metres (middle of the first and last vehicle).
// n = how many (or gap = metres between them, .72 if you give neither). face = heading of the front wheels (0 east, PI/2 north), left out: straight across the row.
// h = ground height, kinds = {scooter:6,motorbike:3,bicycle:1} shares, skip = part of empty places 0..1, seed = other mix.
// Gives back {list,walls,remove()}: ctx.solids.push(...walls) stops the walker. Many rows in the same parent share the same draw calls.
export function parkRow(parent,{from,to,n,gap=.72,face,h=.05,kinds={scooter:6,motorbike:3,bicycle:.5},skip=0,seed=1}){
  let f=ROWS.find(q=>q.g.parent===parent);if(!f){f=new Fleet(parent);f.row=true;ROWS.push(f)}
  const R=dice(seed*7919+4177),L=Math.hypot(to[0]-from[0],to[1]-from[1]),N=n??Math.floor(L/gap+1e-6)+1,a0=face??Math.atan2(to[1]-from[1],to[0]-from[0])+PI/2,ks=Object.entries(kinds),sum=ks.reduce((q,k)=>q+k[1],0),list=[],walls=[];
  for(let i=0;i<N;i++){const t=N>1?i/(N-1):.5;if(R()<skip)continue;let w=R()*sum,kind=ks[0][0];for(const[k,v]of ks){if(w<v){kind=k;break}w-=v}
    const o=(R()-.5)*.16,a=a0+(R()-.5)*.12,x=lerp(from[0],to[0],t)+Math.cos(a0)*o,y=lerp(from[1],to[1],t)+Math.sin(a0)*o,cs=COL[kind];list.push(f.add({kind,x,y,a,h,lean:-.11-R()*.05,color:cs[R()*cs.length|0],plate:R()*8|0,roll:R()*6,dirt:.12+R()*.45}));walls.push(...parkedWalls(list.at(-1)))}
  return{list,walls,remove(){for(const k in f.k){const q=f.k[k];q.l=q.l.filter(p=>!list.includes(p))}}}}
// one single copy that does not belong to a crowd (handlebars in front of your eyes)
const single=(g,color,dirt=.05)=>{const m=new THREE.InstancedMesh(g,material(),1);m.setMatrixAt(0,new THREE.Matrix4());m.setColorAt(0,new THREE.Color(color));g.setAttribute('iv',new THREE.InstancedBufferAttribute(new Float32Array([2,dirt,0,0]),4));m.frustumCulled=false;return m};
export const KIND=KINDS,studio=single;
export const cockpit=color=>{const g=new Shape();bars(g,0);g.skin([[.7,.295,.475,.2],[.8,.295,.455,.185],[.89,.32,.43,.14],[.94,.345,.42,.08]],paint,16,{ax:'y'});
  // your hands: palm, four fingers round the grip, thumb, sleeve
  const C=K('#9a6a4b',.75),B=K('#c9d3e2',.85),[x,y,z]=GRIP;for(const s of[-1,1]){g.ball(x-.03,y+.012,s*z,.045,.03,.046,C,12,7);for(let i=0;i<4;i++){const w=s*(z-.033+i*.022);g.bar([[x-.035,y+.032,w],[x+.006,y+.036,w],[x+.03,y+.014,w],[x+.024,y-.012,w],[x+.004,y-.024,w]],[.0115,.0115,.011,.0105,.009],C,8)}g.bar([[x-.035,y,s*(z-.035)],[x-.012,y-.022,s*(z-.055)],[x+.012,y-.024,s*(z-.06)]],[.013,.012,.01],C,8);g.bar([[x-.05,y+.008,s*z],[x-.11,y-.02,s*(z+.012)]],[.029,.031],C,10);g.bar([[x-.1,y-.016,s*(z+.01)],[x-.2,y-.07,s*(z+.03)],[x-.42,y-.2,s*(z+.06)]],[.04,.045,.055],B,12)}
  const m=single(g.done(),color),o=new THREE.Group();m.rotation.y=PI/2;m.position.set(0,-1.37,-.37);o.add(m);return o};
// ---------- the old blue car ----------
// Small low car that has not moved for years: dull patchy blue, thick dust, bird marks, soft tyres, fallen leaves. Its look is a guess.
export function oldCar(scene,x,y,a){const art={...ART.old,size:1024},old=new THREE.LOD(),near=new THREE.Group(),t0=2*art.h*art.v+4,tv=(1020-t0)/1.7,body=d=>{const g=car(d,OLD,{...art,face:[938,2*art.h*art.v-90,84,1024]});if(!d)g.bar([[-1.5,.24,.34],[-1.77,.235,.34]],.024,steel,8);
  const geo=g.done(),P=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.axle,K2=geo.attributes.look,uv=geo.attributes.uv;
  const C=geo.attributes.color,f=new Float32Array(P.count*3),dst=new THREE.Color('#84735a');
  for(let i=0;i<P.count;i++){const X=P.getX(i),Z=P.getZ(i);let Y=P.getY(i);/* soft tyres: flat and wide where they touch the ground */if(A.getZ(i)>.5&&Y<.07){P.setZ(i,Z+Math.sign(Z)*(.07-Y)*.3);Y=Math.max(Y,.045)}
    const up=Math.max(0,N.getY(i)),plain=uv.getX(i)>.98&&uv.getY(i)<.03;if(plain&&K2.getZ(i)>.5)uv.setXY(i,(X-OLD.xr+.05)*art.v/1024,1-(t0+(Z+.85)*tv)/1024);
    lin.setRGB(C.getX(i),C.getY(i),C.getZ(i));if(K2.getZ(i)<.5)lin.lerp(dst,.34+up*.3);lin.toArray(f,i*3);P.setY(i,Y-.045)}
  geo.setAttribute('color',new THREE.BufferAttribute(f,3));geo.computeBoundingSphere();for(const n of['look','axle'])geo.deleteAttribute(n);return geo};
  // picture: the car, then sun-bleached paint, dust, rain marks, rust and birds
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d',{willReadFrequently:true});q.fillStyle='#fff';q.fillRect(0,0,1024,1024);return q},q=mk(),I=mk();carArt(q,I,OLD,art,'old');
  const d=q.getImageData(0,0,1024,1024),m0=I.getImageData(0,0,1024,1024).data,B=[66,108,156],px=d.data;for(let i=0;i<px.length;i+=4)if(m0[i]>99&&(i>>2)!==1024*1003+1008)for(let k=0;k<3;k++)px[i+k]=px[i+k]*B[k]/255;q.putImageData(d,0,0);
  const S0=art.h*art.v,dust=(X,Y,r,c,al)=>{const e=q.createRadialGradient(X,Y,0,X,Y,r);e.addColorStop(0,`rgba(${c},${al})`);e.addColorStop(1,`rgba(${c},0)`);q.fillStyle=e;q.fillRect(X-r,Y-r,2*r,2*r)},fade=(y0,y1,c,a0,a1)=>{const e=q.createLinearGradient(0,y0,0,y1);e.addColorStop(0,`rgba(${c},${a0})`);e.addColorStop(1,`rgba(${c},${a1})`);q.fillStyle=e;q.fillRect(0,Math.min(y0,y1),1024,Math.abs(y1-y0))};
  for(let k=0;k<60;k++)dust(rnd()*1024,rnd()*1024,30+rnd()*110,rnd()<.6?'150,172,190':'60,84,120',.2);
  q.fillStyle='rgba(160,145,118,.36)';q.fillRect(0,0,1024,1024);q.fillStyle='rgba(168,150,120,.44)';q.fillRect(0,t0,1024,1024-t0);// dust everywhere, more on top
  for(const y of[S0,2*S0]){fade(y-.1*art.v,y-.62*art.v,'112,88,60',.85,0);fade(y-S0+.3*art.v,y-S0+.62*art.v,'170,152,122',.4,.05)}
  wheelArt(q,I,'steel',938,2*S0-90,84);q.fillStyle='rgba(120,98,68,.4)';q.fillRect(936,2*S0-92,88,88);
  for(let k=0;k<90;k++)dust(rnd()*1024,rnd()<.45?t0+rnd()*(1024-t0):rnd()*t0,14+rnd()*60,'166,144,110',.3);
  for(let k=0;k<5200;k++){q.fillStyle=`rgba(${rnd()<.5?'120,100,72':'206,192,162'},${.12+rnd()*.3})`;const r=1+rnd()*2;q.fillRect(rnd()*1024,rnd()*1024,r,r)}
  for(let k=0;k<150;k++){const X=rnd()*1024,Y=(rnd()<.6?0:S0)+S0*(.3+rnd()*.35),l=30+rnd()*110,e=q.createLinearGradient(0,Y,0,Y+l),c=rnd()<.6?'104,84,58':'60,84,120';e.addColorStop(0,`rgba(${c},.34)`);e.addColorStop(1,`rgba(${c},0)`);q.fillStyle=e;q.fillRect(X,Y,1.2+rnd()*2.6,l)}
  for(let k=0;k<22;k++){const X=rnd()*1024,Y=(rnd()<.6?1:2)*S0-(.22+rnd()*.16)*art.v,r=4+rnd()*10;dust(X,Y,r,'104,52,26',.9);dust(X+rnd()*9,Y+r*.6,r*.8,'132,70,34',.7)}
  for(let k=0;k<15;k++){const X=60+rnd()*900,Y=t0+20+rnd()*(980-t0);q.fillStyle='rgba(236,236,228,.9)';for(let j=0;j<5;j++){q.beginPath();q.ellipse(X+(rnd()-.5)*14,Y+(rnd()-.5)*8,1+rnd()*5,1+rnd()*2.4,0,0,6.3);q.fill()}}
  q.fillStyle='#fff';q.fillRect(1000,996,24,28);const map=new THREE.CanvasTexture(q.canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const m=new THREE.Mesh(body(0),new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.8,metalness:.03,envMapIntensity:.8})),far=new THREE.Mesh(body(2),m.material);m.castShadow=m.receiveShadow=far.castShadow=true;near.add(m);old.addLevel(near,0);old.addLevel(far,26);old.addLevel(new THREE.Object3D(),260);
  // leaves: dropped on the car from above, and swept round the wheels
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),lp=[],lc=[],li=[],yel=['#c79a1c','#d8b02c','#b98a1a','#8a5a22','#6b4520','#c9a53a','#a7a13a'].map(h=>new THREE.Color(h)),O=new THREE.Object3D(),v=new THREE.Vector3(),n=new THREE.Vector3();m.updateMatrixWorld(true);
  const leaf=(X,Y,Z,nx,ny,nz)=>{O.position.set(X,Y,Z);O.up.set(0,1,0);n.set(nx,ny,nz);O.quaternion.setFromUnitVectors(Vp.set(0,1,0),n);O.rotateY(rnd()*6.283);O.rotateX((rnd()-.5)*.35);O.scale.setScalar(.75+rnd()*.7);O.updateMatrix();const k=lp.length/3,co=pick(yel),b=.7+rnd()*.4;for(const p of[[-.055,.006,0],[-.02,.012,.026],[-.02,.012,-.026],[.025,.014,.022],[.025,.014,-.022],[.06,.004,0],[-.02,.003,0],[.025,.004,0]]){v.set(...p).applyMatrix4(O.matrix);lp.push(v.x,v.y,v.z);lc.push(co.r*b,co.g*b,co.b*b)}li.push(k,k+1,k+6,k,k+6,k+2,k+1,k+3,k+7,k+1,k+7,k+6,k+6,k+7,k+4,k+6,k+4,k+2,k+3,k+5,k+7,k+7,k+5,k+4)};
  const drop=(X,Z)=>{ray.set(v.set(X,3,Z).clone(),down);const h=ray.intersectObject(m,false)[0];if(h&&h.face.normal.y>.35)leaf(X,h.point.y+.004,Z,h.face.normal.x,h.face.normal.y,h.face.normal.z)};
  for(let k=0;k<110;k++)drop(-1.65+rnd()*3.3,(rnd()-.5)*1.45);for(let k=0;k<30;k++)drop(.55+rnd()*.2,(rnd()-.5)*1.25);for(let k=0;k<14;k++)drop(-1.45+rnd()*.3,(rnd()-.5)*1.2);// wipers and rear screen foot collect most
  for(let k=0;k<330;k++){const w=pick([[1.12,.8],[1.12,-.8],[-1.1,.8],[-1.1,-.8],[0,.85],[0,-.85]]),s=Math.sign(w[1]);leaf(w[0]+(rnd()-.5)*(w[0]?.8:2),.022+rnd()*.012,w[1]+s*rnd()*rnd()*1.1-s*.08,0,1,0)}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));lg.setIndex(li);lg.computeVertexNormals();const lm=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}));lm.receiveShadow=true;near.add(lm);
  old.position.set(x,.02,-y);old.rotation.y=a;old.name='old blue car';scene.add(old);
  // walls round it for the walker
  return{mesh:old,walls:parkedWalls({x,y,a,kind:'old'})}}
