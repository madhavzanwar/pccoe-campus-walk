// Leaves out what cannot be seen from where you stand: tiny far things, things behind a building, shadows that fall outside the view, shadows of tiny things and of far people.
// Things are hidden with the layer mask, so it never fights with the modules that switch `visible` on and off.
import * as THREE from 'three';
import {LIST} from './campus.js';
import {rise,lift} from './land.js';
import {ccw} from './build.js';
import {extra,simple} from './speed.js';
const UP=2.2;// the ground may lift things by this much (land.js), and leaves move a little
function split(o,size){const g=o.geometry,P=g.attributes.position.array,I=g.index.array,by=new Map();if(g.attributes.position.isInterleavedBufferAttribute)return;
 for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,k=Math.floor((P[a]+P[b]+P[c])/3/size)+','+Math.floor((P[a+2]+P[b+2]+P[c+2])/3/size);let l=by.get(k);if(!l)by.set(k,l=[]);l.push(I[i],I[i+1],I[i+2])}
 // squares with only a few triangles are not worth a drawing of their own
 {const few=[...by].filter(e=>e[1].length<3600);if(few.length>1){const l=[];for(const[k,q]of few){by.delete(k);for(const i of q)l.push(i)}by.set('rest',l)}}
 if(by.size<2)return;const v=new THREE.Vector3();
 for(const l of by.values()){const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(l);const b=new THREE.Box3();for(const i of l)b.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(q,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.name=o.name;o.add(m)}
 g.setDrawRange(0,0);o.castShadow=false;o.layers.disable(0)}
// ROWS. Trees, lamps and railings stand in squares of the map, and the same shape is drawn again for every square that you see. Each drawing costs the processor time, however small it is.
// So the copies of all squares that are seen go into one mesh for each shape, and into a second one for the shadows. The squares themselves are not drawn any more, they only say what is needed.
function makeRows(scene){const by=new Map(),rows=[],plain=THREE.Object3D.prototype,one=new THREE.Matrix4();
 const take=(o,open)=>{if(o.isInstancedMesh&&open&&!o.children.length&&o.frustumCulled&&!Array.isArray(o.material)&&!o.material.transparent&&!o.morphTexture&&o.count>0&&o.count<1500&&o.instanceMatrix.usage===THREE.StaticDrawUsage&&o.onBeforeRender===plain.onBeforeRender&&o.onBeforeShadow===plain.onBeforeShadow&&o.matrixWorld.equals(one)&&!Object.values(o.geometry.attributes).some(a=>a.isInstancedBufferAttribute)){
   const k=[o.geometry.uuid,o.material.uuid,o.customDepthMaterial?.uuid,o.castShadow,o.receiveShadow,o.renderOrder,o.name,!!o.instanceColor].join();(by.get(k)||by.set(k,[]).get(k)).push(o)}
  if(o.visible)for(const c of o.children)take(c,true)};/* what is hidden now belongs to a room */take(scene,true);
 const all=new Map();
 for(const l of by.values()){if(l.length<3)continue;const o=l[0],cap=l.reduce((n,q)=>n+q.instanceMatrix.count,0);
  const make=shade=>{const m=new THREE.InstancedMesh(o.geometry,o.material,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(o.instanceColor){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage)}
   m.customDepthMaterial=o.customDepthMaterial;m.castShadow=shade;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.name=o.name;m.frustumCulled=m.matrixAutoUpdate=m.visible=false;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);m.count=0;scene.add(m);return{m,now:[],was:[],n:0}};
  const r={see:make(false),shade:o.castShadow?make(true):null};rows.push(r);for(const q of l)all.set(q,r)}
 // puts the copies of the squares in h.now into the mesh. What stands there already is left alone
 const fill=h=>{const{m,now,was}=h,A=m.instanceMatrix.array,C=m.instanceColor?.array;let i=0,k=0;for(;i<now.length&&was[i*3]===now[i]&&was[i*3+1]===now[i].count&&was[i*3+2]===now[i].instanceMatrix.version;i++)k+=now[i].count;
  if(i<now.length){const from=k;for(;i<now.length;i++){const q=now[i],n=q.count,a=q.instanceMatrix.array;A.set(n*16===a.length?a:a.subarray(0,n*16),k*16);if(C){const c=q.instanceColor.array;C.set(n*3===c.length?c:c.subarray(0,n*3),k*3)}was[i*3]=q;was[i*3+1]=n;was[i*3+2]=q.instanceMatrix.version;k+=n}
   for(const[a,z]of[[m.instanceMatrix,16],[m.instanceColor,3]])if(a){a.addUpdateRange(from*z,(k-from)*z);a.needsUpdate=true}}
  was.length=now.length*3;m.count=k;m.visible=k>0;now.length=0};
 let on=true;
 // A square is taken over when it is first seen with layer 0. Until then it waits for another file that shows new things step by step
 const mine=new Set(),open=q=>{if(mine.has(q))return true;if(!q.layers.isEnabled(0))return false;q.layers.disable(0);mine.add(q);return true};
 return{all,open,count:rows.length,see(){for(const r of rows)fill(r.see)},shade(){for(const r of rows)if(r.shade)fill(r.shade)},rest(){for(const r of rows)if(r.shade)r.shade.m.visible=false},
  // for another camera, as in the mirror of the wet road, every square is drawn by itself
  use(v){if(v===on)return;on=v;for(const q of mine)if(v)q.layers.disable(0);else q.layers.enable(0);if(!v)for(const r of rows)r.see.m.visible=false}}}
