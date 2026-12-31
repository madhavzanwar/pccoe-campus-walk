// Football on the green ground: two teams of seven and two keepers play a real match with rules, passes, shots, saves and set pieces.
// Everything here is made in code (no outside code). People come from athlete.js.
// Pitch axes: x runs from the IT building goal (-) to the Architecture goal (+), y = to the left of that, z = up. Metres and seconds.
import * as THREE from 'three';
import {Squad,ease,clamp} from '../athlete.js';
import {dress} from '../uniform.js';

/* ------------------------------------------------ sizes ------------------------------------------------ */
export const HL=29.5,HW=17.6,R=.11,GW=1.8,GH=2.1,D1=1,D2=1,BOX=9,BOXW=8.2,CR=6.5; // small box goals and only a centre circle, as seen in the campus video
const G=9.81,PI=Math.PI,hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,k)=>a+(b-a)*k,deep=z=>D2+(D1-D2)*clamp(z/GH);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

/* ------------------------------------------------ ball ------------------------------------------------- */
export class Ball{
  constructor(){Object.assign(this,{x:0,y:0,z:R,vx:0,vy:0,vz:0,sx:0,sy:0,sz:0,wet:0,goal:0,hitNet:null,sound:null})}
  copy(b){for(const k of['x','y','z','vx','vy','vz','sx','sy','sz','wet','goal'])this[k]=b[k];return this}
  get speed(){return hyp(this.vx,this.vy)}
  kick(vx,vy,vz=0,sx,sy,sz=0){this.vx=vx;this.vy=vy;this.vz=vz;this.sx=sx??-vy/R*.6;this.sy=sy??vx/R*.6;this.sz=sz;if(vz>0&&this.z<R)this.z=R}
  // free flight, bounce and roll over grass
  move(dt){const b=this,v=hyp(b.vx,b.vy,b.vz);
    if(b.z>R+.004||b.vz>.25){const k=.0125*v,m=.0062;
      b.vx+=(-k*b.vx+m*(b.sy*b.vz-b.sz*b.vy))*dt;b.vy+=(-k*b.vy+m*(b.sz*b.vx-b.sx*b.vz))*dt;b.vz+=(-G-k*b.vz+m*(b.sx*b.vy-b.sy*b.vx))*dt;b.sz*=1-.25*dt;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      if(b.z<R&&b.vz<0){b.z=R;const e=b.wet?.42:.54,q=Math.min(1,Math.abs(b.vz)*.09+.06);if(-b.vz>.9){b.bounce=-b.vz;b.vz*=-e}else b.vz=0;/* the grass grips: speed and roll come together */const rx=b.vx-b.sy*R,ry=b.vy+b.sx*R;b.vx-=rx*q*.55;b.vy-=ry*q*.55;b.sy+=rx*q/R*.8;b.sx-=ry*q/R*.8;b.vx+=-b.sz*b.vy*.0009;b.vy+=b.sz*b.vx*.0009;b.sz*=.7}}
    else{b.z=R;b.vz=0;const u=hyp(b.vx,b.vy);if(u>.02){const a=((b.wet?.85:1)+.2*u)*dt,k=Math.max(0,1-a/u);b.vx*=k;b.vy*=k;const g=Math.min(1,dt*9);b.sx+=(-b.vy/R-b.sx)*g;b.sy+=(b.vx/R-b.sy)*g}else{b.vx=b.vy=0;b.sx*=.8;b.sy*=.8}b.sz*=1-1.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt}}
  // posts, bar and nets of both goals
  goals(dt){const b=this,s=b.x>0?1:-1,q=s*b.x-HL;if(q<-.6&&b.goal===0)return;if(Math.abs(b.y)>GW+1.2||q>D2+1.2){if(q<-.6)b.goal=0;return}
    const post=(px,py,pz,ax)=>{const dx=b.x-px,dy=ax==='y'?0:b.y-py,dz=ax==='z'?0:b.z-pz,d=hyp(dx,dy,dz),r=R+.05;if(d<r&&d>1e-5){const nx=dx/d,ny=dy/d,nz=dz/d,vn=b.vx*nx+b.vy*ny+b.vz*nz;b.x=px+nx*r;if(ax!=='y')b.y=py+ny*r;if(ax!=='z')b.z=pz+nz*r;if(vn<0){b.vx-=1.68*vn*nx;b.vy-=1.68*vn*ny;b.vz-=1.68*vn*nz;if(-vn>1.2)b.sound=['post',-vn]}}};
    if(b.z<GH+.1)for(const y of[-GW,GW])post(s*HL,y,0,'z');if(Math.abs(b.y)<GW)post(s*HL,0,GH,'y');
    const Q=s*b.x-HL,inY=Math.abs(b.y)<GW,inZ=b.z<GH;
    if(b.goal===0){if(Q>0&&Q<.75&&inY&&inZ&&s*b.vx>0&&b.pq<=0)b.goal=s}else if(Q<-R)b.goal=0;b.pq=Q;
    const vis=(k,x,y,z,d)=>{b.hitNet={s,k,x,y,z,d}};
    if(b.goal===s){ // caught from the inside: the net gives way, takes the speed out and drops the ball
      const pb=Q-(deep(b.z)-R);if(pb>0){const vn=s*b.vx,a=vn>0?-(900*pb+6*vn):-Math.min(-vn/dt,420*pb)*.0+(-vn*7);b.vx+=s*a*dt;b.vy*=1-6*dt;if(b.z>R+.01)b.vz*=1-3*dt;vis('b',Q+R,b.y,b.z,pb);if(pb>.62){b.x=s*(HL+deep(b.z)-R+.62);if(s*b.vx>0)b.vx=0}if(vn<=0&&pb>.02)b.x-=s*Math.min(pb,dt*1.6)}
      const ps=Math.abs(b.y)-(GW-R);if(ps>0){const e=Math.sign(b.y),vn=e*b.vy;b.vy+=e*(vn>0?-(900*ps+6*vn):-vn*7)*dt;vis('s',Q,b.y,b.z,ps);if(vn<=0)b.y-=e*Math.min(ps,dt*1.6)}
      const pt=b.z-(GH-R);if(pt>0&&Q>.06){b.vz+=-(900*pt+(b.vz>0?6*b.vz:0))*dt;vis('t',Q,b.y,b.z,pt)}}
    else if(Q>.1&&Q<deep(b.z)+R&&Math.abs(b.y)<GW+R&&b.z<GH+R){ // from the outside: a soft stop
      const pb=deep(b.z)+R-Q,ps=GW+R-Math.abs(b.y),pt=GH+R-b.z,m=Math.min(pb,ps,pt),w=hyp(b.vx,b.vy);
      if(m===pb){b.x+=s*Math.min(m,.05);if(s*b.vx<0)b.vx*=-.12;vis('b',Q-R,b.y,b.z,-m-w*.02)}else if(m===ps){const e=Math.sign(b.y);b.y+=e*Math.min(m,.05);if(e*b.vy<0)b.vy*=-.12;vis('s',Q,b.y,b.z,-m-w*.02)}else{b.z+=Math.min(m,.05);if(b.vz<0)b.vz*=-.2;b.vx+=s*1.5*dt;vis('t',Q,b.y,b.z,-m-.03)}}}
  // wall and railing round the ground: list of [nx,ny,c] with nx*x+ny*y<c inside
  walls(W){for(const[nx,ny,c]of W){const d=this.x*nx+this.y*ny-(c-.24-R);if(d>0){this.x-=nx*d;this.y-=ny*d;const v=this.vx*nx+this.vy*ny;if(v>0){const e=this.z<1.3?1.42:1.15;this.vx-=e*v*nx;this.vy-=e*v*ny;this.vx*=.85;this.vy*=.85;if(v>1.5)this.sound=['wall',v]}}}}
  step(dt,W){const n=Math.max(1,Math.ceil(hyp(this.vx,this.vy,this.vz)*dt/.05));for(let i=0;i<n;i++){this.move(dt/n);this.goals(dt/n)}if(W)this.walls(W)}
}
// start speed that lets a rolling ball travel d metres and still have speed e
const roll=(d,e,wet)=>{let v=e;for(let s=0;s<d;s+=.25)v+=((wet?.85:1)+.2*v)/Math.max(v,.8)*.25;return v};
const T_=new Ball();
// kick speed for a high ball that comes down after d metres when it leaves at angle an
const loft=(d,an)=>{let a=4,b=30;for(let i=0;i<14;i++){const m=(a+b)/2,t=T_;Object.assign(t,{x:0,y:0,z:R,goal:0,wet:0});t.kick(m*Math.cos(an),0,m*Math.sin(an),0,-18);let k=0;do t.move(.02);while((t.z>R+.02||k<3)&&++k<250);t.x<d?a=m:b=m}return(a+b)/2};

