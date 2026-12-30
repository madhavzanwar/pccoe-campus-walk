// Life in the boys mess: the queue with steel plates, two servers, friends eating, evening chai,
// students with small cups in the gallery, and buying food. Room numbers below are metres from the middle of the room.
import * as THREE from 'three';
import {Squad,local} from '../athlete.js';
import {Batch} from '../build.js';
import {ask,bubble,talking} from './talk.js';
import {spend,eat,PRICE} from './money.js';
const {PI,hypot,atan2,min,sin,random,abs}=Math;
const CHAI=['Chai done. Now I can study. Maybe.','Cutting chai, full energy!','One more cup and the assignment writes itself.'],
 THALI=['Pet full, attendance empty. Nap time?','Dal, chawal, bhaji, chapati. Life is sorted.','Mess food again, and still one more chapati!'],
 BISC=['Dip, count to two, too late. Biscuit gone.','Parle gayi? No, only half fell in the chai.'],
 TALK=['Bhai, pass the pickle!','Who took my spoon?','Tomorrow is submission? TODAY?','Sunday special kab hai?','One more chapati, anna!','Last bench, first in mess.'];
const pick=a=>a[random()*a.length|0],turn=(f,to,k)=>f+Math.atan2(sin(to-f),Math.cos(to-f))*min(1,k);
const walk=(a,v,dt)=>{a.k2=(a.k2||0)+(min(1,v/.8)-(a.k2||0))*min(1,dt*8);a.clip='idle';a.clip2='walk';a.mix=a.k2;a.rate=v>.25?v/1.01:1};

export async function build(ctx){
const {scene,M,PP,me,solids}=ctx,r=ctx.ROOMS.find(q=>q.id==='mess'),[X,Y]=r.c,S=ctx.side('boys',0);
// ---------- small things, drawn many times ----------
const geo=f=>{const B=new Batch();f(B);return B.mesh(M.paint).geometry};
const thaliG=geo(B=>{B.cyl(0,0,0,.17,.012,'#c9ced1',20);B.cyl(0,0,.012,.155,.004,'#aeb5b9',20);B.cyl(-.055,.04,.014,.062,.045,'#fbfaf2',12,.025);
  B.cyl(.07,.06,.014,.043,.035,'#c3c9cc',12);B.cyl(.07,.06,.05,.037,.004,'#e0a521',12);B.cyl(.085,-.045,.014,.043,.032,'#c2561f',9,.015);for(const[x,y]of[[-.03,-.08],[-.015,-.068]])B.cyl(x,y,.016,.062,.007,'#d9a760',14);B.cyl(-.11,-.035,.016,.018,.02,'#4f8a35',6)});
const cupG=geo(B=>{B.cyl(0,0,0,.02,.05,'#d5dadd',12,.027);B.cyl(0,0,.048,.023,.004,'#a8652c',12)});
const steelG=geo(B=>{B.cyl(0,0,0,.03,.1,'#cfd5d8',12,.036)}),jugG=geo(B=>{B.cyl(0,0,0,.08,.2,'#c3cacd',16,.07);B.cyl(0,0,.2,.075,.015,'#9aa3a7',16);B.box(.095,0,.05,[1,0],.02,.03,.13,'#8d9498',true)});
const packG=geo(B=>{B.box(0,0,0,[1,0],.13,.065,.03,'#f2c21a',true)});
const label=ctx.sign('',.125,.058,{bg:'#f2c21a',ink:'#8a1f14',lines:['Glucose','Biscuits']});label.geometry.rotateX(-PI/2).translate(0,.032,0);
const inst=(parent,g,n,m=M.paint)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;parent.add(q);return q};
const mx=new THREE.Matrix4(),eu=new THREE.Euler(),p3=new THREE.Vector3();
const put=(q,p,yaw=0)=>{mx.makeRotationFromEuler(eu.set(0,yaw,0)).setPosition(p);q.setMatrixAt(q.count++,mx)},at=(x,y,h)=>p3.set(X+x,h,-(Y+y));
const steamM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.28,depthWrite:false}),steamG=new THREE.SphereGeometry(.012,6,4);

