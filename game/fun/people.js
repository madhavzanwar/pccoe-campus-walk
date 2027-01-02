// Three funny people: the vlogger at the boys hostel, the "teacher" near the Academic Building, and the man who asks for the mess card.
// ---------- THE WORDS. Change them freely: one line = one bubble. ----------
export const VLOGGER=[
 'Hello guys, welcome back to my channel, day 47 of finding my attendance!',
 'Guys, the mess has made paneer today. I found one piece. ONE.',
 'Like, share, and submit my assignment!',
 'Guys, this is the hostel. The wifi is behind me. Far behind me.',
 'Today\'s challenge: wake up before the 9 o\'clock lecture. Failed. Part 48 tomorrow!',
 'Room tour, guys! That is the bed. That is also the study table.',
 'Guys, my exam is tomorrow. So today we rate the samosa.',
 'Smash that bell icon! No, not the college bell!',
 'This video is sponsored by nobody. Nobody, thank you so much!',
 'Guys, we just crossed 12 followers! Eleven are my cousins.',
 'Comment below: should I study or make one more video? OK, one more video.',
 'Wait guys, retake. My good side is the side without assignments.',
 'Bhai log, viva mein kya bola? I said "good question sir" and left.',
 'Breaking news guys: hot water has come! Oh. It has gone.'];
export const VLOG_NEAR=['Guys look, a real viewer! Say hi!','Guys, a special guest! Our budget is zero, so come free!','Look guys, it is a fan! ...You are a fan, right?'];
export const VLOG_TALK={name:'Campus vlogger',text:'You are LIVE, bro! My audience is growing faster than my attendance. Say something for the channel!',
 options:[['Say hi','"Hi"? Beautiful. My old school bench sent a heart. Now we are viral in one full house!'],
  ['Do a dance','Guys, WHAT a dance! The wifi stopped just to watch. Wait, I will also do my step!'],
  ['Run away','Guys, the guest is running! Very natural acting. This will be the thumbnail!']],
 ok:'OK, bye!'};
export const LIVE=['3 watching (one is the watchman)','4 watching (canteen told mess)','2 watching (both are me)','3 watching (one is a dog)','5 watching (wrong button)'];
export const TEACHER=[
 'Why are you roaming here and there? Go and study!',
 'Is this a garden? Show me your attendance!',
 'In my time we studied under the street light. Then I found out we had a tube light.',
 'Which class do you have now? No class? Then make one!',
 'Walking, walking, walking! Will the exam ask how to walk?',
 'I know your parents. I do not know them, but I know them.',
 'Submit the assignment! Which one? You know which one!',
 'Do not smile! Smiling is in next semester.',
 'I am not angry. This is my happy voice!',
 'Tuck in your shirt. Tuck in your bag also!',
 'Phone inside! Eyes outside! Mind... search for it!',
 'Even the bench is more regular than you. It never misses a class!',
 'Library is that side. No, that side. Arre, any side, just go!'];
export const TEACHER_HINT=[
 'Which subject do I teach? ... All of them. Now go!',
 'Principal? Where?! I mean... good.',
 'My staff ID? It is... also studying.',
 'Staff room? Yes, yes. I have seen the door many times.',
 'My degree? It is loading.'];
export const TEACHER_RIDE=['Is this Fast and Furious?','Slow down! Even your marks do not go this fast!','Helmet on, speed down, book open!'];
export const TEACHER_END=['OK go! I have a class now. I think.','Enough. My shoes are new.','I will tell your teacher! Your real... your OTHER teacher!'];
export const MESS=[
 'Card, card, card...','I am watching your plate.','Second roti needs second card.','Eat slowly. I am also counting slowly.',
 'Smelling the dal is also half a meal.','No card? Then only look at the paneer.','I will write your name. Spelling later.','Where you go, my register goes.',
 'Do not run, the floor is wet and I am old school.','That chair is for card holders. That one also.','Beta, even the principal shows me the card.','Extra papad? Extra card!',
 'I do not sleep. The register does not sleep.','Achar is free. Looking at the achar is free. Touching it is not.'];
export const MESS_BYE='Tomorrow bring the card!';
export const MESS_TALK={name:'Mess Wale Bhaiya',text:'Mess card? No card? Pay and eat, the thali is hot!',
 pay:'Pay $ coins and eat',leave:'Sorry, I am leaving',
 idCard:['Show my college ID card','This is for the college. The dal does not know the college. MESS card! I am coming with you.'],
 left:'OK beta, I will walk you to the door.',
 poor:'Arre, pocket is on diet today? No problem, the rice will wait. Pick up coins on the road, or do small jobs.',
 full:'Your pet is already full, beta! Keep your coins.',
 paid:'😊 Pet bhar ke khao, beta!',
 ok:'OK, bhaiya'};
// ---------- end of the words ----------

