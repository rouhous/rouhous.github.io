import json, os, subprocess, urllib.request, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'library.json')
OUT = os.path.join(ROOT, 'assets', 'covers')
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36'}
os.makedirs(OUT, exist_ok=True)


def raw_get(url, out, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r:
                b = r.read()
            if len(b) > 2000:
                with open(out, 'wb') as f:
                    f.write(b)
                return True
        except Exception as e:
            print('retry', url, e, flush=True)
        time.sleep(2 + 3 * i)
    return False


def saturation(png):
    try:
        o = subprocess.run(['convert', png, '-colorspace', 'HSL', '-channel', 'G',
                            '-separate', '-format', '%[fx:mean]', 'info:'],
                           capture_output=True, text=True, timeout=60)
        return float(o.stdout.strip())
    except Exception:
        return 0.0


def pages_from_pdf(fid):
    """Fallback: download the PDF and render pages 1-3, take the first that looks like a cover."""
    pdf = '/tmp/doc.pdf'
    if not raw_get('https://drive.usercontent.google.com/download?id=%s&export=download&confirm=t' % fid, pdf):
        return None
    if open(pdf, 'rb').read(4) != b'%PDF':
        return None
    first = None
    for p in (1, 2, 3):
        base = '/tmp/pg%d' % p
        subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-r', '70', '-png', '-singlefile', pdf, base],
                       capture_output=True, timeout=300)
        png = base + '.png'
        if not os.path.exists(png):
            continue
        if first is None:
            first = png
        if saturation(png) >= 0.06:
            return png
    return first


def main():
    data = json.load(open(DATA, encoding='utf-8'))
    items = data['items']
    made = skipped = failed = 0
    for n, it in enumerate(items, 1):
        fid = it['f']
        rel = 'assets/covers/%s.webp' % fid
        dest = os.path.join(ROOT, rel)
        if os.path.exists(dest) and os.path.getsize(dest) > 1500:
            it['img'] = rel
            skipped += 1
            continue
        png = '/tmp/thumb.png'
        if os.path.exists(png):
            os.remove(png)
        ok = raw_get('https://drive.google.com/thumbnail?id=%s&sz=w800' % fid, png)
        if ok and open(png, 'rb').read(4) != b'\x89PNG':
            ok = False
        if not ok:
            alt = pages_from_pdf(fid)
            if alt:
                png = alt
                ok = True
        if ok and saturation(png) < 0.04:
            alt = pages_from_pdf(fid)
            if alt:
                png = alt
        if not ok:
            print('FAIL', fid, it.get('t'), flush=True)
            failed += 1
            continue
        subprocess.run(['cwebp', '-quiet', '-q', '78', '-resize', '400', '0', png, '-o', dest],
                       capture_output=True, timeout=120)
        if os.path.exists(dest) and os.path.getsize(dest) > 1500:
            it['img'] = rel
            made += 1
        else:
            failed += 1
            print('WEBP-FAIL', fid, flush=True)
        if made and made % 25 == 0:
            print('progress', made, '/', len(items), flush=True)
    json.dump(data, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('done made=%d skipped=%d failed=%d total=%d' % (made, skipped, failed, len(items)), flush=True)


main()
