// The way from the drawn scene to the picture you see: soft shading in corners, glow, light shafts, motion blur, tone curve, colour grade, smooth edges.
// Each layer has as few dots and bytes as it needs: at high quality all of them together were 600 MB of memory.
// Motion blur, light shafts, tone curve and grade are one shader (LOOK), so they need no layers of their own.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { N8AOPass } from 'n8ao';
import { safeGlow } from './safe.js';
import { MIRROR, U } from './look.js';
import { rise } from './land.js';
import { extra } from './speed.js';

// Colour grade for the four times of day: sat = colour, con = contrast, dark and light = tint of the shade and of the light, shaft = light shafts, open = how much the air glows without shade
const GRADE = [
  { sat: 0.94, con: 0.07, dark: [0.985, 1, 1.02], light: [1.02, 1.003, 0.975], shaft: 0.05 },
  { sat: 0.98, con: 0.1, dark: [0.97, 0.985, 1.045], light: [1.035, 1.0, 0.95], shaft: 0.13 },
  { sat: 0.86, con: 0.08, dark: [0.96, 0.99, 1.06], light: [1.02, 1.0, 0.97], shaft: 0 },
  { sat: 0.86, con: 0.05, dark: [0.98, 1, 1.02], light: [0.995, 1.0, 1.01], shaft: 0 },
];
const QUAD =
  'precision highp float;uniform mat4 modelViewMatrix,projectionMatrix;attribute vec3 position;attribute vec2 uv;varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const DITHER = 'float dith(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';

// Light in the air: walks along the view and asks the shadow map at each step if the sun gets there
const SHAFTS = {
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDepth,tShadow;uniform mat4 back,toSun;uniform vec3 eye,sunDir;varying vec2 u;
#include <packing>
${DITHER}
void main(){float z=texture2D(tDepth,u).r;vec4 p=back*vec4(vec3(u,z)*2.-1.,1.);vec3 d=p.xyz/p.w-eye;float l=length(d);d/=l;l=min(l,85.);
 float s=0.,j=dith(gl_FragCoord.xy),sum=0.;
 for(int i=0;i<20;i++){float t=(float(i)+j)/20.;t*=t;float w=t*2.+.05;vec3 q=eye+d*l*t;vec4 c=toSun*vec4(q,1.);vec3 k=c.xyz/c.w;
  float in_=step(0.,k.x)*step(k.x,1.)*step(0.,k.y)*step(k.y,1.);float lit=mix(1.,step(k.z-.0006,unpackRGBAToDepth(texture2D(tShadow,k.xy))),in_);s+=lit*w;sum+=w;}
 float m=dot(d,sunDir),g=.55,ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.3;
 gl_FragColor=vec4(vec3(s/sum*(1.-exp(-l*.02))*min(ph,2.)*.5),1.);}`,
};
const LOOK = {
  vertexShader: QUAD,
  fragmentShader: `precision highp float;precision highp int;
uniform sampler2D tDiffuse,tDepth,tShafts;uniform mat4 was;uniform vec2 dot_,sdot,depthOf;uniform float blur,near_,shaft,sat,con;uniform vec3 sunCol,dark,light;varying vec2 u;
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
${DITHER}
float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float far(vec2 p){float z=texture2D(tDepth,p).r*2.-1.;return 2.*depthOf.x*depthOf.y/(depthOf.y+depthOf.x-z*(depthOf.y-depthOf.x));}
void main(){vec3 c=texture2D(tDiffuse,u).rgb;
#ifdef DEEP
 // what the camera sees moves; you yourself, close to the camera, stay sharp
 if(blur>0.&&far(u)>near_){vec4 q=was*vec4(vec3(u,texture2D(tDepth,u).r)*2.-1.,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*blur;float l=length(v/dot_);
  if(l>1.2){v*=min(1.,46./l);float n=1.,j=dith(gl_FragCoord.xy)-.5;for(int i=0;i<8;i++){vec2 p=u+v*((float(i)+.5+j)/8.-.5);if(p.x<0.||p.y<0.||p.x>1.||p.y>1.||far(p)<near_)continue;c+=texture2D(tDiffuse,p).rgb;n+=1.;}c/=n;}}
 if(shaft>0.){float a=0.;for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++)a+=texture2D(tShafts,u+vec2(float(i),float(k))*sdot).r;c+=sunCol*(a/9.*shaft);}
#endif
 c=clamp(ACESFilmicToneMapping(c),0.,1.);c=sRGBTransferOETF(vec4(c,1.)).rgb;
 // leaves a little less green, soft S curve, a trace of dark corners and grain
 float l=dot(c,vec3(.3,.59,.11)),g=max(c.g-max(c.r,c.b),0.);c+=g*vec3(.3,-.08,.12);c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),con);c*=mix(dark,light,smoothstep(.15,.8,l));
 vec2 q=u-.5;c*=1.-dot(q,q)*.16;c+=(r(u*917.)-.5)*.012;gl_FragColor=vec4(c,1.);}`,
};
const values = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));

class Look extends Pass {
  constructor({ scene, cam, sun, deep, state }) {
    super();
    Object.assign(this, { cam, sun, deep, state, scene });
    this.last = new THREE.Matrix4();
    this.now = new THREE.Matrix4();
    this.back = new THREE.Matrix4();
    this.fresh = true;
    this.m = new THREE.RawShaderMaterial({
      ...LOOK,
      name: 'look',
      defines: deep ? { DEEP: 1 } : {},
      uniforms: values({
        tDiffuse: null,
        tDepth: null,
        tShafts: null,
        was: new THREE.Matrix4(),
        dot_: new THREE.Vector2(),
        sdot: new THREE.Vector2(),
        depthOf: new THREE.Vector2(),
        blur: 0,
        near_: 0,
        shaft: 0,
        sat: 1,
        con: 0,
        sunCol: new THREE.Color(),
        dark: new THREE.Vector3(),
        light: new THREE.Vector3(),
        toneMappingExposure: 1,
      }),
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.m);
    if (!deep) return;
    this.rays = new THREE.WebGLRenderTarget(1, 1, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: false });
    this.s = new THREE.ShaderMaterial({
      ...SHAFTS,
      name: 'shafts',
      toneMapped: false,
      uniforms: values({
        tDepth: null,
        tShadow: null,
        back: new THREE.Matrix4(),
        toSun: new THREE.Matrix4(),
        eye: new THREE.Vector3(),
        sunDir: new THREE.Vector3(),
      }),
      depthTest: false,
      depthWrite: false,
    });
    this.squad = new FullScreenQuad(this.s);
  }
  setSize(w, h) {
    this.m.uniforms.dot_.value.set(1 / w, 1 / h);
    this.rays?.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    if (this.rays) this.m.uniforms.sdot.value.set(4 / w, 4 / h);
    this.fresh = true;
  }
  render(R, write, read) {
    const v = this.m.uniforms,
      { cam, sun, state } = this,
      G = GRADE[state.time],
      rt = this.renderToScreen ? null : write;
    v.tDiffuse.value = read.texture;
    v.toneMappingExposure.value = R.toneMappingExposure;
    v.sat.value = G.sat;
    v.con.value = G.con;
    v.dark.value.fromArray(G.dark);
    v.light.value.fromArray(G.light);
    if (this.deep) {
      const depth = (v.tDepth.value = this.deep.beautyRenderTarget.depthTexture);
      this.now.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      this.back.copy(this.now).invert();
      v.was.value.multiplyMatrices(this.last, this.back);
      // a jump, a door or the first picture is no movement
      const jump = this.fresh || Math.hypot(cam.position.x - this.x, cam.position.y - this.y, cam.position.z - this.z) > 3;
      v.blur.value = jump || !state.blur ? 0 : 0.5;
      v.near_.value = state.behind ? 5.5 : 1.1;
      v.depthOf.value.set(cam.near, cam.far);
      this.last.copy(this.now);
      this.x = cam.position.x;
      this.y = cam.position.y;
      this.z = cam.position.z;
      this.fresh = false;
      const map = sun.shadow.map?.texture,
        k = map && !state.indoors ? G.shaft : 0;
      v.shaft.value = k;
      if (k) {
        const s = this.s.uniforms;
        s.tDepth.value = depth;
        s.tShadow.value = map;
        s.back.value.copy(this.back);
        s.toSun.value.copy(sun.shadow.matrix);
        s.eye.value.setFromMatrixPosition(cam.matrixWorld);
        s.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();
        v.sunCol.value.copy(sun.color).multiplyScalar(sun.intensity);
        R.setRenderTarget(this.rays);
        this.squad.render(R);
        v.tShafts.value = this.rays.texture;
      }
    }
    R.setRenderTarget(rt);
    this.quad.render(R);
  }
  dispose() {
    this.m.dispose();
    this.quad.dispose();
    this.rays?.dispose();
    this.s?.dispose();
    this.squad?.dispose();
  }
}

// makes all layers for a picture of w x h dots
export function makePost({ R, scene, cam, sun, state, Q, w, h }) {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: Q ? 2 : 0, depthBuffer: Q > 0 }),
    comp = new EffectComposer(R, rt);
  comp.setPixelRatio(1);
  comp.setSize(w, h);
  let ao = null;
  if (Q === 0) {
    ao = new N8AOPass(scene, cam, w, h);
    Object.assign(ao.configuration, { aoRadius: 2.2, distanceFalloff: 1, intensity: 2.6, halfRes: true, gammaCorrection: false });
    ao.setQualityMode('Medium');
    // smooth edges: without it lamps, rails and leaves flicker when you turn
    ao.beautyRenderTarget.samples = 2;
    // of see-through things only the share is read, so a small layer with one byte for each number is enough
    const size = ao.setSize;
    ao.setSize = function (a, b) {
      size.call(this, a, b);
      for (const t of [this.transparencyRenderTargetDWFalse, this.transparencyRenderTargetDWTrue])
        if (t) {
          t.texture.type = THREE.UnsignedByteType;
          t.setSize(Math.ceil(a / 2), Math.ceil(b / 2));
        }
    };
    comp.addPass(ao);
  } else comp.addPass(new RenderPass(scene, cam));
  if (Q < 2) {
    const glow = new UnrealBloomPass(new THREE.Vector2(w / 4, h / 4), 0.1, 0.5, 1.05),
      size = glow.setSize;
    glow.setSize = (a, b) => size.call(glow, a / 2, b / 2);
    safeGlow(glow);
    comp.addPass(glow);
  }
  comp.addPass(new Look({ scene, cam, sun, state, deep: ao }));
  if (Q === 0) {
    const edges = new SMAAPass(w, h);
    for (const t of [edges._edgesRT, edges._weightsRT]) t.texture.type = THREE.UnsignedByteType;
    comp.addPass(edges);
  }
  // not used for now: gives the layers back and keeps the shaders
  comp.rest = () => comp.setSize(64, 64);
  // EffectComposer frees only its own two layers. Without this every change of size or quality left some 300 MB behind
  const own = comp.dispose;
  comp.dispose = () => {
    own.call(comp);
    for (const pass of comp.passes) {
      pass.dispose?.();
      free(pass);
    }
  };
  return comp;
}
// all layers, materials and pictures that hang on a pass
function parts(pass) {
  const seen = new Set(),
    list = [],
    go = (o, deep) => {
      if (!o || typeof o !== 'object' || seen.has(o) || o.isScene || o.isCamera || o.isLight || o.isWebGLRenderer) return;
      seen.add(o);
      if (o.isWebGLRenderTarget || o.isMaterial || o.isTexture) list.push(o);
      else if (Array.isArray(o) || deep < 2) for (const v of Object.values(o)) go(v, deep + 1);
    };
  for (const [k, v] of Object.entries(pass))
    if (!['scene', 'camera', 'cam', 'sun', 'state', 'deep', 'pick', 'lamps'].includes(k)) go(v, 0);
  return list;
}
function free(pass) {
  for (const o of parts(pass)) {
    o.depthTexture?.dispose();
    o.dispose();
  }
}
// Prepares the shaders of all passes before they are needed. The graphics card works on them beside the game (see warm() in speed.js)
export function preparePost(R, comp) {
  const eye = new THREE.Camera(),
    shape = new THREE.PlaneGeometry(2, 2),
    old = R.getRenderTarget();
  R.setRenderTarget(comp.renderTarget1);
  try {
    for (const pass of comp.passes) for (const m of parts(pass)) if (m.isMaterial) R.compile(new THREE.Mesh(shape, m), eye);
  } finally {
    R.setRenderTarget(old);
  }
}

// Wet roads show the houses, trees and lamps upside down. The scene is drawn a second time, small, from below the road where you stand.
export function makeMirror({ R, scene, cam, hide }) {
  const rt = new THREE.WebGLRenderTarget(512, 288, { type: THREE.HalfFloatType }),
    eye = new THREE.PerspectiveCamera(),
    half = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
    dir = new THREE.Vector3(),
    up = new THREE.Vector3(),
    at = new THREE.Vector3(),
    plane = new THREE.Plane(),
    clip = new THREE.Vector4(),
    q = new THREE.Vector4();
  let n = 0,
    list = null,
    wait = 0;
  MIRROR.tR.value = rt.texture;
  return (on) => {
    if (!on) {
      MIRROR.kR.value = 0;
      return;
    }
    if (n++ % 3 && MIRROR.kR.value) return;
    cam.updateMatrixWorld();
    at.setFromMatrixPosition(cam.matrixWorld);
    const h = rise(at.x, -at.z) + 0.05;
    if (at.y < h + 0.3 || at.y > h + 30) {
      MIRROR.kR.value = 0;
      return;
    }
    cam.getWorldDirection(dir);
    up.set(0, 1, 0).transformDirection(cam.matrixWorld);
    eye.position.set(at.x, 2 * h - at.y, at.z);
    eye.up.set(up.x, -up.y, up.z);
    eye.lookAt(at.x + dir.x, eye.position.y - dir.y, at.z + dir.z);
    eye.updateMatrixWorld();
    eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    // same view, but nothing further than 160 m
    eye.fov = cam.fov;
    eye.aspect = cam.aspect;
    eye.near = cam.near;
    eye.far = 160;
    eye.updateProjectionMatrix();
    MIRROR.mR.value.copy(half).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    MIRROR.hR.value = h;
    // nothing below the road may be seen: the near side of the view is laid on the road
    plane.set(up.set(0, 1, 0), -h - 0.03).applyMatrix4(eye.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const p = eye.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    p[2] = clip.x;
    p[6] = clip.y;
    p[10] = clip.z + 1;
    p[14] = clip.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    if (!list || --wait < 0) {
      wait = 120;
      list = [];
      scene.traverse((o) => hide(o) && list.push(o));
    }
    const back = list.filter((o) => o.visible),
      old = R.getRenderTarget(),
      need = R.shadowMap.needsUpdate,
      was = extra.on;
    for (const o of back) o.visible = false;
    R.shadowMap.needsUpdate = false;
    extra.on = true;
    MIRROR.kR.value = 0;
    try {
      R.setRenderTarget(rt);
      R.clear();
      R.render(scene, eye);
    } finally {
      R.setRenderTarget(old);
      R.shadowMap.needsUpdate = need;
      extra.on = was;
      for (const o of back) o.visible = true;
    }
    MIRROR.kR.value = U.wet.value;
  };
}
