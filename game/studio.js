// The Architecture studio: drawing tables, students and a teacher, a wall mural, framed sheets, card models and lamps.
// Every picture here is our own, drawn in code on canvases. Room numbers are metres from the middle: x east, y north.
// The door is in the south wall, the windows are in the east wall.
import * as THREE from 'three';
import {Batch} from './build.js';
import {local} from './athlete.js';
import {bubble} from './fun/talk.js';
const {PI,sin,cos,abs,min,max,hypot}=Math;
const TILT=.21,NEAR=.8,TD=.86,TW=1.3,SIT=.68;// drawing board: slope, height of the low edge, depth, width, how far the sitter is from its middle

export async function build(ctx){
const {M,solids,ROOMS,me,sign}=ctx,r=ROOMS.find(q=>q.id==='arch');if(!r)return null;
const [X,Y]=r.c,W=r.w/2,D=r.d/2,g=new THREE.Group(),u=[1,0],B=new Batch(),L=new Batch(),half=ctx.quality()>1?.5:1;r.g.add(g);
const b=(x,y,h,l,d,k,c,w=u)=>B.box(X+x,Y+y,h,w,l,d,k,c,true),cy=(x,y,h,rad,k,c,n=10,r2)=>B.cyl(X+x,Y+y,h,rad,k,c,n,r2);
const block=(x0,y0,x1,y1)=>{const p=[[X+x0,Y+y0],[X+x1,Y+y0],[X+x1,Y+y1],[X+x0,Y+y1]];p.forEach((q,i)=>solids.push([q,p[(i+1)%4]]))};

// ---------- canvases. They are drawn the first time somebody comes in ----------
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=c.height=4;/* full size when it is drawn */const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData.live=true;
  return{c,t,open(){t.dispose();c.width=w*half;c.height=h*half},m:new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.2,roughness:.95,envMapIntensity:.1,side:THREE.DoubleSide})}};
const atlas=sheet(2048,2048),mural=sheet(4096,620);
const A={plan:[0,0,1024,720],elev:[1024,0,1024,720],sec:[0,720,1024,720],persp:[1024,720,1024,720],pin:[0,1440,1216,608],sub:[1216,1440,416,304],breathe:[1632,1440,416,304],sketch:[1216,1744,416,304],coffee:[1632,1744,416,304]};
const art={p:[],n:[],u:[],i:[]};
// a picture from the atlas: corners in room metres [x,y,h], going bottom left, bottom right, top right, top left
const quadUV=(k,c,n)=>{const[x,y,w,h]=A[k],o=art.p.length/3,U=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]];c.forEach(([px,py,ph],i)=>{art.p.push(X+px,ph,-(Y+py));art.n.push(n[0],n[2]||0,-n[1]);art.u.push(U[i][0]/2048,1-U[i][1]/2048)});art.i.push(o,o+1,o+2,o,o+2,o+3)};
// flat on a wall. n = way it faces, a frame round it
const wall=(k,x,y,h,w,H,n,frame='#3a2b20')=>{const t=[n[1],-n[0]],at=(s,up,o)=>[x+t[0]*-s+n[0]*o,y+t[1]*-s+n[1]*o,h+up];
  quadUV(k,[at(-w/2,-H/2,.05),at(w/2,-H/2,.05),at(w/2,H/2,.05),at(-w/2,H/2,.05)],n);
  if(frame){b(x+n[0]*.02,y+n[1]*.02,h-H/2-.06,w+.12,.04,H+.12,frame,t);}};
const nN=[0,-1],nS=[0,1],nW=[1,0];
// long wall: the mural, with a frame
{const m=new THREE.Mesh(new THREE.PlaneGeometry(16,2.42),mural.m);m.position.set(X,2.08,-(Y+D-.075));g.add(m);
  b(0,D-.04,.81,16.16,.05,.06,'#3a2b20');b(0,D-.04,3.29,16.16,.05,.06,'#3a2b20');for(const x of[-8.04,8.04])b(x,D-.04,.81,.08,.05,2.54,'#3a2b20');
  const s=sign('',8,.3,{clear:true,ink:'#33291f',lines:['NURTURING FUTURE ARCHITECTS OF INDIA']});s.position.set(X,3.5,-(Y+D-.08));g.add(s)}
wall('elev',-9.55,D,2.08,2.1,1.48,nN);wall('persp',9.55,D,2.08,2.1,1.48,nN);
wall('plan',-W,3.9,2.15,2.1,1.48,nW);wall('pin',-W,.6,2.05,3.2,1.6,nW,'#8a5a36');wall('sec',-W,-2.75,2.15,2.1,1.48,nW);
wall('sec',-6.9,-D,2.05,2.1,1.48,nS);wall('plan',-3.7,-D,2.05,2.1,1.48,nS);wall('persp',3.7,-D,2.05,2.1,1.48,nS);wall('elev',6.9,-D,2.05,2.1,1.48,nS);
wall('sub',-1.95,-D,1.75,.82,.6,nS,null);wall('coffee',1.95,-D,1.75,.82,.6,nS,null);wall('breathe',-W,5.75,1.55,.82,.6,nW,null);