/* ------------------------------------------------ players ---------------------------------------------- */
// places in the team, attacking towards +: x and y as a share of half the pitch
const SHAPE=[['GK',-1,0],['D',-.58,.4],['D',-.58,-.4],['M',-.12,.74],['M',-.2,0],['M',-.12,-.74],['F',.42,.34],['F',.42,-.34]];
export class Match{
  constructor({seed=1,walls=null,onSound=()=>{}}={}){let q=seed*7919%2147483647||7;this.rnd=()=>(q=q*48271%2147483647)/2147483647;this.W=walls;this.snd=onSound;this.b=new Ball();this.t=0;this.score=[0,0];
    this.stat={pass:0,passOk:0,shot:0,save:0,goal:[0,0],throwIn:0,corner:0,goalkick:0,touch:0,hit:[],miss:0,inPlay:0,head:0,tackle:0};
    this.p=[];for(const team of[0,1])SHAPE.forEach(([role,hx,hy],n)=>{const s=team?-1:1;this.p.push({i:this.p.length,team,s,n,role,gk:role==='GK',hx,hy,x:s*Math.min(-.05,hx*.8)*HL,y:s*hy*HW,z:0,vx:0,vy:0,ax:0,ay:0,f:team?PI:0,tx:0,ty:0,ts:0,cd:0,act:null,dive:null,hands:null,think:this.rnd()*.3,top:5.2+this.rnd()*.9,slow:.9+this.rnd()*.2,run:null,joy:0,spot:null,tk:0,back:false,step:true,cr:0})});
    this.path=Array.from({length:41},()=>new Ball());this.own=null;this.last=null;this.poss=0;this.recv=null;this.chase=[null,null];this.me=null;this.held=null;this.decT=0;this.cheer=0;this.still=[];
    this.dead=null;this.setPiece('kickoff',0,0,0);const t=this.dead.taker;this.b.x=.4;this.b.y=.2;t.x=-1;t.y=.4}
  gauss(){return(this.rnd()+this.rnd()+this.rnd()-1.5)*1.15}
  /* ---- looking ahead ---- */
  predict(){const P=this.path,b=this.b;P[0].copy(b);for(let k=1;k<P.length;k++){const q=P[k].copy(P[k-1]);q.pq=1;q.move(.05);q.move(.05);if(this.W)q.walls(this.W);q.sound=null}}
  at(t){const k=clamp(t*10,0,39.99),i=Math.floor(k),f=k-i,a=this.path[i],b=this.path[i+1];return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),z:lerp(a.z,b.z,f),vx:a.vx,vy:a.vy,vz:a.vz}}
  // how soon can p be at the ball?
  reach(p,zmax=1){let best=9;for(let k=0;k<41;k++){const q=this.path[k];if(q.z>zmax&&k<40)continue;const x=p.x+p.vx*.22,y=p.y+p.vy*.22,d=Math.max(0,hyp(q.x-x,q.y-y)-.4),t=d/(p.top*.93)+(d>.3?.22:0);if(t<=k*.1+.02||k===40){best=Math.max(t,k*.1);p.ip=q;break}}return best}
  foes(p){return this.p.filter(q=>q.team!==p.team)}
  near(x,y,l){let d=1e9;for(const q of l)d=Math.min(d,hyp(q.x-x,q.y-y));return d}
  // room beside the line of a pass: how far other players stay away from the ball on its way
  lane(p,x,y,v=9){const dx=x-p.x,dy=y-p.y,L=hyp(dx,dy)||1;let m=9;for(const q of this.p){if(q.team===p.team)continue;const a=clamp(((q.x-p.x)*dx+(q.y-p.y)*dy)/L,0,L),d=hyp(q.x-p.x-dx/L*a,q.y-p.y-dy/L*a);if(a<.6&&d>.7)continue;m=Math.min(m,d-a/v*2.6)}return m}
  /* ---- what to do with the ball ---- */
  decide(p,B){const s=p.s,F=this.foes(p),press=this.near(p.x,p.y,F),gx=s*HL,dG=hyp(gx-B.x,B.y),held=this.t-(p.got??this.t),wet=this.b.wet;let best={v:-9};const take=o=>{o.v+=this.rnd()*.12;if(o.v>best.v)best=o};
    // shot
    if(dG<21&&s*B.x<HL-1){const ang=Math.abs(wrap(Math.atan2(GW-B.y,gx-B.x)-Math.atan2(-GW-B.y,gx-B.x))),k=F.find(q=>q.gk);let block=0;for(const q of F){if(q.gk)continue;const a=((q.x-B.x)*(gx-B.x)+(q.y-B.y)*-B.y)/dG;if(a>.4&&a<dG&&hyp(q.x-B.x-(gx-B.x)/dG*a,q.y-B.y+B.y/dG*a)<.75)block++}
      const side=k&&Math.abs(k.y)>.3?-Math.sign(k.y):this.rnd()<.5?1:-1,c=(GW-.55)*(.6+.4*this.rnd())*side;take({v:.36+ang*2.4-block*.2+(dG<9?.45:0)+(dG<13?.22:0),type:'shot',tx:gx,ty:c,tz:.25+this.rnd()*1.35,d:dG})}
    // passes
    for(const q of this.p){if(q.team!==p.team||q===p)continue;const D=hyp(q.x-B.x,q.y-B.y);if(D<4||D>30)continue;const go=q.run&&q.run.t>0,v=clamp(roll(D,3.2,wet),5,14),tt=D/(v*.8)+.25;let x=q.x+q.vx*tt*.8,y=q.y+q.vy*tt*.8;if(go){x=lerp(x,q.run.x,.65);y=lerp(y,q.run.y,.65)}if(Math.abs(x)>HL-1.2||Math.abs(y)>HW-1)continue;
      const open=Math.min(4.5,this.near(x,y,F)),ln=this.lane(p,x,y,v*.85),fw=s*(x-B.x),high=ln<.5&&D>11,score=.28+fw*.026+open*.075+Math.min(1.6,ln)*.2-(D>17?(D-17)*.035:0)-(q.gk?.42:0)-(high?.18:0)-(ln<.25&&!high?.8:0)+(press<2?.22:0)+Math.min(.35,held*.1)+(go?.15:0);take({v:score,type:high?'chip':'pass',to:q,tx:x,ty:y,d:hyp(x-B.x,y-B.y)})}
    // run with it
    const base=Math.atan2(-B.y*.75,gx-B.x);for(let k=-4;k<=4;k++){const a=base+k*.38,ex=B.x+Math.cos(a)*4.5,ey=B.y+Math.sin(a)*4.5;if(Math.abs(ey)>HW-.8||Math.abs(ex)>HL-.8)continue;const cl=Math.min(3.5,this.near(B.x+Math.cos(a)*2.2,B.y+Math.sin(a)*2.2,F),this.near(ex,ey,F)+.4),turn=Math.abs(wrap(a-p.f));take({v:.3+cl*.13+s*Math.cos(a)*.16-turn*.07-Math.min(.45,held*.075)-(press<1.4?.1:0),type:'run',a,sp:cl>2.8?3.9:cl>1.7?3.1:2.5})}
    // big kick away when in trouble near the own goal
    if(s*B.x<-HL+11&&press<2.6)take({v:.62+this.rnd()*.25,type:'clear',a:Math.atan2(clamp(B.y,-1,1)*9+this.gauss()*5,s*20)+0});
    return best}
  /* ---- plan a touch so that foot and ball meet ---- */
  plan(p,o,fixed){const LEAD={run:.17,trap:.18,poke:.17,pass:.3,chip:.36,shot:.4,clear:.36,head:.3}[o.type]||.3;let pick=null;const c=Math.cos(p.f),s=Math.sin(p.f),v=hyp(p.vx,p.vy);
    if(this.b.goal&&!fixed)return false;
    for(let t=LEAD;t<=LEAD+.3;t+=.03){const B=this.at(t),slack=.1+1.6*t*t,x=p.x+p.vx*t,y=p.y+p.vy*t,dx=B.x-x,dy=B.y-y,fw=dx*c+dy*s,d=hyp(dx,dy);if(B.z>.42||d>.55+slack||fw<-.05-slack*.6)continue;const e=Math.abs(d-.42)+Math.max(0,.15-fw)+(t-LEAD)*.6;if(!pick||e<pick.e)pick={e,t}}
    if(!pick)return false;
    let a=o.a??Math.atan2(o.ty-this.at(pick.t).y,o.tx-this.at(pick.t).x);const off=wrap(a-p.f),lim=o.type==='run'||o.type==='trap'?1.25:o.type==='shot'||o.type==='chip'||o.type==='clear'?.75:1.45;
    if(Math.abs(off)>lim){if(o.type!=='run'&&o.type!=='trap'&&!fixed){o={type:'run',a,sp:2.2,turn:true}}a=p.f+clamp(off,-1.15,1.15);if(this.dp)return false;this.dp=1;const ok=this.plan(p,{...o,a,type:'run',sp:Math.min(o.sp||2.2,2.4),turn:true},fixed);this.dp=0;return ok}
    // foot: the one that is swinging when the ball arrives, or the one on the ball's side
    const B=this.at(pick.t),lat=-(B.x-p.x-p.vx*pick.t)*s+(B.y-p.y-p.vy*pick.t)*c,ph=(p.ph||0)+(p.fr||0)*pick.t,eR=wrap((.05-ph)*2*PI)/(2*PI),eL=wrap((.55-ph)*2*PI)/(2*PI),cR=Math.abs(eR)*(v>1?1:.1)+(lat>.05?.13:0)+(off>.5?-.12:0)-(['shot','chip','clear'].includes(o.type)?.06:0),cL=Math.abs(eL)*(v>1?1:.1)+(lat<-.05?.13:0)+(off<-.5?-.12:0),foot=cR<cL?'R':'L',er=foot==='R'?eR:eL;
    p.act={...o,a,foot,t0:this.t,tc:this.t+pick.t,lead:pick.t,done:false,pe:v>1?clamp(er/pick.t,-.55,.55):0,B};return true}
  planHead(p){for(let t=.26;t<.62;t+=.04){const B=this.at(t);if(B.z<1.5||B.z>2.2||B.vz>1.5)continue;const d=hyp(B.x-p.x-p.vx*t,B.y-p.y-p.vy*t);if(d>.35+1.5*t*t)continue;const s=p.s,dG=hyp(s*HL-B.x,B.y);let o;if(dG<10)o={tx:s*HL,ty:(this.rnd()<.5?-1:1)*(GW-.6),tz:.6+this.rnd(),pw:9.5,shot:true};else{const m=this.p.filter(q=>q.team===p.team&&q!==p&&!q.gk&&hyp(q.x-B.x,q.y-B.y)<13&&hyp(q.x-B.x,q.y-B.y)>3).sort((a,b)=>s*(b.x-a.x))[0];o=m?{tx:m.x,ty:m.y,tz:.2,pw:7,to:m}:{tx:B.x+s*9,ty:B.y+this.gauss()*3,tz:.4,pw:8}}
      p.act={type:'head',...o,a:Math.atan2(o.ty-B.y,o.tx-B.x),t0:this.t,tc:this.t+t,lead:t,done:false,pe:0,jump:clamp(B.z-1.6,0,.55),B};return true}return false}
  /* ---- the moment of contact ---- */
  strike(p){const A=p.act,b=this.b,d=hyp(b.x-p.x,b.y-p.y),wet=b.wet;A.done=true;
    if(this.held||d>1.02||(A.type==='head'?Math.abs(b.z-1.62-A.jump)>.38:b.z>.62)||this.dead&&this.dead.taker!==p){A.miss=true;this.stat.miss++;return}
    const st=this.stat;st.touch++;A.bx=b.x;A.by=b.y;A.bz=b.z;const press=this.near(p.x,p.y,this.foes(p)),er=(press<1.5?1.5:1)*(wet?1.15:1);let a=A.a,v,vz=0,sz=0,sx,sy;const out=()=>{b.kick(Math.cos(a)*v,Math.sin(a)*v,vz,sx,sy,sz)};
    if(A.to){const q=A.to;if(A.type==='pass'){const D=hyp(q.x-b.x,q.y-b.y),t=D/8+.2;A.tx=lerp(A.tx,q.x+q.vx*t*.8,.45);A.ty=lerp(A.ty,q.y+q.vy*t*.8,.45)}}
    if(A.tx!==undefined&&A.type!=='shot'){a=Math.atan2(A.ty-b.y,A.tx-b.x);A.d=hyp(A.tx-b.x,A.ty-b.y)}
    if(this.recv&&this.from&&p.team===this.from.team&&p!==this.from)st.passOk++;this.recv=null;
    if(A.type==='run'||A.type==='trap'){v=(A.sp||2.6)+(A.turn?.4:1)+this.rnd()*.35;a+=this.gauss()*.05}
    else if(A.type==='poke'){v=3.2+this.rnd()*2.6;a+=this.gauss()*.45;st.tackle++}
    else if(A.type==='pass'){v=clamp(roll(A.d,2.6+this.rnd()*.8,wet),4.2,15);a+=this.gauss()*.055*er;st.pass++;this.recv=A.to;this.from=p}
    else if(A.type==='chip'||A.type==='clear'){const an=A.type==='chip'?.62:.72,D=A.d?A.d*(1+this.gauss()*.05):17+this.rnd()*8,u=loft(clamp(D-1.5,6,42),an);a+=this.gauss()*.05*er;v=u*Math.cos(an);vz=u*Math.sin(an);sx=Math.sin(a)*18;sy=-Math.cos(a)*18;sz=A.curl||0;if(sz)a-=sz*.0042;if(A.to){st.pass++;this.recv=A.to;this.from=p}}
    else if(A.type==='head'){const D=hyp(A.tx-b.x,A.ty-b.y);v=A.pw;a=Math.atan2(A.ty-b.y,A.tx-b.x)+this.gauss()*.12;const t=D/v;vz=clamp((A.tz-b.z+.5*G*t*t)/t,-4,4)+this.gauss()*.5;st.head++;if(A.shot)st.shot++;if(A.to){this.recv=A.to;this.from=p}}
    else{ // shot: power, height and a little curl
      const D=hyp(A.tx-b.x,A.ty-b.y);v=clamp(14.5+this.rnd()*6,12,21);const t=D/(v*.93);sz=this.gauss()*34;a=Math.atan2(A.ty-b.y,A.tx-b.x)-sz*.0062*t/2+this.gauss()*.045*er;const tz=A.tz+this.gauss()*.42*er;vz=clamp((tz-b.z+.5*G*t*t)/t,0,6.5);v=Math.sqrt(Math.max(50,v*v-vz*vz));sx=-Math.sin(a)*20;sy=Math.cos(a)*20;st.shot++}
    const was=this.own;out();if(was!==p)p.got=this.t;this.own=p;this.last=p;this.poss=p.team;p.cd=A.type==='run'||A.type==='trap'?.16:.55;p.lt=this.t;if(!['run','trap','poke'].includes(A.type)){this.own=null;p.go=this.t}
    if(this.dead)this.live();this.snd(A.type==='run'||A.type==='trap'?'touch':'kick',v,b)}
  live(){const d=this.dead;this.dead=null;this.decT=0;for(const q of this.p)q.spot=null;if(d)d.taker.noTouch=this.t+1.1}
  /* ---- when the ball is out or a goal is scored ---- */
  setPiece(type,team,x,y){const b=this.b,s=team?-1:1;this.own=null;this.recv=null;for(const q of this.p){if(q.act&&!q.act.done)q.act=null;q.spot=null;q.run=null}
    const free=this.p.filter(q=>q.team===team&&!q.dive),dist=q=>hyp(q.x-b.x,q.y-b.y)+hyp(q.x-x,q.y-y)*.6;let taker;
    if(type==='goalkick')taker=this.p[team*8];else if(type==='kickoff')taker=this.p[team*8+6];else taker=free.filter(q=>!q.gk&&(type!=='corner'||q.role!=='D')).sort((a,c)=>dist(a)-dist(c))[0];
    this.dead={type,team,x,y,taker,ph:'fetch',t:0,wait:type==='kickoff'?1.2:.5,all:0};taker.act=null}
  score_(s){const team=s>0?0:1;this.score[team]++;this.stat.goal[team]++;const f=this.last&&this.last.team===team?this.last:this.p.filter(q=>q.team===team&&!q.gk).sort((a,b)=>hyp(a.x-this.b.x,a.y-this.b.y)-hyp(b.x-this.b.x,b.y-this.b.y))[0];this.cheer=3;
    for(const q of this.p){q.act=q.act&&q.act.done?q.act:null;q.spot=null;q.run=null}f.joy=4.2;const cx=s*(HL-5),cy=(f.y>0?1:-1)*(HW-3);f.jx=cx;f.jy=cy;this.dead={type:'goal',team:1-team,scorer:f,t:0,s,ph:'joy',taker:f};this.own=null;this.recv=null}
  out(){const b=this.b,L=this.last?this.last.team:0;if(this.dead||this.held)return;
    if(Math.abs(b.x)>HL+R){const s=Math.sign(b.x);if(b.goal===s)return this.score_(s);const def=s>0?1:0;if(L===def&&this.last){this.stat.corner++;this.setPiece('corner',1-def,s*(HL-.25),(Math.sign(b.y)||1)*(HW-.25))}else{this.stat.goalkick++;this.setPiece('goalkick',def,s*(HL-4),(Math.sign(b.y)||1)*2.6)}}
    else if(Math.abs(b.y)>HW+R){this.stat.throwIn++;this.setPiece('throw',1-L,clamp(b.x,-HL+1,HL-1),Math.sign(b.y)*(HW+.25))}}
  /* ---- ball in the hands ---- */
  grab(p,when=.45,low=true){p.hands={kind:'pick',t0:this.t,tc:this.t+when,low}}
  hold(p){this.held=p;p.heldAt=this.t;const b=this.b;b.vx=b.vy=b.vz=0;b.goal=0;b.hitNet=null}
  // where a held ball sits: forward, up, left of the body
  carry(p){const H=p.hands||{},k=(a,b)=>clamp((this.t-a)/(b-a));let f=.3,u=1.08,l=0;if(H.kind==='throw'){const e=ease(k(H.t0,H.t0+.45)),g=k(H.tc-.16,H.tc);f=lerp(lerp(.3,-.14,e),.34,g*g);u=lerp(lerp(1.08,1.9,e),1.98,g)}else if(H.kind==='roll'){const e=ease(k(H.t0,H.tc-.26)),g=ease(k(H.tc-.26,H.tc));f=lerp(lerp(.3,-.34,e),.5,g);u=lerp(lerp(1.08,.8,e),.34,g);l=lerp(0,-.3,e)}else if(H.kind==='place'){const e=ease(k(H.t0,H.tc));f=lerp(.3,.42,e);u=lerp(1.08,R+.01,e)}else if(H.kind==='dive')return null;
    return{f,u,l}}
  /* ---- one small step of time ---- */
  step(dt){this.t+=dt;const b=this.b,t=this.t;b.wet=this.wet||0;
    if(!this.held){b.step(dt,this.W);this.bodies(dt);if(b.bounce){this.snd('bounce',b.bounce,b);b.bounce=0}if(b.sound){this.snd(...b.sound,b);b.sound=null}}
    if(!this.dead)this.stat.inPlay+=dt;this.predict();this.out();if(this.cheer>0)this.cheer-=dt;
    this.roles(dt);for(const p of this.p)this.brain(p,dt);for(const p of this.p)this.body(p,dt);
    for(const p of this.p){const A=p.act;if(A){if(!A.done&&t>=A.tc)this.strike(p);if(t>A.tc+(A.type==='shot'||A.type==='clear'||A.type==='chip'?.5:A.type==='head'?.45:A.type==='pass'?.34:.2))p.act=null}const H=p.hands;if(H&&!H.done&&t>=H.tc){H.done=true;this.handsDone(p,H)}if(H&&H.done&&t>H.tc+.35)p.hands=null}
    const h=this.held;if(h){const c=h.dive?null:this.carry(h);if(c){const C=Math.cos(h.f),S=Math.sin(h.f),x=h.x+C*c.f-S*c.l,y=h.y+S*c.f+C*c.l,k=h.hands&&!/pick|catch/.test(h.hands.kind)?1:Math.min(1,dt*7);b.x+=(x-b.x)*k;b.y+=(y-b.y)*k;b.z+=(c.u-b.z)*k}else if(h.dive){const g=h.dive;b.x+=(g.hx-b.x)*Math.min(1,dt*25);b.y+=(g.hy-b.y)*Math.min(1,dt*25);b.z+=(g.hz-b.z)*Math.min(1,dt*25)}b.sx=b.sy=b.sz=0}}
  // legs and bodies stop the ball
  bodies(dt){const b=this.b;for(const p of this.p){if(p.act||p.dive||this.t<(p.lt??-9)+.45||this.held)continue;if(p===this.own&&hyp(b.vx,b.vy)<5)continue;const dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy),r=(b.z<.85?.2:.23)+R*.6;if(d>r||b.z>1.85||d<1e-4)continue;const nx=dx/d,ny=dy/d,vn=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;if(vn>=0)continue;if(this.dead&&this.dead.taker===p)continue;b.vx-=1.3*vn*nx;b.vy-=1.3*vn*ny;b.x=p.x+nx*r;b.y=p.y+ny*r;if(-vn>2){this.last=p;this.own=null;this.recv=null;p.lt=this.t-.2;this.snd('touch',-vn,b)}}
  }
  handsDone(p,H){const b=this.b;if(H.kind==='pick'){if(hyp(b.x-p.x,b.y-p.y)<1.15)this.hold(p)}
    else if(H.kind==='place'){this.held=null;b.vx=b.vy=b.vz=0;b.z=R}
    else if(H.kind==='throw'){this.held=null;const q=H.to,D=hyp(H.tx-b.x,H.ty-b.y),t=.28+D*.052,a=Math.atan2(H.ty-b.y,H.tx-b.x)+this.gauss()*.03,v=D/t*.9;b.kick(Math.cos(a)*v,Math.sin(a)*v,(.35-b.z+.5*G*t*t)/t);this.last=p;this.poss=p.team;this.recv=q;this.from=p;p.lt=this.t;p.cd=.8;if(this.dead)this.live()}
    else if(H.kind==='roll'){this.held=null;const D=hyp(H.tx-b.x,H.ty-b.y),v=clamp(roll(D,H.end??2.4,b.wet),4,17),a=Math.atan2(H.ty-b.y,H.tx-b.x);b.kick(Math.cos(a)*v,Math.sin(a)*v,.8);p.lt=this.t;p.cd=1;if(H.play){this.last=p;this.poss=p.team;this.recv=H.to;this.from=p}}}
  /* ---- who goes for the ball ---- */
  roles(dt){const b=this.b;if(this.dead||this.held){this.chase=[null,null];return}
    const o=this.own;if(o&&(hyp(b.x-o.x,b.y-o.y)>2.6||b.speed>9))this.own=null;
    if((this.decT-=dt)>0&&this.chase[0]&&this.chase[1])return;this.decT=.09;
    for(const team of[0,1]){let m=1e9,w=null;for(const p of this.p){if(p.team!==team||p.dive||this.t<(p.noTouch||0)&&this.last===p)continue;if(p.gk&&!(p.s*b.x<-HL+BOX+1.5&&Math.abs(b.y)<BOXW))continue;let r=this.reach(p,1.05);if(this.recv===p)r-=.7;if(this.own===p)r-=.6;if(this.chase[team]===p)r-=.25;if(p.gk){r+=this.own&&this.own.team===team?3:.15;const q=p.ip;if(!q||p.s*q.x>-HL+BOX-.5||Math.abs(q.y)>BOXW-.5)continue}if(p.go&&this.t-p.go<.9&&this.recv)r+=2;if(r<m){m=r;w=p}}this.chase[team]=w;this['rt'+team]=m}}
  /* ---- where to go and what to do ---- */
  brain(p,dt){p.cd-=dt;p.tk-=dt;if(p.joy>0)p.joy-=dt;if(p.dive){this.diving(p,dt);return}if(p.run&&(p.run.t-=dt)<=0)p.run=null;p.face=null;p.rush=0;
    if(this.dead)return this.deadBall(p,dt);
    if(p.gk&&this.keeper(p,dt))return;
    if(p.act){this.align(p);return}
    if(this.chase[p.team]===p)return this.hunt(p,dt);
    // help in the air near the goals
    const b=this.b;if(b.z>1.2&&p.cd<=0&&!p.gk&&hyp(b.x-p.x,b.y-p.y)<7&&this.planHead(p))return;
    if((p.think-=dt)<=0||p.gx===undefined){p.think=.22+this.rnd()*.2;this.place(p)}p.tx=p.gx;p.ty=p.gy;const d=hyp(p.tx-p.x,p.ty-p.y);p.ts=p.run?p.top*.95:d>10?4.4*p.slow:d>5?3.1*p.slow:d>2?2.2:d>.9?1.25:0;if(p.ts===0||d<1.2&&hyp(p.vx,p.vy)<.3)p.ts=0;p.face=b}
  // keep running so that the body is in the right place when the foot meets the ball
  align(p){const A=p.act,left=A.tc-this.t;if(A.done){const go=A.type==='run'||A.type==='trap';p.tx=p.x+Math.cos(A.a)*3;p.ty=p.y+Math.sin(A.a)*3;p.ts=go?(A.sp||2.5):A.type==='head'?.8:1.7;p.turnTo=go?A.a:undefined;return}
    const B=this.at(left);A.B=B;const back=A.type==='head'?.16:A.type==='pass'||A.type==='poke'?.36:.44,sd=A.foot==='R'?1:A.foot==='L'?-1:0,ha=p.f+clamp(wrap(A.a-p.f),-1,1)*.75,x=B.x-Math.cos(ha)*back-Math.sin(ha)*.1*sd*1,y=B.y-Math.sin(ha)*back+Math.cos(ha)*.1*sd*1;
    p.tx=x;p.ty=y;p.exact=[(x-p.x)/Math.max(left,.08),(y-p.y)/Math.max(left,.08)];p.ts=p.top;p.turnTo=ha}
  hunt(p,dt){const b=this.b,o=this.own,foe=o&&o.team!==p.team?o:null,mine=o===p,d=hyp(b.x-p.x,b.y-p.y);p.face=b;
    if(foe){ // press: stay between the ball and the goal, then step in for the ball
      const gx=-p.s*HL,a=Math.atan2(-b.y*.8,gx-b.x),gap=p.tk<=0?.35:1.25;p.tx=b.x+b.vx*.25+Math.cos(a)*gap;p.ty=b.y+b.vy*.25+Math.sin(a)*gap;const D=hyp(p.tx-p.x,p.ty-p.y);p.ts=D>4?p.top:D>1.6?4:D>.5?2.8:1.6;
      if(d<1.15&&p.cd<=0&&p.tk<=0){const m=this.near(b.x,b.y,this.p.filter(q=>q.team===p.team&&q!==p));if(this.plan(p,{type:'poke',a:Math.atan2(this.gauss()*.9,p.s*1)})){p.tk=.9+this.rnd()*1.3;return}}if(p.tk<-1.3)p.tk=.5+this.rnd()*.8;return}
    // loose ball or own ball
    if(b.z>1.25&&p.cd<=0&&this.planHead(p))return;
    if(p.cd<=0&&d<4){if(!p.idea||this.t>p.ideaT){p.idea=this.decide(p,this.at(.3));p.ideaT=this.t+.28;if(!mine&&b.speed>6.5&&p.idea.type!=='shot'&&this.rnd()<.75)p.idea={type:'trap',a:p.idea.a??Math.atan2(p.idea.ty-p.y,p.idea.tx-p.x),sp:1.6}}
      const I=p.idea,c=Math.cos(I.a??p.f),s=Math.sin(I.a??p.f);let ok=true;if(I.type==='run'&&mine){/* touch again only when the ball slows down or must turn */const al=b.vx*c+b.vy*s;ok=al<hyp(p.vx,p.vy)+.35||hyp(b.x-p.x,b.y-p.y)<.45}
      if(ok&&this.plan(p,{...I})){p.idea=null;this.align(p);return}}
    const q=p.ip&&!mine?p.ip:this.at(.25),I=p.idea,a=I?(I.a??Math.atan2(I.ty-q.y,I.tx-q.x)):p.f,k=mine||b.speed<1.5?.45:.2;p.tx=q.x-Math.cos(a)*k;p.ty=q.y-Math.sin(a)*k;const D=hyp(p.tx-p.x,p.ty-p.y),rt=Math.max(this['rt'+p.team],.15),other=this['rt'+(1-p.team)];p.ts=mine?clamp(b.speed+D*2.2,1.2,4.6):Math.min(p.top,Math.max(other<rt+.8?p.top:3.2,D/rt));if(D<.25&&!mine)p.ts=Math.max(.0,b.speed<1?.8:D*3)}
  // shape of the team, runs into space, marking
  place(p){const s=p.s,b=this.b,bX=s*b.x,bY=s*b.y,att=this.poss===p.team;let X=p.hx*HL*(att?.85:.68)+bX*.55+(att?4.5:-4),Y=p.hy*HW*(att?1:.68)+bY*(att?.22:.5);X=clamp(X,-HL+4.5,HL-4);Y=clamp(Y,-HW+1.2,HW-1.2);const F=this.foes(p),M=this.p.filter(q=>q.team===p.team&&q!==p&&!q.gk);
    if(att){if(!p.run&&this.own&&this.own!==p&&p.role!=='D'&&this.rnd()<(p.role==='F'?.1:.05)&&s*p.x<HL-9&&hyp(p.x-b.x,p.y-b.y)<24){const y=clamp(p.y+this.gauss()*7,-HW+2,HW-2),x=clamp(p.x+s*(8+this.rnd()*6),-HL+5,HL-5);if(this.near(x,y,F.filter(q=>!q.gk))>2.2)p.run={x,y,t:1.6+this.rnd()*.8}}
      if(p.run){p.gx=p.run.x;p.gy=p.run.y;return}
      const val=(x,y)=>Math.min(5,this.near(x,y,F))*.22+Math.min(6,this.near(x,y,M))*.12+Math.min(2,this.lane({x:b.x,y:b.y,team:p.team},x,y))*.22-hyp(s*x-X,s*y-Y)*.075-(hyp(x-b.x,y-b.y)<5?.6:0);let B=p.gx===undefined?-9:val(p.gx,p.gy)+.22,g=p.gx===undefined?[s*X,s*Y]:[p.gx,p.gy];for(let k=0;k<5;k++){const a=this.rnd()*6.28,r=this.rnd()*6,x=clamp(s*X+Math.cos(a)*r,-HL+2,HL-2),y=clamp(s*Y+Math.sin(a)*r,-HW+1,HW-1),q=val(x,y);if(q>B){B=q;g=[x,y]}}p.gx=g[0];p.gy=g[1];return}
    p.run=null;let best=null,m=11;for(const q of F){if(q.gk)continue;const taken=M.some(k=>k.mark===q&&hyp(k.x-q.x,k.y-q.y)<hyp(p.x-q.x,p.y-q.y));if(taken||q===this.own)continue;const d=hyp(q.x-s*X,q.y-s*Y)+hyp(q.x-p.x,q.y-p.y)*.4;if(d<m){m=d;best=q}}p.mark=best;let x=s*X,y=s*Y;
    if(best){const gx=-s*HL,a=Math.atan2(-best.y,gx-best.x),c=Math.atan2(b.y-best.y,b.x-best.x);x=lerp(x,best.x+Math.cos(a)*1.5+Math.cos(c)*.9+best.vx*.3,.72);y=lerp(y,best.y+Math.sin(a)*1.5+Math.sin(c)*.9+best.vy*.3,.72)}
    const ch=this.chase[p.team];if(ch&&this.own&&this.own.team!==p.team&&M.concat(p).filter(q=>q!==ch).sort((u,v)=>hyp(u.x-b.x,u.y-b.y)-hyp(v.x-b.x,v.y-b.y))[0]===p){const a=Math.atan2(-b.y,-s*HL-b.x);x=b.x+Math.cos(a)*4.2;y=b.y+Math.sin(a)*4.2}
    if(p.gx===undefined||hyp(x-p.gx,y-p.gy)>.8){p.gx=clamp(x,-HL+1.5,HL-1.5);p.gy=clamp(y,-HW+.8,HW-.8)}}
  /* ---- keeper ---- */
  keeper(p,dt){const b=this.b,s=p.s,g=-s*HL;p.face=b;
    if(this.held===p){ // has the ball in the hands: look up, then roll or throw it to a free friend
      const w=this.t-p.heldAt;p.ts=w<.8?0:1.1;p.tx=-s*(HL-5);p.ty=p.y*.6;p.face={x:0,y:p.y*.5};if(w>1.7&&!p.hands){const F=this.foes(p),c=this.p.filter(q=>q.team===p.team&&q!==p).map(q=>[Math.min(5,this.near(q.x,q.y,F))+Math.min(2,this.lane(p,q.x,q.y))-Math.abs(hyp(q.x-p.x,q.y-p.y)-13)*.1,q]).sort((a,c)=>c[0]-a[0])[0][1];const D=hyp(c.x-p.x,c.y-p.y);p.aimTo=c;p.hands={kind:D>13?'throw':'roll',t0:this.t,tc:this.t+(D>13?.75:.7),to:c,tx:c.x+c.vx*.8,ty:c.y+c.vy*.8,play:true}}if(p.aimTo&&p.hands)p.face=p.aimTo;return true}
    if(p.act){this.align(p);return true}if(p.hands){p.ts=0;return true}
    // a shot on the way?
    if(b.vx*-s>3.5&&!(this.last&&this.last.team===p.team&&b.speed<9)){for(let k=1;k<18;k++){const q=this.path[k],o=this.path[k-1];if((q.x-g)*s>.02||b.goal)continue;const f=clamp(((o.x-g)*s)/((o.x-q.x)*s||1)),y=lerp(o.y,q.y,f),z=lerp(o.z,q.z,f);if(Math.abs(y)<GW+.35&&z<GH+.3){if(p.sawT===undefined||this.t-p.sawT>1.6){p.sawT=this.t;p.lag=.13+this.rnd()*.1}if(this.t-p.sawT<p.lag){p.ts=0;return true}
        // meet it in front of the goal line, on the keeper's own line
        let T=(k-1+f)*.1,Y=y,Z=z;for(let j=1;j<=k;j++){const u=this.path[j],w=this.path[j-1];if((u.x-p.x)*s<=.25){const h=clamp(((w.x-p.x)*s-.25)/((w.x-u.x)*s||1));T=(j-1+h)*.1;Y=lerp(w.y,u.y,h);Z=lerp(w.z,u.z,h);break}}
        const lat=Y-p.y;if(Math.abs(lat)<.62&&Z<1.95){p.tx=p.x;p.ty=Y;p.ts=2.4;if(T<.4&&!p.hands){const hard=b.speed>17;p.hands={kind:'catch',t0:this.t,tc:this.t+T,low:Z<.7,Y,Z,hard};}return true}
        if(T<.46||Math.abs(lat)>1.9&&T<.6){const w=Math.sin(p.f)>0?1:-1;const can=Math.min(2.55,.75+T*4.6+this.rnd()*.25),need=Math.abs(lat);p.dive={t0:this.t,sd:Math.sign(lat)*(Math.cos(p.f)>=0?1:-1),T:Math.max(.16,T),e:Math.sign(lat),y0:p.y,x0:p.x,L:clamp(need-.95,.05,1.65),Z:clamp(Z,.15,2.1),Y,ok:need<can&&Z<2.25,easy:b.speed<13.5&&need<1.7,done:false,hx:p.x,hy:Y,hz:Z,f:p.f};p.vx=0;p.vy=0;return true}
        p.tx=p.x;p.ty=p.y+lat*.6;p.ts=2.6;return true}break}}
    if(this.chase[p.team]===p){const d=hyp(b.x-p.x,b.y-p.y);p.tx=p.ip?p.ip.x:b.x;p.ty=p.ip?p.ip.y:b.y;p.ts=p.top;const pass=this.from&&this.recv===p&&this.last&&this.last.team===p.team;if(pass){this.hunt(p,dt);return true}if(d<2.2){for(let t=.28;t<.6;t+=.04){const B=this.at(t);if(hyp(B.x-p.x-p.vx*t*.6,B.y-p.y-p.vy*t*.6)<.62&&B.z<1.9){p.hands={kind:'pick',t0:this.t,tc:this.t+t,low:B.z<.8};break}}}return true}
    // stand on the line between the ball and the middle of the goal
    const dx=b.x-g,dy=b.y,D=hyp(dx,dy)||1,o=clamp(D*.13,.7,4),near=D<9?.55:1;p.tx=g+dx/D*o*near;p.ty=clamp(dy/D*o*1.05,-GW+.5,GW-.5);if((p.tx-g)*s<.55)p.tx=g+s*.55;const d=hyp(p.tx-p.x,p.ty-p.y);p.ts=d>5?4.2:d>1.5?2.2:d>.22?1.4:0;return true}
  diving(p,dt){const D=p.dive,b=this.b,u=this.t-D.t0,k=u/D.T;p.vx=p.vy=0;const C=Math.cos(D.f),S=Math.sin(D.f),sd=D.e*(Math.cos(D.f)>=0?1:-1);
    const m=clamp(k,0,1.35);p.y=D.y0+D.e*D.L*(m<1?m*(1.25-.25*m):1+(m-1)*.45);p.x=D.x0;D.sd=sd;
    if(!this.held||this.held!==p){const far=clamp(k);if(!D.done){D.hx=lerp(p.x+C*.35,b.x,far*far);D.hy=lerp(p.y,k>.55?b.y:D.Y,far);D.hz=lerp(1.1,k>.55?b.z:D.Z,far);if(u>=D.T-.004||(b.x-p.x)*p.s<.28&&u>.1){D.done=true;const touch=D.ok&&hyp(b.y-p.y)<1.75&&Math.abs(b.x-p.x)<.9&&!b.goal;D.hx=b.x;D.hy=b.y;D.hz=b.z;if(touch){this.stat.save++;this.last=p;this.own=null;this.recv=null;if(D.easy&&this.rnd()<.7){this.hold(p);D.caught=true}else{const v=3.5+this.rnd()*4;b.kick(p.s*(1.2+this.rnd()*3),D.e*v,1.2+this.rnd()*2.6);this.snd('touch',7,b)}}}}
      else{const f=1-Math.exp(-dt*5);D.hx+=(p.x+C*.5-D.hx)*f;D.hy+=(p.y+D.e*.75-D.hy)*f;D.hz+=(.22-D.hz)*f}}
    else{const f=1-Math.exp(-dt*7),up=clamp((u-D.T-.75)/.8);D.hx+=(p.x+C*.34-D.hx)*f;D.hy+=(p.y+S*.3+D.e*.35*(1-up)-D.hy)*f;D.hz+=(lerp(.32,1.05,ease(up))-D.hz)*f}
    if(u>D.T+1.75){p.dive=null;p.f=D.f;p.sawT=-9;if(this.held===p)p.heldAt=this.t}}
  /* ---- throw-ins, corners, goal kicks, kick-off, joy after a goal ---- */
  deadBall(p,dt){const D=this.dead,b=this.b,s=p.s;if(p===D.taker){D.t+=dt;D.all=(D.all||0)+dt}p.face=b;
    if(p.act){this.align(p);if(p!==D.taker)return;return}
    if(D.type==='goal'){const f=D.scorer,k=this.p[D.team*8];if(D.t>4.4){if(p===k){/* the beaten keeper brings the ball back */if(this.held===p){const m=this.p[D.team*8+6];p.ts=2.2;p.tx=D.s*(HL-3);p.ty=0;p.face=m;if(hyp(p.tx-p.x,p.ty-p.y)<1.2&&!p.hands)p.hands={kind:'roll',t0:this.t,tc:this.t+.7,tx:0,ty:0,end:1};return}if(D.rolled||this.t<(p.lt??-9)+2&&D.t>5){if(!D.rolled){D.rolled=true;this.setPiece('kickoff',D.team,0,0)}return}this.fetch(p);return}this.shapeUp(p,'kickoff',D.team);return}
      if(p===f){p.tx=p.jx;p.ty=p.jy;p.ts=D.t<2.6?4.2:0;p.face=D.t>2?{x:0,y:0}:null}else if(p.team===f.team&&!p.gk){const a=p.n*2.1;p.tx=f.x+Math.cos(a)*1.25;p.ty=f.y+Math.sin(a)*1.25;const d=hyp(p.tx-p.x,p.ty-p.y);p.ts=d>2?3.8*p.slow:d>.5?1.8:0;p.face=f;if(d<9&&D.t>1)p.joy=Math.max(p.joy,.3)}else{p.ts=D.t>1.5&&!p.gk?1.1:0;p.tx=p.hx*s*HL*.8;p.ty=p.hy*s*HW}return}
    if(p!==D.taker){this.shapeUp(p,D.type,D.team);return}
    // the one who takes it
    if(D.ph==='fetch'){if(D.type==='kickoff'&&hyp(b.x,b.y)<.35&&b.speed<.2&&!this.held){D.ph='back';D.t=0;return}if(this.held===p){D.ph='carry';D.t=0}else{if(D.type==='kickoff'&&b.speed>1.5&&hyp(b.x-p.x,b.y-p.y)>2.5){p.tx=D.x-s*.6;p.ty=.3;p.ts=hyp(p.tx-p.x,p.ty-p.y)>.5?2.6:0;return}this.fetch(p)}return}
    if(D.ph==='carry'){const thr=D.type==='throw',ax=thr?D.x:D.x-s*.42,ay=D.y;if(D.type==='corner'){D.a=Math.atan2(-D.y*.92,s*-1.2)}const a=thr?Math.atan2(-D.y,s*5):D.a??0,x=thr?D.x:D.x-Math.cos(D.a??(s>0?0:PI))*.42,y=thr?D.y:D.y-Math.sin(D.a??(s>0?0:PI))*.42;this.goTo(p,x,y,3.1);const d=hyp(x-p.x,y-p.y);p.face=d<1.5?(thr?{x:p.x+s*3,y:0}:{x:D.x,y:D.y}):null;if(d<.25){D.ph=thr?'throw':'place';D.t=0;if(!thr)p.hands={kind:'place',t0:this.t+.15,tc:this.t+.75}}return}
    if(D.ph==='place'){p.ts=0;if(!p.hands||p.hands.done){D.ph='back';D.t=0}return}
    if(D.ph==='throw'){p.ts=0;const q=D.to;if(!q){p.face={x:p.x+s*3,y:0};if(D.t>.9){const F=this.foes(p);D.to=this.p.filter(q=>q.team===p.team&&q!==p&&!q.gk).map(q=>{const d=hyp(q.x-p.x,q.y-p.y);return[Math.min(4,this.near(q.x,q.y,F))-Math.abs(d-8)*.3+s*(q.x-p.x)*.05,q]}).sort((a,c)=>c[0]-a[0])[0][1];D.t=0}return}p.face=q;if(D.t>.35&&!p.hands)p.hands={kind:'throw',t0:this.t,tc:this.t+.78,to:q,tx:q.x+q.vx*.5,ty:q.y+q.vy*.5};else if(p.hands&&!p.hands.done){p.hands.tx=q.x+q.vx*.4;p.hands.ty=q.y+q.vy*.4}return}
    // step back for the run-up, wait until the others are ready
    if(!D.o){const F=this.foes(p);if(D.type==='kickoff'){const m=this.p[D.team*8+4];D.o={type:'pass',to:m,tx:m.x,ty:m.y,sp:6}}else if(D.type==='corner')D.o={type:'chip',tx:s*(HL-3.5-this.rnd()*3),ty:Math.sign(D.y)*(.5-this.rnd()*3),curl:(this.rnd()<.7?1:-1)*Math.sign(D.y)*-s*28};else{const c=this.p.filter(q=>q.team===p.team&&q!==p&&hyp(q.x-b.x,q.y-b.y)<17).map(q=>[Math.min(6,this.near(q.x,q.y,F))+Math.min(3,this.lane(p,q.x,q.y)),q]).sort((a,c)=>c[0]-a[0])[0];D.o=c&&c[0]>7&&this.rnd()<.6?{type:'pass',to:c[1],tx:c[1].x,ty:c[1].y}:{type:'chip',tx:s*(2+this.rnd()*7),ty:this.gauss()*9}}}
    const o=D.o;if(o.to){o.tx=o.to.x;o.ty=o.to.y}const a=Math.atan2(o.ty-b.y,o.tx-b.x),L=D.type==='kickoff'?1.3:o.type==='chip'?3.3:2.2;
    if(D.ph==='back'){const x=b.x-Math.cos(a+.22)*L,y=b.y-Math.sin(a+.22)*L;p.tx=x;p.ty=y;const d=hyp(x-p.x,y-p.y);p.ts=d>.3?1.5:0;p.face=b;if((d<.45||D.t>4)&&D.t>D.wait+1&&(this.ready()||D.t>9)){D.ph='go';D.t=0}return}
    if(D.ph==='go'){p.tx=b.x-Math.cos(a)*.3;p.ty=b.y-Math.sin(a)*.3;p.ts=o.type==='chip'?3.3:2.3;p.face=b;p.turnTo=Math.atan2(b.y-p.y,b.x-p.x);if(hyp(b.x-p.x,b.y-p.y)<2.2)this.plan(p,{...o,a},true);if(D.t>3){D.ph='back';D.t=0}}}
  ready(){const D=this.dead;if(D.type!=='kickoff')return true;return this.p.every(q=>q===D.taker||q.gk||q.s*q.x<.9)}
  // run to the ball, round the goal if it is in the way, bend down and take it in the hands
  fetch(p){const b=this.b;if(p.hands){p.ts=0;p.face=b;return}const d=hyp(b.x-p.x,b.y-p.y);if(d<.5&&b.speed<1.4){p.ts=0;p.face=b;const off=Math.abs(wrap(Math.atan2(b.y-p.y,b.x-p.x)-p.f));if(off<.5&&hyp(p.vx,p.vy)<.5)this.grab(p,.62);return}const q=this.at(Math.min(1.2,d/4)),in_=b.goal||Math.abs(b.x)>HL&&Math.abs(b.y)<GW&&b.goal;const a=Math.atan2(q.y-p.y,q.x-p.x);this.goTo(p,q.x-Math.cos(a)*.36,q.y-Math.sin(a)*.36,this.dead&&this.dead.type==='goal'?2.4:4);p.face=d<2?b:null}
  goTo(p,x,y,v){const s=x>0?1:-1,q=s*x-HL,h=s*p.x-HL,M=GW+.55,net=(s*x>HL-.1||s*p.x>HL-.1);p.tx=x;p.ty=y;if(net&&!(Math.abs(p.x)>HL&&p.x*x<0)){const inside=q>0&&q<deep(0)&&Math.abs(y)<GW,pin=h>0&&h<deep(0)&&Math.abs(p.y)<GW-.05;
      if(inside||pin){/* in and out only through the front */if(pin!==inside){const fx=s*(HL-.7);if(inside&&!(h<.1&&Math.abs(p.y)<GW-.35)){p.tx=fx;p.ty=clamp(p.y,-GW+.7,GW-.7);if(h>-.3&&Math.abs(p.y)>GW-.1)p.ty=Math.sign(p.y)*(GW+.5)}else if(pin){p.tx=fx;p.ty=clamp(p.y,-1.7,1.7)}}}
      else{const back=D2+.6,cross=(ax,ay,bx,by)=>{for(let k=0;k<=12;k++){const u=lerp(ax,bx,k/12),w=lerp(ay,by,k/12);if(u>-.25&&u<D2+.35&&Math.abs(w)<GW+.35)return true}return false};if(cross(h,p.y,q,y)){const e=Math.abs(p.y)>.5?Math.sign(p.y):Math.sign(y)||1,e2=h>D2&&q<D2&&Math.abs(y)>GW?Math.sign(y):e,c=[[-.6,e2*M],[back,e2*M]].filter(c=>!cross(h,p.y,c[0],c[1])).sort((a,c)=>hyp(a[0]-q,a[1]-y)-hyp(c[0]-q,c[1]-y))[0]||[clamp(h,-.6,back),e2*(M+.4)];p.tx=s*(HL+c[0]);p.ty=c[1]}}}
    const d=hyp(x-p.x,y-p.y);p.ts=d>3?v:d>1?Math.min(v,2.2):d>.12?1.1:0}
  // the others take their places while the ball is dead
  shapeUp(p,type,team){const s=p.s,D=this.dead;let X=p.hx*HL*.8,Y=p.hy*HW;if(!p.spot||p.spot.k!==type+team){const mine=p.team===team,c=[D.x??0,D.y??0];
      if(type==='kickoff'){X=Math.min(-1.2,p.hx*HL*.75-(p.role==='F'?20:0));if(p.role==='F')X=mine?-1.4:-CR-.6;if(p.n===4)X=mine?-4.5:-9;if(!mine&&hyp(X,Y)<CR+.5)Y=Math.sign(Y||1)*(CR+1)}
      else if(p.gk){X=-HL+1;Y=0}
      else if(type==='corner'){const e=s*Math.sign(D.y);if(mine){[X,Y]={D:[2,p.hy*9],M:[HL-10+p.hy*2,p.hy*5],F:[HL-4-p.hy*3,-p.hy*6]}[p.role];if(p.n===3)[X,Y]=[HL-6,-3]}else{[X,Y]={D:[-HL+3,p.hy*4],M:[-HL+6,p.hy*5],F:[p.hy>0?-HL+10:-6,p.hy*8]}[p.role]}}
      else if(type==='goalkick'){X=p.hx*HL*.7+(mine?-3:-1);if(mine&&p.role==='D')X=-HL+9}
      else{X=p.hx*HL*.6+s*c[0]*.65;Y=p.hy*HW*.7+s*c[1]*.3;if(mine&&p.role!=='D'){const q=hyp(X-s*c[0],Y-s*c[1]);if(q>9){X=lerp(X,s*c[0],.4);Y=lerp(Y,s*c[1],.4)}}}
      p.spot={k:type+team,x:s*clamp(X,-HL+.8,HL-1.5)+this.gauss()*.8,y:s*clamp(Y,-HW+1,HW-1)+this.gauss()*.8,slow:.75+this.rnd()*.5};if(type==='kickoff'&&!p.gk)p.spot.x=s*Math.min(-.7,s*p.spot.x)}
    // in throw-ins and corners people keep moving a little to get free
    if(type!=='kickoff'&&!p.gk&&this.rnd()<.004){p.spot.x=clamp(p.spot.x+this.gauss()*3,-HL+1.5,HL-1.5);p.spot.y=clamp(p.spot.y+this.gauss()*3,-HW+1,HW-1)}
    this.goTo(p,p.spot.x,p.spot.y,(type==='kickoff'?2.1:2.7)*p.spot.slow);if(type==='kickoff'&&s*p.x>1)p.ts=Math.max(p.ts,2.5);if(hyp(p.tx-p.x,p.ty-p.y)<.6&&hyp(p.vx,p.vy)<.3)p.ts=0}
  /* ---- legs: speed, turning, keeping apart ---- */
  body(p,dt){if(p.dive)return;let dx=p.tx-p.x,dy=p.ty-p.y,d=hyp(dx,dy),v=Math.min(p.ts,Math.sqrt(2*3.2*d)+.05);if(p.hands&&p.hands.kind!=='catch')v=0;let wx=d>.02?dx/d*v:0,wy=d>.02?dy/d*v:0,A=5.6;const busy=p.act&&!p.act.done;if(busy&&p.exact){[wx,wy]=p.exact;const q=hyp(wx,wy),m=p.top*1.02;if(q>m){wx*=m/q;wy*=m/q}A=9}p.exact=null;
    // go round other people
    const o=this.own;for(const q of this.p){if(q===p)continue;const ex=p.x-q.x,ey=p.y-q.y,e=hyp(ex,ey),fight=(q===o||p===o)&&!this.dead,r=fight?.85:q.team===p.team?1.7:1.25;if(e<r&&e>.01){const k=(r-e)/r*(busy?.7:2.4);wx+=ex/e*k;wy+=ey/e*k;const c=wx*ex+wy*ey;if(c<0&&!busy){/* sidestep */const n=Math.sign(ex*wy-ey*wx)||1;wx+=-ey/e*n*k*.6;wy+=ex/e*n*k*.6}}}
    const m=this.me;if(m&&!(this.dead?.taker===p&&this.dead.all>8)/* somebody stands at the ball: go to it all the same, or the match never goes on */){const lx=m.x+m.vx*.4,ly=m.y+m.vy*.4;for(const[X,Y,r,g]of[[m.x,m.y,1.6,3.4],[lx,ly,1.9,2]]){const ex=p.x-X,ey=p.y-Y,e=hyp(ex,ey);if(e<r&&e>.01){const k=(r-e)/r*g;wx+=ex/e*k;wy+=ey/e*k;const n=Math.sign(ex*wy-ey*wx)||1;if(v>.5){wx+=-ey/e*n*k*.7;wy+=ex/e*n*k*.7}}}}
    for(const[X,Y]of this.still){const ex=p.x-X,ey=p.y-Y,e=hyp(ex,ey);if(e<.95&&e>.01){wx+=ex/e*(.95-e)*5;wy+=ey/e*(.95-e)*5}}
    for(const s of[-1,1])for(const y of[-GW,GW]){const ex=p.x-s*HL,ey=p.y-y,e=hyp(ex,ey);if(e<.55&&e>.01){wx+=ex/e*(.55-e)*6;wy+=ey/e*(.55-e)*6}}
    const cur=hyp(p.vx,p.vy);let ax=wx-p.vx,ay=wy-p.vy;const q=hyp(ax,ay),lim=A*(hyp(wx,wy)<cur-.2?1.25:1)*dt;if(q>lim){ax*=lim/q;ay*=lim/q}p.vx+=ax;p.vy+=ay;const f=Math.min(1,dt*7);p.ax+=(ax/dt-p.ax)*f;p.ay+=(ay/dt-p.ay)*f;p.x+=p.vx*dt;p.y+=p.vy*dt;
    // never inside another person, the walls or the nets
    if(m){const ex=p.x-m.x,ey=p.y-m.y,e=hyp(ex,ey);if(e<.5&&e>.001){const k=(.5-e)*Math.min(1,dt*14);p.x+=ex/e*k;p.y+=ey/e*k}}
    for(const Q of this.p){if(Q.i<=p.i||Q.dive)continue;const ex=p.x-Q.x,ey=p.y-Q.y,e=hyp(ex,ey);if(e<.5&&e>.001){const k=(.5-e)*Math.min(.5,dt*(e<.4?22:9));p.x+=ex/e*k;p.y+=ey/e*k;Q.x-=ex/e*k;Q.y-=ey/e*k}}
    if(this.W)for(const[nx,ny,c]of this.W){const e=p.x*nx+p.y*ny-(c-.55);if(e>0){p.x-=nx*e;p.y-=ny*e}}
    {const s=Math.sign(p.x),h=s*p.x-HL,n=.22;if(h>.05&&h<deep(0)+n&&Math.abs(p.y)<GW+n){const ins=Math.abs(p.y)<GW&&p.wasIn!==false&&h<deep(1)+.1;if(ins){p.x=s*(HL+Math.min(h,deep(1)-.3));p.y=clamp(p.y,-GW+.3,GW-.3)}else{const a=deep(0)+n-h,b2=GW+n-Math.abs(p.y);if(a<b2)p.x+=s*a;else p.y+=Math.sign(p.y)*b2}}else p.wasIn=h<=.05&&Math.abs(p.y)<GW-.1&&h>-1.2?undefined:false}
    // which way the body looks
    const sp=hyp(p.vx,p.vy),mv=Math.atan2(p.vy,p.vx),fa=p.face?Math.atan2(p.face.y-p.y,p.face.x-p.x):null;let want=p.f,rate=5;const off=fa===null?0:Math.abs(wrap(mv-fa));
    p.back=sp>1.5&&sp<2.7&&off>2.1&&!p.act&&p!==this.chase[p.team]&&p!==this.dead?.taker;p.side=!p.back&&sp<(p.gk||p.side?2.7:1.9)&&off>.75&&fa!==null&&!busy;
    if(p.turnTo!==undefined&&(busy||p.act)){want=p.turnTo;rate=8}else if(p.back)want=mv+PI;else if(sp<.6||p.side)want=fa??p.f;else{want=mv;rate=7}p.turnTo=undefined;
    const df=wrap(want-p.f);p.w=(p.w||0)+(clamp(df*7,-rate,rate)-(p.w||0))*Math.min(1,dt*12);p.f=wrap(p.f+p.w*dt);
    // stride: length grows with speed, kick timing can hurry or slow it a little
    p.sp=sp;const[l]=stride(sp);p.fr=sp>.05?sp/l*(p.back?-1:1):0;p.ph=((p.ph||0)+(p.fr+(busy?p.act.pe:0))*dt+4)%1;
    if(p.hands&&p.hands.kind==='catch'&&!p.hands.done&&this.t>=p.hands.tc-.02){const H=p.hands,b=this.b;H.done=true;if(hyp(b.x-p.x,b.y-p.y)<1.15&&b.z<2.1&&!b.goal){this.stat.save++;this.last=p;this.own=null;this.recv=null;if(H.hard&&this.rnd()<.6){b.kick(p.s*(2+this.rnd()*3),this.gauss()*5,2);this.snd('touch',8,b)}else this.hold(p)}}}
}
const t_=m=>m.t;
// stored movements: speed, stride length
const GAIT=[['idle',0,.55],['walk',1.012,1.012*1.2],['jog',2.41,2.41*.7667],['run',2.879,2.879*.7333],['fast',5.839,5.839*.6]];
const stride=v=>{if(v<=1.012){const k=Math.max(.35,Math.sqrt(clamp(v/1.012)));return[k*GAIT[1][2],0,k]}for(let i=1;i<4;i++)if(v<=GAIT[i+1][1]||i===3){const k=clamp((v-GAIT[i][1])/(GAIT[i+1][1]-GAIT[i][1]));return[lerp(GAIT[i][2],GAIT[i+1][2],k),i,k]}};

