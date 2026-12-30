// Small jobs. Sports and canteen files can finish one by sending: dispatchEvent(new CustomEvent('campus',{detail:'coffee'}))
import {store,save,stamps} from './store.js';
import {earn,REWARD} from '../fun/money.js';
import {bag,keep} from '../fun/talk.js';
import {inside} from '../build.js';
import {BOUND} from '../campus.js';
import {onBank} from '../railway.js';
import {BENCHES} from '../places.js';
import {WAYS as TALAV} from '../talav_plan.js';
import {FIELD,GATES,centre} from '../campus.js';
import {spot,GOAL} from './map.js';
const gate=n=>{const g=GATES.find(q=>q[0]===n);return{x:g[1],y:g[2]}},near=(p,q,r)=>Math.hypot(p.x-q.x,p.y-q.y)<r,out=(G,id)=>{const r=G.ROOMS.find(q=>q.id===id);return r&&{x:r.out[0],y:r.out[1]}};
const shop=(G,label)=>G.spots?.find(s=>s.label===label),COFFEE={x:-.57,y:-22.41},FOOD={x:31.55,y:2.05},KABADDI={x:75,y:146},PITCH=centre(FIELD);
// Stamp places that are not buildings: [id, name, where to look, test]. Buildings are stamped by game.js.
const at=(x,y,r)=>G=>!G.room&&near(G.me,{x,y},r);
export const PLACES=[
['gate3','Gate 3','The gate with the strict guard',at(26,-199.5,14)],
['xerox','Xerox shop','Beside Gate 3',G=>{const p=G.ctx.shopAt?.(-.6,-1);return !!p&&!G.room&&near(G.me,{x:p[0],y:p[1]},6)}],
['canteen','Canteen','Under the Architecture college',at(FOOD.x,FOOD.y,14)],
['bank','Railway bank','Outside Gate 3, below the tracks',G=>!G.room&&!inside(G.me.x,G.me.y,BOUND)&&onBank(G.me.x,G.me.y,4)],
['talav','Ganesh Talav','The lake beyond Gate 4',G=>!G.room&&TALAV.some(w=>w[0].some(p=>near(G.me,{x:p[0],y:p[1]},6)))],
['benches','Academic benches','Under the white cover',G=>!G.room&&BENCHES.some(b=>near(G.me,{x:b.p[0],y:b.p[1]},3))],
['study','Study hall','Inside the New Computer Science building',G=>G.room?.id==='cs'],
['parking','Underground parking','Take a ramp down',G=>!G.room&&G.ctx.low?.(G.me.x,G.me.y)<-1],
['ground','Football ground','The green ground',at(PITCH[0],PITCH[1],14)],
['gym','Gym','Top floor of the boys hostel, by lift',G=>G.room?.id==='gym']];
const count=k=>(store.count||={})[k]||0;
// a job that needs something to happen n times: the campus event with that name
const times=(id,pay,t,how,ev,n=1)=>({id,pay,t,how:n>1?`${how} (${n} times)`:how,test:()=>count(ev)>=n});
export const QUESTS=[
{id:'coffee',pay:20,t:'Get coffee before class',how:'Walk to the coffee shop in the canteen, under Architecture, press the blue button and buy a coffee.',at:G=>shop(G,'Coffee shop')||COFFEE,test:(G,s)=>!shop(G,'Coffee shop')&&s.foot&&!G.room&&near(G.me,COFFEE,3.8)},
{id:'food',pay:20,t:'Grab a meal at the canteen',how:'Walk to the food counter inside the canteen, press the blue button and buy a meal or snack.',at:G=>shop(G,'Food counter')||FOOD,test:(G,s)=>!shop(G,'Food counter')&&s.foot&&!G.room&&near(G.me,FOOD,3.2)},
{id:'book',pay:25,t:'Return a book',how:'Go inside the library and stand at the yellow counter.',at:G=>out(G,'lib'),test:G=>G.room?.id==='lib'&&near(G.me,{x:G.room.c[0]-10,y:G.room.c[1]-8.5},2.6)},
{id:'badminton-point',pay:30,t:'Win a badminton point',how:'Play on a free court in the sports complex.',at:G=>out(G,'sport'),ready:G=>G.mods.some(m=>m.room==='sport'),wait:'Opens when the badminton hall is ready.'},
{id:'football-goal',pay:30,t:'Watch the football',how:'Stand by the green ground for one minute, or until a goal is scored.',at:()=>({x:PITCH[0],y:PITCH[1]}),test:(G,s)=>{s.watch=!G.room&&G.me.mode!=='fly'&&document.getElementById('bell')?.textContent!=='Stop race'&&near(G.me,{x:PITCH[0],y:PITCH[1]},36)?(s.watch||0)+.2:0;return s.watch>=60}},
{id:'kabaddi',pay:20,t:'Find the kabaddi ground',how:'It is on the red soil behind the boys hostel, away from Gate 4.',at:()=>KABADDI,test:(G,s)=>s.foot&&!G.room&&near(G.me,KABADDI,14)},
{id:'five',pay:25,t:'Collect 5 stamps',how:'Walk close to 5 different buildings.',at:(G)=>{const got=stamps(),m=spot(G);return GOAL.filter(b=>!got[b.id]).map(b=>{const c=b.p.reduce((a,q)=>[a[0]+q[0]/b.p.length,a[1]+q[1]/b.p.length],[0,0]);return{x:c[0],y:c[1],d:Math.hypot(c[0]-m.x,c[1]-m.y)}}).sort((a,b)=>a.d-b.d)[0]},test:()=>Object.keys(stamps()).length>=5},
{id:'bell',pay:40,t:'Beat the bell',how:'Press Race the bell and reach the Academic Building in time.',test:(G,s)=>s.won},
{id:'ride',pay:35,t:'Scooter from Gate 4 to Gate 2',how:'Take the scooter to Gate 4, then ride to Gate 2 without getting off.',at:(G,s)=>gate(s.ride?'Gate 2':'Gate 4'),test:(G,s)=>{if(G.me.mode!=='ride'){s.ride=false;return}if(near(G.me,gate('Gate 4'),14))s.ride=true;return s.ride&&near(G.me,gate('Gate 2'),14)}},
{id:'sky',pay:25,t:'See the campus from the sky',how:'Take the drone above 120 metres.',test:G=>G.me.mode==='fly'&&G.me.h>120},
{id:'rain',pay:30,t:'Walk 50 metres in the rain',how:'Choose Rain in Settings, then walk outside.',test:(G,s)=>{if(G.ctx.time()===3&&s.foot&&!G.room&&s.step<4)s.wet=(s.wet||0)+s.step;return s.wet>=50}},
{id:'photo',pay:20,t:'Take a campus photo',how:'Press P, choose the time and zoom, and save the picture.',test:(G,s)=>s.photo},
times('thali',25,'Eat the mess thali','Lunch time in the boys hostel mess. Take a plate and serve yourself.','thali'),
times('chai',20,'Evening chai','In the evening, buy a chai inside the boys hostel mess.','chai'),
times('maggi',20,'Two minute Maggi','Buy a plate of Maggi.','maggi'),
times('clean',20,'Clean campus','Pick up rubbish and put it in a dustbin.','clean'),
times('clean5',40,'Swachh champion','Put rubbish in a dustbin','clean',5),
times('dogrun',40,'Escape the dogs','Ride past a campus dog and get away.','dogrun'),
times('dogbite',20,'Meet a dog the hard way','Let a campus dog catch you. It costs a few coins too.','dogbite'),
times('vlogger',20,'Say hi to the vlogger','Find the vlogger at the boys hostel and answer.','vlogger'),
times('scold',20,'Get a free lecture','Walk near the teacher by the Academic Building.','scold'),
times('delivery',30,'First delivery','Do one delivery job.','delivery'),
times('delivery3',50,'Delivery expert','Do delivery jobs','delivery',3),
{id:'idcard',pay:20,t:'Get an ID card',how:'Buy one at the Xerox shop beside Gate 3.',test:()=>bag.id},
{id:'gate3',pay:25,t:'Pass the Gate 3 guard',how:'Show your ID card at Gate 3.',test:()=>bag.got.gate3},
times('road',25,'Coin hunter','Pick up coins on the road','road',20),
{id:'attend',pay:30,t:'Attendance 80%',how:'Sit in a study hall or on the benches until attendance is 80%.',test:()=>bag.att>=80},
{id:'places',pay:50,t:'Know the campus',how:'Collect 20 stamps.',test:()=>Object.keys(stamps()).length>=20}];
export const state={foot:false,step:0};let last=null;
export const target=G=>{const q=QUESTS.find(q=>q.id===store.track);return q&&!store.quests[q.id]&&(!q.ready||q.ready(G))&&q.at?.(G,state)||null};
export const tracked=()=>{const q=QUESTS.find(q=>q.id===store.track);return q&&!store.quests[q.id]?q:null};
export function start(G,onDone){const reward=q=>earn(q.pay,`Job: ${q.t}`,{once:'job-'+q.id});
  const done=q=>{if(!q||store.quests[q.id])return;store.quests[q.id]=1;reward(q);if(store.track===q.id)store.track=(QUESTS.find(z=>!store.quests[z.id]&&(!z.ready||z.ready(G)))||{}).id||'';save();const n=Object.keys(store.quests).length;G.ctx.say(n===QUESTS.length?`All ${QUESTS.length} jobs done. Well played!`:`Job done: ${q.t}. +${q.pay} coins`,3);[660,880,1320].forEach((f,i)=>G.ctx.beep(f,i*.1,.25,.12,'triangle'));onDone(q)};
  for(const q of QUESTS)if(store.quests[q.id])reward(q);// jobs finished before jobs paid coins
  addEventListener('campus',e=>{const k=e.detail?.type||e.detail;(store.count||={})[k]=count(k)+1;save();if(k==='match-won')earn(REWARD.win,'Won a match',{key:'win',max:3});done(QUESTS.find(q=>q.id===k))});
  addEventListener('money',e=>{if(e.detail.w==='Coin on the road'){(store.count||={}).road=count('road')+1;save()}});
  // every stamp pays once, also the ones collected earlier; places that are not buildings are stamped here
  const collect=()=>{const got=stamps();for(const[id,name,,test]of PLACES)if(!got[id]&&G.me.mode!=='fly'&&test(G)){(store.places||={})[id]=1;got[id]=1;save();G.ctx.say('Stamp collected: '+name,3)}
    for(const id in got){const n=PLACES.find(p=>p[0]===id)?.[1]||G.LIST.find(b=>b.id===id)?.name;if(n)earn(REWARD.stamp,'Stamp: '+n,{once:'stamp-'+id})}
    G.ctx.got=PLACES.filter(p=>got[p[0]]).length;G.ctx.more=PLACES.length};
  // energy: walking uses it up slowly, riding half as fast
  let used=0,low=bag.energy<20;const energy=()=>{if(G.me.mode!=='fly'&&state.step>.1&&state.step<8)used+=.2/(G.me.mode==='ride'?24:12);if(used>=1){used-=1;bag.energy=Math.max(0,bag.energy-1);keep()}
    if(bag.energy<20&&!low)G.ctx.say('Low energy, you walk slower. A chai or a Maggi will help.',4);low=bag.energy<20};
  // game.js shows this line when the race is won
  new MutationObserver(()=>{if(/^You made it/.test(document.getElementById('msg').textContent)){state.won=true;earn(REWARD.bell,'Race the bell',{key:'bell',max:3})}}).observe(document.getElementById('msg'),{childList:true,characterData:true,subtree:true});
  const busy=()=>!document.getElementById('start').hidden||G.match||/^Stop/.test(document.getElementById('tour').textContent);
  return setInterval(()=>{if(busy()){last=null;return}state.foot=G.me.mode==='walk';state.step=last?Math.hypot(G.me.x-last[0],G.me.y-last[1]):0;last=[G.me.x,G.me.y];energy();collect();for(const q of QUESTS)if(!store.quests[q.id]&&q.test?.(G,state))done(q)},200)}
