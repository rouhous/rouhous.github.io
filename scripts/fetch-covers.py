import json, os, subprocess, urllib.request, urllib.error, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'library.json')
OUT = os.path.join(ROOT, 'assets', 'covers')
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36'}
os.makedirs(OUT, exist_ok=True)
PDF_BUDGET = 80
MAX_MB = 1200
pdf_used = 0


def fetch(url, out, tries=2, timeout=45):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                b = r.read()
            if len(b) > 2000:
                with open(out, 'wb') as f:
                    f.write(b)
                return b
        except Exception as e:
            print('miss', url.split('?')[0], e, flush=True)
        time.sleep(1 + i)
    return None


def saturation(png):
    try:
        o = subprocess.run(['convert', png, '-colorspace', 'HSL', '-channel', 'G',
                            '-separate', '-format', '%[fx:mean]', 'info:'],
                           capture_output=True, text=True, timeout=60)
        return float(o.stdout.strip())
    except Exception:
        return 1.0


def page_from_pdf(fid, want_pages):
    """Big books have no Drive thumbnail: download the PDF and render the first pages."""
    global pdf_used
    if pdf_used >= PDF_BUDGET:
        return None
    pdf = '/tmp/doc.pdf'
    t0 = time.time()
    b = fetch('https://drive.usercontent.google.com/download?id=%s&export=download&confirm=t' % fid, pdf, tries=1, timeout=600)
    if not b or b[:4] != b'%PDF':
        return None
    pdf_used += 1
    print('pdf %s %.0fMB %.0fs' % (fid, len(b) / 1048576.0, time.time() - t0), flush=True)
    first = None
    try:
        for p in want_pages:
            base = '/tmp/pg%d' % p
            subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-r', '70', '-png', '-singlefile', pdf, base],
                           capture_output=True, timeout=600)
            png = base + '.png'
            if not os.path.exists(png):
                continue
            if first is None:
                first = png
            if saturation(png) >= 0.06:
                return png
    finally:
        try:
            os.remove(pdf)
        except Exception:
            pass
    return first


def main():
    data = json.load(open(DATA, encoding='utf-8'))
    items = data['items']
    made = skipped = none = 0
    for it in items:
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
        b = fetch('https://drive.google.com/thumbnail?id=%s&sz=w800' % fid, png, tries=1)
        if not b or b[:4] != b'\x89PNG':
            b = fetch('https://lh3.googleusercontent.com/d/%s=w800' % fid, png, tries=1)
        ok = bool(b) and b[:4] == b'\x89PNG'
        if ok and saturation(png) < 0.05 and (it.get('mb') or 9999) <= MAX_MB:
            alt = page_from_pdf(fid, (1, 2, 3))
            if alt:
                png = alt
        elif not ok and (it.get('mb') or 9999) <= MAX_MB:
            alt = page_from_pdf(fid, (1, 2, 3))
            if alt:
                png = alt
                ok = True
        if not ok:
            none += 1
            continue
        subprocess.run(['cwebp', '-quiet', '-q', '78', '-resize', '400', '0', png, '-o', dest],
                       capture_output=True, timeout=120)
        if os.path.exists(dest) and os.path.getsize(dest) > 1500:
            it['img'] = rel
            made += 1
            print('made %d (%s)' % (made, rel), flush=True)
        else:
            none += 1
    json.dump(data, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('done made=%d skipped=%d none=%d pdf=%d total=%d' % (made, skipped, none, pdf_used, len(items)), flush=True)


main()
