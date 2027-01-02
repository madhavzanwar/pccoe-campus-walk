// THE ONE PLACE FOR MONEY. 1 coin = 1 rupee of the campus. Nobody else changes bag.coins.
//   earn(20,'Beat the bell')                      gives coins
//   earn(20,'Stamp: library',{once:'stamp-lib'})  only the first time ever
//   earn(5,'Rubbish in the bin',{key:'bin',max:20}) at most 20 times in 10 minutes, so that nobody farms one thing
//   spend(75,'Mess thali')                        true if paid; false (nothing taken) if there is not enough, with a short message
//   lose(10,'Dog bite')                           takes up to what is there, gives back how much. Never below 0.
//   eat(40)                                       energy up. bag.energy is 0 to 100, tired() is true below 20
//   drain(metres,dt,sec,{mode,chased,match})      energy used by moving and playing (fun/energy.js calls it every frame)
// Every change is written in bag.log (newest first, 300 lines): {t:time, n:+/- coins, w:why, c:coins after}
// lines() is the same list for reading: road coins one after another are one entry, k says how many. bag.log stays as it is
// bag.earned and bag.spent are totals that never get cut: earned - spent = coins, always.
import {bag,keep} from './talk.js';
export const START=150;
export const PRICE={idCard:50,helmet:40,coffee:20,chai:10,parleg:5,maggi:40,thali:75,dogBite:10,lakePass:1500,date:2000,funnyHorn:1200,
  tea:10,pasta:70,puff:20,samosa:15,vadaPav:15,sandwich:35,coldDrink:20,chips:10,water:20,meal:70};
export const REWARD={coin:2,blueCoin:25,stamp:10,task:30,bell:30,rubbish:5,job:25,win:30,wallet:25,late:10,proxy:15,award:10,quiz:10,
  rideGold:200,rideSilver:130,rideBronze:80,lostCard:30,lostAll:50,penaltyGoal:30,penaltyAll:50,photo:50};
bag.coins=Math.max(0,Math.floor(+bag.coins||0));if(!Array.isArray(bag.log))bag.log=[];bag.once={...bag.once};bag.energy=Number.isFinite(parseFloat(bag.energy))?Math.max(0,Math.min(100,parseFloat(bag.energy))):100;
// ALL ENERGY NUMBERS. Energy is 0 to 100. A normal day of walking and running needs food every 6 to 8 minutes.
export const ENERGY={
  walk:1/22,      // per metre on foot
  run:1/18,       // per metre running (Shift), also 2 times faster, so much more per minute
  ride:1/400,     // per metre on the scooter. The drone costs nothing
  runFrom:5,      // metres a second: faster than this on foot is running
  chase:1.8,      // running from a dog costs this many times more
  bite:6,         // one dog bite
  badminton:8,    // per minute of a game
  tableTennis:6,  // per minute of a game
  carrom:1.5,     // per minute, you sit
  point:.5,       // every badminton point you win
  rest:.1,        // per second given back while you stand or sit still ...
  restTo:30,      // ... but only up to here, so you can never be stuck
  wake:25,        // after fainting
  faintFee:10,    // most coins a faint can cost
  low:20,         // slower, and no running
  match:15,       // below this: eat before a game
  boost:60};      // seconds of extra speed after a coffee
// what each food gives (the price is in PRICE). Bigger meals give more for one coin.
export const FOOD_ENERGY={thali:100,meal:85,pasta:75,maggi:35,sandwich:30,puff:15,samosa:12,vadaPav:12,coldDrink:10,water:10,chips:7,chai:8,tea:8,coffee:8,parleg:4};
// when each limited thing was paid, in seconds; kept in the bag so that loading the page again does not lift the limits
const recent=bag.recent={...bag.recent};{const n=Date.now()/1e3;for(const k in recent){recent[k]=[].concat(recent[k]).filter(t=>t<=n&&n-t<600);if(!recent[k].length)delete recent[k]}}
const note=(n,w)=>{bag.log.unshift({t:Date.now(),n,w,c:bag.coins});bag.log.length=Math.min(300,bag.log.length);if(n>0)bag.earned+=n;else bag.spent-=n;keep();dispatchEvent(new CustomEvent('money',{detail:{n,w,coins:bag.coins}}))};
bag.spent=+bag.spent||0;bag.earned=bag.coins+bag.spent;/* also right for players who had coins before the totals */
const whole=n=>{n=Math.floor(+n);return n>0&&isFinite(n)?n:0};
if(!bag.once.start){bag.once.start=1;bag.coins+=START;note(START,'Pocket money from home')}
export function earn(n,why,{once,key,max=10}={}){n=whole(n);if(!n)return 0;if(once){if(bag.once[once])return 0;bag.once[once]=1}
  if(key){const now=Math.floor(Date.now()/1e3),l=recent[key]=(recent[key]||[]).filter(t=>now-t<600);if(l.length>=max)return 0;l.push(now)}bag.coins+=n;note(n,why);return n}
