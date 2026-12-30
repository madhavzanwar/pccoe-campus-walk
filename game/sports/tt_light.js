// Light of the hostel top floor room (gym, table tennis, carrom) for each time of day.
// One sun with a real shadow comes through the windows. By night the same lamp shines down softly as the tubes. Six wide lamps without shadow are the glow of windows or tubes.
// While you are in this room the campus sun and six campus lamps are switched off and these take their place. The number of lamps stays the same, so nothing gets slower and no material is made new.
import * as THREE from 'three';
const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k),V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const WIN={h0:2.02,h1:2.9,first:-13.25,step:2.95,half:1.2,door:2.2},TUBE_X=[-13,-9,-5,-.2,4.2,9.1,13],TUBE_Y=[-5.4,.4,5.6];
// dir: towards the sun, in room metres [east, north, up]. Morning sun looks in on the north side, evening sun on the south side.
const MODES=[
 {dir:[.42,.9,.4],sun:C('#ffe6bd'),s:17,shade:1,hemi:1.02,fill:C('#e6effb'),f:1.75,fy:6.6,fh:2.3,wall:.56,floor:.4,tube:.35,winN:C('#fff6e4',7),winS:C('#dbeaff',5),t1:.32,t2:.3,strip:.27,blob:.6,sky:C('#ffffff',2.3),grey:0,glare:1,night:0,refl:C('#eaf3ff',2.4)},
 {dir:[-.5,-.86,.148],sun:C('#ff9444'),s:14,shade:1,hemi:.74,fill:C('#ffdcb8'),f:1.6,fy:5.6,fh:2.4,wall:.42,floor:.28,tube:5,winN:C('#e8c0b0',2),winS:C('#ff9a50',5),t1:2.3,t2:.16,strip:.15,blob:.6,sky:C('#ffb58c',1.45),grey:.25,glare:1.3,night:0,refl:C('#ffb884',1.7)},
 {dir:[0,0,1],sun:C('#fff3dc'),s:2.1,shade:.85,hemi:.48,fill:C('#fff2dc'),f:1.65,fy:4.6,fh:2.55,wall:.36,floor:.24,tube:10,winN:C('#1a2540',.3),winS:C('#1a2540',.3),t1:2.6,t2:2.6,strip:.16,blob:.75,sky:C('#ffffff',.02),grey:0,glare:0,night:1,refl:C('#141d33',.5)},
 {dir:[0,0,1],sun:C('#f4f4ee'),s:1.2,shade:.8,hemi:.7,fill:C('#dfe8ee'),f:1.45,fy:6,fh:2.4,wall:.38,floor:.27,tube:7,winN:C('#c4d0d8',2.6),winS:C('#c4d0d8',2.6),t1:2.3,t2:2.3,strip:.12,blob:.7,sky:C('#c3ccd2',1.15),grey:.85,glare:0,night:0,refl:C('#b9c6d0',1.2)}];
// what shiny things see: a small box with tubes and bright window strips
function around(o){const s=new THREE.Scene(),m=(c,k)=>new THREE.MeshBasicMaterial({color:C(c,k),side:THREE.BackSide}),w=o.wall;s.add(new THREE.Mesh(new THREE.BoxGeometry(24,4,14),[m('#efe8d8',w),m('#efe8d8',w),m('#eeece6',w*1.05),m('#cfc4b4',o.floor),m('#efe8d8',w),m('#efe8d8',w)]));
  const g=new THREE.BoxGeometry(1.5,.05,.25),b=new THREE.BoxGeometry(2.1,.8,.05);for(const z of[-4,0,4]){const q=new THREE.MeshBasicMaterial({color:C('#fff6e6',z&&o.t2<1?.6:o.tube)});for(const x of[-9,-4.5,0,4.5,9]){const t=new THREE.Mesh(g,q);t.position.set(x,1.9,z);s.add(t)}}
  for(const[z,c]of[[-6.9,o.winN],[6.9,o.winS]]){const q=new THREE.MeshBasicMaterial({color:c});for(let x=-10.4;x<11;x+=2.6){const t=new THREE.Mesh(b,q);t.position.set(x,1.05,z);s.add(t)}}return s}
