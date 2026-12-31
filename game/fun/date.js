// A date from the shop: a made-up partner who walks with you, and the night rule of Ganesh Talav
// (in the evening and at night the garden guard lets in only people who have a partner).
// bag.got.date: true = walks with you, 'off' = still yours, only not walking with you now.
import * as THREE from 'three';
import {ask,bubble,hush,talking,bag} from './talk.js';
import {PRICE} from './money.js';
import {store as S,el} from '../ui/store.js';
import {Person} from '../ui/person.js';
import {Squad} from '../athlete.js';
import {inPark,GATE,SIDE} from '../talav_plan.js';
const {hypot,sin,cos,atan2,min,max,abs,PI,random}=Math;
const girl=()=>S.look.k===5||S.look.k===6,has=()=>!!bag.got.date;
const after=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*min(1,k);
// ---------- the shop item. The words follow the character: a boy gets a girlfriend, a girl gets a boyfriend
export const DATE={k:'date',sw:'Walk with me',c:PRICE.date,
  get n(){return girl()?'❤️ Boyfriend':'❤️ Girlfriend'},
  get s(){return`Flowers, chocolates and one brave question. ${PRICE.date} coins.`},
  get y(){return girl()?'He said yes!':'She said yes!'},
  after:()=>scene_()};
let party=()=>{};
function scene_(){const g=girl(),who=g?'He':'She';
  ask({name:'Your brave moment',text:`You hold out the flowers and the chocolates.\n"Will you be my ${g?'boyfriend':'girlfriend'}?"\n\n${who} thinks... and thinks...`,options:[{t:'Please say something',go(){
    const yes=()=>party();ask({name:who,text:'"Yes! 😊 But only if you share your Maggi."',options:[{t:'Deal, half is yours ❤️',go:yes},{t:'Take the whole plate ❤️',go:yes}],esc:yes})}}]})}
// ---------- what the partner says now and then
// the same jokes for a girlfriend and a boyfriend, only the verb follows the person
const LINES=g=>['Tumhara attendance kitna hai?',g?'Bas 5 minute mein ready hota hoon.':'Bas 5 minute mein ready hoti hoon.','Maggi kab khila rahe ho?','You walk fast. Is the class that interesting?',
  'Ek photo lo na. Nahi, wapas lo.','Did you finish the assignment? Me neither.','Chai? Chai. Chai!','I was not waiting. I was only standing for 40 minutes.','I am not angry. I am just quiet. Loudly.','Kal pakka padhai karenge.','This walk counts as exercise, right?'];
// ---------- the guard
const LOOKS={gf:{k:6,shirt:null,shorts:null,tone:.45,bag:null},bf:{k:3,shirt:'#2f6b4f',shorts:'#23262d',tone:.55,bag:null},guard:{k:3,shirt:'#b59b6a',shorts:'#6e5f40',tone:.75,bag:null}};
const GATES=[{g:GATE,out:[106.6,215.6],man:[104.7,219.2]},{g:SIDE,out:[-12.9,189.4],man:[-14.9,191.2]}];
const ASK=()=>girl()?['बहन, तेरा तो बंदा भी नहीं है 😂 तुझे रात को क्यों जाना है?','Sis, you do not even have a boyfriend. Why do you want to go at night?']
  :['भाई, तेरी तो बंदी भी नहीं है 😂 तुझे रात को क्यों जाना है?','Bro, you do not even have a girlfriend. Why do you want to go at night?'];
const PASS='Achha, saath mein ho? Jao jao, enjoy karo 😄';

