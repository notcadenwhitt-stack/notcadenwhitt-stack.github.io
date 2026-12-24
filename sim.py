"""Pick and boot an iPhone simulator. python3 sim.py boot small|normal|large  -> writes sim.json"""
import json, re, subprocess, sys
WANT = {'small': [r'iPhone SE', r'iPhone 1[2-9] mini', r'iPhone 1\de$'], 'normal': [r'iPhone 1\d$', r'iPhone 1\d Pro$'], 'large': [r'iPhone 1\d Pro Max$', r'iPhone 1\d Plus$', r'iPhone Air$'], 'ipad': [r'iPad mini', r'iPad Air 11', r'iPad Pro 11', r'iPad']}
def sh(*a): return subprocess.run(a, capture_output=True, text=True)
def pick(size):
    D = json.loads(sh('xcrun', 'simctl', 'list', '-j', 'devices', 'available').stdout)['devices']
    runs = sorted((r for r in D if 'iOS' in r and D[r]), key=lambda r: [int(x) for x in re.findall(r'\d+', r)], reverse=True)
    if size == 'small':
        T = json.loads(sh('xcrun', 'simctl', 'list', '-j', 'devicetypes').stdout)['devicetypes']
        t = [t for t in T if 'iPhone SE (3rd' in t['name']]
        if t and runs:
            r = sh('xcrun', 'simctl', 'create', 'SE', t[0]['identifier'], runs[0]); u = r.stdout.strip(); print(u, r.stderr[:200])
            if u: return dict(udid=u, name=t[0]['name'], version='.'.join(re.findall(r'\d+', runs[0].split('iOS')[-1])))
    for w in WANT[size]:
        for r in runs:
            m = [d for d in D[r] if re.search(w, d['name'])]
            if m: d = sorted(m, key=lambda d: d['name'])[-1]; return dict(udid=d['udid'], name=d['name'], version='.'.join(re.findall(r'\d+', r.split('iOS')[-1])))
if __name__ == '__main__':
    try: d = json.load(open('sim.json'))
    except OSError: d = pick(sys.argv[2]); json.dump(d, open('sim.json', 'w'))
    print(d, flush=True); sh('xcrun', 'simctl', 'boot', d['udid']); print(sh('xcrun', 'simctl', 'bootstatus', d['udid'], '-b').stdout[-300:], flush=True)
