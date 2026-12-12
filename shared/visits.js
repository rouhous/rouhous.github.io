/* Internal visit counter: one row per page view, sent after the page is idle.
   No cookies, no third-party request, and it never blocks or slows the page:
   every failure is swallowed, and the request is fire-and-forget.
   Shared by every site in the family (My Exams, the main site and its app
   pages, the English Journey site). `site` is derived from the path so one
   copy of this file serves them all; `ref` records when a visit came from
   another page of ours. */
(function () {
  try {
    var C = window.MX_VISITS;
    if (!C || !C.enabled || !C.key) return;
    /* Crawlers and preview fetchers are not students: skip them entirely so the
       dashboard counts people only. */
    var UA = navigator.userAgent || '';
    if (/bot|crawl|spider|slurp|googlebot|bingbot|yandex|baidu|duckduck|ahrefs|semrush|mj12|dotbot|petalbot|applebot|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|curl|wget|python-requests|python-urllib|go-http|java/|okhttp|axios|scrapy|phantom|selenium|puppeteer|playwright|pingdom|uptime/i.test(UA)) return;
    if (navigator.webdriver) return;
    var pp = location.pathname;
    /* Never count the dashboard itself, nor the throwaway probe paths. */
    if (/\/analytics\.html$/.test(pp) || /\/(selftest|probe-js)$/.test(pp)) return;
    var LS = 'mx-vid';
    var vid;
    try { vid = localStorage.getItem(LS); } catch (e) {}
    if (vid && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(vid)) vid = null;
    if (!vid) {
      /* public.visits.device is a uuid column, so the fallback must build a
         real v4 string (8-4-4-4-12 hex, version 4, variant 8..b). */
      if (window.crypto && crypto.randomUUID) {
        vid = crypto.randomUUID();
      } else {
        var hex = '0123456789abcdef', u = '';
        for (var i = 0; i < 36; i++) {
          if (i === 8 || i === 13 || i === 18 || i === 23) { u += '-'; continue; }
          if (i === 14) { u += '4'; continue; }
          if (i === 19) { u += hex.charAt(8 + Math.floor(Math.random() * 4)); continue; }
          u += hex.charAt(Math.floor(Math.random() * 16));
        }
        vid = u;
      }
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(vid)) vid = null;
      try { localStorage.setItem(LS, vid); } catch (e) {}
    }
    var q = new URLSearchParams(location.search);

    function site() {
      if (C.site) return C.site;
      if (/^\/My-Exams\//.test(pp)) return 'myexams';
      if (/^\/English-Foundation\//.test(pp)) return 'english';
      if (/^\/beehive\//.test(pp)) return 'beehive';
      if (/^\/School-Teacher-Notebook-App\//.test(pp)) return 'notebook';
      if (/\/apps\/jahez-lildaftar\.html$/.test(pp)) return 'daftar';
      if (/\/apps\/jahez-linoor\.html$/.test(pp)) return 'extension';
      if (/\/apps\/my-english-journey\.html$/.test(pp)) return 'english';
      return 'main';
    }

    /* A referrer from our own host means the visitor moved between our pages. */
    function ref() {
      var r = document.referrer || '';
      if (!r) return null;
      try {
        var u = new URL(r);
        if (u.origin !== location.origin) return null;
        var p = u.pathname + u.search;
        if (p === location.pathname + location.search) return null;
        return p.slice(0, 300);
      } catch (e) { return null; }
    }

    function tab() {
      var b = document.body ? document.body.getAttribute('data-tab') : '';
      if (b) return b;
      var h = (location.hash || '').replace(/^#/, '').split('/');
      if (/^t[12]$/.test(h[0])) {
        var sec = h[1] || '';
        if (sec === 'train') return 't' + h[0].slice(1) + '-train';
        if (sec === 'rev') return 't' + h[0].slice(1) + '-rev';
        if (sec === 'papers') return 't' + h[0].slice(1) + '-papers';
        return h[0];
      }
      var p = location.pathname;
      if (/paper\.html$/.test(p)) return 'paper';
      if (/past-exams\.html$/.test(p)) return 'past';
      if (/papers\.html$/.test(p)) return 'papers';
      if (/revision\//.test(p)) return 'revision';
      if (/lesson\.html$/.test(p)) return 'lesson';
      if (/unit\.html$/.test(p)) return 'unit';
      if (/subject\.html$/.test(p)) return 'subject';
      if (/term\.html$/.test(p)) return 'term';
      if (/grade\.html$/.test(p)) return 'grade';
      if (/ztest\.html$/.test(p)) return 'ztest';
      if (/train\.html$/.test(p)) return 'train';
      if (/analytics\.html$/.test(p)) return 'analytics';
      if (/^\/My-Exams\/(index\.html)?$/.test(p)) return 'home';
      return 'page';
    }

    var row = {
      path: pp + location.search,
      grade: Number(q.get('grade')) || (document.body && Number(document.body.getAttribute('data-grade'))) || null,
      subject: q.get('subject') || (document.body && document.body.getAttribute('data-subject')) || null,
      tab: tab(),
      device: vid
    };
    var rowFull = {};
    for (var k in row) rowFull[k] = row[k];
    rowFull.site = site();
    var rf = ref();
    if (rf) rowFull.ref = rf;

    var headers = { 'Content-Type': 'application/json', apikey: C.key, Authorization: 'Bearer ' + C.key, Prefer: 'return=minimal' };
    var url = C.url.replace(/\/$/, '') + '/rest/v1/' + (C.table || 'visits');

    /* Until the extra columns exist in the table, PostgREST rejects the row;
       fall back to the base columns so no visit is lost. */
    function post(payload, retry) {
      try {
        fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(payload), keepalive: true })
          .then(function (r) {
            if (!r.ok && retry && (r.status === 400 || r.status === 404 || r.status === 409)) post(row, false);
          })
          .catch(function () { if (retry) post(row, false); });
      } catch (e) { if (retry) post(row, false); }
    }
    function send() { post(rowFull, true); }

    if ('requestIdleCallback' in window) requestIdleCallback(send, { timeout: 3000 });
    else setTimeout(send, 1200);
  } catch (e) {}
})();
