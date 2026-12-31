# Draws the sound of the campus without speakers, measures it and saves wav files and pictures of the sound.
# NODE_MODULES=/tmp/nm OUT=/tmp/sounds python3 tools/sound_test.py [scene names]      needs Playwright, Chrome, numpy, matplotlib
import sys,os,json,base64,wave,threading,http.server,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));NM=os.environ.get('NODE_MODULES',HERE+'/../node_modules');OUT=os.environ.get('OUT','.');GAME=os.path.abspath(HERE+'/../game')
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=GAME,**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
def rt(r):
  u=r.request.url.split('three@0.180.0/')
  if 'n8ao@' in r.request.url:r.fulfill(path=NM+'/n8ao/dist/N8AO.js',content_type='text/javascript')
  elif len(u)>1:r.fulfill(path=NM+'/three/'+u[1],content_type='text/javascript')
  else:r.abort()
# x,y stand here, X,Y look there, t time of day, v walking speed, js: extra code for each step (t = seconds)
S={'road':dict(x=33,y=-61,X=60,Y=20,t=0,v=3.6,s=14),'gate':dict(x=-88,y=-106,X=-110,Y=-125,t=1,s=14),'grass_run':dict(x=-40,y=-95,X=0,Y=-60,t=0,v=7.5,s=6),'canteen':dict(x=3.5,y=-33.3,X=10.8,Y=-31.9,t=0,s=14),
 'football':dict(x=-12,y=-50,X=-20,Y=-80,t=1,s=20,js="if(Math.abs(t-6)<.02)dispatchEvent(new CustomEvent('campus',{detail:'football-goal'}))"),
 'ground':dict(x=78,y=108,X=70,Y=120,t=0,s=20),'kabaddi':dict(room=None,x=75,y=134,X=78,Y=140,t=1,s=14),'badminton':dict(room='sport',s=14),'gym':dict(room='gym',s=14),'library':dict(room='lib',s=6),
 'night':dict(x=52,y=30,X=52,Y=60,t=2,s=14),'rain':dict(x=52,y=30,X=52,Y=60,t=3,v=3.6,s=10),'rain_inside':dict(x=52,y=30,X=52,Y=60,t=3,room='lib',s=6),'scooter':dict(x=33,y=-61,X=40,Y=-20,t=0,ride=1,s=10),'drone':dict(x=20,y=0,X=20,Y=40,t=0,fly=1,s=6),
 'door_and_bell':dict(x=52,y=30,X=52,Y=60,t=0,s=12,js="if(Math.abs(t-3)<.02)G.enter(G.ROOMS.find(r=>r.id==='lib'));if(Math.abs(t-6)<.02)G.leave();if(Math.abs(t-7)<.02)G.sfx.ring()"),
 'loudest':dict(x=-12,y=-50,X=-20,Y=-80,t=3,s=8,vol=1,js="if(Math.abs(t%1)<.02){G.sfx.cheer(me.x+2,me.y+2,3);G.sfx.ring(2);for(let i=0;i<6;i++)G.ctx.beep(400+i*300,i*.05,.4,.5,'square')}")}
JS="""async o=>{const G=__g,me=G.me,c=G.cam;document.getElementById('start').hidden=true;G.setTime(o.t||0);if(G.room)G.leave();G.mode(o.ride?'ride':o.fly?'fly':'walk');me.x=o.x??52;me.y=o.y??30;me.yaw=Math.atan2(-((o.X??52)-me.x),(o.Y??60)-me.y);me.v=0;if(o.room)G.enter(G.ROOMS.find(r=>r.id===o.room));if(o.room)me.y+=o.room==='lib'?0:4;const ex=o.js?new Function('t','G','me',o.js):null;G.ctx&&(window.S0??=(await import('./ui/store.js')).store).volume;S0.volume=o.vol??.6;let tt=100;
 for(let i=0;i<60;i++)for(const m of G.mods)if(m.room?G.room?.id===m.room:!G.room)m.update?.(.05,tt+=.05);
 const r=await G.sfx.render(o.s,t=>{ex?.(t,G,me);if(o.v){me.x-=Math.sin(me.yaw)*o.v*.05;me.y+=Math.cos(me.yaw)*o.v*.05}if(o.ride)me.v=t<2?0:t<6?(t-2)*3.5:Math.max(0,14-(t-6)*4);if(o.fly){me.h=20;me.v=t>3?24:0}c.position.set(me.x,me.h,-me.y);c.rotation.set(0,me.yaw,0,'YXZ');c.updateMatrixWorld();for(const m of G.mods)if(m.room?G.room?.id===m.room:!G.room&&Math.hypot(c.position.x-m.c[0],-c.position.z-m.c[1])<(m.range||140))m.update?.(.05,tt);tt+=.05});
 const e=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};return{l:e(r.l),r:e(r.r),top:r.top,ms:r.ms}}"""
