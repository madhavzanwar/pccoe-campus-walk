// All vehicles: scooters, motorbikes, bicycles, cars, auto rickshaws, and the old blue car. Every shape is made here in code.
// Own axes of a vehicle: +x = front, y = up, z = right side, wheels stand on y = 0. Sizes in metres.
// Every kind has three shapes: full (close), middle and simple (far). All vehicles of a kind are drawn together, and all kinds share one material.
import * as THREE from 'three';
import {seen} from './speed.js';
import {U} from './look.js';
const PI=Math.PI,lin=new THREE.Color(),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// looks: colour, roughness, metal, kind (0 plain, 1 painted: takes the colour of that vehicle, 2 number plate, 3 lamp)
const K=(c,r,m=0,k=0)=>{lin.set(c);return{c:[lin.r,lin.g,lin.b],r,m,k}};
const paint=K('#ffffff',.3,.12,1),dark=K('#1b1c1f',.62),black=K('#0d0e10',.5),rubber=K('#17181a',.93),seat=K('#1d1c1d',.72),glass=K('#10161b',.06,.35),chrome=K('#d3d7da',.16,.95),steel=K('#8d9296',.42,.8),engine=K('#6c7073',.55,.6),plate=K('#f3f3ee',.5,0,2),plateY=K('#f2c418',.5,0,2),lamp=K('#e9ecea',.1,.3,3),tail=K('#a3130f',.2,0,3),amber=K('#d9760f',.25),gap=K('#0b0c0d',.9),mat=K('#26272a',.9),alloy=K('#a4a9ad',.35,.75),grey=K('#55595d',.6,.1),red=K('#a3231f',.35);
// smooth line through points [x,v]
const curve=q=>{const p=[...q].sort((a,b)=>a[0]-b[0]);return x=>{const n=p.length;if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const s=j=>j<=0||j>=n-1?0:(()=>{const a=(p[j][1]-p[j-1][1])/(p[j][0]-p[j-1][0]),b=(p[j+1][1]-p[j][1])/(p[j+1][0]-p[j][0]);return a*b<=0?0:2*a*b/(a+b)})();
  const e=j=>(p[j+1][1]-p[j][1])/(p[j+1][0]-p[j][0]),h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,A=i===0?e(0):s(i),B=i===n-2?e(n-2):s(i+1),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p[i][1]+(t3-2*t2+t)*h*A+(3*t2-2*t3)*p[i+1][1]+(t3-t2)*h*B}};
