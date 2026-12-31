// College uniform for every body we have: striped shirt with tie, or the off white T-shirt with navy sleeves, plus lanyard and plain ID card.
// All bodies stand in the same way when at rest (centimetres, z up, front = -y), so the cloth is drawn from the place on the body, not from the picture.
// wear = [kind, skin tone, details, idle mix]. kind: 0 own clothes, 1 shirt, 2 T-shirt. details: 1 tie + 2 folded sleeves + 4 jeans.
import * as THREE from 'three';
// how bright each body's own cloth picture is (top, legs) and how much of its folds we may keep (patterned cloth: nothing)
const CLOTH={Male_Adult_08:[.6,.15,.9,.7],Male_Adult_10:[.24,.14,.45,.5],Male_Adult_17:[.45,.18,0,.3],Male_Adult_04:[.15,.2,0,.4],Male_Adult_12:[.22,.38,.12,.3],Male_Adult_15:[.8,.7,1,.8],Female_Adult_05:[.62,.27,.55,.4],Female_Adult_02:[.7,.25,1,.25],Female_Adult_07:[.14,.3,.35,.3],Female_Adult_08:[.47,.25,.3,.35]};
let atlas;const words=()=>{if(atlas)return atlas;const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,1024,512);q.textAlign='center';q.textBaseline='middle';
  // back of the T-shirt, a soft arch: red channel = navy letters, green channel = red first letters
  const line=(t,y,arch,px=74)=>{q.font=`600 ${px}px Arial, sans-serif`;const w=[...t].map(l=>q.measureText(l).width+5),W=w.reduce((a,b)=>a+b);let x=512-W/2;[...t].forEach((l,i)=>{const m=x+w[i]/2,d=(m-512)/512;q.save();q.translate(m,y+d*d*arch);q.rotate(d*arch*.0032);q.fillStyle=i===0||t[i-1]===' '?'#0f0':'#f00';q.fillText(l,0,0);q.restore();x+=w[i]})};
  line('Pimpri Chinchwad College Of',66,60,62);line('Engineering',176,8,80);
  // plain ID card: grey photo box with a simple head shape, a few lines, no emblem
  q.fillStyle='#00f';q.fillRect(420,260,560,46);q.fillStyle='#00a';q.fillRect(440,330,130,150);q.fillStyle='#00f';q.beginPath();q.arc(505,385,30,0,7);q.fill();q.fillRect(462,430,86,50);for(let i=0;i<4;i++)q.fillRect(600,335+i*38,i===0?320:240-i*30,14);
  atlas=new THREE.CanvasTexture(c);atlas.anisotropy=8;return atlas};
// uCl = brightness and folds of the own cloth, uBd = size, end of the sleeve, end of a rolled sleeve, neck of the T-shirt, uBf = has long trousers, legs show skin
const HEAD='uniform vec3 uHand;uniform vec3 uArm[5];uniform vec4 uCl;uniform vec4 uBd;uniform vec2 uBf;varying vec3 vRp;varying vec4 vWear;varying float vZone;\n';
// All bodies share one program: what differs between them are uniforms. A program for each body made about 50 programs, and a graphics card needs up to a second for each
const body=(s,d)=>{const n=d.name,k=SKIN.get(d);s.uniforms.uWord={value:words()};s.uniforms.uHand={value:k.hand};s.uniforms.uArm={value:k.arm};s.uniforms.uCl={value:new THREE.Vector4(...(CLOTH[n]||[.4,.3,0,.2]))};s.uniforms.uBd={value:new THREE.Vector4(/Female/.test(n)?1.052:1,/^Female/.test(n)?52:57,n==='Male_Adult_08'?40:33,n==='Sports_Female_02'?150.8:147.5)};s.uniforms.uBf={value:new THREE.Vector2(/Sports/.test(n)?0:1,n==='Female_Adult_05'?1:0)}};
// for each body: the skin colour of the hand, read once from its picture, and the middle line of the arm (y, sideways, thickness) at five heights
const SKIN=new Map();
const skinOf=(map,l)=>{const im=map.image,c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0,256,256);const px=q.getImageData(0,0,256,256).data,o=[];
  for(const[u,v]of l){const i=(Math.min(255,(map.flipY?1-v:v)*256|0)*256+Math.min(255,u*256|0))*4,[R,G,B]=px.slice(i,i+3);if(R>G*1.06&&G>B*1.02&&R>60)o.push([R+G+B,R,G,B])}
  o.sort((a,b)=>a[0]-b[0]);const m=o[o.length*.55|0]||[0,190,140,110];return new THREE.Color().setRGB(m[1]/255,m[2]/255,m[3]/255,THREE.SRGBColorSpace)};
