// The small canteen on the ground floor of Girls hostel no. 2: the front outside and the room behind its door. Open to everybody.
// Nothing is known about the inside, so all of it is a guess (docs/FACTS.md). Food, prices and buying come from canteen.js (ctx.foodShop).
// Room numbers below are metres from the middle of the room: x east, y north. Counter at the north end, door at the south end.
import * as THREE from 'three';
import {Batch} from './build.js';
import {local} from './athlete.js';
import {fanGeo} from './details.js';
import {PRICE} from './fun/money.js';
const {PI,sin,cos,hypot,atan2}=Math;

export async function build(ctx){
const {scene,M,solids,ROOMS,sign}=ctx,r=ROOMS.find(q=>q.id==='gcan');if(!r||!ctx.foodShop)return null;
const [X,Y]=r.c,W=r.w/2,D=r.d/2,H=r.h,g=new THREE.Group(),u=[1,0],B=new Batch(),L=new Batch(),P=new Batch(),T=new Batch();r.g.add(g);
const b=(x,y,h,l,d,k,c,w=u)=>B.box(X+x,Y+y,h,w,l,d,k,c,true),cy=(x,y,h,rad,k,c,n=12,r2)=>B.cyl(X+x,Y+y,h,rad,k,c,n,r2);
const wallIn=(x0,y0,x1,y1)=>solids.push([[X+x0,Y+y0],[X+x1,Y+y1]]),block=(x0,y0,x1,y1)=>{wallIn(x0,y0,x1,y0);wallIn(x1,y0,x1,y1);wallIn(x1,y1,x0,y1);wallIn(x0,y1,x0,y0)};
const txt=(to,x,y,h,w,k,n,o,z)=>{const m=sign('',w,k,o);if(z)m.position.set(x,h,-y);else m.position.set(X+x,h,-(Y+y));m.rotation.y=atan2(n[0],-n[1]);to.add(m);return m};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

// ---------- floor tiles, drawn in code ----------
{const t=canvas(256,256,(c,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=`hsl(36,${18+rnd()*8}%,${(i+j)%2?70:78}%)`;c.fillRect(i*64,j*64,64,64);for(let k=0;k<60;k++){c.fillStyle=`rgba(90,70,50,${rnd()*.18})`;c.fillRect(i*64+rnd()*64,j*64+rnd()*64,2,2)}}c.strokeStyle='#8f8676';c.lineWidth=2;for(let i=0;i<=w;i+=64){c.strokeRect(i,0,0,w);c.strokeRect(0,i,w,0)}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r.w/2.4,r.d/2.4);const m=new THREE.Mesh(new THREE.PlaneGeometry(r.w,r.d).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:t,roughness:.35,envMapIntensity:.4}));m.position.set(X,.062,-Y);m.receiveShadow=true;g.add(m)}
// wall tiles up to 1.2 m with a red line on top, beams
for(const[x,y,l,w]of[[0,D-.03,r.w,u],[-W+.03,0,r.d,[0,1]],[W-.03,0,r.d,[0,1]],[-4.4,-D+.03,6.2,u],[4.4,-D+.03,6.2,u]]){b(x,y,.19,l,.02,1,'#dfe8e6',w);b(x,y,1.19,l,.03,.07,'#b8372a',w)}
for(let x=-W+.8;x<W;x+=.8)for(const y of[D-.045])b(x,y,.19,.012,.006,1,'#aebbb8');
for(const y of[-1.6,1.3])b(0,y,H-.25,r.w,.3,.25,'#efe7d4');

// ---------- windows on both side walls ----------
const win=new THREE.MeshStandardMaterial({color:'#9fb6c4',emissive:'#dcebf7',emissiveIntensity:.6,roughness:.15});
for(const s of[-1,1])for(const y of[-2.9,.6]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,1.3),win);m.position.set(X+s*(W-.035),2.05,-(Y+y));m.rotation.y=-s*PI/2;g.add(m);for(const k of[-1,0,1])b(s*(W-.06),y+k,1.37,.05,.06,1.36,'#f4f4f1');for(const z of[1.35,2.7])b(s*(W-.06),y,z,.09,2.1,.07,'#f4f4f1')}

