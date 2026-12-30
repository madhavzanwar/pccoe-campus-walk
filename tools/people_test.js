// Rides and walks at people through the real game loop with a made-up clock. Use: shot.py '["start",{"js":"@people_test.js"}]'
(async()=>{const G=__g,me=G.me,B=G.bump,key=G.key,real=performance.now.bind(performance);if(!document.getElementById('start').hidden)document.getElementById('play').click();
G.R.setAnimationLoop(null);const draw=G.R.render;G.R.render=()=>{};let T=real();performance.now=()=>T;const out={},R=n=>Math.random()*n;
const frame=dt=>{T+=dt*1000;G.tick()},quiet=()=>{for(const k in key)key[k]=0},wait=ms=>new Promise(r=>setTimeout(r,ms));
const {Squad}=await import('./athlete.js');
const wallNear=(x,y,r)=>G.ctx.solids.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)<r});
const line=(x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/.4);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(G.within(x,y,1.7)||wallNear(x,y,.6))return false}return true};
// own check, not the one of the game: person as a point against the drawn scooter (1.4 m long, .5 m wide) or the walker
const inside=(ride,p)=>{const dx=p.x-me.x,dy=p.y-me.y;if(!ride)return Math.hypot(dx,dy)<.3;const u=[-Math.sin(me.yaw),Math.cos(me.yaw)],a=dx*u[0]+dy*u[1],l=dy*u[0]-dx*u[1];return a>-.7&&a<1&&Math.abs(l)<.36};
const fps=[10,20,30,60,144];
const run=(ride,pick,n,room)=>{const s={runs:0,passes:0,where:[],nearest:9,stuck:0,gotBy:0,straight:0,frames:0};let tries=0;while(s.runs<n&&tries++<n*60){const p=pick();if(!p||p.x===undefined)continue;const a=R(6.283),d=ride?6+R(12):room?1.2+R(2):2+R(4),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(room&&(Math.abs(x-room.c[0])>room.w/2-.6||Math.abs(y-room.c[1])>room.d/2-.6))continue;if(!line(x,y,p.x+(x-p.x)/d*(ride?1.4:.8),p.y+(y-p.y)/d*(ride?1.4:.8)))continue;
  if(!room)G.mode(ride?'ride':'walk');me.x=x;me.y=y;me.v=0;me.yaw=Math.atan2(-(p.x-x),p.y-y);B.gather();if(B.near.some(q=>B.gap(x,y,q)<.1))continue;
  const chase=s.runs%2,F=fps[s.runs%5],dt=1/F;key.KeyW=1;key.ShiftLeft=s.runs%3===0;let bad=false,past=false;const u=[-Math.sin(me.yaw),Math.cos(me.yaw)];
  for(let t=0;t<9;t+=dt){if(chase&&Math.hypot(p.x-me.x,p.y-me.y)>.4){me.yaw=Math.atan2(-(p.x-me.x),p.y-me.y)}frame(dt);s.frames++;for(const q of B.near){const g=B.gap(me.x,me.y,q);s.nearest=Math.min(s.nearest,g);if(inside(ride,q)&&!bad){bad=true;s.where.push([chase?'chase':'straight',F,q.q?'walker':q.kit?'athlete '+(q.clip):'stand',+g.toFixed(2),+t.toFixed(1),+me.v.toFixed(1),me.x|0,me.y|0])}}
    if((p.x-me.x)*u[0]+(p.y-me.y)*u[1]<-1.2)past=true;if(!chase&&past)break}
  if(!chase){s.straight++;if(past)s.gotBy++}if(bad)s.passes++;quiet();key.KeyS=1;const x1=me.x,y1=me.y,yaw=me.yaw;let far=0;for(let t=0;t<2.5;t+=dt){frame(dt);far=Math.max(far,Math.hypot(me.x-x1,me.y-y1))}quiet();if(far<.35){// a wall behind? then try the other ways
    let ok=false;for(const k of['KeyW','KeyA','KeyD']){key[k]=1;for(let t=0;t<2;t+=dt){frame(dt);if(Math.hypot(me.x-x1,me.y-y1)>.35)ok=true}quiet()}if(!ok){s.stuck++;(s.stuckAt||=[]).push([x1|0,y1|0,F,B.near.filter(q=>B.gap(me.x,me.y,q)<.3).map(q=>q.q?'walker':q.kit?'athlete '+q.clip:'stand')])}}s.runs++}s.where=s.where.slice(0,8);s.nearest=+s.nearest.toFixed(2);return s};
