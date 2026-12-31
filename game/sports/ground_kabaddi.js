// Kabaddi on red soil in front of the boys hostel, seven a side: raids, the chain of hands, touches, tackles, escapes. Only to watch.
// Guesses: court size and place, stances, how often each kind of raid happens, shirt numbers.
// How it holds together: every body is also a set of capsules (CAP). Bodies push each other apart with them, and a hand that touches or
// holds somebody is put on the surface of the other person's capsule in the same frame. Touches and holds only count when the hand is there.
import * as THREE from 'three';
import {dress as uniform} from '../uniform.js';
import {Players,V,turn,lerp,clamp,ease} from './ground_people.js';
import {person,setup,place,perform,drive,spread,home,Y0,stopAct} from './ground_move.js';
export const KC=[74.5,131.2],KA=Math.atan2(14.5,56.3);
const c0=Math.cos(KA),s0=Math.sin(KA);
// court places: s along the long side (east +), t to the north
export const kx=(s,t)=>KC[0]+c0*s-s0*t,ky=(s,t)=>KC[1]+s0*s+c0*t,kS=(x,y)=>(x-KC[0])*c0+(y-KC[1])*s0,kT=(x,y)=>-(x-KC[0])*s0+(y-KC[1])*c0;
const R=Math.random,rr=(a,b)=>a+R()*(b-a),both=(f,g={})=>({R:f(-1),L:f(1),...g}),SD=['R','L'],hyp=Math.hypot;
// ---------- stances
const arm=(x,y,z,p)=>({R:{o:[-x,y,z],pole:p?[-p[0],p[1],p[2]]:undefined},L:{o:[x,y,z],pole:p}});
const EASY={w:.32,s:.05,d:.02,open:.24,lean:.04,knee:.22,arms:null},KNEES={w:.56,s:.05,d:.17,open:.28,lean:.62,knee:.34,arms:arm(-.02,-.5,.18,[.9,-.2,-.3])},GUARD={w:.62,s:.14,d:.19,open:.3,lean:.36,knee:.4,arms:arm(.1,-.36,.34)},RAID={w:.76,s:.2,d:.28,open:.34,lean:.56,knee:.5,arms:arm(.26,-.26,.38)},LINK={w:.56,s:.12,d:.17,open:.28,lean:.32,knee:.36,arms:null},
  LUNGE={w:.5,s:.55,d:.3,open:.3,lean:.86,knee:.4,arms:arm(.2,-.2,.4)},KICK={w:.4,s:.1,d:.2,open:.3,lean:.12,knee:.3,arms:arm(.34,-.18,.2)},PULL={w:.5,s:.5,d:.24,open:.3,lean:.7,knee:.4,arms:arm(.14,-.06,.5)};
// ---------- the body as capsules. joints:
const JN=['Pelvis','Spine1','Spine2','Neck','Head','R UpperArm','R Forearm','R Hand','L UpperArm','L Forearm','L Hand','R Thigh','R Calf','R Foot','L Thigh','L Calf','L Foot','R Toe0','L Toe0'];
const CAP=[[0,1,.14],[1,2,.14],[2,3,.105],[3,4,.09],[5,6,.055],[6,7,.042],[8,9,.055],[9,10,.042],[11,12,.085],[12,13,.055],[14,15,.085],[15,16,.055],[13,17,.04],[16,18,.04]],FORE={R:5,L:7};
const jv=V(),read=a=>{const J=a.J||=Array.from({length:19},()=>V());for(let i=0;i<19;i++)a.joint(JN[i],J[i]);/* the head joint is under the skull: use the middle of the head */J[4].addScaledVector(jv.subVectors(J[4],J[3]).normalize(),.1);return J};
// nearest distance between two pieces of line. gives the way from b to a in HIT
const HIT={x:0,y:0,z:0,d:0},near2=(p,q,r,s)=>{const ax=q.x-p.x,ay=q.y-p.y,az=q.z-p.z,bx=s.x-r.x,by=s.y-r.y,bz=s.z-r.z,wx=p.x-r.x,wy=p.y-r.y,wz=p.z-r.z,a=ax*ax+ay*ay+az*az,e=bx*bx+by*by+bz*bz,f=bx*wx+by*wy+bz*wz,c=ax*wx+ay*wy+az*wz,b=ax*bx+ay*by+az*bz,n=a*e-b*b;let u=n>1e-9?clamp((b*f-c*e)/n):0,v=(b*u+f)/e;if(v<0){v=0;u=clamp(-c/a)}else if(v>1){v=1;u=clamp((b-c)/a)}
  const x=wx+ax*u-bx*v,y=wy+ay*u-by*v,z=wz+az*u-bz*v;HIT.x=x;HIT.y=y;HIT.z=z;return HIT.d=Math.sqrt(x*x+y*y+z*z)};
