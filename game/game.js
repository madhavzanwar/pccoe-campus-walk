import {land,rise,underTerraces,drapeAll} from './land.js';// first: it changes how everything is drawn
import {keep,fresh} from './keep.js';import {slim,later} from './slim.js';
import * as THREE from 'three';
import {cells,swap,front} from './speed.js';
import {makeReveal} from './reveal.js';import {perf} from './perf.js';import {makePost,makeMirror} from './post.js';import {makeFrames} from './frames.js';
import {makeJump,makeClimb} from './jump.js';
import {makeInput,glide,reduced} from './input.js';
import {U,weather,ground,rooms,skyDome,loadEnv,grassPatch,loadPeople,crowd,rain,motes} from './look.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Batch,C,rnd,reseed,inside,ccw,sign} from './build.js';
import {seg,dist,along} from './lay.js';
import {buildLand,buildHouses} from './hood.js';
import {buildNear} from './near.js';
import {buildFloor,LAWN,SOIL} from './floor.js';
import {buildGates} from './gates.js';
import {buildTrees,busy,onRoad} from './trees.js';
import {ROAD,BOUND,GATES,FIELD,RED,LIST,centre,buildCampus,TOUR,INSIDE,CAN} from './campus.js';
import {loadAthletes,Squad,Athlete} from './athlete.js';
import {collisions,wallGrid,seatAt,climbTarget,SEAT} from './collision.js';
import {bump} from './bump.js';
import {dress,dressWalkers} from './uniform.js';
import {campusSound} from './sound.js';
import * as football from './sports/football.js';
import * as canteen from './canteen.js';
import {Fleet,parkedWalls,oldCar,cockpit,GRIP,FOOT} from './vehicles.js';
import * as railway from './railway.js';
import * as places from './places.js';import * as archfront from './archfront.js';
import * as signs from './signs.js';
import * as talk from './fun/talk.js';
import {pace,running,tooTired} from './fun/money.js';
import * as funGate from './fun/gate.js';
import {makeCull} from './cull.js';
import * as TV from './talav_plan.js';
import * as parking from './parking.js';
import {PALMS,BUSHES,CARS,SCOOTS,ROOMS,UNIFORM,addDetails,buildRooms,side} from './details.js';
const $=i=>document.getElementById(i),bar=$('bar').firstElementChild,step=async(p,t)=>{bar.style.width=p+'%';$('play').textContent=t;await new Promise(r=>setTimeout(r,20))};
try{await main()}catch(e){console.error(e);window.startFailed?.(e)}/* boot.js */
async function main(){
const cv=$('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.debug.checkShaderErrors=/[?&]check\b/.test(location.search);/* asking for the log of a program makes the page wait for it */R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(68,1,.15,2600);scene.fog=new THREE.Fog('#cfdbe6',140,950);
await step(8,'Loading surfaces…');
// The pictures arrive while the campus is built. Only the first picture of the game waits for them, see `pics`
const TL=new THREE.TextureLoader(),pics=[],load=(n,list=pics)=>{let t;list.push(new Promise((ok,no)=>{t=TL.load(n,ok,undefined,no)}));return t},tex=(n,s)=>{const a=load(n+(/^(asphalt|grass|paver|soil)$/.test(n)?'.webp':'.jpg')),b=load(n+'_n.jpg');for(const t of[a,b]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/s,1/s);t.anisotropy=8}a.colorSpace=THREE.SRGBColorSpace;return{map:a,normalMap:b}};
const one=(n,srgb=true)=>{const t=load(n);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const tA=tex('asphalt',9),tG=tex('grass',5),tP=tex('paver',2.4),tS=tex('soil',7),tW=tex('plaster',4),tLa=one('leaf_a.webp'),tLb=one('leaf_b.webp'),tB=one('bark.jpg'),tBn=one('bark_n.jpg',false),skD=one('sky_day.webp'),people=loadPeople(TL),bodies=loadAthletes(TL);for(const p of[...pics,people,bodies])p.catch(()=>{});// a fault is told where it is waited for
const[around,enD]=await Promise.all([fetch('around.json').then(r=>{if(!r.ok)throw Error('fetch around.json '+r.status);return r.json()}),loadEnv('day')]);for(const t of[tB,tBn]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,3)};
const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,...o}),off=(m,k)=>{m.polygonOffset=true;m.polygonOffsetFactor=-k;m.polygonOffsetUnits=-k*2;return m};
const M={paint:std({...tW,roughness:.82,normalScale:new THREE.Vector2(.5,.5)}),glass:rooms(new THREE.MeshStandardMaterial({roughness:.05,metalness:1,color:'#50585f'}),false),lit:rooms(new THREE.MeshStandardMaterial({roughness:.05,metalness:1,color:'#50585f'}),true),bark:std({map:tB,normalMap:tBn,roughness:.95}),solar:std({roughness:.16,metalness:.7}),
 asphalt:off(std(tA),3),grass:off(std({...tG,roughness:1}),4),paver:off(std(tP),1),soil:off(std({...tS,roughness:1}),4),plain:std({}),line:off(std({roughness:.7}),7)};