db=lambda v:20*np.log10(max(1e-6,v))
def picture(L,out,cols,top=11000):
  n=-(-len(L)//cols);f,ax=plt.subplots(n,cols,figsize=(4.6*cols,2.4*n),squeeze=False)
  for a in ax.flat:a.axis('off')
  for a,(t,x) in zip(ax.flat,L):
    a.axis('on');nf=1024 if len(x)>30000 else 256;y=np.pad(x,(0,max(0,2*nf-len(x))));a.specgram(y+1e-8*np.random.randn(len(y)),NFFT=nf,Fs=44100,noverlap=nf//2,cmap='magma',vmin=-150,vmax=-50);a.set_ylim(0,top);a.set_title(t,fontsize=8);a.tick_params(labelsize=6)
  plt.tight_layout();plt.savefig(out,dpi=70);plt.close()
def main():
  want=sys.argv[1:] or ['synth',*S];pics=[]
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':500,'height':320});g.route(lambda u:'127.0.0.1' not in u,rt)
    g.on('console',lambda m:m.type in('error','warning') and 'GPU stall' not in m.text and print(m.type,m.text[:300]));g.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_function('window.__g',timeout=240000);g.evaluate('__g.stop()')
    if 'synth' in want:
      want.remove('synth');d=g.evaluate("()=>{const t=performance.now(),s=__g.sfx.synth(44100),ms=performance.now()-t;const e=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};return{ms,s:Object.fromEntries(Object.entries(s).map(([k,l])=>[k,l.map(e)]))}}")
      print('made in code in',round(d['ms']),'ms');L=[]
      for k,l in d['s'].items():
        for i,v in enumerate(l):
          x=np.frombuffer(base64.b64decode(v),np.float32);X=abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/44100);j=abs(x[0]-x[-1]);st=np.sort(abs(np.diff(x)))[-20:].mean()
          print(f"{k:9}{i} {len(x)/44100:5.2f}s peak {db(abs(x).max()):6.1f} rms {db(np.sqrt((x*x).mean())):6.1f} centre {int((X*f).sum()/X.sum()):5d}Hz strongest {int(f[X.argmax()]):5d}Hz join {j:.4f} (usual step {st:.4f}) bad {int((~np.isfinite(x)).sum())}")
          if i==0:L.append((f'{k} {len(x)/44100:.2f}s',x))
      picture(L,OUT+'/synth.png',5)
    for k in want:
      r=g.evaluate(JS,S[k]);x=np.stack([np.frombuffer(base64.b64decode(r[c]),np.float32) for c in 'lr']);n=2205;m=x.shape[1]//n;w=np.sqrt((x[:,:m*n].reshape(2,m,n)**2).mean((0,2)));d=abs(np.diff(x,axis=1)).max(0)
      print(f"{k:14} rms {db(np.sqrt((x[:,22050:]**2).mean())):6.1f} loudest 50ms {db(w.max()):6.1f} quietest {db(w[10:].min()):6.1f} peak {db(abs(x).max()):6.1f} dB  largest step {d.max():.3f}  voices {r['top']}  {r['ms']:.3f} ms a step  bad {int((~np.isfinite(x)).sum())}",flush=True)
      with wave.open(f'{OUT}/{k}.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(44100);f.writeframes((np.clip(x.T,-1,1)*32767).astype('<i2').tobytes())
      pics.append((k,x.mean(0)))
    b.close()
  if pics:picture(pics,OUT+'/scenes.png',3,9000)
if __name__=='__main__':main()
