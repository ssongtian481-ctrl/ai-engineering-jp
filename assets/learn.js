/* 学習機能（日本語版の独自追加）
 * 進捗保存・検索の強化・Pythonのブラウザ実行・用語辞書の関連レッスンと復習カード・
 * クイズの成績管理・目的別の学習パス。
 * サーバーは使わず、記録はこのブラウザの localStorage にだけ保存する。
 * app.js から自動で読み込まれる。データは tools/build_learn_data.py で作る。
 */
(function () {
  'use strict';
  if (window.__learnLoaded) return;
  window.__learnLoaded = true;

  var BASE = document.body.getAttribute('data-base') || '';
  var IDX = window.SEARCH_INDEX || [];
  var PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
  var DAY = 86400000;

  // ---------------------------------------------------------------- 保存
  var KEY = { done: 'aiejp.done', last: 'aiejp.last', quiz: 'aiejp.quiz', cards: 'aiejp.cards', purpose: 'aiejp.purpose' };
  function load(k, def) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function save(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  var S = {
    done: function () { return load(KEY.done, {}); },
    quiz: function () { return load(KEY.quiz, {}); },
    cards: function () { return load(KEY.cards, {}); }
  };
  function today() { return Math.floor(Date.now() / DAY); }

  // ---------------------------------------------------------------- 共通
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  var LIDX = {};
  IDX.forEach(function (e, i) { LIDX[e.u] = i; });
  // phases/NN-…/ が本編のフェーズ、start/ と bridge/ は日本語版オリジナルのコース（超入門・つなぎコース）
  function phaseOf(u) { var m = /^(?:phases\/([^/]+)|(start|bridge))\//.exec(u); return m ? (m[1] || m[2]) : ''; }
  var PHASES = {};
  IDX.forEach(function (e) {
    var p = phaseOf(e.u);
    if (!PHASES[p]) PHASES[p] = { name: e.p, lessons: [] };
    PHASES[p].lessons.push(e.u);
  });
  // このページのサイト内パス（例: phases/10-…/03-…/index.html）
  var PAGE = (function () {
    var p = decodeURIComponent(location.pathname);
    if (/\/$/.test(p)) p += 'index.html';
    var depth = (BASE.match(/\.\.\//g) || []).length;
    var parts = p.split('/').filter(Boolean);
    return parts.slice(parts.length - depth - 1).join('/');
  })();
  var LESSON = LIDX.hasOwnProperty(PAGE) ? IDX[LIDX[PAGE]] : null;

  var scripts = {};
  function loadScript(src) {
    if (!scripts[src]) {
      scripts[src] = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = src; s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    return scripts[src];
  }
  function loadTerms() { return loadScript(BASE + 'assets/learn/terms.js').then(function () { return window.LEARN_TERMS || []; }); }
  function loadSearchData() { return loadScript(BASE + 'assets/learn/search-data.js'); }

  function doneCount(list, done) {
    var n = 0;
    list.forEach(function (u) { if (done[u]) n++; });
    return n;
  }
  function bar(n, total) {
    var pct = total ? Math.round(n * 100 / total) : 0;
    return '<div class="lp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + n + '"><span style="width:' + pct + '%"></span></div>';
  }

  // ---------------------------------------------------------------- 文字の正規化（検索用）
  function norm(s) {
    s = String(s || '').normalize('NFKC').toLowerCase();
    s = s.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
    return s.replace(/[\s・･\-‐–—_\/\\、。,.:：;；()（）\[\]［］「」『』【】!！?？"'`〜~|+]/g, '');
  }
  function bigrams(s) {
    var out = {};
    for (var i = 0; i < s.length - 1; i++) out[s.substr(i, 2)] = 1;
    return out;
  }
  function dice(a, b) {
    var A = bigrams(a), B = bigrams(b), n = 0, na = 0, nb = 0, k;
    for (k in A) { na++; if (B[k]) n++; }
    for (k in B) nb++;
    return na + nb ? 2 * n / (na + nb) : 0;
  }
  // 長い文字列の中で、質問と同じくらいの長さの部分と一番似ている度合い（表記ゆれ・打ち間違い用）
  function fuzzyIn(q, s) {
    if (!s) return 0;
    if (s.length <= q.length + 1) return dice(q, s);
    var best = 0;
    for (var len = Math.max(2, q.length - 1); len <= q.length + 1; len++) {
      for (var i = 0; i + len <= s.length; i++) {
        var d = dice(q, s.substr(i, len));
        if (d > best) best = d;
      }
    }
    return best;
  }

  // ================================================================ 1. 進捗保存
  function markDone(u, on) {
    var d = S.done();
    if (on) d[u] = Date.now(); else delete d[u];
    save(KEY.done, d);
    updatePurposeNext();
    refreshNav();
  }
  function recordVisit() {
    if (!LESSON) return;
    save(KEY.last, { u: LESSON.u, t: Date.now() });
  }
  function lessonControls() {
    if (!LESSON) return;
    var done = S.done();
    var head = document.querySelector('.lesson-header');
    var btn = el('button', 'lp-done-btn');
    btn.type = 'button';
    function paint() {
      var on = !!S.done()[LESSON.u];
      btn.classList.toggle('on', on);
      btn.innerHTML = on ? '✓ 完了済み' : '○ 完了にする';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (endBtn) {
        endBtn.classList.toggle('on', on);
        endBtn.innerHTML = on ? '✓ このレッスンは完了済み（取り消す）' : '✓ このレッスンを完了にする';
      }
    }
    btn.addEventListener('click', function () { markDone(LESSON.u, !S.done()[LESSON.u]); paint(); });
    var endBtn = null;
    if (head) {
      var meta = head.querySelector('.lesson-meta') || head;
      meta.appendChild(btn);
    }
    var pager = document.querySelector('.pager');
    if (pager) {
      var box = el('div', 'lp-end');
      endBtn = el('button', 'lp-end-btn');
      endBtn.type = 'button';
      endBtn.addEventListener('click', function () {
        var on = !S.done()[LESSON.u];
        markDone(LESSON.u, on);
        paint();
        if (on) {
          var next = pager.querySelector('.pg-next');
          if (next) { hint.innerHTML = '記録しました。<a href="' + esc(next.getAttribute('href')) + '">次のレッスンへ →</a>'; }
          else { hint.textContent = '記録しました。'; }
        } else { hint.textContent = ''; }
      });
      var hint = el('span', 'lp-end-hint');
      box.appendChild(endBtn); box.appendChild(hint);
      pager.parentNode.insertBefore(box, pager);
    }
    paint();
  }
  function refreshNav() {
    var done = S.done();
    document.querySelectorAll('.nav-lessons a').forEach(function (a) {
      var u = hrefToPage(a.getAttribute('href'));
      a.classList.toggle('lp-is-done', !!done[u]);
    });
    document.querySelectorAll('.sidebar a.nav-item').forEach(function (a) {
      var m = /(?:phases\/([^/]+)|(start|bridge))\/index\.html$/.exec(a.getAttribute('href') || '');
      var k = m ? (m[1] || m[2]) : '';
      if (!k || !PHASES[k]) return;
      var list = PHASES[k].lessons, n = doneCount(list, done);
      var c = a.querySelector('.nav-count');
      if (!c) return;
      if (!c.hasAttribute('data-orig')) c.setAttribute('data-orig', c.textContent);
      c.textContent = n ? n + '/' + list.length : c.getAttribute('data-orig');
      c.classList.toggle('lp-count-on', n > 0);
    });
    var my = document.getElementById('lpNavMy');
    if (my) {
      var total = Object.keys(done).filter(function (u) { return LIDX.hasOwnProperty(u); }).length;
      my.querySelector('.nav-count').textContent = total ? total + '/' + IDX.length : '';
    }
  }
  function hrefToPage(href) {
    if (!href) return '';
    var a = document.createElement('a');
    a.href = href;
    var p = decodeURIComponent(a.pathname);
    if (/\/$/.test(p)) p += 'index.html';
    var m = /((?:phases|start|bridge)\/.*)$/.exec(p);
    return m ? m[1] : p;
  }
  function addNavMy() {
    var sp = document.querySelector('.sidebar .nav-special');
    if (!sp || document.getElementById('lpNavMy')) return;
    var a = el('a', 'nav-item', '<span class="nav-num">✓</span><span class="nav-title">学習の記録・復習</span><span class="nav-count"></span>');
    a.id = 'lpNavMy';
    a.href = BASE + 'my/index.html';
    if (PAGE === 'my/index.html') a.classList.add('active');
    sp.appendChild(a);
  }
  // 日本語版オリジナルのコース（超入門・つなぎコース）への入口をサイドバーのいちばん上に足す（コースのページには最初から入っている）
  function addNavCourse(key, mark, after) {
    var sp = document.querySelector('.sidebar .nav-special');
    if (!sp || !PHASES[key] || sp.querySelector('a.nav-item[href$="' + key + '/index.html"]')) return;
    var a = el('a', 'nav-item', '<span class="nav-num"></span><span class="nav-title"></span><span class="nav-count"></span>');
    a.href = BASE + key + '/index.html';
    a.querySelector('.nav-num').textContent = mark;
    a.querySelector('.nav-title').textContent = PHASES[key].name;
    a.querySelector('.nav-count').textContent = PHASES[key].lessons.length;
    var ref = after ? sp.querySelector('a.nav-item[href$="' + after + '/index.html"]') : null;
    if (ref) {
      var nx = ref.nextElementSibling;
      while (nx && nx.classList.contains('nav-lessons')) nx = nx.nextElementSibling;
      sp.insertBefore(a, nx);
    } else {
      sp.insertBefore(a, sp.firstChild);
    }
  }
  function addNavStart() {
    addNavCourse('start', '★', '');
    addNavCourse('bridge', '→', 'start');
  }
  function phasePage() {
    var m = /^(?:phases\/([^/]+)|(start|bridge))\/index\.html$/.exec(PAGE);
    var k = m ? (m[1] || m[2]) : '';
    if (!k || !PHASES[k]) return;
    var done = S.done(), list = PHASES[k].lessons;
    document.querySelectorAll('.lesson-row').forEach(function (a) {
      var u = hrefToPage(a.getAttribute('href'));
      if (done[u]) {
        a.classList.add('lp-is-done');
        var b = a.querySelector('.lr-badges');
        if (b) b.insertAdjacentHTML('afterbegin', '<span class="lr-badge lp-badge-done">✓ 完了</span>');
      }
    });
    var n = doneCount(list, done), hero = document.querySelector('.phase-hero');
    if (hero && n) {
      hero.insertAdjacentHTML('beforeend', '<div class="lp-phase-progress">' + bar(n, list.length) + '<span>' + n + ' / ' + list.length + ' レッスン完了</span></div>');
    }
  }
  function homePage() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var last = load(KEY.last, null), done = S.done();
    var total = Object.keys(done).filter(function (u) { return LIDX.hasOwnProperty(u); }).length;
    var purpose = load(KEY.purpose, null);
    if (!last && !total && !purpose) return;
    var html = '<div class="lp-resume-in">';
    if (last && LIDX.hasOwnProperty(last.u)) {
      var e = IDX[LIDX[last.u]];
      html += '<div class="lp-resume-main"><div class="lp-k">前回の続き</div><div class="lp-resume-title">' + esc(e.t) + '</div><div class="lp-resume-sub">' + esc(e.p) + '</div>' +
        '<a class="btn btn-primary" href="' + BASE + esc(e.u) + '">続きから再開</a></div>';
    }
    html += '<div class="lp-resume-side"><div class="lp-k">全体の進捗</div><div class="lp-resume-num">' + total + '<small> / ' + IDX.length + ' レッスン</small></div>' + bar(total, IDX.length);
    if (purpose && purpose.next && LIDX.hasOwnProperty(purpose.next)) {
      var nx = IDX[LIDX[purpose.next]];
      html += '<div class="lp-resume-path">目的「' + esc(purpose.name) + '」の次: <a href="' + BASE + esc(nx.u) + '">' + esc(nx.t) + '</a></div>';
    }
    html += '<a class="lp-link" href="' + BASE + 'my/index.html">学習の記録・復習を見る →</a></div></div>';
    var box = el('section', 'lp-resume', html);
    hero.parentNode.insertBefore(box, hero.nextSibling);
  }

  // ================================================================ 5. クイズの成績管理
  function quizSnapshot(q) {
    return {
      s: (q.querySelector('.quiz-stage') || {}).textContent || '',
      q: (q.querySelector('.quiz-question') || {}).innerHTML || '',
      o: Array.prototype.map.call(q.querySelectorAll('.quiz-opt'), function (b) { return b.innerHTML; }),
      c: parseInt(q.getAttribute('data-correct'), 10),
      e: (q.querySelector('.quiz-exp') || {}).innerHTML || ''
    };
  }
  function recordAnswer(u, i, ok, snap) {
    var all = S.quiz();
    var L = all[u] || (all[u] = {});
    var r = L[i] || { w: 0 };
    r.r = ok ? 1 : 0;
    r.t = Date.now();
    if (!ok) { r.w = (r.w || 0) + 1; r.d = snap; } else { delete r.d; }
    L[i] = r;
    save(KEY.quiz, all);
  }
  function lessonQuiz() {
    if (!LESSON) return;
    var sec = document.querySelector('section.quiz');
    if (!sec) return;
    var qs = sec.querySelectorAll('.quiz-q');
    var bar1 = el('div', 'lp-quiz-bar');
    var sub = sec.querySelector('.quiz-sub');
    (sub || sec.querySelector('h2')).insertAdjacentElement('afterend', bar1);
    var onlyWrong = false;
    function paint() {
      var L = S.quiz()[LESSON.u] || {};
      var answered = 0, right = 0, wrong = 0;
      qs.forEach(function (q, i) {
        var r = L[i];
        var tag = q.querySelector('.lp-q-tag');
        if (!tag) { tag = el('span', 'lp-q-tag'); var st = q.querySelector('.quiz-stage'); if (st) st.insertAdjacentElement('afterend', tag); else q.insertBefore(tag, q.firstChild); }
        if (r) { answered++; if (r.r) right++; else wrong++; }
        tag.className = 'lp-q-tag' + (r ? (r.r ? ' ok' : ' ng') : '');
        tag.textContent = r ? (r.r ? '前回 ○' : '前回 ×') : '';
        q.style.display = onlyWrong && !(r && !r.r) ? 'none' : '';
      });
      if (!answered) { bar1.innerHTML = '<span class="lp-quiz-note">解いた結果はこのブラウザに記録され、間違えた問題だけを後で解き直せます。</span>'; return; }
      bar1.innerHTML = '<span class="lp-quiz-score">前回の結果: <b>' + right + '</b> / ' + qs.length + ' 問正解' + (answered < qs.length ? '（未回答 ' + (qs.length - answered) + '）' : '') + '</span>' +
        (wrong ? '<button type="button" class="lp-chip-btn" data-act="wrong">' + (onlyWrong ? 'すべての問題を表示' : '間違えた ' + wrong + ' 問だけ表示') + '</button>' : '') +
        '<button type="button" class="lp-chip-btn" data-act="reset">記録を消してやり直す</button>';
    }
    bar1.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.getAttribute('data-act') === 'wrong') { onlyWrong = !onlyWrong; }
      if (b.getAttribute('data-act') === 'reset') {
        var all = S.quiz(); delete all[LESSON.u]; save(KEY.quiz, all); onlyWrong = false;
        sec.querySelectorAll('.quiz-opt').forEach(function (o) { o.classList.remove('correct', 'wrong'); });
        sec.querySelectorAll('.quiz-exp').forEach(function (x) { x.classList.remove('show'); });
      }
      paint();
    });
    qs.forEach(function (q, i) {
      var correct = parseInt(q.getAttribute('data-correct'), 10);
      q.querySelectorAll('.quiz-opt').forEach(function (opt, j) {
        opt.addEventListener('click', function () {
          recordAnswer(LESSON.u, i, j === correct, j === correct ? null : quizSnapshot(q));
          paint();
        });
      });
    });
    paint();
  }

  // ================================================================ 2. 検索の強化
  var SX = null; // 検索用に前処理したデータ
  function buildSearch() {
    var heads = window.LEARN_SEARCH || [];
    var terms = window.LEARN_TERMS || [];
    var lessons = IDX.map(function (e, i) {
      return { e: e, i: i, t: norm(e.t), en: norm(e.en), p: norm(e.p), h: norm(heads[i] || '') };
    });
    var tlist = terms.map(function (r) {
      return { term: r[0], def: r[1], rel: r[3], keys: [norm(r[0])].concat(r[2].map(norm)) };
    });
    SX = { lessons: lessons, terms: tlist, full: !!(window.LEARN_SEARCH && window.LEARN_TERMS) };
  }
  function ensureSearchData(rerender) {
    if (SX && SX.full) return;
    if (!SX) buildSearch();
    Promise.all([loadSearchData(), loadTerms()]).then(function () {
      buildSearch();
      if (rerender) rerender();
    }).catch(function () {});
  }
  function searchAll(q) {
    var toks = q.split(/[\s\u3000]+/).map(norm).filter(Boolean);
    if (!toks.length) return null;
    var whole = norm(q);
    var termHits = [], boost = {}, alt = {};
    SX.terms.forEach(function (t) {
      var best = 0;
      toks.forEach(function (k) {
        t.keys.forEach(function (key) {
          if (!key) return;
          var s = key === k ? 100 : key.indexOf(k) === 0 ? 60 : (k.length >= 2 && key.indexOf(k) >= 0) ? 30 : 0;
          if (s === 100) alt[k] = (alt[k] || []).concat(t.keys.filter(function (x) { return x && x !== k && x.length >= 2; }));
          if (s > best) best = s;
        });
      });
      if (best) {
        termHits.push({ t: t, s: best - t.term.length * 0.1 });
        if (best >= 60) t.rel.forEach(function (li, rank) { boost[li] = Math.max(boost[li] || 0, (best === 100 ? 60 : 20) - rank * 5); });
      }
    });
    termHits.sort(function (a, b) { return b.s - a.s; });
    var res = [];
    SX.lessons.forEach(function (L) {
      var score = 0, all = true;
      toks.forEach(function (k0) {
        var s = 0;
        // 用語の別名（例: とらんすふぉーまー → transformer）でも題名を探す
        [k0].concat(alt[k0] || []).forEach(function (k, ai) {
          var v = 0;
          if (L.t === k) v = 100;
          else if (L.t.indexOf(k) === 0) v = 70;
          else if (L.t.indexOf(k) >= 0) v = 50;
          else if (L.en.indexOf(k) >= 0) v = 40;
          else if (L.h.indexOf(k) >= 0) v = 18;
          else if (L.p.indexOf(k) >= 0) v = 12;
          if (v >= 50) v += Math.round(20 * k.length / Math.max(k.length, L.t.length)); // 題名の大半を占めるほど上に
          if (ai) v -= 5;
          if (v > s) s = v;
        });
        if (!s) all = false;
        score += s;
      });
      if (all && toks.length > 1 && L.t.indexOf(whole) >= 0) score += 40;
      if (!all) score = 0;
      if (boost[L.i]) score += boost[L.i];
      if (score) res.push({ L: L, s: score });
    });
    res.sort(function (a, b) { return b.s - a.s || a.L.i - b.L.i; });
    var fuzzy = false;
    if (!res.length && whole.length >= 3) {
      // 用語の表記ゆれ（例: トランスフォマー → トランスフォーマー）
      if (!termHits.length) {
        SX.terms.forEach(function (t) {
          var d = 0;
          t.keys.forEach(function (key) { if (key) d = Math.max(d, dice(whole, key)); });
          if (d >= 0.6) termHits.push({ t: t, s: d });
        });
        termHits.sort(function (a, b) { return b.s - a.s; });
      }
      var fb = {};
      termHits.slice(0, 3).forEach(function (h) { h.t.rel.forEach(function (li, rank) { fb[li] = Math.max(fb[li] || 0, 0.3 - rank * 0.02); }); });
      SX.lessons.forEach(function (L) {
        var d = Math.max(fuzzyIn(whole, L.t), fuzzyIn(whole, L.en));
        if (d < 0.5) d = 0;
        d += fb[L.i] || 0;
        if (d >= 0.5) res.push({ L: L, s: d });
      });
      res.sort(function (a, b) { return b.s - a.s; });
      fuzzy = res.length > 0 || termHits.length > 0;
    }
    return { lessons: res.slice(0, 12), terms: termHits.slice(0, 5), fuzzy: fuzzy };
  }
  function renderSearch(box, q) {
    var rerender = function () { if (box.__q === q) renderSearch(box, q); };
    box.__q = q;
    if (!q.trim()) { box.classList.remove('open'); box.innerHTML = ''; return; }
    ensureSearchData(rerender);
    var r = searchAll(q);
    if (!r) { box.classList.remove('open'); box.innerHTML = ''; return; }
    var html = '';
    if (r.lessons.length) {
      html += '<div class="sr-head">' + (r.fuzzy ? 'もしかして' : 'レッスン') + '</div>';
      html += r.lessons.map(function (x) {
        var done = S.done()[x.L.e.u] ? '<span class="sr-done">✓</span>' : '';
        return '<a href="' + BASE + esc(x.L.e.u) + '"><span class="sr-phase">' + esc(x.L.e.p) + '</span><br>' + done + esc(x.L.e.t) + '</a>';
      }).join('');
    }
    if (r.terms.length) {
      html += '<div class="sr-head">用語</div>';
      html += r.terms.map(function (x) {
        var d = x.t.def.length > 52 ? x.t.def.slice(0, 52) + '…' : x.t.def;
        return '<a class="sr-term" role="button" tabindex="0" data-term="' + esc(x.t.term) + '"><b>' + esc(x.t.term) + '</b><br><span class="sr-phase">' + esc(d) + '</span></a>';
      }).join('');
    }
    if (!html) html = '<a>見つかりませんでした' + (SX.full ? '' : '（読み込み中…）') + '</a>';
    box.innerHTML = html;
    box.classList.add('open');
  }
  window.LearnSearch = renderSearch;
  function searchEnhance() {
    var inp = document.getElementById('searchInput');
    if (inp) inp.placeholder = 'レッスン・用語を検索（ひらがな・英語もOK）';
    var comp = document.getElementById('composerInput');
    [inp, comp].forEach(function (x) {
      if (!x) return;
      x.addEventListener('focus', function () { ensureSearchData(function () { if (x.value.trim()) x.dispatchEvent(new Event('input')); }); });
      if (x.value.trim()) x.dispatchEvent(new Event('input'));
    });
    var sb = document.getElementById('searchBtn');
    if (sb) sb.addEventListener('click', function () { ensureSearchData(null); });
    // キーボード操作（↑↓で選んでEnter）
    document.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (!t || (t.id !== 'searchInput' && t.id !== 'composerInput')) return;
      var box = document.getElementById(t.id === 'searchInput' ? 'searchResults' : 'composerResults');
      if (!box || !box.classList.contains('open')) return;
      var items = Array.prototype.slice.call(box.querySelectorAll('a[href], a.sr-term'));
      if (!items.length) return;
      var cur = items.indexOf(box.querySelector('.kb-active'));
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        cur = ev.key === 'ArrowDown' ? Math.min(items.length - 1, cur + 1) : Math.max(0, cur - 1);
        items.forEach(function (a) { a.classList.remove('kb-active'); });
        items[cur].classList.add('kb-active');
        items[cur].scrollIntoView({ block: 'nearest' });
      } else if (ev.key === 'Enter' && !ev.isComposing) {
        var it = items[cur >= 0 ? cur : 0];
        ev.preventDefault();
        ev.stopPropagation();
        if (it.classList.contains('sr-term')) openTerm(it.getAttribute('data-term'));
        else location.href = it.getAttribute('href');
      }
    }, true);
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('.sr-term') : null;
      if (a) { ev.preventDefault(); openTerm(a.getAttribute('data-term')); }
    });
  }

  // ================================================================ 4. 用語辞書の深化
  function relatedHtml(row, exclude) {
    var rel = (row[3] || []).filter(function (li) { return IDX[li] && IDX[li].u !== exclude; }).slice(0, 5);
    if (!rel.length) return '';
    var done = S.done();
    return '<div class="lp-gx-k">このことばが出てくるレッスン</div><ul class="lp-gx-list">' + rel.map(function (li) {
      var e = IDX[li];
      return '<li><a href="' + BASE + esc(e.u) + '">' + (done[e.u] ? '<span class="sr-done">✓</span>' : '') + esc(e.t) + '</a><span>' + esc(e.p) + '</span></li>';
    }).join('') + '</ul>';
  }
  function cardButton(term, def) {
    var have = !!S.cards()[term];
    return '<button type="button" class="lp-card-btn' + (have ? ' on' : '') + '" data-term="' + esc(term) + '" data-def="' + esc(def) + '">' + (have ? '✓ 復習カードに追加済み' : '＋ 復習カードに追加') + '</button>';
  }
  function addCard(term, def) {
    var c = S.cards();
    if (!c[term]) { c[term] = { d: def, b: 0, due: today(), a: Date.now() }; save(KEY.cards, c); }
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.lp-card-btn') : null;
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    var term = b.getAttribute('data-term');
    var c = S.cards();
    if (c[term]) { delete c[term]; save(KEY.cards, c); }
    else addCard(term, b.getAttribute('data-def'));
    var have = !!S.cards()[term];
    b.classList.toggle('on', have);
    b.textContent = have ? '✓ 復習カードに追加済み' : '＋ 復習カードに追加';
  }, true);
  function findTermRow(rows, term) {
    for (var i = 0; i < rows.length; i++) if (rows[i][0] === term) return rows[i];
    return null;
  }
  // 本文の用語タップで開く説明（glossary.js）に、関連レッスンと復習カードを足す
  function enhanceGlossPop() {
    var pop = document.getElementById('glossPop');
    if (!pop || pop.__lp) return !!pop;
    pop.__lp = true;
    new MutationObserver(function () {
      if (!pop.classList.contains('open')) return;
      var term = (pop.querySelector('.g-term') || {}).textContent || '';
      if (pop.__lpTerm === term && pop.querySelector('.lp-gx')) return;
      pop.__lpTerm = term;
      var old = pop.querySelector('.lp-gx');
      if (old) old.remove();
      var def = (pop.querySelector('.g-body') || {}).textContent || '';
      var box = el('div', 'lp-gx', cardButton(term, def) + '<div class="lp-gx-rel">関連レッスンを読み込み中…</div>');
      pop.appendChild(box);
      loadTerms().then(function (rows) {
        var row = findTermRow(rows, term);
        box.querySelector('.lp-gx-rel').innerHTML = row ? relatedHtml(row, PAGE) : '';
      }).catch(function () { box.querySelector('.lp-gx-rel').innerHTML = ''; });
    }).observe(pop, { attributes: true, attributeFilter: ['class'] });
    return true;
  }
  function watchGlossPop() {
    if (enhanceGlossPop()) return;
    var mo = new MutationObserver(function () { if (enhanceGlossPop()) mo.disconnect(); });
    mo.observe(document.body, { childList: true });
  }
  // 検索や復習ページから開く用語の説明
  var termPop = null;
  function openTerm(term) {
    loadTerms().then(function (rows) {
      var row = findTermRow(rows, term);
      if (!row) return;
      if (!termPop) {
        var ov = el('div', 'lp-pop-ov'); ov.id = 'lpTermOverlay';
        termPop = el('div', 'lp-pop'); termPop.id = 'lpTermPop';
        termPop.setAttribute('role', 'dialog');
        document.body.appendChild(ov); document.body.appendChild(termPop);
        var close = function () { ov.classList.remove('open'); termPop.classList.remove('open'); };
        ov.addEventListener('click', close);
        termPop.addEventListener('click', function (e) { if (e.target.closest('.lp-pop-close')) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
        termPop.__ov = ov;
      }
      termPop.innerHTML = '<button type="button" class="lp-pop-close" aria-label="閉じる">×</button><div class="g-tag">用語辞書</div><div class="g-term">' + esc(row[0]) + '</div>' +
        (row[2].length ? '<div class="lp-alias">別の表記: ' + esc(row[2].join('、')) + '</div>' : '') +
        '<div class="g-body">' + esc(row[1]) + '</div><div class="lp-gx">' + cardButton(row[0], row[1]) + relatedHtml(row, PAGE) + '</div>';
      termPop.__ov.classList.add('open'); termPop.classList.add('open');
      var sp = document.getElementById('searchPanel'); if (sp) sp.classList.remove('open');
    });
  }

  // ================================================================ 6. 学習パスの分岐（目的別）
  var PURPOSES = [
    { id: 'llm', name: 'LLMでアプリを作る', icon: '◆', desc: 'プロンプト、構造化出力、RAG、評価から本番運用まで。ChatGPTのようなLLMを組み込んだ機能を作りたい人向け。',
      main: 'path-building-and-deploying-ai-applications', more: ['path-applied-ai-engineer', 'path-ai-evaluation-reliability-engineer', 'path-forward-deployed-ai-engineer'],
      extra: [['LLMそのものの仕組みから作るなら', 'phases/07-transformers-deep-dive/index.html', 'フェーズ07 Transformerの深掘り'], ['', 'phases/10-llms-from-scratch/index.html', 'フェーズ10 ゼロから作るLLM']] },
    { id: 'data', name: 'データ分析・データ基盤', icon: '▦', desc: 'データの整理、特徴量、埋め込み、検索、評価まで、AIの土台になるデータを扱えるようになりたい人向け。',
      main: 'path-ai-data-engineer', more: ['path-ai-evaluation-reliability-engineer'],
      extra: [['分析の基礎体力をつけるなら', 'phases/01-math-foundations/index.html', 'フェーズ01 数学の基礎'], ['', 'phases/02-ml-fundamentals/index.html', 'フェーズ02 機械学習の基礎']] },
    { id: 'agent', name: 'AIエージェントを作る', icon: '◎', desc: 'ツール呼び出し、メモリ、オーケストレーション、安全対策、評価まで。自分で動くAIを作りたい人向け。',
      main: 'path-agentic-ai-engineer', more: ['path-model-context-protocol', 'path-agent-skills', 'path-using-coding-agents'], extra: [] },
    { id: 'base', name: 'エンジニアの土台を固める', icon: '▲', desc: 'リポジトリ、デバッグ、テスト、リリースなど、AI開発の前提になるソフトウェアの基礎から入りたい人向け。',
      main: 'path-software-engineering-fundamentals', more: ['path-shaping-the-build', 'path-ai-developer-relations-engineer', 'path-reverse-engineering'], extra: [] }
  ];
  function readPaths() {
    var out = {};
    document.querySelectorAll('section.path-card').forEach(function (sec) {
      var chips = Array.prototype.map.call(sec.querySelectorAll('.path-chip'), function (c) { return c.textContent; });
      out[sec.id] = {
        id: sec.id,
        title: (sec.querySelector('h2') || {}).textContent || '',
        hours: (chips.filter(function (c) { return /時間/.test(c); })[0] || '').replace(/\s/g, ''),
        lessons: Array.prototype.map.call(sec.querySelectorAll('.path-lessons a'), function (a) {
          return { u: hrefToPage(a.getAttribute('href')), t: (a.querySelector('.path-lesson-title') || a).textContent };
        })
      };
    });
    return out;
  }
  function pathsPage() {
    if (PAGE !== 'learning-paths/index.html') return;
    var paths = readPaths();
    var done = S.done();
    // 各ルートに完了数と✓
    document.querySelectorAll('section.path-card').forEach(function (sec) {
      var p = paths[sec.id];
      var n = doneCount(p.lessons.map(function (l) { return l.u; }), done);
      var meta = sec.querySelector('.path-meta');
      if (meta && n) meta.insertAdjacentHTML('beforeend', '<span class="path-chip lp-chip-done">完了 ' + n + '/' + p.lessons.length + '</span>');
      sec.querySelectorAll('.path-lessons a').forEach(function (a) {
        if (done[hrefToPage(a.getAttribute('href'))]) a.classList.add('lp-is-done');
      });
    });
    var anchor = document.querySelector('.paths-page .motto');
    if (!anchor) return;
    var wrap = el('section', 'lp-purpose');
    wrap.innerHTML = '<h2>目的から選ぶ</h2><p class="lp-purpose-sub">やりたいことを選ぶと、13のルートの中から最短ルートと、その次に進むルートを出します。完了したレッスンは飛ばして「次の1本」を案内します。</p>' +
      '<div class="lp-purpose-grid">' + PURPOSES.map(function (p) {
        var m = paths[p.main];
        return '<button type="button" class="lp-purpose-card" data-id="' + p.id + '"><span class="lp-pi">' + p.icon + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.desc) + '</span>' +
          (m ? '<em>最短 ' + m.lessons.length + 'レッスン・' + esc(m.hours) + '</em>' : '') + '</button>';
      }).join('') + '</div><div class="lp-route" id="lpRoute" hidden></div>';
    anchor.insertAdjacentElement('afterend', wrap);
    var route = wrap.querySelector('#lpRoute');
    function show(id, scroll) {
      var P = PURPOSES.filter(function (p) { return p.id === id; })[0];
      if (!P || !paths[P.main]) return;
      wrap.querySelectorAll('.lp-purpose-card').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-id') === id); });
      var main = paths[P.main], d = S.done();
      var left = main.lessons.filter(function (l) { return !d[l.u]; });
      var next = left[0];
      save(KEY.purpose, { id: P.id, name: P.name, next: next ? next.u : null, lessons: main.lessons.map(function (l) { return l.u; }) });
      var n = main.lessons.length - left.length;
      var html = '<div class="lp-route-head"><div><div class="lp-k">最短ルート</div><h3>' + esc(main.title) + '</h3><div class="lp-route-meta">' + main.lessons.length + ' レッスン・' + esc(main.hours) + (n ? '・完了 ' + n + '/' + main.lessons.length : '') + '</div></div>' +
        (next ? '<a class="btn btn-primary" href="' + BASE + esc(next.u) + '">' + (n ? '次のレッスンへ' : 'このルートで始める') + '</a>' : '<span class="lp-route-clear">✓ このルートは完了</span>') + '</div>' + bar(n, main.lessons.length) +
        '<ol class="lp-route-list">' + main.lessons.map(function (l) {
          var cls = d[l.u] ? ' class="lp-is-done"' : (next && l.u === next.u ? ' class="lp-next"' : '');
          return '<li' + cls + '><a href="' + BASE + esc(l.u) + '">' + esc(l.t) + '</a>' + (next && l.u === next.u ? '<span class="lp-next-tag">次はここ</span>' : '') + '</li>';
        }).join('') + '</ol>';
      var more = P.more.filter(function (k) { return paths[k]; });
      if (more.length) {
        html += '<div class="lp-k lp-more-k">このルートの次に進むなら</div><ul class="lp-more">' + more.map(function (k) {
          var p = paths[k], m2 = doneCount(p.lessons.map(function (l) { return l.u; }), d);
          var overlap = p.lessons.filter(function (l) { return main.lessons.some(function (x) { return x.u === l.u; }); }).length;
          return '<li><a href="#' + esc(k) + '">' + esc(p.title) + '</a><span>' + p.lessons.length + 'レッスン・' + esc(p.hours) + (overlap ? '・最短ルートと' + overlap + '本重複' : '') + (m2 ? '・完了 ' + m2 : '') + '</span></li>';
        }).join('') + '</ul>';
      }
      if (P.extra.length) {
        html += '<p class="lp-extra">' + P.extra.map(function (x) { return (x[0] ? esc(x[0]) + ': ' : '→ ') + '<a href="' + BASE + esc(x[1]) + '">' + esc(x[2]) + '</a>'; }).join(' ') + '</p>';
      }
      route.innerHTML = html;
      route.hidden = false;
      if (scroll) route.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    wrap.addEventListener('click', function (ev) {
      var b = ev.target.closest('.lp-purpose-card');
      if (b) show(b.getAttribute('data-id'), true);
    });
    var saved = load(KEY.purpose, null);
    if (saved) show(saved.id, false);
  }
  // 選んだ目的の「次」を、レッスン完了のたびに更新しておく
  function updatePurposeNext() {
    var p = load(KEY.purpose, null);
    if (!p || !p.lessons) return;
    var d = S.done();
    var nx = p.lessons.filter(function (u) { return !d[u]; })[0] || null;
    if (nx !== p.next) { p.next = nx; save(KEY.purpose, p); }
  }

  // ================================================================ 3. コード実行（Pyodide）
  // 最後の行が式なら Jupyter と同じようにその値を表示する
  var WORKER_SRC = [
    'var py=null,ready=null,Q={messageCallback:function(){},errorCallback:function(){}};',
    'function init(url){if(!ready){ready=import(url+"pyodide.mjs").then(function(m){return m.loadPyodide({indexURL:url});}).then(function(p){py=p;return p;});ready.catch(function(){ready=null;});}return ready;}',
    'var FIGS="import io,base64\\nimport matplotlib.pyplot as _plt\\n_imgs=[]\\nfor _n in _plt.get_fignums():\\n    _b=io.BytesIO()\\n    _plt.figure(_n).savefig(_b,format=\\"png\\",dpi=90,bbox_inches=\\"tight\\")\\n    _imgs.append(base64.b64encode(_b.getvalue()).decode())\\n_plt.close(\\"all\\")\\n_imgs";',
    'var MPL="import os,warnings\\nos.environ[\\"MPLBACKEND\\"]=\\"Agg\\"\\nimport matplotlib\\nmatplotlib.use(\\"Agg\\")\\nwarnings.filterwarnings(\\"ignore\\",message=\\".*non-interactive.*\\")\\nwarnings.filterwarnings(\\"ignore\\",message=\\".*cannot be shown.*\\")\\nwarnings.filterwarnings(\\"ignore\\",category=matplotlib.MatplotlibDeprecationWarning)";',
    'self.onmessage=async function(ev){var d=ev.data,id=d.id;',
    ' try{postMessage({id:id,type:"status",text:"Pythonを準備中…（初回は数十秒かかります）"});',
    '  await init(d.url);',
    '  py.setStdout({batched:function(s){postMessage({id:id,type:"out",text:s});}});',
    '  py.setStderr({batched:function(s){postMessage({id:id,type:"err",text:s});}});',
    '  postMessage({id:id,type:"status",text:"ライブラリを読み込み中…"});',
    '  await py.loadPackagesFromImports(d.code,Q);',
    '  var mpl=/matplotlib/.test(d.code+d.prefix.join("\\n"));',
    '  if(mpl){await py.loadPackage("matplotlib",Q);await py.runPythonAsync(MPL);}',
    '  postMessage({id:id,type:"status",text:"実行中…"});',
    '  var ns=py.globals.get("dict")();ns.set("__name__","__main__");',
    '  if(d.prefix.length){postMessage({id:id,type:"status",text:"このレッスンの前のコードを実行中…"});py.setStdout({batched:function(){}});py.setStderr({batched:function(){}});',
    '   for(var k=0;k<d.prefix.length;k++){await py.loadPackagesFromImports(d.prefix[k],Q);await py.runPythonAsync(d.prefix[k],{globals:ns});}',
    '   py.setStdout({batched:function(s){postMessage({id:id,type:"out",text:s});}});py.setStderr({batched:function(s){postMessage({id:id,type:"err",text:s});}});postMessage({id:id,type:"status",text:"実行中…"});}',
    '  var r=await py.runPythonAsync(d.code,{globals:ns});',
    '  if(r!==undefined&&r!==null){try{var bi=py.pyimport("builtins"),rp=bi.repr,s=rp(r);if(!/^\\[?<.*(object at 0x|matplotlib)/.test(s))postMessage({id:id,type:"out",text:s});rp.destroy();bi.destroy();}catch(_){}if(r&&r.destroy)r.destroy();}',
    '  if(mpl){var r=py.runPython(FIGS,{globals:ns});var imgs=r.toJs();r.destroy();if(imgs.length)postMessage({id:id,type:"imgs",imgs:imgs});}',
    '  ns.destroy();postMessage({id:id,type:"done"});',
    ' }catch(e){postMessage({id:id,type:"error",text:String(e&&e.message||e)});}',
    '};'
  ].join('\n');
  var worker = null, runSeq = 0, running = null;
  function getWorker() {
    if (!worker) {
      // Pyodide v314 は通常のWorkerでは動かないため、モジュール形式のWorkerで読み込む
      worker = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })), { type: 'module' });
      worker.onmessage = function (ev) { if (running && ev.data.id === running.id) running.on(ev.data); };
      worker.onerror = function (e) { if (running) running.on({ type: 'error', text: 'Pythonを読み込めませんでした（通信環境を確認してください）' }); };
    }
    return worker;
  }
  function stopWorker() { if (worker) { worker.terminate(); worker = null; } }
  function cleanTrace(t) {
    var lines = String(t).split('\n');
    var i = -1;
    lines.forEach(function (l, k) { if (/File "<exec>"/.test(l) && i < 0) i = k; });
    if (i > 0) lines = ['Traceback (most recent call last):'].concat(lines.slice(i));
    return lines.join('\n').trim();
  }
  function codeRunner() {
    if (!LESSON) return;
    var pres = Array.prototype.filter.call(document.querySelectorAll('main pre'), function (p) {
      var l = p.querySelector('.code-lang');
      return l && l.textContent.trim() === 'python';
    });
    if (!pres.length) return;
    loadScript(BASE + 'assets/learn/runnable.js').then(function () {
      var ok = (window.LEARN_RUNNABLE || {})[LESSON.u] || [];
      var chain = ok.map(function (bi) { return pres[bi]; }).filter(Boolean);
      // data-run-solo のコード（わざとエラーを出す例など）は前のコードを引き継がず、後ろのコードにも引き継がれない
      var shared = [];
      chain.forEach(function (pre) {
        if (pre.hasAttribute('data-run-solo')) { attachRunner(pre, []); return; }
        attachRunner(pre, shared.slice());
        shared.push(pre);
      });
    }).catch(function () {});
  }
  function codeText(pre) {
    var c = pre.querySelector('code');
    return c ? c.innerText.replace(/\u00a0/g, ' ') : '';
  }
  // before: 同じレッスンで先に出てくる実行可能なコード（変数や関数の定義を引き継ぐため、黙って先に流す）
  function attachRunner(pre, before) {
    var code = pre.querySelector('code');
    if (!code) return;
    var orig = code.innerHTML;
    var origText = code.textContent;
    var bar = el('div', 'lp-run-bar');
    bar.innerHTML = '<button type="button" class="lp-run-btn" data-act="run">▶ 実行</button>' +
      '<button type="button" class="lp-run-sub" data-act="edit">✎ 書き換えて試す</button>' +
      '<button type="button" class="lp-run-sub" data-act="reset" hidden>元に戻す</button>' +
      '<span class="lp-run-note">ブラウザ上のPythonで動きます' + (before.length ? '（前のコード' + before.length + '個も続けて実行）' : '') + '</span>';
    var out = el('div', 'lp-run-out');
    out.hidden = true;
    pre.insertAdjacentElement('afterend', bar);
    bar.insertAdjacentElement('afterend', out);
    var runBtn = bar.querySelector('[data-act=run]');
    var resetBtn = bar.querySelector('[data-act=reset]');
    var editBtn = bar.querySelector('[data-act=edit]');
    function finish() {
      running = null;
      runBtn.textContent = '▶ 実行';
      runBtn.classList.remove('stop');
    }
    bar.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'edit') {
        if (code.getAttribute('contenteditable')) { code.focus(); return; }
        code.textContent = code.textContent; // 色付けを外して編集しやすく
        try { code.setAttribute('contenteditable', 'plaintext-only'); } catch (e) { code.setAttribute('contenteditable', 'true'); }
        if (code.contentEditable !== 'plaintext-only') code.setAttribute('contenteditable', 'true');
        code.setAttribute('spellcheck', 'false');
        pre.classList.add('lp-editing');
        resetBtn.hidden = false;
        editBtn.textContent = '✎ 編集中';
        code.focus();
        return;
      }
      if (act === 'reset') {
        code.removeAttribute('contenteditable');
        code.innerHTML = orig;
        pre.classList.remove('lp-editing');
        resetBtn.hidden = true;
        editBtn.textContent = '✎ 書き換えて試す';
        return;
      }
      if (act === 'run') {
        if (running && running.btn === runBtn) { // 停止
          stopWorker();
          out.querySelector('.lp-run-status').textContent = '停止しました';
          finish();
          return;
        }
        if (running) { stopWorker(); running.finish(); }
        var src = codeText(pre);
        if (!src.trim()) src = origText;
        out.hidden = false;
        out.innerHTML = '<div class="lp-run-status">準備中…</div><pre class="lp-run-text"></pre>';
        var txt = out.querySelector('.lp-run-text'), st = out.querySelector('.lp-run-status');
        var id = ++runSeq, t0 = Date.now(), timer = null;
        runBtn.textContent = '■ 停止';
        runBtn.classList.add('stop');
        running = {
          id: id, btn: runBtn, finish: finish,
          on: function (m) {
            if (m.type === 'status') st.textContent = m.text;
            else if (m.type === 'out') txt.appendChild(document.createTextNode(m.text + '\n'));
            else if (m.type === 'err') { var s = el('span', 'lp-run-err'); s.textContent = m.text + '\n'; txt.appendChild(s); }
            else if (m.type === 'imgs') m.imgs.forEach(function (b64) { var im = new Image(); im.alt = 'matplotlibの出力'; im.src = 'data:image/png;base64,' + b64; out.appendChild(im); });
            else if (m.type === 'done' || m.type === 'error') {
              clearTimeout(timer);
              if (m.type === 'error') { var e2 = el('span', 'lp-run-err'); e2.textContent = cleanTrace(m.text); txt.appendChild(e2); st.textContent = 'エラーで止まりました'; }
              else st.textContent = '完了（' + ((Date.now() - t0) / 1000).toFixed(1) + '秒）' + (txt.textContent || out.querySelector('img') ? '' : '・このコードは定義だけなので表示はありません。print(...) を書き足すと結果を確かめられます');
              finish();
            }
          }
        };
        timer = setTimeout(function () {
          if (running && running.id === id) { stopWorker(); st.textContent = '120秒を超えたので止めました'; finish(); }
        }, 120000);
        getWorker().postMessage({ id: id, code: src, prefix: before.map(codeText), url: PYODIDE_URL });
      }
    });
  }

  // ================================================================ 学習の記録ページ（my/index.html）
  var BOX_DAYS = [0, 1, 3, 7, 14, 30];
  function myPage() {
    var root = document.getElementById('learnMy');
    if (!root) return;
    function paintProgress() {
      var done = S.done();
      var total = Object.keys(done).filter(function (u) { return LIDX.hasOwnProperty(u); }).length;
      var last = load(KEY.last, null);
      var purpose = load(KEY.purpose, null);
      var h = '<div class="lp-my-top"><div><div class="lp-k">全体の進捗</div><div class="lp-resume-num">' + total + '<small> / ' + IDX.length + ' レッスン完了</small></div>' + bar(total, IDX.length) + '</div>';
      if (last && LIDX.hasOwnProperty(last.u)) {
        var e = IDX[LIDX[last.u]];
        h += '<div><div class="lp-k">前回の続き</div><a class="lp-my-last" href="' + BASE + esc(e.u) + '">' + esc(e.t) + '<small>' + esc(e.p) + '</small></a></div>';
      }
      if (purpose && purpose.next && LIDX.hasOwnProperty(purpose.next)) {
        var nx = IDX[LIDX[purpose.next]];
        h += '<div><div class="lp-k">目的「' + esc(purpose.name) + '」の次</div><a class="lp-my-last" href="' + BASE + esc(nx.u) + '">' + esc(nx.t) + '<small>' + esc(nx.p) + '</small></a></div>';
      } else {
        h += '<div><div class="lp-k">目的別ルート</div><a class="lp-my-last" href="' + BASE + 'learning-paths/index.html">目的から最短ルートを選ぶ<small>LLMアプリ・データ・エージェントほか</small></a></div>';
      }
      h += '</div><div class="lp-phase-grid">' + Object.keys(PHASES).map(function (k) {
        var P = PHASES[k], n = doneCount(P.lessons, done);
        return '<a class="lp-phase-row" href="' + BASE + (k === 'start' || k === 'bridge' ? k : 'phases/' + esc(k)) + '/index.html"><span>' + esc(P.name) + '</span><span class="lp-phase-n">' + n + '/' + P.lessons.length + '</span>' + bar(n, P.lessons.length) + '</a>';
      }).join('') + '</div>';
      root.querySelector('#lpMyProgress').innerHTML = h;
    }
    // --- クイズ復習
    var quizBox = root.querySelector('#lpMyQuiz');
    function wrongList() {
      var all = S.quiz(), out = [], answered = 0, right = 0;
      Object.keys(all).forEach(function (u) {
        Object.keys(all[u]).forEach(function (i) {
          var r = all[u][i];
          answered++;
          if (r.r) right++;
          else if (r.d) out.push({ u: u, i: i, r: r });
        });
      });
      out.sort(function (a, b) { return (LIDX[a.u] || 0) - (LIDX[b.u] || 0) || a.i - b.i; });
      return { list: out, answered: answered, right: right };
    }
    function paintQuiz() {
      var w = wrongList();
      if (!w.answered) {
        quizBox.innerHTML = '<p class="lp-empty">まだクイズの記録がありません。レッスン末尾のクイズを解くと、ここに成績と間違えた問題がたまります。</p>';
        return;
      }
      var h = '<div class="lp-stats"><div><b>' + w.answered + '</b><span>回答した問題</span></div><div><b>' + w.right + '</b><span>正解中</span></div><div><b>' + Math.round(w.right * 100 / w.answered) + '%</b><span>正答率</span></div><div class="ng"><b>' + w.list.length + '</b><span>復習待ち</span></div></div>';
      if (!w.list.length) { quizBox.innerHTML = h + '<p class="lp-empty">間違えたままの問題はありません。</p>'; return; }
      h += '<p class="lp-sec-sub">正解すると復習リストから外れます。</p>';
      var cur = '';
      w.list.forEach(function (x) {
        if (x.u !== cur) {
          cur = x.u;
          var e = IDX[LIDX[x.u]];
          h += '<div class="lp-wq-lesson"><a href="' + BASE + esc(x.u) + '">' + esc(e ? e.t : x.u) + '</a><span>' + esc(e ? e.p : '') + '</span></div>';
        }
        var d = x.r.d;
        h += '<div class="quiz-q lp-wq" data-u="' + esc(x.u) + '" data-i="' + esc(x.i) + '" data-correct="' + d.c + '">' +
          (d.s ? '<span class="quiz-stage">' + esc(d.s) + '</span>' : '') + '<span class="lp-q-tag ng">' + x.r.w + '回まちがえた</span>' +
          '<div class="quiz-question">' + d.q + '</div>' + d.o.map(function (o) { return '<button type="button" class="quiz-opt">' + o + '</button>'; }).join('') +
          '<div class="quiz-exp">' + d.e + '</div></div>';
      });
      quizBox.innerHTML = h;
    }
    quizBox.addEventListener('click', function (ev) {
      var opt = ev.target.closest('.quiz-opt');
      if (!opt) return;
      var q = opt.closest('.quiz-q');
      if (q.__answered) return;
      var opts = Array.prototype.slice.call(q.querySelectorAll('.quiz-opt'));
      var j = opts.indexOf(opt), c = parseInt(q.getAttribute('data-correct'), 10);
      opts.forEach(function (o) { o.classList.remove('correct', 'wrong'); });
      if (j === c) opt.classList.add('correct'); else { opt.classList.add('wrong'); if (opts[c]) opts[c].classList.add('correct'); }
      q.querySelector('.quiz-exp').classList.add('show');
      q.__answered = true;
      var all = S.quiz(), r = all[q.getAttribute('data-u')][q.getAttribute('data-i')];
      recordAnswer(q.getAttribute('data-u'), q.getAttribute('data-i'), j === c, j === c ? null : r.d);
      var tag = q.querySelector('.lp-q-tag');
      tag.className = 'lp-q-tag ' + (j === c ? 'ok' : 'ng');
      tag.textContent = j === c ? '正解！ 復習リストから外しました' : 'もう一度あとで';
    });
    // --- 用語カード
    var cardBox = root.querySelector('#lpMyCards');
    var session = null;
    function dueCards() {
      var c = S.cards(), t = today();
      return Object.keys(c).filter(function (k) { return (c[k].due || 0) <= t; });
    }
    function paintCards() {
      var c = S.cards(), keys = Object.keys(c), due = dueCards();
      var mastered = keys.filter(function (k) { return c[k].b >= 4; }).length;
      var h = '<div class="lp-stats"><div><b>' + keys.length + '</b><span>カード</span></div><div class="ng"><b>' + due.length + '</b><span>今日の復習</span></div><div><b>' + mastered + '</b><span>定着</span></div></div>';
      h += '<div class="lp-card-actions">' + (due.length ? '<button type="button" class="btn btn-primary" data-act="start">今日の ' + due.length + ' 枚を復習する</button>' : '') +
        '<button type="button" class="btn" data-act="suggest">完了したレッスンの用語からカードを作る</button></div><div class="lp-card-msg"></div>';
      if (!keys.length) h += '<p class="lp-empty">本文の用語（緑の点線）をタップして「復習カードに追加」を押すか、上のボタンで完了したレッスンの用語からまとめて作れます。</p>';
      else {
        h += '<details class="lp-card-all"><summary>カード一覧（' + keys.length + '枚）</summary><ul>' + keys.sort().map(function (k) {
          var dd = c[k].due - today();
          return '<li><button type="button" class="lp-link-btn" data-term="' + esc(k) + '">' + esc(k) + '</button><span>' + (dd <= 0 ? '今日' : dd + '日後') + '</span><button type="button" class="lp-x" data-del="' + esc(k) + '" aria-label="削除">×</button></li>';
        }).join('') + '</ul></details>';
      }
      cardBox.innerHTML = h;
    }
    function showCard() {
      if (!session || !session.queue.length) {
        cardBox.innerHTML = '<div class="lp-flash done"><div class="g-term">おつかれさまでした</div><p>今日の復習は終わりです。（' + (session ? session.ok + ' / ' + session.n + ' 枚 覚えていた' : '') + '）</p><button type="button" class="btn" data-act="back">戻る</button></div>';
        session = null;
        return;
      }
      var k = session.queue[0], c = S.cards()[k];
      cardBox.innerHTML = '<div class="lp-flash"><div class="lp-k">残り ' + session.queue.length + ' 枚</div><div class="g-term">' + esc(k) + '</div>' +
        '<div class="lp-flash-back" hidden><div class="g-body">' + esc(c.d) + '</div><div class="lp-flash-rel"></div></div>' +
        '<div class="lp-flash-btns"><button type="button" class="btn btn-primary" data-act="flip">説明を見る</button></div></div>';
    }
    cardBox.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (b.hasAttribute('data-del')) { var c0 = S.cards(); delete c0[b.getAttribute('data-del')]; save(KEY.cards, c0); paintCards(); return; }
      if (b.hasAttribute('data-term') && b.classList.contains('lp-link-btn')) { openTerm(b.getAttribute('data-term')); return; }
      if (act === 'start') { var due = dueCards(); session = { queue: due.sort(function () { return Math.random() - 0.5; }), n: due.length, ok: 0 }; showCard(); }
      else if (act === 'flip') {
        var k = session.queue[0];
        cardBox.querySelector('.lp-flash-back').hidden = false;
        cardBox.querySelector('.lp-flash-btns').innerHTML = '<button type="button" class="btn" data-act="ng">まだ覚えていない</button><button type="button" class="btn btn-primary" data-act="ok">覚えていた</button>';
        loadTerms().then(function (rows) { var row = findTermRow(rows, k); var r = cardBox.querySelector('.lp-flash-rel'); if (r && row) r.innerHTML = relatedHtml(row, ''); });
      } else if (act === 'ok' || act === 'ng') {
        var key = session.queue.shift(), cs = S.cards(), cd = cs[key];
        if (cd) {
          if (act === 'ok') { cd.b = Math.min(5, (cd.b || 0) + 1); session.ok++; }
          else { cd.b = 0; }
          cd.due = today() + BOX_DAYS[cd.b];
          save(KEY.cards, cs);
        }
        showCard();
      } else if (act === 'back') paintCards();
      else if (act === 'suggest') {
        var msg = cardBox.querySelector('.lp-card-msg');
        msg.textContent = '用語を集めています…';
        loadTerms().then(function (rows) {
          var d = S.done(), have = S.cards(), added = 0;
          var doneIdx = {};
          Object.keys(d).forEach(function (u) { if (LIDX.hasOwnProperty(u)) doneIdx[LIDX[u]] = 1; });
          if (!Object.keys(doneIdx).length) { msg.textContent = 'まだ完了したレッスンがありません。レッスンを「完了にする」と、そこに出てくる用語からカードを作れます。'; return; }
          rows.forEach(function (r) {
            if (have[r[0]] || added >= 30) return;
            if ((r[3] || []).slice(0, 3).some(function (li) { return doneIdx[li]; })) { addCard(r[0], r[1]); added++; }
          });
          paintCards();
          cardBox.querySelector('.lp-card-msg').textContent = added ? added + ' 枚のカードを追加しました（1回に最大30枚）。' : '追加できる新しい用語はありませんでした。';
        });
      }
    });
    // --- バックアップ
    var bk = root.querySelector('#lpMyBackup');
    if (bk) {
      bk.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (!b) return;
        var act = b.getAttribute('data-act'), msg = bk.querySelector('.lp-card-msg');
        if (act === 'export') {
          var data = {};
          Object.keys(KEY).forEach(function (k) { data[KEY[k]] = load(KEY[k], null); });
          var blob = new Blob([JSON.stringify({ app: 'ai-engineering-jp', v: 1, at: new Date().toISOString(), data: data })], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'ai-engineering-jp-学習記録-' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a); a.click(); a.remove();
          msg.textContent = 'ファイルに書き出しました。別の端末の同じページで「読み込む」と続きから使えます。';
        } else if (act === 'import') {
          bk.querySelector('input[type=file]').click();
        } else if (act === 'clear') {
          if (!window.confirm('このブラウザの学習記録（進捗・クイズ・カード）をすべて消します。よろしいですか？')) return;
          Object.keys(KEY).forEach(function (k) { localStorage.removeItem(KEY[k]); });
          paintAll(); msg.textContent = '記録を消しました。';
        }
      });
      bk.querySelector('input[type=file]').addEventListener('change', function (ev) {
        var f = ev.target.files[0], msg = bk.querySelector('.lp-card-msg');
        if (!f) return;
        f.text().then(function (txt) {
          var j = JSON.parse(txt);
          if (!j || j.app !== 'ai-engineering-jp' || !j.data) throw new Error('bad');
          Object.keys(j.data).forEach(function (k) {
            if (Object.keys(KEY).some(function (x) { return KEY[x] === k; }) && j.data[k] != null) save(k, j.data[k]);
          });
          paintAll(); msg.textContent = '読み込みました。';
        }).catch(function () { msg.textContent = 'このファイルは読み込めませんでした。'; });
        ev.target.value = '';
      });
    }
    function paintAll() { paintProgress(); paintQuiz(); paintCards(); refreshNav(); }
    paintAll();
  }

  // ---------------------------------------------------------------- 起動
  function start() {
    recordVisit();
    addNavStart();
    addNavMy();
    lessonControls();
    lessonQuiz();
    updatePurposeNext();
    phasePage();
    homePage();
    pathsPage();
    myPage();
    refreshNav();
    searchEnhance();
    watchGlossPop();
    codeRunner();
    window.addEventListener('storage', function () { refreshNav(); });
  }
  start();
})();
