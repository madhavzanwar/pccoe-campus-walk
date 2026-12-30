(async()=>{// plays the whole story with the real buttons: stopped, shop, card, helmet, guard. Good: every line true
const G=__g,me=G.me,bag=G.ctx.bag,mod=G.mods.find(m=>m.play?.[0]?.label==='Talk to the shop owner'),g=G.ctx.gates.find(q=>q.name==='Gate 3'),out={};let now=1000;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),run=s=>{for(let i=0;i<s*20;i++)mod.update(.05,now+=.05)},box=()=>document.getElementById('talk'),press=t=>{const b=[...box()?.querySelectorAll('button')||[]].find(b=>t==null||b.textContent.includes(t));if(!b)return false;b.click();return true};
const at=(q,s,o)=>{G.mode('fly');me.x=600;G.move(0,0);G.mode('walk');[me.x,me.y]=q.P(s,o);G.move(0,0);G.cam.position.set(me.x,1.7,-me.y);run(.2)};
document.getElementById('start').hidden=true;document.getElementById('hud').hidden=false;box()?.remove();bag.id=bag.helmet=false;bag.got={...bag.got,gate3:false};
at(g,0,-9);at(g,0,-2.2);out.stopped=/ID card/.test(box()?.textContent);out.no=press('No')&&/Buy one/.test(box().textContent)&&/another gate/.test(box().textContent);press('Buy one');out.free=!box();
[me.x,me.y]=G.ctx.shopAt(-.6,-1.5);G.cam.position.set(me.x,1.7,-me.y);G.startMatch(mod.play[0]);await wait(60);out.shop=press('ID card');out.name=press()&&press('blurry')&&press('Attendance')&&press('Print');run(3.3);out.card=bag.id&&!!document.getElementById('idcard');
G.startMatch(mod.play[0]);await wait(60);press('helmet');press('Take it');out.helmet=bag.helmet;
at(g,0,-9);at(g,0,-2.2);out.ask=press('Yes')&&press()&&press('Thank');out.known=bag.got.gate3===true;for(let i=0;i<40;i++)G.move(g.v[0]*.2,g.v[1]*.2);out.inside=g.so(me.x,me.y)[1]>1;out.saved=/gate3/.test(JSON.stringify(localStorage));return JSON.stringify(out)})()
