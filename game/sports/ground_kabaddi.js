// Kabaddi on red soil in front of the boys hostel, seven a side: raids, the chain of hands, touches, tackles, escapes.
import * as THREE from 'three';
import {Players,V,turn,lerp,clamp,ease} from './ground_people.js';
import {person,setup,place,perform,drive,spread,jump,Y0,stopAct} from './ground_move.js';
export const KC=[74.5,131.2],KA=Math.atan2(14.5,56.3);
const c0=Math.cos(KA),s0=Math.sin(KA);
// court places: s along the long side (east +), t to the north
export const kx=(s,t)=>KC[0]+c0*s-s0*t,ky=(s,t)=>KC[1]+s0*s+c0*t,kS=(x,y)=>(x-KC[0])*c0+(y-KC[1])*s0,kT=(x,y)=>-(x-KC[0])*s0+(y-KC[1])*c0;
const R=Math.random,rr=(a,b)=>a+R()*(b-a),both=(f,g={})=>({R:f(-1),L:f(1),...g});
const EASY={w:.32,s:.05,d:.02,open:.24,lean:.04,knee:.22,arms:null},KNEES={w:.56,s:.05,d:.17,open:.28,lean:.62,knee:.34,arms:{R:{o:[.02,-.5,.18],pole:[-.9,-.2,-.3]},L:{o:[-.02,-.5,.18],pole:[.9,-.2,-.3]}}},GUARD={w:.62,s:.14,d:.19,open:.3,lean:.36,knee:.4,arms:{R:{o:[-.1,-.36,.34]},L:{o:[.1,-.36,.34]}}},RAID={w:.76,s:.2,d:.28,open:.34,lean:.56,knee:.5,arms:{R:{o:[-.26,-.26,.38]},L:{o:[.26,-.26,.38]}}},LINK={w:.6,s:.12,d:.17,open:.28,lean:.32,knee:.36,arms:null};
export function kabaddi(ctx,group,sounds){
  const mk=(S,i)=>person({k:[2,0,2,2,0,2,2][i],shirt:S<0?'#1b2747':'#ecebe6',shorts:S<0?'#15181f':'#1f2f5c',tone:rr(.5,.92),s:rr(.97,1.05),S,num:i,foot:'x'});
  const T=[-1,1].map(S=>({S,pts:0,l:Array.from({length:7},(_,i)=>mk(S,i)),out:[]}));for(const t of T)for(const a of t.l){const q=a.tone;a.foot=new THREE.Color(.4*(1-.42*q),.235*(1-.56*q),.155*(1-.66*q)).getStyle()}
  const team=S=>T[S<0?0:1],ref=person({k:3,shirt:'#dfe3e6',shorts:'#23262c',tone:.6}),pl=[...T[0].l,...T[1].l],all=[...pl,ref],sq=new Players(ctx.PP,all);group.add(sq.g);
  const at=(S,p,q)=>[kx(S*p,q),ky(S*p,q)],goto=(a,x,y,o={})=>{a.go={x,y,v:2,...o}},P=a=>a.S?kS(a.x,a.y):0,active=S=>team(S).l.filter(a=>!a.isOut),faceMid=S=>KA+(S<0?0:Math.PI);
  for(const t of T)t.l.forEach((a,i)=>{const q=at(t.S,rr(3,5),-3.3+i*1.1);a.x=q[0];a.y=q[1];a.f=faceMid(t.S);a.st=EASY});ref.x=kx(0,6);ref.y=ky(0,6);ref.f=KA-Math.PI/2;ref.st=EASY;setup(sq);
  let now=0,tasks=[],phase='wait',att=-1,raider=null,wp=null,tEnd=0,wpT=0,touched=new Set(),hold=[],t0=0,nextTouch=0,result='',lastR={'-1':-1,'1':-1};const log=[],stat={raids:0,res:{},minGap:9,maxOut:0,touchGap:[],holdGap:0,low:9};
  const later=(t,f)=>{let i=tasks.length;while(i&&tasks[i-1][0]>t)i--;tasks.splice(i,0,[t,f])},show=()=>api.onScore?.(T[0].pts,T[1].pts,`Out: ${T[0].out.length} / ${T[1].out.length}`),mark=(k,a)=>{log.push({k,a,t:now});if(log.length>40)log.shift()};
  // people who are out sit in a line beside their half
  const seat=a=>{const i=team(a.S).out.indexOf(a);return at(a.S,1.4+i*.85,-6.7)};
  const goOut=a=>{const t=team(a.S);if(a.isOut)return;a.isOut=true;t.out.push(a);free(a);const q=seat(a);goto(a,...q,{v:1.5,walk:true,face:KA+Math.PI/2});a.st=EASY;a.sitting=0;stat.maxOut=Math.max(stat.maxOut,t.out.length)};
  const revive=(S,n)=>{const t=team(S);for(let i=0;i<n&&t.out.length;i++){const a=t.out.shift();a.isOut=false;a.sitWant=false;later(now+.7,()=>{if(!a.isOut){const q=at(S,rr(3,5),rr(-3,1));goto(a,...q,{v:2,walk:true,face:faceMid(S)})}})}t.out.forEach(a=>{if(!a.sitting)goto(a,...seat(a),{v:1.4,walk:true,face:KA+Math.PI/2})})};
  const free=a=>{a.solo=a.lockF=a.noLoco=false;a.freeLegs=null;a.plan=[];a.hold=0;a.acc=7;a.gap=undefined;a.onHold=false};
  // ground sitting: hips down, shins crossed in front
  const sitDown=(a,dt)=>{const w=a.isOut&&a.sitWant!==false&&a.go&&Math.hypot(a.x-a.go.x,a.y-a.go.y)<.12&&Math.abs(turn(a.f-(KA+Math.PI/2)))<.2;a.sitting=clamp((a.sitting||0)+(w?dt/.9:-dt/.7));if(a.sitting>0)a.noLoco=true;else if(a.isOut||a.sitWant===false)a.noLoco=false};
  const sitPose=a=>{const k=ease(a.sitting);if(k<=0)return;a.crouch=lerp(a.crouch,.75,k);a.lean=lerp(a.lean,.3,k);a.hz=lerp(a.hz,-.12,k);const c=Math.cos(a.f),s=Math.sin(a.f);for(const q of['R','L']){const g=q==='R'?-1:1,f=a[q+'F'],x=-g*.1,z=.3+(g>0?.07:0);a.sf||={};const T=a.sf[q]||={p:V(),w:1,yaw:0,pitch:0,open:.3,pole:V()};T.p.copy(f.p).lerp(V(a.x+c*z-s*x,Y0+.085,-(a.y+s*z+c*x)),k);T.yaw=f.yaw+turn(a.f-g*.9-f.yaw)*k;T.w=Math.max(f.w,k);T.pitch=f.pitch*(1-k);T.pole.set(g*lerp(.25,1.2,k),lerp(.05,.45,k),lerp(1,.35,k));a.keepF||={};a.keepF[q]=f;a[q+'F']=T;
      const h=a['T'+q];if(!a.act&&h){a[q]={o:V(-g*-.06,-.42,.3),w:Math.max(h.w,k),p:null,k:0,pole:V(g*.8,-.5,-.2)}}}};
  const unsit=a=>{if(a.keepF){a.RF=a.keepF.R||a.RF;a.LF=a.keepF.L||a.LF;a.keepF=null}};
  // ---------- a raid
  function ready(){phase='ready';hold=[];touched=new Set();for(const a of pl){free(a);if(a.isOut)continue;a.st=a.S===att?EASY:GUARD}
    const l=active(att);let i=(lastR[att]+1)%7;while(team(att).l[i].isOut)i=(i+1)%7;lastR[att]=i;raider=team(att).l[i];goto(raider,...at(att,.75,rr(-1,1)),{v:1.9,walk:true,face:faceMid(att)});raider.gap=.45;
    l.filter(a=>a!==raider).forEach((a,k,q)=>{const w=at(att,3.2+(k%2)*1.2+rr(-.3,.3),(k-(q.length-1)/2)*1.25);goto(a,...w,{v:1.5,walk:true,face:faceMid(att)});later(now+rr(2,3.5),()=>{if(a.S===att&&!a.isOut&&a!==raider)a.st=R()<.6?KNEES:EASY})});
    t0=now}
  function begin(){phase='raid';t0=now;stat.raids++;sounds?.('whistle');raider.st=RAID;raider.noLoco=true;tEnd=now+rr(7,12);wpT=0;nextTouch=now+2;mark('raid',raider);
    const d=active(-att).length,x=R();result=d<2?'touch':x<.36?'tackle':x<.5?'slip':x<.82?'touch':'empty'}
  const defs=()=>active(-att).filter(a=>!a.onHold);
  function chain(dt){const l=defs().sort((a,b)=>a.slot-b.slot),n=l.length;if(phase==='raid'&&n&&l[0].slot===undefined||l.some(a=>a.slot===undefined)){}
    const S=-att,rq=raider?kT(raider.x,raider.y):0,rp=raider?S*kS(raider.x,raider.y):-1;api.cq=lerp(api.cq??0,clamp(rq*.42,-1.3,1.3),Math.min(1,dt*1.6));
    l.forEach((a,i)=>{const u=i-(n-1)/2,m=Math.max(1,(n-1)/2),q=clamp(api.cq+u*1.06,-3.75,3.75);let p=5.35-1.25*(u/m)**2*(n>3?1:.4);const d=Math.hypot(q-rq,p-rp);if(rp>0&&d<2)p+=clamp((2-d)*.75,0,1.05);p=Math.min(p,6.05);const w=at(S,p,q),f=raider?Math.atan2(raider.y-a.y,raider.x-a.x):faceMid(S);if(!(a.recoil>now)){goto(a,...w,{v:phase==='raid'?2.4:1.8,face:faceMid(S)+clamp(turn(f-faceMid(S)),-.6,.6)});a.st=phase==='raid'?LINK:GUARD}a.noLoco=phase==='raid'});
    // hands of neighbours meet half way
    for(let i=0;i<n;i++)for(const e of[-1,1]){const a=l[i],b=l[i+e],s=(e>0)===(S>0)?'R':'L',K='k'+s,L=a.link||={},ok=phase==='raid'&&b&&!a.act&&!b.act&&Math.hypot(a.x-b.x,a.y-b.y)<1.28;L[K]=clamp((L[K]||0)+(ok?dt*3:-dt*5));if(b&&L[K]>0){L[s]||=V();const F=.2;L[s].set((a.x+b.x)/2+Math.cos((a.f+b.f)/2)*F,Y0+.8+.03*Math.sin(now*2+Math.min(a.num,b.num)),-((a.y+b.y)/2+Math.sin((a.f+b.f)/2)*F));L[s+'n']=b}else L[s+'n']=null}}
  const linkArms=a=>{if(a.act||!a.link||a.isOut||a.S===att||a.onHold)return;for(const s of['R','L']){const k=ease(a.link['k'+s]||0);if(k<=0||!a.link[s+'n'])continue;const T=a['T'+s],g=s==='R'?-1:1,p=a.link[s].clone(),h=a.joint(s+' UpperArm',V());p.addScaledVector(h.sub(p).normalize(),.075);a[s]={o:T.o&&T.w>.3?T.o:V(g*.12,-.45,.2),p,k,w:Math.max(T.w,k),pole:V(g*.5,-.8,-.4)}}};
  function raidStep(){const S=-att,a=raider,rp=S*kS(a.x,a.y),rq=kT(a.x,a.y),l=defs();
    const near=l.reduce((m,b)=>{const d=Math.hypot(b.x-a.x,b.y-a.y);return d<m[1]?[b,d]:m},[null,99]);
    if(now>wpT){const home2=tEnd-now<0,deep=now-t0>2.5?rr(2.6,4.1):rr(1,2.2);wp=at(S,home2?0:deep,clamp(rq+(R()<.5?-1:1)*rr(1.2,2.8),-3.4,3.4));wpT=now+rr(.7,1.25)}
    const f=near[0]?Math.atan2(near[0].y-a.y,near[0].x-a.x):faceMid(att);goto(a,...wp,{v:2.3,face:faceMid(att)+clamp(turn(f-faceMid(att)),-.9,.9)});
    if(now>nextTouch&&near[1]<1.75&&near[1]>.6&&!a.act){nextTouch=now+rr(1.1,2);const b=near[0],toe=R()<.35&&near[1]>1.1;mark(toe?'toe':'hand',a);
      if(toe){const g=R()<.5?'R':'L',an=Math.atan2(b.y-a.y,b.x-a.x),L=clamp(near[1]-.35,.7,.98);a.hold=now+.62;a.plan=[{s:g,x:a.x+Math.cos(an)*L,y:a.y+Math.sin(an)*L,yaw:an,t0:now,t1:now+.2,lift:.12,pitch:.1},{s:g,x:a.x+Math.cos(an)*.25,y:a.y+Math.sin(an)*.25,yaw:an,t0:now+.32,t1:now+.55,lift:.1}];a.go={x:a.x,y:a.y,v:.5,face:an};wpT=now+.62;perform(a,now,{lean:[[now+.2,.1],[now+.4,.2],[now+.7,.5]],crouch:[[now+.2,.36],[now+.65,.28]]})}
      else{const g=R()<.6?'R':'L',o=g==='R'?'L':'R',tg=()=>{const q=b.joint(o+' Forearm',V()),h=a.joint(g+' UpperArm',V()),d=q.sub(h);if(d.length()>.6)d.setLength(.6);return d.add(h)};wpT=Math.max(wpT,now+.35);perform(a,now,{[g]:[[now+.24,{p:tg},'out'],[now+.32,{p:tg}],[now+.75,{o:[g==='R'?-.26:.26,-.26,.38]}]],lean:[[now+.22,.92],[now+.75,.56]],twist:[[now+.22,g==='R'?.4:-.4],[now+.7,0]]})}
      const hit=result==='touch'&&now-t0>3&&!touched.size;later(now+.24,()=>{if(phase!=='raid')return;if(hit){touched.add(b);sounds?.('slap',V(b.x,1,-b.y))}const d=Math.atan2(b.y-a.y,b.x-a.x);b.recoil=now+.55;b.go={x:b.x+Math.cos(d)*.5,y:b.y+Math.sin(d)*.5,v:3,face:d+Math.PI};b.st=GUARD;if(hit){tEnd=now+.35;stat.touchGap.push(near[1])}})}
    if((result==='tackle'||result==='slip')&&now-t0>4&&rp>(result==='slip'?1.7:2.7)&&rp<(result==='slip'?2.35:4.3)&&near[1]<2.3&&!a.act)return tackle();
    if(now>tEnd&&!a.act||now>tEnd+1.5)return away()}
  // raider runs home over the middle line, defenders chase to the line
  function away(){phase='away';const a=raider;a.noLoco=false;a.st=EASY;a.hold=0;a.plan=[];a.acc=9;goto(a,...at(att,2.2,kT(a.x,a.y)*.6),{v:4.6,face:null});for(const b of defs()){b.noLoco=false;b.st=GUARD;const d=Math.hypot(b.x-a.x,b.y-a.y);later(now+.12,()=>{if(d<3.2)goto(b,...at(-att,.75,clamp(kT(b.x,b.y),-3.4,3.4)),{v:3.8,face:faceMid(-att)})})}t0=now}
  function tackle(){phase='tackle';mark(result,raider);const a=raider,S=-att,f=faceMid(-att),l=defs().sort((x,y)=>Math.hypot(x.x-a.x,x.y-a.y)-Math.hypot(y.x-a.x,y.y-a.y)),t=now,slip=result==='slip',td=t+.62;stat.res[result]=(stat.res[result]||0)+1;hold=l.slice(0,Math.min(4,l.length));
    a.plan=[];a.hold=0;a.solo=true;a.gap=.2;const rp=S*kS(a.x,a.y),rq=kT(a.x,a.y),low=slip?0:0;// turns for home, gets caught, goes down on the front
    goto(a,...at(S,rp-.35,rq),{v:1.4,face:f});a.tr=9;a.st={...RAID,arms:{R:{o:[-.2,-.1,.46]},L:{o:[.2,-.1,.46]}}};
    const base=()=>[a.x,a.y],J=(n,x,y,z)=>()=>a.joint(n,V()).add(V(x,y,z));
    hold.forEach((b,i)=>{b.onHold=b.solo=true;b.gap=.1;b.noLoco=i>0;b.acc=13;b.link=null;b.plan=[];b.hold=0;b.role=i;if(b.act)stopAct(b);
      const s=i===1?1:i===2?-1:0;b.where=()=>{// along the raider's body: feet, then waist on both sides, then the back
        const c=Math.cos(a.f),n=Math.sin(a.f),dn=ease((now-td)/.45),w=i===0?[-.5,0]:i===3?[lerp(-.42,1.25,dn),lerp(.5,.5,dn)]:[lerp(-.02,.82,dn),s*lerp(.42,.5,dn)];return[a.x+c*w[0]-n*w[1],a.y+n*w[0]+c*w[1],a.f+(i===0?0:i===3?-Math.PI/2:-s*Math.PI/2)]};
      const h=i===0?g=>J((g<0?'R':'L')+' Foot',0,.07,0):i===3?g=>()=>a.joint('Spine2',V()).add(V(g*.1*Math.sin(b.f),.1,g*.1*Math.cos(b.f))):g=>()=>a.joint('Pelvis',V()).add(V(-Math.sin(b.f)*g*.16+Math.cos(b.f)*.02,.1*ease((now-td)/.45),-Math.cos(b.f)*g*.16));
      const ta=t+(i===0?.3:.34+i*.09),e=slip?t+1.75:t+3;b.until=e;b.later=ta;perform(b,now,{R:[[ta-.1,{o:[-.12,-.2,.5]}],[ta,{p:h(-1)}],[e,{p:h(-1)}],[e+.4,{o:[-.05,-.45,.2]}]],L:[[ta-.1,{o:[.12,-.2,.5]}],[ta,{p:h(1)}],[e,{p:h(1)}],[e+.4,{o:[.05,-.45,.2]}]],crouch:[[ta,i===0?.52:.2],[td+.4,.54],[e,.5],[e+.6,.03]],lean:[[ta,i===0?1.15:.75],[td+.45,1.1],[e,1.05],[e+.6,.05]]})});
    // the fall
    later(td,()=>{a.go={x:a.x,y:a.y,v:0};a.noLoco=true;a.lockF=true;a.freeLegs=true;a.freeRate=9;a.acc=2.2;const v=slip?1.35:.75;a.vx=Math.cos(a.f)*v;a.vy=Math.sin(a.f)*v;const e=now,W=(s,z,h)=>{const c=Math.cos(a.f),n=Math.sin(a.f),x0=slip?kx(S*-.12,rq+s*.2):0,y0=slip?ky(S*-.12,rq+s*.2):0;return()=>{if(slip)return V(x0,Y0+.05,-y0);const w=.16*Math.sin(now*5+s);return V(a.x+c*(z+w)-n*s*.24,Y0+h,-(a.y+n*(z+w)+c*s*.24))}},up=slip?1.6:2.7;
      a.up2=true;perform(a,now,both(s=>[[e+.2,{o:[s*.12,.1,.5]}],[e+.5,{p:W(s,1.95,.06)}],[e+up-.2,{p:W(s,1.95,.06)}],[e+up+.4,{o:[s*.14,-.2,.44]}],[e+up+1,{o:[s*.06,-.45,.2]}]],{tilt:[[e+.46,1.42,'in'],[e+up,1.42],[e+up+.4,.72],[e+up+.8,0]],up:[[e+.2,.05],[e+.46,.14],[e+up,.14],[e+up+.8,0]],lean:[[e+.3,-.1],[e+.6,-.22],[e+up,-.2],[e+up+.4,.7],[e+up+1.1,.1]],crouch:[[e+.4,.02],[e+up,.02],[e+up+.4,.45],[e+up+1.1,.03]],side:[[e+.7,.1],[e+1.1,-.12],[e+1.5,.12],[e+up,0]]}));
      later(e+up+.2,()=>{const c=Math.cos(a.f),n=Math.sin(a.f);for(const s of['R','L']){const g=s==='R'?-.17:.17,z=.55+(g<0?.12:-.12),x=a.x+c*z-n*g,y=a.y+n*z+c*g,F=a[s+'F'];F.p.set(x,Y0+.105,-y);F.yaw=a.f;F.pitch=0;F.sw=null}a.x+=c*.55;a.y+=n*.55;a.vx=a.vy=0;a.go={x:a.x,y:a.y,v:0};a.freeLegs=false;a.freeRate=3.4;a.hold=now+.7});
      later(e+up+1.05,()=>{a.lockF=a.noLoco=false;a.freeLegs=null;a.tr=undefined;a.up2=false});
      later(e+(slip?1.2:1.9),()=>{sounds?.('whistle');if(slip){for(const b of hold)touched.add(b)}later(e+up+1.15,()=>finish(slip?'escape':'tackled'))})});
    for(const b of defs()){b.noLoco=false;b.st=GUARD;const an=R()*6.28;goto(b,a.x+Math.cos(an)*1.9,a.y+Math.sin(an)*1.9,{v:2.6,face:Math.atan2(a.y-b.y,a.x-b.x)})}}
  function finish(r){phase='after';t0=now;const S=att,O=-att;stat.res[r]=(stat.res[r]||0)+1;let win=0;
    if(r==='tackled'){team(O).pts++;win=O;goOut(raider);revive(O,1)}else if(touched.size){win=S;team(S).pts+=touched.size;for(const b of touched)goOut(b);revive(S,touched.size)}
    for(const a of pl)if(!a.isOut){free(a);a.st=EASY;a.link=null}
    for(const q of[S,O])if(!active(q).length){team(-q).pts+=2;revive(q,7)}show();mark('end '+r,raider);
    if(win){const c=active(win);c.forEach((a,i)=>later(now+rr(.05,.4),()=>{if(a.act)return;perform(a,now,R()<.7?both(s=>[[now+.25,{o:[s*.14,.5,.1]}],[now+.55,{o:[s*.1,.38,.2]}],[now+.85,{o:[s*.15,.52,.1]}],[now+1.5,{o:[s*.04,-.48,.12]}]]):{R:[[now+.25,{o:[-.1,.45,.2]}],[now+.5,{o:[-.14,-.1,.3]}],[now+.75,{o:[-.1,.48,.18]}],[now+1.4,{o:[-.04,-.48,.12]}]]})}));sounds?.('cheer',V(...[kx(O*3,0),1,-ky(O*3,0)]))}
    const e=win===-1?'R':win===1?'L':null;if(e)later(now+.2,()=>perform(ref,now,{[e]:[[now+.35,{o:[e==='R'?-.56:.56,.06,.05]}],[now+1.7,{o:[e==='R'?-.56:.56,.06,.05]}],[now+2.2,{o:[0,-.5,.1]}]]}));
    raider=null;att=-att;for(const a of active(-att))if(1){const i=active(-att).indexOf(a);a.slot=i}later(now+2.2,ready)}
  const setSlots=()=>{for(const S of[-1,1]){const l=active(S).slice().sort((a,b)=>(kT(a.x,a.y))-(kT(b.x,b.y)));l.forEach((a,i)=>a.slot=i)}};
  const eye=V(),api={sq,all,players:pl,stat,log,team:T,ref,onScore:null,get phase(){return phase},get raider(){return raider},get result(){return result},set result(v){result=v},cq:0,
    start(){// a game that is already going
      T[0].pts=11;T[1].pts=9;for(const[S,n]of[[-1,1],[1,2]])for(let i=0;i<n;i++){const a=team(S).l[6-i];goOut(a);place(a,...seat(a),KA+Math.PI/2);a.sitting=1}setSlots();show();ready()},
    update(dt,t){now=t;while(tasks.length&&tasks[0][0]<=now)tasks.shift()[1]();for(const a of pl)unsit(a);
      if(phase==='ready'){chain(dt);if(now-t0>1&&(now-t0>7||raider.sp<.2&&Math.abs(kS(raider.x,raider.y))<1&&defs().every(a=>a.sp<.7))){setSlots();begin()}}
      else if(phase==='raid'){chain(dt);raidStep()}
      else if(phase==='away'){const p=att*kS(raider.x,raider.y);if(p>.5||now-t0>4){const n=touched.size;later(now+.35,()=>{});finish(n?'touch':'empty')}}
      else if(phase==='tackle')for(const b of hold)if(b.where&&now<b.until){const w=b.where();goto(b,w[0],w[1],{v:5.2,face:w[2]})}
      const c=raider||api.last;if(raider)api.last=raider;eye.set(c?c.x:KC[0],1.1,-(c?c.y:KC[1]));
      for(const a of pl){sitDown(a,dt);a.gaze=a===raider?null:eye;if(a===raider&&(phase==='raid'||phase==='ready')){const b=defs()[2]||defs()[0];if(b)a.gaze=(a.gzp||=V()).set(b.x,1.2,-b.y)}}
      const rs=c?clamp(kS(c.x,c.y),-4,4):0;if(!ref.act)goto(ref,kx(rs*.8,5.9),ky(rs*.8,5.9),{v:1.5,walk:true,face:KA-Math.PI/2});ref.gaze=eye;
      for(const a of all)drive(a,dt,now);spread(all,.58);for(const a of pl){linkArms(a);sitPose(a)}sq.update(dt);
      if(phase==='tackle')for(const b of hold)if(now>b.later+.05&&now<b.until-.05&&b.act){const p=b.act.keys.R[1][1].p();const d=b.joint('R Hand').distanceTo(p);stat.holdGap=Math.max(stat.holdGap,d);stat.hs=(stat.hs||0)+d;stat.hn=(stat.hn||0)+1}}};
  return api}