// ---------- the mess room ----------
const g=new THREE.Group();r.g.add(g);
const PLATE=inst(g,thaliG,60),CUP=inst(g,cupG,80),PACK=inst(g,packG,30),LAB=inst(g,label.geometry,30,label.material),STEAM=inst(g,steamG,90,steamM);
const GLASS=inst(g,steelG,40),JUG=inst(g,jugG,8);
const boy=(o,k)=>({k:3+k%2,tone:.3+(k*37%50)/100,shirt:['#2b5f9c','#b5352f','#2f7a52','#e6e1d3','#3a3f55','#d98e1f','#5a3d8c','#1f8a8a'][k%8],shorts:['#26303f','#4a4a4a','#1f3a5f','#6b5a3a'][k%4],h:.03,staff:true,t:k*1.3,...o});
const seated=[],TABLES=[[-2.2,-3.3],[4.6,-6],[11.4,-.6],[-2.2,2.1],[8,4.8]];
TABLES.forEach(([tx,ty],i)=>{[[-.7,-1],[.7,-1],[-.7,1],[.7,1]].forEach(([dx,e],j)=>{const f=-e*PI/2,k=i*4+j;seated.push(boy({clip:'sit',x:X+tx+dx,y:Y+ty+e*.72+sin(f)*.02,f,pitch:.25,tx:tx+dx,ty:ty+e*.21},k))});});
// walkers: table x, table row, side of the table
const WK=[[1.2,-.6,-1],[4.6,-.6,1],[8,-.6,-1],[4.6,2.1,-1],[8,-3.3,1],[1.2,-3.3,1],[8,2.1,-1]].map(([tx,ty,e],k)=>{
  const sx=tx+(k%2?.7:-.7),sy=ty+e*.72,aisle=ty+e*1.35;return boy({x:X-3.9,y:Y+aisle,sx,sy,aisle,face:-e*PI/2,ty2:ty+e*.21,st:'go',i:0,wait:0,has:false,path:[]},k+3)});
const Q=6.15,STOP=[1.5,4.5,7.5,10.5];
const route=a=>[[-3.9,a.aisle],[-3.9,Q],...STOP.map(x=>[x,Q,1.5]),[13.1,Q],[13.1,a.aisle],[a.sx,a.aisle],[a.sx,a.sy]];
// at the start: three already eating, four in the line
WK.forEach((a,k)=>{a.path=route(a);if(k<3){a.i=a.path.length;a.st='eat';a.wait=8+k*9;a.has=true;a.x=X+a.sx;a.y=Y+a.sy;a.f=a.face;a.clip='sit'}else{const n=[2,3,4,5][k-3];a.x=X+a.path[n][0];a.y=Y+Q;a.i=n+1;a.has=n>2;a.f=0}});
const servers=[[3,0],[9,1]].map(([x,k])=>boy({k:3,x:X+x,y:Y+7.7,f:-PI/2,shirt:'#f4f2ea',shorts:'#22262a',clip:'idle',home:x},k+9));
const sq=new Squad(PP,[...seated,...WK,...servers]);g.add(sq.g);
// plain objects were copied into people by the squad
const SE=sq.a.slice(0,20),W=sq.a.slice(20,27),SV=sq.a.slice(27);
const ladles=SV.map(()=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.34,6),new THREE.MeshStandardMaterial({color:'#c9ced1',metalness:.7,roughness:.3}));g.add(q);return q});
const kettle=new THREE.Group();g.add(kettle);for(const x of[1.5,7.5]){const q=new THREE.Mesh(geo(B=>{B.cyl(0,0,0,.18,.3,'#b9c1c5',18,.15);B.cyl(0,0,.3,.06,.05,'#33393d',10);B.box(.22,0,.14,[1,0],.14,.04,.04,'#b9c1c5',true)}),M.paint);q.position.copy(at(x,6.95,1.14));kettle.add(q)}

