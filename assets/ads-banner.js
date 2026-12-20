/* Fixed bottom ad banner for rouhous.com.
   Mirrors the app-style banner: a 320x50 strip on phones, a 728x90 strip centred on desktop,
   pinned to the bottom of the viewport, never over the page's own bottom bar, with the page
   given matching space at the end so nothing is hidden behind it.
   The banner only shows itself when AdSense actually fills the slot. */
(function () {
  if (window.__adbInit) return;
  window.__adbInit = 1;

  var CLIENT = 'ca-pub-4398872382599598';
  var css =
    '#adb{position:fixed;left:0;right:0;bottom:var(--adb-off,0px);z-index:35;display:flex;justify-content:center;align-items:center;' +
    'background:transparent;border-top:1px solid transparent;box-shadow:none;pointer-events:none;min-height:50px}' +
    '#adb.adb-live{pointer-events:auto;background:#fff;border-top-color:rgba(0,0,0,.08);box-shadow:0 -2px 10px rgba(0,0,0,.10)}' +
    '#adb .adb-slot{width:320px!important;max-width:100%!important;height:50px!important;overflow:hidden}' +
    '#adb ins.adsbygoogle{display:block!important;width:320px!important;height:50px!important}' +
    '@media (min-width:900px){#adb{min-height:90px}' +
    '#adb .adb-slot{width:728px!important;height:90px!important}' +
    '#adb ins.adsbygoogle{width:728px!important;height:90px!important}}';

  function start() {
    var st = document.createElement('style');
    st.id = 'adb-css';
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);

    var bar = document.createElement('div');
    bar.id = 'adb';
    bar.setAttribute('aria-label', 'إعلان');
    var slot = document.createElement('div');
    slot.className = 'adb-slot';
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'false');
    /* To start serving: add data-ad-slot="<ad unit id>" on the ins above
       (AdSense > Ads > By ad unit > Display). */
    slot.appendChild(ins);
    bar.appendChild(slot);

    var spacer = document.createElement('div');
    spacer.id = 'adb-spacer';
    spacer.setAttribute('aria-hidden', 'true');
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
      var h = Math.round(bar.getBoundingClientRect().height) || (window.innerWidth >= 900 ? 90 : 50);
      spacer.style.height = (h + off) + 'px';
    }

    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}

    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (ins.getAttribute('data-ad-status') === 'filled') {
        clearInterval(timer);
        bar.className = 'adb-live';
        place();
        window.addEventListener('resize', place);
        window.addEventListener('orientationchange', place);
      } else if (tries >= 8) {
        clearInterval(timer);
        bar.style.display = 'none';
        spacer.style.height = '0';
        document.documentElement.style.setProperty('--adb-off', '0px');
      }
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
