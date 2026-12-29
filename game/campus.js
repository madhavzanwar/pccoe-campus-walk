// Every campus building. Shapes: OpenStreetMap. Looks: read by eye from the college's own photos.
// sure: true = seen in a photo, false = a guess to be corrected
import * as THREE from 'three';
import {Batch,C,building,wall,sign,hang,ccw,inside,rnd,edge} from './build.js';
export const ROAD={main:[[-42.2,-158.7],[-38.2,-153.6],[24.3,-75.5],[33.8,-60],[38.7,-51.2],[46.3,-13.8],[50.3,15.2],[51.8,40.5],[52.2,53.3],[58.6,74.9],[58.7,84.4],[56.7,93.9],[45.2,121.2],[35.1,151.5],[30.5,163.4],[22.7,186.8],[20.6,193.8]],
  two:[[-99.9,-118.2],[-94.2,-112.3],[-71.4,-86.2],[-63.9,-77.5],[-54.7,-66.9],[-40.3,-49.4],[-28,-34.6],[-11.3,-16.6],[7.5,5.1],[19.6,20.1],[28.5,30],[40.5,41.5],[44.4,49.4],[47.6,54.5],[58.6,74.9]],
  one:[[-114,-105.7],[-109.4,-100.7],[-31,-6.5],[-18.1,8.3],[23.1,54.3],[30,53.3],[40.5,41.5]],sports:[[51.8,40.5],[98.4,34.6]]};
