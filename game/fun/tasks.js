// Side hustles that pay: the scooter time ride, the lost ID cards, penalty shootout and the photo walk. One at a time.
// Each pays once at the end, at most once in 10 minutes. Cancel pays nothing. Coins change only through money.js.
// Map metres: x = east, y = north.
import * as THREE from 'three';
import {ask,bubble,bag,keep,talking} from './talk.js';
import {earn,REWARD} from './money.js';
import {el} from '../ui/store.js';
import {Squad} from '../athlete.js';
import {UNIFORM} from '../details.js';
import {frame} from '../sports/football.js';
const {hypot,sin,cos,atan2,min,max,round,ceil,floor,abs,sign,PI,random}=Math,dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const pick=l=>l[random()*l.length|0],clock=s=>`${floor(s/60)}:${String(floor(s%60)).padStart(2,'0')}`;

// ---------- scooter ride: the way (tested on the walking code), RINGS are the numbers of the points that carry a ring
export const ROUTE=[[31,-184],[37,-155],[17,-139],[8,-131],[7,-118],[10,-94],[36,-60],[50,12],[58,79],[41,149],[49,121],[57.7,93],[58,75],[53,42],[84,36],[55,40],[45,45],[40,41],[31,28],[22.5,17.8],[10.4,2.7],[-8.4,-19],[-25,-37],[-36.6,-52.4],[-51,-70],[-60,-81]];
export const RINGS=[3,5,6,7,8,9,11,14,16,20,23,25],TIMES=[[80,'Gold','rideGold'],[100,'Silver','rideSilver'],[140,'Bronze','rideBronze']];
// ---------- lost ID cards: every place is tested to be reachable on foot
export const CARD_PLACES=[[-84,-112],[-66,-96],[14,-156],[30,-168],[40,-185],[5,-70],[-8,-88],[-30,-70],[-48,-62],[-22,-40],[-2,-48],[44.8,-65.8],[52,-30],[56,0],[80,90],[96,130],[58,150],[40,175],[12,130],[30,75],[44,28],[-18,-104],[-24,-110],[0,-92],[45,-75],[52,-49],[57,22],[30,45],[-12,-20],[75,70],[75,100],[90,160],[48,150],[28,185],[-55,-80]];
export const CARD_TIME=240;
// ---------- photo walk: a building (id) or a point, seen from between near and far metres
export const PHOTOS=[{t:'the whole Architecture building',id:'central',near:14,far:70},{t:'the whole Academic Building',id:'academic',near:14,far:70},{t:'the whole Mechanical building',id:'mech',near:14,far:65},{t:'the whole Admin and IT building',id:'office',near:14,far:70},{t:'the tall Computer Science building',id:'hostel3',near:18,far:70},{t:'the long Polytechnic block',id:'long',near:14,far:60},{t:'the flag',p:[-25,-47],near:5,far:25},{t:'the tall floodlight pole',p:[53.5,-60],near:12,far:40}];
const PAVAN=['Pavan bhai: Helmet on? Ego off. Go!','Pavan bhai: Brakes are optional. Kidding. Please brake.','Pavan bhai: Ride like the 8 am attendance closes now.'];
const PRAISE=['Nice!','Shabaash!','Smooth like canteen chai.','Full filmy!','Arre wah!'];
const css=`#taskbtn{position:absolute;left:50%;bottom:206px;transform:translateX(-50%);z-index:8;min-height:48px;padding:10px 18px;border-radius:24px;font-weight:700;pointer-events:auto;white-space:nowrap;max-width:94vw}
#task{position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:7;width:max-content;max-width:min(330px,72vw);background:#f6f6f1;color:#16202e;border-radius:12px;padding:8px 14px;font:700 14px/1.35 Inter,system-ui,sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.3);pointer-events:auto}
#task b{display:block;font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}#task p{margin:2px 0 6px;white-space:pre-line}#task button{min-height:44px;margin:0 3px;padding:6px 16px;border:1px solid #c9cdd4;border-radius:10px;background:#fff;color:#16202e;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}#task button.go{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
@media(max-width:820px) and (min-height:481px){#task{top:150px;max-width:62vw;left:40%}}@media(max-height:480px){#task{top:58px;padding:4px 10px;font-size:12px}#task b{font-size:20px}#taskbtn{bottom:150px}}
.match #task,.touring #task{display:none}
body:has(#task:not([hidden])) #msg{top:236px}@media(max-width:820px) and (min-height:481px){body:has(#task:not([hidden])) #msg{top:326px}}@media(max-height:480px){body:has(#task:not([hidden])) #msg{top:170px}}
#pen{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(420px,92vw);background:#f6f6f1;color:#16202e;border-radius:14px;padding:10px 14px;text-align:center;font:700 15px/1.35 Inter,system-ui,sans-serif;pointer-events:auto}
#pen .bar{position:relative;height:18px;margin:6px 0;border-radius:9px;overflow:hidden}#pen .bar i{position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#16202e}#pen button{width:100%;min-height:54px;border:0;border-radius:12px;background:#1d4ed8;color:#fff;font:800 18px Inter,system-ui,sans-serif;cursor:pointer}#pen button:disabled{opacity:.5}
#flash{position:fixed;inset:0;background:#fff;pointer-events:none;z-index:50;animation:fl .5s forwards}@keyframes fl{to{opacity:0}}`;

