// The slides of the Ganesh Talav play area can be used. talav_garden.js builds them and gives the same numbers here,
// so the ride follows the real surface.
// ways: {spot:[x,y], r, label, face, rungs, climb:[[x,y,eye height]...], first, lanes:[{name, slide:{at(t)->[x,y,h], a}, walk:[[x,y,eye]...], pace, ext, low, out:[x,y]}]}
export const slides=(c,Part,mat,ways)=>{
 const{T,THREE,V,ctx,add}=c,{sin,cos,tan,PI,hypot,atan2,min,max,abs,floor,sqrt,exp}=Math,{cam,me,solids}=ctx,EYE=.75;
 const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>(x=cl(x),x*x*(3-2*x)),soft=(x,a=.16)=>(x=cl(x),x<a?x*x/2/a/(1-a):x>1-a?1-(1-x)*(1-x)/2/a/(1-a):(x-a/2)/(1-a)),wrap=a=>atan2(sin(a),cos(a));
 // line through points with its length
 const line=p=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+max(1e-4,hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2])));return{p,s,L:s[s.length-1]}};
 // round off the corners of a way, the ends stay
 const round=p=>{for(let k=0;k<3;k++){const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],m=t=>a.map((v,j)=>v+(b[j]-v)*t);o.push(m(.25),m(.75))}o.push(p[p.length-1]);p=o}return p};
 const on=(l,d,o)=>{let i=1;d=cl(d,0,l.L);while(i<l.s.length-1&&l.s[i]<d)i++;const a=l.p[i-1],b=l.p[i],t=(d-l.s[i-1])/(l.s[i]-l.s[i-1]),dx=b[0]-a[0],dy=b[1]-a[1];o.x=a[0]+dx*t;o.y=a[1]+dy*t;o.h=a[2]+(b[2]-a[2])*t;const f=hypot(dx,dy);o.f=f>.05?atan2(dy,dx):null;o.k=atan2(b[2]-a[2],f||1e-6);return o};
 for(const w of ways){w.up=line(round(w.climb));for(const q of w.lanes){const p=[];for(let i=1;i<=60;i++)p.push(q.slide.at(i/60));const e=p[59],n=6;for(let i=1;i<=n;i++)p.push([e[0]+cos(q.slide.a)*q.ext*i/n,e[1]+sin(q.slide.a)*q.ext*i/n,e[2]+(q.low-e[2])*ease(i/3)]);q.run=line(p);if(q.walk)q.go=line(round(q.walk))}}
 // ---- free ground: nothing solid within reach
 const room=(x,y)=>{let m=9;for(const[a,b]of solids){if(abs(a[0]-x)+abs(a[1]-y)>hypot(b[0]-a[0],b[1]-a[1])*1.5+8)continue;const dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1));m=min(m,hypot(x-a[0]-dx*t,y-a[1]-dy*t))}return m};
 const free=(x,y)=>{for(const[need,far]of[[1.5,1.5],[1.1,2.5],[.7,5]])for(let r=0;r<=far;r+=.25)for(let k=0;k<(r?12:1);k++){const X=x+cos(k*PI/6)*r,Y=y+sin(k*PI/6)*r;if(room(X,Y)>need&&!T.inLake(X,Y))return[X,Y]}return[x,y]};
 // at the end you look to the side that has room in front, as near to the way of the slide as possible
 const open=(x,y,a)=>{let best=a,m=0;for(const d of[0,.25,-.25,.5,-.5,.75,-.75,1,-1,1.3,-1.3]){let r=0;while(r<6&&room(x+cos(a+d)*(r+.5),y+sin(a+d)*(r+.5))>.45)r+=.5;if(r>=6)return a+d;if(r>m){m=r;best=a+d}}return best};
 // ---- legs and hands, seen when you look down. The hands lie on the two side walls, so each width has its own shape
 const body={},shape=w=>body[w]||=(()=>{const lg=Part(),e=w/2,C='#b07d5a';for(const s of[-1,1]){const z=min(.13,e-.17);lg.pipe([[-.05,s*z*.8,.1],[.25,s*z*.95,.17],[.5,s*z,.22],[.72,s*z*.9,.15],[.9,s*z*.85,.09]],.07,'#2c3850',9,3);lg.ball(.99,s*z*.85,.1,.066,'#e4e2dc',1.7,.9,1);lg.box(.985,s*z*.85,.034,0,.2,.1,.025,'#5b5f63');lg.pipe([[-.45,s*.24,.62],[-.12,s*(e+.03),.45],[.12,s*(e+.03),.33],[.3,s*e,.275]],.034,C,8,3);lg.ball(.34,s*e,.268,.04,C,1.45,.95,.7);lg.ball(.29,s*(e-.045),.262,.018,C,2,1,1)}return lg.geo()})();
 for(const w of ways)for(const q of w.lanes)shape(q.slide.w);
 const legs=add(new THREE.Mesh(shape(ways[0].lanes[0].slide.w),mat));legs.name='garden';legs.visible=false;legs.userData.keep=true;legs.castShadow=true;legs.rotation.order='YZX';legs.frustumCulled=false;
 // lay the legs on the slide: hips here, feet .95 m further down, lifted where the slide bends up between them
 const lay=(q,d)=>{on(q.run,d,P);const x=P.x,y=P.y,h=P.h,end=q.run.p[q.run.p.length-1][2];on(q.run,d+.95,P);const b=d+.95>q.run.L?end:P.h,k=atan2(b-h,.95);let up=0;for(let i=1;i<7;i++){on(q.run,d+i*.15,P);up=max(up,P.h-h-tan(k)*hypot(P.x-x,P.y-y))}legs.geometry=shape(q.slide.w);legs.position.set(pos.x+cos(q.slide.a)*.04,max(h,G.ph==='ride'?h:pos.h-EYE)+up+.012,-pos.y-sin(q.slide.a)*.04);legs.rotation.set(0,q.slide.a,k)};
 // ---- sound
 let sfx=null;const sound=()=>{if(sfx||!ctx.sfx?.add)return;sfx=ctx.sfx;sfx.add('tal-slide',sr=>{const n=2.4*sr|0,x=.4*sr|0,a=new Float32Array(n+x);let u=0,v=0;for(let i=0;i<a.length;i++){const w=Math.random()*2-1;u+=(w-u)*.32;v+=(u-v)*.03;a[i]=(u-v)*.42*(1+.25*sin(i/sr*2*PI*9))}const b=a.slice(0,n);for(let i=0;i<x;i++){const t=i/x;b[i]=a[i]*sqrt(t)+a[n+i]*sqrt(1-t)}return b})},tap=(g,rate)=>{if(sfx?.on)sfx.play('soft',{g,rate,j:.1})};
 // ---- one turn on a slide
 let G=null,ui=null,yaw=0,pit=0,roll=0,fov=75,last=null,lastI=0,black=null;const P={},pos={x:0,y:0,h:1.7},phone=matchMedia('(pointer:coarse)').matches;
 const lane=()=>G.w.lanes[G.i];
 const pick=d=>{if(!G||G.ph!=='top'||G.w.lanes.length<2)return;const i=cl(G.i+d,0,G.w.lanes.length-1);if(i!==G.i){G.i=i;G.lean=d;G.mv=0;G.from={...pos};tap(.16,1.1)}G.wait=0;words()},go=()=>{if(G?.ph==='top')leaveTop();else if(G?.ph==='sit'&&G.t>.3)ph('ride')};
 const ph=k=>{G.ph=k;G.t=G.mv=0;G.from={...pos};words();if(k==='ride'){G.v=G.d=0;tap(.3,.7)}if(k==='out'){const q=lane();G.to=free(...q.out);G.face=open(...G.to,q.slide.a)}};
 const leaveTop=()=>{const q=lane();ph(q.go?'walk':q.top?'sit':'ride')};
 const words=()=>{if(!ui)return;const many=G.w.lanes.length>1&&G.ph==='top';ui.box.style.display=G.ph==='ride'||G.ph==='out'?'none':'flex';ui.l.style.display=ui.r.style.display=many?'':'none';ui.s.style.display=G.ph==='top'||G.ph==='sit'?'':'none';ui.t.textContent=G.ph==='climb'?'Climbing up':G.ph==='walk'?(lane().tube?'Through the tube':'To the '+lane().name.toLowerCase()):many?lane().name:phone?'Move your finger to look round':'Move the mouse to look round'};
 const start=(w,black0)=>{sound();if(me.mode==='ride')document.getElementById('walk').click();/* nobody takes the scooter up the ladder */const y0=yawNow();G={w,i:black0?lastI:w.first||0,ph:'climb',t:0,wait:0,v:0,d:0,lean:0,step:0,done:false,cut:black0};pos.x=cam.position.x;pos.y=-cam.position.z;pos.h=cam.position.y;if(black0){[pos.x,pos.y]=w.climb[0];pos.h=w.climb[0][2]}G.from={...pos};yaw=black0?w.up.p[1][1]===w.up.p[0][1]&&w.up.p[1][0]===w.up.p[0][0]?y0:atan2(w.up.p[2][1]-w.up.p[0][1],w.up.p[2][0]-w.up.p[0][0]):y0;pit=0;roll=0;me.yaw=0;me.pitch=0;fov=cam.fov;again.x=again.y=1e9;
  // a finger counts at once: phones can swallow a tap that comes right after a swipe
  const E=(t,s,p)=>{const e=document.createElement(t);e.style.cssText=s;p.append(e);return e},box=E('div','position:absolute;left:50%;bottom:24px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;width:max-content;max-width:94vw;padding:8px;border-radius:12px;background:#f5f5f0;color:#16202b;font:600 15px Inter,Arial,sans-serif;box-shadow:0 2px 10px #0004',ctx.ui),B=(t,f)=>{const b=E('button','min-height:46px;min-width:46px;padding:0 12px;white-space:nowrap;border:1px solid #c9ccd0;border-radius:8px;background:#fff;color:#16202b;font:inherit;cursor:pointer',box);b.type='button';b.textContent=t;let at=-1e9;const act=()=>{f();ctx.cv.focus()};b.onpointerdown=e=>{if(e.pointerType==='touch'){at=performance.now();act()}};b.onclick=()=>{if(performance.now()-at>700)act()};return b};
  const l=B(phone?'◀':'◀ A',()=>pick(-1)),t=E('span','padding:0 6px;text-align:center;min-width:92px',box),r=B(phone?'▶':'D ▶',()=>pick(1)),s=B(phone?'Slide':'Slide (Space)',go);l.setAttribute('aria-label','Slide on the left');r.setAttribute('aria-label','Slide on the right');s.style.background='#2563eb';s.style.color='#fff';black=E('div','position:absolute;inset:-60px;background:#000;pointer-events:none;opacity:'+(black0?1:0),ctx.ui);ui={box,l,r,s,t};words()};
 const yawNow=()=>me.yaw+PI/2;
 const update=(dt)=>{if(!G||!(dt>0))return;const w=G.w;const q=lane();let f=yaw,p=0,rl=0;G.t+=dt;
  if(black&&+black.style.opacity>0)black.style.opacity=max(0,1-G.t/.4);
  // small steps: up a bit, rest, up a bit
  const stepping=(u,n)=>{const z=u*n,k=floor(z);if(k!==G.step){G.step=k;tap(.2,.85)}return(z+(k+ease(z-k)-z)*.45)/n};
  if(G.ph==='climb'){const a=.4,b=1.5,n=w.rungs||6;if(G.t<a){const e=ease(G.t/a),s=w.climb[0];pos.x=G.from.x+(s[0]-G.from.x)*e;pos.y=G.from.y+(s[1]-G.from.y)*e;pos.h=G.from.h+(s[2]-G.from.h)*e;f=atan2(w.climb[2][1]-s[1],w.climb[2][0]-s[0])}
   else{const u=soft((G.t-a)/b);on(w.up,w.up.L*stepping(u,n),P);pos.x=P.x;pos.y=P.y;pos.h=P.h;f=atan2(w.climb[2][1]-w.climb[0][1],w.climb[2][0]-w.climb[0][0]);p=.12*(1-u);rl=sin(u*n*PI)*.006;if(u>=1)ph('top')}}
  else if(G.ph==='top'){G.wait+=dt;const s=q.top||(q.go?w.climb[w.climb.length-1]:q.run.p[0]),h=q.top||q.go?s[2]:s[2]+EYE,k=ease((G.mv+=dt)/.8);pos.x=G.from.x+(s[0]-G.from.x)*k;pos.y=G.from.y+(s[1]-G.from.y)*k;pos.h=G.from.h+(h-G.from.h)*k;f=w.face;p=-.08;G.lean*=exp(-dt*4);rl=-G.lean*.025;if(G.wait>(w.lanes.length>1?4:2.2))leaveTop()}
  else if(G.ph==='walk'){const v=q.pace||1.9,u=soft(G.t*v/q.go.L),n=max(2,Math.round(q.go.L/.6));on(q.go,q.go.L*(stepping(u,n)*.3+u*.7),P);pos.x=P.x;pos.y=P.y;pos.h=P.h-.018*abs(sin(u*n*PI));f=P.f??yaw;rl=sin(u*n*PI)*.004;if(u>=1)ph('sit')}
  else if(G.ph==='sit'){const s=q.run.p[0],k=ease(G.t/.7);pos.x=G.from.x+(s[0]-G.from.x)*k;pos.y=G.from.y+(s[1]-G.from.y)*k;pos.h=G.from.h+(s[2]+EYE-G.from.h)*k;f=q.slide.a;p=-.08;if(G.t>(q.top?.8:2.2))ph('ride')}
  else if(G.ph==='ride'){on(q.run,G.d,P);const left=q.run.L-G.d;let a=9.8*(sin(-P.k)-.19*cos(P.k))-.03*G.v*G.v;if(left<2.4)a=min(a,-(G.v*G.v-.2)/(2*max(.05,left-.05)));G.v=max(min(.45,.05+G.t*1.5),G.v+a*dt);G.d+=G.v*dt;on(q.run,G.d,P);pos.x=P.x;pos.y=P.y;const near=q.run.p[0],k=1-exp(-dt*(G.t<.5?9:26));pos.h+=(P.h+EYE-pos.h)*k;f=q.slide.a;p=max(-.42,P.k*.62)-.1;
   if(sfx?.on){const e=min(1,G.v/5),o={x:pos.x,y:pos.y,ref:4};sfx.hold('tal-slide','tal-slide',{...o,g:.08+.24*e,rate:.75+.4*e});sfx.hold('tal-slide-wind','wind',{...o,g:.3*e*e,rate:1.1+.5*e})}if(G.d>=q.run.L-.03){tap(.35,.8);ph('out')}}
  else if(G.ph==='out'){const u=cl(G.t/1.25),e=ease(u);pos.x=G.from.x+(G.to[0]-G.from.x)*ease((u-.12)/.88);pos.y=G.from.y+(G.to[1]-G.from.y)*ease((u-.12)/.88);pos.h=G.from.h+(1.7-G.from.h)*ease(u*1.5)+.05*sin(PI*u);f=G.face;if(u>=1){G.done=true;ctx.endMatch();return}}
  // the head turns softly towards the way, the mouse looks round freely
  yaw+=wrap(f-yaw)*(1-exp(-dt*(G.ph==='out'?3:7)));pit+=(p-pit)*(1-exp(-dt*7));roll+=(rl-roll)*(1-exp(-dt*8));if(G.ph==='out')me.pitch*=exp(-dt*4);
  cam.position.set(pos.x,pos.h,-pos.y);cam.rotation.set(cl(pit+me.pitch,-1.45,1.45),yaw-PI/2+me.yaw,roll,'YXZ');const F=fov+(G.ph==='ride'?min(7,G.v*1.3):0);if(abs(cam.fov-F)>.02){cam.fov+=(F-cam.fov)*(1-exp(-dt*5));cam.updateProjectionMatrix()}me.x=pos.x;me.y=pos.y;
  const sit=G.ph==='ride'||G.ph==='sit'&&G.t>.3||G.ph==='top'&&!q.go&&!q.top&&G.t>.35;legs.visible=sit;if(sit)lay(q,G.ph==='ride'?G.d:0)};
 const stop=()=>{if(!G)return;const g=G,q=lane(),end=g.ph==='ride'||g.ph==='out',to=g.done?g.to:end?free(...q.out):free(...g.w.spot);G=null;ui=black=null;legs.visible=false;cam.fov=fov;cam.updateProjectionMatrix();const a=yaw+me.yaw;[me.x,me.y]=to;me.v=0;me.h=1.7;me.yaw=wrap(a-PI/2);me.pitch=0;if(end){last=g.w;lastI=g.i;again.x=to[0];again.y=to[1];again.label='Slide again'}};
 // keys count when they are pressed, also a very quick press on a slow computer
 addEventListener('keydown',e=>{if(!G||e.repeat||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))return;const k=e.code;if(k==='KeyA'||k==='ArrowLeft')pick(-1);else if(k==='KeyD'||k==='ArrowRight')pick(1);else if(k==='KeyW'||k==='ArrowUp'||k==='Space'&&e.target?.tagName!=='BUTTON')go()});
 // a tap or click without moving starts the slide
 let dn=null;ctx.cv.addEventListener('pointerdown',e=>{dn=G?[e.clientX,e.clientY,performance.now()]:null});ctx.cv.addEventListener('pointerup',e=>{if(G&&dn&&hypot(e.clientX-dn[0],e.clientY-dn[1])<8&&performance.now()-dn[2]<450)go();dn=null});
 const again={x:1e9,y:1e9,r:1.7,label:'Slide again',test:()=>G&&{ph:G.ph,d:G.d,v:G.v,lane:G.i},start:()=>start(last,true),update,stop};
 return{play:[...ways.map(w=>({x:w.spot[0],y:w.spot[1],r:w.r||1.3,label:w.label,way:w,start:()=>start(w),update,stop})),again],
  // the place to slide again goes away when you walk off
  tick(){if(!G&&again.x<1e8&&hypot(me.x-again.x,me.y-again.y)>3)again.x=again.y=1e9}}};