export const BOUND=[[-94.2,-112.3],[-109.4,-100.7],[32,62.3],[17.4,100],[3.5,141.4],[.1,182],[22.7,186.8],[109.4,205.8],[102.2,39.4],[86.4,-67.3],[62,-67.3],[43.3,-211.8],[-38.2,-153.6]];
export const GATES=[['Side gate',-109.4,-100.7],['Gate 1',-94.2,-112.3],['Gate 2',-38.2,-153.6],['Gate 3',26,-199.5],['Gate 4',22.7,186.8]];
export const FIELD=[[-62.2,-96.4],[-26.8,-124.6],[18.6,-70.2],[-14.6,-41.2]],RED=[[64.5,74.2],[99,68.4],[102.8,144.8],[99.8,157],[52,149],[47.4,142.2],[47.4,138.5],[65.4,84.2]];
const H0=[[17.3,120.5],[6.4,149.7],[9.4,151.9],[9,158.2],[7.2,158.1],[6.1,177.6],[19.9,178.3],[20.8,151.1],[28,134.2],[23.3,132.5],[27.2,121.9],[18.6,121]];
const H1=[[27.2,121.9],[33.2,124.1],[34.4,119.7],[52,74.8],[33.8,68],[31.2,75.1],[33.4,75.9],[31.3,81.3],[29.1,80.5],[19.8,104.9],[22.1,105.8],[20.3,110.6],[18,109.7],[15.1,117.2],[19.5,118.8],[18.6,121]];
const ends=(c,w=1.5)=>[[0,w,c],[1,w,c]],many=(n,c,w=.5,d=.3)=>Array.from({length:n-1},(_,i)=>[(i+1)/n,w,c,d,0]);
export const LIST=[
{id:'office',name:'Admin and IT building',sure:true,p:[[-78.4,-115.1],[-66.8,-100.9],[-28.3,-132],[-39.9,-146.2]],o:{floors:5,fh:3.4,c:C.white,cap:C.blue,roof:C.bright,band:[C.blue,.9],pil:ends(C.blue,2),rib:C.yellow,topglass:true},
 per:{1:{towers:[{at:.5,w:5,plain:true,up:4,d:2.6}]},3:{bay:3.4,ww:2.4,towers:[{at:.5,w:17,up:1.2,d:1.6,y0:5.4,louvre:true}]}}},
{id:'mech',name:'Mechanical and Civil',sure:true,p:[[49.3,-83.8],[41.7,-142.1],[37.9,-141.7],[37.4,-145.9],[25.9,-144.4],[26.4,-139.9],[19.3,-139],[27,-80],[31.2,-80.6],[31.7,-77],[43.8,-78.6],[43.2,-83]],o:{floors:5,fh:3.5,roof:C.bright,band:[C.yellow,1.5],ledge:C.white},
 per:{6:{bay:3.3,ww:2.3,towers:[{at:.27,w:5.6,c:'#1d3340',pane:'#101c24',side:C.blue},{at:.66,w:6.4,c:'#1d3340',pane:'#101c24',side:C.blue}],pil:[[0,1.4,C.yellow],[1,1.4,C.yellow],[.12,.8,C.yellow,.25,0],[.4,.8,C.yellow,.25,0],[.53,.8,C.yellow,.25,0],[.84,.8,C.yellow,.25,0]]},0:{pil:ends(C.yellow)},9:{pil:[[.5,1.2,C.blue]]}}},
{id:'academic',name:'Academic Building',sure:true,p:[[68.3,32.7],[95.8,29],[94.2,17.4],[84.6,18.7],[84,14.3],[93.9,12.9],[91.5,-4],[80.6,-2.5],[80.2,-5.6],[91.5,-7.1],[89.6,-20.5],[81.2,-19.4],[80.8,-21.9],[78.2,-21.5],[77.8,-24.1],[86.5,-25.3],[84.4,-41],[78.6,-40.2],[78,-44.7],[85,-45.7],[83.4,-57],[56.8,-53.3],[58.1,-43.8],[67.3,-45],[68.9,-33.5],[60.1,-32.3],[62.3,-16],[67.1,-16.7],[68.5,-6.4],[62.5,-5.5],[64.8,11.4],[74.8,10],[76.1,19.5],[66.7,20.8]],o:{floors:5,fh:3.4,bay:2.9,ledge:C.white,big:C.yellow}},
{id:'central',name:'S. B. Patil College of Architecture and Design',sure:true,base:3.9,p:[[-8.6,-25],[30,19.9],[37.1,13.9],[39.6,.1],[25.3,-16.2],[30.8,-21],[25.2,-27.4],[30.5,-32],[30,-39.5],[20.9,-50]],o:{floors:6,fh:3.45,roof:C.bright,cap:C.blue,band:[C.blue,.4],line:C.blue,bay:3,ledge:C.cream},
 per:{0:{pil:[[0,1.7,C.blue],[.34,1.3,C.blue],[.67,1.3,C.blue],[1,1.7,C.blue],...[.085,.17,.255,.42,.505,.59,.75,.83,.915].map(a=>[a,.7,C.yellow,.3,0])]},1:{pil:ends(C.blue,1.2)},2:{pil:[[0,1.2,C.blue],...many(4,C.orange,.6)]},9:{towers:[{at:.2,w:5,plain:true,up:.8,d:.5}],pil:[[0,1.5,C.blue],[1,1.5,C.blue],...many(9,C.orange,.45,.3).slice(2)]}}},
{id:'long',name:'Polytechnic long block',sure:true,p:[[-35.8,-19.7],[20.8,47.4],[32.9,37.3],[-23.6,-29.8]],o:{floors:4,fh:3.4,c:'#eed9bf',roof:C.bright,band:[C.blue,.8],bay:2.7,ledge:C.white},per:{1:{c:C.white,blank:true}}},
{id:'mid',name:'Polytechnic middle block',sure:true,p:[[-42.6,-27],[-31.6,-36.2],[-62.4,-72.8],[-73.5,-63.5]],o:{floors:3,fh:3.6,band:[C.blue,1.5],bay:2.6,ledge:C.white},per:{1:{pil:many(9,C.orange,.45,.28)},3:{pil:many(9,C.orange,.45,.28)}}},
{id:'poly',name:'P. C. Polytechnic',sure:true,p:[[-98.8,-94.8],[-78.3,-70.9],[-68.9,-78.9],[-89.4,-102.8]],o:{floors:3,fh:3.7,c:C.white,cap:C.white,ledge:C.white,pil:ends(C.orange,.6)},per:{2:{band:[C.white,1.9],wh:1.4,sill:.35,bay:3.4,ww:2.5,box:C.blue,pil:many(8,C.orange,.45,.42).map(q=>[...q.slice(0,4),-2])},3:{pil:many(4,C.orange,.6)}}},
{id:'hostel3',name:'New Computer Science building',sure:true,p:[[-30.2,-153.9],[-3.2,-172.3],[15.6,-146],[10.7,-142.6],[12.6,-140.1],[-1.4,-131.4],[-3.9,-135.2],[-5.9,-132.8],[-2.2,-127.4],[-8.7,-123.4]],o:{floors:8,fh:3.7,c:C.white,cap:'#175a6e',roof:C.bright,band:['#175a6e',1.1],rib:C.yellow,bay:4.4,ww:3.9,wh:1.7,margin:1.2,frame:'#8d9598',ac:0,pil:ends('#175a6e',1.5)},per:{9:{pil:[...ends('#175a6e',1.6),[.35,1,'#175a6e'],[.68,1,'#175a6e']]},0:{pil:[...ends('#175a6e',1.5),...many(4,C.orange,.6)]}}},
{id:'tower',name:'Girls hostel no. 2 and canteen',sure:true,p:[[17.3,-181.6],[34.5,-157],[21.4,-147.8],[4.2,-172.4]],o:{floors:7,fh:3.3,band:[C.yellow,.8],bay:3.1,ww:1.7,ledge:C.cream,pil:ends(C.orange)},
 per:{2:{pil:[...ends(C.orange),[.333,.9,C.orange],[.667,.9,C.orange],...[.055,.29,.375,.625,.71,.945].map(a=>[a,.35,C.blue,.3,0])]},1:{bay:2.7,pil:[...ends(C.orange),[.3,.9,C.blue],[.7,.9,C.blue]]}}},
{id:'sbp',name:'S. B. Patil Institute of Management',sure:true,p:H1,o:{floors:6,fh:3.5,band:[C.cream,1.6],ledge:C.white,bay:3},
 per:{2:{bay:4.2,ww:3.5,wh:2.1,sill:1,margin:4.6,ac:0,frame:'#6b6f70',pil:[[0,4,C.orange,.5,1.4],[1,4,C.orange,.5,1.4]],towers:[{at:.5,w:7.5,up:1}]},3:{pil:many(4,C.blue,1)}}},
{id:'hostel',name:'PCET girls hostel',sure:true,p:H0,o:{floors:6,fh:3.4,c:C.white,cap:C.white,bay:3,ww:1.5,box:C.orange,band:[C.white,.4]},per:{5:{pil:many(5,C.blue,.8)},7:{pil:many(4,C.blue,.8)},6:{pil:ends(C.blue)}}},
{id:'boys',name:'Boys hostel',sure:true,p:[[39.1,173.1],[95.4,187.6],[99.3,174.7],[43.1,159.9]],o:{floors:15,fh:2.95,c:C.white,cap:C.white,bay:3.2,ww:1.5,ledge:C.white},per:{0:{pil:many(10,'#84766a',.9,.5)},2:{pil:[...many(10,'#84766a',.9,.5).filter(q=>Math.abs(q[0]-.5)>.06),[.5,9,C.white,.6,3.4]]}}},
{id:'sports',name:'Central sports complex',sure:true,p:[[61.5,42.7],[97.1,37.6],[100,58.3],[64.4,63.3]],o:{floors:2,fh:4.6,c:C.white,cap:C.white,pil:many(8,C.blue,.6,.4),bay:4.4,ww:3,wh:1.6,sill:2.2,roof:C.bright},per:{3:{pil:ends(C.blue,.8),towers:[{at:.5,w:12,c:'#5b4a3e',up:-2.2,d:.35,from:4,y0:4.4,louvre:true}]}}},
{id:'util',name:'Service room',sure:true,p:[[45.5,-81.2],[51.7,-81.9],[53.3,-67.3],[47.1,-66.6]],o:{floors:1,fh:3.6,c:C.white,band:[C.white,.3]}}];
export const centre=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);

