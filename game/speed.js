// Speed helpers. The graphics card should only get what you can see.
import {rise} from './land.js';
import * as THREE from 'three';
import {N8AOPass} from 'n8ao';
// Colouring dots on the screen costs the most. Two savings for every material:
// shadows read 4 points and blend them (it was 16), and matt things skip the mirror picture they hardly show.
{const C=THREE.ShaderChunk,put=(k,a,b)=>{const i=C[k].indexOf(a[0]),j=C[k].indexOf(a[1],i);if(i<0||j<0){console.warn('speed.js: three.js has changed, '+k+' left as it was');return}C[k]=C[k].slice(0,i)+b+C[k].slice(j)};
put('shadowmap_pars_fragment',['#elif defined( SHADOWMAP_TYPE_PCF_SOFT )','#elif defined( SHADOWMAP_TYPE_VSM )'],`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
 // radius over 1.5 (only the sun at high quality): the edge of a shadow is sharp at your feet and gets softer the higher the thing is that makes it
 if(shadowRadius>1.5){float ro=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,zb=0.,nb=0.;vec2 tz=vec2(1.)/shadowMapSize;
  for(int i=0;i<5;i++){float a=float(i)*2.4+ro,r=sqrt((float(i)+.5)/5.)*shadowRadius;float z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r*tz));if(z<shadowCoord.z){zb+=z;nb+=1.;}}
  if(nb<.5)shadow=1.;else{float w=clamp((shadowCoord.z-zb/nb)*419.*.009*shadowMapSize.x/190.,.75,shadowRadius);shadow=0.;for(int i=0;i<12;i++){float a=float(i)*2.4+ro,r=sqrt((float(i)+.5)/12.)*w;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r*tz,shadowCoord.z);}shadow/=12.;}
 }else{vec2 tx=vec2(1.)/shadowMapSize,su=shadowCoord.xy*shadowMapSize-.5,sf=fract(su),sb=(floor(su)+.5)*tx;
 shadow=mix(mix(texture2DCompare(shadowMap,sb,shadowCoord.z),texture2DCompare(shadowMap,sb+vec2(tx.x,0.),shadowCoord.z),sf.x),mix(texture2DCompare(shadowMap,sb+vec2(0.,tx.y),shadowCoord.z),texture2DCompare(shadowMap,sb+tx,shadowCoord.z),sf.x),sf.y);}
`);
const k='radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );';C.lights_fragment_maps=C.lights_fragment_maps.replace(k,'if(material.roughness<.6)'+k)}
// Leaves lie over each other many times. First only their distance is drawn (very cheap), then just the front leaf gets its colour.
export function front(list,m){const q=new THREE.MeshBasicMaterial({map:m.map,alphaTest:m.alphaTest,side:m.side,colorWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});q.onBeforeCompile=m.onBeforeCompile;q.customProgramCacheKey=()=>'front';
  for(const o of list){const c=new THREE.InstancedMesh(o.geometry,q,o.count);c.instanceMatrix=o.instanceMatrix;c.boundingSphere=o.boundingSphere;c.renderOrder=-6;c.name='front';o.parent.add(c);o.renderOrder=1}}
const S=new THREE.Sphere(),F=new THREE.Frustum(),M=new THREE.Matrix4(),V=new THREE.Vector3();
// Splits one big group of copies (trees, cars) into map squares, so squares behind you are skipped. `far` is a simpler shape used from `at` metres on.
const swaps=[];
export function cells(m,size=90,far=null,at=45){
  const by=new Map(),p=m.parent;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const k=Math.floor(M.elements[12]/size)+','+Math.floor(M.elements[14]/size);(by.get(k)||by.set(k,[]).get(k)).push(i)}
  const c=new THREE.Color(),out=[];for(const l of by.values()){const mk=g=>{const q=new THREE.InstancedMesh(g,m.material,l.length);l.forEach((i,n)=>{m.getMatrixAt(i,M);q.setMatrixAt(n,M);if(m.instanceColor){m.getColorAt(i,c);q.setColorAt(n,c)}});q.castShadow=m.castShadow;q.receiveShadow=m.receiveShadow;q.name=m.name;q.computeBoundingSphere();p.add(q);out.push(q);return q};
    const a=mk(m.geometry);if(far){const b=mk(far);b.visible=false;swaps.push([a,b,at])}}
  p.remove(m);m.dispose();return out}
export function swap(cam){const k=extra.low>1?.5:1;for(const[a,b,at]of swaps){const s=a.boundingSphere,near=s.center.distanceTo(cam.position)-s.radius<at*k;a.visible=near;b.visible=!near}}
// A simpler copy of a body: points that share a small box (in metres) and a bone become one point. Same data, fewer triangles. 3 cm is about one dot from 20 m away: half the triangles.
// The bodies are stored in centimetres. Counted as metres the box was far too small and nothing became simpler.
export function simple(g,unit,box=.03){const p=g.attributes.position;if(!g.boundingBox)g.computeBoundingBox();if((g.boundingBox.max.z-g.boundingBox.min.z)*unit>20)unit/=100;const b=g.attributes.bi,w=g.attributes.bw,u=g.attributes.uv,ix=g.index,rep=new Uint32Array(p.count),seen=new Map();
  for(let i=0;i<p.count;i++){let k=0;for(let n=1;n<4;n++)if(w.getComponent(i,n)>w.getComponent(i,k))k=n;const key=[Math.round(p.getX(i)*unit/box),Math.round(p.getY(i)*unit/box),Math.round(p.getZ(i)*unit/box),b.getComponent(i,k),Math.floor(u.getX(i)*5),Math.floor(u.getY(i)*5)].join();if(!seen.has(key))seen.set(key,i);rep[i]=seen.get(key)}
  const o=[],had=new Set();for(let i=0;i<ix.count;i+=3){const a=rep[ix.getX(i)],c=rep[ix.getX(i+1)],d=rep[ix.getX(i+2)];if(a===c||c===d||a===d)continue;const k=[a,c,d].sort((x,y)=>x-y).join();if(had.has(k))continue;had.add(k);o.push(a,c,d)}
  const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(o);return q}