class Shape{
  constructor(){this.p=[];this.n=[];this.c=[];this.l=[];this.u=[];this.a=[];this.i=[];this.ax=null}
  vert(p,n,m,uv){const k=this.p.length/3;this.p.push(...p);this.n.push(...n);this.c.push(...m.c);this.l.push(m.r,m.m,m.k===1?1:0,m.k===3?1:0);this.u.push(...(uv||[.93,.5]));this.a.push(...(this.ax||[0,0,0]));return k}
  // a net of points P[row][col] with smooth light. m = look, or (row,col)=>look (null leaves a hole). Faces look away from the middle; turn = the other way
  net(P,m,{turn=false,wrap=false}={}){const R=P.length,C=P[0].length,f=typeof m==='function'?m:()=>m,N=P.map(r=>r.map(()=>[0,0,0])),same=new Map(),key=p=>p.map(v=>Math.round(v*2e4)).join();
    let mx=0,my=0,mz=0;for(const r of P)for(const p of r){mx+=p[0];my+=p[1];mz+=p[2]}mx/=R*C;my/=R*C;mz/=R*C;
    const tri=[],fn=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2];return[y*Z-z*Y,z*X-x*Z,x*Y-y*X]};let sgn=0;
    for(let i=0;i<R-1;i++)for(let j=0;j<(wrap?C:C-1);j++){const J=(j+1)%C,q=[[i,j],[i,J],[i+1,J],[i+1,j]];for(const t of[[0,1,2],[0,2,3]]){const v=t.map(k=>q[k]),[a,b,c]=v.map(k=>P[k[0]][k[1]]),w=fn(a,b,c);if(Math.hypot(...w)<1e-9)continue;tri.push([v,i,j]);sgn+=w[0]*(a[0]-mx)+w[1]*(a[1]-my)+w[2]*(a[2]-mz);for(const k of v){const o=N[k[0]][k[1]];o[0]+=w[0];o[1]+=w[1];o[2]+=w[2]}}}
    for(let i=0;i<R;i++)for(let j=0;j<C;j++){const k=key(P[i][j]),o=same.get(k);if(o){const n=N[i][j];o[0]+=n[0];o[1]+=n[1];o[2]+=n[2];N[i][j]=o}else same.set(k,N[i][j])}
    const s=(sgn<0?-1:1)*(turn?-1:1),id=new Map();for(const[v,i,j]of tri){const M=f(i,j);if(!M)continue;const w=v.map(([a,b])=>{const k=a+','+b+','+M.c+M.r+M.k;if(!id.has(k)){const n=N[a][b],l=Math.hypot(...n)||1;id.set(k,this.vert(P[a][b],n.map(x=>s*x/l),M))}return id.get(k)});s>0?this.i.push(w[0],w[1],w[2]):this.i.push(w[0],w[2],w[1])}
    return this}
  // skin over rings. q = [[at,low,high,half width,roundness],...] along axis 'x' (default) or 'y' (then low/high = back/front)
  skin(q,m,seg=12,{ax='x',cap=true,n=2.6,mid=0}={}){const ring=([x,a,b,w,e=n],k=1)=>Array.from({length:seg},(_,j)=>{const t=(j+.5)/seg*2*PI,c=Math.cos(t),s=Math.sin(t),z=mid+Math.sign(c)*Math.abs(c)**(2/e)*w*k,y=(a+b)/2+Math.sign(s)*Math.abs(s)**(2/e)*(b-a)/2*k;return ax==='x'?[x,y,z]:[y,x,z]});
    const P=q.map(r=>ring(r));if(cap){P.unshift(ring(q[0],0));P.push(ring(q[q.length-1],0))}return this.net(P,m,{wrap:true})}
  ball(x,y,z,a,b,c,m,u=10,v=6){const P=[];for(let i=0;i<=v;i++){const t=i/v*PI;P.push(Array.from({length:u},(_,j)=>{const k=j/u*2*PI;return[x+Math.cos(t)*a,y+Math.sin(t)*Math.cos(k)*b,z+Math.sin(t)*Math.sin(k)*c]}))}return this.net(P,m,{wrap:true})}
  // round bar along points
  bar(p,r,m,seg=6,cap=true){const P=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),x=new THREE.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),y=d.clone().cross(x),R=Array.isArray(r)?r[i]:r;return Array.from({length:seg},(_,j)=>{const t=j/seg*2*PI,c=Math.cos(t)*R,s=Math.sin(t)*R;return[q[0]+x.x*c+y.x*s,q[1]+x.y*c+y.y*s,q[2]+x.z*c+y.z*s]})});
    this.net(P,m,{wrap:true});if(cap)for(const e of[0,P.length-1])this.net([P[e].map(()=>p[e]),P[e]],m,{wrap:true,turn:this.away(P[e],p[e],p[e?e-1:1])});return this}
  away(R,c,back){/* a flat end must look away from the bar */const a=R[0],b=R[1],w=[(a[1]-c[1])*(b[2]-c[2])-(a[2]-c[2])*(b[1]-c[1]),(a[2]-c[2])*(b[0]-c[0])-(a[0]-c[0])*(b[2]-c[2]),(a[0]-c[0])*(b[1]-c[1])-(a[1]-c[1])*(b[0]-c[0])],d=w[0]*(c[0]-back[0])+w[1]*(c[1]-back[1])+w[2]*(c[2]-back[2]);return d>0}
  box(x,y,z,a,b,c,m){const f=(p,n)=>{const k=p.map(q=>this.vert(q,n,m));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])},A=a/2,B=b/2,D=c/2;
    for(const s of[-1,1]){const w=q=>s>0?q:q.reverse();f(w([[x+s*A,y-B,z+D],[x+s*A,y-B,z-D],[x+s*A,y+B,z-D],[x+s*A,y+B,z+D]]),[s,0,0]);f(w([[x-A,y+s*B,z+D],[x+A,y+s*B,z+D],[x+A,y+s*B,z-D],[x-A,y+s*B,z-D]]),[0,s,0]);f(w([[x-A,y-B,z+s*D],[x+A,y-B,z+s*D],[x+A,y+B,z+s*D],[x-A,y+B,z+s*D]]),[0,0,s])}return this}
  // number plate, looking to the front (s=1) or back (s=-1), leaning back by t. two = two lines of text
  plate(x,y,s,w,h,m=plate,two=false,t=0){const n=[s*Math.cos(t),Math.sin(t),0],d=Math.sin(t)*h/2*s,U0=two?.408:.004,U1=two?.59:.388,q=[[x+d,y-h/2,s*w/2,U0,1/8],[x+d,y-h/2,-s*w/2,U1,1/8],[x-d,y+h/2,-s*w/2,U1,0],[x-d,y+h/2,s*w/2,U0,0]],k=q.map(v=>this.vert(v.slice(0,3),n,m,[v[3],1-v[4]*.98-.002]));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3]);return this}
  // wheel round an axle (x,z), r = outside, w = wide. style: 'alloy' | 'steel' | 'wire' ; all its points turn when the vehicle rolls
  wheel(x,z,r,w,d,style,rim=.66,hub=alloy){this.ax=[x,r,1];const s=[22,14,8][d],R=r*rim,h=w/2,pr=d===2?[[r*.55,-h],[r,-h],[r,h],[r*.55,h]]:d===1?[[R,-h*.8],[r*.93,-h],[r,-h*.5],[r,h*.5],[r*.93,h],[R,h*.8]]:[[R,-h*.7],[r*.8,-h],[r*.94,-h*.9],[r,-h*.45],[r,h*.45],[r*.94,h*.9],[r*.8,h],[R,h*.7]];
    const ring=pr.map(([a,b])=>Array.from({length:s},(_,j)=>{const t=j/s*2*PI;return[x+Math.cos(t)*a,r+Math.sin(t)*a,z+b]}));this.net(ring,rubber,{wrap:true});
    const face=(a,b,sd,m,q=a)=>{const c=Array.from({length:s},(_,j)=>{const t=j/s*2*PI;return[x+Math.cos(t)*a,r+Math.sin(t)*a,z+q*0+sd*b]}),k=c.map(p=>this.vert(p,[0,0,sd],m)),o=this.vert([x,r,z+sd*b],[0,0,sd],m);for(let j=0;j<s;j++)sd>0?this.i.push(o,k[j],k[(j+1)%s]):this.i.push(o,k[(j+1)%s],k[j])};
    if(style==='wire'&&d<2){for(let j=0,n=d?8:18;j<n;j++){const t=j/n*2*PI,q=t+(j%2?.35:-.35);this.bar([[x+Math.cos(t)*R,r+Math.sin(t)*R,z],[x+Math.cos(q)*r*.1,r+Math.sin(q)*r*.1,z+(j%4<2?1:-1)*h*.5]],d?.004:.0022,steel,3,false)}this.net([[R*1.02,-h*.6],[R*.95,0],[R*1.02,h*.6]].map(([a,b])=>Array.from({length:s},(_,j)=>{const t=j/s*2*PI;return[x+Math.cos(t)*a,r+Math.sin(t)*a,z+b]})),chrome,{wrap:true,turn:true});this.bar([[x,r,z-h*.9],[x,r,z+h*.9]],r*.13,steel,8)}
    else{const inn=d===2||style==='steel'?hub:black;for(const sd of[-1,1]){face(d===2?r*.56:R*1.02,d===2?h*1.01:h*.45,sd,inn);if(d<2&&style==='alloy'){const n=5,B=sd*h*.72;for(let j=0;j<n;j++){const t=j/n*2*PI,c=Math.cos(t),e=Math.sin(t),k=[[.12,-.16],[.12,.16],[1,.2],[1,-.2]].map(([a,b])=>this.vert([x+(c*a-e*b)*R*.98,r+(e*a+c*b)*R*.98,z+B],[0,0,sd],hub));sd>0?this.i.push(k[0],k[2],k[1],k[0],k[3],k[2]):this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}}
      if(d===0){const q=style==='steel'?.45:.22,a=[];for(const[e,b]of[[R*1.02,h*.62],[R*.93,h*.78],[R*.86,h*.5]])a.push(Array.from({length:s},(_,j)=>{const t=j/s*2*PI;return[x+Math.cos(t)*e,r+Math.sin(t)*e,z+sd*b]}));this.net(a,hub,{wrap:true,turn:false});this.ball(x,r,z+sd*h*.68,R*q,R*q,h*.16,style==='steel'?steel:hub,8,6)}}}
    this.ax=null;return this}
  done(){const g=new THREE.BufferGeometry(),A=(n,a,s,T=Float32Array,z=1)=>g.setAttribute(n,z===1?new THREE.BufferAttribute(new T(a),s):new THREE.BufferAttribute(new T(a.map(v=>Math.round(cl(v,-1)*z))),s,true));A('position',this.p,3);A('normal',this.n.length?this.n.flatMap((v,i)=>i%3===2?[v,0]:[v]):[],4,Int8Array,127);A('color',this.c,3,Uint16Array,65535);A('look',this.l,4,Uint8Array,255);A('uv',this.u,2);A('axle',this.a,3);g.setIndex(this.i);g.computeBoundingSphere();return g}
}
// ---------- two wheels ----------
export const GRIP=[.37,1.0,.285],FOOT=[.13,.43,.115];// where the hands and the ankles of a scooter rider go
const mirror=(g,d,x,y,z,s,m=dark)=>{g.bar([[x,y,s*z],[x-.01,y+.1,s*(z+.045)],[x-.03,y+.16,s*(z+.06)]],.006,m,5,false);if(d<2)g.ball(x-.035,y+.19,s*(z+.075),.018,.042,.062,m,d?7:12,d?4:6);if(d===0){const k=g.p.length;g.ball(x-.047,y+.19,s*(z+.075),.008,.036,.055,chrome,12,4)}};
const bars=(g,d)=>{// handlebar cover, meter, grips, levers and mirrors of the scooter
  g.net((d===2?[-.13,.13]:d?[-.15,-.07,.07,.15]:[-.17,-.13,-.07,0,.07,.13,.17]).map((z,i,a)=>{const k=1-.62*(Math.abs(z)/.17)**2.2;return Array.from({length:d?8:14},(_,j)=>{const t=j/(d?8:14)*2*PI;return[.395+Math.cos(t)*.085*k+(Math.cos(t)>0?.03*k:0),.985+Math.sin(t)*.075*k,z]})}),paint,{wrap:true});
  g.ball(.485,.985,0,.045,.062,.098,lamp,d?8:14,d?4:7);if(d<2)g.ball(.33,1.035,0,.05,.022,.085,black,d?6:12,4);if(!d){g.ball(.322,1.047,0,.034,.015,.058,K('#cfd8da',.15),12,4);g.box(.3,1.02,.13,.02,.02,.03,red)}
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
  if(d<2){g.skin([[.4,.262,.285,.15],[.6,.262,.285,.178],[.82,.28,.305,.155]],dark,8,{ax:'y',n:5});for(const s of[-1,1])g.ball(.45,.7,s*.13,.035,.03,.045,d?amber:lamp,8,4);g.skin([[.58,.47,.505,.05],[.74,.46,.5,.075],[.78,.45,.485,.05]],dark,8,{ax:'y',n:3})}
  g.bar([[.615,.24,.055],[.5,.6,.045],[.41,.93,.02]],.014,steel,d?4:7,false);if(d<2)g.bar([[.615,.24,-.055],[.5,.6,-.045]],.014,steel,d?4:7,false);
  // front mudguard over the wheel
  {const P=[],n=d===2?4:d?7:12,c=d?5:9;for(let i=0;i<=n;i++){const a=lerp(-.05,2.75,i/n),k=.55+.45*Math.sin(cl(i/n,.06,.94)*PI);P.push(Array.from({length:c},(_,j)=>{const t=lerp(-1,1,j/(c-1)),r=.262+(1-t*t)*.035-(Math.abs(t)>.9?.05:0);return[.615+Math.cos(a)*r,.225+Math.sin(a)*r,t*.078*k]}))}g.net(P,paint)}
  bars(g,d);
  g.wheel(.615,0,.225,.092,d,'alloy',.62);g.wheel(-.6,0,.222,.1,d,'steel',.6,grey);
  // engine cover on the left, silencer on the right
  g.skin([[-.68,.16,.29,.03],[-.6,.13,.33,.045],[-.42,.15,.36,.05],[-.22,.18,.36,.045],[-.16,.22,.33,.03]],engine,d?6:10,{mid:-.115,n:3});
  if(d<2){g.skin([[-.9,.24,.33,.03],[-.86,.22,.345,.052],[-.55,.19,.31,.052],[-.45,.19,.27,.03]],d?engine:dark,d?6:10,{mid:.14});if(!d){g.skin([[-.83,.235,.35,.012],[-.6,.21,.325,.012]],chrome,8,{mid:.19,n:4});g.bar([[-.91,.285,.14],[-.93,.285,.14]],.015,black,6)}
   g.bar([[-.5,.8,.165],[-.72,.84,.17],[-.88,.83,.1],[-.88,.83,-.1],[-.72,.84,-.17],[-.5,.8,-.165]],.011,d?dark:steel,d?4:6);
   g.skin([[-.79,.3,.47,.055],[-.74,.32,.5,.06]],dark,6,{n:5})}
  g.ball(-.895,.69,0,.03,.04,.085,tail,d?6:12,d?3:5);if(d<2){for(const s of[-1,1])g.ball(-.865,.665,s*.115,.03,.025,.03,amber,7,4);g.plate(-.918,.55,-1,.2,.1,plate,true,.12);g.bar([[-.905,.6,0],[-.905,.47,0]],.02,dark,4);g.plate(.505,.42,1,.2,.06,plate,false,.15)}
  stand(g,d);return g};
