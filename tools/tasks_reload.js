// after a reload the 10 minute limit still holds (tasks_test.js ends with a paid card hunt)
(async()=>{const G=__g,{bag}=await import('/fun/talk.js'),m=G.mods.find(m=>m.test?.startRide).test,c=bag.coins,n=bag.log.filter(l=>/Lost ID/.test(l.w)).length;G.R.render=()=>{};
for(const d of[...document.querySelectorAll('#talk button')])d.click();m.startCards();for(const q of m.state().cards){[G.me.x,G.me.y]=q.p;for(let i=0;i<3;i++)G.tick()}
return JSON.stringify({limitSaved:!!bag.recent.lostid,paidAfterReload:bag.log.filter(l=>/Lost ID/.test(l.w)).length-n,ended:!m.state()})})()
