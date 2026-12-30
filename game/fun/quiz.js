// The maths quiz desk in the Central library. Sit down, 10 questions against the clock, 10 points for a right answer.
// Coins (REWARD.quiz for each point) are paid once, when the run ends, through money.js. At most one paid run in 10 minutes;
// earn's key 'quiz' with max 1 is saved in the bag, so loading the page again does not lift it.
import * as THREE from 'three';
import {Batch} from '../build.js';
import {bag,keep} from './talk.js';
import {earn,REWARD} from './money.js';
import {el} from '../ui/store.js';
import {makeRun,LEVELS} from './quiz_questions.js';

const LINES=['0: Even the calculator is crying.','10: One right! The pencil did its best.','20: Maths and you are just not talking these days.','30: Your answers are very creative.',
  '40: Almost half. The canteen would not give a half samosa for this.','50: Half right, half confident. Classic.','60: Passing marks! Call home.','70: Not bad. The last bench is proud.',
  '80: Sharp! Someone did the tutorial sheet.','90: So close. One sum stood between you and glory.','100: Topper alert! Sharma ji ka beta is scared.'];
// minutes till the next paid run, 0 = now
export const quizWait=()=>{const now=Date.now()/1e3,l=[].concat(bag.recent?.quiz||[]).filter(t=>now-t<600);return l.length?Math.max(1,Math.ceil((600-(now-Math.max(...l)))/60)):0};

