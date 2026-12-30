# Two full pages of the game with the friends screen, table tennis and badminton. Uses only buttons a player can press.
# NODE_MODULES=... OUT=... python3 friends_two.py [net] [delay ms] [seconds to play]     net: local, or 127.0.0.1:9017 for an own PeerJS server (npx peer --port 9017)
import sys,os,time,threading,http.server
HERE=os.path.dirname(os.path.abspath(__file__));NM=os.environ.get('NODE_MODULES',os.path.join(HERE,'../node_modules'));GAME=os.path.abspath(os.path.join(HERE,'../game'));OUT=os.environ.get('OUT','.')
NET=sys.argv[1] if len(sys.argv)>1 else 'local';LAG=sys.argv[2] if len(sys.argv)>2 else '40';SEC=int(sys.argv[3]) if len(sys.argv)>3 else 60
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
# the picture loop only runs when a photo is taken, so two pages fit on a small computer
GATE="const Q=[],R=requestAnimationFrame.bind(window),C=cancelAnimationFrame.bind(window);window.requestAnimationFrame=f=>{if(!window.__gate)return R(f);Q.push(f);return Q.length};window.cancelAnimationFrame=n=>{if(!window.__gate)C(n)};window.__frame=()=>{const L=Q.splice(0);for(const f of L)f(performance.now())}"
# plays table tennis with keys: moves to the ball, presses near the right moment, sometimes badly
BOT="""()=>{const G=window.__g,M=G.mods.find(m=>m.room==='gym'),P=M.test.play,hit=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true})),rn=(a,b)=>a+Math.random()*(b-a);let last=performance.now(),plan='',seen=0,press=0,aim=1,done=0;window.__log=[];
 window.__t=setInterval(()=>{const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(window.__off)return;const r=P.rally,d=P.duel,K=G.key;if(r&&d){const s=r.m.state;K.ArrowLeft=K.ArrowRight=0;if(r.st==='wait'&&r.held===r.human&&d.no&&Math.random()<.06)hit();
   if(r.st==='rally'&&s.lastHitter===2){const id=d.g+'/'+s.rallyHits;if(plan!==id){plan=id;seen=n+320;press=.16+rn(-.19,.19);aim=Math.random()<.5?-1:1;done=0}const c=r.m.cross(8);if(c&&n>seen){const t=c.t/r.k,e=c.x*1.525/8-P.bat[0];if(Math.abs(e)>.06&&Math.random()>.4&&t>.1)K[e>0?'ArrowRight':'ArrowLeft']=1;else if(t<.12)K[aim>0?'ArrowRight':'ArrowLeft']=1;if(!done&&t<=press){done=1;hit()}}}
   const q=s.scores.join(':');if(q!==__log.at(-1))__log.push(q)}
  if(G.match){G.match.update?.(dt,n/1000);M.update(dt,n/1000)}},16)}"""