// tubes and windows mirrored in the shiny floor tiles
export function shinyFloor(m,cx,cz,tables,U){const f=n=>n.toFixed(3);m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vRm;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>\nvRm=(modelMatrix*vec4(transformed,1.)).xyz-vec3(${f(cx)},0.,${f(cz)});`);
  s.fragmentShader=`varying vec3 vRm;uniform float uT1,uT2;uniform vec3 uSkyR;
float slot(float a,float h,float b){return smoothstep(-h-b,-h+b,a)-smoothstep(h-b,h+b,a);}
vec3 upThere(vec3 p,vec3 r){float b=.02,free=1.;vec3 q=p+r*(.74/r.y);${tables.map(([x,y])=>`free*=1.-slot(q.x-(${f(x)}),.76,.03)*slot(q.z+(${f(y)}),1.37,.03);`).join('')}
 float tc=3.24/r.y,tw=(r.z>0.?7.96-p.z:-7.96-p.z)/(abs(r.z)<1e-4?1e-4:r.z);if(tc<tw){vec3 c=p+r*tc;b+=tc*.012;float o=0.;${TUBE_X.map(x=>{const turn=x===4.2||x===9.1;return TUBE_Y.map(y=>`o+=slot(c.x-(${f(x)}),${turn?'.06':'.71'},b)*slot(c.z+(${f(y)}),${turn?'.71':'.06'},b)*${y===.4?'uT1':'uT2'};`).join('')}).join('')}return vec3(1.,.96,.88)*o*3.6*free;}
 vec3 c=p+r*tw;b+=tw*.01;float u=mod(c.x-(${f(WIN.first-WIN.step/2)}),${f(WIN.step)})-${f(WIN.step/2)};return uSkyR*slot(c.y-${f((WIN.h0+WIN.h1)/2)},${f((WIN.h1-WIN.h0)/2)},b)*slot(u,${f(WIN.half)},b)*step(abs(c.x),14.6)*(r.z>0.?step(${f(WIN.door)},abs(c.x)):1.)*free;}
`+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 vd=normalize(vRm-(cameraPosition-vec3(${f(cx)},0.,${f(cz)}))),rr=vec3(vd.x,max(.02,-vd.y),vd.z);float fr=.06+.75*pow(1.-clamp(-vd.y,0.,1.),4.5);outgoingLight+=upThere(vRm,rr)*fr-reflectedLight.directSpecular*.8;outgoingLight=max(outgoingLight,vec3(0.));}
#include <opaque_fragment>`)}}
// the view in the windows: painted distance by day, glow of the sun, dark sky with small city lights by night
export function skyWindow(t){return new THREE.ShaderMaterial({uniforms:{t:{value:t},tint:{value:C('#fff')},gain:{value:C('#fff')},sun:{value:V(0,1,0)},sunC:{value:C('#fff',0)},night:{value:0},grey:{value:0}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform sampler2D t;uniform vec3 gain,sun,sunC;uniform float night,grey;varying vec3 w;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec3 d=normalize(w-cameraPosition);float u=atan(d.z,d.x)/6.2831853+.5,v=.4+asin(clamp(d.y,-1.,1.))*.62;vec3 c=textureGrad(t,vec2(u,clamp(v,.01,.99)),vec2(.0008,0.),vec2(0.,.003)).rgb;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),grey)*gain;
float a=max(dot(d,sun),0.);c+=sunC*(pow(a,900.)*14.+pow(a,60.)*1.2+pow(a,8.)*.35);
if(night>.5){c+=mix(vec3(.06,.045,.04),vec3(.006,.012,.034),smoothstep(.39,.5,v));vec2 q=vec2(u*1300.,v*420.),i=floor(q),f=fract(q)-.5;float h=hs(i),low=.8*(1.-smoothstep(.4,.475,v));if(h>.84&&hs(i.yx+3.)<low){float k=(1.-smoothstep(.12,.42,length(f)));c+=k*(.6+1.6*hs(i+7.))*mix(vec3(1.,.62,.26),vec3(.85,.92,1.),step(.93,h));}if(h>.996)c+=(1.-smoothstep(.05,.3,length(f)))*.3*smoothstep(.45,.55,v);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})}
export function roomSun(ctx,r,mats){const[CX,CY]=r.c,R=ctx.R,W=r.w/2,D=r.d/2,H=r.h,scene=ctx.scene;
  const pm=new THREE.PMREMGenerator(R),bake=k=>{const s=around(MODES[k]),t=pm.fromScene(s,.03);s.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[]))m.dispose()});return t},box=bake(0);
  // the picture inside `box` is replaced at each change, so every material keeps the same envMap
  const cp=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;void main(){gl_FragColor=texelFetch(t,ivec2(gl_FragCoord.xy),0);}',depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending}),qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2),cp),qs=new THREE.Scene(),qc=new THREE.Camera();qd.frustumCulled=false;qs.add(qd);
  const fill=k=>{const n=bake(k),o=R.getRenderTarget(),a=R.shadowMap.needsUpdate;cp.uniforms.t.value=n.texture;R.setRenderTarget(box);R.render(qs,qc);R.setRenderTarget(o);R.shadowMap.needsUpdate=a;n.dispose()};
  const g=new THREE.Group();r.g.add(g);const sun=new THREE.DirectionalLight('#fff',0);sun.castShadow=true;sun.target.position.set(CX,1,-CY);g.add(sun,sun.target);
  const lamps=[];for(const x of[-10.2,.4,10])for(const s of[1,-1]){const l=new THREE.PointLight('#fff',0,34,.45);l.userData={x,s};lamps.push(l);g.add(l)}
  const main=[],own=new Set(),keep=new Map();let at=-1,q=-1,inT=0;const hemi=scene.children.find(o=>o.isHemisphereLight),campus=()=>scene.children.filter(o=>o.isDirectionalLight&&o.castShadow||o.isPointLight&&o!==ctx.light);
  // change a value of the campus light only while we are here, and remember what it should be outside
  const over=(o,k,v)=>{let e=keep.get(o);if(!e)keep.set(o,e={k,out:o[k],mine:v});else if(o[k]!==e.mine)e.out=o[k];e.mine=o[k]=v},back=()=>{for(const[o,e]of keep)if(o[e.k]===e.mine)o[e.k]=e.out;keep.clear()};
  const casters=direct=>{const noCast=new Set([mats.view,mats.glass,mats.net,mats.tile,mats.rub,mats.glow,mats.glow2]);r.g.traverse(o=>{o.castShadow=o===sun});/* the plain walls behind ours have no windows and would keep the sun out */scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m?.envMap===box.texture)o.castShadow=false;if(!m||m.envMap!==box.texture||m.transparent||noCast.has(m)||o.geometry.type==='PlaneGeometry'||q>1&&o.isInstancedMesh)return;o.castShadow=m===mats.strip||m===mats.wall?direct:true})};
  const v=V(),inv=new THREE.Matrix4();
  const aim=(d,sharp)=>{const s=sun.shadow,c=s.camera;sun.position.copy(sun.target.position).addScaledVector(d,30);g.updateMatrixWorld(true);c.position.copy(sun.position);c.up.set(0,1,0);c.lookAt(sun.target.position);c.updateMatrixWorld();inv.copy(c.matrixWorld).invert();const lo=V(1e9,1e9,1e9),hi=V(-1e9,-1e9,-1e9);for(const x of[-W,W])for(const y of[0,H])for(const z of[-D,D]){v.set(CX+x,y,-CY+z).applyMatrix4(inv);lo.min(v);hi.max(v)}
    c.left=lo.x-.1;c.right=hi.x+.1;c.bottom=lo.y-.1;c.top=hi.y+.1;c.far=-lo.z+.5;c.near=d.y>.99?-hi.z+.52:Math.max(.1,-hi.z-.5);c.updateProjectionMatrix();s.map?.dispose();s.map=null;const n=sharp?[3072,2048,1024][q]:512;s.mapSize.set(n,n);s.bias=sharp?-.0006:-.004;s.normalBias=sharp?.012:.05;R.shadowMap.needsUpdate=true};
  const set=T=>{const o=MODES[T],d=V(o.dir[0],o.dir[2],-o.dir[1]).normalize();if(T!==inT){fill(T);inT=T}sun.color.copy(o.sun);sun.intensity=o.s;sun.shadow.intensity=o.shade;aim(d,!o.night&&d.y<.99);casters(d.y<.99);
    for(const l of lamps){l.color.copy(o.fill);l.intensity=o.f;l.position.set(CX+l.userData.x,o.fh,-(CY+l.userData.s*o.fy))}
    mats.glow.emissiveIntensity=o.t1;mats.glow2.emissiveIntensity=o.t2;mats.strip.emissiveIntensity=o.strip;mats.sh.opacity=o.blob;const U=mats.U;U.uT1.value=o.t1;U.uT2.value=o.t2;U.uSkyR.value.copy(o.refl);const w=mats.view.uniforms;w.gain.value.copy(o.sky);w.sun.value.copy(d);w.sunC.value.copy(o.sun).multiplyScalar(o.glare);w.night.value=o.night;w.grey.value=o.grey};
  // called once each frame from game.js with the room you are in
  ctx.lit=(room,T)=>{if(room?.id!==r.id){if(at>=0){back();at=-1}return}const Q=ctx.quality();if(at!==T||q!==Q){q=Q;at=T;set(T)}
    ctx.light.intensity=0;over(hemi,'intensity',MODES[T].hemi);let n=0;if(!main.length)main.push(...campus());for(const l of main)if(l.isDirectionalLight||n++<lamps.length)over(l,'visible',false)};
  return box.texture}