export const motorbike=d=>{const g=new Shape(),S=[14,9,6][d],W=.64;
  g.wheel(W,0,.3,.08,d,'alloy',.74,grey);g.wheel(-W,0,.3,.095,d,'alloy',.72,grey);
  // tank, side panel, seat, tail
  g.skin([[-.12,.7,.8,.07],[-.05,.68,.87,.11],[.08,.68,.915,.145],[.22,.7,.92,.15],[.33,.73,.89,.12],[.39,.77,.85,.06]].filter((_,i)=>d<2||i%2),paint,S,{n:2.5});if(!d)g.ball(.16,.925,0,.045,.012,.045,chrome,10,4);
  g.skin([[-.86,.795,.845,.08],[-.8,.785,.862,.12],[-.5,.755,.84,.135],[-.3,.735,.805,.14],[-.14,.735,.8,.115],[-.05,.76,.8,.06]].filter((_,i)=>d<2||i%2),seat,S,{n:3.4});
  g.skin([[-.95,.76,.81,.04],[-.85,.69,.79,.095],[-.6,.6,.77,.115],[-.38,.5,.74,.12],[-.2,.5,.72,.09]],paint,d?7:12,{n:3});
  // frame, engine with fins, silencer
  g.bar([[.42,.86,0],[.3,.52,0],[.2,.24,0],[-.2,.24,0]],.022,dark,d?4:7,false);g.bar([[-.2,.3,.08],[-W,.3,.09]],.018,dark,4);g.bar([[-.2,.3,-.08],[-W,.3,-.09]],.018,dark,4);
  g.skin([[-.2,.25,.42,.1],[-.12,.22,.46,.13],[.08,.22,.45,.13],[.16,.26,.4,.1]],engine,d?7:12,{n:3.2});
  if(d<2){for(let i=0,n=d?3:6;i<n;i++)g.box(.13+i*.015*(d?2:1),.45+i*.035*(d?2:1),0,.15,d?.03:.014,.17,engine);g.box(.14,.54,0,.1,.2,.12,dark);if(!d)for(const s of[-1,1])g.ball(-.05,.33,s*.13,.075,.075,.03,steel,12,5)}else g.box(.14,.55,0,.14,.22,.15,engine);
  g.bar([[.2,.5,.05],[.27,.34,.09],[.1,.2,.12],[-.3,.22,.15]],.017,d?steel:chrome,d?4:7,false);g.bar([[-.28,.215,.15],[-.36,.22,.155],[-.8,.32,.17],[-.84,.33,.17]],[.02,.042,.045,.025],d?steel:chrome,d?6:10);
  // forks, shocks, mudguards
  for(const s of d<2?[-1,1]:[1]){g.bar([[W,.3,s*.065],[.52,.58,s*.065]],.022,d?dark:grey,d?4:8,false);g.bar([[.52,.58,s*.065],[.4,.9,s*.065]],.014,chrome,d?4:7,false);if(d<2){g.bar([[-.6,.34,s*.1],[-.5,.7,s*.11]],.013,chrome,5,false);g.bar([[-.585,.4,s*.1],[-.515,.64,s*.11]],d?.028:.026,d?dark:red,d?5:8);g.bar([[-.02,.25,s*.12],[-.02,.25,s*.24]],.013,rubber,6)}}
  const guard=(x,a0,a1,r,w,m)=>{const P=[],n=d===2?3:d?6:10;for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);P.push([-1,-.6,0,.6,1].map(t=>[x+Math.cos(a)*(r+(1-t*t)*.018),.3+Math.sin(a)*(r+(1-t*t)*.018),t*w]))}g.net(P,m)};guard(W,.35,2.5,.325,.06,paint);guard(-W,1.1,3.3,.335,.07,dark);
  // lamp cover, handle, meters
  g.skin([[.4,.83,.98,.07],[.48,.8,1.01,.11],[.55,.82,.99,.105]],paint,d?7:12,{n:2.6});g.ball(.55,.9,0,.045,.075,.09,lamp,d?7:14,d?4:6);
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
// q: ends xf,xr; half width W; wheels at wf,wr with size R; top = line of bonnet, belt and boot; roof points a (windscreen foot) b c d (rear foot); H height
const car=(d,q)=>{const g=new Shape(),{xf,xr,W,wf,wr,R,top,a,b,c,e,H,sill=.2}=q,Ra=R+.045,T=curve(top),Bo=curve([[xr,sill+.16],[xr+.06,sill+.06],[xr+.35,sill],[xf-.4,sill],[xf-.07,sill+.03],[xf,sill+.12]]),Wd=curve([[xr,W*.78],[xr+.05,W*.88],[xr+.2,W*.955],[xr+.6,W],[xf-.75,W],[xf-.32,W*.945],[xf-.12,W*.84],[xf-.03,W*.7],[xf,W*.6]]),Ye=curve([[xr,-.16],[xr+.04,-.05],[xr+.12,0],[xf-.16,0],[xf-.05,-.04],[xf,-.13]]);
  const doors=d<2?[q.d1,q.d2,q.d3].filter(v=>v!==undefined):[],xs=new Set([xr,xr+.05,xr+.2,xf-.32,xf-.12,xf-.03,xf,0]);if(d<2)for(const v of[xr+.02,xr+.12,xf-.2,xf-.07,xf-.01,xr+.4])xs.add(v);for(const w of[wf,wr]){const n=d===2?4:d?6:10;for(let i=0;i<=n;i++)xs.add(w+Ra*Math.cos(i/n*PI));xs.add(w+Ra+.004);xs.add(w-Ra-.004)}for(const v of doors){xs.add(v-.006);xs.add(v+.006)}for(let x=xr+.3;x<xf-.3;x+=d===2?1:d?.5:.24)xs.add(x);
  const X=[...xs].filter(x=>x>=xr&&x<=xf).sort((m,n)=>m-n).filter((x,i,l)=>!i||x-l[i-1]>.003),half=(d===2?[[.95,0],[1,.35],[.97,.75],[.84,.97],[0,1.03]]:d?[[.94,0],[1,.25],[1,.55],[.975,.78],[.9,.94],[.72,1.0],[0,1.03]]:[[.93,0],[.985,.1],[1,.28],[1.004,.5],[.995,.64],[.982,.76],[.95,.87],[.885,.95],[.77,.99],[.5,1.018],[.2,1.03],[0,1.032]]);
  const yb=x=>{let y=Bo(x);for(const w of[wf,wr]){const k=x-w;if(Math.abs(k)<=Ra)y=Math.max(y,R+Math.sqrt(Math.max(0,Ra*Ra-k*k)))}return y},row=x=>{const w=Wd(x),t=T(x)+Ye(x),s=sill,l=yb(x),h=half.map(([z,f])=>[x,Math.max(l,s+(t-s)*f),z*w]);return[...h,...h.slice(0,-1).reverse().map(p=>[p[0],p[1],-p[2]])]};
  const P=X.map(row),mx=P.length,shut=r=>r.map(p=>[p[0],r.reduce((s,v)=>s+v[1],0)/r.length,0]);P.unshift(shut(P[0]));P.push(shut(P[mx]));const nc=P[0].length,J=j=>Math.min(j,nc-2-j);
  g.net(P,(i,j)=>{const x=X[i-1],n=X[i],k=J(j);if(x!==undefined&&n!==undefined&&n-x<.0125&&doors.some(v=>Math.abs((x+n)/2-v)<.004)&&k>0&&k<(d?5:8))return gap;return q.clad&&k<(d===2?1:d?1:2)?dark:k===0&&d<2?dark:paint});
  // dark floor so nobody can look through the wheel arches
  g.skin([[xr+.12,sill+.02,.62,W-.27,9],[xf-.14,sill+.02,.62,W-.27,9]],black,8);
  // windows, pillars and roof
  const wb=W*.9,wt=W*(q.tum||.74),Rf=curve([[a,T(a)-.02],[lerp(a,b,.5),lerp(T(a),H,.56)],[b,H-.035],[lerp(b,c,.4),H],[c,H-.03],[lerp(c,e,.55),lerp(H,T(e),.5)],[e,T(e)-.02]]),pil=q.pil||[],gx=new Set([a,b,c,e]);for(const[m,n,k]of[[a,b,4],[b,c,5],[c,e,3]])for(let i=1,s=d===2?1:d?2:k;i<s;i++)gx.add(lerp(m,n,i/s));if(d<2)for(const v of pil){gx.add(v-.035);gx.add(v+.035)}const w0=q.win[0],w1=q.win[1];gx.add(w0);gx.add(w1);const GX=[...gx].sort((m,n)=>m-n);
  const hr=d===2?[[0,1],[.85,1],[1,.86],[1,0]]:[[0,1],[.3,1],[.55,1],[.75,1],[.9,1]],G=GX.map(x=>{const t=Rf(x),bl=Math.min(T(x)-.03,t),lo=T(a)-.03,z=y=>lerp(wb,wt,cl((y-lo)/(H-lo))),fr=cl((x-b)/(a-b))*.16-cl((c-x)/(c-e))*.1,h=[];for(const f of d===2?[0,1]:[0,.3,.62,.88])h.push([x,lerp(bl,t,f)-(f===1?.03:0),z(lerp(bl,t,f))]);if(d<2)h.push([x,t-.012*Math.min(1,(t-bl)*6),z(t)*.955]);for(const f of d===2?[.6,0]:d?[.86,.4,0]:[.87,.6,.3,0])h.push([x+fr*(1-f*f),t+.02*(1-f*f),z(t)*f]);return[...h,...h.slice(0,-1).reverse().map(p=>[p[0],p[1],-p[2]])]});
  const gc=G[0].length,GJ=j=>Math.min(j,gc-2-j),side=d===2?1:3,cor=d===2?1:5;g.net(G,(i,j)=>{const x=(GX[i]+GX[i+1])/2,k=GJ(j);if(k<side){if(x>w1||x<w0)return paint;return d<2&&pil.some(v=>Math.abs(v-x)<.034)?black:glass}if(k<cor)return paint;return x>b||x<c?glass:paint});
  for(const x of[wf,wr])for(const s of[-1,1])g.wheel(x,s*(W-.115),R,.19,d,q.rim||'alloy',.68,q.hub||alloy);
  if(q.face!==0){const y=T(xf-.2)-.11;for(const s of[-1,1]){g.ball(xf-.135,y,s*W*.66,.13,.062,.17,lamp,d===2?6:d?8:14,d===2?3:d?4:7);if(d<2){g.ball(xf-.14,y+.006,s*W*.66,.12,.072,.182,black,d?8:14,d?4:6);g.ball(xf-.07,sill+.17,s*W*.62,.05,.04,.06,d?dark:lamp,8,4)}g.ball(xr+.1,T(xr+.2)-q.tl,s*W*.8,.1,q.th||.1,.1,tail,d===2?5:d?7:12,d===2?3:d?4:6)}
   if(d<2){g.skin([[xf-.1,y-.06,y+.045,W*.44,5],[xf+.004,y-.055,y+.02,W*.38,5]],black,d?6:12);g.skin([[xf-.1,sill+.05,sill+.17,W*.55,5],[xf+.006,sill+.09,sill+.17,W*.42,5]],black,d?6:12);if(!d)g.box(xf+.004,y-.02,0,.008,.012,W*.72,chrome);g.plate(xf+.012,sill+.225,1,.46,.105);g.plate(xr-.008,q.py||.62,-1,.46,.105,plate,false,.05);g.skin([[xr-.01,sill+.1,sill+.2,W*.5,5],[xr+.1,sill+.08,sill+.22,W*.7,5]],dark,d?6:10)}}
  if(d<2)for(const s of[-1,1]){const x=a-.22;g.ball(x,T(x)+.075,s*(W+.075),.05,.058,.085,q.mir||paint,d?7:12,d?4:6);g.bar([[x+.02,T(x)+.02,s*(W-.1)],[x+.01,T(x)+.05,s*(W+.03)]],.018,dark,4);if(!d){g.ball(x-.035,T(x)+.075,s*(W+.075),.022,.045,.07,chrome,10,4);for(const h of q.han||[])g.bar([[h-.07,T(h)-.14,s*W*1.0],[h-.05,T(h)-.138,s*(W*1.0+.016)],[h+.05,T(h)-.138,s*(W*1.0+.016)],[h+.07,T(h)-.14,s*W*1.0]],.009,q.mir||paint,5);g.bar([[a+.13,T(a)+.006,s*.12+.1],[lerp(a,b,.5)+.12,lerp(T(a),H,.56)+.012,s*.12-.28]],.006,black,4)}}
  if(q.rails&&d<2)for(const s of[-1,1])g.bar([[b-.1,H-.005,s*wt*.86],[b-.2,H+.035,s*wt*.86],[c+.1,H+.035,s*wt*.86],[c,H,s*wt*.86]],.014,d?dark:steel,5);
  return g};
