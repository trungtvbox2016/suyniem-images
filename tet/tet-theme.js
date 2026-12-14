/*! tet-theme.js - Giao dien Tet tu dong cho Blog's Suy Niem (ES5, khong phu thuoc).
 * Bat tu 00:00 ngay 23 thang Chap den het 23:59:59 Mong 3 Tet, gio Viet Nam (UTC+7), moi nam.
 * Thuat toan am lich: Ho Ngoc Duc, mui gio +7 (cung ma voi lich/src/lunar.js).
 * Thu: them ?tet_now=2027-01-30T08:00:00%2B07:00 vao URL (tet_now=off de tat).
 */
(function (root) {
  'use strict';
  /* v2: anh Tet lay tu GitHub Pages thay jsDelivr */
  var IMG_BASE = 'https://trungtvbox2016.github.io/suyniem-images/theme-tet/';
  var FILES = ['header-1920x480.jpg', 'sidebar-600x900.jpg', 'divider-600x80.png', 'favicon-512.png',
    'slider-1.jpg', 'slider-2.jpg', 'slider-3.jpg', 'slider-4.jpg'];
  var VARS = { '--sn-header-image': 'header-1920x480.jpg', '--sn-sidebar-image': 'sidebar-600x900.jpg',
    '--sn-cross-divider': 'divider-600x80.png', '--sn-favicon': 'favicon-512.png' };
  var TZ = 7, PI = Math.PI, DAY = 86400000, HOUR = 3600000;
  function INT(d) { return Math.floor(d); }
  function INT(d) { return Math.floor(d); }
  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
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

  /* Cua so Tet cua nam duong y: [00:00 ngay 23 Chap, het Mong 3) tinh theo gio VN, don vi ms UTC. */
  function windowFor(year) {
    var s = lunarToSolarJd(23, 12, year - 1, false), e = lunarToSolarJd(3, 1, year, false);
    if (s === null || e === null) { return null; }
    return [(s - 2440588) * DAY - TZ * HOUR, (e + 1 - 2440588) * DAY - TZ * HOUR];
  }
  function isActive(now) {
    var w = windowFor(new Date(now + TZ * HOUR).getUTCFullYear());
    return !!w && now >= w[0] && now < w[1];
  }
  function parseNow(s) {
    if (!s) { return null; }
    s = String(s).replace(/ /g, '+');
    if (!/(Z|[+-]\d\d:?\d\d)$/.test(s)) { return null; }
    var t = Date.parse(s);
    return isNaN(t) ? null : t;
  }
  var api = { windowFor: windowFor, isActive: isActive, parseNow: parseNow, IMG_BASE: IMG_BASE };
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  root.TetTheme = api;

  var d = root.document;
  if (!d || !d.documentElement) { return; }

  /* --- gio hien tai (co the gia lap bang ?tet_now=...) --- */
  var now = new Date().getTime(), sim = null;
  try {
    var q = /[?&]tet_now=([^&#]*)/.exec(root.location.search || '');
    var raw = q ? decodeURIComponent(q[1].replace(/\+/g, '%2B')) : null;
    if (raw === 'off') { root.sessionStorage.removeItem('tet_now'); }
    else if (raw) { root.sessionStorage.setItem('tet_now', raw); }
    sim = parseNow(raw || root.sessionStorage.getItem('tet_now'));
  } catch (e) { if (raw) { sim = parseNow(raw); } }
  if (sim !== null) { now = sim; }
  if (!isActive(now)) { return; }

  var html = d.documentElement;
  html.className += (html.className ? ' ' : '') + 'tet-mode';
  api.active = true;

  /* CSS mau Tet, cung thu muc voi script */
  var cur = d.currentScript, src = cur && cur.src;
  if (src) {
    var lk = d.createElement('link');
    lk.rel = 'stylesheet';
    lk.href = src.replace(/tet-theme\.js(\?.*)?$/, 'tet-theme.css$1');
    (d.head || html).appendChild(lk);
  }

  /* --- doi anh theme/ -> theme-tet/ --- */
  var status = {}, orig = {};
  var re = new RegExp('https?:\\/\\/(?:[^\\s\'"()]*?suyniem-images@[^\\/\'"()\\s]+|(?:[^\\s\'"()/]*\\.)?github\\.io\\/suyniem-images|raw\\.githubusercontent\\.com\\/[^\\/\'"()\\s]+\\/suyniem-images\\/[^\\/\'"()\\s]+)\\/theme\\/(' +
    FILES.join('|').replace(/\./g, '\\.') + ')', 'g');
  function conv(v) {
    if (!v) { return v; }
    v = v.replace(re, function (m, f) {
      if (!orig[f]) { orig[f] = m; }
      return status[f] === 'fail' ? m : IMG_BASE + f;
    });
    for (var i = 0; i < FILES.length; i++) {
      var f = FILES[i];
      if (status[f] === 'fail' && orig[f] && v.indexOf(IMG_BASE + f) > -1) { v = v.split(IMG_BASE + f).join(orig[f]); }
    }
    return v;
  }
  var ATTRS = ['src', 'srcset', 'data-src', 'data-srcset', 'data-bg', 'href', 'style'];
  function fix(el) {
    if (!el || el.nodeType !== 1) { return; }
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (v && (v.indexOf('/theme/') > -1 || v.indexOf(IMG_BASE) > -1)) {
        if (a === 'href' && !/^(link|a)$/i.test(el.nodeName)) { continue; }
        var n = conv(v);
        if (n !== v) { el.setAttribute(a, n); }
      }
    }
  }
  function sweep(node) {
    if (!node || node.nodeType !== 1) { return; }
    fix(node);
    var all = node.querySelectorAll ? node.querySelectorAll('[data-bg],[data-src],[data-srcset],[src],[srcset],[style],link[rel~="icon"]') : [];
    for (var i = 0; i < all.length; i++) { fix(all[i]); }
  }
  function applyVars() {
    for (var k in VARS) {
      if (VARS.hasOwnProperty(k)) {
        if (status[VARS[k]] === 'fail') { html.style.removeProperty(k); }
        else { html.style.setProperty(k, "url('" + IMG_BASE + VARS[k] + "')"); }
      }
    }
  }
  applyVars();
  sweep(html);
  if (root.MutationObserver) {
    var mo = new root.MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        for (var j = 0; j < list[i].addedNodes.length; j++) { sweep(list[i].addedNodes[j]); }
      }
    });
    mo.observe(html, { childList: true, subtree: true });
    root.addEventListener('load', function () { sweep(html); root.setTimeout(function () { sweep(html); mo.disconnect(); }, 3000); });
  }
  d.addEventListener('DOMContentLoaded', function () { sweep(html); });

  /* Tet 404 -> quay ve anh thuong */
  function probe(f) {
    var im = new root.Image();
    im.onerror = function () { status[f] = 'fail'; applyVars(); sweep(html); };
    im.onload = function () { status[f] = 'ok'; };
    im.src = IMG_BASE + f;
  }
  for (var i = 0; i < FILES.length; i++) { probe(FILES[i]); }
})(typeof window !== 'undefined' ? window : this);
