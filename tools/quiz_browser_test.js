// The maths quiz in the loaded game: all right, all wrong, time over, leaving, second run within 10 minutes. bad must be empty.
(async()=>{try{const G=__g,me=G.me,{bag}=await import('/fun/talk.js'),bad=[],ok=(v,n)=>{if(!v)bad.push(n)},Q=G.mods.find(m=>m.quiz),r=G.ROOMS.find(q=>q.id==='lib'),spot=Q.play[0];
let clock=performance.now();performance.now=()=>clock;const render=G.R.render;G.R.render=()=>{};
const frame=()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))),tick=(ms=50)=>{for(let t=0;t<ms;t+=50){clock+=50;G.tick()}};
const key=(code,k)=>{dispatchEvent(new KeyboardEvent('keydown',{code,key:k,bubbles:true,cancelable:true}));dispatchEvent(new KeyboardEvent('keyup',{code,key:k,bubbles:true}))};
const card=()=>document.querySelector('#quiz .qcard'),text=()=>card()?.textContent||'',button=t=>[...document.querySelectorAll('#quiz button')].find(b=>b.textContent.includes(t)),note=()=>document.querySelector('#quiz .qnote').textContent;
const paidLines=()=>bag.log.filter(l=>l.w==='Maths quiz'),out={};
delete bag.recent.quiz;delete bag.quizBest;bag.energy=80;
G.enter(r);[me.x,me.y]=[spot.x,spot.y];tick(500);const door=document.querySelector('#door button');ok(door?.textContent==='Play the maths quiz (E)','door button: '+door?.textContent);
const sit=()=>{[me.x,me.y]=[spot.x,spot.y];tick(500);key('KeyE','e');ok(G.match===spot,'E did not sit down')};
// one question: how = right, wrong or none (let the clock run out)
const play=async(how,n=10,use='key')=>{for(let i=0;i<n;i++){await frame();tick(300);const q=Q.quiz.run[Q.quiz.i],k=how==='right'?q.right:(q.right+1)%4;ok(text().includes(`Question ${i+1} of 10`)&&card().querySelector('h3').textContent.replace(/\u00a0/g,' ')===q.text,'question '+(i+1)+' not shown');ok(!/null|undefined|NaN/.test(text()),'stray word on the card');
  if(use==='key')key('Digit'+(k+1),String(k+1));else{const b=card().querySelectorAll('.qpick')[k];b.click();b.click()}
  key('Digit'+((k+1)%4+1),'x');/* a second choice must not count */ok(how==='right'?/Right!/.test(note()):/Wrong\. Right answer/.test(note()),'note '+note());tick(how==='right'?1000:1600)}};
// 1. all right
let c=bag.coins;sit();ok(!/null|undefined/.test(text()),'stray word on the first card: '+text());button('Start the quiz').click();await play('right');
ok(bag.coins-c===1000,'all right paid '+(bag.coins-c));ok(text().includes('100 points × 10 = 1000 coins'),'sum line: '+text());ok(text().includes('100 out of 100')&&text().includes('Sharma'),'result 100');ok(paidLines().length===1,'paid lines '+paidLines().length);ok(bag.quizBest===100,'best');ok(me.mode==='walk','number keys changed the mode');out.allRight=bag.coins-c;
tick(3000);ok(bag.coins-c===1000,'paid again later');
// 2. second run within 10 minutes: only practice
c=bag.coins;button('Play again').click();ok(/Coins again in 10 min/.test(text()),'no wait line: '+text());ok(!button('Start the quiz'),'paid start offered too soon');button('Practice run').click();ok(!Q.quiz.paid,'practice is paid');await play('right',10,'click');
ok(bag.coins===c&&paidLines().length===1,'practice paid');ok(text().includes('no coins'),'practice line');out.second=bag.coins-c;
// after 10 minutes paid again; all wrong gives nothing
bag.recent.quiz=[bag.recent.quiz[0]-601];button('Play again').click();ok(button('Start the quiz'),'no paid start after 10 min');button('Start the quiz').click();ok(Q.quiz.paid,'not paid run');c=bag.coins;await play('wrong');
ok(bag.coins===c,'all wrong paid '+(bag.coins-c));ok(text().includes('0 points × 10 = 0 coins')&&text().includes('calculator'),'result 0: '+text());ok(bag.quizBest===100,'best lost');out.allWrong=bag.coins-c;
// 3. time over
button('Play again').click();button('Start the quiz').click();await frame();let q=Q.quiz.run[0];tick(q.time*1000-200);ok(note()==='','over too early');tick(400);ok(note()===`Time over. Right answer: ${q.choices[q.right]}`,'time over note: '+note());ok(card().querySelectorAll('.qpick')[q.right].classList.contains('right'),'right answer not marked');
key('Digit'+(q.right+1),'1');ok(Q.quiz.score===0,'answered after time');tick(1100);ok(Q.quiz.i===0,'went on too early');tick(300);ok(Q.quiz.i===1,'did not go on');
// the page was hidden: no frames, the clock went on; the next question still gets its full time
await frame();clock+=200000;tick(50);ok(/Time over/.test(note()),'hidden time not counted');tick(1600);await frame();tick(1000);ok(Q.quiz.i===2&&note()==='','next question lost time while hidden');
// late key before the next frame counts as too late
q=Q.quiz.run[2];clock+=q.time*1000;key('Digit'+(q.right+1),'1');ok(/Time over/.test(note())&&Q.quiz.score===0,'late answer counted');out.timeOver='ok';
key('Escape','Escape');ok(!G.match&&!card(),'Esc did not leave');delete bag.recent.quiz;
// leaving right after the last answer keeps the coins: the run is finished
c=bag.coins;sit();button('Start the quiz').click();await play('right',9);await frame();tick(300);{const q=Q.quiz.run[9];key('Digit'+(q.right+1),'1')}key('Escape','Escape');tick(3000);ok(bag.coins-c===1000,'left after the last answer: '+(bag.coins-c));delete bag.recent.quiz;
// 4. leaving in the middle pays nothing, by Esc and by the button
for(const way of['Esc','button']){c=bag.coins;sit();button('Start the quiz').click();await play('right',9);if(way==='Esc')key('Escape','Escape');else document.getElementById('quit').click();tick(3000);ok(!G.match&&!card(),'still sitting');ok(bag.coins===c&&!bag.recent.quiz,'leaving by '+way+' paid')}
out.leaving=bag.coins-c;
// a paid run at 70, left there for the reload check
c=bag.coins;sit();button('Start the quiz').click();for(let i=0;i<10;i++){await frame();tick(300);const q=Q.quiz.run[i],k=i<7?q.right:(q.right+1)%4;key('Digit'+(k+1),'1');tick(1600)}ok(bag.coins-c===700&&text().includes('70 points × 10 = 700 coins'),'70: '+(bag.coins-c));out.seventy=bag.coins-c;
button('Done').click();ok(!G.match,'Done did not close');ok(bag.coins===bag.earned-bag.spent,'money sums');G.R.render=render;
return JSON.stringify({bad,out,coins:bag.coins,paidLines:paidLines().length})/* 3: all right, last answer then Esc, 70 */}catch(e){return 'STOP '+e.stack.slice(0,600)}})()