// adds `zone` (0 body, 1 arm, 9 card) and the card that hangs at the belly; only once for each body
export function tailor(p){if(p.tailored)return p.tailored;const g=p.g,k=p.d.ps,A=g.attributes,n=A.position.count,x=A.position,bi=A.bi,bw=A.bw,nb=p.d.nb,su=Array.from({length:nb},()=>[0,0,0,0]);
  for(let i=0;i<n;i++)for(let c=0;c<4;c++){const w=bw.getComponent(i,c),s=su[bi.getComponent(i,c)];s[0]+=x.getX(i)*k*w;s[1]+=x.getZ(i)*k*w;s[2]+=w}
  const arm=su.map(s=>s[2]>0&&Math.abs(s[0]/s[2])>21.5&&s[1]/s[2]>80),fem=/Female/.test(p.d.name),S=fem?1.052:1,skin=/Sports/.test(p.d.name);
  const N=n+24,mk=(a,T,s,norm)=>{const o=new T(N*s);o.set(a.array);return new THREE.BufferAttribute(o,s,norm)},pos=mk(x,Int16Array,4),nor=mk(A.normal,Int8Array,4,true),uv=mk(A.uv,Uint16Array,2,true),b=mk(bi,Uint8Array,4),w=mk(bw,Uint8Array,4,true),zone=new Float32Array(N);
  for(let i=0;i<n;i++){let z=0;for(let c=0;c<4;c++)if(arm[bi.getComponent(i,c)])z+=bw.getComponent(i,c);zone[i]=z}
  {const kn=[4,18,32,46,60],box=kn.map(()=>[99,-99,99,-99]),hand=[];for(let i=0;i<n;i++){if(zone[i]<.7||x.getX(i)<0)continue;const X=x.getX(i)*k*S,Y=x.getY(i)*k*S,Z=x.getZ(i)*k*S,t=(X-18)*.677+(146-Z)*.737,nn=(X-18)*.737-(146-Z)*.677;kn.forEach((c,j)=>{if(Math.abs(t-c)<5){const q=box[j];q[0]=Math.min(q[0],Y);q[1]=Math.max(q[1],Y);q[2]=Math.min(q[2],nn);q[3]=Math.max(q[3],nn)}});if(t>63&&t<69)hand.push([A.uv.getX(i),A.uv.getY(i)])}
   SKIN.set(p.d,{arm:box.map((q,j)=>q[0]>q[1]?new THREE.Vector3(-3,0,4):new THREE.Vector3((q[0]+q[1])/2,(q[2]+q[3])/2,(q[1]-q[0]+q[3]-q[2])/4)),hand:skinOf(p.map,hand)})}
  // sports men wear shorts: give their bare legs the width of trousers
  if(skin){const ax=[0,0,0,0];for(let i=0;i<n;i++){const z=x.getZ(i)*k;if(z>12&&z<60&&zone[i]<.1){const s=x.getX(i)>0?1:0,X=x.getX(i)*k,Y=x.getY(i)*k,cx=(s?1:-1)*(fem?10:10.2),cy=z>32?-1.5+(z-32)*-.05:1.5-(32-z)*.03,dx=X-cx,dy=Y-cy,r=Math.hypot(dx,dy),R=(7.4+(z-12)/48*1.9)*(fem?.93:1);if(r>1&&r<R){pos.setX(i,(cx+dx/r*R)/k);pos.setY(i,(cy+dy/r*R)/k)}}}}
  // card: stands a little in front of the cloth at the belly
  let front=0,near=0,nd=1e9;for(let i=0;i<n;i++){const X=Math.abs(x.getX(i)*k),Z=x.getZ(i)*k*S,Y=x.getY(i)*k;if(X<9&&Z>101&&Z<117)front=Math.min(front,Y);const d=Math.hypot(X,Z-112)+(Y>0?99:0);if(d<nd){nd=d;near=i}}
  const y0=front-1,box=new THREE.BoxGeometry(8.6/S,.35,5.6/S),bp=box.attributes.position,bn=box.attributes.normal;for(let i=0;i<24;i++){const o=n+i;pos.setXYZW(o,bp.getX(i)/k,(y0+bp.getY(i))/k,(107.4/S+bp.getZ(i))/k,0);nor.setXYZW(o,bn.getX(i),bn.getY(i),bn.getZ(i),0);uv.setXY(o,uv.getX(near),uv.getY(near));for(let c=0;c<4;c++){b.setComponent(o,c,bi.getComponent(near,c));w.setComponent(o,c,bw.getComponent(near,c))}zone[o]=9}
  const q=new THREE.BufferGeometry();for(const[a,v]of[['position',pos],['normal',nor],['uv',uv],['bi',b],['bw',w]])q.setAttribute(a,v);const zp=new Float32Array(N*2);for(let i=0;i<N;i++){zp[i*2]=zone[i];zp[i*2+1]=A.part&&i<n?A.part.getX(i):0}q.setAttribute('zone',new THREE.BufferAttribute(zp,2));/* x = arm or card, y = cloth part of athlete.js: one attribute less, because a graphics card has only 16 */for(const a in A)if(a!=='part'&&!q.attributes[a]){const s=A[a].itemSize,o=new A[a].array.constructor(N*s);o.set(A[a].array);q.setAttribute(a,new THREE.BufferAttribute(o,s,A[a].normalized))}
  const ix=[...g.index.array];q.setIndex(ix.concat([...box.index.array].map(i=>i+n)));q.userData.body=ix.length;return p.tailored=q}
