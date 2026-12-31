// Coins on the road, the wallet (shop, history, how to earn, prices) and the funny notice boards. All places in map metres (x = east, y = north).
// Money and bought things live in the bag of talk.js: bag.coins, bag.got = {name:true} is bought and on, {name:'off'} is bought and switched off.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ask,bubble,hush,bag,keep,onBag,talking} from './talk.js';
import {el} from '../ui/store.js';
import {earn,left,done,spend,canPay,shown,PRICE,REWARD,START,FOOD_ENERGY as E,ENERGY} from './money.js';
import {energy} from './energy.js';
import {DATE} from './date.js';
import {Squad} from '../athlete.js';
import {DRAIN,strip,BENCHES} from '../places.js';
import {WAYS as TALAV,inLake} from '../talav_plan.js';
const {hypot,sin,cos,atan2,min,max,sqrt,PI}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),BACK=600,REACH=1.1;
const on=k=>bag.got[k]===true;
const GOODS=[DATE,
 {k:'confetti',n:'Confetti',c:60,y:'Press G to throw it. The sweeper bhaiya is already angry.'},
 {k:'hat',n:'Party hat',c:80,y:'Looking sharp. Press V to see yourself.'},
 {k:'horn',n:'Surprise horn',c:PRICE.funnyHorn,star:true,y:'Ride the scooter and press H to hear the surprise!'},
 {k:'glasses',n:'Cool sunglasses',c:120,y:'Now even the 8 am lecture looks cool. Press V to see yourself.'},
 {k:'heads',n:'Big head mode',c:200,y:'Everybody near you now has a big head. Same as after one good test.'},
 {k:'jump',n:'Moon jump',c:250,y:'Walk and press Space. Gravity is out of syllabus.'},
 {k:'gold',n:'Golden scooter',c:500,y:'Your scooter is gold now. The mileage is still bad.'}];
const POOR=['Even the canteen does not give udhaar.','Try again after your pocket money comes.','UPI is down. It is always down.','Your balance is like your attendance: too low.'];
const BOARDS=[// road, metres along it, side, words
 ['main',62,1,['LOST: MY ATTENDANCE','If found, please mark it.'],'#fff6d8','#7a1d16'],
 ['main',128,1,['WIFI PASSWORD','Ask the senior','who asked his senior'],'#dff0ff','#123a6b'],
 ['main',232,-1,['PLEASE DO NOT FEED','THE FIRST YEARS'],'#ffe9e2','#8a1f1a'],
 ['main',296.5,1,['QUIET PLEASE','Submission is tomorrow.','Soft crying is allowed.'],'#e9f7e4','#1c4a24'],
 ['two',60,1,['SHORTCUT TO CLASS','Wake up 10 minutes early'],'#fff6d8','#5a3a08'],
 ['two',150,-1,['PROXY IS OUT OF STOCK','Please bring yourself'],'#efe6fb','#41226b']];
