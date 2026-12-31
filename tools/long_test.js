// One long day of a player, everything in one page. Every line should end with ok. LONG=back after a reload plays a returning player.
const T=await import(new URL('fun/talk.js',location.href)),M=await import(new URL('fun/money.js',location.href)),{side}=G.ctx,bag=T.bag,me=G.me;let bad=0;
const ok=(n,v,...x)=>{if(!v)bad++;log(v?'ok    ':'WRONG ',n,...x)},ev={};addEventListener('campus',e=>ev[e.detail]=(ev[e.detail]||0)+1);
const btn=(q,t)=>[...document.querySelectorAll(q+' button')].find(b=>b.textContent.includes(t)&&!b.disabled),press=(q,t)=>{const b=btn(q,t);b?.click();return!!b};
const room=id=>G.ROOMS.find(r=>r.id===id),spot=t=>G.spots.find(s=>s.label.startsWith(t)),wait=async(s=1)=>{for(let i=0;i<s*4;i++)await step(5,.05)};
const free=n=>{let f=0;const x=me.x,y=me.y;for(let i=0;i<12;i++){me.x=x;me.y=y;for(let k=0;k<12;k++)G.move(Math.cos(i*Math.PI/6)*.15,Math.sin(i*Math.PI/6)*.15);if(Math.hypot(me.x-x,me.y-y)>1)f++}me.x=x;me.y=y;ok(n+': can walk away',f>3,f+' of 12')};
const sum=()=>ok('coins = earned - spent, never below 0',bag.coins>=0&&bag.coins===bag.earned-bag.spent,bag.coins);
view({x:me.x,y:me.y,m:'walk',t:0,q:2});await wait();
ok('starts at Gate 3',Math.hypot(me.x-26,me.y+199.5)<30,Math.round(me.x),Math.round(me.y));ok('about 150 coins',bag.coins>=150&&bag.coins<=175,bag.coins);free('start');
// general store
const store=spot('Talk to the shopkeeper');[me.x,me.y]=G.ctx.shopAt(0,-1.7);await step(2);let c=bag.coins;G.startMatch(store);await sleep(80);
ok('ID card bought',press('#talk','ID card'),bag.coins-c);for(let i=0;i<4&&T.talking();i++){document.querySelector('#talk button')?.click()}await wait(4);T.close();if(G.match)G.endMatch();ok('has ID card, 50 coins',bag.id,bag.coins-c);
c=bag.coins;G.startMatch(store);await sleep(80);press('#talk','helmet');await sleep(20);for(let i=0;i<3&&T.talking();i++)document.querySelector('#talk button')?.click();T.close();if(G.match)G.endMatch();await wait();ok('has helmet, 40 coins',bag.helmet,bag.coins-c);sum();free('shop');
// ride in through the gate
const g=G.ctx.gates.find(q=>q.name==='Gate 3');G.mode('walk');[me.x,me.y]=g.P(0,-9);await step(3);[me.x,me.y]=g.P(0,-2.2);await wait(.5);for(let i=0;i<4&&T.talking();i++){(btn('#talk','Yes')||document.querySelector('#talk button'))?.click();await sleep(20)}T.close();
if(me.mode!=='ride')G.mode('ride');for(let i=0;i<60;i++)G.move(g.v[0]*.2,g.v[1]*.2);ok('rides in through Gate 3',g.so(me.x,me.y)[1]>1,me.mode);G.mode('walk');G.mode('walk');free('inside');
// canteen
M.earn(200,'test money');bag.energy=50;/* a full player is not sold food */c=bag.coins;let s=spot('Coffee shop');me.x=s.x;me.y=s.y;G.startMatch(s);await sleep(50);ok('coffee button',press('#game','Coffee'));ok('coffee costs 20, once',bag.log.filter(l=>l.n===-20&&/coffee/i.test(l.w)).length===1,JSON.stringify(bag.log[0]));await wait(4);G.endMatch();await wait();sum();free('canteen');
// mess
const mess=room('mess'),[X,Y]=mess.c;enter('mess');await wait(4);for(let i=0;i<4&&T.talking();i++){document.querySelector('#talk button')?.click();await wait(.5)}T.close();bag.energy=50;me.x=X+4;me.y=Y+5.6;for(let i=0;i<10&&!T.talking();i++)await wait(.5);c=bag.coins;ok('thali button',press('#talk','thali')||press('#talk','Thali'));await wait(6);ok('thali done',!!ev.thali,bag.coins-c);T.close();G.leave();await step(3);ok('out of the hostel on the Gate 4 side',me.y>165,Math.round(me.x),Math.round(me.y));sum();free('hostel door');
// delivery
const J=G.mods.find(m=>m.test?.JOBS),j=J.test,at=j.JOBS[0][0];const key=j.JOBS[0][0],P0=j.P[key]?.[1];if(P0){me.x=P0[0];me.y=P0[1]+1.2;await step(4);document.getElementById('jobbtn').click();press('#talk','Yes');await step(3);const r=j.state().run;ok('delivery taken',!!r);if(r){const to=j.P[r.to][1];me.x=to[0];me.y=to[1];await step(4);c=bag.coins;document.getElementById('jobbtn').click();await step(3);ok('delivery pays',bag.coins>c,bag.coins-c)}}else ok('delivery place',false,JSON.stringify(j.JOBS[0]).slice(0,80));T.close();sum();
// dog chase
const D=G.mods.find(m=>m.test?.mesh?.name==='campus dogs').test;me.x=12;me.y=-60;await step(3);const d=D.dogs[0];d.x=me.x+4;d.y=me.y;D.chase(d);for(let i=0;i<700;i++){D.life(.05);if(i%40===0)T.close()}ok('a chase bites, coins stay right',!!ev.dogbite,(ev.dogbite||0)+' bites');sum();for(let i=0;i<4000&&D.dogs.some(q=>q.st==='chase');i++)D.life(.05);ok('the chase ends',!D.dogs.some(q=>q.st==='chase'));free('after the dogs');
// games
for(const[id,l]of[['sport','Play badminton'],['gym','Play table tennis'],['gym','Play carrom']]){enter(id);await step(2);G.startMatch(spot(l));await wait();ok(l,!!G.match);G.endMatch();await step(2);G.leave();await step(2);ok(l+': back outside',!G.room&&!G.match);free(l)}
// both parkings: down the ramp, study hall door and out
const {places}=await import(new URL('ui/map.js',location.href));for(const p of places(G)){p.go();await step(4);if(document.getElementById('quit').offsetParent&&G.match)G.endMatch();const b=!isFinite(me.x)||(!G.room&&G.within(me.x,me.y,1.7));ok('map: '+p.name,!b);if(!G.room)free(p.name);if(G.room)G.leave()}
// lake
me.x=106.3;me.y=240;await wait();ok('lake',!G.within(me.x,me.y,1.7));free('lake');
// every time of day and quality, then what is saved
for(const t of[1,2,3,0]){G.setTime(t);await step(3)}for(const q of[0,1,2]){G.setQ(q);await step(2)}sum();ok('saved for next time',/"id":true/.test(JSON.stringify(localStorage).replace(/\\/g,'')));
log('coins',bag.coins,'log',bag.log.length,'| WRONG:',bad);
