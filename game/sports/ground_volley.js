// Volleyball, six a side, on the wide ground. Every touch is planned: the ball leaves one player's hands and comes down on the next player's.
import * as THREE from 'three';
import {Players,V,G,turn,lerp,clamp,ease} from './ground_people.js';
import {person,setup,place,perform,drive,jump,spread,Ball,Y0} from './ground_move.js';
export const VC=[81.6,79.9],VA=-.1665,NET=2.43,BR=.105,REACH=2.04;
const cu=Math.cos(VA),su=Math.sin(VA);
// court places: u along the court (east +), v to the south
export const cx=(u,v)=>VC[0]+cu*u+su*v,cy=(u,v)=>VC[1]+su*u-cu*v,W=(u,v,h)=>V(cx(u,v),Y0+h,-cy(u,v)),toU=(x,y)=>(x-VC[0])*cu+(y-VC[1])*su,toV=(x,y)=>(x-VC[0])*su-(y-VC[1])*cu;
const R=Math.random,rr=(a,b)=>a+R()*(b-a),pick=l=>l[R()*l.length|0];
// zones as [distance from net, to the right hand side], seen by the player
const Z={base:{4:[1.7,-3],3:[1.5,0],2:[1.7,3],5:[6.6,-2.9],6:[7.4,0],1:[6.6,2.9]},take:{4:[4.1,-3.4],3:[1.1,.9],2:[4.1,3.4],5:[6.5,-2.7],6:[6.9,.1],1:[6.5,2.8]},wait:{4:[1.05,-2.6],3:[1.05,.1],2:[1.05,2.6],5:[6.1,-3.1],6:[7.3,.1],1:[6.1,3.1]},hit:{4:[3.7,-3.9],3:[1,.9],2:[3.8,3.8],5:[4.9,-2.4],6:[5.6,.4],1:[6.1,2.7]}};
const READY={w:.52,s:.16,d:.13,open:.22,lean:.3,knee:.3,arms:{R:{o:[-.03,-.36,.3]},L:{o:[.03,-.36,.3]}}},LOW={w:.66,s:.2,d:.24,open:.28,lean:.46,knee:.36,arms:{R:{o:[.0,-.4,.36]},L:{o:[0,-.4,.36]}}},NETUP={w:.42,s:0,d:.1,open:.12,lean:.1,knee:.2,arms:{R:{o:[-.02,.02,.32],pole:[-.6,-.8,-.1]},L:{o:[.02,.02,.32],pole:[.6,-.8,-.1]}}},EASY={w:.3,s:.06,d:.02,open:.24,lean:.03,knee:.2,arms:null};
const relax=t=>[t,{o:[0,-.42,.3]}],both=(f,g)=>({R:f(-1),L:f(1),...g});
export function volley(ctx,group,sounds){
  const shirtsA=['#2b5c9e','#f0f0ec','#3a7dbf','#1f3f77','#8fb7dd','#24466f'],shirtsB=['#b3322b','#e8c23c','#d9622b','#7a2430','#f1ece0','#c14a3a'],sh=['#20242b','#2b2f3a','#3d4148','#1a2238','#555a60','#23262b'];
  const mk=(S,i)=>person({k:[0,2,4,0,2,3][(i+(S>0?3:0))%6],shirt:(S<0?shirtsA:shirtsB)[i],shorts:i%6===3&&0?null:sh[(i*2+(S>0?1:0))%6],tone:rr(.45,.9),s:rr(.97,1.05),S,num:i});
  const T=[-1,1].map(S=>({S,rot:0,pts:0,l:Array.from({length:6},(_,i)=>mk(S,i))})),team=S=>T[S<0?0:1],occ=(S,z)=>{const t=team(S);return t.l[(z-1+t.rot)%6]},zone=a=>{const t=team(a.S),i=t.l.indexOf(a);return(i-t.rot%6+6)%6+1};
  const ump=person({k:3,clip:'sit',pose0:'sit',tone:.6,noLoco:true});ump.freeLegs=true;ump.h=Y0+1.08;
  const all=[...T[0].l,...T[1].l],sq=new Players(ctx.PP,[...all,ump]);group.add(sq.g);
  const pt=(S,p,q)=>[cx(S*p,-S*q),cy(S*p,-S*q)],fwd=S=>S<0?VA:VA+Math.PI;
  for(const t of T)for(let z=1;z<=6;z++){const a=occ(t.S,z),q=pt(t.S,...Z.base[z]);a.x=q[0];a.y=q[1];a.f=fwd(t.S);a.st=READY}
  ump.x=cx(0,-6.35);ump.y=cy(0,-6.35);ump.f=VA-Math.PI/2;setup(sq);ump.gazeRate=5;
  const B=new Ball(),bp=V(),tv=V(),mesh=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#f3f1e6';g.fillRect(0,0,512,256);const col=['#f2c31b','#1f57a8','#f3f1e6'];for(let i=0;i<6;i++){for(let k=0;k<3;k++){g.fillStyle=col[(k+(i%2?1:0))%3];g.save();g.translate(i*85.3,(i%2)*20);g.beginPath();g.moveTo(0,k*85);g.bezierCurveTo(30,k*85+26,60,k*85-20,86,k*85+8);g.lineTo(86,k*85+92);g.bezierCurveTo(60,k*85+64,30,k*85+112,0,k*85+86);g.fill();g.restore()}}g.strokeStyle='rgba(30,30,30,.55)';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.moveTo(i*85.3,0);g.lineTo(i*85.3,256);g.stroke()}for(let k=1;k<9;k++){g.beginPath();for(let x=0;x<=512;x+=16)g.lineTo(x,k*28.4+Math.sin(x*.037)*9);g.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.SphereGeometry(BR,28,18),new THREE.MeshStandardMaterial({map:t,roughness:.55}));m.castShadow=true;group.add(m);return m})();
  let now=0,mode='held',holder=null,holdSide='L',tasks=[],serveS=-1,touches=0,phase='idle',last=null,free=V(),log=[],stat={contact:0,maxErr:0,n:0,rallies:0,longest:0,serves:0};
  const later=(t,f)=>{let i=tasks.length;while(i&&tasks[i-1][0]>t)i--;tasks.splice(i,0,[t,f])},ballAt=t=>B.at(t,V());
  const goto=(a,x,y,o={})=>{a.go={x,y,v:3.4,...o}},send=(S,form,o={})=>{for(let z=1;z<=6;z++){const a=occ(S,z);if(a.busy>now)continue;const q=Z[form][z],w=pt(S,q[0]+rr(-.2,.2),q[1]+rr(-.2,.2));goto(a,...w,{v:rr(2.6,3.6),face:fwd(S),...o});a.st=form==='base'?READY:form==='wait'?(z>1&&z<5?NETUP:LOW):form==='take'?(z===3?READY:LOW):READY}};
  const mark=(a,t0,t1)=>{a.busy=t1;a.solo=true;later(t1,()=>{if(a.busy<=now+.02)a.solo=false})};
  const palm=(s,F,up)=>({aim:[-s*0,0,0]});
  // ---- the touches. C = ball centre when it is met, t = that moment
  const plan=(k,a,C,t)=>{log.push({k,a,C,t});if(log.length>40)log.shift()};
  const need=(a,C,t,back,o={})=>{const f=o.f,x=C.x-Math.cos(f)*back+Math.sin(f)*(o.right||0),y=-C.z-Math.sin(f)*back-Math.cos(f)*(o.right||0),d=Math.hypot(x-a.x,y-a.y);goto(a,x,y,{v:Math.max(2.2,Math.min(6,d/Math.max(.25,t-now-.22)*1.25)),face:f});a.acc=d/Math.max(.2,t-now)>2.4?13:9;return d};
  const checks=[],check=(a,s,C,off,k)=>checks.push([a,s,C,off,k]),measure=()=>{while(checks.length){const[a,s,C,off,k]=checks.pop(),e=Math.max(0,a.joint(s+' Hand').distanceTo(C)-off);stat.n++;stat.contact+=e;stat.maxErr=Math.max(stat.maxErr,e);const q=(stat.by||={})[k]||=[0,0,0];q[0]++;q[1]+=e;q[2]=Math.max(q[2],e)}};
  const dig=(a,C,t,from)=>{const f=Math.atan2(-(from.z-C.z),from.x-C.x);need(a,C,t,.52,{f});plan('dig',a,C,t);mark(a,now,t+.35);a.st=LOW;
    later(Math.max(now,t-.34),()=>{const F=V(Math.cos(a.f),0,-Math.sin(a.f)),Lf=V(-Math.sin(a.f),0,-Math.cos(a.f)),low=clamp((1.0-(C.y-Y0))*.6,0,.4),H=(s,up,fo)=>V().copy(C).addScaledVector(F,.05+fo).addScaledVector(Lf,s*.035).add(tv.set(0,-.125+up,0));
      const key=s=>[[t-.13,{p:H(s,-.17,.0),pole:[-s*.35,-.9,-.2]}],[t,{p:H(s,0,0),pole:[-s*.35,-.9,-.2]},'in'],[t+.17,{p:H(s,.26,.08),pole:[-s*.35,-.9,-.2]},'out'],[t+.36,{p:H(s,.24,.06),pole:[-s*.35,-.9,-.2]}],[t+.75,{o:[0,-.4,.34]}]];
      perform(a,now,{R:key(-1),L:key(1),crouch:[[t-.1,.24+low*.5],[t+.17,.08,'out'],[t+.6,.13]],lean:[[t-.05,.42+low*.5],[t+.2,.2],[t+.6,.3]]});later(t,()=>check(a,'R',C,.14,'dig'))})};
  const set=(a,C,t,f)=>{need(a,C,t,.1,{f});plan('set',a,C,t);mark(a,now,t+.45);a.st=READY;
    later(Math.max(now,t-.5),()=>{const Fw=V(Math.cos(f),0,-Math.sin(f)),Lf=V(-Math.sin(f),0,-Math.cos(f)),H=(s,up,fo=0)=>V().copy(C).addScaledVector(Fw,-.05+fo).addScaledVector(Lf,s*.125).add(tv.set(0,-.125+up,0)),
      hold=(s,p)=>({...p,pole:[s*.95,-.35,.25]}),
      key=s=>[[t-.2,hold(s,{p:H(s,-.1)})],[t-.09,hold(s,{p:H(s,-.13)})],[t,hold(s,{p:H(s,0)}),'in'],[t+.15,hold(s,{p:H(s,.2,.06)}),'out'],[t+.35,hold(s,{p:H(s,.14,.05)})],[t+.8,{o:[0,-.4,.32]}]];
      perform(a,now,{R:key(-1),L:key(1),crouch:[[t-.12,.16],[t+.1,-.005,'out'],[t+.7,.08]],lean:[[t-.15,-.08],[t+.1,.0],[t+.7,.25]]});later(t,()=>check(a,'R',C,.185,'set'))})};
  const spike=(a,C,t,dir,soft)=>{const f=Math.atan2(-dir.z,dir.x),f0=fwd(a.S),fb=f0+clamp(turn(f-f0),-.5,.5),jh=clamp(C.y-Y0-REACH,.2,.75),Tj=2*Math.sqrt(2*jh/G),t0=t-Tj*.5,F=V(Math.cos(fb),0,-Math.sin(fb)),Lf=V(-Math.sin(fb),0,-Math.cos(fb));mark(a,now,t+.8);plan('spike',a,C,t);
    // stand at the end of the run up, start late, jump up and a little forward
    const land=[C.x-F.x*.3+Lf.x*.2,-(C.z-F.z*.3+Lf.z*.2)],vj=1.1,tx=land[0]-F.x*vj*Tj*.5,ty=land[1]+F.z*vj*Tj*.5,run=2.6,sx=tx-F.x*run,sy=ty+F.z*run;goto(a,sx,sy,{v:4,face:fb});a.st=READY;
    later(Math.max(now,t0-.95),()=>{a.acc=9;goto(a,tx+F.x*.6,ty-F.z*.6,{v:4.4,face:fb,pass:true})});
    later(t0-.2,()=>{const d=Math.hypot(tx-a.x,ty-a.y);a.go=null;const k=clamp(d/.2,.5,4.5);a.acc=0;a.vx=(tx-a.x)/.2;a.vy=(ty-a.y)/.2;const s=Math.hypot(a.vx,a.vy);if(s>4.6){a.vx*=4.6/s;a.vy*=4.6/s}
      perform(a,now,{R:[[t0-.04,{o:[-.16,-.42,-.38]}],[t0+.12,{o:[-.12,.16,.42]},'io'],[t-.12,{o:[-.3,.3,-.2],pole:[-.9,.25,-.5]}],[t,{p:V().copy(C).addScaledVector(F,-.13).add(tv.set(0,-.15,0)),pole:[-.7,.3,.4]},'in'],[t+.13,{o:[.05,-.1,.55]},'out'],[t+.38,{o:[.2,-.5,.2]}],[t+.75,{o:[0,-.4,.3]}]],
       L:[[t0-.04,{o:[.16,-.42,-.38]}],[t0+.13,{o:[.05,.4,.4]}],[t-.09,{o:[.05,.44,.32]}],[t+.08,{o:[.1,-.12,.32]}],[t+.75,{o:[0,-.4,.3]}]],
       crouch:[[t0-.06,.27],[t0+.03,-.01,'in'],[t+.3,.02]],lean:[[t0-.05,.45],[t0+.12,-.02],[t-.1,-.22],[t+.04,.12,'in'],[t+.2,.42,'out'],[t+.8,.25]],twist:[[t0,0],[t-.11,-.5],[t+.04,.25,'in'],[t+.25,.4],[t+.7,0]]})});
    later(t0,()=>{a.vx=(land[0]-a.x)/(Tj*.5);a.vy=(land[1]-a.y)/(Tj*.5);const sl=Math.hypot(a.vx,a.vy);if(sl>2.6){a.vx*=2.6/sl;a.vy*=2.6/sl}a.f=fb;jump(a,now,Tj,{tuck:.16,back:.3});a.acc=9});
    later(t,()=>check(a,'R',C,.2,'spike'));later(t+Tj*.5+.12,()=>{a.go=null})};
  const C0=(a,q)=>V(...[0,0,0]).copy(W(a.S*.4,-a.S*q,2.4));const block=(a,q,t)=>{const S=a.S,Tj=.6,w=pt(S,.62,q);mark(a,now,t+.75);plan('block',a,C0(a,q),t);goto(a,...w,{v:4,face:fwd(S)});a.acc=9;a.st=NETUP;const t0=t-Tj*.5+.03,k=s=>[[t0-.02,{o:[s*.05,.05,.3],pole:[s*.7,-.6,0]}],[t0+.2,{o:[s*.03,.52,.18]},'out'],[t0+Tj-.12,{o:[s*.03,.54,.2]}],[t0+Tj+.15,{o:[s*.03,.05,.34]}]];
    later(Math.max(now,t0-.25),()=>perform(a,now,{...both(k),crouch:[[t0-.07,.28],[t0+.03,0,'in'],[t0+Tj,.02]],lean:[[t0-.06,.25],[t0+.15,.04],[t0+Tj,.1]]}));later(t0,()=>{a.go=null;a.vx=a.vy=0;jump(a,now,Tj,{tuck:.08,back:.22})})};
  // a stretch or dive that does not reach
  const dive=(a,C,t)=>{const f=Math.atan2(-(C.z+a.y),C.x-a.x),d=Math.hypot(C.x-a.x,-C.z-a.y);a.busy=t+2.4;a.solo=true;plan('dive',a,C,t);goto(a,C.x,-C.z,{v:4.6,pass:true});a.acc=11;const t0=Math.max(now+.12,t-.42);
    later(t0,()=>{a.go={x:a.x,y:a.y,v:0};a.lockF=true;a.f=f;a.vx=Math.cos(f)*3.1;a.vy=Math.sin(f)*3.1;a.acc=5.2;a.freeLegs=true;a.freeRate=12;const e=now;
      perform(a,now,{R:[[e+.28,{o:[.02,.44,.36]}],[e+.55,{o:[-.1,.42,.4]}],[e+1.05,{o:[-.14,.1,.42]}],[e+1.6,{o:[-.05,-.35,.3]}]],L:[[e+.28,{o:[-.02,.4,.34]}],[e+.5,{o:[.2,.2,.42]}],[e+1.05,{o:[.14,.1,.42]}],[e+1.6,{o:[.05,-.35,.3]}]],tilt:[[e+.38,1.4,'io'],[e+.85,1.42],[e+1.2,.75],[e+1.55,0]],up:[[e+.2,.34,'out'],[e+.42,.13,'in'],[e+.85,.12],[e+1.55,0]],lean:[[e+.3,-.25],[e+.85,-.2],[e+1.25,.6],[e+1.8,.2]],crouch:[[e+.3,0],[e+.85,.02],[e+1.2,.4],[e+1.9,.05]]});
      later(e+.95,()=>{for(const s of['R','L']){const q=s==='R'?-.16:.16,b=s==='R'?-.05:.25,x=a.x+Math.cos(f)*(b+.5)-Math.sin(f)*q,y=a.y+Math.sin(f)*(b+.5)+Math.cos(f)*q;a[s+'F'].p.set(x,Y0+.105,-y);a[s+'F'].yaw=f;a[s+'F'].pitch=0;a[s+'F'].sw=null}a.x+=Math.cos(f)*.5;a.y+=Math.sin(f)*.5;a.vx=a.vy=0;a.freeLegs=false;a.freeRate=3.2;a.hold=now+.6});later(e+1.7,()=>{a.lockF=false;a.freeLegs=null;a.solo=false;a.go=null;a.acc=7})})};
  // ---- flight planning
  const cross=(p,q,T,o)=>{B.fly(p,q,T,0,o);const a=toU(p.x,-p.z),b=toU(q.x,-q.z);if(a*b>0)return 9;let l=0,h=T;for(let i=0;i<24;i++){const m=(l+h)/2,w=B.at(m,tv),u=toU(w.x,-w.z);(u*a>0)?l=m:h=m}return B.at(l,tv).y-Y0};
  const over=(p,q,T,o,cl=.2)=>{for(let i=0;i<40&&cross(p,q,T,o)<NET+cl;i++)T+=.03;return T};
  const near=(S,x,y,not)=>{let b=null,m=99;for(const a of team(S).l){if(a===not)continue;const d=Math.hypot(a.x-x,a.y-y);if(d<m){m=d;b=a}}return[b,m]};
  const launch=(p,q,T,o)=>{B.fly(p,q,T,now,o);mode='fly';sounds?.('ball',p)};
  function cross2(a,C,kind){ // ball goes over the net
    const S=a.S,O=-S;touches=0;const hard=kind==='spike',o=hard?{k:.1,g:12.2}:kind==='serve'?{k:.14,g:10.6}:{k:.12};
    const x=R(),fault=kind==='serve'?x<.07:hard?x<.07:x<.02,blk=hard&&!fault&&x<.2&&a.blockers?.length,kill=hard&&!fault&&!blk&&x<.44||kind==='serve'&&x>.965||kind==='tip'&&x<.5;
    a.spin=hard?18:8;
    if(blk){const b=a.blockers[0],P=W(b.S*.1+0,toV(C.x,-C.z)+rr(-.2,.2),2.62),Tn=.07;launch(C,P,Tn,o);later(now+Tn,()=>{const q=W(S*rr(.9,2.4),toV(C.x,-C.z)+rr(-1,1),BR),To=.42;launch(P,q,To,{k:.1});const[n]=near(S,q.x,-q.z,a);if(n&&n.busy<now)dive(n,q,now+To);later(now+To,()=>point(O,q))});return}
    if(fault){if(kind==='serve'&&R()<.5){const P=W(S*.12,toV(C.x,-C.z)*.4+rr(-1,1),rr(1.75,2.3)),Tn=.62;launch(C,P,Tn,o);later(now+Tn,()=>{B.shoot(P,V(cu*S*.9,-.4,-su*S*.9),now);later(now+.55,()=>point(O,ballAt(now)))});return}
      const q=W(O*rr(9.7,11),rr(-4,4),BR);let Tn=over(C,q,hard?.62:1.15,o,.12);launch(C,q,Tn,o);send(O,'wait');later(now+Tn,()=>point(O,q));return}
    // aim close to a defender, or away from everyone
    let q,best;const def=[5,6,1,kind==='serve'?4:5,kind==='serve'?2:6].map(z=>occ(O,z));
    if(kill){let m=-1;for(let i=0;i<14;i++){const p=[O*rr(2.6,8.6),rr(-4.1,4.1)],w=W(...p,BR),d=near(O,w.x,-w.z)[1];if(d>m&&d<2.6){m=d;q=w}}q||=W(O*8,3.8,BR);const Tn=over(C,q,hard?Math.max(.42,C.distanceTo(q)/14.5):kind==='tip'?.8:1.1,o,hard?.08:.2);launch(C,q,Tn,o);const[n,d]=near(O,q.x,-q.z);if(d<2.7&&n.busy<now)dive(n,q,now+Tn);later(now+Tn,()=>point(S,q));return}
    best=pick(def);const dist=kind==='serve'?rr(.2,1.4):rr(.1,.8),an=R()*6.28;let u=clamp(Math.abs(toU(best.x,best.y))+Math.cos(an)*dist,3.2,8.3),v=clamp(toV(best.x,best.y)+Math.sin(an)*dist,-3.9,3.9);q=W(O*u,v,rr(.72,.95));
    let Tn=over(C,q,hard?C.distanceTo(q)/13:kind==='serve'?rr(1.05,1.25):kind==='tip'?.95:1.5,o,hard?.06:.22);launch(C,q,Tn,o);send(O,kind==='serve'||kind==='free'?'take':'wait');if(!hard)send(S,'base');const[n]=near(O,q.x,-q.z);later(now,()=>{dig(n,q,now+Tn,C);later(now+Tn,()=>touched(n,q,'dig'))})}
  function touched(a,C,kind){last=a;stat.touch=(stat.touch||0)+1;rally++;const S=a.S;
    if(kind==='dig'){const bad=R()<.05;touches=1;if(bad){const q=W(S*rr(3,9),pick([-1,1])*rr(5.4,7.4),BR);launch(C,q,1.25);const[n]=near(S,q.x,-q.z,a);if(n.busy<now)dive(n,q,now+1.25);later(now+1.25,()=>point(-S,q));return}
      let s=occ(S,3);if(s===a||s.busy>now)s=occ(S,2)===a?occ(S,4):occ(S,2);const qw=pt(S,rr(.75,1.5),rr(.1,1.5)),Q=V(qw[0],Y0+rr(2.05,2.16),-qw[1]),Tn=rr(1.15,1.4);launch(C,Q,Tn);send(S,'hit');send(-S,'wait');const q4=R()<.68,f=fwd(S)+(q4?1.25:-1.25)*1+(q4?0:0);s.toLeft=q4;
      set(s,Q,now+Tn,fwd(S)+1.2);later(now+Tn,()=>touched(s,Q,'set'));return}
    if(kind==='set'){touches=2;let h=occ(S,a.toLeft?4:2);if(h===a||h.busy>now)h=occ(S,a.toLeft?2:4);if(h===a||h.busy>now)h=near(S,cx(S*3,0),cy(S*3,0),a)[0];const side=h===occ(S,4)||toV(h.x,h.y)*-S<0?-1:1,qw=pt(S,rr(.62,.85),side*rr(2.5,3.4)),jh=rr(.5,.64),Q=V(qw[0],Y0+REACH+jh,-qw[1]),Tn=rr(1.2,1.42);launch(C,Q,Tn);const x=R(),kd=x<.82?'spike':'tip',tg=W(-S*6.5,toV(Q.x,-Q.z)*-.3+rr(-2,2),1),D=tg.sub(Q).setY(0).normalize();spike(h,Q,now+Tn,D,kd==='tip');
      const vq=toV(Q.x,-Q.z),bl=[2,3,4].map(z=>occ(-S,z)).filter(b=>b.busy<now).sort((x,y)=>Math.abs(toV(x.x,x.y)-vq)-Math.abs(toV(y.x,y.y)-vq)).slice(0,R()<.6?2:1);h.blockers=bl;send(-S,'wait');bl.forEach((b,i)=>block(b,S*(vq+(i?-.72*Math.sign(vq):0)),now+Tn+.04));later(now+Tn,()=>touched(h,Q,kd));
      later(now+.2,()=>{for(const z of[5,6,1]){const b=occ(S,z);if(b.busy<now){const w=pt(S,z===6?4.2:4.6,clamp(side*2.2+(z===6?0:z===5?-1.6:1.6),-3.8,3.8));goto(b,...w,{v:3,face:fwd(S)});b.st=LOW}}});return}
    cross2(a,C,kind);stat.cross=(stat.cross||0)+1}
  let rally=0,score=[0,0];
  function point(S,q){stat.rallies++;stat.longest=Math.max(stat.longest,rally);rally=0;phase='dead';const t=team(S);t.pts++;score=T.map(q=>q.pts);if(T.some(q=>q.pts>=25&&Math.abs(T[0].pts-T[1].pts)>1))for(const q of T)q.pts=0;api.onScore?.(score,S);sounds?.('whistle');sounds?.('ball',q);
    // loose ball rolls on
    mode='free';free.copy(B.vel(now,tv));bp.copy(ballAt(now));if(bp.y<Y0+BR+.03){free.y=Math.abs(free.y)*.55;free.x*=.62;free.z*=.62}const change=S!==serveS;
    later(now+.25,()=>{const up=(S<0?1:-1)>0;perform(ump,now,{R:[[now+.35,{o:up?[-.55,.05,.05]:[-.1,-.4,.2]}],[now+1.6,{o:up?[-.55,.05,.05]:[-.1,-.4,.2]}],[now+2.1,{o:[-.05,-.45,.25]}]],L:[[now+.35,{o:up?[.1,-.4,.2]:[.55,.05,.05]}],[now+1.6,{o:up?[.1,-.4,.2]:[.55,.05,.05]}],[now+2.1,{o:[.05,-.45,.25]}]]})});
    const cheer=[...t.l].filter(a=>a.busy<now+.6),mid=pt(S,3.4,0);cheer.sort((a,b)=>Math.hypot(a.x-mid[0],a.y-mid[1])-Math.hypot(b.x-mid[0],b.y-mid[1]));
    later(now+.3,()=>{for(const a of all)a.st=EASY;
      for(const a of cheer.slice(0,4)){const i=cheer.indexOf(a),an=i*1.57+.5;goto(a,mid[0]+Math.cos(an)*.62,mid[1]+Math.sin(an)*.62,{v:2.2,face:an+Math.PI,walk:true})}
      cheer.slice(4).forEach(a=>later(now+.1,()=>{if(a.busy<now)perform(a,now,both(s=>[[now+.3,{o:[s*.15,.5,.1]}],[now+.9,{o:[s*.12,.48,.12]}],[now+1.4,{o:[s*.05,-.5,.08]}]],{}))}));
      for(const a of team(-S).l)if(a.busy<now&&R()<.7){const w=pt(-S,rr(3,6.5),rr(-3,3));goto(a,...w,{v:1.1,walk:true,face:null})}});
    // high fives: pairs across the small ring, hands meet in the middle
    const four=cheer.slice(0,4);if(four.length===4)for(const[i,j,d]of[[0,2,1.75],[1,3,2.15]])later(now+d,()=>{const a=four[i],b=four[j],h=Math.hypot(a.x-b.x,a.y-b.y);if(h>1.7)return;const m=V((a.x+b.x)/2,Y0+1.72,-(a.y+b.y)/2);for(const q of[a,b]){const s=V((q.x-m.x),0,-q.y-m.z).normalize();q.f=q.f;perform(q,now,{R:[[now+.22,{o:[-.22,.3,.1]}],[now+.42,{p:V().copy(m).addScaledVector(s,.07)},'in'],[now+.5,{p:V().copy(m).addScaledVector(s,.09).add(tv.set(0,.02,0))}],[now+.9,{o:[-.06,-.48,.12]}]]})}later(now+.42,()=>sounds?.('clap',m))});
    // somebody brings the ball back
    if(change){serveS=S;later(now+2.9,()=>{t.rot++})}
    later(now+.8,()=>fetch())}
  function fetch(){const s=serveS,c=all.filter(a=>a.busy<now).map(a=>[Math.hypot(a.x-bp.x-free.x*.8,a.y+bp.z+free.z*.8)+(cheering(a)?3:0),a]).sort((a,b)=>a[0]-b[0])[0];const a=c?c[1]:all[0];a.busy=now+30;a.solo=true;a.chase=true;phase='fetch';a.t0=now}
  const cheering=a=>a.S===serveS&&phase==='dead';
  function chase(a){const d=Math.hypot(a.x-bp.x,a.y+bp.z);const px=bp.x+free.x*.25,py=-bp.z-free.z*.25,f=Math.atan2(py-a.y,px-a.x);goto(a,px-Math.cos(f)*.36,py-Math.sin(f)*.36,{v:d>3?3.6:1.9,face:f,walk:d<3});a.acc=6;a.st=EASY;
    if(d<.62&&Math.hypot(free.x,free.z)<1.1||now-a.t0>9){a.chase=false;a.go=null;free.set(0,0,0);const t=now+.5;perform(a,now,{R:[[t,{p:()=>V(bp.x-Math.sin(a.f)*-.0+Math.sin(a.f)*.1,bp.y+.02,bp.z+Math.cos(a.f)*.1)}],[t+.55,{o:[.12,-.34,.32]}]],L:[[t,{p:()=>V(bp.x-Math.sin(a.f)*.1,bp.y+.02,bp.z-Math.cos(a.f)*.1)}],[t+.55,{o:[-.12,-.34,.32]}]],crouch:[[t,.34],[t+.55,.02]],lean:[[t,.95],[t+.6,.05]]});
      later(t,()=>{mode='held';holder=a;holdSide='B'});later(t+.7,()=>bring(a))}}
  function bring(a){const s=occ(serveS,1),q=pt(serveS,9.75,rr(1.6,3));goto(s,...q,{v:2,walk:true,face:fwd(serveS)});s.st=EASY;s.busy=Math.max(s.busy||0,now+3);home2();
    if(a===s){a.busy=now+1;later(now+.1,()=>{goto(a,...q,{v:2.6,face:fwd(serveS)})});wait(()=>Math.hypot(a.x-q[0],a.y-q[1])<.25,()=>ready(a),9);return}
    const f=Math.atan2(s.y-a.y,s.x-a.x);goto(a,a.x,a.y,{v:1,face:f});a.holdBall=true;wait(()=>Math.hypot(s.x-q[0],s.y-q[1])<1.2&&Math.abs(turn(a.f-f))<.5,()=>{const f2=Math.atan2(s.y-a.y,s.x-a.x);s.go.face=f2+Math.PI;const t=now+.5,D=Math.hypot(s.x-a.x,s.y-a.y);perform(a,now,{R:[[t-.12,{o:[.08,-.42,-.02]}],[t,{o:[.12,-.16,.46]},'in'],[t+.2,{o:[.05,.05,.5]}],[t+.7,{o:[-.05,-.5,.08]}]],L:[[t-.12,{o:[-.08,-.42,-.02]}],[t,{o:[-.12,-.16,.46]},'in'],[t+.2,{o:[-.05,.05,.5]}],[t+.7,{o:[.05,-.5,.08]}]],lean:[[t-.1,.35],[t+.1,.05],[t+.5,.03]],crouch:[[t-.1,.14],[t+.05,.02],[t+.4,.02]]});
      later(t,()=>{const c=()=>V(s.x+Math.cos(s.f)*.36,Y0+1.22,-(s.y+Math.sin(s.f)*.36)),Tn=clamp(.45+D*.075,.6,1.6),C=c();launch(held(a,V()),C,Tn);a.holdBall=false;a.busy=now+.4;a.solo=false;goto(s,s.x,s.y,{v:1,face:f2+Math.PI});const t2=now+Tn;later(t2-.35,()=>perform(s,now,both(sg=>[[t2-.05,{p:V().copy(C).add(tv.set(-Math.sin(s.f)*sg*.13,0,-Math.cos(s.f)*sg*.13))}],[t2+.15,{o:[-sg*.1,-.34,.3]}]])));later(t2,()=>{mode='held';holder=s;holdSide='B';sounds?.('clap',C);later(now+.25,()=>{goto(s,...q,{v:2,walk:true,face:fwd(serveS)});wait(()=>Math.hypot(s.x-q[0],s.y-q[1])<.2,()=>ready(s),6)})})})},8)}
  const wait=(c,f,max)=>{const e=now+max,k=()=>{c()||now>e?f():later(now+.1,k)};k()};
  function home2(){phase='set';for(const t of T)for(let z=1;z<=6;z++){const a=occ(t.S,z);if(a.busy>now||t.S===serveS&&z===1)continue;const q=Z[t.S===serveS?'base':'take'][z],w=pt(t.S,q[0]+rr(-.2,.2),q[1]+rr(-.2,.2));later(now+rr(0,.8),()=>{if(a.busy<now){goto(a,...w,{v:rr(1.2,1.9),walk:true,face:fwd(t.S)});a.st=EASY}})}}
  const held=(a,out)=>{const r=a.joint('R Hand',out),l=a.joint('L Hand',tv);if(holdSide==='B')return r.add(l).multiplyScalar(.5).add(tv.set(Math.cos(a.f)*.05,.03,-Math.sin(a.f)*.05));return r.copy(a.joint('L Hand',tv)).add(tv.set(Math.cos(a.f)*.07,.1,-Math.sin(a.f)*.07))};
  function ready(a){a.busy=now+20;a.solo=true;phase='serve';stat.serves++;const S=serveS,f=fwd(S);goto(a,a.x,a.y,{v:.5,face:f+.0});a.st={...EASY,s:.3,w:.3};
    // two bounces on the ground, a look, then toss and hit
    let t=now+.5;const n=1+(R()*2|0);perform(a,now,{R:[[now+.3,{o:[.02,-.33,.4]}],[t+n*.95+.4,{o:[.02,-.33,.4]}]],L:[[now+.3,{o:[-.1,-.34,.34]}],[t+n*.95+.4,{o:[-.1,-.36,.34]}]],lean:[[now+.3,.22],[t+n*.95,.2]]});
    for(let i=0;i<n;i++){const s=t+i*.95;later(s,()=>{const p=held(a,V()),g0=V(p.x+Math.cos(a.f)*.1,Y0+BR,p.z-Math.sin(a.f)*.1),dn=.3;B.fly(p,g0,dn,now,{});mode='fly';perform(a,now,{R:[[now+.12,{o:[.0,-.5,.42]},'out'],[now+.45,{o:[.02,-.42,.42]}],[now+.75,{o:[.02,-.33,.4]}]],lean:[[now+.15,.32],[now+.7,.22]]});later(now+dn,()=>{sounds?.('ball',g0);const up=.34,q=held(a,V());B.fly(g0,q,up,now,{});later(now+up,()=>{mode='held';holder=a;holdSide='B'})})})}
    const t1=t+n*.95+.5;later(t1,()=>{for(const q of T)for(let z=1;z<=6;z++){const b=occ(q.S,z);if(b!==a){b.st=q.S===S?READY:z===3?READY:LOW;if(b.busy<now)goto(b,...pt(q.S,...Z[q.S===S?'base':'take'][z]),{v:2,face:fwd(q.S)})}}sounds?.('whistle');
      const tk=now+.62,ft=1.02,F=V(Math.cos(f),0,-Math.sin(f)),Lf=V(-Math.sin(f),0,-Math.cos(f)),hit=tk+ft,C=V(a.x,Y0+2.15,-a.y).addScaledVector(F,.42).addScaledVector(Lf,-.16),P0=V(a.x,Y0+1.5,-a.y).addScaledVector(F,.5).addScaledVector(Lf,.02);holdSide='B';
      plan('serve',a,C,hit);const e=now;perform(a,now,{L:[[e+.3,{o:[-.06,-.42,.32]}],[tk,{p:V().copy(P0).add(tv.set(0,-.1,0)).addScaledVector(F,-.05)},'in'],[tk+.22,{o:[-.05,.4,.4]},'out'],[hit-.12,{o:[.0,.34,.42]}],[hit+.12,{o:[.05,-.25,.25]}],[hit+.7,{o:[.05,-.45,.2]}]],
        R:[[e+.3,{o:[.05,-.38,.3]}],[tk,{o:[-.18,-.2,.12]}],[hit-.3,{o:[-.32,.26,-.2],pole:[-.9,.1,-.4]}],[hit-.13,{o:[-.3,.22,-.27],pole:[-.9,.3,-.3]}],[hit,{p:V().copy(C).addScaledVector(F,-.13).add(tv.set(0,-.15,0)),pole:[-.7,.3,.4]},'in'],[hit+.14,{o:[.12,-.1,.54]},'out'],[hit+.45,{o:[.2,-.48,.2]}],[hit+.9,{o:[-.05,-.46,.2]}]],
        lean:[[tk-.1,.18],[tk+.3,-.1],[hit-.12,-.2],[hit+.05,.1,'in'],[hit+.25,.4],[hit+.9,.2]],twist:[[tk,-.1],[hit-.15,-.55],[hit+.05,.2,'in'],[hit+.3,.35],[hit+.9,0]],crouch:[[tk-.2,.1],[tk+.2,.02],[hit-.25,.1],[hit,-.005],[hit+.4,.06]]});
      a.hold=hit+.5;a.plan=[{s:'L',x:a.x+Math.cos(f)*.55-Math.sin(f)*.14,y:a.y+Math.sin(f)*.55+Math.cos(f)*.14,yaw:f,t0:hit-.42,t1:hit-.14,lift:.08}];later(hit-.4,()=>{a.go={x:a.x+Math.cos(f)*.24,y:a.y+Math.sin(f)*.24,v:.9,face:f}});
      later(tk-.02,()=>{holdSide='L2'});later(tk,()=>{B.fly(held(a,V()),C,ft,now,{});mode='fly'});
      later(hit,()=>{check(a,'R',C,.2,'serve');phase='play';a.busy=now+.45;a.solo=false;touched(a,C,'serve')});later(hit+.5,()=>{const w=pt(S,...Z.wait[1]);if(a.busy<now+.2)goto(a,...w,{v:3.4,face:f});a.st=LOW})})}
  const api={sq,all,stat,mesh,B,ump,log,get mode(){return mode},get phase(){return phase},get bp(){return bp},team:T,onScore:null,get score(){return score},
    start(){holder=occ(-1,1);holdSide='B';mode='held';const a=holder,q=pt(-1,9.75,2.4);place(a,...q,fwd(-1));for(let z=1;z<=6;z++){const b=occ(1,z),w=pt(1,...Z.take[z]);place(b,...w,fwd(1))}later(now+.4,()=>ready(a))},
    update(dt,t){now=t;while(tasks.length&&tasks[0][0]<=now)tasks.shift()[1]();
      if(mode==='fly')B.at(now,bp);else if(mode==='free'){free.y-=G*dt;bp.addScaledVector(free,dt);if(bp.y<Y0+BR){bp.y=Y0+BR;if(free.y<-.6){free.y*=-.62;free.x*=.8;free.z*=.8}else free.y=0;const k=Math.exp(-dt*.75);free.x*=k;free.z*=k}
        // the kerb before the parked cars, and rough grass on the other sides
        const v=toV(bp.x,-bp.z),u=toU(bp.x,-bp.z);if(v>7.6){const e=v-7.6;bp.x-=su*e;bp.z-=cu*e;const n=free.x*su+free.z*cu;if(n>0){free.x-=su*n*1.3;free.z-=cu*n*1.3}}if(Math.abs(u)>12||v<-7){const k=Math.exp(-dt*3);free.x*=k;free.z*=k}}
      for(const a of all){if(a.chase)chase(a);const toBall=mode==='held'&&holder===a?null:bp;a.gaze=toBall;if(a===holder&&mode==='held'&&phase==='serve')a.gaze=W(-a.S*5,0,1.4);drive(a,dt,now)}ump.gaze=bp;drive(ump,dt,now);spread(all,.6);sq.update(dt);measure();
      if(mode==='held'&&holder)held(holder,bp);mesh.position.copy(bp);if(mode==='held')B.w.set(0,0,0);else if(mode==='free')B.w.set(-(-free.z)*-1/BR,0,-free.x/BR);else{const v=B.vel(now,tv);B.w.set(v.z,0,-v.x).multiplyScalar(last?.spin?1.6:.5)}B.spin(dt,mesh)}};
  return api}