const folk=B.people.filter(p=>p.q),stand=B.people.filter(p=>!p.q),any=l=>()=>l[Math.random()*l.length|0];
me.x=80;me.y=90;G.mode('walk');for(let i=0;i<20;i++)frame(.05);
const spec=G.squads.filter(q=>{let o=q.g;while(o.parent&&o.visible)o=o.parent;return o.isScene}).flatMap(q=>q.a).filter(a=>a.x<600);
const go=(x,y)=>{G.mode('walk');me.x=x;me.y=y;for(let i=0;i<4;i++)frame(.05)};
out.rideWalkers=run(true,any(folk),40);out.rideStanding=run(true,any(stand),40);go(80,90);out.rideSports=run(true,any(spec),150);await wait(5);
out.walkWalkers=run(false,any(folk),30);out.walkStanding=run(false,any(stand),30);
const rm={runs:0,passes:0,stuck:0};for(const q of G.ROOMS){const l=[...(q.sq?.a||[])];G.mode('walk');G.enter(q);for(let i=0;i<3;i++)frame(.03);B.gather();const L=l.length?l:G.squads.flatMap(s=>s.a).filter(a=>Math.abs(a.x-q.c[0])<q.w/2&&Math.abs(a.y-q.c[1])<q.d/2&&a.visible!==false);if(L.length){const s=run(false,any(L),5,q);for(const k of['runs','passes','stuck'])rm[k]+=s[k];if(s.passes)(rm.where||=[]).push([q.id,...s.where])}G.leave()}out.rooms=rm;
// 50 long random walks in crowded places. After each one the player must still be able to go somewhere
const roam=(n,start)=>{const r={walks:0,stuck:0,passes:0,metres:0};for(let w=0;w<n;w++){start();const F=fps[w%4+1],dt=1/F;let turn=0,bad=false;for(let t=0;t<14;t+=dt){if((turn-=dt)<0){turn=.6+R(1.6);me.yaw=R(6.283);quiet();key[['KeyW','KeyW','KeyW','KeyA','KeyD','KeyS'][R(6)|0]]=1}const x=me.x,y=me.y;frame(dt);r.metres+=Math.hypot(me.x-x,me.y-y);if(B.near.some(q=>inside(false,q)))bad=true}if(bad)r.passes++;
  const x1=me.x,y1=me.y;let ok=false;for(let a=0;a<8&&!ok;a++){quiet();me.yaw=a*.785;key.KeyW=1;for(let t=0;t<1.2;t+=dt){frame(dt);if(Math.hypot(me.x-x1,me.y-y1)>.4)ok=true}}quiet();if(!ok)r.stuck++;r.walks++}r.metres|=0;return r};
const crowded=G.ROOMS.filter(q=>/lib|study/i.test(q.id+q.name));
out.roamCanteen=roam(20,()=>{G.leave();document.getElementById('eat').click()});out.roamGate=roam(12,()=>{G.leave();G.mode('walk');me.x=-82;me.y=-100});out.roamLibrary=roam(18,()=>{G.leave();G.mode('walk');if(crowded.length)G.enter(crowded[Math.random()*crowded.length|0])});out.roamLibrary.rooms=crowded.map(q=>q.name);G.leave();
const {worn}=await import('./uniform.js'),U={};for(const w of worn){const u=U[w.where]||={all:0,uniform:0,shirt:0,tshirt:0,girlsUniform:0};u.all++;if(w.kind){u.uniform++;u[w.kind===1?'shirt':'tshirt']++;if(w.girl)u.girlsUniform++}}out.uniform=U;out.share=+(worn.filter(w=>w.kind).length/worn.length*100).toFixed(1);
// cost for one frame near a crowd, with a true clock
go(12,-60);const t0=real();for(let i=0;i<3000;i++)B.update(1/60);out.msPerFrame=+((real()-t0)/3000).toFixed(4);out.nan=B.people.filter(p=>!(p.x>-1e9&&p.y>-1e9&&p.m>-1e9)).length;
performance.now=real;G.R.render=draw;return JSON.stringify(out)})()