// ---------- the gallery outside the door, evenings only ----------
const out=new THREE.Group();scene.add(out);
const G=(a,o)=>S.P(.5,a,o),yawU=atan2(S.u[1],S.u[0]);
const groups=[[9.6,2,4],[-9.6,2,4]],gal=[];
groups.forEach(([ca,co,n],i)=>{for(let j=0;j<n;j++){const t=j*PI*2/n+.6,p=G(ca+Math.cos(t)*.75,co+sin(t)*.75),c=G(ca,co);gal.push(boy({x:p[0],y:p[1],f:atan2(c[1]-p[1],c[0]-p[0]),clip:j%2?'idle':'talk',h:.04},i*4+j+2))}});
const STAND=G(5.6,2.4),chaiwala=boy({k:3,x:G(5.6,1.4)[0],y:G(5.6,1.4)[1],f:atan2(S.n[1],S.n[0]),clip:'idle',shirt:'#e9e2cf',shorts:'#4a3a2a',h:.04},12);
const osq=new Squad(PP,[...gal,chaiwala]);out.add(osq.g);
{const B=new Batch();B.box(...STAND,0,S.u,1.5,.7,.85,'#7a4a33');B.box(...STAND,.85,S.u,1.6,.8,.05,'#c9ced1');const k=G(5.2,2.4);B.cyl(...k,.9,.17,.3,'#b9c1c5',18,.14);B.cyl(...k,1.2,.05,.05,'#33393d',10);out.add(B.mesh(M.paint));
 const s=ctx.sign('',1.4,.34,{bg:'#8a2f1c',ink:'#fff1cf',lines:['CHAI  10','BISCUITS  5']}),q=G(5.6,2.77);s.position.set(q[0],.55,-q[1]);s.rotation.y=atan2(S.n[0],-S.n[1]);out.add(s);solids.push([G(4.8,2.4),G(6.4,2.4)])}
const OCUP=inst(out,cupG,30),OSTEAM=inst(out,steamG,40,steamM),OPACK=inst(out,packG,8),OLAB=inst(out,label.geometry,8,label.material);

// ---------- buying ----------
const held=new THREE.Group();scene.add(held);held.visible=false;
const H={thali:new THREE.Mesh(thaliG,M.paint),chai:new THREE.Mesh(cupG,M.paint),biscuit:new THREE.Group()};H.biscuit.add(new THREE.Mesh(packG,M.paint),new THREE.Mesh(label.geometry,label.material));held.add(...Object.values(H));
let busy=0,armed=true,sArmed=true,open=false;// open: the menu is shown and nothing was chosen yet
const ahead=()=>[me.x-sin(me.yaw)*1.6,me.y+Math.cos(me.yaw)*1.6,1.75];
function buy(kind,price,name,food,lines,ev){if(busy>0||!spend(price,name))return;busy=3;eat(food);for(const k in H)H[k].visible=k===kind;const l=pick(lines);bubble(ahead,l,4,'messbuy');if(ev)dispatchEvent(new CustomEvent('campus',{detail:ev}))}
const biscuits={t:`Biscuits, ${PRICE.parleg} coins`,go:()=>buy('biscuit',PRICE.parleg,'Biscuits',8,BISC)},chai={t:`Chai, ${PRICE.chai} coins`,go:()=>buy('chai',PRICE.chai,'Chai',12,CHAI,'chai')};
const offer=(eve,who)=>{ask({name:who,text:eve?'Chai time! What will you take?':'Dal, rice, bhaji and hot chapati. Hungry?',options:[...(eve?[chai,biscuits]:[{t:`Mess thali, ${PRICE.thali} coins`,go:()=>buy('thali',PRICE.thali,'Mess thali',60,THALI,'thali')}]),{t:'Not now',go(){}}].map(o=>({t:o.t,go(){open=false;o.go()}}))});open=true};

