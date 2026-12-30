// window.messPic(0 he asks | 1 behind you | 2 after paying)
window.messPic=async k=>{const G=__g,me=G.me,ms=window.__funPeople[2],a=ms.P.a,room=G.ROOMS.find(q=>q.id==='mess'),box=()=>document.getElementById('talk'),{bag}=await import('/fun/talk.js');
if(!document.getElementById('start').hidden)document.getElementById('play').click();const v=document.getElementById('view');if(v.getAttribute('aria-pressed')==='true')v.click();const step=n=>{for(let i=0;i<n;i++)ms.update(.05)},look=()=>{me.yaw=Math.atan2(-(a.x-me.x),a.y-me.y);me.pitch=-.12};
if(k===0){bag.coins=200;bag.energy=25;G.leave();step(1);while(box())box().querySelector('button').click();G.enter(room);for(let i=0;i<150&&!box();i++)step(1);look()}
if(k===1){box().querySelectorAll('button')[box().querySelectorAll('button').length-1].click();const y=me.y;for(let i=0;i<50;i++){me.y+=.08;step(1)}step(40);look()}
if(k===2){G.leave();step(1);bag.coins=200;bag.energy=25;G.enter(room);for(let i=0;i<150&&!box();i++)step(1);look();box().querySelector('button').click();step(6);look()}
return [ms.state,+Math.hypot(me.x-a.x,me.y-a.y).toFixed(2),bag.coins,bag.energy]};1