// ---------- drawing tables. s = the side the stool is on (-1 south, 1 north) ----------
const boardH=d=>NEAR+d/TD*(TD*Math.tan(TILT));// d = metres from the low edge
const RISE=TD*Math.tan(TILT);
const table=(x,y,s,paper,stool=true)=>{const lo=y+s*TD/2,hi=y-s*TD/2,c=(px,py,h)=>[X+px,Y+py,h];
  const P=[[x-TW/2,lo,NEAR],[x+TW/2,lo,NEAR],[x+TW/2,hi,NEAR+RISE],[x-TW/2,hi,NEAR+RISE]];
  B.quad(...P.map(p=>c(...p)),[0,s*sin(TILT),cos(TILT)],'#f7f6f2');
  B.quad(...P.map(p=>c(p[0],p[1],p[2]-.035)),[0,-s*sin(TILT),-cos(TILT)],'#c9c7c0');
  P.forEach((p,i)=>{const q=P[(i+1)%4],n=i===0?[0,s,0]:i===2?[0,-s,0]:[i===1?1:-1,0,0];B.quad(c(p[0],p[1],p[2]-.035),c(q[0],q[1],q[2]-.035),c(...q),c(...p),n,'#b08a5a')});
  b(x,lo+s*.012,NEAR-.01,TW,.025,.03,'#8a6a44');// pencil ledge
  for(const e of[-.56,.56]){b(x+e,lo-s*.1,.05,.05,.05,NEAR-.07,'#4a5157');b(x+e,hi+s*.1,.05,.05,.05,NEAR+RISE-.1,'#4a5157');b(x+e,y,.2,.04,TD-.16,.04,'#4a5157')}
  b(x,y,.2,1.12,.04,.04,'#4a5157');
  if(paper){const up=.006,at=(dx,d)=>[x-s*dx,lo-s*d,boardH(d)+up];quadUV(paper,[at(-.42,.1),at(.42,.1),at(.42,.69),at(-.42,.69)],[0,s*sin(TILT),cos(TILT)])}
  if(stool){const sy=y+s*(SIT+.02);cy(x,sy,.42,.19,.05,'#a56a35',14);for(let k=0;k<4;k++)cy(x+cos(k*PI/2+PI/4)*.13,sy+sin(k*PI/2+PI/4)*.13,.05,.018,.38,'#3d4246',6)}
  const y0=min(hi,y+s*(stool?SIT+.22:TD/2)),y1=max(hi,y+s*(stool?SIT+.22:TD/2));block(x-TW/2-.03,y0,x+TW/2+.03,y1)};
table(-6.6,-1.6,-1,'plan');table(-3.4,-1.6,-1,'sketch',false);table(3.4,-1.6,-1,'elev');table(6.6,-1.6,1,'sec');
table(-6.6,2.2,-1,'persp');table(-3.4,2.2,-1,'sec');table(3.4,2.2,-1,'plan',false);table(6.6,2.2,-1,'elev',false);

// ---------- card models ----------
const house=(x,y,h,k,c='#f4f2ec')=>{b(x,y,h,.2*k,.14*k,.12*k,c);b(x+.02*k,y,h+.12*k,.22*k,.16*k,.012*k,'#c7a06c');b(x-.05*k,y,h+.132*k,.08*k,.1*k,.07*k,c);for(const e of[-.06,0,.06])b(x+e*k,y-.072*k,h+.035*k,.028*k,.004,.055*k,'#56636b')};
const tree=(x,y,h,k=1)=>{cy(x,y,h,.006,.04*k,'#7a5a3a',5);cy(x,y,h+.03*k,.035*k,.09*k,'#6e8f4e',7,.004)};
// middle table with the site model
{const y=2;b(0,y,.78,2.2,1.2,.05,'#a9764a');for(const x of[-1,1])for(const e of[-.5,.5])b(x,y+e,.05,.07,.07,.73,'#4a5157');
  b(0,y,.83,1.7,.95,.03,'#cdbb95');b(0,y-.06,.861,1.66,.1,.004,'#8b8d8c');b(.18,y+.2,.861,.09,.5,.005,'#8b8d8c');
  [[-.62,.22,.22,.24],[-.32,.26,.18,.36],[.45,.24,.3,.14],[.68,.2,.14,.3],[-.5,-.27,.3,.12],[-.08,.24,.16,.18],[.5,-.28,.24,.2]].forEach(([x,e,w,h],i)=>{b(x,y+e,.86,w,.18,h,i%3===1?'#c7a06c':'#f4f2ec');b(x,y+e,.86+h,w+.03,.2,.012,'#e2ded2');for(let z=.04;z<h-.03;z+=.06)b(x,y+e-.092,.86+z,w-.05,.003,.022,'#56636b')});
  for(let i=0;i<9;i++)tree(-.75+i*.18,y-.4+(i%2)*.05,.86);for(const[x,e]of[[.0,-.25],[.1,-.3],[.72,-.05]])tree(x,y+e,.86,1.4);
  block(-1.12,y-.62,1.12,y+.62)}
// models on the other tables and on a low shelf under the plan
house(-3.55,-1.6,boardH(.43)+.01,1.3);house(-3.15,-1.5,boardH(.6),.9,'#c7a06c');house(3.3,2.25,boardH(.45),1.4);tree(3.65,2.2,boardH(.45),1.5);house(6.45,2.15,boardH(.45),1.1,'#c7a06c');house(6.85,2.3,boardH(.55),.9);
b(-W+.32,3.9,.05,.55,2.6,.82,'#a98a5c');b(-W+.32,3.9,.87,.6,2.66,.035,'#7a5a36');for(let k=0;k<5;k++)b(-W+.6,2.85+k*.52,.14,.012,.46,.66,'#c29c6a');
for(let k=0;k<5;k++){house(-W+.32,2.9+k*.5,.905,1.25+(k%3)*.25,k%2?'#c7a06c':'#f4f2ec');tree(-W+.45,3.14+k*.5,.905,1.3)}
block(-W,2.55,-W+.66,5.25);

// ---------- table lamps ----------
const lamp=(x,y,h,dir)=>{cy(x,y,h,.07,.018,'#22262a',12);b(x,y,h,.022,.022,.36,'#22262a');b(x+dir*.09,y,h+.35,.2,.022,.022,'#22262a');cy(x+dir*.2,y,h+.27,.085,.09,'#c4381f',14,.035);L.cyl(X+x+dir*.2,Y+y,h+.262,.06,.012,'#ffffff',12)};
for(const[x,y,s]of[[-6.6,-1.6,-1],[6.6,-1.6,1],[-3.4,2.2,-1],[3.4,-1.6,-1],[-3.4,-1.6,-1],[6.6,2.2,-1]]){const q=y-s*.3;lamp(x-.55,q,boardH(TD/2+.3),1)}
lamp(-.95,2.35,.83,1);

// ---------- bins with rolled sheets ----------
const rolls=new THREE.InstancedMesh(new THREE.CylinderGeometry(.033,.033,1,9),new THREE.MeshStandardMaterial({roughness:.85}),27),o=new THREE.Object3D(),col=new THREE.Color();let nr=0;
for(const[x,y]of[[-W+.5,-D+.5],[5.3,-D+.45],[W-.5,D-.55]]){cy(x,y,.05,.19,.5,'#2f5f6e',14,.23);cy(x,y,.55,.245,.03,'#22434f',14);
  for(let i=0;i<9;i++){const a=i*2.4,q=i?.05+(i%3)*.04:0,len=.66+(i*7%5)*.07;o.position.set(X+x+cos(a)*q,.3+len/2,-(Y+y+sin(a)*q));o.rotation.set(sin(a)*q*1.3,0,-cos(a)*q*1.3);o.scale.set(1,len,1);o.updateMatrix();rolls.setMatrixAt(nr,o.matrix);rolls.setColorAt(nr++,col.set(['#f4f1e8','#f4f1e8','#cfe0ee','#d9bf8c'][i%4]))}
  block(x-.24,y-.24,x+.24,y+.24)}