const css=`#coins{position:absolute;right:16px;top:70px;display:flex;flex-wrap:wrap;align-items:center;gap:3px 8px;width:148px;min-height:52px;padding:6px 14px;border-radius:10px;font-weight:700}#coins small{flex-basis:100%;font-size:.78rem;font-weight:600;line-height:1.1;white-space:nowrap}#coins .mid b{color:#a85a00}#coins .bad b{color:#c4161c}#coins>i{width:20px;height:20px;border-radius:50%;background:#f6b81e;border:3px solid #b97a06;flex:none}
#wallet .star{color:#c98a00;font-size:1.25em}
#coins.got>i{animation:cj .35s}@keyframes cj{50%{transform:translateY(-8px) scale(1.25)}}#coins em{position:absolute;right:100%;margin-right:6px;font:700 1.3rem Inter,system-ui,sans-serif;color:#ffd34d;text-shadow:0 1px 3px #000,0 0 6px #000;animation:cu 2.2s forwards;pointer-events:none}@keyframes cu{to{transform:translateY(-34px);opacity:0}}
#wallet{width:min(560px,calc(100vw - 20px));height:min(640px,calc(100dvh - 24px));padding:0;border:0;border-radius:16px;background:#f6f6f1;color:#16202e;font:400 16px/1.4 Inter,system-ui,sans-serif;overflow:hidden}#wallet[open]{display:flex;flex-direction:column}#wallet::backdrop{background:rgba(10,16,28,.6)}
#wallet header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px 8px}#wallet h2{margin:0;font-size:1.25rem}#wallet button{min-height:44px;padding:8px 12px;border:1px solid #c9cdd4;border-radius:10px;background:#fff;color:#16202e;font:600 .95rem/1.25 Inter,system-ui,sans-serif;cursor:pointer}#wallet button:focus-visible{outline:2px solid #2563eb}
#wallet nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 16px 10px}#wallet nav button{padding:6px 2px;font-size:.85rem}#wallet nav button[aria-selected=true]{background:#1d4ed8;border-color:#1d4ed8;color:#fff}#wallet>div{flex:1;overflow:auto;padding:0 16px 16px}#wallet p{margin:0 0 10px}
#wallet ul{list-style:none;margin:0;padding:0}#wallet li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #dcdfe4}#wallet li small{display:block;color:#566274}#wallet li>b{flex:none;text-align:right}#wallet .up{color:#146c2e}#wallet .down{color:#b3141a}
#coins em{white-space:nowrap;font-size:1rem}@media(max-height:480px){#coins em{min-width:120px;max-width:calc(100vw - 560px);overflow:hidden;text-overflow:ellipsis;text-align:right}}
#energy{flex-basis:100%;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:3px 5px;border-top:1px solid rgba(127,127,127,.45);padding-top:4px;font-size:.8rem;line-height:1.1}#energy .bolt{width:11px;height:15px;background:currentColor;clip-path:polygon(60% 0,0 58%,40% 58%,30% 100%,100% 38%,55% 38%)}#energy span{text-align:left}#energy b{font-size:.9rem}
#energy u{grid-column:1/-1;height:9px;border-radius:5px;background:rgba(127,127,127,.35);overflow:hidden}#energy u s{display:block;height:100%;background:#2e9e4f}#energy.mid u s{background:#e29a00}#energy.low u s{background:#d23b2a}#energy.low{animation:ep 1.4s ease-in-out infinite}@keyframes ep{50%{opacity:.55}}
#funkeys{position:absolute;right:16px;top:170px;display:grid;gap:6px}#funkeys button{width:50px;height:50px;border-radius:50%;padding:0;font-size:.72rem}.match :is(#coins,#funkeys),.touring :is(#coins,#funkeys){display:none!important}
@media(max-width:820px) and (min-height:481px){#coins{right:4px;top:346px;width:62px;min-height:66px;flex-flow:column;justify-content:center;gap:1px;padding:0;font-size:.8rem}#coins small{flex:none;font-size:.62rem;letter-spacing:-.02em;text-align:center;white-space:normal}#coins small b{display:block;font-size:.8rem}#coins>i{width:16px;height:16px}#energy{flex:none;width:100%;display:flex;flex-flow:column;gap:2px;padding:3px 6px 5px;box-sizing:border-box;font-size:.64rem}#energy .bolt{display:none}#energy b{font-size:.8rem}#energy u{width:46px;height:7px}#funkeys{right:10px;top:478px}#funkeys button{width:48px;height:48px}}
@media(max-height:480px){#coins{right:10px;top:62px}#coins{padding:3px 14px;row-gap:1px}#energy{padding-top:2px;gap:1px 5px}#energy u{height:7px}#funkeys{right:10px;top:154px;gap:4px}#funkeys button{width:44px;height:44px;min-height:44px}}@media(prefers-reduced-motion:reduce){#coins.got>i,#energy.low{animation:none}}`;
// one geometry from many simple coloured pieces: [shape, colour, place, size, turn]
const made=l=>mergeGeometries(l.map(([g,c,p=[0,0,0],s=[1,1,1],r=[0,0,0]])=>{g=g.clone().applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s)));const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}));
// sounds made in code
const tone=(sr,s,f)=>{const a=new Float32Array(s*sr|0);for(let i=0;i<a.length;i++)a[i]=f(i/sr);return a};
const ting=sr=>tone(sr,.55,t=>{const n=(f,t)=>t<0?0:(sin(6.283*f*t)+.35*sin(6.283*f*2.01*t))*Math.exp(-t*9)*min(1,t*400);return .3*(n(1568,t)+n(2093,t-.085))});
const pop=sr=>tone(sr,.5,t=>.5*(Math.random()*2-1)*Math.exp(-t*(t<.03?20:14))+(t<.05?.5*sin(6.283*(300-3000*t)*t):0));

// The attendance joke: bag.att in percent. Seconds for one percent down (roaming outside) and up (library, study hall, benches)
const DOWN=14,UP=4,LOW=35,STUDY=['lib','cs'];bag.att??=74;