import * as THREE from 'three';
import {teacherHead} from './heads.js';
import {Squad,local} from '../athlete.js';
import {ask,bubble,hush,talking,bag} from './talk.js';
import {spend,eat,full,PRICE,FOOD_ENERGY} from './money.js';
import {WALK} from '../places.js';
const {hypot,atan2,sin,cos,min,max,abs,PI}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>x<a?a:x>b?b:x;
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*min(1,k),diff=(a,b)=>atan2(sin(b-a),cos(b-a));
// one line from a list, never the same twice in a row
const last=new Map(),pick=l=>{let i;do i=Math.random()*l.length|0;while(l.length>1&&i===last.get(l));last.set(l,i);return l[i]};
const mat=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
// a small sign that always looks at you. set(text) writes new words
function tag(h,dot){const c=document.createElement('canvas');c.width=512;c.height=64;const q=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.scale.set(h*8,h,1);s.renderOrder=20;
  s.set=w=>{q.clearRect(0,0,512,64);q.font='700 32px Inter,Arial,sans-serif';const l=q.measureText(w).width,p=dot?96:0,W=min(508,l+p+32),x=256-W/2;q.fillStyle='rgba(16,22,34,.82)';q.beginPath();q.roundRect(x,4,W,56,14);q.fill();if(dot){q.fillStyle='#e0242e';q.beginPath();q.roundRect(x+8,12,84,40,8);q.fill();q.fillStyle='#fff';q.font='800 27px Inter,Arial,sans-serif';q.textBaseline='middle';q.fillText('LIVE',x+18,33);q.font='700 32px Inter,Arial,sans-serif'}q.fillStyle='#fff';q.textBaseline='middle';q.fillText(w,x+p+16,33,W-p-24);t.needsUpdate=true};return s}
// one person with things fixed on the body. Things are made in the standing pose: x = his left, y = up, z = in front, metres
function person(PP,scene,o){const g=new THREE.Group(),sq=new Squad(PP,[{staff:true,f:0,t:1,...o}]),a=sq.a[0],k=a.kit,G=k.g.attributes,pts=[],fix=[];g.visible=false;g.add(sq.g);scene.add(g);
  const p=V(),q=V();for(let i=0;i<G.position.count;i++){p.fromBufferAttribute(G.position,i).multiplyScalar(k.d.ps);const r=V();let hd=0,ar=0;for(let c=0;c<4;c++){const j=G.bi.getComponent(i,c),w=G.bw.getComponent(i,c);r.addScaledVector(q.copy(p).applyMatrix4(a.M[j]),w);if(j===k.b.Head)hd+=w;if(/Arm|Forearm|Hand|Clav/.test(k.d.names[j]))ar+=w}r.head=hd>.6;r.arm=ar>.4;r.i=i;pts.push(r)}
  const H=pts.filter(r=>r.head),top=max(...H.map(r=>r.y)),U=H.filter(r=>r.y>top-.1),lo=c=>min(...U.map(r=>r[c])),hi=c=>max(...U.map(r=>r[c]));
  const head={top,x:(lo('x')+hi('x'))/2,z:(lo('z')+hi('z'))/2,rx:(hi('x')-lo('x'))/2,rz:(hi('z')-lo('z'))/2},body=pts.filter(r=>!r.arm&&!r.head);
  const at=n=>k.J[k.b[n]].clone().applyMatrix4(a.M[k.b[n]]);
  return{g,sq,a,head,body,at,H,
    on(bone,...things){const j=k.b[bone],s=new THREE.Group();s.matrixAutoUpdate=false;for(const m of things){m.traverse(e=>{if(e.isMesh)e.castShadow=true});s.add(m)}g.add(s);fix.push([s,j,a.M[j].clone().invert()]);return s},
    // how far the cloth stands out at height y, sideways x (front = 1, back = -1)
    out(x,y,side=1){let z=0;for(const r of body)if(abs(r.y-y)<.035&&abs(r.x-x)<.035)z=max(z,r.z*side);return z*side},
    // skin colour of the forehead, read from the picture of the body, with his tone
    skin(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(k.map.image,0,0,256,256);const d=x.getImageData(0,0,256,256).data,l=[];for(const r of H)if(r.z>head.z+head.rz*.5&&r.y>top-.19&&r.y<top-.07){const u=G.uv.getX(r.i),v=G.uv.getY(r.i),i=((clamp((k.map.flipY?1-v:v)*256|0,0,255))*256+clamp(u*256|0,0,255))*4,[R,E,B]=d.slice(i,i+3);if(R>E*1.06&&E>B*1.02&&R>90)l.push([R+E+B,R,E,B])}l.sort((m,n)=>m[0]-n[0]);const m=l[l.length*.6|0]||[0,200,150,120],t=a.tone??.5,C=new THREE.Color().setRGB(m[1]/255,m[2]/255,m[3]/255,THREE.SRGBColorSpace);C.r*=1-.42*t;C.g*=1-.56*t;C.b*=1-.66*t;return C},
    draw(dt){sq.update(dt);for(const[s,j,b]of fix)s.matrix.multiplyMatrices(a.W,a.M[j]).multiply(b)},
    up:()=>[a.x,a.y,a.h+head.top+.16]}}
