import json, sys, time, traceback
import phone as M
from phone import js, go, shot, swipe, tap, Film, sim, SIM
JOB = json.loads(sys.argv[1]); R = dict(job=JOB, sim=SIM, pages={}); D = JOB['name']; M.TRY[0] = bool(JOB.get('try')); M.COLD[0] = bool(JOB.get('cold')); M.FIX.update(json.load(open('try/fix.json')).get(JOB.get('fix', ''), {}))
PATH = dict(bk='draft-book-button/', map='draft-uniteus-map/', home='?intro=0', homenogl='?intro=0&nogl=1', book='book/', story='story/', speaking='speaking/', **{'level-up': 'level-up/'}, uniteus='uniteus/', watch='watch/', privacy='privacy/', terms='terms/', accessibility='accessibility/')
def note(d, k, n, code='()=>null'):
    shot(n + k); d[k] = js('const o=__probe.now();o.extra=(' + code + ')();return o'); print('  ', k, json.dumps(d[k]['extra']), 'zoom', d[k]['scale'], flush=True)
def again(path):
    try: go(path)
    except M.Silent as e: print('again:', e, flush=True); go(path)
def tour(p, d, n, q=''):
    again(PATH[p] + q); time.sleep(3); f = d['first'] = js('return __probe.now()'); shot(n + '00'); H = M.size()['height']; left = f['doc'] - f['ih']; per = H * .58; i = 0
    for rnd in range(4):
        for _ in range(min(36, int(left / per) + 1)): i += 1; swipe(.46); time.sleep(.8); shot(n + f'{i:02d}')
        s = d['end'] = js('return __probe.now()'); left = s['doc'] - s['ih'] - s['y']
        if left < 4 or i > 40: break
        per = max(80, s['y'] / i)
    for k in range(3): swipe(.4, False); time.sleep(.6)
    shot(n + 'up'); d['up'] = js('return __probe.now()'); d.update(js('return __probe.all()'))
def film(p, d, n):
    again(PATH[p]); time.sleep(3); f = js('return __probe.now()'); k = int((f['doc'] - f['ih']) / (M.size()['height'] * .42)) + 2
    with Film(n + 'scroll'):
        for i in range(min(k, 32)): swipe(.42, True, 600, 100)
    d.update(js('return __probe.all()'))
def ends(p, d, n):
    """First screen, middle with the bars tucked away, and the very end."""
    go(PATH[p]); time.sleep(3); note(d, 'first', n); swipe(.46); time.sleep(1); note(d, 'middle', n); js('scrollTo(0,1e6)'); time.sleep(1.5); note(d, 'end', n); print('   first paint', js('return performance.getEntriesByType("paint").map(e=>Math.round(e.startTime))'), flush=True)
def stage(d, k, n): note(d, k, n, "()=>({mirror:document.documentElement.dataset.mirror||null,on:document.documentElement.className,cover:!!document.getElementById('mirror'),late:__probe.gaps.slice(-14).map(g=>[g[0]-Math.round(performance.timeOrigin),g[1]]),warn:window.__warn||[],failed:performance.getEntriesByType('resource').filter(e=>e.responseStatus>=400||(e.responseEnd===0)).map(e=>e.name.split('/').pop())})")
def intro(p, d, n):
    for k, q in (('plays', 'intro=1&a'), ('skip', 'intro=1&b'), ('swipe', 'intro=1&c'), ('nogl', 'intro=1&nogl=1')):
        go('__blank'); time.sleep(.8)
        with Film(n + k):
            go('?' + q, None)
            if k == 'plays':
                for i in range(12): shot(n + f'plays-{i:02d}')
            elif k == 'skip': time.sleep(1.8); d['skip-tap'] = tap('.mi-skip', scroll=False)
            elif k == 'swipe': time.sleep(1.8); swipe(.4)
            time.sleep(2); stage(d, k + '-end', n); 
            if k in ('plays', 'nogl'): swipe(.4); time.sleep(1); stage(d, k + '-after-swipe', n)
        x = js('return __probe.all()'); d[k + '-log'] = {a: x[a] for a in ('log', 'gaps', 'errors')}
def mirrors(p, d, n):
    """The mirror opening over and over: the first with nothing saved, the rest the way someone coming back gets it."""
    for i in range(JOB.get('times', 6)):
        go('__blank'); time.sleep(.8)
        with Film(n + f'{i}'):
            go(f'?intro=1&n={i}', None); time.sleep(9)
            for _ in range(30):
                if js("return document.documentElement.dataset.mirror||''"): break
                time.sleep(.5)
            time.sleep(1.2)
        stage(d, f'{i}-end', n)
def again_tab(p, d, n):
    """One tab, the way a person does it: first visit, off to another page, back home, then a reload that asks for the opening again."""
    def ended():
        for _ in range(40):
            if js("return document.documentElement.dataset.mirror||''"): return
            time.sleep(.5)
    go('__blank'); time.sleep(.8)
    with Film(n + 'first'): go('?first', None); time.sleep(9); ended(); time.sleep(1.2)
    stage(d, 'first-end', n)
    def to(u):
        k = len(M.loads); js('const u=arguments[0];setTimeout(()=>{location.href=u},50)', u); e = time.time() + 30
        while len(M.loads) == k and time.time() < e: time.sleep(.05)
        M.cur[0] = M.loads[-1][1]
    to('/story/'); time.sleep(3)
    with Film(n + 'back'): to('/'); time.sleep(4)
    stage(d, 'back-home', n)
    for k in ('second', 'third'):
        with Film(n + k): to('/?intro=1&' + k); time.sleep(7); ended(); time.sleep(1.2)
        stage(d, k + '-end', n)
def walk(p, d, n):
    """First screen, one swipe, then every part of the page a screen at a time."""
    again(PATH[p]); time.sleep(3); shot(n + '00'); d['first'] = js('return __probe.now()'); swipe(.46); time.sleep(1.2); shot(n + '01'); i = 1; y = -10
    for _ in range(22):
        s = js('return __probe.now()')
        if s['y'] <= y + 2 or s['doc'] - s['ih'] - s['y'] < 4: break
        y = s['y']; i += 1; js('scrollTo({top:arguments[0],behavior:"instant"})', y + (s['ih'] - 70) * .92); time.sleep(1.3); shot(n + f'{i:02d}')
    d['end'] = js('return __probe.now()'); d.update(js('return __probe.all()'))
def arena(p, d, n):
    """The UniteUS lights on home, over and over, coming down to them the way a thumb would."""
    for i in range(JOB.get('times', 6)):
        again(PATH[p] + f'&n={i}'); time.sleep(2.5)
        at = js("return Math.round(document.querySelector('.uu').getBoundingClientRect().top+scrollY)")
        for y in (at - 1500, at - 700, at + 120, at + 420): js('scrollTo({top:arguments[0],behavior:"instant"})', y); time.sleep(1.1)
        note(d, f'{i}', n, "()=>{const b=document.querySelector('.uu canvas'),i=document.querySelector('.uu img');return{lit:!!document.querySelector('.uu .lit,.lit'),canvas:b&&b.className,photo:i&&[i.complete,i.naturalWidth]}}")
def still(p, d, n): tour(p, d, n); d['on'] = js("return matchMedia('(prefers-reduced-motion:reduce)').matches")
def slow(p, d, n):
    go('__blank'); time.sleep(.5); M.pace['on'] = True
    try:
        go(PATH[p].replace('?intro=0', '') + '?intro=0', None); [shot(n + f'{i:02d}') for i in range(7)]
        for _ in range(60):
            if js('return document.readyState', t=60) == 'complete': break
            time.sleep(.4)
        time.sleep(1); d.update(js('return __probe.all()'))
    finally: M.pace['on'] = False
def real(p, d, n):
    """The published address itself, no probe: just to see it open, and the YouTube videos after a press."""
    M.openurl('https://notcadenwhitt-stack.github.io/chad-prewett/draft-site/' + PATH[p] + ('&' if '?' in PATH[p] else '?') + 'c=' + str(int(time.time()))); time.sleep(9); shot(n + '0')
# ---- taps
def menu(d, n):
    d['menu-tap'] = tap('.menu', scroll=False); time.sleep(.6); note(d, 'menu-open', n, "()=>{const v=document.querySelector('.top nav'),r=v.getBoundingClientRect();return{open:v.classList.contains('open'),top:r.top,bottom:r.bottom,links:[...v.querySelectorAll('a')].map(a=>{const b=a.getBoundingClientRect();return[a.textContent,Math.round(b.top),Math.round(b.height)]})}}")
    swipe(.3); time.sleep(.6); note(d, 'menu-open-swiped', n); tap('.menu', scroll=False); time.sleep(.6); note(d, 'menu-shut', n, "()=>document.querySelector('.top nav').classList.contains('open')")
def podcast(d, n):
    c = "()=>({open:!document.querySelector('.dk-wrap').hidden,say:document.querySelector('.dk-say').textContent,clock:document.querySelector('.dk-clock b').textContent})"
    d['pod-tap'] = tap('.tr'); time.sleep(6); note(d, 'pod-playing', n, c); time.sleep(2); note(d, 'pod-2s-later', n, c); tap('.dk-x'); time.sleep(.8); note(d, 'pod-shut', n, "()=>document.querySelector('.dk-wrap').hidden")
def t_home(d, n):
    c = "()=>({open:document.querySelector('.top nav').classList.contains('open'),clicks:__probe.click.slice(-3).map(x=>x[1]),touch:__probe.touch.slice(-2).map(x=>[x[0],x[2],x[3]]),bar:__probe.now().bar})"
    for k, y in (('top', 0), ('bruce', 900), ('lights', 2900)):                 # the menu, from three places on the page
        js('scrollTo({top:arguments[0],behavior:"instant"})', y); time.sleep(2.5); note(d, f'at-{k}', n, c); tap('.menu', scroll=False); time.sleep(1); note(d, f'menu-{k}', n, c)
        if js("return document.querySelector('.top nav').classList.contains('open')"): tap('.menu', scroll=False); time.sleep(1); note(d, f'shut-{k}', n, c)
    swipe(.5); time.sleep(.7); tap('.menu', scroll=False); time.sleep(1); note(d, 'menu-right-after-a-swipe', n, c); js("if(document.querySelector('.top nav').classList.contains('open'))document.querySelector('.menu').click()"); time.sleep(1); podcast(d, n)
def t_book(d, n):
    """Day, time and details, the way a thumb does it. The form is never sent: the Send button is only looked at."""
    s = "()=>({at:document.querySelector('.bkp').dataset.at,title:document.querySelector('[data-title]').textContent,month:document.querySelector('[data-month]').textContent,day:document.querySelector('[data-day]').textContent,when:document.querySelector('[data-when]').textContent,talk:[...document.querySelectorAll('[data-talk]')].map(x=>x.hidden),days:[...document.querySelectorAll('.bk-days button')].slice(0,1).map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]}),slot:[...document.querySelectorAll('.bk-slots button')].slice(0,1).map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]}),wide:document.documentElement.scrollWidth})"
    see = "()=>{const r=document.activeElement.getBoundingClientRect(),v=visualViewport;return{focus:document.activeElement.id,top:Math.round(r.top-v.offsetTop),bottom:Math.round(r.bottom-v.offsetTop),room:Math.round(v.height),value:document.activeElement.value}}"
    note(d, 'day', n, s); d['month-tap'] = tap('[data-next]'); time.sleep(.6); note(d, 'next-month', n, s)
    d['day-tap'] = tap('.bk-days button', 7); time.sleep(1.2); note(d, 'time', n, s); d['24h'] = tap('[data-clock="24"]'); time.sleep(.5); note(d, 'time-24h', n, s); tap('[data-clock="12"]'); time.sleep(.5)
    d['back-tap'] = tap('[data-back]', scroll=False); time.sleep(1); note(d, 'back-to-day', n, s)
    d['talk-tap'] = tap('.bk-kind label', 1); time.sleep(.8); note(d, 'talk-day', n, s); tap('.bk-days button', 5); time.sleep(1.2); d['time-tap'] = tap('.bk-slots button', 1); time.sleep(1.4); note(d, 'form', n, s)
    for f in ('first', 'email', 'note'):
        js('document.activeElement.blur()'); time.sleep(1.2); d[f + '-tap'] = tap('#bk-' + f, 0, .4); time.sleep(1.6); note(d, 'keyboard-' + f, n, see)
        try: M.wda('POST', M.S[0] + '/wda/keys', {'value': list('Test')}); time.sleep(.5); note(d, 'typed-' + f, n, see)
        except RuntimeError as e: d['keys-error'] = str(e)
    js('document.activeElement.blur()'); time.sleep(.8)
    for k, q in (('form-middle', '#bk-talk'), ('form-end', '.bk-send')): js('document.querySelector(arguments[0]).scrollIntoView({block:"center"})', q); time.sleep(.5); note(d, k, n, s)
    js('history.back()'); time.sleep(1); note(d, 'swipe-back', n, s)
    tap('[data-back]'); time.sleep(1.2); note(d, 'day-again', n, s); d['write-tap'] = tap('[data-write-btn]'); time.sleep(1.6); note(d, 'message', n, s)
    for f in ('email', 'note'):
        js('document.activeElement.blur()'); time.sleep(1.2); d['m-' + f + '-tap'] = tap('#bk-' + f, 0, .4); time.sleep(1.6)
        try: M.wda('POST', M.S[0] + '/wda/keys', {'value': list('Test')}); time.sleep(.5); note(d, 'message-typed-' + f, n, see)
        except RuntimeError as e: d['keys-error'] = str(e)
    js('document.activeElement.blur()'); time.sleep(.8); js('document.querySelector(".bk-send").scrollIntoView({block:"center"})'); time.sleep(.8); note(d, 'message-end', n, "()=>({send:document.querySelector('.bk-send .btn').textContent,done:!document.querySelector('[data-done]').hidden,wide:document.documentElement.scrollWidth-innerWidth})")
    js('history.back()'); time.sleep(1); note(d, 'message-back', n, s); menu(d, n)
def t_story(d, n):
    for i in (0, 4):
        c = "()=>{const s=document.querySelectorAll('.say')[%d];return{live:s.className,t:s.clip&&s.clip.au&&s.clip.au.currentTime,clock:s.querySelector('.say-clock').textContent}}" % i
        d[f'say{i}-tap'] = tap('.say-go', i, .6); time.sleep(6); note(d, f'voice{i}', n, c); time.sleep(2); note(d, f'voice{i}-2s-later', n, c)
    tap('.say-go', 4, .6); time.sleep(.5); note(d, 'voice-paused', n, c)
def t_speaking(d, n):
    d['tab-tap'] = tap('.sp-tabs button', 1, scroll=False); time.sleep(1.5); note(d, 'room2', n, "()=>[...document.querySelectorAll('.sp-tabs button')].map(b=>b.getAttribute('aria-pressed'))")
    d['clip-tap'] = tap('.sp-film'); time.sleep(8); note(d, 'clip', n, "()=>{const b=document.querySelector('.sp-clip'),r=b.getBoundingClientRect(),x=b.querySelector('.sp-x').getBoundingClientRect();return{open:b.open,box:[r.left,r.top,r.right,r.bottom],close:[x.width,x.height],frame:!!b.querySelector('iframe')}}"); tap('.sp-x', scroll=False); time.sleep(.6); note(d, 'clip-shut', n, "()=>document.querySelector('.sp-clip').open")
def t_watch(d, n):
    c = "()=>({cls:document.querySelector('.cine').className,clock:document.querySelector('.cv-clock').textContent,say:document.querySelector('.cv-say').textContent})"
    d['play-tap'] = tap('.cv-go'); time.sleep(9); note(d, 'video', n, c); time.sleep(2); note(d, 'video-2s-later', n, c); d['moment-tap'] = tap('.cv-m button', 1); time.sleep(4); note(d, 'moment', n, c); d['row-tap'] = tap('.cv-row .cr', 2); time.sleep(7); note(d, 'swapped', n, c); podcast(d, n)
def taps(p, d, n): go(PATH[p]); time.sleep(3); globals().get('t_' + p, menu)(d, n); d.update(js('return __probe.all()'))
def opener(p, d, n):
    """A page's opening: a first visit, off to home, back again in the same tab, then a reload."""
    seen = "()=>({at:location.pathname,top:document.elementFromPoint(innerWidth/2,innerHeight/3)?.className,canvas:[...document.querySelectorAll('.j-mirror canvas')].map(c=>[c.className,c.width,c.height,getComputedStyle(c).opacity]),warn:window.__warn||[],errors:__probe.errors,still:matchMedia('(prefers-reduced-motion:reduce)').matches})"
    go('__blank'); time.sleep(.8)
    for k, u in (('first', PATH[p]), ('second', PATH[p]), ('reload', PATH[p])):
        if k == 'second': go('?intro=0'); time.sleep(2.5)
        with Film(n + k): go(u, None); time.sleep(10.5)
        note(d, k + '-end', n, seen)
    swipe(.4); time.sleep(1.2); note(d, 'after-swipe', n, seen)
