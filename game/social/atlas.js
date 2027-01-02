import data from './plan.js';
import {inside,near,LAKE,PARK} from '../talav_plan.js';
const {shape,roads,field,north,boundary,gates}=data;
export const areas=[
 ['Canteen',3.5,-33.3],['Green Ground',-33,-81],['Mechanical',39,-111],
 ['Admin & IT',-54,-121],['Academic Block',78,-13],['Architecture',19,-12],
 ['Computer Science',-7,-151],['Polytechnic',-56,-53],['Polytechnic North',-2,10],
 ['Sports Complex',82,50],['Sports Ground',77,112],['Management',35,94],
 ['Girls’ Hostel',16,153],['Boys’ Hostel',69,175],['Hostel 2',19,-165],
 ...gates
];
export function areaAt({latitude,longitude,accuracy}){
 if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy>65)return -1;
 const x=(longitude-73.7621)*105510,y=(latitude-18.6528)*110700;
 if(!inside(x,y,boundary))return -1;
 const dist=([,a,b])=>Math.hypot(a-x,b-y);
 return areas.reduce((best,p,i)=>dist(p)<dist(areas[best])?i:best,0);
}
// Build cartography once. Pan and zoom only copy the visible area.
export function atlas(outer){
 const paper=document.createElement('canvas'),density=4,ctx=paper.getContext('2d');
 paper.width=480*density;paper.height=620*density;
 ctx.setTransform(density,0,0,-density,240*density,310*density);
 let seed=1024;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const path=(p,loop=true)=>{ctx.beginPath();for(const [x,y] of p)ctx.lineTo(x,y);if(loop)ctx.closePath()};
 const fill=c=>{ctx.fillStyle=c;ctx.fill()};
 const stroke=(c,w)=>{ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()};
 const patch=(p,c)=>{path(p);fill(c)};
 const line=(p,c,w)=>{path(p,false);stroke(c,w)};
 const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);fill(c)};
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const off=(p,dx,dy)=>p.map(([x,y])=>[x+dx,y+dy]);
 ctx.lineJoin=ctx.lineCap='round';
 box(-240,-310,480,620,'#eaece5');
 patch(PARK,'#cde6c1');patch(LAKE,'#a3d7ec');
 const outskirts=outer.r.filter(r=>!r[2]).map(r=>[r[3],/primary|secondary/.test(r[0])?10:r[4]||5]);
 for(const [p,w] of outskirts)line(p,'#fffef9',w+2.2);
 for(const [p,w] of outskirts)line(p,'#f9faf5',w);
 for(const b of outer.b){
   const p=b.filter(Array.isArray);
   if(!p.length||!p.some(([x,y])=>Math.abs(x)<245&&Math.abs(y)<310))continue;
   patch(off(p,1,-2),'#d4dcd5');patch(p,'#e2e4df');stroke('#f5f6f2',.65);
 }
 patch(boundary,'#cbe8b5');stroke('#b2d598',1);
 const grass=[['#b8dfa7',4],['#e4f2cc',1.4]];
 for(const [c,width] of grass) for(const p of Object.values(shape)){path(p);stroke(c,width+5)}
 for(const p of [field,north]){patch(p,'#a4d99e');stroke('#fbf4d7',3)}
 // Draw pitch stripes, goal boxes and centre circle in the ground's own axes.
 ctx.save();
 const u=field[1][0]-field[0][0],v=field[1][1]-field[0][1];
 ctx.translate(-19,-80.4);ctx.rotate(Math.atan2(v,u));
 box(-21,-38,42,76,'#76c694');
 for(let i=0;i<10;i++)box(-21,-38+i*7.6,42,3.8,'#89ce98');
 const chalk='#ecffe7';
 ctx.strokeStyle=chalk;ctx.lineWidth=.55;ctx.strokeRect(-18,-30,36,60);
 line([[-18,0],[18,0]],chalk,.5);dot(0,0,5.1,'#ffffff0b');stroke(chalk,.5);dot(0,0,.6,chalk);
 for(let i=0;i<2;i++){
   ctx.strokeRect(-10,-30,20,9);ctx.strokeRect(-5,-30,10,4);
   box(-2.3,-31,4.6,1,chalk);dot(0,-23,.42,chalk);
   ctx.beginPath();ctx.arc(0,-23,4,.55,2.6);stroke(chalk,.5);ctx.rotate(Math.PI)
 }
 ctx.restore();
 const front=[[-115,-113],[-39,-170],[53,-237]],lanes=[...roads,[[37,-207],[40,-148],[49,-100],[56,-66],[42,-37]],front];
 for(const [c,w] of [['#b8cbbd',12.6],['#f4f2e4',12],['#fffef8',8.3]])for(const p of lanes)line(p,c,p===front?w+7:w);
 ctx.setLineDash([2.2,2.8]);
 for(const p of [roads[0],front])line(p,'#d0d3ca',.52);
 ctx.setLineDash([]);
 function tree(x,y,r){
  const variant=Math.floor(rand()*4);
  const hue=['#65b882','#86c875','#68b997','#8dc979'][variant];
  dot(x+r*.4,y-r*.8,r*1.08,'#306a5424');dot(x+.3,y-.8,r,'#52916a');
  dot(x,y,r,hue);dot(x-r*.22,y+r*.3,r*.7,['#91d691','#b1dc8c','#8bd2a0','#a6dc83'][variant]);
  dot(x-r*.39,y+r*.5,r*.28,'#e2ffb950');
 }
 const blocked=(x,y,r)=>[field,north,...Object.values(shape)].some(p=>inside(x,y,p)||near(x,y,p,true)<r);
 for(let i=0;i<2000;i++){
   const x=rand()*428-214,y=rand()*550-275,r=1.45+rand()*2.5;
   if(inside(x,y,LAKE)||lanes.some(p=>near(x,y,p,false)<5+r))continue;
   if(inside(x,y,boundary)){
     if(!blocked(x,y,r-1))tree(x,y,r);
   }else if(!outskirts.some(([p,w])=>near(x,y,p,false)<w/2+r)){
     ctx.globalAlpha=.43;tree(x,y,r);ctx.globalAlpha=1;
   }
 }
 for(const p of [...roads,front])for(let i=1;i<p.length;i++){
   const [x,y]=p[i-1],a=p[i][0]-x,b=p[i][1]-y,n=Math.hypot(a,b),w=p===front?10:6.25;
   for(let k=2;k<n;k+=6+rand()*3)for(const side of [-1,1]){
     const tx=x+(a*k-b*w*side)/n,ty=y+(b*k+a*w*side)/n;
     if(!blocked(tx,ty,0)&&!lanes.some(q=>near(tx,ty,q,false)<4.7))tree(tx,ty,1.55+rand()*1.15);
   }
 }
 for(const [x,y,r] of [[19,-82,.9],[45,-10,1.4],[-66,-83,.92],[-5,-15,.93],[35,-57,1.02]]){
   ctx.save();ctx.translate(x,y);ctx.rotate(r);
   for(let i=0;i<6;i++)box(i*.8,-3,.42,6,'#d4d7ce');
   ctx.restore();
 }
 for(const [key,p] of Object.entries(shape)){
   const h=key==='util'?1.5:key==='tower'||key==='boys'?9:6;
   patch(off(p,3.6,-3.8),'#46665525');stroke('#37504713',2);
   const roof=off(p,0,h);
   for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length,dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1];
    if(dx>=0)continue;
    patch([p[i],p[j],roof[j],roof[i]],dy>0?'#a2b3c7':'#c4ccd3');
    if(h<2)continue;
    const n=Math.floor(Math.hypot(dx,dy)/2.65);
    if(!n)continue;ctx.save();ctx.transform(dx/n,dy/n,0,1,...p[i]);
    if(n>0)for(let k=0;k<n;k++)for(let floor=1;floor<h-1;floor+=1.65)
      box(k+.18,floor,.64,.91,dy>0?'#7691a8':'#94a9bd');
    ctx.restore();
   }
   patch(roof,'#fdfdf9');stroke('#99acb563',.44);
   ctx.save();ctx.clip();stroke('#dcdedb',3.2);stroke('#ffffff',1.75);
   // Subtle roof detail at map scale, aligned to the longest wall.
   let j=0,max=0;
   for(let k=0;k<roof.length;k++){
     const [x,y]=roof[k],q=roof[(k+1)%roof.length],len=Math.hypot(x-q[0],y-q[1]);
     if(len>max){max=len;j=k}
   }
   const [a,b]=roof[j],end=roof[(j+1)%roof.length];
   ctx.translate(a,b);ctx.rotate(Math.atan2(end[1]-b,end[0]-a));
   if(key!=='office'&&max>19){
     for(const sign of [1,-1]){
       ctx.save();ctx.scale(1,sign);
       for(let t=0;t<3;t++){
         const x=4+t*2.5;
         box(x+.3,3.25,2.05,2.6,'#d0d9db');box(x,3,2,2.3,'#e7ecec');dot(x+1,4.2,.61,'#d1dad9');
       }
       box(max-10,4.2,5.8,3.7,'#d6dcdb');box(max-10.4,3.2,5.8,3.7,'#edf0ed');
       ctx.restore();
     }
   }
   ctx.restore();
 }
 return (c,w,h,[x,y],s)=>{c.fillStyle='#eaece5';c.fillRect(0,0,w,h);c.drawImage(paper,w/2-(x+240)*s,h/2+(y-310)*s,480*s,620*s)};
}
