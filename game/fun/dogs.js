// Four campus dogs of four breeds. They roam, chase a scooter that bumps them, bite (a few coins) and love biscuits.
// Map metres x = east, y = north. All four are one mesh: the parts are moved by hand every frame, so 1 draw call (+1 shadow).
import * as THREE from 'three';
import {bubble,talking} from './talk.js';
import {spend,lose,earn,noMore,PRICE,REWARD} from './money.js';
import {el} from '../ui/store.js';
import {BENCHES} from '../places.js';
import {inLake} from '../talav_plan.js';
import {START} from './gate.js';
import {seen} from '../speed.js';
const {hypot,sin,cos,atan2,acos,min,max,abs,PI,random,round,ceil}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,turn=(a,b)=>atan2(sin(b-a),cos(b-a));
const RUN=8.6/* scooter: 10, running player: 7.5 */,TROT=1.15,FAR=45;
// h = shoulder height, L = body length, g = half thickness of the body, leg = leg thickness
const BREEDS=[
 {id:'desi',h:.55,L:.62,g:.125,leg:.034,head:.105,muz:.12,ear:'point',es:1,tail:'curl',c:'#a8713f',pale:'#e3c8a0',dark:'#3a2416',rate:1},
 {id:'shepherd',h:.66,L:.76,g:.155,leg:.045,head:.125,muz:.16,ear:'point',es:1.35,tail:'brush',c:'#b57a35',pale:'#c99656',dark:'#191512',rate:.78},
 {id:'labrador',h:.6,L:.7,g:.175,leg:.052,head:.135,muz:.12,ear:'flop',es:1,tail:'otter',c:'#dcab58',pale:'#ecc983',dark:'#b98a3e',rate:.9},
 {id:'pom',h:.3,L:.3,g:.11,leg:.028,head:.088,muz:.055,ear:'point',es:.75,tail:'plume',c:'#f4f1ea',pale:'#ffffff',dark:'#e4ded2',rate:1.6,fluff:.09}];
const SAY=['Woof (do you have biscuits?)','Woof woof (I also bunked today)','Bhow (canteen uncle is my best friend)','Woof (my attendance is 100 percent)'],
 ANGRY=['BHOW BHOW! (you rode over my nap!)','Woof! (show me your licence!)','Grrr (that was my good paw!)','BHOW! (come back, I only want to talk)'],
 BITE=['Chomp! Tax collected.','Nip! That was for the parking.','Kata! Rs 10 for first aid.','Chomp! Your jeans are now ripped fashion.'];