def player(p, d, n):
    """The podcast player: nothing picked, picked, playing, paused, playing again, skip, switch to a Spotify one and back, close."""
    c = """()=>{const w=document.querySelector('.dk-wrap'),k=document.querySelector('.deck').getBoundingClientRect(),l=document.querySelector('.tracks').getBoundingClientRect(),t=document.querySelector('.top').getBoundingClientRect();return{open:!w.hidden,cls:document.querySelector('.deck').className,title:document.querySelector('.dk-t h3').textContent,say:document.querySelector('.dk-say').textContent,clock:document.querySelector('.dk-clock b').textContent,deck:[Math.round(k.top),Math.round(k.bottom)],list:[Math.round(l.top),Math.round(l.bottom)],menu:Math.round(t.bottom),room:innerHeight,wide:document.scrollingElement.scrollWidth-innerWidth,spot:!document.querySelector('.dk-spot').hidden,errors:__probe.errors.length}}"""
    go(PATH[p]); time.sleep(3); E = js("return JSON.parse(document.querySelector('.dk-data').textContent).map(e=>[e.title,!!e.audio])"); print('  ', E, flush=True)
    js("const r=document.querySelector('.tracks').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*.3,behavior:'instant'})"); time.sleep(1.5); note(d, 'none', n, c)
    a = next(i for i, e in enumerate(E) if e[1]); b = next((i for i, e in enumerate(E) if not e[1]), None); o = next((i for i, e in enumerate(E) if e[1] and i != a), None)
    with Film(n + 'pick'): d['pick-tap'] = tap('.tr', a); time.sleep(1.5); note(d, 'picked', n, c); time.sleep(4)
    time.sleep(3); note(d, 'playing', n, c); time.sleep(3); note(d, 'playing-3s-later', n, c)
    d['pause-tap'] = tap('.dk-play', scroll=False); time.sleep(1); note(d, 'paused', n, c); time.sleep(2.5); note(d, 'paused-still', n, c)
    d['again-tap'] = tap('.dk-play', scroll=False); time.sleep(3); note(d, 'playing-again', n, c); d['skip-tap'] = tap('[data-skip="30"]', scroll=False); time.sleep(3); note(d, 'skipped-30', n, c)
    if b is not None:
        with Film(n + 'switch'): d['spot-tap'] = tap('.tr', b, scroll=False); time.sleep(1.5); note(d, 'switched-spotify', n, c); time.sleep(6)
        note(d, 'spotify-later', n, c)
    if o is not None: d['back-tap'] = tap('.tr', o, .7); time.sleep(6); note(d, 'switched-file', n, c)
    d['close-tap'] = tap('.dk-x', scroll=False); time.sleep(1.5); note(d, 'closed', n, c); d.update(js('return __probe.all()'))
def menus(p, d, n):
    """The strip behind the clock and the menu: at the top, open, and after a swipe."""
    go(PATH[p]); time.sleep(3); note(d, 'top', n); menu(d, n); swipe(.46); swipe(.46); time.sleep(1); note(d, 'down', n); swipe(.3, False); time.sleep(1); d['menu-tap-down'] = tap('.menu', scroll=False); time.sleep(1); note(d, 'menu-down', n)
def spotonly(p, d, n):
    """A Spotify episode: one tap on the row, then, if it waits, one tap on Spotify's own play button."""
    c = "()=>{const f=document.querySelector('.dk-spot iframe');return{cls:document.querySelector('.deck').className,say:document.querySelector('.dk-say').textContent,clock:document.querySelector('.dk-clock b').textContent,frame:f?(r=>[r.left,r.top,r.width,r.height].map(Math.round))(f.getBoundingClientRect()):null}}"
    go(PATH[p]); time.sleep(3); b = js("return JSON.parse(document.querySelector('.dk-data').textContent).findIndex(e=>!e.audio)")
    with Film(n + 'spotify'): d['row-tap'] = tap('.tr', b); time.sleep(12)
    note(d, 'after-row', n, c); f = d['after-row']['extra']['frame']
    if f: M.press(f[0] + f[2] - 21 + M.OFF[0], f[1] + f[3] - 26 + M.OFF[1]); time.sleep(6); note(d, 'after-press', n, c); time.sleep(3); note(d, 'after-press-3s', n, c)
    d['x-tap'] = tap('.dk-x', scroll=False); time.sleep(1.5); note(d, 'closed', n, c); d.update(js('return __probe.all()'))
ST = "()=>{const s=document.querySelector('.um'),m=s.querySelector('.um-map').getBoundingClientRect(),o=s.querySelector('ol').getBoundingClientRect(),g=s.getBoundingClientRect(),k=s.querySelector('.um-card'),K=k.getBoundingClientRect(),P=k.querySelector('img[data-on]'),b=[...s.querySelectorAll('ol>li')],R=l=>{const q=document.createRange();q.selectNodeContents(l.querySelector('button')||l);const r=q.getClientRects()[0];return[r.left,r.right]};return{y:Math.round(scrollY),ih:innerHeight,iw:innerWidth,stage:[g.top,g.height].map(Math.round),map:[m.top,m.height,m.width].map(Math.round),list:[o.top,o.bottom].map(Math.round),card:[K.left,K.top,K.right,K.bottom].map(Math.round),label:k.querySelector('b').textContent,none:k.hasAttribute('data-none'),photo:P?[P.src.split('/').pop().split('?')[0],P.naturalWidth,P.naturalHeight]:null,imgs:k.querySelectorAll('img').length,num:s.querySelector('.um-num').textContent,word:s.querySelector('.um-word').textContent,lit:b.filter(x=>x.hasAttribute('data-lit')).length,pick:b.findIndex(x=>x.hasAttribute('data-on')),fs:getComputedStyle(b[0]).fontSize,ends:[Math.round(Math.min(...b.map(x=>R(x)[0]))),Math.round(Math.max(...b.map(x=>R(x)[1])))],n:b.length}}"
def cst(): return js('return (' + ST + ')()')
OFFJ = 'return [(arguments[0]-innerWidth)/2,arguments[1]-innerHeight]'
def edge():
    if JOB.get('side'): M.OFF[:] = js(OFFJ, M.size()['width'], M.size()['height'])
def cmap(p, d, n):
    """The college section with big names: comes on by itself once, with the thumb still free, then every name pressed."""
    go(PATH[p]); time.sleep(4); note(d, 'load', n, ST)
    js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*1.02,behavior:'instant'})"); time.sleep(3); note(d, 'before', n, ST)
    js("const s=document.querySelector('.um'),n=s.querySelector('.um-num'),L=window.__m=[],t0=performance.now();let l='';const f=()=>{const v=[Math.round(scrollY),n.textContent,s.querySelectorAll('[data-lit]').length,Math.round(s.querySelector('.um-map').getBoundingClientRect().top)],k=v.join();if(k!==l){l=k;L.push([Math.round(performance.now()-t0),...v])}requestAnimationFrame(f)};f();window.__g0=__probe.gaps.length")
    with Film(n + 'plays'):
        for _ in range(9):
            swipe(.2, ms=400, hold=250); time.sleep(.3)
            if cst()['lit'] > 0: break
        a = cst(); swipe(.14, ms=350); b = cst(); swipe(.14, up=False, ms=350); time.sleep(.3); c = cst(); d['free'] = [a, b, c]; time.sleep(7)
    d['plays'] = js('return __m'); d['playgaps'] = js('return __probe.gaps.slice(__g0).map(g=>g[1])'); note(d, 'lit', n, ST)
    js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-document.querySelector('.top').offsetHeight,behavior:'instant'})"); time.sleep(1); note(d, 'top', n, ST)
    js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().bottom-innerHeight,behavior:'instant'})"); time.sleep(1); note(d, 'bottom', n, ST)
    d['names'] = []
    for i in range(0, 32, JOB.get('every', 1)):
        js("const r=document.querySelectorAll('.um ol>li')[arguments[0]].getBoundingClientRect();if(r.top<100||r.bottom>innerHeight-70)scrollTo({top:scrollY+r.top-innerHeight*.45,behavior:'instant'})", i); time.sleep(.6); edge()
        k = tap('.um ol>li', i, scroll=False); time.sleep(.9); x = cst(); d['names'].append([i, js("return document.querySelectorAll('.um ol>li')[arguments[0]].textContent", i), x['pick'], [x['label'], x['photo'], x['none']], k['w'], k['h'], k['clear'], x['stage'][0]])
        if i in (0, 5, 15, 31): shot(n + 'name%02d' % i)
    print('   names wrong', [q for q in d['names'] if q[0] != q[2]], flush=True)
    d['lights'] = []; js("const s=document.querySelector('.um-map');scrollTo({top:scrollY+s.getBoundingClientRect().top-(innerHeight>500?150:70),behavior:'instant'})"); time.sleep(1.2); edge()
    for i in (0, 5, 12, 20, 29):
        q = js("return import(window.__core||(window.__core=URL.createObjectURL(new Blob([a[1]],{type:'text/javascript'})))).then(M=>{const r=document.querySelector('.um canvas').getBoundingClientRect(),F=M.frame(r.width,r.height,28),c=M.colleges[a[0]];return[r.left+F.x+c[2]*F.z,r.top+F.y+c[3]*F.z,c[0]]})", i)
        M.press(q[0] + M.OFF[0], q[1] + M.OFF[1]); time.sleep(.5); g = cst()['pick']; d['lights'].append([i, q, js("return document.querySelectorAll('.um ol>li')[arguments[0]].textContent", g) if g >= 0 else None]); shot(n + 'light%02d' % i)
    print('   lights', d['lights'], flush=True)
    # a finger sliding across the map moves the photo and not the page; one going up moves the page
    r = js("const r=document.querySelector('.um canvas').getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]"); mid = r[1] + (r[3] - r[1]) * .55; d['slide'] = [cst()]
    js("const s=document.querySelector('.um'),L=window.__s=[];let l='';const f=()=>{const v=[scrollY|0,s.querySelector('.um-card b').textContent],k=v.join();if(k!==l){l=k;L.push([Date.now()%1e6,...v])}requestAnimationFrame(f)};f()")
    with Film(n + 'slide'):
        M.drag(r[0] + (r[2] - r[0]) * .15 + M.OFF[0], mid + M.OFF[1], r[2] - 40 + M.OFF[0], mid + M.OFF[1] - 25, ms=3500, hold=600); time.sleep(1.2); d['slide'].append(cst()); shot(n + 'slid')
        M.drag(r[2] - 60 + M.OFF[0], mid + M.OFF[1], r[0] + 60 + M.OFF[0], mid + M.OFF[1] + 30, ms=3000, hold=600); time.sleep(1.2); d['slide'].append(cst())
        d['slid'] = js('return __s'); M.drag((r[0] + r[2]) / 2 + M.OFF[0], mid + M.OFF[1], (r[0] + r[2]) / 2 + 8 + M.OFF[0], mid - 160 + M.OFF[1], ms=500, hold=200); time.sleep(1.2); d['slide'].append(cst())
    print('   slide', d['slid'], [(q['y'], q['label']) for q in d['slide']], flush=True)
    js("scrollTo({top:0,behavior:'instant'})"); time.sleep(1.5); js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-80,behavior:'instant'})"); time.sleep(1); note(d, 'back', n, ST)
    if not JOB.get('side'):
        for k, o in (('turned', 'LANDSCAPE'), ('turned-back', 'PORTRAIT')):
            for w in range(3):
                try: M.wda('POST', M.S[0] + '/orientation', {'orientation': o}); break
                except Exception as e: print('turn', w, str(e)[:120], flush=True); time.sleep(4)
            time.sleep(3); js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-60,behavior:'instant'})"); time.sleep(1); note(d, k, n, ST)
    d.update(js('return __probe.all()'))
EV = "()=>{const s=document.querySelector('.um'),q=x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},P=s.querySelector('.um-pic img[data-on]'),b=[...s.querySelectorAll('ol>li')],X=s.querySelector('.um-shut');return{y:Math.round(scrollY),ih:innerHeight,iw:innerWidth,sec:q(s),map:q(s.querySelector('.um-map')),list:q(s.querySelector('ol')),show:q(s.querySelector('.um-show')),pic:q(s.querySelector('.um-pic')),shut:getComputedStyle(X).display==='none'?null:q(X),open:s.hasAttribute('data-open'),kept:s.hasAttribute('data-kept'),name:s.querySelector('.um-name').textContent,where:s.querySelector('.um-where').textContent,when:s.querySelector('.um-when').textContent,nameR:q(s.querySelector('.um-name')),nameSW:s.querySelector('.um-name').scrollWidth,photo:P?P.src.split('/').pop().split('?')[0]:null,none:s.querySelector('.um-pic').hasAttribute('data-none'),head:s.querySelector('.um-head').textContent,lit:b.filter(x=>x.hasAttribute('data-lit')).length,pick:b.findIndex(x=>x.hasAttribute('data-on')),fs:getComputedStyle(b[0]).fontSize,n:b.length,bar:document.querySelector('.top').getBoundingClientRect().bottom|0}}"
def ev(): return js('return (' + EV + ')()')
def evmap(p, d, n):
    """The events map: plays once, every name opens its photo and the X brings the names back, dots tap, a finger slides."""
    go(PATH[p]); time.sleep(4); js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*1.02,behavior:'instant'})"); time.sleep(3); note(d, 'before', n, EV)
    with Film(n + 'plays'):
        for _ in range(9):
            swipe(.2, ms=400, hold=250); time.sleep(.3)
            if ev()['lit'] > 0: break
        a = ev(); swipe(.14, ms=350); b = ev(); swipe(.14, up=False, ms=350); time.sleep(.3); c = ev(); d['free'] = [a, b, c]; time.sleep(6)
    js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-document.querySelector('.top').offsetHeight,behavior:'instant'})"); time.sleep(1); note(d, 'top', n, EV)
    d['names'] = []
    for i in range(0, ev()['n'], JOB.get('every', 1)):
        js("const r=document.querySelectorAll('.um ol>li')[arguments[0]].getBoundingClientRect();if(r.top<100||r.bottom>innerHeight-70)scrollTo({top:scrollY+r.top-innerHeight*.45,behavior:'instant'})", i); time.sleep(.5); edge()
        t = js("const l=document.querySelectorAll('.um ol>li')[arguments[0]];return[l.querySelector('button').firstChild.data,l.querySelector('small').textContent]", i); y0 = ev()['y']
        c0 = js('return __probe.click.length'); k = tap('.um ol>li button', i, scroll=False); time.sleep(1); x = ev()
        if not x['open']: x['clicks'] = js('return[__probe.click.slice(arguments[0]),__probe.touch.slice(-3)]', c0); shot(n + 'missed%02d' % i); k2 = tap('.um ol>li button', i, scroll=False); time.sleep(1); x['second'] = ev()['open']
        if i % 6 == 0: shot(n + 'name%02d' % i)
        edge(); z = tap('.um-shut', scroll=False) if x['shut'] else None; time.sleep(.5); w = ev(); d['names'].append([i, t, x, z, dict(open=w['open'], y=w['y'], y0=y0)])
        if w['open']: js("document.querySelector('.um-shut').click()")
    print('   wrong', [(q[1], q[2]['name'], q[2]['open'], q[4]) for q in d['names'] if q[1][0] != q[2]['name'] or not q[2]['open'] or q[4]['open']], flush=True)
    js("const s=document.querySelector('.um-map');scrollTo({top:scrollY+s.getBoundingClientRect().top-(innerHeight>500?150:70),behavior:'instant'})"); time.sleep(1.2); edge(); d['dots'] = []
    PT = "return import(window.__core||(window.__core=URL.createObjectURL(new Blob([a[1]],{type:'text/javascript'})))).then(M=>{const r=document.querySelector('.um-map canvas').getBoundingClientRect(),F=M.frame(r.width,r.height,28),c=M.events[a[0]];return[r.left+F.x+c[3]*F.z,r.top+F.y+c[4]*F.z,c[0]]})"
    for i in (0, 7, 14, 21, 28, 33):
        q = js(PT, i, open('campus-core.js').read()); M.press(q[0] + M.OFF[0], q[1] + M.OFF[1]); time.sleep(1); x = ev(); shot(n + 'dot%02d' % i); d['dots'].append([q[2], x['name'], x['open'], x['kept']])
    M.press(q[0] + M.OFF[0], q[1] + M.OFF[1]); time.sleep(.8); d['again'] = ev()['open']
    if d['again']: js("document.querySelector('.um-shut').click()")
    print('   dots', d['dots'], 'same dot again leaves it open:', d['again'], flush=True)
    r = js("const r=document.querySelector('.um-map canvas').getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]"); mid = r[1] + (r[3] - r[1]) * .55; d['slide'] = [ev()]
    js("const s=document.querySelector('.um'),L=window.__s=[];let l='';const f=()=>{const v=[scrollY|0,s.querySelector('.um-name').textContent,s.hasAttribute('data-open')],k=v.join();if(k!==l){l=k;L.push([Date.now()%1e6,...v])}requestAnimationFrame(f)};f()")
    with Film(n + 'slide'):
        M.drag(r[0] + (r[2] - r[0]) * .15 + M.OFF[0], mid + M.OFF[1], r[2] - 40 + M.OFF[0], mid + M.OFF[1] - 25, ms=3500, hold=600); time.sleep(1.2); d['slide'].append(ev()); shot(n + 'slid')
        M.drag(r[2] - 60 + M.OFF[0], mid + M.OFF[1], r[0] + 60 + M.OFF[0], mid + M.OFF[1] + 30, ms=3000, hold=600); time.sleep(1.2); d['slide'].append(ev())
        d['slid'] = js('return __s'); M.drag((r[0] + r[2]) / 2 + M.OFF[0], mid + M.OFF[1], (r[0] + r[2]) / 2 + 8 + M.OFF[0], mid - 160 + M.OFF[1], ms=500, hold=200); time.sleep(1.2); d['slide'].append(ev())
    print('   slide', d['slid'], [(q['y'], q['name'], q['open'], q['kept']) for q in d['slide']], flush=True)
    if not JOB.get('side'):
        for k, o in (('turned', 'LANDSCAPE'), ('turned-back', 'PORTRAIT')):
            for w in range(3):
                try: M.wda('POST', M.S[0] + '/orientation', {'orientation': o}); break
                except Exception as e: print('turn', w, str(e)[:120], flush=True); time.sleep(4)
            time.sleep(3); js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-60,behavior:'instant'})"); time.sleep(1); note(d, k, n, EV)
    d.update(js('return __probe.all()'))
