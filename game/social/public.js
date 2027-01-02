// Location stays on the phone. Post one confirmed area, never a trail.
// Refresh the same check-in while visible. Stop if we leave its area.
import {areas,areaAt} from './atlas.js';
import {nickname,publicAreas,activities,maxTime} from './rules.js';
import {fresh} from './room.js';

async function api(method='GET',data){
 const res=await fetch('./api/campus',{
   method,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
   ...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{}),
   keepalive:method==='DELETE',signal:AbortSignal.timeout(10000)
 });
 if(!res.ok)throw Error(res.status===429?'Campus map is busy. Try later.':'Campus check-ins unavailable.');
 const result=await res.json();
 if(method!=='DELETE'&&!Array.isArray(result))throw Error('Campus check-ins unavailable.');
 return result;
}
export function board({button,modal,dialog,message,render,el,btn,icon}){
 let active=false,post=null,version=0,poll,watch,expiry,pending=false;
 function label(){
   button.disabled=pending;
   button.classList.toggle('remove',!!post);
   button.innerHTML=icon(post?'off':'pin');
   button.append(post?'Remove my check-in':pending?'Checking…':'Check in publicly');
 }
 function remove(){
   version++;clearTimeout(poll);clearTimeout(expiry);
   if(watch!=null)navigator.geolocation.clearWatch(watch);
   watch=null;pending=false;
   const previous=post;post=null;label();
   if(!previous)return Promise.resolve();
   return api('DELETE',{key:previous.key}).catch(()=>message('Offline. Your last check-in will expire within 75 seconds.'));
 }
 function schedule(){
   clearTimeout(poll);
   if(active&&!document.hidden)poll=setTimeout(refresh,25000);
 }
 async function refresh(){
   if(!active||document.hidden||pending)return;
   const id=++version;
   try{
     const result=post?await api('PATCH',{key:post.key}):await api();
     if(id===version)render(result);
   }catch{
     if(id!==version)return;
     if(post){remove();message('Connection lost. Check-in stopped.')}
     render([],true);
   }finally{schedule()}
 }
 async function end(text){
   render([]);const done=remove();
   if(text)message(text);
   await done;if(active)refresh();
 }
 async function publish(area,name,activity){
   clearTimeout(poll);
   const id=++version,key=fresh();
   post={key,area};pending=true;label();
   try{
     const result=await api('POST',{area,name,activity,key});
     if(id!==version){api('DELETE',{key}).catch(()=>{});return}
     pending=false;label();render(result);schedule();
     message(name?'Checked in publicly':'Added to the count anonymously');
     expiry=setTimeout(()=>end('Your check-in expired'),maxTime);
     watch=navigator.geolocation.watchPosition(p=>{
       if(post?.key===key&&areaAt(p.coords)!==area)end('Area changed. Check-in removed.');
     },()=>{if(post?.key===key)end('Location unavailable. Check-in stopped.')},
     {enableHighAccuracy:false,maximumAge:0,timeout:60000});
   }catch(e){
     if(id!==version)return;
     await remove();message(e.message);schedule();
   }
 }
 function confirm(area){
   const anonymous=el('input'),toggle=el('label','inline'),fields=el('div');
   anonymous.type='checkbox';anonymous.checked=true;
   toggle.append(anonymous,'Count me anonymously');
   const name=el('input'),activity=el('select');
   name.placeholder='Display name';name.ariaLabel=name.placeholder;name.maxLength=18;name.autocomplete='off';
   activity.ariaLabel='Optional activity';
   activities.forEach((a,i)=>activity.add(new Option(i?a:'No activity',String(i))));
   fields.append(name,activity);fields.hidden=true;
   anonymous.onchange=()=>{fields.hidden=anonymous.checked;if(!anonymous.checked)name.focus()};
   const submit=btn('act','Check in for 15 minutes',()=>{
     const display=anonymous.checked?'':nickname(name.value);
     if(!anonymous.checked&&!display){name.setCustomValidity('Enter a display name');name.reportValidity();return}
     dialog.close();publish(area,display,display?Number(activity.value):0);
   });
   name.oninput=()=>name.setCustomValidity('');
   modal('Check in at '+areas[area][0]+'?',
     el('p','','Anyone with the map can see this area’s count. If you add a name or activity, anyone can see it too.'),
     toggle,fields,el('p','explain','Your GPS stays on this device. Sharing ends if you switch tabs, leave this area or switch to Friends.'),submit);
 }
 function start(){
   if(!navigator.geolocation)return message('Location unavailable on this device.');
   const id=++version;
   pending=true;label();clearTimeout(poll);
   const finish=pos=>{
     if(id!==version)return;
     pending=false;label();schedule();
     const area=pos?areaAt(pos.coords):-1;
     if(!publicAreas.includes(area))return message('Check in from a common area on campus with location enabled.');
     confirm(area);
   };
   navigator.geolocation.getCurrentPosition(finish,()=>finish(null),{enableHighAccuracy:false,maximumAge:0,timeout:15000});
 }
 button.onclick=()=>post?end('Check-in removed'):start();
 function hide(){
   active=false;remove();dialog.close();
 }
 return {hide,show(){active=true;label();refresh()}};
}
