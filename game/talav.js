// Ganesh Talav: the lake park outside gate 4. Plan: talav_plan.js. What was seen in videos: docs/handover/talav.md
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {U,ground,weather} from './look.js';
import {Squad} from './athlete.js';
import * as T from './talav_plan.js';
let sd=91;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,{sin,cos,hypot,atan2,PI,max,min,floor}=Math,V=(x,y,h)=>new THREE.Vector3(x,h,-y);
const pick=l=>l[floor(rnd()*l.length)],WET=-.98;
// picture drawn in code
const pic=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
// height picture -> normal picture
const bumps=(t,k=2)=>{const c=t.image,w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data,L=(x,y)=>a[((y+h)%h*w+(x+w)%w)*4+1]/255;return pic(w,h,g=>{const o=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(L(x-1,y)-L(x+1,y))*k,dy=(L(x,y+1)-L(x,y-1))*k,l=1/hypot(dx,dy,1),i=(y*w+x)*4;o.data[i]=127+dx*l*127;o.data[i+1]=127+dy*l*127;o.data[i+2]=127+l*127;o.data[i+3]=255}g.putImageData(o,0,0)},false)};
// rough stones in mortar, wraps round
const masonry=(S,n,mortar,cols)=>pic(S,S,g=>{g.fillStyle=mortar;g.fillRect(0,0,S,S);const c=S/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5+(j%2)*.5)*c+(rnd()-.5)*c*.25,y=(j+.5)*c+(rnd()-.5)*c*.2,p=[];for(let k=0;k<7;k++){const a=(k+rnd()*.5)/7*6.283,r=c*(.45+rnd()*.12);p.push([cos(a)*r*1.12,sin(a)*r])}for(const dx of[-S,0,S])for(const dy of[-S,0,S]){if(x+dx<-c||x+dx>S+c||y+dy<-c||y+dy>S+c)continue;g.fillStyle=cols[(i*7+j*5)%cols.length];g.beginPath();p.forEach((q,k)=>g[k?'lineTo':'moveTo'](x+dx+q[0],y+dy+q[1]));g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.09)';g.beginPath();p.forEach((q,k)=>g[k?'lineTo':'moveTo'](x+dx+q[0]*.72-2,y+dy+q[1]*.72-2));g.fill()}}for(let i=0;i<S*14;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.1})`;g.fillRect(rnd()*S,rnd()*S,2,2)}});
export async function build(ctx){
 const{scene,M,std,Batch,wood,solids,R}=ctx,live=new THREE.Group();scene.add(live);live.name='talav';
 const add=(m,p=live)=>(p.add(m),m),wallSeg=(q,shut)=>{for(let i=0;i<q.length-(shut?0:1);i++)solids.push([q[i],q[(i+1)%q.length]])},dot=(x,y,r=.3)=>solids.push([[x-r,y],[x+r,y]]);
 const stoneT=masonry(512,7,'#8d8a83',['#4a4b4c','#575655','#3f4144','#625f5a','#50504e']),stoneN=bumps(stoneT,3);for(const t of[stoneT,stoneN])t.repeat.set(1/2.4,1/2.4);
 const mats={P:weather(std({roughness:.75})),S:weather(std({map:stoneT,normalMap:stoneN,roughness:.9})),G:std({roughness:.32,metalness:.75}),E:new THREE.MeshStandardMaterial({vertexColors:true,emissive:'#ffe3b0',emissiveIntensity:0})};
 // static things in four strips from south to north, so that only what is in front of you is drawn
 const strips=[275,345,430,1e9].map(()=>Object.fromEntries(Object.keys(mats).map(k=>[k,new Batch()]))),B=(y,k='P')=>strips[y<275?0:y<345?1:y<430?2:3][k];
 // round bar between two points [x,y,h]
 const bar=(Q,a,b,r,c,n=6)=>{const A=V(...a),D=V(...b).sub(A).normalize(),X=new THREE.Vector3(abs(D.y)>.9?1:0,abs(D.y)>.9?0:1,0).cross(D).normalize(),Y=new THREE.Vector3().crossVectors(D,X),P=(e,t)=>[e[0]+(X.x*cos(t)+Y.x*sin(t))*r,e[1]-(X.z*cos(t)+Y.z*sin(t))*r,e[2]+(X.y*cos(t)+Y.y*sin(t))*r];for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283,m=(s+t)/2,N=[X.x*cos(m)+Y.x*sin(m),-(X.z*cos(m)+Y.z*sin(m)),X.y*cos(m)+Y.y*sin(m)];Q.quad(P(a,s),P(b,s),P(b,t),P(a,t),N,c)}},abs=Math.abs;
 const dm=new THREE.Object3D(),cc=new THREE.Color(),many=(g,m,l,o={})=>{const q=new THREE.InstancedMesh(g,m,l.length);l.forEach((p,i)=>{dm.position.copy(V(p.x,p.y,p.h||0));dm.rotation.set(p.rx||0,p.a||0,p.rz||0);dm.scale.set(p.s||1,p.sy||p.s||1,p.sz||p.s||1);dm.updateMatrix();q.setMatrixAt(i,dm.matrix);if(p.c)q.setColorAt(i,cc.set(p.c))});dm.rotation.set(0,0,0);q.castShadow=o.shadow??true;q.receiveShadow=true;q.computeBoundingSphere();return add(q,o.to)};
 const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,q=new THREE.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const ctxP={T,THREE,V,ctx,live,add,bar,B,many,paint,pic,bumps,dot,wallSeg,rnd,pick,mats,mergeGeometries,strips,onWay:(x,y,r=0)=>T.WAYS.some(([q,w])=>T.near(x,y,q)<w/2+r)};
 const water=ctxP.water=lake(ctxP);land(ctxP);
 const {things}=await import('./talav_things.js');const TH=things(ctxP);
 const {garden}=await import('./talav_garden.js');const GD=garden(ctxP);
 const {green}=await import('./talav_green.js');const GR=green(ctxP);
 for(const s of strips)for(const k in s)if(s[k].i.length)add(s[k].mesh(mats[k],k!=='E'));
 const {life}=await import('./talav_life.js');const LI=life(ctxP);
 // the scooter stays on the drive and the parking. Asked for in the garden, or put there from far away: go on foot from here
 let ok=null,told=-99,was='walk';const tell=(now,s)=>{if(now-told>4){told=now;ctx.say(s,3)}};
 const ride=now=>{const me=ctx.me,from=was;was=me.mode;if(me.mode==='fly'){ok=null;return}if(from==='fly'&&(T.inPark(me.x,me.y)||T.inLake(me.x,me.y)))land0();
  if(me.mode!=='ride'||!T.inPark(me.x,me.y)||T.onDrive(me.x,me.y)){ok=me.mode==='ride'?[me.x,me.y]:null;return}
  if(ok&&hypot(ok[0]-me.x,ok[1]-me.y)<3){[me.x,me.y]=ok;me.v=0;tell(now,'No scooters in the garden. Park here and walk.')}else{ok=null;document.getElementById('walk').click();was='walk';tell(now,'No scooters in the garden. You walk from here.')}};
 // the drone came down here. In the lake or in a corner with no way out the player is put on the nearest path
 const land0=()=>{const me=ctx.me,n=80,s=.5,X=me.x-n*s/2,Y=me.y-n*s/2,N=solids.filter(([a,b])=>T.near(me.x,me.y,[a,b])<30),W=(GR.hard||[]).filter(t=>hypot(t.x-me.x,t.y-me.y)<32),open=(x,y)=>!T.inLake(x,y)&&!N.some(q=>T.near(x,y,q)<.46)&&!W.some(t=>hypot(t.x-x,t.y-y)<t.r);
  if(!T.inLake(me.x,me.y)){let st=null,d=1.6;for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const h=hypot(i,j)*s;if(h<d&&open(me.x+i*s,me.y+j*s)){d=h;st=[n/2+i,n/2+j]}}
   if(st){const k=(i,j)=>j*n+i,seen=new Uint8Array(n*n),q=[st];seen[k(...st)]=1;for(let c=0;c<q.length;c++){const[i,j]=q[c],x=X+i*s,y=Y+j*s;if(c>1600||T.onDrive(x,y)||ctxP.onWay(x,y,-.3)){[me.x,me.y]=[X+st[0]*s,Y+st[1]*s];return}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=n||v>=n||seen[k(u,v)])continue;seen[k(u,v)]=1;if(open(X+u*s,Y+v*s))q.push([u,v])}}}}
  let m=1e9,to=null;const[px,py,pr]=T.PLAY,ring=Array.from({length:12},(_,i)=>[px+cos(i*PI/6)*(pr+.5),py+sin(i*PI/6)*(pr+.5)]).filter(p=>open(...p));for(const q of[ring,T.DRIVE,...T.WAYS.map(w=>w[0])])for(const p of q){const d=hypot(p[0]-me.x,p[1]-me.y);if(d<m){m=d;to=p}}[me.x,me.y]=to;ctx.say('No place to stand down there. You are on the nearest free ground.',3)};
 let last=-1;
 return{c:[40,400],range:640,live,name:'talav',water,play:GD.play||[],update(dt,now){const me=ctx.cam.position,d=T.far(me.x,-me.z),on=d<200;ride(now);GR.far(on,d);for(const o of live.children)if(o!==water.mesh&&!o.userData.keep)o.visible=on&&(!o.userData.at||hypot(o.userData.at[0]-me.x,o.userData.at[1]+me.z)<o.userData.at[2]);const t=ctx.time();if(t!==last){last=t;water.time(t);TH.time?.(t);GD.time?.(t);LI.time?.(t)}if(!on)return;GR.update?.(dt,now);GD.update?.(dt,now);TH.update?.(dt,now);LI.update(dt,now)}}}
