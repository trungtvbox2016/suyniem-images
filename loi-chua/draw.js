/* Loi Chua - Blog's Suy Ni\u1ec7m. Kh\u00f4ng ch\u1ee9a b\u00ed m\u1eadt. B\u1ea3n ph\u00e1t h\u00e0nh \u0111\u01b0\u1ee3c build.py chuy\u1ec3n non-ASCII th\u00e0nh \uXXXX. */
(function () {
  'use strict';
  var SCRIPT = document.currentScript;
  var ROOT_URL = (function () {
    var s = SCRIPT && SCRIPT.src ? SCRIPT.src : '';
    var m = s.match(/^(.*\/)draw(?:\.min)?\.js(?:\?.*)?$/);
    return m ? m[1] : 'https://cdn.jsdelivr.net/gh/trungtvbox2016/suyniem-images@main/loi-chua/';
  })();
  var VER = (function () {
    var s = SCRIPT && SCRIPT.src ? SCRIPT.src : '';
    var m = s.match(/[?&]v=([^&]+)/);
    return m ? m[1] : '1';
  })();

  var MODES = {
    tet: {
      title: 'L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m',
      sub: '\u0110\u1ea7u n\u0103m, xin Ch\u00faa ban cho b\u1ea1n m\u1ed9t L\u1eddi l\u00e0m l\u1ed9c. H\u00e3y l\u1eb7ng l\u1ea1i m\u1ed9t ch\u00fat, r\u1ed3i ch\u1ea1m v\u00e0o th\u1ebb \u0111\u1ec3 h\u00e1i l\u1ed9c.',
      period: 'year',
      remind: 'B\u1ea1n \u0111\u00e3 nh\u1eadn L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m r\u1ed3i. M\u1ed7i ng\u01b0\u1eddi ch\u1ec9 n\u00ean h\u00e1i l\u1ed9c m\u1ed9t l\u1ea7n th\u00f4i, nh\u01b0ng n\u1ebfu l\u00f2ng mu\u1ed1n, b\u1ea1n v\u1eabn c\u00f3 th\u1ec3 h\u00e1i th\u00eam.',
      kicker: 'L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m'
    },
    daily: {
      title: 'L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y',
      sub: 'M\u1ed7i ng\u00e0y m\u1ed9t L\u1eddi Ch\u00faa \u0111\u1ec3 suy ni\u1ec7m. H\u00e3y l\u1eb7ng l\u1ea1i m\u1ed9t ch\u00fat, r\u1ed3i ch\u1ea1m v\u00e0o th\u1ebb \u0111\u1ec3 nh\u1eadn L\u1eddi Ch\u00faa.',
      period: 'day',
      remind: 'H\u00f4m nay b\u1ea1n \u0111\u00e3 nh\u1eadn L\u1eddi Ch\u00faa r\u1ed3i. M\u1ed7i ng\u01b0\u1eddi ch\u1ec9 n\u00ean nh\u1eadn m\u1ed9t l\u1ea7n th\u00f4i, nh\u01b0ng n\u1ebfu l\u00f2ng mu\u1ed1n, b\u1ea1n v\u1eabn c\u00f3 th\u1ec3 nh\u1eadn th\u00eam.',
      kicker: 'L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y'
    }
  };

  /* Ch\u1eef theo t\u1eebng b\u1ea3n: b\u1ea3n T\u1ebft d\u00f9ng "h\u00e1i l\u1ed9c" (y\u00eau c\u1ea7u c\u1ee7a anh, 2026-12-14), b\u1ea3n h\u1eb1ng ng\u00e0y d\u00f9ng "nh\u1eadn L\u1eddi Ch\u00faa". */
  var WORDS = {
    tet: {
      draw: 'H\u00e1i l\u1ed9c', again: 'H\u00e1i l\u1ed9c kh\u00e1c', more: 'H\u00e1i th\u00eam m\u1ed9t l\u1ed9c', keep: 'Gi\u1eef l\u1ed9c \u0111\u00e3 h\u00e1i',
      backAria: 'Ch\u1ea1m \u0111\u1ec3 h\u00e1i l\u1ed9c ', hint: 'Ch\u1ea1m v\u00e0o th\u1ebb ho\u1eb7c nh\u1ea5n \u201CH\u00e1i l\u1ed9c\u201D.',
      foot: 'H\u00e1i l\u1ed9c m\u1ed9t l\u1ea7n, t\u00f9y h\u1ec9 t\u00f9y t\u00e2m. L\u1ed9c b\u1ea1n \u0111\u00e3 h\u00e1i \u0111\u01b0\u1ee3c l\u01b0u ngay tr\u00ean thi\u1ebft b\u1ecb n\u00e0y.',
      date: 'H\u00e1i l\u1ed9c ng\u00e0y ', review: 'Xem l\u1ea1i l\u1ed9c \u0111\u00e3 h\u00e1i ng\u00e0y ', done: 'B\u1ea1n \u0111\u00e3 h\u00e1i \u0111\u01b0\u1ee3c l\u1ed9c ',
      printAria: 'In l\u1ed9c ho\u1eb7c l\u01b0u th\u00e0nh PDF'
    },
    daily: {
      draw: 'Nh\u1eadn L\u1eddi Ch\u00faa h\u00f4m nay', again: 'Nh\u1eadn L\u1eddi Ch\u00faa kh\u00e1c', more: 'Nh\u1eadn th\u00eam L\u1eddi Ch\u00faa', keep: 'Gi\u1eef L\u1eddi Ch\u00faa \u0111\u00e3 nh\u1eadn',
      backAria: 'Ch\u1ea1m \u0111\u1ec3 nh\u1eadn L\u1eddi Ch\u00faa ', hint: 'Ch\u1ea1m v\u00e0o th\u1ebb ho\u1eb7c nh\u1ea5n \u201CNh\u1eadn L\u1eddi Ch\u00faa h\u00f4m nay\u201D.',
      foot: 'Nh\u1eadn m\u1ed9t l\u1ea7n, t\u00f9y h\u1ec9 t\u00f9y t\u00e2m. L\u1eddi Ch\u00faa b\u1ea1n \u0111\u00e3 nh\u1eadn \u0111\u01b0\u1ee3c l\u01b0u ngay tr\u00ean thi\u1ebft b\u1ecb n\u00e0y.',
      date: 'Nh\u1eadn ng\u00e0y ', review: 'Xem l\u1ea1i L\u1eddi Ch\u00faa \u0111\u00e3 nh\u1eadn ng\u00e0y ', done: 'B\u1ea1n \u0111\u00e3 nh\u1eadn L\u1eddi Ch\u00faa ',
      printAria: 'In ho\u1eb7c l\u01b0u th\u00e0nh PDF'
    }
  };

  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- ti\u1ec7n \u00edch ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function viDate(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); }
  function randInt(n) {
    try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); }
  }
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- \u00e2m thanh (WebAudio, t\u1ef1 t\u1ed5ng h\u1ee3p, kh\u00f4ng d\u00f9ng file c\u00f3 b\u1ea3n quy\u1ec1n) ---------- */
  var Sound = (function () {
    var ctx = null, master = null, muted = store.get('lcDraw.mute') === '1';
    function ac() {
      if (!ctx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        try { ctx = new C(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(ctx.destination); } catch (e) { ctx = null; return null; }
      }
      if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    function tone(freq, t0, peak, dur, partials) {
      var c = ctx; if (!c) return;
      partials.forEach(function (p) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = freq * p[0];
        var t = c.currentTime + t0, d = dur * p[2];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * p[1]), t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + d + 0.05);
      });
    }
    var BELL = [[1, 1, 1], [2, 0.55, 0.7], [2.4, 0.35, 0.55], [3, 0.28, 0.45], [4.2, 0.18, 0.3], [5.4, 0.1, 0.22]];
    var CHIME = [[1, 1, 1], [2, 0.3, 0.5], [3.01, 0.12, 0.3]];
    return {
      isMuted: function () { return muted; },
      setMuted: function (v) {
        muted = !!v; store.set('lcDraw.mute', muted ? '1' : '0');
        if (master) { try { master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.02); } catch (e) {} }
      },
      unlock: function () { if (!muted) ac(); },
      draw: function () { if (muted || !ac()) return; tone(196, 0, 0.32, 4.2, BELL); tone(392, 0.02, 0.1, 2.6, BELL); },
      open: function () {
        if (muted || !ac()) return;
        [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * 0.13, 0.13, 1.7, CHIME); });
      }
    };
  })();

  /* ---------- c\u00e1nh mai r\u01a1i (ch\u1ec9 b\u1ea3n T\u1ebft) ---------- */
  function startPetals(canvas, host) {
    if (reduced || !canvas.getContext) return function () {};
    var c = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, items = [], raf = 0, visible = true, last = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth; H = host.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mk(initial) {
      return {
        x: Math.random() * W, y: initial ? Math.random() * H : -20 - Math.random() * 40,
        r: 5 + Math.random() * 6, vy: 22 + Math.random() * 30, sw: 14 + Math.random() * 26, ph: Math.random() * 6.28,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.6, a: 0.55 + Math.random() * 0.4
      };
    }
    function flower(p) {
      c.save(); c.translate(p.x + Math.sin(p.ph) * p.sw, p.y); c.rotate(p.rot); c.globalAlpha = p.a;
      for (var i = 0; i < 5; i++) {
        c.rotate(1.2566);
        c.beginPath(); c.ellipse(0, -p.r * 0.62, p.r * 0.5, p.r * 0.72, 0, 0, 6.2832);
        c.fillStyle = 'rgba(247,198,48,1)'; c.fill();
      }
      c.beginPath(); c.arc(0, 0, p.r * 0.22, 0, 6.2832); c.fillStyle = '#c0561a'; c.fill();
      c.restore();
    }
    function frame(t) {
      raf = 0;
      if (!visible || document.hidden) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < items.length; i++) {
        var p = items[i];
        p.y += p.vy * dt; p.ph += dt * 1.1; p.rot += p.vr * dt;
        if (p.y > H + 20) items[i] = mk(false);
        flower(p);
      }
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    size();
    var n = W < 500 ? 14 : 22;
    for (var i = 0; i < n; i++) items.push(mk(true));
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', kick);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }).observe(host);
    }
    kick();
    return function () { if (raf) cancelAnimationFrame(raf); };
  }

  /* ---------- \u1ee9ng d\u1ee5ng ---------- */
  function init(host) {
    var modeKey = host.getAttribute('data-mode') === 'daily' ? 'daily' : 'tet';
    var M = MODES[modeKey];
    var W = WORDS[modeKey];
    var SK = 'lcDraw.v1.' + modeKey;
    var otherUrl = host.getAttribute('data-other-url') || '';
    var otherLabel = host.getAttribute('data-other-label') || '';
    var data = null, entries = [], byId = {};
    var state = 'idle', busy = false;
    var cur = null;          // { entry, part, date }
    var pendingTimer = 0;

    host.innerHTML = '';
    /* Shadow DOM: giao di\u1ec7n blog (vd .post-body * { color/font-size !important }) kh\u00f4ng ghi \u0111\u00e8 \u0111\u01b0\u1ee3c widget */
    var mount = host, sroot = null;
    if (host.attachShadow) {
      try { sroot = host.attachShadow({ mode: 'open' }); mount = sroot; } catch (e) { sroot = null; mount = host; }
    }
    var cssUrl = ROOT_URL + 'draw.css?v=' + VER;
    /* CSS c\u1ea5p trang: ch\u1ec9 c\u1ea7n cho ph\u1ea7n in (t\u1edd in n\u1eb1m tr\u1ef1c ti\u1ebfp d\u01b0\u1edbi <body>) */
    if (!document.querySelector('link[data-lc-css]')) {
      var pl = document.createElement('link'); pl.rel = 'stylesheet'; pl.href = cssUrl; pl.setAttribute('data-lc-css', '1');
      document.head.appendChild(pl);
    }
    var root = el('section', 'lc lc-mode-' + modeKey + ' lc-idle');
    root.setAttribute('aria-labelledby', 'lc-title-' + modeKey);
    root.style.visibility = 'hidden';
    if (sroot) {
      var sl = document.createElement('link'); sl.rel = 'stylesheet'; sl.href = cssUrl;
      var shown = false;
      var show = function () { if (!shown) { shown = true; root.style.visibility = ''; } };
      sl.addEventListener('load', show); sl.addEventListener('error', show); setTimeout(show, 3000);
      sroot.appendChild(sl);
    } else { root.style.visibility = ''; }
    mount.appendChild(root);

    var petals = null;
    if (modeKey === 'tet') { petals = el('canvas', 'lc-petals'); petals.setAttribute('aria-hidden', 'true'); root.appendChild(petals); }

    var head = el('header', 'lc-head');
    var h = el('h2', 'lc-title'); h.id = 'lc-title-' + modeKey; h.textContent = M.title;
    head.appendChild(h); head.appendChild(el('p', 'lc-sub')).textContent = M.sub;
    root.appendChild(head);

    var mute = el('button', 'lc-mute',
      '<svg class="lc-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17h12l-1.6-2.4V10a4.4 4.4 0 0 0-8.8 0v4.6z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>' +
      '<svg class="lc-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17h12l-1.6-2.4V10a4.4 4.4 0 0 0-8.8 0v4.6z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/></svg>');
    mute.type = 'button';
    root.appendChild(mute);
    function paintMute() {
      var m = Sound.isMuted();
      mute.setAttribute('aria-pressed', m ? 'true' : 'false');
      mute.setAttribute('aria-label', m ? 'B\u1eadt \u00e2m thanh' : 'T\u1eaft \u00e2m thanh');
      mute.title = m ? 'B\u1eadt \u00e2m thanh' : 'T\u1eaft \u00e2m thanh';
    }
    paintMute();
    mute.addEventListener('click', function () { Sound.setMuted(!Sound.isMuted()); if (!Sound.isMuted()) Sound.unlock(); paintMute(); });

    var wrap = el('div', 'lc-stage-wrap');
    var cL = el('div', 'lc-candle lc-candle-l', '<i class="lc-flame"></i><i class="lc-wick"></i><i class="lc-wax"></i>');
    var cR = el('div', 'lc-candle lc-candle-r', '<i class="lc-flame"></i><i class="lc-wick"></i><i class="lc-wax"></i>');
    cL.setAttribute('aria-hidden', 'true'); cR.setAttribute('aria-hidden', 'true');
    var stage = el('div', 'lc-stage');
    var glow = el('div', 'lc-glow'); glow.setAttribute('aria-hidden', 'true');
    stage.appendChild(glow);
    for (var si = 0; si < 7; si++) {
      var sp = el('span', 'lc-spark'); sp.setAttribute('aria-hidden', 'true');
      sp.style.left = (12 + si * 12) + '%'; sp.style.animationDelay = (si * 0.75) + 's'; sp.style.animationDuration = (4 + (si % 3)) + 's';
      stage.appendChild(sp);
    }
    var lift = el('div', 'lc-lift');
    var card = el('div', 'lc-card');
    var back = el('button', 'lc-face lc-back');
    back.type = 'button';
    back.setAttribute('aria-label', W.backAria + M.title);
    var backImg = el('img'); backImg.alt = 'M\u1eb7t sau ' + M.title; backImg.decoding = 'async';
    back.appendChild(backImg);
    var front = el('div', 'lc-face lc-front');
    var frontImg = el('img'); frontImg.alt = ''; frontImg.decoding = 'async';
    front.appendChild(frontImg);
    card.appendChild(back); card.appendChild(front); lift.appendChild(card);
    var halo = el('div', 'lc-halo'); halo.setAttribute('aria-hidden', 'true');
    stage.appendChild(lift); stage.appendChild(halo);
    wrap.appendChild(cL); wrap.appendChild(stage); wrap.appendChild(cR);
    root.appendChild(wrap);

    var note = el('p', 'lc-note'); note.id = 'lc-note-' + modeKey;
    root.appendChild(note);
    var parts = el('div', 'lc-parts'); parts.hidden = true;
    var prev = el('button', 'lc-pbtn', '\u2039'); prev.type = 'button'; prev.setAttribute('aria-label', 'Ph\u1ea7n tr\u01b0\u1edbc');
    var next = el('button', 'lc-pbtn', '\u203A'); next.type = 'button'; next.setAttribute('aria-label', 'Ph\u1ea7n sau');
    var plabel = el('span', 'lc-plabel'); plabel.setAttribute('aria-live', 'polite');
    parts.appendChild(prev); parts.appendChild(plabel); parts.appendChild(next);
    root.appendChild(parts);

    var remind = el('div', 'lc-remind'); remind.hidden = true; remind.setAttribute('role', 'alert');
    remind.appendChild(el('p')).textContent = M.remind;
    var rAct = el('div', 'lc-actions');
    var rMore = el('button', 'lc-btn', W.more); rMore.type = 'button';
    var rKeep = el('button', 'lc-btn lc-btn-ghost', W.keep); rKeep.type = 'button';
    rAct.appendChild(rMore); rAct.appendChild(rKeep); remind.appendChild(rAct);
    root.appendChild(remind);

    var info = el('div', 'lc-info'); info.hidden = true; info.tabIndex = -1;
    var iDate = el('p', 'lc-date'), iVerse = el('div', 'lc-verse'), iRef = el('p', 'lc-ref'), iHint = el('p', 'lc-hint');
    info.appendChild(iDate); info.appendChild(iVerse); info.appendChild(iRef); info.appendChild(iHint);
    root.appendChild(info);
    var live = el('div', 'lc-sr'); live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status');
    root.appendChild(live);

    var acts = el('div', 'lc-actions');
    var bDraw = el('button', 'lc-btn', W.draw); bDraw.type = 'button';
    var bAgain = el('button', 'lc-btn lc-btn-ghost', W.again); bAgain.type = 'button'; bAgain.hidden = true;
    var bPrint = el('button', 'lc-btn', 'In / PDF'); bPrint.type = 'button'; bPrint.hidden = true;
    bPrint.setAttribute('aria-label', W.printAria);
    acts.appendChild(bDraw); acts.appendChild(bAgain); acts.appendChild(bPrint);
    root.appendChild(acts);

    var link = el('p', 'lc-link'); link.hidden = true;
    var bReview = el('button', '', ''); bReview.type = 'button';
    link.appendChild(bReview);
    root.appendChild(link);
    if (otherUrl) {
      var ol = el('p', 'lc-link'); var a = el('a'); a.href = otherUrl; a.textContent = otherLabel || (modeKey === 'tet' ? 'Nh\u1eadn L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y' : 'H\u00e1i L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m');
      ol.appendChild(a); root.appendChild(ol);
    }
    root.appendChild(el('p', 'lc-foot')).textContent = W.foot;

    /* in \u1ea5n: t\u1edd in l\u00e0 con tr\u1ef1c ti\u1ebfp c\u1ee7a <body> \u0111\u1ec3 CSS in ch\u1ec9 gi\u1eef l\u1ea1i t\u1edd n\u00e0y */
    var sheet = document.querySelector('.lc-print-sheet[data-mode="' + modeKey + '"]');
    if (!sheet) { sheet = el('div', 'lc-print-sheet'); sheet.setAttribute('data-mode', modeKey); sheet.setAttribute('aria-hidden', 'true'); document.body.appendChild(sheet); }

    var images = function (name, ext) { return ROOT_URL + modeKey + '/w720/' + name + '.' + ext; };
    function setImg(img, name) {
      img.onerror = function () {
        img.onerror = null;
        img.src = images(name, 'jpg');
      };
      img.src = images(name, 'webp');
    }
    function preload(name) {
      return new Promise(function (resolve) {
        var done = false, im = new Image();
        function fin() { if (!done) { done = true; resolve(); } }
        im.onload = fin;
        im.onerror = function () { im.onerror = null; im.onload = fin; im.src = images(name, 'jpg'); };
        im.src = images(name, 'webp');
        setTimeout(fin, 5000);
      });
    }
    setImg(backImg, 'back');

    /* ---------- l\u01b0u tr\u1eef ---------- */
    function loadRec() {
      try { var o = JSON.parse(store.get(SK) || 'null'); return o && o.id && o.date ? o : null; } catch (e) { return null; }
    }
    function saveRec(entry, part) {
      var now = new Date(), rec = loadRec() || {}, hist = rec.history || [];
      var newRec = { id: entry.id, part: part, date: isoDate(now), ts: now.getTime() };
      hist.push({ id: entry.id, date: newRec.date, ts: newRec.ts });
      newRec.history = hist.slice(-30);
      store.set(SK, JSON.stringify(newRec));
      return newRec;
    }
    function samePeriod(rec) {
      if (!rec) return false;
      var now = new Date();
      return M.period === 'year' ? rec.date.slice(0, 4) === String(now.getFullYear()) : rec.date === isoDate(now);
    }

    /* ---------- hi\u1ec3n th\u1ecb th\u1ebb ---------- */
    function partLabel() {
      var n = cur.entry.parts.length;
      return n > 1 ? 'Ph\u1ea7n ' + (cur.part + 1) + ' / ' + n : '';
    }
    function renderInfo(announce) {
      var p = cur.entry.parts[cur.part];
      iDate.textContent = W.date + viDate(cur.date);
      iVerse.innerHTML = '';
      p.lines.forEach(function (ln) { iVerse.appendChild(el('p')).textContent = ln; });
      iRef.textContent = p.ref;
      iHint.textContent = p.hint ? 'G\u1ee3i \u00fd: ' + p.hint : '';
      iHint.hidden = !p.hint;
      var n = cur.entry.parts.length;
      parts.hidden = n < 2;
      plabel.textContent = partLabel();
      prev.disabled = cur.part === 0; next.disabled = cur.part === n - 1;
      frontImg.alt = p.ref + ': ' + p.lines.join(' ');
      buildSheet();
      if (announce) live.textContent = W.done + p.ref + '. ' + p.lines.join(' ') + (n > 1 ? ' C\u00f3 ' + n + ' ph\u1ea7n.' : '');
    }
    function buildSheet() {
      var L = 0;
      sheet.innerHTML = '';
      var frame = el('div', 'lc-p-frame');
      frame.appendChild(el('div', 'lc-p-kicker')).textContent = M.kicker;
      frame.appendChild(el('div', 'lc-p-cross', '\u271D'));
      cur.entry.parts.forEach(function (p) {
        var part = el('div', 'lc-p-part'), v = el('div', 'lc-p-verse');
        p.lines.forEach(function (ln) { L += ln.length; v.appendChild(el('p')).textContent = ln; });
        L += 60;
        part.appendChild(v); part.appendChild(el('div', 'lc-p-ref')).textContent = p.ref;
        frame.appendChild(part);
      });
      frame.appendChild(el('div', 'lc-p-date')).textContent = W.date + viDate(cur.date);
      frame.appendChild(el('div', 'lc-p-site')).textContent = 'Blog\u2019s Suy Ni\u1ec7m \u00B7 blogsuyniem.blogspot.com';
      sheet.appendChild(frame);
      var k = Math.sqrt(62 / (Math.max(L, 60) * 0.0105));
      k = Math.max(3.4, Math.min(6.6, k));
      sheet.style.setProperty('--lc-k', k.toFixed(2));
    }
    function setPart(i, animate) {
      var n = cur.entry.parts.length;
      if (i < 0 || i >= n || i === cur.part) return;
      cur.part = i;
      var name = cur.entry.parts[i].img;
      var rec = loadRec(); if (rec && rec.id === cur.entry.id) { rec.part = i; store.set(SK, JSON.stringify(rec)); }
      renderInfo(false);
      if (!animate || reduced) { setImg(frontImg, name); return; }
      frontImg.classList.add('lc-fade');
      preload(name).then(function () { setTimeout(function () { setImg(frontImg, name); frontImg.classList.remove('lc-fade'); }, 120); });
    }
    function showOpen(restoredNoAnim) {
      state = 'open';
      root.classList.remove('lc-idle');
      card.classList.add('lc-open');
      back.setAttribute('aria-disabled', 'true'); back.tabIndex = -1; back.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.add('lc-has-card');
      info.hidden = false; bAgain.hidden = false; bPrint.hidden = false; bDraw.hidden = true; link.hidden = true;
      note.textContent = '';
    }
    function showBack() {
      state = 'idle';
      root.classList.add('lc-idle');
      card.classList.remove('lc-open');
      back.removeAttribute('aria-disabled'); back.tabIndex = 0; back.removeAttribute('aria-hidden');
      document.documentElement.classList.remove('lc-has-card');
      info.hidden = true; parts.hidden = true; bAgain.hidden = true; bPrint.hidden = true; bDraw.hidden = false; remind.hidden = true;
      note.textContent = W.hint;
    }
    function openRestored(rec, dateFromRec) {
      var e = byId[rec.id];
      if (!e) return false;
      cur = { entry: e, part: Math.min(rec.part || 0, e.parts.length - 1), date: rec.date };
      setImg(frontImg, e.parts[cur.part].img);
      card.style.transition = 'none'; card.classList.add('lc-flipped'); void card.offsetWidth; card.style.transition = '';
      showOpen(true); renderInfo(false);
      return true;
    }

    /* ---------- hanh dong chinh ---------- */
    function pick() {
      var n = entries.length, i = randInt(n), tries = 0;
      while (cur && entries[i].id === cur.entry.id && n > 1 && tries++ < 10) i = randInt(n);
      return entries[i];
    }
    function requestDraw() {
      if (busy || !entries.length) return;
      Sound.unlock();
      var rec = loadRec();
      if (state === 'open' && samePeriod(rec)) {
        remind.hidden = false; remind.scrollIntoView && remind.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
        rMore.focus({ preventScroll: true });
        return;
      }
      doDraw();
    }
    function doDraw() {
      if (busy) return; busy = true; remind.hidden = true;
      var wasOpen = state === 'open';
      state = 'busy';
      var entry = pick();
      var first = entry.parts[0];
      var run = Promise.resolve();
      if (wasOpen) {
        card.classList.remove('lc-flipped', 'lc-open');
        document.documentElement.classList.remove('lc-has-card');
        info.hidden = true; parts.hidden = true; bPrint.hidden = true; bAgain.hidden = true;
        run = wait(700);
      }
      run.then(function () {
        back.setAttribute('aria-disabled', 'true');
        Sound.draw();
        lift.classList.remove('lc-on'); halo.classList.remove('lc-on'); card.classList.remove('lc-wiggle'); void card.offsetWidth;
        lift.classList.add('lc-on'); halo.classList.add('lc-on'); card.classList.add('lc-wiggle');
        return Promise.all([preload(first.img), wait(550)]);
      }).then(function () {
        cur = { entry: entry, part: 0, date: isoDate(new Date()) };
        setImg(frontImg, first.img);
        card.classList.remove('lc-wiggle');
        card.classList.add('lc-flipped');
        return wait(1000);
      }).then(function () {
        var rec = saveRec(entry, 0); cur.date = rec.date;
        showOpen(false); renderInfo(true);
        Sound.open();
        info.scrollIntoView && info.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
        try { info.focus({ preventScroll: true }); } catch (e) {}
        setTimeout(function () { lift.classList.remove('lc-on'); halo.classList.remove('lc-on'); }, 1000);
        busy = false;
      }).catch(function () { busy = false; if (state === 'busy') state = wasOpen ? 'open' : 'idle'; });
    }

    back.addEventListener('click', function () { if (state === 'idle') requestDraw(); });
    bDraw.addEventListener('click', requestDraw);
    bAgain.addEventListener('click', requestDraw);
    rMore.addEventListener('click', doDraw);
    rKeep.addEventListener('click', function () { remind.hidden = true; try { info.focus({ preventScroll: true }); } catch (e) {} });
    prev.addEventListener('click', function () { setPart(cur.part - 1, true); });
    next.addEventListener('click', function () { setPart(cur.part + 1, true); });
    bPrint.addEventListener('click', function () { if (cur) { buildSheet(); window.print(); } });
    function onKey(ev) {
      if (state !== 'open' || !cur || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'ArrowLeft') setPart(cur.part - 1, true);
      else if (ev.key === 'ArrowRight') setPart(cur.part + 1, true);
    }
    root.addEventListener('keydown', onKey);
    document.addEventListener('keydown', function (ev) { if (ev.target === document.body || ev.target === document.documentElement) onKey(ev); });
    var sx = null, sy = 0;
    front.addEventListener('pointerdown', function (ev) { sx = ev.clientX; sy = ev.clientY; });
    front.addEventListener('pointerup', function (ev) {
      if (sx === null || !cur) return;
      var dx = ev.clientX - sx, dy = ev.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dy) < 70) setPart(cur.part + (dx < 0 ? 1 : -1), true);
    });
    front.addEventListener('pointercancel', function () { sx = null; });
    window.addEventListener('beforeprint', function () { if (cur && state === 'open') buildSheet(); });

    /* ---------- t\u1ea3i d\u1eef li\u1ec7u ---------- */
    note.textContent = '\u0110ang chu\u1ea9n b\u1ecb\u2026';
    bDraw.disabled = true;
    fetch(ROOT_URL + 'data.json?v=' + VER).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      data = d; entries = (d.sets && d.sets[modeKey]) || [];
      entries.forEach(function (e) { byId[e.id] = e; });
      if (!entries.length) throw new Error('empty');
      bDraw.disabled = false;
      var rec = loadRec();
      if (rec && samePeriod(rec) && byId[rec.id]) { openRestored(rec); }
      else {
        showBack();
        if (rec && byId[rec.id]) {
          link.hidden = false;
          bReview.textContent = W.review + viDate(rec.date);
          bReview.onclick = function () { openRestored(rec); };
        }
      }
      if (petals) startPetals(petals, root);
    }).catch(function () {
      note.textContent = '';
      var e = el('p', 'lc-err'); e.setAttribute('role', 'alert');
      e.textContent = 'Ch\u01b0a t\u1ea3i \u0111\u01b0\u1ee3c d\u1eef li\u1ec7u. B\u1ea1n vui l\u00f2ng t\u1ea3i l\u1ea1i trang sau \u00edt ph\u00fat.';
      root.appendChild(e);
    });
    /* cho ki\u1ec3m th\u1eed */
    host.__lcRoot = root;
    host.__lc = { ready: function () { return entries.length; }, draw: requestDraw, state: function () { return state; }, cur: function () { return cur; } };
  }

  function boot() {
    var hosts = document.querySelectorAll('[data-lc-draw], #lc-draw');
    for (var i = 0; i < hosts.length; i++) { if (!hosts[i].__lcInit) { hosts[i].__lcInit = true; init(hosts[i]); } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
