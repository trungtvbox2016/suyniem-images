/*! Kinh Thanh Cong Giao (CGKPV) - Blog's Suy Niem */
(function () {
  'use strict';

  var root = document.getElementById('kt-app');
  if (!root) return;

  var DATA_BASE = (root.getAttribute('data-base') || 'https://trungtvbox2016.github.io/suyniem-images/kinh-thanh/data/').replace(/\/?$/, '/');
  var DATA_VER = '?v=20261230d';
  var KEY_LAST = 'kt_last_read_v1';
  var KEY_MARKS = 'kt_bookmarks_v1';
  var KEY_PREFS = 'kt_prefs_v1';

  var state = {
    index: null,
    groupCache: {},
    view: 'index', // 'index' | 'read'
    testament: 'all', // 'all' | 'cu' | 'tu'
    query: '',
    bookId: null,
    chapNum: 1,
    bookData: null,
    showChDrawer: false,
    showSearchDrawer: false,
    bookSearchQ: '',
    bookmarks: [],
    prefs: { size: 18, hideVerses: false }
  };

  var toastEl = null;
  var toastTimer = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function normVi(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'kt-toast';
      root.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function loadStorage() {
    try {
      var p = JSON.parse(localStorage.getItem(KEY_PREFS) || 'null');
      if (p && typeof p.size === 'number') state.prefs.size = Math.min(28, Math.max(14, p.size));
      if (p && typeof p.hideVerses === 'boolean') state.prefs.hideVerses = p.hideVerses;
    } catch (e) {}
    try {
      var m = JSON.parse(localStorage.getItem(KEY_MARKS) || '[]');
      if (Array.isArray(m)) state.bookmarks = m;
    } catch (e) {}
    applyPrefs();
  }

  function savePrefs() {
    try { localStorage.setItem(KEY_PREFS, JSON.stringify(state.prefs)); } catch (e) {}
    applyPrefs();
  }

  function applyPrefs() {
    root.style.setProperty('--kt-read-size', state.prefs.size + 'px');
    root.classList.toggle('kt-hide-verses', !!state.prefs.hideVerses);
  }

  function getLastRead() {
    try { return JSON.parse(localStorage.getItem(KEY_LAST) || 'null'); } catch (e) { return null; }
  }

  function saveLastRead(bookId, chapNum, bookName) {
    try { localStorage.setItem(KEY_LAST, JSON.stringify({ bookId: bookId, chapNum: chapNum, bookName: bookName })); } catch (e) {}
  }

  function isBookmarked(bookId, chapNum) {
    return state.bookmarks.some(function (b) { return b.bookId === bookId && b.chapNum === chapNum; });
  }

  function toggleBookmark(book, chapNum) {
    if (isBookmarked(book.id, chapNum)) {
      state.bookmarks = state.bookmarks.filter(function (b) { return !(b.bookId === book.id && b.chapNum === chapNum); });
      showToast('Đã bỏ đánh dấu ' + book.abbr + ' ' + chapNum + '.');
    } else {
      state.bookmarks.unshift({ bookId: book.id, chapNum: chapNum, abbr: book.abbr, name: book.name });
      state.bookmarks = state.bookmarks.slice(0, 20);
      showToast('Đã đánh dấu ' + book.abbr + ' ' + chapNum + '.');
    }
    try { localStorage.setItem(KEY_MARKS, JSON.stringify(state.bookmarks)); } catch (e) {}
    render();
  }

  function findBookMeta(id) {
    if (!state.index) return null;
    var target = id === 'hr' ? 'dt' : id;
    for (var i = 0; i < state.index.books.length; i++) {
      if (state.index.books[i].id === target) return state.index.books[i];
    }
    return null;
  }

  function loadGroup(groupKey) {
    if (state.groupCache[groupKey]) return Promise.resolve(state.groupCache[groupKey]);
    return fetch(DATA_BASE + groupKey + '.json' + DATA_VER)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        state.groupCache[groupKey] = data;
        return data;
      });
  }

  function scrollToAppTop() {
    var top = root.getBoundingClientRect().top + window.scrollY - 76;
    if (window.scrollY > top + 24) {
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  function openBook(bookId, chapNum, pushHash) {
    var meta = findBookMeta(bookId);
    if (!meta) return;
    var targetCh = (chapNum === 0 || chapNum === '0') ? 0 : (Number(chapNum) || (meta.chapterNums.indexOf(1) >= 0 ? 1 : meta.chapterNums[0]));
    if (meta.chapterNums.indexOf(targetCh) < 0) {
      targetCh = meta.chapterNums.indexOf(1) >= 0 ? 1 : meta.chapterNums[0];
    }
    state.view = 'read';
    state.bookId = meta.id;
    state.chapNum = targetCh;
    state.showChDrawer = false;
    state.showSearchDrawer = false;
    state.bookSearchQ = '';
    if (pushHash !== false) {
      var h = '#' + meta.id + '/' + targetCh;
      if (location.hash !== h) {
        try { history.pushState(null, '', h); } catch (e) { location.hash = h; }
      }
    }
    saveLastRead(meta.id, targetCh, meta.name);
    if (!state.groupCache[meta.group]) {
      root.innerHTML = '<div class="kt-loading">Đang tải ' + esc(meta.name) + '…</div>';
    }
    loadGroup(meta.group).then(function (groupObj) {
      state.bookData = groupObj[meta.id] || null;
      render();
      scrollToAppTop();
    }).catch(function () {
      root.innerHTML = '<div class="kt-loading">Không tải được dữ liệu sách. Vui lòng thử tải lại trang.</div>';
    });
  }

  function goIndex(pushHash) {
    state.view = 'index';
    state.showChDrawer = false;
    state.showSearchDrawer = false;
    if (pushHash !== false && location.hash) {
      try { history.pushState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
    render();
    scrollToAppTop();
  }

  function parseQuickJump(raw) {
    if (!state.index) return null;
    var q = normVi(raw);
    if (!q) return null;
    var m = q.match(/^([1-3]?\s*[a-z]+(?:\s+[a-z]+)*?)(?:\s+(\d+)(?:\s+(\d+))?)?$/);
    if (!m) return null;
    var bookPart = m[1].replace(/\s+/g, ' ').trim();
    var chPart = m[2] ? parseInt(m[2], 10) : 1;
    var compact = bookPart.replace(/\s+/g, '');

    var exact = null, starts = null, includes = null;
    for (var i = 0; i < state.index.books.length; i++) {
      var b = state.index.books[i];
      var bId = b.id;
      var bAbbr = normVi(b.abbr).replace(/\s+/g, '');
      var bName = normVi(b.name);
      var bShort = bName
        .replace(/^(sach|tin mung theo thanh|thu|ngon su)\s+/g, '')
        .replace(/^(1|2|3)\s+gui\s+(tin huu|ong)\s+/, '$1 ')
        .replace(/^gui\s+(tin huu|ong)\s+/, '')
        .replace(/^(1|2|3)\s+cua\s+thanh\s+/, '$1 ')
        .replace(/^cua\s+thanh\s+/, '');
      if (compact === bId || compact === bAbbr || bookPart === bShort || bookPart === bName) {
        exact = b; break;
      }
      if (!starts && (bAbbr.indexOf(compact) === 0 || bShort.indexOf(bookPart) === 0)) starts = b;
      if (!includes && bName.indexOf(bookPart) >= 0) includes = b;
    }
    var hit = exact || starts || includes;
    return hit ? { book: hit, chapter: chPart } : null;
  }

  function formatVerseHtml(text, isPoetic) {
    var safe = esc(text);
    if (safe.indexOf('⟦') >= 0) {
      return safe.replace(/⟦([^⟧]+)⟧/g, '<sup class="kt-v">$1</sup>');
    }
    if (isPoetic) {
      safe = safe.replace(/(^|\n)\((\d{1,3})\)\s*/g, '$1<sup class="kt-v">$2</sup>');
      return safe;
    }
    safe = safe.replace(/^(\d{1,3})\s+/, '<sup class="kt-v">$1</sup>');
    safe = safe.replace(/([.!?;:”"\)\s])(\d{1,3})\s+(?=[A-ZĐÀÁẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÈÉẺẼẸÊẾỀỂỄỆÌÍỈĨỊÒÓỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÙÚỦŨỤƯỨỪỬỮỰỲÝỶỸỴ“"(\[])/g, '$1<sup class="kt-v">$2</sup>');
    return safe;
  }

  function buildBookSearchResultsHtml(book, qRaw) {
    var qTrim = (qRaw || '').trim();
    if (qTrim.length < 2) return '';
    var isPsalm = book.id === 'tv';
    var qNorm = normVi(qTrim);
    var hits = [];
    for (var si = 0; si < book.chapters.length && hits.length < 25; si++) {
      var sc = book.chapters[si];
      var paras = sc.t.split(/\n\n+/);
      for (var pi = 0; pi < paras.length && hits.length < 25; pi++) {
        var pTxt = paras[pi].replace(/^@@[HP]@@/, '').replace(/⟦([^⟧]+)⟧/g, '$1 ').replace(/\s+/g, ' ').trim();
        if (normVi(pTxt).indexOf(qNorm) >= 0) {
          var preview = pTxt.length > 180 ? pTxt.slice(0, 180) + '…' : pTxt;
          hits.push({ n: sc.n, label: sc.l || ((isPsalm ? 'Thánh Vịnh ' : 'Chương ') + sc.n), preview: preview });
        }
      }
    }
    if (hits.length) {
      return hits.map(function (h) {
        return '<button type="button" class="kt-hit" data-go-ch="' + esc(h.n) + '"><strong>' + esc(h.label) + '</strong><span>' + esc(h.preview) + '</span></button>';
      }).join('');
    }
    return '<div class="kt-loading" style="padding:14px;">Không tìm thấy cụm từ “' + esc(qTrim) + '” trong ' + esc(book.name) + '.</div>';
  }

  function renderIndex() {
    var idx = state.index;
    var q = normVi(state.query);
    var last = getLastRead();

    var resumeHtml = '';
    if (last && findBookMeta(last.bookId)) {
      resumeHtml += '<button type="button" class="kt-btn primary" data-open-book="' + esc(last.bookId) + '" data-open-ch="' + esc(last.chapNum) + '">📖 Đọc tiếp: ' + esc(last.bookName) + ' · Chương ' + esc(last.chapNum) + '</button>';
    }
    for (var m = 0; m < Math.min(state.bookmarks.length, 4); m++) {
      var bm = state.bookmarks[m];
      resumeHtml += '<button type="button" class="kt-btn" data-open-book="' + esc(bm.bookId) + '" data-open-ch="' + esc(bm.chapNum) + '">🔖 ' + esc(bm.abbr) + ' ' + esc(bm.chapNum) + '</button>';
    }

    var testaments = [
      { key: 'cu', title: 'Cựu Ước', count: '46 sách' },
      { key: 'tu', title: 'Tân Ước', count: '27 sách' }
    ];

    var bodyHtml = '';
    for (var ti = 0; ti < testaments.length; ti++) {
      var t = testaments[ti];
      if (state.testament !== 'all' && state.testament !== t.key) continue;
      var sectionHtml = '';
      for (var gi = 0; gi < idx.groups.length; gi++) {
        var g = idx.groups[gi];
        if (g.testament !== t.key) continue;
        var books = idx.books.filter(function (b) {
          if (b.group !== g.key) return false;
          if (!q) return true;
          var hay = normVi(b.name + ' ' + b.abbr + ' ' + b.id);
          return hay.indexOf(q) >= 0;
        });
        if (!books.length) continue;
        sectionHtml += '<div class="kt-group-title">' + esc(g.name) + '</div><div class="kt-book-grid">';
        for (var bi = 0; bi < books.length; bi++) {
          var b = books[bi];
          sectionHtml +=
            '<button type="button" class="kt-book-card" data-open-book="' + esc(b.id) + '" data-open-ch="' + esc(b.chapterNums[0] || 1) + '">' +
              '<span class="kt-book-abbr">' + esc(b.abbr) + '</span>' +
              '<span class="kt-book-meta">' +
                '<span class="kt-book-name">' + esc(b.name) + '</span>' +
                '<span class="kt-book-ch">' + esc(b.chapters) + (b.id === 'tv' ? ' thánh vịnh' : ' chương') + '</span>' +
              '</span>' +
            '</button>';
        }
        sectionHtml += '</div>';
      }
      if (sectionHtml) {
        bodyHtml +=
          '<div class="kt-testament-head"><h2>✝ ' + esc(t.title) + '</h2><span>' + esc(t.count) + '</span></div>' +
          sectionHtml;
      }
    }

    if (!bodyHtml) {
      var jumpHint = parseQuickJump(state.query);
      if (jumpHint) {
        bodyHtml = '<div class="kt-loading">Nhấn <strong>Mở nhanh</strong> hoặc Enter để đọc <strong>' + esc(jumpHint.book.name) + ' – Chương ' + esc(jumpHint.chapter) + '</strong>.</div>';
      } else {
        bodyHtml = '<div class="kt-loading">Không tìm thấy sách phù hợp. Hãy thử gõ tên sách (vd: <em>Gio-an</em>, <em>Thánh Vịnh</em>, <em>Ga 3</em>).</div>';
      }
    }

    root.innerHTML =
      '<div class="kt-hero">' +
        '<h2 class="kt-hero-title">✝ Kinh Thánh Công Giáo</h2>' +
        '<p class="kt-hero-sub">Trọn bộ 73 sách Cựu Ước &amp; Tân Ước · ' + esc(idx.translation) + '</p>' +
        '<div class="kt-hero-quote">“Không biết Kinh Thánh là không biết Đức Ki-tô.”<span class="kt-hero-cite">— Thánh Giê-rô-ni-mô</span></div>' +
      '</div>' +
      '<div class="kt-search-panel">' +
        '<form id="ktJumpForm" class="kt-search-row">' +
          '<input type="search" id="ktQuickInput" class="kt-search-input" value="' + esc(state.query) + '" placeholder="Tìm tên sách hoặc mở nhanh: Ga 3, Mt 5, Tv 23, Sáng Thế 1…" autocomplete="off" />' +
          '<button type="submit" class="kt-btn primary">Mở nhanh</button>' +
        '</form>' +
        '<div class="kt-quick-bar">' +
          '<button type="button" class="kt-pill' + (state.testament === 'all' ? ' active' : '') + '" data-test="all">Tất cả (73)</button>' +
          '<button type="button" class="kt-pill' + (state.testament === 'cu' ? ' active' : '') + '" data-test="cu">Cựu Ước (46)</button>' +
          '<button type="button" class="kt-pill' + (state.testament === 'tu' ? ' active' : '') + '" data-test="tu">Tân Ước (27)</button>' +
        '</div>' +
      '</div>' +
      (resumeHtml ? '<div class="kt-resume-bar">' + resumeHtml + '</div>' : '') +
      bodyHtml;
  }

  function renderRead() {
    var book = state.bookData;
    var meta = findBookMeta(state.bookId);
    if (!book || !meta) {
      root.innerHTML = '<div class="kt-loading">Đang tải…</div>';
      return;
    }

    var chIdx = 0;
    for (var i = 0; i < book.chapters.length; i++) {
      if (book.chapters[i].n === state.chapNum) { chIdx = i; break; }
    }
    var ch = book.chapters[chIdx] || book.chapters[0];
    var prevCh = chIdx > 0 ? book.chapters[chIdx - 1] : null;
    var nextCh = chIdx < book.chapters.length - 1 ? book.chapters[chIdx + 1] : null;
    var isPsalm = book.id === 'tv';
    var isPoetic = book.id === 'tv' || book.id === 'dc' || book.id === 'ac';
    var chapTitle = ch.l || ((isPsalm ? 'Thánh Vịnh ' : 'Chương ') + ch.n);
    var marked = isBookmarked(book.id, ch.n);

    var cuOpts = '', tuOpts = '';
    for (var bi = 0; bi < state.index.books.length; bi++) {
      var b = state.index.books[bi];
      var opt = '<option value="' + esc(b.id) + '"' + (b.id === book.id ? ' selected' : '') + '>' + esc(b.name) + ' (' + esc(b.abbr) + ')</option>';
      if (b.testament === 'cu') cuOpts += opt;
      else tuOpts += opt;
    }

    // Modal for Chapter Picker (always opens centered in viewport from top OR bottom button)
    var modalHtml = '';
    if (state.showChDrawer) {
      var nums = '';
      for (var ci = 0; ci < book.chapters.length; ci++) {
        var cObj = book.chapters[ci];
        var lbl = cObj.l ? cObj.l.replace(/^Chương\s+/i, '') : String(cObj.n);
        nums += '<button type="button" class="kt-ch-num' + (cObj.n === ch.n ? ' active' : '') + '" data-go-ch="' + esc(cObj.n) + '">' + esc(lbl) + '</button>';
      }
      modalHtml =
        '<div class="kt-modal-backdrop" data-close-modal="1">' +
          '<div class="kt-modal" role="dialog" aria-modal="true" aria-label="Chọn chương">' +
            '<div class="kt-drawer-head">' +
              '<span class="kt-drawer-title">' + esc(book.name) + ' · Chọn ' + (isPsalm ? 'Thánh Vịnh' : 'Chương') + ' (' + book.chapters.length + ')</span>' +
              '<button type="button" class="kt-icon-btn" data-close-modal="1">✕ Đóng</button>' +
            '</div>' +
            '<div class="kt-ch-grid">' + nums + '</div>' +
          '</div>' +
        '</div>';
    } else if (state.showSearchDrawer) {
      modalHtml =
        '<div class="kt-modal-backdrop" data-close-modal="1">' +
          '<div class="kt-modal" role="dialog" aria-modal="true" aria-label="Tìm trong sách">' +
            '<div class="kt-drawer-head">' +
              '<span class="kt-drawer-title">Tìm trong ' + esc(book.name) + '</span>' +
              '<button type="button" class="kt-icon-btn" data-close-modal="1">✕ Đóng</button>' +
            '</div>' +
            '<input type="search" id="ktBookSearchInput" class="kt-search-input" value="' + esc(state.bookSearchQ) + '" placeholder="Nhập từ khóa muốn tìm trong sách này (vd: tình yêu, ánh sáng)…" />' +
            '<div id="ktBookSearchResults" class="kt-book-search-results">' + buildBookSearchResultsHtml(book, state.bookSearchQ) + '</div>' +
          '</div>' +
        '</div>';
    }

    var blocks = (ch.t || '').split(/\n\n+/);
    var textHtml = '';
    for (var k = 0; k < blocks.length; k++) {
      var blk = blocks[k].trim();
      if (!blk) continue;
      if (blk.indexOf('@@H@@') === 0) {
        textHtml += '<h3 class="kt-subhead">' + esc(blk.slice(5)) + '</h3>';
      } else if (blk.indexOf('@@P@@') === 0) {
        textHtml += '<p class="kt-para kt-poetic" data-copy-para="1" title="Bấm để sao chép đoạn Lời Chúa này">' + formatVerseHtml(blk.slice(5), true) + '</p>';
      } else {
        textHtml += '<p class="kt-para' + (isPoetic ? ' kt-poetic' : '') + '" data-copy-para="1" title="Bấm để sao chép đoạn Lời Chúa này">' + formatVerseHtml(blk, isPoetic) + '</p>';
      }
    }

    var prevLabel = prevCh ? (prevCh.l || ((isPsalm ? 'Tv ' : 'Chương ') + prevCh.n)) : 'Đầu sách';
    var nextLabel = nextCh ? (nextCh.l || ((isPsalm ? 'Tv ' : 'Chương ') + nextCh.n)) : 'Hết sách';
    var pagerHtml =
      '<div class="kt-pager">' +
        '<button type="button" class="kt-btn"' + (prevCh ? ' data-go-ch="' + esc(prevCh.n) + '"' : ' disabled') + '>‹ ' + esc(prevLabel) + '</button>' +
        '<button type="button" class="kt-btn" data-toggle-ch="1">☰ Mục lục ' + (isPsalm ? 'Thánh Vịnh' : 'chương') + '</button>' +
        '<button type="button" class="kt-btn primary"' + (nextCh ? ' data-go-ch="' + esc(nextCh.n) + '"' : ' disabled') + '>' + esc(nextLabel) + ' ›</button>' +
      '</div>';

    root.innerHTML =
      '<div class="kt-toolbar">' +
        '<button type="button" class="kt-btn" data-go-index="1">← Mục lục</button>' +
        '<select id="ktBookSelect" class="kt-select" aria-label="Chọn sách Kinh Thánh">' +
          '<optgroup label="Cựu Ước">' + cuOpts + '</optgroup>' +
          '<optgroup label="Tân Ước">' + tuOpts + '</optgroup>' +
        '</select>' +
        '<button type="button" class="kt-btn' + (state.showChDrawer ? ' primary' : '') + '" data-toggle-ch="1">☰ ' + esc(chapTitle) + '</button>' +
        '<div class="kt-tool-group">' +
          '<button type="button" class="kt-icon-btn" data-font="-1" title="Thu nhỏ chữ">A-</button>' +
          '<button type="button" class="kt-icon-btn" data-font="1" title="Phóng to chữ">A+</button>' +
          '<button type="button" class="kt-icon-btn' + (!state.prefs.hideVerses ? ' active' : '') + '" data-toggle-verses="1" title="Ẩn/hiện số câu">Số câu</button>' +
          '<button type="button" class="kt-icon-btn' + (state.showSearchDrawer ? ' active' : '') + '" data-toggle-search="1" title="Tìm trong sách này">🔍</button>' +
          '<button type="button" class="kt-icon-btn' + (marked ? ' active' : '') + '" data-toggle-mark="1" title="Đánh dấu chương này">' + (marked ? '🔖 Đã lưu' : '🔖') + '</button>' +
          '<button type="button" class="kt-icon-btn" data-copy-link="1" title="Sao chép liên kết chương này">🔗</button>' +
        '</div>' +
      '</div>' +
      modalHtml +
      '<div class="kt-sheet">' +
        '<div class="kt-sheet-head">' +
          '<h2 class="kt-sheet-book">' + esc(book.name) + '</h2>' +
          '<p class="kt-sheet-chap">' + esc(chapTitle) + ' · ' + esc(book.abbr) + ' ' + esc(ch.n) + '</p>' +
        '</div>' +
        '<div class="kt-content">' + textHtml + '</div>' +
        '<p class="kt-copy-hint">Mẹo: Bấm vào bất kỳ đoạn Lời Chúa nào để sao chép nhanh kèm trích dẫn.</p>' +
        pagerHtml +
      '</div>';
  }

  function render() {
    if (!state.index) return;
    if (state.view === 'read') renderRead();
    else renderIndex();
    if (toastEl && !root.contains(toastEl)) root.appendChild(toastEl);
  }

  function handleHash() {
    if (!state.index) return;
    var h = (location.hash || '').replace(/^#/, '').trim();
    if (!h) {
      if (state.view !== 'index') goIndex(false);
      return;
    }
    var parts = h.split('/');
    var bid = normVi(parts[0]).replace(/\s+/g, '');
    var ch = parts[1] ? parseInt(parts[1], 10) : 1;
    if (findBookMeta(bid)) {
      openBook(bid, ch, false);
    }
  }

  // Event delegation
  root.addEventListener('click', function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-close-modal')) {
      state.showChDrawer = false;
      state.showSearchDrawer = false;
      render();
      return;
    }
    var openBtn = t.closest('[data-open-book]');
    if (openBtn) {
      openBook(openBtn.getAttribute('data-open-book'), openBtn.getAttribute('data-open-ch'));
      return;
    }
    var testBtn = t.closest('[data-test]');
    if (testBtn) {
      state.testament = testBtn.getAttribute('data-test');
      render();
      return;
    }
    if (t.closest('[data-go-index]')) {
      goIndex(true);
      return;
    }
    var chBtn = t.closest('[data-go-ch]');
    if (chBtn) {
      openBook(state.bookId, parseInt(chBtn.getAttribute('data-go-ch'), 10));
      return;
    }
    if (t.closest('[data-toggle-ch]')) {
      state.showChDrawer = !state.showChDrawer;
      if (state.showChDrawer) state.showSearchDrawer = false;
      render();
      return;
    }
    if (t.closest('[data-toggle-search]')) {
      state.showSearchDrawer = !state.showSearchDrawer;
      if (state.showSearchDrawer) state.showChDrawer = false;
      render();
      var inp = document.getElementById('ktBookSearchInput');
      if (inp) inp.focus();
      return;
    }
    var fontBtn = t.closest('[data-font]');
    if (fontBtn) {
      var delta = parseInt(fontBtn.getAttribute('data-font'), 10) * 2;
      var nextSize = Math.min(28, Math.max(14, state.prefs.size + delta));
      if (nextSize === state.prefs.size) {
        showToast(delta < 0 ? 'Đã ở cỡ chữ nhỏ nhất (14px)' : 'Đã ở cỡ chữ lớn nhất (28px)');
      } else {
        state.prefs.size = nextSize;
        savePrefs();
        showToast('Cỡ chữ: ' + state.prefs.size + 'px');
      }
      return;
    }
    if (t.closest('[data-toggle-verses]')) {
      state.prefs.hideVerses = !state.prefs.hideVerses;
      savePrefs();
      render();
      return;
    }
    if (t.closest('[data-toggle-mark]')) {
      if (state.bookData) toggleBookmark(state.bookData, state.chapNum);
      return;
    }
    if (t.closest('[data-copy-link]')) {
      copyText(location.href).then(function (ok) {
        showToast(ok ? '✓ Đã sao chép liên kết chương này!' : 'Không sao chép được liên kết.');
      });
      return;
    }
    var para = t.closest('[data-copy-para]');
    if (para && state.bookData) {
      var sel = window.getSelection ? String(window.getSelection()) : '';
      if (sel.trim()) return;
      var txt = para.textContent.replace(/\s+/g, ' ').trim();
      var cite = ' (' + state.bookData.abbr + ' ' + state.chapNum + ')';
      copyText('“' + txt + '”' + cite).then(function (ok) {
        if (ok) showToast('✓ Đã chép đoạn Lời Chúa' + cite);
      });
    }
  });

  root.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'ktBookSelect') {
      openBook(e.target.value, 1);
    }
  });

  root.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'ktQuickInput') {
      state.query = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var inp = document.getElementById('ktQuickInput');
      if (inp) {
        inp.focus();
        try { inp.setSelectionRange(pos, pos); } catch (err) {}
      }
    } else if (e.target && e.target.id === 'ktBookSearchInput') {
      state.bookSearchQ = e.target.value;
      var box = document.getElementById('ktBookSearchResults');
      if (box && state.bookData) {
        box.innerHTML = buildBookSearchResultsHtml(state.bookData, state.bookSearchQ);
      }
    }
  });

  root.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'ktJumpForm') {
      e.preventDefault();
      var hit = parseQuickJump(state.query);
      if (hit) {
        openBook(hit.book.id, hit.chapter);
      } else {
        showToast('Hãy gõ tên sách hoặc trích dẫn, ví dụ: Ga 3, Mt 5, Tv 23');
      }
    }
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (state.showChDrawer || state.showSearchDrawer)) {
      state.showChDrawer = false;
      state.showSearchDrawer = false;
      render();
    }
  });

  window.addEventListener('hashchange', handleHash);

  // Boot
  loadStorage();
  root.innerHTML = '<div class="kt-loading">Đang tải Mục lục Kinh Thánh…</div>';
  fetch(DATA_BASE + 'index.json' + DATA_VER)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (data) {
      state.index = data;
      if (location.hash && location.hash.length > 1) handleHash();
      else render();
    })
    .catch(function () {
      root.innerHTML = '<div class="kt-loading">Không tải được dữ liệu Kinh Thánh. Vui lòng thử lại sau.</div>';
    });
})();