// vertex part: give the resting place to the picture part, and fold the card away for people without uniform
const vert=(s,w='')=>w+'attribute vec2 zone;'+HEAD+s.replace('#include <begin_vertex>',`#include <begin_vertex>\nvRp=position*uPs;vWear=wear;vZone=zone.x;if(zone.x>5.&&wear.x<.5)transformed=vec3(0.);`);
const frag=own=>`{
 vec3 src=texture2D(map,vMapUv).rgb,P=vRp*uBd.x;float ax=abs(P.x);vec3 sr=sqrt(max(src,0.));float lu=dot(sr,vec3(.3,.55,.15)),mx=max(sr.r,max(sr.g,sr.b)),mn=min(sr.r,min(sr.g,sr.b)),sa=(mx-mn)/max(mx,.02);
 bool sk=sr.r>sr.g*1.06&&sr.g>sr.b*1.02&&sa>.17&&sa<.75&&mx>.3,head=vMapUv.x>.5,arm=vZone>.5;float q=vWear.y;skinK=sk?1.:0.;vec3 tone=vec3(1.-.42*q,1.-.56*q,1.-.66*q);
 float bits=floor(vWear.z+.5);bool tie=mod(bits,2.)>.5,fold=mod(floor(bits/2.),2.)>.5,jeans=bits>3.5;
 float t=(ax-18.)*.677+(146.-P.z)*.737,ang=atan(P.x,-P.y)*17.,z=P.z;
 vec2 px=vec2(fwidth(P.x),fwidth(P.z));float aa=max(px.x,px.y)+.04;
 #define ST(d) smoothstep(-aa,aa,d)
 if(vZone>5.){vec2 k=vec2(P.x/8.6+.5,(z-107.4)/5.6+.5);vec4 w=texture2D(uWord,vec2(.39,.02)+k*vec2(.59,.48));diffuseColor.rgb=mix(vec3(.86),mix(vec3(.05,.10,.33),vec3(.35,.38,.42),step(k.y,.8)),w.b);}
 else if(vWear.x<.5){${own}}
 else{
  bool shirt=vWear.x<1.5;float hem=shirt?100.:89.;
  float vee=shirt?(tie?149.:146.5+ax*.35):uBd.w+ax*.2;
  bool cloth=head?(sk&&P.y<1.&&z<vee&&!arm):true;
  float end=shirt?(fold?uBd.z:uBd.y):uBd.z<34.?32.:uBd.z;
  
  float legF=mix(1.,clamp(lu/uCl.y,.72,1.3),uCl.w),topF=mix(1.,clamp(lu/uCl.x,.72,1.16),uCl.z)*(1.+.035*sin(P.z*.55+P.x*.31+vWear.y*9.)*sin(P.x*.42-P.z*.2));
  vec3 bare=uHand*tone;
  if(!cloth)diffuseColor.rgb=src*tone;
  else if(arm&&t>end)diffuseColor.rgb=(uBf.x>.5?t>uBd.y+4.:sk||t>61.)?src*tone:bare;
  else if(z<8.5&&!arm)diffuseColor.rgb=shirt||sk?vec3(.012)+src*.03:src*.8;
  else if(z<hem&&!arm){vec3 c=jeans?vec3(.075,.13,.23):vec3(.012,.018,.045);diffuseColor.rgb=c*legF*legF;if(ax<.35&&P.y<0.&&z>84.&&!(ax<.1))diffuseColor.rgb*=.75;
   if(shirt&&z>96.6){diffuseColor.rgb=vec3(.012);if(ax<2.1&&P.y<0.&&(ax>1.5||z<97.3||z>99.3))diffuseColor.rgb=vec3(.42,.41,.38);}}
  else{
   vec3 c;
   if(shirt){
    // thin stripes that follow the cloth; far away they melt into one colour
    float nn=(ax-18.)*.737-(146.-P.z)*.677,kt=clamp((t-4.)/14.,0.,3.99);int ki=int(kt);vec3 ac=mix(uArm[ki],uArm[ki+1],fract(kt));float u=arm?atan(P.y-ac.x,nn-ac.y)*4.6:ang,pr=.78,fw=fwidth(u);if(fw>3.)fw=.05;float e=abs(fract(u/pr)-.5)*pr;float s=smoothstep(.13-fw*.6,.13+fw*.6,e);s=mix(s,.62,smoothstep(pr*.35,pr*.95,fw));
    c=mix(vec3(.86,.91,.98),vec3(.36,.52,.87),s);
    float fr=P.y<0.&&!arm?1.:0.;
    // button strip, buttons, pocket and its small word
    if(fr>.5){float l=ST(ax-1.45)*(1.-ST(ax-1.62));c*=1.-.35*l;float bz=mod(z-104.,8.6)-4.3;if(length(vec2(P.x,bz))<.55)c=vec3(.8,.82,.86);
     vec2 k=vec2(P.x-9.6,z-130.5);float e=max(abs(k.x)-4.6,abs(k.y)-5.4);c*=1.-.32*ST(.16-abs(e+.1));if(e<0.&&k.y>4.2)c*=.97;
     // plain little patch over the pocket, no mark on it
     vec2 m=abs(vec2(P.x-9.6,z-137.6))-vec2(2.5,.75);float w=max(m.x,m.y);c=mix(c,w>-.28?vec3(.62,.68,.80):vec3(.02,.045,.20),1.-ST(w));}
    // collar with two points
    {float lo=P.y<0.?143.2+abs(ax-5.2)*(ax<5.2?1.05:1.5):147.;float in1=z-lo;if(!arm&&ax<11.&&in1>-.4){c=mix(c,vec3(.70,.79,.95),.75*step(0.,in1));c*=1.-.38*ST(.2-abs(in1));}}
    if(arm&&t>end-2.6){c=mix(c,vec3(.66,.75,.93),.5);if(t<end-2.35||fold&&t>end-.5)c*=.72;}
    if(fr>.5&&tie){float w=z>142.8?1.45+(z-142.8)*.28:1.25+(142.8-z)*.052;w=min(w,3.5);if(z<106.5)w=min(w,(z-103.)*1.);if(z<149.5&&ax<w){vec2 m=fract(vec2(P.x+z,P.x-z)/2.6)-.5;c=mix(vec3(.009,.014,.05),vec3(.25,.33,.55),(1.-smoothstep(.09,.15,length(m)))*.8);if(z>142.4&&z<143.1)c*=.5;}else if(z<149.5&&ax<w+.35)c*=.75;}
   }else{
    c=vec3(.80,.80,.79);float wv=sin(P.x*21.)*sin(P.z*21.);c*=1.+.03*wv*(1.-smoothstep(.1,.3,aa));
    float edge=6.8+(149.5-z)*.62,d=arm?9.:ax-edge;if(z<131.&&!arm)d=-9.;
    c=mix(c,vec3(.014,.022,.065),ST(d));c=mix(c,vec3(.55,.03,.03),ST(.28-abs(d+.3)));
    if(z>146.2&&ax<10.&&!arm)c=vec3(.014,.022,.065);
    if(P.y<0.&&!arm){if(z>136.5&&ax<1.1){c=mix(c,vec3(.014,.022,.065),ST(ax-.75)*.0+ST(.32-ax));}if(z>135.8&&ax<1.3&&z<136.5)c=vec3(.014,.022,.065);
     float w=length(vec2(P.x-9.4,z-133.5))-1.75;c=mix(c,w>-.35?vec3(.55,.03,.03):vec3(.02,.045,.20),1.-ST(w));}
    else if(!arm&&z<138.&&z>124.){vec2 k=vec2(-P.x/26.,(z-125.)/11.5);vec4 w=texture2D(uWord,vec2(k.x+.5,.555+k.y*.44));if(abs(k.x)<.49&&k.y>0.&&k.y<1.)c=mix(mix(c,vec3(.02,.05,.25),w.r),vec3(.6,.02,.02),w.g);}
    if(arm&&t>end-1.4)c=mix(c,vec3(.75),step(end-.9,t)*step(t,end-.45));
    if(!arm&&z<hem+1.2)c*=.86;
   }
   // lanyard: blue with small white marks, teal near the card
   if(P.y<0.&&!arm&&z>110.&&z<149.){float lx=(z-111.)*.19,d=abs(ax-lx);if(z<112.5)d=ax*.6;if(d<.85){vec3 b=z<119.?vec3(.02,.42,.45):vec3(.025,.05,.36);float m=step(.5,fract(z*.42))*step(.35,fract(z*2.3))*step(d,.38);c=mix(b,vec3(.75),m*step(119.,z)*(1.-smoothstep(.2,.7,aa)));}else if(d<1.1)c*=.8;}
   if(P.y<0.&&!arm&&ax<4.3&&abs(z-107.4)<2.8)c=vec3(.8);
   diffuseColor.rgb=c*topF*topF;
  }}}`;
