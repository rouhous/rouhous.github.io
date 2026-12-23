import json, os, subprocess, time, sys

items = json.load(open('guides14/manifest.json', encoding='utf-8'))
os.makedirs('/tmp/dl', exist_ok=True)
os.makedirs('assets/covers', exist_ok=True)

def pdf_ok(p):
    try:
        return open(p, 'rb').read(4) == b'%PDF'
    except Exception:
        return False

def sat(png):
    o = subprocess.run(['convert', png, '-colorspace', 'HSL', '-channel', 'G',
                        '-separate', '-format', '%[fx:mean]', 'info:'],
                       capture_output=True, text=True)
    try:
        return float(o.stdout.strip())
    except Exception:
        return 1.0

def cover(pdf, tag):
    first = None
    for p in (1, 2, 3):
        base = '/tmp/cv'
        for f in (base + '.png',):
            if os.path.exists(f):
                os.remove(f)
        subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-r', '70', '-png',
                        '-singlefile', pdf, base], capture_output=True, timeout=300)
        png = base + '.png'
        if not os.path.exists(png):
            continue
        if first is None:
            first = png
        if sat(png) >= 0.06:
            first = png
            break
    if not first:
        return False
    out = 'assets/covers/%s.webp' % tag
    subprocess.run(['cwebp', '-quiet', '-q', '78', '-resize', '400', '0', first, '-o', out],
                   capture_output=True, timeout=180)
    return os.path.exists(out) and os.path.getsize(out) > 1500

ok, bad = [], []
for i, it in enumerate(items, 1):
    pdf = '/tmp/dl/' + it['file']
    got = False
    for attempt in range(3):
        r = subprocess.run(['curl', '-fL', '--retry', '3', '--retry-all-errors',
                            '--connect-timeout', '30', '-m', '900', '-o', pdf, it['url']],
                           capture_output=True)
        if r.returncode == 0 and pdf_ok(pdf):
            got = True
            break
        time.sleep(5)
    if not got:
        bad.append((it['nb'], 'download'))
        print('FAIL download', it['nb'], flush=True)
        continue
    it['mb'] = round(os.path.getsize(pdf) / 1048576.0, 1)
    if subprocess.run(['gh', 'release', 'view', it['tag']], capture_output=True).returncode != 0:
        subprocess.run(['gh', 'release', 'create', it['tag'], '--title', it['nb'],
                        '--notes', 'Ministry teacher guide, hosted here because it is too big for the Drive upload limit. Source: ' + it['url']],
                       capture_output=True)
    up = subprocess.run(['gh', 'release', 'upload', it['tag'], pdf, '--clobber'], capture_output=True, text=True)
    if up.returncode != 0:
        bad.append((it['nb'], 'upload'))
        print('FAIL upload', it['nb'], up.stderr[:200], flush=True)
        continue
    c = cover(pdf, it['tag'])
    it['img'] = 'assets/covers/%s.webp' % it['tag'] if c else None
    ok.append(it['nb'])
    print('%d/%d %s %.1fMB cover=%s' % (i, len(items), it['nb'], it['mb'], c), flush=True)
    try:
        os.remove(pdf)
    except Exception:
        pass

json.dump(items, open('guides14/manifest.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('done ok=%d bad=%d' % (len(ok), len(bad)), flush=True)
print('bad:', bad, flush=True)
if bad:
    sys.exit(1)
