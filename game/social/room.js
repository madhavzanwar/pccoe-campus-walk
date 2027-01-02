// Direct PeerJS room. An unguessable link grants access for this session.
// Only a nickname and a campus area leave the device. No location history.
import {areas} from './atlas.js';
import {nickname} from './rules.js';
const valid=p=>p&&nickname(p.name)&&p.name===nickname(p.name)&&Number.isInteger(p.area)&&p.area>=0&&p.area<areas.length;
const entry=p=>({name:p.name,area:p.area});
export const fresh=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),n=>n.toString(16).padStart(2,'0')).join('');
export async function group(code,host,paint,fail){
 if(!/^[a-f0-9]{36}$/.test(code))throw Error('Invalid room link');
 const {Peer}=await import('../net/vendor/peerjs.min.js');
 const owner='pccoe-map-'+code;
 const peer=new Peer(host?owner:undefined,{host:'0.peerjs.com',port:443,path:'/',secure:true,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
 const guests=new Map();
 let mine=null,remote=[],live=false,ended=false,conn,timer;
 const show=()=>paint(remote);
 const close=()=>{
   if(ended)return;
   ended=true;live=false;clearInterval(timer);clearTimeout(startup);
   mine=null;remote=[];guests.clear();peer.destroy();
 };
 const problem=()=>{if(!ended){close();fail()}};
 const startup=setTimeout(problem,18000);
 function broadcast(){
   if(!live||ended)return;
   const rows=Array.from(guests.entries()).filter(([,g])=>g.row);
   remote=rows.map(([,g])=>g.row);show();
   for(const [channel] of guests)if(channel.open){
     const others=rows.filter(([c])=>c!==channel).map(([,g])=>entry(g.row));
     channel.send(mine?[mine,...others]:others);
   }
 }
 function share(p){
   mine=valid(p)?entry(p):null;
   if(host)broadcast();else if(live&&conn.open)conn.send(mine);
 }
 function ready(){
   clearTimeout(startup);live=true;share(mine);
   if(!host)show();
 }
 peer.on('error',error=>{if(!host||!live||error.type!=='peer-unavailable')problem()});
 peer.on('disconnected',problem);
 peer.on('close',problem);
 peer.on('open',()=>{
   if(host)return ready();
   conn=peer.connect(owner,{reliable:true,serialization:'json'});
   conn.on('open',ready);
   conn.on('close',problem);conn.on('error',problem);
   conn.on('data',rows=>{
     if(ended||!Array.isArray(rows)||rows.length>6)return;
     remote=rows.filter(valid).map(p=>({...entry(p),seen:Date.now()}));show();
   });
 });
 peer.on('connection',c=>{
   if(!host||guests.size>=6||ended){c.on('open',()=>c.close());return}
   const g={row:null,time:0};
   guests.set(c,g);
   const leave=()=>{if(guests.delete(c))broadcast()};
   c.on('close',leave);c.on('error',leave);
   c.on('open',broadcast);
   c.on('data',p=>{
     if(!guests.has(c)||ended)return;
     const now=Date.now();
     if(p!==null&&(!valid(p)||now-g.time<2000))return;
     g.time=p?now:0;g.row=p?{...entry(p),seen:now}:null;broadcast();
   });
 });
 timer=setInterval(()=>{
   if(!live)return;
   if(host){
     let changed=false;
     for(const g of guests.values())if(g.row&&Date.now()-g.time>45000){g.row=null;changed=true}
     if(changed||mine)broadcast();
   }else{
     if(mine)share(mine);
     remote=remote.filter(p=>Date.now()-p.seen<45000);show();
   }
 },15000);
 return {share,close};
}
