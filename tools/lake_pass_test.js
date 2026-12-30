// Lake pass: refused without coins, paid once, then a ride along every path of the park. bad must be empty.
(async()=>{try{const G=__g,me=G.me,{bag}=await import('/fun/talk.js'),T=await import('/talav_plan.js'),bad=[],log=[],q=()=>[...document.querySelectorAll('#talk button')],H=Math.hypot;
const set=n=>{const d=n-bag.coins;bag.coins=n;if(d>0)bag.earned+=d;else bag.spent-=d};G.R.render=()=>{};let clock=performance.now();performance.now=()=>clock;/* every tick is 50 ms of game time */const step=()=>{clock+=50;G.tick()};bag.helmet=true;bag.id=true;bag.got.gate3=true;delete bag.got.lake;
const tick=n=>{for(let i=0;i<n;i++)step()},shut=()=>{for(let i=0;i<5&&q().length;i++)q().at(-1).click()},ways=T.WAYS.map(w=>w[0]);
const inside=ways.flat().find(p=>T.inPark(...p)&&!T.onDrive(...p));
const into=()=>{shut();document.getElementById('ride').click();[me.x,me.y]=T.DRIVE[2];me.v=0;tick(3);shut();[me.x,me.y]=inside;tick(2);return q().some(b=>/lake pass/.test(b.textContent))};
set(999);if(!into())bad.push('no offer');log.push('offer: '+q()[0]?.textContent);q()[0]?.click();if(bag.coins!==999||bag.got.lake)bad.push('poor: '+bag.coins);if(me.mode!=='walk')bad.push('rides without a pass');shut();
for(let i=0;i<10;i++){await new Promise(r=>setTimeout(r,1000));tick(20)}set(1500);if(!into())bad.push('no second offer');const b=q()[0];b?.click();b?.click();if(bag.coins!==500||!bag.got.lake)bad.push('rich: '+bag.coins);tick(3);if(me.mode!=='ride')bad.push('not riding after buying');log.push('coins 1500 -> '+bag.coins);
let wet=0,frames=0,stuck=0,far=0,thrown=0;G.key.KeyW=0;
for(const w of ways){const p=w.filter((_,i)=>i%2===0);[me.x,me.y]=p[0];me.v=0;for(let i=1;i<p.length;i++){let k=0;while(H(p[i][0]-me.x,p[i][1]-me.y)>1.6&&k<120){k++;frames++;me.yaw=Math.atan2(-(p[i][0]-me.x),p[i][1]-me.y);G.key.KeyW=1;const x=me.x,y=me.y;step();if(q().length)shut();if(T.inLake(me.x,me.y))wet++;if(H(me.x-x,me.y-y)>1.6)far++;if(me.mode!=='ride'){thrown++;document.getElementById('ride').click()}}if(k>=120){stuck++;log.push('slow at '+p[i].map(v=>v.toFixed(0)));[me.x,me.y]=p[i]}}}
G.key.KeyW=0;log.push(`frames ${frames}, in the lake ${wet}, jumps ${far}, stuck ${stuck}, thrown off ${thrown}`);if(wet||thrown||stuck>2)bad.push('ride');
if(JSON.parse(localStorage.pccoeUI).fun.got.lake!==true)bad.push('not saved');return JSON.stringify({bad,log})}catch(e){return 'STOP '+e.stack.slice(0,400)}})()