// cloth around the body between two heights: from angle A to B (0 = front, + = his left), loose by `gap` metres
function shell(P,y0,y1,A,B,gap,m,flare=0){const N=20,K=8,pos=[],uv=[],ix=[];for(let j=0;j<=K;j++){const y=y0+(y1-y0)*j/K,near=P.body.filter(r=>abs(r.y-max(y,.95))<.04),rx=max(...near.map(r=>abs(r.x)))+gap+flare*(1-j/K),f=max(...near.map(r=>r.z))+gap+flare*(1-j/K),b=min(...near.map(r=>r.z))-gap;for(let i=0;i<=N;i++){const t=A+(B-A)*i/N,c=cos(t),s=sin(t);pos.push(Math.sign(s)*Math.pow(abs(s),.8)*rx,y,c>0?Math.pow(c,.8)*f:-Math.pow(-c,.8)*-b);uv.push(i/N*(B-A)/PI*2,(y-y0)*2.4)}}
  for(let j=0;j<K;j++)for(let i=0;i<N;i++){const o=j*(N+1)+i;ix.push(o,o+1,o+N+2,o,o+N+2,o+N+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();return new THREE.Mesh(G,m)}
const box=(w,h,d,m,x=0,y=0,z=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b},rod=(r,l,m,x=0,y=0,z=0,r2=r)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,l,12),m);b.position.set(x,y,z);return b};
// top of the head in another colour: an egg shape, tilted so that it covers the back and leaves the face free
function dome(P,m,grow=.006,down=.56,tilt=-.5){const h=P.head,ry=.125,s=new THREE.Mesh(new THREE.SphereGeometry(1,36,20,0,PI*2,0,PI*down).rotateX(tilt),m),o=new THREE.Group();s.scale.set(h.rx+grow,ry+grow,h.rz+grow);o.position.set(h.x,h.top-ry,h.z);o.add(s);return o}
// is the straight way free of tables, benches and walls?
const free=(S,x0,y0,x1,y1,r=.36)=>{const l=hypot(x1-x0,y1-y0),n=max(1,Math.ceil(l/.2));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(const[a,b]of S){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);if(hypot(x-a[0]-dx*t,y-a[1]-dy*t)<r)return false}}return true};
// legs that fit the speed
const legs=(a,v,dt,base='idle')=>{a.k2=(a.k2||0)+(min(1,v/.8)-(a.k2||0))*min(1,dt*8);a.clip=base;a.clip2=v>4.2?'fast':v>1.9?'jog':'walk';a.mix=a.k2;a.rate=v>.25?v/{fast:5.84,jog:2.41,walk:1.01}[a.clip2]:1};
const step=(a,x,y,v,dt)=>{const dx=x-a.x,dy=y-a.y,d=hypot(dx,dy),s=min(d,v*dt);if(d>1e-3){a.x+=dx/d*s;a.y+=dy/d*s;a.f=turn(a.f,atan2(dy,dx),dt*8)}return dt>0?s/dt:0};

export async function build(ctx){const all=[vlogger(ctx),teacher(ctx),messman(ctx)];
  const M={always:true,c:[0,0],update(dt){for(const p of all)try{p.update(dt)}catch(e){if(!p.bad)console.error(p.bad=e)}},people:all};if(typeof window!=='undefined')window.__funPeople=all;return M}
const far=(ctx,x,y)=>hypot(ctx.cam.position.x-x,-ctx.cam.position.z-y,ctx.cam.position.y),hudOff=()=>document.getElementById('hud').hidden||!document.getElementById('cap').hidden/* the guided tour flies over */||document.getElementById('hud').classList.contains('match');

