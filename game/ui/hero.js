// The dressed character uses the same movement pose as the plain player.
// Only the body model, clothes and bag are different. One pose for both
// avoids the custom character ignoring a jump, mantle or scooter grip.
import {Person} from './person.js';
const POSE=['x','y','h','f','clip','clip2','mix','rate','t','lean','side','twist','crouch','look','pitch','R','L','RF','LF'];
export function copyHeroPose(source,target){for(const k of POSE)target[k]=source[k]}
export function heroSwap(G,look){
  const plain=G.ctx.hero,old=plain?.g,source=plain?.a[0];
  if(!old||!source){console.warn('own character not found, keeping the plain one');return{set(){},people:null}}
  old.children[0].visible=false;const p=new Person(G.ctx.PP,look);p.g.visible=false;G.scene.add(p.g);
  // The plain player was posed during tick(). Copy its exact phase and
  // world-space IK targets, not a second animation clock.
  const sync=()=>{p.g.visible=old.visible;p.g.position.copy(old.position);if(!old.visible)return;
    copyHeroPose(source,p.a);p.update(0);p.g.updateMatrixWorld(true)};
  const was=G.scene.onBeforeRender;G.scene.onBeforeRender=function(...q){was?.apply(this,q);sync()};
  G.ctx.look={...look};return{set:l=>{p.set(l);G.ctx.look={...l};sync()},person:p,sync}}
