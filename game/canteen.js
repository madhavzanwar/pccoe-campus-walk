// The college canteen on the open ground floor under the Architecture building.
// Order of places follows a student video walk: coffee kiosk, vending machine, stationery, Xerox, passage, main hall, food counter.
// Prices and menu lists are made up. Signs use plain words only, no real logos.
// Local axes: x = along the building, y = up, z = across. Metres. Walk in at x = 0 and go towards bigger x.
import {rise} from './land.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Squad,local,ease,clamp} from './athlete.js';
import {dress} from './uniform.js';
import {fewer} from './look.js';
import {spend,eat,PRICE,FOOD_ENERGY,full,gain,coffeeBoost} from './fun/money.js';
import {onBag} from './fun/talk.js';
const O=[-8.6,-25],AX=[.652,.758],AZ=[.758,-.652],F=.135,PI=Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const toMap=(x,z)=>[O[0]+AX[0]*x+AZ[0]*z,O[1]+AX[1]*x+AZ[1]*z];
const heading=(dx,dz)=>Math.atan2(AX[1]*dx+AZ[1]*dz,AX[0]*dx+AZ[0]*dz);

// the coffee kiosk stands at the left end of the front (seen from outside), under the blue wall part. Its numbers below are for its first place; KZ moves all of it along z
const KZ=-13;
export async function build(ctx){
const {scene,solids}=ctx,DECK=ctx.LIST.find(b=>b.base),H=DECK.base;
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0];
const base=new THREE.Group(),live=new THREE.Group(),all=new THREE.Group();for(const g of[base,live]){g.position.set(O[0],0,-O[1]);g.rotation.y=Math.atan2(AX[1],AX[0]);scene.add(g)}
scene.add(all); // people and the things they carry use world places, so they are not in the turned groups

// ---------- materials ----------
const glow={value:.2},canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
// room light from the many tube lights, added in the shader so that it costs nothing: up faces get more than down faces
const lit=(m,k=1,more)=>{m.onBeforeCompile=s=>{s.uniforms.uGl=glow;s.fragmentShader='uniform float uGl;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 wn=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance+=diffuseColor.rgb*uGl*${k.toFixed(2)}*(.72+.28*wn.y+.08*wn.x);}`);more?.(s)};m.customProgramCacheKey=()=>'cant'+k+(more?m.uuid:'');return m};
const std=(o,k,more)=>lit(new THREE.MeshStandardMaterial({vertexColors:true,...o}),k,more);
const woodC=canvas(1024,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let p=0;p<8;p++){const x=p*128,l=62+rnd()*14;g.fillStyle=`hsl(${20+rnd()*6},50%,${l}%)`;g.fillRect(x,0,128,h);
  for(let i=0;i<70;i++){const a=x+rnd()*128,b=rnd()*14-7;g.strokeStyle=`rgba(${70+rnd()*40},${30+rnd()*20},10,${.06+rnd()*.2})`;g.lineWidth=.6+rnd()*2.2;g.beginPath();for(let y=0;y<=h;y+=16){const q=clamp(a+Math.sin(y/h*PI*2)*b+Math.sin(y/h*PI*4+i)*1.6,x+1,x+127);y?g.lineTo(q,y):g.moveTo(q,y)}g.stroke()}
  g.fillStyle='rgba(20,8,2,.75)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,220,180,.25)';g.fillRect(x+3,0,2,h)}});
const woodT=tex(woodC,true);woodT.repeat.set(1/1.2,1/1.6);
const mat={P:std({roughness:.75}),S:std({roughness:.28,metalness:.75,envMapIntensity:1.1},.55),G:std({roughness:.22,envMapIntensity:.7}),W:std({map:woodT,roughness:.42,envMapIntensity:.5}),L:std({roughness:.6,side:THREE.DoubleSide}),
  E:new THREE.MeshBasicMaterial({vertexColors:true}),
  T:new THREE.MeshStandardMaterial({color:'#dfeef0',roughness:.04,transparent:true,opacity:.13,envMapIntensity:1.5,depthWrite:false,side:THREE.DoubleSide})};

// ---------- geometry helpers ----------
const bk={},cN=new THREE.Color(),qE=new THREE.Euler(),mX=new THREE.Matrix4(),qX=new THREE.Quaternion(),ONE=V(1,1,1);
const index=g=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g},paint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);cN.set(c);for(let k=0;k<n;k++)a.set([cN.r,cN.g,cN.b],k*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const add=(b,g,x,y,z,c='#fff',ry=0,rx=0,rz=0)=>{index(g);g.applyMatrix4(mX.compose(V(x,y,z),qX.setFromEuler(qE.set(rx,ry,rz,'YXZ')),ONE));paint(g,c);
  if(b==='W'){const p=g.attributes.position,N=g.attributes.normal,u=g.attributes.uv;for(let k=0;k<p.count;k++)Math.abs(N.getY(k))>.6?u.setXY(k,p.getX(k),p.getZ(k)):u.setXY(k,Math.abs(N.getX(k))>.6?p.getZ(k):p.getX(k),p.getY(k))}
  (bk[b]||=[]).push(g);return g};
const box=(b,x,y,z,l,h,d,c,ry=0)=>add(b,new THREE.BoxGeometry(l,h,d),x,y+h/2,z,c,ry),
 rbox=(b,x,y,z,l,h,d,c,r=.02,ry=0)=>add(b,new RoundedBoxGeometry(l,h,d,2,Math.min(r,l/2.1,h/2.1,d/2.1)),x,y+h/2,z,c,ry),
 cyl=(b,x,y,z,r,h,c,n=16,r2=r)=>add(b,new THREE.CylinderGeometry(r2,r,h,n),x,y+h/2,z,c),
 cylX=(b,x,y,z,r,h,c)=>{const g=new THREE.CylinderGeometry(r,r,h,36);g.rotateZ(PI/2);return add(b,g,x,y,z,c)},
 cylZ=(b,x,y,z,r,h,c)=>{const g=new THREE.CylinderGeometry(r,r,h,36);g.rotateX(PI/2);return add(b,g,x,y,z,c)},
 bar=(b,x0,y0,z0,x1,y1,z1,r,c,n=8)=>{const a=V(x0,y0,z0),d=V(x1,y1,z1).sub(a),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,n);g.applyQuaternion(qX.setFromUnitVectors(V(0,1,0),d.divideScalar(l)));return add(b,g,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,c)},
 torus=(b,x,y,z,R,r,c,ry=0,rx=0)=>add(b,new THREE.TorusGeometry(R,r,8,28),x,y,z,c,ry,rx);
const seg=(x0,z0,x1,z1)=>solids.push([toMap(x0,z0),toMap(x1,z1)]),block=(x0,z0,x1,z1)=>{seg(x0,z0,x1,z0);seg(x1,z0,x1,z1);seg(x1,z1,x0,z1);seg(x0,z1,x0,z0)};
// all printed things share one big picture
const AW=4096,AH=3072,atC=canvas(AW,AH,g=>{g.fillStyle='#888';g.fillRect(0,0,AW,AH)}),ag=atC.getContext('2d');let ax=4,ay=4,ar=0;
const FONT='Inter,Arial,sans-serif';
const pic=(w,h,px,draw)=>{const pw=Math.round(w*px),ph=Math.round(h*px);if(ax+pw+4>AW){ax=4;ay+=ar+8;ar=0}if(ay+ph+4>AH){console.warn('canteen picture sheet is full');ay=4;ax=4}ag.save();ag.beginPath();ag.rect(ax,ay,pw,ph);ag.clip();ag.translate(ax,ay);ag.scale(px,px);draw(ag,w,h);ag.restore();const r=[ax/AW,1-(ay+ph)/AH,(ax+pw)/AW,1-ay/AH];ax+=pw+8;ar=Math.max(ar,ph);return{r,w,h}};
const uvs=(g,r)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,r[0]+(r[2]-r[0])*u.getX(i),r[1]+(r[3]-r[1])*u.getY(i));return g};
const show=(b,p,x,y,z,ry=0,k=1)=>add(b,uvs(new THREE.PlaneGeometry(p.w*k,p.h*k),p.r),x,y,z,'#fff',ry),disc=(b,p,x,y,z,r,ry)=>add(b,uvs(new THREE.CircleGeometry(r,40),p.r),x,y,z,'#fff',ry);
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},txt=(g,t,x,y,s,c='#fff',al='left',wt=700,mw)=>{g.save();g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.font=`${wt} 100px ${FONT}`;g.translate(x,y);let k=s/100;if(mw){const m=g.measureText(t).width*k;if(m>mw)k*=mw/m}g.scale(k,k);g.fillText(t,0,0);g.restore()};
const pill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,h/2);g.fill()},circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
// painted food for posters and signs
const noodles=(g,x,y,r,plate='#f3efe6')=>{circ(g,x,y,r,plate);circ(g,x,y,r*.9,'#c9791c');for(let i=0;i<150;i++){const a=rnd()*7,q=Math.sqrt(rnd())*r*.72;g.strokeStyle=pick(['#f7cf5e','#f0b83c','#ffe08a','#dd9a2a']);g.lineWidth=r*.035;g.beginPath();g.arc(x+Math.cos(a)*q,y+Math.sin(a)*q,r*(.08+rnd()*.13),a,a+2.5+rnd()*2);g.stroke()}for(let i=0;i<34;i++){const a=rnd()*7,q=Math.sqrt(rnd())*r*.76;g.save();g.translate(x+Math.cos(a)*q,y+Math.sin(a)*q);g.rotate(rnd()*6);fill(g,pick(['#3f8f35','#d8432b','#5fae3c','#f08a24','#c22f22']),-r*.05,-r*.02,r*(.07+rnd()*.07),r*.045);g.restore()}};
const pizza=(g,x,y,r)=>{circ(g,x,y,r,'#b5682a');circ(g,x,y,r*.93,'#d98e3a');circ(g,x,y,r*.84,'#f2c14e');for(let i=0;i<40;i++){const a=rnd()*7,q=Math.sqrt(rnd())*r*.7;circ(g,x+Math.cos(a)*q,y+Math.sin(a)*q,r*(.04+rnd()*.07),pick(['#f7dc8c','#c8371f','#4c8f33','#2e2a26','#eeb03a']))}g.strokeStyle='rgba(120,60,20,.6)';g.lineWidth=r*.025;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x-Math.cos(k*.785)*r,y-Math.sin(k*.785)*r);g.lineTo(x+Math.cos(k*.785)*r,y+Math.sin(k*.785)*r);g.stroke()}};
const burger=(g,x,y,r)=>{g.fillStyle='#8c4a1d';g.beginPath();g.roundRect(x-r*.9,y+r*.32,r*1.8,r*.32,r*.14);g.fill();fill(g,'#4a2715',x-r*.92,y+r*.1,r*1.84,r*.24);g.fillStyle='#5fa83a';for(let k=0;k<9;k++){g.beginPath();g.arc(x-r*.86+k*r*.215,y+r*.06,r*.15,0,PI);g.fill()}fill(g,'#f3b52b',x-r*.94,y-r*.06,r*1.88,r*.1);fill(g,'#cf3322',x-r*.86,y-r*.14,r*1.72,r*.1);g.fillStyle='#c9772c';g.beginPath();g.ellipse(x,y-r*.12,r*.92,r*.62,0,PI,0);g.fill();g.fillStyle='rgba(255,225,170,.45)';g.beginPath();g.ellipse(x-r*.2,y-r*.45,r*.5,r*.14,-.12,0,7);g.fill();for(let k=0;k<16;k++){const a=rnd()*2-1;circ(g,x+a*r*.7,y-r*(.25+rnd()*.38*(1-a*a)),r*.03,'#f8e6bd')}};
const mug=(g,x,y,r)=>{g.strokeStyle='#e9e6df';g.lineWidth=r*.16;g.beginPath();g.arc(x+r*.75,y,r*.32,-1.4,1.4);g.stroke();g.fillStyle='#f3f1ec';g.beginPath();g.moveTo(x-r*.75,y-r*.6);g.lineTo(x+r*.75,y-r*.6);g.lineTo(x+r*.55,y+r*.7);g.lineTo(x-r*.55,y+r*.7);g.fill();g.fillStyle='#6b3a1b';g.beginPath();g.ellipse(x,y-r*.6,r*.7,r*.15,0,0,7);g.fill()};
const drink=(g,x,y,h,c)=>{const w=h*.15;g.fillStyle=c;g.beginPath();g.moveTo(x-w*.4,y-h/2);g.lineTo(x+w*.4,y-h/2);g.quadraticCurveTo(x+w*.4,y-h*.28,x+w,y-h*.12);g.lineTo(x+w*.92,y+h/2);g.lineTo(x-w*.92,y+h/2);g.lineTo(x-w,y-h*.12);g.quadraticCurveTo(x-w*.4,y-h*.28,x-w*.4,y-h/2);g.fill();fill(g,'#f4f1ea',x-w,y-h*.02,w*2,h*.2);fill(g,'rgba(255,255,255,.35)',x-w*.65,y-h*.1,w*.25,h*.5);fill(g,'#d8281f',x-w*.45,y-h*.55,w*.9,h*.06)};
// red or purple food poster. k even = red, odd = purple; k % 3 picks burger, noodles, pizza
const cola=(w,h,word,k)=>pic(w,h,170,g=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,k%2?'#4b1766':'#c1161c');q.addColorStop(1,k%2?'#a5145a':'#6b0a12');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<40;i++)circ(g,rnd()*w,rnd()*h,rnd()*w*.03,'rgba(255,255,255,.09)');[burger,noodles,pizza][k%3](g,w*.38,h*.62,Math.min(w,h)*.27);drink(g,w*.78,h*.55,Math.min(h*.7,w*.8),'#3a120c');txt(g,word,w*.06,h*.16,Math.min(h*.2,w*.17),'#fff','left',800,w*.6)});