export async function build(ctx){
  const{scene,solids,blocks,inside,me,LIST,say,sign:board}=ctx,doc=document,root=new THREE.Group(),G=()=>window.__g;scene.add(root);doc.head.append(el('style',{},css));
  const mats=new Map(),mat=c=>mats.get(c)||mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.6})).get(c);
  const glow=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,toneMapped:false,fog:false,depthWrite:o===1,side:THREE.DoubleSide});
  const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
  const clear=(x,y,r)=>!blocks.some(b=>hypot(x-b.c[0],y-b.c[1])<b.r+r&&(inside(x,y,b.p)||b.p.some((a,i)=>seg(x,y,a,b.p[(i+1)%b.p.length])<r)))&&!solids.some(s=>seg(x,y,s[0],s[1])<r);
  const free=(x,y,r=.9)=>{for(let d=0;d<=7;d+=.5)for(let k=0;k<(d?12:1);k++){const p=[x+cos(k*.5236)*d,y+sin(k*.5236)*d];if(clear(...p,r))return p}return[x,y]};
  const fmod=()=>G().mods.find(m=>m.goals);/* only after the game has started */

  // ---------- the three people who hand out work, each with a board
  const WHO=[{id:'ride',at:free(34,-181),name:'Pavan bhai',words:['SCOOTER TIME RIDE','Ask Pavan bhai'],color:'#c2410c',hail:'Pavan bhai here. Race the clock?'},
    {id:'cards',at:free(62,-50),name:'Panic student',words:['LOST: 5 ID CARDS','Exam today. Help!'],color:'#b91c1c',hail:'My ID cards! All five! Exam today!'},
    {id:'photo',at:free(-6,-44),name:'Magazine editor',words:['PHOTO WALK','College magazine'],color:'#6d28d9',hail:'The magazine needs photos. You have eyes, right?'}];
  const people=new Squad(ctx.PP,WHO.map((w,i)=>({k:[3,6,4][i],clip:'idle',x:w.at[0],y:w.at[1],f:[2.2,3.4,-1.6][i],h:.03,t:i*1.3,...UNIFORM[(i+1)%4],staff:true})));root.add(people.g);
  const post=new THREE.CylinderGeometry(.04,.04,1.5,8);
  for(const w of WHO){const p=free(w.at[0]+1.4,w.at[1]+.3,.7),s=board('',1.3,.62,{bg:'#fff6d8',ink:w.color,lines:w.words});s.position.set(p[0],1.65,-p[1]);s.geometry.translate(0,0,.02);const t=s.clone();t.rotation.y+=PI;const q=new THREE.Mesh(post,mat('#4b5563'));q.position.set(p[0],.75,-p[1]);root.add(s,t,q);solids.push([[p[0]-.5,p[1]],[p[0]+.5,p[1]]])}

  // ---------- the arrow, the rings, the cards
  const arrow=new THREE.Group(),am=new THREE.MeshBasicMaterial({color:'#ffc21f',depthTest:false,transparent:true,opacity:.95,fog:false,toneMapped:false});
  {const a=new THREE.Mesh(new THREE.ConeGeometry(.4,.8,4),am),b=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.8),am);a.rotation.x=PI/2;a.position.z=.7;a.renderOrder=b.renderOrder=30;arrow.add(a,b)}arrow.visible=false;scene.add(arrow);
  const torus=new THREE.TorusGeometry(2.4,.2,10,36),rings=[glow('#ffd400'),glow('#38bdf8',.45)].map(m=>{const o=new THREE.Mesh(torus,m);o.visible=false;scene.add(o);return o});
  const inst=(g,m)=>{const o=new THREE.InstancedMesh(g,m,5);o.frustumCulled=false;o.visible=false;scene.add(o);return o},dm=new THREE.Object3D();
  const beam=inst(new THREE.CylinderGeometry(.12,.3,5,10,1,true).translate(0,2.6,0),glow('#7dd3fc',.45)),card=inst(new THREE.BoxGeometry(.5,.32,.04),glow('#fef9c3'));

  // ---------- the panel on the screen
  const hud=doc.getElementById('hud'),btn=el('button',{id:'taskbtn',type:'button',hidden:true}),big=el('b'),words=el('p'),shot=el('button',{type:'button',className:'go'},'📷 Take photo'),stop=el('button',{type:'button'},'Cancel'),panel=el('div',{id:'task',hidden:true},big,words,shot,stop);hud.append(btn,panel);
  const put=(e,t)=>{if(e.textContent!==t)e.textContent=t};
  let cur=null;
  const end=(msg,sec=4)=>{if(!cur)return;cur=null;panel.hidden=true;arrow.visible=false;for(const o of[...rings,beam,card])o.visible=false;if(msg)say(msg,sec)};
  const cancel=why=>end(why||'Cancelled. No coins this time.',3);
  stop.onclick=()=>{cancel();ctx.cv.focus()};
  const racing=()=>doc.getElementById('bell')?.textContent==='Stop race',touring=()=>doc.getElementById('cap')?.hidden===false;
  const delivering=()=>!!G().mods.find(m=>m.test?.offer)?.test.state().run;
  const busy=()=>cur?'Finish your task first (or press Cancel).':racing()?'Finish the race first.':touring()?'Stop the tour first.':delivering()?'Deliver your parcel first.':'';
  const wait=key=>{const l=(bag.recent?.[key]||[]).filter(t=>Date.now()/1e3-t<600);return l.length?ceil((l[0]+600-Date.now()/1e3)/60):0};
  const note=key=>{const w=wait(key);return w?`\n(Coins again in ${w} min. You can still play for fun.)`:''};
  const pay=(n,why,key)=>n?earn(n,why,{key,max:1}):0;
  const paid=(n,got)=>got?`+${got} coins`:n?'No coins yet, come back after 10 minutes':'No coins';
  const begin=c=>{const b=busy();if(b){say(b,3);return false}cur=c;panel.hidden=false;shot.hidden=!c.shoot;return true};

  // ---------- 1. scooter time ride
  const route=ROUTE;
  const startRide=()=>{if(!begin({id:'ride',i:0,w:1,count:3,t:0}))return;G().leave();G().mode('ride');[me.x,me.y]=route[0];me.v=0;me.yaw=atan2(-(route[1][0]-me.x),route[1][1]-me.y);me.pitch=.02;cur.px=me.x;cur.py=me.y;say(pick(PAVAN),3.5)};
  const offerRide=()=>{if(!bag.helmet)return ask({name:'Pavan bhai',text:'No helmet, no race. My mother made this rule, not me.\nThe general store near the roundabout has one.',options:[{t:'OK, I will get a helmet'}]});
    ask({name:'Pavan bhai',text:`12 rings around the campus. Fast is good, alive is better.\nUnder ${clock(TIMES[0][0])}: ${REWARD.rideGold} coins. Under ${clock(TIMES[1][0])}: ${REWARD.rideSilver}. Under ${clock(TIMES[2][0])}: ${REWARD.rideBronze}.${bag.rideBest?`\nYour best: ${bag.rideBest.toFixed(1)} s`:''}${note('ride')}`,options:[{t:'Start the ride',go:startRide},{t:'Not now'}]})};
  const finishRide=()=>{const t=cur.t,m=TIMES.find(q=>t<=q[0]),n=m?REWARD[m[2]]:0,got=pay(n,m?`Time ride: ${m[1]}`:'',  'ride'),best=!bag.rideBest||t<bag.rideBest;if(best){bag.rideBest=t;keep()}
    end(`${m?m[1]+'!':'Finished.'} ${t.toFixed(1)} s${best?', your best':''}. ${paid(n,got)}. ${m?'Pavan bhai is crying happy tears.':'Pavan bhai took a nap while waiting.'}`,6)};
  const rideTick=dt=>{const g=G(),c=cur;if(g.room||g.match||me.mode!=='ride')return cancel('You got off the scooter. Ride cancelled.');
    if(hypot(me.x-c.px,me.y-c.py)>6)return cancel('You jumped somewhere else. Ride cancelled.');
    if(c.count>0){c.count-=dt;[me.x,me.y]=route[0];me.v=0}else c.t+=dt;c.px=me.x;c.py=me.y;
    const k=RINGS[c.i],r=route[k],here=[me.x,me.y];
    while(c.w<k&&(dist(here,route[c.w])<5||dist(here,route[c.w+1])<dist(route[c.w],route[c.w+1])-6))c.w++;
    if(dist(here,r)<4.2){c.i++;c.w=k+1;ctx.beep(660+c.i*40,0,.12,.2,'sine',990);if(c.i>=RINGS.length)return finishRide();say(`Ring ${c.i} of ${RINGS.length}. ${pick(PRAISE)}`,1.5)}
    rings.forEach((o,j)=>{const q=RINGS[c.i+j];o.visible=q!=null;if(q==null)return;const p=route[q],a=route[q-1];o.position.set(p[0],2.2,-p[1]);o.rotation.y=atan2(p[0]-a[0],-(p[1]-a[1]))});
    const to=route[c.w],fx=-sin(me.yaw),fy=cos(me.yaw);arrow.visible=true;arrow.position.set(me.x+fx*6,3.3,-(me.y+fy*6));arrow.rotation.y=atan2(to[0]-me.x,-(to[1]-me.y));
    put(big,c.count>0?String(ceil(c.count)):clock(c.t));put(words,c.count>0?'Get ready... W or the joystick to ride':`Ring ${c.i+1} of ${RINGS.length} · ${round(dist(here,route[RINGS[c.i]]))} m\n${c.t<=TIMES[2][0]?`${TIMES.find(q=>c.t<=q[0])[1]} time left: ${ceil(TIMES.find(q=>c.t<=q[0])[0]-c.t)} s`:'Too late for coins, finish for fun'}`)};

  // ---------- 2. lost ID cards
  const startCards=()=>{if(!begin({id:'cards',left:CARD_TIME,found:0,last:0,check:0,hint:'Look for a thin blue light.'}))return;const l=[];while(l.length<5){const p=pick(CARD_PLACES);if(dist(p,[me.x,me.y])>25&&l.every(q=>dist(p,q)>30))l.push(p)}cur.cards=l.map(p=>({p,got:false}));say('Find all five! Walk or ride close to a blue light.',4)};
  const offerCards=()=>ask({name:'Panic student',text:`I dropped five ID cards. Do not ask why I have five.\nYou have 4 minutes. ${REWARD.lostCard} coins each, ${REWARD.lostAll} extra for all five.${note('lostid')}`,options:[{t:'I will find them',go:startCards},{t:'Not my department'}]});
  const finishCards=()=>{const f=cur.found,n=f*REWARD.lostCard+(f===5?REWARD.lostAll:0),got=pay(n,`Lost ID cards: ${f} of 5`,'lostid');end(`${f===5?'All five cards! Student is crying.':`Time up. ${f} of 5 cards.`} ${paid(n,got)}.`,5)};
  const cardTick=(dt,now)=>{const c=cur,g=G();c.left-=dt;const here=[me.x,me.y];let near=1e9;
    c.cards.forEach((q,i)=>{if(!q.got){const d=dist(here,q.p);if(d<1.9&&me.mode!=='fly'&&!g.room&&!g.match){q.got=true;c.found++;ctx.beep(880,0,.14,.22,'sine',1320);if(c.found<5)say(`Card ${c.found} of 5! ${pick(['This one has a moustache drawn on it.','Photo from 2 haircuts ago.','Smells of samosa.','Still warm. Suspicious.','Found it near nothing. Classic.'])}`,2.5)}else near=min(near,d)}
      const show=!q.got&&!g.room&&dist(here,q.p)<55;dm.position.set(q.p[0],0,-q.p[1]);dm.rotation.set(0,0,0);dm.scale.setScalar(show?1:0);dm.updateMatrix();beam.setMatrixAt(i,dm.matrix);dm.position.y=.8+sin(now*3+i)*.12;dm.rotation.y=now*2+i;dm.updateMatrix();card.setMatrixAt(i,dm.matrix)});
    beam.visible=card.visible=true;beam.instanceMatrix.needsUpdate=card.instanceMatrix.needsUpdate=true;
    if(c.found>=5||c.left<=0)return finishCards();
    if((c.check-=dt)<=0){c.check=.8;const was=c.last;c.last=near;if(g.room)c.hint='No cards indoors. Go outside.';else if(near<8)c.hint='🔥 Very hot! It is right here.';else if(!was||abs(near-was)<.4)c.hint=near<25?'Warm area.':'Cold area.';else c.hint=near<was?'🔥 Warmer...':'❄️ Colder!'}
    put(big,clock(ceil(c.left)));put(words,`ID cards: ${c.found} of 5\n${c.hint}`)};

  // ---------- 4. photo walk
  const centre=q=>{const b=LIST.find(b=>b.id===q.id);return q.p||[b.p.reduce((s,p)=>s+p[0],0)/b.p.length,b.p.reduce((s,p)=>s+p[1],0)/b.p.length]};
  // null = a good photo, else what is wrong
  const judge=(q,x,y,yaw,pitch)=>{const c=centre(q),b=q.id&&LIST.find(b=>b.id===q.id),d=b?min(...b.p.map((a,i)=>seg(x,y,a,b.p[(i+1)%b.p.length]))):hypot(c[0]-x,c[1]-y);
    if(b&&inside(x,y,b.p))return'You are under it! Step out.';if(d<q.near)return'Too close. Step back, it does not fit.';if(d>q.far)return'Too far. It looks like a dot. Go closer.';
    const a=atan2(-(c[0]-x),c[1]-y)-yaw;if(abs(atan2(sin(a),cos(a)))>.4)return'Turn: keep it in the middle of the view.';if(pitch<-.25)return'Lift the camera, that is the floor.';
    const l=hypot(c[0]-x,c[1]-y);for(let t=1;t<l-1;t+=1){const px=x+(c[0]-x)*t/l,py=y+(c[1]-y)*t/l;if(b&&inside(px,py,b.p))break;if(LIST.some(o=>o!==b&&!o.base&&inside(px,py,o.p)))return'Another building is in the way.'}return null};
  const startPhoto=()=>{if(!begin({id:'photo',i:0,shoot:true}))return;const l=[...PHOTOS];cur.list=Array.from({length:3},()=>l.splice(random()*l.length|0,1)[0]);say('Stand in the right place, then press Take photo (or F).',4)};
  const offerPhoto=()=>ask({name:'Magazine editor',text:`Three photos for the college magazine. No selfies, no fingers on the lens.\n${REWARD.photo} coins each, paid when all three are done.${note('photo')}`,options:[{t:'Give me the camera',go:startPhoto},{t:'Not now'}]});
  const snap=()=>{const c=cur;if(c?.id!=='photo')return;const g=G();if(g.room||me.mode==='fly')return say(g.room?'Go outside for this photo.':'No drone photos, the editor wants it from the ground.',3);
    const wrong=judge(c.list[c.i],me.x,me.y,me.yaw,me.pitch);if(wrong)return say(wrong,3);
    const f=el('div',{id:'flash'});doc.body.append(f);setTimeout(()=>f.remove(),600);ctx.beep(1400,0,.05,.25,'square',300);c.i++;
    if(c.i<3)return say(pick(['Click! Front page material.','Click! Very artistic. Slightly blurry. Perfect.','Click! The editor wiped one happy tear.']),3);
    const n=3*REWARD.photo,got=pay(n,'Photo walk for the magazine','photo');end(`Three photos done. You are a paparazzi now. ${paid(n,got)}.`,5)};
  shot.onclick=()=>{snap();ctx.cv.focus()};
  const photoTick=()=>{const q=cur.list[cur.i];put(big,`📷 ${cur.i+1}/3`);put(words,`Stand where you can see ${q.t}.`)};

  // ---------- 3. penalty shootout at the Architecture side goal (football.js). The match waits while you shoot
  const offerText=()=>`Penalty: ${REWARD.penaltyGoal} a goal, ${REWARD.penaltyAll} extra for 5 of 5`;
  let pen=null;
  const penalty=(()=>{const fr=frame(ctx.FIELD);let f=null;const HL=29.5,SPOT=HL-7.5,H=.05,at=(x,y)=>fr.to(x,y),P=(x,y,z,o=new THREE.Vector3())=>{const[X,Y]=at(x,y);return o.set(X,H+z,-Y)};
    let ball=null;const makeBall=()=>{if(ball)return;f=fmod();ball=f.live.children.find(o=>o.geometry?.type==='SphereGeometry')?.clone()||new THREE.Mesh(new THREE.SphereGeometry(.11,20,14),mat('#eeeeea'));ball.visible=false;scene.add(ball)};
    const keeper=new Squad(ctx.PP,[{k:0,x:0,y:0,h:0,f:fr.a+PI,clip:'crouch',clip2:'idle',mix:.55,shirt:'#d7e32f',shorts:'#17181b',tone:.55,s:1.02}]),pivot=new THREE.Group();pivot.add(keeper.g);pivot.visible=false;scene.add(pivot);
    const mark=new THREE.Mesh(new THREE.RingGeometry(.14,.22,24),glow('#ffd400'));mark.visible=false;mark.rotation.y=atan2(-cos(fr.a),sin(fr.a));scene.add(mark);
    const fwd=new THREE.Vector3(cos(fr.a+PI),0,-sin(fr.a+PI)),cam=ctx.cam,look=new THREE.Vector3();
    let s=null,ui=null,oldUpdate=null,oldFov=0;
    const keeperAt=(y,z,lean)=>{P(HL-.35,y,z,pivot.position);pivot.quaternion.setFromAxisAngle(fwd,lean)};
    const ready=()=>{s.ph='aim';s.t=0;keeperAt(0,0,0);P(SPOT,0,.11,ball.position);ui.go.disabled=false;draw()};
    const draw=()=>{const aim=s.ph==='aim';ui.bar.style.background=aim?'linear-gradient(90deg,#dc2626 0 11%,#16a34a 11% 89%,#dc2626 89%)':'linear-gradient(90deg,#facc15 0 40%,#16a34a 40% 90%,#dc2626 90%)';
      ui.text.textContent=`Shot ${min(5,s.n+1)} of 5 · ${s.marks.join('')}${'·'.repeat(5-s.marks.length)}`;ui.tip.textContent=s.ph==='aim'?'1. Stop the line to AIM (red = outside the post)':s.ph==='power'?'2. Stop the line for POWER (red = over the bar)':s.say;ui.go.textContent=s.ph==='over'?'Again? Press Stop playing':aim?'Aim here':s.ph==='power'?'SHOOT!':'...'};
    const shoot=(aim,power)=>{ // aim -1..1 (left to right as you see it), power 0..1
      const y=-aim*2.02,z=.15+power*power*2.35,post=abs(abs(y)-1.8)<.15&&z<2.25||abs(z-2.1)<.15&&abs(y)<1.95,out=!post&&abs(y)>1.8,over=!post&&z>2.1,T=7.5/(8+power*10);
      const r=random(),guess=r<.42?sign(y)||1:r<.72?-(sign(y)||1):0;
      let saved=!post&&!out&&!over&&(guess===0?abs(y)<.65&&z<1.9:guess===sign(y)&&abs(y)<(power>.55?1.65:1.75)&&z<(power>.55?1.45:1.9));
      if(!post&&!out&&!over&&power<.3&&random()<.8)saved=true;/* a soft roll: the keeper has time for tea */
      Object.assign(s,{ph:'fly',t:0,y,z,T,guess:saved&&power<.3?sign(y):guess,saved,post,goal:!saved&&!post&&!out&&!over,say:'',power});ui.go.disabled=true;ctx.beep(170,0,.1,.4,'sine',60);draw();return s};
    const press=()=>{if(!s)return;if(s.ph==='aim'){s.aim=s.v;s.ph='power';s.t=0;draw()}else if(s.ph==='power')shoot(s.aim,s.v)};
    // Space or Enter: taken when the key goes down, so that a quick tap is never lost
    const keys=e=>{if(!e.repeat&&(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter')&&!talking()&&!doc.querySelector('dialog[open]')&&e.target?.id!=='quit'){e.preventDefault();press()}};
    const settle=()=>{const good=s.goal;s.n++;s.marks.push(good?'⚽':'✖');s.goals+=good?1:0;s.say=good?pick(['GOAL! Even the canteen heard it.','GOAL! Keeper is updating his resume.','GOAL! Top class.']):s.post?'Off the post! DONG!':s.saved?pick(['Saved! Keeper ate his Maggi today.','Saved! Too sweet, that one.']):abs(s.y)>1.75?'Wide! The wall says thank you.':'Over the bar! That was a cricket six.';
      if(good)f.goals[1].hit({k:'b',x:.9,y:s.y,z:s.z,d:.35});ctx.beep(good?620:150,0,.25,.25,'triangle',good?1000:90);s.ph='wait';s.t=0;draw()};
    const finish=()=>{const g=s.goals,n=g*REWARD.penaltyGoal+(g===5?REWARD.penaltyAll:0),got=pay(n,`Penalty shootout: ${g} of 5`,'penalty');s.ph='over';s.say=`${g} of 5 goals. ${paid(n,got)}.`;draw();say(s.say,5)};
    const spot={x:at(SPOT-1,0)[0],y:at(SPOT-1,0)[1],r:3.5,label:'Penalty shootout',
      start(){const b=busy()||(fmod()?'':'The football ground did not load. Reload the page.');if(b){say(b,3);queueMicrotask(()=>G().endMatch());return}
        makeBall();s=pen={n:0,goals:0,marks:[],t:0,v:0,say:''};oldUpdate=f.update;for(const o of f.play)o.visible=false;addEventListener('keydown',keys,true);f.update=dt=>{for(const g of f.goals)g.update(dt)};
        const go=el('button',{type:'button',onclick:e=>{if(e.detail)press();/* the keys are read by keys() */}}),line=el('i'),bar=el('div',{className:'bar'},line),text=el('div'),tip=el('div');ui={go,bar,line,text,tip,box:el('div',{id:'pen'},text,bar,tip,go)};ctx.ui.append(ui.box);
        ball.visible=pivot.visible=true;oldFov=cam.fov;ready();say(offerText()+note('penalty'),4)},
      update(dt){if(!s)return;s.t+=dt;const k=cam.aspect<1?1.7:1;P(SPOT-4.6*k,0,2.3*k,cam.position);P(HL,0,.7,look);cam.lookAt(look);
        {/* the ball on the spot must stay above the panel: move the picture up as far as that needs */const h=ctx.cv.clientHeight,w=ctx.cv.clientWidth;cam.clearViewOffset();cam.updateMatrixWorld();P(SPOT,0,.11,look).project(cam);const low=(1-look.y)*h/2-(ui.box.getBoundingClientRect().top-22);if(low>0)cam.setViewOffset(w,h,0,low,w,h)}
        if(s.ph==='aim'||s.ph==='power'){const u=(s.t*(s.ph==='aim'?.75:.95))%2,w=u<1?u:2-u;s.v=s.ph==='aim'?w*2-1:w;ui.line.style.left=(s.ph==='aim'?w:s.v)*100+'%';
          mark.visible=true;const a=s.ph==='aim'?s.v:s.aim,pw=s.ph==='power'?s.v:.6;P(HL,-a*2.02,.15+pw*pw*2.35,mark.position)}else mark.visible=false;
        if(s.ph==='fly'){const u=min(1,s.t/s.T),x=SPOT+(HL-SPOT-(s.saved?.45:0))*u;P(x,s.y*u,.11+(s.z-.11)*u+sin(PI*u)*.25,ball.position);ball.rotation.x-=dt*14;
          const d=max(0,min(1,(s.t-.08)/(s.T*.9))),to=s.saved?s.y*.62:s.guess*1.15;keeperAt(to*d,abs(s.guess)*d*.25,-s.guess*d*(s.z<.8?1.35:1.05));if(u>=1)settle()}
        else if(s.ph==='wait'){if(s.goal){const u=min(1,s.t*1.6);P(HL+.75*u,s.y,max(.11,s.z*(1-u*u)),ball.position)}else{const u=min(1,s.t*1.3);if(s.saved||s.post)P(HL-(s.saved?.45:0)-u*2.6,s.y*(1+u*.25),max(.11,s.z*(1-u)+sin(PI*u)*.5),ball.position);
          else if(abs(s.y)>1.95)P(HL+u*1.4,s.y*(1+u*.25),max(.11,s.z*(1-u*u)),ball.position);else{/* over the bar: it stays high until it is behind the net */const d=max(0,u-.55)/.45;P(HL+u*2.4,s.y,max(.11,(s.z+min(u,.55)*.6)*(1-d*d)),ball.position)}}if(s.t>1.6)s.n<5?ready():finish()}
        keeper.update(dt)},
      stop(){if(s?.ph==='fly'&&s.n===4)settle();if(s?.ph==='wait'&&s.n===5)finish();/* all five are taken: pay also when the player leaves early */if(s&&s.ph!=='over'&&s.marks.length)say('Shootout stopped. No coins.',3);s=pen=null;removeEventListener('keydown',keys,true);cam.clearViewOffset();for(const o of f?.play||[])o.visible=true;if(oldUpdate)f.update=oldUpdate;oldUpdate=null;if(ball)ball.visible=false;pivot.visible=mark.visible=false}};
    return{spot,shoot,press,fr,keeper,get s(){return s}}})();
  {const f=penalty&&penalty.fr;if(f){const p=f.to(29.5-9.5,4.2),q=board('',1.3,.62,{bg:'#fff6d8',ink:'#14532d',lines:['PENALTY SHOOTOUT','Stand on the spot']});q.position.set(p[0],1.2,-p[1]);q.rotation.y=atan2(-cos(f.a),sin(f.a));const t=q.clone();t.rotation.y+=PI;const m=new THREE.Mesh(post,mat('#4b5563'));m.position.set(p[0],.45,-p[1]);root.add(q,t,m);solids.push([[p[0]-.3,p[1]],[p[0]+.3,p[1]]])}}

  // ---------- the one button near a person, E key, F for the camera
  const OFFER={ride:offerRide,cards:offerCards,photo:offerPhoto};let act=null;
  const shut=()=>!doc.getElementById('start').hidden||me.x>600||me.mode==='fly'||G().room||hud.classList.contains('match')||touring()||racing();
  const press=()=>{if(act&&!talking()){const b=busy();b?say(b,3):OFFER[act.id]()}};
  btn.onclick=e=>{if(e.detail>1)return;press();ctx.cv.focus()};
  addEventListener('keydown',e=>{if(e.repeat||doc.querySelector('dialog[open]'))return;if(e.code==='KeyE'&&act&&!btn.hidden){e.stopImmediatePropagation();press()}else if(e.code==='KeyF'&&cur?.id==='photo'&&!talking()&&!G().match)snap()},true);
  // places on the big map (ui/map.js)
  ctx.tasking=()=>!!cur;
  addEventListener('fainted',()=>{if(cur?.id==='ride')end('')});/* energy.js says what happened */
  addEventListener('campus',e=>{if(e.detail==='photo-saved'&&cur?.id==='photo')snap()});/* a picture saved in photo mode (P) counts too */
  ctx.marks=[...WHO.map(w=>({id:'task-'+w.id,name:`${w.name}: ${w.words[0].toLowerCase()}`,color:w.color,d:'M12 4v10M12 18v2',x:w.at[0],y:w.at[1]})),...(penalty?[{id:'task-pen',name:'Penalty shootout',color:'#14532d',d:'M5 19V7h14v12M12 14a2 2 0 1 0 0 .1',x:penalty.spot.x,y:penalty.spot.y}]:[])]
    .map(q=>({...q,text:q.name,go(){const g=G();g.mode('walk');g.mode('walk');g.leave();[me.x,me.y]=free(q.x,q.y-2.2,.8)}}));
  return{always:true,c:[0,0],play:penalty?[penalty.spot]:[],update(dt,now){
      const out=me.x<600&&!G().room;root.visible=out;if(out&&WHO.some(w=>hypot(me.x-w.at[0],me.y-w.at[1])<70))people.update(dt);
      act=null;if(!shut()&&!talking())act=WHO.find(w=>hypot(me.x-w.at[0],me.y-w.at[1])<3.4)||null;
      btn.hidden=!act||!!cur;if(!btn.hidden){put(btn,`Talk to ${act.name}${matchMedia('(pointer:fine)').matches?' (E)':''}`)}
      if(!cur)for(const w of WHO)if(out&&!shut()&&hypot(me.x-w.at[0],me.y-w.at[1])<11)bubble(()=>[w.at[0],w.at[1],2.1],w.hail,1,'hail-'+w.id);
      if(cur){if(racing()||touring())return cancel('One thing at a time. Task cancelled.');({ride:rideTick,cards:cardTick,photo:photoTick})[cur.id](dt,now)}},
    test:{judge,snap,shoot:(a,p)=>penalty.shoot(a,p),penalty,startRide,startCards,startPhoto,offer:OFFER,cancel,end,WHO,free,state:()=>cur,pen:()=>pen}}}
