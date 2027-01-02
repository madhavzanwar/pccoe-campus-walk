// The funny gates, and the place where you buy the ID card and the helmet.
// Gate 3 asks for an ID card, every gate asks a scooter rider for a helmet. Both are sold at the general store near the roundabout: near/station_east.js builds the house, here are only the seller and the talk.
// The store is a real place: no jokes about its work, and the seller has no name.
// Map metres: x = east, y = north. At a gate: s = metres along the gate, o = metres to the inside (below 0 = outside).
import {PRICE,spend,canPay} from './money.js';
import {Batch,inside} from '../build.js';
import {GATES,BOUND} from '../campus.js';
import {Squad} from '../athlete.js';
import {ask,bubble,hush,bag,keep,onBag,talking} from './talk.js';
import {store,el} from '../ui/store.js';

// ---- words. pick() never gives the same line twice in a row
const last={},pick=(id,l)=>{let i=Math.random()*l.length|0;if(i===last[id])i=(i+1)%l.length;last[id]=i;return l[i]};
const W={
 noCard:['No card? Then who are you? Google does not know. I also do not know.','No ID card, no entry. Rule is rule. Even my own son shows me his card.','"I forgot it at home." Today I heard this 214 times. You are number 215.','Beta, without a card you are only a tourist.','Your face says student. Your attendance says visitor.','I cannot let you in. The CCTV is on, and today it is really working.'],
 wait:['Card first, then college.','I am standing here since 6 in the morning. You will not win.','Arre, where are you going?','Stop stop stop. Card?','No card, no Gate 3.','Try Gate 2. He is always in a good mood.'],
 look:['This photo... is this you, or your cousin?','Why is there a thumb in the photo?','"Department of Attendance Shortage"? Very big department, I know it.','The ribbon still has the price on it. New card?','You wrote "valid till: guard looks closely". Hmm. I am looking closely.'],
 excuse:['Sir, the wind was strong that day.','Sir, it is a limited edition.','Sir, in real life I also look blurry.','Sir, that is the new digital look.','Sir, I was more awake in the other photo.'],
 ok:['Hmm... stamp is there, plastic is there. All correct! Go, go.','My eyes are weak and my tea is getting cold. Go inside.','Nicer ribbon than my own. Welcome, sir!','Fine. But who puts a selfie on a card? Go.','I have seen nothing. You have seen nothing. Go.'],
 pass:['Welcome back, Mr. Selfie!','Salute! Nice ribbon.','Go go, the lecture started yesterday.','Blurry sir has come!','Card is still there? Very good.','Full attendance today? Impossible.'],
 noHelmet:['No helmet, no entry! Your hair style is not a helmet.','No helmet, no entry! Your head has the whole syllabus in it. Protect it.','No helmet, no entry! "College is very near" is not a helmet.','No helmet, no entry! Even my cap is safer than your plan.','No helmet, no entry! The scooter can be repaired. You have your exams.'],
 helmet:['Helmet! 👍 Super.','👍 Look at this, a responsible student!','👍 Nice helmet. Whose father in law?','👍 Safe ride. Slow near the canteen.','👍 Hero! Now also attend the lecture.'],
 gate2:['Card? What card? Go, go.','Gate 3 sent you, na? He is too serious.','Come in, come in. I am only here for the breeze.','I checked you with my eyes. All good.','Entry is free. Exit is after 4 years.','If anybody asks, I was awake.'],
 gate:['Good morning! Lecture or canteen?','Walk slowly, the marks will not run away.','Late again? I did not see anything.','Submission today? I can see it on your face.','Welcome. The canteen has fresh samosa.'],
 owner:['Submission is tomorrow? Then the day after tomorrow you can sleep.','Pens are near the front. They always leave first.','Everybody comes in for one thing and goes out with four.','Exam week again? I can see it on your face.','Do not run at the roundabout. The lecture will wait. Maybe.'],
 hello:['Hello! What do you need?','Yes, tell me.','Come, come. What can I get you?','Good to see you. What are you looking for?'],
 idle:['Take your time.','No problem. I am here.','Looking is free.','Come back any time.']
};

