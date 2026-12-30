// When can a slow, a normal and a good player buy the expensive things?  node tools/balance.mjs
// Coins per try are read from REWARD in game/fun/money.js, so change them there and run this again.
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../game/fun/money.js',import.meta.url),'utf8');
const R=Function('return '+src.match(/export const REWARD=(\{[\s\S]*?\});/)[1])(),START=+src.match(/export const START=(\d+)/)[1];
const PRICES=[['Funny horn',1200],['Lake pass',1500],['A date',2000]];// set by the owner
// food per 10 minutes (energy), coins on the road per 10 minutes, share of time spent only looking around, one time money
// (stamps and Jobs list) that comes in during the first hour, and how much of each thing this player gets
const PLAYERS={slow:{quiz:400,ride:R.rideBronze,cards:3*R.lostCard,pen:2*R.penaltyGoal,food:75,road:30,free:.4,once:300},
  normal:{quiz:600,ride:R.rideSilver,cards:4*R.lostCard,pen:3*R.penaltyGoal,food:100,road:50,free:.3,once:450},
  good:{quiz:800,ride:R.rideGold,cards:5*R.lostCard+R.lostAll,pen:4*R.penaltyGoal,food:100,road:80,free:.15,once:650}};
// name, minutes (walking there too), times in 10 minutes, coins
const tasks=p=>[['Library quiz',5,1,p.quiz],['Scooter time ride',2.5,1,p.ride],['Lost ID cards',4,1,p.cards],['Penalty shootout',2,1,p.pen],['Photo walk',3,1,3*R.photo],
  ['Win a game',4,3,R.win],['Race the bell',1.5,3,R.bell],['Delivery',1.5,4,R.job],['Lost wallet',2,2,R.wallet],['Outrun a dog',1,3,R.job],['5 rubbish in a bin',2,4,5*R.rubbish],['Proxy',.7,3,R.proxy]];
function play(p){const T=tasks(p),used=T.map(()=>[]),buys=[];let t=0,have=START,spent=0,done=0,food=0;
  while(t<300&&done<PRICES.length){// pick the thing that pays best per minute and is not used up
    let best=-1;T.forEach((q,i)=>{used[i]=used[i].filter(u=>t-u<10);if(used[i].length<q[2]&&(best<0||q[3]/q[1]>T[best][3]/T[best][1]))best=i});
    const step=best<0?1:T[best][1]/(1-p.free);if(best>=0){used[best].push(t);have+=T[best][3]}
    t+=step;have+=p.road*step/10+p.once*Math.min(step,Math.max(0,60-(t-step)))/60-p.food*step/10;
    while(done<PRICES.length&&have-spent>=PRICES[done][1]){spent+=PRICES[done][1];buys.push([PRICES[done][0],Math.round(t)]);done++}}
  return buys}
const out={};for(const[n,p]of Object.entries(PLAYERS)){out[n]=play(p);console.log(n.padEnd(7),out[n].map(([a,m])=>`${a} after ${m} min`).join(', '))}
for(const[n,p]of Object.entries(PLAYERS)){const q=play({...p,quiz:0});console.log(`${n} without the quiz: all three after ${q.at(-1)?.[1]??'300+'} min`)}
const all=out.normal.at(-1)[1];console.log(all<45?'Too fast for the normal player':all>100?'Too slow for the normal player':'Normal player is inside 45 to 100 minutes');
