"""The phone, the site it opens, and a thumb. Pages come from this Mac with probe.js added, so they are the published files and they can tell us what they are doing."""
import http.server, json, os, posixpath, queue, signal, subprocess, sys, threading, time, urllib.parse, urllib.request, urllib.error
SITE = 'site/chad-prewett/draft-site'; PORT = 8123; WDA = 'http://127.0.0.1:8100'; OUT = 'out/'; os.makedirs(OUT, exist_ok=True)
TYPES = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4'}
NOGL = b"<script>HTMLCanvasElement.prototype.getContext=(g=>function(k,...a){return/webgl/.test(k)?null:g.call(this,k,...a)})(HTMLCanvasElement.prototype.getContext)</script>"
FIX = {}; ADD = {}; COLD = [False]; AGED = [False]; TRY = [False]; loads, asks, answers, cur, pace = [], {}, {}, [None], dict(on=False, free=0.0, lock=threading.Lock()); served = []
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def out(s, b, t='application/json', code=200):
        if AGED[0] and t != 'application/json' and code == 200:   # a visit after the host's ten minutes: the phone asks about every file it has, and hears "not changed"
            import hashlib
            g = '"' + hashlib.md5(b).hexdigest() + '"'
            if s.headers.get('If-None-Match') == g: s.send_response(304); s.send_header('ETag', g); s.send_header('Cache-Control', 'max-age=0'); s.end_headers(); return
            s.send_response(200); s.send_header('Content-Type', t); s.send_header('Content-Length', str(len(b))); s.send_header('ETag', g); s.send_header('Cache-Control', 'max-age=0'); s.end_headers()
            if not pace['on']: s.wfile.write(b); return
            for i in range(0, len(b), 8192):
                with pace['lock']: n = time.time(); at = max(n, pace['free']); pace['free'] = at + len(b[i:i + 8192]) * 8 / 9e6
                time.sleep(max(0, at - n)); s.wfile.write(b[i:i + 8192])
            return
        s.send_response(code); s.send_header('Content-Type', t); s.send_header('Content-Length', str(len(b))); s.send_header('Cache-Control', 'no-store' if t == 'application/json' or COLD[0] else 'max-age=600'); s.end_headers()
        if not pace['on'] or t == 'application/json': s.wfile.write(b); return
        for i in range(0, len(b), 8192):                       # 9 Mbit a second shared by everything
            with pace['lock']: n = time.time(); at = max(n, pace['free']); pace['free'] = at + len(b[i:i + 8192]) * 8 / 9e6
            time.sleep(max(0, at - n)); s.wfile.write(b[i:i + 8192])
    def do_POST(s):
        u = urllib.parse.urlparse(s.path); a = urllib.parse.parse_qs(u.query); b = json.loads(s.rfile.read(int(s.headers['Content-Length'])) or 'null'); i = a['id'][0]
        if a['k'][0] == 'load': asks[i] = queue.Queue(); cur[0] = i; loads.append([time.time(), i, b])
        else: answers[b['n']] = b
        s.out(b'{}')
    def do_GET(s):
        u = urllib.parse.urlparse(s.path); p = urllib.parse.unquote(u.path)
        if p == '/__ask':
            i = urllib.parse.parse_qs(u.query)['id'][0]
            for z in range(40):
                try: return s.out(json.dumps(asks.setdefault(i, queue.Queue()).get(timeout=.5)).encode())
                except queue.Empty:
                    if z > 8 and cur[0] != i: return s.out(b'{"gone":1}')     # an older tab: let go of its connection
            s.out(b'{}')
            return
        if p == '/__probe.js': return s.out(open('probe.js', 'rb').read(), TYPES['.js'])
        if p == '/__dk.js': return s.out(open('dk.js', 'rb').read(), TYPES['.js'])
        if p == '/__blank': return s.out(b'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><script src=/__probe.js></script><body style="height:300vh">', TYPES['.html'])
        f = os.path.normpath(SITE + p); 
        if not f.startswith(SITE): return s.out(b'', 'text/plain', 404)
        if pace['on']: time.sleep(.085)
        if os.path.isdir(f): f += '/index.html'
        if not os.path.isfile(f): served.append([404, p]); return s.out(b'no', 'text/plain', 404)
        b = open(f, 'rb').read(); e = os.path.splitext(f)[1]
        r = s.headers.get('Range')
        if e == '.mp4' and r:                                  # Safari only plays a film it can ask for in pieces, as the published host allows
            x, _, y = r.split('=')[1].partition('-'); x = int(x); y = min(int(y or len(b) - 1), len(b) - 1); s.send_response(206); s.send_header('Content-Type', 'video/mp4'); s.send_header('Accept-Ranges', 'bytes'); s.send_header('Content-Range', f'bytes {x}-{y}/{len(b)}'); s.send_header('Content-Length', str(y - x + 1)); s.end_headers(); s.wfile.write(b[x:y + 1]); return
        if e == '.html': b = b.replace(b'<head>', b'<head>' + (NOGL if 'nogl=1' in u.query else b'') + b'<script src="/__probe.js"></script>' + (b'<script src="/__dk.js"></script>' if 'dk=' in u.query else b''), 1)
        if TRY[0] and e == '.css' and os.path.isfile('try/' + os.path.basename(f)): b += b'\n' + open('try/' + os.path.basename(f), 'rb').read()
        for x, y in FIX.get(os.path.basename(f), []):
            if x.encode() not in b: raise SystemExit('fix does not match ' + f)
            b = b.replace(x.encode(), y.encode(), 1)
        b += ADD.get(os.path.basename(f), '').encode()
        if 'hold=' in u.query and e == '.html':                # a slow connection: the page stops for 1.5 s right before its own script
            i = b.index(b'<script>(()=>{const p=document.querySelector(".out a")'); s.send_response(200); s.send_header('Content-Type', TYPES[e]); s.send_header('Content-Length', str(len(b))); s.send_header('Cache-Control', 'no-store'); s.end_headers(); s.wfile.write(b[:i]); s.wfile.flush(); time.sleep(1.5); s.wfile.write(b[i:]); return
        s.out(b, TYPES.get(e, 'application/octet-stream'))