const HATCH={xf:1.84,xr:-1.84,W:.835,wf:1.17,wr:-1.2,R:.29,top:[[-1.84,.93],[-1.6,.98],[-.8,.95],[.6,.925],[.95,.9],[1.5,.8],[1.84,.68]],a:.98,b:.3,c:-1.25,e:-1.72,H:1.5,d1:.78,d2:-.18,d3:-1.0,pil:[-.18],win:[-1.28,.86],tl:.03,th:.13,py:.72,han:[.0,-.86],rim:'alloy'};
const SEDAN={xf:2.05,xr:-2.0,W:.85,wf:1.28,wr:-1.25,R:.3,top:[[-2,.96],[-1.7,1.0],[-1.3,.98],[-.7,.95],[.6,.92],[1,.9],[1.65,.8],[2.05,.66]],a:1.02,b:.32,c:-.85,e:-1.55,H:1.48,d1:.82,d2:-.16,d3:-.98,pil:[-.16],win:[-1.12,.9],tl:.12,th:.07,py:.78,han:[.02,-.84],tum:.72};
const SUV={xf:1.99,xr:-1.98,W:.885,wf:1.24,wr:-1.26,R:.335,sill:.26,top:[[-1.98,1.0],[-1.7,1.08],[-.8,1.05],[.7,1.04],[1,1.02],[1.65,.94],[1.99,.78]],a:1.0,b:.42,c:-1.5,e:-1.86,H:1.64,d1:.84,d2:-.14,d3:-1.02,pil:[-.14,-1.02],win:[-1.55,.92],tl:.1,th:.13,py:.8,han:[.04,-.84],clad:true,rails:true,tum:.78};
export const rickshaw=d=>{const g=new Shape(),S=[16,10,6][d];
  // tub: narrow nose, wide middle, passenger part. Black body, yellow hood
  g.skin([[-1.3,.42,.9,.56],[-1.24,.34,1.0,.62],[-.9,.32,1.02,.645],[-.55,.32,.98,.645],[-.5,.32,.5,.64]],black,S,{n:7});g.skin([[-.55,.32,.4,.63],[.45,.32,.4,.62],[.62,.34,.44,.55]],black,d?6:10,{n:7});
  {const f=[[.5,.36,.98,.6,5],[.62,.36,1.0,.56,4],[.78,.38,.985,.46,3.2],[.95,.44,.94,.34,2.8],[1.1,.52,.88,.25,2.6],[1.2,.6,.82,.15,2.4]];g.skin(d===2?f.filter((_,i)=>i%2===0||i===5):f,black,S)}
  if(d<2){g.ball(1.17,.75,0,.075,.09,.095,lamp,d?8:14,d?4:7);for(const s of[-1,1]){g.ball(.93,.86,s*.31,.06,.035,.045,amber,8,4);g.ball(-1.3,.72,s*.5,.03,.07,.05,tail,8,4)}g.plate(1.235,.56,1,.3,.09,plateY,false,.1);g.plate(-1.318,.62,-1,.34,.11,plateY,false);g.box(-1.3,.36,0,.06,.05,1.2,steel);g.skin([[1.24,.4,.47,.05],[.9,.41,.47,.1]],black,6)}
  // hood: open sides, closed corners at the back
  {const xs=[-1.27,-1.2,-1.0,-.86,-.84,-.5,0,.4,.66,.74].filter((_,i)=>d<2||[0,1,3,4,7,9].includes(i)),top=curve([[-1.27,1.55],[-1.2,1.66],[-.8,1.72],[.2,1.72],[.66,1.68],[.74,1.62]]),P=xs.map(x=>{const lo=x<-.85?.98:1.52,t=top(x),h=[[.645,lo],[.645,Math.max(lo,1.3)],[.63,Math.max(lo,1.55)],[.57,t-.045],[.42,t-.005],[0,t+.015]].map(([z,y])=>[x,Math.min(y,t+.02),z*(x<-1.25?.96:1)]);return[...h,...h.slice(0,-1).reverse().map(p=>[p[0],p[1],-p[2]])]});P.unshift(P[0].map(p=>[p[0]-.004,cl(p[1],1.1,1.45),p[2]*.3]));g.net(P,paint);
   g.net([[-1.0,1.69],[-.5,1.7],[.2,1.7],[.66,1.655]].map(([x,y])=>[-.55,.55].map(z=>[x,y-.09,z])),dark,{turn:false});if(d<2)g.box(-1.285,1.3,0,.02,.2,.62,glass)}
  // windscreen frame, seats, handle, wheels
  g.net([[.8,1.0],[.68,1.62]].map(([x,y])=>[-.5,0,.5].map(z=>[x+(z?0:.05),y,z])),glass);if(d<2){g.net([[.79,1.0],[.67,1.62]].map(([x,y])=>[-.5,0,.5].map(z=>[x+(z?0:.05),y,z])),glass,{turn:true});for(const s of[-1,1]){g.bar([[.76,.98,s*.54],[.68,1.62,s*.57]],.022,black,5,false);g.bar([[-.5,.95,s*.62],[-.5,1.55,s*.62]],.016,black,5,false);g.ball(.78,1.2,s*.68,.02,.07,.05,black,8,4);g.bar([[.72,1.18,s*.56],[.78,1.2,s*.68]],.008,black,4,false)}}
  const brown=K('#4a2e22',.7);g.skin([[-1.18,.62,.98,.56],[-1.05,.6,1.3,.56],[-.98,.55,.8,.56],[-.6,.55,.72,.56]],brown,d?6:10,{n:6});g.skin([[-.35,.42,.66,.2],[-.02,.42,.68,.2]],brown,d?6:10,{n:5});
  g.bar([[.42,1.0,.24],[.5,1.02,0],[.42,1.0,-.24]],.013,steel,5);g.bar([[.5,1,0],[.62,.5,0]],.03,black,5,false);
  g.wheel(1.0,0,.205,.1,d,'steel',.55,grey);for(const s of[-1,1])g.wheel(-.88,s*.54,.205,.11,d,'steel',.55,grey);if(d<2)g.net(Array.from({length:7},(_,i)=>{const a=.2+i/6*2.6;return[-.07,0,.07].map(z=>[1+Math.cos(a)*(.235-Math.abs(z)*.2),.205+Math.sin(a)*(.235-Math.abs(z)*.2),z])}),black);
  person(g,d,{hip:[-.2,.74],hands:[.42,1.02,.22],feet:[.36,.46,.16],shirt:'#a78d5c',trouser:'#8a744b'});return g};