// ---------- tables and chairs ----------
const TX=[-5.6,-2.7,2.7,5.6],TY=[-3,-.2],TOP=['#c9a06a','#d9d3c4'],CH=['#b8372a','#2f5f8f'];
TX.forEach((x,i)=>TY.forEach((y,j)=>{b(x,y,.72,1.15,.72,.04,TOP[(i+j)%2]);b(x,y,.705,1.17,.74,.02,'#8d9498');for(const a of[-.48,.48])for(const e of[-.28,.28])cy(x+a,y+e,.05,.022,.67,'#9aa3a8',8);
  for(const a of[-.29,.29])for(const e of[-1,1]){const cx=x+a,cyy=y+e*.64,c=CH[(i+j)%2];b(cx,cyy,.43,.42,.4,.04,c);b(cx,cyy+e*.19,.56,.4,.035,.34,c);for(const p of[-.17,.17]){b(cx+p,cyy+e*.19,.43,.03,.03,.16,'#8d9498');for(const q of[-.16,.16])b(cx+p,cyy+q,.05,.028,.028,.39,'#8d9498')}}
  cy(x+.45,y,.76,.028,.1,'#d5dde0');cy(x-.45,y+.05,.76,.022,.07,'#c4281f');block(x-.56,y-.9,x+.56,y+.9)}));