// ---------- looks: numbers on the shirts, hands that open and close (same draw calls)
const NUM=[[2,5,7,9,10,12,14],[1,3,4,6,8,11,15]];
function dress(ctx,sq,all){const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 104px Arial, sans-serif';for(let i=1;i<16;i++)g.fillText(i,(i%4)*128+64,(i>>2)*128+70,104);const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;
  // the open hands come from a second small group that is thrown away
  const ks=[...new Set(all.map(a=>a.k))],op=new Players(ctx.PP,ks.map(k=>person({k})),{open:true});
  sq.set.forEach((s,i)=>{const m=s.m,k=s.l[0].k,q=op.set.find(o=>o.l[0].k===k),A=new THREE.InstancedBufferAttribute(new Float32Array(s.l.length*3),3);A.setUsage(THREE.DynamicDrawUsage);s.l.forEach((a,j)=>A.array[j*3+2]=a.no||0);s.kb=A;m.geometry.setAttribute('kb',A);const own=m.geometry.attributes.position,open=q?.m.geometry.attributes.position;/* a body with sewn-on parts has more points than the plain one: its hands stay shut */m.geometry.setAttribute('opos',open?.count===own.count?open:own);
    const old=m.material.onBeforeCompile;m.material.onBeforeCompile=(sh,r)=>{old(sh,r);sh.uniforms.uN={value:tx};sh.vertexShader='attribute vec3 kb;attribute vec4 opos;varying vec3 vBd;varying float vNo;varying float vBk;\n'+sh.vertexShader.replace('vec4 pq=vec4(position*','vBd=position*'+s.p.d.ps.toFixed(9)+';vNo=kb.z;vBk=normal.y;vec4 pq=vec4(mix(opos.xyz,position,position.x<0.?kb.x:kb.y)*');
      sh.fragmentShader='uniform sampler2D uN;varying vec3 vBd;varying float vNo;varying float vBk;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(vNo>.5&&vPart>.5&&vPart<1.6&&abs(vBk)>.35){bool bk=vBk>0.;float w=bk?25.:15.;vec2 q=vec2(vBd.x/w*(bk?-1.:1.)+.5,(vBd.z-(bk?112.:122.))/w);if(q.x>.04&&q.x<.96&&q.y>.04&&q.y<.96){float n=floor(vNo+.5);vec2 c=vec2(mod(n,4.),3.-floor(n/4.));float al=texture2D(uN,(c+q)/4.).a;diffuseColor.rgb=mix(diffuseColor.rgb,vShirt.r<.3?vec3(.8):vec3(.012,.025,.09),al*.92);}}`)};m.material.customProgramCacheKey=()=>'kab'+k+s.p.d.ps});
  for(const s of op.set)s.t.dispose()}
export function kabaddi(ctx,group,sounds){
  const mk=(S,i)=>person({k:[2,0,2,2,0,2,2][i],shirt:S<0?'#1b2747':'#ecebe6',shorts:S<0?'#15181f':'#1f2f5c',tone:rr(.5,.92),s:rr(.97,1.05),S,num:i,no:NUM[S<0?0:1][i],foot:'x'});
  const T=[-1,1].map(S=>({S,pts:0,l:Array.from({length:7},(_,i)=>mk(S,i)),out:[]}));for(const t of T)for(const a of t.l){const q=a.tone;a.foot=new THREE.Color(.4*(1-.42*q),.235*(1-.56*q),.155*(1-.66*q)).getStyle()}
  // people round the court in light blue (a guess: their number and places)
  const FP=[[-8.7,1.4],[-8.9,.5],[-8.8,-2.6],[-3.6,-8.5],[-2.7,-8.7],[4.9,-8.6]],fans=FP.map(([s,t],i)=>person({k:3,x:kx(s,t),y:ky(s,t),f:Math.atan2(ky(0,0)-ky(s,t),kx(0,0)-kx(s,t))+rr(-.2,.2),shirt:['#8fb4d4','#9cc0dc','#86abcd'][i%3],shorts:['#22262d','#2b3140','#3b3f46'][i%3],tone:rr(.45,.85),s:rr(.95,1.04),clip:'idle',pose0:'idle',fan:true}));
  const team=S=>T[S<0?0:1],ref=person({k:3,shirt:'#dfe3e6',shorts:'#23262c',tone:.6}),pl=[...T[0].l,...T[1].l],all=[...pl,ref],every=[...all,...uniform(fans,'watching',true)],sq=new Players(ctx.PP,every);dress(ctx,sq,every);group.add(sq.g);
  for(const a of every){a.fist={R:0,L:0};a.fw={R:.15,L:.15}}
  const at=(S,p,q)=>[kx(S*p,q),ky(S*p,q)],goto=(a,x,y,o={})=>{a.go={x,y,v:2,...o}},active=S=>team(S).l.filter(a=>!a.isOut),faceMid=S=>KA+(S<0?0:Math.PI),dist=(a,b)=>hyp(a.x-b.x,a.y-b.y);
  for(const t of T)t.l.forEach((a,i)=>{const q=at(t.S,rr(3,5),-3.3+i*1.1);a.x=q[0];a.y=q[1];a.f=faceMid(t.S);a.st=EASY});ref.x=kx(0,6);ref.y=ky(0,6);ref.f=KA-Math.PI/2;ref.st=EASY;for(const a of fans)a.st={w:rr(.26,.36),s:rr(-.1,.12),d:.01,open:.26,lean:.03,knee:.2,arms:null};setup(sq);every.forEach(read);
  let now=0,tasks=[],phase='wait',att=-1,raider=null,wp=null,tEnd=0,wpT=0,touched=new Set(),hold=[],grips=[],t0=0,nextTouch=0,tryT=null,tReal=0,tk=null,result='',fr=0,dt0=0,lastR={'-1':-1,'1':-1};const log=[],stat={raids:0,res:{},ends:[],bad:0};
  const later=(t,f)=>{let i=tasks.length;while(i&&tasks[i-1][0]>t)i--;tasks.splice(i,0,[t,f])},show=()=>api.onScore?.(T[0].pts,T[1].pts,`Out: ${T[0].out.length} / ${T[1].out.length}`),mark=(k,a,o)=>{log.push({k,a,t:now,...o});if(log.length>40)log.shift()};
  // people who are out sit in a line beside their half; everyone has an own place, so nobody sits on another
  const seat=a=>at(a.S,1.5+a.seat*.95,-6.75);
  const goOut=a=>{const t=team(a.S);if(a.isOut)return;a.isOut=true;a.seat=0;while(t.out.some(b=>b.seat===a.seat))a.seat++;t.out.push(a);free(a);goto(a,...seat(a),{v:1.5,walk:true,face:KA+Math.PI/2});a.st=EASY;a.sitting=0;a.sitWant=true};
  const revive=(S,n)=>{const t=team(S);let c=0;for(;c<n&&t.out.length;c++){const a=t.out.shift();a.isOut=false;a.sitWant=false;const go=()=>{if(a.isOut||a===raider)return;if(a.sitting>0)return later(now+.1,go);goto(a,...at(S,rr(3,5),rr(-3,1)),{v:2,walk:true,face:faceMid(S)})};a.go={x:a.x,y:a.y,v:1};later(now+.75,go)}return c};
  const free=a=>{a.solo=a.lockF=a.noLoco=false;a.freeLegs=null;a.plan=[];a.hold=0;a.acc=7;a.tr=undefined;a.gap=undefined;a.role=null;a.down=0;a.fall=null;for(const s of SD)a[s+'F'].keep=0;a.fw.R=a.fw.L=.15};
  // ground sitting: hips down, shins crossed in front
  const sitDown=(a,dt)=>{const w=a.isOut&&a.sitWant!==false&&a.go&&hyp(a.x-a.go.x,a.y-a.go.y)<.12&&Math.abs(turn(a.f-(KA+Math.PI/2)))<.2;a.sitting=clamp((a.sitting||0)+(w?dt/.9:-dt/.7));if(a.sitting>0)a.noLoco=true;else if(a.isOut||a.sitWant===false)a.noLoco=false};
  const sitPose=a=>{const k=ease(a.sitting);if(k<=0)return;a.crouch=lerp(a.crouch,.75,k);a.lean=lerp(a.lean,.3,k);a.hz=lerp(a.hz,-.12,k);const c=Math.cos(a.f),s=Math.sin(a.f);for(const q of SD){const g=q==='R'?-1:1,f=a[q+'F'],x=-g*.1,z=.3+(g>0?.07:0);a.sf||={};const T=a.sf[q]||={p:V(),w:1,yaw:0,pitch:0,open:.3,pole:V()};T.p.copy(f.p).lerp(V(a.x+c*z-s*x,Y0+.085,-(a.y+s*z+c*x)),k);T.yaw=f.yaw+turn(a.f-g*.9-f.yaw)*k;T.w=Math.max(f.w,k);T.pitch=f.pitch*(1-k);T.pole.set(g*lerp(.25,1.2,k),lerp(.05,.45,k),lerp(1,.35,k));a.keepF||={};a.keepF[q]=f;a[q+'F']=T;
      const h=a['T'+q];if(!a.act&&h){a[q]={o:V(g*.06,-.42,.3),w:Math.max(h.w,k),p:null,k:0,pole:V(g*.8,-.5,-.2)}}}};
  const unsit=a=>{if(a.keepF){a.RF=a.keepF.R||a.RF;a.LF=a.keepF.L||a.LF;a.keepF=null}};
  // ---------- hands (and toes) on other people
  // grip: person b puts part s (R L hand, RF LF toe) on person a, at place u of the capsule [i,j,r]. wrap = how far the hand goes round, spread = how far the two hands are apart along it
  const gP=V(),gD=V(),gS=V(),gF=V(),gN=V(),gT=V(),gC=V(),up3=V(0,1,0);
  const grab=(b,s,a,cap,o={})=>{const g={b,s,a,cap,u:.5,wrap:0,du:0,rate:5.5,k:0,want:true,on:false,n:null,W:V(),aim:V(),C:V(),t:now,lost:0,...o};grips.push(g);return g},drop=b=>{for(const g of grips)if(!b||g.b===b||g.a===b)g.want=false};
  const foot=g=>g.s.length>1,full=g=>g.want&&g.k>=1;
  function solve(g,dt){const J=g.a.J,A=J[g.cap[0]],B=J[g.cap[1]],bJ=g.b.J,rt=g.s[0]==='R',sh=bJ[foot(g)?(rt?11:14):(rt?5:8)],sd=rt?1:-1;
    gD.subVectors(B,A);const L=gD.length();gD.divideScalar(L);gS.set(Math.sin(g.b.f)*sd,0,Math.cos(g.b.f)*sd);const u=clamp(g.u+g.du*gD.dot(gS),.03,.97);gP.copy(A).addScaledVector(gD,L*u);
    gN.subVectors(sh,gP);gN.addScaledVector(gD,-gN.dot(gD)).normalize().multiplyScalar(Math.cos(g.wrap)).addScaledVector(gS,Math.sin(g.wrap));gN.addScaledVector(gD,-gN.dot(gD));if(gN.lengthSq()<1e-4)gN.set(0,1,0);gN.normalize();if(g.n)g.n.lerp(gN,Math.min(1,dt*9)).addScaledVector(gD,-g.n.dot(gD)).normalize();else g.n=gN.clone();const n=g.n;
    g.C.copy(gP).addScaledVector(n,g.cap[2]);if(g.C.y<Y0+.03)g.C.y=Y0+.03;gF.subVectors(g.C,sh).normalize();
    if(foot(g)){gF.y=0;gF.normalize();g.W.copy(g.C).addScaledVector(gF,-.2);g.W.y=Math.max(Y0+.1,g.W.y+.05);g.reach=sh.distanceTo(g.W);return}
    // fingers lie along the skin, the back of the hand looks away from the body
    const q=gF.dot(n);gT.copy(gF).addScaledVector(n,-q).normalize().addScaledVector(gF,.45).normalize();gN.copy(n).addScaledVector(gT,-n.dot(gT)).normalize();g.W.copy(g.C).addScaledVector(gT,-.082).addScaledVector(gN,.03);g.aim.crossVectors(gN,gT).multiplyScalar(sd);g.face=(g.face||V()).copy(gN);g.reach=sh.distanceTo(g.W)}
  const pullAlong=()=>{for(const g of grips)if(g.on&&g.want&&g.b.role&&g.reach>.535){const b=g.b,x=g.C.x-b.x,y=-g.C.z-b.y,l=hyp(x,y)||1,k=Math.min(.05,(g.reach-.535)*.6);if(l>.3){b.x+=x/l*k;b.y+=y/l*k}}};
  function useGrips(dt){// the held people are posed first, so that hands go where the body is now, not where it was
    if(!grips.length)return;const seen=new Set();for(const g of grips)if(!seen.has(g.a)){seen.add(g.a);const s=sq.set.find(s=>s.l.includes(g.a));sq.pose(s.p,g.a);read(g.a)}
    for(const g of grips){const b=g.b;solve(g,dt);const mx=foot(g)?.8:.565;if(g.want&&!g.on&&g.reach<mx-.01&&now>=(g.from||0)){g.on=true;g.ton=now}if(g.on&&g.want&&g.reach>mx+.015){g.lost+=dt;if(g.lost>.06||g.reach>mx+.07){g.want=false;g.slipped=true}}else g.lost=0;
      const was=g.k;g.k=clamp(g.k+(g.on&&g.want?dt*g.rate:-dt*(g.off||3.2)));if(g.k>=1&&was<1)g.hit?.(g);const k=ease(g.k);if(k<=0)continue;
      if(foot(g)){const F=b[g.s];if(!g.want){/* the foot comes down under the body, not where it left */const h=home(b,g.s[0]),q=Math.min(1,dt*12);F.sw=null;F.p.x+=(h[0]+b.vx*.1-F.p.x)*q;F.p.z+=(-h[1]-b.vy*.1-F.p.z)*q}(g.P||=V()).copy(F.p).lerp(g.W,k);g.F||={w:1,open:.3};g.F.p=g.P;g.F.yaw=lerp(F.yaw,F.yaw+turn(Math.atan2(-gF.z,gF.x)-F.yaw),k);g.F.pitch=lerp(F.pitch,-.25,k);b.keepF||={};b.keepF[g.s[0]]=F;b[g.s]=g.F;continue}
      const T=b['T'+g.s];b[g.s]=T;if(!T.o)T.o=V(0,-.4,.3);T.p=g.W;T.k=k;T.w=Math.max(T.w,k);T.aim=g.aim;T.face=g.face;T.aw=k;T.pole=V((g.s==='R'?-1:1)*.7,-.6,-.3);b.fw[g.s]=lerp(.05,g.fist??.5,k)}
    grips=grips.filter(g=>g.want||g.k>0)}
  // a quick step when a leg gets too long (or stands on somebody's foot), so that no planted foot is dragged
  const quick=(a,s,dx=0,dy=0,far=false)=>{const F=a[s+'F'];if(F.sw||a.air||a.loco>.3||a.sitting>0||a.down||a.hold>now&&(a.solo||a.plan.length))return;const h=home(a,s),o=a[(s==='R'?'L':'R')+'F'].sw;if(o&&now-o.t<.07&&!far)return;F.sw={s,x0:F.p.x,z0:F.p.z,y0:F.yaw,x1:h[0]+a.vx*.15+dx,z1:-(h[1]+a.vy*.15+dy),y1:h[2],t:now,T:.17,lift:.055,pe:0,fix:!!(dx||dy)}};
  const legs=a=>{if(a.loco>.2||a.down||a.sitting>0)return;for(const s of SD){const F=a[s+'F'];if(F.w<.9||F.sw)continue;const d=a.J[s==='R'?11:14].distanceTo(F.p)/a.s+a.sp*.012;if(d>.745)quick(a,s,0,0,d>.76)}};
  // ---------- bodies push each other away. m = how easily somebody is moved
  function push(){const n=all.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=all[i],b=all[j],d=dist(a,b);if(d>(a.down||b.down?2.4:1.35))continue;const ma=a.sitting>0?0:a.down?.12:1,mb=b.sitting>0?0:b.down?.12:1;if(ma+mb===0)continue;
      let sa=0,sb=0;/* arms that hold or link do not count */for(const g of grips)if(g.k>.02||g.on){if(g.b===a&&g.a===b&&!foot(g))sa|=1<<FORE[g.s];if(g.b===b&&g.a===a&&!foot(g))sb|=1<<FORE[g.s];if(g.b===a&&g.a===b&&foot(g))sa|=(g.s[0]==='R'?(1<<9)|(1<<12):(1<<11)|(1<<13));}
      for(const s of SD){if(a.link?.[s+'n']===b)sa|=1<<FORE[s];if(b.link?.[s+'n']===a)sb|=1<<FORE[s]}
      let best=.004,x=0,z=0,bp=0,bq=0;for(let p=0;p<14;p++){if(sa>>p&1)continue;const P=CAP[p],p0=a.J[P[0]],p1=a.J[P[1]];for(let q=0;q<14;q++){if(sb>>q&1)continue;const Q=CAP[q],q0=b.J[Q[0]];const lim=P[2]+Q[2]+best,ex=p0.x-q0.x,ez=p0.z-q0.z;if(ex*ex+ez*ez>1.3)continue;if(near2(p0,p1,q0,b.J[Q[1]])<lim-2*best){const o=P[2]+Q[2]-HIT.d;if(o>best){best=o;x=HIT.x;z=HIT.z;bp=p;bq=q}}}}
      a.ov=Math.max(a.ov||0,best>.004?best:0);if(best<=.004)continue;let l=hyp(x,z);const rx=a.x-b.x,rz=-(a.y-b.y),rl=hyp(rx,rz)||1;/* mostly over each other: use the line between the two people */const w=clamp((l/HIT.d||0)*1.4-.4);x=(l>1e-4?x/l*w:0)+rx/rl*(1.15-w);z=(l>1e-4?z/l*w:0)+rz/rl*(1.15-w);if(a.down||b.down){/* beside a lying body: to that side of it where you are */const D=a.down?a:b,e=D===a?1:-1,sx=-Math.sin(D.f),sz=-Math.cos(D.f),q=(rx*sx+rz*sz)*e>0?e:-e;/* q: way of a from b across the body */if(D.J[0].y<Y0+.45){x=-sx*q*-1;z=-sz*q*-1;x=x*.9+rx/rl*.1;z=z*.9+rz/rl*.1}}else{x+=-z*.18;z+=x*.18}l=hyp(x,z)||1;x/=l;z/=l;
      if(best>.03&&bp>7&&bq>7){/* shins or feet: the one who holds nobody steps aside */const c=b.role&&!a.role||mb<ma?a:b,e=c===a?1:-1,p=c===a?bp:bq;quick(c,p===8||p===9||p===12?'R':'L',x*e*.14,-z*e*.14)}
      const k=Math.min(best*(best>.05?.45:.32),.032)/(ma+mb);a.x+=x*k*ma;a.y-=z*k*ma;b.x-=x*k*mb;b.y+=z*k*mb;/* no speed into the other body */for(const[c,e,m]of[[a,1,ma],[b,-1,mb]])if(m){const v=(c.vx*x-c.vy*z)*e;if(v<0){c.vx-=x*v*e*.6;c.vy+=z*v*e*.6}}}}
  // nobody sinks into the soil: people who are low are lifted by what is missing
  const LOW=[[0,.14],[2,.12],[3,.09],[4,.1],[6,.05],[9,.05],[7,.03],[10,.03],[12,.085],[15,.085]];
  const lift=(a,dt)=>{let m=9;if(a.down||a.role||a.gu>.001)for(const[j,r]of LOW)m=Math.min(m,a.J[j].y-r-Y0);a.gu=m>8?0:lerp(a.gu||0,clamp((a.gu||0)-m,0,.3),Math.min(1,dt*40))};
  // ---------- a raid
  function ready(){phase='ready';hold=[];grips=[];tryT=tk=null;touched=new Set();for(const a of pl){if(a.isOut)continue;free(a);a.st=a.S===att?EASY:GUARD}
    const l=active(att);let i=(lastR[att]+1)%7;while(team(att).l[i].isOut)i=(i+1)%7;lastR[att]=i;raider=team(att).l[i];goto(raider,...at(att,.75,rr(-1,1)),{v:1.9,walk:true,face:faceMid(att)});raider.gap=.45;
    l.filter(a=>a!==raider).forEach((a,k,q)=>{const w=at(att,3.2+(k%2)*1.2+rr(-.3,.3),(k-(q.length-1)/2)*1.25);goto(a,...w,{v:1.5,walk:true,face:faceMid(att)});later(now+rr(2,3.5),()=>{if(a.S===att&&!a.isOut&&a!==raider)a.st=R()<.6?KNEES:EASY})});setSlots();
    t0=now}
  function begin(){phase='raid';t0=now;stat.raids++;sounds?.('whistle');raider.st=RAID;raider.noLoco=true;wpT=0;nextTouch=now+1.6;mark('raid',raider);
    const d=active(-att).length,x=R();result=d<2?'touch':x<.42?'tackle':x<.54?'slip':x<.86?'touch':'empty';tReal=now+rr(4,11);tEnd=tReal+(result==='empty'?rr(1,3):8)}
  const defs=()=>active(-att).filter(a=>!a.role);
  // everybody in the chain keeps a place in one bow. It goes back when the raider comes deep, comes up when he stays near the line, and its ends close round him
  function chain(dt){const l=defs().sort((a,b)=>a.slot-b.slot),n=l.length,S=-att,on=phase==='raid',rq=raider?kT(raider.x,raider.y):0,rp=raider?S*kS(raider.x,raider.y):-1,k=Math.min(1,dt*1.6);api.cq=lerp(api.cq??0,clamp(rq*.5,-1.5,1.5),k);api.cp=lerp(api.cp??5,on?clamp(rp+2.15,4.1,5.7):5.2,k);const close=on&&/tackle|slip/.test(result)&&now>tReal-1.5;api.bow=lerp(api.bow??1.2,close?2.3:1.2,k*.8);
    const W=l.map((a,i)=>{const u=i-(n-1)/2,m=Math.max(1,(n-1)/2),q=clamp(api.cq+u*(close?.98:1.05),-4.3,4.3);let p=api.cp-api.bow*(u/m)**2*(n>3?1:.4);const d=hyp((q-rq)*.7,p-rp);if(rp>0&&d<1.75)p+=(1.75-d)*.8;return[Math.min(p,6.15),q]});
    for(let r=0;r<3;r++)for(let i=1;i<n;i++){const A=W[i-1],B=W[i],d=hyp(A[0]-B[0],A[1]-B[1]),e=(d-1.08)/2/d;if(d>1.08){const x=(B[0]-A[0])*e,y=(B[1]-A[1])*e;A[0]+=x;A[1]+=y;B[0]-=x;B[1]-=y}}
    l.forEach((a,i)=>{const w=at(S,...W[i]),f=raider?Math.atan2(raider.y-a.y,raider.x-a.x):faceMid(S);if(!(a.recoil>now)){goto(a,...w,{v:on?2.4:1.8,face:faceMid(S)+clamp(turn(f-faceMid(S)),-.6,.6)});a.st=on?LINK:GUARD}a.noLoco=on})}
  // hands of neighbours meet half way, only as long as both arms are long enough
  const lk=V();
  function linkHands(dt){const S=-att,l=active(S).sort((a,b)=>a.slot-b.slot),n=l.length;for(let i=0;i<n;i++)for(const e of[-1,1]){const a=l[i],b=l[i+e],s=(e>0)===(S>0)?'R':'L',o=s==='R'?'L':'R',K='k'+s,L=a.link||={},ja=s==='R'?5:8,jb=s==='R'?8:5;if(b&&L[s+'n']!==b){L[s+'n']=b;L[K]=0;L[s]=null}if(!b){L[K]=0;L[s+'n']=null;continue}
      const busy=q=>q.act||q.role||tryT?.b===q&&tryT.real||q.loco>.02||(phase!=='raid');lk.addVectors(a.J[ja],b.J[jb]).multiplyScalar(.5);const F=.2,f=a.f+turn(b.f-a.f)/2;lk.x+=Math.cos(f)*F;lk.z-=Math.sin(f)*F;lk.y=Y0+.84+.025*Math.sin(now*2+Math.min(a.num,b.num));const r=Math.max(a.J[ja].distanceTo(lk),b.J[jb].distanceTo(lk)),ok=!busy(a)&&!busy(b)&&r<(L[K]>.5?.615:.58);
      L[K]=clamp((L[K]||0)+(ok?dt*3:-dt*6));if(L[s])L[s].lerp(lk,Math.min(1,dt*14));else L[s]=lk.clone()}
    // a chain is also a rope: neighbours cannot get further apart than their arms
    if(phase==='raid')for(let i=1;i<n;i++){const a=l[i-1],b=l[i];if(a.role||b.role)continue;const d=dist(a,b);if(d>1.13&&d<1.4){const k=Math.min(.012,(d-1.13)*.25)/d,x=(b.x-a.x)*k,y=(b.y-a.y)*k;a.x+=x;a.y+=y;b.x-=x;b.y-=y}}}
  const linkArms=a=>{if(a.act||!a.link||a.isOut||a.S===att||a.role)return;for(const s of SD){const k=ease(a.link['k'+s]||0);if(k<=0||!a.link[s+'n']||!a.link[s])continue;const T=a['T'+s],g=s==='R'?-1:1,p=a.link[s].clone(),h=a.J[s==='R'?5:8];jv.subVectors(h,p);jv.y*=.6;p.addScaledVector(jv.normalize(),.075);a[s]={o:T.o&&T.w>.3?T.o:V(g*.12,-.45,.2),p,k,w:Math.max(T.w,k),pole:V(g*.5,-.8,-.4)};a.fw[s]=lerp(.15,.75,k)}};
  // the hand (or foot) and the place on b that the raider can reach best right now: [distance, side, capsule]
  const spot=(a,b,low)=>{const m=[9,'R',null];for(const s of SD){const h=a.J[low?(s==='R'?11:14):(s==='R'?5:8)];for(const i of low?[9,11]:[1,4,5,6,7,8,10]){const C=CAP[i];jv.addVectors(b.J[C[0]],b.J[C[1]]).multiplyScalar(.5);const d=jv.distanceTo(h)-C[2]+(i===5||i===7?.06:0);if(d<m[0]){m[0]=d;m[1]=s;m[2]=C}}}return m};
  // a hand that lands on somebody without a plan is a touch too
  const brush=()=>{const a=raider;for(const s of SD){const e=a.J[s==='R'?6:9],h=a.J[s==='R'?7:10];jv.subVectors(h,e).normalize().multiplyScalar(.082).add(h);for(const b of defs()){if(dist(a,b)>1.5)continue;for(let i=0;i<12;i++){const C=CAP[i];if(near2(jv,h,b.J[C[0]],b.J[C[1]])<C[2]+.012)return landed({s,a:b,want:true})}}}return false};
  function raidStep(){const S=-att,a=raider,rp=S*kS(a.x,a.y),rq=kT(a.x,a.y),l=defs();
    const near=l.reduce((m,b)=>{const d=dist(a,b);return d<m[1]?[b,d]:m},[null,99]),b=near[0];
    if(tryT)return doTry();if(now>t0+1&&brush()!==false)return;
    if(now>wpT){const home2=now>tEnd,deep=now-t0<2?rr(1,2):rr(2.3,4);wp=at(S,home2?0:deep,clamp(rq+(rq>1.6?-1:rq<-1.6?1:R()<.5?-1:1)*rr(1.1,2.6),-3.4,3.4));wpT=now+rr(.7,1.25)}
    const f=b?Math.atan2(b.y-a.y,b.x-a.x):faceMid(att);if(a.still>now)return;goto(a,...wp,{v:2.2,face:faceMid(att)+clamp(turn(f-faceMid(att)),-.9,.9)});a.st=RAID;
    // the raider keeps out of arm's length until he goes for a touch
    if(near[1]<1.35){const e=(1.35-near[1])*1.4;a.go.x+=(a.x-b.x)/near[1]*e;a.go.y+=(a.y-b.y)/near[1]*e}
    if(!a.act&&now>tReal&&b){
      if(result==='touch'&&near[1]<2.1&&rp>.8)return startTry(b);
      if(/tackle|slip/.test(result)&&rp>(result==='slip'?1.35:2.85)&&rp<(result==='slip'?1.95:4.6)&&near[1]<2.3)return tackle();
      if(result==='slip'){wp=at(S,1.65,rq*.8);wpT=now+.3}else if(result==='tackle'&&rp<3){wp=at(S,3.5,rq);wpT=now+.3}else if(result!=='empty')wpT=Math.min(wpT,now+.4)}
    if(now>nextTouch&&near[1]<1.75&&!a.act&&now<tReal-.9){nextTouch=now+rr(1.1,2.2);const toe=R()<.3&&near[1]>1.3,an=Math.atan2(b.y-a.y,b.x-a.x);mark(toe?'feint toe':'feint hand',a,{b});
      if(toe){const g=R()<.5?'R':'L',L=clamp(near[1]-.75,.5,.8);a.hold=now+.62;a.plan=[{s:g,x:a.x+Math.cos(an)*L,y:a.y+Math.sin(an)*L,yaw:an,t0:now,t1:now+.2,lift:.12,pitch:.1},{s:g,x:a.x+Math.cos(an)*.25,y:a.y+Math.sin(an)*.25,yaw:an,t0:now+.32,t1:now+.55,lift:.1}];a.go={x:a.x,y:a.y,v:.5,face:an};a.acc=12;a.still=now+.6;later(now+.3,()=>{if(a===raider&&!a.solo)a.acc=7});wpT=now+.62;perform(a,now,{lean:[[now+.2,.1],[now+.4,.2],[now+.7,.5]],crouch:[[now+.2,.36],[now+.65,.28]]})}
      else{const g=R()<.6?'R':'L',w=g==='R'?-1:1;wpT=Math.max(wpT,now+.35);perform(a,now,{[g]:[[now+.22,{o:[w*.05,-.12,.5]},'out'],[now+.3,{o:[w*.03,-.14,.5]}],[now+.7,{o:[w*.26,-.26,.38]}]],lean:[[now+.22,.78],[now+.75,.56]],twist:[[now+.22,g==='R'?.35:-.35],[now+.7,0]]})}
      later(now+.16,()=>{if(phase!=='raid'||tryT)return;const d=Math.atan2(b.y-a.y,b.x-a.x);b.recoil=now+.5;b.go={x:b.x+Math.cos(d)*.3,y:b.y+Math.sin(d)*.3,v:3,face:d+Math.PI}})}
    if(now>tEnd&&!a.act||now>t0+24)return away()}
  // a real touch: he goes in, the hand (or the toe) lands on the body, and only then it counts
  function startTry(b){const a=raider,toe=R()<.3&&dist(a,b)>1.1;if(a.act)stopAct(a);tryT={a,b,real:true,toe,t:now,D:toe?1:.86,g:null};a.st=toe?KICK:LUNGE;b.recoil=now+1.9;b.go={x:b.x,y:b.y,v:1.2,face:Math.atan2(a.y-b.y,a.x-b.x)};b.st=GUARD}
  const landed=g=>{const a=raider,b=g.a,toe=foot(g);touched.add(b);mark(toe?'toe':'hand',a,{b,g});sounds?.('slap',V(b.x,1,-b.y));if(!tryT)tryT={a,b,real:true,toe,t:now,g};tryT.done=now;const d=Math.atan2(b.y-a.y,b.x-a.x);later(now+.09,()=>{g.want=false;b.go={x:b.x+Math.cos(d)*.35,y:b.y+Math.sin(d)*.35,v:2.4,face:d+Math.PI};tryT=null;/* sometimes the next man too */const n=defs().filter(c=>c!==b&&dist(a,c)<1.6)[0];if(n&&touched.size<2&&R()<.35&&phase==='raid')startTry(n);else away()})};
  function doTry(){const T=tryT,{a,b,toe}=T;let g=T.g;if(T.done){a.go={x:a.x,y:a.y,v:.6,face:a.go.face};return}const an=Math.atan2(b.y-a.y,b.x-a.x),d=dist(a,b);if(!g&&d<T.D+.12)T.D=Math.max(toe?.75:.5,T.D-dt0*.6);if(!g)goto(a,b.x-Math.cos(an)*T.D,b.y-Math.sin(an)*T.D,{v:3,face:an});a.acc=10;
    if(!g&&now>T.t+.14){const m=spot(a,b,toe);if(m[0]<(toe?.98:.62)){g=T.g=grab(a,toe?m[1]+'F':m[1],b,m[2],{rate:toe?6:7,off:4,fist:.05,hit:landed});if(!toe){a.st={...LUNGE,s:m[1]==='L'?.55:-.55,twist:m[1]==='R'?.3:-.3}}}}
    if(g){if(toe)a.hold=now+.3;/* the body follows the hand */const m=g.reach-(toe?.74:.52);if(m>0){a.go.x=a.x+Math.cos(an)*m*1.5;a.go.y=a.y+Math.sin(an)*m*1.5;a.go.v=2.2}else a.go={x:a.x,y:a.y,v:.6,face:an}}
    if(g?.slipped||now-T.t>1.9){if(g)g.want=false;tryT=null;mark('missed',a,{b});a.acc=7;tReal=now+rr(.8,2);nextTouch=now+.5;a.st=RAID}}
  // raider runs home over the middle line, defenders chase to the line
  function away(){phase='away';const a=raider;drop(a);if(a.act)stopAct(a);tryT=null;a.noLoco=false;a.st=EASY;a.hold=0;a.plan=[];a.acc=9;a.solo=false;goto(a,...at(att,2.2,kT(a.x,a.y)*.6),{v:4.6,face:null});for(const b of defs()){b.noLoco=false;b.st=GUARD;const d=dist(a,b);if(touched.has(b)){b.st=EASY;b.go={x:b.x,y:b.y,v:1,face:b.f};later(now+.25,()=>{if(!b.act)perform(b,now,both(s=>[[now+.3,{o:[s*.05,-.3,.24]}],[now+.7,{o:[s*.05,-.3,.24]}],[now+1.2,{o:[s*.05,-.48,.12]}]],{lean:[[now+.4,.3],[now+1.1,.08]]}))})}
      else later(now+rr(.08,.3),()=>{if(d<3.2&&phase==='away')goto(b,...at(-att,.8,clamp(kT(b.x,b.y),-3.4,3.4)),{v:3.8,face:faceMid(-att)})})}t0=now}
  // ---------- tackle. roles: what each defender holds, where he stands and how low he goes. dn = 0 raider up, 1 raider on the ground
  const ROLE={ankle:{cap:s=>[s==='R'?12:15,s==='R'?13:16,.055],u:.8,wrap:.75,du:.09,fist:.75,r:.5,way:Math.PI,off:.18,st:dn=>({w:.34,s:.66,d:.5,lean:lerp(1.12,1.25,dn),knee:.4,open:.25})},
    thigh:{cap:s=>[s==='R'?11:14,s==='R'?12:15,.09],u:.55,wrap:.8,du:.16,fist:.45,r:.5,way:2.05,off:0,st:dn=>({w:.4,s:lerp(.6,.34,dn),d:lerp(.36,.5,dn),lean:lerp(.92,1.26,dn),knee:.4,open:.25})},
    waist:{cap:()=>[0,1,.14],u:.4,wrap:.7,du:.24,fist:.3,r:.52,way:-1.75,off:0,st:dn=>({w:.44,s:lerp(.5,.34,dn),d:lerp(.2,.5,dn),lean:lerp(.72,1.22,dn),knee:.4,open:.25})},
    block:{cap:()=>[1,2,.15],u:.5,wrap:.65,du:.1,fist:.1,r:.66,way:0,off:0,st:dn=>({w:.6,s:.45,d:.24,lean:.5,knee:.4,open:.3})}};
  function tackle(){phase='tackle';const a=raider,slip=result==='slip',l=defs(),x=R(),kind=slip?(x<.6?'ankle':'thigh'):l.length<3?(x<.5?'ankle':'thigh'):x<.36?'ankle':x<.7?'thigh':'block',f=faceMid(-att);
    let want={ankle:['ankle','thigh','waist'],thigh:['thigh','waist','ankle'],block:['block','waist','thigh']}[kind];if(slip)want=want.slice(0,2);tk={kind,slip,t:now,step:'catch',first:0};mark(result,a,{kind});drop();if(a.act)stopAct(a);a.plan=[];a.hold=0;a.solo=true;a.tr=7.5;a.st=PULL;a.dn=0;
    const home=kind==='block'?f:f;goto(a,...at(-att,-6,kT(a.x,a.y)),{v:kind==='block'?.5:slip?1.1:.8,face:home});hold=[];
    for(const r of want){const Q=ROLE[r];let b=null,m=99;for(const c of l){if(c.role)continue;const w=Q.way*1+f,d=hyp(a.x+Math.cos(w)*.6-c.x,a.y+Math.sin(w)*.6-c.y);if(d<m){m=d;b=c}}if(!b||m>3.6)continue;const sd=turn(Math.atan2(b.y-a.y,b.x-a.x)-f)>0?'L':'R';hold.push(b);b.role=r;b.way=Q.way;if(b.act)stopAct(b);b.solo=true;b.plan=[];b.hold=0;b.acc=11;b.noLoco=false;b.tr=8;b.rx=b.ry=b.dl=0;
      /* everyone gets an own side: thigh against waist, thigh against ankle */if(r==='thigh'||r==='waist')b.way=(sd==='L'?1:-1)*Math.abs(Q.way);if(r==='waist'&&hold.some(c=>c.role==='thigh'))b.way=-Math.sign(hold.find(c=>c.role==='thigh').way)*Math.abs(Q.way);const an=r==='thigh'&&hold.find(c=>c.role==='ankle'),wa=r==='thigh'&&hold.find(c=>c.role==='waist');if(an)b.way=(an.leg==='L'?-1:1)*Math.abs(Q.way);if(wa)b.way=-Math.sign(wa.way)*Math.abs(Q.way);
      const side=r==='ankle'?(hold.some(c=>c.role==='thigh'&&c.way>0)?'R':hold.some(c=>c.role==='thigh')?'L':sd):b.way>0?'L':'R';b.leg=side;b.cap=Q.cap(side);b.g=SD.map(s=>grab(b,s,a,b.cap,{u:Q.u,wrap:Q.wrap,du:Q.du,fist:Q.fist,kind:r,from:now+.12,rate:6,hit:g=>{if(!tk.first){tk.first=now;tk.by=r;sounds?.('tap',V(a.x,.6,-a.y))}b.tg=b.tg||now}}))}
    for(const b of l)if(!b.role){b.noLoco=false;b.st=GUARD}ringUp()}
  // the others come round in the order they stand in, each with room, but stay out of the way he falls
  const ringUp=()=>{const a=raider,f=a.f,rest=defs().map(b=>[turn(Math.atan2(b.y-a.y,b.x-a.x)-f-Math.PI),b]).sort((x,y)=>x[0]-y[0]);rest.forEach(([w,b],i)=>{b.ring=f+Math.PI+clamp(w,-1.2,1.2)*.4+(i-(rest.length-1)/2)*.52})};
  const holding=()=>grips.filter(g=>g.a===raider&&g.b.role&&g.want&&g.k>.9);
  function tackleStep(dt){const a=raider,f=a.f,c=Math.cos(f),n=Math.sin(f);a.dn=lerp(a.dn,a.down?1:0,Math.min(1,dt*8));
    // helpers: stand at the right place round what they hold, and move in until both arms are long enough
    for(const b of hold){if(!b.role)continue;const Q=ROLE[b.role],A=a.J[b.cap[0]],B=a.J[b.cap[1]],px=lerp(A.x,B.x,Q.u),py=-lerp(A.z,B.z,Q.u);let w=f+b.way;if(b.role==='ankle')w=f+Math.PI+(b.leg==='L'?-1:1)*.85;const r=lerp(Q.r,b.role==='ankle'?Q.r:.64,a.dn);
      let ex=0,ey=0;for(const g of b.g)if(g.want&&g.reach){const m=g.reach-.5;if(m>0){b.dl=Math.min(.3,(b.dl||0)+m*dt*3);ex+=g.C.x-b.x;ey+=-g.C.z-b.y;const l=hyp(ex,ey)||1;b.rx+=ex/l*m*dt*5;b.ry+=ey/l*m*dt*5}}b.rx*=1-dt*.8;b.ry*=1-dt*.8;const rl=hyp(b.rx,b.ry);if(rl>.4){b.rx*=.4/rl;b.ry*=.4/rl}
      const gx=px+Math.cos(w)*r+b.rx,gy=py+Math.sin(w)*r+b.ry,far=hyp(gx-b.x,gy-b.y);b.near=far<1.1?Math.min(1,(b.near||0)+dt/.28):Math.max(0,(b.near||0)-dt*2);goto(b,gx,gy,{v:far>.5?4.6:2.2,face:Math.atan2(py-b.y,px-b.x)});const s=Q.st(a.dn),k=b.near;b.noLoco=far<.7;b.st={...s,d:lerp(.2,s.d,k),lean:lerp(.45,s.lean+(b.dl||0),k),s:s.s*k*(b.num%2?1:-1),arms:arm(.12,-.25,.45)};
      const kn=b.st.d>.42&&b.crouch>.33;for(const q of SD)b[q+'F'].keep=kn&&(b.st.s>0)===(q==='R')?1.0:0;if(b.role==='block'&&a.down)for(const g of b.g)g.want=false}
    for(const b of active(-att))if(!b.role){const w=b.ring;goto(b,a.x+Math.cos(w)*2.3,a.y+Math.sin(w)*2.3,{v:2.6,face:Math.atan2(a.y-b.y,a.x-b.x)})}
    const h=holding(),men=new Set(h.map(g=>g.b)).size,first=tk.first;
    if(tk.step==='catch'){if(first&&men){tk.step='pull';tk.fallAt=now+rr(.55,1);if(tk.by==='ankle'){// the held foot cannot move: one long step with the other, then he is stretched out
          const o=a.leg0=hold.find(b=>b.role==='ankle').leg==='R'?'L':'R',g=o==='R'?-1:1;a.hold=now+9;const H=a[(o==='R'?'L':'R')+'F'].p;a.plan=[{s:o,x:H.x+c*.62-n*g*.24,y:-H.z+n*.62+c*g*.24,yaw:f,t0:now,t1:now+.28,lift:.1}];goto(a,H.x+c*.34-n*g*.12,-H.z+n*.34+c*g*.12,{v:1,face:f})}}
      else if(now-tk.t>2.6){mark('no hold',a);tk=null;for(const b of hold){drop(b);b.role=null;b.solo=false;b.acc=7;b.tr=undefined}hold=[];a.tr=undefined;return away()}}
    else if(tk.step==='pull'){if(tk.by!=='ankle'&&!tk.set){tk.set=1;a.go.v=tk.slip?.9:.45}a.side=a.side;if(now>tk.fallAt&&(men>=Math.min(2,hold.length)||now>tk.fallAt+1))fall()}
    else if(tk.step==='down'){// he fights, the line decides
      if(!tk.over&&now>tk.tf+.6){const cross=[7,10].some(j=>att*kS(a.J[j].x,-a.J[j].z)>.02&&a.J[j].y<Y0+.12);if(cross){tk.over='escape';for(const b of hold)if(b.tg&&grips.some(g=>g.b===b&&g.want&&g.k>.9))touched.add(b);if(!touched.size)tk.over='tackled'}else if(now>tk.tf+1.5)tk.over='tackled';if(tk.over){sounds?.('whistle');mark('whistle',a);later(now+.45,()=>{for(const b of hold){drop(b);b.st=EASY}});tk.step='wait';tk.up=now+rr(.6,.9)}}}
    else if(tk.step==='wait'&&now>tk.up&&!hold.some(b=>b.crouch>.3&&dist(a,b)<.45)){tk.step='rise';rise()}
    else if(tk.step==='rise'&&now>tk.done)finish(tk.over)
    if(tk&&/wait|rise/.test(tk.step))for(const b of hold)if(b.role&&!grips.some(g=>g.b===b)){// let go, stand up, step back
      b.role=null;b.near=0;b.solo=false;b.acc=5;b.tr=undefined;b.noLoco=false;for(const q of SD)b[q+'F'].keep=0;b.st=EASY;b.fw.R=b.fw.L=.15;ringUp()}}
  // the fall. forward: knees give way, hips drop, hands and chest hit the soil, a small bounce. back: he sits down hard and rolls on his back
  const ground=(a,z,x,h=.045)=>{const c=Math.cos(a.f),n=Math.sin(a.f);return V(a.x+c*z-n*x,Y0+h,-(a.y+n*z+c*x))};
  function fall(){const a=raider,e=now,back=tk.kind==='block',c=Math.cos(a.f),n=Math.sin(a.f);tk.step='down';tk.tf=now;a.down=1;a.hold=now+99;a.plan=[];a.lockF=true;a.fall=back?-1:1;const go=back?-.5:.62;a.acc=9;goto(a,a.x+c*go,a.y+n*go,{v:back?1.5:1.75,face:a.f});const w=rr(-.16,.16),px=go;
    const lf=[-n,0,-c],aim=s=>V(-n*-s,0,-c*-s);/* thumbs in, palms down */
    if(back)perform(a,e,both(s=>[[e+.3,{o:[s*.3,-.25,.3]}],[e+.58,{p:ground(a,px-.52,s*.42),aim:V(c,0,-n),face:[0,1,0]},'in'],[e+9,{p:ground(a,px-.52,s*.42),aim:V(c,0,-n),face:[0,1,0]}]],{crouch:[[e+.34,.5,'in'],[e+.52,.77,'in'],[e+.62,.74],[e+.74,.765]],hp:[[e+.3,-.12],[e+.62,-.98,'in'],[e+.74,-.88],[e+.9,-1.0]],lean:[[e+.3,.3],[e+.7,.12],[e+1.2,.28]],hr:[[e+.6,w]],side:[[e+1,.1],[e+1.5,-.1],[e+2,0]]}),e+30);
    else{const reach=tk.slip?1.12:.98;perform(a,e,both(s=>[[e+.24,{o:[s*.12,-.2,.48]}],[e+.52,{p:ground(a,px+reach-.08,s*.22),aim:aim(s),face:[0,1,0]},'in'],[e+.95,{p:ground(a,px+reach,s*.2),aim:aim(s),face:[0,1,0]}],[e+1.35,{p:ground(a,px+reach-.06,s*.24),aim:aim(s),face:[0,1,0]}],[e+9,{p:ground(a,px+reach-.06,s*.24),aim:aim(s),face:[0,1,0]}]],{crouch:[[e+.26,.36,'in'],[e+.5,.77,'in'],[e+.6,.73],[e+.72,.765]],hp:[[e+.24,.3],[e+.5,1.36,'in'],[e+.6,1.28],[e+.74,1.38]],lean:[[e+.26,.5],[e+.55,.02],[e+.9,-.16],[e+1.3,-.05]],hr:[[e+.5,w]],side:[[e+.8,.12],[e+1.15,-.12],[e+1.5,.1],[e+1.9,0]]}),e+30)}
    later(e+.5,()=>sounds?.('ball',V(a.x,.2,-a.y)))}
  // up again: hands under the chest, on the knees, one foot, the other foot
  function rise(){const a=raider,r=now,back=a.fall<0,c=Math.cos(a.f),n=Math.sin(a.f),lead=R()<.5?'R':'L',o=lead==='R'?'L':'R',q=s=>s==='R'?-1:1;a.acc=4;
    if(back){const x=a.x+c*.36,y=a.y+n*.36;for(const s of SD){a.plan.push({s,x:a.x+c*(.42+(s===lead?.1:-.06))-n*q(s)*.17,y:a.y+n*(.42+(s===lead?.1:-.06))+c*q(s)*.17,yaw:a.f+q(s)*.2,t0:r+(s===lead?0:.2),t1:r+(s===lead?.2:.4),lift:.05})}a.plan.sort((u,v)=>u.t0-v.t0);later(r+.35,()=>goto(a,x,y,{v:1.1,face:a.f}));
      perform(a,r,both(s=>[[r+.5,{o:[s*.14,-.15,.5]}],[r+1,{o:[s*.08,-.34,.36]}],[r+1.5,{o:[s*.05,-.47,.14]}]],{crouch:[[r+.4,.74],[r+.85,.5],[r+1.5,.03]],hp:[[r+.6,.1],[r+.9,.3],[r+1.5,0]],lean:[[r+.5,.6],[r+.9,.7],[r+1.55,.08]],hr:[[r+.5,0]],side:[[r+.3,0]]}));tk.done=r+1.65}
    else{const x=a.x-c*.3,y=a.y-n*.3;goto(a,x,y,{v:.9,face:a.f});const P=(z,s)=>a.plan.push({s,x:x+c*z-n*q(s)*.17,y:y+n*z+c*q(s)*.17,yaw:a.f+q(s)*.2,t0:0,t1:0,lift:.07});P(.16,lead);P(-.02,o);a.plan[0].t0=r+.55;a.plan[0].t1=r+.85;a.plan[1].t0=r+.92;a.plan[1].t1=r+1.18;
      perform(a,r,both(s=>[[r+.12,{p:ground(a,.42,s*.24),face:[0,1,0]}],[r+.62,{p:ground(a,.42,s*.24),face:[0,1,0]}],[r+1,{o:[s*.03,-.36,.36]}],[r+1.75,{o:[s*.05,-.48,.12]}]],{crouch:[[r+.55,.5],[r+.95,.47],[r+1.75,.03]],hp:[[r+.55,.78],[r+1,.42],[r+1.6,0]],lean:[[r+.55,.12],[r+1,.5],[r+1.75,.06]],hr:[[r+.5,0]],side:[[r+.3,0]]}));tk.done=r+1.9}
    later(r+(back?.35:.5),()=>{a.fall=null;for(const s of SD)a[s+'F'].keep=0});later(tk.done-.45,()=>{a.down=0;a.hold=0;a.lockF=false})}
  // feet of someone on the ground: toes drag when the legs are fully stretched
  const legsDown=(a,dt)=>{for(const s of SD){const F=a[s+'F'],H=a.J[s==='R'?11:14];F.drag=false;if(a.fall>0){F.keep=lerp(F.keep||0,1.25,Math.min(1,dt*5));if(!F.sw){const p=F.pitch;F.p.y=Y0+.018+.1*Math.cos(p)+.115*Math.sin(p)}}if(F.sw)continue;const d=H.distanceTo(F.p);if(d>.785){const k=(d-.785)/d;F.p.x+=(H.x-F.p.x)*k;F.p.z+=(H.z-F.p.z)*k;F.drag=true}}};
  function finish(r){phase='after';t0=now;const S=att,O=-att,was=[T[0].pts,T[1].pts],outs=[T[0].out.length,T[1].out.length];stat.res[r]=(stat.res[r]||0)+1;let win=0,al=0,rev=0;const nT=touched.size,who=raider;
    if(r==='tackled'){team(O).pts++;win=O;goOut(raider);rev=revive(O,1)}else if(nT){win=S;team(S).pts+=nT;for(const b of touched)goOut(b);rev=revive(S,nT)}
    grips=[];for(const a of pl){if(!a.isOut)free(a);if(!a.isOut)a.st=EASY;a.link=null}
    for(const q of[S,O])if(!active(q).length){al=q;team(-q).pts+=2;revive(q,7)}show();mark('end '+r,raider);stat.ends.push({r,S,nT,was,now:[T[0].pts,T[1].pts],outs,outNow:[T[0].out.length,T[1].out.length],rev,al,who:who.isOut});if(stat.ends.length>200)stat.ends.shift();
    if(win){for(const a of active(win))later(now+rr(.05,.5),()=>{if(!a.act&&!a.isOut&&!(a.sitting>0))cheer(a,now,R()<.65?1:2)});sounds?.('cheer',V(kx(O*3,0),1,-ky(O*3,0)))}
    react(win?1:.35);
    const e=win===-1?'R':win===1?'L':null;if(e)later(now+.2,()=>perform(ref,now,{[e]:[[now+.35,{o:[e==='R'?-.52:.52,.06,.05]}],[now+1.7,{o:[e==='R'?-.52:.52,.06,.05]}],[now+2.2,{o:[0,-.5,.1]}]]}));
    raider=null;att=-att;setSlots();later(now+2.4,ready)}
  // joy: 1 both arms up, 2 a fist, 3 clapping
  const cheer=(a,t,k)=>{if(k===3){const n=5+(R()*5|0),K=s=>{const l=[[t+.25,{o:[-s*.06,-.2,.36]}]];for(let i=0;i<n;i++)l.push([t+.36+i*.27,{o:[-s*.185,-.18,.36]}],[t+.48+i*.27,{o:[-s*.08,-.2,.36]}]);l.push([t+.9+n*.27,{o:[s*.04,-.48,.12]}]);return l};perform(a,t,both(K))}
    else perform(a,t,k===1?both(s=>[[t+.28,{o:[s*.14,.48,.1]}],[t+.55,{o:[s*.1,.38,.2]}],[t+.85,{o:[s*.15,.5,.1]}],[t+1.6,{o:[s*.04,-.48,.12]}]]):{R:[[t+.28,{o:[-.1,.45,.2]}],[t+.52,{o:[-.14,-.1,.3]}],[t+.78,{o:[-.1,.48,.18]}],[t+1.5,{o:[-.04,-.48,.12]}]]})};
  // people round the court: they bend forward to see a tackle, they clap or throw the arms up after a good raid. api.fans = [people, clock] of ground.js
  const crowd=()=>[...fans.map(a=>[a,()=>now]),...(api.fans?api.fans[0].map(a=>[a,api.fans[1]]):[])];
  const react=k=>{for(const[a,ck]of crowd())if(R()<k*.9)later(now+rr(.1,.7),()=>{if(!a.act)cheer(a,ck(),R()<.62?3:R()<.6?1:2)})},peek=()=>{for(const[a,ck]of crowd())if(R()<.6)later(now+rr(.1,.5),()=>{if(a.act)return;const t=ck();perform(a,t,{lean:[[t+.35,rr(.16,.32)],[t+1.6,.2],[t+2.2,.03]],side:[[t+.4,rr(-.12,.12)],[t+2,0]]})})};
  const setSlots=()=>{for(const S of[-1,1])active(S).sort((a,b)=>kT(a.x,a.y)-kT(b.x,b.y)).forEach((a,i)=>a.slot=i)};
  const eye=V(),api={sq,all,players:pl,stat,log,team:T,ref,crowd:fans,fans:null,onScore:null,CAP,JN,get now(){return now},get phase(){return phase},get raider(){return raider},get result(){return result},set result(v){result=v},get step(){return tk?.step},get kind(){return tk?.kind},grips:()=>grips,read,full,cq:0,
    start(){// a game that is already going
      T[0].pts=11;T[1].pts=9;for(const[S,n]of[[-1,1],[1,2]])for(let i=0;i<n;i++){const a=team(S).l[6-i];goOut(a);place(a,...seat(a),KA+Math.PI/2);a.sitting=1}setSlots();show();ready()},
    update(dt,t){now=t;dt0=dt;fr++;while(tasks.length&&tasks[0][0]<=now)tasks.shift()[1]();for(const a of pl)unsit(a);
      if(phase==='ready'){chain(dt);if(now-t0>1&&(now-t0>7||raider.sp<.2&&Math.abs(kS(raider.x,raider.y))<1&&defs().every(a=>a.sp<.7))){setSlots();begin()}}
      else if(phase==='raid'){chain(dt);raidStep()}
      else if(phase==='away'){const p=att*kS(raider.x,raider.y);if(p>.5)finish(touched.size?'touch':'empty')}
      else if(phase==='tackle'){if(!tk.pk){tk.pk=1;peek()}tackleStep(dt)}
      const c=raider||api.last;if(raider)api.last=raider;eye.set(c?c.x:KC[0],c?.down?.4:1.1,-(c?c.y:KC[1]));
      for(const a of pl){sitDown(a,dt);a.gaze=a===raider?null:eye;if(a===raider&&(phase==='raid'||phase==='ready')){let b=tryT?.b;if(!b){const l=defs();b=l[2]||l[0]}if(b){a.gzp||=V(b.x,1.2,-b.y);a.gaze=a.gzp.lerp(jv.set(b.x,1.2,-b.y),Math.min(1,dt*6))}}}
      const rs=c?clamp(kS(c.x,c.y),-4,4):0;if(!ref.act)goto(ref,kx(rs*.8,5.9),ky(rs*.8,5.9),{v:1.5,walk:true,face:KA-Math.PI/2});ref.gaze=eye;
      if(phase!=='wait')linkHands(dt);
      for(const a of all){drive(a,dt,now);if(a.down)legsDown(a,dt);else a.RF.drag=a.LF.drag=false;legs(a)}spread(all,phase==='raid'?.55:.64);pullAlong();push();
      // the people outside move little, so they are worked out every third time
      fans.forEach((a,i)=>{a.gaze=eye;a.skip=(fr+i)%3>0;if(!a.skip)drive(a,dt*3,now)});
      for(const a of pl){linkArms(a);sitPose(a);if(a.gu>.0005)a.up=(a.up||0)+a.gu}useGrips(dt);
      for(const s of sq.set){let ch=false;for(const a of s.l)for(let h=0;h<2;h++){const q=SD[h],w=a.fist[q]=lerp(a.fist[q],a.fw[q],Math.min(1,dt*9)),i=a.i*3+h;if(Math.abs(s.kb.array[i]-w)>.01){s.kb.array[i]=w;ch=true}}if(ch)s.kb.needsUpdate=true}
      sq.update(dt);for(const a of all){read(a);lift(a,dt)}}};
  return api}
