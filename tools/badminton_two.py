# Two players in one browser, badminton through the real room (?net=local). NODE_MODULES=... OUT=... python3 badminton_two.py [delay ms] [seconds to play]
import sys,os,time,threading,http.server
HERE=os.path.dirname(os.path.abspath(__file__));NM=os.environ.get('NODE_MODULES',os.path.join(HERE,'../node_modules'));GAME=os.path.abspath(os.path.join(HERE,'../game'));OUT=os.environ.get('OUT','.');LAG=sys.argv[1] if len(sys.argv)>1 else '80';SEC=int(sys.argv[2]) if len(sys.argv)>2 else 40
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
# pictures are only drawn when asked for, so the game itself can run at full speed without a graphics card
GATE="const Q=[],R=requestAnimationFrame.bind(window),C=cancelAnimationFrame.bind(window);window.requestAnimationFrame=f=>{if(!window.__gate)return R(f);Q.push(f);return Q.length};window.cancelAnimationFrame=n=>{if(!window.__gate)C(n)};window.__frame=()=>{const L=Q.splice(0);for(const f of L)f(performance.now())}"
BOT="""()=>{const G=window.__g,M=G.mods.find(m=>m.room==='sport'),T=M.test;let last=performance.now(),F=null,at=0,go=0;window.__log=[];window.__ms=[];const tap=c=>{dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true}));};
 window.__t=setInterval(()=>{const n=performance.now(),dt=(n-last)/1000;last=n;if(window.__off)return;const m=T.play.m;if(m&&m.net&&!window.__nobot&&!m.over){const me=m.p[0],k=G.key;k.KeyA=k.KeyD=k.KeyW=k.KeyS=0;if(m.waiting&&Math.random()<.03)tap('Space');if(m.phase==='rally'&&m.fl.by!==me&&me.hint?.at){const h=me.hint;if(F!==m.fl.raw){F=m.fl.raw;at=h.T-.24+(Math.random()-.5)*.2;go=m.t+.2}const dx=h.body.x-me.x,dz=h.body.z-me.z;if(m.t>go&&Math.hypot(dx,dz)>.25){k.KeyD=dx>.15;k.KeyA=dx<-.15;k.KeyS=dz>.15;k.KeyW=dz<-.15}if(at&&m.t>=at){at=0;k.KeyA=m.p[1].x>0;k.KeyD=!k.KeyA;tap(['Space','Space','KeyJ','KeyK','KeyL'][Math.random()*5|0])}}}
  const a=performance.now();M.update(Math.min(dt,.06),n/1000);window.__ms.push(performance.now()-a);if(m&&m.net){const s=m.score.join(':');if(s!==window.__log.at(-1))window.__log.push(s)}},16)}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  c=b.new_context(viewport={'width':1100,'height':680});c.add_init_script(GATE);c.route(lambda u:'127.0.0.1' not in u,rt);P=[]
  for i,(nm,look) in enumerate([('Asha','{"k":6,"shirt":"#2f6b4f","shorts":"#17181b","tone":0.55,"bag":null}'),('Ravi','{"k":3,"shirt":"#e0a526","shorts":"#1b2340","tone":0.9,"bag":null}')]):
    g=c.new_page();P.append(g);g.on('console',lambda m,i=i:m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text and print(i,m.type,m.text[:400]));g.on('pageerror',lambda e,i=i:print(i,'ERR',str(e)[:600]))
    g.add_init_script("localStorage.pccoeUI=JSON.stringify({name:'%s',look:%s})"%(nm,look))
    g.goto(f'http://127.0.0.1:{srv.server_port}/?net=local&lag={LAG}&shake=10&loss={os.environ.get('LOSS','0')}');g.wait_for_function("window.__g",timeout=300000,polling=100);g.wait_for_timeout(1500);g.evaluate("async()=>{window.room=(await import('./net/room.js')).room}")
    g.evaluate("()=>{window.__gate=1;document.getElementById('play').click();__g.setQ(2);Object.defineProperty(document,'hidden',{get:()=>false})}")
  A,B=P;code=A.evaluate("()=>room.make()");B.evaluate("c=>room.join(c)",code);A.wait_for_function("room.open",polling=100);print('room open, extra files before the game:',A.evaluate("performance.getEntriesByType('resource').map(e=>e.name).filter(n=>/badminton_|net\\//.test(n)).map(n=>n.split('/').pop()).join(' ')"))
  A.evaluate("()=>{room.on('ask',()=>0);room.ask('badminton')}");B.wait_for_function("room.wanted",polling=100);B.evaluate("()=>room.answer(true)")
  for g in P:g.wait_for_function("__g.match&&__g.mods.find(m=>m.room==='sport').test.play.m?.net",timeout=60000,polling=100)
  for g in P:g.evaluate(BOT)
  T="__g.mods.find(m=>m.room==='sport').test.play"
  ONLY=os.environ.get('PICS','serve rally back point pause end phone').split()
  def pic(n):
    if n not in ONLY:return
    for g in P:g.evaluate(f"()=>{{window.__off=1;const m={T}.m;if(m?.net){{const v=m.now();m.now=()=>v}}}}")
    print(n,[g.evaluate(f"()=>{{const p={T},m=p.m;return m?[m.phase,m.score.join(':'),m.shots,+m.sl.toFixed(2),+m.rtt.toFixed(3),m.bad,m.fixed||0,p.mark.visible?'mark':'',p.time.visible?'ring':'',p.mark.position.toArray().map(q=>+q.toFixed(1)).join()]:null}}") for g in P])
    for i,g in enumerate(P):g.evaluate("()=>{const u=__g.mods.find(m=>m.room==='sport');const f=u.update;u.update=d=>f(0.0001,0);try{__frame()}finally{u.update=f}}");g.screenshot(path=f'{OUT}/{n}_{"host" if i==0 else "guest"}.png',timeout=120000,animations='disabled')
    for g in P:g.evaluate(f"()=>{{window.__off=0;const m={T}.m;if(m?.net){{delete m.now;m.now=()=>performance.now();m.last0=performance.now()}}}}")
  P[0].wait_for_timeout(3000);pic('serve')
  A.wait_for_function(f"{T}.m.phase==='rally'&&{T}.m.fl.by==={T}.m.p[0]&&{T}.m.shots>1&&{T}.m.t-{T}.m.fl.t0>.35",timeout=90000,polling=30);pic('rally')
  A.wait_for_function(f"{T}.m.phase==='rally'&&{T}.m.fl.by==={T}.m.p[1]&&{T}.m.shots>1&&{T}.m.t-{T}.m.fl.t0>.25",timeout=90000,polling=30);pic('back')
  t0=time.time()
  while time.time()-t0<SEC:A.wait_for_timeout(1000)
  A.wait_for_function(f"{T}.m.phase==='dead'",timeout=90000,polling=100);A.wait_for_timeout(900);pic('point')
  print('scores host ',A.evaluate("__log.join(' ')"));print('scores guest',B.evaluate("__log.map(s=>s.split(':').reverse().join(':')).join(' ')"));print('ms for one step of the hall',[g.evaluate("()=>{const a=__ms.slice().sort((x,y)=>x-y);return a[a.length>>1].toFixed(1)}") for g in P])
  B.evaluate("()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',bubbles:true}))");A.wait_for_timeout(800);pic('pause');B.evaluate("()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',bubbles:true}))");A.wait_for_timeout(600)
  A.evaluate(f"()=>{{const m={T}.m;m.score=[10,4];m.serving=0;m.over=0;m.begin()}}");B.wait_for_timeout(300)
  try:
    A.wait_for_function(f"{T}.m.over",timeout=120000,polling=100);A.wait_for_timeout(3600);pic('end')
    for g in P:g.evaluate("()=>[...document.querySelectorAll('.bdm .pn button')].find(b=>b.textContent==='Play again').click()");g.wait_for_timeout(500)
    A.wait_for_timeout(1500);print('after play again',[g.evaluate(f"[{T}.m.score.join(':'),{T}.m.over,document.querySelector('.bdm .pn').hidden]") for g in P])
  except Exception as e:print('end not reached',str(e)[:200])
  B.set_viewport_size({'width':390,'height':800});B.evaluate(f"()=>{{__gate=0;{T}.touch=true;{T}.pads();setTimeout(()=>__gate=1,1500)}}");B.wait_for_timeout(5000);pic('phone')
  B.evaluate("()=>document.getElementById('quit').click()");A.wait_for_timeout(1200)
  S="()=>{const u=__g.mods.find(m=>m.room==='sport').test;return{match:!!__g.match,room:__g.room?.id,playing:room.playing,open:room.open,msg:document.getElementById('msg').textContent,ui:document.getElementById('game').childElementCount,student:u.opp.a.visible,me:u.me.a.visible,two:!!u.two,fov:__g.cam.fov}}"
  print('after leaving',[g.evaluate(S) for g in P])
  A.evaluate("()=>{const s=__g.spots.find(s=>s.label==='Play badminton');__g.startMatch(s);dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'}))}");A.wait_for_timeout(2500);print('alone again',A.evaluate(f"[{T}.m.net||false,{T}.m.phase,document.querySelector('.bdm [data-b]').textContent,__g.mods.find(m=>m.room==='sport').test.opp.a.visible]"));A.evaluate("__g.endMatch()")
  A.evaluate("()=>room.ask('badminton')");B.wait_for_function("room.wanted",polling=100);B.evaluate("()=>room.answer(true)");A.wait_for_function(f"{T}.m?.live",timeout=30000,polling=100);B.close(run_before_unload=False);A.wait_for_timeout(13000);print('friend closed the page',A.evaluate(S));b.close()
