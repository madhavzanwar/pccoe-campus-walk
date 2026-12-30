// Small jobs. Sports and canteen files can finish one by sending: dispatchEvent(new CustomEvent('campus',{detail:'coffee'}))
import {store,save,stamps} from './store.js';
import {FIELD,GATES,centre} from '../campus.js';
import {spot,GOAL} from './map.js';
const gate=n=>{const g=GATES.find(q=>q[0]===n);return{x:g[1],y:g[2]}},near=(p,q,r)=>Math.hypot(p.x-q.x,p.y-q.y)<r,out=(G,id)=>{const r=G.ROOMS.find(q=>q.id===id);return r&&{x:r.out[0],y:r.out[1]}};
const shop=(G,label)=>G.spots?.find(s=>s.label===label),COFFEE={x:-.57,y:-22.41},FOOD={x:31.55,y:2.05},KABADDI={x:75,y:146},PITCH=centre(FIELD);
export const QUESTS=[
{id:'coffee',t:'Get coffee before class',how:'Walk to the coffee shop in the canteen, under Architecture, press the blue button and buy a coffee.',at:G=>shop(G,'Coffee shop')||COFFEE,test:(G,s)=>!shop(G,'Coffee shop')&&s.foot&&!G.room&&near(G.me,COFFEE,3.8)},
{id:'food',t:'Grab a meal at the canteen',how:'Walk to the food counter inside the canteen, press the blue button and buy a meal or snack.',at:G=>shop(G,'Food counter')||FOOD,test:(G,s)=>!shop(G,'Food counter')&&s.foot&&!G.room&&near(G.me,FOOD,3.2)},
{id:'book',t:'Return a book',how:'Go inside the library and stand at the yellow counter.',at:G=>out(G,'lib'),test:G=>G.room?.id==='lib'&&near(G.me,{x:G.room.c[0]-10,y:G.room.c[1]-8.5},2.6)},
{id:'badminton-point',t:'Win a badminton point',how:'Play on a free court in the sports complex.',at:G=>out(G,'sport'),ready:G=>G.mods.some(m=>m.room==='sport'),wait:'Opens when the badminton hall is ready.'},
{id:'football-goal',t:'Watch the football',how:'Stand by the green ground for one minute, or until a goal is scored.',at:()=>({x:PITCH[0],y:PITCH[1]}),test:(G,s)=>{s.watch=!G.room&&G.me.mode!=='fly'&&near(G.me,{x:PITCH[0],y:PITCH[1]},36)?(s.watch||0)+.2:0;return s.watch>=60}},
{id:'kabaddi',t:'Find the kabaddi ground',how:'It is on the red soil behind the boys hostel, away from Gate 4.',at:()=>KABADDI,test:(G,s)=>s.foot&&!G.room&&near(G.me,KABADDI,14)},
{id:'five',t:'Collect 5 stamps',how:'Walk close to 5 different buildings.',at:(G)=>{const got=stamps(),m=spot(G);return GOAL.filter(b=>!got[b.id]).map(b=>{const c=b.p.reduce((a,q)=>[a[0]+q[0]/b.p.length,a[1]+q[1]/b.p.length],[0,0]);return{x:c[0],y:c[1],d:Math.hypot(c[0]-m.x,c[1]-m.y)}}).sort((a,b)=>a.d-b.d)[0]},test:()=>Object.keys(stamps()).length>=5},
{id:'bell',t:'Beat the bell',how:'Press Race the bell and reach the Academic Building in time.',test:(G,s)=>s.won},
{id:'ride',t:'Scooter from Gate 4 to Gate 2',how:'Take the scooter to Gate 4, then ride to Gate 2 without getting off.',at:(G,s)=>gate(s.ride?'Gate 2':'Gate 4'),test:(G,s)=>{if(G.me.mode!=='ride'){s.ride=false;return}if(near(G.me,gate('Gate 4'),14))s.ride=true;return s.ride&&near(G.me,gate('Gate 2'),14)}},
{id:'sky',t:'See the campus from the sky',how:'Take the drone above 120 metres.',test:G=>G.me.mode==='fly'&&G.me.h>120},
{id:'rain',t:'Walk 50 metres in the rain',how:'Choose Rain in Settings, then walk outside.',test:(G,s)=>{if(G.ctx.time()===3&&s.foot&&!G.room&&s.step<4)s.wet=(s.wet||0)+s.step;return s.wet>=50}},
{id:'photo',t:'Take a campus photo',how:'Press P, choose the time and zoom, and save the picture.',test:(G,s)=>s.photo}];
export const state={foot:false,step:0};let last=null;
export const target=G=>{const q=QUESTS.find(q=>q.id===store.track);return q&&!store.quests[q.id]&&(!q.ready||q.ready(G))&&q.at?.(G,state)||null};
export const tracked=()=>{const q=QUESTS.find(q=>q.id===store.track);return q&&!store.quests[q.id]?q:null};
export function start(G,onDone){const done=q=>{if(!q||store.quests[q.id])return;store.quests[q.id]=1;if(store.track===q.id)store.track=(QUESTS.find(z=>!store.quests[z.id]&&(!z.ready||z.ready(G)))||{}).id||'';save();const n=Object.keys(store.quests).length;G.ctx.say(n===QUESTS.length?`All ${QUESTS.length} jobs done. Well played!`:`Job done: ${q.t}`,3);[660,880,1320].forEach((f,i)=>G.ctx.beep(f,i*.1,.25,.12,'triangle'));onDone(q)};
  addEventListener('campus',e=>done(QUESTS.find(q=>q.id===(e.detail?.type||e.detail))));
  // game.js shows this line when the race is won
  new MutationObserver(()=>{if(/^You made it/.test(document.getElementById('msg').textContent))state.won=true}).observe(document.getElementById('msg'),{childList:true,characterData:true,subtree:true});
  const busy=()=>!document.getElementById('start').hidden||G.match||/^Stop/.test(document.getElementById('tour').textContent);
  return setInterval(()=>{if(busy()){last=null;return}state.foot=G.me.mode==='walk';state.step=last?Math.hypot(G.me.x-last[0],G.me.y-last[1]):0;last=[G.me.x,G.me.y];for(const q of QUESTS)if(!store.quests[q.id]&&q.test?.(G,state))done(q)},200)}