def evin(p, d, n):
    """The events map arriving: scrolled into view with ordinary swipes, then a reload with it already on the screen."""
    go(PATH[p]); time.sleep(3); js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*1.15,behavior:'instant'})"); time.sleep(1.5)
    with Film(n + 'in'):
        for _ in range(5): swipe(.3, ms=380, hold=200); time.sleep(1)
    shot(n + 'in-end'); js("const s=document.querySelector('.um');scrollTo({top:scrollY+s.getBoundingClientRect().top-64,behavior:'instant'})"); time.sleep(1.5); d['at'] = ev()
    with Film(n + 'reload'): js('setTimeout(()=>location.reload(),300)'); time.sleep(8)
    shot(n + 'reload-end'); d['after'] = ev(); print('   in', d['at']['y'], d['after']['y'], flush=True)
INV = "return[...document.images].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>30&&r.height>30&&r.bottom>60&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&c.visibility!=='hidden'&&!e.closest('[hidden]')}).map(e=>[(e.currentSrc||e.src).split('/').slice(-1)[0].split('?')[0],e.complete&&e.naturalWidth>0,Math.round(e.getBoundingClientRect().top)])"
def fling():
    r = M.size(); x = r['width'] * .62; M.drag(x, r['height'] * .78, x, r['height'] * .1, 110, 0)
def blank(p, d, n):
    """Are the photos there when you get to them? Ordinary swipes, then hard flings, looking the moment the finger lifts."""
    d['slow'] = []; d['fast'] = []
    for k, f, ms, w in (('slow', .5, 420, .25), ('fast', .8, 110, .12)):
        go(PATH[p]); time.sleep(1.2); y = -9
        for i in range(26):
            (swipe(f, ms=ms) if k == 'slow' else fling()); time.sleep(w); a = js(INV); time.sleep(.9); b = js(INV); s = js('return __probe.now()')
            if [x for x in a if not x[1]] or [x for x in b if not x[1]]: d[k].append([i, s['y'], [x for x in a if not x[1]], [x for x in b if not x[1]]]); shot(n + f'{k}-late-{i:02d}')
            if s['y'] <= y + 2 or s['doc'] - s['ih'] - s['y'] < 4: break
            y = s['y']
        d[k + '-reached'] = [i, s['y'], s['doc'] - s['ih']]; print('  ', k, i, d[k + '-reached'], 'swipes, photos not there on arrival:', d[k], flush=True)
    d.update(js('return __probe.all()'))
def hero(p, d, n):
    """Home without the mirror: how the first screen comes in."""
    for k in ('one', 'two'):
        go('__blank'); time.sleep(1)
        with Film(n + k): go('?intro=0&h=' + k, None); time.sleep(4)
        d[k] = js("const c=document.querySelector('.h2-crowd canvas');return{canvas:c?c.className:null,warn:__warn,paint:performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)]),cls:document.documentElement.className}"); shot(n + k + '-end')
    print('   hero', d['one'], d['two'], flush=True); d.update(js('return __probe.all()'))
def dark(p, d, n):
    """Why the crowd goes dark after the mirror: as built, without the mirror's lose-context, and with an early first draw."""
    for k, how in (('d', 'skip'), ('n', 'skip'), ('e', 'skip'), ('en', 'skip'), ('d2', 'play'), ('n2', 'play')):
        go('__blank'); time.sleep(.8)
        with Film(n + k):
            go('?intro=1&dk=' + k, None)
            if how == 'skip': time.sleep(1.8); tap('.mi-skip', scroll=False); time.sleep(4)
            else: time.sleep(14)
        shot(n + k + '-end'); d[k] = js('return [document.documentElement.dataset.mirror||null, window.__dk.slice(0,60)]'); print('   dark', k, json.dumps(d[k]), flush=True)
def opening(p, d, n):
    """Home's new opening: by itself, cut short with a swipe, and out of the mirror. All on film."""
    st = "()=>({mirror:document.documentElement.dataset.mirror||null,on:document.documentElement.className,hero:document.querySelector('.hero2').className,canvas:(document.querySelector('.h2-crowd canvas')||{}).className,warn:window.__warn||[]})"
    for k, q, w in (('alone', 'intro=0', 5), ('again', 'intro=0&n=2', 5), ('swiped', 'intro=0&n=3', 0), ('mirror', 'intro=1', 14)):
        go('__blank'); time.sleep(.8)
        with Film(n + k):
            go('?' + q, None)
            if not w:
                for _ in range(60):
                    try:
                        if js("return !!document.querySelector('.hero2')&&performance.now()>700", 3): break
                    except Exception: pass
                    time.sleep(.05)
                swipe(.35, ms=200)
            time.sleep(w or 4)
        note(d, k + '-end', n, st)
    d.update(js('return __probe.all()'))
def cutshort(p, d, n):
    """The opening held on its first picture, then a finger scrolls: it should finish at once and never hold the page."""
    for k, q in (('held', 'intro=0&open=0'), ('half', 'intro=0&open=0.5')):
        go('__blank'); time.sleep(.8); go('?' + q); time.sleep(3); shot(n + k + '-before'); d[k + '-was'] = js("return document.documentElement.className+' '+document.querySelector('.hero2').className")
        with Film(n + k): swipe(.22, ms=300, hold=150); time.sleep(2.5)
        note(d, k + '-after', n, "()=>({on:document.documentElement.className,hero:document.querySelector('.hero2').className,canvas:(document.querySelector('.h2-crowd canvas')||{}).className,moving:document.getAnimations().length})"); swipe(.3, False); time.sleep(1.5); shot(n + k + '-top')
