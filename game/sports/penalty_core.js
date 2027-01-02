// Adapted from Twelve Yards by Yogit Bharane (MIT, licenses/twelve-yards-MIT.txt).
// https://github.com/YogitB/twelve-yards/tree/29c312269c291153e136f313e53bdc2567ebdbca/src
// physics/{shot,ball,collision}.ts and ai/keeper.ts. Metres from the goal:
// x right, y up, z towards the kicker. Fixed steps, no spin or replay buffer.
const {abs,hypot,min,max,sqrt}=Math,clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
export const DIST=7.5,STEP=1/120;
const PLANE=.35,DRAG=.08;

// Semi-implicit Euler with linear drag. Use the same steps for aiming and playing.
function step(p,v){
  const grip=1-DRAG*STEP;
  v.x*=grip;v.y=v.y*grip-9.81*STEP;v.z*=grip;
  return{x:p.x+v.x*STEP,y:p.y+v.y*STEP,z:p.z+v.z*STEP};
}
function solveShot(x,y,speed,start){
  let ax=x,ay=max(.2,y),best,error=Infinity;
  // Correct for drop without aiming around the posts. Interpolate the last
  // step so a fast shot and a slow shot can hit exactly the same target.
  for(let i=0;i<5;i++){
    const k=speed/hypot(ax,ay-start.y,DIST),launch={x:ax*k,y:(ay-start.y)*k,z:-DIST*k};
    const v={...launch};let p=start,q;
    do{q=p;p=step(q,v)}while(p.z>0);
    const t=q.z/(q.z-p.z),dx=lerp(q.x,p.x,t)-x,dy=lerp(q.y,p.y,t)-y,d=hypot(dx,dy);
    if(d<error){error=d;best=launch}
    if(error<.015)break;
    ax-=dx;ay-=dy;
  }
  return best;
}

// sweepCircle: first contact with a cylinder, even if a step crosses it entirely.
function sweepCircle(ax,az,bx,bz,center,radius){
  const dx=bx-ax,dz=bz-az,fx=ax-center,a=dx*dx+dz*dz,c=fx*fx+az*az-radius*radius;
  if(c<=0)return 0;
  if(a<1e-12)return Infinity;
  const b=2*(fx*dx+az*dz),disc=b*b-4*a*c;
  if(disc<0)return Infinity;
  const t=(-b-sqrt(disc))/(2*a);
  return t>=0&&t<=1?t:Infinity;
}
function frameHit(p,q,w,h,r){
  const post=q.x<0?-w:w;
  const side=sweepCircle(p.x,p.z,q.x,q.z,post,r),bar=sweepCircle(p.y,p.z,q.y,q.z,h,r);
  const top=bar<=1&&abs(lerp(p.x,q.x,bar))<=w;
  if(side<=1&&lerp(p.y,q.y,side)<=h&&(!top||side<=bar))return{t:side,part:'post'};
  if(top)return{t:bar,part:'bar'};
}

// Six high/low zones. The running mean biases the read. Only a tight
// cluster of three or more shots invites a committed, early dive.
export function rememberShot(memory,x,y){
  const {history}=memory;
  history.push({x,y});
  memory.x=lerp(memory.x,x,history.length===1?1:.35);
  memory.y=lerp(memory.y,y,history.length===1?1:.35);
  const mean=k=>history.reduce((sum,p)=>sum+p[k],0)/history.length,mx=mean('x'),my=mean('y');
  const variance=history.reduce((s,p)=>s+(p.x-mx)**2+(p.y-my)**2,0)/history.length;
  memory.confidence=history.length<3?0:clamp(1-variance/.85,0,1);
}
export function planDive(memory,approach,target,rng){
  const t=memory.history.length/4,s=t*t*(3-2*t),bias=memory.confidence*.35;
  const early=rng()<memory.confidence*lerp(.25,.74,s);
  // The plant foot gives a clue before contact. Read the flight with
  // some error afterwards, unless already committed to a favourite.
  const noise=()=>2*rng()-1;
  const read=lerp(approach,target.x,.65)+noise()*lerp(.73,.48,s);
  const x=early?memory.x:lerp(read,memory.x,bias);
  const y=early?memory.y:lerp(target.y+noise()*lerp(.42,.27,s),memory.y,bias);
  const high=y>.51,side=abs(x)>.35?Math.sign(x):0;
  // Reach into the gap between zones. A fixed zone centre leaves a
  // strip of the goal where even the correct dive can never save.
  return{handX:lerp(side*1.02,clamp(x*1.8,-1.36,1.36),.56),
    handY:lerp(high?1.57:.55,clamp(y*2.1,.44,1.68),.52),early,side,
    reaction:early?-.08:lerp(.205,.14,s)+noise()*.055,duration:lerp(.34,.28,s),
    reach:lerp(.49,.57,s),lean:clamp(approach*.19,-.19,.19)};
}
export function handsAt(plan,time){
  const u=clamp((time-plan.reaction)/plan.duration,0,1),d=1-(1-u)**3;
  return{x:lerp(plan.lean,plan.handX,d),y:lerp(1.12,plan.handY,d),d};
}

// Trace one kick once. Contact, keeper animation and early exit on shot five
// all use this same timeline, independent of the display frame rate.
export function kick({GW,GH,R},memory,aim,power,rng=Math.random){
  const error=.055+max(0,power-.72)*1.05,noise=()=>error*(rng()+rng()-1);
  const x=aim.x+noise(),y=max(R,aim.y+noise()+max(0,power-.85)*1.6);
  const start={x:0,y:R,z:DIST},v=solveShot(x,y,11+power*12,start);
  const plan=planDive(memory,aim.x/GW,{x:x/GW,y:y/GH},rng);
  rememberShot(memory,clamp(x/GW,-1,1),clamp(y/GH,0,1));
  const path=[start];let p=start;
  for(let i=0;i<120;i++){
    const q=step(p,v);
    let result,t=1;
    if(p.z>PLANE&&q.z<=PLANE){
      const u=(p.z-PLANE)/(p.z-q.z),hands=handsAt(plan,(i+u)*STEP);
      const dx=lerp(p.x,q.x,u)-hands.x,dy=lerp(p.y,q.y,u)-hands.y;
      if(hypot(dx,dy)<=plan.reach||abs(dx)<.27&&dy<0&&dy>-.9){result='save';t=u}
    }
    if(q.z<=R+.045){
      const hit=frameHit(p,q,GW,GH,R+.045);
      if(hit){result=hit.part;t=hit.t}
      else if(q.z<=0){t=p.z/(p.z-q.z);result=abs(lerp(p.x,q.x,t))>GW?'wide':lerp(p.y,q.y,t)>GH?'over':'goal'}
    }
    if(result){
      const at={x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t),z:lerp(p.z,q.z,t)};
      path.push(at);
      return{path,at,plan,result,time:(i+t)*STEP};
    }
    path.push(q);p=q;
  }
  throw Error('Kick did not reach the goal');
}