// ---- gates. in: arrow to the inside, w: half of the zone that is watched
const U={'Side gate':[.79,-.61],'Gate 1':[.79,-.61],'Gate 2':[.83,-.56],'Gate 3':[.814,-.581],'Gate 4':[.977,.214]};
const G=GATES.map(([name,x,y])=>{const u=U[name];let v=[-u[1],u[0]];if(!inside(x+v[0]*4+u[0],y+v[1]*4+u[1],BOUND))v=[-v[0],-v[1]];return{name,x,y,u,v,w:name==='Side gate'?5.6:7.5,P:(s,o)=>[x+u[0]*s+v[0]*o,y+u[1]*s+v[1]*o],so:(a,b)=>[(a-x)*u[0]+(b-y)*u[1],(a-x)*v[0]+(b-y)*v[1]]}});
const g3=G.find(g=>g.name==='Gate 3'),g2=G.find(g=>g.name==='Gate 2');
export const START=[...g3.P(0,-9),g3.x,g3.y];
// ---- the general store in the corner house near the roundabout. SH = middle of its wall under the white board, sn = out of the wall, s = to the right for a customer who looks at it, o = into the house
const SH=[84.3,-214.8],sn=[-.426,-.905],su=[.905,-.426],S=(s,o)=>[SH[0]+su[0]*s-sn[0]*o,SH[1]+su[1]*s-sn[1]*o],TALK=S(0,-1.7);
// no trees in front of the store, at the corner beside Gate 3 and in front of the gate (used by trees.js)
export const clear=(x,y)=>Math.hypot(x-TALK[0],y-TALK[1])<4||Math.hypot(x-56.6,y+213.6)<7.5||Math.hypot(x-START[0],y-START[1])<7;

const css=`#idcard{position:fixed;left:50%;top:calc(max(22%,9.6rem) + 6rem)/* below #msg, two lines of it */;z-index:40;width:min(330px,86vw);transform:translateX(-50%) rotate(-4deg);background:#fdfcf4;color:#16202e;border-radius:14px;padding:14px 16px 12px;box-shadow:0 14px 40px rgba(0,0,0,.45);font:600 14px/1.35 Inter,system-ui,sans-serif;pointer-events:none}
#idcard h3{margin:0 0 10px;font-size:15px;text-align:center}#idcard .r{display:flex;gap:12px}#idcard .f{flex:none;width:84px;height:100px;border-radius:6px;overflow:hidden;background:#9fc0d8}#idcard .f i{display:block;width:100%;height:100%;filter:blur(5px);background:radial-gradient(ellipse 22px 27px at 58% 44%,#b98058 98%,#0000),radial-gradient(ellipse 27px 28px at 57% 33%,#1d1512 98%,#0000),radial-gradient(ellipse 44px 34px at 55% 100%,#7c94bd 98%,#0000)}
#idcard b{display:block;font-size:18px;overflow-wrap:anywhere}#idcard em{display:block;margin-top:10px;text-align:center;font:800 21px/1.1 Inter,system-ui,sans-serif;color:#d11f1f;transform:rotate(-3deg)}
@media(min-height:481px){body:has(#task:not([hidden])) #idcard{top:calc(236px + 6rem)}}
@media(max-width:820px) and (min-height:481px){#idcard{top:300px;left:calc(50% - 30px);width:min(300px,76vw)}body:has(#task:not([hidden])) #idcard{top:clamp(410px,calc(100% - 252px),430px)}}
@media(max-height:480px){#idcard{top:min(120px,calc(100% - 252px));left:calc(50% + 110px);width:280px}body:has(#idcard) #hud #msg{left:10px;right:calc(50% + 96px);transform:none;width:auto;max-width:none}}
#visor{position:fixed;left:-6%;right:-6%;top:0;height:9vh;z-index:1;pointer-events:none;background:radial-gradient(ellipse 58% 100% at 50% 100%,rgba(20,22,26,0) 88%,rgba(20,22,26,.55) 91%,#121418 97%)}`;

