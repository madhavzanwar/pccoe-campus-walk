# Carrom in the browser: alone by mouse and by finger, then a friend match between two pages. Uses the real buttons, mouse and touch.
# NODE_MODULES=... OUT=... python3 carrom_two.py [seconds alone] [seconds together] [delay ms]
import sys,os,time,threading,http.server
HERE=os.path.dirname(os.path.abspath(__file__));NM=os.environ.get('NODE_MODULES',os.path.join(HERE,'../node_modules'));GAME=os.path.abspath(os.path.join(HERE,'../game'));OUT=os.environ.get('OUT','.')
ALONE=int(sys.argv[1]) if len(sys.argv)>1 else 40;BOTH=int(sys.argv[2]) if len(sys.argv)>2 else 120;LAG=sys.argv[3] if len(sys.argv)>3 else '60'
from playwright.sync_api import sync_playwright
os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=GAME,**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
def rt(r):
  u=r.request.url.split('three@0.180.0/')
  if 'n8ao@' in r.request.url:r.fulfill(path=NM+'/n8ao/dist/N8AO.js',content_type='text/javascript')
  elif len(u)>1:r.fulfill(path=NM+'/three/'+u[1],content_type='text/javascript')
  else:r.abort()
# pictures are only drawn when a photo is taken; the game itself runs from a timer
GATE="const Q=[],R=requestAnimationFrame.bind(window),C=cancelAnimationFrame.bind(window);window.requestAnimationFrame=f=>{if(!window.__gate)return R(f);Q.push(f);return Q.length};window.cancelAnimationFrame=n=>{if(!window.__gate)C(n)};window.__frame=()=>{const L=Q.splice(0);for(const f of L)f(performance.now())}"
RUN="""async()=>{const G=window.__g,M=G.mods.find(m=>m.room==='gym');window.K=M.test.carrom;window.__core=await import('./sports/carrom_core.js');let l=performance.now();window.__t=setInterval(()=>{const n=performance.now(),dt=Math.min(.05,(n-l)/1000);l=n;if(window.__off||!G.match)return;G.match.update(dt,n/1000);M.update(dt,n/1000)},16)}"""
# a good shot, as points on the screen: from the striker back to where the finger lets go
PLAN="""()=>{if(K.phase!=='aim')return null;const c=__core,b=K.board,q=new c.Thinker(b,'medium').next(1e9),l=Math.hypot(q.vu,q.vv),p=((l-c.VMIN)/(c.VMAX-c.VMIN))**(1/1.35),d=.018+Math.max(.02,p)*.2,v=b.turn?c.BASE:-c.BASE;return{n:b.n,now:K.screen(K.cur.u,v),from:K.screen(q.u,v),to:K.screen(q.u-q.vu/l*d,v-q.vv/l*d)}}"""
CLICK="t=>{const b=[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()===t&&b.offsetParent!==null&&!b.disabled).at(-1);if(b)b.click();return !!b}"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  c=b.new_context(viewport={'width':1100,'height':680},has_touch=True);c.add_init_script(GATE);c.route(lambda u:'127.0.0.1' not in u,rt)
  def page(i,nm,look,hash=''):
    g=c.new_page();g.on('console',lambda m:m.type in('error','warning') and not any(w in m.text for w in('GPU','GL Driver','ERR_FAILED')) and print(i,m.type,m.text[:400]));g.on('pageerror',lambda e:print(i,'ERR',str(e)[:600]))
    g.add_init_script("localStorage.pccoeUI=JSON.stringify({name:'%s',look:%s})"%(nm,look));g.add_init_script("Object.defineProperty(document,'hidden',{get:()=>false})")
    g.goto(f'http://127.0.0.1:{srv.server_port}/?net=local&lag={LAG}&shake=10{hash}');g.wait_for_function("window.__g",timeout=300000,polling=100);g.evaluate("()=>{__g.setQ(+'"+os.environ.get('Q','0')+"');__gate=1}");g.evaluate(RUN);return g
  def photo(g,n):
    g.evaluate("()=>{window.__off=1;try{window.__frame();window.__frame()}catch(e){console.error(e)}}");g.screenshot(path=f'{OUT}/{n}.png',timeout=120000,animations='disabled');g.evaluate("window.__off=0")
  def press(g,t):
    ok=g.evaluate(CLICK,t);ok or print('BUTTON MISSING',t,g.evaluate("[...document.querySelectorAll('.friends,#fbox,#game')].map(e=>e.innerText).join(' | ')"));return ok
  hud=lambda g:g.evaluate("document.querySelector('.crm')?.innerText.replace(/\\s+/g,' ')")
  def shot(g,finger=False,pic=None):
    q=g.evaluate(PLAN)
    if not q:return False
    f,t,w=q['from'],q['to'],q['now']
    if finger:
      s=g.context.new_cdp_session(g);T=lambda k,x:s.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x[0],'y':x[1]}] if x else []})
      T('touchStart',w);[T('touchMove',[w[0]+(f[0]-w[0])*i/6,w[1]]) for i in range(1,7)];T('touchEnd',None);T('touchStart',f);[T('touchMove',[f[0]+(t[0]-f[0])*i/6,f[1]+(t[1]-f[1])*i/6]) for i in range(1,7)]
      if pic:photo(g,pic)
      T('touchEnd',None);s.detach()
    else:
      g.mouse.move(*w);g.mouse.move(f[0],f[1],steps=5);g.mouse.down();g.mouse.move(t[0],t[1],steps=5)
      if pic:photo(g,pic)
      g.mouse.up()
    g.wait_for_timeout(80);return g.evaluate(f"K.phase!=='aim'||K.board.n!=={q['n']}")
  LOOK=['{"k":4,"shirt":"#a9bfe0","shorts":"#1b2340","tone":0.55,"bag":null}','{"k":3,"shirt":"#9c2f2a","shorts":"#17181b","tone":0.9,"bag":null}']
  A=page('host','Asha',LOOK[0]);A.evaluate("()=>{document.getElementById('play').click();__g.enter(__g.ROOMS.find(r=>r.id==='gym'));__g.startMatch(__g.spots.find(s=>s.label==='Play carrom'))}")
  def alone(tag,finger):
    A.wait_for_timeout(300);photo(A,tag+'0_menu');press(A,'Easy');A.wait_for_timeout(1500);t0=time.time();n=ok=0;roll=False
    while time.time()-t0<ALONE:
      if A.evaluate("K.phase")=='over':break
      if A.evaluate("K.phase")=='aim':
        n+=1;ok+=bool(shot(A,finger,tag+'1_aim' if n==2 else None))
        if n==2:A.wait_for_timeout(700)
      elif n>=2 and A.evaluate("K.phase")=='think' and not roll:roll=True;A.wait_for_timeout(600);photo(A,tag+'2_student')
      A.wait_for_timeout(120)
    A.wait_for_function("['aim','over','think'].includes(K.phase)",timeout=30000,polling=50);photo(A,tag+'3_end');print(tag,'shots tried',n,'went off',ok,'| board',A.evaluate("JSON.stringify([K.board.n,K.board.left(1),K.board.left(0),K.phase])"),hud(A));A.evaluate("__g.endMatch()")
  if ALONE:
    alone('mouse',False);print('after leaving: students',A.evaluate("__g.mods.find(m=>m.room==='gym').test.cq.a.map(a=>a.visible).join()"),'pieces',A.evaluate("__g.mods.find(m=>m.room==='gym').test.car.pieces.filter(p=>!p.in).length"))
    A.set_viewport_size({'width':390,'height':844});A.evaluate("()=>{__g.startMatch(__g.spots.find(s=>s.label==='Play carrom'))}");alone('touch',True);A.set_viewport_size({'width':1100,'height':680})
  else:A.evaluate("__g.endMatch()")
  if BOTH:
    press(A,'Friend');press(A,'Make a room');A.wait_for_function("document.querySelector('.code')",polling=100,timeout=30000);code=A.evaluate("document.querySelector('.code').getAttribute('aria-label').slice(9).replace(/ /g,'')")
    B=page('guest','Ravi',LOOK[1],'#room='+code);B.set_viewport_size({'width':390,'height':844});press(B,'Join');B.wait_for_function("document.querySelector('.friends .on')",timeout=20000,polling=100);A.wait_for_timeout(500);press(B,'Carrom');A.wait_for_timeout(700);press(A,'Accept')
    for g in(A,B):g.wait_for_function("window.K&&K.phase!=='menu'",timeout=60000,polling=100)
    REST="()=>K.busy===0&&['aim','think','over'].includes(K.phase)?JSON.stringify(K.board.pack()):''";same=diff=0;last=-1;t0=time.time();over=False
    # END=1: the test puts a nearly finished board, so that the end and the new board are tested too
    if os.environ.get('END'):
      A.wait_for_timeout(500);A.evaluate("()=>{const b=new __core.Board(0,0);b.queen=0;b.P.forEach((p,i)=>{if(i!==1&&i!==2)p.in=true});b.P[1].u=.29;b.P[1].v=.28;b.P[2].u=-.29;b.P[2].v=-.12;K.host(b.pack())}");A.wait_for_timeout(800)
    while time.time()-t0<BOTH and not over:
      a,z=A.evaluate(REST),B.evaluate(REST)
      if a and z:
        n=A.evaluate("K.board.n")
        if B.evaluate("K.board.n")==n and n!=last:
          a,z=A.evaluate(REST),B.evaluate(REST);last=n;same+=a==z;diff+=a!=z
          if n==3:photo(A,'two1_host');photo(B,'two2_guest')
        over=A.evaluate("K.phase")=='over' and B.evaluate("K.phase")=='over'
        for g in(A,B):
          if not over and g.evaluate("K.phase")=='aim':shot(g);break
      A.wait_for_timeout(60)
    print('together: shots',last,'same after a shot',same,'different',diff,'| guest had to be corrected',B.evaluate("K.stats.fixed"),'refused',A.evaluate("K.stats.refused"),'| finished',over);print(' host ',hud(A));print(' guest',hud(B))
    if over:
      A.wait_for_timeout(1300);photo(B,'two3_end');press(B,'Play again');A.wait_for_timeout(500);press(A,'Play again');A.wait_for_timeout(1500);print('rematch',[g.evaluate("[K.phase,K.board.n,K.board.first].join()") for g in(A,B)])
    else:photo(B,'two3_end')
    B.evaluate("document.getElementById('quit').click()");A.wait_for_timeout(1200);print('guest stops:',[g.evaluate("[!!__g.match,document.getElementById('fbox').innerText.replace(/\\s+/g,' ')].join(' ')") for g in(A,B)])
  b.close()
