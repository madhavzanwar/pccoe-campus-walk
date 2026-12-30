// The funny gates and the copy shop beside Gate 3.
// Gate 3 asks for an ID card, every gate asks a scooter rider for a helmet, and LAST MINUTE XEROX (invented) solves both problems.
// Map metres: x = east, y = north. At a gate: s = metres along the gate, o = metres to the inside (below 0 = outside).
import {PRICE,spend,canPay} from './money.js';
import {Batch,C,sign,inside} from '../build.js';
import {GATES,BOUND} from '../campus.js';
import {SCOOTS} from '../details.js';
import {Squad} from '../athlete.js';
import {ask,bubble,hush,bag,keep,onBag,talking} from './talk.js';
import {store,el} from '../ui/store.js';

// ---- words. pick() never gives the same line twice in a row
const last={},pick=(id,l)=>{let i=Math.random()*l.length|0;if(i===last[id])i=(i+1)%l.length;last[id]=i;return l[i]};
const W={
 noCard:['No card? Then who are you? Google does not know. I also do not know.','No ID card, no entry. Rule is rule. Even my own son shows me his card.','"I forgot it at home." Today I heard this 214 times. You are number 215.','Beta, without a card you are only a tourist.','Your face says student. Your attendance says visitor.','I cannot let you in. The CCTV is on, and today it is really working.'],
 wait:['Card first, then college.','I am standing here since 6 in the morning. You will not win.','Arre, where are you going?','Stop stop stop. Card?','No card, no Gate 3.','Try Gate 2. He is always in a good mood.'],
 look:['This photo... is this a photocopy of a photocopy?','Why is there a thumb in the photo?','"Department of Attendance Shortage"? Very big department, I know it.','The card is still warm. When was it made, 2 minutes ago?','It says "100% ORIGINAL (COPY)". Hmm. At least it is honest.'],
 excuse:['Sir, the printer was low on ink.','Sir, it is a limited edition.','Sir, in real life I also look blurry.','Sir, that is the new digital look.','Sir, please do not touch, the ink is wet.'],
 ok:['Hmm... stamp is there, plastic is there. All correct! Go, go.','My eyes are weak and my tea is getting cold. Go inside.','Better quality than my own card. Welcome, sir!','Fine. But who laminates a selfie? Go.','I have seen nothing. You have seen nothing. Go.'],
 pass:['Welcome back, Mr. Photocopy!','Salute! How is the printer?','Go go, the lecture started yesterday.','Blurry sir has come!','Your card is dry now?','Full attendance today? Impossible.'],
 noHelmet:['No helmet, no entry! Your hair style is not a helmet.','No helmet, no entry! Your head has the whole syllabus in it. Protect it.','No helmet, no entry! "College is very near" is not a helmet.','No helmet, no entry! Even my cap is safer than your plan.','No helmet, no entry! The scooter can be repaired. You have your exams.'],
 helmet:['Helmet! 👍 Super.','👍 Look at this, a responsible student!','👍 Nice helmet. Whose father in law?','👍 Safe ride. Slow near the canteen.','👍 Hero! Now also attend the lecture.'],
 gate2:['Card? What card? Go, go.','Gate 3 sent you, na? He is too serious.','Come in, come in. I am only here for the breeze.','I checked you with my eyes. All good.','Entry is free. Exit is after 4 years.','If anybody asks, I was awake.'],
 gate:['Good morning! Lecture or canteen?','Walk slowly, the marks will not run away.','Late again? I did not see anything.','Submission today? I can see it on your face.','Welcome. The canteen has fresh samosa.'],
 owner:['One rupee one side, two rupees full tension.','Submission is tomorrow? Then the queue is till tomorrow.','Black and white only. Colour is for final years.','Pen drive has virus. Student also has virus.','I have copied more notes than all toppers together.','Spiral binding makes every project look finished.','Do not write the name yet. First copy, then name.'],
 student:['He is copying my friend\'s copy of my copy.','Bhaiya, 40 pages, 2 minutes, please!','Submission was yesterday. I am still positive.','I need page 7. He printed page 7 seven times.','This file is my whole semester.','I came for one print. That was on Monday.'],
 hello:['Come, come! Xerox, print, lamination, life advice. What do you want?','Yes boss, tell me. Fast, the machine is getting cold.','Welcome! If it is on paper, I can make it two.','Tell me. Assignment? Notes? Somebody else\'s notes?','Yes? If it is urgent, it is one rupee. If it is not urgent, also one rupee.'],
 idle:['Looking is free. Copy of looking is one rupee.','See, see. The stapler is also famous.','No problem. Everybody comes back before submission.','Take your time. The machine also takes its time.','Fine. Do not touch the big one, it bites.']
};

