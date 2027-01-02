// One person who wears your choices. Used by the start screen preview and by your own character in the game.
import * as THREE from 'three';
import {loadAthletes,Squad,Athlete} from '../athlete.js';
import {rise,fixedGround} from '../land.js';
export const BODIES=[[4,'Man 1'],[3,'Man 2'],[2,'Man 3'],[0,'Man 4'],[6,'Woman 1'],[5,'Woman 2']];
export const SHIRTS=[['#a9bfe0','Uniform blue'],['#e4e2dc','Off white'],['#1b2340','Navy'],['#2f6b4f','Green'],['#9c2f2a','Red'],['#e0a526','Yellow'],['#6b4a7d','Purple'],['#33373c','Charcoal']];
export const TROUSERS=[['#1b2340','Navy'],['#17181b','Black'],['#3f5f8a','Blue jeans'],['#6d6f72','Grey'],['#8a7355','Khaki'],['#4b3428','Brown']];
export const TONES=[0,.3,.55,.9,1.25];
export const BAGS=[[null,'No bag'],['#2b3a55','Navy'],['#17181b','Black'],['#9c2f2a','Red'],['#3c6b4a','Green'],['#e0a526','Yellow']];
export const toneColor=q=>`rgb(${[236,190,158].map((c,i)=>Math.round(c*Math.sqrt(Math.max(.04,1-[.42,.56,.66][i]*q)))).join()})`;
const tl=new THREE.TextureLoader();export const kits=()=>loadAthletes(tl);
// backpack, drawn in the body's own rest space: centimetres, z up
const bagGeo=(()=>{let g;return()=>{if(g)return g;const s=new THREE.Shape(),w=13.5,h=20,r=6;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r*1.6);s.quadraticCurveTo(w,h,w-r*1.6,h);s.lineTo(-w+r*1.6,h);s.quadraticCurveTo(-w,h,-w,h-r*1.6);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
  const o={depth:9,bevelEnabled:true,bevelSize:2,bevelThickness:2.4,bevelSegments:3,curveSegments:5},a=new THREE.ExtrudeGeometry(s,o),b=new THREE.ExtrudeGeometry(s,{...o,depth:3.5});b.scale(.76,.45,1);b.translate(0,-8.5,11.5);const strap=x=>{const c=new THREE.CatmullRomCurve3([[x,17,0],[x*1.02,20,-9],[x*1.08,14,-20],[x*1.25,0,-22],[x*1.35,-10,-12],[x*1.15,-15,0]].map(q=>new THREE.Vector3(...q)));return new THREE.TubeGeometry(c,18,1.5,5)};g=[a,b,strap(8.5),strap(-8.5)];for(const q of g)q.scale(.88,.86,.9);return g}})();