// ---------- counter ----------
const CF=2.7;b(0,CF+.35,.05,9.6,.66,.93,'#1f6e66');b(0,CF+.3,.98,9.8,.82,.05,'#d8dcde');b(0,CF,.05,9.62,.02,.1,'#2a2d30');for(let x=-4.5;x<=4.6;x+=.75){b(x,CF+.005,.25,.6,.012,.55,'#f2c14e');b(x,CF-.004,.33,.46,.01,.39,'#1f6e66')}
for(const x of[-4.8,4.8])wallIn(x,CF,x,D);wallIn(-4.8,CF,4.8,CF);
// glass case with food
const glass=new THREE.MeshStandardMaterial({color:'#dfeef0',roughness:.05,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
T.box(X-2.6,Y+CF+.28,1.04,u,2.6,.5,.5,'#ffffff',true);
for(const x of[-3.9,-1.3])for(const e of[.03,.53])b(x,CF+e,1.03,.03,.03,.52,'#aeb6b9');b(-2.6,CF+.28,1.54,2.66,.54,.03,'#aeb6b9');b(-2.6,CF+.3,1.27,2.56,.44,.012,'#c9ced1');
L.box(X-2.6,Y+CF+.15,1.515,u,2.4,.03,.02,'#ffffff',true);
for(let i=0;i<8;i++)for(let j=0;j<2;j++){const x=-3.75+i*.14,y=CF+.16+j*.18;cy(x,y,1.035,.062,.075,'#c9822f',3,.008);cy(x,y,1.285,.055,.06,'#d9a04a',3,.008)}
for(let i=0;i<6;i++)for(let j=0;j<2;j++){const x=-2.5+i*.16,y=CF+.16+j*.18;cy(x,y,1.035,.06,.03,'#d99a48',12);cy(x,y,1.065,.052,.022,'#a8641e',10);cy(x,y,1.087,.06,.035,'#e3ad5c',12,.035);
  cy(x,y,1.285,.075,.03,'#f3e2b4',3);cy(x,y,1.315,.072,.012,'#5f9a3a',3);cy(x,y,1.327,.075,.03,'#f3e2b4',3)}
for(let i=0;i<3;i++){const x=-1.55;cy(x,CF+.14+i*.14,1.285,.06,.04,'#e0a94f',8,.035)}
// till, plates, cups, jars, urn
b(.2,CF+.4,1.03,.36,.34,.12,'#2a2d31');b(.2,CF+.52,1.15,.32,.04,.24,'#17181a');for(let k=0;k<7;k++)cy(1.1,CF+.3,1.03+k*.014,.13,.012,'#c9ced1',20);
for(let i=0;i<8;i++)cy(1.55+(i%4)*.09,CF+.2+(i>>2)*.1,1.03,.03,.08,'#f3efe6',10,.038);
cy(2.6,CF+.4,1.03,.17,.42,'#cfd5d8',18);cy(2.6,CF+.4,1.45,.18,.03,'#8d9498',18);b(2.6,CF+.19,1.12,.04,.08,.05,'#2a2d30');
for(let k=0;k<4;k++){cy(3.3+k*.24,CF+.4,1.03,.085,.19,['#e9c46a','#c97f2f','#e6d8a8','#8a4a22'][k],14);cy(3.3+k*.24,CF+.4,1.22,.09,.03,'#c4281f',14)}
// back counter: stove, pan, pot, shelves with packets
b(-1.2,D-.4,.05,7,.66,.85,'#a7aeb1');b(-1.2,D-.4,.9,7.1,.7,.04,'#d8dcde');
for(const[x,k]of[[-3.2,0],[-2.4,1],[-1.6,0]]){cy(x,D-.4,.94,.14,.04,'#1b1d20',16);cy(x,D-.4,.98,k?.14:.21,k?.24:.07,k?'#c9ced0':'#33363a',20,k?.15:.24);if(!k){cy(x,D-.4,1.035,.19,.012,'#d9962e',18);b(x+.36,D-.4,1.01,.26,.035,.025,'#17181a')}}
for(const h of[1.5,1.92]){b(3.3,D-.17,h,2.6,.3,.025,'#9a7550');for(let x=2.1;x<4.55;x+=.19)b(x,D-.17,h+.025,.15,.18,.17+rnd()*.1,['#c4281f','#e9a21f','#1f5fae','#2f7a4a','#f2e3b0','#7a3a8c'][rnd()*6|0])}
// fridge with cold drinks, water cooler, dustbin, wash basin
{const x=6,y=D-.4;for(const e of[-.5,.5])b(x+e,y,.05,.06,.66,2.05,'#c4181f');b(x,y+.3,.05,1,.06,2.05,'#c4181f');b(x,y,.05,1,.66,.22,'#c4181f');b(x,y,1.78,1,.66,.32,'#c4181f');L.box(X+x,Y+y+.265,.3,u,.9,.01,1.44,'#dceaf2',true);
  for(let k=0;k<4;k++){const h=.29+k*.37;b(x,y,h,.94,.56,.018,'#dfe4e6');for(let i=0;i<8;i++)for(let j=0;j<2;j++){const c=['#e07a10','#3a120c','#2f8f3a','#9fd0e8','#c4281f'][(k*2+(i>>1))%5],px=x-.4+i*.114,py=y-.12+j*.2;cy(px,py,h+.02,.038,.17,c,8);cy(px,py,h+.19,.038,.05,c,8,.015);cy(px,py,h+.24,.017,.025,'#f4f4f4',6)}}
  T.box(X+x,Y+y-.33,.28,u,.94,.01,1.49,'#ffffff',true);b(x-.38,y-.35,.8,.025,.025,.5,'#e8ecee');txt(g,x,y-.34,1.94,.9,.24,[0,-1],{bg:'#c4181f',ink:'#ffffff',lines:['COLD DRINKS']});block(x-.55,y-.36,x+.55,D)}
{const x=-6.3,y=D-.35;b(x,y,.05,.8,.5,1.2,'#cdd3d5');b(x,y-.255,.95,.66,.012,.18,'#2f3a40');for(const e of[-.2,.2])b(x+e,y-.3,.82,.025,.1,.025,'#e8ecee');txt(g,x,y-.27,1.37,.7,.16,[0,-1],{bg:'#1f56ad',ink:'#ffffff',lines:['DRINKING WATER']});block(x-.42,y-.28,x+.42,D)}
cy(-W+.4,1.9,.05,.19,.6,'#2057b8',16,.23);cy(-W+.4,1.9,.65,.245,.03,'#1b1d20',16);block(-W+.15,1.65,-W+.65,2.15);
b(W-.25,2,.78,.42,.6,.14,'#f4f4f1');b(W-.2,2,.9,.28,.4,.025,'#bcc7cc');b(W-.08,2,.92,.04,.04,.22,'#c9ced1');b(W-.035,2,1.35,.012,.5,.6,'#b9ccd6');wallIn(W-.48,1.68,W-.48,2.32);wallIn(W-.48,1.68,W,1.68);wallIn(W-.48,2.32,W,2.32);
// menu boards and notices. Prices are read from the price list, so they are always the real ones
const menu=(x,title,l)=>txt(g,x,D-.06,2.55,2.5,1.2,[0,-1],{bg:'#1d2a22',ink:'#f6e7b0',lines:[title,...l.map(([n,k])=>`${n}  ${PRICE[k]}`)]});
menu(-2.9,'FOOD',[['Meal','meal'],['Samosa','samosa'],['Vada pav','vadaPav'],['Sandwich','sandwich']]);menu(-.2,'HOT',[['Maggi','maggi'],['Pasta','pasta'],['Veg puff','puff'],['Coffee','coffee']]);menu(2.6,'DRINKS',[['Tea','tea'],['Cold drink','coldDrink'],['Water','water'],['Chips','chips']]);
txt(g,-.2,D-.06,3.28,2.6,.22,[0,-1],{bg:'#b8372a',ink:'#ffffff',lines:['CANTEEN']});
txt(g,-W+.05,-1.1,1.95,1.3,.5,[1,0],{bg:'#fff6d8',ink:'#7a1d16',lines:['PLEASE RETURN','YOUR PLATE']});txt(g,W-.05,-1.1,1.95,1.3,.5,[-1,0],{bg:'#e9f7e4',ink:'#1c4a24',lines:['KEEP OUR','CANTEEN CLEAN']});
// fans and tube lights
const fanM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6});
for(const x of[-4.2,0,4.2])for(const y of[-3.1,.6]){const m=fanGeo.mesh(fanM);m.position.set(X+x,H-.55,-(Y+y));m.onBeforeRender=()=>{m.rotation.y=performance.now()*.0045+x+y};g.add(m);cy(x,y,H-.55,.015,.55,'#4a2c20',6)}
for(const x of[-5.6,-1.9,1.9,5.6])for(const y of[-4,-.9,4]){b(x,y,H-.08,1.3,.12,.06,'#e8e8e4');L.box(X+x,Y+y,H-.12,u,1.2,.07,.04,'#ffffff',true)}
for(const s of[-1,1])for(const y of[-1.1,2.6])L.box(X+s*(W-.05),Y+y,2.85,[0,1],1.2,.05,.06,'#ffffff',true);
const lampM=new THREE.MeshStandardMaterial({vertexColors:true,emissive:'#fff4dc',emissiveIntensity:.9});
g.add(B.mesh(M.paint,false),L.mesh(lampM,false),T.mesh(glass,false));

