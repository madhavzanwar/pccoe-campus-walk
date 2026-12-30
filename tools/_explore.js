(()=>{const S=__flood('walk'),C=__g.ctx;const ring=[[17,-133],[10,-94],[33,-60],[50,12],[58,79],[36,150],[75,138],[84,50],[45,45],[8,5],[-40,-49],[-33,-118]];const pav=[31,-184];
const cards=[[-84,-112],[-66,-96],[-52,-128],[-20,-140],[14,-156],[30,-168],[40,-185],[22,-120],[5,-70],[-8,-88],[-30,-70],[-48,-62],[-84,-86],[-22,-40],[-2,-48],[46,-70],[52,-30],[56,0],[72,25],[92,45],[62,48],[80,90],[96,130],[58,150],[70,170],[40,175],[15,170],[12,130],[38,100],[30,75],[20,50],[-10,15],[-28,-6],[44,28],[-70,-120]];
const ok=p=>S.has(p+'');
// shortest path on the cells, keeping a little off the walls
const wall=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>!S.has((x+a)+','+(y+b))).length;
const path=(a,b)=>{const D=new Map([[a+'',0]]),P=new Map(),h=[[0,a]];while(h.length){h.sort((p,q)=>q[0]-p[0]);const[d,[x,y]]=h.pop();if(x===b[0]&&y===b[1]){const r=[b];let k=b+'';while(P.has(k)){const p=P.get(k);r.unshift(p);k=p+''}return r}for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=[x+dx,y+dy],k=n+'';if(!S.has(k))continue;const e=d+Math.hypot(dx,dy)*(1+wall(...n)*.6);if(e<(D.get(k)??1e9)){D.set(k,e);P.set(k,[x,y]);h.push([e,n])}}}};
const see=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=l;t+=.5){const x=a[0]+(b[0]-a[0])*t/l,y=a[1]+(b[1]-a[1])*t/l;if(!S.has(Math.round(x)+','+Math.round(y))||wall(Math.round(x),Math.round(y))>1)return false}return true};
let at=pav,route=[pav],len=0,bad=[];for(const r of ring){if(!ok(r)){bad.push(r);continue}const p=path(at,r);if(!p){bad.push(['nopath',r]);continue}let i=0;while(i<p.length-1){let j=p.length-1;while(j>i+1&&!see(p[i],p[j]))j--;route.push(p[j]);i=j}at=r}
for(let i=1;i<route.length;i++)len+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);
return JSON.stringify({pav:ok(pav),badRing:bad,len,route,cardsBad:cards.filter(p=>!ok(p)),n:cards.length})})()
