// Small jokes on places and people that are already in the game: only talking boxes, bubbles and tiny scripts.
// Map metres: x = east, y = north. THE WORDS are in the lists below, change them freely.
import {ask,bubble,talking} from './talk.js';
import {el} from '../ui/store.js';
import {PC} from '../sports/ground_cricket.js';
// ---------- words ----------
const FIVE={wait:'5 minutes, bhaiya',again:'Fresh 5 minutes, sir.',done:'Your food is here. It was worth 10 minutes.',skip:'Skip the wait'};
const SHH='SHHHHH!';
const VIVA=[['What is the unit of force?',['Newton','Joule','I forgot']],['What does Ohm law say?',['V = IR','Current is shy','Ask my partner']],['Why is the sky blue?',['Scattering','Paint','Out of syllabus']]];
const VIVA_END='Correct. But not the answer I wanted.',VIVA_RUN='Run away';
const LIFT='Beep beep. Overload. Please remove your backlogs.';
const MOM={name:'Mom is calling',text:'Did you eat?',answers:['Yes, I ate','Not yet','I am eating right now'],decline:'Cut the call',end:'You did not eat.'};
const CHIPS='Out of chips. Please take emotional support.';
const SPLIT=['Bro, GPay is not opening.','One tea. Five and five. Where is your five?','I will send it tonight. Which tonight, I will not say.'];
const SABZI={name:'Mystery sabzi',text:'Guess the dish at the counter.',answers:['Aloo','Aloo, but red','Aloo, but green'],end:'Correct. It was aloo. Yesterday also aloo.',no:'I brought tiffin'};
const TOPPER='I studied nothing, bro. Only 14 chapters. Twice.';
const SLEEPER='I am reading with my forehead.';
const CODER='It works! Nobody touch anything. Nobody breathe.';
const WINDOWS=['Window 1: Not here. Go to window 2.','Window 2: Not here. Go to window 3.','Window 3: Who sent you? Go to window 1.','Window 1: Lunch time.'];
const LEGDAY='Today is leg day. So I am leaving.';
const BORROW=['Bro, give your charger. Five minutes only.','Bro, that shirt. I have an interview. Some day.','Bro, scooter keys. Petrol? What is petrol?','Bro, one last thing...'];
const BORROW_YES=['OK, take it','No bro'],BORROW_SAY=['You are a real friend. I will return it in the next life.','Wow. After all I took from you.'];
const UMPIRE=['Out!','We have not started.','Out for arguing.'];
const UNCLE=['In my time this lake was uphill both ways.','Walk slowly. The fish are watching.'];
const REPORT={name:'Report card',end:'Overall: excellent student.'};
//LISTS
// ---------- end of the words ----------