// ---------- shell: glossy floor, ceiling, beams, pillars ----------
const inP=(x,z)=>ctx.inside(...toMap(x,z),DECK.p),shape=new THREE.Shape(DECK.p.map(([x,y])=>{const a=x-O[0],b=y-O[1];return new THREE.Vector2(a*AX[0]+b*AX[1],-(a*AZ[0]+b*AZ[1]))}));
const flatG=(y,down)=>{const g=new THREE.ShapeGeometry(shape);g.rotateX(-PI/2);if(down){const i=g.index,n=g.attributes.normal;for(let k=0;k<i.count;k+=3){const a=i.getX(k);i.setX(k,i.getX(k+1));i.setX(k+1,a)}for(let k=0;k<n.count;k++)n.setXYZ(k,0,-1,0)}return g.translate(0,y,0)};
add('FL',flatG(F),0,0,0,'#7d8a87');add('P',flatG(H-.02,true),0,0,0,'#f1f0ea');
const yel=(x0,z0,x1,z1,w=.12)=>{const g=new THREE.PlaneGeometry(Math.hypot(x1-x0,z1-z0),w);g.rotateX(-PI/2);add('FL',g,(x0+x1)/2,F+.004,(z0+z1)/2,'#c99a22',Math.atan2(z0-z1,x1-x0))};
yel(1,12,28.4,12);yel(28.4,12,46,13.6);yel(1.2,16.2,4.4,16.2);for(let k=0;k<3;k++)yel(12+k*3,.8,12+k*3,5.8);yel(12,5.8,18,5.8);for(let k=0;k<3;k++)yel(13,24+k*3,18.2,24+k*3);
const PIL=[[3.5,4.2],[11,4.2],[19,4.2],[28.6,4.2],[3.5,10.7],[11,10.7],[19,10.7],[28.6,11.2],[36.4,10.7],[11,24],[19,24],[3.5,31],[11,31],[18.2,31],[36.6,17.05],[44.3,17.3],[28.6,17.2]];
for(const[x,z]of PIL){rbox('P',x,0,z,.56,H,.56,'#eeece4',.03);box('P',x,F,z,.6,.12,.6,'#5d6664');block(x-.28,z-.28,x+.28,z+.28)}
const beams=(x0,x1,z,w=.38,h=.6)=>box('P',(x0+x1)/2,H-h,z,Math.abs(x1-x0),h,w,'#ebe9e1'),beamz=(x,z0,z1,w=.38,h=.55)=>box('P',x,H-h,(z0+z1)/2,w,h,z1-z0,'#e8e6de');
beams(0,59,4.2);beams(0,57,10.7);beams(0,52.5,17.2);beams(0,20,24);beams(0,20,31);for(const[x,z]of[[3.5,38.4],[11,38.5],[19,34.8],[28.6,20],[36.5,20],[44.3,20],[51,19]])beamz(x,.2,z);
// red fire pipes with small water heads
const pipe=(x0,z0,x1,z1,y=2.98)=>{bar('G',x0,y,z0,x1,y,z1,.045,'#b3261e',10);const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/3));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;bar('P',x,y,z,x,H,z,.012,'#777d80',5);if(k%2){bar('G',x,y,z,x,y+.16,z,.016,'#b3261e',6);cyl('S',x,y+.16,z,.03,.04,'#d8c27a',8)}}};
pipe(1,9.4,49,9.4);pipe(1,14.9,46.6,14.9);for(const x of[5.4,14.4,23.6,33,41])pipe(x,1,x,x>28&&x<40?19:16.4,3.05);pipe(2,26,18.5,26);

// ---------- lights: tubes and fans ----------
for(let x=3.2;x<50;x+=5.2)for(const z of[2.4,7.3,13.4,18.8,27.5,34]){if(!inP(x,z)||!inP(x+1.2,z)||x>10.9&&x<28.8&&z>17&&z<24||x>36.5&&x<45.6&&z<7.6)continue;const y=H-.42;box('P',x,y+.05,z,1.32,.05,.09,'#f2f2ef');for(const e of[-.5,.5])bar('P',x+e,y+.1,z,x+e,H,z,.008,'#9a9d9c',4);const g=new THREE.CylinderGeometry(.018,.018,1.2,8);g.rotateZ(PI/2);add('E',g,x,y+.028,z,'#ffffff')}
const FAN=[[2.6,14.6],[8.6,14.3],[15,14.2],[23.5,14.1],[31.5,16.9],[39.8,16.9],[32.4,6.2],[33,12.6],[41,12.4],[46.2,14.6],[4,27.6],[9.8,6.6],[15.5,7.6],[24,7.7]];
for(const[x,z]of FAN){bar('P',x,3.2,z,x,H,z,.014,'#e9e7e1',6);cyl('G',x,3.1,z,.11,.13,'#e9e7e1',18,.07);cyl('G',x,H-.12,z,.03,.1,'#e9e7e1',12,.07)}
const fanG=mergeGeometries([0,1,2].map(k=>{const g=new THREE.BoxGeometry(.56,.012,.13,3,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getX(i)<-.1)p.setZ(i,p.getZ(i)*.55);return g.rotateX(.16).translate(.4,0,0).rotateY(k*2.094)})),fans=new THREE.InstancedMesh(fanG,lit(new THREE.MeshStandardMaterial({color:'#d8d6cf',roughness:.5})),FAN.length);fans.frustumCulled=false;live.add(fans);

// ---------- packets, boxes and bottles (drawn many times cheaply) ----------
const KINDS=[['CHIPS','#e8b21a','#c4281f'],['MASALA','#c4281f','#ffd23c'],['WAFERS','#2f8f3a','#fff'],['CORN PUFFS','#e8701a','#fff'],['COOKIES','#5a2f8f','#ffd23c'],['NAMKEEN','#1f5fae','#ffd23c'],['NOODLES','#f2c410','#c4281f'],['NACHOS','#22262a','#f08a24'],['BISCUIT','#e9dcc0','#8a2f1c'],['CHOCO','#4a2414','#f2c410'],['NOTE BOOK','#2b6cb0','#fff'],['A4 PAPER','#f3f3ee','#1f5fae'],['COLOURS','#f0f0ea','#d1286a'],['PENS','#0f8a8a','#fff'],['FILE','#b52a5a','#fff'],['GLUE','#f4f1e4','#e8701a']];
const pkT=tex(canvas(1024,1024,g=>KINDS.forEach(([t,a,b],i)=>{const x=i%4*256,y=(i>>2)*256;g.save();g.beginPath();g.rect(x,y,256,256);g.clip();g.translate(x,y);fill(g,a,0,0,256,256);g.globalAlpha=.25;for(let k=0;k<7;k++){g.fillStyle=k%2?'#fff':'#000';g.beginPath();g.moveTo(-40+k*50,256);g.lineTo(k*50,0);g.lineTo(k*50+18,0);g.lineTo(k*50-10,256);g.fill()}g.globalAlpha=1;
  circ(g,128,164,58,i>9?'rgba(255,255,255,.35)':'#fff4d8');if(i<10)for(let k=0;k<15;k++)circ(g,92+rnd()*72,130+rnd()*66,9+rnd()*9,pick(['#e9b44a','#d9902e','#f3cc70','#b5601f']));else for(let k=0;k<6;k++)fill(g,b,88+k*14,132,7,62);
  fill(g,b,14,38,228,56);txt(g,t,128,68,40,a,'center',900,214);fill(g,'rgba(255,255,255,.55)',0,0,256,8);fill(g,'rgba(0,0,0,.25)',0,8,256,4);fill(g,'rgba(255,255,255,.55)',0,246,256,10);g.restore()})));
