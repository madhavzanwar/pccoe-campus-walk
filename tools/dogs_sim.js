(async()=>{const G=__g,me=G.me,{bag}=await import('./fun/talk.js'),T=G.mods.find(m=>m.test?.mesh?.name==='campus dogs').test;document.getElementById('play').click();G.mode('walk');me.x=-300;me.y=300;T.life(.1);const D=T.dogs,out={homes:D.map(d=>d.home.map(Math.round))};
let wall=[],stuck=[],chases=0,bites=0,runs=0,was=D.map(d=>d.st),still=[0,0,0,0],span=D.map(d=>[d.x,d.y]),walked=[0,0,0,0];
addEventListener('campus',e=>{if(e.detail==='dogbite')bites++;if(e.detail==='dogrun')runs++});
const near=()=>{const d=D[Math.random()*4|0],a=Math.random()*6.28;for(let r=6;r>1;r--){const x=d.x+Math.cos(a)*r,y=d.y+Math.sin(a)*r;if(T.clear(x,y,.8)&&T.see(x,y,d.x,d.y)){me.x=x;me.y=y;me.yaw=Math.atan2(-(d.x-x),d.y-y);return d}}};
let target=null,dir=0,v=0,N=6000,dt=.1;
for(let i=0;i<N;i++){if(i%400===0){if(i%1200===800){G.mode('walk');v=0}else{G.mode('ride');target=near();v=5}}
  if(i>3000&&i%400<380||i<=3000&&i>1500){if(target&&Math.hypot(me.x-target.x,me.y-target.y)<1.3)target=null;if(target)me.yaw=Math.atan2(-(target.x-me.x),target.y-me.y);else if(Math.random()<.03)me.yaw+=(Math.random()-.5)*3;v=(i%800<400)?9:2;me.v=v;const x=me.x,y=me.y;for(let k=0;k<3;k++)G.move(-Math.sin(me.yaw)*v*dt/3,Math.cos(me.yaw)*v*dt/3);if(Math.hypot(me.x-x,me.y-y)<v*dt*.4)me.yaw+=2}
  else if(i<=1500){me.x=-300;me.y=300;me.v=0}else me.v=0;
  const px=D.map(d=>[d.x,d.y]);T.life(dt,true);
  D.forEach((d,n)=>{if(!T.clear(d.x,d.y,.25))wall.push([i,n,d.st,d.x|0,d.y|0]);const m=Math.hypot(d.x-px[n][0],d.y-px[n][1]);walked[n]+=m;if(d.st==='chase'&&was[n]!=='chase')chases++;was[n]=d.st;
    const wants=d.st==='go'||d.st==='home'||d.st==='chase'&&Math.hypot(me.x-d.x,me.y-d.y)>3;still[n]=wants&&m<.01?still[n]+dt:0;if(still[n]>8){stuck.push([i,n,d.st,d.x|0,d.y|0]);still[n]=0}})}
Object.assign(out,{wall:wall.length,w:wall.slice(0,4),stuck,chases,bites,runs,walked:walked.map(Math.round),log:bag.log.slice(0,3).map(l=>[l.n,l.w])});
// exact coins
const reset=n=>{bag.coins=n},d=D[0],bite=()=>{d.st='rest';T.chase(d);d.bites=0;const c=bag.coins;T.bite(d);return[c,bag.coins]};
reset(150);const b1=bite();reset(3);const b2=bite();reset(0);const b3=bite();
G.mode('walk');const feed=n=>{D.forEach(q=>{q.st='rest';q.wait=99;q.friend=0});const p=D[1];me.x=p.x+1;me.y=p.y;reset(n);const r=[T.feed(),n,bag.coins];r.push(T.feed(),bag.coins);return r};
Object.assign(out,{biteCoins:[b1,b2,b3],feed150:feed(150),feed3:feed(3)});return JSON.stringify(out)})()