// ---------------------------------------------------------------- the lake
function lake({T,THREE,ctx,live,add,many,rnd,pick,pic,bumps,wallSeg,V,B}){
 const n=pic(256,256,(g,w)=>{const im=g.createImageData(w,w),W=[];for(let i=0;i<26;i++){const a=rnd()*6.283,f=2+floor(rnd()*13);W.push([Math.round(cos(a)*f),Math.round(sin(a)*f),rnd()*6.283,1/(1+f*.35)])}for(let y=0;y<w;y++)for(let x=0;x<w;x++){let h=0;for(const q of W)h+=sin((x*q[0]+y*q[1])/w*6.2832+q[2])*q[3];const i=(y*w+x)*4,v=128+h*17;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)},false),wn=bumps(n,2.2);
 const boys=ctx.LIST.find(b=>b.id==='boys'),p=boys.p,u=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),un={uT:U.t,uWet:U.wet,uN:{value:wn},uL:{value:1},uNt:{value:0},uC:{value:new THREE.Vector4((p[0][0]+p[2][0])/2,-(p[0][1]+p[2][1])/2,u/2,hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/2)},uA:{value:new THREE.Vector2((p[1][0]-p[0][0])/u,-(p[1][1]-p[0][1])/u)},uLamp:{value:Array.from({length:8},()=>new THREE.Vector3(0,-9,0))}};
 const m=new THREE.MeshStandardMaterial({color:'#4d5a2c',roughness:.07,metalness:0,vertexColors:true});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader='varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=`varying vec3 vQ;uniform float uT,uWet,uL,uNt;uniform sampler2D uN;uniform vec4 uC;uniform vec2 uA;uniform vec3 uLamp[8];vec3 wN;