weather(M.paint);ground(M.asphalt,1,.3);ground(M.paver,.8,.22);ground(M.grass,.35,.34);ground(M.soil,.9,.3);ground(M.line,.4,.1);
await step(25,'Raising the buildings…');
parking.prepare();buildCampus(scene,M);reseed(1001);
await step(45,'Laying roads and grounds…');
{const n=scene.children.length;buildLand({scene,std,tG});for(const m of scene.children.slice(n))if(!m.isInstancedMesh)underTerraces(m)}const solids=[],{gr,pv,as,so,ln,pr}=buildFloor({around,solids});
reseed(1002);buildGates({scene,pr,solids});reseed(1003);buildHouses({scene,std,M,around});buildNear({scene,mats:M,solids,around});
const BUSES=[];// gazebo, buses, generator, conifer, net fence, pond
{for(let k=0;k<6;k++)pr.cyl(59+Math.cos(k*1.047)*1.8,33.8+Math.sin(k*1.047)*1.8,0,.07,2.5,'#e8e2d2',8);pr.cyl(59,33.8,2.5,2.6,1.4,'#a93a28',6,.05,false);
 const bus=(x,y,u,c)=>BUSES.push([x,y,Math.atan2(u[1],u[0]),c]);bus(66,143,[.97,.24],'#e0ab1a');bus(26,60,[.6,.8],'#e9e9e4');
 pr.box(37,29.5,.1,[.645,.764],4,1.8,1.9,C.orange);pr.box(37,29.5,2,[.645,.764],3.4,1.4,.3,'#8d9498');pr.box(37,29.5,3.1,[.645,.764],6,3.4,.15,'#146c74');for(const s of[-2.7,2.7])pr.cyl(37+.645*s,29.5+.764*s,0,.07,3.1,'#e8e2d2',8);solids.push([[35.5,27.7],[38.5,31.3]]);
 pr.cyl(41.5,17.5,0,1.5,.5,'#a9a79f',18);pr.cyl(41.5,17.5,0,.2,3,C.trunk,8);for(let k=0;k<9;k++)pr.cyl(41.5,17.5,1.6+k*1.35,2.1-k*.21,2.1,['#2f5a2c','#386a33'][k%2],11,.1,false);solids.push([[41,17.5],[42,17.5]]);
}
await step(65,'Planting trees…');
reseed(1004);const{trees,wood}=buildTrees({scene,M,pr,solids,around,BUSES,tLa,tLb}),wind=wood.wind,dm=new THREE.Object3D(),cc=new THREE.Color();
reseed(1005);
// short grass blades
const maskC=document.createElement('canvas');maskC.width=780;maskC.height=1380;{const q=maskC.getContext('2d'),X=x=>(x+130)*3,Y=y=>(230-y)*3,F=(p,c)=>{q.fillStyle=c;q.beginPath();p.forEach((a,i)=>q[i?'lineTo':'moveTo'](X(a[0]),Y(a[1])));q.closePath();q.fill()},L=(p,w)=>{q.strokeStyle='#000';q.lineWidth=w*3;q.beginPath();p.forEach((a,i)=>q[i?'lineTo':'moveTo'](X(a[0]),Y(a[1])));q.stroke()};q.fillStyle='#000';q.fillRect(0,0,780,1380);F(FIELD,'#f00');football.worn(FIELD).forEach(p=>F(p,'#000'));F(RED,'#000');LAWN.forEach(l=>F(l,'#ff0'));F(SOIL,'#000');F([[52,149],[47.4,142.2],[47.4,138.5],[58,143],[74,146],[90,145],[102.6,148],[102.8,150],[99.8,157]],'#000');for(const p of Object.values(ROAD))L(p,7.4)}
const maskT=new THREE.CanvasTexture(maskC);maskT.generateMipmaps=false;maskT.minFilter=THREE.LinearFilter;const blades=grassPatch(maskT);scene.add(blades);const wet=rain();scene.add(wet);const dust=motes();scene.add(dust);
await step(82,'Parking scooters…');
// lamps, floodlight, benches, flag
const bulbs=new Batch(),lampAt=[];along(ROAD.main,24,(x,y,u)=>{if(busy(x,y,.5)||onRoad(x,y,3)||x<36&&x>20&&y>-64&&y<-49/* mouth of the driveway */)return;lampAt.push([x,y]);pr.cyl(x,y,0,.09,6,'#7b8388',8,.05);pr.box(x+u[1]*.8,y-u[0]*.8,5.9,[u[1],-u[0]],1.7,.1,.08,'#7b8388');bulbs.box(x+u[1]*1.5,y-u[0]*1.5,5.82,[u[1],-u[0]],.6,.22,.08,'#fff4d6',true)},3.75);
{const[x,y]=[53.5,-61.6];pr.cyl(x,y,0,.16,13,'#8d9498',10,.1);for(let k=0;k<4;k++){const a=k*1.57+.4;pr.box(x+Math.cos(a)*.6,y+Math.sin(a)*.6,12.8,[Math.cos(a),Math.sin(a)],1.2,.08,.08,'#8d9498');bulbs.box(x+Math.cos(a)*1.2,y+Math.sin(a)*1.2,12.6,[Math.cos(a),Math.sin(a)],.3,.6,.5,'#fff4d6',true)}}
along(ROAD.main,19,(x,y,u)=>{if(busy(x,y,1.2)||onRoad(x,y,3.6)||x<48&&y>-64&&y<14/* driveway of the Architecture college */||inside(x,y,FIELD)||inside(x,y,RED))return;pr.box(x,y,.42,u,1.8,.45,.08,'#8b5a34');for(const s of[-.7,.7])pr.box(x+u[0]*s,y+u[1]*s,0,u,.12,.4,.42,'#9b9b95')},5.9);
{const x=-25,y=-47;pr.cyl(x,y,0,.8,.4,'#d8d4c8',16);pr.cyl(x,y,.4,.05,9,'#cfd3d6',8);for(const[c,h]of[['#ff8a1f',9.1],['#ffffff',8.6],['#14803a',8.1]])pr.box(x+.95,y,h-.1,[1,0],1.8,.02,.5,c)}
const plainB=new THREE.MeshStandardMaterial({vertexColors:true,emissive:'#ffdf9e',emissiveIntensity:0});scene.add(bulbs.mesh(plainB,false));
// vehicles
const fleet=new Fleet(scene,()=>Q);// every vehicle: see vehicles.js
for(const[x,y,a,color]of BUSES)solids.push(...parkedWalls(fleet.add({kind:'bus',x,y,a,color,h:x<40?-.04:.05})));
const cars=[],scoots=[];for(let k=0;k<11;k++){const x=-75.5+k*2.9*.79,y=-124-k*2.9*.61;if(Math.abs(k-5)>1)cars.push([x+1.2,y+2.6,Math.atan2(.79,.61)])}
for(let k=0;k<26;k++)scoots.push([22.2+k*.17*.0+.9+k*.115,-126+k*.88,.2+rnd()*.15]);for(let k=0;k<20;k++)scoots.push([-24+k*.62,-37.5+k*.74,-.7+rnd()*.15]);
cars.push(...CARS);scoots.push(...SCOOTS.filter(q=>!inside(q[0],q[1],LIST.find(b=>b.base).p)));const okV=l=>l.filter(v=>!busy(v[0],v[1],.8)&&!onRoad(v[0],v[1],2.6));const base=LIST.find(b=>b.base).p,unparked=side('central',9).P(0,2.6,10.2)/* open place at the lane to the Polytechnic, nobody parks there */,twos=[...okV(scoots),...SCOOTS.filter(q=>inside(q[0],q[1],base))].filter(v=>!trees.some(l=>l.some(t=>Math.hypot(t[0]-v[0],t[1]-v[1])<1.1))&&Math.hypot(v[0]-unparked[0],v[1]-unparked[1])>5.2);
// a parked car needs room for its whole body: no wall, tree or other car inside it
const okCars=(()=>{const L=[];for(const v of okV(cars)){const c=Math.cos(v[2]),s=Math.sin(v[2]),at=(a,b)=>[v[0]+c*a-s*b,v[1]+s*a+c*b],loc=(x,y,w=v)=>{const X=x-w[0],Y=y-w[1],C=Math.cos(w[2]),S=Math.sin(w[2]);return[Math.abs(X*C+Y*S),Math.abs(Y*C-X*S)]},pts=[-2.2,-1.1,0,1.1,2.2].flatMap(a=>[-.9,0,.9].map(b=>at(a,b)));
  if(pts.some(q=>busy(q[0],q[1],.12))||trees.some(l=>l.some(t=>{const[a,b]=loc(t[0],t[1]);return a<2.6&&b<1.3}))||L.some(w=>pts.some(q=>{const[a,b]=loc(q[0],q[1],w);return a<2.25&&b<.95})))continue;L.push(v)}return L})();fleet.cars(okCars,solids);for(const v of twos)if(inside(v[0],v[1],base))v[4]=.14;/* the raised floor under the building */fleet.two(twos,solids);solids.push(...oldCar(scene,41.9,-73.6,-.13).walls);