// ---------- 1. the vlogger. s = metres beside the hostel door, o = metres out from the wall
function vlogger(ctx){const{scene,PP,me,side}=ctx,W=side('boys',0),spot=s=>W.P(.5,s,7.9),A=4.6,B=8.2;const[x,y]=spot(A);
  const P=person(PP,scene,{k:4,x,y,tone:.35,shirt:'#f4f2ea',shorts:'#2b4a78'}),a=P.a,h=P.head;
  // hair: many small tufts, red and black
  {const n=230,m=new THREE.InstancedMesh(new THREE.ConeGeometry(.017,.075,5).translate(0,.028,0),mat('#ffffff',{roughness:.6}),n),o=new THREE.Object3D(),c=new THREE.Color(),up=V(0,1,0),ry=.125;let k=0;for(let i=0;i<900&&k<n;i++){const t=i*2.39996,u=1-i/420,r=Math.sqrt(max(0,1-u*u)),d=V(cos(t)*r,u,sin(t)*r);if(u<-.35)break;if(d.y<.42+d.z*.38-(d.z<0?.5*-d.z:0))continue;o.position.set(h.x+d.x*(h.rx+.004),h.top-ry+d.y*(ry+.004),h.z+d.z*(h.rz+.004));o.quaternion.setFromUnitVectors(up,V(d.x*.8,d.y*.8+.55,d.z*.7-.12).normalize());o.scale.setScalar(.85+(i*7%10)*.045);o.updateMatrix();m.setMatrixAt(k,o.matrix);m.setColorAt(k,c.set(((d.x*3.2+9)|0)%2?'#17110f':i%3?'#d3151b':'#ef2a22'));k++}m.count=k;m.frustumCulled=false;
   const dk=mat('#101114',{roughness:.15,metalness:.3}),gl=new THREE.Group();for(const e of[-1,1]){gl.add(box(.066,.046,.012,dk,e*.038,0,0),box(.056,.036,.004,mat('#2f6fd0',{roughness:.08,metalness:.6}),e*.038,0,.007));gl.add(box(.006,.008,.13,dk,e*(h.rx+.012),0,-.065))}gl.add(box(.02,.008,.01,dk));gl.position.set(h.x,h.top-.05,h.z+h.rz+.016);gl.rotation.x=-.38;P.on('Head',dome(P,mat('#1a1110'),.003,.5,-.45),m,gl)}
  // open shirt with a loud pattern, and wide short sleeves
  {const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle='#0fa3a3';q.fillRect(0,0,128,128);for(let i=0;i<16;i++){const X=(i%4)*32+((i>>2)%2)*16,Y=(i>>2)*32+12;q.fillStyle=['#ffd23f','#ff5d8f','#ffffff','#ff8c2e'][i*5%4];for(let k=0;k<5;k++){q.beginPath();q.arc(X+cos(k*1.257)*6,Y+sin(k*1.257)*6,4.6,0,7);q.fill()}q.fillStyle='#7a2048';q.beginPath();q.arc(X,Y,3,0,7);q.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1.6,1.6);const m=mat('#ffffff',{map:t,side:THREE.DoubleSide});
   P.on('Spine1',shell(P,.86,1.44,.42,PI*2-.42,.028,m,.02));for(const s of['R','L']){const p=P.at(s+' UpperArm'),e=P.at(s+' Forearm'),d=e.clone().sub(p),l=d.length()*.86,z=new THREE.Mesh(new THREE.CylinderGeometry(.07,.086,l,16,1,true),m);z.quaternion.setFromUnitVectors(V(0,-1,0),d.clone().normalize());z.position.copy(p).addScaledVector(d.normalize(),l/2-.015);P.on(s+' UpperArm',z)}}
  // selfie stick, phone and ring light
  const rig=new THREE.Group(),black=mat('#16181c',{roughness:.4}),screen=new THREE.MeshBasicMaterial({color:'#9fd0ff'}),glow=new THREE.MeshBasicMaterial({color:'#fff6df'}),stick=rod(.008,1,mat('#c9ced2',{metalness:.6,roughness:.3})),phone=new THREE.Group();
  phone.add(box(.078,.16,.01,black),box(.07,.145,.002,screen,0,0,.006));{const r=new THREE.Mesh(new THREE.TorusGeometry(.062,.008,8,28),glow);r.position.set(0,.15,0);phone.add(r)}rig.add(stick,phone);const live=tag(.11,true);live.set(LIVE[0]);rig.add(live);P.g.add(rig);
  // the button
  const b=document.createElement('button');b.type='button';b.className='go';b.id='vlogbtn';b.textContent='Talk to the vlogger (E)';b.hidden=true;b.style.cssText='position:fixed;left:50%;bottom:calc(134px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:6;width:auto;min-height:46px';document.body.append(b);
  let s=A,go=B,rest=1,n=0,say=1.5,lv=0,near=false,offered=false,dance=0,t=0,d=99,vis=false;const line=(w,k=4.5)=>{bubble(()=>{const u=P.up();u[2]+=.56;return u},w,k,'vlogger');say=k+1.4};
  const open=()=>{if(!offered||b.hidden||talking())return;b.hidden=true;offered='done';ask({name:VLOG_TALK.name,text:VLOG_TALK.text,options:VLOG_TALK.options.map(([w,r],i)=>({t:w,go(){if(i===1)dance=6;line(r,6);dispatchEvent(new CustomEvent('campus',{detail:'vlogger'}))}}))})};
  b.onclick=()=>{open();ctx.cv.focus()};addEventListener('keydown',e=>{if(e.code==='KeyE'&&!b.hidden&&!talking()&&!document.querySelector('dialog[open]')){e.stopImmediatePropagation();open()}},true);
  return{id:'vlogger',P,update(dt){const D=far(ctx,a.x,a.y);vis=me.x<600&&D<70;if(P.g.visible!==vis){P.g.visible=vis;t=1;/* place hat, head and hands at once, not one moment later */if(!vis){hush('vlogger');b.hidden=true}}if(!vis)return;t+=dt;if(t<(D<25?.03:.1))return;dt=min(t,.25);t=0;n+=dt;
     d=me.mode==='fly'?99:hypot(me.x-a.x,me.y-a.y);const was=near;near=d<(near?3.8:3);if(near&&!was&&offered!=='done'&&!hudOff()){line(pick(VLOG_NEAR),4);offered=true}if(d>12)offered=false;b.hidden=!(near&&offered===true&&!talking()&&!hudOff());
     let v=0;if(dance>0){dance-=dt;a.f=turn(a.f,atan2(me.y-a.y,me.x-a.x),dt*5)}else if(near)a.f=turn(a.f,atan2(me.y-a.y,me.x-a.x),dt*4);else if(rest>0){rest-=dt;a.f+=dt*.55*(go>s?1:-1)}else{const q=spot(go);v=step(a,q[0],q[1],.75,dt);s+=(go-s)*min(1,dt);if(hypot(q[0]-a.x,q[1]-a.y)<.12){go=go===B?A:B;rest=2.5+Math.random()*2.5}}
     legs(a,v,dt,dance>0?'cheer':'talk');a.look=.12*sin(n*.9);a.pitch=-.05;
     const F=V(cos(a.f),0,-sin(a.f)),aim=F.clone().multiplyScalar(.62).add(V(0,.62,0)).normalize();a.R={p:local(a,-.22,1.34+.02*sin(n*2.1),.36),w:1,aim,face:F};
     if((say-=dt)<0&&D<20)line(pick(VLOGGER));if((lv-=dt)<0){lv=9;live.set(pick(LIVE))}
     P.draw(dt);const m=a.hand('R'),f=V().setFromMatrixPosition(m),e=f.clone().addScaledVector(aim,.52);stick.position.copy(f).lerp(e,.44);stick.scale.y=.62;stick.quaternion.setFromUnitVectors(V(0,1,0),aim);phone.position.copy(e).add(V(0,.05,0));
     if(near)phone.lookAt(me.x,1.6,-me.y);else phone.lookAt(a.x,1.62,-a.y);live.position.copy(e).add(V(0,.35,0))}}}