export function makeCull(scene,cam,squads){
 const s=new THREE.Sphere(),F=new THREE.Frustum(),M=new THREE.Matrix4(),people=[],off=new Set(),box=new THREE.Box3();let t=1,R=null,fresh=true,sun=null;
 scene.traverse(o=>{if(!sun&&o.isDirectionalLight&&o.castShadow&&o.parent===scene)sun=o;/* the rooms have their own lamps */if(!o.isMesh||o.isSkinnedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(o.isInstancedMesh&&g.boundingSphere.radius<.25)o.castShadow=false;
  // a see-through sheet with two sides was drawn two times, and each time its shader was looked up again
  for(const m of[].concat(o.material))if(m.transparent&&m.side===THREE.DoubleSide&&!m.depthWrite)m.forceSinglePass=true});
 for(const q of squads)for(const{m}of q.set)if(m.castShadow)people.push(m);

 // A mesh that covers the whole campus is always in view, and all its triangles are drawn, twice with the shadow. It becomes squares of `size` metres that share its points.
 const big=[];scene.traverse(o=>{const g=o.geometry;if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&o.frustumCulled&&g.index&&!g.isInstancedBufferGeometry&&!o.material.transparent&&!o.customDepthMaterial&&!o.children.length&&g.index.count>60000&&g.boundingSphere?.radius>60&&g.drawRange.count===Infinity)big.push(o)});
 for(const o of big)split(o,o.geometry.boundingSphere.radius>700?400:120);

 // BUILDINGS THAT HIDE THINGS. Seen from above each building is a wedge of the view. What lies in the wedge, beyond the wall and below its top, is hidden.
 // A wall with an opening (gap) hides nothing, and neither does the building on posts (base).
 const walls=LIST.filter(b=>!b.base&&b.o).map(b=>{const p=ccw(b.p),n=b.p.length,gap=i=>!!(b.o.gap||b.per?.[i]?.gap),E=p.map((a,i)=>{const e=p[(i+1)%n],k=b.p.indexOf(a),j=b.p.indexOf(e),id=Math.min(k,j)===0&&Math.max(k,j)===n-1?n-1:Math.min(k,j);return{a,e,gap:gap(id)}});
  return{b,p,E,whole:!E.some(q=>q.gap),mesh:scene.getObjectByName(b.id)}}).filter(w=>w.mesh);
 let zones=[],high=0,X=1e9,Y=0;
 const zone=(a,e,far,nx,ny,min,max,h)=>{const la=Math.hypot(...a),le=Math.hypot(...e);return{ax:-a[1]/la,ay:a[0]/la,ex:e[1]/le,ey:-e[0]/le,nx,ny,far,min,max,h}};// a = right side, e = left side of the wedge
 const scan=(up=0)=>{zones=[];X=cam.position.x;Y=-cam.position.z;high=cam.position.y+up;const eye=high-rise(X,Y);if(eye<.3||eye>90)return;
  for(const{b,p,E,whole,mesh}of walls){if(!mesh.visible||!mesh.parent)continue;const q=p.map(v=>[v[0]-X,v[1]-Y]),h=(b.y||0)+b.h-.3;let inn=false,m=1e9,far=0;
   for(let i=0,j=q.length-1;i<q.length;j=i++){const u=q[i],v=q[j];if(u[1]>0!==v[1]>0&&0<(v[0]-u[0])*-u[1]/(v[1]-u[1])+u[0])inn=!inn;m=Math.min(m,Math.hypot(...u));far=Math.max(far,Math.hypot(...u))}
   if(inn){zones=[];return}/* inside a house: hide nothing */if(m>260)continue;
   const c=[0,0];for(const v of q){c[0]+=v[0]/q.length;c[1]+=v[1]/q.length}let lo=9,hi=-9,A,B;for(const v of q){const g=Math.atan2(c[0]*v[1]-c[1]*v[0],c[0]*v[0]+c[1]*v[1]);if(g<lo){lo=g;A=v}if(g>hi){hi=g;B=v}}
   let near=1e9;E.forEach((w,i)=>{const u=q[i],v=q[(i+1)%q.length],dx=v[0]-u[0],dy=v[1]-u[1],L=Math.hypot(dx,dy),k=Math.max(0,Math.min(1,-(u[0]*dx+u[1]*dy)/L/L)),d=Math.hypot(u[0]+dx*k,u[1]+dy*k),nx=-dy/L,ny=dx/L,o=nx*u[0]+ny*u[1];near=Math.min(near,d);if(w.gap||L<4||o<.4||o*L<.07*d*d)return;/* only walls that face you and fill a good part of the view */zones.push(zone(u,v,o,nx,ny,d,Math.max(Math.hypot(...u),Math.hypot(...v)),h))});
   if(whole&&hi-lo<2.6&&hi-lo>.07){const l=Math.hypot(...c);zones.push(zone(A,B,far,c[0]/l,c[1]/l,near,far,h))}}};
 // P = [x,y,...] on the map, r = room round each point, top = height of the highest one
 const hidden=(P,r,top)=>{r+=.35;top+=UP;for(const z of zones){let lo=1e9,hi=0,ok=true;for(let i=0;i<P.length;i+=2){const x=P[i]-X,y=P[i+1]-Y;if(x*z.ax+y*z.ay<r||x*z.ex+y*z.ey<r||x*z.nx+y*z.ny-r<z.far){ok=false;break}const d=Math.hypot(x,y);if(d<lo)lo=d;if(d>hi)hi=d}
   if(!ok)continue;const k=top-high;if(high+(k>0?k*Math.min(1,z.max/Math.max(.1,lo-r)):k*Math.min(1,z.min/(hi+r)))<z.h)return true}return false};
 // the place of a thing on the map: a ball, or for a big thing that never changed its box
 const known=new WeakMap(),pt=[0,0],place=o=>{const b=o.boundingSphere||o.geometry.boundingSphere;if(!b||!(b.radius>=0))return null;s.copy(b).applyMatrix4(o.matrixWorld);pt[0]=s.center.x;pt[1]=-s.center.z;const up=lift(o,pt[0],pt[1]);s.center.y+=up;/* the ground lifts it, more or less at the ends of a big thing */if(s.radius>4)s.radius+=Math.min(16,s.radius*.1);if(s.radius<4)return[pt,s.radius,s.center.y+s.radius,s.center.y-s.radius];
  const a=o.geometry.attributes.position,e=o.matrixWorld.elements,v=(a?.version||0)+(o.instanceMatrix?.version||0)*1e3+(o.count||0)*1e6;let k=known.get(o);
  if(!k||k.v!==v||k.x!==e[12]||k.y!==e[13]||k.z!==e[14]||k.a!==e[0]){const n=(k?.n||0)+1;k={v,n,x:e[12],y:e[13],z:e[14],a:e[0],P:null};known.set(o,k);if(n<4&&a&&!o.geometry.isInstancedBufferGeometry){if(o.isInstancedMesh){o.computeBoundingBox();box.copy(o.boundingBox)}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.copy(o.geometry.boundingBox)}box.applyMatrix4(o.matrixWorld);const l=box.min,m=box.max;if(isFinite(l.x+m.x)&&s.radius<l.distanceTo(m)*.65)/* a ball much bigger than the box: the shader moves the points, the box is wrong */{const c=[l.x,-l.z,m.x,-l.z,m.x,-m.z,l.x,-m.z];k.P=[c,0,m.y+Math.max(up,rise(c[0],c[1]),rise(c[2],c[3]),rise(c[4],c[5]),rise(c[6],c[7])),l.y]}}}
  return k.P||[pt,s.radius,s.center.y+s.radius,s.center.y-s.radius]};
 const show=(o,on)=>{if(on){if(off.delete(o))o.layers.enable(0)}else if(o.layers.isEnabled(0)){o.layers.disable(0);off.add(o)}};// a thing that another file has hidden stays hidden
 // Rows of small copies (lamps, pots, railings): `unit` = radius of the biggest copy. Copies that move or have no size yet are left alone (Infinity)
 const units=new WeakMap(),unit=o=>{const i=o.instanceMatrix,g=o.geometry.boundingSphere;if(!i||!g)return Infinity;const a=i.array;let u=units.get(i);if(!u||u.v!==i.version||u.n!==o.count){let m=0;if(!u||u.t<3)for(let k=0;k<o.count*16;k+=16)for(let j=k;j<k+12;j+=4)m=Math.max(m,a[j]*a[j]+a[j+1]*a[j+1]+a[j+2]*a[j+2]);units.set(i,u={v:i.version,n:o.count,t:(u?.t||0)+1,k:Math.sqrt(m)||Infinity})}return u.k*(g.center.length()+g.radius)};
 scene.updateMatrixWorld(true);const rows=makeRows(scene),gone=new Set();
 // less than about 2 dots high on high quality, 5 on low
 const FAR=[[110,400],[80,260],[45,150]],tiny=(r,d,o)=>r<1.2&&d>Math.max(FAR[extra.low][0],r*FAR[extra.low][1])*(off.has(o)||gone.has(o)?.92:1);/* a thing that is hidden comes back a little nearer, so nothing flickers at the limit */
 const small=o=>o.geometry.isInstancedBufferGeometry&&/blades$/.test(o.parent.name)&&cam.position.distanceTo(s.center)>36||/* grass fades out at 22 m (look.js). The dry grass of the wide ground was drawn from everywhere */!o.isSkinnedMesh&&!o.geometry.isInstancedBufferGeometry&&(o.isInstancedMesh?tiny(unit(o),cam.position.distanceTo(s.center)-s.radius,o):tiny(s.radius,cam.position.distanceTo(s.center),o));
 const each=(o,f)=>{if(!o.visible)return;if(o.isMesh&&o.frustumCulled)f(o);for(const c of o.children)each(c,f)};
 const look=o=>{const p=place(o);if(!p)return;const r=rows.all.get(o);if(!F.intersectsSphere(s))return;const on=!(small(o)||zones.length&&hidden(...p));if(!r)return show(o,on);if(!rows.open(o))return;if(on){r.see.now.push(o);gone.delete(o)}else gone.add(o)};

 // SHADOWS. A thing needs its shadow drawn only if the way of the shadow, from the thing to the ground, touches the view.
 const W=new THREE.Frustum(),dir=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),long=[];
 const wide=()=>{const m=(extra.every*3.2+3)/57.3,v=Math.min(1.45,cam.fov/114.6+m),h=Math.min(1.45,Math.atan(Math.tan(cam.fov/114.6)*cam.aspect)+m),y=Math.tan(v),x=Math.tan(h);W.setFromProjectionMatrix(M.makePerspective(-x,x,y,-y,1,1000).multiply(cam.matrixWorldInverse))};
 const falls=o=>{const p=place(o);if(!p)return true;if(small(o)||s.radius<.6&&cam.position.distanceTo(s.center)>Math.max(36,s.radius*170)||extra.low>1&&o.isInstancedMesh&&!o.geometry.isInstancedBufferGeometry&&unit(o)<1.2&&cam.position.distanceTo(s.center)-s.radius>25)return false;/* a head or a bag far away: its shadow is only a few dots */const r=s.radius+3,l=Math.max(0,s.center.y-rise(s.center.x,-s.center.z)+s.radius+8)/dir.y;A.copy(s.center);B.copy(A).addScaledVector(dir,-l);for(let i=0;i<4;i++){const q=W.planes[i];if(q.distanceToPoint(A)<-r&&q.distanceToPoint(B)<-r)return false}
  if(!zones.length||extra.every>3)return true;const[P,k,top]=p,sx=-dir.x*l,sy=dir.z*l;long.length=0;for(let i=0;i<P.length;i+=2)long.push(P[i],P[i+1],P[i]+sx,P[i+1]+sy);return!hidden(long,k+1.5,top)};
 const wrap=()=>{const m=R.shadowMap,draw=m.render;m.render=function(l,sc,c){if(!m.needsUpdate&&!m.autoUpdate)return draw.call(this,l,sc,c);const back=[];if(sun)dir.copy(sun.position).sub(sun.target.position).normalize();
   if(sc!==scene||c!==cam||l.length!==1||l[0]!==sun||dir.y<.05)for(const o of off){back.push(o,false);o.layers.enable(0)}/* a lamp in a room */
   else{wide();each(scene,o=>{if(!o.castShadow)return;const r=rows.all.get(o);if(r){if(rows.open(o)&&falls(o))r.shade.now.push(o);return}const a=o.layers.isEnabled(0);if(!a&&!off.has(o))return;const b=falls(o);if(a!==b){back.push(o,a);if(b)o.layers.enable(0);else o.layers.disable(0)}});rows.shade()}
   try{draw.call(this,l,sc,c)}finally{rows.rest();for(let i=0;i<back.length;i+=2)if(back[i+1])back[i].layers.enable(0);else back[i].layers.disable(0)}}};

 // Every picture: the places of all things are worked out one time (three.js did it again for each of the three renders), then the choice is made for the final place of the eye.
 scene.matrixWorldAutoUpdate=false;const was=scene.onBeforeRender;
 scene.onBeforeRender=function(r,sc,c,...q){if(!R){R=r;wrap()}if(extra.on){if(c!==cam)rows.use(false);return was?.call(this,r,sc,c,...q)}rows.use(c===cam);if(fresh||c!==cam)scene.updateMatrixWorld();
  if(c!==cam){for(const o of off)o.layers.enable(0);off.clear()}else{fresh=false;F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));scan();each(scene,look);rows.see()}was?.call(this,r,sc,c,...q)};
 // people: asked before the picture is drawn (see seen() in speed.js)
 const two=[0,0,0,0];extra.behind=(x,y,z,r)=>{if(!sun)return false;if(cam.position.x!==X||-cam.position.z!==Y){/* asked before stand() in game.js lifts the eye */scan(rise(cam.position.x,-cam.position.z))}if(!zones.length)return false;const l=2.2/Math.max(.15,(sun.position.y-sun.target.position.y)/200),k=l/200;two[0]=x;two[1]=-z;two[2]=x-(sun.position.x-sun.target.position.x)*k;two[3]=-z+(sun.position.z-sun.target.position.z)*k;return hidden(two,r,y+rise(x,-z)+1.2)};
 // players and other people of athlete.js: far ones get a simpler body, like the walkers of look.js
 const body=new Map(),far=[];for(const q of squads)for(const e of q.set){const g=e.m.geometry;if(g.index?.count>6000&&g.attributes.bi&&g.attributes.uv)far.push({m:e.m,p:e.p,l:[g],at:0})}
 const lite=(f,k)=>{if(f.l[k])return true;const g=f.l[0],id=f.p.d.name+g.index.count+','+g.attributes.position.count+','+k;let i=body.get(id);const fresh=!i;if(fresh)body.set(id,i=simple(g,f.p.d.ps,k>1?.075:.03).index);const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(i);q.boundingSphere=g.boundingSphere;q.userData=g.userData;f.l[k]=q;return!fresh};
 return dt=>{fresh=true;if((t+=dt)>.3){t=0;for(const m of people){const b=m.boundingSphere;m.castShadow=cam.position.distanceTo(b.center)-b.radius<35}
   for(const f of far){const b=f.m.boundingSphere,d=cam.position.distanceTo(b.center)-b.radius,k=d>70?2:d>25?1:0;if(k===f.at||f.m.geometry!==f.l[f.at])continue;const quick=lite(f,k);f.m.geometry=f.l[k];f.at=k;if(!quick){t=.28;break}/* one new body at a time */}}}}