CLICK="t=>{const b=[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()===t&&b.offsetParent!==null&&!b.disabled).at(-1);if(b)b.click();return !!b}"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  c=b.new_context(viewport={'width':1100,'height':680});c.add_init_script(GATE);c.route(lambda u:'127.0.0.1' not in u,rt);P=[]
  def page(i,nm,look,hash='',vp=None):
    g=c.new_page();vp and g.set_viewport_size(vp);g.on('console',lambda m:m.type in('error','warning') and not any(w in m.text for w in('GPU','GL Driver','ERR_FAILED')) and print(i,m.type,m.text[:400]));g.on('pageerror',lambda e:print(i,'ERR',str(e)[:600]))
    g.add_init_script("localStorage.pccoeUI=JSON.stringify({name:'%s',look:%s})"%(nm,look));g.add_init_script("Object.defineProperty(document,'hidden',{get:()=>false})")
    g.goto(f'http://127.0.0.1:{srv.server_port}/?net={NET}&lag={LAG}&shake=10&loss={os.environ.get('LOSS','0')}{hash}');return g
  def photo(g,n):
    g.evaluate("()=>{window.__off=1;try{window.__frame()}catch(e){console.error(e)}}");g.screenshot(path=f'{OUT}/{n}.png',timeout=120000,animations='disabled');g.evaluate("window.__off=0")
  def press(g,t,must=True):
    ok=g.evaluate(CLICK,t);(must and not ok) and print('BUTTON MISSING',t,g.evaluate("[...document.querySelectorAll('.friends,#fbox,#game')].map(e=>e.innerText).join(' | ')"));return ok
  says=lambda g:g.evaluate("(document.querySelector('.friends').open?document.querySelector('.friends .body').innerText:document.getElementById('fbox').innerText).replace(/\\s+/g,' ').slice(0,170)")
  LOOK=['{"k":4,"shirt":"#a9bfe0","shorts":"#1b2340","tone":0.55,"bag":null}','{"k":6,"shirt":"#9c2f2a","shorts":"#17181b","tone":0.9,"bag":null}']
  A=page('host','Asha',LOOK[0]);A.wait_for_function("window.__g",timeout=300000,polling=100);print('PeerJS or friend files loaded while alone:',A.evaluate("performance.getEntriesByType('resource').map(e=>e.name).filter(n=>/peerjs|badminton_friend|badminton_net/.test(n)).length"))
  A.evaluate("()=>{__g.setQ(2);__gate=1}");photo(A,'f0_start');press(A,'Play with a friend');photo(A,'f1_home')
  press(A,'Join a room');A.fill('#fcode','ABC');press(A,'Join');print('short code:',says(A))
  if NET!='local':A.fill('#fcode','QQQQQ');press(A,"Join");A.wait_for_function("document.querySelector(\".friends .bad\")",timeout=15000,polling=100);print('wrong code:',says(A));photo(A,'f2_wrong')
  press(A,'Back');press(A,'Make a room');A.wait_for_function("document.querySelector('.code')",polling=100,timeout=30000);photo(A,'f3_wait')
  code=A.evaluate("document.querySelector('.code').getAttribute('aria-label').slice(9).replace(/ /g,'')");press(A,'Copy code');A.wait_for_timeout(300);print('code',code,'link',A.evaluate("document.querySelector('.friends .two button').textContent+' '+(document.querySelector('.friends input[readonly]')?.value.replace(/.*[?]/,'?')||'')"))
  B=page('guest','Ravi',LOOK[1],'#room='+code,{'width':390,'height':780});B.wait_for_function("window.__g",timeout=300000,polling=100);B.evaluate("()=>{__g.setQ(2);__gate=1}");photo(B,'g1_link');print('from the link:',says(B));press(B,'Join');B.wait_for_function("document.querySelector('.friends .on')",timeout=20000,polling=100);print('address after joining has no code:',B.evaluate("location.hash===''"))
  A.wait_for_timeout(500);print('host sees:',says(A));photo(A,'f4_open');photo(B,'g2_open')
  C=page('third','Third',LOOK[0],'#room='+code);C.wait_for_function("document.querySelector('.friends')?.open",timeout=60000,polling=100);press(C,'Join');C.wait_for_function("document.querySelector('.friends .bad')",timeout=150000,polling=100);print('third player:',says(C));C.close(run_before_unload=False)
  A.evaluate("document.querySelector('.friends .sq').click()");press(B,'Good game');A.wait_for_timeout(500);print('phrase:',says(A))
  press(B,'Table tennis');A.wait_for_timeout(700);print('host is asked:',says(A));photo(A,'f5_start_asked');press(A,'Not now');B.wait_for_timeout(500);print('refused:',says(B))
  A.evaluate("()=>document.getElementById('play').click()");press(B,'Table tennis');A.wait_for_timeout(700);print('asked in the campus:',says(A));photo(A,'f6_asked');press(A,'Accept')
  for g in(A,B):g.wait_for_function("__g.match&&__g.mods.find(m=>m.room==='gym').test.play.duel",timeout=60000,polling=100);g.evaluate(BOT)
  T="__g.mods.find(m=>m.room==='gym').test.play";t0=time.time();OVER=f"{T}.rally?.m.state.phase==='over'";half=False
  while time.time()-t0<SEC and not(A.evaluate(OVER) and B.evaluate(OVER)):
    A.wait_for_timeout(1000)
    if not half and time.time()-t0>20:half=True;press(A,'Say something');photo(A,'f7_say');press(A,'Nice shot');photo(A,'f7_rally');B.wait_for_timeout(300);photo(B,'g3_rally')
  if not A.evaluate(OVER):   # not enough time: the host gives the last points
    for _ in range(300):   # only between two points, when no message is on the way
      for g in(A,B):g.evaluate("window.__off=1")
      A.wait_for_timeout(500)
      if all(g.evaluate(f"()=>{{const r={T}.rally,d={T}.duel;return r.st==='wait'&&d.tossX===null&&!d.srv&&!d.pend}}") for g in(A,B)):
        A.evaluate(f"()=>{{const s={T}.rally.m.state;s.scores[0]=10;s.scores[1]=5}}");B.evaluate(f"()=>{{const s={T}.rally.m.state;s.scores[0]=5;s.scores[1]=10}}");print('score set to 10 : 5 by the test, before:',A.evaluate("__log.at(-1)"));break
      for g in(A,B):g.evaluate("window.__off=0")
      A.wait_for_timeout(700)
    for g in(A,B):g.evaluate("window.__off=0")
    for g in(A,B):g.wait_for_function(OVER,timeout=240000,polling=200)
  A.wait_for_timeout(1500);la,lb=A.evaluate('__log.slice()'),B.evaluate('__log.slice()');print('scores host ',' '.join(la));print('same on both:',la==[':'.join(s.split(':')[::-1]) for s in lb],'| jump of the ball drawn on the guest, most',B.evaluate(f"Math.max(0,...{T}.duel.stats.jump)"),'m melted away, refused',A.evaluate(f"{T}.duel.stats.refused.length"),'corrected',B.evaluate(f"{T}.duel.stats.fixed"))
  photo(A,'f8_end');photo(B,'g4_end');press(B,'Play again');A.wait_for_timeout(700);print('host after guest wants again:',A.evaluate("document.getElementById('game').innerText.replace(/\\s+/g,' ')"));press(A,'Play again');A.wait_for_timeout(2500);print('rematch',[g.evaluate(f"{T}.rally.m.state.scores.join(':')") for g in(A,B)])
  S="()=>[!!__g.match,__g.room?.id,document.getElementById('fbox').innerText.replace(/\\s+/g,' ')]"
  B.evaluate("document.getElementById('quit').click()");A.wait_for_timeout(1500);print('guest stops:',[g.evaluate(S) for g in(A,B)]);photo(A,'f9_back')
  for g in(A,B):g.evaluate("clearInterval(__t)")
  # badminton from the friends screen on both pages
  B.evaluate("document.querySelector('#fbox>button').click()");press(B,'Badminton');A.wait_for_timeout(700);print('badminton:',says(A));press(A,'Accept')
  N="__g.match&&__g.mods.find(m=>m.room==='sport').test.play.m?.net"
  for g in(A,B):g.wait_for_function(N,timeout=60000,polling=100);g.evaluate("()=>{const M=__g.mods.find(m=>m.room==='sport');let l=performance.now();window.__t=setInterval(()=>{const n=performance.now();if(!window.__off)M.update(Math.min(.05,(n-l)/1000),n/1000);l=n},16)}")
  A.wait_for_timeout(5000);print('badminton runs on both:',[g.evaluate("(m=>[m.phase,m.live,m.score.join(':')])(__g.mods.find(m=>m.room==='sport').test.play.m)") for g in(A,B)]);photo(A,'fa_badminton');photo(B,'g5_badminton')
  B.close(run_before_unload=True);A.wait_for_timeout(2500);print('guest closed the page:',A.evaluate(S));photo(A,'fb_left')
  A.evaluate("()=>{clearInterval(__t);const s=__g.spots.find(s=>/^Play table tennis/.test(s.label));if(__g.room)__g.leave();__g.enter(__g.ROOMS.find(r=>r.id==='gym'));__g.startMatch(s)}");A.wait_for_timeout(500);print('alone again:',A.evaluate("document.getElementById('game').innerText.replace(/\\s+/g,' ').slice(0,200)"))
  A.evaluate("__g.endMatch()")
  if NET!='local':   # an open room, then the friends screen on a page where outside connections are forbidden
    def csp(r):
      q=r.fetch();r.fulfill(response=q,headers={**q.headers,'content-security-policy':"connect-src 'self'"})
    D=c.new_page();D.set_viewport_size({'width':390,'height':780});D.route(lambda u:'net=' in u,csp);D.goto(f'http://127.0.0.1:{srv.server_port}/?net={NET}');D.wait_for_function("window.__g",timeout=300000,polling=100);D.evaluate("__gate=1");press(D,'Play with a friend');press(D,'Make a room');D.wait_for_function("document.querySelector('.friends .bad')",timeout=60000,polling=100);print('blocked page:',says(D));photo(D,'g6_blocked')
  b.close()
