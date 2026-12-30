log('spots',G.spots.map(s=>s.label).join(', '),'| mods',G.mods.length);
let bad=0;for(const m of G.mods){try{for(let i=0;i<600;i++)m.update?.(1/60,i/60);m.live?.traverse?.(o=>{if(!isFinite(o.position.x+o.position.y+o.position.z))bad++})}catch(e){log('MOD FAIL',m.room||JSON.stringify(m.c),e.message)}}log('nan',bad);
for(const s of G.spots.filter(s=>/play/i.test(s.label))){try{const r=G.ROOMS.find(r=>Math.hypot(r.c[0]-s.x,r.c[1]-s.y)<40);if(r)enter(r.id);G.startMatch(s);await step(2);log('start',s.label,!!G.match);G.endMatch();G.leave()}catch(e){log('PLAY FAIL',s.label,e.message)}}