// crowd people: colour comes from here for all of them. own clothes keep the picture, the instance colour tints only the cloth
// Skin lets some light in: it goes round the edge of the shade in red, and thin parts glow against the sun
export const flesh=s=>{if(!s.fragmentShader.includes('#include <lights_fragment_end>')||s.fragmentShader.includes('float skinK'))return;s.fragmentShader='float skinK=0.;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
if(skinK>0.){float nl=dot(geometryNormal,directLight.direction),bk=max(0.,dot(-geometryViewDir,directLight.direction));vec3 wr=clamp((nl+vec3(.42,.16,.1))/(1.+vec3(.42,.16,.1)),0.,1.)-max(nl,0.);reflectedLight.directDiffuse+=diffuseColor.rgb*RECIPROCAL_PI*directLight.color*(max(wr,vec3(0.))+vec3(.5,.12,.05)*bk*bk*bk*smoothstep(.55,1.,1.-abs(dot(geometryViewDir,geometryNormal))));}
#endif`)};
export const dressCrowd=(s,d)=>{body(s,d);s.vertexShader=vert(s.vertexShader);
  if(s.fragmentShader.includes('#include <color_fragment>'))s.fragmentShader='uniform sampler2D uWord;'+HEAD+s.fragmentShader.replace('#include <color_fragment>',frag('diffuseColor.rgb=(head||sk&&(uBf.y<.5||(arm?t>55.:z<100.)))?src*tone:src*vColor;'));flesh(s)};
// sports-style people (rooms, canteen): own clothes stay as athlete.js makes them
export const dressSquad=(s,d)=>{body(s,d);s.vertexShader=vert(s.vertexShader,'\n#define wear vec4(shirt.w,skin.w,shorts.w,0.)\n#define part zone.y\n');
  if(s.fragmentShader.includes('#include <color_fragment>'))s.fragmentShader='uniform sampler2D uWord;'+HEAD+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+frag(''));flesh(s)};
