"""Page taps and special checks. Everything is a real touch on the glass, found by its label. Never presses Send."""
import time, json, urllib.request, threading, http.server, subprocess
import __main__ as M
def to(sel, i=0, at=.45):
    M.js('const e=document.querySelectorAll(arguments[0])[arguments[1]],r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*arguments[2],behavior:"instant"})', sel, i, at); time.sleep(1.2)
def lab(t, kind=None): return f"label CONTAINS '{t}' AND visible == 1" + (f" AND type == 'XCUIElementType{kind}'" if kind else '')
def look(d, k, n, code=None):
    M.shot(n + k); d[k] = M.js('const o=window.__probe?__probe.now():{};o.extra=(' + (code or '()=>null') + ')();return o'); print('  ', k, json.dumps(d[k].get('extra')), 'scale', d[k].get('scale'), flush=True)
def menu(d, n):
    d['menu-tap'] = M.tap("label == 'Menu' AND type == 'XCUIElementTypeButton'"); time.sleep(.9)
    look(d, 'menu-open', n, "()=>{const v=document.querySelector('.top nav'),r=v.getBoundingClientRect();return{open:v.classList.contains('open'),top:r.top,bottom:r.bottom,links:[...v.querySelectorAll('a')].map(a=>[a.textContent,Math.round(a.getBoundingClientRect().height)])}}")
    M.tap("label == 'Menu' AND type == 'XCUIElementTypeButton'"); time.sleep(.7); look(d, 'menu-shut', n, "()=>document.querySelector('.top nav').classList.contains('open')")
def podcast(d, n):
    to('.tr', 0); d['pod-tap'] = M.tap(lab('Living for Christ')); time.sleep(6)
    look(d, 'pod-playing', n, "()=>({live:document.querySelector('.dk-wrap')&&!document.querySelector('.dk-wrap').hidden,say:document.querySelector('.dk-say').textContent,clock:document.querySelector('.dk-clock b').textContent})")
    time.sleep(3); look(d, 'pod-playing-3s-later', n, "()=>document.querySelector('.dk-clock b').textContent")
    to('.deck', 0, .5); look(d, 'pod-deck', n); M.tap(lab('Close the player')); time.sleep(1); look(d, 'pod-shut', n, "()=>document.querySelector('.dk-wrap').hidden")
def t_home(d, n): M.swipe(.6); time.sleep(.6); M.swipe(.6); time.sleep(1.5); menu(d, n); podcast(d, n)
def t_book(d, n):
    menu(d, n); M.js('scrollTo(0,0)'); time.sleep(.6)
    to('.bk-days button', 6); look(d, 'month', n); days = M.js("return [...document.querySelectorAll('.bk-days button')].map(b=>b.getAttribute('aria-label'))"); d['day-tap'] = M.tap(lab(days[min(3, len(days) - 1)])); time.sleep(.5)
    look(d, 'day', n, "()=>document.querySelector('[data-day]').textContent"); to('.bk-slots button', 1); d['time-tap'] = M.tap(lab('10:00')); time.sleep(1.6)
    look(d, 'form-opens', n, "()=>({step:document.querySelector('[data-booking]').dataset.step,focus:document.activeElement.id})")
    for f, text in (('First name', 'Test'), ('Email', 'test')):
        to('#bk-first' if f == 'First name' else '#bk-email', 0, .35); M.tap(f"label BEGINSWITH '{f}' AND type == 'XCUIElementTypeTextField'"); time.sleep(1.5)
        look(d, 'keyboard-' + f.split()[0].lower(), n, "()=>{const r=document.activeElement.getBoundingClientRect();return{focus:document.activeElement.id,top:r.top,bottom:r.bottom,seen:visualViewport.height,off:visualViewport.offsetTop}}")
        e = M.find("type == 'XCUIElementTypeKeyboard'"); d['keyboard-up-' + f] = bool(e)
        k = M.find(f"label BEGINSWITH '{f}' AND type == 'XCUIElementTypeTextField'")
        if k: M.call('POST', f'{M.S}/element/{k}/value', {'text': text}); time.sleep(.6); look(d, 'typed-' + f.split()[0].lower(), n, '()=>document.activeElement.value')
    M.tap("label == 'Done' OR label == 'done'"); time.sleep(.8); to('.bk-send', 0, .7); look(d, 'form-end', n)