/* ------------------------------------------------ where the pitch lies -------------------------------- */
export function frame(FIELD){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],A=m(FIELD[0],FIELD[1]),B=m(FIELD[2],FIELD[3]),L=hyp(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],c=m(A,B),to=(x,y)=>[c[0]+u[0]*x-u[1]*y,c[1]+u[1]*x+u[0]*y],un=(X,Y)=>[(X-c[0])*u[0]+(Y-c[1])*u[1],-(X-c[0])*u[1]+(Y-c[1])*u[0]];
  const q=FIELD.map(p=>un(...p)),W=q.map((a,i)=>{const b=q[(i+1)%q.length],l=hyp(b[0]-a[0],b[1]-a[1]);let n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],k=n[0]*a[0]+n[1]*a[1];if(k<0){n=[-n[0],-n[1]];k=-k}return[n[0],n[1],k]});return{c,u,a:Math.atan2(u[1],u[0]),to,un,W,q}}
/* ------------------------------------------------ people on screen ------------------------------------ */
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),mA=new THREE.Matrix4(),mB=new THREE.Matrix4(),v1=V(),v2=V(),v3=V(),v4=V(),UP=V(0,1,0);
// Squad with three extra things: several movements mixed at the same point of the stride, a tilt of the whole body, and feet that can be pointed
class Players extends Squad{
  clip(a,name,t,M,w){const X=a.mixes;if(!X)return super.clip(a,name,t,M,w);let sum=0;for(const[n,k,ph]of X){if(k<.004)continue;sum+=k;super.clip(a,n,ph===undefined?a.t:ph*a.kit.d.clips[n][2],M,sum===k?1:k/sum)}if(a.body)for(const m of M)m.premultiply(a.body)}
  reach(a,L,T,w,pole){const F=a.kit.lim;if(L!==F.RF&&L!==F.LF)return super.reach(a,L,T,w,pole);const M=a.M,f=L[2][0],J=a.kit.J[f],toe=a.kit.J[L[2][1]];qa.setFromRotationMatrix(mA.extractRotation(M[f]));super.reach(a,L,T,w,pole);
    const o=L===F.RF?a.RF:a.LF;if(o&&o.fwd&&o.aw>0){ // turn the foot: fwd = way the toes point, up = way the top of the foot looks
      v1.copy(o.fwd).applyQuaternion(a.Wi);v2.copy(o.up||UP).applyQuaternion(a.Wi);v3.crossVectors(v2,v1).normalize();v2.crossVectors(v1,v3).normalize();mB.makeBasis(v3,v2,v1);v4.set(toe.x-J.x,toe.y-J.y,0).normalize();v3.crossVectors(v2.set(0,0,1),v4);mA.makeBasis(v3,v2,v4).transpose();qb.setFromRotationMatrix(mB.multiply(mA));qa.slerp(qb,o.aw)}
    qb.setFromRotationMatrix(mA.extractRotation(M[f])).invert();qb.premultiply(qa);v1.copy(J).applyMatrix4(M[f]);this.spin(M,L[2],v1.clone(),qb)}
  update(dt){for(const a of this.a)(a.Wi||(a.Wi=new THREE.Quaternion())).setFromAxisAngle(UP,-(a.f+PI/2));super.update(dt)}
}
const FOOT=.108; // height of the ankle above the ground when the foot is flat
class View{
  constructor(m,sq,fr,base){this.m=m;this.sq=sq;this.fr=fr;this.h=base;this.v=m.p.map((p,i)=>{const a=sq.a[i],T=()=>({p:V(),w:0,fwd:V(1,0,0),up:V(0,1,0),aw:0}),H=()=>({p:V(),w:0,aim:V(0,1,0),face:V(1,0,0),l:[0,1,.3]});return{a,st:1,hw:0,cr:0,ln:0,look:0,pit:0,tw:0,cel:0,RF:T(),LF:T(),R:H(),L:H(),feet:{R:{x:0,y:0,f:0,k:-1,on:false},L:{x:0,y:0,f:0,k:-1,on:false}},body:new THREE.Matrix4(),lag:5+i%5,sd:i*1.7}})}
  // pitch metres to three.js
  w(x,y,z,o){const[X,Y]=this.fr.to(x,y);return o.set(X,z+this.h,-Y)}
  dir(a,o,z=0){const b=a+this.fr.a,c=Math.sqrt(Math.max(0,1-z*z));return o.set(Math.cos(b)*c,z,-Math.sin(b)*c)}
  // a point given from the body: x to the left, y up, z forward
  loc(p,l,u,f,o){const C=Math.cos(p.f),S=Math.sin(p.f);return this.w(p.x+C*f-S*l,p.y+S*f+C*l,u+(p.air||0),o)}
  update(dt){const m=this.m;for(const p of m.p){this.one(p,this.v[p.i],dt);this.v[p.i].up=true}this.sq.update(dt)}
  one(p,q,dt){const m=this.m,a=q.a,b=m.b,t=m.t,D=p.dive,A=p.act,H=p.hands,[X,Y]=this.fr.to(p.x,p.y),e=(r,k=1)=>Math.min(1,dt*r*k);p.air=0;a.x=X;a.y=Y;a.f=p.f+this.fr.a;a.rate=1;
    /* legs: mix of idle, walk, jog, run and sprint at one point of the stride */
    const step=!D&&(p.sp<.5||p.side),u=A?t-A.tc:9,hop=A&&A.type==='head'&&Math.abs(u)<.3&&!A.miss?A.jump*(1-(u/.3)**2):0;q.st+=clamp((step?1:0)-q.st,-dt*7,dt*6);p.air=hop;a.h=this.h+hop;
    const[,g,k]=stride(p.sp||0),X_=a.mixes,st=q.st,mv=1-st,ph=p.ph||0;for(const x of X_)x[1]=0;
    X_[0][1]=st+(g===0?mv*(1-k):0);X_[1][1]=mv*(g===0?k:g===1?1-k:0);X_[2][1]=mv*(g===1?k:g===2?1-k:0);X_[3][1]=mv*(g===2?k:g===3?1-k:0);X_[4][1]=mv*(g===3?k:0);for(let i=1;i<5;i++)X_[i][2]=ph;
    // joy after a goal
    q.cel+=clamp((p.joy>0?1:0)-q.cel,-dt*2,dt*3);X_[6][1]=q.cel*st*1.5;
    /* feet that stay on their spot when standing, shuffling or turning */
    const C=Math.cos(p.f),S=Math.sin(p.f),wide=p.gk&&!m.dead?.19:.12;
    for(const n of['R','L']){const F=q.feet[n],T=q[n+'F'],sg=n==='R'?-1:1,o=q.feet[n==='R'?'L':'R'];if(st<=.01||D||hop>0){F.on=false;T.w=0;T.aw=0;continue}
      if(!F.on){a.joint(n+' Foot',v1);const[x,y]=q.up?this.fr.un(v1.x,-v1.z):[p.x-S*sg*wide,p.y+C*sg*wide];F.x=x;F.y=y;F.f=p.f;F.k=-1;F.on=true}
      const lead=.13,hx=p.x-S*sg*wide+C*.03+p.vx*lead,hy=p.y+C*sg*wide+S*.03+p.vy*lead,d=hyp(F.x-hx,F.y-hy),off=Math.abs(wrap(F.f-p.f)),fast=clamp((p.sp||0)/2);
      if(F.k<0&&o.k<0&&(d>(p.sp<.08?.13:.2)||off>.5)){F.k=0;F.x0=F.x;F.y0=F.y;F.f0=F.f;F.d=lerp(.3,.19,fast)}
      let z=0;if(F.k>=0){F.k+=dt/F.d;const c=ease(F.k),left=(1-clamp(F.k))*F.d;F.x=lerp(F.x0,hx+p.vx*(left+.02),c);F.y=lerp(F.y0,hy+p.vy*(left+.02),c);F.f=F.f0+wrap(p.f+sg*.14-F.f0)*c;z=Math.sin(clamp(F.k)*PI)*(.05+.05*fast);if(F.k>=1)F.k=-1}
      this.w(F.x,F.y,FOOT+z,T.p);T.w=st;T.aw=st;this.dir(F.f,T.fwd,z?-.25*Math.sin(clamp(F.k)*2*PI):0);T.up.copy(UP)}
    /* kick: back swing, contact, follow through */
    let cr=0,ln=0,tw=0,arm=0;if(A&&A.foot&&!D){const big=/shot|chip|clear/.test(A.type),mid=A.type==='pass',n=A.foot,sg=n==='R'?-1:1,T=q[n+'F'],a0=big?-.36:mid?-.28:-.16,a1=big?-.11:mid?-.1:-.07,a2=big?.17:mid?.13:.07,a3=big?.42:mid?.3:.17;
      if(u>a0&&u<a3){let cx=A.done&&!A.miss?A.bx:A.miss?A.B.x:b.x+b.vx*Math.max(0,-u),cy=A.done&&!A.miss?A.by:A.miss?A.B.y:b.y+b.vy*Math.max(0,-u);{const X=p.x+p.vx*Math.max(0,-u),Y=p.y+p.vy*Math.max(0,-u),d=hyp(cx-X,cy-Y);if(d>.8&&(!A.done||A.miss)){cx=X+(cx-X)/d*.8;cy=Y+(cy-Y)/d*.8}}const cz=A.done&&!A.miss?A.bz:Math.max(R,A.B?.z??R),dx=Math.cos(A.a),dy=Math.sin(A.a),side=mid||A.type==='trap'||A.type==='poke';
        // ankle at contact: behind the ball; inside of the foot for passes, laces for shots, toe for a dribble touch
        const fa=side?A.a-sg*-1.05*(1-clamp(Math.abs(wrap(A.a-p.f))/2)):A.a,bk=side?.215:big?.245:.27,tx=side?-.055:0,ax=cx-dx*bk+Math.cos(fa)*tx,ay=cy-dy*bk+Math.sin(fa)*tx,az=big?cz+.075:side?Math.max(FOOT,cz+.01):Math.max(FOOT+.02,cz+.045),tilt=big?-.62:side?-.05:-.32;
        const P0=this.loc(p,sg*(big?.15:.12),big?.5:mid?.3:.2,big?-.5:mid?-.34:-.12,V()),Pc=this.w(ax,ay,az,V()),Pf=this.w(ax+dx*(big?.62:mid?.36:.2)-dy*sg*(big?-.12:0),ay+dy*(big?.62:mid?.36:.2)+dx*sg*(big?-.12:0),az+(big?.42:mid?.13:.05),V());
        let w=1,P=T.p;const was=T.w;if(u<a1){w=ease((u-a0)/(a1-a0));P=P0;if(st>.5&&q.feet[n].on)P.lerp(T.p,1-w)}else if(u<0){const k=(u-a1)/-a1;P=P0.lerp(Pc,k*k*(big?1:.8)+k*(big?0:.2));if(big)P.y=lerp(this.h+.5,Pc.y,1-(1-k)**2)}else if(u<a2){const k=u/a2;P=Pc.lerp(Pf,1-(1-k)**1.8);if(big)P.y=lerp(this.h+az,this.h+az+.42,k*k)}else{w=1-ease((u-a2)/(a3-a2));P=Pf}
        if(was>w&&st>.5&&u>0){w=1;v1.copy(T.p);P.lerp(v1,ease((u-a2)/(a3-a2)))}
        T.p.copy(P);T.w=Math.max(w,st>.5?st:0);T.aw=w;this.dir(fa,T.fwd,u<a1?-.35:tilt);T.up.copy(UP);if(u>a1&&q.feet[n].on)q.feet[n].on=false;
        const j=1-clamp(Math.abs(u+.02)/(big?.34:.24));cr=(big?.085:.05)*ease(j*1.4);ln=big?(u<0?-.06:.16)*ease(j*1.5):.1*j;tw=sg*(u<0?-1:1)*(big?.3:mid?.16:.05)*ease(j*1.5);arm=big?ease(j*1.5):mid?.45*ease(j*1.5):0;arm*=-sg}}
    for(const n of['RF','LF']){const T=q[n],w=(T.pw||0)-dt*9;if(!hop&&T.w<w){T.w=w;T.aw=Math.max(T.aw,w)}T.pw=T.w}
    /* arms and bending */
    let hand=0;const R_=q.R,L_=q.L,put=(r,l,w)=>{R_.l=r;L_.l=l;hand=w};let face=1;const held=m.held===p;
    if(D){}
    else if(H&&H.kind==='pick'&&!H.done||held||H&&H.kind==='pick'&&u===9&&held){const k=held?1:ease((t-H.t0)/(H.tc-H.t0)),low=clamp((.86-b.z)/.72)*k;cr=.5*low;ln=1.22*low;const dx=b.x-p.x,dy=b.y-p.y,f=dx*C+dy*S,l=-dx*S+dy*C;if(H&&H.kind==='roll'&&held)put([l-.03,b.z+.03,f-.13],[l+.13,b.z+.05,f-.02],1);else put([l-.135,b.z+.0,f-.06],[l+.135,b.z+.0,f-.06],k);if(H&&H.kind==='throw'){ln=lerp(-.2,.24,ease((t-H.tc+.2)/.25))*ease((t-H.t0)/.4)}face=2}
    else if(H&&(H.kind==='throw'||H.kind==='roll')&&H.done){const k=1-ease((t-H.tc)/.35);ln=(H.kind==='throw'?.26:.55)*k;cr=H.kind==='roll'?.1*k:0;if(H.kind==='throw')put([-.17,1.75-.5*(1-k),.52],[.17,1.75-.5*(1-k),.52],k);else put([-.12,.8,.62],[.3,1,.2],k)}
    else if(H&&H.kind==='catch'&&!H.done){const k=ease((t-H.t0)/Math.max(.12,H.tc-H.t0-.03)),B=m.at(Math.max(0,H.tc-t)),dx=B.x-p.x,dy=B.y-p.y,f=clamp(dx*C+dy*S,.3,.5),l=clamp(-dx*S+dy*C,-.6,.6),low=clamp((.86-B.z)/.72)*k;cr=.4*low+.06;ln=.95*low+.08;put([l-.13,B.z,f-.05],[l+.13,B.z,f-.05],k);face=2}
    else if(A&&A.type==='head'){const w=clamp(1-Math.abs(u)/.4);ln=u<0?-.26*ease(1+u/.35):.34*(1-ease(u/.35))-.05;put([-.5,1.35,.12],[.5,1.35,.12],.75*w)}
    else if(q.cel>.05&&p.joy>0&&p.sp>.8){const w=Math.sin(t*7+q.sd)*.06;put([-.42,1.92+w,.02],[.42,1.92-w,.02],q.cel)}
    else if(p.gk&&!m.dead&&!A){const n=clamp(1-(hyp(b.x-p.x,b.y-p.y)-6)/16);cr=.05+.1*n;ln=.1+.17*n;put([-.36,1.0+.1*n,.26+.1*n],[.36,1.0+.1*n,.26+.1*n],.55+.3*n)}
    else if(arm){const s=Math.sign(arm),w=Math.abs(arm);put(s>0?[-.42,1.05,-.28]:[-.62,1.22,.16],s>0?[.62,1.22,.16]:[.42,1.05,-.28],.72*w);q.hw=Math.max(q.hw,.72*w*.9)}
    else if(m.own&&m.own.team!==p.team&&m.chase[p.team]===p&&hyp(b.x-p.x,b.y-p.y)<2.4){cr=.06;ln=.1;put([-.46,1.0,.12],[.46,1.0,.12],.5)}
    // hands
    q.hw+=clamp(hand-q.hw,-dt*4.5,dt*(face===2?14:6));for(const[T,n]of[[R_,'R'],[L_,'L']]){if(D)continue;this.loc(p,T.l[0],T.l[1],T.l[2],T.p);T.w=q.hw;const s=n==='R'?1:-1;if(face===2){this.dir(p.f,v1);T.aim.copy(UP).multiplyScalar(.85).addScaledVector(v1,.5).normalize();v2.crossVectors(UP,v1).multiplyScalar(s);T.face.copy(v2)}T.hold=face===2}
    if(D){this.dive(p,q,a,dt,t);return}
    if(!q.R.hold){a.R={p:q.R.p,w:q.R.w};a.L={p:q.L.p,w:q.L.w}}else{a.R=q.R;a.L=q.L}
    a.RF=q.RF;a.LF=q.LF;
    q.cr+=(cr-q.cr)*e(cr>q.cr?16:9);q.ln+=(ln-q.ln)*e(13);q.tw+=(tw-q.tw)*e(16);a.crouch=q.cr<.004?0:q.cr;
    /* lean into turns and speed changes */
    const fw=p.ax*C+p.ay*S,lt=-p.ax*S+p.ay*C,sp=clamp((p.sp||0)/2);mB.makeRotationFromEuler(E_.set(clamp(fw*.028,-.13,.15)*sp,0,-clamp(lt*.075,-.3,.3)*sp));a.body=q.body.copy(mB);
    /* eyes on the ball */
    const at=held?(p.aimTo||p.face||{x:0,y:0}):q.cel>.3?(p.face||b):b,dx=at.x-p.x,dy=at.y-p.y,d=hyp(dx,dy),off=wrap(Math.atan2(dy,dx)-p.f),lk=d<.3?0:Math.abs(off)>2.5&&p.sp>1?0:clamp(off,-1.75,1.75),z=at===b?b.z:1.4;q.look+=(lk-q.look)*e(q.lag);q.pit+=(clamp(Math.atan2(1.5-z,Math.max(d,.5))*.75,-.45,.6)-q.pit)*e(q.lag);
    const tq=clamp(q.look*.3,-.42,.42);a.twist=q.tw+tq;a.lean=q.ln;a.side=0;a.look=clamp(q.look-tq,-1.05,1.05);a.pitch=q.pit-q.ln*.45}
  // keeper flying to the side, landing, getting up again
  dive(p,q,a,dt,t){const D=p.dive,u=t-D.t0,k=u/D.T,hT=clamp(D.Z-.2,.3,1.08),fall=Math.sqrt(2*Math.max(.02,hT-.2)/G),end=D.T+.75,rise=clamp((u-end)/.95),full=clamp(1.5-D.Z*.12,1.15,1.45)*clamp(.45+D.L);let h,r;
    if(k<1){h=lerp(.84,hT,ease(k))-Math.sin(clamp(k*2.2)*PI)*.1;r=full*ease(k*1.05)}else{const f=(u-D.T);h=Math.max(.2,hT-.5*G*f*f);r=lerp(full,1.42,clamp(f/fall))}
    if(rise>0){const c=ease(rise);h=lerp(.2,.88,c)-.1*Math.sin(rise*PI);r=1.42*(1-ease(rise*1.5))}
    const X=a.mixes;for(const x of X)x[1]=0;X[0][1]=k<1?.55:.5*(1-rise)+rise*rise;X[3][1]=(1-rise)*.6;X[3][2]=D.sd>0?.18:.68;X[5][1]=Math.sin(rise*PI)*1.6;const cp=.88-.46*(X[5][1]/(X[0][1]+X[3][1]+X[5][1]));
    mB.makeTranslation(0,h,0).multiply(mA.makeRotationFromEuler(E_.set(.12*Math.sin(clamp(k)*PI)+.5*Math.sin(rise*PI),-D.sd*.25*(1-rise)*clamp(k),-D.sd*r))).multiply(mA.makeTranslation(0,-cp,0));a.body=q.body.copy(mB);a.crouch=0;
    for(const n of['RF','LF']){q[n].w=0;q[n].aw=0}a.RF=q.RF;a.LF=q.LF;q.feet.R.on=q.feet.L.on=false;q.st=1;q.hw+=clamp((rise>0&&this.m.held!==p?1-rise:1)-q.hw,-dt*4,dt*9);
    const C=Math.cos(D.f),S=Math.sin(D.f);this.w(D.hx-C*.03-S*.11,D.hy-S*.03+C*.11,D.hz,q.L.p);this.w(D.hx-C*.03+S*.11,D.hy-S*.03-C*.11,D.hz,q.R.p);for(const n of['R','L']){const T=q[n];T.w=q.hw;a[n]={p:T.p,w:T.w}}
    a.lean=.1;a.side=-D.sd*.18*(1-rise);a.twist=0;a.look=clamp(D.sd*.35*(1-rise),-.6,.6);a.pitch=.1;q.look=a.look;q.pit=.1;q.cr=.1;q.ln=.1;q.tw=0}
}
const E_=new THREE.Euler(0,0,0,'YXZ');
// places where the grass is worn away: [x, y, long, wide, strength]
const WEAR=[[HL-.6,0,1.9,2.4,1],[-HL+.6,0,1.9,2.4,1],[HL-6,.4,1.3,1.2,.7],[-HL+6,-.3,1.3,1.2,.7],[0,0,1.3,1.5,.8],[HL-3.4,.6,2.4,3.6,.55],[-HL+3.4,-.7,2.4,3.6,.55],[4,HW-.2,6,.9,.6],[-9,-HW+.1,7,.9,.6]];
const oval=(x,y,a,b,to,n=22,k=1)=>Array.from({length:n},(_,i)=>{const t=i/n*2*PI,r=k*(1+.13*Math.sin(t*3+x)+.09*Math.sin(t*5+y*2));return to(x+Math.cos(t)*a*r,y+Math.sin(t)*b*r)});
// the same places for the grass blades of game.js (map polygons)
export const worn=FIELD=>{const{to}=frame(FIELD);return WEAR.filter(w=>w[4]>.75).map(([x,y,a,b])=>oval(x,y,a,b,to,22,.8))};