// ---- gates. in: arrow to the inside, w: half of the zone that is watched
const U={'Side gate':[.79,-.61],'Gate 1':[.79,-.61],'Gate 2':[.83,-.56],'Gate 3':[.814,-.581],'Gate 4':[.977,.214]};
const G=GATES.map(([name,x,y])=>{const u=U[name];let v=[-u[1],u[0]];if(!inside(x+v[0]*4+u[0],y+v[1]*4+u[1],BOUND))v=[-v[0],-v[1]];return{name,x,y,u,v,w:name==='Side gate'?5.6:7.5,P:(s,o)=>[x+u[0]*s+v[0]*o,y+u[1]*s+v[1]*o],so:(a,b)=>[(a-x)*u[0]+(b-y)*u[1],(a-x)*v[0]+(b-y)*v[1]]}});
const g3=G.find(g=>g.name==='Gate 3'),g2=G.find(g=>g.name==='Gate 2');
export const START=[...g3.P(0,-9),g3.x,g3.y];
// ---- shop: on the right when you stand outside Gate 3, at the corner behind the small lane. s = to the right for a customer who looks at it, o = into the shop
const SH=[56.6,-213.6],sn=[-.5,-.866],su=[.866,-.5],S=(s,o)=>[SH[0]+su[0]*s-sn[0]*o,SH[1]+su[1]*s-sn[1]*o],HW=2.6,DP=4.1;
SCOOTS.push([...S(-4,-.6),Math.atan2(-sn[1],-sn[0])+.15]);
// no trees in the shop or in front of the gate (used by game.js)
export const clear=(x,y)=>Math.hypot(x-SH[0],y-SH[1])<7.5||Math.hypot(x-S(0,-6)[0],y-S(0,-6)[1])<5||Math.hypot(x-START[0],y-START[1])<7;