addDetails({scene,pr,ln,solids,M,RED});{const s=side('sbp',3);solids.push([s.P(0,.3,.9),s.P(0,7.6,.9)])}/* tin shed at the south end */solids.push([[5.6,-131.6],[6,-131.6]]);/* porch column of the Computer Science building */buildRooms(scene,M,solids);
scene.add(gr.mesh(M.grass,false),pv.mesh(M.paver,false),as.mesh(M.asphalt,false),so.mesh(M.soil,false),ln.mesh(M.line,false),pr.mesh(M.paint));
// traffic on the road outside
const lane=around.r.filter(q=>q[1].startsWith('Krantisinha')).map(q=>q[3]).sort((a,b)=>b.length-a.length)[0]||ROAD.main,len=q=>q.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-q[i][0],p[1]-q[i][1]),0),at=(q,d)=>{for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i===q.length-2){return[a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,Math.atan2(b[1]-a[1],b[0]-a[0])]}d-=l}};
const LL=len(lane),traffic=['rickshaw','hatch','rickshaw','ridden','suv','rickshaw','sedan','ridden'].map((kind,i)=>({m:fleet.add({kind,x:0,y:0,a:0,on:1}),r:/ridden|rick/.test(kind)?.215:.3,d:rnd()*LL,v:7+rnd()*4,s:i%2?1:-1}));
// students
const paths=[ROAD.main,ROAD.two,archfront.LANE,places.WALK,[[-88,-108],[-74,-91],[-66,-82]],[[33,33.5],[50,32.5]],[[40,116],[31,143]]],folk=Array.from({length:52},(_,i)=>{const q=paths[i%12<5?0:i%12<8?1:i%12<9?2:i%12<10?3:i%12<11?4:5+(i%2)],T=len(q);return{k:i%10,a:'walk',q,T,d:rnd()*T,v:rnd()<.5?-1:1,o:(rnd()-.5)*(i%12===8?2.4:4.2),r:.92+rnd()*.25}});
const still=[],put=(x,y,f,a='idle',k=rnd()*10|0,z=.05)=>still.push({k,a,x,y,f,z}),group=(x,y,n,r=.75)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.3;put(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.atan2(-Math.cos(a),Math.sin(a)),i%2?'idle':'talk')}};
put(-90.4,-106.6,2.4,'idle',10);put(-34.6,-148.6,2.5,'idle',10);put(32.6,185.6,-.2,'idle',10);
for(const[x,y,n]of[[-59,-76,3],[...archfront.at(-5.2,22.6),4],[...archfront.at(-5.6,44.6),3],[33,24,3],[55.6,-22,3],[56.8,4,2],[60.6,14.5,3],[50.2,-52,3],[19.4,-104,3],[54.6,50,3],[33,128,3],[60,166,3],[75,170,4],[-6,-116,3],[-34,-58,3],[-54,-105,2]])if(!LIST.some(b=>!b.base&&inside(x,y,b.p)))group(x,y,n);
{const q=n=>ROOMS.find(r=>r.id===n).c,[a,b]=q('admin');put(a-4.5,b+.1,0,'talk');put(a+1.6,b+.1,.2);put(a-1.5,b+2.4,3.14,'talk',0);put(a+4.5,b+2.4,3.14,'idle',7);const[l,m]=q('lib');put(l-10.3,m+2.6,1.4);put(l-1,m-4.4,2,'talk');const[u,v]=q('innov');put(u-3.2,v+1,1.5,'talk');put(u+3,v+2.4,-1.8,'idle',3)}
const PP=await people,folkG=crowd(PP,dressWalkers([...folk,...still]));scene.add(folkG);for(const s of still)folkG.userData.set(s,s.x,s.z,-s.y,s.f+Math.PI);
{const p=[];for(let i=0;i<900;i++){const a=rnd()*6.28,e=.08+rnd()*1.4;p.push(Math.cos(a)*Math.cos(e)*1800,Math.sin(e)*1800,Math.sin(a)*Math.cos(e)*1800)}const s=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(p,3)),new THREE.PointsMaterial({color:'#dfe8ff',size:1.6,sizeAttenuation:false,fog:false}));s.name='stars';s.visible=false;scene.add(s)}
// of many tiny things spread over the campus, only those near you are drawn
const near2=[],nearOnly=(m,R)=>{const M=m.instanceMatrix.array.slice(),C=m.instanceColor.array.slice(),N=m.count;let x=1e9,z=0;near2.push(()=>{const p=cam.position;if(Math.hypot(p.x-x,p.z-z)<4)return;x=p.x;z=p.z;let n=0;for(let i=0;i<N;i++)if(Math.hypot(M[i*16+12]-x,M[i*16+14]-z)<R+4){m.instanceMatrix.array.set(M.subarray(i*16,i*16+16),n*16);m.instanceColor.array.set(C.subarray(i*3,i*3+3),n*3);n++}m.count=n;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true})};
// fallen leaves under the trees, and a few birds that circle over the campus
{const near=[...trees[0],...trees[1],...trees[4]].filter(t=>inside(t[0],t[1],BOUND)),N=2600,g=new THREE.PlaneGeometry(.11,.065).rotateX(-Math.PI/2),m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:1,side:THREE.DoubleSide}),N);for(let i=0;i<N;i++){const t=near[rnd()*near.length|0],a=rnd()*6.283,r=.4+Math.sqrt(rnd())*4.4;dm.position.set(t[0]+Math.cos(a)*r,.085,-t[1]+Math.sin(a)*r);dm.rotation.set((rnd()-.5)*.5,rnd()*6.283,(rnd()-.5)*.5);dm.scale.setScalar(.7+rnd()*.8);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,cc.set(['#a8843a','#7d6a2c','#8d9a3c','#6b4f2a','#b89a4e'][rnd()*5|0]))}dm.rotation.set(0,0,0);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);nearOnly(m,45)}
const birds=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.3,0,0,-.28,.55,.02,-.08, 0,0,-.28,0,0,.3,-.55,.02,-.08],3));g.computeVertexNormals();const mt=new THREE.MeshBasicMaterial({color:'#23262b',side:THREE.DoubleSide});mt.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=abs(position.x)*sin(uT*8.+instanceMatrix[3].y*3.)*.75;')};const m=new THREE.InstancedMesh(g,mt,16);m.frustumCulled=false;scene.add(m);return m})();
drapeAll(scene);await step(92,'Setting the light…');
// sky and sun
const flat=t=>{t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t};flat(skD);const sky=skyDome();sky.renderOrder=5;scene.add(sky);const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;scene.add(sun,sun.target);const hemi=new THREE.HemisphereLight('#dbe6f0','#a08f6c',.5);scene.add(hemi);
const lampL=lampAt.filter((_,i)=>i%2===0).slice(0,6).map(([x,y])=>{const l=new THREE.PointLight('#ffd08a',0,26,1.6);l.position.set(x,5.4+rise(x,y),-y);scene.add(l);return l});
const pm2=new THREE.PMREMGenerator(R),dir=new THREE.Vector3();let env,T=0,wetTo=0;
const times=[{n:'morning',e:42,a:236,s:4.1,c:'#ffe9cc',f:'#d5d5d9',h:1.6,i:1.1,x:.84,sk:skD,en:enD,u0:.5947,sg:1.02,dn:.26,nt:.7},{n:'evening',e:10,a:282,s:5.2,c:'#ffa561',f:'#c9a893',h:.5,i:.65,x:.95,sky:'eve',u0:.6045,sg:.9,dn:.2,nt:1.25,l:.35},{n:'night',e:-4,a:285,s:.4,c:'#a9bfff',f:'#0c111b',h:.55,i:.07,x:1.15,sky:'eve',u0:.6,sg:0,dn:.05,nt:2.4,l:2.4},{n:'monsoon rain',e:52,a:230,s:.4,c:'#e6edf2',f:'#9ba3a8',h:.75,i:.85,x:.95,sky:'rain',u0:.4668,sg:.8,dn:.24,nt:1.2,wet:1,l:.25}];
// The skies of the evening, the night and the rain are fetched after the start, or when somebody asks for them
const skies={},fetchSky=n=>skies[n]||=(async()=>{const l=[],sk=flat(load(`sky_${n}.webp`,l));sk.colorSpace=THREE.SRGBColorSpace;sk.anisotropy=8;const[en]=await Promise.all([loadEnv(n),...l]);for(const t of times)if(t.sky===n)Object.assign(t,{sk,en})})().catch(e=>{delete skies[n];throw e});
const setTime=k=>{T=k;const t=times[k];if(!t.en){fetchSky(t.sky).then(()=>{if(T===k){setTime(k);dispatchEvent(new Event('skyready'))}}).catch(e=>{console.error(e);if(T===k)setTime(0)});return}const e=THREE.MathUtils.degToRad(t.e),a=THREE.MathUtils.degToRad(t.a);dir.set(Math.cos(e)*Math.sin(a),Math.sin(e),-Math.cos(e)*Math.cos(a));const off=t.u0-(Math.atan2(dir.z,dir.x)/6.2831853+.5),su=sky.material.uniforms;for(const q of times)if(q.sk!==t.sk)q.sk?.dispose();/* one sky on the graphics card */su.map.value=t.sk;su.off.value=off;su.gain.value=t.sg/t.x;sky.visible=t.e>0;scene.background=t.e>0?null:new THREE.Color('#070b16');
 const eq=t.en.make(off);env?.dispose();env=pm2.fromEquirectangular(eq);eq.dispose();scene.environment=env.texture;scene.environmentIntensity=t.i;
 sun.color.set(t.c);sun.intensity=t.s;if(t.e<0)dir.set(.4,.75,.35).normalize();scene.fog.color.set(t.f);scene.fog.near=t.wet?40:120;scene.fog.far=t.wet?620:1000;su.fogc.value.copy(scene.fog.color);hemi.intensity=t.h;R.toneMappingExposure=t.x;U.day.value=t.dn;U.night.value=t.nt;wetTo=t.wet||0;wet.visible=!!t.wet;
 scene.getObjectByName('stars').visible=t.e<0;plainB.emissiveIntensity=t.l?t.l*1.6:0;lampL.forEach(l=>l.intensity=t.l>1?55:0);$('time').textContent=t.n[0].toUpperCase()+t.n.slice(1)};