def backbtn(p, d, n):
    """Book's one Back button: from down on Speaking, by the menu, then by the button at the page's end after a day and a time. Nothing is ever sent."""
    where = lambda: js("return{at:location.pathname,y:Math.round(scrollY),len:history.length,step:(document.querySelector('.bkp')||{dataset:{}}).dataset.at||null}")
    top = lambda q: js("const r=document.querySelector(arguments[0]).getBoundingClientRect();return Math.round(r.top)", q)
    d['trip'] = []
    for k in ('menu', 'page-end'):
        go(PATH['speaking']); time.sleep(3)
        for _ in range(3): swipe(.5); time.sleep(.5)
        time.sleep(1); i = 0
        if k == 'menu':
            while top('.menu') < 5 and i < 9: swipe(.22, False, 400, 150); time.sleep(.9); i += 1
            a = where(); shot(n + k + '-0-speaking'); tap('.menu', scroll=False); time.sleep(1.5); shot(n + k + '-1-open'); q = '#nav .ball'
        else:
            js("document.querySelector('footer .btn,footer a[href*=book]').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(1.2); a = where(); shot(n + k + '-0-speaking'); q = 'footer .btn,footer a[href*=book]'
        tap(q, scroll=False); time.sleep(3); b = where(); shot(n + k + '-2-book'); st = []
        if k != 'menu' and b['step']:
            tap('.bk-days button', 7); time.sleep(1.3); st.append(where()); shot(n + k + '-3-time'); tap('.bk-slots button', 1); time.sleep(1.5); st.append(where()); shot(n + k + '-4-form')
            js("scrollTo({top:0,behavior:'instant'})"); time.sleep(.6)
        t = tap('header.out a', scroll=False) if b['step'] else None; time.sleep(2.5); c = where(); c['kept'] = js('return __probe.kept||0'); shot(n + k + '-5-back'); swipe(.4); time.sleep(1); c['y after a swipe'] = where()['y']
        d['trip'].append([k, i, a, b, st, t, c]); print('  ', d['trip'][-1], flush=True)
    go(PATH['book']); time.sleep(3); tap('header.out a', scroll=False); time.sleep(2.5); d['landed-on-book'] = where(); shot(n + 'landed-back'); print('   landed on Book, then Back:', d['landed-on-book'], flush=True)
def homeback(p, d, n):
    """The live way through: mirror, opening, menu, Book Chad, Back. Does home come back ready, without the mirror again?"""
    if p != 'home': return
    where = lambda: js("return{at:location.pathname,q:location.search,y:Math.round(scrollY),cls:document.documentElement.className,mirror:!!document.querySelector('.intro:not([hidden])')}")
    d['trip'] = []
    go('?intro=1'); time.sleep(14); d['trip'].append(where()); shot(n + '0-home-after')
    tap('.menu', scroll=False); time.sleep(1.5); shot(n + '1-menu'); tap('#nav .ball', scroll=False); time.sleep(3); d['trip'].append(where()); shot(n + '2-book')
    d['tap'] = tap('header.out a', scroll=False)
    for i in range(5): time.sleep(.8); d['trip'].append(where()); shot(n + f'3-back-{i}')
    swipe(.5); time.sleep(1.2); d['trip'].append(where()); shot(n + '4-scrolled'); [print('  ', x, flush=True) for x in d['trip']]
def ending(p, d, n):
    """The page's end: the crowd before and after its light comes on, twice."""
    c = "()=>({canvas:[...document.querySelectorAll('footer.end canvas')].map(c=>[c.className,c.width,c.height]),y:scrollY})"
    for k in ('a', 'b'):
        go(PATH[p] or '?intro=0&e=' + k); time.sleep(3); js("scrollTo({top:document.scrollingElement.scrollHeight-innerHeight*2.4,behavior:'instant'})"); time.sleep(1.5)
        with Film(n + k):
            for _ in range(4): swipe(.5); time.sleep(.35)
            shot(n + k + '-0'); time.sleep(5)
        note(d, k + '-lit', n, c)
def stuck(p, d, n):
    """After Back from Book: does the page scroll under a finger again? By the menu, and by a button on the page itself."""
    see = lambda: js("const e=document.documentElement;return{y:Math.round(scrollY),max:e.scrollHeight-innerHeight,cls:e.className,of:getComputedStyle(e).overflow+' '+getComputedStyle(document.body).overflow,nav:document.querySelector('.top nav').className,touch:__probe.touch.length,kept:__probe.kept||0}")
    for k in ('menu', 'page', 'top'):
        go(PATH[p] if p != 'home' else '?intro=0&s=' + k); time.sleep(4); r = []
        if k == 'page': js("document.querySelector('footer.end .btn').scrollIntoView({block:'end',behavior:'instant'})"); time.sleep(1.2); js("scrollBy({top:-60,behavior:'instant'})"); time.sleep(1); q = 'footer.end .btn'
        else:
            if k == 'menu':
                for _ in range(2): swipe(.5); time.sleep(.5)
                i = 0
                while js("return document.querySelector('.menu').getBoundingClientRect().top") < 5 and i < 9: swipe(.22, False, 400, 150); time.sleep(.9); i += 1
            tap('.menu', scroll=False); time.sleep(1.2); q = '#nav .ball'
        r.append(['before', see()]); tap(q, scroll=False); time.sleep(3); tap('header.out a', scroll=False); time.sleep(2.5)
        with Film(n + k):
            r.append(['back', see()])
            for i, up in enumerate((False, True, True, False)): swipe(.3, up); time.sleep(1.2); r.append(['down' if up else 'up', see()])
        shot(n + k + '-after'); tap('.menu', scroll=False); time.sleep(1); r.append(['menu tap', see()]); d[k] = r; [print('  ', k, x, flush=True) for x in r]
def rawback(p, d, n):
    """The live site itself, none of my test code in the page: open, press through to Book, come back, swipe. On film."""
    L = 'https://notcadenwhitt-stack.github.io/chad-prewett/'; W, H = M.size()['width'], M.size()['height']; d['steps'] = []
    for k, how in (('a', 'page'), ('b', 'safari'), ('c', 'page'), ('d', 'wait')):
        M.openurl(L + 'speaking/?r=' + k); time.sleep(7)
        with Film(n + k):
            t = time.time(); say = lambda x: d['steps'].append([k, x, round(time.time() - t, 1)])
            M.press(W * .5, H * .83); say('pick a date'); time.sleep(3.5)
            if how == 'safari': M.press(W * .137, H * .934)
            else: M.press(W * .15, H * .101)
            say('back'); time.sleep(9 if how == 'wait' else 2)
            for i in range(4): swipe(.4); say('swipe'); time.sleep(1.2)
            swipe(.4, False); say('swipe down'); time.sleep(1.5)
        shot(n + k + '-end')
    print(d['steps'], flush=True)
def held(p, d, n):
    """How long the page is held at each swipe down home, three times over. JOB nolight: UniteUS's light can't start."""
    if p != 'home': go(PATH[p]); time.sleep(6); return
    d['runs'] = []
    for k in range(3):
        go('?intro=0&h=%d' % k, t=150); time.sleep(5); r = []
        if JOB.get('nolight'): js("const c=document.querySelector('.uu canvas');if(c)c.getContext=()=>null;return !!c", t=150)
        for i in range(9):
            swipe(.46); t = time.time(); y = js("return[Math.round(scrollY),(__probe.gaps||[]).splice(0).map(g=>g[1])]", t=150); r.append([y[0], round(time.time() - t, 1), max(y[1] or [0])])
            time.sleep(.8)
        d['runs'].append(r); print('  held', k, r, flush=True)
def bookfirst(p, d, n):
    """Book's first moment: is the calendar there with the page? Opened alone, then pressed through to from Speaking. On film."""
    c = "()=>({title:(document.querySelector('[data-title]')||{}).textContent,month:(document.querySelector('[data-month]')||{}).textContent,days:document.querySelectorAll('.bk-days button').length,on:document.querySelectorAll('.bk-days button:not([disabled])').length})"
    for k in ('alone', 'again'):
        go('__blank'); time.sleep(1)
        with Film(n + k): go(PATH['book'], None); time.sleep(4)
        note(d, k, n, c)
    go(PATH['speaking']); time.sleep(4)
    with Film(n + 'pressed'): tap('main a.btn[href*="book/"]', scroll=False); time.sleep(5)
    note(d, 'pressed', n, c)
def ball(p, d, n):
    """The basketball Book Chad button in the phone menu, on a green, a grey and a UniteUS page; then pressed."""
    d['each'] = []
    for q in ('home', 'level-up', 'uniteus'):
        go(PATH[q]); time.sleep(3)
        with Film(n + q):
            tap('.menu', scroll=False)
            for k in range(3): shot(n + q + '-%d' % k)
            time.sleep(1.5)
        shot(n + q + '-rest'); x = js("const b=document.querySelector('#nav .ball'),r=b.getBoundingClientRect(),t=document.createRange();t.selectNodeContents(b.querySelector('span'));const w=t.getClientRects();return{box:[r.left,r.top,r.right,r.bottom].map(Math.round),lines:w.length,ih:innerHeight,cls:b.className}")
        x['tap'] = tap('#nav .ball', scroll=False); time.sleep(2.5); shot(n + q + '-pressed')
        try: x['at'] = js('return location.pathname')
        except Exception as e: x['at'] = str(e)
        d['each'].append([q, x]); print('  ', q, x, flush=True)
def clip(p, d, n): go(PATH['story']); time.sleep(3); t_story(d, n); d.update(js('return __probe.all()'))
def book3(p, d, n):
    """The three Book Chad buttons: each menu opened with a finger, filmed, then the button pressed."""
    go(PATH[p]); time.sleep(3); shot(n + 'top'); c = js("return document.querySelectorAll('button.menu').length"); d['menus'] = c; d['each'] = []
    for i in range(c):
        js("const r=document.querySelectorAll('button.menu')[arguments[0]].getBoundingClientRect();scrollTo({top:scrollY+r.top-90,behavior:'instant'})", i); time.sleep(.8)
        with Film(n + 'm%d' % i):
            a = tap('button.menu', i, scroll=False)
            for k in range(3): shot(n + 'm%d-%d' % (i, k))
            time.sleep(1.4)
        shot(n + 'm%d-rest' % i); x = js("const m=document.querySelectorAll('button.menu')[arguments[0]],b=document.getElementById(m.getAttribute('aria-controls')).querySelector('.bk'),r=b.getBoundingClientRect();return{cls:b.className,box:[r.left,r.top,r.right,r.bottom].map(Math.round),ih:innerHeight,exp:m.getAttribute('aria-expanded'),index:[...document.querySelectorAll('.bk')].indexOf(b),hash:location.hash}", i)
        y = tap('.bk', x['index'], scroll=False); time.sleep(.6); x['press'] = y; x['after'] = js("return[location.hash,__probe.click.slice(-1)]"); d['each'].append(x); print('  ', x, flush=True)
        if js("return document.querySelectorAll('button.menu')[arguments[0]].getAttribute('aria-expanded')", i) == 'true': tap('button.menu', i, scroll=False); time.sleep(.5)
    d.update(js('return __probe.all()'))
def sect(p, d, n):
    """Level Up's one-line section: into view, a thumb-length at a time."""
    go(PATH[p]); time.sleep(3); js("const x=document.querySelector('.lu-what');scrollTo({top:scrollY+x.getBoundingClientRect().top-innerHeight*.95,behavior:'instant'})"); time.sleep(1)
    for i in range(6):
        note(d, 's%d' % i, n, "()=>{const x=document.querySelector('.lu-what'),r=x.getBoundingClientRect(),R=e=>{const q=document.createRange();q.selectNodeContents(e);return[...q.getClientRects()].map(a=>[a.left,a.right,a.height].map(Math.round))};return{top:Math.round(r.top),h:Math.round(r.height),h2:R(x.querySelector('h2')),lead:R(x.querySelector('.lu-lead')),fs:[...x.querySelectorAll('h2,.lu-lead')].map(e=>getComputedStyle(e).fontSize)}}"); swipe(.26, ms=420, hold=250); time.sleep(1.2)
    d.update(js('return __probe.all()'))
def livestory(p, d, n):
    """The published His story, small swipes down to the counting number."""
    M.openurl('https://notcadenwhitt-stack.github.io/chad-prewett/story/?v=21'); time.sleep(10)
    for i in range(16): shot(n + '%02d' % i); swipe(.2, ms=420, hold=250); time.sleep(1.6)
def mapshot(p, d, n):
    go('draft-uniteus-map/'); time.sleep(3); js("const x=document.querySelector('.um-stage');scrollTo({top:scrollY+x.getBoundingClientRect().bottom-innerHeight+4,behavior:'instant'})"); time.sleep(8)
    note(d, 'list', n, "()=>[...document.querySelectorAll('.um ol button')].map(b=>{const q=document.createRange();q.selectNodeContents(b.firstChild);const r=q.getBoundingClientRect();return[b.firstChild.data.trim(),Math.round(r.left),Math.round(r.right)]})")
def count(p, d, n):
    """His story's number that counts up: many small swipes past it, reading it after each one."""
    c = "()=>{const x=document.querySelector('.j-goal .j-num'),r=x.getBoundingClientRect();return{y:Math.round(scrollY),ih:innerHeight,top:Math.round(r.top),n:x.lastElementChild.textContent}}"
    go(PATH[p]); time.sleep(4); js("const x=document.querySelector('.j-goal');scrollTo({top:scrollY+x.getBoundingClientRect().top-innerHeight*1.15,behavior:'instant'})"); time.sleep(1.5); L = d['steps'] = []
    for i in range(12):
        L.append(js('return (' + c + ')()')); shot(n + '%02d' % i); swipe(.17, ms=420, hold=250); time.sleep(2)
    print(L, flush=True)
def live(p, d, n):
    """The published address itself, as anyone gets it: filmed from the tap."""
    L = 'https://notcadenwhitt-stack.github.io/chad-prewett/'
    for k, u in (('first', L), ('intro', L + '?intro=1'), ('again', L + '?intro=1&n=2')):
        with Film(n + k): M.openurl(u); time.sleep(15)
        shot(n + k + '-end')
    for q in ('level-up/', 'uniteus/', 'speaking/', 'story/', 'watch/', 'book/'): M.openurl(L + q); time.sleep(6); shot(n + q.strip('/'))
LIVE = 'https://notcadenwhitt-stack.github.io/chad-prewett/'
def same(d):
    """Is the published site the very files this run also serves from its own copy?"""
    import subprocess
    d['same'] = []
    for q in ('', 'story/', 'speaking/', 'level-up/', 'uniteus/', 'watch/', 'book/', 'css/site.css', 'css/home.css', 'css/book.css', 'js/site.js', 'js/home.js', 'draft-colors-navy/', 'draft-colors-navy/story/'):
        b = subprocess.run(['curl', '-fsS', LIVE + q + '?c=%d' % time.time()], capture_output=True).stdout; f = M.SITE + '/' + q + ('index.html' if not q or q.endswith('/') else ''); d['same'].append([q, len(b), b == open(f, 'rb').read()])
    print('   published = this copy:', d['same'], flush=True)
def cold(p, d, n):
    """The published Book, opened by a Safari that has just started, four times. On film."""
    same(d)
    for k in range(4):
        sim('terminate', SIM['udid'], 'com.apple.mobilesafari'); time.sleep(1.5)
        with Film(n + str(k)): M.openurl(LIVE + 'book/?f=%d' % k); time.sleep(8)
        shot(n + '%d-end' % k)
def mainhome(p, d, n):
    """The published home: the opening on film, twice, then a thumb all the way to the end."""
    for k in ('a', 'b'):
        with Film(n + 'opening-' + k): M.openurl(LIVE + '?intro=1&n=' + k); time.sleep(16)
        shot(n + 'opening-%s-end' % k)
    for i in range(24): shot(n + '%02d' % i); swipe(.46); time.sleep(1.1)
    shot(n + 'end')
def mainpages(p, d, n):
    """Every published page from top to end, a thumb at a time; then the old navy address, and Safari's back from there."""
    for q, k in (('story/', 12), ('speaking/', 9), ('level-up/', 9), ('uniteus/', 9), ('watch/', 8), ('book/', 3), ('privacy/', 4), ('terms/', 4), ('accessibility/', 3), ('nothing-here/', 2)):
        M.openurl(LIVE + q + '?m=1'); time.sleep(7)
        for i in range(k): shot(n + q.strip('/') + '-%02d' % i); swipe(.46); time.sleep(1)
        shot(n + q.strip('/') + '-end')
    M.openurl(LIVE + 'privacy/?before=1'); time.sleep(4)
    for q in ('', 'story/', 'book/'): M.openurl(LIVE + 'draft-colors-navy/' + q + '?old=1'); time.sleep(6 if q else 12); shot(n + 'old-' + (q.strip('/') or 'home'))
VID = "()=>{const v=document.querySelector('.lu-film video'),b=document.querySelector('.lu-pause'),r=b.getBoundingClientRect();return{paused:v.paused,t:+v.currentTime.toFixed(2),src:v.currentSrc.split('/').pop(),size:[v.videoWidth,v.videoHeight],err:v.error&&v.error.code,muted:v.muted,cls:v.closest('.lu-film').className,label:b.getAttribute('aria-label'),btn:[r.left,r.top,r.right,r.bottom].map(Math.round),seen:getComputedStyle(v).opacity}}"
DLG = "()=>{const n=document.querySelector('.sp-clip'),f=n.querySelector('iframe'),q=x=>{if(!x)return null;const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)};return{open:n.open,name:n.querySelector('p').textContent,cls:n.className,box:q(n),frame:q(f),x:q(n.querySelector('.sp-x')),link:n.querySelector('.link').textContent,linkR:q(n.querySelector('.link')),y:Math.round(scrollY),vw:innerWidth,vh:innerHeight,html:document.documentElement.className}}"
CLIPS = (('reel', 'Watch%20Chad%20on%20stage'), ('walk', 'Watch%20him%20tell%20it'), ('year', 'Watch%20him%20explain%20it'))
def lup(p, d, n):
    """The longer Level Up page: the film by itself and its pause button, each clip open and shut, the 37x line, the date at the end."""
    P = PATH['level-up']; again(P); time.sleep(3); v = lambda: js('return (' + VID + ')()'); d['film'] = [['on load', v()]]
    js("const r=document.querySelector('.lu-film').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*.9,behavior:'instant'})"); time.sleep(1)
    with Film(n + 'film'):
        for i in range(2): swipe(.42, ms=400, hold=200); time.sleep(1.2)
        js("document.querySelector('.lu-film').scrollIntoView({block:'end',behavior:'instant'})"); time.sleep(2.5); d['film'].append(['in view', v()]); shot(n + 'film-0'); time.sleep(2); d['film'].append(['2 s later', v()]); shot(n + 'film-1')
        for k in ('paused', 'again'): t = tap('.lu-pause', scroll=False); time.sleep(1.2); d['film'].append([k, v(), t]); time.sleep(1.5); d['film'].append([k + ' 1.5 s later', v()]); shot(n + 'film-' + k)
    js("scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'})"); time.sleep(2); d['film'].append(['far below', v()])
    [print('  ', x, flush=True) for x in d['film']]
    d['clips'] = []
    for i, (k, _) in enumerate(CLIPS):
        a = js("const e=document.querySelectorAll('[data-clip],[data-reel]')[arguments[0]],r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.5,behavior:'instant'});return e.textContent.trim()", i); time.sleep(1.5); shot(n + k + '-0-before'); y = js('return Math.round(scrollY)'); t = tap('[data-clip],[data-reel]', i, scroll=False); time.sleep(9); o = js('return (' + DLG + ')()'); shot(n + k + '-1-open')
        f = o['frame']
        if f: M.press((f[0] + f[2]) / 2 + M.OFF[0], (f[1] + f[3]) / 2 + M.OFF[1]); time.sleep(6); shot(n + k + '-2-pressed')
        x = tap('.sp-x', scroll=False); time.sleep(1.2); c = js('return (' + DLG + ')()'); shot(n + k + '-3-shut'); d['clips'].append([k, a, y, t, o, x, c]); print('  ', d['clips'][-1], flush=True)
    js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight,behavior:'instant'})"); time.sleep(1.2); d['chart'] = []
    with Film(n + 'chart'):
        for i in range(16):
            z = js("const s=document.querySelector('.lu-year'),q=x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)};return{y:Math.round(scrollY),n:s.querySelector('.lu-n').textContent,day:s.querySelector('.lu-now').textContent,chart:q(s.querySelector('.lu-chart')),dot:q(s.querySelector('.lu-dot')),x:q(s.querySelector('.lu-n')),sec:q(s),vw:innerWidth}"); d['chart'].append(z); shot(n + 'chart-%02d' % i)
            if z['sec'][3] < 200: break
            swipe(.24, ms=420, hold=250); time.sleep(.9)
    print('   chart', [(z['y'], z['n'], z['day'], z['chart'][1]) for z in d['chart']], flush=True)
    js("document.querySelector('.lu-next').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(1.5)
    note(d, 'date', n, "()=>{const s=document.querySelector('.lu-next');return[...s.querySelectorAll('h2,p,a')].map(e=>{const q=document.createRange();q.selectNodeContents(e);const r=[...q.getClientRects()];return[e.textContent.slice(0,30),Math.round(Math.min(...r.map(a=>a.left))),Math.round(Math.max(...r.map(a=>a.right))),innerWidth]})}")
    d['past'] = js("const w=document.documentElement.clientWidth,o=[];document.querySelectorAll('main *').forEach(e=>{if(e.closest('svg,dialog'))return;for(const c of e.childNodes)if(c.nodeType===3&&c.data.trim()){const q=document.createRange();q.selectNodeContents(c);for(const r of q.getClientRects())if(r.right>w+.5||r.left<-.5)o.push([c.data.trim().slice(0,40),Math.round(r.left),Math.round(r.right)])}});return{w,sw:document.scrollingElement.scrollWidth,o}"); print('   past the edge', d['past'], flush=True)
    js('scrollTo({left:200,top:scrollY,behavior:"instant"})'); d['sideways'] = js('return scrollX')
def luplive(p, d, n):
    """The published draft itself: the film by itself, its pause button, and each clip, found by its words."""
    P = 'draft-level-up/level-up/'; w, h = M.size()['width'], M.size()['height']
    import subprocess
    for q in ('level-up/', 'css/level-up.css', 'js/level-up.js', 'img/lu-knoxville-phone.mp4'):
        b = subprocess.run(['curl', '-fsS', LIVE + 'draft-level-up/' + q + '?c=%d' % time.time()], capture_output=True).stdout; d.setdefault('same', []).append([q, len(b), b == open(M.SITE + '/' + q + ('index.html' if q.endswith('/') else ''), 'rb').read()])
    print('   published = this copy:', d['same'], flush=True); d['at'] = {}
    for k, t in CLIPS:
        go(PATH['level-up'], t=90); time.sleep(3)
        i = [c[0] for c in CLIPS].index(k); a = js("const e=document.querySelectorAll('[data-clip],[data-reel]')[arguments[0]];const s=e.querySelector('span span')||e.querySelector('span');s.scrollIntoView({block:'center',behavior:'instant'});return 1", i); time.sleep(1.5); a = js("const e=document.querySelectorAll('[data-clip],[data-reel]')[arguments[0]],s=e.querySelector('span span')||e.querySelector('span'),r=s.getBoundingClientRect(),b=document.querySelector('.lu-pause').getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,(b.left+b.right)/2,(b.top+b.bottom)/2]", i); tap('[data-clip],[data-reel]', i, scroll=False); time.sleep(3); o = js('return (' + DLG + ')()'); d['at'][k] = [a, o['frame'], o['x']]
    print('   where', d['at'], flush=True)
    for k, t in CLIPS:
        a, f, x = d['at'][k]
        with Film(n + k):
            M.openurl(LIVE + P + '?l=' + k + '#:~:text=' + t); time.sleep(9); shot(n + k + '-0')
            if k == 'reel': time.sleep(2); shot(n + k + '-0b'); M.press(a[2] + M.OFF[0], a[3] + M.OFF[1]); time.sleep(1); shot(n + k + '-0c-paused'); time.sleep(2); shot(n + k + '-0d-paused-2s')
            M.press(a[0] + M.OFF[0], a[1] + M.OFF[1]); time.sleep(9); shot(n + k + '-1-open')
            M.press((f[0] + f[2]) / 2 + M.OFF[0], (f[1] + f[3]) / 2 + M.OFF[1]); time.sleep(4); shot(n + k + '-2-pressed'); time.sleep(4); shot(n + k + '-2b-later')
            M.press((x[0] + x[2]) / 2 + M.OFF[0], (x[1] + x[3]) / 2 + M.OFF[1]); time.sleep(1.5); shot(n + k + '-3-shut')
def tryfix(p, d, n):
    """Book on a slow connection, and the strip behind Safari's bar down home: as it is, and with a fix added."""
    HIDE = '.js .bkp:not([data-at]) .bk{visibility:hidden}'
    for k, c in (('as-is', ''), ('fixed', HIDE)):
        M.ADD.clear(); M.ADD['book.css'] = c; go('__blank'); time.sleep(1)
        with Film(n + 'book-' + k): go('book/?hold=1&v=' + k, None); time.sleep(5)
        note(d, 'book-' + k, n, "()=>({days:document.querySelectorAll('.bk-days button').length,at:document.querySelector('.bkp').dataset.at,css:[...document.styleSheets].flatMap(x=>{try{return[...x.cssRules].map(r=>r.cssText)}catch(e){return[]}}).some(t=>/not\\(\\[data-at\\]\\)/.test(t)),vis:getComputedStyle(document.querySelector('.bk')).visibility})")
    for k, c in (('clear', '.js .over>.lift{background-color:transparent}'), ('foot', '.end::after{content:"";display:block;position:sticky;bottom:0;height:6px;margin-top:-6px;background:#0a1628}'), ('as-is', '')):
        M.ADD.clear(); M.ADD['home.css'] = c; go('?intro=0&v=' + k); time.sleep(3)
        for i in range(12): shot(n + f'home-{k}-{i:02d}'); swipe(.46); time.sleep(1)
        time.sleep(1.5); shot(n + f'home-{k}-end'); d['home-' + k] = js("return[scrollY,document.scrollingElement.scrollHeight-innerHeight,getComputedStyle(document.querySelector('.lift')).backgroundColor]"); print('  ', k, d['home-' + k], flush=True)
def lup3(p, d, n):
    """The published draft again: pause, then the Facebook clip pressed twice. Then the same clip's Close button with a fix for the small phone."""
    P = 'draft-level-up/level-up/'
    k = 'reel'; go(PATH['level-up'], t=90); time.sleep(3)
    js("document.querySelector('[data-reel] span').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(1.5); a = js("const s=document.querySelector('[data-reel] span'),r=s.getBoundingClientRect(),b=document.querySelector('.lu-pause').getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,(b.left+b.right)/2,(b.top+b.bottom)/2]"); tap('[data-reel]', scroll=False); time.sleep(3); o = js('return (' + DLG + ')()'); f, x = o['frame'], o['x']; d['at'] = [a, o]
    M.openurl(LIVE + P + '?l=0'); time.sleep(20)
    with Film(n + 'live'):
        M.openurl(LIVE + P + '?l=1#:~:text=' + CLIPS[0][1]); time.sleep(12)
        for i in range(2): shot(n + '0-film-%d' % i); time.sleep(1)
        M.press(a[2] + M.OFF[0], a[3] + M.OFF[1]); time.sleep(1.5); shot(n + '1-paused'); time.sleep(2); shot(n + '1-paused-2s'); M.press(a[2] + M.OFF[0], a[3] + M.OFF[1]); time.sleep(2); shot(n + '2-again')
        M.press(a[0] + M.OFF[0], a[1] + M.OFF[1]); time.sleep(8); shot(n + '3-open')
        for i in range(2):
            M.press((f[0] + f[2]) / 2 + M.OFF[0], (f[1] + f[3]) / 2 + M.OFF[1])
            for j in range(4): time.sleep(2); shot(n + '4-press%d-%d' % (i, j))
        M.press((x[0] + x[2]) / 2 + M.OFF[0], (x[1] + x[3]) / 2 + M.OFF[1]); time.sleep(1.5); shot(n + '5-shut')
    for k, c in (('as-is', ''), ('fixed', '.sp-clip.tall .sp-clip-top{gap:var(--s3)}.sp-clip.tall .sp-clip-top p{font-size:1.125rem}')):
        M.ADD.clear(); M.ADD['level-up.css'] = c; go(PATH['level-up'] + '?v=' + k, t=90); time.sleep(2); tap('[data-reel]'); time.sleep(4); d['close-' + k] = js('return (' + DLG + ')()'); shot(n + 'close-' + k); print('  ', k, d['close-' + k], flush=True); tap('.sp-x', scroll=False); time.sleep(1)
    M.ADD.clear()
def strip2(p, d, n):
    """The strip behind Safari's bar down home, with Level Up's near-black painted over navy instead of being the color itself."""
    for k, c in (('over', '.js .over>.lift{background:linear-gradient(#121214,#121214) #0a1628}'), ('both', '.js .over>.lift{background:linear-gradient(#121214,#121214) #0a1628}.over:has(.lift){background:linear-gradient(#121214,#121214) #0a1628}')):
        M.ADD.clear(); M.ADD['home.css'] = c; go('?intro=0&v=' + k); time.sleep(3)
        for i in range(9): shot(n + f'home-{k}-{i:02d}'); swipe(.46); time.sleep(1)
        time.sleep(1.5); shot(n + f'home-{k}-end'); d['home-' + k] = js("return[scrollY,document.scrollingElement.scrollHeight-innerHeight,getComputedStyle(document.querySelector('.lift')).backgroundColor]"); print('  ', k, d['home-' + k], flush=True)
def closefix(p, d, n):
    for k, c in (('as-is', ''), ('fixed', '.sp-clip.tall .sp-clip-top{gap:var(--s3)}.sp-clip.tall .sp-clip-top p{font-size:1.125rem}')):
        M.ADD.clear(); M.ADD['level-up.css'] = c; go(PATH['level-up'] + '?v=' + k, t=90); time.sleep(2); tap('[data-reel]'); time.sleep(4); d['close-' + k] = js('return (' + DLG + ')()'); shot(n + 'close-' + k); print('  ', k, d['close-' + k], flush=True); tap('.sp-x', scroll=False); time.sleep(1); d['shut-' + k] = js("return document.querySelector('.sp-clip').open")
    M.ADD.clear()
def v34(p, d, n):
    """The main link after its two fixes: Book's first moment, and the strip behind Safari's bar all the way down home."""
    M.TRY[0] = False
    for k in range(3):
        with Film(n + 'live-book-%d' % k): M.openurl(LIVE + 'book/?f=%d' % k); time.sleep(9)
        shot(n + 'live-book-%d-end' % k)
    same(d); go('__blank'); time.sleep(1)
    for k in ('held', 'plain'):
        with Film(n + 'book-' + k): go('book/?' + ('hold=1' if k == 'held' else 'v=1'), None); time.sleep(6)
        note(d, 'book-' + k, n, "()=>({days:document.querySelectorAll('.bk-days button').length,at:document.querySelector('.bkp').dataset.at,month:document.querySelector('[data-month]').textContent})")
    go('?intro=0'); time.sleep(3)
    for i in range(11): shot(n + 'home-as-is-%02d' % i); swipe(.46); time.sleep(1)
    time.sleep(1.5); shot(n + 'home-as-is-end'); d['home-as-is'] = js('return[scrollY,document.scrollingElement.scrollHeight-innerHeight,__probe.errors.length]')
    M.openurl(LIVE + '?intro=0'); time.sleep(10)
    for i in range(12): shot(n + 'home-live-%02d' % i); swipe(.46); time.sleep(1.1)
    time.sleep(1.5); shot(n + 'home-live-end')
def climb(p, d, n):
    """Level Up's 37x with Chad: a thumb through it in small steps, on film, then a normal scroll past it, then with less motion."""
    q = "()=>{const s=document.querySelector('.lu-year'),q=x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},i=s.querySelector('img'),nx=s.nextElementSibling,h=s.querySelector('h2'),R=e=>{const g=document.createRange();g.selectNodeContents(e);const r=[...g.getClientRects()];return[Math.min(...r.map(a=>a.left)),Math.min(...r.map(a=>a.top)),Math.max(...r.map(a=>a.right)),Math.max(...r.map(a=>a.bottom))].map(Math.round)};return{y:Math.round(scrollY),vh:innerHeight,vw:innerWidth,n:s.querySelector('.lu-n').textContent,w:s.querySelector('.lu-clip').getAttribute('width'),sec:q(s),hold:q(s.querySelector('.lu-hold')),pos:getComputedStyle(s.querySelector('.lu-hold')).position,chart:q(s.querySelector('.lu-chart')),dot:q(s.querySelector('.lu-dot')),num:R(s.querySelector('.lu-n')),h2:R(h),lead:R(s.querySelector('.lu-lead')),btn:q(s.querySelector('.lu-play')),img:[i.currentSrc.split('/').pop(),i.complete,i.naturalWidth],next:[nx.className,q(nx)],bar:(b=>Math.round(b.getBoundingClientRect().bottom))(document.querySelector('.top')),go:s.className}}"
    if JOB.get('less'): sim('spawn', SIM['udid'], 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'true')
    go(PATH['level-up']); time.sleep(4); d['less'] = js("return matchMedia('(prefers-reduced-motion:reduce)').matches")
    js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.05,behavior:'instant'})"); time.sleep(1.5); d['steps'] = []
    with Film(n + 'steps'):
        for i in range(30):
            z = js('return (' + q + ')()'); d['steps'].append(z); shot(n + 's%02d' % i)
            if min(z['sec'][3], z['next'][1][1]) < 110: break
            swipe(.17, ms=420, hold=250); time.sleep(.9)
    print('  ', [(z['y'], z['n'], z['w'], z['sec'][1]) for z in d['steps']], flush=True)
    js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.3,behavior:'instant'})"); time.sleep(1.5)
    with Film(n + 'thumb'):
        for i in range(5): swipe(.42); time.sleep(1.1); shot(n + 't%d' % i)
        for i in range(3): swipe(.42, False); time.sleep(1)
    d['past'] = js("const w=document.documentElement.clientWidth,o=[];document.querySelectorAll('main *').forEach(e=>{if(e.closest('svg,dialog'))return;for(const c of e.childNodes)if(c.nodeType===3&&c.data.trim()){const q=document.createRange();q.selectNodeContents(c);for(const r of q.getClientRects())if(r.right>w+.5||r.left<-.5)o.push([c.data.trim().slice(0,40),Math.round(r.left),Math.round(r.right)])}});return{w,sw:document.scrollingElement.scrollWidth,o}")
    js('scrollTo({left:200,top:scrollY,behavior:"instant"})'); d['sideways'] = js('return scrollX'); time.sleep(1); d['sideways'] = [d['sideways'], js('return scrollX')]; H = M.size()['height'] * .5; M.drag(330, H, 60, H + 4, ms=350); time.sleep(1.2); d['sideways'].append(js('return scrollX')); d['errors'] = js('return __probe.errors')
    if not JOB.get('less'):
        import subprocess
        d['same'] = []
        for f in ('level-up/', 'css/level-up.css', 'js/level-up.js', 'img/lu-climb-phone-mask.webp'):
            b = subprocess.run(['curl', '-fsS', LIVE + 'draft-level-up/' + f + '?c=%d' % time.time()], capture_output=True).stdout; d['same'].append([f, b == open(M.SITE + '/' + f + ('index.html' if f.endswith('/') else ''), 'rb').read()])
        M.openurl(LIVE + 'draft-level-up/level-up/?l=1#:~:text=Watch%20him%20explain%20it'); time.sleep(12); shot(n + 'live')
        go(PATH['level-up']); time.sleep(2); M.wda('POST', M.S[0] + '/orientation', {'orientation': 'LANDSCAPE'}); time.sleep(3); M.SZ.clear()
        js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*.9,behavior:'instant'})"); time.sleep(1.5); d['turned'] = []
        for i in range(8): z = js('return (' + q + ')()'); d['turned'].append(z); shot(n + 'side%d' % i); swipe(.4, ms=420, hold=250); time.sleep(.9)
        M.wda('POST', M.S[0] + '/orientation', {'orientation': 'PORTRAIT'}); M.SZ.clear()
