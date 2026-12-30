// Fills the campus from Gate 3 with 1 m steps through the game's own walking code (G.move), on the scooter and on foot.
// window.__flood(mode) gives a Set of "x,y" cells that can be reached.
(()=>{window.__flood=mode=>{const G=__g,me=G.me,C=G.ctx,B=C.BOUND,seen=new Set();C.bag.helmet=C.bag.id=true;C.bag.got.gate3=true;const keep=[me.x,me.y,me.mode];me.mode=mode;
const g3=C.gates.find(g=>g.name==='Gate 3'),s=g3.P(0,6).map(Math.round),q=[s];seen.add(s+'');
while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+','+(y+dy);if(seen.has(k)||!C.inside(x+dx,y+dy,B))continue;me.x=x;me.y=y;for(let i=0;i<3;i++)G.move(dx/3,dy/3);if(Math.hypot(me.x-x-dx,me.y-y-dy)<.3){seen.add(k);q.push([x+dx,y+dy])}}}
[me.x,me.y,me.mode]=keep;return seen};return 'ok'})()