g.add(rolls);

// ---------- people ----------
const person=(job,x,y,f,o)=>r.people.push({job,k:4,x:X+x,y:Y+y,f,h:.03,t:r.people.length*1.7,clip:'idle',...o});
const COL=['#2b5f9c','#b5352f','#2f7a52','#e6e1d3','#5a3d8c','#d98e1f','#1f8a8a','#3a3f55','#7a2f52'],dressed=i=>({shirt:COL[i],shorts:'#26303f',k:[3,6,4,6][i%4]});
[[-6.6,-1.6,-1,'draw'],[3.4,-1.6,-1,'draw'],[6.6,-1.6,1,'draw'],[-3.4,2.2,-1,'draw'],[-6.6,2.2,-1,'sleep']].forEach(([x,y,s,job],i)=>person(job,x,y+s*SIT,s<0?PI/2:-PI/2,{...dressed(i),clip:'sit',pitch:.3,seat:{x,y,s}}));
person('model',-.15,1.08,PI/2,{...dressed(5),k:6});
person('sheet',2.1,-3.7,-PI/2,dressed(6));
person('talk',-8.5,-4.3,-.25,{...dressed(7),clip:'talk'});
person('talk',-7.5,-4.55,PI-.25,{...dressed(8),k:6,clip:'talk'});
person('teacher',.55,2.98,-PI/2,{k:3,staff:true,shirt:'#efe6cf',shorts:'#2c2f38',tone:.55,clip:'idle'});
block(-.45,.85,.15,1.38);block(.3,2.62,.85,3.2);block(1.85,-3.95,2.35,-3.45);block(-8.72,-4.52,-8.28,-4.08);block(-7.72,-4.77,-7.28,-4.33);

// ---------- things in hands and on the boards ----------
const pencils=new THREE.InstancedMesh(new THREE.CylinderGeometry(.006,.006,.17,6),new THREE.MeshStandardMaterial({color:'#e9b21f',roughness:.5}),4);
const Tg=(()=>{const T=new Batch();T.box(.02,0,0,[1,0],1.24,.05,.008,'#c98f3a',true);T.box(-.63,0,-.004,[1,0],.05,.27,.022,'#2d3238',true);return T.mesh(M.paint).geometry})();
const squares=new THREE.InstancedMesh(Tg,M.paint,4);pencils.frustumCulled=squares.frustumCulled=false;g.add(pencils,squares);
// the sheet that one student holds up
const held=(()=>{const[x,y,w,h]=A.elev,G=new THREE.PlaneGeometry(.66,.46),uv=G.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,(x+uv.getX(i)*w)/2048,1-(y+(1-uv.getY(i))*h)/2048);return new THREE.Mesh(G,atlas.m)})();g.add(held);
{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(art.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(art.n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(art.u,2));G.setIndex(art.i);g.add(new THREE.Mesh(G,atlas.m))}
const lampM=new THREE.MeshStandardMaterial({vertexColors:true,emissive:'#ffdf9e',emissiveIntensity:1.2});
g.add(B.mesh(M.paint,false),L.mesh(lampM,false));

// ---------- every frame while somebody is inside ----------
let drawn=false,t=0,shade=-1,cast=null,say=2,line=0;
const o2=new THREE.Object3D(),q=new THREE.Vector3(),e=new THREE.Euler(),set=(T,x,y,z)=>{T.p.set(x.x,x.y,x.z);return T};
const target=()=>({p:new THREE.Vector3(),w:1});
const put=(a,side,s,up,f)=>{local(a,s,up,f,a[side].p)};
const TALK=[['teacher','Good model. Now make it stand without tape.'],['sheet','Sir, this is the front. Or the back.'],['sleep','Zzz... five more minutes, sir... zzz'],['draw','Who took my eraser? Again!'],['model','Glue on the model. Glue on me.'],['talk','Did you finish? No. Me also no. Good.']];
const update=dt=>{
  if(!drawn){drawn=true;mural.open();atlas.open();paintMural(mural.c);paintAtlas(atlas.c,A);mural.t.needsUpdate=atlas.t.needsUpdate=true}
  const T=ctx.time();if(T!==shade){shade=T;mural.m.emissiveIntensity=atlas.m.emissiveIntensity=[.14,.24,.5,.3][T]}
  if(!cast){if(!r.sq)return;cast=r.sq.a;for(const a of cast)if(a.job!=='talk'){a.R=target();a.L=target()}}
  t+=dt;let np=0;
  for(let i=0;i<cast.length;i++){const a=cast[i],n=t+i*2.13,far=hypot(me.x-a.x,me.y-a.y)>2.2;
    if(a.job==='draw'){const s=a.seat.s,stroke=sin(n*2.2)*.07*(sin(n*.41)>-.5?1:0),slide=sin(n*.27)*.05,d=.3+slide;// d = the T-square, metres from the low edge
      put(a,'R',-.1+stroke,.87+slide*.2,.4+slide+.008*sin(n*7));put(a,'L',.24,.86+slide*.2,SIT-TD/2+d-.05);a.pitch=.34+.05*sin(n*.5);a.lean=.1;if(far)a.look=sin(n*.23)>.85?.45:-.08;
      o2.position.set(X+a.seat.x,boardH(d)+.012,-(Y+a.seat.y+s*(TD/2-d)));o2.rotation.set(0,s<0?0:PI,0);o2.rotateX(TILT);o2.updateMatrix();squares.setMatrixAt(np,o2.matrix);
      q.copy(a.R.p);o2.position.set(q.x+cos(a.f)*.085,q.y-.01,q.z-sin(a.f)*.085);o2.rotation.set(0,a.f,0);o2.rotateZ(-.7);o2.updateMatrix();pencils.setMatrixAt(np++,o2.matrix)}
    else if(a.job==='sleep'){a.lean=.74+.018*sin(n*1.4);a.pitch=.55;a.look=.5;put(a,'L',.16,.87,.36);put(a,'R',-.14,.89,.42)}
    else if(a.job==='model'){a.lean=.5+.04*sin(n*.6);a.pitch=.2;put(a,'R',-.14+.04*sin(n*1.3),.98+.03*sin(n*.9),.5);put(a,'L',.18+.02*sin(n*1.1+2),.96,.48)}
    else if(a.job==='sheet'){const up=.02*sin(n*.8);put(a,'R',-.3,1.2+up,.32);put(a,'L',.3,1.2+up,.32);a.pitch=.04;if(far)a.look=.3*sin(n*.5);
      local(a,0,1.3+up,.4,held.position);held.rotation.set(-.06,a.f+PI/2+.04*sin(n*.7),0,'YXZ')}
    else if(a.job==='talk'){a.pitch=.05+.06*max(0,sin(n*1.6))*(sin(n*.5)>0?1:0);if(far)a.look=.18*sin(n*.7)}
    else{const k=sin(n*.45),j=k*k*k;put(a,'R',-.2-.14*j,1.14+.05*sin(n*1.7),.46);put(a,'L',.24,1.02,.14);a.lean=.14;a.pitch=.3;if(far)a.look=-.2+.3*sin(n*.3)}}
  squares.instanceMatrix.needsUpdate=pencils.instanceMatrix.needsUpdate=true;
  if((say-=dt)<0){say=6.5;const[job,w]=TALK[line++%TALK.length],a=cast.find(q=>q.job===job);bubble(()=>[a.x,a.y,a.clip==='sit'?1.6:2],w,4.2,'studio')}};
return{room:'arch',update,test:{g,mural,atlas,get cast(){return cast}}}}