export function buildCampus(scene,mats){
  const props=new Batch(),solar=new Batch(),add=m=>scene.add(m);
  for(const b of LIST){const S={B:new Batch(),G:new Batch(true),N:new Batch(true)},per={...b.per},n=b.p.length;
    if(b.o.big)b.p.forEach((q,i)=>{const r=b.p[(i+1)%n];if(Math.hypot(q[0]-r[0],q[1]-r[1])>9)per[i]={...per[i],pil:ends(b.o.big,1.7),band:[C.white,.3]}});
    building(S,b.p,b.o,per);const up=b.base||0;b.h=up+b.o.floors*b.o.fh;
    if(b.id==='academic')for(const[x,y]of[[65,-39],[66.4,-11],[70.5,15.6]]){S.B.cyl(x,y,0,4.4,b.h+3,C.blue,28);S.B.cyl(x,y,b.h+3,4.8,.4,C.deep,28);for(let f=0;f<5;f++)for(let k=0;k<16;k++){const a=k/16*6.283,c=(k+.86)/16*6.283,h=f*3.4+1,m=(a+c)/2,P=(t,z)=>[x+Math.cos(t)*4.46,y+Math.sin(t)*4.46,z];S.G.quad(P(a,h),P(c,h),P(c,h+1.5),P(a,h+1.5),[Math.cos(m),Math.sin(m),0],'#2f4a5a')}}
    for(const m of[S.B.mesh(mats.paint),S.G.mesh(mats.glass,false),S.N.mesh(mats.lit,false)]){m.position.y=up;add(m)}
    if(b.id==='sports'){const a=[62.9,53],e=[98.6,48],u=[.99,-.139],v=[.139,.99];for(let i=0;i<36;i++)for(let k=0;k<14;k++){const t=k/14*Math.PI,s=(k+1)/14*Math.PI,m=(t+s)/2,P=(f,q)=>[a[0]+(e[0]-a[0])*f-v[0]*Math.cos(q)*10.4,a[1]+(e[1]-a[1])*f-v[1]*Math.cos(q)*10.4,b.h+Math.sin(q)*4.2];props.quad(P(i/36,t),P((i+1)/36,t),P((i+1)/36,s),P(i/36,s),[-v[0]*Math.cos(m)*.4,-v[1]*Math.cos(m)*.4,Math.sin(m)],i%4===1?'#2f7fb5':'#e6e9e9')}for(const[q,s]of[[a,-1],[e,1]])for(let k=0;k<14;k++){const P=t=>[q[0]-v[0]*Math.cos(t)*10.4,q[1]-v[1]*Math.cos(t)*10.4,b.h+Math.sin(t)*4.2],o=[...q,b.h];props.quad(o,P(k/14*Math.PI),P((k+1)/14*Math.PI),o,[u[0]*s,u[1]*s,0],C.white)}}
    // things on the roof
    const p=ccw(b.p),c=centre(p),free=(x,y,r)=>[[r,0],[-r,0],[0,r],[0,-r],[0,0]].every(d=>inside(x+d[0],y+d[1],p)&&!(b.o.court&&inside(x+d[0],y+d[1],b.o.court)));
    let L=0,u=[1,0];p.forEach((a,i)=>{const e=p[(i+1)%p.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l>L){L=l;u=[(e[0]-a[0])/l,(e[1]-a[1])/l]}});const v=[-u[1],u[0]];
    const panels=['academic','hostel3','boys','hostel'].includes(b.id);
    if(panels)for(let i=-20;i<20;i++)for(let j=-12;j<12;j++){const x=c[0]+u[0]*i*3.4+v[0]*j*3.1,y=c[1]+u[1]*i*3.4+v[1]*j*3.1;if(!free(x,y,2.3)||rnd()<.04)continue;const z=b.h+.5,w=1.55,d=1,P=(s,t,h)=>[x+s,y+t,h];
      solar.quad(P(-w,-d,z),P(w,-d,z),P(w,d,z+.75),P(-w,d,z+.75),[0,-.4,.9],'#1b2c4a');props.quad(P(-w,-d,z-.05),P(w,-d,z-.05),P(w,d,z+.7),P(-w,d,z+.7),[0,.4,-.9],C.frame);props.box(x,y+d,b.h,[1,0],2.8,.08,1.2,C.frame);props.box(x,y-d,b.h,[1,0],2.8,.08,.5,C.frame)}
    let k=0;if(b.id!=='sports')for(let t=0;t<60&&k<(panels?2:5);t++){const x=c[0]+(rnd()-.5)*L*.8,y=c[1]+(rnd()-.5)*L*.8;if(!free(x,y,3.2))continue;k++;
      if(k===1&&b.id!=='util'){props.box(x,y,b.h,u,5,4,3,b.o.c||C.cream);props.box(x,y,b.h+3,u,5.6,4.6,.2,b.o.band?b.o.band[0]:C.blue)}
      else if(k%2){props.cyl(x,y,b.h+.4,1,1.7,'#1d1f22',16);props.cyl(x,y,b.h+2.1,1,.3,'#1d1f22',16,.35)}else{props.box(x,y,b.h+.3,u,2.6,1.1,1,'#d5d6d3');props.box(x,y,b.h,u,2.4,.8,.3,C.dark)}}
  }
  // signs read from the photos
  const by=id=>LIST.find(b=>b.id===id),S=(id,i,f,h,d,m)=>{const[a,b]=edge(by(id).p,i);add(hang(m,a,b,f,h,d))},T=(w,h,ink,...lines)=>sign('',w,h,{clear:true,ink,lines}),red='#a92a1f',blk='#20242a',B1=(w,h,bg,ink,t)=>sign('',w,h,{bg,ink,lines:[t]});
  S('office',1,.24,12.9,.36,T(11,1,blk,'DEPT. OF INFORMATION TECHNOLOGY'));S('office',1,.77,12.9,.36,T(11,1,blk,'DEPT. OF COMP SCI & ENGG (AI & ML)'));S('office',1,.77,9.4,.36,T(3,.9,blk,'MCA'));
  S('mech',6,.465,17.7,.36,T(13,1.7,blk,'DEPT. OF CIVIL ENGG.','DEPT. OF MECHANICAL ENGG.'));
  S('academic',20,.5,13.6,.3,T(12,3.2,blk,'DEPT. OF APPL. SCI & HUMANITIES','DEPT. OF E & TC ENGG.','DEPT. OF COMPUTER ENGG.'));
  S('central',1,.5,6.95,.45,T(8.6,1.3,red,"PCET'S",'S. B. PATIL COLLEGE OF','ARCHITECTURE & DESIGN'));
  S('poly',2,.42,10.6,.36,T(13,1.4,'#4a5058','P. C. POLYTECHNIC'));
  S('mid',1,.5,13.6,-.3,T(22,3,'#c62f1d',"PCET'S",'P. C. POLYTECHNIC'));
  S('sbp',2,.27,20.4,.36,T(11,1.5,'#c62f1d',"PCET'S  S. B. PATIL"));S('sbp',2,.74,20.4,.36,T(12.5,1.5,'#c62f1d','INSTITUTE OF MANAGEMENT'));
  S('boys',2,.5,49.2,.4,T(20,2.4,'#c22a1c','PCET INSTITUTES'));
  S('boys',0,.5,49.2,.4,T(20,2.4,'#c22a1c','PCET INSTITUTES'));
  S('hostel',7,.5,4.3,.95,B1(4,.7,'#e9ece6','#a87d18','PCET GIRLS HOSTEL'));
  S('tower',1,.5,3.5,2.45,B1(4.4,.6,'#1f7a5a','#fff','CANTEEN'));S('tower',1,.5,4.2,2.45,B1(4.4,.55,'#8fc4dc','#17324a',"GIRLS' HOSTEL NO. 2"));
  S('boys',0,.42,4.6,2.95,B1(4,.7,'#177a78','#fff','Boys Hostel'));S('boys',0,.58,4.6,2.95,B1(4,.7,'#177a78','#fff','Boys Mess'));
  S('sports',3,.5,9.9,.5,B1(15,1.3,'#146c74','#fff','PCET CENTRAL SPORTS COMPLEX'));
  S('mech',6,.27,3.25,3.45,T(1,.6,'#c22a1c','9'));S('academic',29,.5,4.75,2.55,T(1,.55,'#ffffff','6'));S('office',3,.5,4.8,6.45,T(1,.6,'#ffffff','5'));S('mech',6,.365,2.6,.62,B1(4.6,1,'#1f7a4a','#fff','MECHANICAL - WING A   CIVIL - WING B'));
  // three players on the sports gable
  {const c=document.createElement('canvas');c.width=768;c.height=256;const g=c.getContext('2d');g.strokeStyle=g.fillStyle='#8d9599';g.lineCap='round';[[130,1],[384,-1],[640,1]].forEach(([x,s],i)=>{const L=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((q,k)=>g[k?'lineTo':'moveTo'](x+q[0]*s,q[1]));g.stroke()};g.beginPath();g.arc(x+8*s,52,17,0,7);g.fill();L(30,[4,86],[-6,138]);L(17,[-6,140],[-40,182],[-34,236]);L(17,[-4,140],[34,176],[62,228]);L(13,[6,84],[44,68],[72,34]);L(13,[2,88],[-34,104],[-52,80]);L(6,[72,34],[92,8]);g.beginPath();g.ellipse(x+100*s,-2+i*3,20,26,.5*s,0,7);g.lineWidth=5;g.stroke()});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;S('sports',3,.5,12,.12,new THREE.Mesh(new THREE.PlaneGeometry(8,2.6),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3})))}
  // porches and steps
  const porch=(id,i,f,w,d,h,color)=>{const[a,b]=edge(by(id).p,i),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[u[1],-u[0]],P=(s,o)=>[a[0]+u[0]*(l*f+s)+n[0]*o,a[1]+u[1]*(l*f+s)+n[1]*o];
    props.box(...P(0,d/2),h,u,w,d,.7,color,true);for(const s of[-w/2+.4,w/2-.4])props.box(...P(s,d-.4),0,u,.5,.5,h,C.cream);for(let k=0;k<3;k++)props.box(...P(0,d/2+.4-k*.35),k*.15,u,w,d-k*.35,.15,'#a8a294');props.box(...P(0,.1),.45,u,w*.55,.3,2.6,'#2b3a44');for(let k=0;k<=4;k++)props.box(...P(-w*.275+w*.55*k/4,.27),.45,u,.08,.08,2.6,C.frame)};
  porch('mech',6,.27,7,3.4,3.6,C.cream);porch('sbp',2,.5,10,3.4,3.6,C.blue);porch('hostel3',9,.52,9,3.6,3.9,'#175a6e');porch('tower',1,.5,8,2.4,3.1,C.blue);porch('hostel',7,.5,4.6,.9,3.6,C.blue);porch('boys',0,.5,16,2.9,3.4,'#7a4a33');porch('boys',2,.5,9,2.6,3.4,'#7a4a33');porch('sports',3,.5,12,3,3.1,'#3fa3dc');porch('long',2,.5,6,2,3.2,C.blue);porch('mid',1,.5,6,2,3.2,C.blue);porch('poly',3,.5,7,2.6,3.2,C.blue);
  // deep porch of the admin building: striped columns, wooden ceiling
  {const[a,b]=edge(by('office').p,3),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[u[1],-u[0]],P=(s,o)=>[a[0]+u[0]*(l/2+s)+n[0]*o,a[1]+u[1]*(l/2+s)+n[1]*o];props.box(...P(0,3.2),4.3,u,18,6.4,1,C.blue,true);props.box(...P(0,3.2),4.22,u,17,6,.08,'#8a5a36',true);for(const s of[-8,-3,3,8]){const q=P(s,5.8);props.cyl(...q,0,.42,4.3,C.white,16);for(let k=0;k<8;k++){const t=k*.785;props.box(q[0]+Math.cos(t)*.42,q[1]+Math.sin(t)*.42,.3,[Math.cos(t),Math.sin(t)],.05,.1,3.8,C.orange)}}for(let k=0;k<3;k++)props.box(...P(0,3.4-k*.25),k*.1,u,18,6.8-k*.5,.1,'#b7b0a0');props.box(...P(0,1.75),.3,u,7,.2,3,'#24333d');for(let k=0;k<=6;k++)props.box(...P(-3.5+k*7/6,1.9),.3,u,.08,.1,3,C.frame)}
  // long block: pitched metal roof
  {const q=[[-29.7,-24.75],[26.85,42.35]],u=[.645,.764],v=[.764,-.645],h=by('long').h+.9;for(const s of[-1,1])for(let k=0;k<44;k++){const A=(t,o,z)=>[q[0][0]+(q[1][0]-q[0][0])*t+v[0]*o*s,q[0][1]+(q[1][1]-q[0][1])*t+v[1]*o*s,z];props.quad(A(k/44,8.2,h),A((k+1)/44,8.2,h),A((k+1)/44,0,h+1.7),A(k/44,0,h+1.7),[v[0]*s*.2,v[1]*s*.2,.98],k%2?'#c3c8ca':'#b2b8bb')}for(const[t,s]of[[0,-1],[1,1]]){const A=(o,z)=>[q[t][0]+v[0]*o,q[t][1]+v[1]*o,z];props.quad(A(-8.2,h),A(8.2,h),A(0,h+1.7),A(0,h+1.7),[u[0]*s,u[1]*s,0],C.white)}}
  // frames that hold the roof name boards
  for(const[id,e,n0,gap,h,H]of[['mid',1,-.35,2.7,11.6,3.5],['boys',2,.3,2.5,47,3.4]]){const[a,b]=edge(by(id).p,e),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];for(let k=0;k<9;k++){const f=.5+(k-4)*gap/l;props.box(a[0]+(b[0]-a[0])*f+n[0]*n0,a[1]+(b[1]-a[1])*f+n[1]*n0,h,[1,0],.08,.08,H,'#6d7377')}}
  deck(by('central'),props);
  add(props.mesh(mats.paint));add(solar.mesh(mats.solar));
}