// ---------- people: a cook, one at the counter, students at the tables ----------
const boy=(o,i)=>r.people.push({k:[3,6,4,6][i%4],shirt:['#2b5f9c','#b5352f','#2f7a52','#e6e1d3','#5a3d8c','#d98e1f','#1f8a8a','#3a3f55'][i%8],shorts:'#26303f',h:.03,t:i*1.7,...o})&&r.people.at(-1);
const hand=(a,s,up,f)=>({p:local(a,s,up,f),w:1});
const cook=boy({k:4,staff:true,shirt:'#f4f2ea',shorts:'#24262a',clip:'idle',x:X-2.4,y:Y+D-1.15,f:PI/2,pitch:.3},0);
const seller=boy({k:6,staff:true,shirt:'#b02a22',shorts:'#24262a',clip:'idle',x:X+.3,y:Y+CF+1.15,f:-PI/2},1);
let clock=0;
cook.keep=a=>{const t=performance.now()/1000;a.R=hand(a,-.1+.07*cos(t*3.4),1.08,.42+.06*sin(t*3.4));a.L=hand(a,.24,1.04,.36)};
seller.keep=a=>{const t=performance.now()/1000;a.R=hand(a,-.18,1.08,.3+.05*sin(t*1.3));a.L=hand(a,.2,1.08,.3);a.look=sin(t*.4)*.4};
const FOODS=new Batch();
[[0,0,-.29,-1],[0,0,.29,1],[0,1,-.29,1],[1,0,.29,-1],[1,1,-.29,-1],[1,1,.29,-1],[2,1,.29,1],[2,1,-.29,-1],[3,0,-.29,1],[3,1,.29,-1]].forEach(([i,j,a,e],n)=>{const x=TX[i]+a,y=TY[j]+e*.62,f=-e*PI/2,q=boy({clip:'sit',x:X+x,y:Y+y,f,pitch:.25},n+2);
  const py=TY[j]+e*.18;FOODS.cyl(X+x,Y+py,.762,.12,.014,'#f4f4f0',18);
  if(n%3===0)for(let k=0;k<2;k++)FOODS.cyl(X+x-.04+k*.08,Y+py,.776,.045,.055,'#c9822f',3,.008);else if(n%3===1){FOODS.cyl(X+x,Y+py,.776,.085,.02,'#f2c14e',12,.05);for(let k=0;k<6;k++)FOODS.cyl(X+x+cos(k)*.04,Y+py+sin(k)*.04,.79,.012,.012,k%2?'#3f8f35':'#d8432b',6)}else{FOODS.cyl(X+x,Y+py,.776,.055,.03,'#d99a48',12);FOODS.cyl(X+x,Y+py,.806,.055,.03,'#e3ad5c',12,.03)}
  const R0=()=>sin(clock*1.7+n*2.3)>.4;q.keep=me=>{const up=R0(),s=performance.now()/1000;clock=s;me.R=up?hand(me,-.05,1.18,.2):hand(me,-.13,.86,.36);me.L=hand(me,.17,.83,.32);me.look=sin(s*.6+n*1.7)*(n%2?.5:.15);me.pitch=up?.1:.3}});
