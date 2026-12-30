// The slides of the Ganesh Talav play area can be used. talav_garden.js builds them and gives the same numbers here,
// so the ride follows the real surface.
// ways: {spot:[x,y], r, label, face, rungs, climb:[[x,y,eye height]...], first, lanes:[{name, slide:{at(t)->[x,y,h], a}, walk:[[x,y,eye]...], pace, ext, low, out:[x,y]}]}
export const slides=(c,Part,mat,ways)=>{
 const{T,THREE,V,ctx,add}=c,{sin,cos,tan,PI,hypot,atan2,min,max,abs,floor,sqrt,exp}=Math,{cam,me,key,solids}=ctx,EYE=.75;
 const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>(x=cl(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a));
 // line through points with its length
 const line=p=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+max(1e-4,hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2])));return{p,s,L:s[s.length-1]}};
 const on=(l,d,o)=>{let i=1;d=cl(d,0,l.L);while(i<l.s.length-1&&l.s[i]<d)i++;const a=l.p[i-1],b=l.p[i],t=(d-l.s[i-1])/(l.s[i]-l.s[i-1]),dx=b[0]-a[0],dy=b[1]-a[1];o.x=a[0]+dx*t;o.y=a[1]+dy*t;o.h=a[2]+(b[2]-a[2])*t;const f=hypot(dx,dy);o.f=f>.05?atan2(dy,dx):null;o.k=atan2(b[2]-a[2],f||1e-6);return o};
 for(const w of ways){w.up=line(w.climb);for(const q of w.lanes){const p=[];for(let i=1;i<=60;i++)p.push(q.slide.at(i/60));const e=p[59],n=6;for(let i=1;i<=n;i++)p.push([e[0]+cos(q.slide.a)*q.ext*i/n,e[1]+sin(q.slide.a)*q.ext*i/n,e[2]+(q.low-e[2])*ease(i/3)]);q.run=line(p);if(q.walk)q.go=line(q.walk)}}
 // ---- free ground: nothing solid within reach
 const room=(x,y)=>{let m=9;for(const[a,b]of solids){if(abs(a[0]-x)+abs(a[1]-y)>hypot(b[0]-a[0],b[1]-a[1])*1.5+8)continue;const dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1));m=min(m,hypot(x-a[0]-dx*t,y-a[1]-dy*t))}return m};
 const free=(x,y)=>{for(const[need,far]of[[1.5,1.5],[1.1,2.5],[.7,5]])for(let r=0;r<=far;r+=.25)for(let k=0;k<(r?12:1);k++){const X=x+cos(k*PI/6)*r,Y=y+sin(k*PI/6)*r;if(room(X,Y)>need&&!T.inLake(X,Y))return[X,Y]}return[x,y]};
 // ---- legs and hands, seen when you look down
 const lg=Part();for(const s of[-1,1]){lg.pipe([[-.05,s*.1,.1],[.25,s*.12,.17],[.5,s*.13,.22],[.72,s*.11,.13],[.92,s*.1,.07]],.072,'#2c3850',9,3);lg.ball(1,s*.1,.1,.07,'#e4e2dc',1.7,.9,1);lg.pipe([[-.45,s*.24,.62],[-.12,s*.3,.42],[.12,s*.31,.29],[.3,s*.29,.24]],.036,'#b07d5a',8,3);lg.ball(.34,s*.285,.235,.045,'#b07d5a',1.4,.8,.8)}
 const legs=add(new THREE.Mesh(lg.geo(),mat));legs.name='garden';legs.visible=false;legs.userData.keep=true;legs.castShadow=true;legs.rotation.order='YZX';legs.frustumCulled=false;
 // ---- sound
 let sfx=null;const sound=()=>{if(sfx||!ctx.sfx?.add)return;sfx=ctx.sfx;sfx.add('tal-slide',sr=>{const n=2.4*sr|0,x=.4*sr|0,a=new Float32Array(n+x);let u=0,v=0;for(let i=0;i<a.length;i++){const w=Math.random()*2-1;u+=(w-u)*.32;v+=(u-v)*.03;a[i]=(u-v)*.42*(1+.25*sin(i/sr*2*PI*9))}const b=a.slice(0,n);for(let i=0;i<x;i++){const t=i/x;b[i]=a[i]*sqrt(t)+a[n+i]*sqrt(1-t)}return b})},tap=(g,rate)=>{if(sfx?.on)sfx.play('soft',{g,rate,j:.1})};
 // ---- one turn on a slide
 let G=null,ui=null,yaw=0,pit=0,roll=0,fov=75,last=null,black=null;const P={},pos={x:0,y:0,h:1.7},was={};
 const hit=k=>{const v=!!key[k],r=v&&!was[k];was[k]=v;return r},lane=()=>G.w.lanes[G.i];
 const pick=d=>{if(!G||G.ph!=='top'||G.w.lanes.length<2)return;const i=cl(G.i+d,0,G.w.lanes.length-1);if(i!==G.i){G.i=i;G.lean=d;tap(.16,1.1)}G.wait=0;words()},go=()=>{if(G?.ph==='top')leaveTop();else if(G?.ph==='sit'&&G.t>.3)ph('ride')};
 const ph=k=>{G.ph=k;G.t=0;G.from={...pos};words();if(k==='ride'){G.v=.5;G.d=0;tap(.3,.7)}if(k==='out'){const q=lane();G.to=free(...q.out)}};
 const leaveTop=()=>{ph(lane().go?'walk':'ride')};
 const words=()=>{if(!ui)return;const many=G.w.lanes.length>1&&G.ph==='top';ui.box.style.display=G.ph==='ride'||G.ph==='out'?'none':'flex';ui.l.style.display=ui.r.style.display=many?'':'none';ui.s.style.display=G.ph==='top'||G.ph==='sit'?'':'none';ui.t.textContent=G.ph==='climb'?'Climbing up':G.ph==='walk'?(lane().tube?'Through the tube':'To the '+lane().name.toLowerCase()):many?lane().name+' (A / D to change)':'Look round with the mouse'};
 const start=(w,black0)=>{sound();for(const k in was)was[k]=true;const y0=yawNow();G={w,i:w.first||0,ph:'climb',t:0,wait:0,v:0,d:0,lean:0,step:0,done:false,cut:black0};pos.x=cam.position.x;pos.y=-cam.position.z;pos.h=cam.position.y;if(black0){[pos.x,pos.y]=w.climb[0];pos.h=w.climb[0][2]}G.from={...pos};yaw=black0?w.up.p[1][1]===w.up.p[0][1]&&w.up.p[1][0]===w.up.p[0][0]?y0:atan2(w.up.p[2][1]-w.up.p[0][1],w.up.p[2][0]-w.up.p[0][0]):y0;pit=0;roll=0;me.yaw=0;me.pitch=0;fov=cam.fov;again.x=again.y=1e9;
  const E=(t,s,p)=>{const e=document.createElement(t);e.style.cssText=s;p.append(e);return e},box=E('div','position:absolute;left:50%;bottom:24px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;max-width:94vw;padding:8px 10px;border-radius:12px;background:#f5f5f0;color:#16202b;font:600 15px Inter,Arial,sans-serif;box-shadow:0 2px 10px #0004',ctx.ui),B=(t,f)=>{const b=E('button','min-height:40px;min-width:44px;padding:0 12px;border:1px solid #c9ccd0;border-radius:8px;background:#fff;color:#16202b;font:inherit;cursor:pointer',box);b.type='button';b.textContent=t;b.onclick=()=>{f();ctx.cv.focus()};return b};
  const l=B('◀',()=>pick(-1)),t=E('span','padding:0 6px;text-align:center;min-width:120px',box),r=B('▶',()=>pick(1)),s=B('Slide (Space)',go);l.setAttribute('aria-label','Slide on the left');r.setAttribute('aria-label','Slide on the right');s.style.background='#2563eb';s.style.color='#fff';black=E('div','position:absolute;inset:0;background:#000;pointer-events:none;opacity:'+(black0?1:0),ctx.ui);ui={box,l,r,s,t};words()};
 const yawNow=()=>me.yaw+PI/2;
 const update=(dt)=>{if(!G||!(dt>0))return;const w=G.w;let q=lane(),f=yaw,p=0,rl=0,look=true;G.t+=dt;
  const A=hit('KeyA')|hit('ArrowLeft'),D=hit('KeyD')|hit('ArrowRight'),S=hit('Space')|hit('KeyW')|hit('ArrowUp');if(A)pick(-1);if(D)pick(1);if(S)go();if(!G)return;q=lane();
  if(black&&+black.style.opacity>0)black.style.opacity=max(0,1-G.t/.4);
  // small steps: up a bit, rest, up a bit
  const stepping=(u,n)=>{const z=u*n,k=floor(z);if(k!==G.step){G.step=k;tap(.2,.85)}return(k+ease((z-k)*1.25))/n};
  if(G.ph==='climb'){const a=.45,b=1.55,n=w.rungs||6;if(G.t<a){const e=ease(G.t/a),s=w.climb[0];pos.x=G.from.x+(s[0]-G.from.x)*e;pos.y=G.from.y+(s[1]-G.from.y)*e;pos.h=G.from.h+(s[2]-G.from.h)*e;f=atan2(w.climb[2][1]-s[1],w.climb[2][0]-s[0])}
   else{const u=cl((G.t-a)/b);on(w.up,w.up.L*stepping(u,n),P);pos.x=P.x;pos.y=P.y;pos.h=P.h;f=atan2(w.climb[2][1]-w.climb[0][1],w.climb[2][0]-w.climb[0][0]);p=.12*(1-u);rl=sin(u*n*PI)*.022;if(u>=1)ph('top')}}
  else if(G.ph==='top'){G.wait+=dt;const s=q.go?w.climb[w.climb.length-1]:q.run.p[0],h=q.go?s[2]:s[2]+EYE,k=1-exp(-dt*6);pos.x+=(s[0]-pos.x)*k;pos.y+=(s[1]-pos.y)*k;pos.h+=(h-pos.h)*k;f=w.face;p=-.08;G.lean*=exp(-dt*4);rl=-G.lean*.06;if(G.wait>(w.lanes.length>1&&q.go?3:2.2))leaveTop()}
  else if(G.ph==='walk'){const v=q.pace||1.9,u=cl(G.t*v/q.go.L),n=max(2,Math.round(q.go.L/.6));on(q.go,q.go.L*(stepping(u,n)*.35+u*.65),P);pos.x=P.x;pos.y=P.y;pos.h=P.h-.018*abs(sin(u*n*PI));f=P.f??yaw;rl=sin(u*n*PI)*.012;if(u>=1)ph('sit')}
  else if(G.ph==='sit'){const s=q.run.p[0],k=ease(G.t/.7);pos.x=G.from.x+(s[0]-G.from.x)*k;pos.y=G.from.y+(s[1]-G.from.y)*k;pos.h=G.from.h+(s[2]+EYE-G.from.h)*k;f=q.slide.a;p=-.08;if(G.t>2.2)ph('ride')}
  else if(G.ph==='ride'){on(q.run,G.d,P);const left=q.run.L-G.d;let a=9.8*(sin(-P.k)-.19*cos(P.k))-.03*G.v*G.v;if(left<2)a=min(a,-(G.v*G.v-.3)/(2*max(.12,left)));G.v=max(.55,G.v+a*dt);G.d+=G.v*dt;on(q.run,G.d,P);const j=.0035*min(1,G.v/4)*sin(G.t*43);pos.x=P.x;pos.y=P.y;const near=q.run.p[0],k=1-exp(-dt*(G.t<.5?9:26));pos.h+=(P.h+EYE+j-pos.h)*k;f=q.slide.a;p=max(-.42,P.k*.62)-.03;rl=sin(G.d*1.4)*.012*min(1,G.v/3);
   if(sfx?.on){const e=min(1,G.v/5),o={x:pos.x,y:pos.y,ref:4};sfx.hold('tal-slide','tal-slide',{...o,g:.1+.3*e,rate:.75+.4*e});sfx.hold('tal-slide-wind','wind',{...o,g:.38*e*e,rate:1.1+.5*e})}if(G.d>=q.run.L-.03){tap(.35,.8);ph('out')}}
  else if(G.ph==='out'){const u=cl(G.t/1.25),e=ease(u);pos.x=G.from.x+(G.to[0]-G.from.x)*ease((u-.12)/.88);pos.y=G.from.y+(G.to[1]-G.from.y)*ease((u-.12)/.88);pos.h=G.from.h+(1.7-G.from.h)*ease(u*1.5)+.05*sin(PI*u);f=q.slide.a;rl=sin(u*PI*2)*.015;if(u>=1){G.done=true;ctx.endMatch();return}}
  // the head turns softly towards the way, the mouse looks round freely
  yaw+=wrap(f-yaw)*(1-exp(-dt*7));pit+=(p-pit)*(1-exp(-dt*7));roll+=(rl-roll)*(1-exp(-dt*8));if(G.ph==='ride'||G.ph==='out'){me.pitch*=exp(-dt*.6)}
  cam.position.set(pos.x,pos.h,-pos.y);cam.rotation.set(cl(pit+me.pitch,-1.45,1.45),yaw-PI/2+me.yaw,roll,'YXZ');const F=fov+(G.ph==='ride'?min(7,G.v*1.3):0);if(abs(cam.fov-F)>.02){cam.fov+=(F-cam.fov)*(1-exp(-dt*5));cam.updateProjectionMatrix()}me.x=pos.x;me.y=pos.y;
  const sit=G.ph==='ride'||G.ph==='sit'&&G.t>.3||G.ph==='top'&&!q.go&&G.t>.35;legs.visible=sit;if(sit){on(q.run,G.ph==='ride'?G.d:0,P);legs.position.set(pos.x+cos(q.slide.a)*.04,pos.h-EYE+.01,-pos.y+sin(q.slide.a)*-.04);legs.rotation.set(0,q.slide.a,P.k*.85)}};
 const stop=()=>{if(!G)return;const g=G,q=lane(),end=g.ph==='ride'||g.ph==='out',to=g.done?g.to:end?free(...q.out):free(...g.w.spot);G=null;ui=black=null;legs.visible=false;cam.fov=fov;cam.updateProjectionMatrix();const a=end?q.slide.a:yaw+me.yaw;[me.x,me.y]=to;me.v=0;me.h=1.7;me.yaw=wrap(a-PI/2);me.pitch=0;if(end){last=g.w;again.x=to[0];again.y=to[1];again.label='Slide again'}};
 // a tap or click without moving starts the slide
 let dn=null;ctx.cv.addEventListener('pointerdown',e=>{dn=G?[e.clientX,e.clientY,performance.now()]:null});ctx.cv.addEventListener('pointerup',e=>{if(G&&dn&&hypot(e.clientX-dn[0],e.clientY-dn[1])<8&&performance.now()-dn[2]<450)go();dn=null});
 const again={x:1e9,y:1e9,r:1.7,label:'Slide again',test:()=>G&&{ph:G.ph,d:G.d,v:G.v,lane:G.i},start:()=>start(last,true),update,stop};
 return{play:[...ways.map(w=>({x:w.spot[0],y:w.spot[1],r:w.r||1.3,label:w.label,way:w,start:()=>start(w),update,stop})),again],
  // the place to slide again goes away when you walk off
  tick(){if(!G&&again.x<1e8&&hypot(me.x-again.x,me.y-again.y)>3)again.x=again.y=1e9}}};
