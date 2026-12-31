// A date from the shop and the night rule of Ganesh Talav. bad must be empty.
// The test is long, so it can run in parts: set window.__part to 'shop', 'night' or 'walk' (nothing = all).
// Then load the page again in the same browser and run it once more: it only checks that everything was saved.
(async()=>{try{for(let i=0;i<200&&!window.__g;i++)await new Promise(r=>setTimeout(r,1000));
const G=__g,me=G.me,{bag}=await import('/fun/talk.js'),{store:S}=await import('/ui/store.js'),T=await import('/talav_plan.js'),{PRICE}=await import('/fun/money.js'),bad=[],log=[],H=Math.hypot;
if(sessionStorage.dateDone){if(bag.got.date!==true)bad.push('date not saved');if(bag.coins<+sessionStorage.dateDone/* coins on the road may add some */)bad.push('coins after reload '+bag.coins);if(bag.log.filter(l=>l.n===-PRICE.date).length!==1)bad.push('not paid exactly once');return JSON.stringify({bad,log:['after reload: date '+bag.got.date+', coins '+bag.coins]})}
if(document.getElementById('play')&&!document.getElementById('start').hidden)document.getElementById('play').click();
const part=window.__part,run=p=>{const yes=!part||part===p;if(yes)console.warn('part '+p+' at '+Math.round(performance.now()/1000)+' s');return yes},t0=performance.now();
const q=()=>[...document.querySelectorAll('#talk button')],words=()=>document.querySelector('#talk')?.textContent||'',$=i=>document.getElementById(i);
const set=n=>{const d=n-bag.coins;bag.coins=n;if(d>0)bag.earned+=d;else bag.spent-=d};G.R.render=()=>{};let clock=performance.now();performance.now=()=>clock;/* every tick is 50 ms of game time */
const tick=n=>{for(let i=0;i<n;i++){clock+=50;G.tick()}},shut=()=>{for(let i=0;i<6&&q().length;i++)q().at(-1).click();$('wallet').open&&$('wallet').close()};
const D=G.mods.find(m=>m.test&&'partner'in m.test).test;
addEventListener('error',e=>console.warn('STACK '+(e.error?.stack||e.message).slice(0,500)));bag.helmet=true;bag.id=true;bag.got.gate3=true;delete bag.got.lake;delete bag.got.date;shut();
const eq=(n,a,b)=>{if(a!==b)bad.push(n+': '+a+' (want '+b+')')};
const face=(x,y)=>{me.yaw=Math.atan2(-(x-me.x),y-me.y)};
const mode=m=>{if(me.mode!==m)$(m).click()};
const item=()=>document.querySelector('#wallet button[data-k=date]'),open=()=>{shut();dispatchEvent(new CustomEvent('openshop',{detail:'date'}))};
if(run('shop')){
// ---- the shop: boy and girl words, 1999 refused, 2000 paid once
G.setTime(0);S.look.k=4;open();if(!/Girlfriend/.test(item().closest('li').textContent))bad.push('boy wording');if(!/Flowers, chocolates and one brave question\. 2000 coins\./.test(item().closest('li').textContent))bad.push('shop line');
S.look.k=6;open();if(!/Boyfriend/.test(item().closest('li').textContent))bad.push('girl wording');S.look.k=4;
set(1999);open();item().click();eq('coins with 1999',bag.coins,1999);eq('got with 1999',bag.got.date,undefined);
set(2500);open();const b=item();b.click();b.click();eq('coins after double click',bag.coins,500);eq('got',bag.got.date,true);eq('paid lines',bag.log.filter(l=>l.n===-PRICE.date).length,1);
if(!/brave|flowers/i.test(words()))bad.push('no scene');q()[0]?.click();if(!/share your Maggi/.test(words()))bad.push('no yes');q()[0]?.click();tick(3);if(!D.hearts.visible)bad.push('no hearts');log.push('coins 2500 -> '+bag.coins);
clock+=900;const had=bag.coins;open();if(!/Walk with me: on/.test(item().textContent))bad.push('no switch');item().click();eq('switched off',bag.got.date,'off');eq('no new pay',bag.coins,had);item().click();eq('switched on',bag.got.date,true);shut();
if(JSON.parse(localStorage.pccoeUI).fun.got.date!==true)bad.push('not saved');
}
const starts=[// from, towards
 [[106.6,212],[106.5,232]],[[101,213],[108,224]],[[112,214],[104,225]],[[-12,184],[-14.5,200]],[[-17,186],[-10,198]],[[40,196],[38,230]],[[-40,240],[10,240]],[[125,215],[100,250]]];
const go=(a,to,m,n=60)=>{D.forget();/* the guard asks only once in 8 seconds */shut();mode('walk');[me.x,me.y]=a;me.v=0;tick(2);mode(m);if(m==='ride'){[me.x,me.y]=a;me.v=0;tick(1)}shut();let inside=0,asked='',still=0,lx=me.x,ly=me.y;face(...to);G.key.KeyW=1;
  for(let i=0;i<n;i++){bag.energy=100;tick(1);if(T.inPark(me.x,me.y))inside++;if(q().length&&!asked){asked=words();break}if(T.inPark(me.x,me.y)===false&&!q().length)face(...to)}G.key.KeyW=0;return{inside,asked}};
if(run('night')){
// ---- the night rule
delete bag.got.date;S.look.k=4;let stops=0;
for(const t of[1,2])for(const m of['walk','ride']){G.setTime(t);for(const[a,to]of starts){clock+=9000;const r=go(a,to,m);if(r.inside)bad.push(`got in t${t} ${m} from ${a}: ${r.inside}`);if(r.asked){stops++;if(!r.asked.includes('भाई, तेरी तो बंदी भी नहीं है 😂 तुझे रात को क्यों जाना है?'))bad.push('boy line: '+r.asked);if(/lake pass/.test(r.asked))bad.push('two questions')}shut()}}
log.push(`single: ${starts.length*4} tries, guard spoke ${stops} times`);if(stops<20)bad.push('guard quiet: '+stops);
// push again and again after "I will come in the day": no way in, no jitter
G.setTime(2);mode('walk');clock+=9000;go([106.6,214],[106.5,232],'walk');q().at(-1)?.click();{const at=[];face(106.5,232);G.key.KeyW=1;for(let i=0;i<60;i++){bag.energy=100;tick(1);shut();at.push([me.x,me.y])}G.key.KeyW=0;const move=Math.max(...at.slice(20).map((p,i)=>H(p[0]-at[i+19][0],p[1]-at[i+19][1])));if(at.some(p=>T.inPark(...p)))bad.push('got in by pushing');if(move>.05)bad.push('jitter '+move.toFixed(2));log.push('held at y '+me.y.toFixed(2)+', move per frame '+move.toFixed(3))}
// girl line and the shop button
S.look.k=6;clock+=9000;shut();{const r=go([106.6,214],[106.5,232],'walk');if(!r.asked.includes('बहन, तेरा तो बंदा भी नहीं है 😂 तुझे रात को क्यों जाना है?'))bad.push('girl line: '+r.asked);q()[0]?.click();if(!$('wallet').open||!/Boyfriend/.test(item().closest('li').textContent))bad.push('shop button');shut()}S.look.k=4;
// thrown in from far away, and the drone: it may fly over, it may not land
G.setTime(2);for(const p of[[60,260],[130,300],[20,500]]){shut();mode('walk');[me.x,me.y]=[0,0];tick(2);[me.x,me.y]=p;tick(2);if(T.inPark(me.x,me.y))bad.push('teleport in '+p)}
for(const p of[[50,260],[100,330]])for(const m of['walk','ride']){shut();mode('fly');[me.x,me.y]=p;tick(3);if(!T.inPark(me.x,me.y))bad.push('drone cannot fly over '+p);if(q().length)bad.push('guard talks to the drone');mode(m);tick(3);if(T.inPark(me.x,me.y))bad.push(`landed inside ${p} ${m}`);shut()}
// day and rain are open
for(const t of[0,3]){G.setTime(t);const r=go([106.6,214],[106.5,232],'walk',50);if(!r.inside||r.asked)bad.push('shut at time '+t)}
// evening comes while you are inside: you stay, and you can go out
G.setTime(0);go([106.6,214],[106.5,232],'walk',60);const in0=T.inPark(me.x,me.y);G.setTime(2);tick(10);if(!in0||!T.inPark(me.x,me.y)||q().length)bad.push('thrown out at nightfall');
face(106.6,200);G.key.KeyW=1;for(let i=0;i<120&&T.inPark(me.x,me.y);i++){face(106.6,205);bag.energy=100;tick(1)}G.key.KeyW=0;if(T.inPark(me.x,me.y))bad.push('cannot go out');
// ---- with a partner the guard lets you in, on foot, at both times; the lake pass works as before, 1500
bag.got.date=true;for(const t of[1,2]){G.setTime(t);shut();const r=go([106.6,214],[106.5,232],'walk',50);if(!r.inside||r.asked)bad.push('partner kept out t'+t)}
tick(3);if(!/saath mein ho/.test($('bubbles').textContent))bad.push('no welcome');
// switched off: still allowed in, but the guard does not say "you are together"
tick(130);bag.got.date='off';shut();{const r=go([106.6,214],[106.5,232],'walk',50);if(!r.inside||r.asked)bad.push('switched off kept out');tick(3);if(/saath mein ho/.test($('bubbles').textContent))bad.push('welcome without the partner')}bag.got.date=true;
eq('lake price',PRICE.lakePass,1500);set(1400);clock+=9000;shut();mode('walk');[me.x,me.y]=[106.6,214];tick(2);mode('ride');[me.x,me.y]=T.DRIVE[2];tick(3);shut();clock+=9000;[me.x,me.y]=[50,262];tick(3);
if(!/Buy the lake pass, 1500 coins/.test(words()))bad.push('no lake offer: '+words());{const c=bag.coins;q()[0]?.click();eq('1499 kept',bag.coins,c)}shut();set(1600);mode('walk');[me.x,me.y]=[106.6,214];tick(175);/* the lake guard also waits 8 seconds */mode('ride');[me.x,me.y]=T.DRIVE[2];tick(3);shut();clock+=9000;[me.x,me.y]=[50,262];tick(3);{const c=bag.coins,l=q()[0];l?.click();l?.click();eq('lake paid once',bag.coins,c-1500)}shut();delete bag.got.lake;
}
if(run('walk')){bag.got.date=true;
// ---- walking together: on the road, turning back, into a room, on the scooter, with the drone
G.setTime(0);mode('walk');S.look.k=4;const R=G.ctx.ROAD;let n=0,sum=0,close=0,wall=0,fast=0,hid=0,far=0;const W=D.W;
const walk=(path,shift)=>{[me.x,me.y]=path[0];me.v=0;tick(2);for(let i=1;i<path.length;i++){let k=0;while(H(path[i][0]-me.x,path[i][1]-me.y)>1.2&&k++<200){face(...path[i]);G.key.KeyW=1;G.key.ShiftLeft=shift;bag.energy=100;const x=W.x,y=W.y;tick(1);shut();if(!D.partner?.g.visible){hid++;continue}const d=H(W.x-me.x,W.y-me.y);n++;sum+=d;if(d<.6)close++;if(d>5)far++;if(!D.open(W.x,W.y))wall++;if(H(W.x-x,W.y-y)>.7)fast++}}G.key.KeyW=G.key.ShiftLeft=0};
walk(R.main.slice(0,12),0);log.push(`walk: ${n} frames, mean distance ${(sum/n).toFixed(2)} m`);walk(R.two.slice(0,8),1);walk(R.main.slice(0,8).reverse(),0);
log.push(`all walking: ${n} frames, mean ${(sum/n).toFixed(2)} m, too close ${close}, in a wall ${wall}, jumps ${fast}, over 5 m ${far}, not shown ${hid}`);if(!n||close>n*.01||wall||fast>3||far>n*.05||hid>n*.05||sum/n>2.3)bad.push('follower');
tick(60);{const d=H(W.x-me.x,W.y-me.y);log.push('standing: '+d.toFixed(2)+' m');if(d<.9||d>2.4)bad.push('standing distance '+d)}
{const x=me.x,y=me.y;me.yaw+=Math.PI;G.key.KeyW=1;let low=9;for(let i=0;i<30;i++){bag.energy=100;tick(1);if(D.partner.g.visible)low=Math.min(low,H(W.x-me.x,W.y-me.y))}G.key.KeyW=0;log.push('walking back through: nearest shown '+low.toFixed(2));if(low<.44)bad.push('inside you')}
mode('ride');tick(3);if(D.partner.g.visible)bad.push('shown on the scooter');mode('walk');tick(3);if(!D.partner.g.visible||H(W.x-me.x,W.y-me.y)>2.5)bad.push('not back after the scooter');
mode('fly');tick(3);if(D.partner.g.visible)bad.push('shown with the drone');mode('walk');tick(3);
{const room=G.ROOMS.find(r=>r.id==='lib')||G.ROOMS[0];G.enter(room);tick(3);if(D.partner.g.visible)bad.push('shown in a room');G.leave();tick(4);if(!D.partner.g.visible)bad.push('not back after the room')}
// seen from behind: after turning round on the spot the partner is not left between the camera and you
G.setView(true);{const R2=G.ctx.ROAD.main;let block=0,turns=0;for(const i of[1,4,7,10]){[me.x,me.y]=R2[i-1];tick(2);walk([R2[i-1],R2[i]],0);const y0=me.yaw;for(let a=-3;a<=3;a+=.25){me.yaw=y0+a;for(let k=0;k<80;k++){bag.energy=100;tick(1)}turns++;const c=G.ctx.cam.position,cx=c.x,cy=-c.z,dx=me.x-cx,dy=me.y-cy,l=H(dx,dy)||1,t=((W.x-cx)*dx+(W.y-cy)*dy)/(l*l);if(D.partner.g.visible&&(t>-.1&&t<.85&&Math.abs((W.x-cx)*dy-(W.y-cy)*dx)/l<.55||/* or large at the edge of the picture: well behind you */(W.y-me.y)*Math.cos(me.yaw)-(W.x-me.x)*Math.sin(me.yaw)<-.9))block++}}log.push(`view from behind: ${turns} turns, partner in the way ${block}`);if(block>turns*.02)bad.push('in front of the camera '+block)}
D.say=0;shut();tick(3);const talk=$('bubbles').textContent;if(!/attendance|Bas 5|Maggi|walk|photo|assignment|Chai|waiting|angry|padhai|exercise|ghoomne/i.test(talk))bad.push('quiet partner: '+talk);
bag.got.date='off';tick(3);if(D.partner.g.visible)bad.push('shown when switched off');bag.got.date=true;tick(3);
}
if(!part||part==='shop')sessionStorage.dateDone=bag.coins;
log.push(Math.round((clock-t0)/1000)+' s of game time');return JSON.stringify({bad,log})}catch(e){return 'STOP '+e.stack.slice(0,600)}})()
