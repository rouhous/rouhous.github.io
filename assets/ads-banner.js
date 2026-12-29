/* AdSense on rouhous.com — one fixed bottom banner on desktop plus one in-content unit.
   - Banner (desktop only, >=900px): a 728x90 strip pinned to the bottom of the viewport,
     never over the page's own bottom bar, with matching space at the end of the page.
     It is not created at all on phones and tablets.
   - In-content: one responsive unit after the page's first block (hero / page head / intro).
     The unit collapses completely when AdSense does not fill it, so it never leaves an
     empty gap on the page.
   Never loaded on exam papers, interactive tests, study screens, app shells or previews:
   those paths return early below. */
(function () {
  if (window.__adbInit) return;
  window.__adbInit = 1;

  var CLIENT = 'ca-pub-4398872382599598';
  var SLOT = '5508193417';

  /* Pages where an ad must never appear. Keep this list tight and explicit. */
  var OFF = /^\/(hero-preview|viewer|viewer-demo|counter|My-Exams|Easy-English|English-Foundation|Teacher-notebook|School-Teacher-Notebook-App)(\/|$)|^\/(sample-app-|homepage-sample)/;
  if (OFF.test(location.pathname)) return;
  if (document.body && document.body.hasAttribute('data-no-ads')) return;

  var css =
    '#adb{position:fixed;left:0;right:0;bottom:var(--adb-off,0px);z-index:35;display:flex;justify-content:center;align-items:center;' +
    'background:transparent;border-top:1px solid transparent;box-shadow:none;pointer-events:none;min-height:50px}' +
    '#adb.adb-live{pointer-events:auto;background:#fff;border-top-color:rgba(0,0,0,.08);box-shadow:0 -2px 10px rgba(0,0,0,.10)}' +
    '#adb .adb-slot{width:728px!important;max-width:100%!important;overflow:hidden}' +
    '#adb ins.adsbygoogle{display:block!important;width:100%!important}' +
    '.ad-inline{max-width:860px;margin:26px auto 6px;padding:0 16px;text-align:center}' +
    '.ad-inline ins.adsbygoogle{display:block;width:100%}' +
    '.ad-inline .ad-inline-lbl{display:none;font-size:11px;letter-spacing:.08em;color:#8a8f98;margin-bottom:6px}' +
    '.ad-inline.live .ad-inline-lbl{display:block}' +
    '.ad-inline.ad-inline-empty{display:none!important}';

  function el(tag, attrs) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function newSlot() {
    var ins = el('ins', { 'class': 'adsbygoogle' });
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-slot', SLOT);
    ins.setAttribute('data-ad-format', 'auto');
    return ins;
  }

  function watch(ins, onFilled, onGiveUp) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var status = ins.getAttribute('data-ad-status');
      if (status === 'filled') {
        clearInterval(timer);
        onFilled();
      } else if (status === 'unfilled' || tries >= 20) {
        clearInterval(timer);
        onGiveUp();
      }
    }, 500);
  }

  function banner() {
    /* Phones and tablets: no fixed banner at all. */
    if (!window.matchMedia('(min-width:900px)').matches) return;

    var bar = el('div', { id: 'adb', 'aria-label': 'إعلان' });
    var slot = el('div', { 'class': 'adb-slot' });
    var ins = newSlot();
    ins.setAttribute('data-ad-format', 'horizontal');
    ins.setAttribute('data-full-width-responsive', 'false');
    slot.appendChild(ins);
    bar.appendChild(slot);

    var spacer = el('div', { id: 'adb-spacer', 'aria-hidden': 'true' });
    spacer.style.height = '0';

    document.body.appendChild(bar);
    document.body.appendChild(spacer);

    function barOffset() {
      var t = document.querySelector('.tabbar');
      var h = 0;
      if (t) {
        var cs = window.getComputedStyle(t);
        if (cs.display !== 'none' && (cs.position === 'fixed' || cs.position === 'sticky')) {
          h = t.getBoundingClientRect().height;
        }
      }
      return Math.max(0, Math.round(h));
    }

    function place() {
      var off = barOffset();
      document.documentElement.style.setProperty('--adb-off', off + 'px');
      var h = Math.round(bar.getBoundingClientRect().height) || 90;
      spacer.style.height = (h + off) + 'px';
    }

    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}

    watch(ins, function () {
      bar.className = 'adb-live';
      place();
      window.addEventListener('resize', place);
      window.addEventListener('orientationchange', place);
    }, function () {
      bar.style.display = 'none';
      spacer.style.height = '0';
      document.documentElement.style.setProperty('--adb-off', '0px');
    });
  }

  function inline() {
    var main = document.querySelector('main');
    if (!main) return;
    var anchor = main.querySelector(':scope > section, :scope > header, :scope > div > section');
    var box = el('div', { 'class': 'ad-inline', 'aria-label': 'إعلان' });
    var lbl = el('div', { 'class': 'ad-inline-lbl' });
    lbl.innerHTML = '<span class="ar">إعلان</span><span class="en">Advertisement</span>';
    var ins = newSlot();
    ins.setAttribute('data-full-width-responsive', 'true');
    box.appendChild(lbl);
    box.appendChild(ins);

    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling);
    else main.insertBefore(box, main.firstChild);

    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}

    watch(ins, function () { box.className = 'ad-inline live'; }, function () {
      /* Not filled: collapse the whole unit so no empty space is left behind. */
      box.className = 'ad-inline ad-inline-empty';
      ins.style.display = 'none';
    });
  }

  function start() {
    var st = el('style', { id: 'adb-css' });
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
    banner();
    inline();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