// picture quality
// what the picture passes in post.js need to know
const look={time:0,blur:!reduced(),behind:true,indoors:false},mirror=makeMirror({R,scene,cam,hide:o=>o===wet||/^(motes|blades|stars|front)$/.test(o.name)||o===folkG||o===birds||!!o.material?.userData?.mirror});
let comp,sharp=1.75,share=1,Q=0,qn=['high','medium','low'];const posts=[];// share = part of the usual sharpness, see perf.js
const setQ=(k,part=1)=>{const other=k!==Q||!comp;Q=k;share=part;sharp=[1.75,1.25,.85][k];if(other||!sun.shadow.map){$('qual').textContent='Graphics: '+qn[k];const s=[3072,2048,1024][k];sun.shadow.radius=k?1:4;/* over 1.5: soft edges, see speed.js */if(sun.shadow.mapSize.x!==s){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(s,s)}const d=[95,75,50][k],c=sun.shadow.camera;c.left=c.bottom=-d;c.right=c.top=d;c.near=1;c.far=420;c.updateProjectionMatrix();blades.userData.level(k)}size()};
// how many dots the picture has at quality k: never more than the screen shows
const dots=(k=Q,part=share)=>Math.min(devicePixelRatio,k===Q?sharp:[1.75,1.25,.85][k],Math.sqrt([2.6e6,1.7e6,9e5][k]/(innerWidth*innerHeight)))*part;
// A new size keeps all passes and their shaders: only the layers change. The passes of another quality wait without layers, so a change back has nothing to prepare
const post=k=>{const w=innerWidth,h=innerHeight,p=dots(k);return posts[k]||=makePost({R,scene,cam,sun,state:look,Q:k,w:Math.floor(w*p),h:Math.floor(h*p)})};
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(dots());R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const pr=R.getPixelRatio(),old=posts[Q];if(comp&&comp!==old)comp.rest();comp=post(Q);if(old)comp.setSize(Math.floor(w*pr),Math.floor(h*pr))}
addEventListener('gfxback',()=>{for(const c of posts)c?.dispose();posts.length=0;comp=null;size()});
addEventListener('resize',size);setTime(0);
let readyNow;const ready=new Promise(r=>readyNow=r);
setQ(matchMedia('(pointer:coarse)').matches?2:0);
// player
const me={x:funGate.START[0],y:funGate.START[1],h:1.7,yaw:0,pitch:.02,v:0,mode:'walk'};let playing=false,stamps={};try{stamps=JSON.parse(localStorage.pccoeStamps||'{}')}catch{}
const face=(x,y)=>{me.yaw=Math.atan2(-(x-me.x),(y-me.y));me.pitch=.03};face(funGate.START[2],funGate.START[3]);// a new player stands outside Gate 3
const hop=makeJump(),climb=makeClimb();let climbHeight=0;
const resetJump=()=>{hop.reset();climb.reset();climbHeight=0};
const input=makeInput({cv,me,jump,knob:$('stick'),say:(...a)=>say(...a),playing:()=>playing,match:()=>match,tour:()=>tour}),{key,stick}=input;// all controls: input.js
const mode=m=>{if(tour)return stopTour();resetJump();if(m!=='walk')leave();const air=me.mode==='fly';me.mode=m;me.v=0;for(const i of['walk','ride','fly'])$(i).setAttribute('aria-pressed',i===m);if(m==='fly'){if(me.h<8)me.h=32;me.pitch=-.35}else{me.h=1.7;me.pitch=.02;free(air)}bars.visible=m==='ride'};
$('walk').onclick=()=>mode('walk');$('ride').onclick=()=>mode('ride');$('fly').onclick=()=>mode('fly');$('time').onclick=()=>setTime((T+1)%4);$('qual').onclick=()=>speed.set((Q+1)%3);
let msgT;const say=(t,s=3)=>{const m=$('msg');m.textContent=t;m.hidden=false;clearTimeout(msgT);msgT=setTimeout(()=>m.hidden=true,s*1000)};
$('eat').onclick=()=>{stopTour();leave();mode('walk');me.x=CAN[0];me.y=CAN[1];face(1.8,-25.1);say('Welcome to the canteen. Look around!',3);cv.focus()};
const bars=cockpit('#a3231f');bars.visible=false;cam.add(bars);scene.add(cam);
// keep the player out of walls
solids.push(...INSIDE);const blocks=[...LIST.filter(b=>!b.base).map(b=>[b.p,b.h+1.2+Math.max(0,b.y-Math.min(...b.p.map(q=>land(...q))))]),...around.b.map(b=>[b.slice(0,-1),17]),...railway.BLOCKS].map(([p,h])=>({p,h,c:centre(p),r:Math.max(...p.map(q=>Math.hypot(q[0]-centre(p)[0],q[1]-centre(p)[1])))+2}));
for(const k of blocks){const q=LIST.find(b=>b.p===k.p);if(q?.under&&!k.under)k.under=q.under}// open floors below: boys hostel, workshop of Mechanical
const LV={under:false};// under the gap by Gate 3 there are two floors (parking.js); solids: lv 1 = only below, 2 = both, none = only above
const nearby=wallGrid(solids),hit=collisions(me,blocks,nearby,LV);
const near=(x,y)=>{let m=[1e9];for(const q of[ROAD.main,ROAD.two,ROAD.sports])for(let i=0;i<q.length-1;i++){const p=seg(x,y,q[i],q[i+1]),d=Math.hypot(p[0]-x,p[1]-y);if(d<m[0])m=[d,p]}return m[1]};
const deck=LIST.find(b=>b.base),within=(x,y,h)=>blocks.some(b=>h<b.h&&!(b.under&&me.mode!=='fly'&&b.under(x,y,h))&&!(me.mode==='fly'&&b.air?.(x,y,h))&&!(LV.under&&me.mode!=='fly'&&b.below?.(x,y))&&Math.abs(x-b.c[0])<b.r&&Math.abs(y-b.c[1])<b.r&&inside(x,y,b.p))||h>deck.base-.6&&h<deck.h+1.2&&inside(x,y,deck.p);
const move=(dx,dy,feet=-Infinity)=>{
 const x=me.x,y=me.y,air=me.mode==='fly',h=air?me.h:1.7;
 me.x+=dx;me.y+=dy;
 let bad=false;
 if(!air)for(let i=0;i<4&&hit(feet);i++){
  bad=true;
  // Two parked vehicles can be closer together than the length of the scooter.
  if(i===3){me.x=x;me.y=y}
 }
 if(within(me.x,me.y,h)){
  // Ground contacts already slide along the wall. An unchecked axis retry can cross another solid.
  me.x=x;me.y=y;bad=true;
  if(air){if(!within(x+dx,y,h))me.x+=dx;else if(!within(x,y+dy,h))me.y+=dy}
 }
 const by=BP.block(x,y);
 return ctx.stop?.(x,y)||by||bad
};
function free(air){if(solids.some(s=>s.outline&&(LV.under?s.lv:s.lv!==1)&&inside(me.x,me.y,s.outline))||blocks.some(b=>inside(me.x,me.y,b.p)&&(air||!(b.under?.(me.x,me.y,1.7)||LV.under&&b.below?.(me.x,me.y)))))[me.x,me.y]=near(me.x,me.y)}
const go=b=>{stopTour();leave();const c=centre(b.p),p=near(...c);me.x=p[0];me.y=p[1];face(...c);if(me.mode==='fly'){me.h=30;me.pitch=-.3}else me.pitch=.18};
// small map
const mp=$('map'),mc=mp.getContext('2d'),mx=x=>(x+118)*1.22+6,my=y=>(212-y)*.935,poly=q=>{mc.beginPath();q.forEach((p,i)=>mc[i?'lineTo':'moveTo'](mx(p[0]),my(p[1])));mc.closePath()},drawMap=()=>{mc.fillStyle='#F5F5F0';mc.fillRect(0,0,296,400);poly(BOUND);mc.fillStyle='#e2dfd2';mc.fill();poly(FIELD);mc.fillStyle='#8dbb6d';mc.fill();poly(RED);mc.fillStyle='#a9c98a';mc.fill();mc.strokeStyle='#777';mc.lineWidth=4;for(const q of Object.values(ROAD)){mc.beginPath();q.forEach((p,i)=>mc[i?'lineTo':'moveTo'](mx(p[0]),my(p[1])));mc.stroke()}for(const b of LIST){poly(b.p);mc.fillStyle=stamps[b.id]?'#2563EB':'#f0a62a';mc.fill()}mc.save();mc.translate(mx(me.x),my(me.y));mc.rotate(-me.yaw);mc.fillStyle='#d11f1f';mc.beginPath();mc.moveTo(0,-13);mc.lineTo(9,10);mc.lineTo(0,5);mc.lineTo(-9,10);mc.fill();mc.restore()};
mp.onclick=e=>{const r=mp.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*296-6)/1.22-118,y=212-(e.clientY-r.top)/r.height*400/.935;const b=LIST.map(b=>[Math.hypot(centre(b.p)[0]-x,centre(b.p)[1]-y),b]).sort((a,b)=>a[0]-b[0])[0][1];go(b)};
// race: reach the academic building before the bell
let race=0;$('bell').onclick=()=>{stopTour();leave();if(race){race=0;$('bell').textContent='Race the bell';return}if(me.mode==='fly')mode('walk');me.x=-36;me.y=-150.6;face(-20,-131);race=me.mode==='ride'?30:75;say(`Class starts in ${race} seconds. Reach the Academic Building.`,4);cv.focus()};
const goal=LIST.filter(b=>b.id!=='util'),fw=new THREE.Vector3();let clock=new THREE.Clock(),speed,mt=0,tt=0;
$('play').onclick=()=>{api.late=!done;playing=true;$('start').hidden=true;$('hud').hidden=false;cv.focus();clock.getDelta();say('Welcome! This is Gate 3. The guards look serious today. Walk to them.',5)};
// guided flight over the campus
let room=null,door=null;const rl=new THREE.PointLight('#fffaf2',0,40,1.2);scene.add(rl);
const leave=()=>{resetJump();if(match)endMatch();if(!room)return;talk.close();room.g.visible=false;[me.x,me.y]=room.out;me.yaw=Math.atan2(-room.n[0],room.n[1]);me.pitch=.02;rl.intensity=0;room=null},enter=q=>{resetJump();talk.close();if(me.mode!=='walk')mode('walk');room=q;q.g.visible=true;[me.x,me.y]=q.start;me.yaw=0;me.pitch=0;me.h=1.7;rl.position.set(q.c[0],q.h-.5,-q.c[1]);rl.intensity=q.w*.55;say(q.name+'. '+q.note+'.',3)},openDoor=p=>ctx.lift?.(p)||enter(p),use=()=>{if(match)return;if(door?.label){const p=door;door=null;return startMatch(p)}if(room&&door==='out'){room=WAYS.find(q=>q.id===room.id&&Math.hypot(me.x-q.start[0],me.y-q.start[1])<2.2)||room;ctx.lift?.(room,1)||leave()}else if(!room&&door){if(done)openDoor(door);else{pend=door;say('Opening the door…',9);return}}door=null;$('door').hidden=true;cv.focus()};addEventListener('keydown',e=>{if(playing&&e.code==='KeyE'&&door)use()});
// sports and other live places. Each module gives {room:'id'} or {c:[x,y],range}, a group `live`, update(dt,now) and play spots
let match=null;const open=q=>!q.own||!done||mods.some(m=>m.room===q.id);await step(96,'Calling the players…');const ctx={roofs:[],fleet,near2,THREE,scene,M,R,cam,cv,me,key,stick,std,ui:$('game'),say,beep:(...a)=>beep(...a),get sfx(){return sfx},get hero(){return heroS},PP:await bodies,wood,TL,solids,blocks,light:rl,Fleet:typeof Fleet==='undefined'?null:Fleet,scootG:typeof scootG==='undefined'?null:scootG,carG:typeof carG==='undefined'?null:carG,lv:LV,LIST,ROOMS,FIELD,RED,ROAD,BOUND,side,rnd,inside,ccw,Batch,sign,C,quality:()=>Q,time:()=>T,endMatch:()=>endMatch()},mods=[];
// Only what the start needs is built now: walls, gates, floors and talking. The rest comes after "Play" is on (see the end of this file).
let done=false,pend=null,broke=false;const WAYS=[...ROOMS],spots=[],late=[],ms=window.__ms={};
const take=(m,q)=>{mods.push(q);spots.push(...(q.play||[]).map(p=>Object.assign(p,{mod:q})))};
// a module built late waits until all are built: its update() and its play spots may need the whole game
const add=async(m,name,later)=>{const t=performance.now();try{const q=await m.build(ctx);if(q){if(later){if(q.live)q.live.visible=false;late.push([m,q])}else take(m,q)}}catch(e){broke=true;console.error(e)}
 for(const w of ctx.ways||[])if(!WAYS.includes(w))WAYS.push(w);ms[name]=Math.round(performance.now()-t)};
