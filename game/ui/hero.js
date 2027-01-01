// Your own character in the game, wearing your choices. game.js makes a plain one; this hides it and stands in the same place.
// It runs inside scene.onBeforeRender, so it is never a frame late.
import * as THREE from 'three';
import {Person} from './person.js';
export function heroSwap(G,look){
  const old=G.scene.children.find(o=>o.type==='Group'&&o.children.length===1&&o.children[0].isInstancedMesh&&o.children[0].count===1&&o.children[0].geometry.attributes.shirt);
  if(!old){console.warn('own character not found, keeping the plain one');return{set(){},people:null}}
  old.children[0].visible=false;const p=new Person(G.ctx.PP,look),a=p.a,V=(x,y,z)=>new THREE.Vector3(x,y,z);p.g.visible=false;G.scene.add(p.g);a.f=0;let last=performance.now(),mix=0,px=0,py=0,mv=null;
  const turn=(f,g,k)=>f+Math.atan2(Math.sin(g-f),Math.cos(g-f))*Math.min(1,k);
  const step=()=>{const n=performance.now(),dt=Math.min(.05,(n-last)/1000);if(dt<.002)return;last=n;p.g.visible=old.visible;p.g.position.y=old.position.y;const me=G.me,dx=me.x-px,dy=me.y-py;px=me.x;py=me.y;if(!old.visible)return;const head=me.yaw+Math.PI/2,fx=Math.cos(head),fy=Math.sin(head),v=Math.abs(me.v||0);
    if(Math.hypot(dx,dy)>.004&&Math.hypot(dx,dy)<2)mv=Math.atan2(dy,dx);
    if(me.mode==='ride'){Object.assign(a,{f:head,x:me.x-fx*.12,y:me.y-fy*.12,h:.27,clip:'sit',clip2:null,mix:0,rate:.4,lean:.12});const S=V(-fy,0,-fx);for(const[s,k]of[['L',1],['R',-1]])a[s]={w:1,p:V(me.x+fx*.52,1.05,-(me.y+fy*.52)).addScaledVector(S,.29*k)};for(const[s,k]of[['LF',1],['RF',-1]])a[s]={w:1,p:V(me.x+fx*.32,.5,-(me.y+fy*.32)).addScaledVector(S,.13*k)}}
    else{a.R=a.L=a.RF=a.LF=null;a.lean=0;a.h=.05;a.x=me.x;a.y=me.y;a.f=turn(a.f,v>.4&&mv!=null?mv:head,dt*10);const run=v>4.2;mix+=(Math.min(1,v/1.5)-mix)*Math.min(1,dt*9);a.clip='idle';a.clip2=run?'fast':v>2?'jog':'walk';a.mix=mix;a.rate=v>.3?v/{fast:5.84,jog:2.41,walk:1.01}[a.clip2]:1}
    a.crouch=Math.min(.12,G.jumpHeight*.35);
    p.update(dt);p.g.updateMatrixWorld(true)};
  const was=G.scene.onBeforeRender;G.scene.onBeforeRender=function(...q){was?.apply(this,q);step()};
  // other files can read the choices from ctx.look, for example the person who plays badminton
  G.ctx.look={...look};return{set:l=>{p.set(l);G.ctx.look={...l}},person:p}}