def t_story(d, n):
    to('.say-go', 0, .6); d['say-tap'] = M.tap(lab('Play: Chad on the goal')); time.sleep(6); c = "()=>{const s=document.querySelector('.say');return{live:s.classList.contains('live'),lost:s.classList.contains('lost'),t:s.clip.au&&s.clip.au.currentTime,clock:s.querySelector('.say-clock').textContent}}"
    look(d, 'voice', n, c); time.sleep(3); look(d, 'voice-3s-later', n, c); to('.say-go', 4, .6); d['say2-tap'] = M.tap(lab('Play: Chad on leaving')); time.sleep(5); look(d, 'voice-2', n, c.replace("document.querySelector('.say')", "document.querySelectorAll('.say')[4]"))
def t_speaking(d, n):
    d['tab-tap'] = M.tap(lab('On a football field')); time.sleep(1.5); look(d, 'room-2', n, "()=>[...document.querySelectorAll('.sp-tabs button')].map(b=>b.getAttribute('aria-pressed'))")
    to('.sp-film'); r = M.js("const r=document.querySelector('.sp-film').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]"); w = M.find("type == 'XCUIElementTypeWebView'"); o = M.call('GET', f'{M.S}/element/{w}/rect') if w else {'x': 0, 'y': 0}; d['webview'] = o
    if not M.tap("label CONTAINS 'telling a story' AND visible == 1"): M.tapxy(o['x'] + r[0], o['y'] + r[1])
    time.sleep(8); look(d, 'clip', n, "()=>{const b=document.querySelector('.sp-clip'),r=b.getBoundingClientRect();return{open:b.open,box:[r.left,r.top,r.right,r.bottom],frame:!!b.querySelector('iframe')}}")
    M.tap("label == 'Close' AND type == 'XCUIElementTypeButton'"); time.sleep(.8); look(d, 'clip-shut', n, "()=>document.querySelector('.sp-clip').open")
def t_watch(d, n):
    c = "()=>({cls:document.querySelector('.cine').className,clock:document.querySelector('.cv-clock').textContent,say:document.querySelector('.cv-say').textContent})"
    d['play-tap'] = M.tap(lab('Play Interview with Pastor')); time.sleep(9); look(d, 'video', n, c); time.sleep(3); look(d, 'video-3s-later', n, c)
    to('.cv-m button', 1); M.tap(lab('getting better today')); time.sleep(4); look(d, 'moment', n, c); to('.cv-row .cr', 2); M.tap(lab(M.js("return document.querySelectorAll('.cv-row .cr')[2].getAttribute('aria-label')").replace("'", "\\'"))); time.sleep(7); look(d, 'swapped', n, c); podcast(d, n)
def t_404(d, n): pass
def taps(p, tag):
    d = M.R['pages'].setdefault(p + '-taps', {}); n = f"{M.JOB['device']}-{p}-tap-"
    with M.Film(n + 'film'): M.opened(p); time.sleep(1.5); globals().get('t_' + p.replace('-', '_'), lambda d, n: menu(d, n))(d, n)
M.MODES['taps'] = taps