/* ------------------------------------------------ things on the ground -------------------------------- */
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
// speckled noise that tiles
const speck=(n,seed=3)=>{let q=seed;const r=()=>(q=q*48271%2147483647)/2147483647,o=new Float32Array(n*n);for(const[s,a]of[[8,.3],[16,.27],[32,.22],[64,.13],[128,.08]]){const g=Array.from({length:s*s},r);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*s,Y=y/n*s,i=X|0,j=Y|0,u=ease(X-i),v=ease(Y-j),P=(a,b)=>g[(b%s)*s+a%s];o[y*n+x]+=a*lerp(lerp(P(i,j),P(i+1,j),u),lerp(P(i,j+1),P(i+1,j+1),u),v)}}return o};
const flatGeo=(pos,ix,extra)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));for(const k in extra)g.setAttribute(k,new THREE.Float32BufferAttribute(...extra[k]));g.setIndex(ix);return g};
function markings(ctx,fr,h){
  const grp=new THREE.Group(),n=256,N=speck(n),pos=[],uv=[],ix=[];
  // white lime centre circle, a little uneven because it is drawn by hand
  {const K=96,W=.08;for(let i=0;i<=K;i++){const t=i/K*2*PI,r=CR+.05*Math.sin(t*3)+.03*Math.sin(t*7+1);for(const e of[W,-W]){const[X,Y]=fr.to(Math.cos(t)*(r+e),Math.sin(t)*(r+e));pos.push(X,h,-Y);uv.push(Math.round(CR*2*PI/3)*i/K,e>0?0:1)}if(i<K){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}}
  const lime=texture(canvas(512,64,(g,w,H)=>{const d=g.createImageData(w,H);for(let y=0;y<H;y++)for(let x=0;x<w;x++){const e=1-Math.abs(y/H*2-1),a=N[(y*3%n)*n+x%n],c=N[((y+90)%n)*n+(x>>1)%n],k=clamp((e*2.4-a*1.15+.12)*2.2)*clamp((c-.3)*4.2+.35)*clamp((a-.27)*6+.2),i=(y*w+x)*4;d.data[i]=236;d.data[i+1]=236;d.data[i+2]=224;d.data[i+3]=k*225}g.putImageData(d,0,0)}));lime.wrapT=THREE.ClampToEdgeWrapping;
  const m=new THREE.Mesh(flatGeo(pos,ix,{uv:[uv,2]}),new THREE.MeshStandardMaterial({map:lime,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:1,color:'#e2e2da',polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-18}));m.receiveShadow=true;m.renderOrder=2;grp.add(m);
  // earth that shows through: goal mouths, middle, scattered brown patches and a red soil edge along the wall
  const wp=[],wu=[],wa=[],wi=[],st=.5,id=new Map(),noise=(x,y)=>N[(Math.floor(y*4+4000)%n)*n+Math.floor(x*4+4000)%n],cov=(x,y)=>{let k=.75*clamp((noise(x,y)-.56)*6);let e=9;for(const[a,b,c]of fr.W)e=Math.min(e,c-a*x-b*y);k=Math.max(k,clamp(1.15-e*.55));for(const[X,Y,a,b,s]of WEAR)k=Math.max(k,s*clamp(1.45-hyp((x-X)/a,(y-Y)/b)*1.05));return k};
  const inn=(x,y)=>fr.W.every(([a,b,c])=>a*x+b*y<=c+.05),vx=(i,j)=>{const K=i*1e4+j;if(id.has(K))return id.get(K);const x=i*st,y=j*st,[X,Y]=fr.to(x,y),k=wa.length;wp.push(X,h-.002,-Y);wu.push(X/3,Y/3);wa.push(cov(x,y));id.set(K,k);return k};
  for(let i=-76;i<76;i++)for(let j=-48;j<48;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if(!q.every(([a,b])=>inn(a*st,b*st)))continue;const v=q.map(a=>vx(...a));if(Math.max(...v.map(a=>wa[a]))<.02)continue;wi.push(v[0],v[1],v[2],v[0],v[2],v[3])}
  const nt=texture(canvas(n,n,(q,w)=>{const d=q.createImageData(w,w);for(let i=0;i<w*w;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=clamp((N[i]-.25)*2)*255;d.data[i*4+3]=255}q.putImageData(d,0,0)}),false);
  const wm=new THREE.MeshStandardMaterial({color:'#a98458',roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-14});if(ctx.M?.soil?.map){wm.map=ctx.M.soil.map.clone();wm.map.repeat.set(1,1);wm.map.needsUpdate=true;wm.color.set('#b9b69a')}
  wm.onBeforeCompile=s=>{s.uniforms.uN={value:nt};s.vertexShader='attribute float cov;varying float vCov;varying vec2 vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCov=cov;vN=position.xz;');s.fragmentShader='uniform sampler2D uN;varying float vCov;varying vec2 vN;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat n1=texture2D(uN,vN*.31).r,n2=texture2D(uN,vN*1.7+.3).r;diffuseColor.a=smoothstep(.0,.75,vCov*1.25-n1*.62-n2*.3)*.85;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.5)*vec3(1.55,1.4,1.15)*(.8+.35*n2);')};
  const w=new THREE.Mesh(flatGeo(wp,wi,{uv:[wu,2],cov:[wa,1]}),wm);w.receiveShadow=true;w.renderOrder=1;grp.add(w);return grp}