export class Person{
  constructor(P,look,shadow=true){this.P=P;this.shadow=shadow;this.g=new THREE.Group();this.ground={value:0};this.a=new Athlete({clip:'idle'});this.set(look)}
  set(l){this.look={...l};const old=this.sq,a=this.a;Object.assign(a,{k:l.k,shirt:l.shirt,shorts:l.shorts,tone:l.tone});this.sq=new Squad(this.P,[a],{shadow:this.shadow,rigidGround:true});if(l.k===6)for(const q of this.sq.set)jacket(q.m.material);if(this.bag)for(const m of new Set(this.bag.children.flatMap(q=>[q.material,q.customDepthMaterial])))m?.dispose();this.g.clear();this.g.add(this.sq.g);if(old)for(const s of old.set){s.t.dispose();s.m.material.dispose();s.m.customDepthMaterial.dispose();s.m.dispose()}
    this.bag=null;if(l.bag){const pin=m=>{m.onBeforeCompile=s=>{s.uniforms.uPersonGround=this.ground;s.vertexShader='uniform float uPersonGround;\n'+s.vertexShader;fixedGround(s,'uPersonGround')};m.customProgramCacheKey=()=>'personBagGround';return m},m=pin(new THREE.MeshStandardMaterial({color:l.bag,roughness:.85})),d=pin(new THREE.MeshStandardMaterial({color:new THREE.Color(l.bag).multiplyScalar(.6),roughness:.9})),depth=pin(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));this.bag=new THREE.Group();bagGeo().forEach((g,i)=>{const q=new THREE.Mesh(g,i===0?m:d);q.customDepthMaterial=depth;q.castShadow=this.shadow;q.receiveShadow=true;q.frustumCulled=false;this.bag.add(q)});this.bag.matrixAutoUpdate=false;this.g.add(this.bag)}}
  update(dt){this.sq.update(dt);if(!this.bag)return;this.g.updateWorldMatrix(true,false);const root=new THREE.Vector3().setFromMatrixPosition(this.a.W).applyMatrix4(this.g.matrixWorld);this.ground.value=rise(root.x,-root.z);const a=this.a,p=a.kit,k=p.b.Spine2??p.b.Spine1??p.b.Spine,j=p.J[k],fw=Math.sign(p.J[p.b['R Toe0']].y-p.J[p.b['R Foot']].y)||-1;
    // bag front (its -z) faces the way the body faces
    const m=new THREE.Matrix4().makeBasis(new THREE.Vector3(-fw,0,0).negate(),new THREE.Vector3(0,0,1),new THREE.Vector3(0,-fw,0));if(m.determinant()<0)m.makeBasis(new THREE.Vector3(-fw,0,0),new THREE.Vector3(0,0,1),new THREE.Vector3(0,-fw,0));
    m.setPosition(j.x,j.y-fw*(p.d.name.includes('Female')?11:13.5),j.z-4);this.bag.matrix.copy(a.W).multiply(a.M[k]).multiply(m);this.bag.matrixWorldNeedsUpdate=true}
}
// Woman 1 wears a pink jacket that looks like skin to athlete.js. This tells the two apart by their place in the picture.
export function jacket(m){const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);s.fragmentShader=s.fragmentShader.replace('bool sk=','vec2 ju=vec2(vMapUv.x,1.-vMapUv.y);bool jk=ju.x<.665&&ju.y<.8&&!(ju.y<.3&&(ju.x<.21||ju.x>.46));bool sk=!jk&&')};m.customProgramCacheKey=()=>'ui-jacket'}
// the live 3D picture on the start screen
// The preview has its own canvas and its own pictures: slim.js takes the pictures of the game out of the page.
// It stands at x = 1200, where the ground height that every shader adds is 0
export function preview(cv,look){let r,p,raf=0,turn=.5,drag=null,last=0,dead=false;const own=[],X=1200,world=new THREE.Scene(),scene=new THREE.Group(),cam=new THREE.PerspectiveCamera(26,1,.1,20);scene.position.x=X;world.add(scene);cam.position.set(X,1.12,4.5);cam.lookAt(X,.93,0);
  const mine=t=>{const q=new THREE.Texture(t.image);q.colorSpace=t.colorSpace;q.anisotropy=t.anisotropy;q.needsUpdate=true;own.push(q);return q},
   // not one of the people on the campus: cull.js would give it the simple body for far away
   alone=f=>{const all=Squad.all;Squad.all=null;try{return f()}finally{Squad.all=all}};
  scene.add(new THREE.HemisphereLight('#ffffff','#b9b39d',1.5));const s=new THREE.DirectionalLight('#fff3df',2.7);s.position.set(2.200,4,3.500);s.castShadow=true;s.shadow.mapSize.set(1024,1024);Object.assign(s.shadow.camera,{left:-1.500,right:1.500,top:2.200,bottom:-.5});scene.add(s,s.target);const f=new THREE.DirectionalLight('#cfe0ff',1.1);f.position.set(-3,2,-2);scene.add(f,f.target);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(.72,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#d9d4c2',roughness:1}));fl.receiveShadow=true;scene.add(fl);
  const loop=t=>{raf=requestAnimationFrame(loop);if(!cv.offsetParent||t-last<30)return;const dt=Math.min(.1,(t-last)/1000);last=t;if(!r){r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.shadowMap.enabled=true}
    const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){r.setPixelRatio(d);r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=Math.max(4.500,1.95/cam.aspect);cam.updateProjectionMatrix()}
    if(p){if(!drag)turn+=dt*.35;p.a.f=-Math.PI/2+turn;p.a.h=0;p.update(dt)}r.render(world,cam)};
  cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(drag!=null){turn+=(e.clientX-drag)*.012;drag=e.clientX}});for(const q of['pointerup','pointercancel'])cv.addEventListener(q,()=>drag=null);
  kits().then(P=>{if(dead)return;p=alone(()=>new Person(P.map(q=>({...q,map:mine(q.map)})),look));scene.add(p.g);cv.closest('.stage')?.classList.add('ready')}).catch(e=>console.error(e));raf=requestAnimationFrame(loop);
  return{set:l=>alone(()=>p?.set(l)),end(){dead=true;cancelAnimationFrame(raf);for(const t of own)t.dispose();r?.dispose();r?.forceContextLoss()}}}