// ---------- 2. the "teacher" who is no teacher
function teacher(ctx){const{scene,PP,me,solids}=ctx,line_=(k,o)=>{const p=WALK[k],q=WALK[k+1],l=hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];const f=s=>[p[0]+u[0]*s-u[1]*o,p[1]+u[1]*s+u[0]*o];f.l=l;return f};let at=line_(1,.75),A=5,B=15,still=null;
  // students who stand and talk there: he takes a piece of the path where he meets nobody
  const plan=()=>{still=(window.__g?.bump.people||[]).filter(p=>!p.q&&p.x<600);let best=-1;for(const k of[1,2,3,0,4])for(const o of[.75,0,-.75]){const f=line_(k,o),known=new Map(),open=s=>{const i=Math.round(s*10);if(!known.has(i))known.set(i,free(S,...f(s),...f(s),.5));return known.get(i)};if(!(f.l>8))continue;for(let s0=0;s0<=f.l-8;s0++){const s1=min(s0+10,f.l);let m=9;for(let s=s0;s<=s1&&m>best;s+=.4){const[x,y]=f(s);if(!open(s))m=-1;for(const e of still)m=min(m,hypot(e.x-x,e.y-y))}m=min(m,2);if(m>best+.05){best=m;at=f;A=s0;B=s1}}}go=B;[a.x,a.y]=at(A);trail=[]};
  const room_=(x,y)=>still.every(e=>{const d=hypot(e.x-x,e.y-y);return d>.65||d>hypot(e.x-a.x,e.y-a.y)});
  const P=person(PP,scene,{k:3,x:at(A)[0],y:at(A)[1],tone:.5,shirt:'#dfe8f2',shorts:'#23262d'}),a=P.a,S=solids.filter(([c,d])=>WALK.some(w=>hypot((c[0]+d[0])/2-w[0],(c[1]+d[1])/2-w[1])<30));
  teacherHead(P);
  // hands and arms get the skin colour of the modelled head
  {const was=P.skin(),t=a.tone,to=new THREE.Color('#b78360'),k=1;for(const q of P.sq.set){const g=q.m.geometry.attributes.skin;g.setXYZ(0,to.r/was.r*(1-.42*t)*k,to.g/was.g*(1-.56*t)*k,to.b/was.b*(1-.66*t)*k);g.needsUpdate=true}}
  {const red=mat('#8d1f2b',{roughness:.55}),tie=new THREE.Group(),y0=P.at('Neck').y-.045;for(let k=0;k<7;k++){const y=y0-.03-k*.05,z=P.out(0,y)+.012,w=.034+k*.0065;tie.add(box(w,.056,.008,red,0,y,z))}tie.add(box(.042,.036,.02,red,0,y0+.012,P.out(0,y0)+.012));
   const Y=y0-.15,X=.1,z=P.out(X,Y)+.006;tie.add(box(.085,.095,.006,mat('#cfdae6'),X,Y,z),rod(.005,.075,mat('#1d3f94',{roughness:.3}),X+.018,Y+.045,z+.008),rod(.005,.075,mat('#b3202a',{roughness:.3}),X+.003,Y+.045,z+.008));P.on('Spine2',tie);
   const file=new THREE.Group();file.add(box(.035,.33,.25,mat('#2f5f9e')),box(.026,.315,.256,mat('#f2efe6'),0,.002,.004));file.position.set(max(...P.body.filter(r=>abs(r.y-1.12)<.05).map(r=>r.x))+.03,1.1,.05);file.rotation.z=-.05;P.on('Spine1',file)}
  let go=B,st='walk',ts=0,cool=0,meet=0,n=0,t=0,say=0,arm=0,trail=[];const line=(w,k=4)=>{bubble(P.up,w,k,'teacher');say=k-.4};
  return{id:'teacher',P,get state(){return st},update(dt){const D=far(ctx,a.x,a.y),vis=me.x<600&&D<70;if(vis&&!still)plan();if(P.g.visible!==vis){P.g.visible=vis;t=1;/* place hat, head and hands at once, not one moment later */if(!vis){hush('teacher');st='walk';trail=[]}}if(!vis)return;t+=dt;if(t<(D<25?.03:.1))return;dt=min(t,.25);t=0;n+=dt;ts+=dt;say-=dt;cool-=dt;
     const d=me.mode==='fly'||hudOff()?99:hypot(me.x-a.x,me.y-a.y),to=atan2(me.y-a.y,me.x-a.x);let v=0,point=0;
     if(st==='walk'||st==='back'){if(d>8)cool=min(cool,0);if(d<5&&cool<=0&&!talking()){st='scold';ts=0;meet++;dispatchEvent(new CustomEvent('campus',{detail:'scold'}));line(me.mode==='ride'?pick(TEACHER_RIDE):meet%3===0?pick(TEACHER_HINT):pick(TEACHER),4)}}
     if(st==='scold'){a.f=turn(a.f,to,dt*6);point=1;if(ts>1.8){st='follow';ts=0;trail=[[a.x,a.y]]}}
     else if(st==='follow'){a.f=turn(a.f,to,dt*6);point=ts<1.2||sin(ts*3)>.2?1:0;if(d>1.9){const k=min(1.7*dt,d-1.9),x=a.x+cos(to)*k,y=a.y+sin(to)*k;if(free(S,x,y,x,y,.4)&&room_(x,y)){a.x=x;a.y=y;v=k/dt;const e=trail.at(-1);if(hypot(e[0]-x,e[1]-y)>.3)trail.push([x,y])}}
       if(say<0&&ts<2.5&&d<7)line(me.mode==='ride'?pick(TEACHER_RIDE):pick(TEACHER),3.4);if(ts>4){st='back';cool=25;line(pick(TEACHER_END),3.6)}}
     else if(st==='back'){const e=trail.at(-1);if(!e)st='walk';else{v=step(a,e[0],e[1],1,dt);if(hypot(e[0]-a.x,e[1]-a.y)<.15)trail.pop()}}
     else{const e=at(go);v=step(a,e[0],e[1],.7,dt);if(hypot(e[0]-a.x,e[1]-a.y)<.2)go=go===B?A:B}
     arm+=(point-arm)*min(1,dt*7);legs(a,v,dt);const lk=d<12?clamp(diff(a.f,to),-1.1,1.1):.7*sin(n*.6);a.look+=(lk-a.look)*min(1,dt*4);a.pitch=.06;
     // right hand behind the back, or pointing. Left hand holds the file
     const R=local(a,-.05,.98,-.2).lerp(local(a,-.16,1.42+.04*sin(n*9)*arm,.62),arm);if(arm>.05&&arm<.95)R.addScaledVector(local(a,-.4,1.1,.05).sub(R),.55*sin(arm*PI));a.R={p:R,w:1};a.L={p:local(a,.27,.99,.1),w:1};P.draw(dt)}}}