// ---------- every frame ----------
let t=0,acc=0,say=4;
const hand=(a,side,up,fwd)=>({p:local(a,side,up,fwd),w:1});
const steam=(q,p,n)=>{for(let j=0;j<2;j++){const u=(t*.6+j*.5+n*.37)%1;mx.makeScale(1-u*.6,1.6-u,1-u*.6).setPosition(p.x+sin(t*2+n+j)*.012,p.y+.07+u*.14,p.z);if(q.count<q.instanceMatrix.count)q.setMatrixAt(q.count++,mx)}};
// a small cup in the right hand, sometimes at the mouth
const sip=(a,q,sm,n,base)=>{const up=sin(t*.9+n*2.1)>.55,h=up?hand(a,-.04,base+.38,.17):hand(a,-.16,base,.3);a.R=h;const p=h.p;put(q,p3.set(p.x,p.y+.01,p.z));if(!up&&sm)steam(sm,p3.set(p.x,p.y+.01,p.z),n)};
function move(a,dt){const w=a.path[a.i];
  if(a.st==='eat'){a.wait-=dt;if(a.wait<=0){a.st='go';a.has=false;a.clip='idle';a.R=a.L=null;a.path=[[a.sx,a.aisle],...route(a)];a.i=0;a.x=X+a.sx;a.y=Y+a.aisle}return}
  if(!w){a.st='eat';a.wait=25+random()*20;a.clip='sit';a.clip2=null;a.mix=0;a.f=a.face;a.y=Y+a.sy+sin(a.face)*.02;a.R=a.L=null;return}
  const dx=X+w[0]-a.x,dy=Y+w[1]-a.y,d=hypot(dx,dy);let v=.9;
  // keep a gap to the person in front, and to me
  if(d>.01){const ux=dx/d,uy=dy/d;for(const b of W){if(b===a||b.st==='eat')continue;const ex=b.x-a.x,ey=b.y-a.y,f=ex*ux+ey*uy;if(f>.05&&f<.85&&abs(ex*uy-ey*ux)<.45)v=0}const ex=me.x-a.x,ey=me.y-a.y,f=ex*ux+ey*uy;if(f>0&&f<.7&&abs(ex*uy-ey*ux)<.4)v=0}
  if(d<=.9*dt){a.x+=dx;a.y+=dy;if(w[2]&&a.wait<w[2]){a.wait+=dt;a.f=turn(a.f,PI/2,dt*8);v=0}else{a.wait=0;a.i++;if(w[0]===STOP[0])a.has=true}}
  else if(v){a.x+=dx/d*v*dt;a.y+=dy/d*v*dt;a.f=turn(a.f,atan2(dy,dx),dt*8)}
  walk(a,v,dt)}
