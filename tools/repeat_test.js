// No coins twice for one task. The same file runs three times in one page:
// 1 first play, 2 after loading the page again, 3 after "Reset game". bad must be empty.
// bash slot.sh python3 tools/shot.py '[{"js":"@repeat_test.js","w":500},{"js":"setTimeout(()=>location.reload(),50);1","w":5000},{"js":"@repeat_test.js","w":8000},{"js":"@repeat_test.js","w":500}]'
(async()=>{try{
const W=ms=>new Promise(r=>setTimeout(r,ms));while(!window.__g)await W(300);const G=window.__g,$=i=>document.getElementById(i);
if(!$('start').hidden)$('play').click();await W(1500);G.stop();G.R.render=()=>{};
const{bag,keep}=await import('/fun/talk.js'),{REWARD:R}=await import('/fun/money.js'),phase=+sessionStorage.phase||1,bad=[],log=[];
const mod=k=>G.mods.find(m=>m.test&&k in m.test),J=mod('throwIn').test,CM=mod('attend'),D=mod('bite').test,me=G.me;
const box=()=>[...document.querySelectorAll('#talk button')],pick=re=>{const b=box().find(b=>re.test(b.textContent));b?.click();return b},shut=()=>{for(let i=0;i<6&&box().length;i++)box().at(-1).click()};
const run=(m,n=3)=>{for(let i=0;i<n;i++)m.update(.05,G)},jm=mod('throwIn'),msg=()=>$('msg').textContent,quiet=()=>{$('msg').textContent=''},btn=$('jobbtn');
const click=()=>{btn.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));btn.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:2}))};
const paid=(re,f)=>{const seen=new Set(bag.log);f();return bag.log.filter(l=>!seen.has(l)&&re.test(l.w)).reduce((s,l)=>s+l.n,0)};
const paidW=async(re,f)=>{const seen=new Set(bag.log);await f();return bag.log.filter(l=>!seen.has(l)&&re.test(l.w)).reduce((s,l)=>s+l.n,0)};
const eq=(n,v,want)=>{log.push(n+' '+v);if(v!==want)bad.push(`${n}: wanted ${want}, got ${v}`)},has=(n,t,re)=>{log.push(n+' "'+t+'"');if(!re.test(t))bad.push(n+': message "'+t+'"')};
const at=(x,y)=>{me.x=x;me.y=y;me.mode='walk';me.v=0;run(jm,2)},first=phase!==2;
shut();G.setTime(0);
// deliveries: every student, three times each, through the button and with a double click
for(let i=0;i<J.JOBS.length;i++){const[id,what]=J.JOBS[i],from=J.P[id][1];
  const v=paid(/elivery$/,()=>{for(let k=0;k<3;k++){J.state().run&&J.arrive();at(...from);quiet();click();if(pick(/Yes/)){const to=J.P[J.state().run.to][1];at(...to);click()}shut()}});
  eq('delivery '+id,v,first?R.job:0);has('student '+id+' after',msg(),/already helped/i)}