def clips9(p, d, n):
    """Level Up's clips with the faster player: opened and closed with a finger, in this copy and on the published draft. Does one really play?"""
    ear = "window.__yt=[];addEventListener('message',e=>{if(!/youtube/.test(e.origin))return;let m;try{m=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}const i=m.info||{};const s=[m.event,i.playerState??(typeof i==='number'?i:null),i.currentTime??null];const l=__yt[__yt.length-1];if(!l||l[0]!==s[0]||l[1]!==s[1]||(s[2]!=null&&s[2]!==l[2]))__yt.push(s);if(__yt.length>400)__yt.splice(40,200)})"
    dlg = "()=>{const n=document.querySelector('.sp-clip'),f=n.querySelector('iframe'),q=x=>{if(!x)return null;const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)};return{open:n.open,name:n.querySelector('p').textContent,box:q(n),frame:q(f),src:f&&f.src.slice(0,120),x:q(n.querySelector('.sp-x')),y:Math.round(scrollY),vw:innerWidth,vh:innerHeight,html:document.documentElement.className,yt:(window.__yt||[]).slice(-6),ytn:(window.__yt||[]).length}}"
    go(PATH['level-up'], t=90); time.sleep(3); js(ear); N = js("return document.querySelectorAll('[data-clip]').length"); d['n'] = N; d['clips'] = []; at = []
    for i in list(range(N)) + [0]:
        with Film(n + 'c%d-%d' % (len(d['clips']), i)):
            js("const s=document.querySelectorAll('[data-clip]')[arguments[0]],e=s.querySelector('span span')||s.querySelector('span');e.scrollIntoView({block:'center',behavior:'instant'})", i); time.sleep(2); y = js('return Math.round(scrollY)')
            a = js("const s=document.querySelectorAll('[data-clip]')[arguments[0]],e=s.querySelector('span span')||s.querySelector('span'),r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,s.textContent.trim().slice(0,30)]", i); M.press(a[0] + M.OFF[0], a[1] + M.OFF[1]); time.sleep(3); o1 = js('return (' + dlg + ')()'); shot(n + 'c%d-3s' % len(d['clips'])); time.sleep(8); o2 = js('return (' + dlg + ')()'); shot(n + 'c%d-11s' % len(d['clips']))
            f = o2['frame']
            if f: M.press((f[0] + f[2]) / 2 + M.OFF[0], (f[1] + f[3]) / 2 + M.OFF[1]); time.sleep(6)
            o3 = js('return (' + dlg + ')()'); shot(n + 'c%d-pressed' % len(d['clips'])); t = tap('.sp-x', scroll=False) if o3['open'] else None; time.sleep(1.5); o4 = js('return (' + dlg + ')()'); shot(n + 'c%d-shut' % len(d['clips']))
        d['clips'].append([a, y, o1, o2, o3, t, o4]); at.append([a, o2['x'], f]); print('  ', d['clips'][-1], flush=True)
    d['errors'] = js('return __probe.errors')
    for i, t in enumerate(('Watch%20him%20explain%20it', 'Watch%20him%20tell%20it')[:N]):
        k = next((j for j in range(N) if ('explain' in t) == ('explain' in at[j][0][2])), i); a, x, f = at[k]
        M.openurl(LIVE + 'draft-level-up/level-up/?q=%d#:~:text=%s' % (i, t)); time.sleep(14); shot(n + 'live%d-0' % i)
        M.press(a[0] + M.OFF[0], a[1] + M.OFF[1])
        for j in range(4): time.sleep(3); shot(n + 'live%d-1-%d' % (i, j))
        M.press((x[0] + x[2]) / 2 + M.OFF[0], (x[1] + x[3]) / 2 + M.OFF[1]); time.sleep(1.5); shot(n + 'live%d-2-shut' % i)
UPQ = "()=>{const s=document.querySelector('.lu-year'),q=x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},i=s.querySelector('img'),nx=s.nextElementSibling,h=s.querySelector('h2'),R=e=>{const g=document.createRange();g.selectNodeContents(e);const r=[...g.getClientRects()];return[Math.min(...r.map(a=>a.left)),Math.min(...r.map(a=>a.top)),Math.max(...r.map(a=>a.right)),Math.max(...r.map(a=>a.bottom))].map(Math.round)};return{y:Math.round(scrollY),vh:innerHeight,vw:innerWidth,n:s.querySelector('.lu-n').textContent,w:s.querySelector('.lu-clip').getAttribute('width'),sec:q(s),hold:q(s.querySelector('.lu-hold')),pos:getComputedStyle(s.querySelector('.lu-hold')).position,chart:q(s.querySelector('.lu-chart')),dot:q(s.querySelector('.lu-dot')),num:R(s.querySelector('.lu-n')),h2:R(h),lead:R(s.querySelector('.lu-lead')),btn:q(s.querySelector('.lu-play')),img:[i.currentSrc.split('/').pop(),i.complete,i.naturalWidth],next:[nx.className,q(nx)],bar:(b=>Math.round(b.getBoundingClientRect().bottom))(document.querySelector('.top')),go:s.className}}"
def turn(p, d, n):
    """The 37x on a phone turned sideways with the page already open, as it is and with one listener added, and on a page opened sideways."""
    X = 'addEventListener("resize",()=>{innerWidth===w&&!t.matches||(w=innerWidth,E())})'
    def side(k):
        js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*.95,behavior:'instant'})"); time.sleep(1.2); d[k] = []
        for i in range(14):
            z = js('return (' + UPQ + ')()'); z['run'] = js("return document.querySelector('.lu-year').style.getPropertyValue('--run')"); d[k].append([z['y'], z['n'], z['hold'][1], z['num'][1], z['bar'], z['run']]); shot(n + k + '-%02d' % i)
            if z['hold'][3] < 80: break
            js("scrollBy({top:36,behavior:'instant'})"); time.sleep(.5)
        print('  ', k, d[k], flush=True)
    for k in ('as-is', 'fixed'):
        M.FIX.clear(); M.FIX.update({'level-up.js': [[X, X + ',u.addEventListener("change",E)']]} if k == 'fixed' else {})
        go(PATH['level-up'] + '?k=' + k); time.sleep(2.5); M.wda('POST', M.S[0] + '/orientation', {'orientation': 'LANDSCAPE'}); time.sleep(3); side(k)
        if k == 'fixed': go(PATH['level-up'] + '?k=opened-sideways'); time.sleep(2.5); side('opened-sideways')
        M.wda('POST', M.S[0] + '/orientation', {'orientation': 'PORTRAIT'}); time.sleep(3)
        z = js('return (' + UPQ + ')()'); d[k + '-back'] = [js("return document.querySelector('.lu-year').style.getPropertyValue('--run')"), z['pos']]
def upstrip(p, d, n):
    """What color Safari puts behind its bar down Level Up: as it is, and with navy as the color it reads under the light section."""
    B = '.lu-go .lu-play,.lu-go .lu-play:hover{background:linear-gradient(#f4f4f7,#f4f4f7) #0a1628}'
    for k, c in (('button', B), ('button-hold', B + '.lu-go .lu-hold{background:linear-gradient(#050506,#050506) #0a1628}')) if JOB.get('two') else (('walk', '.lu-go~.lu-walk{background:linear-gradient(#f2f2f3,#f2f2f3) #0a1628}'), ('all', '.lu-go,.lu-go .lu-hold{background:linear-gradient(#050506,#050506) #0a1628}.lu-go~.lu-walk{background:linear-gradient(#f2f2f3,#f2f2f3) #0a1628}'), ('as-is', '')):
        M.ADD.clear(); M.ADD['level-up.css'] = c; go(PATH['level-up'] + '?s=' + k); time.sleep(3)
        for i in range(14):
            shot(n + f'{k}-{i:02d}'); y = js('return[scrollY,document.scrollingElement.scrollHeight-innerHeight]')
            if y[1] - y[0] < 4: break
            swipe(.42); time.sleep(1.1)
        time.sleep(1.5); shot(n + f'{k}-end'); d[k] = js("return[scrollY,document.scrollingElement.scrollHeight-innerHeight,getComputedStyle(document.querySelector('.lu-walk')).backgroundColor,getComputedStyle(document.querySelector('.lu-hold')).backgroundColor,getComputedStyle(document.querySelector('.lu-year .lu-play')).background]"); print('  ', k, d[k], flush=True)
    M.ADD.clear()
