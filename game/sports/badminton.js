// Badminton hall of the sports complex: four courts, students playing on three, the first one is free for you.
// Open source parts (all MIT, texts in licenses/): "pickleball" by panther37027 (flight solver, computer players, stroke tables),
// "3D badminton simulation" by microbot (shuttle turning, sizes of racket and shuttle), "DeepSeek-Badminton3D" by epcdiy (tactics of the rival).
import * as THREE from 'three';
import {Match} from './badminton_sim.js';
import {Players,Athlete,Look,V,FLOOR,racketGeo,stringsGeo,stringsTex,shuttleGeo,canvas} from './badminton_view.js';
import {buildHall,COURTS} from './badminton_hall.js';
import {Play} from './badminton_game.js';
import {dress} from '../uniform.js';
export async function build(ctx){
  const r=ctx.ROOMS.find(q=>q.id==='sport'),[X,Y]=r.c,live=new THREE.Group();r.g.add(live);const hall=buildHall(ctx,r),C=COURTS.map(y=>({X,Y:Y+y}));
  // people
  const list=[],mk=o=>{const a=new Athlete({x:X,y:Y,h:FLOOR,t:Math.random()*4,...o});list.push(a);return a},W=[['#c4281f','#1d2433'],['#f2f2ee','#1f3f7a'],['#1f6f4a','#20242a'],['#e0a020','#22262e'],['#2a5fa8','#f0f0ec'],['#7a2f8a','#1d1f26'],['#e8662a','#1a2740'],['#2a9aa0','#24282e'],['#20242a','#8a1f2a'],['#d9dde0','#2b2f36']];
  const pl=(k,i,tone)=>mk({k,shirt:W[i][0],shorts:W[i][1],tone,s:.965+(i*37%7)*.009});
  const me=pl(0,4,.62),opp=pl(1,6,.55);const G=[
    {c:C[1],m:new Match({teams:[['medium','medium'],['medium','hard']],seed:11,score:[4,6]}),a:[pl(0,0,.7),pl(2,1,.5),pl(1,2,.6),pl(0,3,.8)]},
    {c:C[2],m:new Match({teams:[['hard'],['medium']],seed:23,score:[7,5]}),a:[pl(1,5,.45),pl(2,7,.72)]},
    {c:C[3],m:new Match({teams:[['medium','easy'],['medium','medium']],seed:37,score:[2,3]}),a:[pl(5,8,.5),pl(0,7,.65),pl(1,9,.75),pl(5,3,.6)]}];
  for(const g of G){g.L=g.a.map(a=>new Look(a,g.c));for(let i=0;i<120*(9+G.indexOf(g)*7);i++)g.m.step();g.m.ev.length=0}
  // the student waiting on the free court, and you
  const idle={t:0,phase:'idle',hold:null,server:null,doubles:false},w0={x:.9,z:-1.25,vx:0,vz:0,s:-1,mode:'walk',hop:-9,face:{x:0,z:3},stroke:null},mL=new Look(me,C[0]),oL=new Look(opp,C[0]);me.visible=false;
  // a few on the benches and by the wall
  const watch=[[-9.55,-1.65,0,3,'sit'],[-9.55,-.75,.1,4,'sit'],[9.55,6.1,Math.PI,6,'sit'],[-9.55,6.9,-.1,1,'sit'],[-8.85,3.9,.15,3,'talk'],[-8.8,4.75,-.9,6,'idle'],[9.1,-3.4,Math.PI-.2,4,'idle']].map(([x,y,f,k,clip],i)=>mk({x:X+x,y:Y+y,f,k,clip,shirt:k<2?W[8][0]:['#3f6fa0','#d8d4c6',null,'#8a2430','#e6e2d6','#6a4a8a','#2f7a5a'][i],shorts:k<2?W[8][1]:null,tone:.45+i*.06,h:FLOOR,f0:f}));
  dress(watch,'watching',true);const squad=new Players(ctx.PP,list);live.add(squad.g);
  // rackets, strings, shuttles, soft shadows
  const all=[mL,oL,...G.flatMap(g=>g.L)],NR=all.length,NS=G.length+1,im=(g,m,n,sh)=>{const k=new THREE.InstancedMesh(g,m,n);k.frustumCulled=false;k.castShadow=!!sh;live.add(k);return k};
  const frames=im(racketGeo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.25}),NR,true),strings=im(stringsGeo(),new THREE.MeshStandardMaterial({map:stringsTex(),transparent:true,side:THREE.DoubleSide,depthWrite:false,roughness:.6}),NR);strings.renderOrder=3;all.forEach((_,i)=>frames.setColorAt(i,new THREE.Color(['#2f6fe0','#e8462a','#f0f0ee','#f2c02a','#1fa36a','#e8462a','#3a3d44','#2f6fe0','#d83a7a','#f0f0ee','#1fa36a','#f28a2a'][i%12])));
  const shut=im(shuttleGeo(),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.7,emissive:'#ffffff',emissiveIntensity:.12}),NS+3,true);
  const blob=canvas(64,64,c=>{const k=c.createRadialGradient(32,32,1,32,32,32);k.addColorStop(0,'rgba(20,12,6,.62)');k.addColorStop(.45,'rgba(20,12,6,.3)');k.addColorStop(1,'rgba(20,12,6,0)');c.fillStyle=k;c.fillRect(0,0,64,64)}),bg=new THREE.PlaneGeometry(1,1);bg.rotateX(-Math.PI/2);const NB=list.length*3+NS,shad=im(bg,new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),NB);shad.renderOrder=1;
  const M=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),P=V(),D=V(),DN=V(0,-1,0),S3=V(1,1,1),o={x:0,y:0,z:0},J=V();
  const st=Array.from({length:NS},()=>({p:V(0,-9,0),q:new THREE.Quaternion(),on:false}));
  // three shuttles lying about
  [[-8.9,-7.6,.4],[9.0,-10.9,2],[8.7,1.1,4]].forEach(([x,y,a],i)=>shut.setMatrixAt(NS+i,M.compose(P.set(X+x,FLOOR+.022,-(Y+y)),q.setFromUnitVectors(DN,D.set(Math.cos(a),-.34,Math.sin(a)).normalize()),S3)));
  let play=new Play(ctx,C[0],live),wasOn=false,two=null;const solo=play,duo=[mL,oL];// two = you and a friend over the network
  const hitSound=(e,c)=>{const d=Math.hypot(ctx.cam.position.x-(c.X+e.at.z),ctx.cam.position.z+c.Y+e.at.x),v=.34/(1+d*.22),B=ctx.beep;if(v<.03)return;const k={smash:[1500,.07,1.5],clear:[1150,.06,1],drive:[1200,.055,1],lift:[950,.05,.8],high:[950,.05,.8],push:[950,.05,.7]}[e.shot]||[800,.035,.45];B(k[0],0,k[1],v*k[2],'triangle',k[0]*.32);B(k[0]*2.6,0,.018,v*k[2]*.5,'square',k[0]);if(e.shot==='smash')B(210,0,.09,v*1.1,'sine',90)};
  const court=(g,i,dt,L,P2)=>{const m=g.m,t=m.t+(m.acc||0),s=st[i],F=m.fl,seen=F||m.hold?s.p:null;for(let j=0;j<L.length;j++)L[j].pre(P2[j],m,t,dt,s.on?seen:null);return t};
  // put the shuttle of a court in place after the bodies have moved
  const fly=(m,i,t,c,L,P2,dt)=>{const s=st[i],F=m.fl;s.on=!!(F||m.hold);if(!s.on)return;if(F){F.at(t,o);s.p.set(c.X+o.z,FLOOR+o.y,-c.Y-o.x);F.vel(t,o);D.set(o.z,o.y,-o.x);if(t>F.end){D.y=0;if(D.lengthSq()<.01)D.set(1,0,0);D.normalize();D.y=-.34}if(D.lengthSq()>1e-6){q2.setFromUnitVectors(DN,D.normalize());if(s.F!==F){s.F=F;s.age=0}s.age+=dt;s.q.slerp(q2,1-Math.exp(-(t>F.end?14:30)*dt))}}else{s.F=null;const j=P2.indexOf(m.hold);L[j].shuttle(s.p);q2.setFromUnitVectors(DN,D.set(.15,-1,.1).normalize());s.q.slerp(q2,1-Math.exp(-12*dt))}};
  const nap=(a,i,dt,now)=>{if(a.clip==='idle'||a.clip==='talk')a.look=Math.sin(now*.23+i*2)*.4;else{// people on benches follow the game in front of them
      const s=st[i%2?2:3],d=Math.atan2(-(s.p.z+a.y),s.p.x-a.x),w=Math.atan2(Math.sin(d-a.f),Math.cos(d-a.f));a.look+=(Math.max(-.9,Math.min(.9,w*.7))-a.look)*Math.min(1,dt*3)}};
  function update(dt,now){dt=Math.min(dt,.06);hall.update(dt);const T=[];
    for(let g=0;g<G.length;g++){const k=G[g],m=k.m;m.update(dt);for(const e of m.ev){if(e.type==='hit')hitSound(e,k.c);if(e.type==='point'&&k===G[0])hall.flips[0].set(m.score[0],m.score[1]);if(e.type==='point'&&k===G[1])hall.flips[1].set(m.score[0],m.score[1])}m.ev.length=0;T[g]=court(k,g+1,dt,k.L,m.p)}
    // free court
    const pm=play.on?play.m:null;let t0=0;if(pm){play.input(dt);if(pm.net||!play.menu||pm.over)pm.update(dt);for(const e of pm.ev)if(e.type==='hit')hitSound(e,C[0]);play.events(pm.ev);pm.ev.length=0;t0=court({m:pm,c:C[0]},0,dt,two?two.L:duo,pm.p);me.visible=!two;wasOn=true}
    else{if(wasOn){wasOn=false;oL.init=false;const p=play.back;if(p){w0.x=p.x;w0.z=p.z}w0.goal={x:.9,z:-1.25}}idle.t+=dt;const g=w0.goal;let vx=0,vz=0;if(g){const dx=g.x-w0.x,dz=g.z-w0.z,d=Math.hypot(dx,dz);if(d<.06)w0.goal=null;else{const v=Math.min(1.2,d*2);vx=dx/d*v;vz=dz/d*v}}const k=1-Math.exp(-dt*4);w0.vx+=(vx-w0.vx)*k;w0.vz+=(vz-w0.vz)*k;w0.x+=w0.vx*dt;w0.z+=w0.vz*dt;const cp=play.on?V(X+4.6,0,-C[0].Y):ctx.cam.position,cx=-(cp.z+C[0].Y),cz=cp.x-X;w0.face=cz>-1&&Math.hypot(cx,cz)<14?{x:cx,z:cz}:{x:4,z:1};oL.pre(w0,idle,idle.t,dt,cp.y<4?P.set(cp.x,1.6,cp.z):null);
      if(play.on){const f=w1;f.t+=dt;mL.pre(w1p,f,f.t,dt,null);me.visible=true}else me.visible=false;st[0].on=false}
    watch.forEach((a,i)=>nap(a,i,dt,now));
    squad.update(dt);two?.squad.update(dt);
    G.forEach((g,i)=>fly(g.m,i+1,T[i],g.c,g.L,g.m.p,dt));if(pm)fly(pm,0,t0,C[0],two?two.L:duo,pm.p,dt);
    all.forEach((L,i)=>{if(two&&i<2)L=two.L[i];if(L.a.visible)L.racket(M);else M.copy(Z);frames.setMatrixAt(i,M);strings.setMatrixAt(i,M)});
    const big=ctx.cam.position;st.forEach((s,i)=>{if(s.on){const k=i===0?1.45:1.15;shut.setMatrixAt(i,M.compose(s.p,s.q,S3.setScalar(k)));S3.setScalar(1)}else shut.setMatrixAt(i,Z)});void big;
    let n=0;const B=(x,z,w)=>{M.makeScale(w,1,w).setPosition(x,FLOOR+.006,z);shad.setMatrixAt(n++,M)};for(let a of list){if(two&&(a===me||a===opp))a=two.people[a===me?0:1];if(!a.visible){shad.setMatrixAt(n++,Z);shad.setMatrixAt(n++,Z);shad.setMatrixAt(n++,Z);continue}a.joint('Pelvis',J);B(J.x,J.z,1.25-Math.min(.5,(J.y-.9)*.8));for(const f of['R Foot','L Foot']){a.joint(f,J);B(J.x+Math.cos(a.f)*.06,J.z-Math.sin(a.f)*.06,Math.max(.1,.44-(J.y-.14)*.9))}}for(const s of st)s.on&&s.p.y<6?B(s.p.x,s.p.z,.13):shad.setMatrixAt(n++,Z);
    for(const k of[frames,strings,shut,shad])k.instanceMatrix.needsUpdate=true;
    if(play.on){const p=pm?.p[0];play.view(dt,t0,st[0].on?st[0].p:null,p?{x:p.x,z:p.z}:null)}}
  const w1={t:0,phase:'idle',hold:null,server:null,doubles:false},w1p={x:.4,z:4.6,vx:0,vz:0,s:1,mode:'play',hop:-9,stroke:null};
  const start=()=>{mL.init=oL.init=false;mL.f=null;play.last={x:w0.x,z:w0.z,mx:w1p.x,mz:w1p.z};play.start()},stop=()=>{const m=play.m;play.back=m?{x:m.p[1].x,z:m.p[1].z}:null;play.stop();Object.assign(ctx.me,{x:X+3.4,y:C[0].Y-3.7,yaw:Math.atan2(2.4,2.6),pitch:0})};
  const spot=x=>({x:X+x,y:C[0].Y,r:4.2,label:'Play badminton',start,update(){},stop});
  // with a friend. The room calls start and stop on both sides; the screens for it are loaded when a friend is there
  let fp=null,job=0;const G2=()=>window.__g,over=()=>{job++;if(!two)return;two.end();two=null;opp.visible=true;me.visible=false;play=solo;wasOn=false;oL.init=false};
  import('../net/room.js').then(({room})=>{const load=()=>import('./badminton_friend.js'),bye=n=>{if(bye.t&&performance.now()-bye.t<900)ctx.say(`${n||'Your friend'} left the game. You are back in the hall.`,4);bye.t=0};
    const go={x:X,y:C[0].Y,r:0,label:'',update(){},start(){play=fp;opp.visible=me.visible=false;fp.start()},stop(){play.stop();Object.assign(ctx.me,{x:X+3.4,y:C[0].Y-3.7,yaw:Math.atan2(2.4,2.6),pitch:0});over();room.quit()}};
    room.on('open',load);room.on('quit',d=>bye(d?.name));room.on('close',d=>{if(d?.why!=='me')bye(d?.name)});
    room.games.set('badminton',{label:'Badminton',async start(){const my=++job;try{const{FriendPlay,pair}=await load();if(my!==job||room.playing!=='badminton')return;const g=G2();if(g.match)g.endMatch();if(g.room&&g.room!==r)g.leave();if(!g.room)g.enter(r);fp??=new FriendPlay(ctx,C[0],live,room);two=pair(ctx,room,C[0],live);g.startMatch(go)}catch(e){console.error(e);if(my!==job)return;/* else both would wait for ever */const g=G2();if(g.match===go)g.endMatch();else{over();room.quit()}ctx.say('The game could not start. Please try again.',4)}},
      stop(){const g=G2();job++;if(g.match===go){bye.t=performance.now();g.endMatch()}}})}).catch(e=>console.error(e));
  return{room:'sport',live,update,play:[spot(-4.6),spot(0),spot(4.6)],test:{G,all,squad,get play(){return play},get two(){return two},st,hall,C,watch,opp:oL,me:mL,list}}
}