const css=`#idcard{position:fixed;left:50%;top:18%;z-index:40;width:min(330px,86vw);transform:translateX(-50%) rotate(-4deg);background:#fdfcf4;color:#16202e;border-radius:14px;padding:14px 16px 12px;box-shadow:0 14px 40px rgba(0,0,0,.45);font:600 14px/1.35 Inter,system-ui,sans-serif;pointer-events:none}
#idcard h3{margin:0 0 10px;font-size:15px;text-align:center}#idcard .r{display:flex;gap:12px}#idcard .f{flex:none;width:84px;height:100px;border-radius:6px;overflow:hidden;background:#9fc0d8}#idcard .f i{display:block;width:100%;height:100%;filter:blur(5px);background:radial-gradient(ellipse 22px 27px at 58% 44%,#b98058 98%,#0000),radial-gradient(ellipse 27px 28px at 57% 33%,#1d1512 98%,#0000),radial-gradient(ellipse 44px 34px at 55% 100%,#7c94bd 98%,#0000)}
#idcard b{display:block;font-size:18px;overflow-wrap:anywhere}#idcard em{display:block;margin-top:10px;text-align:center;font:800 21px/1.1 Inter,system-ui,sans-serif;color:#d11f1f;transform:rotate(-3deg)}
@media(max-width:820px) and (min-height:481px){#idcard{top:300px;left:calc(50% - 30px);width:min(300px,76vw)}}
@media(max-height:480px) and (min-width:700px){#idcard{top:120px;left:calc(50% + 110px);width:280px}}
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
  const toShop=()=>{point(...S(-.6,-1),4);say('The Xerox shop is on the right side of Gate 3. Follow the yellow arrow.',5)},toGate2=()=>{point(g2.x,g2.y,7);say('Gate 2 is down the road to the left. Follow the yellow arrow.',5)};

  // ---- who may come in? null = yes
  const need=g=>g===g3&&!bag.got.gate3?'card':me.mode==='ride'&&!bag.helmet?'helmet':null;
  const who=g=>g.name+' guard';
  const showCard=g=>ask({name:who(g),text:pick('look',W.look),options:[{t:pick('excuse',W.excuse),go(){ask({name:who(g),text:pick('look',W.look)+'\n\n'+pick('ok',W.ok),options:[{t:'Thank you, sir!',go(){bag.got.gate3=true;keep();g.salute=2.6;bubble(()=>[g.men[0].a.x,g.men[0].a.y,2.15],'Salute! 🫡',3,'g'+g.name+0);if(need(g))g.arm=true}}]})}}]});
  const stopBox=g=>{g.arm=false;g.calm=5;const k=need(g);if(k==='card')ask({name:who(g),text:'Stop! Do you have an ID card?',options:bag.id?[{t:'Yes, here it is',go:()=>showCard(g)},{t:'One minute, I will find it'}]:[{t:'No...',go(){ask({name:who(g),text:pick('noCard',W.noCard),options:[{t:`Buy one at the Xerox shop on the right, ${PRICE.idCard} coins`,go:toShop},{t:'Use another gate, they need no card',go:toGate2}]})}}]});
    else if(k==='helmet')ask({name:who(g),text:pick('noHelmet',W.noHelmet),options:[{t:`Buy one at the Xerox shop next to Gate 3, ${PRICE.helmet} coins`,go:toShop},{t:'Park it, I will walk',go(){doc.getElementById('walk').click();say('Scooter parked. Now you are on foot.',3)}}]})};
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

  // ---- the shop
  const shop=new THREE.Group(),glow={value:.1};root.add(shop);
  {const B=new Batch(),I=new Batch(),L=new Batch(),wall='#e9dfc6',b=(q,s,o,h,l,d,t,c,n)=>q.box(...S(s,o),h,su,l,d,t,c,n);
    b(B,0,.9,0,HW*2+1.4,DP+3.2,.05,'#a9a59a');b(I,0,DP/2+.1,.05,HW*2-.2,DP-.2,.03,'#c9c3b2');
    for(const e of[-1,1]){b(B,e*(HW-.09),DP/2,.05,.18,DP,3.1,wall);b(I,e*(HW-.19),DP/2,.05,.02,DP-.2,2.9,'#cfe0d8')}b(B,0,DP-.09,.05,HW*2,.18,3.1,wall);b(I,0,DP-.19,.05,HW*2-.4,.02,2.9,'#cfe0d8');
    b(B,0,DP/2-.1,3.15,HW*2+.3,DP+.5,.14,'#b9b4a6',true);b(I,0,DP/2,3.12,HW*2-.3,DP-.3,.03,'#f1efe6',true);b(B,0,.09,2.62,HW*2,.18,.55,wall,true);
    b(B,0,.0,2.45,HW*2-.3,.3,.3,'#8d959b',true);for(const e of[-1,1])b(B,e*(HW-.2),.02,.05,.06,.1,2.45,'#7b8388');for(let k=0;k<5;k++)b(B,0,-.155,2.48+k*.055,HW*2-.32,.012,.02,'#6d757b',true);// rolled up shutter
    b(B,0,-.35,3.29,HW*2+.3,1.2,.05,'#3f6f8f',true);
    // counter with glass front, things on it
    b(I,-.85,.45,.08,3,.5,.95,'#8a5f3c');b(I,-.85,.45,1.03,3.1,.6,.05,'#e8e2d2');b(I,-.85,.19,.3,2.8,.02,.6,'#a8c4cc');for(let k=0;k<14;k++)b(I,-2.1+k*.19,.175,.36+(k%3)*.17,.13,.01,.12,['#c4281f','#e9c33c','#24578f','#2f7a4b','#f2f2f0'][k%5]);
    for(const[s,h,c]of[[-1.95,.22,'#f6f5ef'],[-1.6,.13,'#fbfaf5'],[-.05,.18,'#f3f1e6']])b(I,s,.5,1.08,.23,.32,h,c);b(I,-1.6,.5,1.21,.2,.28,.03,'#c4281f');b(I,.3,.42,1.08,.09,.2,.07,'#c4281f');I.cyl(...S(-1.2,.35),1.08,.045,.11,'#24578f',10);for(let k=0;k<5;k++)I.cyl(...S(-1.23+k*.015,.33+k%2*.03),1.16,.005,.11,['#c4281f','#16181b','#24578f'][k%3],5);
    // big copy machine: body, paper trays, glass, lid, screen, paper that comes out
    const cp=(s,o,k,c,d)=>{b(I,s,o,.1,1.05*k,.72*k,.85*k,c);for(let i=0;i<3;i++){b(I,s,o-.365*k,.16+i*.22*k,.92*k,.03,.18*k,d);b(I,s,o-.385*k,.24+i*.22*k,.2*k,.03,.03,'#5d666d')}b(I,s,o,.1+.85*k,1.1*k,.76*k,.1,d);b(I,s-.62*k,o,.62*k,.28*k,.5*k,.03,d);b(I,s-.62*k,o,.65*k,.2*k,.34*k,.03,'#fbfaf5');b(I,s+.3*k,o-.4*k,.98*k,.36*k,.1,.05,'#20262b')};
    cp(1.65,1.05,1.05,'#dfe2e0','#b9c0c2');b(I,1.65,1.42,1.12,1.02,.06,.42,'#cfd4d4');b(I,1.97,.62,1.09,.2,.02,.09,'#4fb0e0');cp(-1.75,3.2,.9,'#cfc8b0','#aaa48f');b(I,-1.75,3.25,.98,.95,.62,.09,'#b8b19a');b(I,-1.75,3.1,1.07,.5,.36,.24,'#c79a62');
    // computer table
    b(I,.35,3.45,.72,1.3,.6,.04,'#8a5f3c');for(const e of[-.6,.6])b(I,.35+e,3.45,.08,.05,.55,.64,'#6d4a2e');b(I,.3,3.55,.76,.2,.16,.12,'#1c1f22');b(I,.3,3.56,.86,.56,.05,.36,'#1c1f22');b(I,.3,3.53,.89,.5,.01,.3,'#6fb4e6');b(I,.3,3.28,.76,.44,.15,.025,'#d8d6cc');b(I,.8,3.4,.1,.2,.45,.42,'#cfc9b6');b(I,1.75,3.5,.1,.9,.5,.7,'#c79a62');b(I,1.75,3.5,.8,.7,.4,.45,'#d8ab70');
    // shelves with files and paper
    for(let r=0;r<3;r++){b(I,0,DP-.36,1.55+r*.45,4.6,.32,.03,'#8a5f3c');for(let k=0;k<30;k++)if((k*7+r*3)%11)b(I,-2.15+k*.148,DP-.36,1.58+r*.45,(k+r)%6===5?.13:.07,.24,.22+(k*5+r)%4*.03,['#24578f','#c4281f','#2f7a4b','#e9c33c','#f2f2f0','#5b2430','#1d2536'][(k*3+r)%7])}
    // pens, sachets and files hang on strips at the front
    for(let k=0;k<8;k++){const s=-2.25+k*.33;b(I,s,.16,1.72,.015,.01,.74,'#d8d8d2');for(let j=0;j<6;j++)b(I,s+(j%2?.03:-.03),.14,1.74+j*.115,k%3===1?.05:.1,.012,.09,['#24578f','#c4281f','#e9c33c','#2f7a4b','#e07ab0','#f2f2f0'][(k+(k%2?j:0))%6])}
    // extension board with too many plugs, wires, stool, bin, notice pole
    b(I,.95,.72,1.2,.08,.06,.02,'#fff');b(B,2.35,-.14,1.15,.34,.04,.13,'#f2f0e8');for(let k=0;k<4;k++)b(B,2.23+k*.08,-.18,1.18,.05,.06,.06,['#16181b','#c4281f','#16181b','#f2f2f0'][k]);b(B,2.35,-.14,.05,.02,.02,1.1,'#16181b');
    B.cyl(...S(-2.2,-1.1),.05,.02,.42,'#7b8388',6);for(const[x,y]of[[-.12,-.12],[.12,-.12],[0,.14]])B.cyl(...S(-2.2+x,-1.1+y),.05,.016,.44,'#7b8388',6);B.cyl(...S(-2.2,-1.1),.48,.17,.04,'#b3202a',14);B.cyl(...S(2.95,-.4),.05,.17,.42,'#2f7a4b',12,.21);
    for(const o of[1,2.7]){b(L,-.4,o,2.98,1.25,.05,.045,'#ffffff',true)}
    const im=std({roughness:.75});im.onBeforeCompile=s=>{s.uniforms.uG=glow;s.fragmentShader='uniform float uG;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uG;')};
    const lm=new THREE.MeshStandardMaterial({color:'#f4f6f4',emissive:'#f2fbff',emissiveIntensity:1.4});shop.add(B.mesh(M.plain||std({})),I.mesh(im),L.mesh(lm,false));shop.lm=lm;
    const put=(m,s,o,h)=>{const[x,y]=S(s,o);m.position.set(x,h,-y);m.rotation.y=Math.atan2(sn[0],-sn[1]);m.material.emissive?.set('#ffffff');if(m.material.map&&m.material.emissive){m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=.12}(shop.signs||=[]).push(m);shop.add(m);return m};
    b(B,0,0,0,.01,.01,.01,wall);const fr=new Batch();fr.box(...S(0,-.02),3.34,su,HW*2+.1,.1,1.3,'#1d3f8f',true);shop.add(fr.mesh(std({})));
    put(sign('',5.1,.86,{bg:'#f7d417',ink:'#b3150f',lines:['LAST MINUTE XEROX','& STATIONERY']}),0,-.08,4.15);
    put(sign('',1.15,.62,{bg:'#ffffff',ink:'#c4281f',lines:['XEROX','Rs 1']}),1.8,-.02,2.05);
    put(sign('',2.3,.3,{bg:'#1c5fae',ink:'#ffffff',lines:['PRINT OUT, LAMINATION, SPIRAL BINDING']}),-1.2,-.02,2.92);
    put(sign('',2.2,.3,{bg:'#fff7d8',ink:'#16202e',lines:['Assignment submitted late? We understand.']}),1.25,-.02,2.92);
    put(sign('',1.5,.26,{bg:'#f2f2f0',ink:'#16202e',lines:['No credit. Only stress.']}),-1.2,.12,.62)}
  // green light of the big machine
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.09,.02,.66),new THREE.MeshBasicMaterial({color:'#7dffa0',toneMapped:false})),beam=new THREE.Mesh(new THREE.PlaneGeometry(1,.7),new THREE.MeshBasicMaterial({color:'#4dff86',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));lamp.visible=beam.visible=false;lamp.rotation.y=beam.rotation.y=Math.atan2(su[1],su[0]);beam.rotation.order='YXZ';beam.rotation.x=-1.1;shop.add(lamp,beam);
  {const p=[S(-HW,0),S(HW,0),S(HW,DP),S(-HW,DP)],c=S(0,DP/2);ctx.blocks.push({p,h:3.6,c,r:Math.hypot(HW,DP/2)+2})}
  ctx.solids.push([S(-2.25,-1.1),S(-2.15,-1.1)],[S(2.9,-.4),S(3,-.4)]);
  const face=Math.atan2(sn[1],sn[0]),crew=new Squad(PP,[person(...S(-.75,1.15),face,{k:4,clip:'idle',clip2:null,tone:.6,shirt:'#c9772e',shorts:'#3a3d42'}),person(...S(.62,-1.2),face+Math.PI-.5,{k:3,clip:'talk',clip2:null,tone:.45,shirt:'#4a7fb0',shorts:'#27303f'})]),[owner,buyer]=crew.a;shop.add(crew.g);
  // copy = seconds the machine still works, then = what happens after it
  let copy=0,next=6,then=null,ct=0,bt=2,turn=0,cardT=0;const run=(s,f)=>{copy=s;then=f||null};
  const card=()=>{doc.getElementById('idcard')?.remove();const c=el('div',{id:'idcard',role:'status'},el('h3',{},'STUDENT (PROBABLY)'),el('div.r',{},el('div.f',{},el('i')),el('div',{},el('b',{},store.name||'Unknown Engineer'),'Department of Attendance Shortage',el('br'),'Roll no: ask my friend',el('br'),'Valid till: guard looks closely')),el('em',{},'100% ORIGINAL (COPY)'));doc.body.append(c);cardT=4};
  const O='Xerox shop owner',nm=()=>store.name||'Unknown Engineer';
  const talk=()=>ask({name:O,text:pick('hello',W.hello),options:[{t:`I need an ID card (a fake one), ${PRICE.idCard} coins`,go:fake},{t:`Can I get a helmet? ${PRICE.helmet} coins`,go:lend},{t:'Just looking',go(){bubble(ownerAt,pick('idle',W.idle),4,'owner')}}]});
  const ownerAt=()=>[owner.x-sn[0]*-.2,owner.y-sn[1]*-.2,2.1];
  function fake(){if(bag.id)return ask({name:O,text:'Again? One fake is a joke. Two fakes is a business. You already have your card.',options:[{t:'Right. Sorry, boss.'}]});if(copy>0&&then)return ask({name:O,text:'It is printing! Do not look at the machine, it gets shy.'});
    ask({name:O,text:'Shhh! Not "fake". We say "creative". Which name should I print?',options:[{t:nm(),go:()=>photo('Good name. I will make only one spelling mistake.')},{t:'Topper Kumar',go:()=>photo('Nobody will believe that. I am printing "'+nm()+'".')},{t:'Principal',go:()=>photo('Arre, the guard knows the principal! I am printing "'+nm()+'".')}]})}
  const photo=t=>ask({name:O,text:t+'\n\nNow the photo. You have one?',options:[{t:'This blurry selfie from last night',go:()=>dept('Perfect. Blurry is good. Nobody can say it is not you.')},{t:'My 10th class photo',go:()=>dept('This is a baby. I am using the blurry selfie from your phone.')}]});
  const dept=t=>ask({name:O,text:t+'\n\nAnd which department?',options:[{t:'Department of Attendance Shortage',go:pay},{t:'I do not know, I never went',go(){ask({name:O,text:'Ah! Department of Attendance Shortage. Our biggest one.',options:[{t:'Yes, that is me',go:pay}]})}}]});
  const pay=()=>ask({name:O,text:`Ready to print. ${PRICE.idCard} coins, cash only. Placement is too far away.`,options:[{t:`Print it, ${PRICE.idCard} coins`,go(){if(bag.id)return;if(!pays(PRICE.idCard,'Fake ID card'))return;bag.id=true;keep();/* paid and given in the same moment */say('Copying... please do not breathe.',3);run(3,()=>{card();bubble(ownerAt,'Fresh and hot! Do not bend it.',5,'owner');say('You got an ID card (sort of). Show it to the guards at Gate 3.',5);point(g3.x-g3.v[0]*2,g3.y-g3.v[1]*2,6)})}},{t:'Not now'}]});
  // takes the money once; if there is not enough, says how to earn it
  const pays=(n,why)=>{if(canPay(n))return spend(n,why);ask({name:O,text:`${n} coins, you have ${bag.coins}. My machine does not run on promises.\n\nEarn some: gold coins on the road, 10 for every new stamp, jobs in the Jobs list, or win the race to the bell. Gate 2 is free meanwhile.`,options:[{t:'I will be back, rich'}]});return false};
  function lend(){if(bag.helmet)return ask({name:O,text:'You already have it! It is on your head, or it should be.',options:[{t:'Oh. Yes.'}]});ask({name:O,text:`I have one. Old, scratched, but strong. ${PRICE.helmet} coins. It was my father in law's.`,options:[{t:`Take it, ${PRICE.helmet} coins`,go(){if(bag.helmet||!pays(PRICE.helmet,'Helmet'))return;bag.helmet=true;keep();say('You got a helmet. You wear it when you ride the scooter.',5);bubble(ownerAt,'If he calls, you never saw me.',5,'owner');if(bag.id&&!bag.got.gate3||me.mode==='ride')point(g3.x-g3.v[0]*2,g3.y-g3.v[1]*2,6)}},{t:'It smells of 1987. No.',go(){bubble(ownerAt,'That is the smell of safety.',4,'owner')}}]})}
  const spot={label:'Talk to the shop owner',x:S(-.6,-1.1)[0],y:S(-.6,-1.1)[1],r:2.3,start(){setTimeout(()=>{ctx.endMatch();talk()})},update(){},stop(){}};

  // ---- old scratched helmet on your own head
  let hm=null,hk=null,hh=null;const helmet=a=>{hk=a.kit;hh=headOf(a);if(hm)scene.remove(hm);const c=doc.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#8f1f1c';g.fillRect(0,0,256,128);g.fillStyle='#e9dfc6';g.fillRect(0,56,256,9);for(let i=0;i<60;i++){g.strokeStyle=i%3?'rgba(235,225,215,.55)':'rgba(30,10,10,.5)';g.lineWidth=.6+Math.random()*1.3;const x=Math.random()*256,y=Math.random()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*34,y+(Math.random()-.5)*16);g.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const mt=new THREE.MeshStandardMaterial({map:t,roughness:.4,side:THREE.DoubleSide}),R=[hh.rx+.045,.165,hh.rz+.045],gp=new THREE.Group(),add=(geo,m)=>{const q=new THREE.Mesh(geo,m);geo.scale(...R);geo.translate(hh.x,hh.top-.125,hh.z);q.frustumCulled=false;q.castShadow=true;q.matrixAutoUpdate=q.matrixWorldAutoUpdate=false;
      // your own person moves just before the picture is drawn, so the helmet is placed at the very last moment
      q.onBeforeRender=()=>{const p=mine();if(p?.kit!==hk)return;onHead(p,hh,q.matrixWorld);q.matrixWorld.elements[13]+=ctx.hero.g.position.y};gp.add(q)};
    add(new THREE.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI*.5),mt);add(new THREE.SphereGeometry(1,24,6,Math.PI/2+.95,Math.PI*2-1.9,Math.PI*.5,Math.PI*.2),mt);add(new THREE.SphereGeometry(1.06,18,4,Math.PI/2-.9,1.8,Math.PI*.36,Math.PI*.13),shine);gp.visible=false;scene.add(gp);hm=gp};
  const mine=()=>window.__g?.ui?.hero?.person?.a||ctx.hero?.a[0];

  const steer=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);let shown=null;
  const update=(dt,now)=>{const cx=cam.position.x,cy=-cam.position.z,low=cam.position.y<120,playing=startBox.hidden,free=playing&&!talking()&&!hud.classList.contains('match')&&me.mode!=='fly';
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
    // shop
    const d=Math.hypot(cx-SH[0],cy-SH[1]);if(copy>0){copy-=dt;if(copy<=0){const f=then;then=null;next=5+Math.random()*7;f?.()}}
    shop.visible=low&&d<170;if(!shop.visible)return;
    const night=ctx.time();glow.value=[.16,.3,.62,.3][night];shop.lm.emissiveIntensity=[.7,1.3,2.2,1.4][night];for(const m of shop.signs)if(m.material.emissiveMap)m.material.emissiveIntensity=[.05,.15,.4,.15][night];
    if(copy<=0&&(next-=dt)<=0)run(2.2);const on=copy>0;lamp.visible=beam.visible=on;if(on){const p=S(1.65+Math.sin(now*3.2)*.42,1.02);lamp.position.set(p[0],1.105,-p[1]);beam.position.set(S(1.65,1.02)[0],1.28,-S(1.65,1.02)[1]);beam.material.opacity=.16+.1*Math.abs(Math.sin(now*3.2))}
    if(d<55){ct+=dt;if(ct>.04){const a=Math.atan2(me.y-owner.y,me.x-owner.x),rel=Math.atan2(Math.sin(a-face),Math.cos(a-face));owner.look+=((d<9&&Math.abs(rel)<1.4?rel*.7:on?-.8:.3*Math.sin(now*.4))-owner.look)*Math.min(1,ct*4);crew.update(ct);ct=0}}
    if(free&&d<13&&(bt-=dt)<=0){bt=6.5;turn^=1;if(turn)bubble(ownerAt,pick('owner',W.owner),4.5,'owner');else bubble(()=>[buyer.x,buyer.y,2.12],pick('student',W.student),4.5,'buyer')}};
  ctx.gates=G;ctx.bag=bag;ctx.gateStart=START;ctx.shopAt=S;return{always:true,c:[g3.x,g3.y],update,play:[spot]}}
