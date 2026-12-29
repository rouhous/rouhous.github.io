/* بوابة المعلم / بوابة الطالب — محرّك واحد لبوابتين.
   يقرأ data/portal-index.json ولا يعرض إلا ما هو موجود فيه فعلًا. */
(function () {
  'use strict';

  var qs = new URLSearchParams(location.search);
  var MODE = qs.get('portal') === 'student' ? 'student'
           : (qs.get('portal') === 'teacher' ? 'teacher'
           : (document.body.getAttribute('data-portal') || 'teacher'));
  /* الفهرس أولًا من الموقع، وإن لم يوجد (معاينة) من نسخته المنشورة على درايف */
  var DATA_LIST = [
    (window.PORTAL_IDX || '../data/portal-index%20(8).json'),
    '../data/portal-index.json',
    'https://drive.usercontent.google.com/download?id=148uqHZFHv8dDXVPsALT9jUJJ9mo46Aqc&export=download'
  ];
  var PAGE = 48;

  var SUBJ = {
    arabic:      { ar: 'اللغة العربية', en: 'Arabic', c1: '#1f6b57', c2: '#123f34', icon: 'book' },
    islamic:     { ar: 'التربية الإسلامية', en: 'Islamic education', c1: '#17566b', c2: '#0e3442', icon: 'mosque' },
    english:     { ar: 'اللغة الإنجليزية', en: 'English', c1: '#2b5d8c', c2: '#173a5c', icon: 'speech' },
    math:        { ar: 'الرياضيات', en: 'Mathematics', c1: '#8a6520', c2: '#5b420f', icon: 'calc' },
    math_basic:  { ar: 'الرياضيات الأساسية', en: 'Basic mathematics', c1: '#8a6520', c2: '#5b420f', icon: 'calc' },
    math_adv:    { ar: 'الرياضيات المتقدمة', en: 'Advanced mathematics', c1: '#8a6520', c2: '#5b420f', icon: 'calc' },
    science:     { ar: 'العلوم', en: 'Science', c1: '#2a6b4f', c2: '#17402f', icon: 'atom' },
    physics:     { ar: 'الفيزياء', en: 'Physics', c1: '#3b4d8f', c2: '#232f5c', icon: 'atom' },
    chemistry:   { ar: 'الكيمياء', en: 'Chemistry', c1: '#7a3f72', c2: '#4d2448', icon: 'flask' },
    biology:     { ar: 'الأحياء', en: 'Biology', c1: '#4a7a2a', c2: '#2c4a17', icon: 'atom' },
    env:         { ar: 'العلوم البيئية', en: 'Environmental science', c1: '#2f7a6a', c2: '#1a4a40', icon: 'leaf' },
    social:      { ar: 'الدراسات الاجتماعية', en: 'Social studies', c1: '#6b5a2a', c2: '#443818', icon: 'globe' },
    watan:       { ar: 'هذا وطني', en: 'This is my homeland', c1: '#6b5a2a', c2: '#443818', icon: 'globe' },
    history:     { ar: 'التاريخ', en: 'History', c1: '#6b5a2a', c2: '#443818', icon: 'globe' },
    world:       { ar: 'العالم من حولي', en: 'The world around me', c1: '#6b5a2a', c2: '#443818', icon: 'globe' },
    geography:   { ar: 'الجغرافيا', en: 'Geography', c1: '#6b5a2a', c2: '#443818', icon: 'globe' },
    it:          { ar: 'تقنية المعلومات', en: 'Information technology', c1: '#2d5f7a', c2: '#1a3b4d', icon: 'cpu' },
    pe:          { ar: 'الرياضة المدرسية', en: 'Physical education', c1: '#2f6b3a', c2: '#1a4022', icon: 'ball' },
    art:         { ar: 'الفنون', en: 'Arts', c1: '#8a3a5a', c2: '#572337', icon: 'palette' },
    music:       { ar: 'المهارات الموسيقية', en: 'Music', c1: '#4a3a7a', c2: '#2c2250', icon: 'note' },
    life:        { ar: 'المهارات الحياتية', en: 'Life skills', c1: '#7a4a3a', c2: '#4d2c22', icon: 'heart' },
    career:      { ar: 'التوجيه المهني', en: 'Career guidance', c1: '#5a4a7a', c2: '#372c4d', icon: 'brief' },
    citizenship: { ar: 'الهوية والمواطنة', en: 'Citizenship', c1: '#7a5a2a', c2: '#4a3618', icon: 'globe' },
    business:    { ar: 'دراسات الأعمال', en: 'Business studies', c1: '#5a4a2a', c2: '#372d18', icon: 'brief' },
    economics:   { ar: 'الاقتصاد', en: 'Economics', c1: '#6b4a2a', c2: '#402c18', icon: 'coins' },
    french:      { ar: 'اللغة الفرنسية', en: 'French', c1: '#3a4f8a', c2: '#222f56', icon: 'speech' },
    german:      { ar: 'اللغة الألمانية', en: 'German', c1: '#4a3f7a', c2: '#2c2550', icon: 'speech' },
    chinese:     { ar: 'اللغة الصينية', en: 'Chinese', c1: '#8a3f3f', c2: '#5a2626', icon: 'speech' },
    exams:       { ar: 'الامتحانات', en: 'Exams', c1: '#46586a', c2: '#2a3641', icon: 'doc' },
    general:     { ar: 'عام', en: 'General', c1: '#46586a', c2: '#2a3641', icon: 'doc' }
  };

  var TYPES = {
    books:        { ar: 'كتب المناهج', en: 'Curriculum books' },
    guides:       { ar: 'أدلة المعلم', en: "Teacher's guides" },
    assess:       { ar: 'وثائق التقويم', en: 'Assessment documents' },
    exams:        { ar: 'اختبارات', en: 'Exams' },
    activities:   { ar: 'أنشطة', en: 'Activities' },
    interactive:  { ar: 'أنشطة تفاعلية', en: 'Interactive activities' },
    shortq:       { ar: 'أسئلة قصيرة', en: 'Short questions' },
    plans:        { ar: 'تحاضير', en: 'Lesson plans' },
    revisions:    { ar: 'مراجعات', en: 'Revision' },
    unclassified: { ar: 'غير مصنّف', en: 'Unclassified' }
  };

  var TEACHER_TYPES = ['books', 'guides', 'assess', 'exams', 'activities', 'interactive', 'shortq', 'plans', 'revisions', 'unclassified'];
  var STUDENT_TYPES = ['exams', 'activities', 'interactive', 'shortq', 'revisions'];
  var ALLOWED = MODE === 'student' ? STUDENT_TYPES : TEACHER_TYPES;

  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v18H6.5A2.5 2.5 0 0 0 4 23z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v18h4.5A2.5 2.5 0 0 1 20 23z"/>',
    mosque: '<path d="M4 21v-6.5C4 11 12 6 12 6s8 5 8 8.5V21"/><path d="M9 21v-4a3 3 0 0 1 6 0v4"/><path d="M3 21h18"/><path d="M12 3v3"/>',
    speech: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 10.5h7"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    atom: '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="4.2"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(120 12 12)"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 1 9-4 14-11 14H5z"/><path d="M5 19c3-4 6-6 10-8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    heart: '<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
    palette: '<path d="M12 21a9 9 0 1 1 9-9c0 2.5-2 3-3.5 3H16a2 2 0 0 0 0 4c0 1.2-1 2-4 2z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
    note: '<circle cx="7" cy="17" r="3"/><circle cx="18" cy="15" r="3"/><path d="M10 17V6l11-2v11"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
    coins: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    doc: '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>'
  };

  var DL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>';
  var OPEN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  /* ---------- نص عربي: بحث بلا تشكيل، وبأرقام عربية أو إنجليزية ---------- */
  var TASH = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  function norm(s) {
    s = (s || '').toString().toLowerCase();
    s = s.replace(TASH, '').replace(/\u0640/g, '');
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه');
    s = s.replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    return s.replace(/\s+/g, ' ').trim();
  }

  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }); }

  function gradeLabel(g) { return 'الصف ' + g; }
  function termLabel(t) { return t === 1 ? 'الفصل الأول' : (t === 2 ? 'الفصل الثاني' : 'فصل غير محدد'); }
  function subjLabel(k) { return (SUBJ[k] || SUBJ.general).ar; }
  function typeLabel(k) { return (TYPES[k] || TYPES.unclassified).ar; }

  function extLabel(e) {
    if (!e) return 'ملف';
    var m = { pdf: 'PDF', mp4: 'فيديو', pptx: 'PPTX', ppt: 'PPT', docx: 'DOCX', doc: 'DOC', jpg: 'صورة', png: 'صورة', html: 'تفاعلي' };
    return m[e] || e.toUpperCase();
  }
  function sizeLabel(mb) {
    if (!mb) return '';
    if (mb < 1) return Math.round(mb * 1024) + ' ك.ب';
    return (mb >= 100 ? Math.round(mb) : Math.round(mb * 10) / 10) + ' م.ب';
  }
  function openUrl(it) {
    if (it.ix) return it.ix;
    /* العارض داخل الموقع، وله بديل مباشر من درايف إن رفض البروكسي الملف */
    return '/portal/open.html?id=' + encodeURIComponent(it.f) + (it.ti ? '&t=' + encodeURIComponent(it.ti) : '');
  }
  function dlUrl(it) {
    if (it.u) return it.u;
    return 'https://drive.usercontent.google.com/download?id=' + it.f + '&export=download';
  }

  /* ---------- الحالة ---------- */
  var items = [];
  var state = { subj: null, grade: null, term: null, type: null, q: '', shown: PAGE };
  var elView, elCrumbs, elHead, elCount, elStats, elInput, elClr;

  function inPortal(it) { return ALLOWED.indexOf(it.y) >= 0; }
  function gradeOk(g) { return MODE === 'student' ? (g >= 5 && g <= 12) : (g >= 1 && g <= 12); }

  function pool() { return items.filter(function (it) { return inPortal(it) && gradeOk(it.g); }); }

  /* كلمات الصف: «الثاني عشر» كما «12» */
  var GRADE_WORD = { 1: 'الأول', 2: 'الثاني', 3: 'الثالث', 4: 'الرابع', 5: 'الخامس', 6: 'السادس',
    7: 'السابع', 8: 'الثامن', 9: 'التاسع', 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر' };
  /* كلمات شائعة يقولها المعلم والطالب */
  var SUBJ_WORDS = {
    arabic: 'عربي عربية لغة عربية', islamic: 'اسلامية دين تربية اسلامية',
    english: 'انجليزي انجليزية english', math: 'رياضيات حساب', math_basic: 'رياضيات اساسية',
    math_adv: 'رياضيات متقدمة', science: 'علوم', physics: 'فيزياء', chemistry: 'كيمياء',
    biology: 'احياء', env: 'بيئة بيئية', social: 'اجتماعيات دراسات', watan: 'وطني',
    history: 'تاريخ', world: 'عالم', geography: 'جغرافيا', it: 'حاسوب كمبيوتر',
    pe: 'رياضة بدنية', art: 'فنون رسم', music: 'موسيقى', life: 'مهارات حياتية',
    career: 'مهني', citizenship: 'مواطنة هوية', business: 'اعمال', economics: 'اقتصاد'
  };

  function searchText(it) {
    if (it._s) return it._s;
    it._s = norm([it.ti, subjLabel(it.s), SUBJ_WORDS[it.s] || '', typeLabel(it.y),
      'الصف ' + it.g, 'صف ' + it.g, GRADE_WORD[it.g] || '', termLabel(it.t),
      it.yr, it.a, it.rt, extLabel(it.e)].join(' '));
    return it._s;
  }

  /* ---------- أدوات DOM ---------- */
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function choiceCard(opts) {
    var b = h('button', 'choice' + (opts.kind === 'grade' ? ' grade' : ''));
    b.type = 'button';
    var ic = h('span', 'ico');
    if (opts.kind === 'grade') {
      ic.appendChild(h('span', 'num', String(opts.grade)));
    } else {
      var sj = SUBJ[opts.subj] || SUBJ.general;
      ic.style.setProperty('--c1', sj.c1);
      ic.style.setProperty('--c2', sj.c2);
      ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[sj.icon] || ICONS.doc) + '</svg>';
    }
    b.appendChild(ic);
    var tx = h('span', 'txt');
    tx.appendChild(h('b', null, opts.label));
    tx.appendChild(h('small', null, opts.count + ' ملفًا'));
    b.appendChild(tx);
    b.addEventListener('click', opts.onClick);
    return b;
  }

  /* غلاف البطاقة: الصفحة الأولى من الملف نفسه، من درايف، مصغّرة ومحمّلة عند الحاجة */
  function thumbUrl(it) {
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(it.f) + '&sz=w200';
  }
  function coverOf(it) {
    var wrap = h('div', 'fcover');
    var ph = h('div', 'fph');
    ph.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS.doc + '</svg>';
    wrap.appendChild(ph);
    if (it.f && it.e !== 'html') {
      var img = document.createElement('img');
      img.className = 'fcoverimg';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.src = thumbUrl(it);
      img.addEventListener('error', function () { img.remove(); });
      wrap.appendChild(img);
    }
    return wrap;
  }

  function fileCard(it, withGrade) {
    var a = h('article', 'fcard');
    if (MODE === 'student') {
      a.setAttribute('data-thumb', '1');
      a.appendChild(coverOf(it));
    }
    var top = h('div', 'ftop');
    if (withGrade) top.appendChild(h('span', 'ftype fgrade', gradeLabel(it.g)));
    top.appendChild(h('span', 'ftype t-' + it.y, typeLabel(it.y)));
    var fext = h('span', 'fext');
    fext.appendChild(h('span', 'fx', extLabel(it.e)));
    var sz = sizeLabel(it.mb);
    if (sz) {
      fext.appendChild(h('span', 'fsep', '·'));
      fext.appendChild(h('span', 'fsz', sz));
    }
    top.appendChild(fext);
    a.appendChild(top);

    a.appendChild(h('h3', null, it.ti));

    var meta = [gradeLabel(it.g), termLabel(it.t), subjLabel(it.s)];
    if (it.yr) meta.push(it.yr);
    if (it.a) meta.push(it.a);
    a.appendChild(h('p', 'fmeta', meta.join(' · ')));

    var acts = h('div', 'facts');
    var op = h('a', 'fbtn open');
    op.href = openUrl(it);
    op.target = '_blank';
    op.rel = 'noopener noreferrer';
    op.setAttribute('aria-label', 'فتح ' + it.ti);
    op.innerHTML = OPEN_ICON + '<span>فتح</span>';
    acts.appendChild(op);
    var dl = h('a', 'fbtn dl');
    dl.href = dlUrl(it);
    dl.target = '_blank';
    dl.rel = 'noopener noreferrer';
    dl.setAttribute('aria-label', 'تنزيل ' + it.ti);
    dl.innerHTML = DL_ICON + '<span>تنزيل</span>';
    acts.appendChild(dl);
    a.appendChild(acts);
    return a;
  }

  /* ---------- البحث ---------- */
  function matches(it, q) {
    if (!q) return true;
    var parts = q.split(' ').filter(Boolean);
    var text = searchText(it);
    for (var i = 0; i < parts.length; i++) {
      if (text.indexOf(parts[i]) < 0) return false;
    }
    return true;
  }

  /* ---------- الرسم ---------- */
  function setCrumbs(list) {
    elCrumbs.innerHTML = '';
    list.forEach(function (c, i) {
      if (i) elCrumbs.appendChild(h('span', 'sep', '‹'));
      if (c.onClick) {
        var b = h('button', null, c.label);
        b.type = 'button';
        b.addEventListener('click', c.onClick);
        elCrumbs.appendChild(b);
      } else {
        elCrumbs.appendChild(h('button', 'here', c.label));
      }
    });
  }

  function renderSearchResults(q) {
    var parts = q.split(' ').filter(Boolean);
    var gradeNums = parts.filter(function (p) { return /^([1-9]|1[0-2])$/.test(p); }).map(Number);
    function score(it) {
      var n = 0;
      for (var i = 0; i < parts.length; i++) if (searchText(it).indexOf(parts[i]) >= 0) n++;
      if (gradeNums.indexOf(it.g) >= 0) n += 3;
      if (it.rt && norm(it.rt) === q) n += 2;
      return n;
    }
    var list = pool().filter(function (it) {
      if (state.type && it.y !== state.type) return false;
      return matches(it, q);
    });
    list.sort(function (a, b) {
      var d = score(b) - score(a);
      if (d) return d;
      if (a.g !== b.g) return a.g - b.g;
      if (a.s !== b.s) return subjLabel(a.s) < subjLabel(b.s) ? -1 : 1;
      return (b.yr || '').localeCompare(a.yr || '');
    });
    elHead.innerHTML = '';
    elHead.appendChild(h('h2', null, 'نتائج البحث'));
    elCount.textContent = list.length + ' ملفًا';
    var rcrumb = [{ label: 'بحث: ' + q, onClick: null }];
    if (state.type) rcrumb.push({ label: typeLabel(state.type), onClick: null });
    setCrumbs(rcrumb);

    elView.innerHTML = '';
    if (!list.length) {
      var e = h('div', 'empty');
      e.appendChild(h('b', null, 'لا نتائج'));
      e.appendChild(document.createTextNode('جرّب كلمة أقصر، أو اسم مادة، أو رقم صف (مثل 12)، أو نوع (مثل مراجعة).'));
      elView.appendChild(e);
      return;
    }
    var grid = h('div', 'files');
    list.slice(0, state.shown).forEach(function (it) { grid.appendChild(fileCard(it)); });
    elView.appendChild(grid);
    if (list.length > state.shown) {
      var row = h('div', 'more-row');
      var btn = h('button', 'more-btn', 'عرض المزيد (' + (list.length - state.shown) + ')');
      btn.type = 'button';
      btn.addEventListener('click', function () { state.shown += PAGE; render(); });
      row.appendChild(btn);
      elView.appendChild(row);
    }
  }

  function leafItems() {
    return pool().filter(function (it) {
      if (it.s !== state.subj || it.g !== state.grade) return false;
      if (state.term !== null && it.t !== state.term) return false;
      if (state.type && it.y !== state.type) return false;
      return true;
    });
  }

  function renderLeaf() {
    var all = pool().filter(function (it) {
      return it.s === state.subj && it.g === state.grade && (state.term === null || it.t === state.term);
    });
    var byType = {};
    all.forEach(function (it) { byType[it.y] = (byType[it.y] || 0) + 1; });

    var crumbs = [];
    if (MODE === 'teacher') {
      crumbs.push({ label: 'المواد', onClick: function () { state.subj = null; state.grade = null; state.term = null; state.type = null; sync(); } });
      crumbs.push({ label: subjLabel(state.subj), onClick: function () { state.grade = null; state.term = null; state.type = null; sync(); } });
      crumbs.push({ label: gradeLabel(state.grade), onClick: function () { state.term = null; state.type = null; sync(); } });
      crumbs.push({ label: termLabel(state.term), onClick: function () { state.type = null; sync(); } });
    } else {
      crumbs.push({ label: 'الصفوف', onClick: function () { state.grade = null; state.term = null; state.subj = null; state.type = null; sync(); } });
      crumbs.push({ label: gradeLabel(state.grade), onClick: function () { state.term = null; state.subj = null; state.type = null; sync(); } });
      crumbs.push({ label: termLabel(state.term), onClick: function () { state.subj = null; state.type = null; sync(); } });
      crumbs.push({ label: subjLabel(state.subj), onClick: null });
    }
    setCrumbs(crumbs);

    elHead.innerHTML = '';
    elHead.appendChild(h('h2', null, 'ملفات ' + subjLabel(state.subj)));

    /* أنواع الملفات: شرائح تصفية داخل البطاقات */
    var chips = h('div', 'chips');
    var total = all.length;
    var allChip = h('button', null, 'الكل');
    allChip.type = 'button';
    allChip.setAttribute('aria-pressed', String(!state.type));
    var cnt = h('b', null, String(total));
    allChip.appendChild(cnt);
    allChip.addEventListener('click', function () { state.type = null; state.shown = PAGE; sync(); });
    chips.appendChild(allChip);
    ALLOWED.forEach(function (k) {
      var n = byType[k] || 0;
      if (!n) return;
      var b = h('button', null, typeLabel(k));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.type === k));
      b.appendChild(h('b', null, String(n)));
      b.addEventListener('click', function () { state.type = (state.type === k ? null : k); state.shown = PAGE; sync(); });
      chips.appendChild(b);
    });
    elView.innerHTML = '';
    elView.appendChild(chips);

    var list = leafItems();
    list.sort(function (a, b) {
      if (a.y !== b.y) return ALLOWED.indexOf(a.y) - ALLOWED.indexOf(b.y);
      return (b.yr || '').localeCompare(a.yr || '');
    });
    elCount.textContent = list.length + ' ملفًا';

    if (!list.length) {
      var e = h('div', 'empty');
      e.appendChild(h('b', null, 'لا ملفات في هذا النوع بعد'));
      e.appendChild(document.createTextNode('اختر نوعًا آخر أو امسح التصفية.'));
      elView.appendChild(e);
      return;
    }
    var grid = h('div', 'files');
    list.slice(0, state.shown).forEach(function (it) { grid.appendChild(fileCard(it)); });
    elView.appendChild(grid);
    if (list.length > state.shown) {
      var row = h('div', 'more-row');
      var btn = h('button', 'more-btn', 'عرض المزيد (' + (list.length - state.shown) + ')');
      btn.type = 'button';
      btn.addEventListener('click', function () { state.shown += PAGE; render(); });
      row.appendChild(btn);
      elView.appendChild(row);
    }
  }

  function renderTermStep() {
    var base = pool().filter(function (it) {
      if (it.g !== state.grade) return false;
      if (MODE === 'teacher' && it.s !== state.subj) return false;
      return true;
    });
    var counts = { 1: 0, 2: 0, 0: 0 };
    base.forEach(function (it) { counts[it.t] = (counts[it.t] || 0) + 1; });

    var crumbs = MODE === 'teacher'
      ? [{ label: 'المواد', onClick: function () { state.subj = null; state.grade = null; sync(); } },
         { label: subjLabel(state.subj), onClick: function () { state.grade = null; sync(); } },
         { label: gradeLabel(state.grade), onClick: null }]
      : [{ label: 'الصفوف', onClick: function () { state.grade = null; sync(); } },
         { label: gradeLabel(state.grade), onClick: null }];
    setCrumbs(crumbs);

    elHead.innerHTML = '';
    elHead.appendChild(h('h2', null, 'اختر الفصل'));
    elCount.textContent = base.length + ' ملفًا';

    elView.innerHTML = '';
    var grid = h('div', 'choices');
    [1, 2, 0].forEach(function (t) {
      if (!counts[t]) return;
      var label = t === 0 ? 'غير محدد الفصل' : termLabel(t);
      var b = h('button', 'choice');
      b.type = 'button';
      var ic = h('span', 'ico');
      ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4z"/><path d="M4 10h16"/><path d="M8 3v4M16 3v4"/></svg>';
      b.appendChild(ic);
      var tx = h('span', 'txt');
      tx.appendChild(h('b', null, label));
      tx.appendChild(h('small', null, counts[t] + ' ملفًا'));
      b.appendChild(tx);
      b.addEventListener('click', function () { state.term = t; sync(); });
      grid.appendChild(b);
    });
    elView.appendChild(grid);
  }

  function renderGradeStep() {
    var base = pool().filter(function (it) {
      if (MODE === 'teacher') return it.s === state.subj;
      return true;
    });
    var counts = {};
    base.forEach(function (it) { counts[it.g] = (counts[it.g] || 0) + 1; });
    var lo = MODE === 'student' ? 5 : 1;
    var grades = [];
    for (var g = lo; g <= 12; g++) if (counts[g]) grades.push(g);

    setCrumbs(MODE === 'teacher'
      ? [{ label: 'المواد', onClick: function () { state.subj = null; sync(); } },
         { label: subjLabel(state.subj), onClick: null }]
      : [{ label: 'الصفوف', onClick: null }]);

    elHead.innerHTML = '';
    elHead.appendChild(h('h2', null, 'اختر الصف'));
    elCount.textContent = base.length + ' ملفًا';

    elView.innerHTML = '';
    var grid = h('div', 'choices');
    grades.forEach(function (g) {
      grid.appendChild(choiceCard({
        kind: 'grade', grade: g, label: gradeLabel(g), count: counts[g],
        onClick: function () { state.grade = g; sync(); }
      }));
    });
    elView.appendChild(grid);
  }

  function renderSubjectStep() {
    var base = pool().filter(function (it) {
      if (MODE === 'student') return it.g === state.grade && (state.term === null || it.t === state.term);
      return true;
    });
    var counts = {};
    base.forEach(function (it) { counts[it.s] = (counts[it.s] || 0) + 1; });
    var keys = Object.keys(counts).sort(function (a, b) {
      return subjLabel(a) < subjLabel(b) ? -1 : 1;
    });

    setCrumbs(MODE === 'teacher'
      ? [{ label: 'المواد', onClick: null }]
      : [{ label: 'الصفوف', onClick: function () { state.grade = null; state.term = null; sync(); } },
         { label: gradeLabel(state.grade), onClick: function () { state.term = null; sync(); } },
         { label: termLabel(state.term), onClick: null }]);

    elHead.innerHTML = '';
    elHead.appendChild(h('h2', null, 'اختر المادة'));
    elCount.textContent = base.length + ' ملفًا';

    elView.innerHTML = '';
    var grid = h('div', 'choices');
    keys.forEach(function (k) {
      grid.appendChild(choiceCard({
        subj: k, label: subjLabel(k), count: counts[k],
        onClick: function () { state.subj = k; sync(); }
      }));
    });
    elView.appendChild(grid);
  }

  function render() {
    paintStats();
    var q = norm(state.q);
    if (q.length >= 2) { renderSearchResults(q); return; }
    if (MODE === 'teacher') {
      if (!state.subj) { renderSubjectStep(); return; }
      if (state.grade == null) { renderGradeStep(); return; }
      if (state.term === null) { renderTermStep(); return; }
      renderLeaf();
      return;
    }
    if (state.grade == null) {
      if (state.type) { renderTypeView(); return; }
      renderGradeStep(); return;
    }
    if (state.term === null) { renderTermStep(); return; }
    if (!state.subj) { renderSubjectStep(); return; }
    renderLeaf();
  }

  function sync() {
    state.shown = PAGE;
    var u = new URL(location.href);
    var map = { subj: state.subj, grade: state.grade, term: state.term, type: state.type };
    Object.keys(map).forEach(function (k) {
      if (map[k] === null || map[k] === '') u.searchParams.delete(k);
      else u.searchParams.set(k, String(map[k]));
    });
    if (state.q) u.searchParams.set('q', state.q); else u.searchParams.delete('q');
    try { history.replaceState(null, '', u.pathname + u.search); } catch (e) { }
    render();
  }

  function readUrl() {
    var p = new URLSearchParams(location.search);
    var s = p.get('subj'), g = p.get('grade'), t = p.get('term'), ty = p.get('type'), q = p.get('q') || '';
    state.subj = s && SUBJ[s] ? s : null;
    state.grade = (g && /^\d+$/.test(g)) ? +g : null;
    state.term = (t !== null && /^[012]$/.test(t)) ? +t : null;
    state.type = ty && TYPES[ty] ? ty : null;
    state.q = q;
    if (elInput) elInput.value = q;
    if (elClr) elClr.classList.toggle('on', !!q);
  }

  /* أعداد البوابة كلها (لا تتغير مع التصفية) */
  var GLOBAL_BY_TYPE = null, GLOBAL_TOTAL = 0;
  function globalCounts() {
    if (GLOBAL_BY_TYPE) return GLOBAL_BY_TYPE;
    var p = pool(), c = {};
    p.forEach(function (it) { c[it.y] = (c[it.y] || 0) + 1; });
    GLOBAL_TOTAL = p.length;
    GLOBAL_BY_TYPE = c;
    return c;
  }

  /* زر قسم: يفتح كل ملفات هذا النوع، أو «الكل» ليعود إلى الصفوف */
  function statButton(k, label, n) {
    var b = h('button', null);
    b.type = 'button';
    b.setAttribute('aria-pressed', String((state.type || '') === k));
    b.setAttribute('aria-label', k ? 'اعرض قسم ' + label : 'اعرض كل الملفات');
    b.appendChild(document.createTextNode(label));
    b.appendChild(h('b', null, String(n)));
    b.addEventListener('click', function () {
      state.type = k || null;
      state.grade = null; state.term = null; state.subj = null; state.shown = PAGE;
      sync();
    });
    return b;
  }

  function paintStats() {
    if (!elStats) return;
    var byType = globalCounts();
    elStats.innerHTML = '';
    if (MODE !== 'student') {
      elStats.appendChild(h('span', null, GLOBAL_TOTAL + ' ملفًا في البوابة'));
      ALLOWED.forEach(function (k) {
        if (byType[k]) elStats.appendChild(h('span', null, typeLabel(k) + ' · ' + byType[k]));
      });
      return;
    }
    elStats.classList.add('pstats-lib');
    elStats.appendChild(statButton('', 'الكل', GLOBAL_TOTAL));
    ALLOWED.forEach(function (k) {
      if (byType[k]) elStats.appendChild(statButton(k, typeLabel(k), byType[k]));
    });
  }

  /* قسم واحد: كل ملفات نوع معيّن في كل الصفوف والمواد */
  function renderTypeView() {
    var list = pool().filter(function (it) { return it.y === state.type; });
    setCrumbs([
      { label: 'الصفوف', onClick: function () { state.type = null; state.grade = null; state.term = null; state.subj = null; sync(); } },
      { label: typeLabel(state.type), onClick: null }
    ]);
    elHead.innerHTML = '';
    elHead.appendChild(h('h2', null, typeLabel(state.type)));
    elCount.textContent = list.length + ' ملفًا';

    elView.innerHTML = '';

    if (!list.length) {
      var e = h('div', 'empty');
      e.appendChild(h('b', null, 'لا ملفات في هذا القسم بعد'));
      e.appendChild(document.createTextNode('اختر قسمًا آخر أو ارجع إلى الصفوف.'));
      elView.appendChild(e);
      return;
    }
    list.sort(function (a, b) {
      if (a.g !== b.g) return a.g - b.g;
      if (a.s !== b.s) return subjLabel(a.s) < subjLabel(b.s) ? -1 : 1;
      return (b.yr || '').localeCompare(a.yr || '');
    });
    var grid = h('div', 'files bytype');
    list.slice(0, state.shown).forEach(function (it) { grid.appendChild(fileCard(it, true)); });
    elView.appendChild(grid);
    if (list.length > state.shown) {
      var row = h('div', 'more-row');
      var btn = h('button', 'more-btn', 'عرض المزيد (' + (list.length - state.shown) + ')');
      btn.type = 'button';
      btn.addEventListener('click', function () { state.shown += PAGE; render(); });
      row.appendChild(btn);
      elView.appendChild(row);
    }
  }

  var TEXT = {
    teacher: {
      title: 'بوابة المعلم · المكتبة | جاهز للتعليم',
      h1: 'بوابة المعلم',
      lead: 'كل ما تحتاجه للتحضير والتدريس في مكان واحد: كتب المناهج، أدلة المعلم، وثائق التقويم، الاختبارات، الأنشطة وأوراق العمل، الأنشطة التفاعلية، الأسئلة القصيرة، التحاضير والمراجعات. اختر المادة، ثم الصف، ثم الفصل، وتظهر البطاقات.',
      head: 'اختر المادة'
    },
    student: {
      title: 'بوابة الطالب · المكتبة | جاهز للتعليم',
      h1: 'بوابة الطالب',
      lead: 'كل ما تحتاجه للمراجعة والاستعداد للاختبار: الاختبارات، الأنشطة، الأسئلة القصيرة، الأنشطة التفاعلية والمراجعات. اختر الصف، ثم الفصل، ثم المادة، وتظهر البطاقات.',
      head: 'اختر الصف'
    }
  };

  function paintChrome() {
    var t = TEXT[MODE];
    document.title = t.title;
    var h1 = document.getElementById('portal-title');
    if (h1) h1.textContent = t.h1;
    var lead = document.getElementById('portal-lead');
    if (lead) lead.textContent = t.lead;
    var head = document.getElementById('stephead');
    if (head && !head.querySelector('h2')) head.appendChild(h('h2', null, t.head));
    var sw = document.querySelectorAll('[data-switch]');
    for (var i = 0; i < sw.length; i++) {
      if (sw[i].getAttribute('data-switch') === MODE) sw[i].setAttribute('aria-current', 'page');
      else sw[i].removeAttribute('aria-current');
    }
  }

  function boot(data) {
    items = (data.items || []).map(function (it) {
      return { g: it.g, t: it.t, s: it.s, y: it.y, ti: it.ti, yr: it.yr, a: it.a, f: it.f,
               mb: it.mb, e: it.e, u: it.u, ix: it.ix, rt: it.rt, src: it.src };
    });
    elView = document.getElementById('view');
    elCrumbs = document.getElementById('crumbs');
    elHead = document.getElementById('stephead');
    elCount = document.getElementById('count');
    elStats = document.getElementById('stats');
    elInput = document.getElementById('q');
    elClr = document.getElementById('clr');

    var timer = null;
    elInput.addEventListener('input', function () {
      clearTimeout(timer);
      var v = elInput.value;
      elClr.classList.toggle('on', !!v);
      timer = setTimeout(function () { state.q = v; sync(); }, 120);
    });
    elClr.addEventListener('click', function () {
      elInput.value = ''; state.q = ''; elClr.classList.remove('on'); elInput.focus(); sync();
    });

    paintChrome();
    readUrl();
    render();
  }

  function loadData(i) {
    if (i >= DATA_LIST.length) return Promise.reject(new Error('no data'));
    return fetch(DATA_LIST[i], { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        if (!d || !d.items || !d.items.length) throw new Error('empty');
        return d;
      })
      .catch(function () { return loadData(i + 1); });
  }

  loadData(0)
    .then(boot)
    .catch(function (err) {
      var v = document.getElementById('view');
      if (v) {
        v.innerHTML = '';
        var e = h('div', 'empty');
        e.appendChild(h('b', null, 'ما قدرنا نحمّل فهرس المكتبة'));
        e.appendChild(document.createTextNode('تحقّق من الاتصال ثم أعد تحميل الصفحة.'));
        v.appendChild(e);
      }
    });
})();