export const lens=cam=>{cam.updateMatrixWorld();F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));return F};
// is a ball round (x,y,z) on screen, or so close that its shadow can be?
export const seen=(cam,x,y,z,r=1.6,near=22,max=190)=>{const d=V.set(x,y,z).distanceTo(cam.position);if(d>max)return 0;/* the ground lifts both the person and the eye */if(d>near)V.y+=rise(x,-z)-rise(cam.position.x,-cam.position.z);if(d>near&&(!F.intersectsSphere(S.set(V,r))||extra.behind?.(x,y,z,r)))return 0;return d};
// Shared by perf.js and cull.js. every = the shadow picture is drawn again after so many frames, low = quality in game.js (0 high, 1 medium, 2 low), on = the small extra renders below are running,
// behind(x,y,z,r) = is a person here hidden by a building, with his shadow (set by cull.js)
export const extra={every:2,low:0,on:false,behind:null};
// The soft shading (N8AO) draws see-through things two more times. It went through the whole campus six times to pick them out; now it keeps a list. The picture is the same.
{const P=N8AOPass.prototype,black=new THREE.Color(0,0,0),none=[];
if(!P.renderTransparency)console.warn('speed.js: n8ao has changed, its extra renders stay slow');
else P.renderTransparency=function(R){const sc=this.scene,q=this.depthCopyPass,old=R.getClearColor(new THREE.Color()),alpha=R.getClearAlpha(),depth=R.autoClearDepth,bg=sc.background,auto=sc.matrixWorldAutoUpdate,kids=sc.children;
  if(!this.pick||--this.wait<0){this.wait=10;this.pick=[];this.lamps=[];sc.traverse(o=>{if(o.isLight)this.lamps.push(o);else if(o.material&&(o.material.transparent||o.userData.cannotReceiveAO))this.pick.push(o)})}
  const soft=o=>{const m=o.material;return m.transparent&&!m.depthWrite&&!o.userData.treatAsOpaque||!!o.userData.cannotReceiveAO},hard=o=>{const m=o.material;return m.transparent&&m.depthWrite&&!o.userData.treatAsOpaque},
   on=(o,f)=>{for(;o;o=o.parent){if(!o.visible||o.material&&!f(o))return false;if(o===sc)return true}return false};
  sc.background=null;R.autoClearDepth=false;R.setClearColor(black,0);q.material.uniforms.depthTexture.value=this.beautyRenderTarget.depthTexture;q.material.uniforms.reverseDepthBuffer.value=R.capabilities.reversedDepthBuffer===true;extra.on=true;sc.matrixWorldAutoUpdate=false;
  for(const[to,f]of[[this.transparencyRenderTargetDWFalse,soft],[this.transparencyRenderTargetDWTrue,hard]]){R.setRenderTarget(to);R.clear(true,true,true);q.render(R);
   const l=this.pick.filter(o=>on(o,f));if(!l.length)continue;
   // only these things and the lamps hang on the scene for a moment, each without its own children
   const own=[];for(const o of l)if(o.children.length){own.push([o,o.children]);o.children=none}sc.children=[...this.lamps.filter(o=>on(o,f)),...l];
   try{R.render(sc,this.camera)}finally{sc.children=kids;for(const[o,c]of own)o.children=c}}
  extra.on=false;sc.matrixWorldAutoUpdate=auto;R.setClearColor(old,alpha);sc.background=bg;R.autoClearDepth=depth}}

// SHADERS. A shader that is not ready when something is drawn for the first time stops the game, on Windows for a tenth of a second and more.
// So all of them are prepared beside the game: here those that draw shadows (three.js prepares only the others) ...
const SIDE={[THREE.FrontSide]:THREE.BackSide,[THREE.BackSide]:THREE.FrontSide,[THREE.DoubleSide]:THREE.DoubleSide};
export function warmShadows(R,scene,cam){const by=new Map(),lamps=[],hold=new THREE.Object3D(),at=new THREE.Scene(),old=R.getRenderTarget(),rt=new THREE.WebGLRenderTarget(4,4);
  scene.traverseVisible(o=>{if(o.isLight)lamps.push(o)});
  scene.traverse(o=>{const d=o.isMesh&&o.castShadow&&o.customDepthMaterial;if(!d||Array.isArray(o.material))return;const k=d.uuid+!!o.isInstancedMesh+!!o.instanceColor+o.material.side+o.material.alphaTest;if(by.has(k))return;
    // the same settings that three.js gives it when it draws the shadow
    d.side=o.material.shadowSide??SIDE[o.material.side];d.alphaTest=o.material.alphaTest;d.map=o.material.map;d.alphaMap=o.material.alphaMap;const c=Object.create(o);c.material=d;c.children=[];by.set(k,c)});
  hold.children=[...by.values()];at.children=lamps;R.setRenderTarget(rt);try{R.compile(hold,cam,at)}finally{R.setRenderTarget(old);rt.dispose()}return by.size}
// ... and here each one that is ready is opened once: three.js asks the graphics card for a list of its inputs, and that waits too. Call it often, it does a few at a time.
const open=new WeakSet();
export function warm(R,ms=2){const t=performance.now();let left=0;for(const p of R.info.programs){if(open.has(p))continue;if(performance.now()-t>ms||!p.isReady()){left++;continue}p.getUniforms();p.getAttributes();open.add(p)}return left}
