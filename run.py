import base64, json, os, signal, subprocess, sys, time, traceback, urllib.request, urllib.error
JOB = json.loads(sys.argv[1]); SIM = json.load(open('sim.json')); OUT = 'out/'; os.makedirs(OUT, exist_ok=True)
BASE = JOB.get('base', 'https://notcadenwhitt-stack.github.io/chad-prewett/draft-site/'); AP = 'http://127.0.0.1:4723'
PATH = dict(home='?intro=0', book='book/', story='story/', speaking='speaking/', **{'level-up': 'level-up/'}, uniteus='uniteus/', watch='watch/')
CB = str(int(time.time())); R = dict(job=JOB, sim=SIM, pages={}); JS = open('probe.js').read()
def call(m, p, b=None, t=240):
    q = urllib.request.Request(AP + p, method=m, data=None if b is None else json.dumps(b).encode(), headers={'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(q, timeout=t))['value']
    except urllib.error.HTTPError as e: raise RuntimeError(p.split('/')[-1] + ': ' + json.loads(e.read())['value']['message'][:400])
for _ in range(60):
    try: call('GET', '/status', t=3); break
    except Exception: time.sleep(1)
caps = {'platformName': 'iOS', 'browserName': 'Safari', 'appium:automationName': 'XCUITest', 'appium:udid': SIM['udid'], 'appium:deviceName': SIM['name'], 'appium:platformVersion': '.'.join(SIM['version'].split('.')[:2]), 'appium:noReset': True, 'appium:connectHardwareKeyboard': False, 'appium:forceSimulatorSoftwareKeyboardPresence': True, 'appium:wdaLaunchTimeout': 400000, 'appium:wdaConnectionTimeout': 400000, 'appium:newCommandTimeout': 600, 'appium:webviewConnectTimeout': 60000, 'appium:webviewConnectRetries': 30, 'appium:safariInitialUrl': 'about:blank', 'appium:showXcodeLog': False}
app = [d for d in (os.listdir('wda') if os.path.isdir('wda') else []) if d.endswith('.app')]
if app: caps.update({'appium:usePreinstalledWDA': True, 'appium:prebuiltWDAPath': os.path.abspath('wda/' + app[0])})
def new():
    t0 = time.time(); v = call('POST', '/session', {'capabilities': {'alwaysMatch': caps}}, 700); print('session', round(time.time() - t0), 's', flush=True); return '/session/' + v['sessionId']
try: S = new()
except RuntimeError as e:
    print('first try:', e, flush=True); [caps.pop(k, None) for k in ('appium:usePreinstalledWDA', 'appium:prebuiltWDAPath')]; S = new()
W = [None]
def ctx(k):
    if W[0] == k: return
    c = 'NATIVE_APP' if k == 'nat' else next(x for x in call('GET', S + '/contexts') if 'WEBVIEW' in x); call('POST', S + '/context', {'name': c}); W[0] = k
def js(code, *a):
    ctx('web'); f = lambda c, *a: call('POST', S + '/execute/sync', {'script': c, 'args': list(a)})
    if '__probe' in code and '__probe=' not in code:
        w = f('return [!!window.__probe,location.href]')
        if not w[0]: print('  !! the page was replaced while testing, now at', w[1], flush=True); R.setdefault('replaced', []).append([time.time(), w[1]]); f(JS + ';__probe.start()')
    return f(code, *a)
def go(u): ctx('web'); call('POST', S + '/url', {'url': u})
def shot(n):
    subprocess.run(['xcrun', 'simctl', 'io', SIM['udid'], 'screenshot', '--type=jpeg', OUT + n + '.jpg'], capture_output=True)
def size(): ctx('nat'); return call('GET', S + '/window/rect')
def drag(x1, y1, x2, y2, ms=260, hold=0):
    ctx('nat'); a = [{'type': 'pointerMove', 'duration': 0, 'x': int(x1), 'y': int(y1)}, {'type': 'pointerDown', 'button': 0}, {'type': 'pointerMove', 'duration': ms, 'x': int(x2), 'y': int(y2)}]
    if hold: a.append({'type': 'pause', 'duration': hold})
    call('POST', S + '/actions', {'actions': [{'type': 'pointer', 'id': 'f', 'parameters': {'pointerType': 'touch'}, 'actions': a + [{'type': 'pointerUp', 'button': 0}]}]})
def swipe(f=.5, up=True, ms=260, hold=0):
    r = size(); x = r['width'] * .62; a, b = r['height'] * (.5 + f / 2), r['height'] * (.5 - f / 2); drag(x, *((a, x, b) if up else (b, x, a)), ms, hold)
def tapxy(x, y): drag(x, y, x, y, 40)
def find(pred, all=False):
    ctx('nat'); r = call('POST', S + '/elements', {'using': '-ios predicate string', 'value': pred}); ids = [list(e.values())[0] for e in r]; return ids if all else (ids or [None])[0]
def tap(pred):
    for e in find(pred, True)[:4]:
        r = call('GET', f'{S}/element/{e}/rect')
        if r['height'] > 1 and r['width'] > 1: tapxy(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); return r
    print('  nothing to tap:', pred, flush=True); return None
class Film:
    def __init__(s, n): s.n = n
    def __enter__(s): s.p = subprocess.Popen(['xcrun', 'simctl', 'io', SIM['udid'], 'recordVideo', '--codec=h264', '--force', OUT + s.n + '.mp4'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5); return s
    def __exit__(s, *a): s.p.send_signal(signal.SIGINT); s.p.wait(60)
def url(p, q=''): u = BASE + PATH[p]; return u + ('&' if '?' in u else '?') + 'cb=' + CB + q
def opened(p, q=''):
    go(url(p, q)); t = time.time()
    while time.time() - t < 30 and not js('return document.readyState=="complete"&&location.href.includes(arguments[0])', CB): time.sleep(.3)
    js(JS + ';__probe.start()')
def tour(p, tag, film=False):
    """Swipe down the whole page with a thumb, a picture after each swipe. The page keeps its own record of where it was."""
    d = R['pages'].setdefault(p + '-' + tag, {}); n = f'{tag}-{p}-'; opened(p); time.sleep(1.2); d['first'] = f = js('return __probe.now()'); d['shots'] = []
    def snap(k): d['shots'].append([k, time.time()]); shot(n + k)
    r = size(); per = r['height'] * .46 * 1.25; left = f['doc'] - f['ih']; snap('00'); i = 0
    for rnd in range(4):
        for _ in range(min(40, int(left / per) + 1)): i += 1; swipe(.46); time.sleep(.9); snap(f'{i:02d}')
        s = js('return __probe.now()'); left = s['doc'] - s['ih'] - s['y']
        if left < 4: break
        if i: per = max(60, s['y'] / i)
    d['end'] = s
    for k in range(3): swipe(.4, False); time.sleep(.7)
    snap('up'); d['up'] = js('return __probe.now()'); d['audit'] = js('return __probe.audit()'); d['log'] = js('return __probe.log')
def film(p, tag):
    """Slow steady thumb scrolling, on video, to see the moving parts."""
    d = R['pages'].setdefault(p + '-film', {}); opened(p); time.sleep(1); f = js('return __probe.now()'); r = size(); k = int((f['doc'] - f['ih']) / (r['height'] * .42)) + 2
    with Film(f'film-{p}'):
        for i in range(min(k, 34)): swipe(.42, True, 650, 120); time.sleep(.25)
    d['log'] = js('return __probe.log')
MODES = dict(tour=tour, film=film)
try:
    from extra import *  # page taps and special checks, when present
except ImportError: pass
for mode in JOB['modes']:
    for p in JOB['pages']:
        t0 = time.time()
        try: MODES[mode](p, mode if mode != 'tour' else JOB['device']); print(mode, p, 'ok', round(time.time() - t0), 's', flush=True)
        except Exception as e: traceback.print_exc(); R['pages'].setdefault(p, {})[mode + '-error'] = str(e); shot(f'{mode}-{p}-ERROR')
        json.dump(R, open(OUT + 'results.json', 'w'))
