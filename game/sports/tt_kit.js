// Small model maker: round tubes, soft pads, plates, all merged into one mesh per material. Places are room metres (x east, y north, h up).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const col=new THREE.Color(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),a=new THREE.Vector3(),b=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export class Kit{
  constructor(){this.g={};this.base=new THREE.Matrix4()}
  // following parts are placed relative to (x,y) turned by yaw (0 = local +y stays north)
  at(x=0,y=0,yaw=0,h=0){this.base.makeRotationY(yaw).setPosition(x,h,-y);return this}
  put(mat,g,color,m){if(m)g.applyMatrix4(m);g.applyMatrix4(this.base);if(g.index===null){const n=g.attributes.position.count,i=[];for(let k=0;k<n;k++)i.push(k);g.setIndex(i)}for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let k=0;k<n;k++)c.set([col.r,col.g,col.b],k*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));(this.g[mat]||=[]).push(g);return this}
  box(mat,x,y,h,l,d,k,color,{yaw=0,pitch=0,roll=0,r=0}={}){const g=r?new RoundedBoxGeometry(l,k,d,2,Math.min(r,l/2.01,d/2.01,k/2.01)):new THREE.BoxGeometry(l,k,d);return this.put(mat,g,color,m4.makeRotationFromEuler(new THREE.Euler(pitch,yaw,roll,'YXZ')).setPosition(x,h+k/2,-y))}
  tube(mat,p,t,r,color,seg=10,r2=r){a.set(p[0],p[2],-p[1]);b.set(t[0],t[2],-t[1]);const L=a.distanceTo(b),g=new THREE.CylinderGeometry(r2,r,L,seg,1);q.setFromUnitVectors(UP,b.clone().sub(a).normalize());return this.put(mat,g,color,new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)))}
  // chain of tubes with round joints
  pipe(mat,pts,r,color,seg=10){for(let i=0;i<pts.length-1;i++)this.tube(mat,pts[i],pts[i+1],r,color,seg);for(let i=1;i<pts.length-1;i++)this.ball(mat,...pts[i],r,color);return this}
  curve(mat,pts,r,color,n=40,seg=8,closed=false){return this.put(mat,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[2],-p[1])),closed),n,r,seg,closed),color)}
  ball(mat,x,y,h,r,color,seg=10){return this.put(mat,new THREE.SphereGeometry(r,seg,Math.ceil(seg*.7)),color,m4.makeTranslation(x,h,-y))}
  // disc with its axis along 'x','y' or 'h'
  disc(mat,x,y,h,r,w,color,axis='x',seg=24){const g=new THREE.CylinderGeometry(r,r,w,seg);if(axis==='x')g.rotateZ(Math.PI/2);if(axis==='y')g.rotateX(Math.PI/2);return this.put(mat,g,color,m4.makeTranslation(x,h,-y))}
  ring(mat,x,y,h,r,t,color,axis='x',seg=28){const g=new THREE.TorusGeometry(r,t,8,seg);if(axis==='x')g.rotateY(Math.PI/2);if(axis==='h')g.rotateX(Math.PI/2);return this.put(mat,g,color,m4.makeTranslation(x,h,-y))}
  lathe(mat,x,y,h,prof,color,seg=20){return this.put(mat,new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),seg),color,m4.makeTranslation(x,h,-y))}
  plane(mat,x,y,h,w,k,color,yaw=0,flat=false){const g=new THREE.PlaneGeometry(w,k);if(flat)g.rotateX(-Math.PI/2);return this.put(mat,g,color,m4.makeRotationY(yaw).setPosition(x,h,-y))}
  build(mats,to){const out={};for(const k in this.g){const m=out[k]=new THREE.Mesh(mergeGeometries(this.g[k]),mats[k]);m.receiveShadow=true;to.add(m)}this.g={};return out}
}
export function canvas(w,h,f,{srgb=true,rep}={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