// ================= the pictures =================
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const poly=(g,p,fill,line,w=2)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}};
const seg=(g,x0,y0,x1,y1,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};

// the big wall: a warm evening city, a long street going to one point in the middle
function paintMural(c){const g=c.getContext('2d'),W=4096,H=620,R=rng(77),cx=W/2,hy=372;g.save();g.scale(c.width/W,c.height/H);
  {const s=g.createLinearGradient(0,0,0,hy);[[0,'#2f2a5e'],[.38,'#7b4a7d'],[.68,'#dd6f55'],[.86,'#f6a451'],[1,'#ffd98a']].forEach(a=>s.addColorStop(...a));box(g,0,0,W,H,s)}
  {const s=g.createRadialGradient(cx,hy-40,30,cx,hy-40,520);s.addColorStop(0,'rgba(255,236,170,.95)');s.addColorStop(1,'rgba(255,190,100,0)');box(g,0,0,W,hy+40,s);dot(g,cx,hy-52,88,'#ffe6a3')}
  for(let i=0;i<46;i++){const x=R()*W,y=30+R()*190,w=90+R()*260;g.fillStyle=y<120?'rgba(190,140,190,.28)':'rgba(255,205,160,.38)';g.beginPath();g.roundRect(x,y,w,9+R()*11,10);g.fill();g.beginPath();g.roundRect(x+w*.2,y-9,w*.45,12,6);g.fill()}
  for(let i=0;i<60;i++)dot(g,R()*W,R()*90,R()*1.8,'rgba(255,245,220,.8)');
  // three layers of the far city
  for(const[base,lo,hi,col,lit]of[[hy+6,60,170,'#b96a78',0],[hy+22,40,150,'#86486c',.12],[hy+44,20,120,'#573259',.28]]){
    for(let x=-20;x<W;){const w=34+R()*92,h=(lo+R()*(hi-lo))*(.55+.45*min(1,abs(x-cx)/900)),top=base-h,k=R();box(g,x,top,w,h+60,col);
      if(k<.16){g.fillStyle=col;g.beginPath();g.ellipse(x+w/2,top,w*.36,w*.34,0,PI,0);g.fill();box(g,x+w/2-1.5,top-w*.34-20,3,22,col)}
      else if(k<.3)poly(g,[[x,top],[x+w/2,top-26],[x+w,top]],col);else if(k<.45){box(g,x+w*.2,top-14,w*.6,15,col);box(g,x+w*.45,top-40,3,28,col)}else if(k<.55)box(g,x+w*.55,top-18,w*.25,19,col);
      if(lit)for(let yy=top+10;yy<base-6;yy+=15)for(let xx=x+6;xx<x+w-9;xx+=13)if(R()<lit)box(g,xx,yy,6,8,R()<.75?'#ffd07a':'#ffeec2');
      x+=w+R()*12}}
  // ground: a park on both sides, then the street
  box(g,0,hy+44,W,H-hy-44,'#3f2c48');
  for(let i=0;i<340;i++){const x=R()*W,y=hy+40+R()*40;if(abs(x-cx)<1250)continue;dot(g,x,y,13+R()*22,['#2f4a45','#3c5c49','#53704a','#2a3b44'][i%4])}
  // river with reflections on both outer ends
  for(const[x0,x1]of[[0,cx-1150],[cx+1150,W]]){const s=g.createLinearGradient(0,480,0,H);s.addColorStop(0,'#c5705d');s.addColorStop(1,'#3b3264');box(g,x0,488,x1-x0,H-488,s);for(let i=0;i<300;i++){const y=492+R()*(H-496);box(g,x0+R()*(x1-x0-60),y,14+R()*54,1.5+(y-488)/60,R()<.4?'rgba(255,215,140,.75)':'rgba(60,40,90,.5)')}
    box(g,x0,478,x1-x0,11,'#2c2338');for(let x=x0+30;x<x1;x+=64)box(g,x,462,4,17,'#2c2338');box(g,x0,461,x1-x0,4,'#2c2338')}
  // a bridge with arches over the left river
  {const y=522;box(g,120,y,700,16,'#241d33');for(let x=130;x<800;x+=135){g.strokeStyle='#241d33';g.lineWidth=13;g.beginPath();g.ellipse(x+68,y+70,64,62,0,PI,0);g.stroke();box(g,x-4,y,14,84,'#241d33')}}
  // the street: road, pavements and their joints, all to one point
  const ground=d=>hy+d*.172,P=(d,k)=>cx+d*k;
  poly(g,[[cx,hy],[cx+1600,ground(1600)],[cx-1600,ground(1600)]],'#c58a74');
  poly(g,[[cx,hy],[cx+860,H],[cx-860,H]],'#4a3a55');
  for(const k of[-1,1]){for(let i=1;i<9;i++)seg(g,cx,hy,cx+k*(860+i*185),H,'rgba(90,50,70,.55)',2.5);seg(g,cx,hy,cx+k*860,H,'#f0c79a',7);seg(g,cx,hy,cx+k*790,H,'rgba(255,225,180,.55)',3)}
  for(let d=14;d<260;d*=1.22){const y=hy+d,w=d*6.4;seg(g,cx-w,y,cx-d*3.5,y,'rgba(90,50,70,.55)',1+d/90);seg(g,cx+d*3.5,y,cx+w,y,'rgba(90,50,70,.55)',1+d/90)}
  for(let d=10;d<250;d*=1.45)poly(g,[[cx-d*.03,hy+d],[cx+d*.03,hy+d],[cx+d*.042,hy+d*1.24],[cx-d*.042,hy+d*1.24]],'#ffe2a8');
  // buildings along the street, far ones first. d = distance from the middle on the wall
  const FACE=['#e2895f','#c4585a','#d9a15a','#8d5a86','#b96d52','#5f6d96','#cf7a6c'];
  for(const s of[-1,1]){let d=130,i=s>0?3:0;while(d<1500){const d1=d*1.42,k=.155+R()*.13,col=FACE[i++%FACE.length],top=a=>hy-a*k,x0=cx+s*d,x1=cx+s*d1,w=40+d1*.09;
      // the end wall that looks at us
      poly(g,[[x1,top(d1)],[x1+s*w,top(d1)],[x1+s*w,ground(d1)],[x1,ground(d1)]],col);poly(g,[[x1,top(d1)],[x1+s*w,top(d1)],[x1+s*w,ground(d1)],[x1,ground(d1)]],'rgba(255,220,160,.2)');
      poly(g,[[x0,top(d)],[x1,top(d1)],[x1,ground(d1)],[x0,ground(d)]],col);poly(g,[[x0,top(d)],[x1,top(d1)],[x1,ground(d1)],[x0,ground(d)]],'rgba(45,20,60,.26)');
      const Q=(a,v)=>[cx+s*a,top(a)+(ground(a)-top(a))*v],floors=3+(i%3)+(k>.22?1:0),n=4;
      for(let f=0;f<floors;f++){const v0=.1+f*.74/floors,v1=v0+.45/floors;for(let j=0;j<n;j++){const a=d+(d1-d)*(j+.18)/n,e=d+(d1-d)*(j+.72)/n,warm=R()<.45;poly(g,[Q(a,v0),Q(e,v0),Q(e,v1),Q(a,v1)],warm?'#ffd684':'#3a2b55','rgba(255,240,215,.7)',1+d/600)}
        seg(g,...Q(d,v1+.04),...Q(d1,v1+.04),'rgba(255,235,205,.55)',1+d/450)}
      // shop arches at the bottom
      for(let j=0;j<3;j++){const a=d+(d1-d)*(j+.2)/3,e=d+(d1-d)*(j+.8)/3,m=(a+e)/2,p=Q(a,1),q=Q(e,1),t=Q(m,.8),l=Q(a,.87),r=Q(e,.87);g.fillStyle=j===i%3?'#ffcf74':'#2d2140';g.beginPath();g.moveTo(...p);g.lineTo(...l);g.quadraticCurveTo(t[0],t[1]-d*.012,...r);g.lineTo(...q);g.fill()}
      // roof edge and end windows
      seg(g,x0,top(d),x1,top(d1),'#ffe3bd',2+d/300);seg(g,x1,top(d1),x1+s*w,top(d1),'#ffe3bd',2+d/300);
      for(let yy=top(d1)+16+d1*.02;yy<ground(d1)-d1*.07;yy+=16+d1*.045)for(let m=.18;m<.8;m+=.3)box(g,x1+s*w*m-w*.07,yy,w*.14,7+d1*.022,R()<.4?'#ffd684':'#43305c');
      d=d1+w*.55}}
  // trees, lamps and small people along the street
  for(const s of[-1,1])for(let d=170;d<1400;d*=1.34){const x=P(d,s*.88),y=ground(d*.93),h=d*.14+10;box(g,x-h*.035,y-h*.6,h*.07,h*.62,'#2a1c33');for(let i=0;i<7;i++)dot(g,x+cos(i*2.4)*h*.2,y-h*.72+sin(i*2.4)*h*.15,h*.19,['#35553f','#47693f','#2b443d'][i%3]);dot(g,x-s*h*.12,y-h*.86,h*.09,'rgba(255,190,110,.6)')
    const lx=P(d*1.15,s*.66),ly=ground(d*1.1);seg(g,lx,ly,lx,ly-h*.8,'#241a30',1.5+d/260);dot(g,lx,ly-h*.8,2+d/110,'#fff0b8');dot(g,lx,ly-h*.8,6+d/45,'rgba(255,225,140,.28)')}
  for(const[s,d,col]of[[-1,200,'#e8d9b0'],[1,260,'#8fd0c8'],[-1,430,'#f08a5a'],[1,620,'#f4ead0'],[-1,900,'#9ad0e8']]){const x=cx+s*d*1.6,y=ground(d)+10,h=18+d*.1;dot(g,x,y-h,h*.13,'#2a1c33');poly(g,[[x-h*.17,y-h*.8],[x+h*.17,y-h*.8],[x+h*.11,y-h*.35],[x-h*.11,y-h*.35]],col);seg(g,x-h*.05,y-h*.36,x-h*.14,y,'#2a1c33',h*.09);seg(g,x+h*.05,y-h*.36,x+h*.14,y,'#2a1c33',h*.09)}
  // a cycle, birds and kites
  {const x=cx+330,y=575;g.lineWidth=5;g.strokeStyle='#1f1729';for(const e of[0,86]){g.beginPath();g.arc(x+e,y,27,0,7);g.stroke()}for(const l of[[0,0,32,-36],[32,-36,70,-32],[70,-32,86,0],[0,0,44,0],[44,0,32,-36],[44,0,70,-32],[32,-36,28,-48],[70,-32,66,-50]])seg(g,x+l[0],y+l[1],x+l[2],y+l[3],'#1f1729',5);dot(g,x+40,y-82,11,'#1f1729');seg(g,x+28,y-48,x+40,y-70,'#1f1729',11);seg(g,x+40,y-68,x+66,y-50,'#1f1729',6)}
  g.strokeStyle='#2b2147';g.lineWidth=3;for(const[x,y,k]of[[1500,120,1.2],[1556,96,.8],[1610,128,1],[2620,90,1],[2668,116,.7],[3300,70,1.1],[700,84,.9]]){g.beginPath();g.moveTo(x-18*k,y-5*k);g.quadraticCurveTo(x-7*k,y-13*k,x,y);g.quadraticCurveTo(x+7*k,y-13*k,x+18*k,y-5*k);g.stroke()}
  for(const[x,y,col]of[[1180,110,'#ffd23f'],[2980,140,'#4fd0c0'],[380,150,'#ff6b6b']]){poly(g,[[x,y-30],[x+22,y],[x,y+28],[x-22,y]],col,'#2b2147',2);g.strokeStyle='rgba(43,33,71,.7)';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+28);g.quadraticCurveTo(x+30,y+90,x-6,y+150);g.stroke()}
  g.font='italic 600 22px Georgia,serif';g.fillStyle='#ffe9c4';g.textAlign='right';g.fillText('every city starts with one line',W-40,H-22);g.restore()}