// the canteen's two lamps are made now: a lamp added later would make the computer prepare every surface again
ctx.canLamps=[0,1].map(()=>{const l=new THREE.PointLight('#fff1dc',0,13,1.5);scene.add(l);return l});
for(const[m,n]of[[signs,'signs'],[places,'places'],[parking,'parking'],[talk,'talk'],[funGate,'gate'],[archfront,'archfront']])await add(m,n);
// The files of these are asked for after "Play" is on, so the start does not wait for them
const LATE=[['studio',()=>import('./studio.js')],['canteen',()=>canteen],['girlscanteen',()=>import('./girlscanteen.js')],['badminton',()=>import('./sports/badminton.js')],['tabletennis',()=>import('./sports/tabletennis.js')],['football',()=>football],['ground',()=>import('./sports/ground.js')],['second',()=>parking.second],['openpark',()=>import('./openpark.js')],['people',()=>import('./fun/people.js')],['coins',()=>import('./fun/coins.js')],['dogs',()=>import('./fun/dogs.js')],['mess',()=>import('./fun/mess.js')],['jobs',()=>import('./fun/jobs.js')],['jokes',()=>import('./fun/jokes.js')],['tasks',()=>import('./fun/tasks.js')],['date',()=>import('./fun/date.js')],['quiz',()=>import('./fun/quiz.js')],['railway',()=>railway],['talav',()=>import('./talav.js')]];
// ctx.floor includes deckAt (sports platform and steps) and door platforms.
// Match stand() on the parking ramps. Rooms have their own flat floor.
const seat=()=>room||me.mode!=='walk'||LV.under?null:seatAt(nearby,me.x,me.y);
const platform=(top=seat())=>room?0:top==null?ctx.floor?.(me.x,me.y)||0:top-rise(me.x,me.y);
const walkFloor=(depth,base)=>room?0:(depth<-.3?land:rise)(me.x,me.y)+depth+base;
function headroom(depth,base){
 const {x,y}=me;
 if(room)return Math.max(0,Math.min(.8,room.h-2));
 // The old Moon jump limits below the drain cover, parking and canteen.
 let hi=depth<-.1?.4:places.strip(x,y)?.6:inside(x,y,deck.p)?.8:Infinity;
 // A low ceiling can cut the arc short. Never use this height to clear a wall.
 const blocked=h=>within(x,y,1.7+base+h);
 if(blocked(Math.min(hi,1.4))){
  let lo=0;hi=Math.min(hi,1.4);
  for(let i=0;i<8;i++){const m=(lo+hi)/2;if(blocked(m))hi=m;else lo=m}
  return lo;
 }
 return hi;
}
// Test the whole path before starting. Only the usual seat-height exception
// is available to hit(); buildings and every other solid remain barriers.
function clearClimb(p){
 const {x,y}=me,feet=p.top+.08;
 try{
  for(let i=1,n=Math.ceil(p.d/.05);i<=n;i++){
   me.x=x+(p.tx-x)*i/n;me.y=y+(p.ty-y)*i/n;
   if(hit(feet)||within(me.x,me.y,1.7)||within(me.x,me.y,1.7+feet-rise(me.x,me.y)))return false;
   const top=seatAt(nearby,me.x,me.y);if(top!=null&&top>feet)return false;
  }
  return true;
 }finally{me.x=x;me.y=y}
}
function jump(){
 if(!playing||me.mode!=='walk'||match||tour||climb.active||hop.active||talk.talking()||document.querySelector('dialog[open]')||document.body.classList.contains('photo'))return;
 const depth=room?0:ctx.low?.(me.x,me.y)||0,base=platform(),moon=talk.bag.got.jump===true,floor=walkFloor(depth,base),ceiling=headroom(depth,base);
 if(!room&&!LV.under&&depth>=-.1&&climb.start(climbTarget(nearby,me.x,me.y,me.yaw,floor,ceiling,clearClimb))){
  beep(185,0,.09,.035,'sine',270);return;
 }
 if(hop.start(floor,moon,ceiling)){
  if(moon&&ctx.moonSound)ctx.moonSound();else beep(310,0,.095,.045,'sine',530);
 }
}
let low=0,foot=0,onSeat=false;// parking depth, then the platform and jump above the ground
const startMatch=p=>{if(tooTired(p))return;resetJump();talk.close();match=p;for(const k in key)key[k]=0;heroS.g.visible=bike.visible=false;$('hud').classList.add('match');$('door').hidden=true;$('game').hidden=false;p.start();cv.focus()},endMatch=()=>{if(!match)return;const p=match;match=null;p.stop?.();$('hud').classList.remove('match');$('game').hidden=true;$('game').textContent='';door=null;me.pitch=0;cv.focus()};$('quit').onclick=endMatch;addEventListener('keydown',e=>{if(e.code==='Escape'&&match)endMatch()});
// the library and the badminton hall at night: the ceiling lamps are on, so the whole hall is evenly lit
let litUp=0,was=null;const WARM=new THREE.Color('#f4f1ea'),BOUNCE=new THREE.Color('#d6cdbb'),indoors=()=>{const on=T===2&&(room?.id==='lib'||room?.id==='sport')?1:0;if(on===litUp)return;litUp=on;if(on){was=[hemi.color.clone(),hemi.groundColor.clone(),hemi.intensity];hemi.color.copy(WARM);hemi.groundColor.copy(BOUNCE);hemi.intensity=1.15}else{hemi.color.copy(was[0]);hemi.groundColor.copy(was[1]);hemi.intensity=times[T].h}};
let deep=false;const live=dt=>{for(const m of mods){const on=m.always||!(deep&&!m.floorAt&&Math.hypot(cam.position.x-m.c?.[0],-cam.position.z-m.c?.[1])>40)&&(m.room?room?.id===m.room:!room&&Math.hypot(cam.position.x-m.c[0],-cam.position.z-m.c[1])<(m.range||140)&&cam.position.y<120);if(m.live)m.live.visible=on;if(on)m.update?.(dt,tt)}};
const squads=Squad.all;let cull=()=>{};const BP=bump({me,folk,still,folkG,at,nearby,within,cam,squads,room:()=>room,busy:()=>!playing||!!match||!!tour||LV.under});// people in the way: see bump.js
// your own character seen from behind (key V), on foot and on the scooter
let third=false,mvA=null;const hero=new Athlete({k:4,...UNIFORM[0],tone:.55,clip:'idle',clip2:'walk'}),heroS=new Squad(ctx.PP,[hero],{rigidGround:true});if(squads.includes(heroS))squads.splice(squads.indexOf(heroS),1);/* nobody steps aside for himself, see bump.js */heroS.g.visible=false;scene.add(heroS.g);
const BIKE='#a3231f',bike=new THREE.Object3D(),mine=fleet.add({kind:'scooter',x:0,y:0,a:0,color:BIKE,dirt:.06,plate:5,roll:0,on:1,full:true,show:false});bike.visible=false;
const setView=v=>{third=v;$('view').setAttribute('aria-pressed',v);$('view').textContent=v?'View: behind':'View: eyes'};$('view').onclick=()=>{setView(!third);cv.focus()};addEventListener('keydown',e=>{if(playing&&e.code==='KeyV'&&!match)setView(!third)});
let camD=9,real=0;/* metres from the eye to the camera behind you; how fast you really move, 0 in front of a wall */const EYE=new THREE.Vector3(),BACK=new THREE.Vector3(),SIDE=new THREE.Vector3(),turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);
const avatar=dt=>{const on=playing&&third&&!tour&&!match&&me.mode!=='fly',ride=me.mode==='ride';heroS.g.visible=on;bike.visible=on&&ride;bars.visible=!on&&ride&&playing&&!match&&!tour;if(!on){camD=9;return}const head=me.yaw+Math.PI/2,fx=Math.cos(head),fy=Math.sin(head),v=Math.min(Math.abs(me.v||0),real);
  if(ride){hero.f=head;hero.x=me.x-fx*.12;hero.y=me.y-fy*.12;hero.h=.27;hero.clip='sit';hero.mix=0;hero.rate=.4;hero.lean=.12;const S=new THREE.Vector3(-fy,0,-fx);for(const[s,k]of[['L',1],['R',-1]])hero[s]={w:1,p:new THREE.Vector3(me.x+fx*(GRIP[0]+.12-.08),GRIP[1]+.05+.02,-(me.y+fy*(GRIP[0]+.12-.08))).addScaledVector(S,GRIP[2]*k)};for(const[s,k]of[['LF',1],['RF',-1]])hero[s]={w:1,p:new THREE.Vector3(me.x+fx*(FOOT[0]+.12),FOOT[1]+.05,-(me.y+fy*(FOOT[0]+.12))).addScaledVector(S,FOOT[2]*k)};bike.position.set(me.x+fx*SEAT,.05,-(me.y+fy*SEAT));bike.rotation.y=head}
  else{hero.R=hero.L=hero.RF=hero.LF=null;hero.lean=0;hero.h=.05;hero.x=me.x;hero.y=me.y;hero.f=turn(hero.f,v>.4&&mvA!=null?mvA:head,dt*10);const run=v>4.2;hero.k2=(hero.k2||0)+(Math.min(1,v/1.5)-(hero.k2||0))*Math.min(1,dt*9);hero.clip='idle';hero.clip2=run?'fast':v>2?'jog':'walk';hero.mix=hero.k2;hero.rate=v>.3?v/{fast:5.84,jog:2.41,walk:1.01}[hero.clip2]:1}
  hero.crouch=Math.min(.12,hop.height*.35);
  if(climb.active&&!ride){
   const p=climb.plan,a=climb.pose,ground=rise(me.x,me.y)+low+foot;
   hero.f=Math.atan2(p.ny,p.nx);hero.clip='idle';hero.mix=hero.k2=0;hero.rate=0;hero.lean=a.lean;hero.crouch=a.crouch;
   // Anchor the hands to the stone rather than the character's moving body.
   for(const [side,k] of [['R',-1],['L',1]])hero[side]={w:a.grip,p:new THREE.Vector3(p.hx-p.ny*k*.20,p.top-ground+.07,-(p.hy+p.nx*k*.20)),pole:new THREE.Vector3(-p.ny*k,-.35,-p.nx*k)};
   const ax=p.x+(p.tx-p.x)*a.approach,ay=p.y+(p.ty-p.y)*a.approach;
   // First plant the left shoe on the cap. The right shoe stays on the
   // grass until the push, then follows onto the cap as the body rises.
   for(const [side,k,t,w] of [['LF',1,a.lead,a.leadWeight],['RF',-1,a.trail,a.trailWeight]]){
    const tx=p.tx-p.nx*(k>0?-.055:.10),ty=p.ty-p.ny*(k>0?-.055:.10);
    hero[side]={w,p:new THREE.Vector3(ax+(tx-ax)*t-p.ny*k*.13,p.start+(p.top-p.start)*t-ground+.06+.12*Math.sin(Math.PI*t),-(ay+(ty-ay)*t+p.nx*k*.13))};
   }
  }
  const cp=Math.cos(me.pitch);BACK.set(Math.sin(me.yaw)*cp,-Math.sin(me.pitch),Math.cos(me.yaw)*cp);SIDE.set(Math.cos(me.yaw),0,-Math.sin(me.yaw));EYE.set(me.x,ride?1.8:1.62+foot,-me.y);let d=0;const L=ride?4.2:room?2.3:3.1,g0=rise(me.x,me.y),flat=room||low<-.3;
  // is the camera q metres behind the eye in a wall, a building or the ground? The ground there can be higher than under you
  const bad=q=>{const w=Math.min(.42,q*.16)+(room?0:.2),e=room?q:q+.25,x=EYE.x+BACK.x*e+SIDE.x*w,z=EYE.z+BACK.z*e+SIDE.z*w,h=EYE.y+BACK.y*q-(flat?0:rise(x,-z)-g0);return h<.35||(room?Math.abs(x-room.c[0])>room.w/2-.2||Math.abs(-z-room.c[1])>room.d/2-.2||h>room.h-.15:within(x,-z,h)||within(EYE.x+BACK.x*q+SIDE.x*(w-.2),-EYE.z-BACK.z*q-SIDE.z*(w-.2),h))};
  let far=L;if(!room)for(const s of solids){/* long solids are walls and fences of about 2 m */const[a,b]=s,bx=b[0]-a[0],by=b[1]-a[1];if(bx*bx+by*by<36||!(LV.under?s.lv:s.lv!==1))continue;const ex=BACK.x,ey=-BACK.z,D=ex*by-ey*bx;if(Math.abs(D)<1e-6)continue;const ax=a[0]-me.x,ay=a[1]-me.y,q=(ax*by-ay*bx)/D,u=(ax*ey-ay*ex)/D;if(q>0&&q<far+.3&&u>=0&&u<=1&&EYE.y+BACK.y*q<2.2)far=Math.max(0,q-.3)}
  for(let q=.3;q<=far;q+=.2){if(bad(q)){let a=d,b=q;for(let i=0;i<4;i++){const m=(a+b)/2;bad(m)?b=m:a=m}d=a;break}d=q}
  /* close at once, back out softly */camD=d<camD?d:d+(camD-d)*Math.exp(-dt*5);d=camD;
  cam.position.copy(EYE).addScaledVector(BACK,d).addScaledVector(SIDE,Math.min(.42,d*.16));if(d<.7)heroS.g.visible=false;heroS.update(dt)};