// Open level under the Architecture college: only the shell is here. Everything inside is in canteen.js.
export const INSIDE=[];
function deck(b,B){const p=b.p,H=b.base;B.flat(ccw(p),.12,'#7d8a87');B.flat(ccw(p),H,'#e8e5da',[],true);
  let z=0;p.forEach((a,i)=>{const e=p[(i+1)%p.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]),w=[(e[0]-a[0])/l,(e[1]-a[1])/l];B.box((a[0]+e[0])/2,(a[1]+e[1])/2,H-.7,w,l,.35,.75,'#1c6a99',true);const n=Math.max(1,Math.round(l/5.6));for(let k=0;k<n;k++){const x=a[0]+w[0]*l*k/n,y=a[1]+w[1]*l*k/n;B.box(x,y,0,w,.6,.6,H-.6,z++%2?C.blue:C.orange);INSIDE.push([[x-.3,y],[x+.3,y]])}})}
export const CAN=[3.5,-33.3];

// guided tour: [building, side to look at, words, distance]
export const TOUR=[['office',3,'Admin and IT building, just inside Gate 1. Admission and office work happens here.',46],['ground',[-20,-83],'The green ground, the heart of the campus. Students play football here.',70],['mech',6,'Mechanical and Civil. Two dark glass towers and a long orange band.',50],['hostel3',9,'The new Computer Science building. Eight floors, the newest on campus.',56],['central',9,'S. B. Patil College of Architecture and Design. The canteen is under it. You can walk in!',58],['academic',25,'Academic Building: Applied Science, E&TC and Computer. Look for the round blue stair towers.',46],['long',2,'The Polytechnic long block.',50],['mid',1,'Polytechnic middle block, with its red name board on the roof.',44],['sports',3,'Central sports complex, with a curved striped roof.',46],['sbp',2,'S. B. Patil Institute of Management, facing the sports ground.',58],['hostel',7,'PCET girls hostel, with orange frames around the windows.',50],['boys',2,'Boys hostel, the tallest building on campus.',78]];