g.add(FOODS.mesh(M.paint,false));

// ---------- outside: lit glass front, menu board, two small tables ----------
const s=ctx.side('tower',1),at=(a,o)=>s.P(.5,a,o),out=new THREE.Group();scene.add(out);
const inside=canvas(1024,600,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#f6dca4');q.addColorStop(1,'#8a5a32');c.fillStyle=q;c.fillRect(0,0,w,h);const oval=(x,y,a,d,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,d,0,0,7);c.fill()};
  c.filter='blur(3px)';for(const x of[180,512,844]){oval(x,50,190,60,'rgba(255,250,225,.55)');c.fillStyle='#fffbe8';c.fillRect(x-90,45,180,14)}c.fillStyle='#24362c';for(const x of[120,412,704]){c.fillRect(x,110,200,105);c.fillStyle='#d9cf9e';for(let i=0;i<4;i++)c.fillRect(x+18,126+i*21,90+rnd()*70,6);c.fillStyle='#24362c'}
  const man=(x,y,s,k)=>{oval(x,y,22*s,27*s,'#3b2619');oval(x,y+78*s,44*s,56*s,k)};man(250,285,1,'#d8d2c4');man(590,290,1,'#8c4038');man(810,280,1,'#3f5f86');c.fillStyle='#2b635b';c.fillRect(0,372,w,104);c.fillStyle='#cfd2ce';c.fillRect(0,362,w,14);for(let x=30;x<w;x+=95){c.fillStyle='#b99a55';c.fillRect(x,394,62,62)}
  [[75,'#6a3f56'],[155,'#43655a'],[380,'#46587a'],[710,'#8a6a3a'],[950,'#5a5f66']].forEach(([x,k],i)=>{man(x,440+(i%2)*16,1.15,k);c.fillStyle='#4a2f22';c.fillRect(x-70,530,140,12);c.fillRect(x-5,540,10,60)});
  c.filter='none';c.fillStyle='rgba(190,215,235,.13)';for(const x of[90,560]){c.beginPath();c.moveTo(x,h);c.lineTo(x+260,0);c.lineTo(x+360,0);c.lineTo(x+100,h);c.fill()}});