# ---- the opening, sideways, slow network, no drawing support ----
def stage(d, k, n): look(d, k, n, "()=>({mirror:document.documentElement.dataset.mirror||null,on:document.documentElement.className,cover:!!document.getElementById('mirror')})")
def intro(p, tag):
    d = M.R['pages'].setdefault('intro', {}); n = f"{M.JOB['device']}-intro-"; u = M.BASE + '?intro=1&cb=' + M.CB
    # frame counter in the page: how long each drawn frame took while it played
    count = "window.__f=[];let l=0;(function g(t){if(l)__f.push(Math.round(t-l));l=t;if(__f.length<900)requestAnimationFrame(g)})(performance.now())"
    M.go('about:blank'); time.sleep(1)
    with M.Film(n + 'plays'):
        M.go(u + 'a'); M.js(count)
        for i in range(14): M.shot(n + f'plays-{i:02d}'); time.sleep(.45)
        stage(d, 'end', n); d['frames'] = M.js('return __f'); M.swipe(.4); time.sleep(1); stage(d, 'after-swipe', n)
    M.go('about:blank'); time.sleep(1)
    with M.Film(n + 'skip'):
        M.go(u + 'b'); M.js('return 1'); r = M.tap("label CONTAINS 'Skip the opening'"); d['skip-tap'] = r; time.sleep(.25); M.shot(n + 'skip-1'); time.sleep(1); stage(d, 'skipped', n)
    M.go('about:blank'); time.sleep(1)
    with M.Film(n + 'swipe'): M.go(u + 'c'); M.js('return 1'); M.swipe(.4); time.sleep(1.2); stage(d, 'swiped', n)
    serve(); M.go('about:blank')
    with M.Film(n + 'no-webgl'):
        M.go('http://127.0.0.1:8123/?nogl=1&cb=' + M.CB); time.sleep(1.5); M.js(M.JS + ';__probe.start()'); stage(d, 'no-webgl', n)
        for i in range(9): M.swipe(.46); time.sleep(.9); M.shot(n + f'no-webgl-{i:02d}')
def still(p, tag):
    on = lambda v: subprocess.run(['xcrun', 'simctl', 'spawn', M.SIM['udid'], 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', v])
    on('true'); time.sleep(1); M.go('about:blank'); M.opened(p)
    d = M.R['pages'].setdefault(p + '-still', {}); d['on'] = M.js("return matchMedia('(prefers-reduced-motion:reduce)').matches")
    try: M.tour(p, 'still')
    finally: on('false')
def side(p, tag):
    M.ctx('nat'); M.call('POST', M.S + '/orientation', {'orientation': 'LANDSCAPE'}); time.sleep(1.5)
    try: M.tour(p, 'side')
    finally: M.ctx('nat'); M.call('POST', M.S + '/orientation', {'orientation': 'PORTRAIT'}); time.sleep(1)
def slow(p, tag):
    """A 4G phone: 9 Mbit down, 85 ms away. Only web traffic is slowed."""
    sh = lambda c: subprocess.run(c, shell=True, capture_output=True, text=True)
    sh('sudo dnctl pipe 1 config bw 9Mbit/s delay 42 && sudo dnctl pipe 2 config bw 9Mbit/s delay 42'); r = sh("printf 'dummynet in quick proto {tcp,udp} from any port 443 to any pipe 1\\ndummynet out quick proto {tcp,udp} from any to any port 443 pipe 2\\n' | sudo pfctl -f - ; sudo pfctl -E")
    d = M.R['pages'].setdefault(p + '-slow', {}); n = f"slow-{p}-"
    try:
        M.go('about:blank'); time.sleep(1)
        with M.Film(n + 'film'):
            th = threading.Thread(target=lambda: [(M.shot(n + f'{i:02d}'), time.sleep(.35)) for i in range(16)]); th.start(); t0 = time.time(); M.go(M.BASE + M.PATH[p].replace('?intro=0', '') + '?intro=0&slow=' + M.CB); d['load-s'] = round(time.time() - t0, 2); th.join()
        M.js(M.JS); d['audit'] = M.js('return __probe.audit()')
    finally: sh('sudo pfctl -d; sudo dnctl -q flush')
UP = None
def serve():
    global UP
    if UP: return
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(s, *a): pass
        def do_GET(s):
            try: r = urllib.request.urlopen(M.BASE.rstrip('/') + s.path.replace('nogl=1', 'intro=1')); b = r.read(); t = r.headers['content-type']
            except Exception: s.send_error(404); return
            if 'html' in t: b = b.replace(b'<head>', b'<head><script>HTMLCanvasElement.prototype.getContext=(g=>function(k,...a){return/webgl/.test(k)?null:g.call(this,k,...a)})(HTMLCanvasElement.prototype.getContext)</script>', 1)
            s.send_response(200); s.send_header('content-type', t); s.send_header('content-length', str(len(b))); s.end_headers(); s.wfile.write(b)
    UP = http.server.ThreadingHTTPServer(('127.0.0.1', 8123), H); threading.Thread(target=UP.serve_forever, daemon=True).start()
M.MODES.update(intro=intro, still=still, side=side, slow=slow)
