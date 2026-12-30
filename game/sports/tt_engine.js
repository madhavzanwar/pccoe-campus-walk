// Table tennis rules and ball flight.
// Built from "PingPong-3D" by ibra-kdbra (https://github.com/ibra-kdbra/PingPong-3D, src/game/match.js), MIT licence,
// full text in licenses/pingpong-MIT.txt. Kept from it: table sizes, flight, bounce, shot solver, spin, computer player numbers.
// Changed for this game: win by 2 points, serve bounces on the server's own side first, a ball may only be hit after its bounce,
// both sides can be the computer, every contact is planned ahead (so the bat of a 3D person can be there in time), fixed time steps.
// Table surface is y = 0, net is z = 0, side 1 stands on +z, side 2 on -z. Table is 14 long and 8 wide in these units.
export const TABLE={LENGTH:14,WIDTH:8,NET_HEIGHT:1,PADDLE_Z:7.6};
export const DEPTH={MIN:4.4,HOME:7.6,MAX:10.6};
export const BALL_RADIUS=.22,GRAVITY=-30,STEP=1/240,TECH={DRIVE:0,CHOP:1,LOOP:2};
const REACH_X=1.9,AI_REACH_X=1.25,REACH_Y=4.5,MAX_BALL_SPEED=60,MAGNUS=.5,CORD=BALL_RADIUS*.45,DIP=.35,BRUSH=.35,DEPTH_FLIGHT_EXP=.7,REST=.82;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const noise=(r,s)=>(r()+r()+r()-1.5)*s,fin=(v,f=0)=>Number.isFinite(v)?v:f;
export function flyBall(b,dt){b.vy+=(GRAVITY-DIP*Math.max(b.ts,0)*Math.abs(b.vz))*dt;b.vx+=MAGNUS*b.sx*Math.abs(b.vz)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
export function bounceBall(b){
  if(b.vy>=0||b.y>BALL_RADIUS||b.y<-.6||Math.abs(b.x)>TABLE.WIDTH/2+BALL_RADIUS*.6||Math.abs(b.z)>TABLE.LENGTH/2+BALL_RADIUS*.6)return false;
  b.y=BALL_RADIUS;b.vy=-b.vy*REST*(1-.18*b.ts);b.vz*=.985*(1+.14*b.ts);b.vx*=.97;b.ts*=.45;b.sx*=.6;return true}
const copy=(a,b)=>{a.x=b.x;a.y=b.y;a.z=b.z;a.vx=b.vx;a.vy=b.vy;a.vz=b.vz;a.sx=b.sx;a.ts=b.ts;return a};
// Computer player numbers, same meaning as in PingPong-3D (speed, error, reactDelay, aggression, spin, spinRead)
export const LEVELS={
  easy:{speed:7.8,error:1.2,reactDelay:.27,aggression:.16,spin:.1,spinRead:.3,k:1.0,name:'Easy'},
  medium:{speed:12.6,error:.56,reactDelay:.2,aggression:.46,spin:.4,spinRead:.6,k:1.22,name:'Medium'},
  hard:{speed:15,error:.47,reactDelay:.15,aggression:.7,spin:.5,spinRead:.72,k:1.36,name:'Hard'},
  friend:{k:1.12,name:'Friend'},   // a match against a friend: only the speed counts
  club:{speed:9.5,error:1.15,reactDelay:.17,aggression:.6,spin:.5,spinRead:.6,k:1.42,name:'Club'}};
// ai = [settings of side 1 or null for a person, settings of side 2]
export function createMatch({ai=[null,LEVELS.medium],winScore=11,winBy=2,rng=Math.random,firstServer=1,net=false}={}){
  const s={phase:'serve',server:firstServer,scores:[0,0],winner:0,ball:{x:0,y:2,z:TABLE.PADDLE_Z,vx:0,vy:0,vz:0,sx:0,ts:0},
    paddles:[{x:0,z:TABLE.PADDLE_Z,vx:0},{x:0,z:-TABLE.PADDLE_Z,vx:0}],lastHitter:0,bounces:0,rallyHits:0,bestRally:0,lastStretch:0,serving:false,plan:null,n:0,events:[]};
  const shot={vx:0,vy:0,vz:0},A={},path={n:0,t0:0,x:new Float32Array(1200),y:new Float32Array(1200),z:new Float32Array(1200),ok:new Uint8Array(1200)};
  const emit=(type,a=0,b=0,c=0)=>s.events.push({type,a,b,c}),other=p=>3-p;
  const depthScale=(p,tz)=>{const st=Math.max(6,Math.abs(s.ball.z)),far=Math.abs(tz);return((st+far)/(DEPTH.HOME+far))**DEPTH_FLIGHT_EXP};
  const solve=(tx,tz,T,g=GRAVITY)=>{const b=s.ball;shot.vx=(tx-b.x)/T;shot.vz=(tz-b.z)/T;shot.vy=(BALL_RADIUS-b.y-.5*g*T*T)/T};
  // fly a copy of the ball ahead and choose where the receiver meets it
  function look(p){const b=copy(A,s.ball),sg=p===1?1:-1;path.n=0;path.t0=s.n;let own=0,bn=-1;
    for(let i=0;i<1200;i++){flyBall(b,STEP);if(bounceBall(b)&&b.z*sg>0){own++;if(own===1)bn=i}
      path.x[i]=b.x;path.y[i]=b.y;path.z[i]=b.z*sg;path.ok[i]=own===1&&b.y<=REACH_Y&&b.y>-.6?1:0;path.n=i+1;if(own>1||b.y<-2.5)break}
    return bn}
  function plan(p){const bn=look(p),c=ai[p-1];s.plan=null;if(bn<0||!c)return;
    const pref=DEPTH.HOME+(c.aggression>.5?-.2:.5);let best=-1,bs=1e9;
    for(let i=bn+18;i<path.n;i++){if(!path.ok[i])continue;const z=path.z[i],y=path.y[i];if(z<4.9||z>DEPTH.MAX||z<7.3&&y<.75)continue;
      const e=Math.abs(z-pref)*(z<pref?1.1:.7)+(y<.9?(.9-y)*2.2:y>2.9?(y-2.9)*1.2:0);if(e<bs){bs=e;best=i}}
    if(best<0)return;const t=best*STEP,pd=s.paddles[p-1];
    // the computer reads the spin only partly: the curve it did not see becomes its mistake
    const miss=(1-c.spinRead)*.5*MAGNUS*s.ball.sx*Math.abs(s.ball.vz)*t*t*.55+noise(rng,c.error*.5);
    s.plan={player:p,n:s.n+best+1,t:t,x:path.x[best],y:path.y[best],z:path.z[best]*(p===1?1:-1),aimX:path.x[best]+miss,bounceN:s.n+bn,go:s.n+Math.round(c.reactDelay/STEP),late:false};
    const run=Math.max(0,t-c.reactDelay)*c.speed,off=Math.abs(s.plan.aimX-(pd.x+clamp(s.plan.aimX-pd.x,-run,run)))+Math.abs(miss);s.plan.hit=Math.abs(pd.x+clamp(s.plan.aimX-pd.x,-run,run)-s.plan.x)<=AI_REACH_X;s.plan.off=off;
    // the stroke is chosen now, so that the body can prepare it
    const st=clamp(Math.abs(pd.x+clamp(s.plan.aimX-pd.x,-run,run)-s.plan.x)/AI_REACH_X,0,1),low=s.plan.y<.75;s.plan.stretch=st;
    s.plan.tech=st>.62||low&&rng()<.5?TECH.CHOP:rng()<c.aggression*.6+.12?TECH.LOOP:TECH.DRIVE;
    s.plan.power=c.aggression*rng()*(1-.6*st)*(s.plan.y>2.4?1.6:1);s.plan.aim=rng()<c.aggression?-.7+rng()*.4:-.1+rng()*.6;
    const g=(rng()*2-1)*c.spin;s.plan.spin=Math.abs(g)>.45?g:0;s.plan.tx=(rng()*2-1)*(TABLE.WIDTH/2-.5)*(.45+c.aggression*.5)}
  // Where the ball will cross depth z on side p: {t, x, y} or null. Used to place the bat of the person who plays.
  function cross(z){const i0=Math.max(0,s.n-path.t0);let hit=-1;for(let i=i0;i<path.n;i++)if(path.ok[i]&&path.z[i]>=z){hit=i;break}if(hit<0){for(let i=path.n-1;i>=i0;i--)if(path.ok[i]){hit=i;break}}return hit<0?null:{t:(hit-i0)*STEP,x:path.x[hit],y:path.y[hit],z:path.z[hit]}}
  // with net the end of a rally is only reported; the host decides and then calls point()
  function award(p,why,sure){if(net&&!sure){s.phase='hold';emit('end',p,why);return}s.scores[p-1]++;s.phase='between';s.plan=null;emit('point',p,why);const[a,b]=s.scores;
    if(Math.max(a,b)>=winScore&&Math.abs(a-b)>=winBy){s.phase='over';s.winner=p;emit('over',p);return}
    const t=a+b,deuce=a>=winScore-1&&b>=winScore-1,k=deuce?t%2:Math.floor(t/2)%2;s.server=k?other(firstServer):firstServer}
  const ready=()=>{if(s.phase!=='between'&&s.phase!=='serve')return;s.phase='serve';s.lastHitter=0;s.bounces=0;s.rallyHits=0;s.serving=false;s.plan=null;const b=s.ball;b.vx=b.vy=b.vz=b.sx=b.ts=0};
  // Serve from where the ball is now. tx,tz = wanted landing place on the other side
  function serve({x,y,z,tx=0,depth=.62,spin=0,ts=.1,pace=.5,fault=false}){const p=s.server,dir=p===1?-1:1,b=s.ball;b.x=x;b.y=y;b.z=z;let best=null,bs=1e9;const tz=dir*TABLE.LENGTH/2*depth;
    for(let q=0;q<9;q++)for(let r=0;r<16;r++){const z1=-dir*(6.4-q*.55),T=.13+r*.026;solve(0,z1,T);const c=copy(A,b);c.vx=0;c.vy=shot.vy;c.vz=shot.vz;c.sx=0;c.ts=ts;let n=0,net=9,z2=null;
      for(let i=0;i<420;i++){const pz=c.z;flyBall(c,STEP*2);if(pz*c.z<0)net=c.y;if(bounceBall(c)){n++;if(n===2){z2=c.z;break}}}
      if(z2===null||n<2||z2*dir<=.6||net<TABLE.NET_HEIGHT+.42)continue;const e=Math.abs(z2-tz)+Math.abs(net-1.7)*1.3+Math.abs(Math.abs(shot.vz)-(13+pace*9))*.09;if(e<bs){bs=e;best=[shot.vx,shot.vy,shot.vz,z2]}}
    if(!best){solve(0,-dir*5,.3);best=[0,shot.vy,shot.vz,tz]}
    const total=Math.abs(best[3]-z)/Math.abs(best[2])*1.02;b.vx=(tx-x)/total;b.vy=best[1];b.vz=best[2]*(fault?.62:1);b.ts=ts;b.sx=spin;b.vx-=.5*MAGNUS*spin*Math.abs(b.vz)*total*.7;
    s.lastHitter=p;s.bounces=0;s.rallyHits=0;s.serving=true;s.phase='rally';emit('serve',p,Math.hypot(b.vx,b.vy,b.vz));plan(other(p));if(!ai[2-p])look(other(p))}
  function strike(p,{aim,steer=0,power,error,targetX=null,spin=0,tech=0,safe=0}){const b=s.ball,dir=p===1?-1:1,lob=(aim+1)/2;let T=(.55+lob*.45)*(1-.3*power),depth=.4+(1-lob)*.5,ts=clamp(-aim*(.55+.45*power),-1,1),sx=clamp(steer*.45,-1,1),comp=1;
    if(tech===TECH.CHOP){T*=1.4;depth=.35+(1-lob)*.35;ts=-1}else if(tech===TECH.LOOP){T*=.92;depth=Math.min(depth+.1,.94);ts=1}
    if(spin){sx=clamp(sx+spin*.9,-1,1);comp=BRUSH}
    const reach=Math.sqrt(Math.max(.7,Math.abs(b.z)/DEPTH.HOME)),pr=error*(1+s.rallyHits*.14)*reach,tz=dir*TABLE.LENGTH*.5*Math.min(depth,.94-safe*.12)+noise(rng,pr*2*(1-safe));let tx=(targetX!==null?targetX:b.x*.3+steer*1.6)+noise(rng,pr*(1-safe));
    const m=TABLE.WIDTH/2-.35;tx=clamp(tx,-m-(safe?-.2:1.2),m+(safe?-.2:1.2));T*=depthScale(p,tz);
    for(let k=0;k<12;k++){solve(tx,tz,T);const dg=GRAVITY-DIP*Math.max(ts,0)*Math.abs(shot.vz),cv=.5*MAGNUS*sx*Math.abs(shot.vz)*T*T;solve(tx-cv*comp,tz,T,dg);
      // keep a stroke from flying straight into the net, unless it is a mistake
      const tn=Math.abs(b.z/shot.vz),yn=b.y+shot.vy*tn+.5*dg*tn*tn,need=TABLE.NET_HEIGHT+.34+noise(rng,pr*.42)*(1-safe*.7);const te=(Math.abs(b.z)-7)/Math.abs(shot.vz),ye=te>0?b.y+shot.vy*te+.5*dg*te*te:9;if((yn>=need||tn>T)&&ye>.3)break;T*=1.07}
    b.vx=shot.vx;b.vy=shot.vy;b.vz=shot.vz;b.sx=sx;b.ts=ts;s.lastHitter=p;s.bounces=0;s.rallyHits++;s.serving=false;if(s.rallyHits>s.bestRally)s.bestRally=s.rallyHits;
    emit('hit',p,Math.hypot(b.vx,b.vy,b.vz)*(1+power),tech);plan(other(p));if(!ai[2-p])look(other(p))}
  function moveAI(p,dt){const c=ai[p-1],pd=s.paddles[p-1],pl=s.plan;let to=0;if(pl&&pl.player===p&&s.n>=pl.go)to=pl.aimX;else if(pl&&pl.player===p)to=pd.x;const d=to-pd.x,m=c.speed*dt*(pl&&pl.player===p?1:.45);pd.vx=clamp(d/dt,-c.speed,c.speed);pd.x=clamp(pd.x+(Math.abs(d)<=m?d:Math.sign(d)*m),-5.5,5.5);pd.z=(p===1?1:-1)*DEPTH.HOME}
  // one fixed step of STEP seconds. man(p) → {x, z, swing(contact)} for a side played by a person
  function step(man){s.n++;for(const p of[1,2])if(ai[p-1])moveAI(p,STEP);if(s.phase!=='rally')return;const b=s.ball,pz=b.z;flyBall(b,STEP);
    const sp=Math.hypot(b.vx,b.vy,b.vz);if(sp>MAX_BALL_SPEED){const k=MAX_BALL_SPEED/sp;b.vx*=k;b.vy*=k;b.vz*=k}
    if(pz*b.z<0||pz!==0&&b.z===0){const line=TABLE.NET_HEIGHT+BALL_RADIUS*.5,over=Math.abs(b.x)>TABLE.WIDTH/2+.8;
      if(b.y<line&&!over){b.z=Math.sign(pz)*.05;b.vz*=-.12;b.vx*=.4;b.vy*=.3;emit('net',s.lastHitter);award(other(s.lastHitter),'net');return}
      if(b.y<line+CORD&&!over){b.vz*=.35;b.vx*=.5;b.vy=Math.max(b.vy,0)*.3+3;b.sx*=.3;b.ts=0;emit('netcord',s.lastHitter);const q=other(s.lastHitter);plan(q);if(!ai[q-1])look(q)}}
    if(bounceBall(b)){const side=b.z>0?1:2;emit('bounce',side,Math.abs(b.vy));
      if(side===s.lastHitter){if(s.serving){s.serving=false;return}award(other(s.lastHitter),'net');return}
      if(s.serving){award(other(s.lastHitter),'serve');return}
      if(++s.bounces>=2)award(s.lastHitter,'twice');return}
    if(b.y<-4.7){award(s.bounces?s.lastHitter:other(s.lastHitter),s.bounces?'missed':'out');return}
    const q=other(s.lastHitter);if(!s.bounces)return;
    if(ai[q-1]){const p=s.plan;if(p&&p.player===q&&s.n===p.n){s.plan=null;if(!p.hit){emit('miss',q);return}const c=ai[q-1];s.lastStretch=p.stretch;strike(q,{aim:p.aim,power:p.power,spin:p.spin,tech:p.tech,targetX:p.tx,error:c.error*(1+2*p.stretch*p.stretch)*.55+.3*p.stretch*p.stretch})}return}
    const h=man?.(q);if(!h)return;const sg=q===1?1:-1,dz=b.z*sg-h.z;if(dz<0||dz>1.6||b.y>REACH_Y||b.y<-.6)return;const off=Math.abs(b.x-h.x);if(off>(h.reach||REACH_X))return;s.lastStretch=off/(h.reach||REACH_X);strike(q,h.swing(s.lastStretch))}
  // ---------- playing with a friend. Each player is side 1 in his own copy; the friend's numbers are turned round the middle of the table.
  const flip=b=>{b.x=-b.x;b.z=-b.z;b.vx=-b.vx;b.vz=-b.vz;b.sx=-b.sx},keep=()=>({ball:{...s.ball},phase:s.phase,lastHitter:s.lastHitter,bounces:s.bounces,rallyHits:s.rallyHits,serving:s.serving,n:s.n}),back=k=>{const{ball,...o}=k;copy(s.ball,ball);Object.assign(s,o)};let first=null;
  const mark=()=>{first=keep();s.f0=s.n};
  // the friend's stroke or serve, worked out here in his own view, so that both computers get the same ball
  const asFriend=f=>{const e=s.events.length;flip(s.ball);f();flip(s.ball);s.lastHitter=2;for(let i=e;i<s.events.length;i++)s.events[i].a=2;look(1);mark()};
  const friendHit=w=>asFriend(()=>strike(1,w)),friendServe=a=>{const v=s.server;s.server=1;asFriend(()=>serve(a));s.server=v};
  // take over a ball the host sent
  const adopt=(b,hits,serving)=>{copy(s.ball,b);flip(s.ball);Object.assign(s,{phase:'rally',lastHitter:2,bounces:0,rallyHits:hits,serving});look(1);mark()};
  // go back to step n of this flight. Gives a function to undo it, or false when nobody could hit the ball there
  const rewind=n=>{const now=keep(),ev=s.events.length;if(!first||n<1||n>1200)return false;back(first);for(let i=0;i<n&&s.phase==='rally';i++)step();s.events.length=ev;const b=s.ball;if(s.phase==='rally'&&s.bounces===1&&b.z<-4.3&&b.z>-11.2&&b.y<REACH_Y&&b.y>-.6)return()=>back(now);back(now);return false};
  const seed=n=>{let a=n>>>0;rng=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  const point=(p,why)=>award(p,why,true),setPoint=(p,why,scores,server,over)=>{s.scores[0]=scores[0];s.scores[1]=scores[1];s.server=server;s.plan=null;s.phase=over?'over':'between';s.winner=over?p:0;emit('point',p,why);if(over)emit('over',p)};
  const drain=o=>{const n=s.events.length;for(let i=0;i<n;i++)o[i]=s.events[i];s.events.length=0;return n};
  return{state:s,step,serve,ready,cross,drain,ai,mark,friendHit,friendServe,adopt,rewind,seed,point,setPoint}}
