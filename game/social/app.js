import {board} from './public.js';
import {nickname,activities,maxTime} from './rules.js';
import {areas,areaAt,atlas} from './atlas.js';
import {icon,face} from './art.js';
import {group,fresh} from './room.js';

const $=id=>document.getElementById(id);
const el=(tag,cls='',str='')=>Object.assign(document.createElement(tag),{className:cls,textContent:str});
function btn(cls,title,fn){const b=el('button',cls,title);b.onclick=fn;return b}
const symbol=k=>{const i=el('i');i.innerHTML=icon(k);return i};
for(const node of document.querySelectorAll('[data-icon]'))node.innerHTML=icon(node.dataset.icon);
const wrap=$('map'),cv=document.querySelector('canvas'),ctx=cv.getContext('2d'),panel=$('panel');
const dialog=document.querySelector('dialog'),body=$('body');
const center=[0,-64];
let plan,zoom=1,base=2,scale=2,x0=0,y0=0,frame,labels=true;
let rows=[],pins=[],selected='',local=-1,watch,session,code='',host=false,sharing=false;
let name='',fix=0,generation=0,pending=false,expires,delay,toast,lastFix,live=false,locating=false;
let publicView=false,heat=true,privateRows=[],offline=false,detail=-1;
let invited=location.hash.slice(1);
history.replaceState(null,'',location.pathname+location.search);
if(!/^[0-9a-f]{36}$/.test(invited))invited='';
function message(str){
 clearTimeout(toast);$('notice').hidden=false;$('notice').textContent=str;
 toast=setTimeout(()=>$('notice').hidden=true,3500);
}
function modal(title,...items){
 $('heading').textContent=title;body.replaceChildren(...items);
 if(!dialog.open)dialog.showModal();
}
$('close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()});
function back(){
 if(publicView)campus.hide();
 leave();
 if(parent!==window)parent.postMessage('close-social-map',location.origin);
 else location.href='./';
}
$('back').onclick=back;
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open&&parent!==window){e.preventDefault();back()}
});
function avatar(n){
 const a=el('i','face');a.innerHTML=face([...n].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%4);
 return a;
}
function fold(on){
 panel.classList.toggle('fold',on);
 $('collapse').setAttribute('aria-expanded',String(!on));
 $('collapse').setAttribute('aria-label',(on?'Expand':'Collapse')+(publicView?' public':' friends')+' panel');draw();
}
let drag;
$('collapse').onpointerdown=e=>{drag=e.clientY;e.currentTarget.setPointerCapture(e.pointerId)};
$('collapse').onpointerup=e=>{if(Math.abs(drag-e.clientY)>8){fold(e.clientY>drag);drag=null}};
$('collapse').onclick=e=>{if(drag!==null||!e.detail)fold(!panel.classList.contains('fold'));drag=undefined};
function focus(area,who=''){
 const [title,x,y]=areas[area];center[0]=x;center[1]=y;zoom=1.65;selected=who;
 if(innerHeight<700)fold(true);draw();message((who?who+' · ':'')+title);
}
function item(title,sub,fn){
 const row=btn('row','',fn),copy=el('span','copy');
 copy.append(el('strong','',title));
 if(sub)copy.append(el('small','',sub));
 row.append(copy);row.insertAdjacentHTML('beforeend',icon('next'));return row;
}
function age(r){
 const s=Math.floor((Date.now()-r.seen)/1000);
 return s<15?'Just now':s<60?s+'s ago':Math.floor(s/60)+'m ago';
}
function update(list){privateRows=list;if(!publicView)render(list)}
function render(list){
 rows=list;
 const key=JSON.stringify(publicView?[offline,rows]:rows.map(r=>[r.name,r.area]));
 if($('list').dataset.rows===key)return;
 $('list').dataset.rows=key;
 $('count').textContent=rows.length?rows.length+' live':'';
 $('list').replaceChildren();$('markers').replaceChildren();pins=[];
 if(publicView)renderPublic();
 else if(!rows.length)$('list').append(el('p','',pending?'Connecting…':live?'No one is sharing yet.':'Invite friends to a private campus map.'));
 if(!publicView)for(const r of rows){
  const select=()=>focus(r.area,r.name);
  const row=item(r.name,areas[r.area][0],select);
  row.classList.add('active');row.prepend(avatar(r.name));
  row.insertBefore(el('span','meta',age(r)),row.lastChild);$('list').append(row);
  const b=btn('pin','',select);b.append(avatar(r.name),el('b','',r.name));$('markers').append(b);pins.push(b);
 }
 if(local>=0)$('markers').append(el('div','you'));
 draw();
}
function refresh(){delete $('list').dataset.rows;render(rows)}
function fit(){
 const points=rows.map(r=>areas[r.area]);
 if(local>=0)points.push(areas[local]);
 zoom=1;center[0]=0;center[1]=-64;selected='';
 if(points.length){
   const xs=points.map(a=>a[1]),ys=points.map(a=>a[2]);
   const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
   center[0]=x+w/2;center[1]=y+h/2+10;
   zoom=Math.max(.33,Math.min(1.2,(wrap.clientWidth-148)/base/Math.max(1,w),(wrap.clientHeight-250)/base/Math.max(1,h)));
 }else{center[1]=0;zoom=.46}
 draw();
}
$('fit').onclick=fit;
function draw(){if(!frame)frame=requestAnimationFrame(paint)}
function paint(){
 frame=0;
 const w=wrap.clientWidth,h=wrap.clientHeight,d=Math.min(2,devicePixelRatio||1);
 if(!w||!h)return;
 if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){
   cv.width=Math.round(w*d);cv.height=Math.round(h*d);
 }
 const side=panel.offsetTop>0&&getComputedStyle(panel).position==='absolute'?panel.offsetWidth+16:0;
 base=Math.max(1.32,Math.min(3,(w-side)/209,h/260));
 scale=base*zoom;
 center[0]=Math.max(-150,Math.min(153,center[0]));
 center[1]=Math.max(-223,Math.min(232,center[1]));
 x0=(w+side)/2;y0=h/2;
 const pos=([,x,y])=>[x0+(x-center[0])*scale,y0-(y-center[1])*scale];
 ctx.setTransform(d,0,0,d,0,0);
 if(plan)plan(ctx,w,h,[center[0]-side/(2*scale),center[1]],scale);
 const used=[[0,0,w,74],[x0-95,75,x0+95,123],[w-66,h-148,w,h]];
 const free=(x,y,a,b)=>!used.some(([l,t,r,u])=>x+a>l&&x-a<r&&y+b>t&&y-b<u);
 if(local>=0){
   const [x,y]=pos(areas[local]),dot=$('markers').querySelector('.you');
   if(dot){dot.style.left=x+'px';dot.style.top=y+'px';used.push([x-15,y-15,x+15,y+15])}
 }
 pins.forEach((b,i)=>{
   const r=rows[i];let [x,y]=pos(areas[r.area]);
   if(publicView){
     if(heat){
       const radius=Math.min(85,32+Math.sqrt(r.count)*10);
       const g=ctx.createRadialGradient(x,y,0,x,y,radius);
       g.addColorStop(0,'#ff5141bc');g.addColorStop(.48,r.count>3?'#ff9a3e9c':'#ffe1769e');g.addColorStop(1,'#ffd64f00');
       ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
     }
     b.style.left=x+'px';b.style.top=y+'px';used.push([x-44,y-19,x+44,y+20]);return;
   }
   const same=rows.filter(p=>p.area===r.area);
   const rank=same.indexOf(r);
   if(same.length>1){x+=(rank%3-(Math.min(3,same.length)-1)/2)*64;y-=Math.floor(rank/3)*90}
   b.style.left=x+'px';b.style.top=y+'px';b.classList.toggle('selected',selected===r.name);
   used.push([x-34,y-82,x+34,y+2]);
 });
 if(!labels)return;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 const title=(name,x,y,kind=0)=>{
   const size=kind===2?10.5:12;ctx.font='600 '+size+'px Inter, sans-serif';
   const lines=name.split('|'),a=Math.max(...lines.map(l=>ctx.measureText(l).width))/2+4,b=lines.length*7+2;
   if(x<a-2||x>w-a+2||y<73||y>h-42||!free(x,y,a,b))return;
   used.push([x-a,y-b,x+a,y+b]);ctx.lineWidth=3;ctx.strokeStyle=kind===1?'#dcffddda':'#fffffff2';
   ctx.fillStyle=kind===1?'#276c50':kind===2?'#686e79':'#485267';
   for(const [i,l] of lines.entries()){const Y=y+(i-(lines.length-1)/2)*14;ctx.strokeText(l,x,Y);ctx.fillText(l,x,Y)}
 };
 const names=[['Green Ground',-19,-81,1],['Canteen',4,-39],['Academic|Block',79,-7],['Admin & IT',-55,-122],['Architecture',14,-3],['Mechanical',37,-118],['Computer|Science',-9,-149],['Polytechnic',-56,-60],['Sports Complex',80,54],['Sports Ground',75,111,1],['Management',34,95],['Girls’ Hostel',19,151],['Boys’ Hostel',71,175],['Hostel 2',22,-167],...areas.slice(15).map(a=>[...a,2])];
 for(const p of names){const [x,y]=pos(p);title(p[0],x,y+(publicView&&rows.some(q=>areas[q.area][0]===p[0])?32:0),p[3])}
}
new ResizeObserver(draw).observe(wrap);
fetch('./around.json').then(r=>r.json()).catch(()=>({b:[],r:[]})).then(outer=>{plan=atlas(outer);draw()});
document.fonts.ready.then(draw);
function change(f,x=x0,y=y0){
 const old=zoom;zoom=Math.max(.31,Math.min(3.6,zoom*f));
 center[0]+=(x-x0)/base*(1/old-1/zoom);center[1]-=(y-y0)/base*(1/old-1/zoom);draw();
}
const touches=new Map();
function gesture(){
 const [a,b]=Array.from(touches.values());
 if(!b)return [...a,0];
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointermove=e=>{
 if(!touches.has(e.pointerId))return;
 const [a,b,r]=gesture();touches.set(e.pointerId,[e.clientX,e.clientY]);
 const [x,y,n]=gesture();center[0]-=(x-a)/scale;center[1]+=(y-b)/scale;
 if(r&&n)change(n/r,x,y);draw();
};
cv.onpointercancel=cv.onpointerup=e=>touches.delete(e.pointerId);
cv.onwheel=e=>{e.preventDefault();change(Math.exp(-e.deltaY*.002),e.clientX,e.clientY)};
cv.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')change(1.2);
 if(e.key==='-')change(1/1.2);
 if(e.key.startsWith('Arrow')){e.preventDefault();center[0]+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*32/scale;center[1]+=((e.key==='ArrowUp')-(e.key==='ArrowDown'))*32/scale;draw()}
};
$('layers').onclick=()=>modal('Map layers',
 item(labels?'Hide place names':'Show place names','',()=>{labels=!labels;draw();dialog.close()}),
 item('View entire campus','',()=>{center[0]=center[1]=0;zoom=Math.max(.31,Math.min(.8,(wrap.clientHeight-130)/430/base));draw();dialog.close()}),
 item(publicView?'Fit public areas':'Fit friends on map','',()=>{fit();dialog.close()}));