let tour=null;const TW=TOUR.map(([id,e,txt,D=46])=>{const b=LIST.find(b=>b.id===id),c=b?centre(b.p):e,H=b?b.h:4;let n;if(b){const p=b.p,A=p[e],B=p[(e+1)%p.length],l=Math.hypot(B[0]-A[0],B[1]-A[1]);n=[(B[1]-A[1])/l,-(B[0]-A[0])/l];const m=[(A[0]+B[0])/2,(A[1]+B[1])/2];if((m[0]-c[0])*n[0]+(m[1]-c[1])*n[1]<0)n=[-n[0],-n[1]]}else n=[.55,-.83];return{txt,n:b?b.name:txt.split('.')[0],c,p:new THREE.Vector3(c[0]+n[0]*D,H*.75+D*.32,-(c[1]+n[1]*D)),l:new THREE.Vector3(c[0],H*.45,-c[1])}}),tl=new THREE.Vector3();
const stopTour=()=>{if(!tour)return;tour=null;$('cap').hidden=true;$('tour').textContent='Guided tour';mode('walk');[me.x,me.y]=near(cam.position.x,-cam.position.z)};
$('tour').onclick=()=>{if(tour)return stopTour();leave();tour={i:0,t:0};tl.copy(TW[0].l);$('cap').hidden=false;$('cap').textContent=TW[0].txt;$('tour').textContent='Stop tour';cv.focus()};
// everything you hear is in sound.js
const sfx=campusSound({traffic}),{beep,ring}=sfx,noise=dt=>sfx.update(dt);$('snd').onclick=()=>{const on=sfx.toggle();$('snd').setAttribute('aria-pressed',on);$('snd').textContent=on?'Sound: on':'Sound: off'};
// The shadow picture follows you in steps of whole dots of that picture. Any other step makes every shadow edge flicker when you walk or turn.
const aX=new THREE.Vector3(),aY=new THREE.Vector3(),aP=new THREE.Vector3(),aim=(x,z)=>{const c=sun.shadow.camera,u=(c.right-c.left)/sun.shadow.mapSize.x*8;aX.set(0,1,0).cross(dir).normalize();aY.crossVectors(dir,aX);aP.set(x,land(x,-z),z);const a=Math.round(aP.dot(aX)/u)*u,b=Math.round(aP.dot(aY)/u)*u,d=aP.dot(dir);aP.set(0,0,0).addScaledVector(aX,a).addScaledVector(aY,b).addScaledVector(dir,d);sun.target.position.copy(aP);sun.position.copy(aP).addScaledVector(dir,200)};
// Add the terrain under the eye. Smooth walking steps only: the jump already follows a smooth arc in world metres.
let lift=0,liftX=0,liftY=0,liftR=0,soft=0;const barsAt=bars.position.clone(),barsV=new THREE.Vector3(),barsQ=new THREE.Quaternion(),stand=dt=>{const x=cam.position.x,y=-cam.position.z,own=playing&&!tour&&!match,px=own?me.x:x,py=own?me.y:y,r=!playing||tour||me.mode==='fly'&&!match||low<-.3?land(px,py):rise(px,py),way=Math.hypot(px-liftX,py-liftY);/* on a slope the eye follows at once. Only a step, steeper than 1 to 1, is made soft */if(way>4||hop.active||climb.active||hop.landed||onSeat)soft=0;else if(Math.abs(r-liftR)>way*1.1+.02)soft+=liftR-r;soft*=Math.exp(-dt*12);lift=r+soft;liftX=px;liftY=py;liftR=r;cam.position.y+=lift;
 // the handlebar hangs on the camera, so the ground must not lift it a second time
 if(bars.visible){cam.updateMatrixWorld();barsV.set(0,-rise(x,y),0).applyQuaternion(barsQ.copy(cam.quaternion).invert());bars.position.copy(barsAt).add(barsV)}};
