// The four side hustles: every ring, card place and photo can be reached with the game's walking code, each pays the right coins once,
// cancel pays nothing, a change of mode or a room cancels the ride. Run tasks_flood.js first. bad must be empty.
(async()=>{try{const G=__g,me=G.me,{bag}=await import('/fun/talk.js'),T=await import('/fun/tasks.js'),{REWARD:R}=await import('/fun/money.js'),bad=[],log=[],H=Math.hypot;
const m=G.mods.find(m=>m.test?.startRide).test;G.R.render=()=>{};let clock=performance.now();performance.now=()=>clock;const tick=(n=1)=>{for(let i=0;i<n;i++){clock+=50;G.tick()}},shut=()=>{for(let i=0;i<5;i++)[...document.querySelectorAll('#talk button')].at(-1)?.click()};
const forget=()=>{for(const k of['ride','lostid','penalty','photo'])delete bag.recent[k]},eq=(what,a,b)=>{if(a!==b)bad.push(`${what}: ${a} not ${b}`)};
bag.helmet=bag.id=true;bag.got.gate3=true;forget();bag.energy=100;shut();
// ---- places
const walk=__flood('walk'),ride=__flood('ride');const miss=T.CARD_PLACES.filter(p=>!walk.has(p+''));if(miss.length)bad.push('card places '+JSON.stringify(miss));log.push(`card places ${T.CARD_PLACES.length-miss.length}/${T.CARD_PLACES.length}`);
for(const w of m.WHO){const p=w.at.map(Math.round);if(![...Array(25).keys()].some(i=>walk.has((p[0]+i%5-2)+','+(p[1]+(i/5|0)-2))))bad.push('cannot reach '+w.name)}
// ---- time ride, driven with the W key
const drive=(upTo=12)=>{let n=0;G.key.KeyW=1;while(m.state()?.id==='ride'&&m.state().i<upTo&&n<6000){const c=m.state(),p=T.ROUTE[c.w],d=H(p[0]-me.x,p[1]-me.y),a=Math.atan2(-(p[0]-me.x),p[1]-me.y),off=Math.abs(Math.atan2(Math.sin(a-me.yaw),Math.cos(a-me.yaw)));me.yaw=a;G.key.KeyW=off>.5&&me.v>5?0:1;shut();tick();n++}G.key.KeyW=0;return n};
let was=bag.coins;m.startRide();const frames=drive(),got=bag.coins-was;const last=bag.log.find(l=>/Time ride/.test(l.w));log.push(`ride: ${(frames*.05).toFixed(0)} s of game time, best ${bag.rideBest?.toFixed(1)}, paid ${got} (${last?.w})`);
if(m.state())bad.push('ride stuck at ring '+m.state().i+' '+[me.x,me.y].map(Math.round));const want=T.TIMES.find(q=>bag.rideBest<=q[0]);if(!want)bad.push('slower than bronze');else{const rides=bag.log.filter(l=>/Time ride/.test(l.w));eq('ride pay',rides[0]?.n,R[want[2]])}
const rn=()=>bag.log.filter(l=>/Time ride/.test(l.w)).length;const r1=rn();m.startRide();drive();eq('ride again within 10 min',rn(),r1);m.cancel();
forget();m.startRide();tick(80);drive(3);document.getElementById('walk').click();tick(2);if(m.state())bad.push('ride not cancelled on foot');m.startRide();tick(5);document.getElementById('fly').click();tick(2);if(m.state())bad.push('ride not cancelled by drone');G.mode('walk');
m.startRide();tick(5);G.enter(G.ROOMS.find(r=>r.id==='lib'));tick(2);if(m.state())bad.push('ride not cancelled in a room');G.leave();m.startRide();tick(5);me.x+=40;tick();if(m.state())bad.push('ride not cancelled by a jump');eq('cancelled rides pay',rn(),r1);
// ---- lost ID cards
G.mode('walk');const hunt=n=>{m.startCards();const cards=m.state().cards;for(const c of cards.slice(0,n)){[me.x,me.y]=c.p;tick(2)}return cards};
const lost=()=>bag.log.filter(l=>/Lost ID/.test(l.w));forget();was=lost().length;hunt(3);m.cancel();eq('cancel cards',lost().length,was);
hunt(5);eq('5 cards pay',lost()[0]?.n,5*R.lostCard+R.lostAll);eq('5 cards once',lost().length,was+1);if(m.state())bad.push('cards not ended');hunt(5);eq('cards again within 10 min',lost().length,was+1);
forget();hunt(2);[me.x,me.y]=[31,-184];m.state().left=.01;tick(3);eq('2 cards at time up',lost()[0]?.n,2*R.lostCard);
// ---- photo walk: a good place for every subject, reachable on foot
const spots=T.PHOTOS.map(q=>{const b=q.id&&G.LIST.find(b=>b.id===q.id);for(const k of walk){const[x,y]=k.split(',').map(Number),c=q.p||[b.p.reduce((s,p)=>s+p[0],0)/b.p.length,b.p.reduce((s,p)=>s+p[1],0)/b.p.length],yaw=Math.atan2(-(c[0]-x),c[1]-y);if(!m.judge(q,x,y,yaw,.1))return[x,y,yaw]}bad.push('no photo place for '+q.t)});log.push(`photo subjects with a good place ${spots.filter(Boolean).length}/${T.PHOTOS.length}`);
const ph=()=>bag.log.filter(l=>/Photo walk/.test(l.w));const shoot3=n=>{m.startPhoto();const l=m.state().list;for(const q of l.slice(0,n)){const s=spots[T.PHOTOS.indexOf(q)];[me.x,me.y,me.yaw]=s;me.pitch=.1;tick();m.snap()}};
forget();was=ph().length;shoot3(2);m.cancel();eq('cancel photos',ph().length,was);shoot3(3);eq('photo pay',ph()[0]?.n,3*R.photo);eq('photos once',ph().length,was+1);if(m.state())bad.push('photo not ended');
m.startPhoto();me.yaw+=3;m.snap();if(m.state()?.i!==0)bad.push('bad photo counted');m.cancel();shoot3(3);eq('photos again within 10 min',ph().length,was+1);
// ---- penalty shootout
const sp=m.penalty.spot,pens=()=>bag.log.filter(l=>/Penalty/.test(l.w));forget();
// Start through the real spot, including the first dynamic import. The game clock is fake here.
const startPen=async()=>{
  G.startMatch(sp);
  for(let i=0;i<500&&!m.pen();i++)await new Promise(resolve=>setTimeout(resolve,10));
  if(m.pen()?.ph!=='aim')throw Error('shootout did not start');
  tick(3);
};
const space=type=>dispatchEvent(new KeyboardEvent(type,{code:'Space',cancelable:true}));
const kick=(x,y,p=.65,roll)=>{
  const s=m.pen(),rng=Math.random;
  eq('ready to kick',s.ph,'aim');
  Object.assign(s,{x,y});space('keydown');clock+=930*p;
  // Pin the error and keeper read only for the exact contact and payout checks.
  try{if(roll!=null)Math.random=()=>roll;space('keyup')}finally{Math.random=rng}
  eq('run-up',s.ph,'run');
  const result=s.shot.result;tick(90);
  return result;
};
const round=(x,y,p=.65)=>{for(let i=0;i<5;i++)kick(x,y,p)};
was=pens().length;await startPen();for(let i=0;i<3;i++)kick(1.4,1.6);G.endMatch();tick(3);eq('stopped shootout pays',pens().length,was);if(G.match)bad.push('still in the match');
let goals=0,all=0,n=0;for(let k=0;k<8;k++){forget();const before=pens().length;await startPen();round(k%2?1.45:-1.45,1.7,.73);const s=m.pen(),g=s.goals;eq('round complete',s.ph,'over');goals+=g;all+=g===5;n+=5;if(g){eq('shootout pay',pens()[0]?.n,g*R.penaltyGoal+(g===5?R.penaltyAll:0));eq('shootout once',pens().length,before+1)}G.endMatch();tick(2)}
log.push(`good aim: ${goals}/${n} goals, ${all} times 5 of 5 out of 8`);
forget();const b4=pens().length;
for(let k=0;k<2;k++){
  await startPen();for(let i=0;i<5;i++)kick(i%2?1.45:-1.45,1.7,.73,.1);
  eq('perfect round',m.pen().goals,5);G.endMatch();
  eq('perfect pay',pens()[0]?.n,5*R.penaltyGoal+R.penaltyAll);
  eq('shootout once within 10 min',pens().length,b4+1);
}
forget();await startPen();round(2.16,1);eq('wide shots score',m.pen().goals,0);G.endMatch();
forget();await startPen();round(0,2.45);eq('shots over the bar score',m.pen().goals,0);G.endMatch();
// The running match is out of the way while you shoot, and the ball is above the panel.
{forget();const fm=G.mods.find(m=>m.goals);await startPen();if(fm.play.some(o=>o.visible))bad.push('match players in the way');const fr=m.penalty.fr,b=fr.to(29.5-7.5,0),v=new G.ctx.THREE.Vector3(b[0],.16,-b[1]);G.cam.updateMatrixWorld();v.project(G.cam);const y=(1-v.y)/2*G.ctx.cv.clientHeight,top=document.getElementById('pen').getBoundingClientRect().top;log.push(`ball ${y|0} px, panel from ${top|0}`);if(y>top)bad.push('ball under the panel');
space('keydown');space('keyup');eq('quick Space tap starts run-up',m.pen().ph,'run');G.endMatch();tick(3);if(fm.play.some(o=>!o.visible))bad.push('match players not back')}
// one task at a time
m.startCards();if(m.begin)0;const c0=m.state()?.id;m.startPhoto();eq('one task at a time',m.state()?.id,c0);G.startMatch(sp);await 0;tick(2);if(G.match)bad.push('shootout started during a task');document.getElementById('bell').click();tick(3);if(m.state())bad.push('task not cancelled by the race');document.getElementById('bell').click();
// A shot on the frame must not count as a goal.
forget();await startPen();
for(const [x,y,part] of [[1.8,1,'post'],[-1.8,1,'post'],[1.55,2.18,'bar'],[-1.55,2.18,'bar']])
  eq('frame at '+[x,y],kick(x,y,.65,.5),part);
eq('frame shots score',m.pen().goals,0);G.endMatch();
// a faint on the way ends the ride and keeps the faint message
G.mode('walk');[me.x,me.y]=[31,-184];m.startRide();tick(5);bag.energy=0;tick(40);if(m.state())bad.push('ride goes on after a faint');if(!/faint/i.test(document.getElementById('msg').textContent))bad.push('faint message lost: '+document.getElementById('msg').textContent);bag.energy=100;
// a picture saved in photo mode counts; a delivery cannot start during a task
m.startPhoto();{const s=spots[T.PHOTOS.indexOf(m.state().list[0])];[me.x,me.y,me.yaw]=s;me.pitch=.1;dispatchEvent(new CustomEvent('campus',{detail:'photo-saved'}));eq('photo mode picture counts',m.state().i,1)}
{const J=G.mods.find(m=>m.test?.JOBS).test;J.offer(0);if(J.state().run||document.getElementById('talk'))bad.push('delivery offered during a task')}m.cancel();
forget();hunt(5);return JSON.stringify({bad,log})}catch(e){return 'STOP '+e.stack.slice(0,500)}})()