// ---------- who wears what ----------
// bodies in the crowd list (look.js): boys, girls, and the ones that suit each kind of clothes
const OWN_B=[1,3,4,5,0],OWN_G=[8,9,7,6];
const TINTS=['#ffffff','#ffd9d0','#cfe6cf','#ffe9b0','#d8d0ff','#c9e4ff','#f3c0c0','#e2e2e2'];
// Bodies with a wide long sleeve keep the full sleeve; the T-shirt goes to bodies with a real bare or rolled arm. LONG = crowd, LONGS = athlete.js
const LONG=[1,3,4,5,6,7,8],LONGS=[4,6];
// A fixed list: in every ten people seven wear uniform (four shirts, three T-shirts) and three their own clothes, boys and girls mixed, no body twice in four places.
export function outfits(seed=7){let r=seed;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647},bag=[],last=[];const pick=l=>{const o=l.filter(k=>!last.includes(k)),q=o.length?o:l,k=q[rnd()*q.length|0];last.push(k);if(last.length>3)last.shift();return k};let girl=0;
  return{rnd,next(sit){if(!bag.length){const b=[1,2,1,0,1,2,0,1,2,0];for(let i=9;i>0;i--){const j=rnd()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}bag.push(...b)}const kind=bag.pop();girl+=.45;const g=girl>=1;if(g)girl-=1;const list=sit?(g?(kind===2?[5]:[6]):kind===1?[3,0,3,1]:kind?[0,1,2,3]:[3,4]):g?(kind?kind===2?[9,14]:[6,7,8,9,14]:OWN_G):kind?kind===2?[11,12,13,0]:[0,1,4,0,11]:OWN_B,k=pick(list),tie=kind===1&&rnd()<(g?.3:.6)?1:0;
    return{kind,girl:g,k,tone:.35+rnd()*.5,bits:tie+(rnd()<.55&&!(sit?LONGS:LONG).includes(k)?2:0)+(kind===2&&rnd()<.35?4:0),tint:TINTS[rnd()*TINTS.length|0]}}}}