export async function build(ctx){const{scene,me,PP,solids}=ctx,G=()=>window.__g,$=i=>document.getElementById(i);
  // Hindi letters and emoji also where the first font does not have them
  document.head.append(el('style',{},`#talk>div,#talk button,#bubbles div,#wallet,#wallet button{font-family:Inter,system-ui,'Noto Sans Devanagari','Nirmala UI','Kohinoor Devanagari','Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}`));
  // a person of your own, not in the lists of the crowd: nobody bumps into the partner and you can never be blocked
  const person=(look,solid)=>{const n=Squad.all?.length,p=new Person(PP,look);if(!solid&&n!=null)Squad.all.splice(n);p.g.visible=false;scene.add(p.g);return p};
  // ---------- small hearts after the yes
  const HN=46,heart=new THREE.Shape();heart.moveTo(0,-1);heart.bezierCurveTo(-.2,-.7,-1.1,-.2,-1.1,.35);heart.bezierCurveTo(-1.1,1,-.2,1.1,0,.55);heart.bezierCurveTo(.2,1.1,1.1,1,1.1,.35);heart.bezierCurveTo(1.1,-.2,.2,-.7,0,-1);
  const hm=new THREE.InstancedMesh(new THREE.ShapeGeometry(heart,8).scale(.055,.055,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),HN),o=new THREE.Object3D(),col=new THREE.Color(),H=Array.from({length:HN},()=>[0,0,0,0,0,0,0]);
  for(let i=0;i<HN;i++)hm.setColorAt(i,col.set(['#ff2d55','#ff6f91','#e0115f','#ff9ebb'][i%4]));hm.frustumCulled=false;hm.visible=false;hm.name='hearts';scene.add(hm);
  let hT=0,hello=0;party=()=>{hT=3.4;hello=1.2;const fx=-sin(me.yaw),fy=cos(me.yaw);for(const b of H){const a=random()*6.283,r=random()*.9;b[0]=me.x+fx*1.6+cos(a)*r;b[1]=me.y+fy*1.6+sin(a)*r;b[2]=.5+random()*1.3;b[3]=cos(a)*.3;b[4]=sin(a)*.3;b[5]=.25+random()*.7;b[6]=random()*6}ctx.sfx?.play('coin ting',{g:.6,bus:'ui',j:0})};
  const hearts=dt=>{if(hT<=0)return;hT-=dt;hm.visible=hT>0;H.forEach((b,i)=>{b[0]+=b[3]*dt;b[1]+=b[4]*dt;b[2]+=b[5]*dt;o.position.set(b[0]+.05*sin(hT*5+b[6]),b[2],-b[1]);o.rotation.set(0,me.yaw,.25*sin(hT*3+b[6]));o.scale.setScalar(max(.001,min(1,hT,(3.4-hT)*4)));o.updateMatrix();hm.setMatrixAt(i,o.matrix)});hm.instanceMatrix.needsUpdate=true};

  // ---------- the partner: walks on the way you walked, a little to your side
  let P=null,kind='',near=[],nx=1e9,ny=0,nu=false;
  const under=()=>!!ctx.lv?.under;
  const gather=()=>{if(hypot(me.x-nx,me.y-ny)<3&&nu===under())return;nx=me.x;ny=me.y;nu=under();near=solids.filter(s=>{if(nu?!s.lv:s.lv===1)return false;const[a,b]=s;return min(a[0],b[0])<nx+14&&max(a[0],b[0])>nx-14&&min(a[1],b[1])<ny+14&&max(a[1],b[1])>ny-14})};
  const off=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
  const open=(x,y)=>!G().within(x,y,1.7)&&!near.some(s=>off(x,y,s[0],s[1])<.3);
  const line=(a,b,c,d)=>{const n=max(1,Math.ceil(hypot(c-a,d-b)/.3));for(let i=1;i<=n;i++)if(!open(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true};
  const W={x:0,y:0,bx:0,by:0,hd:0,side:1.25,v:0,k:0,on:false},trail=[];let px=me.x,py=me.y,pv=0,say=40+random()*40;
  // appear close to you: left first (the camera looks over your right shoulder), never through a wall
  const place=()=>{gather();const h=me.yaw+PI/2;for(const[a,d]of[[2.2,1.6],[PI/2,1.4],[PI,1.6],[-2.2,1.6],[-PI/2,1.4],[.7,1.7],[-.7,1.7],[PI,1],[PI/2,.95],[-PI/2,.95]]){const x=me.x+cos(h+a)*d,y=me.y+sin(h+a)*d;if(line(me.x,me.y,x,y)){Object.assign(W,{x,y,bx:x,by:y,hd:h,v:0,k:0,on:true});trail.length=0;return true}}return false};
  const gone=()=>{W.on=false;trail.length=0;if(P)P.g.visible=false;hush('date');hush('date-hi')};
  const want=()=>bag.got.date===true&&me.mode==='walk'&&me.x<600&&$('start').hidden&&!G().room&&!G().match&&!$('hud').classList.contains('touring');
  const follow=dt=>{
    const jump=hypot(me.x-px,me.y-py);if(dt>0)pv+=(min(jump/dt,12)-pv)*min(1,dt*8);px=me.x;py=me.y;
    if(!want()){if(W.on||P?.g.visible){/* in a room she or he waits at the door */if(G().room){P.g.visible=false;hush('date')}else gone()}return}
    const k=girl()?'bf':'gf';if(k!==kind){kind=k;if(P){P.set(LOOKS[k]);P.g.visible=false}else P=person(LOOKS[k]);W.on=false}
    if(W.on&&(jump>3||hypot(me.x-W.bx,me.y-W.by)>14))W.on=false;
    if(!W.on&&!place()){P.g.visible=false;return}
    gather();
    const last=trail[trail.length-1]||[W.bx,W.by];if(hypot(me.x-last[0],me.y-last[1])>.25)trail.push([me.x,me.y]);if(trail.length>80)trail.splice(0,trail.length-80);
    // cut corners and turns back where the straight way is free
    const d0=hypot(me.x-W.bx,me.y-W.by);if(d0<2&&line(W.bx,W.by,me.x,me.y))trail.length=0;else while(trail.length>1&&line(W.bx,W.by,trail[1][0],trail[1][1]))trail.shift();
    let long=0,ax=W.bx,ay=W.by;for(const q of trail){long+=hypot(q[0]-ax,q[1]-ay);ax=q[0];ay=q[1]}long+=hypot(me.x-ax,me.y-ay);
    const x0=W.x,y0=W.y;let step=max(0,min(long-1.3,min(11,pv*.9+(long-1.3)*2.5)*dt));
    while(step>1e-5){const q=trail[0]||[me.x,me.y],d=hypot(q[0]-W.bx,q[1]-W.by);if(d>1e-4)W.hd=after(W.hd,atan2(q[1]-W.by,q[0]-W.bx),dt*5);if(d<=step){W.bx=q[0];W.by=q[1];step-=d;if(!trail.shift())break}else{W.bx+=(q[0]-W.bx)/d*step;W.by+=(q[1]-W.by)/d*step;step=0}}
    // beside you where there is room, else behind
    let tx=W.bx,ty=W.by;for(const s of[1.25,-1.25,.65]){const x=W.bx-sin(W.hd)*s,y=W.by+cos(W.hd)*s;if(hypot(x-me.x,y-me.y)>1&&line(W.bx,W.by,x,y)){tx=x;ty=y;break}}
    // seen from behind: she or he walks right next to you, never between the camera and you (the camera is behind your right shoulder)
    if($('view').getAttribute('aria-pressed')==='true'){const rx=cos(me.yaw),ry=sin(me.yaw),c=(W.x-me.x)*rx+(W.y-me.y)*ry>.5?1.35:-1.3;
      for(const s of[c,-c,c*.75]){const x=me.x+rx*s-ry*.25,y=me.y+ry*s+rx*.25;if(line(me.x,me.y,x,y)){tx=x;ty=y;break}}}
    const moving=pv>.3,d=hypot(tx-W.x,ty-W.y);
    if(d>(moving||W.v>.2?.05:.6)){const s=min(d,min(12,pv+d*3)*dt),x=W.x+(tx-W.x)/d*s,y=W.y+(ty-W.y)/d*s;if(open(x,y)){W.x=x;W.y=y}else{const e=hypot(W.bx-W.x,W.by-W.y),t=min(e,(pv+2)*dt);if(e>1e-4){W.x+=(W.bx-W.x)/e*t;W.y+=(W.by-W.y)/e*t}}}
    // never inside you: step aside
    let dm=hypot(W.x-me.x,W.y-me.y);if(dm<.95){const a0=atan2(W.y-me.y,W.x-me.x);for(const a of[0,.8,-.8,1.6,-1.6,2.4,-2.4,PI]){const x=me.x+cos(a0+a)*.98,y=me.y+sin(a0+a)*.98;if(!open(x,y))continue;const e=hypot(x-W.x,y-W.y),t=min(e,5*dt);if(e>1e-4){W.x+=(x-W.x)/e*t;W.y+=(y-W.y)/e*t}break}dm=hypot(W.x-me.x,W.y-me.y)}
    const mx=W.x-x0,my=W.y-y0,v=dt>0?hypot(mx,my)/dt:0;W.v+=(v-W.v)*min(1,dt*9);
    const a=P.a;a.x=W.x;a.y=W.y;a.h=.05+(ctx.low?.(W.x,W.y)||0)+(ctx.floor?.(W.x,W.y)||0);
    const face=W.v>.35?(v>.1?atan2(my,mx):a.f):atan2(me.y-W.y,me.x-W.x);a.f=after(a.f,face,dt*(W.v>.35?10:2.5));
    W.k+=(min(1,W.v/1.1)-W.k)*min(1,dt*9);const gait=W.v>4.2?'fast':W.v>2?'jog':'walk';a.clip='idle';a.clip2=gait;a.mix=W.k;a.rate=W.v>.3?W.v/{fast:5.84,jog:2.41,walk:1.01}[gait]:1;
    if(!P.g.visible){a.f=face}P.g.visible=dm>.45;const c=ctx.cam.position;if(hypot(c.x-W.x,-c.z-W.y)<90)P.update(dt);
    // a funny line every minute or two, never over other talk
    const top=()=>[W.x,W.y,a.h+1.95];
    if(hello>0&&!talking()&&(hello-=dt)<=0)bubble(top,'Chalo, ghoomne chalte hain! ❤️',4.5,'date-hi');
    if((say-=dt)<=0){const busy=talking()||[...document.querySelectorAll('#bubbles div')].some(e=>e.style.display!=='none');if(busy)say=8;else{const l=LINES(girl());bubble(top,l[random()*l.length|0],4.5,'date');say=60+random()*60}}};

  // ---------- Ganesh Talav at night
  const closed=()=>{const t=ctx.time();return(t===1||t===2)&&!has()};
  let ok=false,lx=me.x,ly=me.y,asked=-99,told=-99,clock=0;
  // true while this place is shut for you: the lake pass guard then stays quiet, one question at a time
  ctx.shut=(x,y)=>!ok&&closed()&&inPark(x,y);
  const gateNear=(x,y)=>GATES.reduce((a,b)=>hypot(a.g[0]-x,a.g[1]-y)<hypot(b.g[0]-x,b.g[1]-y)?a:b);
  const stopYou=()=>{if(!talking()&&clock-asked>8){asked=told=clock;const[hi,en]=ASK();ask({name:'Garden guard',text:hi+'\n\n'+en,options:[{t:'Open the shop',go(){dispatchEvent(new CustomEvent('openshop',{detail:'date'}))}},{t:'Okay, I will come in the day'}]})}
    else if(!talking()&&clock-told>4){told=clock;ctx.say('The garden is only for couples in the evening. Come in the day.',3)}};
  // true = you were stopped and put back outside
  const check=()=>{if(me.mode==='fly'||me.x>600){ok=false;lx=1e9;return false}
    if(!inPark(me.x,me.y)){ok=false;lx=me.x;ly=me.y;return false}
    if(ok)return false;
    if(!closed()){ok=true;return false}
    const near_=hypot(me.x-lx,me.y-ly)<4&&!inPark(lx,ly);
    if(near_){me.x=lx;me.y=ly}else{/* from the drone or from far away: to the nearest gate, looking at it */const q=gateNear(me.x,me.y);[me.x,me.y]=q.out;me.yaw=atan2(-(q.g[0]-me.x),q.g[1]-me.y);lx=me.x;ly=me.y}
    me.v=0;stopYou();return true};
  let wasOut=true;
  const night=()=>{const t=ctx.time(),out=!inPark(me.x,me.y);const stopped=check();
    // with a partner the guard waves you in
    if(!out&&wasOut&&ok&&(t===1||t===2)&&bag.got.date===true/* walking with you */&&me.mode!=='fly'){const q=gateNear(me.x,me.y);if(hypot(q.g[0]-me.x,q.g[1]-me.y)<12)bubble(()=>[q.man[0],q.man[1],2.1],PASS,5,'guard')}
    wasOut=out;return stopped};
  const before=ctx.stop;ctx.stop=(x,y)=>{const a=before?.(x,y),b=night();return a||b};
  // the guard stands at the gate in the evening and at night (the gate nearer to you)
  let man=null;const guard=(dt)=>{const t=ctx.time(),c=ctx.cam.position,q=gateNear(c.x,-c.z),on=(t===1||t===2)&&hypot(q.g[0]-c.x,q.g[1]+c.z)<90;
    if(!on){if(man)man.g.visible=false;return}if(!man)man=person(LOOKS.guard,true);const a=man.a;a.x=q.man[0];a.y=q.man[1];a.h=.05;a.clip='idle';a.f=after(a.f,hypot(me.x-a.x,me.y-a.y)<9?atan2(me.y-a.y,me.x-a.x):-1.35,dt*3);if(!man.g.visible){a.f=-1.35;man.g.visible=true}man.update(dt)};
  return{always:true,c:[0,0],test:{W,trail,open,get partner(){return P},get guard(){return man},get ok(){return ok},set say(v){say=v},forget(){asked=told=-99},hearts:hm,party:()=>party()},
    update(dt){if(!G())return;clock+=dt;night();guard(dt);follow(dt);hearts(dt)}}}