class Q(http.server.ThreadingHTTPServer):
    def handle_error(s, *a): pass
srv = Q(('127.0.0.1', PORT), H); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
SIM = json.load(open('sim.json')); U = SIM['udid']
def sim(*a, **k): return subprocess.run(['xcrun', 'simctl', *a], capture_output=True, text=True, **k)
def wda(m, p, b=None, t=60):
    r = urllib.request.Request(WDA + p, method=m, data=None if b is None else json.dumps(b).encode(), headers={'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=t))
    except urllib.error.HTTPError as e: raise RuntimeError(p + ' ' + e.read().decode()[:300])
S = [None]
def start():
    t = time.time(); print('install', sim('install', U, 'wda/WebDriverAgentRunner-Runner.app').stderr[:200], flush=True)
    print(sim('launch', U, 'com.facebook.WebDriverAgentRunner.xctrunner', env={**os.environ, 'SIMCTL_CHILD_USE_PORT': '8100', 'SIMCTL_CHILD_WDA_PRODUCT_BUNDLE_IDENTIFIER': 'com.facebook.WebDriverAgentRunner.xctrunner'}), flush=True)
    while True:
        try: wda('GET', '/status', t=5); break
        except Exception as e:
            if time.time() - t > 240: raise
            time.sleep(1)
    r = wda('POST', '/session', {'capabilities': {'alwaysMatch': {}}}, 120); S[0] = '/session/' + r['sessionId']; wda('POST', S[0] + '/appium/settings', {'settings': {'waitForIdleTimeout': 0, 'animationCoolOffTimeout': 0, 'snapshotMaxDepth': 60}}); print('thumb ready after', round(time.time() - t), 's', flush=True)
class Silent(RuntimeError): pass
N = [0]
def js(code, *args, t=25):
    """Ask the page something. If it doesn't answer in time the page is frozen or gone, and that is a finding."""
    N[0] += 1; n = N[0]; i = cur[0]; asks[i].put(dict(n=n, code=['...a', code.replace('arguments[', 'a[')], args=list(args))); e = time.time() + t
    while time.time() < e:
        if n in answers:
            a = answers.pop(n)
            if 'e' in a: raise RuntimeError('page: ' + a['e'])
            return a.get('v')
        if cur[0] != i: raise Silent('the page was replaced by ' + str(loads[-1][2]))
        time.sleep(.02)
    try:                                                      # what is the phone's web page process doing? The Mac can look
        for pid in subprocess.run("pgrep -f WebKit.WebContent", shell=True, capture_output=True, text=True).stdout.split()[:4] + subprocess.run("pgrep -f WebKit.GPU", shell=True, capture_output=True, text=True).stdout.split()[:1]:
            subprocess.run(['sample', pid, '2', '-mayDie', '-file', OUT + 'busy-%d-%s.txt' % (n, pid)], capture_output=True, timeout=40)
        open(OUT + 'busy-%d-top.txt' % n, 'w').write(subprocess.run('uptime; ps -Ao pcpu,pmem,comm -r | head -15', shell=True, capture_output=True, text=True).stdout)
    except Exception as x: print('no sample:', x)
    raise Silent('the page did not answer for %d s' % t)
def openurl(u): return sim('openurl', U, u)
GO = [0]
def go(path, wait='complete', t=60):
    """Open a page and wait until that very load has checked in."""
    GO[0] += 1; k = f'go={GO[0]}'; openurl(f"http://127.0.0.1:{PORT}/{path}{'&' if '?' in path else '?'}{k}"); e = time.time() + t
    while not (loads and loads[-1][2].endswith(k)):
        if time.time() > e: raise Silent('Safari never opened ' + path)
        time.sleep(.05)
    cur[0] = loads[-1][1]
    while wait and js('return document.readyState', t=t) != wait:
        if time.time() > e: raise Silent('never finished loading ' + path)
        time.sleep(.2)
SHOTS = []
def shot(n): SHOTS.append([n, time.time()]); sim('io', U, 'screenshot', '--type=jpeg', OUT + n + '.jpg')
SZ = {}
def size():
    if not SZ: SZ.update(wda('GET', S[0] + '/window/size')['value'])
    return SZ
def touch(*steps):
    wda('POST', S[0] + '/actions', {'actions': [{'type': 'pointer', 'id': 'f', 'parameters': {'pointerType': 'touch'}, 'actions': list(steps)}]}, 180)
def drag(x1, y1, x2, y2, ms=260, hold=0):
    a = [{'type': 'pointerMove', 'duration': 0, 'x': x1, 'y': y1}, {'type': 'pointerDown', 'button': 0}, {'type': 'pointerMove', 'duration': ms, 'x': x2, 'y': y2}]
    if hold: a.append({'type': 'pause', 'duration': hold})
    touch(*a, {'type': 'pointerUp', 'button': 0})
def swipe(f=.5, up=True, ms=240, hold=0):
    r = size(); x = r['width'] * .62; a, b = r['height'] * (.5 + f / 2), r['height'] * (.5 - f / 2); drag(x, *((a, x, b) if up else (b, x, a)), ms, hold)
def press(x, y): touch({'type': 'pointerMove', 'duration': 0, 'x': x, 'y': y}, {'type': 'pointerDown', 'button': 0}, {'type': 'pause', 'duration': 60}, {'type': 'pointerUp', 'button': 0})
OFF = [0, 0]
def calibrate():
    """Where the page starts on the glass."""
    SZ.clear(); go('__blank'); time.sleep(5); r = size()
    try:                                                     # Safari's own first-run tip
        for e in wda('POST', S[0] + '/elements', {'using': 'predicate string', 'value': "label IN {'close','Close','dismiss popup'} AND visible == 1"})['value'][:1]: wda('POST', f"{S[0]}/element/{e['ELEMENT']}/click", {}); time.sleep(1.5)
    except Exception as e: print('tip', e, flush=True)
    press(r['width'] / 2, r['height'] / 2); time.sleep(.6); t = js('return __probe.touch[0]||null')
    if not t: press(r['width'] / 2, r['height'] * .45); time.sleep(1); t = js('return __probe.touch[0]'); r = dict(r, height=r['height'] * .9)
    OFF[:] = [r['width'] / 2 - t[2], r['height'] / 2 - t[3]];
    if OFF[1] < 0 and not GO[0] > 900: GO[0] += 1000; print('touch landed oddly, once more', OFF, flush=True); return calibrate()
    GO[0] %= 1000; print('screen', r, 'page starts at', OFF, js('return __probe.now()'), flush=True)
def tap(sel, i=0, at=.45, scroll=True):
    """Bring something into view and press it with a finger."""
    if scroll: js('const r=document.querySelectorAll(arguments[0])[arguments[1]].getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*arguments[2],behavior:"instant"})', sel, i, at); time.sleep(.7)
    r = js('const e=document.querySelectorAll(arguments[0])[arguments[1]],r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return[x,y,r.width,r.height,!!h&&(e.contains(h)||h.contains(e)),__probe.name(h),__probe.click.length]', sel, i)
    press(r[0] + OFF[0], r[1] + OFF[1]); time.sleep(.25); return dict(sel=sel, w=round(r[2]), h=round(r[3]), clear=r[4], over=r[5])
class Film:
    def __init__(s, n): s.n = n
    def __enter__(s): s.p = subprocess.Popen(['xcrun', 'simctl', 'io', U, 'recordVideo', '--codec=h264', '--force', OUT + s.n + '.mp4'], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE); time.sleep(2); return s
    def __exit__(s, *a): s.p.send_signal(signal.SIGINT); s.p.wait(90)