// One list for the whole campus, so that the share stays at seven in ten everywhere. `worn` is only for counting.
const all=outfits(11),SHIRT=['#7d3b34','#3f6b57','#c9b27a','#5a4a7a','#d8d4c6','#4a5d78','#a86b3c','#8a8f95'],LEGS=['#22262d','#2f3a4c','#3b3f46','#4a4034'];export const worn=[];
const note=(o,where)=>{worn.push({kind:o.kind,girl:o.girl,where});return[o.kind,o.tone,o.bits,0]};
// walkers and standing groups outside (look.js bodies). Body 10 is the guard. Places far away are old hidden ones.
export const dressWalkers=l=>{for(const p of l){if(p.k===10||p.x>600)continue;const o=all.next();p.k=o.k;p.tint=o.tint;p.wear=note(o,'outside')}return l};
// people made with athlete.js: rooms, canteen, those who watch a game. `keep`: the body stays, because it is placed or posed already
export const dress=(l,where='room',keep=false)=>{for(const p of l){if(p.staff)continue;let o=all.next(true);if(keep){const g=p.k>4;if(o.kind&&[0,1,2,5].includes(p.k)&&p.shorts)p.k=g?6:3;o={...o,girl:g,k:p.k,kind:o.kind&&LONGS.includes(p.k)?1:o.kind,bits:LONGS.includes(p.k)?o.bits&1:o.bits}}
  p.k=o.k;p.tone=o.tone;p.wear=note(o,where);if(o.kind)p.shirt=p.shorts=null;else if(!keep){p.shirt=o.k===6?null:SHIRT[all.rnd()*8|0];p.shorts=o.k===6?null:LEGS[all.rnd()*4|0]}}return l};
