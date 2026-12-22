/* Lịch Công Giáo – Lời Chúa Hằng Ngày (Blog's Suy Niệm). Giao diện; dữ liệu tính tại trình duyệt bởi SNLich. */
(function () {
  'use strict';
  var root = document.getElementById('snl-root');
  if (!root || typeof SNLich === 'undefined') return;
  /* Tiêu đề trong khung lịch chỉ ghi "Lịch Công Giáo" (bỏ " – Lời Chúa Hằng Ngày") */
  try { var introH = document.querySelector('#snl-app .snl-intro h1'); if (introH && /Lịch Công Giáo\s*[–—-]\s*Lời Chúa Hằng Ngày/.test(introH.textContent)) introH.textContent = 'Lịch Công Giáo'; } catch (x) { }
  var E = SNLich;
  var THANG = ['Tháng Một', 'Tháng Hai', 'Tháng Ba', 'Tháng Tư', 'Tháng Năm', 'Tháng Sáu', 'Tháng Bảy', 'Tháng Tám', 'Tháng Chín', 'Tháng Mười', 'Tháng Mười Một', 'Tháng Mười Hai'];
  var DOWS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var COLOR_CSS = { w: '#f4efe2', r: '#b3261e', v: '#6a3d8f', g: '#2f7d4f', p: '#e7a1b4', k: '#222' };
  var BLOG = 'https://blogsuyniem.blogspot.com';
  var MIN_Y = 1900, MAX_Y = 2199;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  /* Ngày hôm nay theo giờ Việt Nam (UTC+7), không phụ thuộc múi giờ máy */
  function todayVN() { var d = new Date(Date.now() + 7 * 3600000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function key(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function jdOf(y, m, d) { return E.jd(y, m, d); }

  var T = todayVN();
  var state = { y: T.y, m: T.m, sel: { y: T.y, m: T.m, d: T.d } };
  var h = /^#(\d{4})-(\d{2})-(\d{2})$/.exec(location.hash || '');
  if (h) { var hy = +h[1], hm = +h[2], hd = +h[3]; if (hy >= MIN_Y && hy <= MAX_Y && hm >= 1 && hm <= 12 && hd >= 1 && hd <= 31) { state = { y: hy, m: hm, sel: { y: hy, m: hm, d: Math.min(hd, new Date(Date.UTC(hy, hm, 0)).getUTCDate()) } }; } }

  root.innerHTML = '';
  var wrap = el('div', 'snl-cal-wrap');
  var nav = el('div', 'snl-nav');
  var bPrev = el('button', 'snl-navbtn', '&#8249;'); bPrev.type = 'button'; bPrev.setAttribute('aria-label', 'Tháng trước');
  var bNext = el('button', 'snl-navbtn', '&#8250;'); bNext.type = 'button'; bNext.setAttribute('aria-label', 'Tháng sau');
  var titleBox = el('div', 'snl-navtitle');
  var hTitle = el('h2', 'snl-month-title'); var pLunar = el('p', 'snl-month-lunar'); var pCycle = el('p', 'snl-month-cycle');
  titleBox.appendChild(hTitle); titleBox.appendChild(pLunar); titleBox.appendChild(pCycle);
  nav.appendChild(bPrev); nav.appendChild(titleBox); nav.appendChild(bNext);
  var jump = el('div', 'snl-jump');
  var selM = el('select', 'snl-input'); selM.setAttribute('aria-label', 'Chọn tháng');
  THANG.forEach(function (t, i) { var o = el('option', null, esc(t)); o.value = i + 1; selM.appendChild(o); });
  var inY = el('input', 'snl-input snl-year'); inY.type = 'text'; inY.setAttribute('inputmode', 'numeric'); inY.maxLength = 4; inY.setAttribute('aria-label', 'Năm'); inY.placeholder = 'Năm';
  var bGo = el('button', 'snl-btn snl-btn-ghost', 'Xem'); bGo.type = 'button';
  var bToday = el('button', 'snl-btn', 'Hôm nay'); bToday.type = 'button';
  [selM, inY, bGo, bToday].forEach(function (x) { jump.appendChild(x); });
  var errY = el('p', 'snl-year-err', 'Vui lòng nhập năm từ 1900 đến 2199'); errY.setAttribute('role', 'alert'); errY.hidden = true;
  var grid = el('div', 'snl-grid'); grid.setAttribute('role', 'grid');
  var legend = el('ul', 'snl-legend',
    '<li><span class="snl-lg snl-lg-today"></span>Hôm nay</li>' +
    '<li><span class="snl-lg snl-lg-solemn">&#9733;</span><b class="snl-red">Lễ trọng</b></li>' +
    '<li><span class="snl-lg snl-lg-feast"></span>Lễ kính</li>' +
    '<li><span class="snl-lg snl-lg-tet">Tết</span>Thánh lễ Tết</li>' +
    '<li><span class="snl-dot" style="background:#6a3d8f"></span><span class="snl-dot" style="background:#2f7d4f"></span><span class="snl-dot" style="background:#f4efe2"></span><span class="snl-dot" style="background:#b3261e"></span>Màu lễ phục</li>');
  wrap.appendChild(nav); wrap.appendChild(jump); wrap.appendChild(errY); wrap.appendChild(grid); wrap.appendChild(legend);
  var info = el('div', 'snl-info'); info.setAttribute('aria-live', 'polite');
  root.appendChild(wrap); root.appendChild(info);

  function shortTitle(r) {
    if (r.tet) return 'Mồng ' + ['', 'Một', 'Hai', 'Ba'][r.tet.mong] + ' Tết';
    var t = r.title;
    t = t.replace(/^Thánh lễ /, '').replace(/ - Mùa Thường Niên$/, ' TN').replace(/ - Mùa Vọng/, ' MV').replace(/ - Mùa Chay$/, ' MC').replace(/ - Mùa Phục Sinh$/, ' PS');
    return t;
  }

  function renderMonth() {
    var y = state.y, m = state.m, days = E.month(y, m);
    hTitle.textContent = THANG[m - 1] + ' năm ' + y;
    var l1 = days[0].lunar, l2 = days[days.length - 1].lunar;
    pLunar.textContent = 'Âm lịch: ' + (l1.month === l2.month && l1.year === l2.year ? 'tháng ' + l1.month + (l1.leap ? ' nhuận' : '') : 'tháng ' + l1.month + (l1.leap ? ' nhuận' : '') + ' – ' + l2.month + (l2.leap ? ' nhuận' : '')) + ' năm ' + l2.canChiYear;
    var cyc = {}; days.forEach(function (r) { cyc[r.cycleLabel] = 1; });
    pCycle.textContent = 'Năm phụng vụ: ' + Object.keys(cyc).join(' → ');
    selM.value = m; inY.value = y; clearYearErr();
    grid.innerHTML = '';
    DOWS.forEach(function (d, i) { grid.appendChild(el('div', 'snl-dow' + (i === 0 ? ' is-sun' : ''), d)); });
    var first = days[0].dow;
    for (var i = 0; i < first; i++) grid.appendChild(el('div', 'snl-cell is-empty'));
    days.forEach(function (r) {
      var c = el('button', 'snl-cell'); c.type = 'button';
      if (r.dow === 0) c.className += ' is-sun';
      if (r.solemn) c.className += ' is-solemn';
      else if (/^K/.test(r.grade)) c.className += ' is-feast';
      if (r.tet) c.className += ' is-tet';
      if (r.giaoThua) c.className += ' is-giaothua';
      if (r.y === T.y && r.m === T.m && r.d === T.d) c.className += ' is-today';
      if (state.sel.y === r.y && state.sel.m === r.m && state.sel.d === r.d) c.className += ' is-sel';
      var lun = r.lunar.day === 1 ? r.lunar.day + '/' + r.lunar.month + (r.lunar.leap ? 'n' : '') : r.lunar.day;
      var tag = r.tet ? '<span class="snl-tag snl-tag-tet">Tết</span>' : (r.giaoThua ? '<span class="snl-tag snl-tag-gt">Giao thừa</span>' : '');
      c.innerHTML = '<span class="snl-solar">' + r.d + '</span><span class="snl-lunar">' + lun + '</span>' +
        (r.solemn ? '<span class="snl-star" aria-hidden="true">&#9733;</span>' : '') + tag +
        '<span class="snl-ct">' + esc(shortTitle(r)) + '</span>' +
        '<span class="snl-band" style="background:' + COLOR_CSS[r.color] + '"></span>';
      c.setAttribute('aria-label', r.d + '/' + r.m + ' – ' + r.title + (r.solemn ? ' (lễ trọng)' : ''));
      c.addEventListener('click', function () { state.sel = { y: r.y, m: r.m, d: r.d }; renderMonth(); renderInfo(true); });
      grid.appendChild(c);
    });
  }

  function refsHtml(R, opt) {
    if (!R) return '<p class="snl-muted">Chưa có dữ liệu bài đọc cho ngày này.</p>';
    opt = opt || {};
    var rows = [];
    function row(lab, v, cls) { if (v) rows.push('<li class="' + (cls || '') + '"><span class="snl-rl">' + lab + '</span><span class="snl-rv">' + esc(v) + '</span></li>'); }
    if (R.palm) row('Tin Mừng rước lá', R.palm);
    row(opt.vigil ? 'Các bài đọc (Đêm Vọng)' : 'Bài đọc 1', R.r1);
    row('Đáp ca', R.ps);
    row(opt.vigil ? 'Bài đọc tiếp' : 'Bài đọc 2', R.r2);
    row('Tung hô Tin Mừng', R.a);
    var g = R.g ? R.g + (R.gs ? ' (hoặc bài ngắn: ' + R.gs + ')' : '') : '';
    var out = '<ul class="snl-refs">' + rows.join('') + '</ul>';
    if (g) out += '<div class="snl-gospel"><span class="snl-gl">Tin Mừng</span><span class="snl-gv">' + esc(g) + '</span></div>';
    return out;
  }

  function readLink(r) {
    var j = jdOf(r.y, r.m, r.d), tj = jdOf(T.y, T.m, T.d);
    if (j <= tj + 20 && r.y >= 2021) return { href: 'https://www.vaticannews.va/vi/loi-chua-hang-ngay/' + r.y + '/' + pad(r.m) + '/' + pad(r.d) + '.html', src: 'Vatican News tiếng Việt' };
    return { href: 'https://ktcgkpv.org/readings/mass-reading', src: 'Nhóm Phiên dịch CGKPV (chọn ngày ' + pad(r.d) + '/' + pad(r.m) + '/' + r.y + ')' };
  }

  function renderInfo(scroll) {
    var s = state.sel, r = E.day(s.y, s.m, s.d), H = [];
    var L = r.lunar;
    H.push('<p class="snl-date">' + esc(r.thu) + ', ngày ' + r.d + ' tháng ' + r.m + ' năm ' + r.y + '</p>');
    H.push('<div class="snl-lunarbox"><span class="snl-lunar-big">Âm lịch: ngày ' + L.day + ' tháng ' + L.month + (L.leap ? ' nhuận' : '') + ' năm ' + esc(L.canChiYear) + '</span></div>');
    H.push('<div class="snl-cycle"><span class="snl-cycle-k">Năm phụng vụ</span><span class="snl-cycle-v">' + esc(r.cycleLabel) + '</span><span class="snl-cycle-n">Chúa Nhật: Năm ' + r.sundayCycle + ' · Ngày thường: ' + (r.weekdayCycle === 'I' ? 'Năm lẻ (I)' : 'Năm chẵn (II)') + '</span></div>');
    H.push('<p class="snl-season"><span class="snl-colorchip" style="background:' + COLOR_CSS[r.color] + '"></span>' + esc(r.season) + (r.week ? ' · Tuần ' + r.week : '') + ' · Màu lễ phục: <b>' + esc(r.colorName) + '</b></p>');
    if (r.tet) {
      H.push('<div class="snl-tetbox"><p class="snl-tet-k">Mừng Xuân ' + esc(r.tet.canChi) + '</p><h3 class="snl-title">' + esc(r.title) + '</h3><p class="snl-rank">' + esc(r.rank) + '</p>' +
        '<p class="snl-tet-p">Giáo Hội Việt Nam mừng Tết Nguyên Đán theo âm lịch với các Thánh lễ riêng: Mồng Một cầu bình an năm mới, Mồng Hai kính nhớ Tổ tiên và Ông bà Cha mẹ, Mồng Ba thánh hóa công ăn việc làm.</p></div>');
    } else {
      H.push('<h3 class="snl-title' + (r.solemn ? ' is-solemn' : '') + '">' + (r.solemn ? '<span class="snl-star">&#9733;</span> ' : '') + esc(r.title) + '</h3>');
      H.push('<p class="snl-rank' + (r.solemn ? ' is-solemn' : '') + '">' + esc(r.rank) + '</p>');
      if (r.title !== r.temporaleTitle) H.push('<p class="snl-muted">' + esc(r.temporaleTitle) + '</p>');
    }
    if (r.giaoThua) {
      H.push('<div class="snl-tetbox snl-gtbox"><p class="snl-tet-k">Đêm Giao Thừa – đón Xuân ' + esc(r.giaoThua.canChi) + '</p><p class="snl-tet-p">Chiều tối hôm nay (ngày cuối năm âm lịch ' + esc(r.giaoThua.prevCanChi) + '), các giáo xứ dâng Thánh lễ Tất Niên tạ ơn Chúa về năm cũ và Thánh lễ Giao Thừa cầu bình an cho năm mới.</p>' +
        r.eveningMasses.map(function (x) { return '<div class="snl-mass"><h4>' + esc(x.title) + '</h4>' + refsHtml(x.readings) + '</div>'; }).join('') + '</div>');
    }
    if (r.notes.length) H.push('<ul class="snl-notes">' + r.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>');
    if (r.optional && r.optional.length) H.push('<p class="snl-opt"><b>Có thể cử hành:</b> ' + esc(r.optional.join('; ')) + '</p>');
    if (r.commem && r.commem.length) H.push('<p class="snl-muted">Kính nhớ: ' + esc(r.commem.join('; ')) + '</p>');
    /* Bài đọc */
    H.push('<div class="snl-readings"><h3 class="snl-h">Bài đọc Thánh lễ' + (r.giaoThua ? ' trong ngày' : '') + '</h3>');
    var R = r.readings;
    if (R && R.masses && R.masses.length > 1) {
      H.push(R.masses.map(function (x) { return '<div class="snl-mass"><h4>' + esc(x.mass) + '</h4>' + refsHtml(x) + '</div>'; }).join(''));
    } else {
      H.push(refsHtml(R, { vigil: r.tkey === 'EasterVigil' }));
    }
    if (r.altReadings) H.push('<details class="snl-alt"><summary>' + esc(r.altLabel || 'Bài đọc khác') + '</summary>' + refsHtml(r.altReadings) + '</details>');
    if (r.optionalReadings) H.push('<details class="snl-alt"><summary>Bài đọc riêng: ' + esc(r.optionalReadings.name) + '</summary>' + refsHtml(r.optionalReadings.r) + '</details>');
    if (r.tetOptions && r.tetOptions.length) H.push(r.tetOptions.map(function (x) { return '<details class="snl-alt"><summary>Mồng Một – ' + esc(x.mass || 'Mẫu khác') + '</summary>' + refsHtml(x) + '</details>'; }).join(''));
    var lk = readLink(r);
    H.push('<div class="snl-actions"><a class="snl-btn snl-read" href="' + lk.href + '" target="_blank" rel="noopener">Đọc Lời Chúa</a>' +
      '<button type="button" class="snl-btn snl-print-btn" title="In hoặc lưu thành file PDF" aria-label="In hoặc lưu thành file PDF">' + PRINT_ICON + '<span>In / Lưu PDF</span></button>' +
      '<span class="snl-src">Nguồn: ' + esc(lk.src) + '</span></div>');
    H.push('<p class="snl-small">Chỉ ghi đoạn Kinh Thánh theo Sách Bài Đọc Việt ngữ; bản văn đầy đủ xin đọc tại nguồn chính thức.</p></div>');
    H.push('<div class="snl-blog" id="snl-blog"></div>');
    info.innerHTML = H.join('');
    blogLink(r);
    try { history.replaceState(null, '', '#' + key(r.y, r.m, r.d)); } catch (e) { }
    if (scroll && window.innerWidth < 900 && info.scrollIntoView) info.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* Nút In / Lưu PDF: mở hộp thoại in của trình duyệt (có thể chọn "Lưu dưới dạng PDF") */
  var PRINT_ICON = '<svg class="snl-print-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M7 8V3.5h10V8"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="6.5" rx="1"/><circle cx="17.5" cy="12" r=".6"/></svg>';
  info.addEventListener('click', function (e) {
    var t = e.target; while (t && t !== info && !(t.classList && t.classList.contains('snl-print-btn'))) t = t.parentNode;
    if (t && t !== info) { try { window.print(); } catch (x) { } }
  });
  /* Khi in: mở sẵn các mục bài đọc đang gấp (details), in xong trả lại như cũ */
  var openedForPrint = [];
  window.addEventListener('beforeprint', function () {
    openedForPrint = [];
    var ds = root.querySelectorAll('details.snl-alt'); for (var i = 0; i < ds.length; i++) if (!ds[i].open) { ds[i].open = true; openedForPrint.push(ds[i]); }
  });
  window.addEventListener('afterprint', function () { openedForPrint.forEach(function (d) { d.open = false; }); openedForPrint = []; });

  /* Bài suy niệm trên blog (nhãn suy-niem-Loi-Chua) đăng trong ngày, nếu có */
  var jsonpN = 0;
  function blogLink(r) {
    var box = document.getElementById('snl-blog'); if (!box) return;
    var j = jdOf(r.y, r.m, r.d), tj = jdOf(T.y, T.m, T.d);
    var label = BLOG + '/search/label/suy-niem-Loi-Chua';
    box.innerHTML = '<a class="snl-bloglink" href="' + label + '">Đọc các bài Suy Niệm Lời Chúa trên Blog</a>';
    if (j > tj) return;
    var cb = 'snlFeed' + (++jsonpN), sc = document.createElement('script'), done = false;
    var min = key(r.y, r.m, r.d) + 'T00:00:00+07:00', nx = new Date(Date.UTC(r.y, r.m - 1, r.d + 1));
    var max = key(nx.getUTCFullYear(), nx.getUTCMonth() + 1, nx.getUTCDate()) + 'T00:00:00+07:00';
    window[cb] = function (data) {
      done = true;
      try {
        var e = (data.feed.entry || [])[0];
        if (e && state.sel.y === r.y && state.sel.m === r.m && state.sel.d === r.d) {
          var href = ''; e.link.forEach(function (l) { if (l.rel === 'alternate') href = l.href; });
          if (/^https:\/\/blogsuyniem\.blogspot\.com\//.test(href)) box.innerHTML = '<a class="snl-bloglink is-post" href="' + esc(href) + '">Bài Suy Niệm hôm ấy: <b>' + esc(e.title.$t) + '</b></a>';
        }
      } catch (x) { }
      try { delete window[cb]; } catch (x) { window[cb] = undefined; }
      if (sc.parentNode) sc.parentNode.removeChild(sc);
    };
    sc.onerror = function () { if (sc.parentNode) sc.parentNode.removeChild(sc); };
    sc.src = BLOG + '/feeds/posts/summary/-/suy-niem-Loi-Chua?alt=json-in-script&max-results=1&published-min=' + encodeURIComponent(min) + '&published-max=' + encodeURIComponent(max) + '&callback=' + cb;
    document.body.appendChild(sc);
  }

  function go(y, m) {
    if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
    if (y < MIN_Y || y > MAX_Y) return;
    state.y = y; state.m = m; renderMonth();
  }
  bPrev.addEventListener('click', function () { go(state.y, state.m - 1); });
  bNext.addEventListener('click', function () { go(state.y, state.m + 1); });
  /* Ô năm: chỉ nhận năm 1900–2199; sai thì báo ngay dưới thanh chọn, không lặng lẽ trả về năm cũ */
  function clearYearErr() { if (errY) errY.hidden = true; inY.removeAttribute('aria-invalid'); inY.classList.remove('is-invalid'); }
  function showYearErr() { errY.hidden = false; inY.setAttribute('aria-invalid', 'true'); inY.classList.add('is-invalid'); }
  function readYear() { var t = String(inY.value || '').trim(); if (!/^\d{4}$/.test(t)) return null; var v = parseInt(t, 10); return (v >= MIN_Y && v <= MAX_Y) ? v : null; }
  /* Đổi tháng: giữ năm hợp lệ đang gõ trong ô năm (renderMonth sẽ ghi lại ô năm nên lưu/khôi phục chữ đang gõ nếu năm chưa hợp lệ) */
  selM.addEventListener('change', function () {
    var typed = inY.value, v = readYear(), m = +selM.value;
    if (v !== null) { go(v, m); return; }
    var hadErr = !errY.hidden;
    go(state.y, m);
    if (String(typed).trim() !== '' || hadErr) { inY.value = typed; if (hadErr || String(typed).trim() !== '') showYearErr(); }
  });
  function goYear() {
    var v = readYear();
    if (v === null) { showYearErr(); try { inY.focus(); inY.select(); } catch (x) { } return; }
    clearYearErr();
    var m = +selM.value || state.m;
    if (v === state.y && m === state.m) { renderMonth(); return; } /* đang xem đúng tháng/năm này: vẫn vẽ lại cho thấy nút có phản hồi */
    go(v, m);
  }
  bGo.addEventListener('click', goYear);
  inY.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); goYear(); } });
  inY.addEventListener('input', function () { if (readYear() !== null) clearYearErr(); });
  bToday.addEventListener('click', function () { T = todayVN(); state.sel = { y: T.y, m: T.m, d: T.d }; go(T.y, T.m); renderMonth(); renderInfo(true); });

  renderMonth(); renderInfo(false);
})();