float hq(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb*=.8+.45*nq(vQ.xz*.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.155,.07),uWet*.9);`).replace('#include <normal_fragment_maps>',`
{vec2 q=vQ.xz;float far=1./(1.+length(cameraPosition-vQ)*.02),ca=nq(q*.045+uT*.02);vec2 a=texture2D(uN,q*.085+vec2(uT*.012,uT*.008)).xy+texture2D(uN,q*.21-vec2(uT*.016,uT*-.011)).xy+.6*texture2D(uN,q*.62+vec2(-uT*.03,uT*.02)).xy-1.3;
vec2 e=a*(.1+.16*ca)*(.35+.65*far);if(uWet>.01)for(int k=0;k<2;k++){vec2 g=q*(1.7+float(k)*.9),c=floor(g);float h=hq(c+float(k)*9.),t=fract(uT*.8+h);vec2 r=fract(g)-.5-(vec2(hq(c+7.),hq(c+3.))-.5)*.5;float d=length(r);e+=r*sin((d-t*.5)*46.)*smoothstep(.09,0.,abs(d-t*.5))*(1.-t)*1.8*uWet*far;}
wN=normalize(vec3(e.x,1.,e.y));normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}`).replace('#include <opaque_fragment>',`
{vec3 v=normalize(vQ-cameraPosition),r=reflect(v,wN);r.y=abs(r.y);float f=.03+.97*pow(1.-max(dot(-v,wN),0.),5.);f=min(f*1.15,.92);
// far trees and the boys hostel seen in the water (worked out with one line each, the scene is not drawn twice)
float an=atan(r.z,r.x),top=.13+.07*nq(vec2(an*9.,1.))+.05*nq(vec2(an*31.,4.)),tr=smoothstep(top+.02,top-.02,r.y);vec3 c=mix(vec3(.05,.075,.03),vec3(.11,.15,.055),nq(vec2(an*60.,r.y*90.)))*uL;
vec2 o=vQ.xz-uC.xy;vec3 lo=vec3(dot(o,uA),vQ.y,dot(o,vec2(-uA.y,uA.x))),ld=vec3(dot(r.xz,uA),r.y,dot(r.xz,vec2(-uA.y,uA.x))),iv=1./(ld+1e-5),bh=vec3(uC.z,44.6,uC.w),t0=(-bh*vec3(1.,0.,1.)-lo)*iv,t1=(bh-lo)*iv,tn=min(t0,t1),tx=max(t0,t1);float a=max(tn.x,max(tn.y,tn.z)),b=min(tx.x,min(tx.y,tx.z));
if(b>max(a,0.)&&a>0.){vec3 h=lo+ld*a;bool side=tn.x>tn.z;float s=side?h.z+uC.w:h.x+uC.z,w=step(.24,fract(s/3.2))*step(fract(s/3.2),.71)*step(.3,fract(h.y/2.95))*step(fract(h.y/2.95),.82),pl=step(fract(s/(side?6.7:5.3)),.17);vec3 q=mix(vec3(.4,.4,.36),vec3(.19,.16,.13),pl);q=mix(q,vec3(.13,.15,.15),w*(1.-pl)*.75);q*=(side?.75:1.)*uL;q+=vec3(1.,.72,.36)*w*step(.55,hq(floor(vec2(s/3.2,h.y/2.95))))*uNt*.55;c=mix(q,c,smoothstep(.05,.03,r.y));tr=1.;}
vec3 g=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;outgoingLight=g*(1.-f*.7)+mix(reflectedLight.indirectSpecular*1.1,c*f*1.25,tr)+min(reflectedLight.directSpecular,vec3(3.))*.6;
if(uNt>.01)for(int k=0;k<8;k++){vec3 l=normalize(uLamp[k]-vQ);float hz=max(dot(normalize(l.xz),normalize(r.xz)),0.);outgoingLight+=vec3(1.,.78,.45)*uNt*(pow(max(dot(l,r),0.),260.)*3.+pow(hz,900.)*smoothstep(.35,.0,abs(l.y-r.y))*.35);}}
#include <opaque_fragment>`)};
 // surface: a fan of rings so that the edge can be darker and greener
 const L=T.LAKE,k=L.length,inn=d=>L.map((q,i)=>{const a=L[(i+k-2)%k],b=L[(i+2)%k],l=hypot(b[0]-a[0],b[1]-a[1])||1;let s=1,x=-(b[1]-a[1])/l,y=(b[0]-a[0])/l;if(!T.inside(q[0]+x*.4,q[1]+y*.4,L))s=-1;return[q[0]+x*s*d,q[1]+y*s*d]});
 const e0=inn(1),e1=inn(2.3),e2=inn(5),S=new ctx.Batch(),Z=[0,0,1];S.flat(ctx.ccw(e2),WET,'#ffffff');for(let i=0;i<k;i++){const j=(i+1)%k,o=S.c.length;S.quad([...e0[i],WET],[...e0[j],WET],[...e2[j],WET],[...e2[i],WET],Z,'#ffffff');for(const v of[0,1]){S.c[o+v*3]=.62;S.c[o+v*3+1]=.66;S.c[o+v*3+2]=.55}}
 const mesh=add(S.mesh(m,false));mesh.name='lake water';
 // banks: loose grey stones, on the south side a stone wall
 const bt=pic(512,512,(g,w)=>{g.fillStyle='#6d6353';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*w,r=6+rnd()*20;for(const dx of[0,-w,w]){g.save();g.translate(x+dx,y);g.rotate(rnd()*6);g.fillStyle='#3a352d';g.beginPath();g.ellipse(2,3,r,r*.7,0,0,7);g.fill();const v=95+rnd()*75;g.fillStyle=`rgb(${v},${v*.97},${v*.9})`;g.beginPath();g.ellipse(0,0,r,r*.7,0,0,7);g.fill();g.restore()}}}),bn=bumps(bt,2.5);for(const t of[bt,bn])t.repeat.set(1/3,1/3);
 const bm=weather(ctx.std({map:bt,normalMap:bn,roughness:.95})),BK=new ctx.Batch(),rocks=[],south=(q)=>q[1]<T.SOUTH[0][1]+(q[0]-T.SOUTH[0][0])*.2233+1&&q[0]>-3.5&&q[0]<84.2;
 for(let i=0;i<k;i++){const j=(i+1)%k,a=L[i],b=L[j];if(south(a)&&south(b)){const Q=B(200,'S'),l=hypot(b[0]-a[0],b[1]-a[1])||1,N=[-(b[1]-a[1])/l,(b[0]-a[0])/l,0];Q.quad([...a,-1.6],[...b,-1.6],[...b,.05],[...a,.05],N[1]>0?N:[-N[0],-N[1],0],'#e8e6e0')}else{BK.quad([...a,-.03],[...b,-.03],[...e1[j],-1.35],[...e1[i],-1.35],Z,'#ffffff');for(let c=0;c<4;c++){const t=rnd(),f=rnd(),x=a[0]+(b[0]-a[0])*t+(e1[i][0]-a[0])*f*.9,y=a[1]+(b[1]-a[1])*t+(e1[i][1]-a[1])*f*.9,s=.12+rnd()*rnd()*.42;rocks.push({x,y,h:-f*1.15,s,sy:s*.7,sz:s*1.2,a:rnd()*6,rx:rnd(),c:pick(['#7f7d77','#99968d','#6c6b68','#8a8478','#a5a198'])})}}}
 add(BK.mesh(bm,false));const rg=new THREE.IcosahedronGeometry(1,1),ps=rg.attributes.position;for(let i=0;i<ps.count;i++){const f=.82+.36*abs(sin(ps.getX(i)*5.1+ps.getY(i)*7.3+ps.getZ(i)*3.7));ps.setXYZ(i,ps.getX(i)*f,ps.getY(i)*f,ps.getZ(i)*f)}rg.computeVertexNormals();many(rg,weather(new THREE.MeshStandardMaterial({roughness:.95})),rocks);
 const shore=[];for(let i=0;i<k;i++)shore.push(L[i]);wallSeg(shore,true);
 return{mesh,un,mat:m,rock:rg,shore:L,time(t){un.uL.value=[1,.5,.035,.55][t];un.uNt.value=[0,.35,1,.1][t]}}}