const ridden=d=>{const g=scooter(d);person(g,d,{hip:[-.3,.9],hands:[GRIP[0],GRIP[1]+.02,GRIP[2]],feet:FOOT,shirt:['#5d7fa3'][0],trouser:'#23262c',helmet:'#25282d'});return g};
const KINDS={scooter,motorbike,bicycle,rickshaw,ridden,hatch:d=>car(d,HATCH),sedan:d=>car(d,SEDAN),suv:d=>car(d,SUV)};
// ---------- one material for all ----------
const plates=()=>{const c=document.createElement('canvas');c.width=512;c.height=512;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,512,512);q.fillStyle='#17191c';q.textAlign='center';q.textBaseline='middle';
  for(let k=0;k<8;k++){const y=k*64,L='ABCDEFGHJK'[k]+'KLMNPRST'[k],n=String(1040+k*1137%8900).padStart(4,'0');/* "00" is no real district, so no plate belongs to anyone */q.lineWidth=2;q.strokeStyle='#33363a';q.strokeRect(5,y+4,190,56);q.strokeRect(211,y+4,90,56);q.font='700 33px Arial,sans-serif';q.fillText(`MH00${L}${n}`,100,y+34,176);q.font='700 24px Arial,sans-serif';q.fillText(`MH00${L}`,256,y+20,80);q.fillText(n,256,y+45,80)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
let MAT;export const material=()=>{if(MAT)return MAT;MAT=new THREE.MeshStandardMaterial({vertexColors:true,map:plates(),roughness:1,metalness:1,envMapIntensity:1.15});
  MAT.onBeforeCompile=s=>{s.uniforms.uNight=U.night;s.vertexShader='attribute vec4 look;attribute vec3 axle;attribute vec4 iv;varying vec4 vLk;varying float vDu;varying float vOn;\n'+s.vertexShader
    .replace('#include <uv_vertex>','#include <uv_vertex>\nif(uv.x<.7)vMapUv.y-=iv.x*.125;')
    .replace('#include <color_vertex>','vLk=look;vOn=look.w*iv.w;vColor=color;vColor.rgb=mix(vColor.rgb,vColor.rgb*instanceColor.rgb,look.z);vDu=iv.y*(smoothstep(.75,.12,position.y)*.75+max(normal.y,0.)*.4);')
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;float cR=cos(iv.z),sR=sin(iv.z);if(axle.z>.5)objectNormal.xy=mat2(cR,-sR,sR,cR)*objectNormal.xy;')
    .replace('#include <begin_vertex>','vec3 transformed=position;if(axle.z>.5)transformed.xy=axle.xy+mat2(cR,-sR,sR,cR)*(transformed.xy-axle.xy);');
   s.fragmentShader='uniform float uNight;varying vec4 vLk;varying float vDu;varying float vOn;\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.24,.17),clamp(vDu,0.,.8));')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vLk.x,.95,clamp(vDu*1.3,0.,1.));').replace('#include <metalnessmap_fragment>','float metalnessFactor=vLk.y*(1.-clamp(vDu*1.3,0.,1.));')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vOn*(.15+uNight*2.4);')};
  MAT.customProgramCacheKey=()=>'vehicles';return MAT};