// asked before offering coins that can be paid again: {ok, minutes until ok, seconds until ok}
export function left(key,max=10){const now=Math.floor(Date.now()/1e3),l=(recent[key]||[]).filter(t=>now-t<600),s=l.length<max?0:600-(now-l[l.length-max]);return{ok:!s,seconds:s,minutes:Math.ceil(s/60)}}
export const noMore=(key,max)=>{const m=left(key,max).minutes;return`No more coins for this now. Again in ${m} minute${m===1?'':'s'}.`};
// asked before offering coins that are paid once
export const done=key=>!!bag.once[key];
// the newest of a group comes first, so its time and its coins after are right for the whole group
export const ROAD_COIN='Coin on the road',lines=()=>{const l=[];for(const q of bag.log){const p=l.at(-1);if(p&&q.w===ROAD_COIN&&p.w===ROAD_COIN){p.n+=q.n;p.k++}else l.push({...q,k:1})}return l};
export const canPay=n=>bag.coins>=whole(n);
export function spend(n,why){n=whole(n);if(!n)return true;if(bag.coins<n){window.__g?.ctx?.say(`${why} costs ${n} coins. You have ${bag.coins}. Earn some first.`,3.5);return false}bag.coins-=n;note(-n,why);return true}
export function lose(n,why){n=Math.min(whole(n),bag.coins);if(n){bag.coins-=n;note(-n,why)}return n}
const clamp=e=>Math.max(0,Math.min(100,e));
// the number on the screen; saved and told to listeners only when it changes
let seen=Math.round(bag.energy);
const set=e=>{if(!Number.isFinite(e))return;bag.energy=clamp(e);const r=Math.round(bag.energy);if(r!==seen){seen=r;keep()}};
export const shown=()=>Math.round(bag.energy);
export const full=()=>shown()>=100;
export const eat=n=>{n=+n;if(!(n>0))return;bag.energy=clamp(bag.energy+n);seen=shown();keep()},tired=()=>bag.energy<ENERGY.low;
let boost=0;export const coffeeBoost=()=>{boost=performance.now()+ENERGY.boost*1000},boosted=()=>performance.now()<boost;
// walking speed: tired is 25% slower (and you cannot run), full of food is 10% faster, coffee 15% faster for a minute
export const pace=()=>tired()?.75:(bag.energy>80?1.1:1)*(boosted()?1.15:1);
export const running=()=>!tired();
export const spendEnergy=n=>set(bag.energy-n);
// metres moved in this frame, its length dt (to tell walking from running), sec = real seconds that passed.
// match = 'badminton', 'tableTennis', 'carrom' or nothing
export function drain(metres,dt,sec,{mode='walk',chased=false,match}={}){
  if(!(dt>0)||!(sec>=0))return;const d=metres>0&&metres<2?metres:0/* more in one frame is a jump to another place */,v=d/dt;
  if(match)return set(bag.energy-(ENERGY[match]||0)*sec/60);
  if(mode==='fly'||v<.3){if(bag.energy>0/* at 0 you faint first */&&bag.energy<ENERGY.restTo)set(Math.min(ENERGY.restTo,bag.energy+ENERGY.rest*sec));return}
  const run=mode==='walk'&&v>ENERGY.runFrom;set(bag.energy-d*(mode==='ride'?ENERGY.ride:run?ENERGY.run:ENERGY.walk)*(chased&&run?ENERGY.chase:1))}
// asked before a game starts. Games with a friend over the network are never stopped (their spots are not called "Play ...")
export function tooTired(spot){if(bag.energy>=ENERGY.match||!/^Play (badminton|table tennis)/.test(spot?.label||''))return false;window.__g?.ctx?.say('Too hungry to play. Eat something first, champion.',3.5);return true}
