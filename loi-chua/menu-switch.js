/*! menu-switch.js - Blog's Suy Niem. Doi muc menu "Nhan Loi Chua Hang Ngay" <-> "Hai Loc Thanh Dau Nam". ES5, ASCII.
 * Trong khung gio Tet (21:00 gio VN dem giao thua -> het 23:59:59 Mong 3 Tet) muc menu tro sang trang Loc Thanh.
 * Cung thuat toan am lich Ho Ngoc Duc (mui gio +7) va cung khung gio voi loi-chua/draw.js.
 * Thu: ?lc_now=2027-02-05T22:00:00%2B07:00 (phai co mui gio). Khong chua bi mat.
 */
(function () {
  'use strict';
  /* L\u1ecbch \u00e2m Vi\u1ec7t Nam \u2014 thu\u1eadt to\u00e1n H\u1ed3 Ng\u1ecdc \u0110\u1ee9c, m\u00fai gi\u1edd +7 (c\u00f9ng m\u00e3 v\u1edbi Huy\u1ec1n C\u01a1 C\u00e1c v2/lich.js). */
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
  var DAILY = { href: '/p/loi-chua-hang-ngay.html', label: 'Nh\u1eadn L\u1eddi Ch\u00faa H\u1eb1ng Ng\u00e0y' };
  var TET = { href: '/p/loc-thanh-dau-nam.html', label: 'H\u00e1i L\u1ed9c Th\u00e1nh \u0110\u1ea7u N\u0103m' };

  function tetWindow(y) {
    var d = SNLunar.jdToDate(SNLunar.tetJd(y));
    var m1 = Date.UTC(d[2], d[1] - 1, d[0]) - VN_OFF;
    return { open: m1 - DAY_MS + 21 * 3600000, close: m1 + 3 * DAY_MS };
  }
  function tetStatus(ms) {
    var y = new Date(ms + VN_OFF).getUTCFullYear(), w = tetWindow(y);
    if (ms >= w.close) w = tetWindow(y + 1);
    var open = ms >= w.open && ms < w.close;
    return { open: open, changeAt: open ? w.close : w.open };
  }
  function lcNowParam() {
    try {
      var q = new URLSearchParams(window.location.search).get('lc_now');
      if (q && /(Z|[+-]\d\d:?\d\d)$/.test(q.trim())) { var t = Date.parse(q.trim()); if (!isNaN(t)) return t; }
    } catch (e) {}
    return null;
  }
  function lcNow() { var t = lcNowParam(); return t === null ? Date.now() : t; }

  function items() {
    var out = [], seen = [];
    var byId = document.querySelectorAll('#lc-menu-draw');
    for (var i = 0; i < byId.length; i++) { out.push(byId[i]); seen.push(byId[i]); }
    /* du phong: tim theo href neu thieu id */
    var as = document.querySelectorAll('ul.htmlMenu a[href]');
    for (var j = 0; j < as.length; j++) {
      var h = as[j].getAttribute('href') || '';
      if (!/(^|\/)p\/(loi-chua-hang-ngay|loc-thanh-dau-nam)\.html$/.test(h.split('?')[0].split('#')[0])) continue;
      var li = as[j].parentNode;
      while (li && li.tagName !== 'LI') li = li.parentNode;
      if (li && seen.indexOf(li) < 0) { out.push(li); seen.push(li); }
    }
    return out;
  }
  function apply() {
    var st = tetStatus(lcNow()), want = st.open ? TET : DAILY, list = items();
    for (var i = 0; i < list.length; i++) {
      var a = list[i].querySelector('a');
      if (!a) continue;
      if (a.getAttribute('href') !== want.href) a.setAttribute('href', want.href);
      var n = a.querySelector('.name') || a;
      if (n.textContent !== want.label) n.textContent = want.label;
      list[i].setAttribute('data-lc-menu', st.open ? 'tet' : 'daily');
    }
    return st;
  }
  var st = apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
  if (lcNowParam() === null) {
    var delay = st.changeAt - Date.now();
    if (delay > 0 && delay < 2147483000) setTimeout(function () { try { window.location.reload(); } catch (e) {} }, delay + 1500);
  }
  try { window.__lcMenu = { status: tetStatus, apply: apply }; } catch (e) {}
})();