// ---------- the whole crowd of vehicles ----------
let sd=4242;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,pick=l=>l[rnd()*l.length|0],E=new THREE.Euler(),Qn=new THREE.Quaternion(),Vp=new THREE.Vector3(),One=new THREE.Vector3(1,1,1);
const WHITE='#e9e9e6',COL={scooter:[WHITE,WHITE,'#8f1d1a','#1b2a44','#3a3d41','#9da1a4','#4d1220','#24406e','#14161a'],motorbike:['#101114','#101114','#8f1d1a','#1c2f55','#33363a','#5c1016'],bicycle:['#1d3f7a','#7d1f1b','#16181b','#2d5a3a'],car:[WHITE,WHITE,WHITE,'#a9adb0','#a9adb0','#6b1a18','#23394f','#33363a','#5a5148'],rickshaw:['#d9a514']};
export class Fleet{
  constructor(scene,quality){this.q=quality;this.k={};this.g=new THREE.Group();this.g.name='vehicles';scene.add(this.g)}
  // o: kind,x,y (map metres),a = heading,h = ground height,color,dirt 0..1,lean, move (roll angle grows)
  add(o){const p=Object.assign({h:.05,dirt:.12+rnd()*.45,plate:rnd()*8|0,roll:rnd()*6,on:0,show:true,color:pick(COL[o.kind]||COL.car),lean:0,rad:/car|hatch|sedan|suv/.test(o.kind)?2.3:1.5},o);p.c=new THREE.Color(p.color);p.m=new THREE.Matrix4();this.place(p);const k=this.k[p.kind]||={l:[],lod:null};k.l.push(p);if(k.lod){k.lod.forEach(m=>{this.g.remove(m);m.dispose()});k.lod=null}return p}
  place(p){p.m.compose(Vp.set(p.x,p.h,-p.y),Qn.setFromEuler(E.set(p.lean,p.a,0,'YXZ')),One)}
  two(list){/* parked two wheelers from [x,y,angle,(kind)] */for(const[x,y,a,kind]of list){const k=kind||(rnd()<.62?'scooter':rnd()<.9?'motorbike':'bicycle');this.add({kind:k,x:x+(rnd()-.5)*.1,y:y+(rnd()-.5)*.1,a:a+(rnd()-.5)*.13,lean:-.11-rnd()*.05})}}
  cars(list){for(const[x,y,a,kind]of list)this.add({kind:kind||pick(['hatch','hatch','hatch','sedan','suv','suv']),x,y,a:a+(rnd()<.35?PI:0)+(rnd()-.5)*.04})}
  build(k,name){k.lod=[0,1,2].map(d=>{const n=k.l.length,g=KINDS[name](d).done(),m=new THREE.InstancedMesh(g,material(),n);m.setColorAt(0,lin.set('#fff'));const iv=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);iv.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iv',iv);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=d<2;m.receiveShadow=true;m.name=name+d;m.count=0;m.visible=false;this.g.add(m);return m})}
  // every frame: choose which ones are on screen and which shape each one gets. Run lens(cam) before.
  update(cam,hide){this.g.visible=!hide;if(hide)return;const Q=this.q(),near=[15,9,3.4][Q],mid=[52,34,20][Q],end=[420,320,230][Q];
    for(const name in this.k){const k=this.k[name];if(!k.lod)this.build(k,name);const L=k.lod,n=[0,0,0];for(const p of k.l){if(!p.show)continue;const s=seen(cam,p.x,p.h+.7,-p.y,p.rad,22,end);if(!s)continue;const d=p.full||s<near?0:s<mid?1:2,m=L[d],i=n[d]++;p.m.toArray(m.instanceMatrix.array,i*16);p.c.toArray(m.instanceColor.array,i*3);const v=m.geometry.attributes.iv.array;v[i*4]=p.plate;v[i*4+1]=p.dirt;v[i*4+2]=p.roll;v[i*4+3]=p.on}
      for(let d=0;d<3;d++){const m=L[d];m.count=n[d];m.visible=n[d]>0;if(n[d]){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=m.geometry.attributes.iv.needsUpdate=true}}}}
}
// one single copy that does not belong to a crowd (handlebars in front of your eyes)
const single=(g,color,dirt=.05)=>{const m=new THREE.InstancedMesh(g,material(),1);m.setMatrixAt(0,new THREE.Matrix4());m.setColorAt(0,new THREE.Color(color));g.setAttribute('iv',new THREE.InstancedBufferAttribute(new Float32Array([2,dirt,0,0]),4));m.frustumCulled=false;return m};
export const KIND=KINDS,studio=single;
export const cockpit=color=>{const g=new Shape();bars(g,0);g.skin([[.7,.295,.475,.2],[.8,.295,.455,.185],[.89,.32,.43,.14],[.94,.345,.42,.08]],paint,16,{ax:'y'});
  // your hands: palm, four fingers round the grip, thumb, sleeve
  const C=K('#9a6a4b',.75),B=K('#c9d3e2',.85),[x,y,z]=GRIP;for(const s of[-1,1]){g.ball(x-.03,y+.012,s*z,.045,.03,.046,C,12,7);for(let i=0;i<4;i++){const w=s*(z-.033+i*.022);g.bar([[x-.035,y+.032,w],[x+.006,y+.036,w],[x+.03,y+.014,w],[x+.024,y-.012,w],[x+.004,y-.024,w]],[.0115,.0115,.011,.0105,.009],C,8)}g.bar([[x-.035,y,s*(z-.035)],[x-.012,y-.022,s*(z-.055)],[x+.012,y-.024,s*(z-.06)]],[.013,.012,.01],C,8);g.bar([[x-.05,y+.008,s*z],[x-.11,y-.02,s*(z+.012)]],[.029,.031],C,10);g.bar([[x-.1,y-.016,s*(z+.01)],[x-.2,y-.07,s*(z+.03)],[x-.42,y-.2,s*(z+.06)]],[.04,.045,.055],B,12)}
  const m=single(g.done(),color),o=new THREE.Group();m.rotation.y=PI/2;m.position.set(0,-1.42,-.27);o.add(m);return o};
// ---------- the old blue car ----------
// Low home-made sports car that has not moved for years: dull patchy blue, dust, bird marks, soft tyres, fallen leaves. Its look is a guess.
const OLD={xf:1.78,xr:-1.72,W:.79,wf:1.12,wr:-1.1,R:.285,sill:.19,top:[[-1.72,.8],[-1.5,.84],[-1.0,.82],[-.3,.76],[.5,.72],[1.0,.68],[1.45,.6],[1.78,.44]],a:.62,b:.02,c:-.42,e:-1.28,H:1.12,d1:.5,d2:-.42,win:[-.62,.5],tum:.7,face:0,han:[],hub:grey};
export function oldCar(scene,x,y,a,leafAt=null){const g=car(0,OLD),T=curve(OLD.top),old=new THREE.Group();
  for(const s of[-1,1]){g.ball(1.5,.555,s*.5,.12,.055,.13,K('#b9b7a6',.45),14,6);g.ball(1.49,.557,s*.5,.12,.064,.142,black,14,6);g.ball(-1.69,.69,s*.44,.05,.055,.055,K('#6b2320',.55),12,6);g.ball(-1.69,.69,s*.58,.05,.055,.055,K('#6b2320',.55),12,6);g.skin([[-.95,.5,.64,.02],[-.75,.47,.66,.02]],black,8,{mid:s*.78,n:4})}
  g.skin([[1.6,.27,.4,.42],[1.79,.31,.38,.36]],black,10,{n:5});g.skin([[-1.73,.36,.5,.5],[-1.6,.34,.5,.5]],black,10,{n:5});for(const s of[-1,1])g.bar([[-1.6,.3,s*.3],[-1.79,.3,s*.3]],.03,steel,8);
  g.net([[-1.68,.99],[-1.52,1.005]].map(([q,h])=>[-.68,-.35,0,.35,.68].map(z=>[q,h-z*z*.03,z])),paint);g.net([[-1.68,.98],[-1.52,.99]].map(([q,h])=>[-.68,-.35,0,.35,.68].map(z=>[q,h-z*z*.03,z])),paint,{turn:true});for(const s of[-1,1])g.box(-1.6,.91,s*.5,.1,.17,.03,black);
  const geo=g.done(),P=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.axle,uv=new Float32Array(P.count*2);
  for(let i=0;i<P.count;i++){let X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);/* soft tyres: flat and wide where they touch the ground */if(A.getZ(i)>.5&&Y<.06){P.setZ(i,Z+Math.sign(Z)*(.06-Y)*.35);Y=Math.max(Y,.035);P.setY(i,Y)}P.setY(i,Y-.035);const up=N.getY(i)>.55,u=(X+1.9)/3.8;uv[i*2]=u;uv[i*2+1]=up?.5+(Z+.9)/1.8*.5:Math.min(1.2,Y)/1.2*.5}
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.computeBoundingSphere();
  // dirt picture: lower half = seen from the side, upper half = seen from above
  const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d'),blob=(px,py,r,col,al,n=1)=>{for(let k=0;k<n;k++){const g=q.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(1,`rgba(${col},0)`);q.fillStyle=g;q.fillRect(px-r,py-r,2*r,2*r)}};q.fillStyle='#fff';q.fillRect(0,0,1024,1024);
  for(let k=0;k<70;k++)blob(rnd()*1024,rnd()*1024,40+rnd()*130,rnd()<.6?'236,226,200':'120,130,150',.35);// sun-bleached and dull places
  for(let k=0;k<260;k++)blob(rnd()*1024,rnd()*512,10+rnd()*60,'176,150,112',.42);for(let k=0;k<2600;k++){q.fillStyle=`rgba(${rnd()<.5?'150,126,92':'205,186,150'},${.15+rnd()*.35})`;q.fillRect(rnd()*1024,rnd()*1024,1+rnd()*3,1+rnd()*3)}
  {const g=q.createLinearGradient(0,1024,0,720);g.addColorStop(0,'rgba(120,92,62,.95)');g.addColorStop(.5,'rgba(150,122,86,.6)');g.addColorStop(1,'rgba(160,132,96,.1)');q.fillStyle=g;q.fillRect(0,700,1024,324)}
  for(let k=0;k<120;k++){const X=rnd()*1024,Y=520+rnd()*180;const g=q.createLinearGradient(0,Y,0,Y+60+rnd()*150);g.addColorStop(0,'rgba(120,98,68,.4)');g.addColorStop(1,'rgba(120,98,68,0)');q.fillStyle=g;q.fillRect(X,Y,1.5+rnd()*4,210)}// rain streaks on the sides
  for(let k=0;k<26;k++)blob(rnd()*1024,rnd()<.4?rnd()*512:860+rnd()*150,5+rnd()*16,'110,52,24',.8);// rust
  for(let k=0;k<17;k++){const X=80+rnd()*860,Y=60+rnd()*400;q.fillStyle='rgba(240,240,232,.92)';for(let j=0;j<7;j++){q.beginPath();q.ellipse(X+(rnd()-.5)*16,Y+(rnd()-.5)*16,2+rnd()*6,2+rnd()*5,rnd()*3,0,6.3);q.fill()}q.fillStyle='rgba(80,84,70,.7)';q.beginPath();q.arc(X,Y,2.5,0,6.3);q.fill()}// bird marks
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;const C=geo.attributes.color,K2=geo.attributes.look,f=new Float32Array(P.count*3),blue=new THREE.Color('#2f62a3'),dst=new THREE.Color('#8d7a5e');
  for(let i=0;i<P.count;i++){const pt=K2.getZ(i)>.5,up=Math.max(0,N.getY(i));lin.setRGB(C.getX(i),C.getY(i),C.getZ(i));if(pt)lin.multiply(blue);lin.lerp(dst,pt?.1+up*.16:.24+up*.2);lin.toArray(f,i*3)}geo.setAttribute('color',new THREE.BufferAttribute(f,3));for(const n of['look','axle'])geo.deleteAttribute(n);
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.78,metalness:.05}));m.castShadow=m.receiveShadow=true;old.add(m);
  // leaves: dropped on the car from above, and swept round the wheels
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),lp=[],lc=[],li=[],yel=['#c79a1c','#d8b02c','#b98a1a','#8a5a22','#6b4520','#c9a53a','#a7a13a'].map(h=>new THREE.Color(h)),O=new THREE.Object3D(),v=new THREE.Vector3(),n=new THREE.Vector3();m.updateMatrixWorld(true);
  const leaf=(X,Y,Z,nx,ny,nz)=>{O.position.set(X,Y,Z);O.up.set(0,1,0);n.set(nx,ny,nz);O.quaternion.setFromUnitVectors(Vp.set(0,1,0),n);O.rotateY(rnd()*6.283);O.rotateX((rnd()-.5)*.35);O.scale.setScalar(.75+rnd()*.7);O.updateMatrix();const k=lp.length/3,co=pick(yel),b=.7+rnd()*.4;for(const p of[[-.055,.006,0],[-.02,.012,.026],[-.02,.012,-.026],[.025,.014,.022],[.025,.014,-.022],[.06,.004,0],[-.02,.003,0],[.025,.004,0]]){v.set(...p).applyMatrix4(O.matrix);lp.push(v.x,v.y,v.z);lc.push(co.r*b,co.g*b,co.b*b)}li.push(k,k+1,k+6,k,k+6,k+2,k+1,k+3,k+7,k+1,k+7,k+6,k+6,k+7,k+4,k+6,k+4,k+2,k+3,k+5,k+7,k+7,k+5,k+4)};
  const drop=(X,Z)=>{ray.set(v.set(X,3,Z).clone(),down);const h=ray.intersectObject(m,false)[0];if(h&&h.face.normal.y>.35)leaf(X,h.point.y+.004,Z,h.face.normal.x,h.face.normal.y,h.face.normal.z)};
  for(let k=0;k<62;k++)drop(-1.65+rnd()*3.3,(rnd()-.5)*1.45);for(let k=0;k<30;k++)drop(.55+rnd()*.2,(rnd()-.5)*1.25);for(let k=0;k<14;k++)drop(-1.45+rnd()*.3,(rnd()-.5)*1.2);// wipers and rear screen foot collect most
  for(let k=0;k<150;k++){const w=pick([[1.12,.8],[1.12,-.8],[-1.1,.8],[-1.1,-.8],[0,.85],[0,-.85]]),s=Math.sign(w[1]);leaf(w[0]+(rnd()-.5)*(w[0]?.8:2),.022+rnd()*.012,w[1]+s*rnd()*rnd()*.6-s*.08,0,1,0)}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));lg.setIndex(li);lg.computeVertexNormals();const lm=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}));lm.receiveShadow=true;old.add(lm);
  old.position.set(x,.02,-y);old.rotation.y=a;old.name='old blue car';scene.add(old);
  // walls round it for the walker
  const ca=Math.cos(a),sa=Math.sin(a),at=(s,o)=>[x+ca*s-sa*o,y+sa*s+ca*o],w=[[1.45,.5],[1.45,-.5],[-1.4,-.5],[-1.4,.5]].map(p=>at(...p));return{mesh:old,walls:w.map((p,i)=>[p,w[(i+1)%4]])}}