let vx=0,vy=0,vz=0,turnV=0,steer=0,step2=0;// speeds that go softly up and down
function tick(){const now=performance.now();if(!done&&drew)cost=Math.max(cost,now-drew);/* a slow graphics card shows its real cost only in the time to the next picture */drew=0;const dt=Math.min(.05,clock.getDelta());tt+=dt;wind.value=tt;U.t.value=tt;U.wet.value+=(wetTo-U.wet.value)*Math.min(1,dt*1.5);noise(dt);input.frame(dt);
 if(playing&&tour){tour.t+=dt;const k=TW[tour.i],a=1-Math.exp(-dt*1.15);cam.position.lerp(k.p,a);{const far=Math.hypot(k.p.x-cam.position.x,k.p.z-cam.position.z);if(far>16)cam.position.y+=(Math.max(k.p.y,46)-cam.position.y)*Math.min(1,dt*3.5)}tl.lerp(k.l,a*1.4);cam.lookAt(tl);me.x=cam.position.x;me.y=-cam.position.z;if((mt+=dt)>.2){$('pl').textContent=k.n;$('st').textContent=`Tour stop ${tour.i+1} of ${TW.length}`;const d=new THREE.Vector3();cam.getWorldDirection(d);me.yaw=Math.atan2(-d.x,-d.z);drawMap();mt=0}if(tour.t>7.5){if(tour.i<TW.length-1){tour.i++;tour.t=0;$('cap').textContent=TW[tour.i].txt}else stopTour()}}
 else if(match){vx=vy=vz=turnV=steer=0;match.update(dt,tt)}
 else if(playing){const{f,s,t,up:rising,fast}=input.read(),x0=me.x,y0=me.y,fromSeat=seat();let climbFrame=null;
  if(me.mode==='ride'){let go;[me.v,go]=glide(me.v,f*(fast?15:10),f?(f*me.v<-.1?2.4:1):1.6,dt);[steer]=glide(steer,Math.max(-1,Math.min(1,t-s)),12,dt);vx=vy=0;me.yaw+=steer*dt*1.5*Math.min(1,Math.max(f?.5:0,Math.abs(me.v)/3))*Math.sign(Math.abs(me.v)<.3&&f||me.v||1);/* with the gas on you can always turn, also when the wheel touches something */const was=me.v;BP.brake(dt);if(me.v!==was)go=me.v*dt;const n=Math.ceil(Math.abs(go)/.3)||1;for(let i=0;i<n;i++){if(move(-Math.sin(me.yaw)*go/n,Math.cos(me.yaw)*go/n))me.v*=Math.exp(-4.35*dt/n);if(!me.v)break}}
  else if(climb.active){
   const prev=climb.pose;vx=vy=vz=turnV=0;me.v=0;
   if(Math.hypot(me.x-prev.x,me.y-prev.y)>.08){climb.reset();climbHeight=0}
   else{
    const a=climb.advance(dt),dx=a.x-me.x,dy=a.y-me.y,n=Math.ceil(Math.hypot(dx,dy)/.06)||1;
    let blocked=false;
    for(let i=0;i<n;i++){
     const x=me.x+dx/n,y=me.y+dy/n;
     if(within(x,y,1.7+Math.max(0,a.feet-rise(x,y)))||move(dx/n,dy/n,a.feet)||Math.hypot(me.x-x,me.y-y)>1e-5){blocked=true;break}
    }
    if(blocked){climb.reset();hop.fall(prev.feet)}
    else{climbFrame=a;if(a.done){climb.reset();beep(135,0,.055,.025,'sine',100)}}
   }
  }
  else{const air=me.mode==='fly',sp=air?(fast?60:24):(fast&&running()?7.5:3.6)*pace(),q=air?Math.cos(me.pitch):1,k=air?4.5:f||s?13:17;let dx,dy,dz,dr;[turnV,dr]=glide(turnV,t*1.9,16,dt);me.yaw+=dr;if(!me.v)vx=vy=0;/* talk, doors and lifts stop you with me.v=0 */
   [vx,dx]=glide(vx,(-Math.sin(me.yaw)*f*q+Math.cos(me.yaw)*s)*sp,k,dt);[vy,dy]=glide(vy,(Math.cos(me.yaw)*f*q+Math.sin(me.yaw)*s)*sp,k,dt);if(!f&&!s&&Math.hypot(vx,vy)<.03)vx=vy=0;
   // Add the standing hop before subdivision so even Moon jump goes through move(), hit() and within().
   if(hop.active){const d=hop.stride(dt,f||s);dx-=Math.sin(me.yaw)*d;dy+=Math.cos(me.yaw)*d}
   // Allow a small change in the slope of a seat we are already walking along.
   const feet=Math.max(hop.active?hop.feet:-Infinity,fromSeat==null?-Infinity:fromSeat+.04);
   const n=Math.ceil(Math.hypot(dx,dy)/.3)||1;for(let i=0;i<n;i++){const x=me.x,y=me.y,w=Math.hypot(dx,dy)/n;move(dx/n,dy/n,feet);
    // the drone slides along a slanted wall
    if(air&&w>1e-3&&Math.hypot(me.x-x,me.y-y)<w*.2)for(const a of[.4,-.4,.8,-.8,1.2,-1.2]){const c=Math.cos(a),e=Math.sin(a);me.x=x;me.y=y;move((dx*c-dy*e)*c/n,(dx*e+dy*c)*c/n);if(Math.hypot(me.x-x,me.y-y)>w*c*.9)break}}
   if(air){[vz,dz]=glide(vz,Math.sin(me.pitch)*f*sp+rising*sp*.6,4.5,dt);const o=me.h;me.h=Math.max(2,Math.min(260,me.h+dz));if(within(me.x,me.y,me.h)){me.h=o;vz=0}}else vz=0;me.v=Math.hypot(vx,vy);if(me.v>.4)mvA=Math.atan2(vy,vx)}
  if(dt>0)real+=(Math.min(70,Math.hypot(me.x-x0,me.y-y0)/dt)-real)*(1-Math.exp(-dt*14));
  if(room){const q=room;me.x=Math.max(q.c[0]-q.w/2+.45,Math.min(q.c[0]+q.w/2-.45,me.x));me.y=Math.max(q.c[1]-q.d/2+.5,Math.min(q.c[1]+q.d/2-.45,me.y))}const R0=Math.hypot(me.x,me.y);if(!room&&R0>400&&!(me.y>150&&R0<820)){me.x*=400/R0;me.y*=400/R0}
  low=room||me.mode==='fly'?0:ctx.low?.(me.x,me.y)||0;
  const walking=me.mode==='walk',top=seat(),base=walking?platform(top):0;
  onSeat=top!=null;
  if(!climbFrame&&!climb.active&&!hop.active&&fromSeat!=null&&!onSeat&&fromSeat>walkFloor(low,base))hop.fall(fromSeat);
  if(hop.active)hop.update(dt,walkFloor(low,base),headroom(low,base));else hop.update(dt);
  climbHeight=climbFrame?Math.max(0,climbFrame.feet-walkFloor(low,base)):0;
  foot=base+hop.height+climbHeight;
  step2+=Math.min(me.v,real)*2.1*dt;const bob=walking&&!hop.active&&!climb.active&&!reduced()?Math.sin(step2)*.035*Math.min(1,real/2):0;
  cam.position.set(me.x,(me.mode==='ride'?1.55:me.h)+bob+foot,-me.y);cam.rotation.set(me.pitch,me.yaw,me.mode==='ride'&&!reduced()?steer*.03:0,'YXZ');avatar(dt);cam.position.y+=low-(reduced()?0:hop.dip+(climb.pose?.crouch||0)*.45);heroS.g.position.y=low+foot;if(bike.visible){bike.position.y+=low;bike.rotation.order='YZX';bike.rotation.z=ctx.tilt?.(me.x,me.y,me.yaw+Math.PI/2)||0}
  if((mt+=dt)>.15){let bd=1e9,bb;for(const b of LIST){const d=inside(me.x,me.y,b.p)?0:dist(me.x,me.y,[...b.p,b.p[0]]);if(d<bd){bd=d;bb=b}}const n=goal.filter(b=>stamps[b.id]).length,d0=door,sp=me.mode==='fly'?null:spots.filter(p=>p.mod.room?room?.id===p.mod.room:!room).map(p=>[Math.hypot(p.x-me.x,p.y-me.y),p]).filter(q=>q[0]<q[1].r).sort((a,b)=>a[0]-b[0])[0];door=sp?sp[1]:room?(WAYS.some(q=>q.id===room.id&&Math.hypot(me.x-q.start[0],me.y-q.start[1])<2.2)?'out':null):me.mode==='fly'?null:WAYS.find(q=>open(q)&&!q.under===!(low<-.3)&&Math.hypot(q.out[0]-me.x,q.out[1]-me.y)<(q.r||5.5))||null;if(door!==d0){const D=$('door');D.hidden=!door;D.textContent='';if(door)for(const q of door.label?[door]:door==='out'?['out']:WAYS.filter(q=>open(q)&&q.at.join()===door.at.join())){const B=document.createElement('button');B.className='go';B.textContent=q.label?q.label+' (E)':q==='out'?room.exit||'Go outside (E)':(q===door?'Enter: ':'')+(q.pick||q.name)+(q===door?' (E)':'');B.onclick=()=>{door=q;use()};D.append(B)}}const gt=GATES.find(g=>Math.hypot(g[1]-me.x,g[2]-me.y)<18),lake=bd>3&&low>=-.3&&(TV.far(me.x,me.y)<12||[TV.GATE,TV.SIDE].some(p=>Math.hypot(p[0]-me.x,p[1]-me.y)<22));$('pl').textContent=TV.name(me.x,me.y)||(me.mode!=='fly'&&inside(me.x,me.y,LIST.find(b=>b.base).p)?'Canteen, under the Architecture college':low<-.3?'Underground parking':gt?gt[0]:lake?'Ganesh Talav':bd<30?bb.name:inside(me.x,me.y,FIELD)?'Green ground':inside(me.x,me.y,BOUND)?'PCCOE campus':'Outside campus');$('st').textContent=race?`${Math.ceil(race)} seconds to the bell`:`${bd<30&&!gt&&!lake&&!bb.sure?'Look is a guess. ':''}${n+(ctx.got||0)} of ${goal.length+(ctx.more||0)} stamps`;
   if(bd<9&&bb.id!=='util'&&!stamps[bb.id]&&me.mode!=='fly'){stamps[bb.id]=1;try{localStorage.pccoeStamps=JSON.stringify(stamps)}catch{}say(n+1===goal.length?'All building stamps collected!':'Stamp collected: '+bb.name)}
   if(room){$('pl').textContent=room.name;$('st').textContent='Inside. Walk back to the door to leave.'}
   if(race){const a=LIST.find(b=>b.id==='academic').p;if(dist(me.x,me.y,[...a,a[0]])<6){say(`You made it with ${Math.ceil(race)} seconds left!`,5);race=0}$('bell').textContent=race?'Stop race':'Race the bell'}drawMap();mt=0}
  if(race){race-=dt;if(race<=0){race=0;ring();say('The bell rang. You are late! Try again.',4);$('bell').textContent='Race the bell'}}
 }else{const a=tt*.035+3.75;cam.position.set(Math.cos(a)*175-5,78,Math.sin(a)*175+20);cam.lookAt(5,2,20)}
 for(const v of traffic){v.d=(v.d+v.v*dt)%LL;const p=at(lane,v.s>0?v.d:LL-v.d),a=v.s>0?p[2]:p[2]+Math.PI;v.m.x=p[0]+Math.sin(a)*-2.6;v.m.y=p[1]-Math.cos(a)*-2.6;v.m.a=a;v.m.roll+=v.v*dt/v.r;fleet.place(v.m)}
 BP.update(dt);
 // far below the ground: nothing outside can be seen, and the sun's shadows do not reach there
 deep=!room&&low<-2;ctx.deep=deep;cull(dt);for(const f of near2)f();
 ctx.lit?.(room,T);indoors();live(dt);
 birds.visible=T<2;if(T<2){for(let i=0;i<16;i++){const g=i<9?0:1,a=tt*(.16+g*.05)+i*.14+g*2,r=70+g*34+Math.sin(tt*.3+i)*4;dm.position.set(Math.cos(a)*r+g*30-10,34+g*12+Math.sin(tt*.5+i*1.7)*2.4+i*.3,Math.sin(a)*r+10+(i%3)*1.6);dm.rotation.set(0,-a,0);dm.scale.setScalar(1);dm.updateMatrix();birds.setMatrixAt(i,dm.matrix)}birds.instanceMatrix.needsUpdate=true}
 if(room?.sq)room.sq.update(dt);
 blades.userData.update(cam.position,!!room);swap(cam);folkG.visible=!room;if(!room)folkG.userData.show(cam);mine.show=bike.visible;if(bike.visible){mine.x=bike.position.x;mine.y=-bike.position.z;mine.a=bike.rotation.y;mine.h=bike.position.y;mine.tip=bike.rotation.z;/* it goes down the ramps with you */mine.roll+=(me.v||0)*dt/.225;fleet.place(mine)}fleet.update(cam,!!room);{const w=wet.material.uniforms;w.uC.value.copy(cam.position);w.uA.value=room||(me.mode!=='fly'&&playing&&(low<-.3||inside(me.x,me.y,deck.p)||ctx.roofs.some(f=>f(me.x,me.y))))?0:U.wet.value}sky.position.copy(cam.position).setY(0);
 cam.getWorldDirection(fw);aim(playing?cam.position.x+fw.x*45:5,playing?cam.position.z+fw.z*45:20);
 stand(dt);const t0=performance.now();if(done||cost<80||t0-drawn>cost*3){look.time=T;look.behind=third&&me.mode!=='fly';look.indoors=!!room;dust.visible=T<2&&!room&&!Q&&playing;if(dust.visible){const q=dust.material.uniforms;q.uC.value.copy(cam.position);q.uSun.value.copy(dir);q.uCol.value.copy(sun.color);q.uH.value=R.domElement.height}mirror(!Q&&!room&&!match&&U.wet.value>.15);comp?comp.render():R.render(scene,cam);drawn=performance.now();cost=drawn-t0;drew=now}if(onFrame){const f=onFrame;onFrame=null;f()}cam.position.y-=lift;bars.position.copy(barsAt);api.work=performance.now()-now/* time of the processor for this picture, see perf.js */}