export async function build(ctx){
  const{me,ROOMS,say,cam,cv}=ctx,tick=[],G=()=>window.__g,{hypot,sin,cos,min,random,round}=Math;
  const room=()=>G()?.room,touring=()=>!!document.querySelector('.touring'),quiet=()=>!talking()&&!G()?.match&&!touring()&&!document.getElementById('hud').classList.contains('chased')&&document.getElementById('start').hidden;
  const near=(p,r)=>hypot(me.x-p[0],me.y-p[1])<r,inRoom=id=>room()?.id===id,spot=(id,x,y)=>{const r=ROOMS.find(q=>q.id===id);return[r.c[0]+x,r.c[1]+y]},outside=()=>!room()&&me.x<600;
  const voice=(p,text,s=4,id=text,h=1.85)=>bubble(()=>[p[0],p[1],h],text,s,id);
  // the person of a room who is nearest to a place, so that the words sit on a head; the place itself when the room is empty
  const who=(id,p)=>{let best=p,d=1e9;for(const a of ROOMS.find(q=>q.id===id)?.people||[]){const e=hypot(a.x-p[0],a.y-p[1]);if(e<d){d=e;best=[a.x,a.y]}}return best};
  // sounds made in code, only when the game sound is on
  const made=new Set(),sound=(k,make,g=.9)=>{const f=ctx.sfx;if(!f)return;if(!made.has(k)){made.add(k);f.add(k,make)}f.play(k,{x:me.x,y:me.y,g,ref:9})},wave=(s,fn)=>sr=>{const a=new Float32Array(s*sr|0);for(let i=0;i<a.length;i++)a[i]=fn(i/sr);return a};
  // true once when you come to a place; again only after you have gone away
  const arrive=(where,fn)=>{let was=false;tick.push(()=>{const is=where();if(is&&!was&&quiet()){was=true;fn()}else if(!is)was=false})};
  // paid and counted already when ordered, so nothing can be lost: this is only the waiting
  let timer=null;addEventListener('ordered',e=>{if(e.detail.label!=='Food counter'||timer)return;
    const text=el('div',{}),skip=el('button',{type:'button'},FIVE.skip),card=el('div',{id:'fivemin',role:'status'},text,skip);card.style.cssText='position:fixed;left:50%;top:66px;transform:translateX(-50%);z-index:50;background:#f6f6f1;color:#16202e;border-radius:14px;padding:12px 18px;text-align:center;font:700 18px/1.5 Inter,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);pointer-events:auto';document.body.append(card);
    const steps=[...[5,4,3,2,1].map(n=>`${FIVE.wait}: ${n}`),`${FIVE.again} 5`,...[4,3,2,1].map(n=>`${FIVE.wait}: ${n}`)];let i=0;
    const end=()=>{clearInterval(timer);timer=null;card.remove();say(FIVE.done,4)};skip.onclick=end;text.textContent=steps[0];timer=setInterval(()=>{if(++i<steps.length)text.textContent=steps[i];else end()},700)});
  let shh=0;tick.push(dt=>{shh-=dt;const r=room();if(!r||r.id!=='lib'&&r.id!=='cs'||me.v<4.5||shh>0||!quiet())return;shh=6;
    voice(who(r.id,[me.x,me.y+4]),SHH,2.5,'shh');say(SHH,2);sound('shh',wave(1.3,t=>(random()*2-1)*.75*min(1,t*14)*min(1,(1.3-t)*3)),1);
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)cv.animate([0,-9,8,-6,5,-3,0].map(x=>({transform:`translate(${x}px,${x/2}px)`})),{duration:500})});
  let q=0;arrive(()=>inRoom('phy')&&near(spot('phy',0,2),4.5),()=>{const[text,answers]=VIVA[q++%VIVA.length];ask({name:'Viva!',text,options:[...answers.map(t=>({t,go(){ask({name:'Viva',text:VIVA_END})}})),{t:VIVA_RUN}]})});
  let was=null;tick.push(()=>{const id=room()?.id||null;if(id==='gym'&&was!=='gym'){say(LIFT,4.5);for(let k=0;k<3;k++)ctx.beep(880,k*.3,.18,.12,'square')}was=id});
  // only while walking outside, and not again for 10 minutes
  let walked=0,mom=0;tick.push(dt=>{mom-=dt;if(!outside()||me.mode!=='walk'||me.v<.5||!quiet())return;if((walked+=dt)<45||mom>0)return;mom=600;
    ask({name:MOM.name,text:MOM.text,options:[...MOM.answers.map(t=>({t,go(){ask({name:'Mom',text:MOM.end})}})),{t:MOM.decline}]})});
  // one time in three, never twice in a row; nothing is charged
  let out=false;addEventListener('ordering',e=>{if(e.detail.id!=='chips')return;if(!out&&random()<1/3){out=true;e.preventDefault();G().outOf=CHIPS;say(CHIPS,3)}else out=false});
  // two friends who are already sitting in the canteen, near the coffee kiosk
  let line=0,gap=0;tick.push(dt=>{gap-=dt;if(gap>0||!outside())return;const c=G().mods.find(m=>m.test?.ST);if(!c)return;const k=c.test.toMap(5,4),sat=c.test.ST.filter(a=>hypot(a.x-k[0],a.y-k[1])<9).sort((a,b)=>hypot(a.x-k[0],a.y-k[1])-hypot(b.x-k[0],b.y-k[1]));
    const p=sat.find(a=>near([a.x,a.y],7));if(!p)return;const two=[p,sat.find(a=>a!==p&&hypot(a.x-p.x,a.y-p.y)<2.5)||p];const a=two[line%2];voice([a.x,a.y],SPLIT[line++%SPLIT.length],3.5,'split',1.6);gap=4});
  arrive(()=>inRoom('mess')&&near(spot('mess',6,5.6),2),()=>ask({name:SABZI.name,text:SABZI.text,options:[...SABZI.answers.map(t=>({t,go(){ask({name:'Counter',text:SABZI.end})}})),{t:SABZI.no}]}));
  arrive(()=>inRoom('cs')&&near(who('cs',spot('cs',-7,-4.6)),3.5),()=>voice(who('cs',spot('cs',-7,-4.6)),TOPPER,5,'topper',1.6));
  const nap=()=>{const a=ROOMS.find(q=>q.id==='cs').people?.find(a=>a.lean>.5);return a?[a.x,a.y]:spot('cs',4,-.4)};
  arrive(()=>inRoom('cs')&&near(nap(),3),()=>voice(nap(),SLEEPER,5,'sleeper',1.5));
  arrive(()=>inRoom('clab')&&near(spot('clab',0,0),5),()=>voice(who('clab',spot('clab',0,.5)),CODER,6,'coder',1.6));
  let step=0;for(let k=0;k<3;k++)arrive(()=>inRoom('admin')&&near(spot('admin',-2.2+k*2.5,-.9),1.2),()=>{if(k!==step%3)return;const p=spot('admin',-2.2+k*2.5,.6);voice(p,WINDOWS[step],6,'window',1.9);step=(step+1)%WINDOWS.length});
  arrive(()=>inRoom('gym'),()=>voice(who('gym',spot('gym',0,-3)),LEGDAY,7,'legs'));
  // at the boys hostel door side; he asks for things, never for coins
  const m=ROOMS.find(q=>q.id==='mess'),BP=[m.out[0]+m.n[0]*3-m.n[1]*4,m.out[1]+m.n[1]*3+m.n[0]*4];let want=0;
  arrive(()=>outside()&&me.mode==='walk'&&near(BP,3),()=>ask({name:'Hostel friend',text:BORROW[min(want,3)],options:BORROW_YES.map((t,i)=>({t,go(){if(!i)want=(want+1)%4;voice(BP,BORROW_SAY[i],4,'borrow')}}))}));
  let ball=0,pause=0;tick.push(dt=>{pause-=dt;if(pause>0||!outside()||!near(PC,16))return;const i=ball++%4;if(i<3)voice([PC[0]+3,PC[1]-3],(i===1?'Batter: ':'Umpire: ')+UMPIRE[i],2.6,'umpire');pause=3});
  let talk=0,old=null,n=0;tick.push(dt=>{talk-=dt;if(talk>0||!outside())return;old||=G().squads.flatMap(s=>s.a).find(a=>a.shirt==='#e8e3d6');if(!old||!near([old.x,old.y],9))return;voice([old.x,old.y],UNCLE[n++%UNCLE.length],5,'uncle',1.6);talk=9});
  let last=null,hit=0;tick.push(dt=>{hit-=dt;const v=Math.abs(me.v),was=last;last=me.mode==='ride'?v:null;
    // fast before, much slower now, and something solid right in front
    if(was==null||was<6||v>was*.7||hit>0||!quiet()||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const s=Math.sign(me.v||1);
    if(![.6,1.1,1.6].some(d=>G().within(me.x-sin(me.yaw)*d*s,me.y+cos(me.yaw)*d*s,1.2)))return;hit=20;
    const fov=cam.fov,to=k=>{cam.fov=k;cam.updateProjectionMatrix()};[.75,.56,.4].forEach((k,i)=>setTimeout(()=>{to(fov*k);sound('dhoom'+i,wave(.45,t=>.8*sin(6.283*(90-15*i)*t*(1-t*.6))*Math.exp(-t*7)),1)},i*330));setTimeout(()=>to(fov),1600)});
  // real numbers of this visit
  const seen=new Set();let metres=0,samosas=0,bites=0,paid=0,got=0,px=me.x,py=me.y;
  addEventListener('money',({detail:d})=>{if(d.n>0)got+=d.n;else paid-=d.n;if(d.w==='Samosa')samosas++;if(/bite|bit /i.test(d.w))bites++});
  tick.push(()=>{const d=hypot(me.x-px,me.y-py);px=me.x;py=me.y;if(d<5&&me.mode==='walk'&&!touring())metres+=d;if(room())seen.add(room().id)});
  const card=()=>`Walked ${metres<1000?round(metres)+' m':(metres/1000).toFixed(1)+' km'}.\nSamosas ${samosas}.\nLectures 0.\nRooms visited ${seen.size}.\nDog bites ${bites}.\nCoins earned ${got}, spent ${paid}.\n${REPORT.end}`;
  addEventListener('report',()=>ask({name:REPORT.name,text:card()}));
//JOKES
  return{always:true,c:[0,0],test:{spot},update(dt){for(const f of tick)f(dt)}}}