// one goal: blue-green box of round tubes and a sagging net that gives way
class Goal{
  constructor(ctx,fr,s,h){this.s=s;this.fr=fr;this.h=h;this.on=0;const P=(q,y,z)=>{const[X,Y]=fr.to(s*(HL+q),y);return V(X,z+h,-Y)};this.P=P;
    const parts=[],tube=(a,b,r,n=14)=>{const d=V().subVectors(b,a),g=new THREE.CylinderGeometry(r,r,d.length(),n,1,false);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.clone().normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());parts.push(g)},ball=(a,r)=>{const g=new THREE.SphereGeometry(r,12,8);g.translate(...a.toArray());parts.push(g)};
    for(const y of[-GW,GW]){tube(P(0,y,-.1),P(0,y,GH),.045,18);ball(P(0,y,GH),.045);tube(P(D1,y,-.1),P(D1,y,GH),.03);ball(P(D1,y,GH),.03);tube(P(0,y,GH),P(D1,y,GH),.03);tube(P(0,y,.03),P(D2,y,.03),.028)}
    tube(P(0,-GW,GH),P(0,GW,GH),.045,18);tube(P(D1,-GW,GH),P(D1,GW,GH),.03);tube(P(D2,-GW,.03),P(D2,GW,.03),.028);
    let pos=[],nor=[],ix=[];for(const g of parts){const k=pos.length/3;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(const i of g.index.array)ix.push(i+k)}
    // paint, faded and rusty near the ground
    const col=[],c=new THREE.Color(),rust=new THREE.Color('#6b4a33');for(let i=0;i<pos.length;i+=3){const z=pos[i+1]-h,n=.5+.5*Math.sin(pos[i]*37+pos[i+2]*51+z*13);c.set('#3F7F86').multiplyScalar(.9+.18*n).lerp(rust,clamp(1-z/.3)*.5*n);col.push(c.r,c.g,c.b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);
    this.frame=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.1}));this.frame.castShadow=this.frame.receiveShadow=true;
    // net: three grids (back with the top, two sides)
    this.v=[];const tri=[],uv=[],grid=(nu,nv,f)=>{const k=this.v.length;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const o=f(i/nu,j/nv);this.v.push({...o,d:0,vel:0,nb:[]});uv.push(o.U/.12,o.W/.12)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=k+j*(nu+1)+i;tri.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const n=this.v[k+j*(nu+1)+i].nb;if(i)n.push(k+j*(nu+1)+i-1);if(i<nu)n.push(k+j*(nu+1)+i+1);if(j)n.push(k+(j-1)*(nu+1)+i);if(j<nv)n.push(k+(j+1)*(nu+1)+i)}},L=D1+GH;
    grid(20,18,(a,b)=>{const l=b*L,top=l<=D1,y=lerp(-GW,GW,a),e=Math.sin(a*PI),m=top?l/D1:(l-D1)/GH;return top?{k:'t',q:l,y,z:GH-(.17*Math.sin(m*PI)+.05*m+.015*Math.sin(a*30))*e,n:[0,0,1],U:y,W:l,pin:a===0||a===1||b===0}:{k:'b',q:D1+(.12*Math.sin(m*PI)+.045*Math.sin(m*PI)*Math.sin(a*17+m*4))*e,y,z:lerp(GH,.02,m)-.05*(1-m)*e,n:[1,0,0],U:y,W:l,pin:a===0||a===1||b===1}});
    for(const e of[-1,1])grid(8,12,(a,b)=>{const z=lerp(GH,.02,b);return{k:'s',e,q:a*D1,y:e*(GW+.05*Math.sin(a*PI)*Math.sin(b*PI)*(1+.4*Math.sin(b*9+a*5))),z:z-.07*Math.sin(a*PI)*(1-b),n:[0,e,0],U:a*D1,W:GH-z,pin:a===0||a===1||b===0||b===1}});
    this.net=new THREE.BufferGeometry();this.arr=new Float32Array(this.v.length*3);this.net.setAttribute('position',new THREE.BufferAttribute(this.arr,3).setUsage(THREE.DynamicDrawUsage));this.net.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const O=P(0,0,0);this.net.setAttribute('normal',new THREE.Float32BufferAttribute(this.v.flatMap(o=>P(...o.n).sub(O).normalize().toArray()),3));this.net.setIndex(tri);this.write();
    if(!Goal.t){Goal.t=texture(canvas(256,256,(q,w)=>{const c=w/4;q.lineWidth=6.4;for(let i=0;i<4;i++)for(const v of[0,1]){const y=(i+.5)*c;for(const[d,k]of[[1.6,'rgba(120,132,128,1)'],[-.6,'rgba(245,250,246,1)']]){q.strokeStyle=k;q.lineWidth=d>0?7:4;q.beginPath();for(let x=-8;x<=w+8;x+=8){const a=y+d+Math.sin(x/w*PI*2+i)*1.2;v?q.lineTo(a,x):q.lineTo(x,a)}q.stroke()}}q.fillStyle='rgba(235,242,238,1)';for(let i=0;i<4;i++)for(let j=0;j<4;j++){q.beginPath();q.arc((i+.5)*c,(j+.5)*c,5,0,7);q.fill()}}));Goal.t.repeat.set(.25,.25)}
    this.mesh=new THREE.Mesh(this.net,new THREE.MeshStandardMaterial({map:Goal.t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.9,color:'#5f9c92'}));this.mesh.renderOrder=4;this.mesh.frustumCulled=false;
    for(const m of[this.frame,this.mesh])ctx.scene.add(m);
    for(const[a,b]of[[[0,-GW],[D2,-GW]],[[0,GW],[D2,GW]],[[D2,-GW],[D2,GW]]])ctx.solids.push([fr.to(s*(HL+a[0]),a[1]),fr.to(s*(HL+b[0]),b[1])])}
  write(){const A=this.arr;this.v.forEach((o,i)=>{const d=o.d,p=this.P(o.q+o.n[0]*d,o.y+o.n[1]*d,Math.max(.015,o.z+o.n[2]*d-(o.k==='b'?Math.abs(d)*.25:0)));A[i*3]=p.x;A[i*3+1]=p.y;A[i*3+2]=p.z});this.net.attributes.position.needsUpdate=true}
  // h = {k: which side, x: depth, y, z, d: how deep the ball pushes}
  hit(h){this.on=2.6;for(const o of this.v){if(o.k!==h.k||o.k==='s'&&o.e!==Math.sign(h.y)||o.pin)continue;const r2=(o.q-h.x)**2*.6+(o.y-h.y)**2+(o.z-h.z)**2,f=h.d*Math.exp(-r2/.2);if(h.d>0?f>o.d:f<o.d){o.vel=(f-o.d)*6;o.d=f}}}
  update(dt){if(this.on<=0)return;this.on-=dt;const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let k=0;k<n;k++){for(const o of this.v){if(o.pin)continue;let s=0;for(const j of o.nb)s+=this.v[j].d;o.acc=(s/o.nb.length-o.d)*420-o.d*26-o.vel*4.2}for(const o of this.v)if(!o.pin){o.vel+=o.acc*h;o.d=clamp(o.d+o.vel*h,-.5,.75)}}if(this.on<=0)for(const o of this.v)o.d=o.vel=0;this.write()}
}
// white football with 12 dark five-sided and 20 white six-sided pieces, seams and some dirt
function ballMesh(){const g=(1+Math.sqrt(5))/2,five=[],six=[];for(const a of[-1,1])for(const b of[-g,g])five.push([0,a,b],[a,b,0],[b,0,a]);for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])six.push([a,b,c]);for(const a of[-1/g,1/g])for(const b of[-g,g])six.push([0,b,a],[b,a,0],[a,0,b]);const F=[...five,...six].map((p,i)=>{const l=hyp(...p);return[p[0]/l,p[1]/l,p[2]/l,i<12]});
  const N=speck(256,11),t=texture(canvas(512,256,(q,w,h)=>{const d=q.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=(y+.5)/h*PI,u=(x+.5)/w*2*PI,X=-Math.cos(u)*Math.sin(v),Y=Math.cos(v),Z=Math.sin(u)*Math.sin(v);let a=-9,b=-9,f=null;for(const p of F){const k=X*p[0]+Y*p[1]+Z*p[2]+(p[3]?0:.0305);if(k>a){b=a;a=k;f=p}else if(k>b)b=k}const seam=clamp((a-b)/.016),n=N[(y%256)*256+x%256],s=(.35+.65*seam)*(.86+.22*n),c=f[3]?[30,31,34]:[238,237,230],i=(y*w+x)*4,dirt=clamp((n-.55)*3)*.35;d.data[i]=lerp(c[0]*s,140,dirt);d.data[i+1]=lerp(c[1]*s,118,dirt);d.data[i+2]=lerp(c[2]*s,84,dirt);d.data[i+3]=255}q.putImageData(d,0,0)}));
  const m=new THREE.Mesh(new THREE.SphereGeometry(R,28,20),new THREE.MeshStandardMaterial({map:t,roughness:.52}));m.castShadow=m.receiveShadow=true;return m}
