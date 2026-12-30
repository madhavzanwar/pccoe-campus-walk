// Picks a picture place: window.pic(0 vlogger | 1 teacher | 2 mess man asks | 3 mess man behind you), after fun_people_test.js or alone
(()=>{const G=__g,me=G.me,P=window.__funPeople;if(!document.getElementById('start').hidden)document.getElementById('play').click();
window.pic=i=>{const n=performance.now.bind(performance),d=G.R.render;let T=n();G.R.setAnimationLoop(null);G.R.render=()=>{};performance.now=()=>T;const go=s=>{for(let t=0;t<s;t+=.04){T+=40;G.tick()}},look=a=>{me.yaw=Math.atan2(-(a.x-me.x),a.y-me.y);me.pitch=-.06};
 G.leave();G.mode('walk');const a=P[Math.min(i,2)].P.a;if(i<2){me.x=a.x+40;me.y=a.y-30;go(3);me.x=a.x+Math.cos(a.f)*2.3;me.y=a.y+Math.sin(a.f)*2.3;if(!i){me.x=a.x+1.2;me.y=a.y-2}look(a);go(2.2);look(a)}
 else{const r=G.ROOMS.find(q=>q.id==='mess');G.enter(r);go(4);look(a);if(i>2){const t=document.getElementById('talk');t.querySelector('button').click();document.querySelector('#talk button').click();G.key.KeyW=1;me.yaw=0;go(1.2);G.key.KeyW=0;go(3.2);look(a)}}
 {const k=T-n();performance.now=()=>n()+k}G.R.render=d;G.tick();G.tick();return[a.x,a.y,me.x,me.y,P[Math.min(i,2)].state].join(' ')};return 'ok'})()