let onFrame=null,cost=0,drawn=0,drew=0;
// how often a picture is drawn: see frames.js
const frames=makeFrames({cam,state:()=>({playing,match})}),paced=now=>{if(frames.due(now)){tick();frames.after(now)}};
const api={busy:true,jump,get jumpHeight(){return hop.height+climbHeight},get climbing(){return climb.active},ready,fleet,sfx,tick,bump:BP,squads,setView,mods,spots,startMatch,endMatch,get match(){return match},key,input,ctx,ROOMS,enter,leave,get room(){return room},move,within,near,free,me,cam,setTime,setQ,mode,go,LIST,R,scene,snap:f=>{onFrame=f},get comp(){return comp},dots,post,set sharp(v){sharp=v;size()},get sharp(){return R.getPixelRatio()},set blur(v){look.blur=v&&!reduced()},frames,stop:()=>{speed.stop();frames.free()},get speed(){return speed}};
Object.assign(api,{mine,bars});// your own scooter and its handlebar: fun/coins.js paints them gold
const groundLast=()=>{const G=new Set([M.asphalt,M.paver,M.grass,M.soil]);scene.traverse(o=>{if(o.isMesh&&G.has(o.material))o.renderOrder=3})};groundLast();
speed=perf(api);if(speed.soft){const s=$('slow'),msg='Your browser is not using the graphics card, so the game will be slow. In Chrome: Settings, System, turn on graphics acceleration, then restart Chrome.';if(s){s.textContent=msg;s.hidden=false}else{const p=document.createElement('p');p.style.cssText='margin:12px 0 0;padding:10px 12px;border-radius:8px;background:#fff4dc;color:#16202e;font-size:14px';p.textContent=msg;$('play').after(p)}}
$('play').textContent='Drawing the campus…';await new Promise(r=>setTimeout(r,20));
// only what makes up most of the first picture is prepared now, the rest in the background: see reveal.js
const shown=makeReveal({R,scene,cam,eye:()=>new THREE.Vector3(me.x,2,-me.y),target:()=>comp.renderTarget1,skip:later});await Promise.all(pics);await shown.first([cam.position]);
tick();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));// the first picture is drawn before the button is on, so "Play" answers at once
R.setAnimationLoop(paced);bar.style.width='100%';$('play').textContent='Enter the campus';$('play').disabled=false;$('play').focus();
shown.rest();for(const n of['eve','rain'])fetchSky(n).catch(()=>{});document.body.classList.add('early');// the coin button and friends show when they work, see index.html
window.__early={ready,me,key,cam,mods,spots,WAYS,ROOMS,get room(){return room},get door(){return door},get match(){return match}};
// now the far places and the games, one at a time, with a picture in between
const gap=()=>new Promise(r=>{let d=0;const go=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(go));setTimeout(go,250)});
// walls, tables and cars can appear round the player while the late parts are built: put him on the nearest free ground
const unstick=from=>{if(room||me.mode==='fly')return;free();hit();const fresh=solids.slice(from).filter(s=>LV.under?s.lv:s.lv!==1),gapTo=(l,x,y)=>l.reduce((m,s)=>{const p=seg(x,y,s[0],s[1]);return Math.min(m,Math.hypot(x-p[0],y-p[1]))},1e9),
 // an odd number of new short walls both ways = inside a new table, car or box
 boxed=(x,y)=>{let a=0,b=0;for(const[p,q]of fresh){if(Math.hypot(p[0]-x,p[1]-y)>6||Math.hypot(q[0]-x,q[1]-y)>6)continue;if(p[1]>y!==q[1]>y&&p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0])>x)a^=1;if(p[0]>x!==q[0]>x&&p[1]+(x-p[0])/(q[0]-p[0])*(q[1]-p[1])>y)b^=1}return a&&b};
 if(gapTo(fresh,me.x,me.y)>.43&&!boxed(me.x,me.y))return;const all=solids.filter(s=>LV.under?s.lv:s.lv!==1);
 for(let r=.5;r<12;r+=.5)for(let i=0;i<16;i++){const x=me.x+Math.cos(i*Math.PI/8)*r,y=me.y+Math.sin(i*Math.PI/8)*r;if(gapTo(all,x,y)>.5&&!boxed(x,y)&&!blocks.some(k=>!k.under?.(x,y,1.7)&&inside(x,y,k.p))){me.x=x;me.y=y;me.v=0;return}}
 [me.x,me.y]=near(me.x,me.y)};
api.unstick=unstick;ctx.gap=gap;// a big module may stop for a picture while it is built (talav.js)
const files=LATE.map(([,f])=>Promise.resolve().then(f).catch(()=>new Promise(r=>setTimeout(r,2000)).then(f)).catch(e=>{broke=true;console.error(e)}));// all at once, one more try after two seconds
const hidden=[];for(const[i,[name]]of LATE.entries()){const m=await files[i];await gap();if(!m)continue;const had=new Set(scene.children),from=solids.length;await add(m,name,true);for(const o of scene.children)if(!had.has(o)&&o.visible&&!o.isLight){o.visible=false;hidden.push(o)}try{for(const o of scene.children)if(!had.has(o))drapeAll(o);groundLast();unstick(from)}catch(e){console.error(e)}}
ctx.gap=null;
// the people of the rooms: after all modules, because some of them bring their own (the hostel canteen)
for(const q of ROOMS)if(q.people?.length)try{q.sq=new Squad(ctx.PP,dress(q.people));q.g.add(q.sq.g)}catch(e){broke=true;console.error(e)}
done=true;window.__g=api;for(const o of hidden)o.visible=true;for(const[m,q]of late)take(m,q);cull=makeCull(scene,cam,squads);Squad.all=null;BP.more();
const all=shown.rest();// not all in one picture: that stopped the game for seconds
document.body.classList.remove('early');readyNow();
if(broke)say('One part of the campus could not load. All the rest works. Reload to try again.',7);
if(pend){const p=pend;pend=null;$('msg').hidden=true;if(!room&&!match&&me.mode!=='fly'&&Math.hypot(p.out[0]-me.x,p.out[1]-me.y)<(p.r||5.5)+2){if(open(p))openDoor(p);else say('This room is closed for now.',3)}}
await all;
api.kept=keep(cv,()=>{setTime(T);setQ(Q);dispatchEvent(new Event('gfxback'));R.shadowMap.needsUpdate=true});api.slim=slim({R,scene,kept:api.kept,busy:()=>!!match});api.kept.start(api.slim.ready);api.renew=fresh();// after a reset of the graphics card, see keep.js
api.busy=false;window.__ready=true;
}