// school bags and water bottles left beside the pitch
function kitBags(list,fr,h){const pos=[],nor=[],col=[],ix=[],c=new THREE.Color(),add=(g,color,m)=>{const k=pos.length/3;g.applyMatrix4(m);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);c.set(color);for(let i=0;i<g.attributes.position.count;i++)col.push(c.r,c.g,c.b);for(const i of g.index.array)ix.push(i+k)};
  const soft=(w,H,d,p=.35)=>{const g=new THREE.SphereGeometry(1,20,14),a=g.attributes.position;for(let i=0;i<a.count;i++){const q=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>Math.sign(v)*Math.abs(v)**p);a.setXYZ(i,q[0]*w/2,q[1]*H/2+H/2,q[2]*d/2*(1-.25*(q[1]*.5+.5)))}g.computeVertexNormals();return g},T=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z);
  for(const[t,x,y,f,color,tip]of list){const[X,Y]=fr.to(x,y),B=new THREE.Matrix4().makeRotationY(f).setPosition(X,h,-Y);
    if(t==='bag'){const dk='#'+new THREE.Color(color).multiplyScalar(.6).getHexString(),M=B.multiply(T(0,tip?.14:0,0,tip?0:-.1,0,tip?1.5:0)),q=(g,k,m)=>add(g,k,M.clone().multiply(m));q(soft(.31,.46,.2),color,T(0,0,0));q(soft(.24,.22,.08,.4),dk,T(0,.05,.1));q(new THREE.TorusGeometry(.045,.009,6,12),'#1b1b1d',T(0,.47,-.02));for(const e of[-.08,.08])q(new THREE.TorusGeometry(.17,.016,6,16,PI),'#1f2022',T(e,.23,-.085,0,PI/2));q(new THREE.TorusGeometry(.115,.004,5,20,PI),'#c9c9c4',T(0,.3,.08,.12))}
    else{const M=B.multiply(tip?T(0,.036,0,0,0,PI/2):T(0,0,0)),g=new THREE.LatheGeometry([[0,0],[.033,.003],[.036,.02],[.036,.075],[.033,.085],[.036,.095],[.036,.15],[.03,.175],[.015,.2],[.014,.21]].map(p=>new THREE.Vector2(...p)),14);add(g,color,M);add(new THREE.CylinderGeometry(.017,.017,.022,12),tip?'#1d62b0':'#d23b2f',M.clone().multiply(T(0,.218,0)))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}));m.castShadow=m.receiveShadow=true;return m}