export async function build(ctx){const{scene,solids,blocks,me,ROAD,ROOMS,CAN,FIELD,sign,Batch,M,inside,cam}=ctx,W=DRAIN.W;
  document.head.append(el('style',{},css));const G=()=>window.__g,$=i=>document.getElementById(i);
  // ---------- free ground
  const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
  const clear=(x,y,r)=>!blocks.some(b=>hypot(x-b.c[0],y-b.c[1])<b.r+r&&(inside(x,y,b.p)||b.p.some((a,i)=>seg(x,y,a,b.p[(i+1)%b.p.length])<r)))&&!solids.some(s=>seg(x,y,s[0],s[1])<r)&&!inLake(x,y)&&!(ctx.low?.(x,y)<-.03);
  // the place itself, or the closest free one round it
  const free=(x,y,r=1,far=5,ok=()=>true)=>{for(let d=0;d<=far;d+=.5)for(let k=0;k<(d?12:1);k++){const p=[x+cos(k*.5236)*d,y+sin(k*.5236)*d];if(clear(...p,r)&&ok(...p))return p}return null};
  const on1=(q,d,o=0)=>{for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i===q.length-2){const u=[(b[0]-a[0])/l,(b[1]-a[1])/l];d=min(d,l);return{p:[a[0]+u[0]*d-u[1]*o,a[1]+u[1]*d+u[0]*o],u}}d-=l}},len=q=>q.slice(1).reduce((s,p,i)=>s+hypot(p[0]-q[i][0],p[1]-q[i][1]),0);
  // ---------- notice boards: one drawing each, words on both sides
  const posts=new Batch(),boards=[];for(const[r,d,s,lines,bg,ink]of BOARDS){const q=on1(ROAD[r],d,s*(r==='main'?4.3:3.6)),p=free(...q.p,1.25,6,(x,y)=>Object.values(ROAD).every(l=>l.slice(1).every((b,i)=>seg(x,y,l[i],b)>3.4)));if(!p)continue;
    const a=atan2(q.u[1],q.u[0])+.6*s,u=[cos(a),sin(a)],n=[u[1],-u[0]];/* turned a little towards the people who walk along the road */for(const e of[-.85,.85])posts.box(p[0]+u[0]*e,p[1]+u[1]*e,0,u,.07,.07,2.1,'#5d4a38');posts.box(...p,1.06,u,2.02,.05,1.02,'#4a3a2b',true);
    const m=sign('',1.92,.92,{bg,ink,lines}),f=m.geometry;f.translate(0,0,.045);m.geometry=mergeGeometries([f,f.clone().rotateY(PI)]);m.position.set(p[0],1.57,-p[1]);m.rotation.y=atan2(n[0],-n[1]);m.name='funny board';scene.add(m);solids.push([[p[0]-u[0]*.9,p[1]-u[1]*.9],[p[0]+u[0]*.9,p[1]+u[1]*.9]]);boards.push([...p,n])}
  if(boards.length){const m=posts.mesh(M.paint,false);m.name='funny board posts';scene.add(m)}
  // ---------- coins
  const C=[],add=(x,y,v=REWARD.coin,far=4,ok)=>{const p=free(x,y,1.05,far,ok);if(p&&!C.some(c=>hypot(c.x-p[0],c.y-p[1])<2.5))C.push({x:p[0],y:p[1],v,i:C.length,h:1,t:0,off:0})};
  for(const[k,st,o]of[['main',18,1.7],['two',19,1.3],['one',26,1.2],['sports',18,1]])for(let d=6,i=0;d<len(ROAD[k]);d+=st,i++)add(...on1(ROAD[k],d,i%2?o:-o).p,REWARD.coin,3);
  for(const[x,y]of[[3.5,-33.3],[8,-28],[-3,-42],[4,-52],[-42,-108],[-20,-83],[1,-58],[58.5,-24],[60.5,14],[53,-49],[80,100],[70,130]])add(x,y);// canteen, football goals, benches, courts
  for(const s of[64,84,104,122])add(...W(s,8.7));for(let d=12;d<150;d+=30)add(...on1(TALAV[0][0],d,.6).p);
  // some rooms: a few steps in from the door
  for(const id of['lib','mess','sport','admin','innov']){const q=ROOMS.find(q=>q.id===id);if(!q)continue;const d=hypot(q.c[0]-q.start[0],q.c[1]-q.start[1])||1,k=min(5,d*.7)/d;add(q.start[0]+(q.c[0]-q.start[0])*k,q.start[1]+(q.c[1]-q.start[1])*k,REWARD.coin,5,(x,y)=>Math.abs(x-q.c[0])<q.w/2-1&&Math.abs(y-q.c[1])<q.d/2-1)}
  // attendance coins: rare, blue, far from the usual ways
  for(const[x,y]of[[104,200],[98.5,151],[38.5,-203],W(133.5,8.7),TALAV[4][0][60]||[-55,335]])add(x,y,REWARD.blueCoin,6);
  const D=.175,cg=mergeGeometries([new THREE.CylinderGeometry(D*.88,D*.88,.026,24).rotateX(PI/2),new THREE.TorusGeometry(D*.9,.02,8,28),new THREE.CylinderGeometry(.075,.075,.042,5).rotateX(PI/2)]),cm=new THREE.MeshStandardMaterial({roughness:.28,metalness:.55});
  cm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.5;')};
  const coins=new THREE.InstancedMesh(cg,cm,C.length),o=new THREE.Object3D(),col=new THREE.Color();coins.name='coins';coins.frustumCulled=false;C.forEach((c,i)=>{o.position.set(c.x,1,-c.y);o.updateMatrix();coins.setMatrixAt(i,o.matrix);coins.setColorAt(i,col.set(c.v>REWARD.coin?'#1f7bff':'#ffb514'))});scene.add(coins);
  // a coin picked up less than 10 minutes ago stays away, also after loading the page again
  for(const c of C){const s=left('coin'+c.i,1).seconds;if(s){c.off=s;c.t=1}}
  // ---------- counter and shop
  const num=el('span'),att=el('small'),juice=el('s'),eNum=el('b'),bar=el('div',{id:'energy'},el('i',{className:'bolt'}),el('span',{},'Energy'),eNum,el('u',{},juice)),btn=el('button',{type:'button',onclick:()=>shop()},el('i'),num,att,bar),keys=el('div');btn.id='coins';keys.id='funkeys';$('hud').append(btn,keys);let touch=matchMedia('(pointer:coarse)').matches;
  let had='';const show=()=>{num.textContent=bag.coins;att.replaceChildren('Attendance ',el('b',{},bag.att+'%'));const en=shown();eNum.textContent=en;juice.style.width=en+'%';bar.className=en<ENERGY.low?'low':en<=50?'mid':'';att.className=bag.att<60?'bad':bag.att<75?'mid':'';btn.setAttribute('aria-label',`${bag.coins} coins, attendance ${bag.att} percent, energy ${en}. Open the wallet`);btn.title='Wallet (C)';const k=[touch,on('horn'),on('jump'),on('confetti')].join();if(k===had)return;had=k;/* new buttons only when something changed, so no tap gets lost */keys.replaceChildren(...(touch?[['horn','Horn',horn],['jump','Jump',jump],['confetti','Party',confetti]]:[]).filter(q=>on(q[0])).map(q=>el('button',{type:'button','aria-label':q[1],onclick:q[2]},q[1])))};onBag(show);
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;show()}},true);
  const wal=el('dialog',{id:'wallet','aria-label':'Wallet'}),TABS=['Shop','History','How to earn','Prices'];let tab=0,note='';document.body.append(wal);
  wal.addEventListener('keydown',e=>e.stopPropagation());wal.addEventListener('close',()=>ctx.cv.focus());
  function shop(t=tab){const g=G();if(!g||g.match)return;tab=t;note='';if(!wal.open){for(const k in g.key)g.key[k]=0;g.ctx.stick.x=g.ctx.stick.y=0;me.v=0;document.exitPointerLock?.();wal.showModal()}draw()}
  const row=(a,small,b,cls)=>el('li',{},el('div',{},a,small?el('small',{},small):null),typeof b==='string'?el('b',{className:cls||''},b):b);
  let paid=0;const buy=q=>{const b=bag.got[q.k];if(b&&performance.now()-paid<700)return;/* a double click must not switch it off at once */if(b){bag.got[q.k]=b===true?'off':true;note=`${q.sw||q.n} is ${b===true?'off':'on'}.`;keep()}else if(!canPay(q.c))note=`${q.n} needs ${q.c} coins. ${POOR[Math.random()*POOR.length|0]}`;else if(spend(q.c,q.n)){bag.got[q.k]=true;note=q.y;paid=performance.now();keep();play('coin ting',.5);if(q.after){wal.close();q.after()}}draw()};
  addEventListener('openshop',e=>{shop(0);wal.querySelector(`[data-k="${e.detail}"]`)?.closest('li').scrollIntoView({block:'nearest'})});
  function body(){if(tab===0)return[el('p',{role:'status'},note||'Fixed price, no bargaining, not even for toppers.'),el('ul',{},GOODS.map(q=>{const b=bag.got[q.k];return row(q.star?[el('span',{className:'star',title:'Star item'},'★ '),q.n]:q.n,b?'Bought':q.s||null,el('button',{type:'button','data-k':q.k,onclick:()=>buy(q)},b?(q.sw?`${q.sw}: ${b===true?'on':'off'}`:b===true?'Switch off':'Switch on'):`Buy, ${q.c} coins`))}))];
    if(tab===1)return[el('p',{},`Earned ${bag.earned} coins, spent ${bag.spent}, in your pocket ${bag.coins}.`),el('ul',{},bag.log.map(l=>row(l.w,`${new Date(l.t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})} · ${l.c} coins after`,(l.n>0?'+':'')+l.n,l.n>0?'up':'down')))];
    if(tab===2){const once=k=>done(k)?'Once · Done ✓':'Once',sent=['canteen','mess','lib','sport'].filter(k=>done('deliver-'+k)).length,again='Again after 10 minutes';return[el('ul',{},[['Pocket money at the start','Once · Done ✓',START],['Gold coin on the road',again,REWARD.coin],['Blue attendance coin',again+'. Rare, far from the usual ways',REWARD.blueCoin],['New stamp','Once for every place in the Stamp book',REWARD.stamp],['Job from the Jobs list','Once each. Harder jobs pay more','20 to 50'],['Delivery for a student',sent<4?`Once each · ${sent} of 4 done`:'Once each · Done ✓',REWARD.job],['Lost wallet to the guard',once('wallet-returned'),REWARD.wallet],['Proxy for a friend',once('proxy-done'),REWARD.proxy],['Award','Once each',REWARD.award],['Maths quiz in the Central library, up to','Once. '+again,REWARD.quiz*100],['Scooter time ride (Pavan bhai, near Gate 3)','Bronze to gold, again after 10 minutes',`${REWARD.rideBronze} to ${REWARD.rideGold}`],['Lost ID cards (near the Academic Building)','5 cards, again after 10 minutes',5*REWARD.lostCard+REWARD.lostAll],['Penalty shootout (green ground)','5 shots, again after 10 minutes',5*REWARD.penaltyGoal+REWARD.penaltyAll],['Photo walk (near the canteen)','3 photos, again after 10 minutes',3*REWARD.photo],['Race the bell','3 times. '+again,REWARD.bell],['Win at badminton, table tennis or carrom','3 times. '+again,REWARD.win],['Outrun a dog','3 times. '+again,REWARD.job],['Rubbish into a dustbin','10 pieces. '+again,REWARD.rubbish]].map(([a,s,n])=>row(a,s,'+'+n,'up')))]}
    return[el('p',{},'1 coin is 1 rupee of the campus. Gate 2 is always free.'),el('p',{},'Energy goes down when you walk, run and play. Food fills it. Below 20 you cannot run. Standing still gives back a little, up to 30.'),el('ul',{},[['Mess thali',PRICE.thali,E.thali],['Coffee',PRICE.coffee,E.coffee],['Chai',PRICE.chai,E.chai],['Biscuits',PRICE.parleg,E.parleg],['Lake pass: scooter in Ganesh Talav',PRICE.lakePass],['Tea',PRICE.tea,E.tea],['Maggi',PRICE.maggi,E.maggi],['Canteen meal',PRICE.meal,E.meal],['Samosa or vada pav',PRICE.samosa,E.samosa],['Sandwich',PRICE.sandwich,E.sandwich],['Fake ID card',PRICE.idCard],['Helmet',PRICE.helmet],['Dog bite',PRICE.dogBite],...GOODS.map(q=>[q.n,q.c])].map(([a,n,e])=>row(a,e?`+${e} energy`:null,n+' coins')))]}
  function draw(){if(!wal.open)return;const top=wal.lastElementChild?.scrollTop||0,at=[...wal.querySelectorAll('button')].indexOf(document.activeElement);
    wal.replaceChildren(el('header',{},el('h2',{},`Wallet: ${bag.coins} coins`),el('button',{type:'button',onclick:()=>wal.close()},'Close')),el('nav',{role:'tablist'},TABS.map((t,i)=>el('button',{type:'button',role:'tab','aria-selected':String(i===tab),onclick(){tab=i;note='';wal.lastElementChild.scrollTop=0;draw()}},t))),el('div',{},body()));wal.lastElementChild.scrollTop=top;if(at>=0)wal.querySelectorAll('button')[at]?.focus()}
  onBag(draw);
  // a short line at the counter for every change of money
  addEventListener('money',e=>{const{n,w}=e.detail,i=btn.querySelectorAll('em').length,m=el('em',{},`${n>0?'+':''}${n} ${w}`);m.style.top=i*22+10+'px';if(n<0)m.style.color='#ff9a9a';btn.append(m);setTimeout(()=>m.remove(),2200);btn.classList.remove('got');void btn.offsetWidth;btn.classList.add('got')});
  let sfx=null;const play=(k,g,x)=>ctx.sfx?.play(k,{g,bus:'ui',j:0,...x});
  const ready=()=>$('start').hidden&&!G().match&&!talking()&&!wal.open&&!document.body.classList.contains('photo');
  addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!G()||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')||!ready())return;if(e.code==='KeyC'&&me.mode!=='fly'){e.preventDefault();shop()}else if(e.code==='KeyH')horn();else if(e.code==='KeyG')confetti();else if(e.code==='Space'&&e.target?.tagName!=='BUTTON')jump()});
  // ---------- things from the shop
  // the funny horn is a voice clip: read once, only for a player who has it, then kept as one of ctx.sfx's sounds (so the sound switch and volume work)
  let clip=null,secs=0;function loadHorn(){const a=ctx.sfx?.ac;if(!a||clip)return;clip=fetch(new URL('../sounds/hato.mp3',import.meta.url)).then(r=>{if(!r.ok)throw Error('horn '+r.status);return r.arrayBuffer()}).then(b=>a.decodeAudioData(b)).then(d=>{const x=d.getChannelData(0);secs=d.duration;ctx.sfx.add('funny horn',()=>x)}).catch(()=>{setTimeout(()=>{clip=null},30000)/* called every frame: without the wait it would ask the server all the time */})}
  let hornT=0,now=0;function horn(){if(!on('horn')||me.mode!=='ride'||now<hornT)return;loadHorn();const t=secs||1.1;hornT=now+t+.1;/* not again before it has ended */play('funny horn',.8);const f=()=>[me.x-sin(me.yaw)*1.6,me.y+cos(me.yaw)*1.6,1.35];bubble(f,'Jaldi wahan se hato!',t,'horn')}
  // moon jump: only the picture goes up. me.h stays as it is, so walls and doors work as always
  let J=0,Jv=0;const roof=()=>G().room?.8:strip(me.x,me.y)?.6:ctx.low?.(me.x,me.y)<-.1?.4:inside(me.x,me.y,ctx.LIST.find(b=>b.base).p)?.8:1.4;
  function jump(){if(!on('jump')||me.mode!=='walk'||J>0||Jv)return;Jv=sqrt(2*3.4*roof());play('coin ting',.12,{rate:.5})}
  const P=130,cf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.05,.032),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),P),bits=[];let cT=0;cf.frustumCulled=false;cf.visible=false;cf.name='confetti';scene.add(cf);for(let i=0;i<P;i++)cf.setColorAt(i,col.set(['#ff3b5c','#ffc21a','#22b8ff','#39d353','#b45cff','#ff8a1f'][i%6]));
  function confetti(){if(!on('confetti')||me.mode==='fly'||cT>2.4)return;cT=3.2;cf.visible=true;play('confetti pop',.5);const fx=-sin(me.yaw),fy=cos(me.yaw),z=1.25+J+(G().room?0:ctx.low?.(me.x,me.y)||0);for(let i=0;i<P;i++){const a=Math.random()*6.283,r=Math.random()*1.5,f=1.2+Math.random()*2;bits[i]=[me.x+fx*.7,me.y+fy*.7,z,cos(a)*r+fx*f,sin(a)*r+fy*f,2.4+Math.random()*2.6,Math.random()*6,3+Math.random()*9,z-1.2]}}
  const fall=dt=>{if(cT<=0)return;cT-=dt;cf.visible=cT>0;const k=Math.exp(-1.7*dt);bits.forEach((b,i)=>{b[3]*=k;b[4]*=k;b[5]=max(-1.1,b[5]*k-3.6*dt);if(b[2]>b[8]){b[0]+=b[3]*dt;b[1]+=b[4]*dt;b[2]+=b[5]*dt;b[6]+=b[7]*dt}o.position.set(b[0],max(b[8],b[2]),-b[1]);o.rotation.set(b[6],b[6]*.7+i,0);o.scale.setScalar(min(1,cT*2));o.updateMatrix();cf.setMatrixAt(i,o.matrix)});cf.instanceMatrix.needsUpdate=true;o.rotation.set(0,0,0);o.scale.setScalar(1)};
  // big heads: after a group has worked out its bones, the head bone grows round its own joint
  {const old=Squad.prototype.update,j=V();Squad.prototype.update=function(dt){old.call(this,dt);if(!on('heads'))return;for(const s of this.set||[]){const h=s.p.b.Head,n=s.p.d.nb;for(const a of s.l){if(hypot(a.x-me.x,a.y-me.y)>30)continue;const e=a.M[h].elements;j.copy(s.p.J[h]).applyMatrix4(a.M[h]);for(let c=0;c<4;c++)for(let r=0;r<3;r++){const q=c*4+r,w=j.getComponent(r);e[q]=e[q]*1.6-(c===3?w*.6:0);s.tx[(a.i*n+h)*12+r*4+c]=a.visible?e[q]:0}}}}}
  // hat and sunglasses, measured on the head of the body you chose (as the guard's cap in places.js)
  const S=new THREE.SphereGeometry(1,16,10),box=new THREE.BoxGeometry(1,1,1),vm=(r,m=0)=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m}),wear=new THREE.Group(),
   ring=(i,n)=>new THREE.CylinderGeometry(.088*(1-(i+1)/n)+.002,.088*(1-i/n)+.002,.24/n,20,1,true).translate(0,.24/n*(i+.5),0),
   hat=new THREE.Mesh(made([...Array.from({length:6},(_,i)=>[ring(i,6),['#ff3b6b','#ffd21f','#19b5e8'][i%3]]),[S,'#ffffff',[0,.25,0],[.024,.024,.024]]]),vm(.6)),
   lens=e=>[S,'#08090c',[e*.034,0,0],[.031,.024,.008],[0,e*.16,0]],specs=new THREE.Mesh(made([lens(1),lens(-1),[box,'#d8a21a',[0,.008,.004],[.02,.006,.006]],...[1,-1].map(e=>[box,'#0b0c10',[e*.071,.008,-.055],[.005,.008,.12]])]),vm(.18,.2));
  wear.matrixAutoUpdate=false;wear.add(hat,specs);hat.name='party hat';specs.name='sunglasses';let kit=null,back=null,hooked=false;
  const fit=(a,sq)=>{kit=a.kit;const H=kit.b.Head,M0=kit.d.names.map(()=>new THREE.Matrix4());sq.clip(a,'idle',0,M0,1);back=M0[H].clone().invert();const A=kit.g.attributes,v=[];for(let i=0;i<A.position.count;i++){let w=0;for(let k=0;k<4;k++)if(A.bi.getComponent(i,k)===H)w+=A.bw.getComponent(i,k);if(w>.6)v.push(V(A.position.getX(i),A.position.getY(i),A.position.getZ(i)).multiplyScalar(kit.d.ps).applyMatrix4(M0[H]))}
    const top=max(...v.map(q=>q.y)),U=v.filter(q=>q.y>top-.1),mid=k=>(min(...U.map(q=>q[k]))+max(...U.map(q=>q[k])))/2,x=mid('x'),nose=v.filter(q=>Math.abs(q.x-x)<.025&&q.y>top-.2&&q.y<top-.08).reduce((a,b)=>a.z>b.z?a:b);
    hat.position.set(x,top-.035,mid('z'));hat.rotation.set(-.1,0,.12);specs.position.set(x,nose.y+.036,nose.z-.014)};
  const dressMe=()=>{const p=G()?.ui?.hero?.person;if(!p?.sq)return;const a=p.a;if(a.kit!==kit)fit(a,p.sq);if(wear.parent!==p.g)p.g.add(wear);const helmet=bag.helmet&&me.mode==='ride';hat.visible=on('hat')&&!helmet;specs.visible=on('glasses')&&!helmet;wear.matrix.multiplyMatrices(a.W,a.M[kit.b.Head]).multiply(back);p.g.position.y=(G().room||me.mode==='fly'?0:ctx.low?.(me.x,me.y)||0)+J;p.g.updateMatrixWorld(true)};
  let gold=null;const paint=()=>{const g=G();if(!g.mine||gold===on('gold'))return;gold=on('gold');const c=gold?'#ffae00':g.mine.color;g.mine.c.set(c);g.bars.traverse(m=>{if(m.isInstancedMesh){m.setColorAt(0,col.set(c));m.instanceColor.needsUpdate=true}})};
  const got=c=>{const first=!bag.once.road;bag.once.road=1;if(!earn(c.v,c.v>REWARD.coin?'Attendance coin':'Coin on the road',{key:'coin'+c.i,max:1}))return;play('coin ting',c.v>REWARD.coin?.8:.5,{rate:c.v>REWARD.coin?1.25:1});if(c.v>REWARD.coin)ctx.say(`Attendance coin! +${c.v}. Your HOD is proud.`,3);else if(first)ctx.say(touch?'Your first road coin! Tap the coin counter to open your wallet.':'Your first road coin! Press C to open your wallet.',4)};
  let aT=0,ax=me.x,ay=me.y;const told={};const tell=(k,t)=>{if(now<(told[k]||0))return;told[k]=now+60;ctx.say(t,4)};
  const attend=(dt,g)=>{const v=hypot(me.x-ax,me.y-ay)/max(dt,1e-3);ax=me.x;ay=me.y;if(!$('start').hidden||g.match||me.mode==='fly'||talking())return;
    const study=g.room?STUDY.includes(g.room.id):BENCHES.some(b=>hypot(b.p[0]-me.x,b.p[1]-me.y)<2.4);if(study)aT=max(0,aT)+dt/UP;else if(!g.room&&v>.4)aT=min(0,aT)-dt/DOWN;else return;if(Math.abs(aT)<1)return;
    const was=bag.att;bag.att=max(min(LOW,was),min(100,was+(aT>0?1:-1)));aT=0;if(bag.att===was)return;keep();if(was<75&&bag.att>=75)tell('ok','Attendance 75%. You are now legally a student.');else if(was>=60&&bag.att<60)tell('low','Attendance below 60%. The HOD wants to meet your parents.')};
  show();const stamina=energy(ctx);
  return{always:true,c:[0,0],test:{C,attend,boards,shop,jump,confetti,horn,clear,hat,specs,get J(){return J}},update(dt){now+=dt;const g=G();if(!g)return;const f=ctx.sfx;if(f&&sfx!==f){sfx=f;f.add('coin ting',ting);f.add('confetti pop',pop)}
    if(!hooked&&g.ui?.hero?.person){hooked=true;const was=scene.onBeforeRender;scene.onBeforeRender=function(...q){was?.apply(this,q);dressMe()}}paint();if(on('horn'))loadHorn();
    coins.visible=!g.match;const can=$('start').hidden&&me.mode!=='fly'&&!g.match&&!$('hud').classList.contains('touring')&&!(!g.room&&ctx.low?.(me.x,me.y)<-1),X=cam.position.x,Y=-cam.position.z;
    let n=0;C.forEach((c,i)=>{if(c.off>0){c.off-=dt;c.t+=dt}else if(can&&hypot(c.x-me.x,c.y-me.y)<REACH){c.off=BACK;c.t=0;got(c)}if(hypot(c.x-X,c.y-Y)>80&&!(c.off>0))return;const u=c.off>0?min(1,c.t/.4):0;if(u>=1)return;o.position.set(c.x,1+.05*sin(now*2+i)+u*.9,-c.y);o.rotation.y=now*1.6+i+u*9;o.scale.setScalar(max(1e-4,1-u*u));o.updateMatrix();coins.setMatrixAt(n,o.matrix);coins.setColorAt(n,col.set(c.v>REWARD.coin?'#1f7bff':'#ffb514'));n++});coins.count=n;coins.instanceMatrix.needsUpdate=coins.instanceColor.needsUpdate=true;o.rotation.set(0,0,0);o.scale.setScalar(1);
    if(Jv||J>0){if(me.mode!=='walk'||g.match)J=Jv=0;else{Jv-=3.4*dt;J=max(0,min(roof(),J+Jv*dt));if(J&&g.within(me.x,me.y,1.7+J))J=0;if(!J&&Jv<0)Jv=0;cam.position.y+=J*($('view').getAttribute('aria-pressed')==='true'?.35:1)}}
    fall(dt);attend(dt,g);stamina.update(dt,g)}}}