const goodsM=lit(new THREE.MeshStandardMaterial({map:pkT,roughness:.35,envMapIntensity:.6}),1.15,s=>{s.vertexShader='attribute vec2 off;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=off+(uv*.96+.02)*.25;')});
const bagG=(()=>{const f=new THREE.PlaneGeometry(1,1,6,8),p=f.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*2,y=p.getY(i)*2;p.setZ(i,.5*(1-Math.abs(x)**3)*Math.max(0,1-Math.abs(y)**5)+(Math.abs(y)>.9?0:Math.sin(x*9+y*5)*.03));p.setX(i,p.getX(i)*(1-.07*(1-Math.abs(y)**6)));p.setY(i,p.getY(i)+.5)}f.computeVertexNormals();return mergeGeometries([f,f.clone().rotateY(PI)])})();
const boxG=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
const botG=(()=>{const g=new THREE.LatheGeometry([[0,0],[.42,0],[.5,.04],[.5,.24],[.47,.27],[.47,.5],[.5,.53],[.5,.66],[.36,.8],[.17,.9],[.17,.94],[.2,.94],[.2,1],[0,1]].map(q=>new THREE.Vector2(...q)),12),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>.93?1.5:y>.25&&y<.52?2.1:.55;c.set([k,k,k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
const many={bag:[],box:[],bot:[]},dm=new THREE.Object3D();
const bag=(x,y,z,ry,w=.15,h=.2,k=rnd()*10|0,tilt=-.12)=>many.bag.push([x,y,z,ry,w,h,.07,k,tilt]),carton=(x,y,z,ry,w,h,d,k)=>many.box.push([x,y,z,ry,w,h,d,k,0]),bottle=(x,y,z,c,h=.23,r=.065)=>many.bot.push([x,y,z,rnd()*6,r*2,h,r*2,c,0]);
const DR=['#7a1d10','#e8701a','#d9c21c','#2f8f3a','#b9d9e8','#5a1f12','#1f5fae'];
// puff pastry: square pillow with brown top, kind 1 = bun
const puff=(x,y,z,k)=>{if(k){const g=new THREE.SphereGeometry(.05,10,6,0,PI*2,0,PI/2);g.scale(1,.8,1);add('G',g,x,y,z,'#b8662a');return}add('P',new RoundedBoxGeometry(.105,.05,.085,2,.02),x,y+.026,z,'#d9983f',rnd()*.3);box('P',x,y+.05,z,.07,.006,.055,'#b06a22',rnd()*.3)};
// paper cup, kind 1 red band, 2 white, 3 steel glass
const cup=(x,y,z,k=1,s=1)=>{cyl('P',x,y,z,.026*s,.085*s,k===1?'#f3efe6':k===2?'#f7f7f3':'#c9cdcf',12,.036*s);if(k===1)cyl('P',x,y+.03*s,z,.0305*s,.028*s,'#a5211b',12,.0335*s);cyl('P',x,y+.076*s,z,.031*s,.002,k===2?'#e9dcc4':'#5a3218',12)};

// ---------- 1. coffee kiosk ----------
const WB='#8a5230',BK='#17181a';
{const x0=5,x1=8.4,z0=18.5,z1=23.5,was={},wm={};for(const k in bk)was[k]=bk[k].length;for(const k in many)wm[k]=many[k].length;block(x0,z0+KZ,x1,z1+KZ);
 // wood shell with a black plinth, black corners and a black roof edge with spotlights
 box('G',(x0+x1)/2,F,(z0+z1)/2,x1-x0-.04,.1,z1-z0-.04,BK);box('P',(x0+x1)/2,F+.1,(z0+z1)/2,x1-x0-.1,.03,z1-z0-.1,'#8d8f8c');
 box('W',x0+.05,F+.1,(z0+z1)/2,.1,.62,z1-z0,WB);box('W',x0+.05,.85,22.72,.1,1.85,1.56,WB);box('W',x0+.05,2.5,20.3,.1,.2,3.5,WB);
 box('W',x1-.05,F+.1,(z0+z1)/2,.1,2.55,z1-z0,WB);box('W',(x0+x1)/2,F+.1,z1-.05,x1-x0,2.55,.1,WB);
 box('W',5.7,F+.1,z0+.05,1.3,2.55,.1,WB);box('W',8.22,F+.1,z0+.05,.3,2.55,.1,WB);box('W',7.2,F+.1,z0+.05,1.75,.92,.1,WB);box('W',7.2,2.5,z0+.05,1.75,.2,.1,WB);
 for(const[x,z]of[[x0,z0],[x0,z1],[x1,z0],[x1,z1]])box('G',x,F,z,.09,2.6,.09,BK);
 rbox('G',(x0+x1)/2,2.68,(z0+z1)/2,x1-x0+.5,.26,z1-z0+.5,'#141517');
 const spot=(x,z)=>{cyl('S',x,2.655,z,.05,.03,'#dfe1e0',12);const g=new THREE.CircleGeometry(.036,12);g.rotateX(PI/2);add('E',g,x,2.65,z,'#fff2d2')};for(let z=18.9;z<23.6;z+=.76)spot(x0-.13,z);for(let x=5.4;x<8.4;x+=.8)spot(x,z0-.13);
 // front glass: pastry case below, card and counter in the middle, packets on top
 for(const z of[18.6,20.25,21.92])box('G',x0+.04,.85,z,.08,1.66,.07,BK);for(const y of[.83,1.4,1.84,2.46])box('G',x0+.05,y,20.26,.1,.05,3.36,BK);box('T',x0+.02,.85,20.26,.008,1.63,3.3,'#fff');
 box('P',x0+.62,.86,20.26,.03,.54,3.3,'#e6e2d8');for(const y of[.9,1.15]){box('S',x0+.34,y,20.26,.5,.015,3.26,'#c9cdcf');for(let k=0;k<4;k++){box('S',x0+.32,y+.015,19.02+k*.82,.4,.02,.7,'#8f9698');for(let i=0;i<3;i++)for(let j=0;j<5;j++)puff(x0+.2+i*.13,y+.035,18.75+k*.82+j*.135,(i+j+k)%4===3?1:0)}}
 box('E',x0+.12,1.37,20.26,.03,.02,3.2,'#fff3d8');box('E',x0+.12,2.43,20.26,.03,.02,3.2,'#fff3d8');
 for(const y of[1.9,2.16])box('T',x0+.27,y-.012,20.26,.36,.01,3.26,'#fff');box('P',x0+.5,1.88,20.26,.02,.58,3.3,'#d7d0c2');
 for(let z=18.78;z<21.9;z+=.155)if(z<20.15||z>20.36){bag(x0+.2,1.9,z,-PI/2,.15,.2,z<20?6:rnd()*4|0);bag(x0+.33,1.9,z+.05,-PI/2,.15,.21,z<20?6:rnd()*10|0);bag(x0+.2,2.165,z,-PI/2,.15,.2,z<20.4?6:0)}
 const self=pic(.62,.36,260,(g,w,h)=>{fill(g,'#f4f1e8',0,0,w,h);fill(g,'#a32a22',0,0,w,.08);txt(g,'SELF SERVICE',w/2,.045,.055,'#fff','center');['Order at the side window','Take your cup here','Please keep the place clean'].forEach((t,i)=>txt(g,t,w/2,.15+i*.07,.038,'#33291f','center',600))});show('A',self,x0-.005,1.65,19.4,-PI/2);show('A',self,x0-.005,1.65,20.9,-PI/2,.7);
 const cv=pic(1.45,.36,220,(g,w,h)=>{fill(g,'#7a4a2d',0,0,w,h);txt(g,'It all starts with',w/2,.12,.085,'#f3e2c9','center',500);txt(g,'a hot cup',w/2,.24,.085,'#f3e2c9','center',500)});show('A',cv,x0-.006,1.12,21.08,-PI/2);
 box('P',x0-.01,.36,19.7,.02,.24,1,'#e3ded0');for(let k=0;k<7;k++)box('P',x0-.025,.385+k*.03,19.7,.012,.012,.94,'#8f897b');
 // round lit sign and the name in plain letters
 const ds=pic(.95,.95,230,(g,w)=>{circ(g,w/2,w/2,w/2,'#2a2c2f');circ(g,w/2,w/2,w*.45,'#6d7174');circ(g,w/2,w/2,w*.42,'#3c3f43');mug(g,w*.47,w*.3,w*.11);txt(g,'FRESHLY',w/2,w*.51,.1,'#f6efe0','center',800);txt(g,'BREWED',w/2,w*.63,.1,'#f6efe0','center',800);txt(g,'COFFEE',w/2,w*.75,.1,'#f0b35a','center',800)});cylX('G',x0-.05,1.98,22.72,.5,.1,BK);disc('EA',ds,x0-.108,1.98,22.72,.47,-PI/2);torus('E',x0-.1,1.98,22.72,.485,.012,'#ffd89a',PI/2);
 const nm=pic(1.42,.34,260,(g,w,h)=>{fill(g,'#101113',0,0,w,h);txt(g,'NESCAFE',w/2,h*.54,.27,'#ffffff','center',800,1.3)});rbox('G',x0-.05,1.02,22.72,.1,.38,1.5,'#101113',.015);show('EA',nm,x0-.104,1.21,22.72,-PI/2);
 const sf=pic(.62,.2,240,(g,w,h)=>{fill(g,'#e2505a',0,0,w,h);txt(g,'SELFIE SPOT',w/2,h/2,.09,'#fff','center',800)});show('A',sf,x0-.006,.72,22.72,-PI/2);
 // side: order window, kitchen behind, chalk board, round glowing noodle sign
 for(const x of[6.33,7.2,8.07])box('G',x,1.15,z0+.03,.07,1.36,.12,BK);for(const y of[1.12,1.86,2.46])box('G',7.2,y,z0+.03,1.8,.06,.12,BK);rbox('G',7.2,1.1,z0-.13,1.86,.05,.34,'#202225',.015);box('T',7.2,1.92,z0+.03,1.7,.54,.008,'#fff');box('T',6.77,1.18,z0+.03,.82,.68,.008,'#fff');
 for(const y of[2.0,2.2]){box('S',7.2,y,z0+.22,1.68,.012,.26,'#cfd3d4');for(let k=0;k<13;k++)if(k%4!==3)cup(6.45+k*.125,y+.012,z0+.2,k%3?1:2,.8)}box('E',7.2,2.42,z0+.12,1.6,.02,.03,'#eaf4ff');
 const chalk=pic(.76,1.55,260,(g,w,h)=>{fill(g,'#17191b',0,0,w,h);for(let i=0;i<60;i++)circ(g,rnd()*w,rnd()*h,.05+rnd()*.1,'rgba(255,255,255,.012)');txt(g,'MENU',w/2,.09,.1,'#f4c04e','center',800);let y=.2;for(const[a,l]of[['HOT',[['Coffee','20'],['Strong coffee','25'],['Tea','10'],['Hot chocolate','45']]],['COLD',[['Cold coffee','45'],['Iced tea','35'],['Lemon cooler','35']]],['EAT',[['Masala Maggi','40'],['Cheese Maggi','55'],['Veg puff','20'],['Paneer puff','28'],['White pasta','70'],['Red pasta','70']]]]){txt(g,a,.06,y,.062,'#f08a4a','left',800);y+=.075;for(const[n,p]of l){txt(g,n,.06,y,.05,'#ece7da','left',500);txt(g,p,w-.06,y,.05,'#ece7da','right',600);fill(g,'rgba(255,255,255,.18)',.06,y+.034,w-.12,.003);y+=.076}y+=.02}});
 rbox('G',5.72,.86,z0-.02,.84,1.63,.05,BK,.01);show('A',chalk,5.72,1.675,z0-.049,PI);
 const nd=pic(.8,.8,260,(g,w)=>{fill(g,'#f7b53c',0,0,w,w);noodles(g,w/2,w/2,w*.49,'#f8f4ea')});cylZ('G',7.25,.64,z0-.03,.37,.06,'#2a1a10');disc('EA',nd,7.25,.64,z0-.062,.345,PI);torus('E',7.25,.64,z0-.05,.372,.014,'#ffb84a');
 box('P',x1+.06,F,z0+.35,.04,2.5,.6,'#e8bf1d');
 // kitchen
 box('P',6.7,F+.1,z0+.45,3.1,.88,.5,'#cfd2d0');box('S',6.7,1.1,z0+.45,3.1,.03,.55,'#d6dadb');box('S',x1-.45,F,21.2,.6,.9,3.6,'#aeb4b6');box('S',x1-.45,1.03,21.2,.65,.03,3.7,'#dfe3e4');box('P',x1-.12,1.4,21.2,.02,1.2,3.8,'#e9ecec');
 // coffee machine
 {const x=x1-.5,z=20;rbox('G',x,1.06,z,.5,.5,.85,'#a5211b',.04);rbox('S',x,1.54,z,.5,.08,.88,'#e4e7e8');box('G',x-.2,1.12,z,.14,.2,.8,'#1a1b1d');for(const e of[-.22,.22]){cylZ('S',x-.27,1.35,z+e,.045,.09,'#d5d9da');bar('G',x-.3,1.33,z+e,x-.47,1.3,z+e,.016,'#1a1b1d');cup(x-.27,1.075,z+e)}bar('S',x-.26,1.4,z+.4,x-.32,1.14,z+.42,.01,'#e4e7e8');for(let k=0;k<8;k++)cup(x-.1+(k%2)*.12,1.62,z-.34+(k>>1)*.22,1,.9);for(const e of[-.1,0,.1])add('E',new THREE.CircleGeometry(.012,8),x-.262,1.49,z+e,'#5dff8a',-PI/2)}
 rbox('G',x1-.5,1.06,21.1,.42,.55,.34,'#22252a',.03);cyl('G',x1-.5,1.61,21.1,.1,.24,'#4b2c18',14,.14);rbox('S',x1-.5,1.06,21.9,.45,.3,.55,'#c5cbcd',.03);rbox('G',x1-.5,1.06,22.6,.45,.3,.5,'#1b1d20',.03);
 for(let k=0;k<2;k++){box('S',x1-.22,1.85+k*.34,21.3,.26,.02,3.2,'#c9cdcf');for(let i=0;i<18;i++)if(i%5)bag(x1-.24,1.87+k*.34,19.85+i*.17,-PI/2,.15,.22,6)}
 for(const z of[19.6,21])box('E',6.7,2.62,z,1.2,.02,.08,'#ffffff');
 for(const k in bk)for(const g of bk[k].slice(was[k]||0))g.translate(0,0,KZ);for(const k in many)for(const q of many[k].slice(wm[k]))q[2]+=KZ}
// seats beside the kiosk: small round tables on one black leg, coral and charcoal plastic chairs, red metal benches at the back wall
const SEATS=[],roundT=(x,z,r=.34)=>{cyl('G',x,F+.72,z,r,.025,'#ece9e2',28);cyl('G',x,F+.02,z,.035,.7,'#1b1c1e',12);cyl('G',x,F,z,.24,.025,'#1b1c1e',20,.2);block(x-.2,z-.2,x+.2,z+.2)};
const turned=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return(q,r)=>[x+c*q-s*r,z+s*q+c*r]};
const chair=(x,z,a,c='#e2505a')=>{const p=turned(x,z,a),ry=-a;rbox('G',x,F+.43,z,.42,.035,.42,c,.016,ry);for(let k=0;k<4;k++){const q=p(-.2-k*.02,0);rbox('G',q[0],F+.5+k*.1,q[1],.025,.075,.4-k*.02,c,.01,ry)}for(const e of[-.19,.19]){const a1=p(-.19,e),a2=p(-.27,e),b1=p(.18,e),b0=p(.21,e*1.1),c0=p(-.24,e*1.1);bar('G',a1[0],F+.44,a1[1],a2[0],F+.9,a2[1],.014,c,6);bar('G',b1[0],F+.44,b1[1],b0[0],F,b0[1],.014,c,6);bar('G',a1[0],F+.44,a1[1],c0[0],F,c0[1],.014,c,6)}SEATS.push([x,z,a])};
[[3.1,21.2+KZ],[3,25.3+KZ],[6.4,25.6+KZ],[4.4,20.6],[7.4,23.6]].forEach(([x,z],i)=>{roundT(x,z);[[0,.72],[2.3,.72],[4.2,.75]].forEach(([a,r],j)=>chair(x+Math.cos(a+i)*r,z+Math.sin(a+i)*r,a+i+PI,(i+j)%3===1?'#33363b':'#e2505a'))});
const bench=(x,z,l,a)=>{const p=turned(x,z,a);for(let k=0;k<5;k++){const q=p(-.16+k*.09,0);box('G',q[0],F+.42,q[1],.07,.025,l,'#a8242a',-a)}for(let k=0;k<4;k++){const q=p(-.24-k*.02,0);box('G',q[0],F+.52+k*.1,q[1],.025,.07,l,'#a8242a',-a)}for(const e of[-l/2+.15,0,l/2-.15])for(const o of[-.16,.18]){const q=p(o,e);bar('G',q[0],F,q[1],q[0],F+(o<0?.92:.43),q[1],.018,'#5d1a1c',6)}seg(...p(0,-l/2),...p(0,l/2))};
// the outer walls towards the main road, with their windows and solids, are in bld/central_below.js. The benches stand against them
bench(3.4,38.05,2.6,-PI/2);bench(7.2,38.05,2.6,-PI/2);SEATS.splice(9,0,[2.7,38.05,-PI/2],[7.6,38.05,-PI/2]);

// ---------- 2. vending machine ----------
{const x=10.42,z=17.78,h=1.98,fx=x-.42;block(10,17.25,10.85,18.3);box('G',x+.38,F,z,.06,h,1.04,'#111214');for(const e of[-.49,.49])box('G',x,F,z+e,.82,h,.06,'#111214');box('G',x,F+h-.1,z,.82,.1,1.04,'#111214');box('G',x,F,z,.82,.42,1.04,'#141518');box('G',x,F+.42,z+.38,.82,h-.5,.2,'#141518');
 const by0=F+.45,by1=F+h-.12;box('E',x+.3,by0,z-.1,.02,by1-by0,.76,'#b9d3f2');for(const y of[by0,by1-.02])box('E',fx+.02,y,z-.1,.03,.02,.78,'#e8f4ff');for(const e of[-.485,.275])box('E',fx+.02,by0,z+e,.03,by1-by0,.018,'#e8f4ff');
 for(let k=0;k<6;k++){const y=by0+.02+k*.232;box('S',x-.03,y,z-.1,.56,.014,.74,'#e3e8ea');box('P',fx+.1,y-.006,z-.1,.012,.03,.74,'#f2f2ee');for(let i=0;i<6;i++){const zz=z-.41+i*.124;box('E',fx+.09,y+.002,zz,.004,.016,.05,i%2?'#ffd23c':'#ff6b5a');for(const d of[.17,.28])k===0?bottle(fx+d,y+.014,zz,DR[(i*3)%7],.2,.033):bag(fx+d,y+.014,zz,-PI/2,.112,.17,(k*3+i*(k%2?1:3))%10);torus('S',fx+.13,y+.04,zz,.028,.0025,'#c9ced0',PI/2)}}
 box('T',fx+.004,by0,z-.1,.006,by1-by0,.76,'#fff');for(const e of[-.5,.29])box('G',fx,by0-.02,z+e,.02,by1-by0+.04,.03,'#24262a');
 box('G',fx-.005,F+.14,z-.1,.02,.2,.62,'#2a2d31');const ps=pic(.3,.08,240,(g,w,h)=>{fill(g,'#2a2d31',0,0,w,h);txt(g,'PUSH',w/2,h/2,.06,'#fff','center')});show('A',ps,fx-.018,F+.27,z-.1,-PI/2);
 const sc=pic(.16,.3,420,(g,w,h)=>{fill(g,'#123a6b',0,0,w,h);fill(g,'#2f7fd0',0,0,w,.07);txt(g,'SELECT',w/2,.035,.03,'#fff','center');for(let i=0;i<9;i++)fill(g,'#dfeeff',.02+(i%3)*.042,.09+(i/3|0)*.045,.034,.034);txt(g,'PAY BY PHONE',w/2,.26,.018,'#fff','center')});show('EA',sc,fx-.004,1.42,z+.4,-PI/2);box('G',fx-.004,.98,z+.4,.012,.12,.1,'#3a3e44');
 cyl('G',10.6,F,16.82,.25,.78,'#2057b8',20,.27);for(const y of[.25,.5])torus('G',10.6,F+y,16.82,.268,.012,'#1a4798',0,PI/2);cyl('P',10.6,F+.775,16.82,.24,.012,'#1b1d20',20);block(10.4,16.62,10.8,17.02)}

// ---------- 3. stationery and Xerox behind one shutter front ----------
{const zf=17,zb=20.6,x0=11.25,x1=18.75,W1='#eceae2';box('P',11.05,F,19.8,.16,H-F,5.7,W1);box('P',18.95,F,22.1,.16,H-F,10,W1);box('P',15,F,zb,7.9,H-F,.14,'#efe9d2');box('P',15,F,18.8,.12,H-F,3.5,'#e9e6dc');box('P',15,F+.002,18.8,7.7,.01,3.5,'#b9b6aa');
 block(10.95,zf+.1,19,zb);seg(19,17,19,27.1);
 // front: grey frame, rolled shutter, signs
 for(const x of[x0-.05,15,x1+.05])box('G',x,F,zf+.05,.14,2.55,.16,'#59646c');box('P',15,2.66,zf+.1,7.7,.34,.34,'#65717a');for(let k=0;k<6;k++)box('P',15,2.68+k*.053,zf-.075,7.6,.02,.012,'#87939b');rbox('P',15,2.3,zf+.24,7.4,.3,.26,'#7d8a93',.1);
 const s1=pic(3.7,.62,200,(g,w,h)=>{fill(g,'#5b2d82',0,0,w,h);for(let i=0;i<16;i++)circ(g,rnd()*w,rnd()*h,.05+rnd()*.12,'rgba(230,120,220,.16)');fill(g,'#e7a3dd',0,0,w,.02);fill(g,'#e7a3dd',0,h-.02,w,.02);txt(g,'SADGURUKRUPA STORES',w/2,h*.53,.27,'#ffffff','center',800,3.4)}),s2=pic(3.7,.62,200,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#1c62c9');q.addColorStop(1,'#1aa0dd');g.fillStyle=q;g.fillRect(0,0,w,h);txt(g,'TRUPTI XEROX',.15,h*.53,.25,'#ffe14a','left',900,1.65);txt(g,'Copies, prints, binding,',1.95,h*.34,.14,'#fff');txt(g,'lamination, project work',1.95,h*.66,.14,'#fff')});
 box('G',13.1,3.0,zf-.02,3.8,.66,.12,'#2c3036');box('G',16.9,3.0,zf-.02,3.8,.66,.12,'#2c3036');show('EB',s1,13.1,3.33,zf-.085,PI);show('EB',s2,16.9,3.33,zf-.085,PI);
 const bl=pic(.9,.3,220,(g,w,h)=>{fill(g,'#1f4fae',0,0,w,h);txt(g,'CALCULATORS',w/2,h/2,.12,'#fff','center',800,.82)});box('G',11.1,2.62,16.5,.06,.32,.92,'#1f4fae');show('EB',bl,11.065,2.78,16.5,-PI/2);show('EB',bl,11.135,2.78,16.5,PI/2);
 // stationery: glass counter with yellow poster front, full shelves
 box('P',13.05,F,zf+.4,3.5,.72,.6,'#efeee8');box('S',13.05,1.12,zf+.4,3.55,.03,.66,'#dfe3e4');box('T',13.05,.86,zf+.105,3.5,.26,.01,'#fff');box('P',13.05,.85,zf+.4,3.5,.012,.6,'#d9d6cb');
 const yp=pic(1.72,.7,220,(g,w,h)=>{fill(g,'#f2cf1c',0,0,w,h);for(const[c,a]of[['#d1286a',0],['#1f5fae',.35],['#2f8f3a',.7]]){g.fillStyle=c;g.beginPath();g.moveTo(1.2+a*.5,0);g.lineTo(1.4+a*.5,0);g.lineTo(w+.1,h*.5+a*.4);g.lineTo(w+.1,h*.8+a*.4);g.fill()}txt(g,'EVERY COLOUR,',.1,.2,.14,'#22262a','left',900,1.1);txt(g,'EVERY STYLE',.1,.37,.14,'#c4281f','left',900);txt(g,'Pens, books, art and drawing items',.1,.56,.06,'#22262a','left',600)});show('A',yp,12.18,.5,zf+.095,PI);show('A',yp,13.92,.5,zf+.095,PI);
 for(let i=0;i<22;i++)carton(11.45+i*.155,.865,zf+.28+(i%2)*.16,PI,.13,.1+rnd()*.08,.05,10+(i*5)%6);
 for(let k=0;k<7;k++){const y=.35+k*.36;box('P',13,y,zb-.24,3.8,.022,.36,'#cfc7b4');if(k<6)for(let x=11.3;x<14.8;){const w=.09+rnd()*.13;if(rnd()<.86)carton(x+w/2,y+.022,zb-.24-rnd()*.05,PI+(rnd()-.5)*.1,w,.16+rnd()*.15,.2,10+rnd()*6|0);x+=w+.012}}for(let k=0;k<5;k++){const y=.55+k*.42;box('P',11.36,y,18.9,.3,.022,2.8,'#cfc7b4');for(let z=17.7;z<20.2;){const w=.1+rnd()*.12;carton(11.36,y+.022,z+w/2,PI/2,w,.18+rnd()*.16,.2,10+rnd()*6|0);z+=w+.015}}
 for(const x of[11.7,14.1])for(let k=0;k<4;k++)bag(x+k*.16,1.15,zf+.22,PI,.13,.19,[9,8,4,1][k]);for(let k=0;k<3;k++){const x=12.55+k*.34;cyl('G',x,1.15,zf+.3,.045,.11,['#2563a8','#c4281f','#22262a'][k],12);for(let i=0;i<9;i++)bar('P',x+(rnd()-.5)*.04,1.2,zf+.3+(rnd()-.5)*.04,x+(rnd()-.5)*.1,1.36+rnd()*.03,zf+.3+(rnd()-.5)*.1,.0045,pick(['#c4281f','#2563a8','#22262a','#2f8f3a','#e8b21a']),5)}
 for(let k=0;k<9;k++)bag(11.55+k*.38,2.02,zf+.42,PI,.2,.27,[10,12,14,13,4,0,2,12,5][k],0);bar('S',11.3,2.29,zf+.42,14.9,2.29,zf+.42,.008,'#a9b0b3');
 // xerox: yellow counter, computers, printers, paper
 box('P',16.92,F,zf+.4,3.5,.95,.6,'#d9d6cb');rbox('P',16.92,1.08,zf+.4,3.6,.05,.74,'#5a4030',.01);
 const xc=pic(3.5,.86,220,(g,w,h)=>{fill(g,'#ecd21a',0,0,w,h);g.strokeStyle='#22262a';g.lineWidth=.02;g.strokeRect(.03,.03,w-.06,h-.06);for(const x of[.17,w-.17])'XEROX'.split('').forEach((c,i)=>txt(g,c,x,.13+i*.15,.15,'#1b1d20','center',900));txt(g,'COMPLETE PRINTING SOLUTION',w/2,.14,.14,'#a81e2c','center',900,2.7);['B/W Xerox','Colour print','Spiral binding','Lamination','Passport photo','ID card','Project report','Thesis binding','Scanning','Jumbo Xerox','Golden embossing','Soft binding','Visiting card','Bill book','T-shirt print'].forEach((t,i)=>{const x=.45+(i%3)*.92,y=.31+(i/3|0)*.095;circ(g,x,y,.014,'#a81e2c');txt(g,t,x+.04,y,.062,'#1b1d20','left',600)})});show('A',xc,16.92,.575,zf+.095,PI);
 const scr=pic(.46,.27,160,(g,w,h)=>{fill(g,'#e9eef5',0,0,w,h);fill(g,'#2b5fb0',0,0,w,.03);fill(g,'#fff',.1,.05,.2,.21);for(let k=0;k<9;k++)fill(g,'#8a93a0',.12,.07+k*.02,.1+rnd()*.06,.006)});
 for(const[x,z,ry]of[[15.75,17.5,.12],[17.35,17.52,-.1]]){cyl('G',x,1.13,z,.1,.015,'#17181a');box('G',x,1.14,z,.05,.14,.03,'#17181a',ry);rbox('G',x,1.24,z,.5,.32,.035,'#17181a',.01,ry);show('EB',scr,x+Math.sin(ry)*.02,1.4,z+Math.cos(ry)*.02,ry)}
 const printer=(x,z,s=1,c='#d9dcda')=>{rbox('P',x,F,z,.62*s,.62,.62,'#c9ccca');for(let k=0;k<3;k++)box('P',x,F+.08+k*.17,z-.315,.56*s,.14,.012,'#e6e8e6');rbox('P',x,F+.62,z,.66*s,.34,.62,c,.03);box('G',x-.02,F+.76,z-.2,.5*s,.09,.24,'#26292d');box('P',x,F+.77,z-.24,.3,.02,.22,'#fbfbf8');rbox('G',x,F+.96,z+.04,.62*s,.07,.52,'#3a3e44');box('E',x+.2*s,F+.955,z-.27,.16,.012,.07,'#6fc3ff')};printer(15.65,20.1);printer(16.55,20.1,1.05,'#cfd3d6');printer(17.45,20.1);
 box('P',18.4,F,19.6,.55,.75,1.4,'#8b6a48');for(let k=0;k<5;k++)carton(18.4,F+.75+k*.09,19.2+(k%2)*.03,0,.3,.09,.22,11);for(let k=0;k<4;k++)carton(18.4,F+.75+k*.09,19.9,.1,.3,.09,.22,11);for(let k=0;k<3;k++)box('P',18.35-k*.02,1.13,17.45,.22,.03+k*.03,.3,'#f7f7f3',.08*k);
 for(let k=0;k<2;k++){const y=1.7+k*.42;box('P',16.9,y,zb-.22,3.5,.022,.32,'#cfc7b4');for(let x=15.3;x<18.5;){const w=.07+rnd()*.2;if(rnd()<.8)carton(x+w/2,y+.022,zb-.22,PI,w,.2+rnd()*.12,.22,pick([11,14,10,11]));x+=w+.02}}
 box('E',13.1,2.7,18.8,2.4,.03,.08,'#ffffff');box('E',16.9,2.7,18.8,2.4,.03,.08,'#ffffff');
 // tall yellow price board with coloured pills
 const pb=pic(.72,1.95,220,(g,w,h)=>{fill(g,'#f3de1f',0,0,w,h);txt(g,'XEROX',w/2,.13,.17,'#a81e2c','center',900);txt(g,'price list',w/2,.27,.075,'#a81e2c','center');[['Jumbo Xerox','#1c4a9c'],['Lamination','#0f8a8a'],['Colour print','#d1286a'],['Spiral binding','#5b2d82'],['Scanning','#2f8f3a'],['Inner binding','#e8701a'],['Golden embossing','#1c62c9'],['ID card','#c4281f'],['Passport size photo','#16325c']].forEach(([t,c],i)=>{pill(g,.05,.38+i*.148,w-.1,.115,c);txt(g,t,w/2,.44+i*.148,.066,'#fff','center',700,.56)});fill(g,'#a81e2c',0,h-.15,w,.15);txt(g,'Ask at the counter',w/2,h-.075,.06,'#fff','center')});box('G',19.75,.35,16.9,.78,2.02,.04,'#4a5055');show('A',pb,19.75,1.36,16.875,PI);
 // steel table in front of the counter
 rbox('S',17.6,F+.76,15.95,1.1,.03,.55,'#c9ced0',.01);for(const a of[-.5,.5])for(const b of[-.23,.23])bar('S',17.6+a,F,15.95+b,17.6+a,F+.76,15.95+b,.014,'#6f777b',6);block(17.05,15.7,18.15,16.2)}

// ---------- 4. passage: gate frame, low partition with posters, notice boards ----------
{for(const z of[11.35,16.8])box('S',20.5,F,z,.08,2.55,.08,'#8b959b');box('S',20.5,2.5,14.1,.08,.08,5.6,'#8b959b');['HOT AND SPICY','Hungry? Come in!','COOL DRINKS'].forEach((t,i)=>{const p=i===1?pic(1.5,.62,180,(g,w,h)=>{fill(g,'#efece4',0,0,w,h);txt(g,t,w/2,.24,.15,'#a81e2c','center',800,1.35);txt(g,'CANTEEN THIS WAY',w/2,.45,.09,'#22262a','center')}):cola(1.5,.62,t,i*2+1);box('G',20.5,2.6,12.5+i*1.6,.05,.66,1.54,'#23262a');show('A',p,20.47,2.93,12.5+i*1.6,-PI/2);show('A',p,20.53,2.93,12.5+i*1.6,PI/2)});
 for(let i=0;i<5;i++){const x=21.35+i*1.44,p=cola(1.34,.92,['COOL COLA','MASALA','TASTY','COOL COLA','FRESH'][i],i*2+1);box('S',x,F+.06,11.2,1.42,1.08,.05,'#b3babd');show('A',p,x,F+.6,11.17,PI);show('A',p,x,F+.6,11.23,0);bar('S',x-.72,F,11.2,x-.72,F+1.2,11.2,.025,'#8b959b')}seg(20.6,11.2,28.4,11.2);
 box('P',24.65,F,17.1,8.1,H-F,.14,'#eceae2');seg(20.4,17.02,28.6,17.02);box('P',24.65,F,17.02,8.1,.12,.02,'#5d6664');for(let i=0;i<3;i++){const x=22+i*2.3,p=cola(1.05,1.75,['COLA','CHILL','SNACKS'][i],i*2);box('S',x,.55,17,1.15,1.86,.04,'#9aa3a8');show('A',p,x,1.48,16.975,PI)}
 // white walls that close the store room where the outer walls of bld/central_below.js do not reach
 box('P',28.62,F,18.55,.14,H-F,2.9,'#ece5d2');box('P',19.6,F,27.1,1.2,H-F,.14,'#ece5d2');seg(28.62,17,28.62,20);seg(19,27.1,20.2,27.1);
 // display boards of the architecture students
 box('P',23.8,F+.1,4.2,8.9,2.35,.1,'#f0eee8');seg(19.3,4.2,28.3,4.2);const hd=pic(2.2,.34,200,(g,w,h)=>{fill(g,'#f0eee8',0,0,w,h);txt(g,'ARCHITECTURE',w/2,h/2,.24,'#b3261e','center',800,2.1)});show('A',hd,23.8,2.25,4.255,0);show('A',hd,23.8,2.25,4.145,PI);
 const sh=[0,1,2,3].map(k=>pic(.8,.58,180,(g,w,h)=>{fill(g,'#fbfaf6',0,0,w,h);g.strokeStyle='#3a4450';g.lineWidth=.006;if(k===0){g.strokeRect(.1,.12,.6,.3);for(let i=1;i<5;i++)fill(g,'#3a4450',.1+i*.12,.12,.005,.3);for(let i=0;i<4;i++)fill(g,'#9db8c9',.13+i*.12,.18,.06,.1)}else if(k===1){for(let i=0;i<4;i++)g.strokeRect(.1+i*.09,.1+i*.05,.55-i*.12,.34-i*.06);circ(g,.6,.4,.05,'#8dbb6d')}else if(k===2){g.beginPath();g.moveTo(.1,.42);g.lineTo(.3,.14);g.lineTo(.7,.24);g.lineTo(.7,.44);g.closePath();g.stroke();fill(g,'#e6b98a',.32,.26,.14,.16);circ(g,.16,.4,.05,'#6fa04c')}else for(let i=0;i<9;i++)fill(g,pick(['#d9b58a','#9db8c9','#c97b5a','#8dbb6d']),.08+(i%3)*.22,.08+(i/3|0)*.13,.2,.11);for(let i=0;i<4;i++)fill(g,'#9aa0a6',.08,.47+i*.022,.3+rnd()*.3,.007)}));for(let r=0;r<2;r++)for(let i=0;i<9;i++){const p=sh[(i*3+r)%4],x=20.05+i*.94;show('A',p,x,.85+r*.72,4.256,0);show('A',p,x,.85+r*.72,4.144,PI)}
 // picture stand and roll banner
 const st=pic(1.7,1.8,130,(g,w,h)=>{fill(g,'#e9e4d6',0,0,w,h);fill(g,'#8a5a36',0,0,w,.16);txt(g,'STUDENT WORK',w/2,.08,.09,'#fff','center');for(let i=0;i<35;i++)fill(g,pick(['#8c9aa6','#b0a08a','#6f7d6c','#a58377','#5f6b78']),.07+(i%7)*.226,.24+(i/7|0)*.31,.19,.22)});box('S',16.6,F+.45,8.9,1.8,1.9,.05,'#b9c0c3');show('A',st,16.6,1.55,8.93,0);show('A',st,16.6,1.55,8.87,PI);for(const e of[-.86,.86]){box('S',16.6+e,F,8.9,.05,.5,.05,'#9aa3a8');box('S',16.6+e,F,8.9,.05,.04,.55,'#9aa3a8')}seg(15.7,8.9,17.5,8.9);
 const rb=pic(.75,1.8,150,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5b2d82');q.addColorStop(1,'#b5277d');g.fillStyle=q;g.fillRect(0,0,w,h);txt(g,'KEEP THE',w/2,.3,.11,'#fff','center',800);txt(g,'CANTEEN',w/2,.45,.13,'#ffd23c','center',900);txt(g,'CLEAN',w/2,.61,.15,'#fff','center',900);circ(g,w/2,1.1,.24,'#fff');fill(g,'#2f8f3a',w/2-.1,1.02,.2,.22);fill(g,'#2f8f3a',w/2-.13,.97,.26,.035);txt(g,'Use the dustbins',w/2,1.58,.07,'#fff','center',600)});show('A',rb,18.2,1.1,8.95,0);show('A',rb,18.2,1.1,8.93,PI);box('S',18.2,F,8.94,.8,.07,.2,'#b9c0c3');seg(17.9,8.94,18.5,8.94)}
// notices on pillars, facing the way people walk
const nt=[['ONLY FOR STAFF','#22262a'],['NO SMOKING','#a81e2c'],['PLEASE THROW WASTE IN THE BIN','#1f56ad'],['KEEP TRAYS ON THE COUNTER','#1f56ad']].map(([t,c])=>pic(.46,.56,230,(g,w,h)=>{fill(g,'#f6f5f0',0,0,w,h);fill(g,c,0,0,w,.12);txt(g,'NOTICE',w/2,.06,.06,'#fff','center');t.split(' ').reduce((l,q)=>{(l[l.length-1]+q).length>11?l.push(q+' '):l[l.length-1]+=q+' ';return l},['']).forEach((q,i)=>txt(g,q.trim(),w/2,.21+i*.09,.066,c,'center',800,.42))}));
[[3.5,10.7,1],[11,10.7,2],[19,10.7,3],[36.4,10.7,2],[44.3,17.3,3],[36.6,17.05,2],[28.6,11.2,1]].forEach(([x,z,k])=>show('A',nt[k],x-.288,1.75,z,-PI/2));

// ---------- 5. main hall ----------
// tall windows with blue-grey rails
const windows=(x0,x1,z,n)=>{const l=x1-x0,k=Math.round(l/1.15),m=(x0+x1)/2;box('P',m,0,z,l,.48,.18,'#ece5d2');box('S',m,3.12,z,l,.07,.08,'#6e7f8b');box('T',m,.5,z,l,2.62,.012,'#fff');for(let i=0;i<=k;i++)box('S',x0+i*l/k,.45,z,.05,2.7,.07,'#6e7f8b');box('S',m,2.42,z,l,.04,.06,'#6e7f8b');for(const y of[.72,1.05])bar('S',x0,y,z+n*.12,x1,y,z+n*.12,.024,'#7f95a5');box('P',m,3.15,z,l,H-3.2,.14,'#ece9e0');seg(x0,z,x1,z)};
windows(29,36.4,.35,1);windows(46,51.4,.35,1);
const TABLE=[],stool=(x,z,y=.47)=>{cyl('S',x,F+y-.02,z,.155,.03,'#d3d8da',20);cyl('S',x,F+y-.05,z,.13,.03,'#9aa2a5',20,.15)};
// long steel tables with stools fixed below them
const longT=(x0,x1,z)=>{const l=x1-x0,n=Math.round(l/1.9),s=l/n;block(x0,z-.42,x1,z+.42);for(let i=0;i<n;i++){const x=x0+s*(i+.5);rbox('S',x,F+.735,z,s-.03,.035,.78,'#d5dadc',.012);box('S',x,F+.7,z,s-.1,.04,.68,'#8f989b');for(const e of[-s/2+.3,s/2-.3]){for(const o of[-.24,.24])box('G',x+e,F,z+o,.045,.72,.045,'#1c1e20');box('G',x+e,F+.09,z,.045,.045,1.34,'#1c1e20');for(const o of[-1,1]){bar('G',x+e,F+.1,z+o*.62,x+e,F+.43,z+o*.62,.022,'#1c1e20');stool(x+e,z+o*.62);TABLE.push([x+e,z+o*.62,-o*PI/2])}}box('G',x,F+.09,z,s-.6,.04,.04,'#1c1e20')}};
longT(29.7,35.6,18.35);longT(37.5,43.3,18.35);longT(29.7,35.6,15.75);longT(37.5,43.3,15.75);longT(30.2,35.9,2.4);longT(30.2,35.9,5);longT(30.2,35.9,7.6);
// tall round steel standing tables
for(const[x,z]of[[31.4,10.35],[33.9,10.35]]){cyl('S',x,F+1.05,z,.36,.03,'#d8dcde',28);cyl('S',x,F+.02,z,.03,1.03,'#8f989b',12);cyl('S',x,F,z,.25,.03,'#8f989b',20,.22);block(x-.22,z-.22,x+.22,z+.22)}
// red metal chairs standing about
for(const[x,z,a]of[[43.95,18.9,PI],[29.1,15.2,.3],[36.4,2.3,PI],[36.4,5.4,PI-.4],[29.4,7.9,.2]]){const c='#b8231f',p=turned(x,z,a);rbox('G',x,F+.44,z,.38,.02,.38,c,.008,-a);for(const e of[-.17,.17]){const b=p(-.17,e),t=p(-.25,e),l=p(-.22,e*1.15),r=p(.17,e),s=p(.21,e*1.15);bar('G',b[0],F+.44,b[1],t[0],F+.86,t[1],.012,c,6);bar('G',b[0],F+.44,b[1],l[0],F,l[1],.012,c,6);bar('G',r[0],F+.44,r[1],s[0],F,s[1],.012,c,6)}const t=p(-.25,0),m=p(-.215,0);rbox('G',t[0],F+.8,t[1],.025,.07,.37,c,.01,-a);box('G',m[0],F+.46,m[1],.012,.36,.13,c,-a)}
// staff block with menu wall, red poster wall, crates and bins
{const x0=37,x1=45.4,z0=2.5,z1=7.5;block(x0,z0,x1,z1);box('P',(x0+x1)/2,F,(z0+z1)/2,x1-x0,H-F,z1-z0,'#eeebe2');box('P',(x0+x1)/2,F,(z0+z1)/2,x1-x0+.03,.12,z1-z0+.03,'#5d6664');
 box('G',37.75,F,z1+.02,.98,2.2,.06,'#3a241a');box('G',37.75,F,z1+.045,.84,2.1,.03,'#4d3022');cylZ('S',38.06,1.1,z1+.09,.025,.06,'#d8dcde');show('A',nt[0],37.75,1.72,z1+.064,0,.9);
 const mw=pic(6.7,2,185,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#1b1a24');q.addColorStop(1,'#101116');g.fillStyle=q;g.fillRect(0,0,w,h);
  const col=(x,y,t,l)=>{g.fillStyle='#d8432b';g.beginPath();g.roundRect(x,y-.06,1.12,.12,.02);g.fill();txt(g,t,x+.05,y,.082,'#fff','left',800,1);l.forEach(([n,p],i)=>{txt(g,n,x+.02,y+.13+i*.088,.062,'#f0ece2','left',500,.84);txt(g,p+'/-',x+1.1,y+.13+i*.088,.062,'#f4c04e','right',600)})};
  col(.12,.14,'SANDWICH',[['Veg sandwich',35],['Cheese sandwich',45],['Grilled sandwich',50],['Schezwan sandwich',55],['Club sandwich',70]]);col(.12,.86,'TOAST',[['Butter toast',20],['Cheese toast',40],['Masala toast',35]]);col(1.42,.14,'BURGER',[['Aloo tikki burger',40],['Veg burger',60],['Cheese burger',70],['Paneer burger',85],['Schezwan burger',65]]);col(1.42,.86,'PIZZA',[['Plain cheese pizza',90],['Veg cheese pizza',110],['Corn pizza',115],['Paneer pizza',130],['Special pizza',150]]);
  col(2.72,.14,'MAGGI',[['Plain Maggi',30],['Masala Maggi',40],['Veg Maggi',45],['Cheese Maggi',55],['Schezwan Maggi',50]]);col(2.72,.86,'PASTA',[['White pasta',70],['Red pasta',70],['Pink pasta',80]]);col(4.02,.14,'HOT PRODUCT',[['Vada pav',15],['Samosa',15],['Veg puff',20],['French fries',60],['Tea',10],['Coffee',20]]);col(4.02,.95,'SOUTH',[['Idli',35],['Medu vada',40],['Masala dosa',60]]);col(5.32,.14,'CREME MASTANI',[['Mango mastani',80],['Pista mastani',85],['Rose mastani',80],['Mango shake',50]]);col(5.32,.8,"CHOCO CREME'S",[['Choco creme',70],['Choco brownie',85],['Cookie creme',80]]);
  burger(g,.5,1.7,.24);burger(g,1.0,1.78,.16);pizza(g,2,1.76,.2);noodles(g,3.25,1.62,.3);pizza(g,4.5,1.76,.2);drink(g,5.6,1.62,.6,'#e8a02a');drink(g,5.95,1.62,.6,'#5a2a18');drink(g,6.3,1.62,.6,'#d1567a')});
 box('G',41.85,.98,z1+.02,6.8,2.1,.05,'#0f1012');show('EB',mw,41.85,2.03,z1+.05,0);for(let k=0;k<5;k++)box('P',41.85,3.2+k*.09,z1+.03,5,.02,.05,'#a9aca6');
 // cola posters, crates, bins
 [['COLA',0],['TASTY',1],['COOL COLA',2],['MASALA',7],['CHILL',4]].forEach(([t,k],i)=>{const p=cola(1.3,i<2?1.25:.85,t,k);if(i<2){box('S',x0-.02,1.72,3.6+i*1.9,.04,1.33,1.38,'#7d868a');show('A',p,x0-.045,2.385,3.6+i*1.9,-PI/2)}else{box('S',x0-.02,.78,3.4+(i-2)*1.45,.04,.92,1.36,'#7d868a');show('A',p,x0-.045,1.24,3.4+(i-2)*1.45,-PI/2)}});
 for(let i=0;i<3;i++){const n=i===1?4:3;for(let j=0;j<n;j++){const x=38.2+i*.5,y=F+j*.27,z=2.15;box('G',x,y,z,.44,.03,.32,'#a81e1e');for(const e of[-.155,.155]){box('G',x,y,z+e,.44,.08,.015,'#c4281f');box('G',x,y+.17,z+e,.44,.08,.015,'#c4281f')}for(const e of[-.215,.215])box('G',x+e,y,z,.015,.25,.32,'#c4281f');if(j===n-1)for(let a=0;a<4;a++)for(let b=0;b<3;b++)bottle(x-.15+a*.1,y+.03,z-.1+b*.1,'#6b1a10',.24,.035)}}block(37.9,1.95,39.5,2.4);
 for(const[x,z,c]of[[36.55,8.7,'#1d7a52'],[37.15,8.75,'#e8b21a'],[28.9,9.9,'#2057b8'],[12.1,10.7,'#1d7a52'],[4,27.9,'#2057b8']]){cyl('G',x,F,z,.2,.68,c,20,.25);torus('G',x,F+.68,z,.25,.018,c,0,PI/2);cyl('P',x,F+.675,z,.235,.008,'#1b1d20',20);torus('P',x,F+.65,z,.262,.012,'#5fae5a',0,PI/2)}block(36.35,8.5,37.35,8.95)}
// steel drinking water cooler
{const x=29,z=1.35;rbox('S',x-.05,F,z,.5,1.25,.9,'#cdd3d5',.03);box('S',x+.22,F+.62,z,.06,.04,.8,'#aeb6b9');box('G',x+.205,F+.95,z,.01,.16,.7,'#2f3a40');for(const e of[-.22,.22]){bar('S',x+.2,F+.84,z+e,x+.3,F+.84,z+e,.012,'#e8ecee');bar('S',x+.3,F+.84,z+e,x+.3,F+.78,z+e,.012,'#e8ecee')}show('A',pic(.6,.13,200,(g,w,h)=>{fill(g,'#2f3a40',0,0,w,h);txt(g,'DRINKING WATER',w/2,h/2,.06,'#fff','center')}),x+.212,F+1.03,z,PI/2);block(28.7,.9,29.3,1.8)}
// food counter
{const xf=47.3,z0=9.2,z1=18;block(xf,z0,50.3,z1);box('P',50.32,F,14.5,.16,H-F,11.2,'#ebe8de');seg(50.3,9,50.3,20);box('P',49.2,F,9.06,2.2,H-F,.12,'#7c868c');for(let k=0;k<24;k++)box('P',49.2,.3+k*.12,8.985,2.1,.02,.02,'#98a2a8');
 for(const[a,b]of[[9.25,10.9],[11.9,15.6]]){const l=b-a,m=(a+b)/2;box('G',xf+.38,F,m,.7,.9,l,'#141517');box('S',xf+.36,1.03,m,.82,.04,l+.04,'#d3d7d8');box('G',xf+.36,1.07,m,.8,.012,l,'#2a2d30');show('A',pic(l,.86,90,(g,w,h)=>{fill(g,'#121315',0,0,w,h);g.fillStyle='#f3f3ef';for(let k=0;k<4;k++)g.fillRect(0,.12+k*.2,w,.06);g.fillStyle='#121315';g.beginPath();g.moveTo(w-1.05,h);g.lineTo(w-.5,0);g.lineTo(w,0);g.lineTo(w,h);g.fill();g.strokeStyle='#f3f3ef';g.lineWidth=.07;g.beginPath();g.moveTo(w-1.0,h);g.lineTo(w-.46,0);g.stroke()}),xf+.024,.6,m,-PI/2)}
 // pastry case between the two parts
 {const x=xf+.34,z=11.4;box('G',x,F,z,.8,.55,.96,'#1f3f9c');show('A',pic(.92,.5,150,(g,w,h)=>{fill(g,'#1f3f9c',0,0,w,h);burger(g,.24,.27,.17);txt(g,'FRESH SNACKS',.45,.25,.075,'#fff','left',800,.44)}),x-.405,.42,z,-PI/2);for(const y of[.72,.98,1.24]){box('S',x,y,z,.7,.014,.9,'#cfd4d6');for(let i=0;i<4;i++)for(let j=0;j<6;j++)puff(x-.24+i*.15,y+.014,z-.36+j*.145,(i+(y*10|0))%3===1?1:0)}box('T',x-.38,.68,z,.01,.85,.94,'#fff');for(const e of[-.47,.47]){box('T',x,.68,z+e,.76,.85,.01,'#fff');box('G',x-.38,.68,z+e,.03,.88,.03,'#c9ced0')}box('S',x,1.53,z,.82,.05,.98,'#c9ced0');box('E',x-.2,1.51,z,.03,.015,.86,'#fff6df')}
 // red ice cream freezers on the right
 {for(const[x,z,l,d]of[[xf+.38,16.75,.75,1.9],[46.1,19.25,2.1,.72]]){rbox('G',x,F+.06,z,l,.78,d,'#c4181f',.04);box('G',x,F,z,l-.1,.07,d-.1,'#1b1d20');rbox('G',x,F+.82,z,l+.02,.07,d+.02,'#eceae4');box('G',x,F+.885,z,l-.12,.006,d-.12,'#cfe6ee')}const p=pic(1.7,.6,160,(g,w,h)=>{fill(g,'#c4181f',0,0,w,h);txt(g,'ICE CREAM',.08,.18,.2,'#fff','left',900,1.1);txt(g,'cones, cups, bars',.08,.38,.09,'#ffe6b0','left',600);g.fillStyle='#d99a4a';g.beginPath();g.moveTo(1.3,.3);g.lineTo(1.54,.3);g.lineTo(1.42,.57);g.fill();circ(g,1.42,.22,.13,'#f7d3dd');circ(g,1.35,.26,.09,'#fff4e0')});show('A',p,xf-.006,.62,16.75,-PI/2);show('A',p,46.1,.62,18.885,PI);block(45,18.85,47.2,19.65)}
 // things on the counter
 for(let k=0;k<3;k++){const z=12.25+k*.2;cyl('G',xf+.3,1.085,z,.055,.2,'#e9c46a',14);cyl('G',xf+.3,1.285,z,.058,.03,'#c4281f',14);cyl('G',xf+.3,1.12,z,.0555,.05,'#8a4a22',14)}
 rbox('G',xf+.5,1.085,13.25,.36,.14,.4,'#2a2d31');rbox('G',xf+.58,1.22,13.25,.05,.24,.34,'#17181a',.01);box('E',xf+.608,1.25,13.25,.006,.17,.28,'#7fb4e0');
 for(let k=0;k<4;k++)rbox('S',xf+.35,1.085+k*.014,14.1,.34,.012,.46,'#c9ced0',.005);for(let k=0;k<6;k++)cup(xf+.25+(k%2)*.1,1.085,14.7+(k>>1)*.11,3,1.1);for(let k=0;k<4;k++)bag(xf+.18,1.085,15.05+k*.14,-PI/2,.13,.18,[0,3,5,7][k]);
 // fridges: red on the left, white on the right
 for(const[x,z,c,t,ink]of[[49.7,9.75,'#b8161c','COLA','#fff'],[49.7,16.6,'#e9ebe9','COLD DRINKS','#1f56ad'],[49.7,17.4,'#e9ebe9','JUICE','#d8701a']]){for(const e of[-.36,.36])box('G',x,F,z+e,.62,2,.04,c);box('G',x+.29,F,z,.04,2,.74,c);box('G',x,F,z,.62,.16,.74,c);box('G',x,F+1.72,z,.62,.28,.76,c);show('EB',pic(.72,.25,200,(g,w,h)=>{fill(g,c,0,0,w,h);txt(g,t,w/2,h/2,.15,ink,'center',900,.62)}),x-.313,F+1.86,z,-PI/2);box('E',x+.26,F+.18,z,.01,1.52,.68,'#cfe0ea');for(let k=0;k<5;k++){const y=F+.2+k*.3;box('S',x,y,z,.5,.012,.68,'#dfe4e6');for(let i=0;i<7;i++)for(let j=0;j<2;j++)bottle(x-.17+j*.14,y+.012,z-.285+i*.095,DR[(k*2+(i>>1))%7],.24,.036)}box('T',x-.3,F+.17,z,.01,1.55,.68,'#fff');box('S',x-.32,F+.7,z-.3,.02,.4,.02,'#dfe4e6')}
 // back counter: gas stove, pans, tea pot, shelves
 box('S',49.85,F,13.2,.7,.88,5.6,'#a7aeb1');box('S',49.85,1.01,13.2,.74,.035,5.7,'#d8dcde');for(let k=0;k<3;k++){cyl('G',49.85,1.045,11.4+k*.7,.13,.035,'#1b1d20',16);cyl('S',49.85,1.08,11.4+k*.7,.15+k*.02,k===1?.2:.07,k===1?'#c9ced0':'#3a3d40',22,.17+k*.02)}bar('G',49.7,1.13,11.4,49.35,1.18,11.25,.012,'#17181a');
 rbox('S',49.85,1.045,14.2,.5,.32,.6,'#c5cbcd');cyl('S',49.8,1.045,15.2,.17,.42,'#d8dcde',22);bar('S',49.62,1.16,15.2,49.52,1.13,15.2,.015,'#d8dcde');
 for(let k=0;k<2;k++){box('S',50.05,1.72+k*.32,13.6,.3,.02,3.6,'#c9ced0');for(let z=11.9;z<15.3;z+=.19)if(rnd()<.85)k?bag(50.02,1.74+k*.32,z,-PI/2,.16,.22):carton(50.02,1.74,z,-PI/2,.16,.2,.18,pick([8,9,6,4,0]))}
 for(let i=0;i<6;i++){const p=cola(1.35,.72,['BURGER','PASTA','PIZZA','MAGGI','PIZZA','BURGER'][i],[0,1,2,7,8,3][i]);box('G',50.2,2.42,10.4+i*1.42,.03,.78,1.4,'#1b1d20');show('EB',p,50.18,2.81,10.4+i*1.42,-PI/2)}
 box('E',48.6,3.3,13.4,.08,.04,6.4,'#ffffff');box('P',48.6,3.34,13.4,.14,.05,6.5,'#f2f2ef')}
// white sofas near the porch end
for(let k=0;k<3;k++){const z=10.4+k*1.9;rbox('P',51.2,F+.08,z,.8,.36,1.7,'#e9e7e0',.06);rbox('P',50.82,F+.3,z,.22,.6,1.7,'#e3e1d9',.08);for(const e of[-.8,.8])rbox('P',51.2,F+.2,z+e,.78,.42,.16,'#dedcd3',.06)}block(50.6,9.5,51.6,15.1);
// plants in red pots
for(const[x,z]of[[1.1,1],[1.3,27.5],[52.2,16.2],[52,.9]]){cyl('G',x,F,z,.17,.4,'#b5432a',18,.24);cyl('P',x,F+.385,z,.21,.02,'#4a3524',18);for(let k=0;k<22;k++){const a=k*2.4,r=.04+(k%5)*.028,g=new THREE.PlaneGeometry(.12,.55,1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.275;p.setXYZ(i,p.getX(i)*(y>.5?.1:1),y,y*y*.9)}g.computeVertexNormals();add('L',g,x+Math.sin(a)*r,F+.38+(k%4)*.06,z+Math.cos(a)*r,pick(['#3f7a33','#568f3e','#2f6529']),a)}block(x-.2,z-.2,x+.2,z+.2)}

// ---------- people ----------
const U1='#a9bfe0',NV='#1b2340',still=[],WALK=[],per=(k,x,z,a,o)=>{const q=toMap(x,z);return{k,x:q[0],y:q[1],h:F-.005,f:heading(Math.cos(a),Math.sin(a)),shirt:U1,shorts:NV,tone:.45+rnd()*.4,t:rnd()*9,...o}};
const S=(k,x,z,a,job,o)=>still.push(per(k,x,z,a,{job,ph:rnd()*20,...o}));
S(3,7.35,19.45+KZ,-PI/2,'serve',{shirt:'#7a2a22',shorts:'#26282c'});S(4,7.1,20.35+KZ,0,'machine',{shirt:'#7a2a22',shorts:'#26282c'});
S(4,13.2,18.35,-PI/2,'desk',{shirt:'#8fb4d6',shorts:'#2f333a'});S(3,16.55,18.3,-PI/2,'type',{shirt:'#d8d2c4',shorts:'#34383f'});S(3,16.6,19.35,PI/2,'paper',{shirt:'#4f6b57',shorts:'#2b2e33'});
S(4,12.9,16.45,PI/2,'buy',{shirt:'#e9e6de',shorts:'#22262c'});S(6,16.2,16.5,PI/2,'wait');S(4,9.25,17.72,0,'vend');
S(3,48.55,12.85,PI,'serve',{shirt:'#202226',shorts:'#202226'});S(4,49.1,14.1,0,'cook',{shirt:'#b02a22',shorts:'#24262a'});
const sitAt=(q,job,k)=>S(k,q[0]-Math.cos(q[2])*.02,q[1]-Math.sin(q[2])*.02,q[2],job,{seat:q,h:F-.02}),near=(x,z)=>TABLE.reduce((a,b)=>Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b);
[[30.6,15.1,'eat',4],[31.8,15.1,'chat',3],[31.8,16.4,'eat',6],[38.4,17.7,'chat',6],[38.4,19,'eat',4],[39.6,17.7,'eat',3],[42.4,16.4,'phone',4],[42.4,15.1,'eat',6],[32.4,4.4,'chat',4],[32.4,5.6,'eat',3],[33.6,4.4,'eat',4],[34.5,18.95,'phone',3],[31.1,7,'eat',6]].forEach(([x,z,j,k])=>{const q=near(x,z);if(!q.used){q.used=1;sitAt(q,j,k)}});
for(const[i,j,k]of[[0,'chat',4],[1,'sip',3],[4,'phone',4],[6,'sip',6],[7,'chat',4],[9,'phone',4],[10,'chat',3]])sitAt(SEATS[i],j,k);
// moving students: outside -> queue -> take cup or tray -> stand and eat -> out
const mover=(k,line,i)=>{const n=WALK.length,x=11.4+n*.85,z=-3.6-(n%2)*1.2;WALK.push(per(k,x,z,PI/2,{line,i,home:[x,z],clip:'idle',clip2:'walk',v:0,way:[],px:x,pz:z,a:n%2?-.8:.9,st:'gone',wait:1+i*7,carry:0}))};
mover(4,'coffee',0);mover(6,'coffee',1);mover(3,'coffee',2);mover(4,'food',0);mover(3,'food',1);mover(6,'food',2);
const Q={coffee:[[7.2,4.55],[8.05,4],[8.9,3.45]],food:[[46.7,12.8],[45.7,12.85],[44.7,12.9]]},FACE={coffee:PI/2,food:0},HOLD={coffee:[null,null,null],food:[null,null,null]};
dress(still.filter(p=>!/serve|machine|cook|desk|type|paper/.test(p.job)),'canteen');dress(WALK,'canteen');const statS=new Squad(ctx.PP,still,{shadow:false}),walkS=new Squad(ctx.PP,WALK,{shadow:false}),ST=statS.a,WK=walkS.a;all.add(statS.g,walkS.g);

// plates, cups and trays that people use
const mk=l=>mergeGeometries(l.map(([g,c,x=0,y=0,z=0])=>paint(index(g).translate(x,y,z),c))),C3=(r,r2,h,n=16)=>new THREE.CylinderGeometry(r2,r,h,n);
const curls=(R,c)=>Array.from({length:22},(_,i)=>{const a=i*2.4,q=R*Math.sqrt(i/22);return[new THREE.TorusGeometry(R*.3,R*.055,5,12,4.4).rotateX(PI/2+(i%3-1)*.4).rotateY(a),c[i%c.length],Math.cos(a)*q,.022+R*.1*(1-i/22)+(i%3)*.004,Math.sin(a)*q]});
const G_={cup:()=>mk([[C3(.026,.036,.085),'#f3efe6',0,.0425],[C3(.0305,.034,.03),'#a5211b',0,.045],[C3(.032,.032,.002),'#5a3218',0,.085]]),
 plate:()=>mk([[C3(.07,.11,.02,24),'#f4f4f0',0,.01],...curls(.085,['#f2c14e','#e6a93a','#f7d57c']),...[0,1,2,3,4,5,6].map(k=>[new THREE.BoxGeometry(.018,.008,.01),['#3f8f35','#d8432b','#f08a24'][k%3],Math.cos(k*2.1)*.045,.042,Math.sin(k*2.1)*.045])]),
 tray:()=>mk([[new RoundedBoxGeometry(.42,.014,.3,2,.006),'#b0482a',0,.007],[C3(.07,.105,.02,22),'#f4f4f0',-.07,.024],...curls(.075,['#f2c14e','#e6a93a']).map(q=>[q[0],q[1],q[2]-.07,q[3]+.014,q[4]]),[C3(.028,.034,.1),'#c9ced0',.13,.064,.05]])};
const itemM=std({roughness:.5}),cups=new THREE.InstancedMesh(G_.cup(),itemM,WK.length+8),trays=new THREE.InstancedMesh(G_.tray(),itemM,WK.length),plates=new THREE.InstancedMesh(G_.plate(),itemM,16),zero=new THREE.Matrix4().makeScale(0,0,0);
for(const m of[cups,trays,plates]){m.frustumCulled=false;for(let i=0;i<m.count;i++)m.setMatrixAt(i,zero);all.add(m)}
const world=(x,y,z,out=V())=>{const q=toMap(x,z);return out.set(q[0],y,-q[1])};
{let n=0;for(const p of ST)if(p.job==='eat'&&n<16){const[x,z,a]=p.seat,w=world(x+Math.cos(a)*.42,F+.772,z+Math.sin(a)*.42);plates.setMatrixAt(n++,mX.makeTranslation(w.x,w.y,w.z))}}

// ---------- steam ----------
const STEAM=[[7.62,1.2,20.2+KZ],[7.62,1.2,19.8+KZ],[49.85,1.3,12.1],[49.85,1.2,11.4],[49.8,1.5,15.2]],stN=STEAM.length*7,stG=new THREE.BufferGeometry(),stP=[],stS=[];for(let i=0;i<stN;i++){stP.push(...STEAM[i/7|0]);stS.push((i%7)/7+rnd()*.05)}stG.setAttribute('position',new THREE.Float32BufferAttribute(stP,3));stG.setAttribute('ph',new THREE.Float32BufferAttribute(stS,1));
const stU={t:{value:0},k:{value:600},b:{value:.8}},steam=new THREE.Points(stG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:stU,vertexShader:'#include <common>\nattribute float ph;uniform float t,k;varying float a;void main(){float q=fract(ph+t*.33);vec3 p=position+vec3(sin(q*5.+ph*20.)*.03*q,q*.42,cos(q*4.+ph*11.)*.03*q);a=sin(q*3.14)*.16;vec4 m=modelMatrix*vec4(p,1.);/* the ground lifts it like the cups */m.y+=landRise(m.xyz);m=viewMatrix*m;gl_PointSize=k*(.05+q*.13)/max(.3,-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float b;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(b),a*smoothstep(1.,.1,d));}'}));steam.frustumCulled=false;live.add(steam);

// ---------- put the meshes together ----------
const atT=tex(atC);mat.A=std({map:atT,roughness:.6,envMapIntensity:.5},1.1);mat.EA=new THREE.MeshBasicMaterial({map:atT,vertexColors:true});mat.EB=std({map:atT,roughness:.5,envMapIntensity:.4},2.1);
// floor with a soft mirror picture of the canteen
const RT=new THREE.WebGLRenderTarget(640,400,{type:THREE.HalfFloatType}),rU={tR:{value:RT.texture},mR:{value:new THREE.Matrix4()},kR:{value:0}};
mat.FL=std({roughness:.34,envMapIntensity:.35},1,s=>{Object.assign(s.uniforms,rU);s.vertexShader='uniform mat4 mR;varying vec4 vR;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvR=mR*modelMatrix*vec4(transformed,1.);');
 s.fragmentShader='uniform sampler2D tR;uniform float kR;varying vec4 vR;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`if(kR>0.){vec2 c=vR.xy/vR.w;vec3 r=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i)*.3-float(j*j)*.18);r+=min(texture2D(tR,c+vec2(float(i)*.0022,float(j)*.0048)).rgb,vec3(4.))*g;w+=g;}r/=w;float fr=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight=mix(outgoingLight,r,kR*(.1+.62*fr*fr*fr));}
#include <opaque_fragment>`)});
let floor;for(const[k,l]of Object.entries(bk)){const m=new THREE.Mesh(mergeGeometries(l),mat[k]);m.castShadow=/^[PGL]$/.test(k);/* steel and wood furniture stands under the roof, where the sun makes no shadow */m.receiveShadow=!/^(E|EA)$/.test(k);if(k==='T')m.renderOrder=3;base.add(m);if(k==='FL')floor=m;for(const g of l)g.dispose()}
// Only the packets and bottles within 45 m are sent to the graphics card, and with a simple shape when even the closest one is more than 16 m away
const goods=[],some=(q,simple)=>{const n=q.count,full=q.geometry,off=full.attributes.off,A=q.instanceMatrix.array.slice(),B=off?.array.slice(),C=q.instanceColor?.array.slice();let x0=1e9,z0=0;return(x,z,h)=>{if(Math.hypot(x-x0,z-z0)<2)return;x0=x;z0=z;let k=0,min=1e9;for(let i=0;i<n;i++){const d=Math.hypot(A[i*16+12]-x,A[i*16+14]-z);if(d>47)continue;min=Math.min(min,d);q.instanceMatrix.array.set(A.subarray(i*16,i*16+16),k*16);if(B)off.array.set(B.subarray(i*2,i*2+2),k*2);if(C)q.instanceColor.array.set(C.subarray(i*3,i*3+3),k*3);k++}
  q.count=k;q.visible=k>0;q.geometry=simple&&min>16?simple:full;q.instanceMatrix.needsUpdate=true;if(B)off.needsUpdate=true;if(C)q.instanceColor.needsUpdate=true}};
for(const[k,g,m]of[['bag',bagG,goodsM],['box',boxG,goodsM],['bot',botG,std({roughness:.12},1.2)]]){const l=many[k],q=new THREE.InstancedMesh(g.clone(),m,l.length),o=new Float32Array(l.length*2);l.forEach(([x,y,z,ry,w,h,d,c,t],i)=>{dm.position.set(x,y,z);dm.rotation.set(t,ry,0,'YXZ');dm.scale.set(w,h,d);dm.updateMatrix();q.setMatrixAt(i,dm.matrix);if(k==='bot')q.setColorAt(i,cN.set(c));else{o[i*2]=(c%4)*.25;o[i*2+1]=.75-(c>>2)*.25}});if(k!=='bot')q.geometry.setAttribute('off',new THREE.InstancedBufferAttribute(o,2));q.receiveShadow=true;q.computeBoundingSphere();live.add(q);goods.push(some(q,k==='box'?null:fewer(q.geometry,.24)))}
// two real lamps that move to the closest bright places at evening and night
const LP=[[6,2.5,3.6],[6,2.7,18],[15,2.7,15.4],[24,2.9,14],[33,2.9,13],[41,2.9,12.5],[46,2.9,14]].map(p=>{const q=world(...p);q.y+=rise(q.x,-q.z);return q}),lamps=ctx.canLamps||[0,1].map(()=>{const l=new THREE.PointLight('#fff1dc',0,13,1.5);scene.add(l);return l});
// layer 1 = seen in the floor mirror
const vc=new THREE.PerspectiveCamera(),mark=()=>{for(const g of[base,live,all])g.traverse(o=>o.layers.enable(1));scene.traverse(o=>{if(o.isLight)o.layers.enable(1)})};vc.layers.set(1);
const p0=V(),d0=V(),u0=V(),col0=new THREE.Color(),SKY=['#cfdde6','#c08a5c','#0a0d16','#8d989f'].map(c=>new THREE.Color(c)),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
const mirror=()=>{const R=ctx.R,c=ctx.cam;c.updateMatrixWorld();p0.setFromMatrixPosition(c.matrixWorld);if(p0.y<F+.1||p0.y>H+1||!ctx.inside(p0.x,-p0.z,DECK.p)){rU.kR.value=0;return}
 c.getWorldDirection(d0);u0.set(0,1,0).transformDirection(c.matrixWorld);{const r=rise(p0.x,-p0.z),y=2*F-p0.y+r;/* the floor is lifted by the ground, see land.js */vc.position.set(p0.x,y,p0.z);vc.up.set(u0.x,-u0.y,u0.z);vc.lookAt(p0.x+d0.x,y-d0.y,p0.z+d0.z)}vc.projectionMatrix.copy(c.projectionMatrix);vc.projectionMatrixInverse.copy(c.projectionMatrixInverse);vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();rU.mR.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
 const o=R.getRenderTarget(),sh=R.shadowMap.autoUpdate,a=R.getClearAlpha();R.getClearColor(col0);R.shadowMap.autoUpdate=false;floor.visible=false;R.setRenderTarget(RT);R.setClearColor(SKY[ctx.time()],1);R.clear();R.render(scene,vc);R.setRenderTarget(o);R.setClearColor(col0,a);R.shadowMap.autoUpdate=sh;floor.visible=true;rU.kR.value=1};

// ---------- movement of people ----------
const f3=V(),hm=new THREE.Matrix4(),T=(a,s,x,y,z,w)=>{const t=a['_'+s]||={p:V(),w:0};if(w>0||t.w<.02)local(a,x,y,z,t.p);t.w+=(w-t.w)*.25;a[s]=t.w>.01?t:null};
const wave=(t,every,on)=>{const q=((t%every)+every)%every;return q<on?ease(Math.min(q,on-q)/.45):0}; // rises to 1 and falls again within `on` seconds, once every `every` seconds
const act=(a,t)=>{const q=t+a.ph,j=a.job;a.look=Math.sin(q*.31)*.12;a.pitch=.06;a.lean=0;a.twist=0;
 if(a.seat){a.clip='sit';a.rate=.8;const e=wave(q,j==='sip'?9:5.2+a.i%3*.8,j==='sip'?2.6:1.5);
  if(j==='eat'){a.pitch=.34-.2*e;a.look*=.6;a.lean=.1;T(a,'R',-.13+.09*e,.86+.36*e,.36-.12*e,1);T(a,'L',.17,.83,.34,1)}
  else if(j==='sip'){a.pitch=.08-.12*e;T(a,'R',-.12+.07*e,.84+.33*e,.36-.12*e,1);T(a,'L',.16,.81,.3,1)}
  else if(j==='phone'){a.pitch=.42;T(a,'R',-.09,.92+Math.sin(q*3)*.004,.32,1);T(a,'L',.07,.89,.3,1)}
  else{const g=wave(q,4.3,2.4);a.look=Math.sin(q*.5)*.45;a.pitch=.02+Math.sin(q*2.6)*.03;T(a,'R',-.2+.02*Math.sin(q*3.1),.84+.2*g+.03*Math.sin(q*4.4)*g,.32+.06*g,1);T(a,'L',.18,.82,.3,1)}}
 else{a.clip='idle';const e=wave(q,6.4,2.6);
  if(j==='serve'){a.pitch=.18-.12*e;T(a,'R',-.16-.06*Math.sin(q*1.7)*(1-e),1.12+.08*e,.34+.16*e,1);T(a,'L',.2+.05*Math.sin(q*1.3),1.1,.34,1);a.twist=Math.sin(q*.45)*.22}
  else if(j==='machine'){a.pitch=.2;T(a,'R',-.12,1.18+.05*Math.sin(q*1.9),.42,1);T(a,'L',.14,1.08+.05*wave(q,3.4,1.6),.4,1)}
  else if(j==='cook'){a.pitch=.3;T(a,'R',-.1+.07*Math.cos(q*3.4),1.1,.42+.06*Math.sin(q*3.4),1);T(a,'L',.24,1.06,.36,1);a.twist=.05*Math.sin(q*3.4)}
  else if(j==='type'){a.pitch=.25;T(a,'R',-.12+.02*Math.sin(q*7),1.13+.012*Math.sin(q*11),.36,1);T(a,'L',.12+.02*Math.sin(q*6),1.13+.012*Math.cos(q*10),.36,1)}
  else if(j==='paper'){a.pitch=.28;T(a,'R',-.14,1.05+.14*e,.34+.08*e,1);T(a,'L',.14,1.05+.14*e,.34+.08*e,1)}
  else if(j==='desk'){a.pitch=.12+.1*e;T(a,'R',-.2+.1*e,1.12,.4,1);T(a,'L',.22,1.1,.36,1)}
  else if(j==='buy'){a.pitch=.12;T(a,'R',-.15,1.12+.06*e,.32+.16*e,.35+.65*e)}
  else if(j==='vend'){a.pitch=.12+.2*wave(q,11,3);a.look=Math.sin(q*.7)*.2;T(a,'R',-.32,1.2+.03*Math.sin(q*5)*e,.36+.1*e,e)}
  else{const g=wave(q,9,5);a.pitch=.06+.32*g;T(a,'R',-.08,1.18,.3,g)}}};
// walkers go through way points, keep space and stop for the player
const IN=[[13.5,-1.4],[13.5,1.5],[12.7,7.2]],PASS=[[19.6,14.7],[27.8,14.3]],BACK=[[27.8,12.7],[19.6,12.75]],OUT=[[13.6,8.4],[13.5,1.2],[13.5,-1.4]];
const plan=(a,w,s)=>{a.way=w.map(q=>[...q]);a.st=s},food=a=>a.line==='food';
const think=(a,dt)=>{const L=HOLD[a.line],me=L.indexOf(a.i),there=!a.way.length;a.wait-=dt;
 if(a.st==='gone'){if(a.wait<0){const k=L.indexOf(null);if(k>=0&&L.slice(k).every(v=>v===null)){L[k]=a.i;plan(a,[...IN,...(food(a)?[[14.5,14.6],...PASS,[37,12.4],[43,13.2]]:[[11.6,6],[10,4.9-.5*k]]),Q[a.line][k]],'go')}else a.wait=2}}
 else if(a.st==='go'||a.st==='line'){if(me>0&&L[me-1]===null){L[me]=null;L[me-1]=a.i;const q=[...Q[a.line][me-1]];if(there)a.way=[q];else a.way[a.way.length-1]=q}else if(there){if(a.st==='go')a.st='line';if(me===0){a.st='pay';a.wait=7+rnd()*3}}}
 else if(a.st==='pay'){if(a.wait<0){L[L.indexOf(a.i)]=null;a.carry=1;if(!food(a))plan(a,a.i===1?[[5.4,3.5],[3.3,3.1],[1.9,4.9],[1.8,6.1]]:a.i?[[9.6,5.3],[11.6,6.1],[15,6.6]]:[[9.5,5.2],[9.9,8.8]],'eatgo');else{const s=[[31.4,11],[33.9,11],[34.52,10.35]][a.i];plan(a,[[45,11.4],[37.4,12],[s[0]+(a.i===2?.8:1.1),11.6],s],'eatgo')}}}
 else if(a.st==='eatgo'){if(there){a.st='eat';a.wait=16+rnd()*12}}
 else if(a.st==='eat'){if(a.wait<0){a.carry=0;plan(a,[...(food(a)?[[a.px-.4,11.9],...BACK]:a.i===1?[[1.9,4.9],[3.3,3.1],[5.4,3.4],[9.8,5.4],[11.6,6.1]]:[]),...OUT,a.home],'home')}}
 else if(there){a.st='gone';a.wait=4+rnd()*8}};
const EATF=a=>food(a)?(a.i===2?PI:-PI/2):a.i===1?0:a.i?-2.2:.9;
let plX=0,plZ=0;const rank=a=>a.i+(food(a)?3:0),step=(a,dt)=>{think(a,dt);let want=0,ang=a.a;
 if(a.way.length){const g=a.way[0],dx=g[0]-a.px,dz=g[1]-a.pz,d=Math.hypot(dx,dz),last=a.way.length===1;ang=Math.atan2(dz,dx);want=last?Math.min(1.2,.25+d*1.1):1.2+.12*(a.i%3);if(d<(last?.1:.55)){a.way.shift();if(last)want=0}
  // turn away softly from others in front, slow down when too close
  for(const b of WK)if(b!==a){const x=b.px-a.px,z=b.pz-a.pz,q=Math.hypot(x,z);if(q<1.5&&q>.01){const fw=(x*Math.cos(a.a)+z*Math.sin(a.a))/q;if(fw>.35){const s=Math.sin(Math.atan2(z,x)-a.a);if(d>.8)ang+=(s>0?-1:1)*.55*(1.5-q);if(q<.75)want*=.4;if(q<.5&&fw>.7&&rank(b)<rank(a))want=0}}}
  {const x=plX-a.px,z=plZ-a.pz,q=Math.hypot(x,z);if(q<1.4&&(x*Math.cos(a.a)+z*Math.sin(a.a))/q>.3){if(q<.75)want=0;else{ang+=(Math.sin(Math.atan2(z,x)-a.a)>0?-1:1)*.7;want*=.6}}}}
 else if(a.st==='line'||a.st==='pay')ang=FACE[a.line];else if(a.st==='eat')ang=EATF(a);else if(a.st==='gone')ang=rank(a)%2?-.8:.9;
 const df=Math.atan2(Math.sin(ang-a.a),Math.cos(ang-a.a)),mt=(a.v>.3?3.4:2.4)*dt;a.a+=clamp(df*Math.min(1,dt*7),-mt,mt);if(Math.abs(df)>1)want*=.35;a.v+=clamp(want-a.v,-3.2*dt,1.9*dt);
 a.px+=Math.cos(a.a)*a.v*dt;a.pz+=Math.sin(a.a)*a.v*dt;
 for(const b of WK)if(b!==a){const x=a.px-b.px,z=a.pz-b.pz,q=Math.hypot(x,z);if(q<.46&&q>1e-4){a.px+=x/q*(.46-q)*Math.min(1,dt*4);a.pz+=z/q*(.46-q)*Math.min(1,dt*4)}}
 const q=toMap(a.px,a.pz);a.x=q[0];a.y=q[1];a.f=heading(Math.cos(a.a),Math.sin(a.a));a.h=.05+clamp((a.pz+.3)/.5)*(F-.055);a.mix=ease(a.v/.55);a.rate=a.v>.12?Math.max(.45,a.v/(a.k>4?1.2136:1.0116)):1};
const poseW=(a,t)=>{const q=t+a.i*3.1,eat=a.st==='eat',e=wave(q,food(a)?4.6:7,food(a)?1.5:2.4);a.pitch=0;a.look=a.v>.4?Math.sin(q*.5)*.1:Math.sin(q*.4)*.25;
 if(a.carry&&food(a)&&!eat){a.pitch=.06;T(a,'R',-.2,1.06,.36,1);T(a,'L',.2,1.06,.36,1)}
 else if(a.carry&&food(a)){a.pitch=.3-.22*e;T(a,'R',-.1+.06*e,1.24+.28*e,.32-.14*e,1);T(a,'L',.2,1.2,.3,1)}
 else if(a.carry){const s=eat?e:0;a.pitch=-.06*s;T(a,'R',-.17+.12*s,1.12+.36*s,.3-.09*s,1);T(a,'L',.2,1,.2,0)}
 else if(a.st==='pay'){const g=wave(q,3.6,2);a.pitch=.05;T(a,'R',-.17,1.12,.28+.16*g,.2+.8*g);T(a,'L',.2,1,.2,0)}
 else if(a.st==='line'&&a.i===1){a.pitch=.35;T(a,'R',-.08,1.18,.28,1);T(a,'L',.2,1,.2,0)}else{T(a,'R',-.2,1,.2,0);T(a,'L',.2,1,.2,0)}};
const hold=(m,i,a)=>{a.hand('R',hm);f3.setFromMatrixPosition(hm);m.setMatrixAt(i,mX.makeRotationY(a.f).setPosition(f3.x,f3.y-.045,f3.z))};
let nT=-1,fr=0,acc=0;
const setLight=()=>{const t=ctx.time();if(t===nT)return;nT=t;glow.value=[.3,.4,.52,.42][t];mat.EA.color.setScalar([1.15,1.3,1.35,1.25][t]);mat.E.color.setScalar([1.25,1.7,1.9,1.5][t]);stU.b.value=[.85,.8,.6,.8][t];mark()};
const update=(dt,now)=>{fr++;setLight();const c=ctx.cam.position,mx=c.x-O[0],my=-c.z-O[1],lx=mx*AX[0]+my*AX[1],lz=mx*AZ[0]+my*AZ[1];
 plX=(ctx.me.x-O[0])*AX[0]+(ctx.me.y-O[1])*AX[1];plZ=(ctx.me.x-O[0])*AZ[0]+(ctx.me.y-O[1])*AZ[1];if(ctx.me.mode==='fly')plX=-99;
 stU.t.value=now;stU.k.value=ctx.R.domElement.height*.8;for(let i=0;i<FAN.length;i++)fans.setMatrixAt(i,mX.makeRotationY((now*7+i)%(PI*2)).setPosition(FAN[i][0],3.13,FAN[i][1]));fans.instanceMatrix.needsUpdate=true;
 for(const a of WK){step(a,dt);poseW(a,now)}walkS.update(dt);
 acc+=dt;if(fr%(Math.hypot(lx-24,lz-14)>40?6:2)===0){for(const a of ST)act(a,now);statS.update(acc);acc=0;let n=WK.length;for(const a of ST)if(a.job==='sip')hold(cups,n++,a)}
 WK.forEach((a,i)=>{cups.setMatrixAt(i,zero);trays.setMatrixAt(i,zero);if(!a.carry)return;if(!food(a))hold(cups,i,a);else{a.st==='eat'?local(a,0,1.095,.62,f3):local(a,0,1.055,.42,f3);trays.setMatrixAt(i,mX.makeRotationY(a.f+PI/2).setPosition(f3))}});cups.instanceMatrix.needsUpdate=trays.instanceMatrix.needsUpdate=true;
 const k=[0,1.1,1.5,.5][nT];if(k){const o=LP.map(p=>[p.distanceToSquared(c),p]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(q=>q[1]);for(const l of lamps){if(!o.includes(l.userData.p)){if(l.intensity>.3){l.intensity*=1-Math.min(1,dt*8);continue}const p=o.find(p=>!lamps.some(q=>q.userData.p===p));l.userData.p=p;l.position.copy(p)}l.intensity+=(k*7-l.intensity)*Math.min(1,dt*3)}}else for(const l of lamps)l.intensity=0;
 if(ctx.quality()===0)mirror();else rU.kR.value=0};
live.visible=all.visible=false;setLight();
// the tables and the many things on them are far too small to see from across the campus
const big=base.children.filter(m=>m.geometry.attributes.position.count>12000).map(m=>({m,s:m.castShadow,g:[m.geometry,fewer(m.geometry,.06)]}));let far=0;
// 0 = near, 1 = simple shapes without a shadow, 2 = not drawn
ctx.near2.push(()=>{const c=ctx.cam.position,mx=c.x-O[0],my=-c.z-O[1],x=mx*AX[0]+my*AX[1],z=mx*AZ[0]+my*AZ[1],q=toMap(26,15),d=Math.hypot(Math.max(0,-x,x-52),Math.max(0,-z,z-30),c.y),f=Math.hypot(c.x-q[0],-c.z-q[1])>130&&c.y<30?2:d>(far?36:40)?1:0;
  if(f!==far){far=f;for(const{m,s,g}of big){m.geometry=g[f?1:0];m.castShadow=s&&!f;f>1?m.layers.disable(0):m.layers.enable(0)}}
  if(live.visible)for(const p of goods)p(x,z,c.y)});
const shown={get visible(){return live.visible},set visible(v){if(v===live.visible)return;live.visible=all.visible=v;if(!v){rU.kR.value=0;for(const l of lamps)l.intensity=0}}};
// Food is paid with game coins (fun/money.js), no real money. [words on the button, price name, extra event]
// the energy each one gives is in money.js (FOOD_ENERGY, by price name)
const FOOD={coffee:['Coffee','coffee'],tea:['Tea','tea'],maggi:['Maggi','maggi','maggi'],pasta:['Pasta','pasta'],puff:['Veg puff','puff'],chips:['Chips','chips'],cold:['Cold drink','coldDrink'],water:['Water','water'],
  meal:['Meal','meal'],samosa:['Samosa','samosa'],vada:['Vada pav','vadaPav'],sandwich:['Sandwich','sandwich']};
const shop=(x,z,label,items)=>{const [mx,my]=toMap(x,z);let off;return{x:mx,y:my,r:2,label,
 start(){
  const panel=document.createElement('section');
  panel.setAttribute('aria-label',label);
  Object.assign(panel.style,{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(360px,calc(100% - 32px))',boxSizing:'border-box',maxHeight:'calc(100% - 16px)',overflow:'auto',padding:'22px',borderRadius:'14px',background:'#f5f5f0',color:'#16202e',pointerEvents:'auto'});
  const title=document.createElement('h2');title.textContent=label;title.style.marginTop='0';panel.append(title);
  const note=document.createElement('p');note.textContent='Paid with your game coins, not real money. The menu is a guess.';panel.append(note);
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Choose something.';
  const words=[];/* written again when the energy changes */
  for(const id of items){const[name,key,extra]=FOOD[id],cost=PRICE[key],food=FOOD_ENERGY[key],button=document.createElement('button');words.push(()=>{button.textContent=`${name}, ${cost} coins, +${gain(food)} energy${id==='coffee'?' and speed':''}`});button.style.margin='4px';
   // the second click of a double click does not pay again; nothing is given when spend() says no
   button.onclick=e=>{if(e.detail>1)return;if(full()){status.textContent='You are full. Keep your coins for later.';return}if(!dispatchEvent(new CustomEvent('ordering',{cancelable:true,detail:{id}}))){status.textContent=window.__g?.outOf||'Sold out.';return}if(!spend(cost,name)){status.textContent=`Not enough coins for ${name}.`;return}eat(food);if(id==='coffee')coffeeBoost();status.textContent=`${name}: paid ${cost} coins. Enjoy!`;ctx.say(`${name}, ${cost} coins. Enjoy!`,3);dispatchEvent(new CustomEvent('ordered',{detail:{label,name}}));for(const ev of[id==='coffee'?'coffee':label==='Food counter'?'food':null,extra])if(ev)dispatchEvent(new CustomEvent('campus',{detail:ev}))};panel.append(button)}
  const write=()=>words.forEach(f=>f());write();off=onBag(write);
  if(innerHeight<481){/* phone held sideways: wider and tighter, so all buttons show */panel.style.width='min(600px,calc(100% - 32px))';panel.style.padding='8px 16px';for(const q of[title,note,status])q.style.margin='4px 0'}
  panel.append(status);const close=document.createElement('button');close.textContent='Back to campus';close.onclick=()=>ctx.endMatch();panel.append(close);ctx.ui.append(panel);panel.querySelector('button').focus();
 },update(){},stop(){off?.();ctx.cv.focus()}}};
ctx.foodShop=(x,y,label,items)=>Object.assign(shop(0,0,label,items),{x,y});// the hostel canteen (girlscanteen.js) sells the same food
const play=[shop(7.2,17.4+KZ,'Coffee shop',['coffee','tea','maggi','pasta','puff']),shop(9.25,17.2,'Vending machine',['chips','cold','water']),shop(46.7,12.8,'Food counter',['meal','samosa','vada','sandwich'])];
return{c:toMap(26,15),range:62,live:shown,update,play,test:{WK,ST,HOLD,act,step,poseW,walkS,statS,toMap,atC,LP}}
}
