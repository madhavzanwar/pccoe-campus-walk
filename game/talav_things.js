// Ganesh Talav: road gate, side gate, stone gate, drive with lamp statues, memorial wall, terrace with jetty, parked vehicles.
// Seen in videos (docs/handover/talav.md); the side gate and all sizes are a guess.
import {ground,weather} from './look.js';
const{sin,cos,PI,abs,max,min,floor,round,hypot,sqrt}=Math;
export const things=c=>{
 const{T,THREE,ctx,add,bar,B,many,paint,pic,bumps,dot,wallSeg,rnd,pick,mats,mergeGeometries}=c,V3=THREE.Vector3;
 // ---- tools
 const soft=[],flat=g=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);return g},
 at=(g,x,y,h,a=0)=>g.rotateY(a).translate(x,h,-y),put=(g,col,x=0,y=0,h=0,a=0,L=soft)=>{g=paint(flat(g),col);L.push(at(g,x,y,h,a));return g},
 // box with rounded edges, length along x, base at 0
 rb=(L,H,D,r=.025)=>{const l=L/2-r,s=new THREE.Shape([[-l,r],[l,r],[l,H-r],[-l,H-r]].map(p=>new THREE.Vector2(...p)));return new THREE.ExtrudeGeometry(s,{depth:D-2*r,bevelSize:r,bevelThickness:r,bevelSegments:1}).translate(0,0,-D/2+r)},
 lathe=(p,n=16,f=null)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);if(f){const a=g.attributes.position;for(let i=0;i<a.count;i++){const q=f(a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,...q)}g.computeVertexNormals()}return g},
 ball=(r,sx=1,sy=1,sz=1,n=12)=>new THREE.SphereGeometry(r,n,max(6,n*.7|0)).scale(sx,sy,sz),
 // round bar whose thickness changes: points [x,y,z] in the local 3D frame
 limb=(p,r,n=8,k=3)=>{const C=new THREE.CatmullRomCurve3(p.map(q=>new V3(...q))),m=(p.length-1)*k,g=new THREE.TubeGeometry(C,m,1,n,false),a=g.attributes.position,q=new V3(),o=new V3();for(let i=0;i<=m;i++){C.getPointAt(i/m,q);const t=i/m*(r.length-1),j=min(r.length-2,floor(t)),R=r[j]+(r[j+1]-r[j])*(t-j);for(let e=0;e<=n;e++){const v=i*(n+1)+e;o.fromBufferAttribute(a,v).sub(q).multiplyScalar(R).add(q);a.setXYZ(v,o.x,o.y,o.z)}}g.computeVertexNormals();return g},
 cyl=(r,H,n=12,r2=r)=>new THREE.CylinderGeometry(r2,r,H,n).translate(0,H/2,0),pyr=(w,H)=>{const g=new THREE.ConeGeometry(w*.7071,H,4).rotateY(PI/4).translate(0,H/2,0).toNonIndexed();g.computeVertexNormals();return g},
 frame=(x,y,ang)=>{const u=[cos(ang),sin(ang)],v=[-u[1],u[0]];return{u,v,a:ang,P:(s,o,h)=>h===undefined?[x+u[0]*s+v[0]*o,y+u[1]*s+v[1]*o]:[x+u[0]*s+v[0]*o,y+u[1]*s+v[1]*o,h]}};
 // ---- words and boards, all in one picture
 const DV='"Noto Sans Devanagari","Nirmala UI",Mangal,"Kohinoor Devanagari",Lohit Devanagari,sans-serif',REG={main:[0,0,1024,340],udyan:[0,340,1024,130],red:[0,470,430,554],plate:[430,470,330,554],note:[760,470,264,270],side:[760,740,264,120]},boards=[];
 const words=(g,s,x,y,z,col,shadow)=>{g.font=`700 ${z}px ${DV}`;g.textAlign='center';g.textBaseline='middle';if(shadow){g.fillStyle=shadow;for(let i=1;i<9;i+=2)g.fillText(s,x+i,y+i)}g.fillStyle=col;g.fillText(s,x,y);g.lineWidth=z*.035;g.strokeStyle=col;g.strokeText(s,x,y)};
 const atlas=pic(1024,1024,(g,w)=>{const R=(k,col)=>{g.fillStyle=col;g.fillRect(...REG[k])},grime=(k,n)=>{const[x,y,a,b]=REG[k];for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.6?'30,15,8':'255,240,220'},${rnd()*.07})`;g.fillRect(x+rnd()*a,y+rnd()*b,2+rnd()*14,1+rnd()*4)}};
  R('main','#a8161c');words(g,'गणेश तलाव',512,178,190,'#f4c51c','#2a0707');grime('main',900);
  R('udyan','#92714e');words(g,'उद्यान',512,410,88,'#efe6d2','#3a2a1a');grime('udyan',500);
  R('side','#a8161c');words(g,'गणेश तलाव',892,804,46,'#f4c51c','#2a0707');
  const lines=(x,y,a,b,n,col)=>{for(let j=0;j<n;j++){let q=x;const e=x+a*(j%5===4?.55:.9+rnd()*.1),H=b/n;while(q<e){const l=6+rnd()*26;g.fillStyle=col;g.fillRect(q,y+j*H,min(l,e-q),2);for(let i=0;i<l/7;i++)g.fillRect(q+i*7+rnd()*2,y+j*H,2+rnd()*3,H*(.3+rnd()*.25));q+=l+6}}};
  R('red','#6d1519');g.strokeStyle='#c9a24a';g.lineWidth=5;g.strokeRect(14,484,402,526);g.fillStyle='#ead9b8';g.fillRect(120,502,190,14);lines(38,535,354,460,24,'#e3d2b4');
  R('plate','#17191b');g.strokeStyle='#83868a';g.lineWidth=3;g.strokeRect(444,484,302,526);lines(466,510,258,480,20,'#c9ccce');
  R('note','#e9ece6');g.fillStyle='#1d5a86';g.fillRect(760,470,264,52);lines(780,545,224,170,8,'#33495a');grime('note',150)});
 // board: middle x,y, foot height h, faces the side right of angle a
 const board=(k,x,y,h,a,w,H)=>{const g=new THREE.PlaneGeometry(w,H),[X,Y,W,D]=REG[k],u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(X+1+u.getX(i)*(W-2))/1024,1-(Y+D-1-u.getY(i)*(D-2))/1024);boards.push(at(paint(flat(g),'#ffffff'),x,y,h+H/2,a))};
 // ---- leaves: clipped hedges, pots
 const lt=pic(256,256,(g,w)=>{g.fillStyle='#16270d';g.fillRect(0,0,w,w);for(let i=0;i<1500;i++){const x=rnd()*w,y=rnd()*w,l=5+rnd()*8,k=i/1500,v=50+k*70+rnd()*40;for(const dx of[-w,0,w])for(const dy of[-w,0,w]){if(x+dx<-14||x+dx>w+14||y+dy<-14||y+dy>w+14)continue;g.save();g.translate(x+dx,y+dy);g.rotate(i*2.4);g.fillStyle=`rgb(${v*.62},${v},${v*.3})`;g.beginPath();g.ellipse(0,0,l,l*.38,0,0,7);g.fill();g.fillStyle='rgba(235,255,190,.16)';g.fillRect(-l*.8,-.5,l*1.6,1);g.restore()}}}),lm=weather(new THREE.MeshStandardMaterial({map:lt,normalMap:bumps(lt,2),vertexColors:true,roughness:.7,side:THREE.DoubleSide})),green=[];
 const uvs=(g,k)=>{const u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)abs(n.getY(i))>.7?u.setXY(i,p.getX(i)*k,p.getZ(i)*k):u.setXY(i,(abs(n.getX(i))>.7?p.getZ(i):p.getX(i))*k,p.getY(i)*k);return g};
 const hedge=(x,y,a,L,D,H,h=0,col='#ffffff')=>{const g=new THREE.BoxGeometry(L,H,D,max(2,round(L/.3)),max(2,round(H/.2)),max(2,round(D/.2)));uvs(g,1.1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),n=sin(X*9.1+Z*5+x)*.02+sin(X*3.3+Y*8+y)*.022,tp=Y>H*.4?.95:1;p.setXYZ(i,X*(1+n/L)*(L>1?1:tp),Y+n*(Y>0?1:0),Z*tp*(1+n*2/D))}g.computeVertexNormals();put(g,col,x,y,h+H/2,a,green);
  const n=round(L*(H*2+D)*18),q=[],U=[];for(let i=0;i<n;i++){const X=(rnd()-.5)*L,t=rnd()*(H*2+D),s=t<H?-1:t<2*H?1:0,Y=s?(t%H)-H/2:H/2,Z=s?s*D*.49:(rnd()-.5)*D,l=.05+rnd()*.05,e=rnd()*6.28,dx=cos(e)*l,dz=s?s*l*.8:sin(e)*l,dy=s?sin(e)*l*.7:l*.7;q.push(X,Y,Z,X+dx,Y+dy,Z+dz,X+dx*.5+dz*.35,Y+dy*.5+.02,Z+dz*.5-dx*.35);const z=rnd();U.push(z,z,z+.05,z,z,z+.05)}
  const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(q,3));f.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));f.computeVertexNormals();put(f,pick(['#e9ffd0','#d6f0b4']),x,y,h+H/2,a,green)};
 // plant with long bent leaves (n leaves of length l)
 const plant=(x,y,h,l,n=16,col='#e6ffc4')=>{const q=[],U=[],tri=(a,b,d)=>{q.push(...a,...b,...d);U.push(.1,.1,.13,.1,.12,.14)};for(let i=0;i<n;i++){const a=i*2.4+rnd()*.5,e=.5+rnd()*.7,L=l*(.7+rnd()*.5),m=5,P=k=>{const t=k/m,r=L*e*t*(.55+.3*t),y=L*(t*1.05-t*t*e*.75);return[cos(a)*r,y,sin(a)*r]};for(let k=1;k<=m;k++){const A=P(k-1),D=P(k);tri([A[0]-sin(a)*.008,A[1],A[2]+cos(a)*.008],[A[0]+sin(a)*.008,A[1],A[2]-cos(a)*.008],D);if(k>1)for(const s of[-1,1])for(const f of[.25,.8]){const M=A.map((v,z)=>v+(D[z]-v)*f),w=l*.24*(1.25-k/m*.7),o=[M[0]+sin(a)*s*w+cos(a)*w*.55,M[1]-w*.22,M[2]-cos(a)*s*w+sin(a)*w*.55];tri(M,[M[0]+cos(a)*.035,M[1]+.012,M[2]+sin(a)*.035],o)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));put(g,col,x,y,h,0,green)};
 const pot=(x,y,s=1)=>{put(lathe([[0,0],[.13,0],[.18,.27],[.2,.28],[.2,.33],[.165,.33],[.155,.27],[0,.27]].map(p=>[p[0]*s,p[1]*s]),14),pick(['#26272a','#26272a','#1f2022','#9a4a30']),x,y,.03);plant(x,y,.3*s,.75*s*(.8+rnd()*.5),13,pick(['#e6ffc4','#cfeaa6','#f4ffd8']))};
 // ---- steel and walls
 const white='#e6e6e0',dc=y=>{const D=T.DRIVE;for(let i=1;i<D.length;i++)if(D[i][1]>=y){const a=D[i-1],b=D[i];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return D.at(-1)[0]};
 const rail=(p,h0=0,solid=true,H=1.02)=>{const Q=B(p[0][1]);for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/1.8)),h=t=>h0+t;for(let k=i?1:0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;bar(Q,[x,y,h(-.05)],[x,y,h(H)],.028,white,7);Q.box(x,y,h(0),[1,0],.13,.13,.012,'#c9c9c2')}bar(Q,[...a,h(H)],[...b,h(H)],.03,white,7);for(let k=1;k<6;k++)bar(Q,[...a,h(H*k/6.1)],[...b,h(H*k/6.1)],.013,'#dcdcd6',4)}if(solid)wallSeg(p)};
 // red wall with block grooves and a dark stone on top
 const redWall=(a,b,H=.72,solid=true)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],Q=B(a[1]),R=max(1,round(H/.24)),h=H/R;Q.box(...m,0,u,l,.3,H,'#4a211c');for(let j=0;j<R;j++){let s=j%2?-.3:0;while(s<l-.02){const e=min(l,s+.6),q=max(0,s),w=e-q-.02;if(w>.03){const z=q+w/2;Q.box(a[0]+u[0]*z,a[1]+u[1]*z,j*h+.01,u,w,.35,h-.02,pick(['#8b3f35','#83392f','#91463b','#7c352c']))}s+=.6}}const n=max(1,round(l/1.2));for(let i=0;i<n;i++){const z=l*(i+.5)/n;Q.box(a[0]+u[0]*z,a[1]+u[1]*z,H,u,l/n-.008,.44,.05,pick(['#3c4048','#434750','#383c43']),true)}if(solid)wallSeg([a,b])};
 // steel gate leaf from a to b
 const leaf=(a,b,H,col,up,lying)=>{const Q=B(a[1]),l=hypot(b[0]-a[0],b[1]-a[1]),z=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h0=.1;for(const t of[0,.5,1])bar(Q,[...z(t),h0-.04],[...z(t),H],.032,col,6);for(const h of[h0,H])bar(Q,[...a,h],[...b,h],.03,col,6);if(up){const n=round(l/.13);for(let i=1;i<n;i++)bar(Q,[...z(i/n),h0],[...z(i/n),H],.011,col,4)}for(let i=1;i<lying;i++)bar(Q,[...a,h0+(H-h0)*i/lying],[...b,h0+(H-h0)*i/lying],.016,col,5);wallSeg([a,b])};

 // ================= 1. road gate
 {const F=frame(...T.GATE,Math.atan2(.23,.97)),P=F.P,a=F.a,wt='#cfcfca',w2='#dcdcd6';
  for(const s of[-1,1]){const p=P(s*4.95,0),big=(L,H,D,h,col=wt,r=.03)=>put(rb(L,H,D,r),col,...p,h,a);
   big(1.05,.55,1.05,0,'#a9a8a2');big(.8,2.75,.8,.55);for(const h of[1.15,1.7,2.25,2.8])big(.84,.05,.84,h,'#b7b7b1',.012);big(.92,.16,.92,3.02,w2);
   // head that leans to the outside
   const q=P(s*5.12,0);put(rb(1.25,.2,.95),w2,...q,3.3,a);put(rb(1.5,.2,1.05),wt,...P(s*5.2,0),3.5,a);put(rb(.95,.42,.7),w2,...P(s*5.3,0),3.7,a);
   // tusk: thick over the head, the tip bends up towards the middle
   put(limb([[s*.55,3.75,0],[s*.05,3.98,0],[-s*.75,4.28,0],[-s*1.5,4.78,0],[-s*2.05,5.5,0]],[.27,.31,.29,.2,.03],14,6),'#ecebe4',...P(s*4.95,0),0,a);
   put(limb([[s*.62,3.7,0],[s*.5,3.77,0],[s*.36,3.83,0]],[.33,.35,.34],14,2),'#c9a24a',...P(s*4.95,0),0,a);
   dot(...p,.45);
   // open leaves along the inner side, small side rail to the wall
   leaf(P(s*4.55,.5),P(s*4.9,4.9),1.55,'#dfe2e2',true,3);const e=[P(s*5.4,0),P(s*6.9,0)];leaf(...e,1.55,'#dfe2e2',true,3)}
  // red board, stands in front of the border wall to the right
  const Q=frame(...P(9.35,-.62),a);put(rb(4.7,1.6,.34),'#a8161c',...Q.P(0,0),.28,a);put(rb(5,.3,.6),'#d8d5ca',...Q.P(0,0),0,a);put(rb(4.7,.13,.44),'#e2b41e',...Q.P(0,0),1.86,a);board('main',...Q.P(0,-.18),.3,a,4.5,1.55);
  for(const s of[-2.5,2.5]){put(rb(.55,2.05,.55),'#dedbd0',...Q.P(s,0),0,a);put(rb(.68,.1,.68),'#d9d5c6',...Q.P(s,0),2.05,a);put(pyr(.66,.26),'#e2b41e',...Q.P(s,0),2.15,a)}
  wallSeg([Q.P(-2.7,0),Q.P(2.7,0)]);for(let i=0;i<9;i++)plant(...Q.P(-2.1+i*.53,-.5),0,.38,9,'#d6f0b4')}

 // ================= 2. small side gate (guess)
 {const F=frame(...T.SIDE,Math.atan2(3.9,16.1)),P=F.P,a=F.a;for(const s of[-1,1]){const p=P(s*2.35,0);tower(p,F.u,.62,.62,.56,.56,0,2.15);put(rb(.78,.1,.78),'#b8b2a4',...p,2.14,a);put(pyr(.7,.2),'#b8b2a4',...p,2.24,a);dot(...p,.32);
   const q=P(s*3.3,0);tower(q,F.u,1.3,.4,1.3,.4,0,.98);B(q[1]).box(...q,.98,F.u,1.35,.48,.08,'#b8b2a4');wallSeg([P(s*2.6,0),P(s*4.2,0)])}
  leaf(P(-2,.35),P(-2.15,3.1),1.7,'#3d5a50',true,2);
  for(const s of[-.62,.62])bar(B(193),P(3.5+s,-.3,.9),P(3.5+s,-.3,2.05),.03,'#5b6063',6);board('side',...P(3.5,-.345),1.35,a,1.5,.68);put(rb(1.56,.74,.05,.012),'#7a1216',...P(3.5,-.31),1.32,a)}

 // rough stone block, wide at the foot (w0,d0), narrow at the top (w1,d1)
 function tower(p,u,w0,d0,w1,d1,h,H,col='#ffffff'){const Q=B(p[1],'S'),v=[-u[1],u[0]],nz=max(1,round(H/.42)),j=(x,y,z,k)=>{const q=sin(round(x*50)*12.9+round(y*50)*78.2+round(z*50)*37.7+k*9)*43758.5;return(q-floor(q)-.5)*.085},
   pt=(s,t,k)=>{const f=k/nz,z=h+H*f,W=(w0+(w1-w0)*f)/2,D=(d0+(d1-d0)*f)/2,x=p[0]+u[0]*s*W+v[0]*t*D,y=p[1]+u[1]*s*W+v[1]*t*D,e=min(w1,d1)>.8?1:.55;return[x+j(x,y,z,1)*e,y+j(x,y,z,2)*e,z]};
  for(const[f,L]of[[0,w0],[1,d0],[2,w0],[3,d0]]){const n=max(1,round(L/.42)),q=i=>{const t=-1+2*i/n;return f===0?[t,-1]:f===1?[1,t]:f===2?[t,1]:[-1,t]},N=f===0?[-v[0],-v[1],0]:f===1?[u[0],u[1],0]:f===2?[v[0],v[1],0]:[-u[0],-u[1],0];for(let k=0;k<nz;k++)for(let i=0;i<n;i++)Q.quad(pt(...q(i),k),pt(...q(i+1),k),pt(...q(i+1),k+1),pt(...q(i),k+1),N,col)}
  Q.quad(pt(-1,-1,nz),pt(1,-1,nz),pt(1,1,nz),pt(-1,1,nz),[0,0,1],'#bdbbb4')}

 // ================= 3. stone gate
 {const[X,Y]=T.STONE,u=[1,0],S=(s,o,...r)=>tower([X+s,Y+o],u,...r),cap=(s,o,h,L,D,H=.09,col='#8f8c84')=>put(rb(L,H,D,.02),col,X+s,Y+o,h);
  // left: guard room below, tower above, two horns of different height
  S(-5.35,0,3.4,3,3.3,2.9,0,2.75);cap(-5.35,0,2.74,3.95,3.6,.17,'#7d766a');S(-5.2,.1,2.85,2.3,2.62,2.1,2.9,3.15);cap(-5.2,.1,6.03,2.8,2.3);
  S(-6.05,.1,.8,1.9,.74,1.8,6.1,1.35);cap(-6.05,.1,7.43,.9,1.98,.08);S(-4.3,.1,.78,1.9,.7,1.8,6.1,.95);cap(-4.3,.1,7.03,.86,1.98,.08);S(-5.2,.1,1,1.6,1,1.5,6.1,.3);
  // window of the guard room (south and drive side), deep opening higher up
  const win=(s,o,h,w,H,a,E)=>{const d=.09,F=frame(X+s,Y+o,a);put(rb(w+.26,.1,.34,.015),'#7b5a3c',...F.P(0,-.06),h-.1,a);put(rb(w+.3,.13,.3,.015),'#7b5a3c',...F.P(0,-.05),h+H,a);for(const k of[-1,1])put(rb(.12,H,.26,.015),'#6d4e34',...F.P(k*(w/2+.05),-.04),h,a);const Q=B(Y,E?'E':'P'),q=[F.P(-w/2,-d,h),F.P(w/2,-d,h),F.P(w/2,-d,h+H),F.P(-w/2,-d,h+H)];Q.quad(...q,[-F.v[0],-F.v[1],0],E?'#1d2622':'#15140f');if(E){for(let i=0;i<=6;i++)bar(B(Y),F.P(-w/2+w*i/6,-.13,h),F.P(-w/2+w*i/6,-.13,h+H),.012,'#2f5a48',5);for(const t of[.33,.66])bar(B(Y),F.P(-w/2,-.13,h+H*t),F.P(w/2,-.13,h+H*t),.012,'#2f5a48',5)}};
  win(-5.5,-1.52,1.05,1.15,1.1,0,true);win(-3.68,.1,1.05,.95,1.1,PI/2,true);win(-5.25,-1.02,3.95,1.15,1.3,0);
  // right: two columns with wooden pieces between them
  S(6.3,-.1,1.7,1.75,1.5,1.55,0,5.75);cap(6.3,-.1,5.74,1.66,1.7);S(6.3,-.1,1.4,1.45,1.3,1.35,5.82,1.15);cap(6.3,-.1,6.96,1.46,1.5,.08);
  S(4.42,.25,1.5,1.35,1.34,1.2,0,5.95);cap(4.42,.25,5.94,1.5,1.36);for(const h of[1.3,2.6,3.9,5])put(rb(.95,.24,.8,.03),'#8a6442',X+5.35,Y+.05,h);
  // beam with the round ends of logs
  put(rb(8.7,.62,.55,.035),'#92714e',X-.1,Y-.02,4.28);put(rb(8.5,.07,.63,.02),'#6f5236',X-.1,Y-.02,4.25);for(let i=0;i<13;i++){const x=X-3.7+i*.6+(rnd()-.5)*.06,r=.145+rnd()*.03,l=1.25+rnd()*.25;const g=new THREE.CylinderGeometry(r,r*.94,l,11,1,true).rotateX(PI/2);put(g,pick(['#7a5a3d','#6f5138','#846345']),x,Y-.02,4.9+r);for(const s of[-1,1])put(new THREE.CircleGeometry(r*(s>0?1:.95),11).rotateY(s>0?0:PI),pick(['#b8976c','#a98860','#c2a27a']),x,Y-.02-s*(l/2+.002),4.9+r)}
  board('udyan',X-.1,Y-.305,4.32,0,4.4,.55);
  // low black gate leaves, open to the inside, two notice boards
  leaf([X-3.5,Y+1.5],[X-3.62,Y+4.9],1.45,'#1d1e20',false,8);leaf([X+3.5,Y+1],[X+3.62,Y+4.4],1.45,'#1d1e20',false,8);
  board('note',X-6.55,Y-1.6,1.15,0,.75,.9);put(rb(.8,.95,.05,.01),'#33506a',X-6.55,Y-1.55,1.12);board('note',X+4.42,Y-.5,1.2,0,.85,.95);put(rb(.9,1,.05,.01),'#33506a',X+4.42,Y-.46,1.17);
  wallSeg([[X-7.05,Y-1.5],[X-3.65,Y-1.5],[X-3.65,Y+1.5],[X-7.05,Y+1.5]],true);wallSeg([[X+3.7,Y-.9],[X+7.15,Y-.9],[X+7.15,Y+.9],[X+3.7,Y+.9]],true)}

 // ================= 4. drive: fence, statues
 const OPEN=[250,254],fx=y=>dc(y)-6.45,FE=265.5;
 {const run=(y0,y1)=>{const n=max(1,round((y1-y0)/3)),st=(y1-y0)/n;for(let i=0;i<=n;i++){const y=y0+st*i,x=fx(y);put(rb(.42,1.35,.42),'#e4e1d7',x,y,0);put(rb(.27,.8,.03,.008),'#8e9490',x+.215,y,.35,PI/2);put(rb(.54,.09,.54,.02),'#e07f22',x,y,1.35);put(pyr(.5,.24),'#edbb1f',x,y,1.44);if(i===n)break;const Y=y+st,X=fx(Y),l=hypot(X-x,st),u=[(X-x)/l,st/l],m=[(x+X)/2,y+st/2],Q=B(y);Q.box(...m,0,u,l,.24,.52,'#dcd8cc');Q.box(...m,.52,u,l-.4,.32,.06,'#c7c2b4');for(const h of[.74,1.28])bar(Q,[x,y,h],[X,Y,h],.017,'#191a1c',5);for(let k=1;k<l/.14-1;k++){const t=k*.14/l,a=x+(X-x)*t,b=y+st*t;if(t<.075||t>.925)continue;bar(Q,[a,b,.58],[a,b,1.42],.009,'#191a1c',4);Q.cyl(a,b,1.42,.02,.09,'#191a1c',4,.001,false)}}wallSeg([[fx(y0),y0],[fx(y1),y1]])};
  run(219.2,236.3);run(239.7,OPEN[0]);run(OPEN[1],FE);
  // bed with low kerb between fence and parking strip
  const bed=(y0,y1)=>{const n=round((y1-y0)/.9);for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n;B(y).box(dc(y)-4.95,y,0,[0,1],(y1-y0)/n-.02,.14,.2,i%2?'#d8b440':'#c9c4b6')}for(let y=y0;y<y1-.01;y+=1){const Y=min(y1,y+1);B(y0).quad([fx(y)+.1,y,.13],[dc(y)-5,y,.13],[dc(Y)-5,Y,.13],[fx(Y)+.1,Y,.13],[0,0,1],pick(['#5d4832','#664f37','#574430']))}for(let i=0;i<(y1-y0)*2.6;i++){const y=y0+.3+rnd()*(y1-y0-.6),x=dc(y)-5.2-rnd()*.95;plant(x,y,.1,.2+rnd()*.28,7,pick(['#d6f0b4','#ffe7a8','#c8e69a','#ffb9a0']))}wallSeg([[dc(y0)-4.95,y0],[dc(y1)-4.95,y1]]);wallSeg([[dc(y0)-4.95,y0],[fx(y0),y0]]);wallSeg([[dc(y1)-4.95,y1],[fx(y1),y1]])};bed(220.6,235.9);bed(240.2,OPEN[0]);bed(OPEN[1],FE);
  // people of painted cement who carry a lamp. Local: y up, z to the front
  const SK='#b9805a',lamp=L=>{for(const[p,k]of[[[[0,1.86],[.17,1.86],[.19,1.9],[.17,1.95],[.12,1.97],[.12,2],[0,2]],'#1b1c1e'],[[[.13,2.29],[.17,2.3],[.16,2.34],[.09,2.4],[.075,2.45],[.03,2.47],[0,2.5]],'#1b1c1e']])put(lathe(p,14),k,0,0,0,0,L);for(let i=0;i<6;i++){const a=i*PI/3;put(cyl(.009,.3,4),'#1b1c1e',cos(a)*.125,sin(a)*.125,2,0,L)}},
  face=(L,man)=>{put(ball(.105,.88,1.18,.98,14),SK,0,0,1.6,0,L);put(cyl(.052,.14,8),SK,0,-.0,1.42,0,L);put(ball(.02,.8,1.3,1.2,6),'#a8714d',0,-.104,1.59,0,L);for(const s of[-1,1]){put(ball(.014,1.3,.8,.6,6),'#f1ece2',s*.037,-.092,1.625,0,L);put(ball(.0075,1,1,1,5),'#17120f',s*.037,-.1015,1.625,0,L);put(ball(.02,1.3,.25,.6,6),'#2a1a12',s*.037,-.093,1.655,0,L);put(ball(.022,.5,1.2,.8,6),SK,s*.095,0,1.6,0,L)}put(ball(.02,1.4,.35,.5,6),'#8d3f33',0,-.094,1.538,0,L);if(man)put(limb([[-.055,1.548,.083],[-.02,1.562,.103],[.02,1.562,.103],[.055,1.548,.083]],[.006,.013,.013,.006],5),'#1c1410',0,0,0,0,L)},
  arms=(L,col,cuff)=>{for(const s of[-1,1]){put(limb([[s*.17,1.38,0],[s*.29,1.5,.02],[s*.4,1.63,.03]],[.068,.062,.05],8),col,0,0,0,0,L);put(limb([[s*.4,1.62,.03],[s*.32,1.76,.05],[s*.2,1.87,.06]],[.052,.042,.032],8),cuff?SK:col,0,0,0,0,L);put(ball(.05,1,1,1,8),cuff?SK:col,s*.4,-.03,1.625,0,L);put(ball(.042,.7,1.25,1,8),SK,s*.185,-.06,1.905,0,L);if(cuff)put(new THREE.TorusGeometry(.045,.009,5,10).rotateX(PI/2).rotateZ(s*.7),'#d8a92e',s*.27,-.055,1.81,0,L)}},
  fold=(k,am,sz,y0,y1)=>(x,y,z)=>{const a=Math.atan2(z,x),f=max(0,min(1,(y1-y)/(y1-y0))),q=1+am*f*sin(a*k+sin(a*3)*.6);return[x*q,y,z*q*sz]};
  const man=[];{const L=man;for(const s of[-1,1]){put(limb([[s*.085,.78,0],[s*.1,.4,.01],[s*.09,.07,0]],[.115,.09,.065],9),'#e2dccd',0,0,0,0,L);put(ball(.07,.75,.6,1.6,8),'#4a2f1e',s*.095,-.05,.035,0,L)}
   put(lathe([[.0,.5],[.235,.5],[.25,.52],[.215,.75],[.165,1.0],[.165,1.08],[.195,1.28],[.19,1.38],[.12,1.45],[.055,1.47]],24,fold(9,.09,.72,.5,1)),'#b8481c',0,0,0,0,L);put(lathe([[.238,.495],[.258,.5],[.25,.575],[.236,.575]],24,fold(9,.09,.72,.5,1)),'#e2ae2c',0,0,0,0,L);
   put(lathe([[.17,.97],[.187,.99],[.187,1.09],[.17,1.11]],18,fold(1,0,.75,0,1)),'#ece6d6',0,0,0,0,L);put(limb([[.05,1.03,.13],[.065,.85,.165],[.06,.62,.19]],[.03,.045,.05],6),'#ece6d6',0,0,0,0,L);put(limb([[0,1.44,.1],[.0,1.25,.147],[0,1.11,.135]],[.012,.014,.012],5),'#e2ae2c',0,0,0,0,L);put(limb([[-.15,1.4,.05],[-.02,1.27,.15],[.13,1.12,.1]],[.02,.024,.02],5),'#e2ae2c',0,0,0,0,L);
   arms(L,'#b8481c',false);face(L,true);for(let i=0;i<4;i++)put(new THREE.TorusGeometry(.098-i*.012,.034,6,16).rotateX(PI/2+(i%2?.12:-.12)).scale(1,1,1.1),'#ece6d6',0,0,1.69+i*.035,0,L);put(ball(.075,1,.6,1,10),'#ece6d6',0,0,1.8,0,L);lamp(L)}
  const woman=[];{const L=woman;put(lathe([[0,.02],[.27,.02],[.285,.04],[.25,.35],[.2,.75],[.175,.9],[.135,1.05],[.14,1.12]],28,fold(13,.07,.8,0,.95)),'#c2541e',0,0,0,0,L);put(lathe([[.272,.015],[.292,.03],[.28,.12],[.262,.12]],28,fold(13,.07,.8,0,.95)),'#e2ae2c',0,0,0,0,L);for(const s of[-1,1])put(ball(.06,.8,.5,1.5,8),SK,s*.09,-.2,.03,0,L);
   put(lathe([[.135,1.04],[.14,1.12],[.165,1.27],[.17,1.37],[.1,1.44],[.05,1.46]],18,fold(1,0,.74,0,1)),'#8c2a1a',0,0,0,0,L);for(const s of[-1,1])put(ball(.07,1,.95,.8,8),'#c2541e',s*.065,-.095,1.27,0,L);
   for(let i=0;i<5;i++)put(limb([[-.15+i*.012,1.0+i*.012,.09],[-.04+i*.02,1.17+i*.02,.17],[.09+i*.014,1.37+i*.012,.1],[.13+i*.01,1.4,-.03],[.1+i*.015,1.1,-.14],[.09+i*.02,.72,-.17]],[.022,.024,.022,.022,.026,.03],5),i===4?'#e2ae2c':'#c2541e',0,0,0,0,L);put(new THREE.TorusGeometry(.142,.012,5,18).rotateX(PI/2).scale(1,1,.78),'#d8a92e',0,0,1.07,0,L);
   arms(L,'#8c2a1a',true);face(L,false);put(ball(.112,.92,1.1,.95,14),'#17120f',0,.022,1.632,0,L);put(ball(.06,1.1,1,1,10),'#17120f',0,.12,1.6,0,L);put(new THREE.TorusGeometry(.085,.03,6,14).rotateX(PI/2),'#e9dfc8',0,0,1.77,0,L);put(cyl(.06,.1,10),'#e9dfc8',0,0,1.77,0,L);lamp(L)}
  const men=[],women=[],k=1.22;[222.4,226.8,231.2,241.8,246,257.2,261.7].forEach((y,i)=>{const x=dc(y)-5.72,a=PI/2+(rnd()-.5)*.12;(i%2?women:men).push({x,y,h:.33,a,s:k});put(rb(.95,.24,.95,.04),'#b9b2a2',x,y,.05);put(rb(.8,.08,.8,.02),'#8f2a22',x,y,.27);B(y,'E').cyl(x,y,.33+2*k,.098*k,.3*k,'#d9cfae',10);dot(x,y,.4)});
  for(const[g,l]of[[man,men],[woman,women]])many(mergeGeometries(g),mats.P,l).userData.at=[104,242,230]}

 // ================= 5. memorial wall
 const X0=115,Y0=303;
 {const wh='#e9e7e0',z=.36;const wall=(pts,x,y,a,d,col=wh)=>put(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d-.05,bevelSize:.025,bevelThickness:.025,bevelSegments:1}).translate(0,0,-d/2+.025),col,x,y,0,a);
  wall([[-4.3,0],[4.3,0],[4.3,2.45],[.75,3.45],[-.75,3.45],[-4.3,2.45]],X0,Y0,0,z);
  // edge stones on the slanted top
  for(const s of[-1,1]){const g=rb(3.8,.09,.52,.02);g.rotateZ(-s*.274).translate(s*2.52,2.96,0);put(g,'#d3d0c6',X0,Y0,0)}
  // disc with ring and torch
  const disc=(r,d,col,y,L=soft)=>put(new THREE.CylinderGeometry(r,r,d,36).rotateX(PI/2),col,X0,y,3.5,0,L);disc(.86,.42,wh,Y0);disc(.8,.06,'#cfccc2',Y0-.22);
  const GO='#c8953a',gold=[];disc(.68,.05,GO,Y0-.25,gold);put(new THREE.TorusGeometry(.68,.035,7,40),'#d8a94c',X0,Y0-.265,3.5,0,gold);
  put(lathe([[0,-.42],[.035,-.42],[.045,-.36],[.03,-.3],[.045,0],[.06,.04],[.1,.07],[.115,.12],[.09,.13],[0,.13]],14).scale(1,1,.6),'#a8741f',X0,Y0-.29,3.45,0,gold);
  for(const[x,h,r]of[[0,.4,.085],[-.06,.3,.06],[.065,.28,.055]])put(limb([[x*.6,.1,0],[x*1.4-.02,.1+h*.35,.02],[x*.9+.03,.1+h*.75,.02],[x*1.2-.01,.1+h,0]],[r*.7,r,r*.55,.006],9,4),'#e0b04a',X0,Y0-.29,3.45,0,gold);
  // relief: uneven outline, waves inside. No people, no faces
  const relief=(w,h,sd,ht,f,x,hh)=>{const N=round(w*24),R=round(h*24),p=[],u=[],ix=[],cl=[],A=new THREE.Color('#a06a1c'),D=new THREE.Color('#ffd677'),q=new THREE.Color();for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const s=i/N*2-1,t=j/R*2-1,a=Math.atan2(t,s),m=max(abs(s),abs(t)),k=1-.13*(s*s*t*t),e=(1+m*m*(.05*sin(a*3+sd)+.045*sin(a*7+sd*2)+.03*sin(a*13+sd)+.02*sin(a*23)))*k,X=s*e*w/2,Y=t*e*h/2,v=f(X,Y)+.16*rg(X*17+sin(Y*13)*1.6)+.14*rg(Y*23+sin(X*9)*2)+.12*rg((X-Y)*19+sin(X*6)*2)+.09*rg((X+Y)*37+sin(Y*11)),edge=min(1,(1-m)*9),Z=m>.999?0:(.07+ht*v)*sqrt(edge);p.push(X,Y,Z);u.push(X,Y);q.copy(A).lerp(D,min(1,max(0,v*.85)));cl.push(q.r,q.g,q.b);if(j<R&&i<N){const k=j*(N+1)+i,m=k+N+1;ix.push(k,k+1,m,m,k+1,m+1)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(ix);g.computeVertexNormals();gold.push(at(flat(g),x,Y0-z/2-.005,hh))};
  const rg=v=>1-abs(sin(v)),bump=(x,y,X,Y,r)=>max(0,1-((x-X)**2+(y-Y)**2)/r/r);
  relief(2.65,1.55,.6,.13,(x,y)=>.55*rg(y*7+sin(x*3.4)*1.1)*(y<.1?1:.35)+.3*rg(x*4+y*3+sin(y*6))*(y>0?1:.2)+.6*bump(x,y,-.45,.32,.3)+.55*bump(x,y,.6,.1,.24)+.35*rg(hypot(x-.9,y+.2)*8)*bump(x,y,.9,-.2,.5),X0-2.35,1.42);
  relief(2.65,1.55,2.9,.13,(x,y)=>.5*rg(hypot(x+1.1,y+.5)*5.5+sin(y*5)*.5)+.35*rg(x*3-y*5+sin(x*5)*.8)+.5*bump(x,y,.25,.3,.28)+.5*bump(x,y,-.5,-.15,.25)+.45*bump(x,y,.85,-.25,.26),X0+2.35,1.42);
  relief(1.15,.72,1.7,.1,(x,y)=>{const r=hypot(x,y*1.4);return .6*rg(r*11+Math.atan2(y,x)*1)+.5*max(0,1-r*2.6)},X0,2.42);
  const gm=add(new THREE.Mesh(mergeGeometries(gold),mats.G));gm.castShadow=true;gm.userData.at=[X0,Y0,230];
  // black plate in its white frame, 2 steps
  wall([[-.72,0],[.72,0],[.6,2.0],[-.6,2.0]],X0,Y0-.27,0,.26);board('plate',X0,Y0-.405,.42,0,.95,1.45);
  put(rb(1.9,.15,1.0,.02),'#8b4538',X0,Y0-.85,.02);put(rb(1.5,.15,.62,.02),'#94493c',X0,Y0-.68,.17);
  // white planters with clipped hedge
  for(const s of[-1,1]){put(rb(3.3,.36,.12,.02),wh,X0+s*2.65,Y0-1.0,0);put(rb(.12,.36,.8,.02),wh,X0+s*1.06,Y0-.6,0);put(rb(.12,.36,.8,.02),wh,X0+s*4.24,Y0-.6,0);hedge(X0+s*2.65,Y0-.58,0,3.06,.66,.3,.28)}
  // side walls with the dark red text boards, turned a little to the middle
  for(const s of[-1,1]){const a=-s*.42,x=X0+s*5.3,y=Y0-.42;put(rb(2.3,2.95,.34,.03),wh,x,y,0,a);put(rb(2.42,.1,.48,.02),'#d3d0c6',x,y,2.95,a);const f=frame(x,y,a);put(rb(1.86,2.3,.06,.015),'#8a6a2c',...f.P(0,-.165),.46,a);board('red',...f.P(0,-.2),.5,a,1.78,2.22);put(rb(2.4,.22,.46,.02),'#b9b5aa',x,y,0,a);wallSeg([f.P(-1.2,-.1),f.P(1.2,-.1)])}
  wallSeg([[X0-4.4,Y0-1.05],[X0+4.4,Y0-1.05]]);wallSeg([[X0-1,Y0-1.35],[X0+1,Y0-1.35]]);wallSeg([[X0-6.4,Y0+.2],[X0+6.4,Y0+.2]]);
  // low lights on the court
  for(const s of[-1,1]){put(cyl(.07,.5,10),'#3a3d40',X0+s*4.7,Y0-1.9);B(Y0,'E').cyl(X0+s*4.7,Y0-1.9,.5,.075,.1,'#e9e2cc',10);dot(X0+s*4.7,Y0-1.9,.15)}}

 // ================= 6. terrace, court: one ground
 const shoreX=y=>{let m=-1e9;const L=T.LAKE;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];if((a[1]>y)!=(b[1]>y))m=max(m,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}return m};
 {const ft=pic(1024,1024,(g,w)=>{g.fillStyle='#77716a';g.fillRect(0,0,w,w);const s=w/8;for(let j=0;j<8;j++)for(let i=0;i<4;i++){const o=(j%2)*s,v=188+rnd()*44;for(const d of[0,-w]){const x=i*2*s+o+d;g.fillStyle=`rgb(${v},${v*.98},${v*.95})`;g.fillRect(x+3,j*s+3,2*s-6,s-6);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+3,j*s+3,2*s-6,3);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+3,(j+1)*s-6,2*s-6,3)}}for(let i=0;i<26000;i++){g.fillStyle=`rgba(${rnd()<.6?'50,40,28':'255,255,255'},${rnd()*.11})`;g.fillRect(rnd()*w,rnd()*w,2+rnd()*3,2+rnd()*3)}for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*w,r=20+rnd()*80,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(58,46,30,.16)');q.addColorStop(1,'rgba(58,46,30,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}}),fn=bumps(ft,1.6);for(const t of[ft,fn])t.repeat.set(1/2.4,1/2.4);
  const fm=ground(ctx.std({map:ft,normalMap:fn,roughness:.82}),.9,.16);fm.polygonOffset=true;fm.polygonOffsetFactor=-3;fm.polygonOffsetUnits=-6;const G=new ctx.Batch(),up=[0,0,1],Q=(x0,x1,X0,X1,y,Y,c,h=.04)=>{if(x1-x0>.01||X1-X0>.01)G.quad([x0,y,h],[x1,y,h],[X1,Y,h],[X0,Y,h],up,c)};
  // terrace in slices, red bands across and along
  const Y1=263.6;for(let y=216;y<Y1;y+=.4){const Y=min(Y1,y+.4),red=round((y-216)/.4)%14===6,wl=t=>min(dc(max(t,217))-2.72,(t-194)/.2308-6.3),a=shoreX(y+.01),A=shoreX(Y-.01),b=wl(y),D=wl(Y);if(a>=b)continue;if(red){Q(a,b,A,D,y,Y,'#a2574a');continue}const cut=[90.4,90.8,96.4,96.8];let p=a,P=A;cut.forEach((x,i)=>{if(x<=max(p,P)+.02)return;if(x>=b)return;Q(p,x,P,x,y,Y,i%2?'#a2574a':'#c4c1ba');p=P=x});Q(p,b,P,D,y,Y,'#c4c1ba')}
  // memorial court
  for(let y=287.6;y<302.8;y+=1.2)for(let x=108.6;x<122.4;x+=2.4)Q(x,x+2.4,x,x+2.4,y,min(302.8,y+1.2),pick(['#a06253','#985a4c','#a86a5a','#905547']));for(let y=297.2;y<307.4;y+=1.2)Q(122.99,128.2,122.99,128.2,y,min(307.4,y+1.2),pick(['#a06253','#985a4c','#a86a5a']));
  add(G.mesh(fm,false));
  for(const[x,y,L,v]of[[108.5,292.6,9,[0,1]],[128.3,302.4,10,[0,1]],[120.2,287.5,16.2,[1,0]]])B(y).box(x,y,0,v,v[0]?L-0:L,.16,.06,'#7e3128');

  // edge towards the lake
  const JY=T.TER[1],J0=JY-1.25,J1=JY+1.25,line=(y0,y1)=>{const p=[],n=max(1,round((y1-y0)/1.9));for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n;p.push([shoreX(y)+.45,y])}return p};rail(line(216.6,J0));rail(line(J1,261.8));
  for(let y=217;y<262;y+=1){if(y>J0-1&&y<J1)continue;const a=shoreX(y)+.12,b=shoreX(y+1)+.12,l=hypot(b-a,1);B(y).box((a+b)/2,y+.5,-.12,[(b-a)/l,1/l],l+.02,.24,.2,floor(y)%2?'#8b3d33':'#d9d5c8')}
  // red steps down and a jetty over the water. A low white gate closes it
  const sx=shoreX(JY);for(let i=0;i<4;i++)B(JY).box(sx+.25-i*.36,JY,-1.4,[1,0],.4,2.5,1.36-i*.16,i%2?'#8f4438':'#854035');
  const de=-.55,x1=sx-1.1,len=7.2;for(let i=0;i<round(len/.2);i++)B(JY).box(x1-.1-i*.2,JY+(rnd()-.5)*.04,de-.06,[0,1],2.4,.18,.06,pick(['#8d8376','#978c7e','#81786c','#9d9385']),true);for(const s of[-1,1]){B(JY).box(x1-len/2,JY+s*1.0,de-.2,[1,0],len,.12,.14,'#5e564c',true);for(let i=0;i<4;i++)put(cyl(.09,1.6,10),'#6b6257',x1-.5-i*2.05,JY+s*1.0,-2.1)}
  rail([[x1,J0+.06],[x1-len,J0+.06],[x1-len,J1-.06],[x1,J1-.06]],de,false);for(const s of[J0+.06,J1-.06]){bar(B(s),[sx+.45,s,1.02],[x1,s,de+1.02],.03,white,7);bar(B(s),[sx+.45,s,.5],[x1,s,de+.5],.02,white,6)}
  leaf([sx+.45,J0],[sx+.45,J1],1,'#e6e6e0',false,6);
  // red walls: beside the steps, long bed in front of the drive fence
  const wx=y=>fx(y)-2.6;redWall([sx+.9,J0-.25],[sx+3.4,J0-.25],.72);redWall([sx+.9,J1+.25],[sx+3.4,J1+.25],.72);for(const y of[J0-.25,J1+.25])put(rb(.5,.9,.5,.03),'#8b3d33',sx+3.5,y,0);
  const bed=(y0,y1)=>{redWall([wx(y0),y0],[wx(y1),y1],.72);redWall([wx(y0),y0],[fx(y0)-.2,y0],.72);redWall([wx(y1),y1],[fx(y1)-.2,y1],.72);const n=round((y1-y0)/4),l=(y1-y0)/n;for(let i=0;i<n;i++)hedge(wx(y0+l*(i+.5))+.62,y0+l*(i+.5),PI/2,l-.02,.75,.42,.5,pick(['#ffffff','#e8f4d4']));for(const y of[y0,y1])put(rb(.5,.9,.5,.03),'#8b3d33',wx(y),y,0);
   const Q=B(y0);for(let y=y0;y<y1-.01;y+=2)Q.quad([wx(y),y,.56],[fx(y),y,.56],[fx(min(y1,y+2)),min(y1,y+2),.56],[wx(min(y1,y+2)),min(y1,y+2),.56],up,'#5d4a36');for(let i=0;i<(y1-y0)*1.3;i++){const y=y0+.4+rnd()*(y1-y0-.8);plant(fx(y)-.4-rnd()*1.0,y,.56,.35+rnd()*.4,8,pick(['#d6f0b4','#c8e69a','#ffb3d2','#e6ffc4']))}};bed(222,234.5);bed(237.5,248);
  // blue water tank on a red block, green metal box, pots
  {const x=97.2,y=220.4;put(rb(1.7,.5,1.5,.03),'#8b3f35',x,y,0);const q=lathe([[0,0],[.6,0],[.64,.04],[.64,.28],[.61,.31],[.64,.34],[.64,.62],[.61,.65],[.64,.68],[.64,.96],[.61,.99],[.62,1.05],[.45,1.22],[.24,1.29],[.24,1.36],[.27,1.37],[.27,1.42],[0,1.44]],28);put(q,'#1f5fa8',x,y,.5);bar(B(y),[x-.62,y,.68],[x-.95,y,.68],.022,'#d9dbd9',7);bar(B(y),[x-.95,y,.68],[x-.95,y,.05],.022,'#d9dbd9',7);wallSeg([[x-.6,y],[x+.6,y]]);dot(x,y,.8)}
  {const x=93.4,y=220.1,a=.23;put(rb(1.3,.12,.65),'#a9a59a',x,y,0,a);put(rb(1.2,1.35,.5,.03),'#2f6b46',x,y,.12,a);put(rb(1.32,.05,.62,.015),'#295c3d',x,y,1.47,a+PI);const f=frame(x,y,a+PI);for(const s of[-1,1]){put(rb(.55,1.18,.03,.008),'#35784f',...f.P(s*.29,-.255),.2,a+PI);for(let i=0;i<5;i++)put(rb(.34,.018,.02,.005),'#1f4a31',...f.P(s*.29,-.272),1.08+i*.045,a+PI)}put(cyl(.016,.14,6),'#c9ccc9',...f.P(.05,-.285),.7);wallSeg([f.P(-.65,0),f.P(.65,0)])}
  const PT=[[sx+1.3,J0-.75],[sx+1.9,J0-.8],[sx+2.5,J0-.72],[sx+3.05,J0-.8],[sx+1.6,J1+.8],[sx+2.25,J1+.72],[sx+2.9,J1+.82],[94.9,220.9],[95.4,221.4],[92.2,219.9],[wx(249)+.3,248.7],[wx(249)+.9,248.75],[wx(249)+1.5,248.65]];PT.forEach((p,i)=>pot(...p,.85+(i*7%5)*.09));wallSeg([PT[0],PT[3]]);wallSeg([PT[4],PT[6]]);wallSeg([PT[10],PT[12]]);dot(95.1,221.1,.3);
  // lamp posts with a white lattice
  const lp=(x,y)=>{put(rb(.24,2.75,.24,.02),'#3b4044',x,y,0);put(rb(.34,.1,.34,.02),'#5b6063',x,y,0);const g=rb(.3,.05,.3,.012);g.rotateZ(.16);put(g,'#33373a',x,y,2.77);for(let f=0;f<4;f++){const a=f*PI/2,F=frame(x,y,a),q=[F.P(-.095,-.124,1.55),F.P(.095,-.124,1.55),F.P(.095,-.124,2.62),F.P(-.095,-.124,2.62)];B(y,'E').quad(...q,[-F.v[0],-F.v[1],0],'#eef0ea');for(let k=0;k<5;k++)for(const s of[-1,1])bar(B(y),F.P(-s*.095,-.128,1.55+k*.214),F.P(s*.095,-.128,1.764+k*.214),.007,'#3b4044',3)}dot(x,y,.18)};lp(shoreX(226)+1.1,226);lp(shoreX(236)+1.1,236);lp(shoreX(253)+1.1,253);lp(dc(230)+3.6,230);lp(dc(265)+3.7,266)}

 // ================= 7. vehicles
 {const lim=(p,r,n=8,k=3)=>limb(p,r,max(4,round(n*.7)),min(k,2)),bal=(r,x,y,z,n=8)=>ball(r,x,y,z,max(6,round(n*.75))),prof=(pts,w,b=.05)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:w-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1}).translate(0,0,-w/2+b),A=(L,g,col,x=0,y=0,z=0)=>L.push(paint(flat(g),col).translate(x,y,z)),tyre=(L,x,r,w,sp)=>{A(L,new THREE.TorusGeometry(r-w,w,6,18),'#17181a',x,r,0);A(L,new THREE.TorusGeometry(r-w*2.1,w*.28,3,14),'#9a9ea1',x,r,0);A(L,new THREE.CylinderGeometry(.055,.055,w*2.4,7).rotateX(PI/2),'#8b8f92',x,r,0);for(let i=0;i<sp;i++)A(L,rb(.03,(r-w*2)*1,.03,.006).rotateZ(i*2*PI/sp),'#33363a',x,r,0)},crease=g=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,m=new Map(),F=[],e1=new V3(),e2=new V3(),o=new V3(),key=i=>`${round(p.getX(i)*500)},${round(p.getY(i)*500)},${round(p.getZ(i)*500)}`,N=new Float32Array(p.count*3);for(let i=0;i<p.count;i+=3){o.fromBufferAttribute(p,i);const n=e1.fromBufferAttribute(p,i+1).sub(o).clone().cross(e2.fromBufferAttribute(p,i+2).sub(o)),u=n.clone().normalize();for(let k=0;k<3;k++){const q=key(i+k);m.has(q)||m.set(q,[]);m.get(q).push([n,u])}F.push(u)}for(let i=0;i<p.count;i++){const u=F[i/3|0];o.set(0,0,0);for(const[n,v]of m.get(key(i)))if(v.dot(u)>.6)o.add(n);o.normalize();N.set([o.x,o.y,o.z],i*3)}g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g},mir=(L,x,y,w)=>{for(const s of[-1,1]){A(L,lim([[x,y,s*w],[x+.02,y+.11,s*(w+.03)],[x,y+.17,s*(w+.07)]],[.007,.007,.007],4,2),'#1d1e20');A(L,bal(.055,.35,.75,1,8),'#26282b',x,y+.2,s*(w+.08))}};
  // scooter
  const sc=[];tyre(sc,.62,.235,.055,5);tyre(sc,-.6,.235,.06,5);
  {const L=sc;
   A(L,lim([[-1,.7,0],[-.84,.665,0],[-.6,.63,0],[-.38,.56,0],[-.2,.5,0]],[.03,.12,.165,.17,.1],14,4).scale(1,1,1.12),'#ffffff');A(L,lim([[-.88,.56,0],[-.6,.58,0],[-.3,.45,0]],[.03,.09,.09],8,3).scale(1,1,1.5),'#26282b');A(L,rb(.62,.09,.34,.03),'#ffffff',.06,.27,0);A(L,rb(.5,.02,.28,.006),'#26282b',.07,.36,0);
   A(L,lim([[.33,.28,0],[.4,.42,0],[.46,.66,0],[.47,.88,0],[.43,1.0,0]],[.06,.1,.12,.1,.05],14,4).scale(1,1,1.75),'#ffffff');A(L,lim([[.3,.4,0],[.35,.62,0],[.36,.84,0]],[.05,.07,.05],8,3).scale(1,1,1.9),'#33363a');A(L,lim([[-.86,.84,0],[-.6,.85,0],[-.3,.82,0],[-.1,.78,0]],[.09,.13,.14,.09],9,3).scale(1,1,1.0),'#1b1c1e');
   A(L,lim([[.4,.46,0],[.6,.5,0],[.78,.42,0],[.85,.3,0]],[.07,.1,.09,.03],8,3),'#ffffff');for(const s of[-1,1])A(L,lim([[.5,.72,s*.05],[.57,.45,s*.075],[.62,.235,s*.075]],[.02,.018,.018],5,2),'#8b8f92');
   A(L,bal(.13,.9,.75,1.35,12),'#ffffff',.45,1.02,0);A(L,bal(.075,.5,.8,1.25,10),'#f3efdf',.55,1.0,0);A(L,lim([[.36,1.03,-.33],[.44,1.05,-.15],[.44,1.05,.15],[.36,1.03,.33]],[.02,.014,.014,.02],6,3),'#1b1c1e');mir(L,.41,1.05,.2);
   A(L,bal(.06,.6,.7,1.7,8),'#b3231a',-.955,.68,0);A(L,rb(.02,.12,.22,.005),'#e9e6d8',-.98,.44,0);A(L,lim([[-.35,.24,.16],[-.6,.27,.19],[-.9,.33,.19]],[.02,.045,.045],7,2),'#5b5e61');A(L,lim([[-.55,.87,.12],[-.95,.86,.12],[-.95,.86,-.12],[-.55,.87,-.12]],[.013,.013,.013,.013],5,3),'#8b8f92');A(L,rb(.22,.2,.2,.03),'#4a4d50',-.4,.2,0);A(L,lim([[-.15,.26,.1],[-.12,.02,.24]],[.014,.014],5),'#77797c')}
  // motorbike
  const mb=[];tyre(mb,.68,.3,.045,6);tyre(mb,-.64,.3,.058,6);{const L=mb;
   A(L,lim([[.38,.86,0],[.2,.9,0],[-.02,.84,0],[-.2,.76,0]],[.1,.155,.15,.07],11,4),'#ffffff');A(L,lim([[-.14,.8,0],[-.42,.79,0],[-.7,.86,0],[-.86,.92,0]],[.1,.13,.1,.05],9,3).scale(1,1,1.05),'#1b1c1e');A(L,lim([[-.35,.7,0],[-.68,.75,0],[-.98,.86,0]],[.1,.09,.035],8,3),'#ffffff');
   A(L,rb(.3,.26,.24,.04),'#3a3d40',.02,.28,0);for(let i=0;i<6;i++)A(L,rb(.24,.022,.25,.006),'#6b6f72',.1,.55+i*.032,0);A(L,cyl(.075,.22,10).rotateZ(-.15),'#55595c',.08,.53,0);for(const s of[-1,1]){A(L,cyl(.095,.05,14).rotateX(PI/2),'#77797c',.02,.4,s>0?.11:-.16);A(L,lim([[.42,.92,s*.08],[.55,.6,s*.09],[.68,.3,s*.09]],[.022,.022,.02],7,2),'#a5a9ac');A(L,lim([[-.64,.3,s*.09],[-.5,.52,s*.12],[-.42,.72,s*.12]],[.026,.026,.02],6,2),'#8b2018');A(L,lim([[.0,.38,s*.1],[-.3,.33,s*.1],[-.64,.3,s*.09]],[.02,.02,.018],5,2),'#26282b')}
   A(L,lim([[.4,.84,0],[.28,.5,.03],[.05,.25,.05],[-.2,.28,.05]],[.02,.02,.02,.02],5,3),'#26282b');A(L,lim([[.2,.55,.1],[.27,.3,.13],[.0,.22,.16],[-.35,.27,.17],[-.85,.4,.17]],[.02,.02,.022,.045,.045],8,4),'#9a9ea1');
   A(L,lim([[.45,.64,0],[.68,.655,0],[.88,.56,0]],[.03,.055,.03],7,3),'#ffffff');A(L,bal(.105,.75,1,1,12),'#26282b',.5,.95,0);A(L,bal(.085,.35,1,1,12),'#f3efdf',.57,.95,0);A(L,rb(.05,.09,.18,.02),'#1b1c1e',.45,1.04,0);A(L,lim([[.22,1.06,-.36],[.36,1.09,-.17],[.4,1.05,0],[.36,1.09,.17],[.22,1.06,.36]],[.02,.013,.013,.013,.02],6,3),'#1b1c1e');mir(L,.33,1.09,.2);A(L,bal(.045,.6,.7,1.6,8),'#b3231a',-1,.84,0);A(L,rb(.02,.13,.2,.005),'#e9e6d8',-1,.6,0);A(L,lim([[-.75,.75,0],[-.92,.6,0],[-.98,.48,0]],[.05,.035,.02],5,2),'#1b1c1e');A(L,lim([[-.05,.25,-.1],[-.1,.02,-.25]],[.014,.014],5),'#77797c')}
  // car (same shape as the cars of the campus, with rounder sides)
  const cr=[];{const L=cr,tp=(g,y0,k)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i);p.setZ(i,p.getZ(i)*(1-max(0,y-y0)*k)*(1-max(0,abs(x)-1.55)*.24))}return crease(g)},ar=(X,r)=>Array.from({length:9},(_,i)=>{const a=PI-i*PI/8;return[X+cos(a)*r,.3+sin(a)*r]}),body=[[-1.98,.34],...ar(-1.25,.37),...ar(1.25,.37),[1.98,.36],[2.06,.58],[2,.78],[1.72,.9],[.98,1],[-1.62,1.06],[-1.95,1],[-2.06,.72]];
   A(L,tp(prof(body,1.74,.09),.62,.22),'#ffffff');A(L,tp(prof([[-1.72,1.02],[1,.98],[.32,1.46],[-.2,1.53],[-1,1.52],[-1.42,1.42]],1.52),1,.42),'#141a20');A(L,tp(prof([[-1.36,1.46],[-1,1.53],[-.2,1.54],[.28,1.47],[-.2,1.59],[-1,1.58]],1.36,.04),1,.3),'#ffffff');
   for(const s of[-1,1]){A(L,lim([[1.0,.98,s*.74],[.32,1.48,s*.6]],[.035,.035],5),'#ffffff');A(L,lim([[-.32,1.0,s*.76],[-.3,1.52,s*.6]],[.035,.03],5),'#ffffff');A(L,lim([[-1.75,1.02,s*.7],[-1.38,1.46,s*.58]],[.05,.045],5),'#ffffff');A(L,bal(.1,.6,.62,1,8),'#ffffff',.72,1.06,s*.92);for(const x of[-.1,-1])A(L,rb(.17,.03,.03,.008),'#9aa0a4',x,.8,s*.855);A(L,bal(.14,.35,.55,1.3,8),'#fff6da',2.09,.72,s*.5);A(L,bal(.13,.35,.75,1,8),'#b3231a',-2.11,.84,s*.54);for(const x of[-1.25,1.25]){A(L,new THREE.TorusGeometry(.235,.085,6,16),'#17181a',x,.32,s*.76);A(L,new THREE.CylinderGeometry(.18,.18,.1,16).rotateX(PI/2),'#a9afb3',x,.32,s*.77);for(let i=0;i<5;i++)A(L,rb(.05,.14,.03,.008).translate(0,.03,0).rotateZ(i*1.2566),'#6b7074',x,.32,s*.815)}}
   A(L,rb(.05,.16,1.05,.02),'#17181a',2.13,.42,0);A(L,rb(.03,.12,.5,.006),'#f3e9c8',2.16,.42,0);A(L,rb(.03,.12,.5,.006),'#f3e9c8',-2.165,.6,0);A(L,rb(3.6,.12,1.5,.02),'#17181a',0,.2,0)}
  const bikes=[],scoots=[],cars=[],cols=['#ececea','#a3231f','#1d2b45','#2c2f33','#c9ccce','#2a57b5','#24262a','#7c8286'],row=(y0,y1,X,a,st=1.12)=>{for(let y=y0;y<=y1;y+=st*(.92+rnd()*.2)){if(rnd()<.14||[226,233,254,260].some(q=>X(y)<108&&abs(q-y)<.75))continue;const l=rnd()<.55?scoots:bikes;l.push({x:X(y)+(rnd()-.5)*.16,y,h:.045,a:a+(rnd()-.5)*.22,rx:0,rz:0,c:pick(cols)})}};
  row(222,229.6,y=>dc(y)-3.82,PI);row(243.6,249.3,y=>dc(y)-3.82,PI);row(255.2,264.6,y=>dc(y)-3.82,PI);
  const ex=y=>119.5+(y-241)*5.5/21-1.35;row(246,259.6,ex,.26);
  for(const[a,b,X]of[[221.6,230,y=>dc(y)-3.82],[243.2,249.6,y=>dc(y)-3.82],[254.8,265,y=>dc(y)-3.82],[245.6,260,ex]])for(const o of[-.45,.45])wallSeg([[X(a)+o,a],[X(b)+o,b]]);
  [[244.3,'#f0f0ee'],[249.5,'#b9bdc0'],[252.1,'#7d1f1b'],[257.3,'#f0f0ee']].forEach(([y,k],i)=>{const x=113.3+(y-243)*.02+(rnd()-.5)*.2;cars.push({x,y,h:.045,a:(i%2?PI:0)+(rnd()-.5)*.05,c:k});for(const o of[-.55,.55])wallSeg([[x-1.8,y+o],[x+1.8,y+o]])});
  const vm=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.4,metalness:.1,clearcoat:.9,clearcoatRoughness:.1});for(const[g,l,R]of[[sc,scoots,130],[mb,bikes,130],[cr,cars,190]])many(mergeGeometries(g),vm,l).userData.at=[108,246,R]}

 // ---- put together
 const M=(l,m,s=true)=>{const q=add(new THREE.Mesh(mergeGeometries(l),m));q.castShadow=s;q.receiveShadow=true;return q};
 M(soft,mats.P);M(green,lm).userData.at=[104,255,230];M(boards,new THREE.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.7,envMapIntensity:.6}),false);
 return{update(){}}};
