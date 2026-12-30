// Boys hostel top floor: gym, three table tennis tables, carrom. Two tables have students playing, the middle one is for you.
// Rules engine based on PingPong-3D (MIT), see tt_engine.js. People: Microsoft Rocketbox (MIT) through athlete.js.
import * as THREE from 'three';
import {buildRoom,TABLES,CARROM} from './tt_room.js';
import {Kit} from './tt_kit.js';
import {RoomSquad,V,ease,clamp,batMatrix,sweet,holdBat} from './tt_body.js';
import {Rally,SX} from './tt_rally.js';
import {Carrom} from './tt_carrom.js';
import {makePlay} from './tt_play.js';
import {carromPlay} from './carrom_play.js';
import {LEVELS} from './tt_engine.js';
import {room} from '../net/room.js';
import {store} from '../ui/store.js';
import {jacket} from '../ui/person.js';
export async function build(ctx){
  const r=ctx.ROOMS.find(q=>q.id==='gym');if(!r?.g)return null;const[CX,CY]=r.c,rm=buildRoom(ctx,r),{root,env,mats,MIR,mv}=rm,E=Math.PI/2,PP=ctx.PP;
  const live=new THREE.Group();ctx.scene.add(live);live.visible=false;
  // sound: quieter when further away
  let ear=1;const say=(kind,s=.5,at)=>{const v=at?clamp(3.4/(1.2+Math.hypot(ctx.cam.position.x-at[0],-ctx.cam.position.z-at[1])),.05,1):1,g=s*v*.5,j=.95+Math.random()*.1,B=ctx.beep;if(g<.012)return;
    if(kind==='bat'){B(1180*j,0,.045,g,'triangle',760);B(420*j,0,.05,g*.6,'sine',250)}else if(kind==='table'){B(1650*j,0,.035,g*.8,'sine',1180);B(760*j,0,.03,g*.45,'triangle',560)}else if(kind==='net')B(190,0,.1,g*.8,'triangle',110);else if(kind==='floor')B(980*j,0,.04,g*.6,'sine',700);else if(kind==='wood')B(620*j,0,.03,g*.6,'triangle',380);else if(kind==='plate')B(300*j,0,.07,g*.6,'square',170);else if(kind==='win'){B(660,0,.12,.12,'triangle');B(880,.1,.18,.12,'triangle')}else if(kind==='lose'){B(330,0,.14,.09,'triangle');B(250,.1,.2,.09,'triangle')}};
  // ---- people at the tables
  const N=(k,o)=>({k,x:CX,y:CY,...o}),tt=new RoomSquad(PP,[N(3,{tone:.55}),N(1,{shirt:'#d9d6cc',shorts:'#20242c',tone:.7}),N(4,{tone:.62}),N(0,{shirt:'#a8322c',shorts:'#1c2430',tone:.75}),N(2,{shirt:'#2d6f55',shorts:'#23262c',tone:.5}),N(3,{tone:.8,shirt:'#c9a14a'}),N(1,{shirt:'#31589c',shorts:'#1d2027',tone:.6}),N(4,{shirt:'#4a5568',tone:.6,visible:false}),N(4,{tone:.45,shirt:'#7c2f3a',f:E*.72,clip:'idle'}),N(3,{tone:.68,shirt:'#5b7a96',f:0,clip:'sit'})],env);live.add(tt.g);
  const A=tt.a,opp=A[6],me=A[7],W1=A[8],W2=A[9],walls={wallN:CY+7.9,wallS:CY-7.9,wallE:CX+14.9},tab=i=>[CX+TABLES[i][0],CY+TABLES[i][1]];
  const T1=new Rally({x:tab(0)[0],y:tab(0)[1],sides:[[A[0]],[A[1]]],lane:[2.3,CY-4.4,CY+7],sound:(k,s)=>say(k,s*.7,tab(0)),...walls}),T3=new Rally({x:tab(2)[0],y:tab(2)[1],sides:[[A[2],A[3]],[A[4],A[5]]],level:{...LEVELS.club,k:1.36},lane:[2.3,CY-4.4,CY+7],sound:(k,s)=>say(k,s*.7,tab(2)),...walls});
  T1.onpoint=()=>rm.drawScore(...T1.m.state.scores);
  opp.x=tab(1)[0]-.1;opp.y=tab(1)[1]+2.05;opp.f=-E;W1.x=CX+3.35;W1.y=CY-1.55;W1.f=2.0;W2.x=CX-1.75;W2.y=CY+1.35;W2.h=.05;
  const play=makePlay(ctx,{x:TABLES[1][0],y:TABLES[1][1],CX,CY,me,opp,group:live,sound:(k,s)=>say(k,s)});
  // ---- bats and balls
  const bk=new Kit();{const e=new THREE.CylinderGeometry(1,1,1,28);const blade=(t,c,mat,z)=>{const g=e.clone();g.rotateX(E);g.scale(.0755,.079,t);bk.put(mat,g,c,new THREE.Matrix4().makeTranslation(0,.137,z))};blade(.0065,'#c99a62','paint',0);blade(.0035,'#c22419','paint',-.005);blade(.0035,'#17181b','paint',.005);bk.box('paint',0,0,-.045,.027,.021,.105,'#b77f47',{r:.008});bk.box('paint',0,-.0065,.052,.05,.006,.03,'#c9a06a',{r:.004});bk.box('paint',0,.0065,.052,.05,.006,.03,'#c9a06a',{r:.004});bk.box('paint',0,0,-.05,.024,.0225,.012,'#7c1d1a')}
  const tmp=new THREE.Group(),bg=bk.build({paint:mats.paint},tmp).paint.geometry,batM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,envMap:env,envMapIntensity:.7}),bats=new THREE.InstancedMesh(bg,batM,10);bats.frustumCulled=false;live.add(bats);const holders=[...A.slice(0,8),W1,W2];
  const balls=new THREE.InstancedMesh(new THREE.SphereGeometry(.02,16,12),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.35,emissive:'#8a8a84',envMap:env}),3);balls.frustumCulled=false;live.add(balls);
  // ---- carrom
  const cq=new RoomSquad(PP,[N(4,{tone:.5}),N(3,{tone:.75,shirt:'#8a8f95'}),N(0,{shirt:'#5b2d6b',shorts:'#1f232a',tone:.6}),N(3,{tone:.45,shirt:'#2f6d6a'})],env);live.add(cq.g);const car=new Carrom(ctx,root,CARROM[0],CARROM[1],cq,env,(k,s)=>say(k,s,[CX+CARROM[0],CY+CARROM[1]]));
  // ---- gym people
  const seat=mv.seat,gq=new RoomSquad(PP,[N(2,{x:CX-13.3,y:CY+6.12,h:.195,f:E,clip:'run',rate:.92,tone:.62,lean:.05}),N(0,{x:CX-9.9,y:CY+5.76,h:.2,f:E,shirt:'#d0632a',shorts:'#1b1d22',tone:.55}),N(1,{x:CX+mv.bar.x,y:CY+mv.bar.y-1.18,h:.6,f:-E,shirt:'#2b2e33',shorts:'#3a4a66',tone:.7}),N(3,{x:CX+mv.bar.x+.02,y:CY+mv.bar.y+1.06,f:-E,tone:.55,shirt:'#b9b4a6'}),N(2,{x:CX+seat[0]+.03,y:CY+seat[1],f:Math.PI,clip:'sit',tone:.72,shirt:'#e4e1d8',shorts:'#22252b',h:.06}),N(2,{x:CX-4.15,y:CY+4.95,f:0,tone:.52,shirt:'#1f2329',shorts:'#5a6068'}),N(1,{x:CX-6.2,y:CY+2.85,f:-E,clip:'stretch',tone:.58,shirt:'#3a7a68',shorts:'#20242b',h:.074}),N(3,{x:CX-6.75,y:CY-2.5,f:-.5,clip:'talk',tone:.66,shirt:'#6b7f4e'}),N(4,{x:CX-5.85,y:CY-3.05,f:2.6,clip:'idle',tone:.5,shirt:'#aab3bd'})],env);live.add(gq.g);const[run,bike,press,spot,pull,curl,stre,t1,t2]=gq.a;press.tilt=-E;
  const dk=new Kit();dk.tube('chrome',[0,0,-.065],[0,0,.065],.0135,'#c9ced2',12);for(const s of[-1,1])dk.put('rubber',new THREE.CylinderGeometry(.052,.052,.07,6),'#1b1c1f',new THREE.Matrix4().makeTranslation(0,s*.1,0));const dg=new THREE.Group();dk.build(mats,dg);const dumb=[dg,dg.clone()];live.add(...dumb);for(const d of dumb)d.matrixAutoUpdate=false;
  // walls for the walker: one short line where each person stands
  for(const a of[W1,t1,t2,curl,spot])ctx.solids.push([[a.x-.12,a.y],[a.x+.12,a.y]]);
  // ---- shadows under people
  const all=[...A,...cq.a,...gq.a],sh=new THREE.InstancedMesh(rm.SG,rm.shM,all.length);sh.frustumCulled=false;sh.renderOrder=1;live.add(sh);
  // ---- mirror: draws the room once more from the other side, small and only when you can see it
  const RT=new THREE.WebGLRenderTarget(720,290,{type:THREE.HalfFloatType,samples:0}),vc=new THREE.PerspectiveCamera(),mm=new THREE.Mesh(new THREE.PlaneGeometry(MIR.w,MIR.h),new THREE.ShaderMaterial({uniforms:{t:{value:RT.texture},m:{value:new THREE.Matrix4()},on:{value:0}},vertexShader:'uniform mat4 m;varying vec4 u;varying vec2 q;void main(){q=uv;u=m*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;uniform float on;varying vec4 u;varying vec2 q;void main(){vec3 c=mix(vec3(.46,.48,.48)*(.8+.35*q.y),texture2DProj(t,u).rgb*vec3(.93,.96,.95),on);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  mm.position.set(MIR.x+.004,MIR.z,-MIR.y);mm.rotation.y=-E;root.add(mm);const mx=CX+MIR.x,hid=[],vp=new THREE.Matrix4(),fr=new THREE.Frustum(),box=new THREE.Box3(V(mx-.05,.4,-(CY+MIR.y+MIR.w/2)),V(mx+.05,2.5,-(CY+MIR.y-MIR.w/2)));let mf=0;
  const mirror=()=>{const cam=ctx.cam,u=mm.material.uniforms,Q=ctx.quality();if(Q>0){u.on.value=0;return}if(cam.position.x>mx-.1||!fr.intersectsBox(box)||cam.position.distanceTo(mm.getWorldPosition(P))>11)return;if(u.on.value&&(mf^=1))return;
    // camera behind the glass, looking straight at it, with the mirror as its window
    const e=vc,d=mx-cam.position.x,z0=-(CY+MIR.y),px=mx+d;e.position.set(px,cam.position.y,cam.position.z);e.rotation.set(0,E,0);e.updateMatrixWorld();const n=.05+d,k=n/d,l=(z0-MIR.w/2-cam.position.z)*k,rr=(z0+MIR.w/2-cam.position.z)*k,t=(MIR.z+MIR.h/2-cam.position.y)*k,b=(MIR.z-MIR.h/2-cam.position.y)*k;
    // looking to -x: right hand side of the picture is -z
    e.projectionMatrix.makePerspective(-rr,-l,t,b,n,60);e.projectionMatrixInverse.copy(e.projectionMatrix).invert();
    hid.length=0;for(const o of ctx.scene.children)if(o.visible&&!o.isLight&&o!==r.g&&o!==live){o.visible=false;hid.push(o)}mm.visible=false;const R=ctx.R,rt=R.getRenderTarget(),au=R.shadowMap.autoUpdate,tm=R.toneMapping;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(RT);R.clear();R.render(ctx.scene,e);R.setRenderTarget(rt);R.shadowMap.autoUpdate=au;R.toneMapping=tm;mm.visible=true;for(const o of hid)o.visible=true;
    vp.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);u.m.value.copy(vp).multiply(e.projectionMatrix).multiply(e.matrixWorldInverse).multiply(mm.matrixWorld);u.on.value=1};
  const P=V(),M=new THREE.Matrix4(),Zm=new THREE.Matrix4().makeScale(0,0,0),seen=(x,y,rad)=>fr.intersectsSphere(sp.set(P.set(CX+x,1.2,-(CY+y)),rad)),sp=new THREE.Sphere(),tint=[[1,1,1],[1,.72,.5],[.035,.05,.1],[.62,.68,.74]];let gdt=0,rep0=0,frm=0,busy=false,idle=null;
  const hp=(a,s,x,y,z,aim,face,w=1,pole)=>{const T=a[s]||(a[s]={p:V(),w:1,aim:V(),face:V()});T.p.set(x,y,z);T.w=w;T.aim?.copy(aim);T.face?.copy(face);T.pole=pole;return T};
  const u1=V(),u2=V(),dn=V(0,-.9,-.4);
  function gym(dt,now){const g=mv;for(const b of g.belts)b.material.map.offset.y=(b===g.belts[0]?now*2.65/2.25:0)%1;
    run.rate=.92;run.x=CX-13.3+Math.sin(now*.7)*.03;run.y=CY+6.02+Math.sin(now*.33)*.05;run.look=Math.sin(now*.4)*.12;
    {const w=7.6,a=-now*w;g.cranks[0].rotation.x=a;const cx=bike.x,cy=5.9,A2=(o)=>{const c=Math.cos(a),s=Math.sin(a);return[-(cy)*-1+(-(o*s))*1,o*c]};for(const[q,s,sg]of[['RF',1,1],['LF',-1,-1]]){const px=.17*s*Math.cos(a)*-0,sn=Math.sin(a),cs=Math.cos(a);const Y0=.36+.17*s*(-sn)*-1*0;const F=bike[q]||(bike[q]={p:V(),w:1});/* pedal s sits at local y = s*.17 */const ly=s*.17,yy=ly*cs,zz=ly*sn;F.p.set(cx+(s>0?.13:-.13),.36+zz*1+.115,-(CY+cy+yy)+.09)}
      hp(bike,'R',cx+.235,1.20,-(CY+6.12),u1.set(-.3,.3,-1).normalize(),u2.set(.5,.8,.2));hp(bike,'L',cx-.235,1.20,-(CY+6.12),u1.set(.3,.3,-1).normalize(),u2.set(-.5,.8,.2));bike.lean=.42+Math.sin(now*w)*.012;bike.side=Math.sin(now*w)*.03;bike.crouch=.0;bike.pitch=-.25;bike.look=Math.sin(now*.23)*.2}
    // bench press: 3 seconds a rep, rests between sets by holding the bar up
    {const T=2.9,c=(now%46)/T,k=c>10?1:.5+.5*Math.cos(c%1*6.283+Math.sin(c%1*6.283)*.35),bh=.86+.31*k,by=g.bar.y+.02+.1*k,wob=Math.sin(now*9)*.003*(1-k);g.bar.g.position.set(g.bar.x,bh+wob,-by);for(const[s,q]of[['R',-1],['L',1]])hp(press,s,CX+g.bar.x+q*.36,bh-.085,-(CY+by),u1.set(-q,0,0),u2.set(0,.1,-1),1,V(q*.8,-.6,.3));for(const[s,q]of[['RF',-1],['LF',1]])press[s]={p:V(CX+g.bar.x+q*.3,.17,-(CY+g.bar.y-1.02)),w:1};press.pitch=.15;press.flat=false;const rp=Math.floor(c);if(rp!==rep0){rep0=rp;say('plate',.12,[CX+g.bar.x,CY+g.bar.y])}
      spot.pitch=.45;spot.look=0;spot.lean=.12;for(const[s,q]of[['R',-1],['L',1]])hp(spot,s,spot.x+q*.17,1.02,-(spot.y-.36),u1.set(-q*.6,.2,.6).normalize(),u2.set(0,-1,0),.95)}
    // lat pull-down
    {const c=now%34,on=c<27,k=on?.5-.5*Math.cos(c/2.7*6.283):0,x=g.lat.x,h=1.74-.4*k;g.lat.g.position.set(x+.05*k,h,-g.lat.y);for(const[s,q]of[['R',1],['L',-1]])hp(pull,s,CX+x+.05*k+.02,h-.09,-(CY+g.lat.y+q*.4),u1.set(0,0,q),u2.set(1,.15,0),1,V(.2,-.9,-q*.5));pull.lean=-.1-.12*k;pull.pitch=-.12+.1*k;g.stack.position.y=.62+.4*k;const cb=(m,x1,y1,x2,y2)=>{const L=Math.abs(y1-y2);m.position.set((x1+x2)/2,(y1+y2)/2,-g.lat.y);m.scale.y=L};cb(g.cable[0],x,2.16,x,h+.03);cb(g.cable[1],g.stack.position.x,2.16,g.stack.position.x,g.stack.position.y+.45)}
    // dumbbell curls, one arm after the other, looking into the mirror
    {const c=now%52,rest=c>40;for(const[s,q,o]of[['R',-1,0],['L',1,.5]]){const u=(now/3.1+o)%1,k=rest?0:u<.55?ease(u<.28?u/.28:(.55-u)/.27):0,th=.18+2.05*k,x=curl.x,y=curl.y;hp(curl,s,x+.02+.27*Math.sin(th),1.17-.27*Math.cos(th),-(y+q*(.27+.02*k)),u1.set(1-k,.05,0).lerp(u2.set(.15,0,-q),k).normalize(),u2.set(Math.sin(th)*k,-Math.cos(th)*k,-q*(1-k)).normalize(),1,dn)}curl.lean=.02;curl.twist=Math.sin(now/3.1*6.283)*.05;curl.pitch=.05;curl.look=Math.sin(now*.3)*.15}
    t1.look=.15*Math.sin(now*.5);t2.look=.2*Math.sin(now*.41+1);t2.pitch=.08*Math.sin(now*.9)}
  function blobs(){all.forEach((a,i)=>{if(!a.visible){sh.setMatrixAt(i,Zm);return}const s=a.clip==='sit'?.85:a.tilt?1.5:.78;M.makeScale(s,1,a.tilt?2.2:s).setPosition(a.x+(a.tilt?0:Math.cos(a.f)*.06),.066+(a===run?.14:0),-(a.y+(a.tilt?.8:Math.sin(a.f)*.06)));sh.setMatrixAt(i,M)});sh.instanceMatrix.needsUpdate=true}
  // free table: the student waits and keeps a ball up on the bat
  const wait=(dt,now)=>{const u=(now%.56)/.56,near=Math.hypot(ctx.me.x-opp.x,ctx.me.y-opp.y)<7;opp.clip='idle';opp.clip2=null;opp.mix=0;opp.RF=opp.LF=null;opp.crouch+=(.0-opp.crouch)*.2;opp.lean+=(.06-opp.lean)*.2;opp.twist*=.8;opp.side*=.8;const h=1.02+.03*Math.sin(u*6.283);idle||=V();idle.set(opp.x-.16,h+.03+Math.max(0,4.9*.56*.56*u*(1-u)),-(opp.y-.42));
    holdSoft(opp,idle.x,h,idle.z);opp.L=null;const g=(now%9)>6&&near;const tx=g?ctx.me.x-opp.x:0,ty=g?ctx.me.y-opp.y:-1,a=Math.atan2(Math.sin(Math.atan2(ty,tx)-opp.f),Math.cos(Math.atan2(ty,tx)-opp.f));opp.look+=(clamp(a,-1,1)-opp.look)*Math.min(1,dt*4);opp.pitch+=((g?-.05:.4)-opp.pitch)*Math.min(1,dt*4)};
  const holdSoft=(a,x,h,z)=>{holdBat(a,u1.set(x,h,z),V(-.25,.02,1).normalize(),V(0,1,0),1)};
  function update(dt,now){frm++;const cam=ctx.cam;cam.updateMatrixWorld();fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));mats.view.uniforms.tint.value.setRGB(...tint[ctx.time()]);
    for(let i=0;i<mv.fans.length;i++)mv.fans[i].rotation.y=now*(9+i*.35);
    const R2=play.rally;if(R2)busy=true;else if(busy){busy=false;opp.x=tab(1)[0]-.1;opp.y=tab(1)[1]+2.05;opp.f=-E;opp.flat=false}
    T1.update(dt,now);T3.update(dt,now);if(!R2)wait(dt,now);
    // two who watch
    const b1=T1.ball;for(const[a,s]of[[W1,0],[W2,1]]){const an=Math.atan2(-b1.z-a.y,b1.x-a.x)-a.f,y=clamp(Math.atan2(Math.sin(an),Math.cos(an)),-1.1,1.1);a.look+=(y-a.look)*Math.min(1,dt*6);a.pitch+=(clamp(Math.atan2((s?1.25:1.6)-b1.y,Math.hypot(a.x-b1.x,a.y+b1.z)),-.4,.4)-a.pitch)*Math.min(1,dt*5)}W1.clip=T1.st==='talk'&&T1.m.state.bestRally&&Math.sin(now)>0?'clap':'idle';W2.lean=.1+.03*Math.sin(now*.5);
    const inGym=seen(-8.6,0,9.5),inTT=seen(6.6,2.5,9.5),gfar=cam.position.x>CX-1;
    if(inTT||R2||frm<3)tt.update(dt);if(R2)duo?.update(dt);T1.after();T3.after();R2?.after();
    if(seen(CARROM[0],CARROM[1],1.6)){car.update(dt,now);cq.update(dt)}else car.update(dt,now);
    gdt+=dt;if((inGym||frm<3)&&(!gfar||frm&1||gdt>.04)){gym(gdt,now);gq.update(gdt);gdt=0;curl.hand('R',dumb[0].matrix);curl.hand('L',dumb[1].matrix);for(const d of dumb)d.matrixWorldNeedsUpdate=true}
    holders.forEach((a,i)=>{if(!a.visible)bats.setMatrixAt(i,Zm);else bats.setMatrixAt(i,batMatrix(a,M))});bats.instanceMatrix.needsUpdate=true;
    [T1.ball,T3.ball,R2?R2.ball:idle].forEach((b,i)=>balls.setMatrixAt(i,M.makeTranslation(b.x,b.y,b.z)));balls.instanceMatrix.needsUpdate=true;blobs();
    // the picture of your own game must use this frame's camera
    mirror()}
  // ---- a match against a friend: two new bodies that wear what you both chose
  let duo=null;const swap=(m,o)=>{for(const[i,a]of[[6,o],[7,m]]){all[all.indexOf(holders[i])]=a;holders[i]=a}play.bodies(m,o)},friendSpot={x:tab(1)[0],y:tab(1)[1]-2.6,r:0,label:'Table tennis with a friend',update:play.update,
    start(){const l=({k,shirt,shorts,tone})=>N(k,{shirt,shorts,tone});duo=new RoomSquad(PP,[l(room.peerLook),l(store.look)],env);for(const s of duo.set)if(s.l[0].k===6)jacket(s.m.material);live.add(duo.g);opp.visible=false;swap(duo.a[1],duo.a[0]);play.start(room)},
    stop(){play.stop();swap(me,opp);opp.visible=true;live.remove(duo.g);for(const s of duo.set){s.t.dispose();s.m.material.dispose();s.m.customDepthMaterial.dispose();s.m.dispose()}duo=null}};
  room.games.set('tt',{label:'Table tennis',start(){const G=window.__g;friendSpot.mod||=G.mods.find(m=>m.room==='gym');if(G.room!==r){if(G.room)G.leave();G.enter(r)}G.startMatch(friendSpot)},stop(){const G=window.__g;if(G.match===friendSpot)G.endMatch()}});
  update(.01,.01);
  const spot0={x:tab(1)[0],y:tab(1)[1]-2.6,r:1.9,label:'Play table tennis',start:play.start,update:play.update,stop:play.stop};
  const carrom=carromPlay(ctx,{car,cq,live,r,env,look:l=>{const s=new RoomSquad(PP,[N(l.k,{shirt:l.shirt,shorts:l.shorts,tone:l.tone})],env);for(const q of s.set)if(q.l[0].k===6)jacket(q.m.material);return s}});
  return{room:'gym',live,update,play:[spot0,carrom.spot],test:{carrom,T1,T3,car,play,tt,gq,cq,rm,all,sweet,me,opp}}}
