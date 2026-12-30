// THE ONE PLACE FOR MONEY. 1 coin = 1 rupee of the campus. Nobody else changes bag.coins.
//   earn(20,'Beat the bell')                      gives coins
//   earn(20,'Stamp: library',{once:'stamp-lib'})  only the first time ever
//   earn(5,'Rubbish in the bin',{key:'bin',max:20}) at most 20 times in 10 minutes, so that nobody farms one thing
//   spend(75,'Mess thali')                        true if paid; false (nothing taken) if there is not enough, with a short message
//   lose(10,'Dog bite')                           takes up to what is there, gives back how much. Never below 0.
//   eat(40)                                       energy up. bag.energy is 0 to 100, tired() is true below 20
// Every change is written in bag.log (newest first, 300 lines): {t:time, n:+/- coins, w:why, c:coins after}
// bag.earned and bag.spent are totals that never get cut: earned - spent = coins, always.
import {bag,keep} from './talk.js';
export const START=150;
export const PRICE={idCard:50,helmet:40,coffee:20,chai:10,parleg:5,maggi:40,thali:75,dogBite:10,funnyHorn:1200,
  tea:10,pasta:70,puff:20,samosa:15,vadaPav:15,sandwich:35,coldDrink:20,chips:10,water:20,meal:70};
export const REWARD={coin:2,blueCoin:25,stamp:10,task:30,bell:30,rubbish:5,job:25,win:30,wallet:25,late:10,proxy:15,award:10};
bag.coins=Math.max(0,Math.floor(+bag.coins||0));if(!Array.isArray(bag.log))bag.log=[];bag.once={...bag.once};bag.energy??=100;
// when each limited thing was paid, in seconds; kept in the bag so that loading the page again does not lift the limits
const recent=bag.recent={...bag.recent};{const n=Date.now()/1e3;for(const k in recent){recent[k]=[].concat(recent[k]).filter(t=>t<=n&&n-t<600);if(!recent[k].length)delete recent[k]}}
const note=(n,w)=>{bag.log.unshift({t:Date.now(),n,w,c:bag.coins});bag.log.length=Math.min(300,bag.log.length);if(n>0)bag.earned+=n;else bag.spent-=n;keep();dispatchEvent(new CustomEvent('money',{detail:{n,w,coins:bag.coins}}))};
bag.spent=+bag.spent||0;bag.earned=bag.coins+bag.spent;/* also right for players who had coins before the totals */
const whole=n=>{n=Math.floor(+n);return n>0&&isFinite(n)?n:0};
if(!bag.once.start){bag.once.start=1;bag.coins+=START;note(START,'Pocket money from home')}
export function earn(n,why,{once,key,max=10}={}){n=whole(n);if(!n)return 0;if(once){if(bag.once[once])return 0;bag.once[once]=1}
  if(key){const now=Math.floor(Date.now()/1e3),l=recent[key]=(recent[key]||[]).filter(t=>now-t<600);if(l.length>=max)return 0;l.push(now)}bag.coins+=n;note(n,why);return n}
export const canPay=n=>bag.coins>=whole(n);
export function spend(n,why){n=whole(n);if(!n)return true;if(bag.coins<n){window.__g?.ctx?.say(`${why} costs ${n} coins. You have ${bag.coins}. Earn some first.`,3.5);return false}bag.coins-=n;note(-n,why);return true}
export function lose(n,why){n=Math.min(whole(n),bag.coins);if(n){bag.coins-=n;note(-n,why)}return n}
export const eat=n=>{bag.energy=Math.min(100,bag.energy+n);keep()},tired=()=>bag.energy<20;
// walking speed: tired is 25% slower, full of food is 10% faster
export const pace=()=>tired()?.75:bag.energy>80?1.1:1;
