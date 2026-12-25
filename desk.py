"""Opens a page in Safari on the Mac itself, on a fresh visit, and films the window. It looks and submits nothing."""
import base64, json, os, subprocess, sys, time, urllib.request
JOB = json.loads(sys.argv[1]); OUT = 'out'; os.makedirs(OUT, exist_ok=True); PORT = 4455; R = {'job': JOB, 'plays': []}
def call(m, path, body=None):
    q = urllib.request.Request(f'http://127.0.0.1:{PORT}{path}', None if body is None else json.dumps(body).encode(), {'Content-Type': 'application/json'}, method=m)
    try: return json.load(urllib.request.urlopen(q, timeout=90))['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:400])
def sh(c): r = subprocess.run(c, shell=True, capture_output=True, text=True); return (r.stdout + r.stderr).strip()
print(sh('sw_vers -productVersion; defaults read /Applications/Safari.app/Contents/Info CFBundleShortVersionString; system_profiler SPDisplaysDataType'))
CH = JOB.get('browser') == 'chrome'
subprocess.Popen([os.environ.get('CHROMEWEBDRIVER', '') + '/chromedriver', f'--port={PORT}'] if CH else ['safaridriver', '-p', str(PORT)]); time.sleep(3)
if JOB.get('local'):                                             # the same files from this Mac, with a note taker in front
    import http.server, threading, glob, functools
    P = '''<script>window.__w=[];{const w=console.warn;console.warn=(...a)=>{__w.push(a.map(String).join(' '));w.apply(console,a)};addEventListener('error',e=>__w.push('error '+e.message));
const E=Error;window.Error=function(m){const e=new E(m);__w.push('thrown '+m);return e};window.Error.prototype=E.prototype;
const C=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const x=C.call(this,k,o);if(k==='webgl'){__w.push('webgl '+JSON.stringify(o)+' '+!!x+' units '+(x&&x.getParameter(x.MAX_COMBINED_TEXTURE_IMAGE_UNITS)+'/'+x.getParameter(x.MAX_TEXTURE_IMAGE_UNITS)+' size '+x.getParameter(x.MAX_TEXTURE_SIZE)));this.addEventListener('webglcontextlost',()=>__w.push('lost'))}return x};
const D=x=>x&&x.tagName?x.tagName+' '+(x.naturalWidth||x.width)+'x'+(x.naturalHeight||x.height)+(x.complete===false?' not complete':''):typeof x;
for(const [K,ns] of [[CanvasRenderingContext2D,['drawImage','createPattern','getImageData','fill','clip','stroke']],[WebGLRenderingContext,['texImage2D','generateMipmap','drawArrays']]])for(const n of ns){const f=K.prototype[n];K.prototype[n]=function(...a){try{return f.apply(this,a)}catch(e){__w.push(n+' threw '+e.name+': '+e.message+' on '+D(this.canvas)+' with '+a.map(v=>typeof v==='number'?v:D(v)).join(', '));throw e}}}}</script>'''
    root = 'site/chad-prewett'; import shutil; shutil.copy('gl-test.html', root + '/gl-test.html')
    for f in glob.glob(root + '/**/index.html', recursive=True): t = open(f).read(); open(f, 'w').write(t.replace('<head>', '<head>' + P, 1))
    for f, a, b in JOB.get('swap', []): t = open(f'{root}/{f}').read(); print('swap', f, t.count(a)); open(f'{root}/{f}', 'w').write(t.replace(a, b))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(s, *a): pass
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 8123), functools.partial(Q, directory='site')).serve_forever, daemon=True).start()
sh('defaults write com.apple.dock autohide -bool true; killall Dock'); time.sleep(2)       # this throwaway Mac's Dock takes room the window needs
if JOB.get('scr'): subprocess.run('swiftc -O scr.swift -o /tmp/scr', shell=True); R['screen'] = SC = subprocess.Popen(['/tmp/scr'] + str(JOB['scr']).split(), stdout=subprocess.PIPE, text=True).communicate()[0]; print(SC); time.sleep(3)
W, H = JOB.get('w', 1145), JOB.get('h', 640)
LOOK = """const c=document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true}),e=c&&c.getExtension('WEBGL_debug_renderer_info');
return{still:matchMedia('(prefers-reduced-motion:reduce)').matches,warn:window.__w,mirror:document.documentElement.dataset.mirror,title:document.title,cls:document.documentElement.className,y:scrollY,w:innerWidth,h:innerHeight,dpr:devicePixelRatio,gl:c?String(e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):c.getParameter(c.RENDERER)):null,skip:!!document.getElementById('mirror'),ua:navigator.userAgent}"""
for n, p in enumerate(JOB['plays']):
    d = {'url': p['url'], 'how': p['how']}; R['plays'].append(d); name = f"{JOB['name']}-{n + 1}-{p['how']}"
    try:
        s = '/session/' + call('POST', '/session', {'capabilities': {'alwaysMatch': ({'browserName': 'chrome', 'goog:chromeOptions': {'args': ['--no-first-run', '--disable-infobars', '--test-type', '--window-size=1200,760'] + JOB.get('flags', []), 'excludeSwitches': ['enable-automation']}} if CH else {'browserName': 'safari'})}})['sessionId']
        js = lambda c: call('POST', s + '/execute/sync', {'script': c, 'args': []})
        call('POST', s + '/window/rect', {'x': 0, 'y': 30, 'width': W, 'height': H + 130})
        a = js('return[innerWidth,innerHeight]'); r = call('POST', s + '/window/rect', {'x': 0, 'y': 30, 'width': W + W - a[0], 'height': H + 130 + H - a[1]}); d['window'] = r; d['inner'] = js('return[innerWidth,innerHeight]')
        sh('osascript -e \'tell application "' + ("Google Chrome" if CH else "Safari") + '" to activate\'')
        call('POST', s + '/timeouts', {'pageLoad': 60000})
        go = "setTimeout(()=>location.href=" + json.dumps(p['url']) + ",1200)"
        if p['how'] == 'cap':                                     # what the screen itself shows, lossless, once the page rests
            js(go); time.sleep(p.get('wait', 9))
            if p.get('mouse'):
                for x, y in ((700, 300), (820, 380), (900, 330), (760, 420)): call('POST', s + '/actions', {'actions': [{'type': 'pointer', 'id': 'm', 'parameters': {'pointerType': 'mouse'}, 'actions': [{'type': 'pointerMove', 'duration': 250, 'x': x, 'y': y}]}]}); time.sleep(.3)
                time.sleep(2.5)
            w = sh('swift win.swift Chrome').split()[-1]; f = f"{OUT}/cap-{JOB['name']}-{p['name']}"; d['win'] = w
            d['cap'] = sh(f'screencapture -x -o -l{w} {f}-window.png'), sh(f"screencapture -x {f}-screen.png")
            open(f + '-page.png', 'wb').write(base64.b64decode(call('GET', s + '/screenshot'))); d['sips'] = sh(f'sips -g pixelWidth -g pixelHeight -g profile {f}-window.png {f}-screen.png {f}-page.png')
        elif p['how'] == 'film':
            box = f"{r['x']},{r['y']},{r['width']},{r['height']}"
            rec = subprocess.Popen(['screencapture', '-v', '-x', '-V', str(p.get('secs', 15)), '-R', box, f'{OUT}/{name}.mov'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True); time.sleep(1.5)
            js(go)
            if p.get('press'):                                    # a real mouse press on one thing, a few seconds in
                time.sleep(p.get('after', 5)); b = js("const r=document.querySelector(" + json.dumps(p['press']) + ").getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]"); d['press'] = b
                call('POST', s + '/actions', {'actions': [{'type': 'pointer', 'id': 'm', 'parameters': {'pointerType': 'mouse'}, 'actions': [{'type': 'pointerMove', 'duration': 300, 'x': round(b[0]), 'y': round(b[1])}, {'type': 'pause', 'duration': 900}, {'type': 'pointerDown', 'button': 0}, {'type': 'pause', 'duration': 70}, {'type': 'pointerUp', 'button': 0}]}]})
            if p.get('walk'):                                     # a mouse going down the page: scroll to things, rest on them
                act = lambda *x: call('POST', s + '/actions', {'actions': list(x)}); mid = lambda q: js("const e=document.querySelector(" + json.dumps(q) + "),r=e.getBoundingClientRect();return[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2),innerHeight,Math.round(scrollY+innerHeight),document.scrollingElement.scrollHeight]")
                time.sleep(p.get('after', 5)); t0 = time.time(); d['walk'] = []
                for k, v in p['walk']:
                    if k == 'jump': js("document.querySelector(" + json.dumps(v) + ").scrollIntoView({behavior:'instant'})")
                    elif k == 'to':
                        for _ in range(90):
                            m = mid(v if v != 'end' else 'footer.end')
                            if (v == 'end' and m[3] >= m[4] - 2) or (v != 'end' and m[1] < m[2] * .6): break
                            act({'type': 'wheel', 'id': 'w', 'actions': [{'type': 'scroll', 'x': 600, 'y': 400, 'deltaX': 0, 'deltaY': 120, 'duration': 60}]})
                    elif k == 'hover': m = mid(v); act({'type': 'pointer', 'id': 'm', 'parameters': {'pointerType': 'mouse'}, 'actions': [{'type': 'pointerMove', 'duration': 400, 'x': m[0], 'y': m[1]}]})
                    elif k == 'rest': time.sleep(v)
                    elif k == 'cap': sh(f"screencapture -x -R {box} {OUT}/cap-{name}-{v}.png")
                    d['walk'].append([k, v, round(time.time() - t0, 1), js('return Math.round(scrollY)')])
            d['rec'] = rec.communicate(timeout=90)[0][-300:]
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