const abs=Math.abs;
// ---------------------------------------------------------------- ground, paths, kerbs, border wall
function land({T,THREE,ctx,add,B,wallSeg,rnd,pic,bumps,onWay}){
 const{M,Batch}=ctx,off=(m,k)=>{m.polygonOffset=true;m.polygonOffsetFactor=-k;m.polygonOffsetUnits=-k*2;return m};
 // brown leafy earth that fades softly into the grass
 const X0=-110,Y0=188,s=4,nx=80,ny=147,p=[],c=[],uv=[],ix=[],no=(x,y)=>.5+.25*sin(x*.071+sin(y*.05)*2)+.25*sin(y*.083+sin(x*.043+2)*2.4);
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=X0+i*s,y=Y0+j*s,k=ctx.rnd()*0+rnd();let a=T.inPark(x,y)&&!T.inLake(x,y)?.35+no(x,y)*.8:0;if(T.near(x,y,T.LAKE,true)<9)a=min(a,.45);if(hypot(x-T.PLAY[0],y-T.PLAY[1])<T.PLAY[2]+3||hypot(x-T.GYM[0],y-T.GYM[1])<T.GYM[2]+2)a=1;if(a&&T.near(x,y,T.PARK,true)<3)a*=.6;p.push(x,.0,-y);uv.push(x,-y);const v=.62+k*.2;c.push(v*.78,v*1.12,v*1.3,min(1,a))}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;if(c[a*4+3]+c[a*4+7]+c[(a+nx+1)*4+3]+c[(a+nx+2)*4+3]===0)continue;ix.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);
 const e=add(new THREE.Mesh(g,off(ground(new THREE.MeshStandardMaterial({map:M.soil.map,normalMap:M.soil.normalMap,vertexColors:true,transparent:true,depthWrite:false,roughness:1}),.6,.35),2)));e.receiveShadow=true;
 // paths
 const slab=pic(512,512,(g,w)=>{g.fillStyle='#8a8478';g.fillRect(0,0,w,w);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=172+rnd()*36;g.fillStyle=`rgb(${v},${v*.965},${v*.9})`;g.fillRect(i*128+3+(j%2)*64,j*128+3,122,122);if(i===3&&j%2)g.fillRect(3-64,j*128+3,122,122)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rnd()<.6?'60,50,35':'255,255,255'},${rnd()*.12})`;g.fillRect(rnd()*w,rnd()*w,3,3)}}),sn=bumps(slab,2);for(const t of[slab,sn])t.repeat.set(1/2.4,1/2.4);
 const look={earth:[off(ground(ctx.std({map:M.soil.map,normalMap:M.soil.normalMap,roughness:1}),1,.25),5),[.62,.95,1.12]],red:[off(ground(ctx.std({map:M.soil.map,normalMap:M.soil.normalMap,roughness:1}),1,.25),5),[.72,.62,.6]],paver:[off(ground(ctx.std({map:slab,normalMap:sn,roughness:.85}),.7,.2),6),'#ffffff']},bt=Object.fromEntries(Object.keys(look).map(k=>[k,new Batch()])),as=new Batch();
 const ribbon=(b,q,w,h,c)=>{const E=q.map((_,i)=>{const a=q[max(0,i-1)],d=q[min(q.length-1,i+1)],l=hypot(d[0]-a[0],d[1]-a[1])||1;return[-(d[1]-a[1])/l*w/2,(d[0]-a[0])/l*w/2]});for(let i=0;i<q.length-1;i++){const a=q[i],d=q[i+1],m=E[i],n=E[i+1];b.quad([a[0]+m[0],a[1]+m[1],h],[a[0]-m[0],a[1]-m[1],h],[d[0]-n[0],d[1]-n[1],h],[d[0]+n[0],d[1]+n[1],h],[0,0,1],c)}return E};
 T.WAYS.forEach(([q,w,k],n)=>{{const b=bt[k],o=b.c.length;ribbon(b,q,w,.012+n*.002,'#ffffff');const z=look[k][1];if(Array.isArray(z))for(let i=o;i<b.c.length;i++)b.c[i]=z[i%3]}
  // kerbs, painted in turn like in the videos: plain concrete by the lake, red and white in the garden
  for(const sd of[-1,1]){let r=0,i=0;for(let a=0;a<q.length-1;a++){const A=q[a],D=q[a+1],l=hypot(D[0]-A[0],D[1]-A[1]),u=[(D[0]-A[0])/l,(D[1]-A[1])/l];while(r<l){const x=A[0]+u[0]*r-u[1]*sd*(w/2+.08),y=A[1]+u[1]*r+u[0]*sd*(w/2+.08);i++;r+=1;if(T.WAYS.some(([z,W],m)=>m!==n&&T.near(x,y,z)<W/2+.1)||T.onDrive(x,y)||T.BRIDGES.some(([a,b])=>T.near(x,y,[a,b])<2.6)||hypot(x-T.MEM[0],y-295)<11||hypot(x-123.5,y-379)<3.9||!T.inPark(x,y,.5))continue;const c=n===0||n===4||n===5?(i%2?'#b9b4a8':'#a7a296'):n===3?(i%2?'#b23a2c':'#ece8de'):(i%2?'#d8b440':'#3f7a4c');B(y).box(x,y,0,u,.97,.14,.17,c)}r-=l}}});
 for(const k in bt)add(bt[k].mesh(look[k][0],false));
 ribbon(as,T.DRIVE,5.4,.05,'#d0d0d0');as.flat(ctx.ccw(T.PLACE),.045,'#c4c4c4');add(as.mesh(M.asphalt,false));
 const ln=new Batch();for(let y=243;y<261;y+=2.6)ln.box(113.4+(y-243)*.02,y,.055,[1,0],4.6,.1,.004,'#e9e9e2');add(ln.mesh(M.line,false));
 // border: brick wall all round, stone wall with a rail beside the road
 const P=T.PARK;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=max(1,Math.round(l/3)),road=i<2;let run=null;for(let k=0;k<n;k++){const m=l/n*(k+.5),x=a[0]+u[0]*m,y=a[1]+u[1]*m;if(hypot(x-T.GATE[0],y-T.GATE[1])<5.2||hypot(x-T.SIDE[0],y-T.SIDE[1])<2.4){run=null;continue}
    if(road){B(y,'S').box(x,y,-.1,u,l/n+.02,.42,.95,'#ffffff');B(y).box(x,y,.85,u,l/n+.02,.5,.09,'#b8b2a4');B(y).box(x-u[0]*l/n/2,y-u[1]*l/n/2,.9,u,.09,.09,.85,'#3d5a50');for(const h of[1.2,1.65])B(y).box(x,y,h,u,l/n,.05,.05,'#3d5a50',true)}
    else{B(y).box(x,y,0,u,l/n+.02,.24,2.1,rnd()<.5?'#c9bda6':'#c2b69e');B(y).box(x,y,2.1,u,l/n+.02,.34,.09,'#a79c86')}
    const e=[[x-u[0]*l/n/2,y-u[1]*l/n/2],[x+u[0]*l/n/2,y+u[1]*l/n/2]];if(run)run[1]=e[1];else ctx.solids.push(run=e)}}}
