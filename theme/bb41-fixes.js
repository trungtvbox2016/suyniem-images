/*! bb41-fixes.js - Blog's Suy Niem. Sua doan trich va tai som anh bia. */
(function () {
  'use strict';
  if (window.bb41FixesLoaded) return;
  window.bb41FixesLoaded = true;

  var SNIPPETS = [
    '.postEntry.snippet', '.itemEntry',
    '.relatedPosts .relatedSummary', '.relatedPosts .relatedEntry',
    '.relatedPosts .itemSummary', '.relatedPosts .summary',
    '.snls .snls-desc', '.snls .snls-excerpt', '.snls .snls-summary',
    '.snls .snls-cap p'
  ].join(',');
  var TITLES = '.postTitle,.itemTitle,.snls-title,.relatedTitle';
  var COVERS = '#Blog1 .postThumbnail img[data-src]';
  var processed = [];
  var feedCache = {};
  var loaded = false;
  var timer = null;

  function isLetter(ch) {
    return ch.toLowerCase() !== ch.toUpperCase() || /[\u00aa\u00ba]/.test(ch);
  }
  function isWord(ch) {
    return !!ch && (isLetter(ch) || /[0-9\u0300-\u036f]/.test(ch));
  }
  function foldChar(ch) {
    var s = ch;
    if (s.normalize) s = s.normalize('NFD');
    return s.replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u0111\u00f0]/g, 'd');
  }
  function normalize(str) {
    var chars = [], ends = [], space = false;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (/[\u0300-\u036f]/.test(ch)) {
        if (ends.length) ends[ends.length - 1] = i + 1;
        continue;
      }
      if (isWord(ch)) {
        if (space && chars.length) { chars.push(' '); ends.push(i); }
        space = false;
        var f = foldChar(ch);
        for (var j = 0; j < f.length; j++) { chars.push(f.charAt(j)); ends.push(i + 1); }
      } else {
        space = true;
      }
    }
    return { text: chars.join(''), ends: ends };
  }

  function textNodes(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, out = [];
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (p && /^(SCRIPT|STYLE)$/i.test(p.nodeName)) continue;
      out.push(n);
    }
    return out;
  }
  function getText(el) {
    return textNodes(el).map(function (n) { return n.nodeValue; }).join('');
  }
  function removeRange(el, start, end) {
    if (end <= start) return;
    var pos = 0, nodes = textNodes(el);
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].nodeValue, a = pos, b = pos + v.length;
      pos = b;
      if (b <= start || a >= end) continue;
      var x = Math.max(0, start - a), y = Math.min(v.length, end - a);
      nodes[i].nodeValue = v.slice(0, x) + v.slice(y);
    }
  }
  function leadingJunk(s) {
    var re = /^(?:[\s\u00a0\u200b\ufeff]+|\u00c2|-{1,3}(?=[\s\u00a0\u200b*\u00c2\u2013\u2014]|$)|\u2013(?=[\s\u00a0])|[\u2014]*\*{2,}|\u2014(?=\s))+/;
    var m = re.exec(s);
    return m ? m[0].length : 0;
  }
  function cleanJunk(el) {
    var n = leadingJunk(getText(el));
    if (n) removeRange(el, 0, n);
  }

  function findCard(el) {
    var p = el.parentElement;
    while (p && p !== document.body) {
      if (p.matches('article, .snls-slide, .relatedPosts .item, .item, li')) return p;
      if (p.matches('.postContent, .itemContent')) {
        if (p.querySelector(TITLES)) return p;
      }
      p = p.parentElement;
    }
    return null;
  }
  function titleInfo(el) {
    var card = findCard(el);
    if (!card) return { title: '', link: null };
    var t = card.querySelector(TITLES);
    if (!t) return { title: '', link: null };
    var link = t.matches('a[href]') ? t : t.querySelector('a[href]');
    if (!link && card.matches('a[href]')) link = card;
    return { title: t.textContent.replace(/\s+/g, ' ').trim(), link: link };
  }

  function stripTitle(el, title) {
    if (!title) return false;
    var s = getText(el);
    var nt = normalize(title).text;
    if (!nt) return false;
    var ns = normalize(s);
    if (ns.text.indexOf(nt) !== 0) return false;
    var end = ns.ends[nt.length - 1];
    if (!end) return false;
    if (isWord(s.charAt(end))) return false;
    // Khong cat khi tieu de phia truoc con co noi dung khac.
    var before = s.slice(0, end);
    if (leadingJunk(before) > 0 && /[\w]/.test(before.slice(0, leadingJunk(before)))) return false;
    var rest = s.slice(end);
    var sep = /^[\s\u00a0\u200b\ufeff:;,|.?!\u2013\u2014\u2022\u00b7*\/-]*/.exec(rest)[0];
    // Neu tieu de ket thuc bang dau ngoac, bo dau ngoac dong tuong ung.
    var close = title.charAt(title.length - 1);
    if ((close === ')' || close === ']' || close === '\u201d' || close === '"') && rest.charAt(0) === close) {
      sep = rest.charAt(0) + (/^[\s\u00a0:;,|.?!\u2013\u2014*-]*/.exec(rest.slice(1))[0]);
    }
    var after = rest.slice(sep.length);
    if (/^(?:\u2026|\.\.\.)\s*$/.test(after)) sep = rest;
    removeRange(el, 0, end + sep.length);
    return true;
  }

  function splitInfo(s) {
    // Chi noi o dau doan trich (cho phep mot trich dan Kinh Thanh trong ngoac dung truoc).
    var prefix = 0;
    var cite = /^\([^()\n]{1,45}[0-9][^()\n]{0,20}\)[\s\u00a0]+/.exec(s);
    if (cite) prefix = cite[0].length;
    var rest = s.slice(prefix);
    var m = /^([\s\S])([\s\u00a0\u200b]+)([\s\S])/.exec(rest);
    if (!m) return null;
    var first = m[1], next = m[3];
    if (!isLetter(first) || first !== first.toUpperCase() || first === first.toLowerCase()) return null;
    if (!isLetter(next) || next !== next.toLowerCase() || next === next.toUpperCase()) return null;
    return { start: prefix + 1, end: prefix + 1 + m[2].length };
  }

  function record(el) {
    for (var i = 0; i < processed.length; i++) {
      if (processed[i].el === el) return processed[i];
    }
    var r = { el: el, text: null, title: null, pending: false };
    processed.push(r);
    return r;
  }
  function hasContent(s) {
    return /[^\s\u00a0\u200b\ufeff\u2026.]/.test(s);
  }

  function getPost(path) {
    if (!feedCache[path]) {
      feedCache[path] = fetch('/feeds/posts/default?alt=json&path=' + encodeURIComponent(path), { credentials: 'same-origin' })
        .then(function (r) {
          if (!r.ok) throw new Error('feed');
          return r.json();
        })
        .then(function (d) {
          var es = d && d.feed && d.feed.entry;
          return es && es.length ? es[0] : null;
        })
        .catch(function () { return null; });
    }
    return feedCache[path];
  }

  function extractFeed(entry) {
    var html = entry.content ? entry.content.$t : (entry.summary ? entry.summary.$t : '');
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var bad = doc.body.querySelectorAll('script,style,noscript,iframe,img,svg,audio,video');
    for (var i = 0; i < bad.length; i++) bad[i].parentNode.removeChild(bad[i]);
    var blocks = doc.body.querySelectorAll('p,div,br,blockquote,h1,h2,h3,h4,h5,h6,li,ul,ol,tr');
    for (var j = 0; j < blocks.length; j++) {
      blocks[j].appendChild(doc.createTextNode(' '));
    }
    var box = document.createElement('p');
    box.textContent = doc.body.textContent.replace(/[\s\u00a0\u200b]+/g, ' ').trim();
    return box;
  }

  function fillEmpty(el, rec, info, original) {
    if (rec.pending || !window.fetch || !window.Promise || !window.DOMParser || !info.link) return;
    var u;
    try { u = new URL(info.link.href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin || !/\.html$/.test(u.pathname)) return;
    rec.pending = true;
    getPost(u.pathname).then(function (entry) {
      rec.pending = false;
      if (!document.documentElement.contains(el)) return;
      if (getText(el) !== rec.text) return;
      if (!entry) {
        if (original && !hasContent(getText(el))) {
          el.textContent = original;
          rec.text = getText(el);
        }
        return;
      }
      var box = extractFeed(entry);
      cleanJunk(box);
      stripTitle(box, info.title);
      cleanJunk(box);
      var sp = splitInfo(getText(box));
      if (sp) removeRange(box, sp.start, sp.end);
      var txt = getText(box).trim();
      var isCompact = el.matches('#PopularPosts000 .itemEntry, #PopularPosts00 .itemEntry');
      var maxLen = isCompact ? 90 : 160;
      var minCut = isCompact ? 50 : 100;
      if (txt.length > maxLen) {
        txt = txt.slice(0, maxLen);
        var cut = txt.lastIndexOf(' ');
        if (cut > minCut) txt = txt.slice(0, cut);
        txt = txt.replace(/[\s,;:.]+$/, '') + '\u2026';
      }
      if (txt || original) el.textContent = txt || original;
      rec.text = getText(el);
      rec.title = info.title;
    });
  }

  function cleanSnippet(el) {
    if (el.closest('.postBody,#postBody,.postComment,#comments,article.post .postEntry:not(.snippet)')) return;
    var info = titleInfo(el);
    var rec = record(el);
    var current = getText(el);
    if (rec.text === current && rec.title === info.title) return;
    var original = current;
    cleanJunk(el);
    var beforeTitle = getText(el);
    var stripped = stripTitle(el, info.title);
    cleanJunk(el);
    var sp = splitInfo(getText(el));
    if (sp) removeRange(el, sp.start, sp.end);
    rec.text = getText(el);
    rec.title = info.title;
    if (!hasContent(rec.text) && el.matches('#Blog1 p.postEntry.snippet, #PopularPosts000 .itemEntry, #PopularPosts00 .itemEntry')) {
      if (stripped || !hasContent(original)) {
        fillEmpty(el, rec, info, stripped ? beforeTitle : '');
      }
    }
  }

  function loadCover(img) {
    if (img.closest('.postBody,#postBody')) return;
    var src = (img.getAttribute('data-src') || '').trim();
    if (!src || !/^(https?:)?\/\//i.test(src) && src.charAt(0) !== '/') return;
    if (img.getAttribute('src') === src || img.src === src) return;
    // Anh da duoc lazysizes tai thi khong can ghi lai.
    if (img.classList.contains('lazyloaded') && img.currentSrc && img.currentSrc.indexOf('data:') !== 0) return;
    img.addEventListener('load', function onload() {
      img.removeEventListener('error', onerror);
      img.classList.remove('lazy', 'lazyloading', 'lazyerror');
      img.classList.add('lazyloaded');
    }, { once: true });
    function onerror() {
      img.classList.remove('lazy', 'lazyloading');
      img.classList.add('lazyerror');
    }
    img.addEventListener('error', onerror, { once: true });
    if (img.getAttribute('data-srcset') && !img.getAttribute('srcset')) {
      if (img.getAttribute('data-sizes')) img.setAttribute('sizes', img.getAttribute('data-sizes'));
      img.setAttribute('srcset', img.getAttribute('data-srcset'));
    }
    // Tai ngay sau khi trang da mo de anh bia phia duoi khong bi trang.
    img.setAttribute('loading', 'eager');
    img.setAttribute('decoding', 'async');
    img.setAttribute('src', src);
  }

  function cfg() {
    if (window.lazySizes && window.lazySizes.cfg) {
      var c = window.lazySizes.cfg;
      if (!c.expand || c.expand < 1200) c.expand = 1200;
      c.loadMode = 1;
    }
  }

  var LABEL_MAP = {
    'suy-niem-loi-chua': 'Suy Niệm Lời Chúa',
    'bai-viet': 'Bài Viết',
    'phim-cong-giao': 'Phim Công Giáo',
    'hoat-hinh': 'Hoạt Hình'
  };

  function polishUi() {
    var i, j, k;
    var tags = document.querySelectorAll('a[rel="tag"][data-text]');
    for (i = 0; i < tags.length; i++) {
      var raw = (tags[i].getAttribute('data-text') || '').trim();
      var pretty = LABEL_MAP[raw.toLowerCase()];
      if (pretty && raw !== pretty) {
        tags[i].setAttribute('data-text', pretty);
        tags[i].setAttribute('aria-label', pretty);
      }
    }
    var titles = document.querySelectorAll('.labelName .labelTitle');
    for (i = 0; i < titles.length; i++) {
      var t = (titles[i].textContent || '').trim();
      var p = LABEL_MAP[t.toLowerCase()];
      if (p && t !== p) {
        titles[i].textContent = p;
        var link = titles[i].closest('a');
        if (link) link.setAttribute('aria-label', p);
      }
    }
    var lists = document.querySelectorAll('#Profile00 .profileMedia, footer .aboutLinks');
    for (i = 0; i < lists.length; i++) {
      var items = lists[i].querySelectorAll('li');
      var shown = 0;
      for (j = 0; j < items.length; j++) {
        var a = items[j].querySelector('a');
        var href = a ? (a.getAttribute('href') || '').trim() : '';
        if (!href || href === '#') {
          items[j].style.display = 'none';
        } else {
          shown++;
        }
      }
      if (shown === 0) lists[i].style.display = 'none';
    }
    var credit = document.querySelector('footer .creditInner p');
    if (credit) {
      var nodes = textNodes(credit);
      for (k = 0; k < nodes.length; k++) {
        if (/All rights reserved\.?/i.test(nodes[k].nodeValue)) {
          nodes[k].nodeValue = nodes[k].nodeValue.replace(/All rights reserved\.?/i, 'Bảo lưu mọi quyền.');
        }
      }
    }
    var leaked = document.querySelectorAll('#Blog1 article, #PopularPosts00 article, #PopularPosts00 .itemPopular');
    for (i = 0; i < leaked.length; i++) {
      if (leaked[i].closest('i, em')) leaked[i].style.fontStyle = 'normal';
    }
  }

  function run() {
    var i;
    polishUi();
    processed = processed.filter(function (r) { return document.documentElement.contains(r.el); });
    var els = document.querySelectorAll(SNIPPETS);
    for (i = 0; i < els.length; i++) {
      try { cleanSnippet(els[i]); } catch (e) {
        if (window.console && console.warn) console.warn('bb41 snippet', e);
      }
    }
    if (loaded) {
      cfg();
      var imgs = document.querySelectorAll(COVERS);
      for (i = 0; i < imgs.length; i++) loadCover(imgs[i]);
    }
  }

  function relevant(muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i], t = m.target;
      var e = t.nodeType === 1 ? t : t.parentElement;
      if (!e) continue;
      if (e.closest(SNIPPETS) || e.closest(TITLES)) return true;
      if (m.type === 'childList') {
        for (var j = 0; j < m.addedNodes.length; j++) {
          var n = m.addedNodes[j];
          if (n.nodeType !== 1) continue;
          if (n.matches(SNIPPETS + ',' + COVERS) || n.querySelector(SNIPPETS + ',' + COVERS)) return true;
        }
      }
    }
    return false;
  }

  function copyTextSafe(text, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { cb(true); }, function () {
        fallbackCopy(text, cb);
      });
    } else {
      fallbackCopy(text, cb);
    }
  }
  function fallbackCopy(text, cb) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      cb(!!ok);
    } catch (e) { cb(false); }
  }

  function initPostShareTools() {
    var bars = document.querySelectorAll('.postShare .shareContent');
    if (!bars.length) return;
    var url = location.href.split('#')[0];
    var title = (document.querySelector('h1.postTitle, .postTitle') || document.querySelector('title')).textContent.trim();
    for (var i = 0; i < bars.length; i++) {
      var bar = bars[i];
      if (bar.querySelector('.bb41-zalo')) continue;
      var toast = document.createElement('span');
      toast.className = 'bb41-share-toast';
      var showMsg = (function (tEl) {
        var tid = null;
        return function (msg) {
          tEl.textContent = msg;
          tEl.classList.add('show');
          clearTimeout(tid);
          tid = setTimeout(function () { tEl.classList.remove('show'); }, 2600);
        };
      })(toast);

      var zaloWrap = document.createElement('div');
      zaloWrap.className = 'shareIcon bb41-zalo';
      var zaloA = document.createElement('a');
      zaloA.href = '#';
      zaloA.setAttribute('role', 'button');
      zaloA.setAttribute('aria-label', 'Chia sẻ qua Zalo');
      zaloA.title = 'Chia sẻ qua Zalo';
      zaloA.textContent = 'Zalo';
      zaloA.addEventListener('click', function (e) {
        e.preventDefault();
        if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
          navigator.share({ title: title, text: title, url: url }).catch(function () {});
          return;
        }
        copyTextSafe(title + '\n' + url, function (ok) {
          showMsg(ok ? 'Đã chép link — dán vào Zalo để gửi!' : 'Mở Zalo để chia sẻ!');
          window.open('https://chat.zalo.me/', '_blank', 'noopener');
        });
      });
      zaloWrap.appendChild(zaloA);

      var copyWrap = document.createElement('div');
      copyWrap.className = 'shareIcon bb41-copy';
      var copyA = document.createElement('a');
      copyA.href = '#';
      copyA.setAttribute('role', 'button');
      copyA.setAttribute('aria-label', 'Sao chép liên kết bài viết');
      copyA.title = 'Sao chép link bài viết';
      copyA.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
      copyA.addEventListener('click', function (e) {
        e.preventDefault();
        copyTextSafe(url, function (ok) {
          showMsg(ok ? '✓ Đã sao chép link!' : 'Không sao chép được link.');
        });
      });
      copyWrap.appendChild(copyA);

      var fb = bar.querySelector('.shareIcon.facebook');
      if (fb && fb.nextSibling) {
        bar.insertBefore(copyWrap, fb.nextSibling);
        bar.insertBefore(zaloWrap, copyWrap);
      } else {
        bar.appendChild(zaloWrap);
        bar.appendChild(copyWrap);
      }
      bar.appendChild(toast);
    }
  }

  function loadScriptsSeq(urls, idx, done) {
    if (idx >= urls.length) { done(); return; }
    var s = document.createElement('script');
    s.src = urls[idx];
    s.async = false;
    s.onload = function () { loadScriptsSeq(urls, idx + 1, done); };
    s.onerror = function () {};
    document.head.appendChild(s);
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function initLiturgyWidget() {
    if (document.getElementById('bb41LiturgyToday')) return;
    if (/\/p\/lich-cong-giao\.html/i.test(location.pathname)) return;
    var side = document.getElementById('side-widget');
    if (!side) return;

    var base = 'https://trungtvbox2016.github.io/suyniem-images/lich/';
    var render = function () {
      if (typeof window.SNLich === 'undefined') return;
      var now = new Date(Date.now() + 7 * 3600000);
      var y = now.getUTCFullYear(), m = now.getUTCMonth() + 1, d = now.getUTCDate();
      var info = window.SNLich.day(y, m, d);
      if (!info) return;

      var colorMap = { w: '#f7f3e8', r: '#b3261e', v: '#6a3d8f', g: '#2f7d4f', p: '#e7a1b4', k: '#222222' };
      var dotColor = colorMap[info.color] || '#f7f3e8';
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var solarStr = (info.thu ? info.thu + ', ' : '') + pad(d) + '/' + pad(m) + '/' + y;
      var lunarStr = info.lunar ? (info.lunar.day + '/' + info.lunar.month + (info.lunar.leap ? ' nhuận' : '') + ' ÂL') : '';
      var commemHtml = (info.commem && info.commem.length)
        ? '<p class="bb41-liturgy-commem">' + escHtml(info.commem[0]) + '</p>'
        : '';

      var rd = info.readings || {};
      var rdLines = [];
      if (rd.r1) rdLines.push('<div><strong>Bài đọc 1:</strong> ' + escHtml(rd.r1) + '</div>');
      if (rd.ps) rdLines.push('<div><strong>Đáp ca:</strong> ' + escHtml(rd.ps) + '</div>');
      if (rd.r2) rdLines.push('<div><strong>Bài đọc 2:</strong> ' + escHtml(rd.r2) + '</div>');
      if (rd.g) rdLines.push('<div><strong>Tin Mừng:</strong> ' + escHtml(rd.g) + '</div>');
      var rdHtml = rdLines.length ? '<div class="bb41-liturgy-readings">' + rdLines.join('') + '</div>' : '';

      var box = document.createElement('div');
      box.className = 'widget bb41-liturgy-widget';
      box.id = 'bb41LiturgyToday';
      box.innerHTML =
        '<h3 class="title">Phụng Vụ Hôm Nay</h3>' +
        '<div class="bb41-liturgy-card">' +
          '<div class="bb41-liturgy-date"><span>' + escHtml(solarStr) + '</span><span>' + escHtml(lunarStr) + '</span></div>' +
          '<div class="bb41-liturgy-season"><span class="bb41-liturgy-dot" style="background:' + dotColor + '"></span>' +
            escHtml(info.season || 'Phụng vụ') + (info.colorName ? ' · Áo ' + escHtml(info.colorName) : '') +
          '</div>' +
          '<p class="bb41-liturgy-title">' + escHtml(info.title || '') + '</p>' +
          commemHtml +
          rdHtml +
          '<div class="bb41-liturgy-actions">' +
            '<a class="bb41-liturgy-btn primary" href="/p/lich-cong-giao.html">📅 Xem Lịch</a>' +
            '<a class="bb41-liturgy-btn secondary" href="/p/gio-le.html">⛪ Giờ Lễ</a>' +
          '</div>' +
        '</div>';

      var prof = document.getElementById('Profile00');
      if (prof && prof.parentNode === side) side.insertBefore(box, prof);
      else side.insertBefore(box, side.firstChild);
    };

    if (typeof window.SNLich !== 'undefined') {
      render();
    } else {
      loadScriptsSeq([
        base + 'src/lunar.js',
        base + 'src/sanctorale.js',
        base + 'data/lectionary.js',
        base + 'src/engine.js'
      ], 0, render);
    }
  }

  function init() {
    run();
    if (window.MutationObserver) {
      var ob = new MutationObserver(function (muts) {
        if (!relevant(muts) || timer) return;
        timer = setTimeout(function () {
          timer = null;
          run();
        }, 30);
      });
      ob.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    function onLoad() {
      loaded = true;
      run();
      initPostShareTools();
      initLiturgyWidget();
    }
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