// framed sheets, the pin-up board and the notes
function paintAtlas(c,A){const g=c.getContext('2d'),k=c.width/2048,INK='#23283a',R=rng(9);g.save();g.scale(k,k);g.lineJoin=g.lineCap='round';
  const on=(key,f)=>{const[x,y,w,h]=A[key];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();f(w,h);g.restore()};
  const text=(t,x,y,px,col=INK,al='center',font='Inter,Arial,sans-serif',wt=700)=>{g.fillStyle=col;g.font=`${wt} ${px}px ${font}`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
  const paper=(w,h,title,scale)=>{box(g,0,0,w,h,'#f7f1e1');for(let i=0;i<900;i++)box(g,R()*w,R()*h,2,2,'rgba(120,100,70,.08)');g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(30,30,w-60,h-60);seg(g,30,h-96,w-30,h-96,INK,3);text(title,56,h-62,38,INK,'left');text(scale,w-56,h-62,28,INK,'right')};
  const wash=(p,col)=>poly(g,p,col),rect=(x,y,w,h,col,lw=3)=>{if(col)box(g,x,y,w,h,col);g.strokeStyle=INK;g.lineWidth=lw;g.strokeRect(x,y,w,h)};
  const tree=(x,y,r)=>{seg(g,x,y,x,y-r*1.4,INK,4);for(let i=0;i<9;i++)dot(g,x+cos(i*2.4)*r*.55,y-r*1.8+sin(i*2.4)*r*.5,r*.55,'rgba(104,140,82,.42)');g.strokeStyle=INK;g.lineWidth=2;for(let i=0;i<8;i++){g.beginPath();g.arc(x+cos(i*.8)*r*.75,y-r*1.8+sin(i*.8)*r*.7,r*.32,i*.8-1.4,i*.8+1.4);g.stroke()}};
  const man=(x,y,h)=>{dot(g,x,y-h*.9,h*.09,INK);seg(g,x,y-h*.8,x,y-h*.42,INK,h*.1);seg(g,x,y-h*.42,x-h*.12,y,INK,h*.05);seg(g,x,y-h*.42,x+h*.12,y,INK,h*.05);seg(g,x-h*.15,y-h*.55,x,y-h*.74,INK,h*.04);seg(g,x+h*.15,y-h*.55,x,y-h*.74,INK,h*.04)};
  on('plan',(w,h)=>{paper(w,h,'GROUND FLOOR PLAN','1 : 100');
    for(const[x,y,a,d,col]of[[110,100,310,230,'#f3d9a4'],[420,100,230,230,'#cfe0d2'],[650,100,250,160,'#cddbea'],[110,330,210,230,'#e9c3b2'],[320,330,330,230,'#f1e6c4'],[650,260,250,300,'#d7e3bd']])box(g,x,y,a,d,col);
    for(let x=660;x<900;x+=34)seg(g,x,262,x,558,'rgba(35,40,58,.25)',1.5);
    g.strokeStyle=INK;g.lineWidth=14;g.strokeRect(110,100,790,460);for(const l of[[420,100,420,260],[420,310,420,330],[110,330,200,330],[260,330,480,330],[540,330,650,330],[650,100,650,400],[650,470,650,560],[320,330,320,480],[320,540,320,560],[650,260,900,260]])seg(g,...l,INK,10);
    for(const[x,y,a0,dirx]of[[200,330,0,60],[480,330,0,60]]){g.lineWidth=2.5;g.beginPath();g.arc(x,y,dirx,a0,PI/2);g.stroke();seg(g,x,y,x,y+dirx,INK,4)}
    for(const[x,y,a,d]of[[180,93,150,14],[470,93,120,14],[720,93,110,14],[103,400,14,100],[893,330,14,130],[400,553,160,14]]){box(g,x,y,a,d,'#f7f1e1');g.lineWidth=2;g.strokeRect(x,y,a,d);if(a>d)seg(g,x,y+d/2,x+a,y+d/2,INK,2);else seg(g,x+a/2,y,x+a/2,y+d,INK,2)}
    rect(140,130,110,130,'#fff8e8',2.5);rect(150,140,40,110,null,2);for(let i=0;i<6;i++){g.lineWidth=2;g.beginPath();g.arc(510+(i%3)*44,180+(i>>1&1)*80,14,0,7);g.stroke()}rect(480,190,120,54,'#fff8e8',2.5);
    for(let i=0;i<8;i++)seg(g,330,350+i*22,420,350+i*22,INK,2);seg(g,375,516,375,350,INK,2);poly(g,[[367,366],[375,348],[383,366]],INK);
    for(const[t,x,y]of[['STUDIO',250,295],['LIBRARY',535,128],['OFFICE',775,130],['STORE',210,440],['HALL',495,450],['COURT',775,420]])text(t,x,y,26);
    for(const[x0,x1,l]of[[110,420,'7.8 m'],[420,650,'5.8 m'],[650,900,'6.2 m']]){seg(g,x0,66,x1,66,INK,2);for(const x of[x0,x1])seg(g,x-8,74,x+8,58,INK,2.5);text(l,(x0+x1)/2,52,22)}
    g.lineWidth=2.5;g.beginPath();g.arc(962,130,30,0,7);g.stroke();poly(g,[[962,94],[976,146],[962,134],[948,146]],INK);text('N',962,180,26)});
  on('elev',(w,h)=>{paper(w,h,'FRONT ELEVATION','1 : 100');const G=552;
    {const s=g.createLinearGradient(0,60,0,G);s.addColorStop(0,'rgba(120,170,215,.55)');s.addColorStop(1,'rgba(245,200,150,.25)');box(g,34,34,w-68,G-34,s)}
    for(const x of[110,890,940])tree(x,G,48);
    rect(190,250,300,G-250,'#e6b58a');rect(490,170,170,G-170,'#c96f55');rect(660,300,180,G-300,'#f0e2c4');
    poly(g,[[176,250],[340,150],[504,250]],'#8d4b42',INK,4);for(let i=1;i<7;i++)seg(g,176+i*23,250,340,150,'rgba(35,40,58,.3)',1.5);
    rect(476,154,198,18,'#f0e2c4');rect(646,282,208,18,'#8d4b42');
    for(let i=0;i<3;i++){const x=220+i*92;g.fillStyle='#4f6d8c';g.beginPath();g.moveTo(x,372);g.lineTo(x,310);g.arc(x+30,310,30,PI,0);g.lineTo(x+60,372);g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();seg(g,x+30,282,x+30,372,'#f7f1e1',3);rect(x,420,60,80,'#4f6d8c');seg(g,x+30,420,x+30,500,'#f7f1e1',3);box(g,x-6,502,72,9,INK)}
    for(let y=200;y<500;y+=62){rect(515,y,120,38,'#3f5a78');for(let x=545;x<630;x+=30)seg(g,x,y,x,y+38,'#f7f1e1',3);box(g,515,y+38,126,7,'rgba(35,40,58,.45)')}
    for(let x=676;x<830;x+=22)rect(x,320,9,150,'#8d6a48',2);rect(720,478,66,G-478,'#5a3a2a');
    box(g,34,G,w-68,60,'rgba(150,120,80,.35)');seg(g,34,G,w-34,G,INK,8);for(let x=50;x<w-40;x+=26)seg(g,x,G+28,x+20,G+4,INK,1.5);man(770,G,70);man(150,G,64);man(172,G,48)});
  on('sec',(w,h)=>{paper(w,h,'SECTION  A - A','1 : 50');const G=520;
    wash([[34,34],[w-34,34],[w-34,G],[34,G]],'rgba(150,190,220,.3)');wash([[34,G],[w-34,G],[w-34,618],[34,618]],'#c7a274');for(let x=40;x<w;x+=22)seg(g,x,612,x+60,G+8,'rgba(70,45,25,.4)',2);
    for(const[x,y,a,d,col]of[[200,380,620,140,'#f4e3bd'],[200,240,620,126,'#e3ecd8'],[200,120,420,106,'#f1d5c6']])box(g,x,y,a,d,col);
    const cut='#2c3044';for(const[x,y,a,d]of[[186,366,648,16],[186,226,648,16],[186,106,448,16],[186,106,18,438],[816,226,18,318],[618,106,16,136],[186,520,648,24]])box(g,x,y,a,d,cut);
    for(const y of[140,262,402]){box(g,184,y,22,60,'#9cc3dd');seg(g,195,y,195,y+60,INK,2)}
    for(const[y0,y1]of[[520,382],[366,242]]){g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(650,y0);for(let i=0;i<9;i++){const x=650-i*22,y=y0-(y0-y1)*i/9;g.lineTo(x,y-(y0-y1)/9);g.lineTo(x-22,y-(y0-y1)/9)}g.stroke();seg(g,650,y0-44,452,y1-44,'#8d4b42',4)}
    for(const x of[250,340])rect(x,478,60,8,cut,2),seg(g,x+8,486,x+8,520,INK,3),seg(g,x+52,486,x+52,520,INK,3);man(300,520,86);man(730,520,92);man(380,366,82);man(700,366,88);man(300,226,76);
    seg(g,520,120,520,150,INK,3);poly(g,[[500,166],[540,166],[528,148],[512,148]],'#e0a521',INK,2);tree(910,520,52);tree(100,520,40);seg(g,34,G,186,G,INK,7);seg(g,834,G,w-34,G,INK,7);
    for(const[y,t]of[[520,'± 0.00'],[374,'+ 3.20'],[234,'+ 6.40'],[114,'+ 9.00']]){seg(g,840,y,w-50,y,INK,1.5);poly(g,[[952,y],[944,y-14],[960,y-14]],INK);text(t,905,y-16,22)}});
  on('persp',(w,h)=>{paper(w,h,'ONE POINT PERSPECTIVE','ink and wash');const vx=512,vy=300,at=(x,y,t)=>[vx+(x-vx)*t,vy+(y-vy)*t];
    const L=40,Rr=984,T=40,Bt=618;
    wash([[L,T],[Rr,T],at(Rr,T,.2),at(L,T,.2)],'#9dc3e0');wash([[L,T],at(L,T,.2),at(L,Bt,.2),[L,Bt]],'#dc9c72');wash([[Rr,T],at(Rr,T,.2),at(Rr,Bt,.2),[Rr,Bt]],'#efc98d');wash([[L,Bt],at(L,Bt,.2),at(Rr,Bt,.2),[Rr,Bt]],'#cdbda3');
    {const a=at(L,T,.2),b=at(Rr,Bt,.2),s=g.createLinearGradient(0,a[1],0,b[1]);s.addColorStop(0,'#8ab4dc');s.addColorStop(1,'#f7d7a0');box(g,a[0],a[1],b[0]-a[0],b[1]-a[1],s);dot(g,vx,vy-24,30,'#fbe9a8');g.fillStyle='#7f9b68';g.beginPath();g.ellipse(vx,b[1],130,48,0,PI,0);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}
    for(const x of[L,170,340,512,684,854,Rr])seg(g,...at(x,Bt,.2),x,Bt,INK,2);for(const t of[.25,.33,.43,.57,.76])seg(g,...at(L,Bt,t),...at(Rr,Bt,t),INK,2);
    for(const t of[.25,.33,.43,.57,.76,1])for(const x of[190,834]){const s=x<vx?1:-1,a=at(x,Bt,t),b=at(x,150,t),c=at(x+s*34,150,t),d=at(x+s*34,Bt,t);poly(g,[a,b,c,d],'#f4ead6',INK,2.5);poly(g,[b,at(x-s*20,110,t),at(x+s*54,110,t),c],'#e0cfae',INK,2.5)}
    for(const x of[190,834])for(const y of[110,150])seg(g,...at(x,y,.2),...at(x,y,1),INK,3);for(const t of[.3,.45,.68,1])seg(g,...at(190,110,t),...at(834,110,t),INK,6*t+1);
    for(const[x,y]of[[L,T],[Rr,T],[L,Bt],[Rr,Bt]])seg(g,...at(x,y,.2),x,y,INK,3);
    man(440,500,110);man(610,430,66);man(478,404,48);
    g.setLineDash([9,9]);for(const x of[60,960])seg(g,vx,vy,x,60,'rgba(150,50,40,.45)',1.5),seg(g,vx,vy,x,600,'rgba(150,50,40,.45)',1.5);g.setLineDash([]);dot(g,vx,vy,5,'#a0261c');text('VP',vx+28,vy+6,22,'#a0261c');
    seg(g,34,h-96,w-34,h-96,INK,3)});
  const note=(x,y,w,h,col,lines,px,tilt)=>{g.save();g.translate(x+w/2,y+h/2);g.rotate(tilt);box(g,-w/2+6,-h/2+8,w,h,'rgba(0,0,0,.25)');box(g,-w/2,-h/2,w,h,col);lines.forEach((t,i)=>text(t,0,(i-(lines.length-1)/2)*px*1.25,px,INK,'center','"Comic Sans MS","Segoe Print",cursive'));dot(g,0,-h/2+14,9,'#c4281f');dot(g,-3,-h/2+11,3,'#ff9b8a');g.restore()};
  on('pin',(w,h)=>{box(g,0,0,w,h,'#b98a55');for(let i=0;i<5000;i++)box(g,R()*w,R()*h,3,3,R()<.5?'rgba(90,55,25,.35)':'rgba(240,210,160,.3)');
    const card=(x,y,a,d,tilt,f)=>{g.save();g.translate(x+a/2,y+d/2);g.rotate(tilt);box(g,-a/2+7,-d/2+9,a,d,'rgba(0,0,0,.25)');box(g,-a/2,-d/2,a,d,'#fbf8ee');g.translate(-a/2,-d/2);f(a,d);dot(g,a/2,13,9,'#1f5fae');g.restore()};
    card(30,30,300,250,-.04,()=>{for(let i=0;i<3;i++)rect(40+i*80,90-i*18,70,110+i*18,['#e9b98a','#c9dbe8','#d5e3bd'][i],2.5);for(let i=0;i<9;i++)rect(54+(i%3)*80,110+(i/3|0)*28,40,14,null,1.5);seg(g,16,200,284,200,INK,3);text('idea 14',150,228,26)});
    card(360,50,270,230,.05,()=>{g.strokeStyle=INK;g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.ellipse(135,110,30+i*24,22+i*17,i*.3,0,7);g.stroke()}poly(g,[[135,60],[180,140],[90,140]],'rgba(224,165,33,.55)',INK,3);text('site study',135,205,26)});
    card(660,28,230,290,-.03,()=>{rect(70,90,90,160,'#d8c3e0',2.5);for(let y=104;y<240;y+=22)seg(g,70,y,160,y,INK,2);poly(g,[[70,90],[115,40],[160,90]],'#e9b98a',INK,2.5);man(195,250,52);text('tower?',115,270,26)});
    card(40,320,330,250,.03,()=>{for(const[x,y,r]of[[80,100,46],[190,80,34],[250,160,52]]){dot(g,x,y,r,'rgba(104,140,82,.5)');g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}g.beginPath();g.moveTo(10,210);g.bezierCurveTo(90,110,200,230,320,120);g.lineWidth=16;g.strokeStyle='#cbb894';g.stroke();text('landscape',165,225,26)});
    note(920,36,270,210,'#ffe766',['Submission','tomorrow.','Sleep: no.'],40,.05);note(400,320,250,170,'#ffb3c6',['Model glue: 3 tubes.','Fingers: stuck.'],23,-.06);note(690,350,230,180,'#b9e6ff',['Scale 1 : 100','Patience','1 : 1000'],29,.04);note(940,290,240,200,'#c9f2a8',['Sir said','"small change".','Redo all.'],27,-.05);
    card(410,505,460,80,0,()=>text('JURY ON MONDAY  (hide)',230,44,30,'#a81e2c'))});
  on('sub',(w,h)=>{box(g,0,0,w,h,'#ffe766');text('SUBMISSION',w/2,70,54);text('TOMORROW.',w/2,135,54);text('Sleep: no.',w/2,225,56,'#a81e2c');dot(g,w/2,22,10,'#1f5fae')});
  on('breathe',(w,h)=>{box(g,0,0,w,h,'#fbf8ee');g.strokeStyle='#a81e2c';g.lineWidth=10;g.strokeRect(10,10,w-20,h-20);text('PLEASE DO NOT',w/2,80,38);text('BREATHE NEAR',w/2,140,38);text('THE MODELS',w/2,200,38);text('(they took 3 nights)',w/2,255,28,'#a81e2c')});
  on('coffee',(w,h)=>{box(g,0,0,w,h,'#f7f1e1');text('CUPS OF CHAI TODAY',w/2,52,32);for(let j=0;j<4;j++)for(let i=0;i<5-(j===3?3:0);i++){const x=34+i*78,y=100+j*50;for(let s=0;s<4;s++)seg(g,x+s*13,y,x+s*13-4,y+36,INK,5);seg(g,x-10,y+28,x+48,y+6,INK,5)}text('still not done',w/2,282,30,'#a81e2c')});
  on('sketch',(w,h)=>{box(g,0,0,w,h,'#f7f1e1');g.strokeStyle='rgba(31,95,174,.25)';g.lineWidth=1;for(let x=0;x<w;x+=26)seg(g,x,0,x,h,g.strokeStyle,1);for(let y=0;y<h;y+=26)seg(g,0,y,w,y,'rgba(31,95,174,.25)',1);
    for(const[x,y]of[[60,150],[180,110],[280,160]]){const p=[[x,y],[x+70,y-30],[x+120,y],[x+50,y+30]];poly(g,p,'rgba(233,185,138,.5)',INK,3);for(const[a,b]of p)seg(g,a,b,a,b+80,INK,3);poly(g,p.map(([a,b])=>[a,b+80]),null,INK,2)}});
  g.restore()}