/* ------------------------------------------------ all together ---------------------------------------- */
const TEAMS=[ // shirts, shorts, kind of body: one side in blues, the other in oranges, every shirt a little different
  {gk:['#c8d42c','#1c1d20'],s:['#1f49a8','#2f6fc4','#17337a','#2350ad','#3a7fd0','#26429a','#1f49a8'],p:['#f0f0ea','#1b2440','#6b7078','#17181b','#f0f0ea','#3a3d42','#1b2440'],k:[0,1,0,1,0,1,2]},
  {gk:['#2f3336','#2f3336'],s:['#d9541e','#e56a2a','#c23f1b','#d9541e','#e8822f','#cc4420','#d9541e'],p:['#17181b','#5a4632','#e9e9e2','#20262e','#17181b','#17181b','#4b4f55'],k:[1,0,1,0,1,2,0]}];
export{View,Players,TEAMS};
export async function build(ctx){
  const fr=frame(ctx.FIELD),H=.05,live=new THREE.Group(),bm=ballMesh(),dist=()=>ctx.cam.position.distanceTo(bm.position);
  const snd=(k,v)=>{const g=1/(1+(dist()/8)**2);if(g<.006)return;const B=ctx.beep;if(k==='kick'){const a=g*clamp(v/16,.25,1);B(170,0,.09,.5*a,'sine',62);B(420,0,.035,.16*a,'triangle',120)}else if(k==='touch'){if(g>.04)B(140,0,.05,.13*g*clamp(v/6,.4,1.4),'sine',70)}else if(k==='bounce')B(120,0,.07,.22*g*clamp(v/7,.2,1),'sine',65);else if(k==='wall')B(105,0,.1,.3*g*clamp(v/9,.2,1),'sine',55);else if(k==='post'){const a=g*clamp(v/12,.2,1);B(612,0,.5,.13*a,'sine',606);B(1490,0,.28,.07*a,'sine',1480);B(190,0,.06,.3*a,'sine',90)}};
  const m=new Match({seed:1+(Math.random()*1e5|0),walls:fr.W,onSound:snd});
  const list=m.p.map((p,i)=>{const T=TEAMS[p.team],n=p.n-1,gk=p.gk;return{k:gk?p.team:T.k[n],shirt:gk?T.gk[0]:T.s[n],shorts:gk?T.gk[1]:T.p[n],tone:.42+((i*7)%10)*.05,s:.95+((i*37)%11)*.009+(gk?.03:0),h:H,mixes:[['idle',1],['walk',0,0],['jog',0,0],['run',0,0],['fast',0,0],['crouch',0],['cheer',0]]}});
  const sq=new Players(ctx.PP,list),view=new View(m,sq,fr,H);live.add(sq.g,bm);
  // friends beside the pitch: some sit on the low wall, some stand
  const wy=(x,s)=>{const w=fr.W.find(q=>Math.abs(q[1])>.9&&q[1]*s>0);return(w[2]-w[0]*x)/w[1]};
  const fans=[[-7.2,1,3,1],[-6.4,1,4,1],[-4.9,1,6,1],[2.6,1,3,0],[3.5,1,5,0],[9,-1,4,0],[8.1,-1,3,0],[-12.6,-1,4,1]].map(([x,s,k,sit],i)=>{const y=wy(x,s)-s*(sit?.23:1.25),f=-s*PI/2,[X,Y]=fr.to(x,y);return{x,y,f,sit,l:0,c:0,o:{k,x:X,y:Y,f:f+fr.a,shirt:k===5?'#7a2f5a':null,tone:.45+i*.06,s:.96+i%3*.03,mixes:[['idle',1-sit],['sit',sit],['talk',0],['clap',0],['cheer',0]],h:H+(sit?.2:0)}}});
  const fq=new Players(ctx.PP,dress(fans.map(f=>f.o),'watching',true));live.add(fq.g);m.still=fans.map(f=>[f.x,f.y]);fans.forEach((f,i)=>f.a=fq.a[i]);
  const crowd=dt=>{fans.forEach((f,i)=>{const b=m.b,a=f.a,go=m.cheer>i*.13&&m.cheer<3-i*.09,X=a.mixes,s=(k,v)=>X[k][1]+=(v-X[k][1])*Math.min(1,dt*4),talk=!go&&Math.sin(m.t*.37+i*2.4)>.55;f.c+=((go?1:0)-f.c)*Math.min(1,dt*5);
      if(f.sit){/* clap while sitting */const g=.045+.12*Math.abs(Math.sin(m.t*(8.5+i*.4)+i)),C=Math.cos(f.f),S=Math.sin(f.f);for(const[n,l]of[['R',-g],['L',g]]){const T=a[n]||(a[n]={p:V(),w:0});view.w(f.x+C*.33-S*l,f.y+S*.33+C*l,1.36,T.p);T.w=f.c}}else{s(0,go?0:talk?.1:1);s(2,talk?1:0);s(3,go&&i%2===0?1:0);s(4,go&&i%2?1:0)}
      const w=wrap(Math.atan2(b.y-f.y,b.x-f.x)-f.f),l=talk?(i%2?.7:-.7):clamp(w,-1.3,1.3);f.l+=(l-f.l)*Math.min(1,dt*3.5);a.twist=f.l*.3;a.look=clamp(f.l*.7,-1,1);a.pitch=.08});fq.update(dt)};
  // fixed things: always there, also from far away
  ctx.scene.add(markings(ctx,fr,H+.004));const goals=[-1,1].map(s=>new Goal(ctx,fr,s,H)),A=wy(-1,1),Z=wy(10,-1);
  ctx.scene.add(kitBags([['bag',-2.6,A-.75,.5,'#2b3f66'],['bag',-2.05,A-.62,1.4,'#7b2326'],['bag',-1.35,A-.95,2.7,'#3b4148',1],['bag',-8.4,A-.6,-.3,'#4c6a43'],['bag',10.6,Z+.7,2.9,'#26282c'],['bag',11.3,Z+.62,3.4,'#8a5a1f'],['bottle',-3.1,A-.8,0,'#b9d6de'],['bottle',-.75,A-.7,1,'#c4dde3',1],['bottle',-1.75,A-1.15,0,'#4c86b8'],['bottle',10.1,Z+.95,.6,'#b9d6de'],['bottle',1.9,A-.55,2,'#dfe7e6']],fr,H));
  const spare=bm.clone();{const[X,Y]=fr.to(-3.7,A-.9);spare.position.set(X,H+R,-Y);spare.rotation.set(1,2,.4)}ctx.scene.add(spare,live);
  const spin=new THREE.Quaternion(),ax=V(),me={x:0,y:0,vx:0,vy:0,on:false};let left=0,half=0,goalsSeen=0;
  const update=dt=>{dt=Math.min(dt,.1);
    // the visitor, if he walks on the grass
    const M=ctx.me,[X,Y]=fr.un(M.x,M.y),on=M.mode!=='fly'&&Math.abs(X)<HL+6&&Math.abs(Y)<HW+4.6;if(on){const f=Math.min(1,dt*12),vx=me.on&&dt?(X-me.x)/dt:0,vy=me.on&&dt?(Y-me.y)/dt:0,ok=hyp(vx,vy)<14;me.vx+=((ok?vx:0)-me.vx)*f;me.vy+=((ok?vy:0)-me.vy)*f;me.x=X;me.y=Y;m.me=me}else m.me=null;me.on=on;m.wet=ctx.time()===3?1:0;
    left+=dt;const b=m.b;let n=0;while(left>1e-4&&n++<7){const h=Math.min(left,1/60);m.step(h);left-=h;if(b.hitNet){goals[b.hitNet.s>0?1:0].hit(b.hitNet);b.hitNet=null}}
    const totalGoals=m.stat.goal[0]+m.stat.goal[1];if(totalGoals>goalsSeen){goalsSeen=totalGoals;/* only for somebody who stands near the pitch, not for somebody who runs past in a race */if(M.mode!=='fly'&&!window.__g?.room&&Math.hypot(Math.max(Math.abs(X)-HL,0),Math.max(Math.abs(Y)-HW,0))<30&&document.getElementById('bell')?.textContent!=='Stop race')dispatchEvent(new CustomEvent('campus',{detail:'football-goal'}))}
    view.update(dt);view.w(b.x,b.y,b.z,bm.position);
    {const w=hyp(b.sx,b.sy,b.sz);if(w>.05){const c=Math.cos(fr.a),s=Math.sin(fr.a),x=b.sx*c-b.sy*s,y=b.sx*s+b.sy*c;ax.set(x/w,b.sz/w,-y/w);spin.setFromAxisAngle(ax,w*dt);bm.quaternion.premultiply(spin)}}
    for(const g of goals)g.update(dt);if((half+=dt)>.03){crowd(half);half=0}};
  // far away, or when nobody looks at it, the match is worked out in fewer pictures but with the same clock
  let wait=0,nth=0;const way=V(),paced=dt=>{wait+=Math.min(dt,.05);const c=ctx.cam,p=c.position,x=fr.c[0]-p.x,z=-fr.c[1]-p.z,d=hyp(x,z),r=hyp(HL,HW)+4;let e=1;
    if(d>50){e=d>90?3:2;c.getWorldDirection(way);const l=hyp(way.x,way.z)||1,a=Math.acos(clamp((way.x*x+way.z*z)/l/d,-1,1))-Math.asin(Math.min(1,r/d));if(Math.abs(way.y)<.5&&a>Math.atan(Math.tan(c.fov/114.6)*c.aspect)+.15)e=4}
    if(++nth%e&&wait<.06)return;const t=wait;wait=0;update(t)};
  update(.001);goalsSeen=m.stat.goal[0]+m.stat.goal[1];crowd(.03);
  return{c:fr.c,range:150,live,play:[sq.g,bm]/* the running match, hidden while somebody takes penalties */,update:paced,m,view,goals,fr,fans}}