export async function build(ctx){
  const{THREE,scene,M,PP,me,cam,std,say}=ctx,doc=document,root=new THREE.Group();scene.add(root);doc.head.append(el('style',{},css));
  const visor=el('div',{id:'visor',hidden:true});doc.body.append(visor);const hud=doc.getElementById('hud'),startBox=doc.getElementById('start');
  const pose=new THREE.Matrix4();
  // size of the head of a body, in the pose it has now. Things made for it move with pose = W * M[head] * back
  const headOf=a=>{const kit=a.kit,H=kit.b.Head,q=kit.g.attributes,rest=a.M[H].clone(),v=[];for(let i=0;i<q.position.count;i++){let w=0;for(let k=0;k<4;k++)if(q.bi.getComponent(i,k)===H)w+=q.bw.getComponent(i,k);if(w>.6)v.push(new THREE.Vector3(q.position.getX(i),q.position.getY(i),q.position.getZ(i)).multiplyScalar(kit.d.ps).applyMatrix4(rest).toArray())}
    const top=Math.max(...v.map(q=>q[1])),up=v.filter(q=>q[1]>top-.1),lo=k=>Math.min(...up.map(q=>q[k])),hi=k=>Math.max(...up.map(q=>q[k]));return{H,back:rest.invert(),top,x:(lo(0)+hi(0))/2,z:(lo(2)+hi(2))/2,rx:(hi(0)-lo(0))/2,rz:(hi(2)-lo(2))/2}};
  const onHead=(a,h,out)=>out.multiplyMatrices(a.W,a.M[h.H]).multiply(h.back);
  const navy=new THREE.MeshStandardMaterial({color:'#1b2335',roughness:.85}),shine=new THREE.MeshStandardMaterial({color:'#0c0e13',roughness:.25,side:THREE.DoubleSide}),gold=new THREE.MeshStandardMaterial({color:'#b79a4a',roughness:.4,metalness:.4});
  // the same cap as the guard in places.js
  const cap=h=>{const g=new THREE.Group(),rx=h.rx+.022,rz=h.rz+.022,crown=new THREE.Mesh(new THREE.LatheGeometry([[1,0],[1,.035],[1.17,.062],[1.12,.08],[.6,.092],[0,.094]].map(q=>new THREE.Vector2(...q)),24),navy),band=new THREE.Mesh(new THREE.CylinderGeometry(1.012,1.012,.014,24,1,true),gold),peak=new THREE.Mesh(new THREE.RingGeometry(.94,1.5,24,1,Math.PI*1.18,Math.PI*.64).rotateX(-Math.PI/2),shine);band.position.y=.012;peak.rotation.x=.16;peak.position.y=-.004;
    for(const q of[crown,band,peak]){q.scale.set(rx,1,rz);q.castShadow=true;const o=new THREE.Group();o.add(q);o.position.set(h.x,h.top-.075,h.z);g.add(o)}g.matrixAutoUpdate=false;return g};

  // ---- guards. home = place at the side of the gate, stop = place in front of you when you may not come in
  const person=(x,y,f,o={})=>({k:3,clip:'idle',clip2:'walk',x,y,f,h:.03,t:Math.random()*3,tone:.8,shirt:'#aeb9c6',shorts:'#1d2536',staff:true,...o});
  const POST={'Gate 3':[[-2.65,-1.15,-.62],[2.65,-1.15,.62]],'Gate 2':[[-3.1,1.6,null]],'Gate 1':[[2.9,-1.1,0]],'Side gate':[[1.65,-.9,0]],'Gate 4':[[2.9,-1.1,0]]};
  for(const g of G){const grp=new THREE.Group(),out=Math.atan2(-g.v[1],-g.v[0]);root.add(grp);g.grp=grp;g.out=out;const sit=g===g2;
    if(sit){// the relaxed one has a plastic chair, a radio and tea
      const[x,y]=g.P(...POST[g.name][0]),B=new Batch(),f=[-g.v[0],-g.v[1]],l=[-f[1],f[0]],P=(s,t)=>[x+f[0]*s+l[0]*t,y+f[1]*s+l[1]*t],c='#24578f';B.box(...P(0,0),.43,f,.45,.45,.035,c);for(let k=0;k<4;k++)B.box(...P(-.215-k*.014,0),.53+k*.1,f,.025,.43-k*.02,.075,c);for(const e of[-.24,.24]){B.box(...P(-.02,e),.64,f,.43,.05,.03,c);B.box(...P(.19,e),.03,f,.036,.036,.61,c);B.box(...P(-.215,e),.03,f,.036,.036,.87,c)}
      B.box(...P(.05,-.6),0,f,.3,.3,.42,'#8b5a34');B.box(...P(0,-.62),.42,f,.09,.2,.13,'#2a2d31');B.cyl(...P(.12,-.5),.42,.03,.07,'#d9b98a',8);const m=B.mesh(std({}));grp.add(m);ctx.solids.push([P(0,-.75),P(0,.25)])}
    g.sq=new Squad(PP,POST[g.name].map(([s,o],i)=>person(...g.P(s,o),out,sit?{clip:'sit',clip2:null}:{k:i?4:3,tone:.55+i*.25})));grp.add(g.sq.g);
    g.men=g.sq.a.map((a,i)=>{const h=headOf(a),c=cap(h);grp.add(c);return{a,h,c,home:g.P(...POST[g.name][i]),stop:POST[g.name][i][2]==null?null:g.P(POST[g.name][i][2],-1.15),sit,look:0}});
    g.t=1;g.arm=true;g.hail=0}
  // simple barrier at Gate 3
  const boom=new THREE.Group();{const p=new Batch(),b=new Batch(),[x,y]=g3.P(-3,-.45);p.box(x,y,0,g3.u,.32,.32,1.12,'#7a4a33');g3.grp.add(p.mesh(M.paint));for(let k=0;k<12;k++)b.box(k*.5+.25,0,-.05,[1,0],.5,.07,.1,k%2?'#f2f2f0':'#c4281f',true);b.box(-.3,0,-.12,[1,0],.5,.2,.24,'#33383d',true);boom.add(b.mesh(std({roughness:.6})));boom.position.set(x,1.02,-y);boom.rotation.order='YXZ';boom.rotation.y=Math.atan2(g3.u[1],g3.u[0]);g3.grp.add(boom);ctx.solids.push([[x-.05,y],[x+.05,y]])}
  let up=0;

  // ---- arrow over the place to go to
  const arrow=new THREE.Group(),am=new THREE.MeshBasicMaterial({color:'#ffc21f',depthTest:false,transparent:true,opacity:.92,fog:false,toneMapped:false});{const a=new THREE.Mesh(new THREE.ConeGeometry(.75,1.3,4),am),b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,1.1,8),am);a.rotation.x=Math.PI;b.position.y=1.15;a.renderOrder=b.renderOrder=30;arrow.add(a,b);arrow.visible=false;scene.add(arrow)}
  let goal=null;const point=(x,y,r=6)=>{goal=[x,y,r]};
  const toShop=()=>{point(...TALK,4);say('The general store is on the right, along the road to the roundabout. Follow the yellow arrow.',5)},toGate2=()=>{point(g2.x,g2.y,7);say('Gate 2 is down the road to the left. Follow the yellow arrow.',5)};

  // ---- who may come in? null = yes
  const need=g=>g===g3&&!bag.got.gate3?'card':me.mode==='ride'&&!bag.helmet?'helmet':null;
  const who=g=>g.name+' guard';
  const showCard=g=>ask({name:who(g),text:pick('look',W.look),options:[{t:pick('excuse',W.excuse),go(){ask({name:who(g),text:pick('look',W.look)+'\n\n'+pick('ok',W.ok),options:[{t:'Thank you, sir!',go(){bag.got.gate3=true;keep();g.salute=2.6;bubble(()=>[g.men[0].a.x,g.men[0].a.y,2.15],'Salute! 🫡',3,'g'+g.name+0);if(need(g))g.arm=true}}]})}}]});
  const stopBox=g=>{g.arm=false;g.calm=5;const k=need(g);if(k==='card')ask({name:who(g),text:'Stop! Do you have an ID card?',options:bag.id?[{t:'Yes, here it is',go:()=>showCard(g)},{t:'One minute, I will find it'}]:[{t:'No...',go(){ask({name:who(g),text:pick('noCard',W.noCard),options:[{t:`Buy one at the general store near the roundabout, ${PRICE.idCard} coins`,go:toShop},{t:'Use another gate, they need no card',go:toGate2}]})}}]});
    else if(k==='helmet')ask({name:who(g),text:pick('noHelmet',W.noHelmet),options:[{t:`Buy one at the general store near the roundabout, ${PRICE.helmet} coins`,go:toShop},{t:'Park it, I will walk',go(){doc.getElementById('walk').click();say('Scooter parked. Now you are on foot.',3)}}]})};
  onBag(()=>{for(const g of G)g.arm=true});

  // ---- the closed line. game.js calls ctx.stop after every small step of the player, so frame time does not matter.
  // out = the player came from outside. Only then he is held, and only pushed back to the outside. The way out is never closed
  let out=true,px=me.x,py=me.y;
  const line=()=>me.mode==='ride'?-2.75:-1.95;
  const side=()=>{for(const g of G){const[s,o]=g.so(me.x,me.y);if(Math.abs(s)<g.w&&Math.abs(o)<4)return o<0}return!inside(me.x,me.y,BOUND)};
  ctx.stop=()=>{const far=Math.hypot(me.x-px,me.y-py)>2.5;px=me.x;py=me.y;if(me.mode==='fly'||me.x>600){out=true;return false}if(far){out=side();return false}
    for(const g of G){const[s,o]=g.so(me.x,me.y);if(Math.abs(s)>g.w||Math.abs(o)>4)continue;if(o>.6)out=false;else if(o<-3)out=true;else if(out&&o>line()&&need(g)){const b=Math.min(.4,o-line());me.x-=g.v[0]*b;me.y-=g.v[1]*b;me.v=0;px=me.x;py=me.y;g.hit=true;return true}return false}
    out=!inside(me.x,me.y,BOUND);return false};
  // the drone lands anywhere: after a flight the place decides
  let mode0=me.mode;

  // ---- the seller stands beside the place where you talk
  const shop=new THREE.Group();root.add(shop);
  const face=Math.atan2(sn[1],sn[0]),crew=new Squad(PP,[person(...S(.9,-.75),face,{k:4,clip:'idle',clip2:null,tone:.6,shirt:'#7a8a6a',shorts:'#3a3d42'})]),owner=crew.a[0];shop.add(crew.g);
  // wait = seconds until the card is ready, then = what happens after that
  let wait=0,then=null,ct=0,bt=2,cardT=0;
  const card=()=>{doc.getElementById('idcard')?.remove();const c=el('div',{id:'idcard',role:'status'},el('h3',{},'STUDENT (PROBABLY)'),el('div.r',{},el('div.f',{},el('i')),el('div',{},el('b',{},store.name||'Unknown Engineer'),'Department of Attendance Shortage',el('br'),'Roll no: ask my friend',el('br'),'Valid till: guard looks closely')),el('em',{},'FILLED IN BY HAND'));doc.body.append(c);cardT=4};
  const O='General store',nm=()=>store.name||'Unknown Engineer';
  const talk=()=>ask({name:O,text:pick('hello',W.hello),options:[{t:`I need an ID card, ${PRICE.idCard} coins`,go:idCard},{t:`Do you have a helmet? ${PRICE.helmet} coins`,go:lend},{t:'Just looking',go(){bubble(ownerAt,pick('idle',W.idle),4,'owner')}}]});
  const ownerAt=()=>[owner.x-sn[0]*-.2,owner.y-sn[1]*-.2,2.1];
  // the shop sells the blank card with cover and ribbon. The player fills it in, so the jokes are about the player
  function idCard(){if(bag.id)return ask({name:O,text:'You already have your card. It is round your neck.',options:[{t:'Oh. Right.'}]});
    ask({name:O,text:'Card, cover and ribbon. You fill it in yourself. What do you write as your name?',options:[{t:nm(),go:()=>photo('A good name.')},{t:'Topper Kumar',go:()=>photo('You look at your marks and write "'+nm()+'" instead.')},{t:'Principal',go:()=>photo('The guard knows the principal. You write "'+nm()+'" instead.')}]})}
  const photo=t=>ask({name:O,text:t+'\n\nNow the photo. Which one do you put on it?',options:[{t:'The blurry selfie from last night',go:()=>dept('Nobody can say it is not you.')},{t:'My 10th class photo',go:()=>dept('That was a long time ago. You take the blurry selfie from last night.')}]});
  const dept=t=>ask({name:O,text:t+'\n\nAnd your department?',options:[{t:'Department of Attendance Shortage',go:pay},{t:'I do not know, I never went',go(){ask({name:O,text:'Then you write: Department of Attendance Shortage.',options:[{t:'Yes, that is me',go:pay}]})}}]});
  const pay=()=>ask({name:O,text:`That makes ${PRICE.idCard} coins.`,options:[{t:`Buy it, ${PRICE.idCard} coins`,go(){if(bag.id)return;if(!pays(PRICE.idCard,'ID card'))return;bag.id=true;keep();/* paid and given in the same moment */say('You put the photo in the cover...',2);wait=2;then=()=>{card();bubble(ownerAt,'Here you are. Good luck with the lectures!',5,'owner');say('You got an ID card (sort of). Show it to the guards at Gate 3.',5);point(g3.x-g3.v[0]*2,g3.y-g3.v[1]*2,6)}}},{t:'Not now'}]});
  // takes the money once; if there is not enough, says how to earn it
  const pays=(n,why)=>{if(canPay(n))return spend(n,why);ask({name:O,text:`${n} coins, you have ${bag.coins}.\n\nEarn some: gold coins on the road, 10 for every new stamp, jobs in the Jobs list, or win the race to the bell. Gate 2 is free meanwhile.`,options:[{t:'I will be back, rich'}]});return false};
  function lend(){if(bag.helmet)return ask({name:O,text:'You already have one. Wear it when you ride.',options:[{t:'Oh. Yes.'}]});ask({name:O,text:`Yes, one is left. It has some scratches from the shelf, but it is strong. ${PRICE.helmet} coins.`,options:[{t:`Take it, ${PRICE.helmet} coins`,go(){if(bag.helmet||!pays(PRICE.helmet,'Helmet'))return;bag.helmet=true;keep();say('You got a helmet. You wear it when you ride the scooter.',5);bubble(ownerAt,'Ride slowly near the canteen.',5,'owner');if(bag.id&&!bag.got.gate3||me.mode==='ride')point(g3.x-g3.v[0]*2,g3.y-g3.v[1]*2,6)}},{t:'Not now',go(){bubble(ownerAt,'No problem. Then please walk.',4,'owner')}}]})}
  const spot={label:'Talk to the shopkeeper',x:TALK[0],y:TALK[1],r:2.3,start(){setTimeout(()=>{ctx.endMatch();talk()})},update(){},stop(){}};

  // ---- old scratched helmet on your own head
  let hm=null,hk=null,hh=null;const helmet=a=>{hk=a.kit;hh=headOf(a);if(hm)scene.remove(hm);const c=doc.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#8f1f1c';g.fillRect(0,0,256,128);g.fillStyle='#e9dfc6';g.fillRect(0,56,256,9);for(let i=0;i<60;i++){g.strokeStyle=i%3?'rgba(235,225,215,.55)':'rgba(30,10,10,.5)';g.lineWidth=.6+Math.random()*1.3;const x=Math.random()*256,y=Math.random()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*34,y+(Math.random()-.5)*16);g.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const mt=new THREE.MeshStandardMaterial({map:t,roughness:.4,side:THREE.DoubleSide}),R=[hh.rx+.045,.165,hh.rz+.045],gp=new THREE.Group(),add=(geo,m)=>{const q=new THREE.Mesh(geo,m);geo.scale(...R);geo.translate(hh.x,hh.top-.125,hh.z);q.frustumCulled=false;q.castShadow=true;q.matrixAutoUpdate=q.matrixWorldAutoUpdate=false;
      // your own person moves just before the picture is drawn, so the helmet is placed at the very last moment
      q.onBeforeRender=()=>{const p=mine();if(p?.kit!==hk)return;onHead(p,hh,q.matrixWorld);q.matrixWorld.elements[13]+=ctx.hero.g.position.y};gp.add(q)};
    add(new THREE.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI*.5),mt);add(new THREE.SphereGeometry(1,24,6,Math.PI/2+.95,Math.PI*2-1.9,Math.PI*.5,Math.PI*.2),mt);add(new THREE.SphereGeometry(1.06,18,4,Math.PI/2-.9,1.8,Math.PI*.36,Math.PI*.13),shine);gp.visible=false;scene.add(gp);hm=gp};
  const mine=()=>window.__g?.ui?.hero?.person?.a||ctx.hero?.a[0];

  const steer=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);let shown=null;
  const update=(dt,now)=>{const cx=cam.position.x,cy=-cam.position.z,low=cam.position.y<120,playing=startBox.hidden,free=playing&&!talking()&&!hud.classList.contains('match')&&me.mode!=='fly'&&doc.getElementById('cap').hidden;/* not in the guided tour */
    if(me.mode!==mode0){if(mode0==='fly')out=side();mode0=me.mode;for(const g of G)g.arm=true}
    // helmet and visor
    const rides=playing&&me.mode==='ride'&&bag.helmet&&ctx.hero;const hv=!!(rides&&ctx.hero.g.visible);if(hv){const a=mine();if(a&&a.kit!==hk)helmet(a)}if(hm)hm.visible=hv;const vis=!!rides&&!hv&&!hud.classList.contains('match')&&!hud.hidden&&doc.getElementById('cap').hidden;if(vis!==shown){shown=vis;visor.hidden=!vis}
    if(cardT>0&&(cardT-=dt)<=0)doc.getElementById('idcard')?.remove();
    if(goal){const d=Math.hypot(me.x-goal[0],me.y-goal[1]);if(d<goal[2]){goal=null;arrow.visible=false}else{arrow.visible=playing;const k=Math.max(1,Math.min(5,d/22));arrow.scale.setScalar(k);arrow.position.set(goal[0],5.4+k*1.2+Math.sin(now*3)*.3*k,-goal[1]);arrow.rotation.y=now*1.5}}
    for(const g of G){const d=Math.hypot(cx-g.x,cy-g.y);g.grp.visible=low&&d<110;if(!g.grp.visible)continue;
      const[s,o]=g.so(me.x,me.y),near=Math.abs(s)<g.w+1.5&&o<.6&&o>-8&&me.x<600&&me.mode!=='fly',no=playing&&near&&out&&need(g);g.calm=Math.max(0,(g.calm||0)-dt);g.hail-=dt;g.salute=Math.max(0,(g.salute||0)-dt);
      const mid=g.men[0],say2=(t,sec=3.5)=>{const m=g.men[g.turn=((g.turn||0)+1)%g.men.length],id='g'+g.name+g.men.indexOf(m);if(g.men.length>1)hush('g'+g.name+(1-g.men.indexOf(m)));bubble(()=>[m.a.x,m.a.y,m.sit?1.75:2.15],t,sec,id);g.hail=7};
      if(free&&no&&Math.abs(s)<g.w&&o>line()-1.1&&g.arm)stopBox(g);else if(g.hit&&free&&no&&!g.calm&&g.hail<=0){say2(no==='card'?pick('wait',W.wait):pick('noHelmet',W.noHelmet));g.calm=4}g.hit=false;
      if(!near&&d>9)g.arm=true;
      // a friendly word when you may pass
      if(free&&!no&&!g.salute&&g.hail<=0&&Math.abs(s)<g.w&&Math.abs(o)<4.5){if(!g.met){g.met=true;say2(me.mode==='ride'&&bag.helmet?pick('helmet',W.helmet):g===g3?pick('pass',bag.got.gate3?W.pass:W.gate):g===g2?pick('gate2',W.gate2):pick('gate',W.gate))}}else if(Math.abs(o)>9||Math.abs(s)>14)g.met=false;
      g.t+=dt;if(g.t<(d<30?.02:.1))continue;const t=Math.min(.12,g.t);g.t=0;
      g.men.forEach((m,i)=>{const a=m.a,to=no&&m.stop?m.stop:m.home,dx=to[0]-a.x,dy=to[1]-a.y,l=Math.hypot(dx,dy),close=playing&&Math.hypot(me.x-a.x,me.y-a.y)<8&&me.mode!=='fly',at=Math.atan2(me.y-a.y,me.x-a.x);
        if(!m.sit){if(l>.06){const v=Math.min(l,2.2*t);a.x+=dx/l*v;a.y+=dy/l*v;a.f=steer(a.f,Math.atan2(dy,dx),t*9);a.mix=Math.min(1,a.mix+t*6)}else{a.f=steer(a.f,no&&close?at:g.out+(i?-.12:.12),t*6);a.mix=Math.max(0,a.mix-t*6)}a.rate=a.mix>.3?1.9:1;
          // one hand up: stop sign, or a salute
          const q=no&&l<.1?[-.12,1.42,.48]:g.salute>0?[-.14,1.74,.12]:null;if(q){const c=Math.cos(a.f),n=Math.sin(a.f);m.p=(m.p||new THREE.Vector3()).set(a.x+c*q[2]-n*q[0],a.h+q[1],-(a.y+n*q[2]+c*q[0]));a.R={w:m.w=Math.min(1,(m.w||0)+t*5),p:m.p}}else{m.w=Math.max(0,(m.w||0)-t*5);a.R=m.w>0&&m.p?{w:m.w,p:m.p}:null}}
        const rel=Math.atan2(Math.sin(at-a.f),Math.cos(at-a.f));m.look+=((close&&Math.abs(rel)<1.5?rel*.75:.45*Math.sin(now*.31+i*2))-m.look)*Math.min(1,t*4);a.look=m.look;a.pitch=m.sit&&!close?.22:.03});
      g.sq.update(t);for(const m of g.men)onHead(m.a,m.h,m.c.matrix);
      if(g===g3){const open=!need(g)||!out||!playing;up+=((open?1.38:0)-up)*Math.min(1,t*3);boom.rotation.z=up}}
    // general store
    if(wait>0&&(wait-=dt)<=0){const f=then;then=null;f?.()}
    const d=Math.hypot(cx-SH[0],cy-SH[1]);shop.visible=low&&d<120;if(!shop.visible)return;
    if(d<55){ct+=dt;if(ct>.04){const a=Math.atan2(me.y-owner.y,me.x-owner.x),rel=Math.atan2(Math.sin(a-face),Math.cos(a-face));owner.look+=((d<9&&Math.abs(rel)<1.4?rel*.7:.3*Math.sin(now*.4))-owner.look)*Math.min(1,ct*4);crew.update(ct);ct=0}}
    if(free&&d<13&&(bt-=dt)<=0){bt=13;bubble(ownerAt,pick('owner',W.owner),4.5,'owner')}};
  ctx.gates=G;ctx.bag=bag;ctx.gateStart=START;ctx.shopAt=S;return{always:true,c:[g3.x,g3.y],update,play:[spot]}}
