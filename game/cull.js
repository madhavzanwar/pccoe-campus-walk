// Leaves out what cannot be seen from where you stand: tiny far things, shadows of tiny things and of far people.
// Tiny things are hidden with the layer mask, so it never fights with the modules that switch `visible` on and off.
import * as THREE from 'three';
export function makeCull(scene,cam,squads){
 const tiny=[],s=new THREE.Sphere(),people=[],at=new THREE.Vector3(1e9,0,0);let t=1;
 scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius;
  if(o.isInstancedMesh){if(r<.25)o.castShadow=false;return}
  if(o.frustumCulled&&r<1.2)tiny.push(o)});
 for(const q of squads)for(const{m}of q.set)if(m.castShadow)people.push(m);
 return dt=>{const c=cam.position,jump=at.distanceTo(c)>6;/* after a jump over the map: look again at once */if((t+=dt)<.3&&!jump)return;t=0;at.copy(c);if(jump)scene.updateMatrixWorld();
  for(const o of tiny){s.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);if(c.distanceTo(s.center)>Math.max(110,s.radius*400))o.layers.disable(0);else o.layers.enable(0)}
  for(const m of people){const b=m.boundingSphere;m.castShadow=c.distanceTo(b.center)-b.radius<35}}}
