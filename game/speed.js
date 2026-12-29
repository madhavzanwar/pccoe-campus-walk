// Speed helpers. The graphics card should only get what you can see.
import * as THREE from 'three';
const S=new THREE.Sphere(),F=new THREE.Frustum(),M=new THREE.Matrix4(),V=new THREE.Vector3();
// Splits one big group of copies (trees, cars) into map squares, so squares behind you are skipped. `far` is a simpler shape used from `at` metres on.
const swaps=[];
export function cells(m,size=90,far=null,at=45){
  const by=new Map(),p=m.parent;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const k=Math.floor(M.elements[12]/size)+','+Math.floor(M.elements[14]/size);(by.get(k)||by.set(k,[]).get(k)).push(i)}
  const c=new THREE.Color(),out=[];for(const l of by.values()){const mk=g=>{const q=new THREE.InstancedMesh(g,m.material,l.length);l.forEach((i,n)=>{m.getMatrixAt(i,M);q.setMatrixAt(n,M);if(m.instanceColor){m.getColorAt(i,c);q.setColorAt(n,c)}});q.castShadow=m.castShadow;q.receiveShadow=m.receiveShadow;q.name=m.name;q.computeBoundingSphere();p.add(q);out.push(q);return q};
    const a=mk(m.geometry);if(far){const b=mk(far);b.visible=false;swaps.push([a,b,at])}}
  p.remove(m);m.dispose();return out}
export function swap(cam){for(const[a,b,at]of swaps){const s=a.boundingSphere,near=s.center.distanceTo(cam.position)-s.radius<at;a.visible=near;b.visible=!near}}
// A simpler copy of a body: points that share a small box and a bone become one point. Same data, fewer triangles.
export function simple(g,unit,box=.075){const p=g.attributes.position,b=g.attributes.bi,w=g.attributes.bw,u=g.attributes.uv,ix=g.index,rep=new Uint32Array(p.count),seen=new Map();
  for(let i=0;i<p.count;i++){let k=0;for(let n=1;n<4;n++)if(w.getComponent(i,n)>w.getComponent(i,k))k=n;const key=[Math.round(p.getX(i)*unit/box),Math.round(p.getY(i)*unit/box),Math.round(p.getZ(i)*unit/box),b.getComponent(i,k),Math.floor(u.getX(i)*5),Math.floor(u.getY(i)*5)].join();if(!seen.has(key))seen.set(key,i);rep[i]=seen.get(key)}
  const o=[],had=new Set();for(let i=0;i<ix.count;i+=3){const a=rep[ix.getX(i)],c=rep[ix.getX(i+1)],d=rep[ix.getX(i+2)];if(a===c||c===d||a===d)continue;const k=[a,c,d].sort((x,y)=>x-y).join();if(had.has(k))continue;had.add(k);o.push(a,c,d)}
  const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(o);return q}
export const lens=cam=>{cam.updateMatrixWorld();F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));return F};
// is a ball round (x,y,z) on screen, or so close that its shadow can be?
export const seen=(cam,x,y,z,r=1.6,near=22,max=190)=>{const d=V.set(x,y,z).distanceTo(cam.position);if(d>max)return 0;if(d>near&&!F.intersectsSphere(S.set(V,r)))return 0;return d};
