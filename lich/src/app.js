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


  /* ---------- Ý Cầu Nguyện của Đức Thánh Cha theo tháng (chuyển từ trang Thẻ Lời Chúa, 2026-12-22) ----------
     2026 theo hdgmvietnam.com (nguồn popesprayer.va); 2027 theo bản PDF tiếng Việt chính thức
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
  var pray = el('section', 'snl-pray');
  pray.setAttribute('aria-labelledby', 'snl-pray-title');
  function renderPray() {
    var y = state.y, m = state.m, list = INTENTIONS[y], it = list && list[m - 1];
    pray.innerHTML = '';
    var hd = el('h3', 'snl-pray-title'); hd.id = 'snl-pray-title';
    hd.textContent = 'Ý Cầu Nguyện Của Đức Thánh Cha — Tháng ' + m + '/' + y;
    pray.appendChild(hd);
    if (it) {
      pray.appendChild(el('p', 'snl-pray-int', esc(it.t)));
      pray.appendChild(el('p', 'snl-pray-text', esc(it.p)));
    } else {
      pray.appendChild(el('p', 'snl-pray-text snl-pray-fallback', 'Ý cầu nguyện tháng ' + m + '/' + y + ' sẽ được cập nhật khi được công bố chính thức.'));
    }
    pray.appendChild(el('p', 'snl-pray-src', 'Mạng lưới Cầu nguyện Toàn cầu của Đức Giáo Hoàng'));
  }
  var appEl = document.getElementById('snl-app') || root.parentNode;
  var footEl = appEl.querySelector('.snl-foot');
  if (footEl && footEl.parentNode === appEl) appEl.insertBefore(pray, footEl); else appEl.appendChild(pray);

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
    renderPray();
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
