// Energy: watches how you move and play, warns when you are hungry, and lets you faint softly at 0. Numbers: ENERGY in money.js.
import {bag,keep,talking} from './talk.js';
import {drain,eat,lose,spendEnergy,shown,ENERGY} from './money.js';
import {el} from '../ui/store.js';

export function energy(ctx){const{me}=ctx,$=id=>document.getElementById(id);
  document.head.append(el('style',{},'#faint{position:fixed;inset:0;z-index:55;background:#000;opacity:0;pointer-events:none;transition:opacity .6s}#faint.on{opacity:1}'));
  const fade=el('div',{id:'faint'});document.body.append(fade);
  addEventListener('campus',e=>{const k=e.detail?.type||e.detail;if(k==='dogbite')spendEnergy(ENERGY.bite);if(k==='badminton-point')spendEnergy(ENERGY.point)});
  const kind=g=>{const l=g.match.label;return/badminton/i.test(l)||l===''&&g.room?.id==='sport'?'badminton':/table tennis/i.test(l)?'tableTennis':/carrom/i.test(l)?'carrom':null};
  let last=performance.now(),x=me.x,y=me.y,low=false,down=0;
  // wake up at the canteen: a little energy back, a small price only if you have it
  function wake(g){dispatchEvent(new Event('fainted'));if(g.room||g.match)g.leave();if(g.match)g.endMatch();if(me.mode!=='walk')g.mode('walk');
    const s=g.spots.find(q=>q.label.startsWith('Coffee shop'));if(s){me.x=s.x;me.y=s.y;me.v=0;me.h=1.7}x=me.x;y=me.y;eat(ENERGY.wake-bag.energy);
    const paid=bag.coins>=ENERGY.faintFee?lose(ENERGY.faintFee,'Fainted: glucose at the canteen'):0;
    ctx.say(paid?`You fainted! Friends carried you to the canteen. Glucose cost ${paid} coins. Now eat something.`:'You fainted! Canteen anna gave you a free glass of water and a biscuit. Now earn a few coins and eat.',6)}
  return{update(dt,g){const now=performance.now(),sec=Math.max(0,Math.min(1,(now-last)/1000));last=now;
    const d=Math.hypot(me.x-x,me.y-y);x=me.x;y=me.y;
    if(!$('start').hidden||$('hud').classList.contains('touring')){if(down){down=0;fade.classList.remove('on')}return}
    if(down){down+=sec;if(down>=.9){down=0;if(!g.match)wake(g);fade.classList.remove('on')}return}
    drain(d,dt,sec,{mode:me.mode,chased:$('hud').classList.contains('chased'),match:g.match?kind(g):null});
    const e=bag.energy;
    if(shown()<60&&!bag.once.energyHint&&!g.match){bag.once.energyHint=1;keep();ctx.say('Your Energy bar is going down. Food fills it: try the canteen or the mess.',6)}
    else if(e>0&&e<ENERGY.low&&!low&&!g.match)ctx.say('Your stomach is louder than the college bell. Eat something! No running till then.',5);
    if(!g.match)low=e<ENERGY.low;
    if(e<=0&&!g.match&&!talking()&&me.mode!=='fly'&&!document.querySelector('dialog[open]')){down=1e-3;fade.classList.add('on');ctx.say('Everything is going dark… so hungry…',2)}}}}
