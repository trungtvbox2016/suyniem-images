/* Loi Chua - Blog's Suy Ni\u1ec7m. Kh\u00f4ng ch\u1ee9a b\u00ed m\u1eadt. B\u1ea3n ph\u00e1t h\u00e0nh \u0111\u01b0\u1ee3c build.py chuy\u1ec3n non-ASCII th\u00e0nh \uXXXX. */
(function () {
  'use strict';
  var SCRIPT = document.currentScript;
  var ROOT_URL = (function () {
    var s = SCRIPT && SCRIPT.src ? SCRIPT.src : '';
    var m = s.match(/^(.*\/)draw(?:\.min)?\.js(?:\?.*)?$/);
    return m ? m[1] : 'https://trungtvbox2016.github.io/suyniem-images/loi-chua/';
  })();
  var VER = (function () {
    var s = SCRIPT && SCRIPT.src ? SCRIPT.src : '';
    var m = s.match(/[?&]v=([^&]+)/);
    return m ? m[1] : '1';
  })();

  var MODES = {
    tet: {
      title: 'H\u00e1i L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m',
      sub: '\u0110\u1ea7u n\u0103m, xin Ch\u00faa ban cho b\u1ea1n m\u1ed9t L\u1eddi l\u00e0m l\u1ed9c. H\u00e3y l\u1eb7ng l\u1ea1i m\u1ed9t ch\u00fat, r\u1ed3i ch\u1ea1m v\u00e0o th\u1ebb \u0111\u1ec3 h\u00e1i l\u1ed9c.',
      period: 'year',
      remind: 'B\u1ea1n \u0111\u00e3 nh\u1eadn L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m r\u1ed3i. M\u1ed7i ng\u01b0\u1eddi ch\u1ec9 n\u00ean h\u00e1i l\u1ed9c m\u1ed9t l\u1ea7n th\u00f4i, nh\u01b0ng n\u1ebfu l\u00f2ng mu\u1ed1n, b\u1ea1n v\u1eabn c\u00f3 th\u1ec3 h\u00e1i th\u00eam.',
      kicker: 'H\u00e1i L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m'
    },
    daily: {
      title: 'Nh\u1eadn L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y',
      sub: 'M\u1ed7i ng\u00e0y m\u1ed9t L\u1eddi Ch\u00faa \u0111\u1ec3 suy ni\u1ec7m. H\u00e3y l\u1eb7ng l\u1ea1i m\u1ed9t ch\u00fat, r\u1ed3i ch\u1ea1m v\u00e0o th\u1ebb \u0111\u1ec3 nh\u1eadn L\u1eddi Ch\u00faa.',
      period: 'day',
      remind: 'H\u00f4m nay b\u1ea1n \u0111\u00e3 nh\u1eadn L\u1eddi Ch\u00faa r\u1ed3i. M\u1ed7i ng\u01b0\u1eddi ch\u1ec9 n\u00ean nh\u1eadn m\u1ed9t l\u1ea7n th\u00f4i, nh\u01b0ng n\u1ebfu l\u00f2ng mu\u1ed1n, b\u1ea1n v\u1eabn c\u00f3 th\u1ec3 nh\u1eadn th\u00eam.',
      kicker: 'Nh\u1eadn L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y'
    }
  };

  /* Ch\u1eef theo t\u1eebng b\u1ea3n: b\u1ea3n T\u1ebft d\u00f9ng "h\u00e1i l\u1ed9c" (y\u00eau c\u1ea7u c\u1ee7a anh, 2026-12-14), b\u1ea3n h\u1eb1ng ng\u00e0y d\u00f9ng "nh\u1eadn L\u1eddi Ch\u00faa". */
  var WORDS = {
    tet: {
      draw: 'H\u00e1i l\u1ed9c', again: 'H\u00e1i l\u1ed9c kh\u00e1c', more: 'H\u00e1i th\u00eam m\u1ed9t l\u1ed9c', keep: 'Gi\u1eef l\u1ed9c \u0111\u00e3 h\u00e1i',
      backAria: 'Ch\u1ea1m \u0111\u1ec3 h\u00e1i l\u1ed9c ', hint: 'Ch\u1ea1m v\u00e0o th\u1ebb ho\u1eb7c nh\u1ea5n \u201CH\u00e1i l\u1ed9c\u201D.',
      foot: 'H\u00e1i l\u1ed9c m\u1ed9t l\u1ea7n. L\u1ed9c b\u1ea1n \u0111\u00e3 h\u00e1i \u0111\u01b0\u1ee3c l\u01b0u ngay tr\u00ean thi\u1ebft b\u1ecb n\u00e0y.',
      date: 'H\u00e1i l\u1ed9c ng\u00e0y ', review: 'Xem l\u1ea1i l\u1ed9c \u0111\u00e3 h\u00e1i ng\u00e0y ', done: 'B\u1ea1n \u0111\u00e3 h\u00e1i \u0111\u01b0\u1ee3c l\u1ed9c ',
      printAria: 'In l\u1ed9c ho\u1eb7c l\u01b0u th\u00e0nh PDF'
    },
    daily: {
      draw: 'Nh\u1eadn L\u1eddi Ch\u00faa h\u00f4m nay', again: 'Nh\u1eadn L\u1eddi Ch\u00faa kh\u00e1c', more: 'Nh\u1eadn th\u00eam L\u1eddi Ch\u00faa', keep: 'Gi\u1eef L\u1eddi Ch\u00faa \u0111\u00e3 nh\u1eadn',
      backAria: 'Ch\u1ea1m \u0111\u1ec3 nh\u1eadn L\u1eddi Ch\u00faa ', hint: 'Ch\u1ea1m v\u00e0o th\u1ebb ho\u1eb7c nh\u1ea5n \u201CNh\u1eadn L\u1eddi Ch\u00faa h\u00f4m nay\u201D.',
      foot: 'M\u1ed7i ng\u00e0y m\u1ed9t L\u1eddi Ch\u00faa. L\u1eddi Ch\u00faa b\u1ea1n \u0111\u00e3 nh\u1eadn \u0111\u01b0\u1ee3c l\u01b0u ngay tr\u00ean thi\u1ebft b\u1ecb n\u00e0y.',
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


  /* ---------- Khung gi\u1edd H\u00e1i l\u1ed9c T\u1ebft (y\u00eau c\u1ea7u c\u1ee7a anh, 2026-12-14) ----------
     Ch\u1ec9 m\u1edf t\u1eeb 21:00 (gi\u1edd Vi\u1ec7t Nam, UTC+7) ng\u00e0y cu\u1ed1i n\u0103m c\u0169 (\u0111\u00eam giao th\u1eeba, t\u1ee9c ng\u00e0y tr\u01b0\u1edbc M\u1ed3ng 1)
     \u0111\u1ebfn h\u1ebft 23:59:59 ng\u00e0y M\u1ed3ng 3 T\u1ebft. T\u00ednh t\u1eeb m\u1ed1c th\u1eddi gian tuy\u1ec7t \u0111\u1ed1i n\u00ean kh\u00f4ng ph\u1ee5 thu\u1ed9c m\u00fai gi\u1edd m\u00e1y.
     ?lc_now=<ISO c\u00f3 m\u00fai gi\u1edd> ch\u1ec9 \u0111\u1ec3 xem th\u1eed (ch\u1ec9 \u0111\u1ed5i hi\u1ec3n th\u1ecb). */
/* L\u1ecbch \u00e2m Vi\u1ec7t Nam \u2014 thu\u1eadt to\u00e1n H\u1ed3 Ng\u1ecdc \u0110\u1ee9c, m\u00fai gi\u1edd +7. Ch\u00e9p nguy\u00ean t\u1eeb lich/src/lunar.js (d\u00f9ng \u0111\u1ec3 t\u00ednh ng\u00e0y T\u1ebft). */
var SNLunar = (function () {
  'use strict';
  var TZ = 7, PI = Math.PI;
  var CAN = ['Gi\u00e1p', '\u1ea4t', 'B\u00ednh', '\u0110inh', 'M\u1eadu', 'K\u1ef7', 'Canh', 'T\u00e2n', 'Nh\u00e2m', 'Qu\u00fd'];
  var CHI = ['T\u00fd', 'S\u1eedu', 'D\u1ea7n', 'M\u00e3o', 'Th\u00ecn', 'T\u1ef5', 'Ng\u1ecd', 'M\u00f9i', 'Th\u00e2n', 'D\u1eadu', 'Tu\u1ea5t', 'H\u1ee3i'];
  function INT(d) { return Math.floor(d); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    var a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    var d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  function sunLongitude(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    return L - PI * 2 * INT(L / (PI * 2));
  }
  function getSunLongitude(dn) { return INT(sunLongitude(dn - 0.5 - TZ / 24) / PI * 6); }
  function getNewMoonDay(k) { return INT(newMoon(k) + 0.5 + TZ / 24); }
  function getLunarMonth11(yy) {
    var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = getNewMoonDay(k);
    if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1);
    return nm;
  }
  function getLeapMonthOffset(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1;
    var arc = getSunLongitude(getNewMoonDay(k + i));
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  var cache = {};
  function solarToLunarJd(dayNumber) {
    if (cache[dayNumber]) return cache[dayNumber];
    var ymd = jdToDate(dayNumber), yy = ymd[2];
    var k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    var monthStart = getNewMoonDay(k + 1);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k);
    var a11 = getLunarMonth11(yy), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1); }
    else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1); }
    var lunarDay = dayNumber - monthStart + 1, diff = INT((monthStart - a11) / 29), leap = false, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      var lmd = getLeapMonthOffset(a11);
      if (diff >= lmd) { lunarMonth = diff + 10; if (diff === lmd) leap = true; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    var nextStart = getNewMoonDay(INT((monthStart - 2415021.076998695) / 29.530588853 + 0.5) + 1);
    var r = { day: lunarDay, month: lunarMonth, year: lunarYear, leap: leap, monthLength: nextStart - monthStart };
    cache[dayNumber] = r;
    return r;
  }
  function lunarToSolarJd(lunarDay, lunarMonth, lunarYear, lunarLeap) {
    var a11, b11;
    if (lunarMonth < 11) { a11 = getLunarMonth11(lunarYear - 1); b11 = getLunarMonth11(lunarYear); }
    else { a11 = getLunarMonth11(lunarYear); b11 = getLunarMonth11(lunarYear + 1); }
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853), off = lunarMonth - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      var leapOff = getLeapMonthOffset(a11), leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (lunarLeap && lunarMonth !== leapMonth) return null;
      if (lunarLeap || off >= leapOff) off += 1;
    } else if (lunarLeap) return null;
    return getNewMoonDay(k + off) + lunarDay - 1;
  }
  /** Ng\u00e0y M\u1ed3ng M\u1ed9t T\u1ebft (JD) c\u1ee7a n\u0103m \u00e2m l\u1ecbch c\u00f3 T\u1ebft r\u01a1i v\u00e0o n\u0103m d\u01b0\u01a1ng yy. */
  function tetJd(yy) { return lunarToSolarJd(1, 1, yy, false); }
  function canChiYear(ly) { return CAN[mod(ly + 6, 10)] + ' ' + CHI[mod(ly + 8, 12)]; }
  function canChiMonth(lm, ly) { return CAN[mod(ly * 12 + lm + 3, 10)] + ' ' + CHI[mod(lm + 1, 12)]; }
  function canChiDay(jd) { return CAN[mod(jd + 9, 10)] + ' ' + CHI[mod(jd + 1, 12)]; }
  return {
    jdFromDate: jdFromDate, jdToDate: jdToDate, solarToLunarJd: solarToLunarJd, lunarToSolarJd: lunarToSolarJd,
    tetJd: tetJd, canChiYear: canChiYear, canChiMonth: canChiMonth, canChiDay: canChiDay
  };
})();
  var VN_OFF = 7 * 3600000, DAY_MS = 86400000;
  function tetWindow(solarYear) {
    var jd = SNLunar.tetJd(solarYear), d = SNLunar.jdToDate(jd), g = SNLunar.jdToDate(jd - 1);
    var m1 = Date.UTC(d[2], d[1] - 1, d[0]) - VN_OFF;          // 00:00 VN ng\u00e0y M\u1ed3ng 1
    return {
      year: solarYear, canChi: SNLunar.canChiYear(solarYear),
      open: m1 - DAY_MS + 21 * 3600000,                          // 21:00 VN \u0111\u00eam giao th\u1eeba
      close: m1 + 3 * DAY_MS,                                     // 00:00 VN ng\u00e0y M\u1ed3ng 4 (= sau 23:59:59 M\u1ed3ng 3)
      giaoThua: g[0] + '/' + g[1] + '/' + g[2],
      tet: d[0] + '/' + d[1] + '/' + d[2]
    };
  }
  function tetStatus(ms) {
    var y = new Date(ms + VN_OFF).getUTCFullYear();
    var w = tetWindow(y);
    if (ms >= w.close) w = tetWindow(y + 1);
    var open = ms >= w.open && ms < w.close;
    return { open: open, next: w, now: ms, changeAt: open ? w.close : w.open };
  }
  function lcNowParam() {
    try {
      var q = new URLSearchParams(window.location.search).get('lc_now');
      if (q && /(Z|[+-]\d\d:?\d\d)$/.test(q.trim())) { var t = Date.parse(q.trim()); if (!isNaN(t)) return t; }
    } catch (e) {}
    return null;
  }
  function lcNow() { var t = lcNowParam(); return t === null ? Date.now() : t; }
  function lcNowForced() { return lcNowParam() !== null; }

  /* ---------- \u1ee9ng d\u1ee5ng ---------- */

  /* ---------- BB-28: Ten Thanh / Ho ten + Y cau nguyen Duc Thanh Cha ----------
     Y cau nguyen: 2026 theo hdgmvietnam.com (nguon popesprayer.va); 2027 theo ban PDF tieng Viet chinh thuc
     https://www.popesprayer.va/wp-content/uploads/2026/03/VI-POPE-LEO-XIV-PRAYER-INTENTIONS-2027.pdf */
  var INTENTIONS = {
    2026: [
      { t: "Cho vi\u1ec7c c\u1ea7u nguy\u1ec7n v\u1edbi L\u1eddi Ch\u00faa.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 vi\u1ec7c c\u1ea7u nguy\u1ec7n v\u1edbi L\u1eddi Ch\u00faa tr\u1edf th\u00e0nh ngu\u1ed3n d\u01b0\u1ee1ng nu\u00f4i \u0111\u1eddi s\u1ed1ng v\u00e0 ngu\u1ed3n hy v\u1ecdng trong c\u00e1c c\u1ed9ng \u0111o\u00e0n, gi\u00fap ch\u00fang ta x\u00e2y d\u1ef1ng m\u1ed9t Gi\u00e1o h\u1ed9i huynh \u0111\u1ec7 v\u00e0 loan b\u00e1o Tin M\u1eebng h\u01a1n." },
      { t: "Cho tr\u1ebb em m\u1eafc b\u1ec7nh nan y.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n cho nh\u1eefng tr\u1ebb em \u0111ang ch\u1ecbu \u0111\u1ef1ng b\u1ec7nh nan y v\u00e0 gia \u0111\u00ecnh c\u00e1c em nh\u1eadn \u0111\u01b0\u1ee3c s\u1ef1 ch\u0103m s\u00f3c y t\u1ebf v\u00e0 s\u1ef1 h\u1ed7 tr\u1ee3 c\u1ea7n thi\u1ebft, kh\u00f4ng bao gi\u1edd \u0111\u00e1nh m\u1ea5t ngh\u1ecb l\u1ef1c v\u00e0 hy v\u1ecdng." },
      { t: "Cho vi\u1ec7c gi\u1ea3i tr\u1eeb v\u0169 kh\u00ed v\u00e0 h\u00f2a b\u00ecnh.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 c\u00e1c qu\u1ed1c gia h\u01b0\u1edbng t\u1edbi vi\u1ec7c gi\u1ea3i tr\u1eeb v\u0169 kh\u00ed m\u1ed9t c\u00e1ch hi\u1ec7u qu\u1ea3, \u0111\u1eb7c bi\u1ec7t l\u00e0 gi\u1ea3i tr\u1eeb v\u0169 kh\u00ed h\u1ea1t nh\u00e2n, v\u00e0 \u0111\u1ec3 c\u00e1c nh\u00e0 l\u00e3nh \u0111\u1ea1o th\u1ebf gi\u1edbi ch\u1ecdn con \u0111\u01b0\u1eddng \u0111\u1ed1i tho\u1ea1i v\u00e0 ngo\u1ea1i giao thay v\u00ec b\u1ea1o l\u1ef1c." },
      { t: "Cho c\u00e1c linh m\u1ee5c \u0111ang kh\u1ee7ng ho\u1ea3ng.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n cho c\u00e1c linh m\u1ee5c \u0111ang tr\u1ea3i qua nh\u1eefng kho\u1ea3nh kh\u1eafc kh\u1ee7ng ho\u1ea3ng trong \u01a1n g\u1ecdi, \u0111\u1ec3 h\u1ecd t\u00ecm \u0111\u01b0\u1ee3c s\u1ef1 \u0111\u1ed3ng h\u00e0nh c\u1ea7n thi\u1ebft v\u00e0 \u0111\u1ec3 c\u1ed9ng \u0111o\u00e0n n\u00e2ng \u0111\u1ee1 h\u1ecd b\u1eb1ng s\u1ef1 th\u1ea5u hi\u1ec3u v\u00e0 l\u1eddi c\u1ea7u nguy\u1ec7n." },
      { t: "\u0110\u1ec3 m\u1ecdi ng\u01b0\u1eddi \u0111\u1ec1u c\u00f3 l\u01b0\u01a1ng th\u1ef1c.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 t\u1ea5t c\u1ea3 m\u1ecdi ng\u01b0\u1eddi, t\u1eeb nh\u1eefng nh\u00e0 s\u1ea3n xu\u1ea5t l\u1edbn \u0111\u1ebfn nh\u1eefng ng\u01b0\u1eddi ti\u00eau d\u00f9ng nh\u1ecf, cam k\u1ebft tr\u00e1nh l\u00e3ng ph\u00ed th\u1ef1c ph\u1ea9m v\u00e0 \u0111\u1ea3m b\u1ea3o r\u1eb1ng m\u1ecdi ng\u01b0\u1eddi \u0111\u1ec1u c\u00f3 th\u1ec3 ti\u1ebfp c\u1eadn v\u1edbi th\u1ef1c ph\u1ea9m ch\u1ea5t l\u01b0\u1ee3ng." },
      { t: "Cho c\u00e1c gi\u00e1 tr\u1ecb trong th\u1ec3 thao.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 th\u1ec3 thao tr\u1edf th\u00e0nh c\u00f4ng c\u1ee5 c\u1ee7a h\u00f2a b\u00ecnh, g\u1eb7p g\u1ee1 v\u00e0 \u0111\u1ed1i tho\u1ea1i gi\u1eefa c\u00e1c n\u1ec1n v\u0103n h\u00f3a v\u00e0 qu\u1ed1c gia, \u0111\u1ed3ng th\u1eddi th\u00fac \u0111\u1ea9y c\u00e1c gi\u00e1 tr\u1ecb nh\u01b0 t\u00f4n tr\u1ecdng, li\u00ean \u0111\u1edbi v\u00e0 ph\u00e1t tri\u1ec3n con ng\u01b0\u1eddi." },
      { t: "Cho vi\u1ec7c t\u00f4n tr\u1ecdng s\u1ef1 s\u1ed1ng con ng\u01b0\u1eddi.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 s\u1ef1 s\u1ed1ng con ng\u01b0\u1eddi \u0111\u01b0\u1ee3c t\u00f4n tr\u1ecdng v\u00e0 b\u1ea3o v\u1ec7 trong m\u1ecdi giai \u0111o\u1ea1n, v\u00e0 \u0111\u1ec3 nh\u1eadn bi\u1ebft s\u1ef1 s\u1ed1ng l\u00e0 m\u1ed9t m\u00f3n qu\u00e0 t\u1eeb Thi\u00ean Ch\u00faa." },
      { t: "Cho vi\u1ec7c loan b\u00e1o Tin M\u1eebng t\u1ea1i ph\u1ed1 th\u1ecb.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 t\u1ea1i c\u00e1c th\u00e0nh ph\u1ed1 l\u1edbn, n\u01a1i th\u01b0\u1eddng b\u1ecb bao tr\u00f9m b\u1edfi s\u1ef1 v\u00f4 danh v\u00e0 c\u00f4 \u0111\u01a1n, ch\u00fang ta t\u00ecm ra nh\u1eefng c\u00e1ch th\u1ee9c m\u1edbi \u0111\u1ec3 loan b\u00e1o Tin M\u1eebng, kh\u00e1m ph\u00e1 nh\u1eefng con \u0111\u01b0\u1eddng s\u00e1ng t\u1ea1o \u0111\u1ec3 x\u00e2y d\u1ef1ng c\u1ed9ng \u0111o\u00e0n." },
      { t: "Cho vi\u1ec7c ch\u0103m s\u00f3c ngu\u1ed3n n\u01b0\u1edbc.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 c\u00f3 m\u1ed9t s\u1ef1 qu\u1ea3n l\u00fd ngu\u1ed3n n\u01b0\u1edbc c\u00f4ng b\u1eb1ng v\u00e0 b\u1ec1n v\u1eefng, v\u00ec \u0111\u00e2y l\u00e0 m\u1ed9t t\u00e0i nguy\u00ean thi\u1ebft y\u1ebfu, \u0111\u1ec3 m\u1ecdi ng\u01b0\u1eddi \u0111\u1ec1u c\u00f3 quy\u1ec1n ti\u1ebfp c\u1eadn b\u00ecnh \u0111\u1eb3ng v\u1edbi ngu\u1ed3n n\u01b0\u1edbc s\u1ea1ch." },
      { t: "Cho m\u1ee5c v\u1ee5 s\u1ee9c kh\u1ecfe tinh th\u1ea7n.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 m\u1ee5c v\u1ee5 s\u1ee9c kh\u1ecfe tinh th\u1ea7n \u0111\u01b0\u1ee3c thi\u1ebft l\u1eadp trong to\u00e0n th\u1ec3 Gi\u00e1o h\u1ed9i, gi\u00fap v\u01b0\u1ee3t qua s\u1ef1 k\u1ef3 th\u1ecb v\u00e0 ph\u00e2n bi\u1ec7t \u0111\u1ed1i x\u1eed \u0111\u1ed1i v\u1edbi nh\u1eefng ng\u01b0\u1eddi m\u1eafc b\u1ec7nh t\u00e2m l\u00fd." },
      { t: "Cho vi\u1ec7c s\u1eed d\u1ee5ng t\u00e0i s\u1ea3n \u0111\u00fang \u0111\u1eafn.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 t\u00e0i s\u1ea3n \u0111\u01b0\u1ee3c s\u1eed d\u1ee5ng \u0111\u00fang \u0111\u1eafn, kh\u00f4ng b\u1ecb c\u00e1m d\u1ed7 b\u1edfi l\u00f2ng \u00edch k\u1ef7, nh\u01b0ng lu\u00f4n \u0111\u01b0\u1ee3c \u0111\u1eb7t \u0111\u1ec3 ph\u1ee5c v\u1ee5 c\u00f4ng \u00edch v\u00e0 t\u00ecnh li\u00ean \u0111\u1edbi v\u1edbi nh\u1eefng ng\u01b0\u1eddi k\u00e9m may m\u1eafn h\u01a1n." },
      { t: "Cho c\u00e1c gia \u0111\u00ecnh \u0111\u01a1n th\u00e2n.", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n cho nh\u1eefng gia \u0111\u00ecnh \u0111ang tr\u1ea3i qua s\u1ef1 v\u1eafng b\u00f3ng c\u1ee7a cha ho\u1eb7c m\u1eb9, \u0111\u1ec3 h\u1ecd t\u00ecm th\u1ea5y s\u1ef1 n\u00e2ng \u0111\u1ee1 v\u00e0 \u0111\u1ed3ng h\u00e0nh trong Gi\u00e1o h\u1ed9i, c\u0169ng nh\u01b0 t\u00ecm \u0111\u01b0\u1ee3c s\u1ef1 gi\u00fap \u0111\u1ee1 v\u00e0 s\u1ee9c m\u1ea1nh trong \u0111\u1ee9c tin khi \u0111\u1ed1i di\u1ec7n v\u1edbi nh\u1eefng th\u1eddi \u0111i\u1ec3m kh\u00f3 kh\u0103n." }
    ],
    2027: [
      { t: "C\u1ea7u cho s\u1ee9c m\u1ea1nh c\u1ee7a l\u1eddi c\u1ea7u nguy\u1ec7n \u0111\u01b0\u1ee3c kh\u00e1m ph\u00e1", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 m\u1ecdi th\u00e0nh ph\u1ea7n trong H\u1ed9i Th\u00e1nh c\u00f3 th\u1ec3 kh\u00e1m ph\u00e1 s\u1ee9c m\u1ea1nh c\u1ee7a l\u1eddi c\u1ea7u nguy\u1ec7n nh\u01b0 m\u1ed9t cu\u1ed9c g\u1eb7p g\u1ee1 c\u00e1 v\u1ecb v\u1edbi Ch\u00faa, \u0110\u1ea5ng bi\u1ebfn \u0111\u1ed5i t\u00e2m h\u1ed3n ch\u00fang ta v\u00e0 c\u1ea3 th\u1ebf gi\u1edbi." },
      { t: "C\u1ea7u cho nh\u1eefng ng\u01b0\u1eddi ch\u0103m s\u00f3c ng\u01b0\u1eddi kh\u00e1c", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 nh\u1eefng ai ch\u0103m s\u00f3c cho s\u1ee9c kh\u1ecfe to\u00e0n di\u1ec7n c\u1ee7a ng\u01b0\u1eddi kh\u00e1c c\u0169ng nh\u1eadn \u0111\u01b0\u1ee3c s\u1ef1 n\u00e2ng \u0111\u1ee1 c\u1ea7n thi\u1ebft, v\u00e0 v\u1edbi l\u00f2ng ki\u00ean nh\u1eabn, kh\u00f4n ngoan v\u00e0 b\u1ec1n ch\u00ed, h\u1ecd c\u00f3 th\u1ec3 m\u1edf ra nh\u1eefng con \u0111\u01b0\u1eddng ch\u1eefa l\u00e0nh n\u1ed9i t\u00e2m v\u00e0 hy v\u1ecdng." },
      { t: "C\u1ea7u cho s\u1ef1 s\u1ed1ng v\u00e0 ph\u1ea9m gi\u00e1 con ng\u01b0\u1eddi \u0111\u01b0\u1ee3c t\u00f4n tr\u1ecdng", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 gi\u1eefa m\u1ed9t n\u1ec1n v\u0103n h\u00f3a \u0111\u1ec1 cao hi\u1ec7u su\u1ea5t v\u00e0 k\u1ebft qu\u1ea3 t\u1ee9c th\u1eddi, ch\u00fang ta c\u00f3 th\u1ec3 kh\u00e1m ph\u00e1 v\u00e0 tr\u00e2n tr\u1ecdng ph\u1ea9m gi\u00e1 \u0111\u1ed9c \u0111\u00e1o c\u1ee7a m\u1ed7i con ng\u01b0\u1eddi, c\u1ea3 n\u01a1i ch\u00ednh m\u00ecnh v\u00e0 tha nh\u00e2n." },
      { t: "C\u1ea7u cho ngh\u1ec7 thu\u1eadt tr\u1edf th\u00e0nh m\u00f3n qu\u00e0 nh\u00e2n v\u0103n", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 ngh\u1ec7 thu\u1eadt \u0111\u01b0\u1ee3c nh\u00ecn nh\u1eadn nh\u01b0 m\u1ed9t m\u00f3n qu\u00e0 \u0111\u00edch th\u1ef1c, gi\u00fap con ng\u01b0\u1eddi tr\u1edf n\u00ean nh\u00e2n v\u0103n h\u01a1n, n\u00e2ng t\u00e2m h\u1ed3n l\u00ean, v\u00e0 gi\u00fap ch\u00fang ta chi\u00eam ng\u1eafm v\u1ebb \u0111\u1eb9p c\u1ee7a Thi\u00ean Ch\u00faa n\u01a1i c\u00f4ng tr\u00ecnh t\u1ea1o d\u1ef1ng." },
      { t: "C\u1ea7u cho m\u1ecdi ng\u01b0\u1eddi c\u00f3 c\u01a1 h\u1ed9i vi\u1ec7c l\u00e0m", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 s\u1ef1 ph\u00e1t tri\u1ec3n c\u00f4ng ngh\u1ec7 m\u1edf ra nh\u1eefng c\u01a1 h\u1ed9i vi\u1ec7c l\u00e0m x\u1ee9ng h\u1ee3p v\u1edbi ph\u1ea9m gi\u00e1 con ng\u01b0\u1eddi, v\u00e0 \u0111\u1ec3 s\u1ef1 c\u1ed9ng t\u00e1c gi\u1eefa c\u00e1c th\u1ebf h\u1ec7 ki\u1ebfn t\u1ea1o m\u1ed9t t\u01b0\u01a1ng lai trong \u0111\u00f3 m\u1ed7i ng\u01b0\u1eddi c\u00f3 th\u1ec3 \u0111em t\u00e0i n\u0103ng c\u1ee7a m\u00ecnh ph\u1ee5c v\u1ee5 c\u00f4ng \u00edch." },
      { t: "C\u1ea7u cho vi\u1ec7c s\u1eed d\u1ee5ng \u0111\u00fang \u0111\u1eafn tr\u00ed tu\u1ec7 nh\u00e2n t\u1ea1o", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 tr\u00ed tu\u1ec7 nh\u00e2n t\u1ea1o lu\u00f4n \u0111\u01b0\u1ee3c ph\u00e1t tri\u1ec3n nh\u1eb1m ph\u1ee5c v\u1ee5 ph\u1ea9m gi\u00e1 con ng\u01b0\u1eddi, v\u00e0 \u0111\u1ec3 ch\u00fang ta bi\u1ebft s\u1eed d\u1ee5ng n\u00f3 c\u00e1ch kh\u00f4n ngoan." },
      { t: "C\u1ea7u cho c\u00e1c \u00f4ng b\u00e0 v\u00e0 b\u1eadc cao ni\u00ean", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 c\u00e1c th\u00e0nh ph\u1ea7n trong Gi\u00e1o H\u1ed9i lu\u00f4n bi\u1ebft tr\u00e2n tr\u1ecdng kho t\u00e0ng \u0111\u1ee9c tin v\u00e0 s\u1ef1 kh\u00f4n ngoan m\u00e0 c\u00e1c \u00f4ng b\u00e0 v\u00e0 b\u1eadc cao ni\u00ean trao t\u1eb7ng, v\u00e0 s\u1eb5n s\u00e0ng h\u1ecdc h\u1ecfi t\u1eeb kinh nghi\u1ec7m c\u1ee7a h\u1ecd." },
      { t: "C\u1ea7u cho \u01a1n g\u1ecdi c\u1ee7a ng\u01b0\u1eddi tr\u1ebb", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 nh\u1eefng ng\u01b0\u1eddi tr\u1ebb \u0111ang t\u00ecm ki\u1ebfm \u01a1n g\u1ecdi \u0111\u1eddi m\u00ecnh, c\u00f3 th\u1ec3 nh\u1eadn ra \u0110\u1ee9c Gi\u00easu Kit\u00f4 l\u00e0 ng\u01b0\u1eddi b\u1ea1n \u0111\u1ed3ng h\u00e0nh, \u0110\u1ea5ng m\u00e0 h\u1ecd c\u00f3 th\u1ec3 m\u1edf l\u00f2ng m\u00ecnh ra." },
      { t: "C\u1ea7u cho s\u1ef1 ho\u00e1n c\u1ea3i sinh th\u00e1i to\u00e0n di\u1ec7n", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 bi\u1ebft h\u1ecdc c\u00e1ch s\u1ed1ng trong m\u1ed9t m\u1ed1i t\u01b0\u01a1ng quan m\u1edbi v\u1edbi c\u00f4ng tr\u00ecnh t\u1ea1o d\u1ef1ng, b\u1ea3o v\u1ec7 thi\u00ean nhi\u00ean b\u1eb1ng c\u00f4ng l\u00fd, v\u00e0 khi chi\u00eam ng\u1eafm t\u1ea1o v\u1eadt, ch\u00fang ta t\u00ecm th\u1ea5y con \u0111\u01b0\u1eddng d\u1eabn \u0111\u1ebfn m\u1ed9t l\u1ed1i s\u1ed1ng h\u00e0i h\u00f2a v\u00e0 bi\u1ebft \u01a1n h\u01a1n." },
      { t: "C\u1ea7u cho c\u00e1c c\u1ed9ng \u0111o\u00e0n Kit\u00f4 h\u1eefu", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 m\u1ed7i gi\u00e1o x\u1ee9, c\u1ed9ng \u0111o\u00e0n hay c\u00e1c nh\u00f3m Kit\u00f4 h\u1eefu tr\u1edf th\u00e0nh m\u1ed9t trung t\u00e2m truy\u1ec1n gi\u00e1o, \u0111\u00e0o luy\u1ec7n nh\u1eefng m\u00f4n \u0111\u1ec7 m\u1edbi s\u1eb5n s\u00e0ng ph\u1ee5c v\u1ee5 Tin M\u1eebng." },
      { t: "C\u1ea7u cho vi\u1ec7c h\u1ed9i nh\u1eadp c\u1ee7a ng\u01b0\u1eddi di d\u00e2n", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n c\u00f9ng Th\u00e1nh Gia Th\u1ea5t \u0111\u1ed3ng h\u00e0nh v\u00e0 an \u1ee7i nh\u1eefng ng\u01b0\u1eddi di d\u00e2n v\u00e0 nh\u1eefng ai ph\u1ea3i r\u1eddi b\u1ecf qu\u00ea h\u01b0\u01a1ng tr\u00ean h\u00e0nh tr\u00ecnh ly t\u00e1n, gi\u00fap h\u1ecd t\u00ecm \u0111\u01b0\u1ee3c nh\u1eefng c\u1ed9ng \u0111o\u00e0n \u0111\u00f3n nh\u1eadn h\u1ecd v\u1edbi ph\u1ea9m gi\u00e1, t\u00ecnh li\u00ean \u0111\u1edbi v\u00e0 s\u1ef1 h\u1ed9i nh\u1eadp \u0111\u00edch th\u1ef1c." },
      { t: "C\u1ea7u cho \u01a1n g\u1ecdi Kit\u00f4 gi\u00e1o c\u1ee7a gia \u0111\u00ecnh", p: "Ch\u00fang ta h\u00e3y c\u1ea7u nguy\u1ec7n \u0111\u1ec3 c\u00e1c gia \u0111\u00ecnh Kit\u00f4 h\u1eefu tr\u1edf th\u00e0nh nh\u1eefng ch\u1ee9ng nh\u00e2n s\u1ed1ng \u0111\u1ed9ng c\u1ee7a Tin M\u1eebng gi\u1eefa x\u00e3 h\u1ed9i, v\u00e0 ng\u00e0y c\u00e0ng bi\u1ebft tr\u1edf n\u00ean nh\u1eefng m\u00e1i \u1ea5m vun tr\u1ed3ng \u0111\u1ee9c tin, ni\u1ec1m hy v\u1ecdng v\u00e0 t\u00ecnh y\u00eau th\u01b0\u01a1ng." }
    ]
  };
  var NAME_KEY = 'lcDraw.name', NAME_MAX = 60;
  var PLATE_H = 128; /* chieu cao dai ten tren anh 1080px */
  function cleanName(s) {
    s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
    if (s.length > NAME_MAX) { s = s.slice(0, NAME_MAX); try { s = s.replace(/[\uD800-\uDBFF]$/, ''); } catch (e) {} s = s.trim(); }
    return s;
  }
  function vnYearMonth() {
    var t = new Date(lcNow() + 7 * 3600000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 };
  }
  function loadImgCORS(url) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = function () { resolve(im); };
      im.onerror = function () { reject(new Error('img')); };
      im.src = url;
    });
  }
  /* Ve the goc 1080x1620 + dai ten o day (chi khi co ten). Tra ve canvas. */
  function drawCardCanvas(img, name) {
    var W = 1080, H = 1620, PH = name ? PLATE_H : 0;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H + PH;
    var c = cv.getContext('2d');
    c.drawImage(img, 0, 0, W, H);
    if (name) {
      var g = c.createLinearGradient(0, H, 0, H + PH);
      g.addColorStop(0, '#fbf4e3'); g.addColorStop(1, '#f3e7cc');
      c.fillStyle = g; c.fillRect(0, H, W, PH);
      /* duong chi vang doi + vien hai ben cho lien mach voi khung the */
      c.fillStyle = '#b08d57'; c.fillRect(0, H, W, 4);
      c.fillStyle = 'rgba(176,141,87,.55)'; c.fillRect(0, H + 9, W, 2);
      c.fillRect(0, H + PH - 5, W, 5);
      c.fillRect(0, H, 5, PH); c.fillRect(W - 5, H, 5, PH);
      var label = '\u2726  D\u00e0nh cho: ' + name + '  \u2726';
      var size = 54, maxW = W - 150;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      do {
        c.font = 'italic 600 ' + size + 'px "EB Garamond","Noto Serif",Georgia,"Times New Roman",serif';
        if (c.measureText(label).width <= maxW || size <= 26) break;
        size -= 2;
      } while (true);
      if (c.measureText(label).width > maxW) {
        var nm = name;
        while (nm.length > 1 && c.measureText('\u2726  D\u00e0nh cho: ' + nm + '\u2026  \u2726').width > maxW) nm = nm.slice(0, -1);
        label = '\u2726  D\u00e0nh cho: ' + nm.trim() + '\u2026  \u2726';
      }
      c.fillStyle = '#7a2e2e';
      c.fillText(label, W / 2, H + 9 + (PH - 9) / 2 + 2);
    }
    return cv;
  }

  function init(host) {
    var modeKey = host.getAttribute('data-mode') === 'daily' ? 'daily' : 'tet';
    var tetOpen = tetStatus(lcNow()).open;
    var tetClosed = modeKey === 'tet' && !tetOpen;
    /* b\u1ea3n h\u1eb1ng ng\u00e0y b\u1ecb \u1ea9n trong nh\u1eefng ng\u00e0y T\u1ebft (y\u00eau c\u1ea7u c\u1ee7a anh, 2026-12-14) */
    var dailyPaused = modeKey === 'daily' && tetOpen;
    var blocked = tetClosed || dailyPaused;
    var M = MODES[modeKey];
    var W = WORDS[modeKey];
    var SK = 'lcDraw.v1.' + modeKey;
    var otherUrl = host.getAttribute('data-other-url') || '';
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
      sl.addEventListener('load', function () { try { fitPlate(); } catch (e) {} });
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
    /* lc-v4: b\u1ecf li\u00ean k\u1ebft ch\u00e9o th\u01b0\u1eddng gi\u1eefa hai trang (y\u00eau c\u1ea7u c\u1ee7a anh, 2026-12-14). Ch\u1ec9 gi\u1eef n\u00fat chuy\u1ec3n trang theo tr\u1ea1ng th\u00e1i b\u00ean d\u01b0\u1edbi. */
    root.appendChild(el('p', 'lc-foot')).textContent = W.foot;


    /* ---------- BB-28: o ghi ten, dai ten duoi the, nut Tai anh / Copy link, Y cau nguyen ---------- */
    var nameVal = '';        // ten dang hien tren the
    var sharedName = false;  // ten den tu link chia se (khong ghi de localStorage cho den khi nguoi xem tu sua)
    var sharedView = false;  // dang xem the tu link chia se (khong ghi de the da luu)
    var nameBox = el('div', 'lc-namebox');
    var nameLab = el('label', 'lc-name-label'); nameLab.htmlFor = 'lc-name-' + modeKey;
    nameLab.textContent = 'T\u00ean Th\u00e1nh / H\u1ecd t\u00ean (t\u00f9y ch\u1ecdn)';
    var nameRow = el('div', 'lc-name-row');
    var nameInp = el('input', 'lc-name-input'); nameInp.type = 'text'; nameInp.id = 'lc-name-' + modeKey;
    nameInp.maxLength = NAME_MAX; nameInp.placeholder = 'VD: Giuse Nguy\u1ec5n V\u0103n A';
    nameInp.setAttribute('autocomplete', 'off'); nameInp.setAttribute('spellcheck', 'false');
    nameInp.setAttribute('aria-describedby', 'lc-name-help-' + modeKey);
    var nameClear = el('button', 'lc-name-clear', '\u00d7'); nameClear.type = 'button';
    nameClear.setAttribute('aria-label', 'X\u00f3a t\u00ean'); nameClear.title = 'X\u00f3a t\u00ean'; nameClear.hidden = true;
    nameRow.appendChild(nameInp); nameRow.appendChild(nameClear);
    var nameHelp = el('p', 'lc-name-help'); nameHelp.id = 'lc-name-help-' + modeKey;
    nameHelp.textContent = 'T\u00ean s\u1ebd \u0111\u01b0\u1ee3c ghi trang tr\u1ecdng \u1edf cu\u1ed1i th\u1ebb, c\u1ea3 khi t\u1ea3i \u1ea3nh v\u00e0 in.';
    nameBox.appendChild(nameLab); nameBox.appendChild(nameRow); nameBox.appendChild(nameHelp);
    root.insertBefore(nameBox, wrap);

    var stageCol = el('div', 'lc-stage-col');
    wrap.insertBefore(stageCol, stage); stageCol.appendChild(stage);
    var plate = el('div', 'lc-plate'); plate.hidden = true; plate.setAttribute('aria-hidden', 'true');
    var plateTxt = el('span', 'lc-plate-text'); plate.appendChild(plateTxt);
    stageCol.appendChild(plate);

    var bSave = el('button', 'lc-btn', 'T\u1ea3i \u1ea3nh'); bSave.type = 'button'; bSave.hidden = true;
    bSave.setAttribute('aria-label', 'T\u1ea3i th\u1ebb v\u1ec1 m\u00e1y d\u1ea1ng \u1ea3nh PNG');
    var bShare = el('button', 'lc-btn lc-btn-ghost', 'Copy link chia s\u1ebb'); bShare.type = 'button'; bShare.hidden = true;
    acts.insertBefore(bSave, bPrint); acts.appendChild(bShare);
    var shareMsg = el('p', 'lc-share-msg'); shareMsg.setAttribute('role', 'status'); shareMsg.setAttribute('aria-live', 'polite');
    root.insertBefore(shareMsg, link);

    var pray = el('section', 'lc-pray'); pray.setAttribute('aria-labelledby', 'lc-pray-title-' + modeKey);
    root.appendChild(pray);

    var composed = {};   // key img|name -> dataURL
    var composing = {};
    function fitPlate() {
      if (plate.hidden) return;
      if (!plate.clientWidth) { requestAnimationFrame(fitPlate); return; } /* chua hien layout (CSS dang tai) */
      var w = stage.clientWidth || 330;
      var size = Math.max(11, Math.round(w * 0.05));
      plateTxt.style.fontSize = size + 'px';
      var guard = 0;
      while (plateTxt.scrollWidth > plateTxt.clientWidth && size > 8 && guard++ < 30) { size -= 1; plateTxt.style.fontSize = size + 'px'; }
    }
    function paintName() {
      var show = !!nameVal && state === 'open' && !!cur;
      plate.hidden = !show;
      root.classList.toggle('lc-named', show);
      if (show) {
        plateTxt.textContent = '✦\u00a0Dành cho: ' + nameVal.replace(/ /g, '\u00a0') + '\u00a0\u2726';
        fitPlate();
      }
      nameClear.hidden = !nameInp.value;
      if (cur && state === 'open') buildSheet();
    }
    function setName(v, fromUser) {
      nameVal = cleanName(v);
      if (fromUser) { sharedName = false; store.set(NAME_KEY, nameVal); }
      paintName();
    }
    nameVal = cleanName(store.get(NAME_KEY) || '');
    nameInp.value = nameVal;
    nameInp.addEventListener('input', function () { setName(nameInp.value, true); });
    nameInp.addEventListener('blur', function () { if (nameInp.value !== nameVal) nameInp.value = nameVal; });
    nameClear.addEventListener('click', function () { nameInp.value = ''; setName('', true); nameInp.focus(); });
    window.addEventListener('resize', fitPlate);

    function cardKey() { return cur ? cur.entry.parts[cur.part].img : ''; }
    function compose(name) {
      var img = cardKey(), key = modeKey + '|' + img + '|' + name;
      if (composed[key]) return Promise.resolve(composed[key]);
      if (composing[key]) return composing[key];
      var url = ROOT_URL + modeKey + '/' + img + '.jpg';
      composing[key] = loadImgCORS(url).then(function (im) {
        var cv = drawCardCanvas(im, name);
        var durl = cv.toDataURL('image/png'); /* nem loi neu canvas bi tainted */
        composed[key] = { data: durl, canvas: cv };
        delete composing[key];
        return composed[key];
      }).catch(function (e) { delete composing[key]; throw e; });
      return composing[key];
    }
    function refreshSheetImage() {
      if (!cur || !nameVal) return;
      var img = cardKey(), nm = nameVal;
      compose(nm).then(function (r) {
        if (!cur || state !== 'open' || cardKey() !== img || nameVal !== nm) return;
        var pi = sheet.querySelector('img.lc-p-card');
        if (pi) pi.src = r.data;
      }).catch(function () {});
    }

    /* Y cau nguyen cua Duc Thanh Cha theo thang (gio Viet Nam) */
    function renderPray() {
      var ym = vnYearMonth(), list = INTENTIONS[ym.y];
      pray.innerHTML = '';
      var hd = el('h3', 'lc-pray-title'); hd.id = 'lc-pray-title-' + modeKey;
      hd.textContent = '\u00dd C\u1ea7u Nguy\u1ec7n C\u1ee7a \u0110\u1ee9c Th\u00e1nh Cha \u2014 Th\u00e1ng ' + ym.m + '/' + ym.y;
      pray.appendChild(hd);
      var it = list && list[ym.m - 1];
      if (it) {
        pray.appendChild(el('p', 'lc-pray-int')).textContent = it.t;
        pray.appendChild(el('p', 'lc-pray-text')).textContent = it.p;
      } else {
        pray.appendChild(el('p', 'lc-pray-text')).textContent = '\u00dd c\u1ea7u nguy\u1ec7n c\u1ee7a th\u00e1ng n\u00e0y s\u1ebd \u0111\u01b0\u1ee3c c\u1eadp nh\u1eadt khi \u0111\u01b0\u1ee3c c\u00f4ng b\u1ed1 ch\u00ednh th\u1ee9c.';
      }
      pray.appendChild(el('p', 'lc-pray-src')).textContent = 'M\u1ea1ng l\u01b0\u1edbi C\u1ea7u nguy\u1ec7n To\u00e0n c\u1ea7u c\u1ee7a \u0110\u1ee9c Gi\u00e1o Ho\u00e0ng';
    }
    renderPray();
    /* che do sang / toi cua theme (body#mainContent.darkMode) */
    function syncDark() {
      var dk = false;
      try { dk = !!(document.body && document.body.classList.contains('darkMode')) || document.documentElement.classList.contains('darkMode'); } catch (e) {}
      root.classList.toggle('lc-dark', dk);
    }
    syncDark();
    try {
      if (window.MutationObserver && document.body) {
        new MutationObserver(syncDark).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        new MutationObserver(syncDark).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      }
    } catch (e) {}

    /* Tai anh PNG */
    function flash(btn, text, ms) {
      var old = btn.getAttribute('data-lc-label') || btn.textContent;
      btn.setAttribute('data-lc-label', old);
      btn.textContent = text;
      clearTimeout(btn.__lcT);
      btn.__lcT = setTimeout(function () { btn.textContent = old; }, ms || 2200);
    }
    bSave.addEventListener('click', function () {
      if (!cur || state !== 'open') return;
      var img = cardKey(), nm = nameVal, entryId = cur.entry.id;
      bSave.disabled = true;
      compose(nm).then(function (r) {
        return new Promise(function (res) { r.canvas.toBlob(function (b) { res(b); }, 'image/png'); }).then(function (blob) {
          var fname = 'the-loi-chua-' + entryId + (img !== entryId ? '-' + img.replace(entryId, '') : '') + '.png';
          if (blob && window.URL && URL.createObjectURL) {
            var u = URL.createObjectURL(blob);
            var a = document.createElement('a'); a.href = u; a.download = fname; a.rel = 'noopener';
            document.body.appendChild(a); a.click();
            setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(u); } catch (e) {} }, 4000);
          } else {
            var a2 = document.createElement('a'); a2.href = r.data; a2.download = fname;
            document.body.appendChild(a2); a2.click(); setTimeout(function () { try { document.body.removeChild(a2); } catch (e) {} }, 1000);
          }
          flash(bSave, '\u0110\u00e3 t\u1ea3i \u1ea3nh!');
        });
      }).catch(function () { flash(bSave, 'Ch\u01b0a t\u1ea3i \u0111\u01b0\u1ee3c \u1ea3nh', 2600); }).then(function () { bSave.disabled = false; });
    });

    /* Copy link chia se */
    function shareUrl() {
      var base;
      try {
        base = (window.location.origin && window.location.origin !== 'null' ? window.location.origin : '') + window.location.pathname;
        if (!/^https?:/i.test(base) || /\.github\.io$/i.test(window.location.hostname)) base = 'https://blogsuyniem.blogspot.com/p/loi-chua-hang-ngay.html';
      } catch (e) { base = 'https://blogsuyniem.blogspot.com/p/loi-chua-hang-ngay.html'; }
      if (modeKey === 'tet' && /loc-thanh/i.test(base) === false && /loi-chua-hang-ngay/i.test(base)) { /* giu nguyen trang hien tai */ }
      var q = '?the=' + encodeURIComponent(cur.entry.id);
      if (cur.entry.parts.length > 1 && cur.part > 0) q += '&phan=' + (cur.part + 1);
      if (nameVal) q += '&ten=' + encodeURIComponent(nameVal);
      return base + q;
    }
    function legacyCopy(text) {
      var ok = false, ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) { ok = false; }
      try { document.body.removeChild(ta); } catch (e) {}
      return ok;
    }
    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext !== false) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
      }
      return Promise.resolve(legacyCopy(text));
    }
    var manualBox = null;
    bShare.addEventListener('click', function () {
      if (!cur || state !== 'open') return;
      var url = shareUrl();
      if (manualBox) { manualBox.remove(); manualBox = null; }
      copyText(url).then(function (ok) {
        if (ok) { flash(bShare, '\u0110\u00e3 sao ch\u00e9p link!'); shareMsg.textContent = ''; }
        else {
          shareMsg.textContent = 'B\u1ea1n h\u00e3y sao ch\u00e9p link b\u00ean d\u01b0\u1edbi:';
          manualBox = el('input', 'lc-share-url'); manualBox.type = 'text'; manualBox.readOnly = true; manualBox.value = url;
          shareMsg.appendChild(manualBox); try { manualBox.select(); } catch (e) {}
        }
      });
    });

    /* Mo the tu link chia se ?the=<id>&ten=<ten> */
    function sharedParam() {
      try {
        var sp = new URLSearchParams(window.location.search);
        var id = sp.get('the');
        if (!id) return null;
        return { id: id.trim().toUpperCase(), ten: sp.get('ten'), phan: parseInt(sp.get('phan') || '1', 10) };
      } catch (e) { return null; }
    }
    function openShared(sp) {
      var e = byId[sp.id];
      if (!e) return false;
      sharedView = true;
      var part = (sp.phan >= 1 && sp.phan <= e.parts.length) ? sp.phan - 1 : 0;
      cur = { entry: e, part: part, date: isoDate(new Date()) };
      setImg(frontImg, e.parts[part].img);
      card.style.transition = 'none'; card.classList.add('lc-flipped'); void card.offsetWidth; card.style.transition = '';
      showOpen(true); renderInfo(false);
      return true;
    }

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
    setImg(backImg, modeKey === 'tet' ? 'back-v3' : 'back'); /* lc-v5: mat sau Tet moi, chim bo cau Chua Thanh Than */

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
    /* BB-24: to in la anh the minh hoa dang hien tren man hinh (khung vom vang, Thanh Tam, cau Loi Chua, trich dan, goi y), dung ban goc 1080x1620 cho net khi in */
    var hiCache = {};
    function hiImg(name) {
      var hi = hiCache[name];
      if (!hi) {
        hi = hiCache[name] = new Image();
        hi.decoding = 'async';
        hi.onload = function () { if (cur && state === 'open' && cur.entry.parts[cur.part].img === name) buildSheet(); };
        hi.src = ROOT_URL + modeKey + '/' + name + '.jpg';
      }
      return hi;
    }
    function buildSheet() {
      if (!cur) return;
      var p = cur.entry.parts[cur.part], name = p.img;
      var hi = hiImg(name);
      sheet.innerHTML = '';
      var img = el('img', 'lc-p-card');
      img.alt = p.ref + ': ' + p.lines.join(' ');
      img.decoding = 'sync';
      if (hi.complete && hi.naturalWidth > 0) img.src = hi.src;
      else { img.src = frontImg.currentSrc || frontImg.src || images(name, 'jpg'); }
      sheet.appendChild(img);
      if (nameVal) refreshSheetImage();
    }
    function setPart(i, animate) {
      var n = cur.entry.parts.length;
      if (i < 0 || i >= n || i === cur.part) return;
      cur.part = i;
      var name = cur.entry.parts[i].img;
      var rec = loadRec(); if (!sharedView && rec && rec.id === cur.entry.id) { rec.part = i; store.set(SK, JSON.stringify(rec)); }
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
      bSave.hidden = false; bShare.hidden = false;
      note.textContent = '';
      paintName();
    }
    function showBack() {
      state = 'idle';
      root.classList.add('lc-idle');
      card.classList.remove('lc-open');
      back.removeAttribute('aria-disabled'); back.tabIndex = 0; back.removeAttribute('aria-hidden');
      document.documentElement.classList.remove('lc-has-card');
      info.hidden = true; parts.hidden = true; bAgain.hidden = true; bPrint.hidden = true; bDraw.hidden = false; remind.hidden = true;
      bSave.hidden = true; bShare.hidden = true;
      note.textContent = W.hint;
      paintName();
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
      if (blocked) return;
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
      if (blocked) return;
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
        sharedView = false;
        var rec = saveRec(entry, 0); cur.date = rec.date;
        showOpen(false); renderInfo(true);
        Sound.open();
        info.scrollIntoView && info.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
        try { info.focus({ preventScroll: true }); } catch (e) {}
        setTimeout(function () { lift.classList.remove('lc-on'); halo.classList.remove('lc-on'); }, 1000);
        busy = false;
      }).catch(function () { busy = false; if (state === 'busy') state = wasOpen ? 'open' : 'idle'; });
    }

    back.addEventListener('click', function () { if (blocked) return; if (state === 'idle') requestDraw(); });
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

    /* ---------- b\u1ea3n T\u1ebft ngo\u00e0i khung gi\u1edd: ch\u1ec9 hi\u1ec7n l\u1eddi b\u00e1o + n\u00fat sang trang h\u1eb1ng ng\u00e0y ---------- */
    function showTetClosed() {
      var st = tetStatus(lcNow()), w = st.next;
      state = 'closed';
      root.classList.add('lc-closed');
      root.classList.remove('lc-idle');
      back.disabled = true; back.tabIndex = -1;
      back.setAttribute('aria-disabled', 'true');
      back.setAttribute('aria-label', 'L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m ch\u01b0a m\u1edf');
      note.hidden = true;
      root.querySelector('.lc-sub').hidden = true;
      acts.hidden = true; link.hidden = true; remind.hidden = true; info.hidden = true; parts.hidden = true;
      var box = el('div', 'lc-closed-box');
      box.setAttribute('role', 'status');
      box.appendChild(el('p', 'lc-closed-title')).textContent = 'L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m hi\u1ec7n ch\u01b0a m\u1edf';
      var msg = el('p', 'lc-closed-msg');
      msg.appendChild(document.createTextNode('L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m s\u1ebd m\u1edf t\u1eeb '));
      msg.appendChild(el('strong')).textContent = '21 gi\u1edd \u0111\u00eam giao th\u1eeba T\u1ebft ' + w.canChi;
      msg.appendChild(document.createTextNode(' (ng\u00e0y ' + w.giaoThua + ') \u0111\u1ebfn h\u1ebft m\u00f9ng 3 T\u1ebft.'));
      box.appendChild(msg);
      box.appendChild(el('p', 'lc-closed-sub')).textContent = 'Trong l\u00fac ch\u1edd \u0111\u1ee3i, b\u1ea1n c\u00f3 th\u1ec3 nh\u1eadn m\u1ed9t L\u1eddi Ch\u00faa cho h\u00f4m nay.';
      var dailyUrl = host.getAttribute('data-daily-url') || otherUrl || '/p/loi-chua-hang-ngay.html';
      var cb = el('a', 'lc-btn lc-closed-btn'); cb.href = dailyUrl;
      /* lc-v4: bo qua data-other-label cu (snippet lc-v3 tren Blogger) de nhan nut luon thong nhat */
      cb.textContent = host.getAttribute('data-daily-label') || 'Nh\u1eadn L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y \u2192';
      box.appendChild(cb);
      root.insertBefore(box, note);
      if (petals) startPetals(petals, root);
      /* t\u1ef1 chuy\u1ec3n tr\u1ea1ng th\u00e1i khi t\u1edbi gi\u1edd m\u1edf / gi\u1edd \u0111\u00f3ng (kh\u00f4ng \u00e1p d\u1ee5ng khi xem th\u1eed b\u1eb1ng ?lc_now) */
      if (!lcNowForced()) {
        var delay = st.changeAt - Date.now();
        if (delay > 0 && delay < 2147483000) setTimeout(function () { try { window.location.reload(); } catch (e) {} }, delay + 1500);
      }
    }
    function showDailyPaused() {
      var st = tetStatus(lcNow());
      state = 'paused';
      root.classList.add('lc-closed', 'lc-paused');
      root.classList.remove('lc-idle');
      back.disabled = true; back.tabIndex = -1;
      back.setAttribute('aria-disabled', 'true');
      back.setAttribute('aria-label', 'Trong nh\u1eefng ng\u00e0y T\u1ebft, m\u1eddi b\u1ea1n h\u00e1i L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m');
      note.hidden = true;
      root.querySelector('.lc-sub').hidden = true;
      acts.hidden = true; link.hidden = true; remind.hidden = true; info.hidden = true; parts.hidden = true;
      var tetUrl = host.getAttribute('data-tet-url') || otherUrl || '/p/loc-thanh-dau-nam.html';
      var tetLabel = host.getAttribute('data-tet-label') || 'H\u00e1i L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m \u2192';
      var box = el('div', 'lc-closed-box lc-paused-box');
      box.setAttribute('role', 'status');
      box.appendChild(el('p', 'lc-closed-msg')).textContent = 'Trong nh\u1eefng ng\u00e0y T\u1ebft, m\u1eddi b\u1ea1n h\u00e1i L\u1ed9c Th\u00e1nh \u0111\u1ea7u n\u0103m.';
      var cb = el('a', 'lc-btn lc-closed-btn'); cb.href = tetUrl; cb.textContent = tetLabel;
      box.appendChild(cb);
      root.insertBefore(box, note);
      if (!lcNowForced()) {
        var delay = st.changeAt - Date.now();
        if (delay > 0 && delay < 2147483000) setTimeout(function () { try { window.location.reload(); } catch (e) {} }, delay + 1500);
      }
    }
    if (tetClosed) {
      showTetClosed();
    } else if (dailyPaused) {
      showDailyPaused();
    } else {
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
      var sp = sharedParam();
      if (sp && sp.ten != null) {
        var sn = cleanName(sp.ten);
        if (sn && byId[sp.id]) { sharedName = true; nameVal = sn; nameInp.value = sn; }
      }
      var rec = loadRec();
      if (sp && openShared(sp)) { /* da mo the tu link chia se */ }
      else if (rec && samePeriod(rec) && byId[rec.id]) { openRestored(rec); }
      else {
        showBack();
        if (rec && byId[rec.id]) {
          link.hidden = false;
          bReview.textContent = W.review + viDate(rec.date);
          bReview.onclick = function () { openRestored(rec); };
        }
      }
      if (petals) startPetals(petals, root);
      /* b\u1ea3n T\u1ebft \u0111ang m\u1edf: t\u1ef1 t\u1ea3i l\u1ea1i khi h\u1ebft khung gi\u1edd (kh\u00f4ng \u00e1p d\u1ee5ng khi xem th\u1eed b\u1eb1ng ?lc_now) */
      if (!lcNowForced()) {
        var dly = tetStatus(lcNow()).changeAt - Date.now();
        if (dly > 0 && dly < 2147483000) setTimeout(function () { try { window.location.reload(); } catch (e) {} }, dly + 1500);
      }
    }).catch(function () {
      note.textContent = '';
      var e = el('p', 'lc-err'); e.setAttribute('role', 'alert');
      e.textContent = 'Ch\u01b0a t\u1ea3i \u0111\u01b0\u1ee3c d\u1eef li\u1ec7u. B\u1ea1n vui l\u00f2ng t\u1ea3i l\u1ea1i trang sau \u00edt ph\u00fat.';
      root.appendChild(e);
    });
    }
    /* cho ki\u1ec3m th\u1eed */
    host.__lcRoot = root;
    host.__lc = { name: function () { return nameVal; }, share: shareUrl, compose: function () { return compose(nameVal); }, paused: function () { return dailyPaused; }, closed: function () { return tetClosed; }, ready: function () { return entries.length; }, draw: requestDraw, state: function () { return state; }, cur: function () { return cur; } };
  }

  function boot() {
    var hosts = document.querySelectorAll('[data-lc-draw], #lc-draw');
    for (var i = 0; i < hosts.length; i++) { if (!hosts[i].__lcInit) { hosts[i].__lcInit = true; init(hosts[i]); } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  try { window.__lcTet = { status: tetStatus, window: tetWindow, now: lcNow }; } catch (e) {}
})();