return{always:true,c:[0,0],people:{seated:SE,walkers:W,gallery:osq.a},stand:STAND,update(dt){
  const eve=ctx.time()===1,inside=r.g.visible,nearDoor=!inside&&me.x<600&&hypot(me.x-STAND[0],me.y-STAND[1])<70;
  t+=dt;out.visible=eve&&!inside&&me.x<600&&hypot(me.x-STAND[0],me.y-STAND[1])<130;
  if(busy>0){busy-=dt;held.visible=busy>0;const c=ctx.cam,d=c.getWorldDirection(p3),k=min(1,(3-busy)*1.5),lift=sin((3-busy)*4)*.03;held.position.set(c.position.x+d.x*.55,c.position.y+d.y*.55-.22+lift*k,c.position.z+d.z*.55);held.rotation.y=c.rotation.y}
  // somebody else's words came over the menu: show it again when they are done
  if(open&&!talking()){open=false;armed=sArmed=true}
  const free=me.mode==='walk'&&!talking()&&busy<=0;
  if(inside){const x=me.x-X,y=me.y-Y,atC=y>5.35&&x>-1.2&&x<13.2;if(y<4.4||x<-2.5)armed=true;if(atC&&armed&&free){armed=false;offer(eve,'Mess counter')}}
  else if(eve&&nearDoor){const d=hypot(me.x-STAND[0],me.y-STAND[1]);if(d>3.2)sArmed=true;if(d<1.9&&sArmed&&free){sArmed=false;offer(true,'Chai stall')}}
  if(out.visible&&(acc+=dt)>0){acc=0;OCUP.count=OSTEAM.count=OPACK.count=OLAB.count=0;
    osq.a.forEach((a,n)=>{if(n<8){sip(a,OCUP,OSTEAM,n,1.12);a.look=sin(t*.5+n)*.5}});
    for(let k=0;k<8;k++){const p=G(5.75+(k%4)*.16,2.25+(k>3)*.18);put(OCUP,p3.set(p[0],.9,-p[1]),yawU);if(k<4)steam(OSTEAM,p3,k+9)}
    for(let k=0;k<4;k++){const p=G(6.22,2.18+k*.14);put(OPACK,p3.set(p[0],.9,-p[1]),yawU);put(OLAB,p3,yawU)}
    for(const q of[OCUP,OSTEAM,OPACK,OLAB])q.instanceMatrix.needsUpdate=true;osq.update(dt)}
  if(!inside)return;
  PLATE.count=CUP.count=PACK.count=LAB.count=STEAM.count=GLASS.count=JUG.count=0;kettle.visible=eve;
  const snack=(x,y,a,n)=>{if(eve){put(PACK,at(x+.2,y,.815),.3*n);put(LAB,p3,.3*n)}};
  SE.forEach((a,n)=>{const x=a.x-X,ty=a.ty??0,tx=a.tx??x;a.look=sin(t*.6+n*1.7)*.6*(sin(t*.23+n)>0?1:.2);const up=sin(t*1.7+n*2.3)>.4;
    if(eve){sip(a,CUP,STEAM,n,.9);snack(tx,ty,a,n)}else{put(PLATE,at(tx,ty,.815),a.f);a.R=up?hand(a,-.05,1.2,.2):hand(a,-.13,.9,.36);put(GLASS,at(tx+.23,ty,.815))}});
  for(const[tx,ty]of TABLES)put(JUG,at(tx,ty,.815));
  W.forEach((a,n)=>{move(a,dt);if(a.st==='eat'){if(eve){sip(a,CUP,STEAM,n+20,.9);snack(a.sx,a.ty2,a,n)}else{put(PLATE,at(a.sx,a.ty2,.815),a.f);a.R=sin(t*1.9+n)>.4?hand(a,-.05,1.2,.2):hand(a,-.13,.9,.36);put(GLASS,at(a.sx+.23,a.ty2,.815))}}
    else{const holds=eve?a.has:true;if(!holds){a.R=a.L=null;return}
      if(eve){const h=hand(a,-.13,1.08,.32);a.R=h;a.L=null;put(CUP,h.p);steam(STEAM,p3.copy(h.p),n)}else{a.R=hand(a,-.17,1.02,.32);a.L=hand(a,.17,1.02,.32);put(PLATE,local(a,0,1.04,.34,p3),a.f)}}});
  SV.forEach((a,k)=>{const serving=W.find(b=>b.st!=='eat'&&b.wait>0&&abs(b.x-a.x)<2.2),tx=serving?serving.x:X+a.home;a.x+=(tx-a.x)*min(1,dt*2);const u=(sin(t*4+k*2)+1)/2,h=serving?hand(a,-.1,1.22+sin(u*PI)*.12,.3+u*.32):hand(a,-.18,1.12,.25);a.R=h;ladles[k].position.set(h.p.x,h.p.y-.1,h.p.z+.06);ladles[k].rotation.x=.5});
  // plates and cups waiting on the counter
  for(let k=0;k<6;k++){if(eve)put(CUP,at(-.2+(k%3)*.09,6.9+(k>2)*.09,1.06));else put(PLATE,at(-.3,6.95,1.06+k*.014))}
  if((say-=dt)<=0){say=5+random()*4;const a=pick(SE);bubble(()=>[a.x,a.y,1.75],pick(TALK),3,'messtalk')}
  for(const q of[PLATE,CUP,PACK,LAB,STEAM,GLASS,JUG])q.instanceMatrix.needsUpdate=true;sq.update(dt)}}}