$('search').onclick=()=>{
 const q=el('input'),out=el('div');q.placeholder=publicView?'Find a campus area':'Search friends or places';q.ariaLabel=q.placeholder;
 q.oninput=()=>{
   out.replaceChildren();
   for(const p of [...(publicView?[]:rows),...areas.map(([name],area)=>({name,area,poi:true}))]){
     if(!p.name.toLowerCase().includes(q.value.trim().toLowerCase()))continue;
     const b=item(p.name,p.poi?'':areas[p.area][0],()=>{focus(p.area,p.poi?'':p.name);dialog.close()});
     b.prepend(p.poi?symbol('pin'):avatar(p.name));out.append(b);
   }
   if(!out.childElementCount)out.append(el('p','','No results'));
 };
 q.oninput();modal('Search PCCOE',q,out);q.focus();
};
function status(){
 $('sharing').setAttribute('aria-checked',String(sharing));
 $('statusIcon').innerHTML=icon(sharing?'pin':'off');
 $('hint').textContent=sharing?'Approximate · Stop anytime':local>=0?'Only you can see your location':'Off · Your location is private';
}
function stop(clear=false){
 fix++;sharing=false;locating=false;
 if(watch!=null)navigator.geolocation.clearWatch(watch);
 watch=null;clearTimeout(expires);clearTimeout(delay);clearTimeout(lastFix);
 session?.share(null);
 if(clear){local=-1;refresh()}
 status();
}
function leave(){
 ++generation;stop(true);session?.close();session=null;host=live=pending=false;code='';privateRows=[];if(!publicView)rows=[];name='';refresh();
}
function locate(send=false){
 if(!navigator.geolocation)return message('Location is unavailable in this browser');
 if(locating||sharing)return;
 const id=++fix;
 const accept=position=>{
   if(id!==fix||!locating)return;
   const next=areaAt(position.coords);
   if(next<0){stop(true);message('No reliable position on campus. Sharing is off.');return}
   if(send){
     clearTimeout(lastFix);lastFix=setTimeout(()=>{stop(true);message('Location expired. Sharing stopped.')},60000);
     if(!sharing||local!==next){
       clearTimeout(delay);
       const share=()=>session?.share({name,area:next});
       if(sharing)delay=setTimeout(share,4000);else share();
     }
     if(!sharing)message('Sharing with your group for 15 minutes');
     sharing=true;
   }else{locating=false;focus(next)}
   local=next;refresh();status();
 };
 const error=()=>{if(id===fix&&locating){stop(true);message('Location unavailable. Sharing is off.')}};
 const opts={enableHighAccuracy:false,maximumAge:0,timeout:15000};
 locating=true;message('Finding your campus area…');
 if(send){
   expires=setTimeout(()=>{stop(true);message('Sharing ended')},maxTime);
   watch=navigator.geolocation.watchPosition(accept,error,opts);
 }else navigator.geolocation.getCurrentPosition(accept,error,opts);
}
$('locate').onclick=()=>{if(local>=0)focus(local);else locate()};
function shareDialog(){
 const input=el('input');input.placeholder='Display name';input.ariaLabel=input.placeholder;input.maxLength=18;input.value=name;input.autocomplete='off';
 const yes=btn('act','Share for 15 minutes',()=>{
   name=nickname(input.value);if(!name){input.focus();input.setCustomValidity('Enter a display name');input.reportValidity();return}
   dialog.close();locate(true);
 });
 input.oninput=()=>input.setCustomValidity('');
 modal('Share my location',el('p','','Everyone in this group can see your name and nearby campus area. Your exact GPS coordinates stay on this device. Sharing stops when you leave the map or switch tabs.'),input,yes);
}
function invite(){
 if(!live)return;
 const url=location.origin+location.pathname+'#'+code;
 const input=el('input');input.value=url;input.readOnly=true;input.ariaLabel='Private invitation link';
 input.onclick=()=>input.select();
 const copy=btn('act','Copy invite link',async()=>{
   try{await navigator.clipboard.writeText(url);copy.textContent='Copied'}catch{input.select();input.focus()}
 });
 const end=btn('act out',host?'End group':'Leave group',()=>{leave();dialog.close()});
 modal('Invite friends',el('p','','Anyone with this link can join and see shared areas while the host keeps the map open. Send it privately.'),input,copy,end);
}
async function connect(join){
 const turn=++generation;
 host=!join;code=join||fresh();pending=true;refresh();dialog.close();
 const fail=()=>{if(turn===generation){leave();if(publicView)return;dialog.close();message('Could not connect. Try a new invite.')}};
 try{
   const next=await group(code,host,list=>{
     if(turn!==generation)return;
     const first=!live,empty=!rows.length;
     pending=false;live=true;update(list);
     if(publicView)return;
     if(empty&&rows.length)fit();
     if(first){refresh();if(host)invite();else message('Joined. Your location is private.')}
   },fail);
   if(turn===generation)session=next;else next.close();
 }catch{fail()}
}
function start(){
 if(pending)return message('Connecting…');
 modal('Private group',el('p','','Create a temporary link for up to six friends. No account needed. Location sharing stays off until you turn it on.'),
 btn('act','Create invite link',()=>connect('')));
}
$('invite').onclick=()=>live?invite():start();
$('sharing').onclick=()=>{if(sharing||locating)stop(true);else if(live)shareDialog();else start()};
function stack(people){
 const box=el('span','stack');
 for(const p of people.slice(0,3))box.append(avatar(p.name));
 if(!people.length)box.append(symbol('pin'));
 return box;
}
function details(r){
 detail=r.area;
 const people=el('div','people');
 for(const p of r.people){
   const line=el('div','row'),info=el('span','copy');
   info.append(el('strong','',p.name),el('small','',activities[p.activity]));
   line.append(avatar(p.name),info);people.append(line);
 }
 const n=r.count-r.people.length;
 if(n)people.append(el('p','',n+' anonymous'));
 const go=btn('act','Show on map',()=>{focus(r.area);dialog.close()});
 modal(areas[r.area][0],el('p','explain','Voluntary check-ins only. Names and locations are unverified.'),people,go);
}
function renderPublic(){
 const count=rows.reduce((n,r)=>n+r.count,0);
 $('count').textContent=count?count+(count===1?' check-in':' check-ins'):'';
 if(!rows.length)$('list').append(el('p','',offline?'Public check-ins are unavailable. Try again later.':'No public check-ins right now.'));
 for(const r of rows){
   const activitiesHere=[...new Set(r.people.filter(p=>p.activity).map(p=>activities[p.activity]))];
   const n=r.count-r.people.length;
   const sub=activitiesHere.join(' · ')||[...r.people.map(p=>p.name),n?n+' anonymous':''].filter(Boolean).join(', ');
   const row=item(areas[r.area][0],sub,()=>details(r));
   row.prepend(stack(r.people));row.insertBefore(el('span','number',String(r.count)),row.lastChild);
   $('list').append(row);
   const b=btn('pin publicPin','',()=>details(r));
   b.append(stack(r.people),String(r.count));b.ariaLabel=areas[r.area][0]+', '+r.count+' check-ins';
   $('markers').append(b);pins.push(b);
 }
 if(detail>=0&&dialog.open){
   const r=rows.find(r=>r.area===detail);
   if(r)details(r);else dialog.close();
 }
}
dialog.addEventListener('close',()=>detail=-1);
const campus=board({button:$('checkin'),modal,dialog,message,el,btn,icon,render(list,error=false){
 if(!publicView)return;
 const first=!rows.length;offline=error;render(list);
 if(first&&rows.length)fit();
}});
function view(next){
 if(next===publicView)return;
 if(next)stop(true);else campus.hide();
 publicView=next;offline=false;selected='';detail=-1;
 panel.classList.toggle('public',next);
 $('friends').setAttribute('aria-pressed',String(!next));
 $('public').setAttribute('aria-pressed',String(next));
 $('fit').ariaLabel=next?'Fit public areas':'Fit friends on map';
 $('invite').hidden=$('sharing').hidden=next;
 $('heat').hidden=$('checkin').hidden=!next;
 document.querySelector('h1').textContent=next?'On campus':'Friends';
 fold(false);$('list').scrollTop=0;
 if(next){render([]);campus.show()}else{render(privateRows);fit()}
}
$('public').onclick=()=>view(true);
$('friends').onclick=()=>view(false);
$('heat').onclick=()=>{heat=!heat;$('heat').setAttribute('aria-pressed',String(heat));draw()};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stop(true);if(publicView){campus.hide();render([])}}
 else if(publicView)campus.show();
});
window.addEventListener('pagehide',()=>{if(publicView)campus.hide();leave()});
window.addEventListener('pageshow',e=>{if(e.persisted&&publicView)campus.show()});
setInterval(()=>{if(!document.hidden)document.querySelectorAll('.meta').forEach((b,i)=>b.textContent=age(rows[i]))},10000);
refresh();status();
if(invited)modal('Join a campus map?',el('p','','A friend invited you to a temporary group. Your location stays private unless you choose to share.'),
 btn('act','Join without sharing',()=>connect(invited)));
