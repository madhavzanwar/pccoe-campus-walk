// Keeps a PeerJS DataConnection through a short interruption. PeerJS still does
// signaling, WebRTC and encryption. We keep only unacknowledged game messages.
// A new channel must prove it belongs to the same two pages before it can resume.
const GRACE=45000,MAX=256;
export function peerPipe(first,{peer,caller,ticket,onReady}){
  let c=first,fast=null,dead=false,enabled=false,other='',sent=0,received=0,waiting=false,retryTimer=0,expiry=0,attempt=null;
  const pending=new Map(),remote=first.peer;
  const raw=(q,m)=>{if(q?.open)try{q.send(m);return true}catch{}return false};
  const clear=()=>{clearTimeout(retryTimer);clearTimeout(expiry);retryTimer=expiry=0};
  const gone=()=>{if(dead)return;dead=true;clear();attempt?.close();c?.close();pending.clear();p.gone()};
  const flush=()=>{for(const[n,m]of pending)if(!raw(c,JSON.stringify({r:n,m})))break};
  const data=d=>{if(typeof d!=='string'||d.length>20000)return;
    if(d.startsWith('{"a":')||d.startsWith('{"r":')){let q;try{q=JSON.parse(d)}catch{return}
      if(Number.isSafeInteger(q.a)&&q.a>=0&&q.a<=sent){for(const n of pending.keys())if(n<=q.a)pending.delete(n);return}
      if(!Number.isSafeInteger(q.r)||q.r<1||typeof q.m!=='string'||q.m.length>8000)return;
      if(q.r===received+1){received=q.r;p.got(q.m)}raw(c,JSON.stringify({a:received}));return}
    p.got(d)};
  const bind=q=>{const old=c;c=q;attempt=null;clear();waiting=false;
    let f=null;try{f=q.peerConnection.createDataChannel('fast',{negotiated:true,id:101,ordered:false,maxRetransmits:0});f.onmessage=e=>{if(c===q&&!dead&&typeof e.data==='string')p.got(e.data)}}catch{}
    fast=f;q.on('data',d=>{if(c===q&&!dead)data(d)});
    const lost=()=>{if(c===q&&!dead)wait()};q.on('close',lost);q.on('error',lost);q.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')lost()});
    if(old!==q)old?.close();flush();if(enabled)p.status(false)};
  const prove=q=>{let done=false;const timer=setTimeout(()=>{if(done)return;done=true;q.off('data',check);q.close();if(attempt===q){attempt=null;schedule()}},4000);
    const check=d=>{if(done||dead||typeof d!=='string'||d.length>200)return;let v;try{v=JSON.parse(d)}catch{return}
      if(v?.proof!==other)return;done=true;clearTimeout(timer);q.off('data',check);bind(q)};
    q.on('data',check);raw(q,JSON.stringify({proof:ticket}))};
  const schedule=()=>{clearTimeout(retryTimer);if(!dead&&waiting&&caller)retryTimer=setTimeout(connect,1000)};
  const connect=()=>{if(dead||!waiting||attempt)return;if(peer.disconnected||peer.destroyed)return schedule();
    let q;try{q=attempt=peer.connect(remote,{reliable:true,serialization:'json',metadata:{resume:2}})}catch{return schedule()}
    const timer=setTimeout(()=>{if(attempt===q){attempt=null;q.close();schedule()}},5000);
    q.once('open',()=>{clearTimeout(timer);if(dead||!waiting||attempt!==q)return q.close();prove(q)});
    q.once('error',()=>{clearTimeout(timer);if(attempt===q){attempt=null;q.close();schedule()}})};
  const wait=()=>{if(dead)return false;if(!enabled){gone();return false}if(waiting)return true;waiting=true;fast=null;p.status(true);expiry=setTimeout(gone,GRACE);c?.close();schedule();return true};
  const p={
    send(m){if(dead)return;if(!enabled)return raw(c,m);if(pending.size>=MAX)return gone();pending.set(++sent,m);if(!raw(c,JSON.stringify({r:sent,m})))wait()},
    fast(m){if(dead||waiting)return;if(fast?.readyState==='open'){if(fast.bufferedAmount<20000)try{fast.send(m)}catch{}}else raw(c,m)},
    resume(token){if(typeof token==='string'&&/^[a-f0-9-]{36}$/i.test(token)){other=token;enabled=true;onReady?.(p)}},
    replace(q){if(dead||!enabled||q.peer!==remote||q.metadata?.resume!==2)return false;prove(q);return true},
    retry:wait,
    shut(){if(dead)return;dead=true;clear();attempt?.close();pending.clear();setTimeout(()=>c?.close(),150)},
    got(){},gone(){},status(){},
  };bind(first);return p;
}