// ---------- 3. the man who asks for the mess card
// He walks on a grid of the free floor, so he goes round tables. Speed and turning change softly, and every frame moves him.
const STOP=1.6,VMAX=4.2,CELL=.2,TURN=3,CAP=.2;// stands this far from you, metres a second, grid, radians a second, most radians in one frame
function messman(ctx){const{scene,PP,me,solids}=ctx,r=ctx.ROOMS.find(q=>q.id==='mess'),[X,Y]=r.c,in_=()=>abs(me.x-X)<=r.w/2&&abs(me.y-Y)<=r.d/2;
  const P=person(PP,scene,{k:3,x:X-.5,y:Y-4.4,f:-PI/2,tone:.6,shirt:'#8fa9bd',shorts:'#3a3f47'}),a=P.a,h=P.head;
  // he is no wall: the player can always walk through him, he steps aside by himself
  {const i=Squad.all?.indexOf(P.sq);if(i>=0)Squad.all.splice(i,1)}
  {const w=mat('#f5f5f0'),c=new THREE.Group();const crown=new THREE.Mesh(new THREE.LatheGeometry([[1.02,0],[1.04,.075],[1,.092],[.6,.1],[0,.102]].map(q=>new THREE.Vector2(...q)),28),w);crown.scale.set(h.rx+.01,1,h.rz+.01);c.position.set(h.x,h.top-.07,h.z);c.rotation.x=-.08;c.add(crown);P.on('Head',c);
   const ap=mat('#f1eee4',{side:THREE.DoubleSide});P.on('Spine',shell(P,.95,1.3,-1.0,1.0,.016,ap));P.on('Pelvis',shell(P,.52,.97,-1.25,1.25,.022,ap,.03),box(.2,.13,.008,mat('#dcd7c8'),0,.8,P.out(0,.95)+.05),shell(P,.95,.985,0,PI*2,.024,mat('#c9c3b2',{side:THREE.DoubleSide})))}
  const steel=mat('#cfd4d8',{metalness:.75,roughness:.25,side:THREE.DoubleSide}),ladle=new THREE.Group(),bowl=new THREE.Mesh(new THREE.SphereGeometry(.05,18,10,0,PI*2,PI/2,PI/2),steel);bowl.position.set(0,.36,.045);ladle.add(rod(.007,.44,steel,0,.14),bowl);ladle.matrixAutoUpdate=false;
  const book=new THREE.Group();book.add(box(.17,.24,.022,mat('#9c2f2a')),box(.16,.23,.018,mat('#f4f1e6'),.006,0,.004),box(.1,.05,.002,mat('#f1e7c8'),0,.05,-.0125));const name=tag(.13);name.set('Mess Wale Bhaiya');P.g.add(ladle,book,name);
  // things he must not walk into. A table is a box with its stools, the counter is a long box, the rest are lines
  let boxes=null,lines=null,grid=null,seen_,queue,nx,ny;
  const make=()=>{boxes=[];lines=[];for(const[p,q]of solids){if(abs((p[0]+q[0])/2-X)>r.w/2||abs((p[1]+q[1])/2-Y)>r.d/2)continue;const l=abs(q[0]-p[0]),flat=abs(q[1]-p[1])<.01;
      if(flat&&abs(l-2)<.01)boxes.push([(p[0]+q[0])/2,p[1],1.2,1.02]);else if(flat&&l>10)boxes.push([(p[0]+q[0])/2,p[1],l/2+.2,.65]);else lines.push([p,q])}
    nx=Math.ceil(r.w/CELL);ny=Math.ceil(r.d/CELL);grid=new Uint8Array(nx*ny);seen_=new Int32Array(nx*ny);queue=new Int32Array(nx*ny);
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)grid[i*ny+j]=ok(cx(i*ny+j),cy(i*ny+j))?1:0};
  const cx=c=>X-r.w/2+((c/ny|0)+.5)*CELL,cy=c=>Y-r.d/2+(c%ny+.5)*CELL;
  const ok=(x,y)=>{if(!(abs(x-X)<r.w/2-.4&&abs(y-Y)<r.d/2-.4))return false;for(const b of boxes)if(abs(x-b[0])<b[2]&&abs(y-b[1])<b[3])return false;
    for(const[p,q]of lines){const dx=q[0]-p[0],dy=q[1]-p[1],t=clamp(((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy||1),0,1);if(hypot(x-p[0]-dx*t,y-p[1]-dy*t)<.34)return false}return true};
  const clear=(x0,y0,x1,y1)=>{const n=Math.ceil(hypot(x1-x0,y1-y0)/.12)||1;for(let i=1;i<=n;i++)if(!ok(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true};
  // the free square nearest to a point
  const cell=(x,y)=>{const i=clamp((x-X+r.w/2)/CELL|0,0,nx-1),j=clamp((y-Y+r.d/2)/CELL|0,0,ny-1);let best=-1,bd=1e9;for(let k=0;k<20&&(best<0||k*CELL<bd);k++)for(let u=-k;u<=k;u++)for(let v=-k;v<=k;v++){if(max(abs(u),abs(v))!==k)continue;const p=i+u,q=j+v;if(p<0||q<0||p>=nx||q>=ny||!grid[p*ny+q])continue;const d=hypot(cx(p*ny+q)-x,cy(p*ny+q)-y);if(d<bd){bd=d;best=p*ny+q}}return best};
  // shortest way: spread from the goal, so that the steps lead from him to the goal
  const DIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],path=[];
  const route=(gx,gy)=>{path.length=0;const s=cell(a.x,a.y),g=cell(gx,gy);if(s<0||g<0)return;seen_.fill(0);let h=0,n=0;queue[n++]=g;seen_[g]=g+1;
    while(h<n){const c=queue[h++];if(c===s)break;const i=c/ny|0,j=c%ny;for(let d=0;d<8;d++){const u=i+DIR[d][0],v=j+DIR[d][1];if(u<0||v<0||u>=nx||v>=ny)continue;const q=u*ny+v;if(seen_[q]||!grid[q]||d>3&&!(grid[u*ny+j]&&grid[i*ny+v]))continue;seen_[q]=c+1;queue[n++]=q}}
    if(!seen_[s])return;for(let c=s;c!==g;){c=seen_[c]-1;path.push(c)}};
  let was=false,st='',ts=0,say=0,n=0,vel=0,back=0,yr=0,plan=0,len=0,wx=0,wy=0,paid=false,going=false,fast=false,d0=9;const line=(w,k=3.4)=>{bubble(()=>{const u=P.up();u[2]+=.27;return u},w,k,'mess');say=k+.6+Math.random()*2};
  const home=[X-.5,Y-4.4];
  const start=()=>{if(!grid)make();st='come';ts=0;vel=back=yr=plan=0;d0=9;paid=going=false;const l=[home];for(let k=0;k<16;k++)for(const R of[3,2.4,1.9])l.push([me.x+cos(PI/2+k*2.4)*R,me.y+sin(PI/2+k*2.4)*R]);const q=l.find(([x,y])=>hypot(x-me.x,y-me.y)<4.5&&ok(x,y)&&clear(x,y,me.x,me.y))||home;a.x=q[0];a.y=q[1];a.f=atan2(me.y-a.y,me.x-a.x);wx=me.x;wy=me.y};
  const follow=()=>{st='follow';ts=0;say=2.5};
  const reply=text=>{ask({name:MESS_TALK.name,text,options:[{t:MESS_TALK.ok}]});follow()};
  // money first, food only when the money was taken, and only once in one visit
  const pay=()=>{if(paid)return;if(full()){ctx.say('You are full. Keep your coins for later.',3);line(MESS_TALK.full,4);follow();return}
    if(!spend(PRICE.thali,'Mess thali')){reply(MESS_TALK.poor);return}paid=true;eat(FOOD_ENERGY.thali);st='done';ts=0;plan=0;line(MESS_TALK.paid,5);ctx.messMeal?.();dispatchEvent(new CustomEvent('campus',{detail:'thali'}))};
  const question=()=>{st='ask';const T=MESS_TALK,l=[{t:`${T.pay.replace('$',PRICE.thali)} (+${FOOD_ENERGY.thali} energy)`,go:pay}];if(bag.id)l.push({t:T.idCard[0],go:()=>reply(T.idCard[1])});l.push({t:T.leave,go(){follow();line(T.left,3.5)}});ask({name:T.name,text:T.text,options:l})};
  // the legs fit the speed. Walking and jogging change over at the same point of the step
  const legs_=(v,dt)=>{const c=a.kit.d.clips,was_=fast?'jog':'walk';fast=v>(fast?2:2.5);const to=fast?'jog':'walk';if(to!==was_&&c[to]&&c[was_])a.t*=c[to][2]/c[was_][2];
    a.clip='idle';a.clip2=to;a.mix=max(min(1,abs(v)/.8),.3*min(1,abs(yr)/2));a.rate=abs(v)>.05?v/(fast?2.41:1.01):1};
  return{id:'mess',P,get state(){return st},get jumps(){return 0},get speed(){return max(vel,back)},get paid(){return paid},ok:(x,y)=>ok(x,y),update(dt){const now=in_();
     if(!now){if(was){was=false;P.g.visible=false;hush('mess');if(st==='follow'&&me.x<600){const o=r.out;bubble(()=>[o[0]+r.n[0]*-1.2,o[1]+r.n[1]*-1.2,2.3],MESS_BYE,4,'mess')}st=''}return}
     if(hudOff()||!(dt>0))return;if(!was){was=true;P.g.visible=true;start()}
     dt=min(dt,.1);n+=dt;ts+=dt;if(!talking())say-=dt;
     if(st==='ask'&&!talking())follow();
     let d=hypot(me.x-a.x,me.y-a.y);const to=atan2(me.y-a.y,me.x-a.x),gx=st==='done'?home[0]:me.x,gy=st==='done'?home[1]:me.y;
     // the way, looked for again a few times a second
     if((plan-=dt)<0||hypot(gx-wx,gy-wy)>.5){plan=.2;wx=gx;wy=gy;route(gx,gy)}
     // aim at the farthest point of the way that he can walk straight to
     let k=-1;for(let i=min(path.length-1,30);i>=0;i--)if(clear(a.x,a.y,cx(path[i]),cy(path[i]))){k=i;break}
     let tx=a.x,ty=a.y;if(k>=0){tx=cx(path[k]);ty=cy(path[k])}else if(path.length){tx=cx(path[0]);ty=cy(path[0])}
     len=hypot(tx-a.x,ty-a.y);for(let i=max(k,0);i<path.length-1;i++)len+=hypot(cx(path[i+1])-cx(path[i]),cy(path[i+1])-cy(path[i]));
     // how far is still to go
     let left;if(st==='done')left=len;else{const e=path.length?path.at(-1):-1;left=d<=STOP+.05?0:len+(e<0?0:hypot(cx(e)-me.x,cy(e)-me.y))-STOP;if(e<0||len<.12)left=0}
     if(st==='ask'||d<1)left=st==='done'?left:0;
     if(left>(st==='done'?.15:.3))going=true;else if(left<.04)going=false;
     const want=going?min(st==='done'?1.3:VMAX,left*2.2,Math.sqrt(2*3.5*left)+.1):0;
     vel+=clamp(want-vel,-6*dt,3.2*dt);if(vel<.02&&!want)vel=0;
     // turning: softly, and never more than a little in one frame
     const head=going&&len>.05?atan2(ty-a.y,tx-a.x):st==='done'?atan2(me.y-a.y,me.x-a.x):to,err=diff(a.f,head);
     yr+=clamp(clamp(err*7,-TURN,TURN)-yr,-24*dt,24*dt);let turned=clamp(yr*dt,-CAP,CAP);if(turned*err>0&&abs(turned)>abs(err))turned=err;a.f+=turned;
     // too near: he gets out of your way, faster when you come faster. No jumps: only his own steps
     const closing=max(0,(d0-d)/dt);d0=d;const room_=st!=='come'&&d<1.1&&me.mode==='walk'?min(6,(1.1-d)*5+(closing<9?closing:0)):0;back+=clamp(room_-back,-10*dt,30*dt);
     let v=0;
     if(back>.05&&back>vel){for(const w of[0,.7,-.7,1.4,-1.4,2,-2]){const x=a.x-cos(to+w)*back*dt,y=a.y-sin(to+w)*back*dt;if(ok(x,y)){a.x=x;a.y=y;v=-back;vel=0;break}}}
     else if(vel>0){const f=max(0,cos(min(abs(err),PI/2))),s=vel*dt*f;if(s>0){
         // the way he faces, or else straight to the next point, or else sliding along what is there
         for(const w of[a.f,head,head+.8,head-.8,head+1.45,head-1.45]){const x=a.x+cos(w)*s,y=a.y+sin(w)*s;if(ok(x,y)){a.x=x;a.y=y;v=s/dt;break}}}}
     d=hypot(me.x-a.x,me.y-a.y);
     if(st==='come'&&(d<STOP+.15||ts>4)&&!talking())question();if(st==='follow'&&say<0&&!talking())line(pick(MESS));
     legs_(v,dt);a.look+=(clamp(diff(a.f,to),-1,1)-a.look)*min(1,dt*5);
     // a happy nod after you paid
     a.pitch=.05+(st==='done'&&ts<2?.16*max(0,sin(ts*7)):0);
     const F=V(cos(a.f),0,-sin(a.f)),shake=st==='follow'?.05*sin(n*7)*max(0,sin(n*.9)):0;a.R={p:local(a,-.27,1.18+shake,.32),w:1,aim:V(0,1,0).addScaledVector(F,.25).normalize(),face:F};a.L={p:local(a,.14,1.08,.27),w:1};
     P.draw(dt);a.hand('R',ladle.matrix);const m=local(a,.06,1.17,.31);book.position.copy(m);book.rotation.set(0,a.f+PI/2,0,'YXZ');book.rotateX(.9);name.position.set(a.x,a.h+h.top+.2,-a.y)}}}
