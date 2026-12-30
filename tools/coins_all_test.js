// Goes through every place that takes or gives coins and compares with the price list. bad must be empty.
(async()=>{try{const G=__g,{bag,keep}=await import('/fun/talk.js'),{PRICE:P,REWARD:R}=await import('/fun/money.js'),bad=[],log=[],W=ms=>new Promise(r=>setTimeout(r,ms));
const T=k=>G.mods.find(m=>m.test&&k in m.test)?.test,box=()=>[...document.querySelectorAll('#talk button')],pick=re=>{const b=box().find(b=>re.test(b.textContent));if(b)b.click();return!!b},shut=()=>{for(let i=0;i<6&&box().length;i++)box().at(-1).click()};
const set=n=>{const d=n-bag.coins;bag.coins=n;if(d>0)bag.earned+=d;else bag.spent-=d;keep()};
// jobs and stamps may pay at the same moment: only lines with this reason are counted
const check=(name,want,f,re)=>{const a=bag.log[0]?.t,seen=new Set(bag.log),r=f(),sum=bag.log.filter(l=>!seen.has(l)&&re.test(l.w)).reduce((s,l)=>s+l.n,0);log.push(name+' '+sum);if(sum!==want)bad.push(`${name}: wanted ${want}, got ${sum}`);return r};
shut();set(2000);
const FOOD={Coffee:P.coffee,Tea:P.tea,Maggi:P.maggi,Pasta:P.pasta,'Veg puff':P.puff,Chips:P.chips,'Cold drink':P.coldDrink,Water:P.water,Meal:P.meal,Samosa:P.samosa,'Vada pav':P.vadaPav,Sandwich:P.sandwich};let n=0;
for(const s of G.spots.filter(s=>/Coffee shop|Vending|Food counter/.test(s.label)))for(const it in FOOD){const btn=()=>[...document.querySelectorAll('#game section button')].find(b=>b.textContent.startsWith(it+','));if(!G.match)G.startMatch(s);if(!btn())continue;n++;bag.energy=50;
 let e0=50;check(it,-FOOD[it],()=>{for(let k=0;k<12&&bag.energy===50;k++){if(!btn()){log.push(it+': menu closed by a joke');shut();if(G.match)G.endMatch();G.startMatch(s)}btn()?.click()}},new RegExp('^'+it+'$'));if(bag.energy<=50)bad.push(it+': no energy');
 shut();if(G.match)G.endMatch();G.startMatch(s);set(FOOD[it]-1);check(it+' too poor',0,()=>btn()?.click(),new RegExp('^'+it+'$'));set(2000);shut();if(G.match)G.endMatch()}
if(n<12)bad.push('food items found '+n);
// mess: thali by day, chai and biscuits in the evening
const mess=G.ROOMS.find(r=>r.id==='mess'),run=(k,d=.05)=>{for(let i=0;i<k;i++){for(const m of G.mods)if(m.always)try{m.update?.(d,i*d)}catch{};if(box().some(b=>/card|pant|forgot/i.test(b.textContent))&&!box().some(b=>/coins/.test(b.textContent)))shut()}};
const counter=re=>{for(let k=0;k<6;k++){for(let j=0;j<3&&box().length;j++)shut();G.me.x=mess.c[0]+5;G.me.y=mess.c[1];run(30);shut();G.me.y=mess.c[1]+5.6;for(let j=0;j<5;j++){run(10);if(box().some(b=>re.test(b.textContent)))return true;log.push('at counter: '+(box()[0]?.textContent||'nothing'));shut()}}return false};
G.setTime(0);G.enter(mess);run(20);shut();if(!counter(/thali/i))bad.push('no thali offer');else check('Thali',-P.thali,()=>pick(/thali/i),/^Mess thali$/);run(80);shut();
set(P.thali-1);if(counter(/thali/i))check('Thali too poor',0,()=>pick(/thali/i),/^Mess thali$/);run(80);shut();set(2000);
G.setTime(1);run(10);if(!counter(/chai/i))bad.push('no chai offer');else check('Chai',-P.chai,()=>pick(/^Chai/),/^Chai$/);run(80);shut();if(counter(/biscuit/i))check('Biscuits',-P.parleg,()=>pick(/^Biscuits/),/^Biscuits$/);else bad.push('no biscuits');shut();G.leave();run(5);shut();
// chai stand outside
{const m=G.mods.find(m=>m.stand);let ok=false;for(let k=0;k<4&&!ok;k++){G.me.x=m.stand[0]+4;G.me.y=m.stand[1]+3;run(70);shut();G.me.x=m.stand[0]+.9;G.me.y=m.stand[1]+1;run(10);ok=box().some(b=>/Chai/.test(b.textContent));if(!ok)shut()}if(ok)check('Chai at the stand',-P.chai,()=>pick(/^Chai/),/^Chai$/);else bad.push('no chai stand')}G.setTime(0);run(5);shut();
// jobs
const J=T('throwIn');for(let i=0;i<7;i++)J.take(i);check('Rubbish 5 of 7',5*R.rubbish,()=>J.throwIn(),/^Rubbish/);
J.offer(0);pick(/Yes/);check('Delivery',R.job,()=>J.arrive(),/^Delivery$/);J.offer(1);pick(/Yes/);J.late();check('Late delivery',R.late,()=>J.arrive(),/^Late/);
J.found();pick(/guard/);check('Wallet',R.wallet,()=>{J.hand();J.hand()},/^Lost wallet/);let pr=0;for(let i=0;i<30;i++){J.proxy();const c=bag.log[0];pick(/Deep/);}pr=bag.log.filter(l=>/^Proxy/.test(l.w)).length;log.push('proxy paid '+pr);if(pr>3)bad.push('proxy more than 3');shut();
// dogs
const D=T('bite'),d=D.dogs[0];set(100);D.chase(d);check('Bite',-P.dogBite,()=>D.bite(d),/^Dog bite$/);set(4);check('Bite when poor',-4,()=>D.bite(d),/^Dog bite$/);if(bag.coins!==0)bad.push('coins not 0');set(100);d.st='rest';d.friend=0;G.me.x=d.x+1.2;G.me.y=d.y;G.me.mode='walk';check('Feed',-P.parleg,()=>D.feed(),/^Biscuits for the dog$/);set(4);d.friend=0;check('Feed too poor',0,()=>D.feed(),/^Biscuits for the dog$/);
// matches: four wins, three are paid
set(500);check('4 wins, 3 paid',3*R.win,()=>{for(let i=0;i<4;i++)dispatchEvent(new CustomEvent('campus',{detail:'match-won'}))},/^Won a match$/);
const q=JSON.parse(localStorage.pccoeUI);log.push('saved limits '+Object.keys(q.fun.recent||{}).length);
if(bag.earned-bag.spent!==bag.coins)bad.push(`earned ${bag.earned} - spent ${bag.spent} is not ${bag.coins}`);if(bag.coins<0||bag.coins%1)bad.push('coins '+bag.coins);
return JSON.stringify({bad,log,done:Object.keys(JSON.parse(localStorage.pccoeUI).quests)})}catch(e){return 'STOP '+e.stack.slice(0,400)}})()