// ---------- smooth shapes: a tube through [x,y,z,r up,r side] points, closed and round at both ends
const tube=(pts,paint,seg=10,fluff=0)=>{const P=pts.map(p=>({p:new THREE.Vector3(p[0],p[1],p[2]),a:p[3],b:p[4]??p[3]})),n=P.length,d=i=>P[min(n-1,i+1)].p.clone().sub(P[max(0,i-1)].p).normalize(),R=[];
  const cap=(i,s)=>{const q=P[i],t=d(i).multiplyScalar(s),r=(q.a+q.b)/2;return[[1,0],[.75,.68],[.35,.94]].map(([k,f])=>({p:q.p.clone().addScaledVector(t,r*(k===1?.9:k*.9)),a:k===1?.001:q.a*f,b:k===1?.001:q.b*f,t:d(i)}))};
  R.push(...cap(0,-1),...P.map((q,i)=>({...q,t:d(i)})),...cap(n-1,1).reverse());const pos=[],col=[],idx=[],k=new THREE.Color(),Z=new THREE.Vector3(0,0,1),Y=new THREE.Vector3(0,1,0);
  R.forEach((r,i)=>{const side=new THREE.Vector3().crossVectors(r.t,abs(r.t.y)>.99?Z:Y).normalize(),up=new THREE.Vector3().crossVectors(side,r.t);
    for(let j=0;j<seg;j++){const a=j/seg*2*PI,f=1+fluff*((i*7+j*3)%5/2-1+(j&1?.5:-.5)),v=r.p.clone().addScaledVector(up,cos(a)*r.a*f).addScaledVector(side,sin(a)*r.b*f);pos.push(v.x,v.y,v.z);k.set(typeof paint==='string'?paint:paint(v,cos(a)));col.push(k.r,k.g,k.b)}
    if(i)for(let j=0;j<seg;j++){const a=(i-1)*seg+j,b=(i-1)*seg+(j+1)%seg;idx.push(a,b,a+seg,b,b+seg,a+seg)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g};
const ball=(x,y,z,r,c,sy=1,sz=1)=>tube([[x-r*.25,y,z,r*sy*.9,r*sz*.9],[x+r*.25,y,z,r*sy*.9,r*sz*.9]],c,8);

// ---------- soft joints: a part that grows out of another (leg, tail, neck, head) gets a small fillet and the other's
// normals where the two meet, so no step or seam shows. The host is taken as the oval rings of its tube.
const HIT={},onHost=(pts,x,y,z)=>{const o=HIT;o.d=1e9;for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i];let tx=q[0]-p[0],ty=q[1]-p[1];const len=hypot(tx,ty)||1;tx/=len;ty/=len;
  const t=clamp(((x-p[0])*tx+(y-p[1])*ty)/len,0,1),a0=p[3],b0=p[4]??a0,a=a0+(q[3]-a0)*t,b=b0+((q[4]??q[3])-b0)*t,m=(a+b)/2,rx=x-p[0]-(q[0]-p[0])*t,ry=y-p[1]-(q[1]-p[1])*t,ax=rx*tx+ry*ty,u=ry*tx-rx*ty,n=Math.sqrt((ax/m)**2+(u/a)**2+(z/b)**2),d=(n-1)*m;
  if(d<o.d){const i2=ax/(m*m),j=u/(a*a),nz=z/(b*b),nx=tx*i2-ty*j,ny=ty*i2+tx*j,l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;o.d=d;o.x=nx/l;o.y=ny/l;o.z=nz/l;o.up=n?u/(a*n):0}}return o};
// g grows out of host (tube points and paint), at off in the host's own place; k = width of the joint; tint: take its colour there
const soft=(g,name,host,off,k,tint,below)=>{const p=g.attributes.position.array,c=g.attributes.color.array,list=[],col=new THREE.Color();
  for(let i=0,n=0;i<p.length;i+=3,n++){if(below&&p[i+1]<below)continue;list.push(n);if(!tint)continue;const x=p[i]+off[0],y=p[i+1]+off[1],z=p[i+2]+off[2],h=onHost(host.pts,x,y,z),t=clamp(1-h.d/(k*1.6),0,1);if(!t)continue;
    col.set(typeof host.paint==='string'?host.paint:host.paint({x,y,z},h.up));c[i]+=(col.r-c[i])*t;c[i+1]+=(col.g-c[i+1])*t;c[i+2]+=(col.b-c[i+2])*t}
  g.userData.soft={host:name,pts:host.pts,k,list}};

// ---------- the parts of one dog: {name: [geometries]}
function shape(B){const{h,L,g,c,pale,dark,fluff=0}=B,S=B.id==='shepherd',seg=fluff?16:12,H=B.head,m=B.muz,T={};
  const coat=(v,up)=>S&&up>.1&&v.x<L*.3?dark:up<-.55?pale:c;
  const body={pts:[[-L*.48,0,0,g*.72,g*.7],[-L*.3,0,0,g*.95,g*.9],[0,-g*.03,0,g*.86,g*.82],[L*.24,-g*.05,0,g*1.08,g],[L*.45,g*.05,0,g*.82,g*.78]],paint:coat};
  T.body=[tube(body.pts,coat,seg,fluff)];
  const neck={pts:[[-g*.35,-g*.2,0,g*.7,g*.62],[(h*.1-g*.35)/2,(h*.07-g*.2)/2,0,(g*.7+H*.72)/2,(g*.62+H*.68)/2],[h*.1,h*.07,0,H*.72,H*.68],[h*.19,h*.17,0,H*.66,H*.64]],paint:(v,up)=>up<-.4?pale:S&&up>.5?dark:c};
  T.neck=[tube(neck.pts,neck.paint,seg,fluff)];soft(T.neck[0],'body',body,[L*.4,g*.35,0],g*.45,true);
  const face=(v,up)=>S?(v.x>H*.7?dark:up>.75?dark:c):up<-.5&&v.x>0?pale:c;
  T.head=[tube([[-H*.45,0,0,H*.8,H*.82],[-H*.18,H*.045,0,H*.86,H*.87],[H*.1,H*.08,0,H*.9,H*.9],[H*.55,0,0,H*.62,H*.68]],face,seg,fluff*.7),
    tube([[H*.55,-H*.18,0,H*.42,H*.46],[H*.6+m*.6,-H*.2,0,H*.33,H*.34],[H*.6+m,-H*.19,0,H*.26,H*.27]],S?dark:pale,10),
    ball(H*.66+m+H*.22,-H*.1,0,H*.19,'#16100d'),
    ...[1,-1].flatMap(e=>[ball(H*.74,H*.25,e*H*.5,H*.14,'#140d09'),ball(H*.82,H*.3,e*H*.54,H*.04,'#ffffff'),ball(H*.45,H*.34,e*H*.46,H*.2,S?c:B.id==='desi'?pale:c,.35,.8)])];
  T.jaw=[tube([[H*.3,0,0,H*.24,H*.4],[H*.3+m,0,0,H*.14,H*.22]],S?dark:pale,8),tube([[H*.45,H*.14,0,H*.04,H*.2],[H*.2+m,H*.14,0,H*.04,H*.14]],'#d9606c',8)];
  soft(T.head[0],'neck',neck,[h*.19,h*.19,0],H*.4);
  const e=B.es*H;for(const s of[1,-1]){const n=s>0?'earL':'earR';
    T[n]=B.ear==='flop'?[tube([[0,0,0,H*.3,H*.14],[-H*.05,-H*.4,s*H*.3,H*.46,H*.12],[0,-H*.95,s*H*.36,H*.3,H*.09]],dark,10)]:
      [tube([[0,0,0,e*.3,e*.34],[-e*.05,e*.45,s*e*.1,e*.2,e*.24],[-e*.08,e*.95,s*e*.2,e*.04,e*.04]],S?dark:B.id==='desi'?'#8a5a31':c,10),...(S||fluff?[]:[tube([[e*.21,e*.08,s*e*.03,e*.14,e*.18],[e*.11,e*.62,s*e*.14,e*.03,e*.03]],'#d7a58c',8)])]}
  T.tail=B.tail==='curl'?[tube([[0,0,0,.028],[-.11,.05,0,.025],[-.14,.17,0,.022],[-.07,.24,0,.019],[.02,.22,0,.014]],(v)=>v.y>.2?pale:c,10)]:
    B.tail==='brush'?[tube([[0,0,0,.04],[-.13,-.08,0,.075],[-.24,-.21,0,.07],[-.34,-.29,0,.026]],(v,up)=>v.x<-.27||up>0?dark:c,12,.14)]:
    B.tail==='otter'?[tube([[0,0,0,.065],[-.16,-.01,0,.05],[-.36,.04,0,.02]],c,12)]:
    [tube([[0,0,0,.05],[-.08,.08,0,.085],[-.04,.17,0,.09],[.06,.19,0,.065],[.13,.16,0,.03]],c,16,.22)];
  soft(T.tail[0],'body',body,[-L*.5,g*.4,0],min(.045,g*.3),true);
  // legs hang down -y from the hip. Each leg is ONE skin over its three bones, so no joint shows
  const w=B.leg,l=LEG(B);
  for(const k of['FL','FR','BL','BR']){const back=k[0]==='B',q=l[k[0]],a=q[0],b=a+q[1],e1=min(w*1.3,q[1]*.45),e2=min(w*1.1,q[2]*.8),r0=w*(back?1.55:1.3);
    const m1=(r0+w)*.53,leg=tube([[0,0,0,r0*.74,r0],[0,-a*.15,0,r0*.33+m1*.55,r0*.66+m1*.34],[0,-a*.3,0,r0*.16+m1*.82,r0*.34+m1*.66],[0,-a*.45,0,m1],[0,-a+e1,0,w*1.08],[0,-a,0,w*1.03],[0,-a-e1,0,w*.95],[0,-a-q[1]*.55,0,w*.82],[0,-b+e2,0,w*.75],[0,-b,0,w*.76],[0,-b-e2,0,w*.7],[0,-b-q[2],0,w*.68]],
      v=>v.y>-a?(S&&back&&v.y>-a*.45?dark:c):S?pale:c,10,fluff*.6);leg.userData.leg=[k,a,b,e1,e2];T[k+'s']=[leg];
    soft(leg,'body',body,[back?-L*.34:L*.34,-g*.35,(k[1]==='L'?-1:1)*g*.62],w*1.3,true,-a*.9);
    T[k+'p']=[tube([[-w*.3,0,0,w*.72,w*.95],[w*.9,-w*.12,0,w*.62,w*.9]],B.id==='desi'||S?pale:c,9)]}
  return T}
const LEG=B=>({F:[B.h*.34,B.h*.34,B.h*.09],B:[B.h*.34,B.h*.33,B.h*.18]});

export async function build(ctx){const{scene,me,blocks,solids,inside,BOUND,cam}=ctx,G=()=>window.__g,$=i=>document.getElementById(i);
  document.head.append(el('style',{},`#dogtime,#dogfeed{position:fixed;left:50%;transform:translateX(-50%);z-index:6;font:700 14px/1.2 Inter,system-ui,sans-serif;white-space:nowrap}#dogtime{top:112px;background:#b3261e;color:#fff;padding:6px 12px;border-radius:99px;pointer-events:none}#dogfeed{bottom:150px;min-height:46px;padding:10px 18px;border-radius:99px;border:2px solid #b97a06;background:#ffd34d;color:#3a2300;cursor:pointer}@media(max-height:480px){#dogtime{top:58px}#dogfeed{bottom:96px}}@media(min-height:481px){body:has(#jobbtn:not([hidden])) #dogfeed{bottom:206px}}@media(min-height:481px) and (max-width:820px){body:has(#jobbtn:not([hidden])) #dogfeed{bottom:300px}}
#dogbite{position:fixed;inset:0;pointer-events:none;z-index:7;opacity:0;box-shadow:inset 0 0 70px 26px rgba(215,20,20,.85);transition:opacity .7s}#dogbite.on{opacity:1;transition:none}#dogtime[hidden],#dogfeed[hidden]{display:none}`));
  const timeEl=el('div',{id:'dogtime',hidden:true}),feedBtn=el('button',{id:'dogfeed',type:'button',hidden:true,onclick:()=>feed()},`Give biscuits, ${PRICE.parleg} coins (F)`),red=el('div',{id:'dogbite'});document.body.append(timeEl,feedBtn,red);
  // ---------- free ground (a small grid over the wall lines, made on first use so that all other things are built)
  let cells=null;const CELL=4,grid=()=>{cells=new Map();for(const s of solids){const[a,b]=s,len=hypot(b[0]-a[0],b[1]-a[1]),car=abs(len-3.2)<.02?.55:0;for(let i=((min(a[0],b[0])-2)/CELL)|0,I=((max(a[0],b[0])+2)/CELL)|0;i<=I;i++)for(let j=((min(a[1],b[1])-2)/CELL)|0,J=((max(a[1],b[1])+2)/CELL)|0;j<=J;j++){const k=i*4096+j;let q=cells.get(k);if(!q)cells.set(k,q=[]);q.push([a,b,car])}}};
  const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
  const clear=(x,y,r=.45)=>{if(!cells)grid();for(const[a,b,car]of cells.get(((x/CELL)|0)*4096+((y/CELL)|0))||[])if(seg(x,y,a,b)<r+car)return false;
    for(const b of blocks)if(abs(x-b.c[0])<b.r+r&&abs(y-b.c[1])<b.r+r&&(inside(x,y,b.p)||b.p.some((a,i)=>seg(x,y,a,b.p[(i+1)%b.p.length])<r)))return false;
    return inside(x,y,BOUND)&&!inLake(x,y)&&!(ctx.low?.(x,y)<-.03)};
  const see=(ax,ay,bx,by,r=.4)=>{const d=hypot(bx-ax,by-ay),n=ceil(d/.35);for(let i=1;i<=n;i++)if(!clear(ax+(bx-ax)*i/n,ay+(by-ay)*i/n,r))return false;return true};
  const free=(x,y,r=1.2,far=40)=>{for(let d=0;d<=far;d+=1)for(let k=0;k<(d?16:1);k++){const p=[x+cos(k*PI/8)*d,y+sin(k*PI/8)*d];if(clear(...p,r))return p}return[x,y]};
  // ---------- homes
  const mid=l=>[l.reduce((s,q)=>s+q[0],0)/l.length,l.reduce((s,q)=>s+q[1],0)/l.length];
  let dogs=null;const homes=()=>{const bench=BENCHES.length?BENCHES[BENCHES.length>>1].p:[-20,-83],g3=[START[2]+(START[2]-START[0])*3,START[3]+(START[3]-START[1])*3];
    return[free(0,-42),free(...bench),free(66,150),free(...g3)]};
  // ---------- the one mesh
  const parts=[],pos=[],nor=[],col=[],idx=[];let V=0;
  BREEDS.forEach((B,n)=>{for(const[name,list]of Object.entries(shape(B)))for(const g of list){const p=g.attributes.position.array,c=g.attributes.color.array;const L=g.userData.leg;let bone=null,mix=null;if(L){const[,a,b,e1,e2]=L;bone=[];mix=[];for(let i=1;i<p.length;i+=3){const d=-p[i],j=d<(a+b)/2?0:1,at=j?b:a,e=j?e2:e1;bone.push(j);mix.push(clamp((d-at+e)/(2*e),0,1))}}
    parts.push({dog:n,name,at:V,p:p.slice(),n:g.attributes.normal.array.slice(),leg:L,bone,mix,soft:g.userData.soft});for(const i of g.index.array)idx.push(i+V);for(let i=0;i<c.length;i++){col.push(c[i]);pos.push(0);nor.push(0)}V+=p.length/3}});
  const geo=new THREE.BufferGeometry(),P=new THREE.BufferAttribute(new Float32Array(pos),3),N=new THREE.BufferAttribute(new Float32Array(nor),3);P.setUsage(THREE.DynamicDrawUsage);N.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',P);geo.setAttribute('normal',N);geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setIndex(idx);
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));mesh.name='campus dogs';mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh);
  // ---------- posing
  const W=new THREE.Matrix4(),Q=new THREE.Matrix4(),SEG=[0,1,2].map(()=>new THREE.Matrix4()),pose={};
  const M=(n,x,y,z,rz=0,ry=0,rx=0)=>{const m=pose[n]||(pose[n]=new THREE.Matrix4());m.makeRotationFromEuler(E.set(rx,ry,rz,'YZX'));m.setPosition(x,y,z);return m},E=new THREE.Euler();
  // two bones from the joint a to the point b: angles (turn about z, 0 = hanging down). bend +1: the joint between points forward
  const ik=(ax,ay,bx,by,l1,l2,bend)=>{let dx=bx-ax,dy=by-ay;const d=clamp(hypot(dx,dy),abs(l1-l2)+.004,l1+l2-.001),base=atan2(dx,-dy),a=base+bend*acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),kx=ax+sin(a)*l1,ky=ay-cos(a)*l1,ex=ax+sin(base)*d,ey=ay-cos(base)*d;return[a,kx,ky,atan2(ex-kx,-(ey-ky)),ex,ey]};
  const PH={walk:{BL:0,FL:.25,BR:.5,FR:.75},run:{BL:0,BR:.12,FL:.5,FR:.62}};
  function draw(d){const B=d.B,{h,L,g,leg:w}=B,l=LEG(B),run=d.v>3.2,moving=d.v>.08,cyc=h*(run?4:1.5),duty=run?.35:.62,S=moving?min(cyc*duty,h*(run?.85:.6)):0,ph=d.s/cyc,sit=d.sit,lie=d.lie,up=1-max(sit,lie),t=d.t;
    const bob=moving?run?sin(ph*2*PI)*h*.05:abs(sin(ph*2*PI))*h*.018:sin(t*2.3)*h*.004,pitch=(moving&&run?cos(ph*2*PI)*.09:0)+sit*.55,hy=h*.77;
    // the body middle: standing, sitting (rear down) or lying
    const ca=cos(pitch),sa=sin(pitch),cy=hy*up+sit*(h*.26+sa*L*.4)+lie*(g*.95)+bob,at=(x,y)=>[x*ca-y*sa,cy+x*sa+y*ca];
    M('body',0,cy,0,pitch);
    const nk=at(L*.4,g*.35),bark=d.bark>0?abs(sin(d.bark*13)):0,na=(run&&moving?-.25:0)+bark*.25+lie*(-.15)-sit*.1+(moving?0:sin(t*.7)*.04);
    M('neck',nk[0],nk[1],0,na);const hx=nk[0]+cos(na)*h*.19-sin(na)*h*.19,hyy=nk[1]+sin(na)*h*.19+cos(na)*h*.19,ha=bark*.35+(run&&moving?.08:0)-(moving?0:sin(t*.5)*.05),look=moving||d.st==='chase'?0:sin(t*.45+d.n)*.5;
    const head=M('head',hx,hyy,0,ha,look),part=(n,x,y,z,rz=0,rx=0)=>M(n,0,0,0,rz,0,rx).setPosition(x,y,z).premultiply(head),H=B.head;
    part('jaw',0,-H*.55,0,-(bark*.5+(run?.3:d.wag>.5?.18:0)));
    const flop=run&&moving?sin(ph*2*PI)*.2:0;for(const s of[1,-1])part(s>0?'earL':'earR',B.ear==='flop'?-H*.05:-H*.2,B.ear==='flop'?H*.6:H*.62,s*H*(B.ear==='flop'?.72:.55),B.ear==='point'&&run?.55:0,B.ear==='flop'?-s*flop:s*.12);
    const tb=at(-L*.5,g*.4),wag=sin(t*(d.wag>.5?14:5))*(d.wag>.5?.65:.15);M('tail',tb[0],tb[1],0,(B.tail==='plume'||B.tail==='curl'?0:run&&moving?-.35:0)+lie*.15,d.st==='chase'?0:wag);
    for(const k of['FL','FR','BL','BR']){const back=k[0]==='B',side=(k[1]==='L'?-1:1)*g*.62,q=l[k[0]],hip=at(back?-L*.34:L*.34,-g*.35);
      let fx=(back?-L*.34-h*.04:L*.34+h*.02),fy=w*.7;
      if(moving){const p=(ph+PH[run?'run':'walk'][k])%1;if(p<duty)fx+=S*(.5-p/duty);else{const u=(p-duty)/(1-duty);fx+=S*(u*u*(3-2*u)-.5);fy+=sin(u*PI)*h*(run?.2:.1)}}
      if(back){fx+=sit*(hip[0]+h*.24-fx)+lie*(hip[0]+h*.28-fx)}else{fx+=sit*(hip[0]+h*.04-fx)+lie*(hip[0]+h*.52-fx)}
      // c: the last short bone from the wrist or hock down to the paw
      const c=q[2],tilt=back?(.32*up+1.45*max(sit,lie)):(.06+1.4*lie),wx=fx-sin(tilt)*c,wy=fy+cos(tilt)*c,[a1,kx,ky,a2,ex,ey]=ik(hip[0],hip[1],wx,wy,q[0],q[1],back?1:-1),a3=atan2(fx-ex,-(fy-ey));
      const z=side*(1+lie*(back?.7:.2));M(k+'a',hip[0],hip[1],z,a1);M(k+'b',kx,ky,z,a2);M(k+'c',ex,ey,z,a3);M(k+'p',ex+sin(a3)*c,ey-cos(a3)*c,z,0)}
    W.makeRotationY(d.f).setPosition(d.x,.045+d.hop,-d.y);
    const a=P.array,b=N.array;
    for(const p of parts){if(p.dog!==d.n)continue;
      if(!p.leg){Q.multiplyMatrices(W,pose[p.name]);const e=Q.elements;for(let i=0,j=p.at*3;i<p.p.length;i+=3,j+=3){const x=p.p[i],y=p.p[i+1],z=p.p[i+2],u=p.n[i],v=p.n[i+1],q=p.n[i+2];
        a[j]=e[0]*x+e[4]*y+e[8]*z+e[12];a[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];a[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];b[j]=e[0]*u+e[4]*v+e[8]*q;b[j+1]=e[1]*u+e[5]*v+e[9]*q;b[j+2]=e[2]*u+e[6]*v+e[10]*q}continue}
      // a leg: every point follows its bone, and near a joint a mix of the two bones
      const[k,l1,l2]=p.leg,drop=[0,l1,l2];['a','b','c'].forEach((c,i)=>SEG[i].multiplyMatrices(W,pose[k+c]));
      for(let i=0,n=0,j=p.at*3;i<p.p.length;i+=3,j+=3,n++){const x=p.p[i],z=p.p[i+2],u=p.n[i],v=p.n[i+1],q=p.n[i+2],s0=p.bone[n],t=p.mix[n],e=SEG[s0].elements,f=SEG[s0+1].elements,y=p.p[i+1]+drop[s0],y2=p.p[i+1]+drop[s0+1],o=1-t;
        for(let c=0;c<3;c++){a[j+c]=o*(e[c]*x+e[4+c]*y+e[8+c]*z+e[12+c])+t*(f[c]*x+f[4+c]*y2+f[8+c]*z+f[12+c]);b[j+c]=o*(e[c]*u+e[4+c]*v+e[8+c]*q)+t*(f[c]*u+f[4+c]*v+f[8+c]*q)}}}
    // the joints: points near the host take its normal and fill the corner a little
    for(const p of parts){const s=p.soft;if(p.dog!==d.n||!s)continue;const e=Q.multiplyMatrices(W,pose[s.host]).elements,k=s.k;
      for(const n of s.list){const j=(p.at+n)*3,x=a[j]-e[12],y=a[j+1]-e[13],z=a[j+2]-e[14],h=onHost(s.pts,e[0]*x+e[1]*y+e[2]*z,e[4]*x+e[5]*y+e[6]*z,e[8]*x+e[9]*y+e[10]*z);if(h.d>=k)continue;
        const f=h.d>0?1-h.d/k:1,t=f*f*(3-2*f),push=max(0,k-abs(h.d))**2/(4*k),l=hypot(b[j],b[j+1],b[j+2])||1;
        for(let c=0;c<3;c++){const m=e[c]*h.x+e[4+c]*h.y+e[8+c]*h.z;a[j+c]+=m*push;b[j+c]=b[j+c]/l*(1-t)+m*t}}}}
  const gone=d=>{for(const p of parts)if(p.dog===d.n)P.array.fill(0,p.at*3,p.at*3+p.p.length)};
  // ---------- sounds made in code
  const noise=(sr,s,f)=>{const a=new Float32Array(s*sr|0);for(let i=0;i<a.length;i++)a[i]=f(i/sr);return a};
  const voice=(sr,dur,f0,f1,rough,g)=>{let p=0,n=0;return noise(sr,dur,t=>{const u=t/dur;p+=2*PI*(f0+(f1-f0)*u)/sr*(1+(u<.25?u*1.2:.3));n+=(random()*2-1-n)*.25;let v=0;for(let k=1;k<7;k++)v+=sin(p*k)/k;return g*(v*.6+n*rough)*min(1,t*120)*(1-u)**1.4})};
  let sfx=null;const sound=(k,d,g=.6)=>sfx?.play(k,{g,x:d.x,y:d.y,ref:6,rate:d.B.rate,j:.07});
  const head=d=>()=>[d.x+cos(d.f)*d.B.L*.6,d.y+sin(d.f)*d.B.L*.6,d.B.h*1.45+.15],say=(d,t,s=3)=>bubble(head(d),t,s,'dog'+d.n);
  // ---------- life
  const crumbs=[];let base=0,lastBite=-99,T=0;/* T = seconds of dog time */
  const step=(d,tx,ty,sp,dt)=>{const a=atan2(ty-d.y,tx-d.x),dist=sp*dt,n=max(1,ceil(dist/.25));let went=0;for(let i=0;i<n;i++)for(const k of[0,.5,-.5,1,-1,1.5,-1.5]){const s=dist/n,x=d.x+cos(a+k)*s,y=d.y+sin(a+k)*s;if(!clear(x,y,.4))continue;d.x=x;d.y=y;d.f+=turn(d.f,a+k)*min(1,dt*9);d.s+=s;went+=s;break}return went};
  const face=(d,dt)=>{d.f+=turn(d.f,atan2(me.y-d.y,me.x-d.x))*min(1,dt*5)};
  const rest=(d,s=3+random()*9)=>{d.st='rest';d.wait=s;d.how=['stand','sit','lie'][random()*3|0]};
  const roam=d=>{for(let i=0;i<12;i++){const a=random()*2*PI,r=3+random()*13,x=d.home[0]+cos(a)*r,y=d.home[1]+sin(a)*r;if(clear(x,y,.6)&&see(d.x,d.y,x,y,.5)){d.st='go';d.to=[x,y];d.wait=20;return}}
    if(!see(d.x,d.y,...d.home,.42)&&hypot(d.x-d.home[0],d.y-d.home[1])>16&&far(d)>50){[d.x,d.y]=d.home}rest(d)};
  const far=d=>hypot(cam.position.x-d.x,cam.position.z+d.y);
  const send=k=>dispatchEvent(new CustomEvent('campus',{detail:k}));
  function chase(d){d.st='chase';d.left=60+random()*60;d.ran=0;d.bites=0;d.done=0;d.i=base+max(0,crumbs.length-1);d.path=[[d.x,d.y]];d.mark=[d.x,d.y,0];d.bark=1}
  const stop=(d,why)=>{const escaped=!d.bites&&!d.done&&d.ran>8&&why!=='fed'&&why!=='off'&&why!=='drone';d.st='home';d.wait=60;d.cool=d.bites||d.done?30:6;
    if(escaped){ctx.say(earn(REWARD.job,'Outran a dog',{key:'dogrun',max:3})?`You outran the dog. +${REWARD.job} coins!`:`You outran the dog. ${noMore('dogrun',3)}`,3);send('dogrun')}};
  // the player rides into him
  function aside(d){const a=atan2(d.y-me.y,d.x-me.x),/* out of the wheels: to the side of my way first */l=cos(a-me.yaw)<0?PI:0,side=[me.yaw+l,me.yaw+l+PI,a+.8,a-.8,a];for(const q of side){const x=d.x+cos(q)*1.6,y=d.y+sin(q)*1.6;if(see(d.x,d.y,x,y,.4)){d.jump=[d.x,d.y,x,y,0];break}}}
  function hurtNot(d){aside(d);d.st='yelp';d.wait=.8;sound('dog yelp',d,.8);say(d,'Kai kai! (watch where you ride!)',1.6)}
  function bite(d){lastBite=T;d.bites++;const took=lose(PRICE.dogBite,'Dog bite');red.classList.add('on');setTimeout(()=>red.classList.remove('on'),250);const line=BITE[random()*BITE.length|0];
    ctx.say(took?`${line} -${took} coins.`:`${line} You have no coins. He took your dignity.`,3.5);sound('dog woof',d,.9);send('dogbite');
    // one bite is enough: every dog that is after you loses interest in a few seconds
    for(const o of dogs)if(o.st==='chase'){o.done=1;o.left=min(o.left,4.5)}}
  const near=()=>{let b=null,r=3.6;for(const d of dogs||[]){const q=hypot(me.x-d.x,me.y-d.y);if(q<r&&!(d.friend>0)){b=d;r=q}}return b};
  const playing=g=>$('start').hidden&&!g.room&&!g.ctx?.lv?.under&&!g.match&&!$('hud').classList.contains('touring');
  function feed(){const g=G(),d=g&&playing(g)&&!talking()&&me.mode!=='fly'&&near();if(!d||!spend(PRICE.parleg,'Biscuits for the dog'))return false;
    d.st='rest';d.how='sit';d.wait=8;d.friend=30;d.bark=0;say(d,'Slurp! Best friends for 30 seconds.',3);sound('dog woof',d,.4);feedBtn.hidden=true;return true}
  addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))feed()});
  function one(d,dt,g){const r=hypot(me.x-d.x,me.y-d.y),air=me.mode==='fly';d.t+=dt;d.friend-=dt;d.cool-=dt;d.bark-=dt;d.hop=0;const x0=d.x,y0=d.y;let sit=0,lie=0,wag=d.friend>0?1:0;
    // the scooter is coming at him: very near, or ahead on its way (farther when faster)
    const fwd=((d.x-me.x)*-sin(me.yaw)+(d.y-me.y)*cos(me.yaw))*Math.sign(me.v||0),lat=abs((d.x-me.x)*cos(me.yaw)+(d.y-me.y)*sin(me.yaw)),wheels=me.mode==='ride'&&abs(me.v)>.5&&(r<1.1||fwd>0&&fwd<1.2+abs(me.v)*.2&&lat<.8);
    if((d.st==='rest'||d.st==='go'||d.st==='home'||d.st==='hello')&&wheels&&d.cool<0&&!(d.friend>0))hurtNot(d);
    // a friend, or a dog already chasing, only hops out of the way
    else if(wheels&&!d.jump&&d.st!=='yelp')aside(d);
    // comes to say hello to somebody slow and on foot
    else if((d.st==='rest'||d.st==='go')&&me.mode==='walk'&&r<4&&me.v<2.2&&d.cool<0&&see(d.x,d.y,me.x,me.y)){d.st='hello';d.b=0}
    const j=d.jump;if(j){const u=j[4]=min(1,j[4]+dt/.35);d.x=j[0]+(j[2]-j[0])*u;d.y=j[1]+(j[3]-j[1])*u;d.hop=sin(u*PI)*.35;if(u>=1)d.jump=null}
    if(d.st==='rest'){sit=d.how==='sit'?1:0;lie=d.how==='lie'?1:0;if(d.friend>0&&r<5)face(d,dt);if((d.wait-=dt)<0)roam(d)}
    else if(d.st==='go'){const q=step(d,...d.to,TROT,dt);if(hypot(d.to[0]-d.x,d.to[1]-d.y)<.4||(d.wait-=dt)<0||q<TROT*dt*.3)rest(d)}
    else if(d.st==='hello'){wag=1;face(d,dt);if(r>1.5)step(d,me.x,me.y,TROT*1.3,dt);else sit=1;if((d.b-=dt)<0){d.b=7;say(d,d.friend>0?'Woof (more biscuits? no? ok)':SAY[d.say++%SAY.length],4);sound('dog woof',d,.25)}if(r>6||me.mode!=='walk'||me.v>3){d.cool=4;rest(d,2)}}
    else if(d.st==='yelp'){face(d,dt);if((d.wait-=dt)<0){chase(d);say(d,ANGRY[random()*ANGRY.length|0],3);send('dogchase')}}
    else if(d.st==='chase'){wag=0;d.left-=dt;d.ran+=dt;
      if(air||r>FAR){stop(d,air?'drone':'far')}else if(d.left<=0){stop(d,'time');say(d,d.done?'Woof (ok, lesson given. Bye.)':'Woof (I am tired. You win.)',3)}else{
        if((d.bark2-=dt)<0){d.bark2=.7+random()*1.1;d.bark=.45;sound('dog woof',d,.55);if(random()<.15)say(d,ANGRY[random()*ANGRY.length|0],2)}
        const cool=T-lastBite<15,keepBack=cool?2.3:.55;
        if((d.look-=dt)<0){d.look=.15;d.seen=r<30&&see(d.x,d.y,me.x,me.y,.38);if(d.seen)d.i=base+crumbs.length-1;else for(let i=min(base+crumbs.length-1,d.i+10);i>d.i;i--)if(see(d.x,d.y,...crumbs[i-base],.38)){d.i=i;break}}
        let to=[me.x,me.y];if(!d.seen){d.i=max(d.i,base);while(d.i<base+crumbs.length-1&&hypot(crumbs[d.i-base][0]-d.x,crumbs[d.i-base][1]-d.y)<.5)d.i++;to=crumbs[d.i-base]||to}
        if(!d.seen||r>keepBack){let sp=min(RUN,1.5+(r-keepBack)*4+me.v*(cool?.9:.5));if(!d.seen)sp=max(sp,5);step(d,...to,sp,dt)}else face(d,dt);
        if(!cool&&hypot(me.x-d.x,me.y-d.y)<.8&&!(d.friend>0))bite(d);
        const last=d.path[d.path.length-1];if(hypot(d.x-last[0],d.y-last[1])>1&&d.path.length<900)d.path.push([d.x,d.y]);
        // cannot get any closer for 6 s (a wall or water between): give up
        if(hypot(d.x-d.mark[0],d.y-d.mark[1])>1||r<4)d.mark=[d.x,d.y,0];else if((d.mark[2]+=dt)>6&&d.st==='chase')stop(d,'far')}}
    else if(d.st==='home'){// back along his own way
      const p=d.path;while(p.length&&hypot(p[p.length-1][0]-d.x,p[p.length-1][1]-d.y)<.6)p.pop();for(let k=max(0,p.length-6);k<p.length-1;k++)if(see(d.x,d.y,...p[k],.45)){p.length=k+1;break}
      d.wait-=dt;if(!p.length||d.wait<0||step(d,...p[p.length-1],p.length>4?2.6:TROT,dt)<dt*.3){if(far(d)>60){[d.x,d.y]=d.home}rest(d,2)}else if(hypot(d.x-d.home[0],d.y-d.home[1])<10&&see(d.x,d.y,...d.home,.5))rest(d,2)}
    const moved=hypot(d.x-x0,d.y-y0)/max(dt,1e-3);d.v+=(moved-d.v)*min(1,dt*10);if(d.v<.05)d.v=0;else{sit=0;lie=0}
    const k=min(1,dt*5);d.sit+=(sit-d.sit)*k;d.lie+=(lie-d.lie)*k;d.wag=wag}
  let fx=0,fy=0,hidden=false;
  function life(dt,all){const g=G();if(!g)return;if(!dogs){const H=homes();dogs=BREEDS.map((B,n)=>({B,n,home:H[n],x:H[n][0],y:H[n][1],f:random()*6,st:'rest',how:['sit','lie','stand','sit'][n],wait:4+random()*6,t:n*3,s:0,v:0,sit:0,lie:0,wag:0,hop:0,friend:0,cool:0,bark:0,bark2:0,look:0,say:n}))}
    const f=ctx.sfx;if(f&&sfx!==f){sfx=f;f.add('dog woof',sr=>voice(sr,.2,330,210,.5,.3));f.add('dog yelp',sr=>{const a=voice(sr,.2,820,1100,.1,.25),o=new Float32Array(a.length*2.4|0);o.set(a);o.set(a,a.length*1.25|0);return o})}
    const out=playing(g);if(!out){for(const d of dogs)if(d.st==='chase'||d.st==='yelp'){stop(d,g.room?'room':'off')}timeEl.hidden=feedBtn.hidden=true;$('hud').classList.remove('chased');return}
    if(talking()){feedBtn.hidden=true;return}T+=dt;
    // the map or a faint took the player away: that is not outrunning
    if(hypot(me.x-fx,me.y-fy)>5)for(const d of dogs)if(d.st==='chase')stop(d,'off');
    // where the player went, one point a metre: a dog that cannot see the player follows these
    const chasing=dogs.some(d=>d.st==='chase');if(!chasing){base+=crumbs.length;crumbs.length=0;crumbs.push([me.x,me.y])}else if(hypot(me.x-fx,me.y-fy)>1){crumbs.push([me.x,me.y]);if(crumbs.length>600){crumbs.shift();base++}}if(!chasing||hypot(me.x-fx,me.y-fy)>1){fx=me.x;fy=me.y}
    for(const d of dogs){if(d.st!=='chase'&&d.st!=='yelp'&&!all&&far(d)>110)continue;/* far away: frozen */one(d,dt,g)}
    const c=dogs.filter(d=>d.st==='chase');timeEl.hidden=!c.length;$('hud').classList.toggle('chased',c.length>0);if(c.length)timeEl.textContent=`${c.length>1?c.length+' dogs':'Dog'} chasing you: ${ceil(max(...c.map(d=>d.left)))} s`;
    feedBtn.hidden=me.mode==='fly'||!near()}
  let nth=0;function show(){const g=G();mesh.visible=!!g&&!g.room&&!g.match&&!!dogs&&!$('hud').classList.contains('touring');if(!mesh.visible)return;let any=false,on=false;nth++;for(const d of dogs){/* only dogs on screen, and beyond 40 m in every second picture */const r=far(d);if(r<80&&seen(cam,d.x,.5,-d.y,2.5)){on=true;if(r<40||!d.drawn||(nth+d.n)%2){draw(d);d.drawn=any=true}}else if(d.drawn!==false){gone(d);d.drawn=false;any=true}}mesh.visible=on;if(any){P.needsUpdate=N.needsUpdate=true}}
  return{always:true,c:[0,0],test:{get dogs(){return dogs},clear,see,feed,life,show,chase,bite,mesh,homes},update(dt){life(dt);show()}}}