// lost wallet
eq('wallet',paid(/^Lost wallet/,()=>{for(let k=0;k<3;k++){quiet();J.found();pick(/guard/);J.hand();J.hand();shut()}}),first?R.wallet:0);has('guard after',msg(),/already helped/i);
// proxy: try until it has worked, many times more
quiet();eq('proxy',paid(/^Proxy/,()=>{for(let k=0;k<60;k++){J.proxy();pick(/Deep/);shut()}}),first?R.proxy:0);quiet();J.proxy();has('friend after',msg(),/already helped/i);shut();
// rubbish: 3 full hands = 15 pieces, only 10 are paid in 10 minutes
let pieces=0;const rub=paid(/^Rubbish/,()=>{for(let k=0;k<3;k++){J.R.forEach(q=>q.off=0);for(let i=0;i<5;i++)J.take(k*5+i);pieces+=J.state().held;quiet();J.throwIn();J.throwIn()}});
log.push('pieces '+pieces);eq('rubbish',rub,phase===2?0:10*R.rubbish);has('rubbish limit',msg(),/No more coins for this now\. Again in \d+ minutes?\./);
// matches and bell: 3 in 10 minutes
quiet();eq('wins',paid(/^Won a match/,()=>{for(let i=0;i<5;i++)dispatchEvent(new CustomEvent('campus',{detail:'match-won'}))}),phase===2?0:3*R.win);has('win limit',msg(),/No more coins for this now\. Again in \d+/);
quiet();eq('bell',await paidW(/^Race the bell/,async()=>{for(let i=0;i<5;i++){$('msg').textContent=`You made it with ${i+1} seconds left!`;await W(30)}}),phase===2?0:3*R.bell);has('bell limit',msg(),/No more coins for this now\. Again in \d+/);
// dogs: outrun one five times
quiet();{D.life(.05,true);const d=D.dogs[0];eq('outran dog',paid(/^Outran/,()=>{for(let i=0;i<5;i++){me.x=12;me.y=-60;me.mode='walk';d.x=me.x+9;d.y=me.y;D.chase(d);d.ran=20;d.left=0;D.life(.05,true)}}),phase===2?0:3*R.job);has('dog limit',msg(),/No more coins for this now\. Again in \d+/)}
// a coin on the road and a blue coin: once, and again only after 10 minutes, also when the page was loaded again
for(const c of[CM.test.C.find(c=>c.v===R.coin),CM.test.C.find(c=>c.v>R.coin)]){const want=phase===2?0:c.v;
  if(phase===2&&!(c.off>0))bad.push('a collected coin is back on the road after loading: '+c.v);
  log.push('coin state '+JSON.stringify([c.off,$('start').hidden,!!G.match,!!G.room,me.mode,$('hud').className,!!bag.recent['coin'+c.i]]));
  eq('road coin '+c.v,paid(/oin/,()=>{for(let k=0;k<3;k++){me.x=c.x;me.y=c.y;me.mode='walk';run(CM,2);c.off=0;me.x=c.x+30;run(CM,1)}}),want)}
// jobs from the list: once
eq('job thali',paid(/^Job: Eat/,()=>{for(let i=0;i<3;i++)dispatchEvent(new CustomEvent('campus',{detail:'thali'}))}),first?25:0);
// going into a room and out again gives nothing new
{const mess=G.ROOMS.find(r=>r.id==='mess');eq('after a room',paid(/elivery|^Lost|^Proxy|^Job|^Rubbish|^Won/,()=>{G.enter(mess);for(const m of G.mods)if(m.always)try{m.update?.(.05,G)}catch{};shut();G.leave();J.found();pick(/guard/);J.hand();J.proxy();pick(/Deep/);shut();at(...J.P[J.JOBS[0][0]][1]);click();pick(/Yes/);dispatchEvent(new CustomEvent('campus',{detail:'thali'}));dispatchEvent(new CustomEvent('campus',{detail:'match-won'}))}),0)}
// the wallet says Once or Again after, and Done
CM.test.shop(2);{const t=$('wallet').textContent;has('wallet tab once',t,/Once/);has('wallet tab again',t,/Again after \d+ minutes/);has('wallet tab done',t,/Done ✓/)}$('wallet').close();
if(bag.earned-bag.spent!==bag.coins)bad.push('earned - spent is not the coins');
const gold=CM.test.C.filter(c=>c.v===R.coin).length,blue=CM.test.C.filter(c=>c.v>R.coin).length;
log.push(`road coins ${gold} gold, ${blue} blue; coins now ${bag.coins}`);
sessionStorage.phase=phase+1;
if(phase===2)setTimeout(async()=>(await import('/ui/store.js')).resetGame(),300);
return JSON.stringify({phase,bad,log})}catch(e){return 'STOP '+e.stack.slice(0,600)}})()