const front=new THREE.MeshBasicMaterial({map:inside}),sv=at(0,.265);
{const m=new THREE.Mesh(new THREE.PlaneGeometry(4.3,2.55),front);m.position.set(sv[0],1.76,-sv[1]);m.rotation.y=atan2(s.n[0],-s.n[1]);out.add(m)}
for(let k=0;k<=4;k++){const q=at(-2.2+1.1*k,.3);P.box(...q,.45,s.u,.07,.05,2.62,'#c9ced1',true)}P.box(...at(0,.3),2.5,s.u,4.4,.05,.06,'#c9ced1',true);for(const e of[-.12,.12])P.box(...at(e,.35),1.25,s.u,.03,.03,.45,'#e8ecee',true);
const face=(x,y,h,w,k,o)=>{const m=sign('',w,k,o);m.position.set(x,h,-y);m.rotation.y=atan2(s.n[0],-s.n[1]);out.add(m)};
face(...at(-1.65,.33),1.55,.8,.34,{bg:'#1f7a4a',ink:'#ffffff',lines:['OPEN','Canteen inside']});
{const q=at(-5.1,.1);P.box(...q,.86,s.u,1.36,.06,1.62,'#5a3a26',true);face(...at(-5.1,.14),1.67,1.26,1.5,{bg:'#1d2a22',ink:'#f6e7b0',lines:['CANTEEN MENU',`Meal ${PRICE.meal}`,`Samosa ${PRICE.samosa}`,`Vada pav ${PRICE.vadaPav}`,`Coffee ${PRICE.coffee}`,`Tea ${PRICE.tea}`]})}
for(const a of[-6.2,5.6]){const q=at(a,1.45);P.cyl(...q,0,.26,.04,'#5d6468',14);P.cyl(...q,.04,.035,.68,'#9aa3a8',8);P.cyl(...q,.72,.42,.035,'#c4281f',24);P.cyl(...q,.755,.03,.09,'#d5dde0',8);
  for(const e of[-.62,.62]){const p=at(a+e,1.45);P.cyl(...p,0,.16,.03,'#5d6468',12);P.cyl(...p,.03,.03,.4,'#9aa3a8',8);P.cyl(...p,.43,.17,.05,'#2f5f8f',16)}
  const k=[at(a-.8,1.2),at(a+.8,1.2),at(a+.8,1.7),at(a-.8,1.7)];k.forEach((p,i)=>solids.push([p,k[(i+1)%4]]))}
out.add(P.mesh(M.paint));

// ---------- buying: the same food, prices and rules as the canteen under the Architecture college ----------
const spot=(x,y,label,items)=>Object.assign(ctx.foodShop(X+x,Y+y,label,items),{r:1.7});
const play=[spot(-2.4,2.05,'Food counter',['meal','samosa','vada','sandwich','maggi','pasta','puff']),spot(2.4,2.05,'Coffee counter',['coffee','tea','cold','water','chips'])];
const mid=at(0,0);let shade=-1;
return{room:'gcan',always:true,c:mid,play,test:{out,g,at,cook,seller},update(){const t=ctx.time();if(t!==shade){shade=t;front.color.setScalar([.62,.95,1.15,.8][t]);win.emissiveIntensity=[.65,.35,.04,.3][t]}
  const c=ctx.cam.position;out.visible=!r.g.visible&&hypot(c.x-mid[0],-c.z-mid[1])<90}}}