export async function build(ctx){
  const r=ctx.ROOMS.find(q=>q.id==='lib');if(!r)return null;const[X,Y]=r.c,cx=X+3.6,cy=Y-8.4;
  document.head.append(el('link',{rel:'stylesheet',href:new URL('../ui/quiz.css',import.meta.url).href}));
  // ---------- the desk, a chair and the small board ----------
  const B=new Batch(),u=[1,0],b=(x,y,h,l,d,k,c)=>B.box(cx+x,cy+y,h,u,l,d,k,c,true);
  b(0,0,.72,1.5,.7,.05,'#8a5a36');for(const x of[-.68,.68])for(const y of[-.28,.28])b(x,y,.05,.07,.07,.68,'#4a3426');
  b(0,-.62,.45,.46,.44,.05,'#1f56ad');b(0,-.83,.5,.46,.05,.45,'#1f56ad');for(const x of[-.18,.18])for(const y of[-.8,-.45])b(x,y,.05,.04,.04,.4,'#2c3034');
  b(-.02,-.1,.775,.3,.4,.006,'#fbfbf8');b(.34,-.05,.775,.2,.28,.006,'#fbfbf8');b(.06,-.14,.785,.16,.015,.012,'#e6b02c');B.cyl(cx-.52,cy,.77,.05,.11,'#c4281f',10);
  for(const x of[-.62,.62])b(x,.3,.77,.04,.04,.62,'#5b6165');b(0,.32,1.1,1.36,.03,.56,'#1c2f55');
  const live=new THREE.Group(),board=ctx.sign('',1.3,.5,{bg:'#1c2f55',ink:'#ffffff',lines:['MATHS QUIZ','up to 1000 coins']});board.position.set(cx,1.38,-(cy+.295));live.add(B.mesh(ctx.M.paint),board);r.g.add(live);
  ctx.solids.push([[cx-.75,cy],[cx+.75,cy]]);

  // ---------- the card ----------
  let body=null,note=null,open=false,run=null,i=0,score=0,paid=false,deadline=0,next=0,shown=0,token=0,bar=null,secs=null,left=-1,buttons=[],asking=false;
  const btn=(text,go,cls='')=>el('button',{type:'button',className:cls,onclick:go},text);
  const screen=(...kids)=>{token++;asking=false;deadline=next=0;note.textContent='';note.className='qnote';body.replaceChildren(...kids.filter(Boolean));body.parentElement.scrollTop=0};
  function intro(){const w=quizWait(),head=el('h2',{tabIndex:-1},'Maths quiz');
    screen(head,el('p',{},'10 questions: 3 easy, 3 medium, 2 hard, 2 very hard. Each one has its own clock.'),el('p',{},`Right answer: 10 points. Every point pays ${REWARD.quiz} coins, up to ${REWARD.quiz*100} coins.`),
      el('p',{},'Leave in the middle and you get nothing.'),bag.quizBest!=null?el('p',{},`Your best: ${bag.quizBest} out of 100.`):null,
      w?el('p',{className:'qwait'},`Coins again in ${w} min. You can practise till then.`):null,
      el('div',{className:'qrow'},btn(w?'Practice run (no coins)':'Start the quiz',begin,'go'),btn('Not now',()=>ctx.endMatch())));head.focus()}
  // keep a number and its unit on one line
  const glue=s=>s.replace(/ (cm²|cm\b)/g,'\u00a0$1').replace(/π = /,'π\u00a0=\u00a0');
  function begin(e){if(e?.detail>1)return;run=makeRun();i=0;score=0;paid=!quizWait();ask()}
  function ask(){const q=run[i],head=el('h3',{tabIndex:-1},glue(q.text)),fig=el('div',{className:'qfig'});fig.innerHTML=q.svg;/* our own drawing, no words from outside */
    bar=el('i');secs=el('b',{},q.time+' s');left=q.time;
    buttons=q.choices.map((c,k)=>{const x=btn('',()=>answer(k),'qpick');x.append(el('kbd',{'aria-hidden':'true'},String(k+1)),el('span',{},glue(c)));return x});
    screen(el('div',{className:'qtop'},el('span',{},`Question ${i+1} of 10`),el('span',{className:'qtag'},LEVELS[q.level]),el('span',{},paid?`Score ${score}`:`Practice · ${score}`)),
      el('div',{className:'qtime'},el('u',{'aria-hidden':'true'},bar),secs),head,q.svg?fig:null,el('div',{className:'qgrid',role:'group','aria-label':'Answers. Keys 1 to 4 also work'},...buttons));
    asking=true;shown=performance.now();head.setAttribute('aria-label',`Question ${i+1} of 10, ${q.time} seconds. ${q.text}`);head.focus();
    // the clock starts only when the question is on the screen
    const t=token;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(t===token&&asking)deadline=performance.now()+q.time*1000}))}
  function answer(k){const now=performance.now();if(!asking||(k>=0&&now-shown<250))return;/* a double tap must not answer the next question */
    const q=run[i],late=k<0||(deadline&&now>deadline);asking=false;const ok=!late&&k===q.right;if(ok)score+=10;
    buttons.forEach((x,j)=>{x.setAttribute('aria-disabled','true');if(j===q.right)x.classList.add('right');else if(j===k)x.classList.add('wrong')});
    note.textContent=ok?'Right! +10 points':`${late?'Time over.':'Wrong.'} Right answer: ${q.choices[q.right]}`;note.className='qnote '+(ok?'up':'down');
    if(ok)ctx.beep(880,0,.12,.08,'triangle',1320);else ctx.beep(220,0,.22,.08,'square',160);
    next=now+(ok?900:1500);if(i===run.length-1)settle()/* paid as soon as the last answer is in */}
  let got=0;
  function settle(){got=paid?earn(score*REWARD.quiz,'Maths quiz',{key:'quiz',max:1}):0;if(!(bag.quizBest>=score))bag.quizBest=score;keep()}
  function end(){
    const sum=!paid?'Practice run, so no coins this time.':score&&!got?'A quiz was paid a little while ago, so no coins this time.':`${score} points × ${REWARD.quiz} = ${got} coins`;
    const head=el('h2',{tabIndex:-1},`${score} out of 100`);
    screen(head,el('p',{className:'qsum'},sum),el('p',{className:'qfun'},LINES[score/10].replace(/^\d+: /,'')),el('p',{},`Right answers: ${score/10} of 10. Your best: ${bag.quizBest}.`),
      el('div',{className:'qrow'},btn('Play again',e=>{if(e.detail<2)intro()},'go'),btn('Done',()=>ctx.endMatch())));
    head.setAttribute('aria-label',`Quiz over. ${score} out of 100. ${sum}`);head.focus();if(got)for(let k=0;k<3;k++)ctx.beep(660+k*220,k*.12,.14,.08,'triangle')}
  // keys 1 to 4 answer; they reach nothing else while the card is up
  addEventListener('keydown',e=>{if(!open||e.ctrlKey||e.metaKey||e.altKey)return;const m=/^(?:Digit|Numpad)([1-4])$/.exec(e.code);if(!m)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&asking)answer(m[1]-1)},true);

  const spot={x:cx,y:cy-1,r:1.3,label:'Play the maths quiz',
    start(){open=true;body=el('div');note=el('p',{className:'qnote',role:'status','aria-live':'polite'});ctx.ui.append(el('div',{id:'quiz'},el('div',{className:'qcard',role:'dialog','aria-label':'Maths quiz'},body,note)));intro()},
    update(){ctx.cam.position.set(cx,1.75,-(cy-2.3));ctx.cam.lookAt(cx,1.1,-cy);if(!open)return;const now=performance.now();
      if(asking&&deadline){const q=run[i],ms=Math.max(0,deadline-now);bar.style.transform=`scaleX(${ms/q.time/1000})`;const s=Math.ceil(ms/1000);if(s!==left){left=s;secs.textContent=s+' s';bar.classList.toggle('low',s<=5)}if(!ms)answer(-1)}
      else if(next&&now>=next){next=0;if(++i<run.length)ask();else end()}},
    stop(){open=asking=false;token++;run=null;ctx.me.x=cx;ctx.me.y=cy-1;ctx.me.yaw=0}};
  return{room:'lib',live,play:[spot],quiz:{get run(){return run},get i(){return i},get score(){return score},get paid(){return paid}}};
}