def last35(p, d, n):
    """Version 35's Level Up: slow steps through the 37x and on to the end for the strip's color, then turned sideways and back, as it is and with both fixes. Then its clip button."""
    X = 'innerWidth===x&&!t.matches||(x=innerWidth,T())'
    CSS = '.lu-go .lu-hold{background:linear-gradient(#050506,#050506) #0a1628}.lu-go .lu-play,.lu-go .lu-play:hover{background:linear-gradient(#f4f4f7,#f4f4f7) #0a1628}'
    for k in ('fixed', 'as-is'):
        M.ADD.clear(); M.FIX.clear()
        if k == 'fixed': M.ADD['level-up.css'] = CSS; M.FIX['level-up.js'] = [[X, X[:-1] + ',setTimeout(T,400))']]
        go(PATH['level-up'] + '?z=' + k); time.sleep(3); js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.05,behavior:'instant'})"); time.sleep(1.5); d[k] = []
        for i in range(20):
            z = js('return (' + UPQ + ')()'); d[k].append([z['y'], z['n'], z['hold'][1], z['btn'][1], z['next'][1][1]]); shot(n + f'{k}-a{i:02d}')
            if z['next'][1][1] < 110: break
            swipe(.17, ms=420, hold=250); time.sleep(.9)
        js("scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'})"); time.sleep(2); shot(n + k + '-b-end'); print('  ', k, d[k], flush=True)
        for w, o in (('sideways', 'LANDSCAPE'), ('back', 'PORTRAIT')):
            M.wda('POST', M.S[0] + '/orientation', {'orientation': o}); time.sleep(3)
            js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*.95,behavior:'instant'})"); time.sleep(1.2); L = d[k + '-' + w] = []
            for i in range(24):
                z = js('return (' + UPQ + ')()'); L.append([z['n'], z['hold'][1], z['num'][1], z['next'][1][1], js("return document.querySelector('.lu-year').style.getPropertyValue('--run')")])
                if z['next'][1][1] < 100: break
                js("scrollBy({top:arguments[0],behavior:'instant'})", 40 if w == 'sideways' else 70); time.sleep(.4)
            print('  ', k, w, L, flush=True)
    js("const b=document.querySelector('.lu-year .lu-play'),r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-60,behavior:'instant'})"); time.sleep(1.5)
    d['tap'] = tap('.lu-year .lu-play', scroll=False); time.sleep(5); shot(n + 'clip-open'); d['open'] = js("return[document.querySelector('.sp-clip').open,document.querySelector('.sp-clip p').textContent]"); tap('.sp-x', scroll=False); time.sleep(1.5); d['shut'] = js("return document.querySelector('.sp-clip').open"); print(d['tap'], d['open'], d['shut'], flush=True)
LOG = """window.__L=[];const S=document.querySelector('.lu-year'),n=S.querySelector('.lu-n'),h=S.querySelector('.lu-hold'),x=S.nextElementSibling,b=document.querySelector('.top'),t0=performance.now();let l='';const f=()=>{const r=n.getBoundingClientRect(),v=[Math.round(scrollY),parseInt(n.textContent),Math.round(h.getBoundingClientRect().top),Math.round(r.top),Math.round(r.bottom),Math.round(x.getBoundingClientRect().top),Math.round(b.getBoundingClientRect().bottom),innerHeight],k=v.join();if(k!==l){l=k;__L.push([Math.round(performance.now()-t0),...v])}requestAnimationFrame(f)};f()"""
def flicks(*fs):
    """Real flicks: the finger leaves the glass while it is still moving fast. Each is (part of the screen, ms, wait after)."""
    r = M.size(); x = r['width'] * .6; H = r['height']; a = []
    for f, ms, wait in fs:
        up = f > 0; f = abs(f); y0, y1 = (H * .82, H * (.82 - f)) if up else (H * .22, H * (.22 + f))
        a += [{'type': 'pointerMove', 'duration': 0, 'x': x, 'y': y0}, {'type': 'pointerDown', 'button': 0}, {'type': 'pointerMove', 'duration': ms, 'x': x, 'y': y1}, {'type': 'pointerUp', 'button': 0}] + ([{'type': 'pause', 'duration': wait}] if wait else [])
    M.touch(*a)
def flick(p, d, n):
    """Level Up's 37x under real thumbs: one hard flick, quick ones in a row, a slow drag, one that stops on the photo, back up and down again."""
    P = PATH['level-up']
    for k, how in (('hard', [(.6, 70, 0)]), ('hard2', [(.6, 70, 0)]), ('medium', [(.36, 130, 0)]), ('quick', [(.5, 80, 160)] * 4), ('slow', None), ('fromtop', [(.6, 70, 0)])):
        go(P + '?f=' + k); time.sleep(3)
        if k != 'fromtop': js("const r=document.querySelector('.lu-what').getBoundingClientRect();scrollTo({top:scrollY+r.top-80,behavior:'instant'})")
        time.sleep(1.5); js(LOG); shot(n + k + '-0')
        with Film(n + k):
            if how: flicks(*how); time.sleep(4)
            else:
                for i in range(7): M.drag(230, M.size()['height'] * .75, 230, M.size()['height'] * .45, ms=1600, hold=350); time.sleep(.25)
                time.sleep(2)
        L = js('return __L.splice(0)'); shot(n + k + '-1'); d[k] = L; print('  ', k, len(L), L[0], L[-1], flush=True)
        if k in ('hard', 'quick'):
            with Film(n + k + '-back'):
                flicks((-.55, 80, 700)); time.sleep(1.5); shot(n + k + '-2'); flicks((-.55, 80, 700)); time.sleep(2); shot(n + k + '-3'); flicks((.45, 100, 0)); time.sleep(3); shot(n + k + '-4')
            d[k + '-back'] = js('return __L.splice(0)')
    # slow steps for the strip's color, then to the end
    go(P + '?f=strip'); time.sleep(3); js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.05,behavior:'instant'})"); time.sleep(1.5); d['strip'] = []
    for i in range(20):
        z = js('return (' + UPQ + ')()'); d['strip'].append([z['y'], z['n'], z['hold'][1], z['btn'][1], z['next'][1][1], z['vh']]); shot(n + f'strip-{i:02d}')
        if z['next'][1][1] < 110: break
        swipe(.17, ms=420, hold=250); time.sleep(.9)
    for i in range(7): swipe(.46); time.sleep(1)
    shot(n + 'strip-end')
def flick2(p, d, n):
    """The same on a phone turned with the page open, and back; then the published draft itself under a hard flick; then less motion."""
    P = PATH['level-up']; go(P + '?f=turn'); time.sleep(3)
    for w, o in (('sideways', 'LANDSCAPE'), ('back', 'PORTRAIT'), ('opened-sideways', 'LANDSCAPE')):
        M.wda('POST', M.S[0] + '/orientation', {'orientation': o}); time.sleep(3); M.SZ.clear()
        go(P + '?f=' + w) if w != 'sideways' else None; time.sleep(2)
        js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.02,behavior:'instant'})"); time.sleep(1.2); js(LOG)
        with Film(n + w): flicks((.45, 110, 0)); time.sleep(3.5)
        d[w] = js('return __L.splice(0)'); shot(n + w); d[w + '-run'] = js("return document.querySelector('.lu-year').style.getPropertyValue('--run')"); print('  ', w, d[w][-1], d[w + '-run'], flush=True)
    M.wda('POST', M.S[0] + '/orientation', {'orientation': 'PORTRAIT'}); time.sleep(2); M.SZ.clear()
    # turned after it was opened upright, then turned back without loading again
    go(P + '?f=there'); time.sleep(3)
    for w, o in (('t-side', 'LANDSCAPE'), ('t-back', 'PORTRAIT')):
        M.wda('POST', M.S[0] + '/orientation', {'orientation': o}); time.sleep(3); M.SZ.clear(); z = js('return (' + UPQ + ')()'); d[w] = [js("return[document.querySelector('.lu-year').style.getPropertyValue('--run'),document.querySelector('.lu-year').style.getPropertyValue('--h'),document.querySelector('.lu-hold').offsetHeight]"), z['pos'], z['vh']]; print('  ', w, d[w], flush=True)
    import subprocess
    d['same'] = [[f, subprocess.run(['curl', '-fsS', LIVE + 'draft-level-up/' + f + '?c=%d' % time.time()], capture_output=True).stdout == open(M.SITE + '/' + f + ('index.html' if f.endswith('/') else ''), 'rb').read()] for f in ('level-up/', 'css/level-up.css', 'js/level-up.js')]; print(d['same'], flush=True)
    for k in range(2):
        M.openurl(LIVE + 'draft-level-up/level-up/?l=%d#:~:text=Level%%20Up%%20calls%%20men%%20higher' % k); time.sleep(12); shot(n + 'live%d-0' % k)
        with Film(n + 'live%d' % k): flicks((.6, 70, 0)); time.sleep(4)
        shot(n + 'live%d-1' % k)
    sim('spawn', SIM['udid'], 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'true'); go(P + '?f=less'); time.sleep(3); d['less'] = js("return[matchMedia('(prefers-reduced-motion:reduce)').matches,document.querySelector('.lu-n').textContent,getComputedStyle(document.querySelector('.lu-hold')).position,document.querySelector('.lu-year').className]"); print(d['less'], flush=True)
CATCH = [['t=t<1?1-(1-t)*(1-t):1}t=Math.min', 't=t<1?1-(1-t)*(1-t):1;if(y){const S=innerHeight*.5,P=w.offsetTop,Q=d.matches?(parseFloat(getComputedStyle(a).top)||0)+P+w.offsetHeight-a.offsetHeight-m+100:g-P+20;t=Math.max(t,(S-o)/(S-Q))}}t=Math.min']]
def thumb(p, d, n):
    """Level Up's 37x under thumbs of a known speed (points a millisecond), as it is or with the catch-up added. No film while measuring: it slows the phone."""
    if JOB.get('fixd'): M.FIX['level-up.js'] = CATCH
    P = PATH['level-up']; H = M.size()['height']
    def at(k, u=80):
        again(P + '?f=' + k); time.sleep(2.5); js("const r=document.querySelector('.lu-what').getBoundingClientRect();scrollTo({top:scrollY+r.top-arguments[0],behavior:'instant'})", u); time.sleep(1.5); js(LOG)
    def fl(v, px=300): return (px / H, round(px / v), 0)
    for k, v in (('v1.2', 1.2), ('v2', 2), ('v3', 3), ('v5', 5), ('v2b', 2), ('v3b', 3)):
        at(k); flicks(fl(v)); time.sleep(3.5); d[k] = js('return __L.splice(0)'); shot(n + k); print('  ', k, d[k][0][:2], d[k][-1], flush=True)
        if k in ('v2', 'v5'):
            flicks((-300 / H, 100, 900)); time.sleep(1.5); shot(n + k + '-up'); d[k + '-up'] = js('return __L.splice(0)'); flicks(fl(2)); time.sleep(3); shot(n + k + '-down'); d[k + '-down'] = js('return __L.splice(0)')
    at('quick'); flicks(*[(260 / H, 130, 220)] * 4); time.sleep(3.5); d['quick'] = js('return __L.splice(0)'); shot(n + 'quick')
    at('slow')
    for i in range(7): M.drag(230, H * .75, 230, H * .45, ms=1300, hold=300)
    time.sleep(1.5); d['slow'] = js('return __L.splice(0)'); shot(n + 'slow')
    at('film')
    with Film(n + 'film-v3'): flicks(fl(3)); time.sleep(4)
    at('film2')
    with Film(n + 'film-v2'): flicks(fl(2)); time.sleep(4)
    M.wda('POST', M.S[0] + '/orientation', {'orientation': 'LANDSCAPE'}); time.sleep(3); M.SZ.clear()
    js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.02,behavior:'instant'})"); time.sleep(1); again(P + '?f=side'); time.sleep(2.5)
    js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.02,behavior:'instant'})"); time.sleep(1.2); js(LOG); swipe(.4, ms=200); time.sleep(3); d['side'] = js('return __L.splice(0)'); shot(n + 'side')
    M.wda('POST', M.S[0] + '/orientation', {'orientation': 'PORTRAIT'}); time.sleep(2); M.SZ.clear()
def strip3(p, d, n):
    """The strip's color in slow steps with the button near the bottom, then the end, three times."""
    for k in range(2):
        again(PATH['level-up'] + '?s=%d' % k); time.sleep(3); js("const r=document.querySelector('.lu-year').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.05+arguments[0],behavior:'instant'})", k * 45); time.sleep(1.5); d['strip%d' % k] = []
        for i in range(18):
            z = js('return (' + UPQ + ')()'); d['strip%d' % k].append([z['y'], z['n'], z['hold'][1], z['btn'][1], z['next'][1][1], z['vh']]); shot(n + f'strip{k}-{i:02d}')
            if z['next'][1][1] < 110: break
            swipe(.17, ms=420, hold=250); time.sleep(.8)
        for i in range(6): swipe(.46); time.sleep(.9)
        shot(n + 'strip%d-end' % k)
