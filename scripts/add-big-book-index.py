"""Point one book in noor-book-indexes at a GitHub release asset.

Used by .github/workflows/big-book-release.yml for ministry PDFs that are too big
for the Drive library. Idempotent: re-running rewrites the same entry.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_DIR = os.path.join(ROOT, 'noor-book-indexes')


def read_pages(path):
    pages = 0
    for line in open(path, encoding='utf-8', errors='replace'):
        m = re.match(r'Pages:\s+(\d+)', line)
        if m:
            pages = int(m.group(1))
    return pages


def main():
    bid = os.environ['BOOK_ID']
    tag = os.environ['TAG']
    repo = os.environ['GITHUB_REPOSITORY']
    book_url = os.environ['BOOK_URL']
    pdfinfo = os.environ.get('PDFINFO', '/tmp/book/pdfinfo.txt')
    pages = read_pages(pdfinfo)
    if pages <= 0:
        print('could not read the page count from', pdfinfo)
        return 1

    pdf = 'https://github.com/%s/releases/download/%s/%s.pdf' % (repo, tag, bid)
    note = ('Hosted as a GitHub release asset: this PDF is too big for the Drive library, so the '
            'ministry file is mirrored in the release "%s". Source: %s' % (tag, book_url))

    index = {
        "book": bid,
        "name": os.environ.get('BOOK_NAME', bid),
        "grade": int(os.environ.get('BOOK_GRADE', '1')),
        "subject": os.environ.get('BOOK_SUBJECT', 'arabic'),
        "part": int(os.environ.get('BOOK_PART', '1')),
        "kind": os.environ.get('BOOK_KIND', 'student'),
        "pages": pages,
        "readable": False,
        "source": "ministry",
        "note": note,
        "units": [],
        "lessons": []
    }
    ipath = os.path.join(INDEX_DIR, 'index_%s.json' % bid)
    with open(ipath, 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, indent=2)
        f.write('\n')

    mpath = os.path.join(INDEX_DIR, 'manifest.json')
    manifest = json.load(open(mpath, encoding='utf-8'))
    entry = {
        "id": bid,
        "grade": index['grade'],
        "subject": index['subject'],
        "part": index['part'],
        "kind": index['kind'],
        "pages": pages,
        "readable": False,
        "lessons": 0,
        "file": 'index_%s.json' % bid,
        "pdf_source": book_url,
        "pdf": pdf,
        "source": "ministry"
    }
    books = [b for b in manifest['books'] if b.get('id') != bid]
    books.append(entry)
    manifest['books'] = books
    manifest['count'] = len(books)
    manifest['updated'] = '2026-12-20'
    with open(mpath, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('index written:', ipath, 'pages', pages)
    print('manifest now lists', len(books), 'books')
    print('download link:', pdf)
    return 0


if __name__ == '__main__':
    sys.exit(main())
