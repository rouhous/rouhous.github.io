/* Visitor counter for the main site (rouhous.com).
   Counts each device once ever and once per day on the free anonymous counter the
   family already uses (abacus.jasoncameron.dev); no cookies, no identifier, no
   personal data — a bare increment only, and nothing is sent if storage is blocked.
   The owner's device is excluded: open any page once with ?owner=1 on that device
   (e.g. https://rouhous.com/?owner=1) and it is never counted again.
   The numbers are shown on /counter. */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('owner') === '1') {
      try { localStorage.setItem('rh-owner', '1'); } catch (e) {}
      q.delete('owner');
      try {
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash);
      } catch (e) {}
    }
    var store = window.localStorage;
    store.getItem('rh-probe');           /* throws when storage is blocked */
    if (store.getItem('rh-owner')) return;
    if (navigator.webdriver) return;
    var UA = navigator.userAgent || '';
    if (/bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|pingdom|uptime|curl|wget|python-|go-http|java\/|okhttp|axios/i.test(UA)) return;
    var pp = location.pathname;
    if (/^\/(counter|analytics)(\.html)?$/.test(pp)) return;
    function dayKey(d) {
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return '' + d.getFullYear() + m + day;
    }
    var today = dayKey(new Date());
    var base = 'https://abacus.jasoncameron.dev/hit/rouhous2026/';
    function hit(key) {
      try {
        return fetch(base + key, { cache: 'no-store' }).then(function (r) { return r.ok; }).catch(function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    }
    if (!store.getItem('rh-dev-ever')) {
      hit('devices').then(function (ok) { if (ok) { try { store.setItem('rh-dev-ever', today); } catch (e) {} } });
    }
    if (store.getItem('rh-counted') !== today) {
      Promise.all([hit('entries'), hit('day-' + today)]).then(function (rs) {
        if (rs[0] && rs[1]) { try { store.setItem('rh-counted', today); } catch (e) {} }
      });
    }
  } catch (e) {}
})();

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

/* Download counters for the app cards (rouhous.com).
   One number per app, increased when a visitor presses a download button — not
   when the page is opened. It uses the same free anonymous counter the site
   already uses for visits (abacus.jasoncameron.dev), the same namespace, with
   one key per app: dl-<app>. Nothing personal is sent; a bare increment only.
   The owner's device is excluded with the same flag visits.js uses: open any
   page once with ?owner=1 (e.g. https://rouhous.com/downloads?owner=1) and that
   device is never counted again.
   The number is written on each download card in the page's language. */
(function () {
  try {
    var NS = 'rouhous2026';
    var BASE = 'https://abacus.jasoncameron.dev/';
    var APPS = [
      { key: 'exams', re: /jahez[-_ ]?exams|myexams/i },
      { key: 'rihlati', re: /rihlati/i },
      { key: 'daftar', re: /jahez[-_ ]?lildaftar|addons\/daftar\//i },
      { key: 'school', re: /school[-_ ]?notebook/i }
    ];
    var ICON = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>';
    var counts = {};
    var owner = false;
    var canCount = true;

    try {
      var q = new URLSearchParams(location.search);
      if (q.get('owner') === '1') { try { localStorage.setItem('rh-owner', '1'); } catch (e) {} }
      owner = !!localStorage.getItem('rh-owner');
    } catch (e) {}
    if (owner) canCount = false;
    if (navigator.webdriver) canCount = false;
    var UA = navigator.userAgent || '';
    if (/bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|pingdom|uptime|curl|wget|python-|go-http|java\/|okhttp|axios/i.test(UA)) canCount = false;

    function appOf(href) {
      if (!/\.apk(\?|#|$)/i.test(href)) return null;
      for (var i = 0; i < APPS.length; i++) { if (APPS[i].re.test(href)) return APPS[i].key; }
      return null;
    }
    function num(n, loc) {
      try { return n.toLocaleString(loc); } catch (e) { return String(n); }
    }
    function en(n) { return n === 1 ? '1 download' : num(n, 'en-US') + ' downloads'; }
    function ar(n) {
      if (n === 1) return 'تنزيل واحد';
      if (n === 2) return 'تنزيلان';
      var d = num(n, 'ar-OM');
      if (n >= 3 && n <= 10) return d + ' تنزيلات';
      if (n >= 11 && n <= 99) return d + ' تنزيلًا';
      return d + ' تنزيل';
    }
    function get(key) {
      try {
        return fetch(BASE + 'get/' + NS + '/' + key, { cache: 'no-store' })
          .then(function (r) {
            /* A counter that nobody has used yet does not exist on the service
               and answers 404; that is zero downloads, not a failure. */
            if (r.status === 404) return 0;
            return r.ok ? r.json().then(function (j) { return (j && typeof j.value === 'number') ? j.value : null; }) : null;
          })
          .catch(function () { return null; });
      } catch (e) { return Promise.resolve(null); }
    }
    function hit(key) {
      try {
        fetch(BASE + 'hit/' + NS + '/' + key, { cache: 'no-store', keepalive: true }).catch(function () {});
      } catch (e) {}
    }
    function paint(app, n) {
      var nodes = document.querySelectorAll('.dl-count[data-dl-app="' + app + '"]');
      for (var i = 0; i < nodes.length; i++) {
        var e = nodes[i];
        var a = e.querySelector('.ar'), b = e.querySelector('.en');
        if (a) a.textContent = ar(n);
        if (b) b.textContent = en(n);
        e.removeAttribute('hidden');
      }
    }
    function style() {
      var s = document.createElement('style');
      s.textContent = '.dl-count{display:inline-flex;align-items:center;gap:5px;flex-basis:100%;font-size:.8rem;font-weight:600;line-height:1.6;opacity:.75;color:inherit}.dl-count[hidden]{display:none}.dl-count svg{flex:none;opacity:.9}';
      document.head.appendChild(s);
    }
    function mount() {
      var links = document.querySelectorAll('a[href]');
      var found = {};
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        var app = appOf(a.getAttribute('href') || '');
        if (!app) continue;
        var box = a.parentNode;
        if (!box || box.querySelector('.dl-count[data-dl-app="' + app + '"]')) continue;
        var span = document.createElement('span');
        span.className = 'dl-count';
        span.setAttribute('data-dl-app', app);
        span.setAttribute('hidden', '');
        span.innerHTML = ICON + '<span class="en"></span><span class="ar"></span>';
        box.appendChild(span);
        found[app] = 1;
      }
      return found;
    }
    var last = {};
    document.addEventListener('click', function (ev) {
      if (!canCount) return;
      var t = ev.target;
      var a = t && t.closest ? t.closest('a[href]') : null;
      if (!a) return;
      var app = appOf(a.getAttribute('href') || '');
      if (!app) return;
      var now = Date.now();
      if (last[app] && now - last[app] < 3000) return;
      last[app] = now;
      hit('dl-' + app);
      if (typeof counts[app] === 'number') { counts[app] = counts[app] + 1; paint(app, counts[app]); }
      setTimeout(function () {
        get('dl-' + app).then(function (n) { if (typeof n === 'number') { counts[app] = n; paint(app, n); } });
      }, 1500);
    }, true);

    function init() {
      style();
      var found = mount();
      Object.keys(found).forEach(function (app) {
        get('dl-' + app).then(function (n) { if (typeof n === 'number') { counts[app] = n; paint(app, n); } });
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  } catch (e) {}
})();