EAR = """window.__au=[];window.__pr=[];const A=window.Audio;window.Audio=function(...a){const x=new A(...a);__au.push(x);x.__log=[];for(const k of['loadstart','loadedmetadata','canplay','waiting','playing','pause','seeking','seeked','stalled','error','ended'])x.addEventListener(k,()=>x.__log.push([Math.round(performance.now()),k,+x.currentTime.toFixed(2)]));let on=0;x.addEventListener('timeupdate',()=>{if(!x.paused&&x.currentTime>x.__c0+.05&&!on){on=1;x.__log.push([Math.round(performance.now()),'moves',+x.currentTime.toFixed(2)])}if(x.paused)on=0});x.addEventListener('playing',()=>{x.__c0=x.currentTime});return x};addEventListener('touchend',()=>__pr.push(Math.round(performance.now())),true);document.querySelectorAll('.pods .pc').forEach((c,i)=>c.dataset.k=i);return document.querySelectorAll('.pods .pc').length"""
PST = """()=>{const q=x=>{const e=document.querySelector(x);if(!e)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},m=document.querySelector('.pc.main');return{main:m&&+m.dataset.k,cls:m&&m.className,now:document.querySelector('.pc-now').textContent,len:document.querySelector('.pc-len').textContent,label:m&&m.querySelector('.pc-go').getAttribute('aria-label'),lost:!document.querySelector('.pc-lost').hidden,playing:__au.filter(a=>!a.paused).map(a=>[a.src.slice(8,30)+a.src.slice(-14),+a.currentTime.toFixed(1)]),n:__au.length,y:Math.round(scrollY),card:q('.pc.main'),map:q('.pc-map'),knob:q('.pc-knob'),bar:document.querySelector('.top').getBoundingClientRect().bottom,vh:innerHeight,sw:document.scrollingElement.scrollWidth,vw:innerWidth}}"""
def pods(p, d, n):
    """The one podcast player: every episode pressed, press to sound timed, switching, the skip buttons, the bar dragged and tapped, pause, then the phone locked while it plays."""
    st = lambda: js('return (' + PST + ')()'); lat = lambda: js("const t=__pr[__pr.length-1];return __au.map(a=>a.__log.filter(e=>e[0]>=t-50).map(e=>[e[0]-t,e[1],e[2]])).filter(l=>l.some(e=>e[1]==='playing'||e[1]==='error'||e[1]==='waiting'))")
    d['steps'] = []
    def say(k, *x): d['steps'].append([k, *x]); print('  ', k, *x, flush=True)
    def card(i): return "[data-k=\"%d\"] .pc-go" % i
    # cold: straight to the podcasts and press at once
    for i in range(4):
        again(PATH[p] + ('&' if '?' in PATH[p] else '?') + 'c=%d' % i); time.sleep(2); say('n', js(EAR)); js("document.querySelector(arguments[0]).scrollIntoView({block:'center',behavior:'instant'})", card(i)); time.sleep(.35)
        tap(card(i), scroll=False); time.sleep(5); say('cold%d' % i, lat(), st()); shot(n + 'cold%d' % i)
    # one visit: all four, one after the other
    again(PATH[p] + ('&' if '?' in PATH[p] else '?') + 'c=all'); time.sleep(2); js(EAR); js("document.querySelector('.pods').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(4); shot(n + 'rest')
    for i in (0, 2, 1, 3, 0):
        js("const e=document.querySelector(arguments[0]),r=e.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight-60)scrollBy({top:r.top-innerHeight*.5,behavior:'instant'})", card(i)); time.sleep(.8)
        if i == 2:
            with Film(n + 'switch'): tap(card(i), scroll=False); time.sleep(3.5)
        else: tap(card(i), scroll=False); time.sleep(3.5)
        say('press%d' % i, lat(), st()); shot(n + 'press%d-%d' % (i, len(d['steps'])))
    tap('[data-skip="30"]', scroll=False); time.sleep(3); say('fwd30', lat(), st()); tap('[data-skip="-15"]', scroll=False); time.sleep(3); say('back15', lat(), st())
    m = st()['map']; y = (m[1] + m[3]) / 2; M.drag(m[0] + 12 + M.OFF[0], y + M.OFF[1], m[0] + (m[2] - m[0]) * .6 + M.OFF[0], y + 14 + M.OFF[1], ms=1200, hold=300); time.sleep(.3); say('dragged, at once', st()); time.sleep(4); say('drag60', lat(), st()); shot(n + 'drag')
    M.press(m[0] + (m[2] - m[0]) * .25 + M.OFF[0], y + M.OFF[1]); time.sleep(4); say('tap25', lat(), st())
    tap('.pc.main .pc-go', scroll=False); time.sleep(1.5); say('paused', st()); shot(n + 'paused'); tap('.pc.main .pc-go', scroll=False); time.sleep(2.5); say('on again', lat(), st())
    for k, a, b in (('locked', '/wda/lock', '/wda/unlock'), ('home screen', '/wda/homescreen', None)):
        try:
            t0 = js("return[performance.now(),(__au.find(a=>!a.paused)||{}).currentTime]"); M.wda('POST', (M.S[0] if k == 'locked' else '') + a, {}); time.sleep(6); shot(n + k.replace(' ', '-')); time.sleep(6)
            if b: M.wda('POST', M.S[0] + b, {}); time.sleep(1.5); shot(n + 'unlocked')
            else: M.wda('POST', M.S[0] + '/wda/apps/activate', {'bundleId': 'com.apple.mobilesafari'})
            time.sleep(3); t1 = js("return[performance.now(),(__au.find(a=>!a.paused)||{}).currentTime]"); say(k, 'clock ran %.1f s in %.1f s' % ((t1[1] or 0) - (t0[1] or 0), (t1[0] - t0[0]) / 1000), t0, t1, st())
        except Exception as e: say(k, 'could not try: ' + str(e)[:200])
    d['errors'] = js('return __probe.errors')
def podint(p, d, n):
    """The podcast player again: the last card pressed cold several times, a quick double switch, sound stopped by the phone then one press."""
    st = lambda: js('return (' + PST + ')()'); card = lambda i: "[data-k=\"%d\"] .pc-go" % i; d['steps'] = []
    lat = lambda: js("const t=__pr[__pr.length-1];return __au.map(a=>a.__log.filter(e=>e[0]>=t-50).map(e=>[e[0]-t,e[1],e[2]])).filter(l=>l.length)")
    def say(k, *x): d['steps'].append([k, *x]); print('  ', k, *x, flush=True)
    for j, w in enumerate((.35, .35, 1.5, 4)):
        again(PATH[p] + ('&' if '?' in PATH[p] else '?') + 'k=%d' % j); time.sleep(2); js(EAR); js("document.addEventListener('click',e=>{window.__cl=(window.__cl||[]).concat([[e.target.className&&e.target.className.baseVal||e.target.className||e.target.tagName,e.clientX,e.clientY]])},true);document.querySelector(arguments[0]).scrollIntoView({block:'center',behavior:'instant'})", card(3)); time.sleep(w)
        b = js("const r=document.querySelector(arguments[0]).getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)", card(3)); tap(card(3), scroll=False); time.sleep(3.5); say('last card, %.2f s after a jump' % w, lat(), st(), {'button': b, 'clicks': js('return window.__cl||[]'), 'touches': js('return __pr.length')})
        if j < 3: shot(n + 'last%d' % j)
    js("__cl=[]"); tap(card(0), scroll=False); time.sleep(.15); tap(card(2), scroll=False); time.sleep(4); say('two quick presses', lat(), st(), {'clicks': js('return __cl')}); shot(n + 'quick')
    js("__au.find(a=>!a.paused).pause()"); time.sleep(1.5); say('stopped from outside', st()); shot(n + 'stopped')
    k = st()['main']; tap(card(k), scroll=False); time.sleep(3); say('one press', lat(), st()); shot(n + 'resumed')
    d['errors'] = js('return __probe.errors')
def poddrag(p, d, n):
    """The podcast bar dragged many ways, with every touch it gets written down."""
    st = lambda: js('return (' + PST + ')()'); d['steps'] = []; card = lambda i: "[data-k=\"%d\"] .pc-go" % i
    def say(k, *x): d['steps'].append([k, *x]); print('  ', k, *x, flush=True)
    if JOB.get('fixd'): M.FIX['watch.js'] = [['l.onpointercancel=()=>{S=null,P()}', 'l.onpointercancel=l.onlostpointercapture=()=>{S&&(S=null,P())},l.addEventListener("touchmove",e=>S&&S.t!=null&&e.preventDefault(),{passive:!1})']]
    again(PATH[p]); time.sleep(2); js(EAR); js("const m=document.querySelector('.pc-map');window.__ev=[];for(const k of['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','touchstart','touchend','touchcancel'])m.addEventListener(k,e=>{const l=__ev[__ev.length-1];l&&l[1]===k&&k==='pointermove'?l[3]=(l[3]||1)+1:__ev.push([Math.round(performance.now()),k,Math.round(e.clientX||0)])});document.querySelector('.pods').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(3); tap(card(0), scroll=False); time.sleep(4)
    ways = [('straight', .05, .6, 0, 1200, 300), ('a little down', .05, .6, 14, 1200, 300), ('a little down again', .1, .8, 14, 1200, 300), ('from the knob', None, .7, 6, 700, 100), ('from the knob, back', None, .2, 10, 900, 0), ('fast', .3, .9, 8, 180, 0), ('drifting 60 px down', .2, .6, 60, 1000, 200), ('drifting 60 px up', .6, .3, -60, 1000, 200), ('mostly down, a scroll', .5, .55, -150, 500, 0), ('long hold', .3, .6, 4, 2500, 800)]
    if JOB.get('fixd'): say('fix in', js("return fetch([...document.scripts].find(s=>/watch/.test(s.src)).src).then(r=>r.text()).then(t=>t.includes('onlostpointercapture'))"))
    for k, a, b, dy, ms, hold in ways:
        s = st(); m = s['map']; w = m[2] - m[0]; y = (m[1] + m[3]) / 2; x0 = (s['knob'][0] + s['knob'][2]) / 2 if a is None else m[0] + w * a
        js('__ev.length=0'); M.drag(x0 + M.OFF[0], y + M.OFF[1], m[0] + w * b + M.OFF[0], y + dy + M.OFF[1], ms=ms, hold=hold); time.sleep(.4); s1 = st(); time.sleep(3); s2 = st()
        say(k, 'wanted %d s' % (b * 2946), {'at once': [s1['now'], s1['playing'][0][1] if s1['playing'] else None], 'later': [s2['now'], s2['playing'][0][1] if s2['playing'] else None], 'y': [s['y'], s2['y']], 'ev': js('return __ev')})
        if abs(s2['y'] - s['y']) > 20: js("document.querySelector('.pods').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(.6)
    shot(n + 'end'); d['errors'] = js('return __probe.errors')
FAST, MAIN = 'site/chad-prewett/draft-fast', 'site/chad-prewett'
def fastopen(p, d, n):
    """The published faster site: the mirror opening on film, first visit, second and third, then home to the end."""
    L = LIVE + 'draft-fast/'
    for k in ('a', 'b', 'c'):
        with Film(n + 'opening-' + k): M.openurl(L + '?intro=1&n=' + k); time.sleep(16)
        shot(n + 'opening-%s-end' % k)
    for i in range(24): shot(n + '%02d' % i); swipe(.46); time.sleep(1.1)
    shot(n + 'end')
def fasttime(p, d, n):
    """Press to Chad's photo on a 9 Mbit line: main and the faster site by turns, first visit and second."""
    d['t'] = []
    LC = "window.__l=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())__l=[Math.round(e.startTime),(e.url||e.element&&e.element.tagName||'').split('/').pop()]}).observe({type:'largest-contentful-paint',buffered:true})}catch(e){__l='none'}"
    GET = "return{lcp:__l,fcp:(performance.getEntriesByType('paint').find(e=>/contentful/.test(e.name))||{}).startTime|0,chad:performance.getEntriesByType('resource').filter(e=>/hero-chad|hero-crowd|book-chad/.test(e.name)).map(e=>[e.name.split('/').pop().split('?')[0],Math.round(e.responseEnd)]),load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),n:performance.getEntriesByType('resource').length,sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),errors:__probe.errors.length}"
    for r in range(3):
        for nm, site in (('main', MAIN), ('fast', FAST)) if r % 2 == 0 else (('fast', FAST), ('main', MAIN)):
            # a port of its own each round, so nothing is kept from before; the host's ten minutes of keeping stays as it is
            import threading
            M.SITE = site; M.pace['on'] = False; M.COLD[0] = False; M.PORT += 1; q = M.Q(('127.0.0.1', M.PORT), M.H); q.daemon_threads = True; threading.Thread(target=q.serve_forever, daemon=True).start()
            for v in ('first', 'second'):
                M.pace['on'] = True; go('?intro=0&r=%d%s%s' % (r, nm, v)); js(LC); time.sleep(7 if v == 'first' else 4); x = js(GET); d['t'].append([r, nm, v, x]); print('  ', r, nm, v, x, flush=True)
                if r == 0: shot(n + nm + '-' + v)
                M.pace['on'] = False; time.sleep(3); go('__blank'); time.sleep(.5)
    M.pace['on'] = False; M.SITE = FAST
PORTS = {}
def twins(p, d, n):
    """The same page of main and of the faster site at the same places, one after the other."""
    d['twin'] = []
    for k, site in (('main', MAIN), ('fast', FAST)):
        # a port each, or the faster site's kept files answer for main's pages too
        if k not in PORTS:
            import threading
            M.PORT = 8200 + len(PORTS); PORTS[k] = M.PORT; q = M.Q(('127.0.0.1', M.PORT), M.H); q.daemon_threads = True; threading.Thread(target=q.serve_forever, daemon=True).start()
        M.PORT = PORTS[k]; M.SITE = site; go(PATH[p] + ('&' if '?' in PATH[p] else '?') + 'w=' + k); time.sleep(3.5)
        H = js('return[document.scrollingElement.scrollHeight,innerHeight]'); y = 0; i = 0
        while y < H[0] and i < 14:
            js("scrollTo({top:arguments[0],behavior:'instant'})", y); time.sleep(1.6); shot(n + '%02d-%s' % (i, k)); y += int(H[1] * (1.5 if H[0] > 9000 else .9)); i += 1
        d['twin'].append([k, H, js("return{fonts:[...document.fonts].map(f=>[f.family,f.weight,f.status]),broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.currentSrc).map(i=>i.currentSrc.split('/').pop()),errors:__probe.errors}")]); print('  ', d['twin'][-1], flush=True)
    M.SITE = FAST
def visits(p, d, n):
    """The kept files: a first visit, a second one, back and forward, reload, and how much each asked the server for."""
    M.SITE = FAST; d['v'] = []; seen = []; orig = M.H.do_GET
    def w(s):
        if '__' not in s.path: seen.append(s.path)
        orig(s)
    M.H.do_GET = w
    Q = "return{at:location.pathname+location.search,y:Math.round(scrollY),sw:!!navigator.serviceWorker.controller,type:performance.getEntriesByType('navigation')[0].type,fcp:(performance.getEntriesByType('paint').find(e=>/contentful/.test(e.name))||{}).startTime|0,top:document.elementFromPoint(innerWidth/2,innerHeight/2)?.className,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.currentSrc).length,errors:__probe.errors}"
    def say(k):
        x = js(Q); x['kept'] = js("return caches.keys().then(async k=>{let t=0;for(const q of k)t+=(await(await caches.open(q)).keys()).length;return t})"); d['v'].append([k, x, len(seen), seen[:6]]); print('  ', k, x, len(seen), flush=True); shot(n + k.replace(' ', '-')); seen.clear()
    go('?intro=0'); time.sleep(7); say('home first'); go('story/'); time.sleep(5); say('story first'); swipe(.5); swipe(.5); time.sleep(1); y = js('return scrollY')
    go('watch/'); time.sleep(5); say('watch first')
    for k in ('story/', '?intro=0', 'level-up/'): go(k); time.sleep(5); say('again ' + (k.strip('/?').split('=')[0]))
    for i, k in enumerate(('back', 'back', 'forward')): js('setTimeout(()=>history.%s(),50);return 1' % k); time.sleep(4); say('%s %d' % (k, i))
    js('setTimeout(()=>location.reload(),50);return 1'); time.sleep(5); say('reload'); M.H.do_GET = orig
def keeptime(p, d, n):
    """Do the kept files help a second visit? The faster site with keep.js, the same without it, and main. Safari quit between visits, then page to page in one tab, and back."""
    import threading
    d['runs'] = []; GO = [1000]
    M.AGED[0] = bool(JOB.get('aged'))
    X = "const n=performance.getEntriesByType('navigation')[0];return{fcp:(performance.getEntriesByType('paint').find(e=>/contentful/.test(e.name))||{}).startTime|0,worker:Math.round(n.workerStart),asked:Math.round(n.requestStart),html:Math.round(n.responseStart),done:Math.round(n.loadEventEnd),type:n.type,pic:performance.getEntriesByType('resource').filter(e=>/hero-chad|st-|lu-/.test(e.name)&&/img/.test(e.name)).slice(0,1).map(e=>Math.round(e.responseEnd))[0],sw:!!navigator.serviceWorker.controller,y:Math.round(scrollY),errors:__probe.errors.length}"
    def inpage(path):
        GO[0] += 1; k = 'in=%d' % GO[0]; js("setTimeout(()=>{location.href=arguments[0]},60);return 1".replace('arguments[0]', json.dumps(path + ('&' if '?' in path else '?') + k))); e = time.time() + 40
        while not (M.loads and M.loads[-1][2].endswith(k)):
            if time.time() > e: raise M.Silent('never went to ' + path)
            time.sleep(.05)
        M.cur[0] = M.loads[-1][1]; time.sleep(3)
    for nm, site, off in (('keep', FAST, 0), ('nokeep', FAST, 1), ('main', MAIN, 0)):
        M.FIX.clear()
        if off: M.FIX['site.js'] = [['keep.js', 'none.js']]
        M.SITE = site; M.PORT += 1; q = M.Q(('127.0.0.1', M.PORT), M.H); q.daemon_threads = True; threading.Thread(target=q.serve_forever, daemon=True).start(); base = 'http://127.0.0.1:%d/' % M.PORT; M.pace['on'] = True
        def say(k):
            x = js(X); d['runs'].append([nm, k, x]); print('  ', nm, k, x, flush=True)
        go('?intro=0'); time.sleep(9); say('first'); inpage(base + 'story/'); time.sleep(6); say('story first'); print('   kept', js("return caches.keys().then(async k=>{let t=0;for(const q of k)t+=(await(await caches.open(q)).keys()).length;return t})"), flush=True)
        for i in range(5):
            sim('terminate', SIM['udid'], 'com.apple.mobilesafari'); time.sleep(2.5); go('?intro=0'); time.sleep(3.5); say('home after quitting Safari'); inpage(base + 'story/'); say('home to story')
            if i == 0:
                swipe(.5); swipe(.5); time.sleep(1); y = js('return Math.round(scrollY)'); js('setTimeout(()=>history.back(),50);return 1'); time.sleep(3); M.cur[0] = M.loads[-1][1]; d['runs'].append([nm, 'back', js("return[location.pathname,Math.round(scrollY),document.elementFromPoint(innerWidth/2,innerHeight/2).className]")]); shot(n + nm + '-back')
                js('setTimeout(()=>history.forward(),50);return 1'); time.sleep(3); d['runs'].append([nm, 'forward', y, js("return[location.pathname,Math.round(scrollY)]")]); shot(n + nm + '-forward'); print('  ', d['runs'][-2:], flush=True)
    M.pace['on'] = False; M.FIX.clear(); M.SITE = FAST
def oldkeep(p, d, n):
    """A phone that opened the older draft, which kept its pages, comes back after the new one is up: which one does it see, quick line and slow line, and is anything left behind."""
    import subprocess, threading
    old = 'old-site'; r = subprocess.run('git -C site fetch -q --depth 1 origin %s && mkdir -p %s && git -C site archive FETCH_HEAD chad-prewett/draft-fast | tar -x -C %s' % (JOB['old'], old, old), shell=True, capture_output=True, text=True); print(r.stderr[-300:], flush=True)
    OLD = old + '/chad-prewett/draft-fast'; import re
    stamp = lambda s, q: re.search(r'site\.js\?v=(\w+)', open(s + '/' + q + 'index.html').read()).group(1); d['stamps'] = [stamp(OLD, ''), stamp(FAST, '')]; print(d['stamps'], flush=True); d['steps'] = []
    Q = "return (async()=>{let t=0;for(const k of await caches.keys())t+=(await(await caches.open(k)).keys()).length;return{at:location.pathname,stamp:([...document.scripts].map(s=>s.src.match(/site\\.js\\?v=(\\w+)/)).find(Boolean)||[])[1],control:!!navigator.serviceWorker.controller,left:(await navigator.serviceWorker.getRegistrations()).length,kept:t,errors:__probe.errors.length}})()"
    orig = M.H.do_GET; slow = [0]
    def w(s):
        if slow[0] and (s.path.split('?')[0].endswith('/')): time.sleep(slow[0])
        if 'keep.js' in s.path: print('      keep.js asked for', round(time.time() % 1000, 1), dict(s.headers).get('Cache-Control'), flush=True)
        orig(s)
    M.H.do_GET = w
    LET = "\n;navigator.serviceWorker&&navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister()));window.caches&&caches.keys().then(k=>k.forEach(x=>x.startsWith('pages and files ')&&caches.delete(x)));"
    asked = []
    for k, sl, fix in (('quick line', 0, 0), ('quick line, let go in site.js', 0, 1), ('slow line, let go in site.js', 1.2, 1)):
        M.ADD.clear()
        slow[0] = 0; M.SITE = OLD; M.PORT += 1; q = M.Q(('127.0.0.1', M.PORT), M.H); q.daemon_threads = True; threading.Thread(target=q.serve_forever, daemon=True).start()
        def say(x): v = js(Q); d['steps'].append([k, x, v]); print('  ', k, x, v, flush=True)
        for u in ('?intro=0', 'story/', 'watch/', '?intro=0'): go(u); time.sleep(6); say('old ' + u)
        M.SITE = FAST; slow[0] = sl; M.ADD.update({'site.js': LET} if fix else {})                               # the new one is up now
        for u in ('?intro=0', 'story/', '?intro=0', 'story/', 'watch/', 'level-up/'): go(u); time.sleep(4 if fix else 12); say('after ' + u)
        shot(n + k.replace(' ', '-'))
    M.H.do_GET = orig; slow[0] = 0; M.ADD.clear()
def opens(p, d, n):
    """The mirror opening six times on main and six on the faster site by turns, no film: the longest the page is held at each."""
    d['o'] = []; PT = {}
    import threading
    for r in range(6):
        for k, site in (('main', MAIN), ('fast', FAST)):
            if k not in PT: M.PORT = 8300 + len(PT); PT[k] = M.PORT; q = M.Q(('127.0.0.1', M.PORT), M.H); q.daemon_threads = True; threading.Thread(target=q.serve_forever, daemon=True).start()
            M.PORT = PT[k]; M.SITE = site; go('?intro=1&o=%d' % r, t=90); time.sleep(13)
            x = js("const o=performance.timeOrigin;return{gaps:__probe.gaps.map(g=>[Math.round(g[0]-o),g[1]]).filter(g=>g[1]>250),errors:__probe.errors,warn:window.__warn||[],mirror:!!document.querySelector('.has-intro'),crowd:[...document.querySelectorAll('canvas')].map(c=>c.className),y:scrollY}"); d['o'].append([r, k, x]); print('  ', r, k, x, flush=True); shot(n + '%d-%s' % (r, k))
    M.SITE = FAST
TRACK = (b'podtrac', b'pscrb', b'mgln', b'clrtpod', b'prfx.byspotify', b'libsyn', b'anchor.fm', b'flightcast')
class Wire:
    """What this Mac asks the network for: every host name that shows in a name lookup or a new secure line."""
    def __init__(s):
        import subprocess
        s.f = M.OUT + '../wire.pcap'; subprocess.run(['sudo', 'rm', '-f', s.f]); s.p = subprocess.Popen(['sudo', 'tcpdump', '-i', 'any', '-U', '-s', '0', '-w', s.f, 'port 53 or (tcp port 443 and tcp[tcpflags] & tcp-push != 0)'], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE); time.sleep(3)
    def hosts(s):
        import subprocess, re
        time.sleep(1); b = subprocess.run(['sudo', 'cat', s.f], capture_output=True).stdout
        return dict(bytes=len(b), seen={k.decode(): len(re.findall(re.escape(k.split(b'.')[0]), b)) for k in TRACK})
    def stop(s):
        import subprocess
        subprocess.run(['sudo', 'pkill', 'tcpdump'])
def pod8(p, d, n):
    """Eight episodes: nothing asked of the ad counters before a press, each new one pressed cold and timed, then one visit with switching, skips, the bar and pause."""
    st = lambda: js('return (' + PST + ')()'); card = lambda i: "[data-k=\"%d\"] .pc-go" % i; d['steps'] = []
    lat = lambda: js("const t=__pr[__pr.length-1];return __au.map(a=>a.__log.filter(e=>e[0]>=t-50).map(e=>[e[0]-t,e[1],e[2]])).filter(l=>l.length)")
    def say(k, *x): d['steps'].append([k, *x]); print('  ', k, *x, flush=True)
    U0 = PATH[p] + ('&' if '?' in PATH[p] else '?')
    try: W = Wire()
    except Exception as e: W = None; say('no wire', str(e))
    def show(i):
        js("const e=document.querySelector(arguments[0]),r=e.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight-70)scrollBy({top:r.top-innerHeight*.5,behavior:'instant'})", card(i)); time.sleep(.6)
    again(U0 + 'v=look'); time.sleep(2); N = js(EAR); say('cards', N, js("return JSON.parse(document.querySelector('.pc-data').textContent).map(e=>[e.title,e.show])"))
    for i in range(N): show(i)
    time.sleep(5); say('all cards seen, nothing pressed', js("return __au.map(a=>a.src.slice(8,34))"), W and W.hosts()); shot(n + 'rest')
    NEW = [1, 4, 5, 7] if N == 8 else [1]
    for j, i in enumerate(NEW + ([7, 7] if N == 8 else [1])):
        again(U0 + 'c=%d' % j); time.sleep(2); js(EAR); show(i); time.sleep(1.5); tap(card(i), scroll=False); time.sleep(5)
        if not js('return __pr.length'): say('press lost by the test phone', i); tap(card(i), scroll=False); time.sleep(5)
        say('cold %d' % i, lat(), st()); shot(n + 'cold%d-%d' % (i, j))
        if i == 7 and j < 4: say('after Stay True', W and W.hosts())
    again(U0 + 'c=one'); time.sleep(2); js(EAR); show(0); time.sleep(3)
    for i in ([1, 4, 5, 0, 7] if N == 8 else [0, 2, 3, 1]):
        show(i); tap(card(i), scroll=False); time.sleep(4.5); say('switch to %d' % i, lat(), st()); shot(n + 'switch%d' % i)
    def bring(): js("const r=document.querySelector('.pc.main').getBoundingClientRect(),t=document.querySelector('.top').getBoundingClientRect().bottom;if(r.top<t||r.bottom>innerHeight-70)scrollBy({top:r.top-t-10,behavior:'instant'})"); time.sleep(.8)
    bring(); tap('[data-skip="30"]', scroll=False); time.sleep(3); say('fwd30', lat(), st()); tap('[data-skip="-15"]', scroll=False); time.sleep(3); say('back15', lat(), st())
    m = st()['map']; y = (m[1] + m[3]) / 2; w = m[2] - m[0]; M.drag(m[0] + w * .1 + M.OFF[0], y + M.OFF[1], m[0] + w * .6 + M.OFF[0], y + 40 + M.OFF[1], ms=1200, hold=300); time.sleep(.4); say('drag to 60%, thumb slipping 40 down', st()); time.sleep(4); say('4 s later', lat(), st()); shot(n + 'drag')
    M.press(m[0] + w * .25 + M.OFF[0], y + M.OFF[1]); time.sleep(4); say('tap at 25%', lat(), st())
    tap('.pc.main .pc-go', scroll=False); time.sleep(1.5); say('paused', st()); shot(n + 'paused'); tap('.pc.main .pc-go', scroll=False); time.sleep(3); say('on again', lat(), st())
    js("__au.find(a=>!a.paused)?.pause()"); time.sleep(1); say('stopped from outside', st()); tap('.pc.main .pc-go', scroll=False); time.sleep(3); say('one press', lat(), st())
    if W: say('at the end', W.hosts()); W.stop()
    d['errors'] = js('return __probe.errors')
def podscroll(p, d, n):
    """Thumb scrolls through the podcasts, down and up, on main and on the draft by turns, still and with one playing: how long the page is ever held."""
    import threading
    d['scroll'] = []; DR = M.SITE; PT = {}
    for r in range(3):
        for k, site in (('main', MAIN), ('draft', DR)):
            if k not in PT: M.PORT = 8400 + len(PT); PT[k] = M.PORT; q = M.Q(('127.0.0.1', M.PORT), M.H); q.daemon_threads = True; threading.Thread(target=q.serve_forever, daemon=True).start()
            M.PORT = PT[k]; M.SITE = site; again(PATH[p] + ('&' if '?' in PATH[p] else '?') + 's=%d' % r); time.sleep(3)
            js("const r=document.querySelector('#podcasts').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*1.1,behavior:'instant'});return 1"); time.sleep(2.5); js("__probe.gaps.length=0;window.__fr=[];let l=0;const f=t=>{if(l&&window.__y!==scrollY)__fr.push(Math.round(t-l));l=t;window.__y=scrollY;requestAnimationFrame(f)};requestAnimationFrame(f);return 1")
            y0 = js('return Math.round(scrollY)')
            for up in ((True, True, False, True, True, False) if p == 'watch' else (True, True, True, True, False, False, False)): swipe(.4, up, ms=220); time.sleep(.9)
            x = js("const fr=__fr.slice().sort((x,y)=>x-y);return{frames:fr.length,middle:fr[fr.length>>1],slow:fr.filter(x=>x>100),worst:fr[fr.length-1],y:Math.round(scrollY),blank:[...document.querySelectorAll('#podcasts img')].filter(i=>!i.naturalWidth).length,errors:__probe.errors.length}"); d['scroll'].append([r, k, y0, x]); print('  ', r, k, y0, x, flush=True)
    M.SITE = DR
STACK = '\n@media (min-width:40rem) and (max-width:48rem){.pc-s span{display:block;margin-left:0}}'
def overlap(p, d, n):
    """Do any words touch a button on the podcast cards: at rest and with each one playing, as it is and with the time on its own line."""
    d['o'] = []
    Q = "return[...document.querySelectorAll('.pods .pc')].map(c=>{const b=c.querySelector('.pc-go').getBoundingClientRect();return[c.querySelector('.pc-s').textContent.trim(),...['.pc-t','.pc-s'].map(s=>{const g=document.createRange();g.selectNodeContents(c.querySelector(s));const r=[...g.getClientRects()];return Math.max(...r.filter(q=>q.bottom>b.top&&q.top<b.bottom).map(q=>Math.round(q.right-b.left)),-999)}),Math.round(c.getBoundingClientRect().height)]})"
    for k in JOB.get('looks', ('as is', 'fixed')):
        M.ADD.clear(); M.ADD.update({'watch/index.html': '', 'index.html': '<style>' + STACK + '</style>' if k == 'fixed' else ''}); again(PATH[p] + ('&' if '?' in PATH[p] else '?') + 'o=' + k.replace(' ', '')); time.sleep(3); js(EAR)
        d['o'].append([k, 'rest', js('return innerWidth'), js(Q)]); js("document.querySelector('.pods').scrollIntoView({block:'start',behavior:'instant'});scrollBy(0,-80)"); time.sleep(1.5); shot(n + k.replace(' ', '') + '-rest'); tap("[data-k=\"0\"] .pc-go", scroll=False); time.sleep(4); d['o'].append([k, 'one on', js('return innerWidth'), js(Q)]); [ (js('document.querySelector(\'[data-k="%d"]\').scrollIntoView({block:"center",behavior:"instant"})' % i), time.sleep(1), tap('[data-k="%d"] .pc-go' % i, scroll=False), time.sleep(3), d['o'].append([k, '%d on' % i, js('return innerWidth'), js(Q)])) for i in ((1, 5) if p == 'watch' else (1,)) if JOB.get('looks')]; swipe(.3); time.sleep(1); shot(n + k.replace(' ', '') + '-on')
    print(*d['o'], sep='\n', flush=True); M.ADD.clear()
def hold(p, d, n):
    """A thumb that rests on a play button a moment too long: 0.1, 0.4, 0.7 and 1 second, as it is and with Safari's link preview switched off for it."""
    d['h'] = []
    for k, css in (('as is', ''),) if JOB.get('looks') else (('css', '<style>.pc-go{-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}</style>'), ('no link', '<script>addEventListener("load",()=>document.querySelectorAll(".pc-go").forEach(b=>{b.removeAttribute("href");b.tabIndex=0}))</script><style>.pc-go{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}</style>')):
        for ms in ((60, 400, 700, 1000) if JOB.get('looks') else (400, 700, 1000)):
            M.ADD.clear(); M.ADD.update({'index.html': css}); again(PATH[p] + '?h=%d%s' % (ms, k[0])); time.sleep(2.5); js(EAR); js("document.querySelector('[data-k=\"1\"]').scrollIntoView({block:'center',behavior:'instant'})"); time.sleep(1.5)
            b = js("const r=document.querySelector('[data-k=\"1\"] .pc-go').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]")
            M.touch({'type': 'pointerMove', 'duration': 0, 'x': b[0] + M.OFF[0], 'y': b[1] + M.OFF[1]}, {'type': 'pointerDown', 'button': 0}, {'type': 'pause', 'duration': ms}, {'type': 'pointerUp', 'button': 0}); time.sleep(2.5); shot(n + k.replace(' ', '') + '-%d' % ms)
            x = js("const m=document.querySelector('.pc.main');return[m&&m.className,__au.filter(a=>!a.paused).length,__pr.length]"); d['h'].append([k, ms, x]); print('  ', k, ms, x, flush=True)
    M.ADD.clear()
MODES = dict(hold=hold, overlap=overlap, pod8=pod8, podscroll=podscroll, opens=opens, oldkeep=oldkeep, keeptime=keeptime, fastopen=fastopen, fasttime=fasttime, twins=twins, visits=visits, poddrag=poddrag, podint=podint, pods=pods, thumb=thumb, strip3=strip3, flick=flick, flick2=flick2, last35=last35, upstrip=upstrip, turn=turn, clips9=clips9, v34=v34, climb=climb, closefix=closefix, strip2=strip2, lup3=lup3, tryfix=tryfix, lup=lup, luplive=luplive, cold=cold, mainhome=mainhome, mainpages=mainpages, bookfirst=bookfirst, held=held, rawback=rawback, stuck=stuck, ending=ending, homeback=homeback, backbtn=backbtn, cutshort=cutshort, opening=opening, ball=ball, clip=clip, evin=evin, book3=book3, blank=blank, hero=hero, evmap=evmap, mapshot=mapshot, livestory=livestory, sect=sect, cmap=cmap, live=live, count=count, spotonly=spotonly, menus=menus, player=player, opener=opener, tour=tour, film=film, intro=intro, mirrors=mirrors, arena=arena, walk=walk, again=again_tab, still=still, slow=slow, real=real, taps=taps, side=tour, ends=ends)
M.SITE = JOB.get('site', M.SITE); PATH['map'] = JOB.get('map', PATH['map']); t0 = time.time(); M.start()
for k in range(3):
    try: go('__blank', t=100); break
    except M.Silent as e: print(e, flush=True); shot(D + '-safari-late')
time.sleep(4); shot(D + '-safari-first') 
if JOB.get('side'): M.wda('POST', M.S[0] + '/orientation', {'orientation': 'LANDSCAPE'}); time.sleep(2)
for k in range(3):
    try: M.calibrate(); break
    except Exception as e: print('again:', e, flush=True); time.sleep(5)
if JOB.get('side') and M.OFF[1] < 10:                                # the touch never told where it landed: work the place out from the screen instead
    try: M.SZ.clear(); go('watch/'); time.sleep(3); M.OFF[:] = js(OFFJ, M.size()['width'], M.size()['height']); print('worked out', M.OFF, js('return[innerWidth,innerHeight]'), M.size(), flush=True)
    except Exception as e: print('could not work it out', e, flush=True)
for mode in JOB['modes']:
    if mode == 'still': sim('spawn', SIM['udid'], 'defaults', 'write', 'com.apple.Accessibility', 'ReduceMotionEnabled', '-bool', 'true')
    for p in JOB['pages']:
        if (mode in ('cmap', 'evmap', 'evin')) != (p.partition(':')[0] == 'map') or (mode == 'book3') != (p == 'bk') or (mode in ('ball', 'clip', 'intro') and p != JOB['pages'][0]): continue
        if mode == 'mirrors' and not p.startswith('home'): continue
        t = time.time(); p, _, v = p.partition(':'); d = R['pages'].setdefault(f'{p}{v}-{mode}', {}); n = f'{D}-{p}{v}-' + ('' if mode in ('tour', 'side', 'walk') else mode + '-'); k = len(M.loads)
        try: MODES[mode](p, d, n); print(mode, p, 'ok', round(time.time() - t), 's', flush=True)
        except Exception as e: traceback.print_exc(); d['error'] = str(e); shot(n + 'ERROR')
        d['loads'] = M.loads[k:]; d['t'] = [t, time.time()]
        R['shots'] = M.SHOTS; R['off'] = M.OFF; R['size'] = M.SZ; R['missing'] = M.served; json.dump(R, open(M.OUT + 'results.json', 'w'))
print('all done in', round(time.time() - t0), 's')
