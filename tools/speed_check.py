"""Repeatable Chrome benchmark. Requires Python Playwright and installed Google Chrome.
Run: python3 tools/speed_check.py --out /path/to/results
Uses a visible Chrome window and refuses software graphics. No game files are changed.
"""
import argparse, functools, http.server, json, statistics, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out', type=Path, required=True)
parser.add_argument('--chrome', help='Optional path to Google Chrome')
parser.add_argument('--headless', action='store_true')
parser.add_argument('--seconds', type=float, default=5, help='Seconds at each view')
parser.add_argument('--memory-seconds', type=int, default=600)
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT / 'game')))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
SPY = """localStorage.pccoeHow=1;localStorage.pccoeUI=JSON.stringify({quality:0,sound:false,behind:false,behind2:true});
window.__speedLong=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__speedLong.push({at:e.startTime,ms:e.duration})}).observe({type:'longtask',buffered:true});
window.__speedTimes={};const w=setInterval(()=>{const b=document.getElementById('play');if(b&&!b.disabled&&!__speedTimes.play){__speedTimes.play=performance.now();b.click()}if(window.__ready){__speedTimes.ready=performance.now();clearInterval(w)}},20);"""
# All map coordinates are metres, y = north. Each view uses the same camera on both runs.
VIEWS = [
    dict(name='Gate 3 north', x=26, y=-208, X=26, Y=-160),
    dict(name='Architecture road', x=44.4, y=-23, X=22, Y=-14),
    dict(name='Green ground', x=-35, y=-87, X=-45, Y=-55),
    dict(name='Drain lane', x=48.7, y=-145, X=55, Y=-96),
    dict(name='Ganesh Talav', x=106.3, y=240, X=40, Y=300),
    dict(name='Boys mess', room='mess'),
    dict(name='Drone 60 m', x=0, y=0, X=0, Y=70, h=60, p=-.7),
]
POSITION = """v=>{const G=__g;G.endMatch();G.leave();G.mode(v.h?'fly':'walk');if(v.room){G.enter(G.ROOMS.find(r=>r.id===v.room));const r=G.room;G.me.x=r.c[0]-6.9;G.me.y=r.c[1]-7.6;G.me.yaw=-.75}else{Object.assign(G.me,{x:v.x,y:v.y,h:v.h||1.7,yaw:Math.atan2(-(v.X-v.x),v.Y-v.y)})}G.me.pitch=v.p||0} """
SAMPLE = """async seconds=>{const G=__g,I=G.R.info,out=[];I.autoReset=false;I.reset();let first=0,last=0;await new Promise(resolve=>{const f=t=>{if(first){out.push({ms:t-last,calls:I.render.calls,triangles:I.render.triangles})}else first=t;last=t;I.reset();if(t-first>=seconds*1000)resolve();else requestAnimationFrame(f)};requestAnimationFrame(f)});I.autoReset=true;return out} """
report = {'views': VIEWS, 'viewport': [1280,720], 'runs': []}
with sync_playwright() as p:
    launch = dict(headless=args.headless)
    if args.chrome: launch['executable_path'] = args.chrome
    else: launch['channel'] = 'chrome'
    browser = p.chromium.launch(**launch)
    system = browser.new_browser_cdp_session().send('SystemInfo.getInfo')
    report['chrome'] = browser.version
    report['gpu'] = system['gpu']
    status = system['gpu'].get('featureStatus', {}).get('webgl', '')
    names = ' '.join(str(d) for d in system['gpu']['devices'])
    if status != 'enabled' or any(k in names.lower() for k in ('swiftshader','llvmpipe','software','basic render')):
        report['blocked'] = 'WebGL is not hardware accelerated. No FPS measurements taken.'
        (args.out/'results.json').write_text(json.dumps(report, indent=2))
        print(report['blocked']); print(names)
        browser.close(); server.shutdown(); raise SystemExit(2)
    for cpu in (1,4):
        context = browser.new_context(viewport={'width':1280,'height':720}, device_scale_factor=1)
        page = context.new_page(); page.set_default_timeout(360000)
        errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        cdp = context.new_cdp_session(page)
        cdp.send('Emulation.setCPUThrottlingRate', {'rate':cpu})
        cdp.send('Network.enable'); downloads = []
        cdp.on('Network.loadingFinished', lambda e: downloads.append(e['encodedDataLength']))
        cdp.send('Tracing.start', {'categories':'devtools.timeline,disabled-by-default-v8.cpu_profiler','transferMode':'ReturnAsStream'})
        page.add_init_script(SPY)
        page.goto(url, wait_until='domcontentloaded')
        page.wait_for_function('window.__ready && window.__g?.ui', polling=100)
        page.evaluate('__g.stop();__g.setView(false)')
        page.wait_for_timeout(5000)
        run = page.evaluate('({times:__speedTimes,longTasks:__speedLong,modules:__ms})')
        run.update(cpu=cpu,rows=[])
        run['downloadBytesThroughReady'] = round(sum(downloads))
        run['longestTaskAfterPlayMs'] = max((e['ms'] for e in run['longTasks'] if e['at'] >= run['times']['play']), default=0)
        complete=[];cdp.on('Tracing.tracingComplete',lambda e:complete.append(e));cdp.send('Tracing.end')
        while not complete: page.wait_for_timeout(50)
        handle=complete[0]['stream']
        with (args.out/f'startup-{cpu}x.json').open('w') as trace:
            while True:
                chunk=cdp.send('IO.read', {'handle':handle});trace.write(chunk['data'])
                if chunk.get('eof'):break
        cdp.send('IO.close', {'handle':handle})
        for quality in (2,1,0):
            page.evaluate('__g.speed.set', quality)
            for view in VIEWS:
                page.evaluate(POSITION,view); page.wait_for_timeout(1500)
                frames=page.evaluate(SAMPLE,args.seconds)
                ms=sum(f['ms'] for f in frames)
                row=dict(place=view['name'],quality=['High','Medium','Low'][quality],fps=round(len(frames)*1000/ms,1),calls=round(statistics.median(f['calls'] for f in frames)),triangles=round(statistics.median(f['triangles'] for f in frames)))
                run['rows'].append(row); print(cpu,row,flush=True)
        # Ten minutes of real elapsed play, cycling through outdoor views and six rooms.
        # Collect after GC to distinguish retained memory from temporary garbage.
        if cpu == 1 and args.memory_seconds:
            page.evaluate('__g.speed.set(0)'); room_ids=page.evaluate('__g.ROOMS.slice(0,6).map(r=>r.id)')
            routes=VIEWS+[dict(room=r) for r in room_ids]
            run['memory']=[];begin=time.monotonic();next_sample=0;i=0
            while time.monotonic()-begin<args.memory_seconds:
                page.evaluate(POSITION,routes[i%len(routes)]);i+=1
                page.wait_for_timeout(min(5000,max(1,(args.memory_seconds-(time.monotonic()-begin))*1000)))
                elapsed=time.monotonic()-begin
                if elapsed>=next_sample or elapsed>=args.memory_seconds:
                    cdp.send('HeapProfiler.collectGarbage')
                    heap=cdp.send('Runtime.getHeapUsage')
                    snap=page.evaluate('({...__g.R.info.memory,programs:__g.R.info.programs.length})')
                    run['memory'].append(dict(seconds=round(elapsed),heap=heap,render=snap));next_sample=elapsed+60
        run['errors']=errors;report['runs'].append(run)
        (args.out/'results.json').write_text(json.dumps(report,indent=2))
        context.close()
    browser.close()
server.shutdown()
print('Saved results and importable Chrome Performance traces to',args.out)
