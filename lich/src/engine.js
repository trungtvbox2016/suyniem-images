/* Lịch Công Giáo — bộ tính phụng vụ (Lịch Rôma chung + quy định riêng của HĐGM Việt Nam).
   Cần: SNLunar (lunar.js), SN_SANCT (sanctorale.js), SN_LECT (dữ liệu bài đọc, tùy chọn). */
var SNLich = (function () {
  'use strict';
  var L = (typeof SNLunar !== 'undefined') ? SNLunar : require('./lunar.js');
  var SANCT = (typeof SN_SANCT !== 'undefined') ? SN_SANCT : require('./sanctorale.js');
  function lect() { return (typeof SN_LECT !== 'undefined') ? SN_LECT : (typeof require === 'function' ? safeReq('../data/lectionary.js') : {}); }
  function safeReq(p) { try { return require(p); } catch (e) { return {}; } }

  var THU = ['Chúa Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var THU_THUONG = ['chúa nhật', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'];
  var DOW_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII',
    'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX', 'XXXI', 'XXXII', 'XXXIII', 'XXXIV'];
  var COLOR = { w: 'Trắng', r: 'Đỏ', v: 'Tím', g: 'Xanh lá', p: 'Hồng', k: 'Đen' };
  var RANK_LABEL = { T: 'Lễ trọng', TV: 'Lễ trọng', KC: 'Lễ kính', K: 'Lễ kính', KV: 'Lễ kính', N: 'Lễ nhớ', NT: 'Lễ nhớ tùy ý', LS: 'Lễ Cầu hồn (xếp hạng như lễ trọng)', TET: 'Thánh lễ theo truyền thống dân tộc' };
  /* Bảng thứ tự ưu tiên (Quy luật tổng quát về năm phụng vụ, số 59); số nhỏ = ưu tiên hơn. */
  var PREC = { T: 3, LS: 3, TV: 4, TET: 4.5, KC: 5, K: 7, KV: 8, N: 10, NT: 12 };

  function dow(jd) { return (jd + 1) % 7; }
  function jd(y, m, d) { return L.jdFromDate(d, m, y); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function easterJd(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return jd(y, month, day);
  }
  function advent1(y) { var x = jd(y, 12, 25), w = dow(x); return x - (w === 0 ? 7 : w) - 21; }
  function epiphany(y) { var j2 = jd(y, 1, 2); return j2 + ((7 - dow(j2)) % 7); } /* Việt Nam: Chúa Nhật từ 2 đến 8/1 */
  function baptism(y) { var e = epiphany(y), d = L.jdToDate(e)[0]; return d >= 7 ? e + 1 : e + 7; }

  /* Ngày Tết theo âm lịch (Hồ Ngọc Đức, UTC+7). */
  function tetInfo(y) {
    var t = L.tetJd(y);
    return { tet: t, giaoThua: t - 1, canChi: L.canChiYear(y) };
  }
  /* Lễ Tro tại Việt Nam: trùng Mồng 1-3 Tết thì dời sang Mồng 4 (Bộ Phụng tự, văn thư 2407/98L, 26-11-1998). */
  function ashInfo(y) {
    var e = easterJd(y), ash = e - 46, t = L.tetJd(y), moved = null;
    if (ash >= t && ash <= t + 2) moved = t + 3;
    return { general: ash, vn: moved == null ? ash : moved, moved: moved != null };
  }
  /* Năm phụng vụ: kết thúc vào năm N (bắt đầu Chúa Nhật I Mùa Vọng năm N-1). */
  function litYearEnd(j) { var y = L.jdToDate(j)[2]; return j >= advent1(y) ? y + 1 : y; }
  function sundayCycle(N) { return ['A', 'B', 'C'][(N - 1) % 3]; }
  function weekdayCycle(N) { return N % 2 === 1 ? 'I' : 'II'; }

  /* ---------- Mùa phụng vụ (temporale) ---------- */
  function temporale(j) {
    var ymd = L.jdToDate(j), y = ymd[2], m = ymd[1], d = ymd[0], w = dow(j);
    var e = easterJd(y), ash = e - 46, pent = e + 49, a1 = advent1(y);
    var t = { season: '', seasonKey: '', week: 0, key: '', title: '', color: 'g', prec: 13, grade: '', ferialKey: '' };
    var bap = baptism(y), epi = epiphany(y);
    function set(season, sk, color) { t.season = season; t.seasonKey = sk; t.color = color; }
    if (j >= a1 && j < jd(y, 12, 25)) {
      set('Mùa Vọng', 'advent', 'v');
      t.week = Math.floor((j - a1) / 7) + 1;
      if (w === 0) { t.key = 'Advent' + t.week; t.title = 'Chúa Nhật Tuần ' + ROMAN[t.week] + ' - Mùa Vọng'; t.prec = 2; if (t.week === 3) t.color = 'p'; }
      else {
        t.title = THU[w] + ' Tuần ' + ROMAN[t.week] + ' - Mùa Vọng';
        if (m === 12 && d >= 17) { t.key = 'AdventWeekdayDec' + d; t.prec = 9; t.title += ' (ngày ' + d + ' tháng 12)'; }
        else { t.key = 'AdventWeekday' + t.week + DOW_EN[w]; t.prec = 13; }
      }
      return t;
    }
    if (m === 12 && d >= 25) {
      set('Mùa Giáng Sinh', 'christmas', 'w');
      var hf = holyFamily(y);
      if (d === 25) { t.key = 'Christmas'; t.title = 'Lễ Giáng Sinh'; t.grade = 'T'; t.prec = 2; }
      else if (j === hf) { t.key = 'HolyFamily'; t.title = 'Lễ Thánh Gia Thất'; t.grade = 'KC'; t.prec = 5; }
      else { t.key = d >= 29 ? 'ChristmasWeekdayDec' + d : ''; t.title = (w === 0 ? 'Chúa Nhật' : 'Ngày thứ ' + ['', '', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy'][d - 24]) + ' trong tuần Bát Nhật Giáng Sinh'; t.prec = 9; }
      return t;
    }
    if (j <= bap) {
      set('Mùa Giáng Sinh', 'christmas', 'w');
      if (d === 1 && m === 1) { t.key = 'MaryMotherOfGod'; t.title = 'Thánh Ma-ri-a, Đức Mẹ Chúa Trời'; t.grade = 'T'; t.prec = 3; t.octave = true; return t; }
      if (j === epi) { t.key = 'Epiphany'; t.title = 'Lễ Chúa Hiển Linh'; t.grade = 'T'; t.prec = 2; return t; }
      if (j === bap) { t.key = 'BaptismLord'; t.title = 'Lễ Chúa Giê-su chịu phép rửa'; t.grade = 'KC'; t.prec = 5; return t; }
      if (j < epi) { t.key = 'ChristmasWeekdayJan' + d; t.title = 'Ngày ' + d + ' tháng 1 – ' + THU[w] + ' trước lễ Hiển Linh'; t.prec = 13; return t; }
      t.key = 'DayAfterEpiphany' + DOW_EN[w]; t.title = THU[w] + ' sau lễ Hiển Linh'; t.prec = 13; return t;
    }
    if (j < ash) {
      set('Mùa Thường Niên', 'ordinary', 'g');
      var E0 = bap - dow(bap); t.week = Math.floor((j - E0) / 7) + 1;
      return ordinary(t, w);
    }
    if (j < e - 3) {
      set('Mùa Chay', 'lent', 'v');
      if (j < ash + 4) {
        t.week = 0;
        if (j === ash) { t.key = 'AshWednesday'; t.title = 'Thứ Tư Lễ Tro'; t.prec = 2; t.ash = true; }
        else { t.key = ['ThursdayAfterAshWednesday', 'FridayAfterAshWednesday', 'SaturdayAfterAshWednesday'][j - ash - 1]; t.title = THU[w] + ' sau lễ Tro'; t.prec = 9; }
        return t;
      }
      t.week = Math.floor((j - (ash + 4)) / 7) + 1;
      if (t.week === 6) {
        if (w === 0) { t.key = 'PalmSun'; t.title = 'Chúa Nhật Lễ Lá'; t.color = 'r'; t.prec = 2; }
        else { t.key = ['', 'MonHolyWeek', 'TueHolyWeek', 'WedHolyWeek'][w]; t.title = THU[w] + ' Tuần Thánh'; t.prec = 2; }
        t.holyWeek = true; return t;
      }
      if (w === 0) { t.key = 'Lent' + t.week; t.title = 'Chúa Nhật Tuần ' + ROMAN[t.week] + ' - Mùa Chay'; t.prec = 2; if (t.week === 4) t.color = 'p'; }
      else { t.key = 'LentWeekday' + t.week + DOW_EN[w]; t.title = THU[w] + ' Tuần ' + ROMAN[t.week] + ' - Mùa Chay'; t.prec = 9; }
      return t;
    }
    if (j < e) {
      set('Tam Nhật Vượt Qua', 'triduum', 'w'); t.prec = 1; t.triduum = true;
      if (j === e - 3) { t.key = 'HolyThurs'; t.title = 'Thứ Năm Tuần Thánh – Thánh lễ Tiệc Ly'; t.note = 'Buổi sáng: Thánh lễ Làm phép Dầu (màu trắng). Tam Nhật Vượt Qua bắt đầu từ Thánh lễ Tiệc Ly chiều tối.'; }
      else if (j === e - 2) { t.key = 'GoodFri'; t.title = 'Thứ Sáu Tuần Thánh – Tưởng niệm Cuộc Thương Khó của Chúa'; t.color = 'r'; t.note = 'Giữ chay và kiêng thịt. Không cử hành Thánh lễ.'; }
      else { t.key = 'EasterVigil'; t.title = 'Thứ Bảy Tuần Thánh – Đêm Vọng Phục Sinh'; t.note = 'Ban ngày không cử hành Thánh lễ; ban đêm cử hành Đêm Canh Thức Vượt Qua.'; }
      return t;
    }
    if (j <= pent) {
      set('Mùa Phục Sinh', 'easter', 'w');
      t.week = Math.floor((j - e) / 7) + 1;
      if (j === e) { t.key = 'Easter'; t.title = 'Chúa Nhật Phục Sinh'; t.grade = 'T'; t.prec = 1; t.triduum = true; return t; }
      if (j === pent) { t.key = 'Pentecost'; t.title = 'Lễ Chúa Thánh Thần Hiện Xuống'; t.grade = 'T'; t.color = 'r'; t.prec = 2; return t; }
      if (j === e + 42) { t.key = 'Ascension'; t.title = 'Lễ Chúa Thăng Thiên'; t.grade = 'T'; t.prec = 2; t.note = 'Tại Việt Nam, lễ Thăng Thiên được cử hành vào Chúa Nhật VII Phục Sinh.'; return t; }
      if (t.week === 1) { t.key = ['', 'MonOctaveEaster', 'TueOctaveEaster', 'WedOctaveEaster', 'ThuOctaveEaster', 'FriOctaveEaster', 'SatOctaveEaster'][w]; t.title = 'Ngày ' + THU_THUONG[w] + ' trong tuần Bát Nhật Phục Sinh'; t.prec = 2; return t; }
      if (w === 0) { t.key = 'Easter' + t.week; t.title = t.week === 2 ? 'Chúa Nhật II Phục Sinh – Lòng Chúa Thương Xót' : 'Chúa Nhật Tuần ' + ROMAN[t.week] + ' - Mùa Phục Sinh'; t.prec = 2; return t; }
      t.key = 'EasterWeekday' + t.week + DOW_EN[w]; t.title = THU[w] + ' Tuần ' + ROMAN[t.week] + ' - Mùa Phục Sinh'; t.prec = 13; return t;
    }
    set('Mùa Thường Niên', 'ordinary', 'g');
    t.week = 34 - Math.floor((a1 - 1 - j) / 7);
    if (j === pent + 7) { t.key = 'Trinity'; t.title = 'Lễ Chúa Ba Ngôi'; t.grade = 'T'; t.color = 'w'; t.prec = 3; return t; }
    if (j === pent + 14) { t.key = 'CorpusChristi'; t.title = 'Lễ Mình và Máu Thánh Chúa Ki-tô'; t.grade = 'T'; t.color = 'w'; t.prec = 3; t.note = 'Tại Việt Nam, lễ Mình Máu Thánh Chúa được cử hành vào Chúa Nhật sau lễ Chúa Ba Ngôi.'; return t; }
    if (j === pent + 19) { t.key = 'SacredHeart'; t.title = 'Lễ Thánh Tâm Chúa Giê-su'; t.grade = 'T'; t.color = 'w'; t.prec = 3; return t; }
    if (j === a1 - 7) { t.key = 'ChristKing'; t.title = 'Lễ Đức Giê-su Ki-tô, Vua vũ trụ'; t.grade = 'T'; t.color = 'w'; t.prec = 3; return t; }
    return ordinary(t, w);
  }
  function ordinary(t, w) {
    if (w === 0) { t.key = 'OrdSunday' + t.week; t.title = 'Chúa Nhật Tuần ' + ROMAN[t.week] + ' - Mùa Thường Niên'; t.prec = 6; }
    else { t.key = 'OrdWeekday' + t.week + DOW_EN[w]; t.title = THU[w] + ' Tuần ' + ROMAN[t.week] + ' - Mùa Thường Niên'; t.prec = 13; t.ordWeekday = true; }
    return t;
  }
  function holyFamily(y) {
    for (var d = 26; d <= 31; d++) { var x = jd(y, 12, d); if (dow(x) === 0) return x; }
    return jd(y, 12, 30);
  }

  /* ---------- Các lễ di động thuộc phần các thánh ---------- */
  function moveableSaints(y) {
    var e = easterJd(y), pent = e + 49, out = [];
    out.push({ j: pent + 1, g: 'N', c: 'w', name: 'Đức Trinh Nữ Ma-ri-a, Mẹ Hội Thánh', key: 'MaryMotherChurch' });
    out.push({ j: pent + 20, g: 'N', c: 'w', name: 'Trái Tim Vô Nhiễm Đức Mẹ', key: 'ImmaculateHeart' });
    return out;
  }

  /* ---------- Tính trọn một năm dương lịch (có biên), gồm cả lễ dời ngày ---------- */
  var yearCache = {};
  function buildYear(y) {
    if (yearCache[y]) return yearCache[y];
    var start = jd(y, 1, 1) - 20, end = jd(y, 12, 31) + 20, map = {}, j, i;
    for (j = start; j <= end; j++) map[j] = { j: j, t: temporale(j), cands: [], notes: [], commem: [] };
    function add(jj, c) { if (map[jj]) map[jj].cands.push(c); }
    [y - 1, y, y + 1].forEach(function (yy) {
      for (i = 0; i < SANCT.length; i++) {
        var s = SANCT[i]; if (s[5] && yy < s[5]) continue;
        var mm = +s[0].slice(0, 2), dd = +s[0].slice(3);
        add(jd(yy, mm, dd), { g: s[1], c: s[2], name: s[3], key: s[4], mmdd: s[0] });
      }
      moveableSaints(yy).forEach(function (c) { add(c.j, c); });
      /* Tết Nguyên Đán */
      var ti = tetInfo(yy);
      var tetNames = [
        ['Mồng Một Tết – Thánh lễ Tân Niên: Cầu bình an năm mới', 'TetMong1'],
        ['Mồng Hai Tết – Kính nhớ Tổ tiên và Ông bà Cha mẹ', 'TetMong2'],
        ['Mồng Ba Tết – Thánh hóa công ăn việc làm', 'TetMong3']];
      for (i = 0; i < 3; i++) add(ti.tet + i, { g: 'TET', c: 'w', name: tetNames[i][0], key: tetNames[i][1], tet: i + 1, canChi: ti.canChi });
      if (map[ti.giaoThua]) map[ti.giaoThua].giaoThua = { canChi: ti.canChi, prevCanChi: L.canChiYear(yy - 1) };
      /* Lễ Tro dời tại Việt Nam */
      var ai = ashInfo(yy);
      if (ai.moved && map[ai.vn]) { map[ai.vn].ashMoved = ai; if (map[ai.general]) map[ai.general].ashGeneral = ai; }
      /* Tết Trung Thu: rằm tháng Tám âm lịch – Thánh lễ cầu cho thiếu nhi */
      var tt = L.lunarToSolarJd(15, 8, yy, false);
      add(tt, { g: 'TT', c: 'w', name: 'Tết Trung Thu – Thánh lễ cầu cho thiếu nhi', key: 'TrungThu' });
    });
    /* Lễ Tro dời: ngày Mồng 4 Tết cử hành Lễ Tro; ngày Thứ Tư Lễ Tro chung nhường cho Thánh lễ Tết */
    for (j = start; j <= end; j++) {
      var D = map[j];
      if (D.ashGeneral) { D.t = clone(D.t); D.t.prec = 13; D.t.ashGeneralDay = true; D.t.key = 'AshWednesday'; }
      if (D.ashMoved) { D.t = clone(D.t); D.t.key = 'AshWednesday'; D.t.ashVN = true; D.t.prec = 2; D.t.title = 'Lễ Tro (cử hành tại Việt Nam vào Mồng Bốn Tết)'; D.t.color = 'v'; }
    }
    /* Dời đặc biệt: Thánh Giu-se rơi vào Tuần Thánh -> Thứ Bảy trước Lễ Lá; Truyền Tin rơi vào Tuần Thánh/Bát Nhật Phục Sinh -> Thứ Hai sau CN II Phục Sinh */
    [y - 1, y, y + 1].forEach(function (yy) {
      var e = easterJd(yy);
      special(jd(yy, 3, 19), 'StJoseph', function (x) { return x > e - 7 && x < e ? e - 8 : null; });
      special(jd(yy, 3, 25), 'Annunciation', function (x) { return x >= e - 7 && x <= e + 7 ? e + 8 : null; });
    });
    function special(from, key, rule) {
      var to = rule(from); if (to == null || !map[from]) return;
      var cs = map[from].cands, k;
      for (k = 0; k < cs.length; k++) if (cs[k].key === key) {
        var c = cs.splice(k, 1)[0];
        map[from].notes.push(c.name + ' (lễ trọng) năm nay được dời sang ngày ' + fmt(to) + '.');
        if (map[to]) { map[to].cands.push(c); map[to].transferred = { c: c, from: from }; }
        return;
      }
    }
    /* Giải quyết trùng ngày + dời lễ trọng */
    var pending = [];
    for (j = start; j <= end; j++) resolveDay(map[j], pending, map);
    yearCache[y] = map;
    return map;
  }
  function clone(o) { var r = {}, k; for (k in o) r[k] = o[k]; return r; }
  function precOf(c) { return c.g === 'TT' ? 11 : PREC[c.g]; }
  function privileged(t) { /* Mùa Chay, 17-24/12, tuần Bát Nhật Giáng Sinh: lễ nhớ chỉ còn là kính nhớ */
    return t.seasonKey === 'lent' || t.prec === 9 || t.holyWeek || t.triduum || (t.key && t.key.indexOf('AdventWeekdayDec') === 0);
  }
  function resolveDay(D, pending, map) {
    var t = D.t, cands = D.cands.slice(), win = null, i;
    /* lễ trọng được dời tới: ưu tiên ngày trống gần nhất */
    for (i = 0; i < pending.length; i++) {
      var p = pending[i];
      if (p.placed || D.j <= p.from) continue;
      if (t.prec > 8 && !cands.some(function (c) { return precOf(c) <= 8; })) { cands.push(p.c); p.placed = true; p.to = D.j; D.transferred = p; }
    }
    cands.sort(function (a, b) { return precOf(a) - precOf(b); });
    var best = cands[0];
    if (best && precOf(best) < t.prec && best.g !== 'NT' && best.g !== 'TT') {
      /* Tết không thay cho Chúa Nhật Mùa Chay, Tuần Thánh, Phục Sinh (QCSL 374) */
      win = best;
    }
    var losers = [];
    cands.forEach(function (c) { if (c !== win) losers.push(c); });
    losers.forEach(function (c) {
      var pc = precOf(c);
      if (c.g === 'T' || c.g === 'TV') {
        if (D.transferred && D.transferred.c === c) return;
        var pe = { c: c, from: D.j, toJ: null, placed: false, src: D };
        pending.push(pe);
        D.notes.push(pe.note = { pe: pe });
      } else if (c.g === 'TET') {
        D.commem.push(c.name + ' — năm nay trùng ' + t.title + ', nên cử hành phụng vụ ' + (t.seasonKey === 'lent' ? 'Mùa Chay' : 'của ngày') + '; có thể cầu nguyện đầu năm trong Lời nguyện tín hữu.');
      } else if (c.g === 'N' || c.g === 'NT') {
        if (win && (precOf(win) <= 8)) return; /* nhường lễ lớn hơn: bỏ */
        if (privileged(t)) D.commem.push('Kính nhớ ' + c.name + ' (tùy ý)');
        else if (t.prec <= 6) return;
        else D.optional = (D.optional || []).concat([c]);
      } else if (c.g === 'TT' && !win && t.prec >= 13) {
        D.optional = (D.optional || []).concat([c]);
      } else if (c.g === 'TT') {
        D.commem.push(c.name + ' (năm nay không cử hành vì trùng ' + (win ? win.name : t.title) + ')');
      } else if (pc <= 8) {
        if (win) return;
        /* lễ kính trùng Chúa Nhật/ngày ưu tiên hơn: bỏ năm đó */
        D.notes.push(c.name + ' (lễ kính) năm nay nhường cho ' + t.title + '.');
      }
    });
    D.win = win;
    /* lễ nhớ trong ngày thường: giữ làm lễ của ngày (bắt buộc) hoặc tùy chọn */
    if (!win && D.optional) {
      var oblig = D.optional.filter(function (c) { return c.g === 'N'; });
      if (oblig.length) { D.win = oblig[0]; D.optional = D.optional.filter(function (c) { return c !== oblig[0]; }); }
    }
  }

  /* ---------- Bài đọc ---------- */
  function readingsFor(keys) {
    var LT = lect(), i;
    for (i = 0; i < keys.length; i++) { if (keys[i] && LT[keys[i]]) return { key: keys[i], r: LT[keys[i]] }; }
    return null;
  }

  /* ---------- Kết quả một ngày ---------- */
  function day(y, m, d) {
    var j = jd(y, m, d), map = buildYear(y), D = map[j], t = D.t, N = litYearEnd(j);
    var sc = sundayCycle(N), wc = weekdayCycle(N);
    var lun = L.solarToLunarJd(j), win = D.win;
    var r = {
      y: y, m: m, d: d, jd: j, dow: dow(j), thu: THU[dow(j)],
      season: t.season, seasonKey: t.seasonKey, week: t.week,
      litYear: N, sundayCycle: sc, weekdayCycle: wc,
      cycleLabel: 'Năm ' + sc + ' – ' + (wc === 'I' ? 'Năm lẻ (I)' : 'Năm chẵn (II)'),
      temporaleTitle: t.title, title: t.title, rank: t.grade ? RANK_LABEL[t.grade] : (t.prec <= 2 ? 'Ưu tiên bậc nhất' : (t.prec === 6 ? 'Chúa Nhật' : 'Ngày thường')),
      grade: t.grade || '', color: t.color, notes: [], commem: D.commem.slice(), optional: [],
      lunar: { day: lun.day, month: lun.month, year: lun.year, leap: lun.leap, canChiYear: L.canChiYear(lun.year), canChiDay: L.canChiDay(j), canChiMonth: L.canChiMonth(lun.month, lun.year) },
      tkey: t.key, winKey: win ? (win.mmdd || win.key) : '', winGrade: win ? win.g : '',
      tet: null, solemn: t.grade === 'T', readings: null, readingKey: '', altReadings: null, eveningMasses: null
    };
    if (t.note) r.notes.push(t.note);
    if (win) {
      r.title = win.name; r.grade = win.g; r.color = win.c;
      r.rank = win.g === 'TT' ? 'Thánh lễ cầu cho thiếu nhi (riêng Việt Nam)' : RANK_LABEL[win.g];
      r.solemn = (win.g === 'T' || win.g === 'TV');
      if (win.tet) { r.tet = { mong: win.tet, canChi: win.canChi }; r.rank = 'Thánh lễ Tết – theo truyền thống dân tộc (Sách lễ Rôma, bản Việt ngữ)'; r.color = 'w'; r.notes.push('Lễ phục màu trắng hoặc màu vàng (màu vương giả, long trọng tại Việt Nam).'); }
      if (D.transferred) r.notes.push('Lễ trọng được dời từ ngày ' + fmt(D.transferred.from) + '.');
    }
    if (win && win.g === 'TV' && win.key === 'StAndrewDungLac') r.notes.push('Lễ trọng riêng của Giáo Hội Việt Nam.');
    if (t.ashVN) { r.notes.push('Theo đặc ân Tòa Thánh (văn thư 2407/98L ngày 26-11-1998), khi Thứ Tư Lễ Tro trùng Mồng 1, 2 hoặc 3 Tết, Giáo Hội Việt Nam cử hành Lễ Tro (làm phép tro, xức tro, ăn chay và kiêng thịt) vào Mồng Bốn Tết.'); r.rank = 'Lễ Tro'; }
    if (t.ashGeneralDay) { r.notes.push('Theo lịch chung đây là Thứ Tư Lễ Tro; tại Việt Nam, năm nay Lễ Tro được dời sang Mồng Bốn Tết (' + fmt(D.j + (L.tetJd(y) + 3 - D.j)) + '). Phụng vụ Các Giờ vẫn theo Thứ Tư Lễ Tro.'); }
    if (D.notes.length) r.notes = r.notes.concat(D.notes.map(function (n) { return typeof n === 'string' ? n : n.pe.c.name + ' (lễ trọng) năm nay được dời sang ngày ' + (n.pe.to ? fmt(n.pe.to) : 'gần nhất còn trống') + '.'; }));
    if (D.optional) {
      r.optional = D.optional.map(function (c) { return c.name + (c.g === 'NT' ? ' (lễ nhớ tùy ý)' : ''); });
      var LTo = lect();
      D.optional.forEach(function (c) { var o = LTo['S:' + c.mmdd] || LTo['S:' + c.key] || (c.g === 'TT' ? LTo.TrungThu : null); if (!r.optionalReadings && o && o.src === 'vn') r.optionalReadings = { name: c.name, r: o }; });
    }
    /* Bài đọc */
    var fer = ferialKeys(t, sc, wc), keys = [];
    if (win) {
      if (win.tet) keys.push(win.key);
      else if (win.g === 'TT') keys.push('TrungThu');
      else if (win.g === 'N' || win.g === 'NT') { if (win.mmdd) { keys.push('S:' + win.mmdd + ':' + sc); keys.push('S:' + win.mmdd); } keys.push('S:' + win.key); }
      else { keys.push('S:' + (win.mmdd || win.key) + ':' + sc); keys.push('S:' + (win.mmdd || win.key)); keys.push('S:' + win.key + ':' + sc); keys.push('S:' + win.key); }
    }
    var sel = readingsFor(keys);
    var ferSel = readingsFor(fer);
    if (win && (win.g === 'N' || win.g === 'NT') && sel && sel.r.src !== 'vn') sel = null;
    if (win && (win.g === 'N' || win.g === 'NT') && sel) {
      /* lễ nhớ: bài đọc ngày thường là chính, bài đọc riêng của thánh là lựa chọn (nếu có) */
      if (ferSel && !sel.r.proper) { r.readings = ferSel.r; r.readingKey = ferSel.key; r.altReadings = sel.r; r.altLabel = 'Hoặc bài đọc riêng lễ nhớ'; }
      else { r.readings = sel.r; r.readingKey = sel.key; if (ferSel) { r.altReadings = ferSel.r; r.altLabel = 'Hoặc bài đọc ngày thường'; } }
    } else if (sel) { r.readings = sel.r; r.readingKey = sel.key; }
    else if (ferSel) { r.readings = ferSel.r; r.readingKey = ferSel.key; }
    if (t.triduum && t.key === 'EasterVigil') r.color = 'w';
    /* Giao thừa: chiều tối ngày cuối năm âm lịch */
    if (D.giaoThua) {
      var LT = lect();
      r.giaoThua = D.giaoThua;
      r.eveningMasses = [
        { title: 'Thánh lễ Tất Niên – Tạ ơn cuối năm ' + D.giaoThua.prevCanChi, readings: LT.TetTatNien || null },
        { title: 'Thánh lễ Giao Thừa – Cầu bình an cho năm mới ' + D.giaoThua.canChi, readings: LT.TetGiaoThua || null }];
    }
    if (r.tet && r.tet.mong === 1) { var LT1 = lect(); r.tetOptions = [LT1.TetMong1b, LT1.TetMong1c].filter(Boolean); }
    /* Các Thánh Tử Đạo Việt Nam: được phép kính trọng thể vào Chúa Nhật trước ngày 24/11 */
    if (m === 11) {
      var msun = martyrsSunday(y);
      if (j === msun) r.notes.push('Vì lợi ích mục vụ, có thể kính trọng thể lễ Các Thánh Tử Đạo Việt Nam vào Chúa Nhật này (Chúa Nhật trước ngày 24/11).');
      if (win && win.key === 'StAndrewDungLac') r.notes.push('Có thể kính trọng thể lễ Các Thánh Tử Đạo Việt Nam vào Chúa Nhật trước (' + fmt(msun) + ').');
    }
    r.colorName = COLOR[r.color] || '';
    return r;
  }
  function ferialKeys(t, sc, wc) {
    var k = t.key; if (!k) return [];
    if (/^OrdWeekday/.test(k)) return [k + ':' + wc + ':' + sc, k + ':' + wc];
    return [k + ':' + sc, k];
  }
  function martyrsSunday(y) {
    var s0 = jd(y, 11, 23); s0 -= dow(s0);
    if (s0 === advent1(y) - 7) s0 -= 7;
    return s0;
  }
  function fmt(j) { var x = L.jdToDate(j); return pad(x[0]) + '/' + pad(x[1]) + '/' + x[2]; }
  function month(y, m) {
    var out = [], n = new Date(Date.UTC(y, m, 0)).getUTCDate(), d;
    for (d = 1; d <= n; d++) out.push(day(y, m, d));
    return out;
  }
  return {
    day: day, month: month, easterJd: easterJd, advent1: advent1, epiphany: epiphany, baptism: baptism,
    ashInfo: ashInfo, tetInfo: tetInfo, sundayCycle: sundayCycle, weekdayCycle: weekdayCycle, litYearEnd: litYearEnd,
    jd: jd, fmt: fmt, martyrsSunday: martyrsSunday, temporale: temporale, COLOR: COLOR
  };
})();
if (typeof module === 'object' && module.exports) module.exports = SNLich;
