"""Opens a page in Safari on the Mac itself, on a fresh visit, and films the window. It looks and submits nothing."""
import base64, json, os, subprocess, sys, time, urllib.request
JOB = json.loads(sys.argv[1]); OUT = 'out'; os.makedirs(OUT, exist_ok=True); PORT = 4455; R = {'job': JOB, 'plays': []}
def call(m, path, body=None):
    q = urllib.request.Request(f'http://127.0.0.1:{PORT}{path}', None if body is None else json.dumps(body).encode(), {'Content-Type': 'application/json'}, method=m)
    try: return json.load(urllib.request.urlopen(q, timeout=90))['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:400])
def sh(c): r = subprocess.run(c, shell=True, capture_output=True, text=True); return (r.stdout + r.stderr).strip()
print(sh('sw_vers -productVersion; defaults read /Applications/Safari.app/Contents/Info CFBundleShortVersionString; system_profiler SPDisplaysDataType'))
subprocess.Popen(['safaridriver', '-p', str(PORT)]); time.sleep(3)
W, H = JOB.get('w', 1145), JOB.get('h', 640)
LOOK = """const c=document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true}),e=c&&c.getExtension('WEBGL_debug_renderer_info');
return{title:document.title,cls:document.documentElement.className,y:scrollY,w:innerWidth,h:innerHeight,dpr:devicePixelRatio,gl:c?String(e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):c.getParameter(c.RENDERER)):null,skip:!!document.getElementById('mirror'),ua:navigator.userAgent}"""
for n, p in enumerate(JOB['plays']):
    d = {'url': p['url'], 'how': p['how']}; R['plays'].append(d); name = f"{JOB['name']}-{n + 1}-{p['how']}"
    try:
        s = '/session/' + call('POST', '/session', {'capabilities': {'alwaysMatch': {'browserName': 'safari'}}})['sessionId']
        js = lambda c: call('POST', s + '/execute/sync', {'script': c, 'args': []})
        call('POST', s + '/window/rect', {'x': 0, 'y': 30, 'width': W, 'height': H + 90})
        a = js('return[innerWidth,innerHeight]'); r = call('POST', s + '/window/rect', {'x': 0, 'y': 30, 'width': W + W - a[0], 'height': H + 90 + H - a[1]}); d['window'] = r; d['inner'] = js('return[innerWidth,innerHeight]')
        sh('osascript -e \'tell application "Safari" to activate\'')
        call('POST', s + '/timeouts', {'pageLoad': 60000})
        go = "setTimeout(()=>location.href=" + json.dumps(p['url']) + ",1200)"
        if p['how'] == 'film':
            box = f"{r['x']},{r['y']},{r['width']},{r['height']}"
            rec = subprocess.Popen(['screencapture', '-v', '-x', '-V', str(p.get('secs', 15)), '-R', box, f'{OUT}/{name}.mov'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True); time.sleep(1.5)
            js(go); d['rec'] = rec.communicate(timeout=90)[0][-300:]
        else:
            js(go); time.sleep(1.4); t0 = time.time(); d['at'] = []
            while time.time() - t0 < p.get('secs', 13):
                t = time.time() - t0; k = len(d['at'])
                try:
                    if p['how'] == 'desk': sh(f"screencapture -x -R {r['x']},{r['y']},{r['width']},{r['height']} {OUT}/{name}-{k:02d}.png")
                    else: open(f'{OUT}/{name}-{k:02d}.png', 'wb').write(base64.b64decode(call('GET', s + '/screenshot')))
                    d['at'].append(round(t, 2))
                except Exception as e: d.setdefault('miss', []).append(str(e)[:120])
                time.sleep(.25)
        d['end'] = js(LOOK); print(name, json.dumps(d)); call('DELETE', s)
    except Exception as e: d['error'] = str(e)[:400]; print(name, 'ERROR', d['error'])
json.dump(R, open(f'{OUT}/results.json', 'w'), indent=1); print(sh('ls -la out'))
