/* figures-bridge.js — 「つなぎコース（本編への準備）」の図（日本語版オリジナル）。
   原典の図（assets/figures/）とは別のファイル。lesson-figures.js の後に読み込み、
   window.LF.register で登録する。依存なし、ES5、色はサイトのCSS変数に従う。 */
(function () {
  'use strict';
  var LF = window.LF;
  if (!LF) { return; }

  var BP = 'var(--blueprint,#10a37f)';
  var TINT = 'var(--blueprint-tint,rgba(16,163,127,.10))';
  var INK = 'var(--ink,#0d0d0d)';
  var SOFT = 'var(--ink-soft,#4a4a4a)';
  var MUTE = 'var(--ink-mute,#6e6e73)';
  var RULE = 'var(--rule-soft,rgba(0,0,0,.14))';
  var WARN = 'var(--warn,#b8870f)';
  var BG = 'var(--bg,#fff)';
  var SURF = 'var(--bg-surface,#f7f7f8)';
  var FONT = 'font-family="inherit"';
  var MONO = 'font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" ' + (o.mono ? MONO : FONT) + ' font-size="' + (o.size || 14) + '" fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.bold ? ' font-weight="650"' : '') + '>' + esc(s) + '</text>';
  }
  function box(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 12 : o.r) + '" fill="' + (o.fill || SURF) + '" stroke="' + (o.stroke || RULE) + '" stroke-width="' + (o.sw || 1.2) + '"' + (o.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
  }
  function line(x1, y1, x2, y2, c, o) {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || RULE) + '" stroke-width="' + (o.sw || 1) + '"' + (o.dash ? ' stroke-dasharray="4 4"' : '') + '/>';
  }
  function arrow(x1, y1, x2, y2, color, sw) {
    var c = color || SOFT, a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    var p1 = (x2 - L * Math.cos(a - 0.45)) + ' ' + (y2 - L * Math.sin(a - 0.45));
    var p2 = (x2 - L * Math.cos(a + 0.45)) + ' ' + (y2 - L * Math.sin(a + 0.45));
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + p1 + ' L' + x2 + ' ' + y2 + ' L' + p2 + '" fill="none" stroke="' + c + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function svg(w, h, label, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + esc(label) + '" style="max-width:' + w + 'px;display:block;margin:0 auto">' + body + '</svg>';
  }
  function shell(host, label, sub, s, cap) {
    host.innerHTML = '<div class="lf"><div class="lf-head"><span class="lf-label">' + esc(label) + '</span><span>' + esc(sub) + '</span></div>' +
      '<div class="lf-body"><div class="lf-out">' + s + '</div></div><div class="lf-cap">' + esc(cap) + '</div></div>';
  }
  function growBar(x, y, w, h, fill, delay) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var anim = still ? '' : '<animate attributeName="width" values="0;0;' + w + '" keyTimes="0;' + (delay / (delay + 0.3)).toFixed(3) + ';1" dur="' + (1.2 + delay * 4).toFixed(2) + 's" fill="freeze"/>';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '">' + anim + '</rect>';
  }
  // 01 変数は名札
  function values(host) {
    var b = '', items = [['name', '"はなこ"', '文字（str）'], ['age', '20', '整数（int）'], ['height', '158.5', '小数（float）'], ['is_member', 'True', '真偽（bool）']];
    items.forEach(function (it, i) {
      var x = 16 + i * 156;
      b += box(x, 56, 140, 70, { fill: BG });
      b += t(x + 70, 98, it[1], { mono: true, size: 16, bold: true });
      b += box(x + 20, 20, 100, 28, { fill: TINT, stroke: BP, r: 14 }) + t(x + 70, 39, it[0], { mono: true, size: 13, fill: BP, bold: true });
      b += line(x + 70, 48, x + 70, 56, BP, { sw: 1.4 });
      b += t(x + 70, 150, it[2], { size: 12, fill: MUTE });
    });
    shell(host, '変数', '値に名札をつける', svg(640, 168, '値に名札をつけるのが変数。文字・整数・小数・真偽の4種類の例', b),
      '変数は、値に名札をつけておくしくみです。値には種類（型）があり、文字・整数・小数・True/Falseの4つをまず覚えれば、本編のコードの多くが読めます。');
  }

  // 02 リストの番号
  function listIndex(host) {
    var b = '', vals = ['"りんご"', '"みかん"', '"ぶどう"', '"もも"', '"なし"'];
    b += t(20, 30, 'fruits =', { anchor: 'start', mono: true, size: 15, bold: true });
    vals.forEach(function (v, i) {
      var x = 110 + i * 100;
      b += box(x, 48, 92, 52, { fill: i === 0 ? TINT : BG, stroke: i === 0 ? BP : RULE, r: 8 });
      b += t(x + 46, 80, v, { mono: true, size: 13 });
      b += t(x + 46, 124, String(i), { mono: true, size: 14, bold: true, fill: BP });
      b += t(x + 46, 146, String(i - 5), { mono: true, size: 12, fill: MUTE });
    });
    b += t(100, 124, '番号', { anchor: 'end', size: 12, fill: BP });
    b += t(100, 146, 'うしろから', { anchor: 'end', size: 12, fill: MUTE });
    b += t(110, 180, 'fruits[0] → "りんご"　　fruits[-1] → "なし"　　fruits[1:3] → ["みかん", "ぶどう"]', { anchor: 'start', mono: true, size: 12, fill: SOFT });
    shell(host, 'リスト', '番号は0から', svg(640, 196, 'リストの要素と番号。番号は0から数え、マイナスはうしろから数える', b),
      'リストの番号（インデックス）は0から始まります。-1はいちばんうしろ。[1:3]のように範囲を指定すると、1番から3番の手前までを取り出せます。');
  }

  // 03 辞書
  function dict(host) {
    var b = '', rows = [['"name"', '"はなこ"'], ['"age"', '20'], ['"likes"', '["ねこ", "本"]']];
    b += t(20, 30, 'person =', { anchor: 'start', mono: true, size: 15, bold: true });
    rows.forEach(function (r, i) {
      var y = 46 + i * 50;
      b += box(110, y, 150, 40, { fill: TINT, stroke: BP, r: 8 }) + t(185, y + 25, r[0], { mono: true, size: 13, fill: BP, bold: true });
      b += arrow(266, y + 20, 318, y + 20, SOFT);
      b += box(324, y, 200, 40, { fill: BG, r: 8 }) + t(424, y + 25, r[1], { mono: true, size: 13 });
    });
    b += t(185, 214, 'キー（名前）', { size: 12, fill: BP });
    b += t(424, 214, '値', { size: 12, fill: MUTE });
    shell(host, '辞書', 'キーで値を引く', svg(640, 228, '辞書はキーと値の組。person["age"]で20が取り出せる', b),
      '辞書は「キー → 値」の組をまとめたものです。person["age"] のようにキーで引くと値が返ってきます。番号ではなく名前で取り出せるのが、リストとのちがいです。');
  }

  // 04 if の流れ
  function ifFlow(host) {
    var b = '';
    b += box(230, 10, 180, 36, { r: 18 }) + t(320, 33, 'score = 72', { mono: true, size: 13 });
    b += arrow(320, 46, 320, 66);
    b += '<path d="M320 68 L420 104 L320 140 L220 104 Z" fill="' + TINT + '" stroke="' + BP + '" stroke-width="1.2"/>';
    b += t(320, 109, 'score >= 80 ?', { mono: true, size: 13, fill: BP, bold: true });
    b += arrow(220, 104, 130, 104) + t(175, 96, 'はい', { size: 12, fill: MUTE });
    b += box(20, 84, 110, 40, { fill: BG }) + t(75, 109, '"A"', { mono: true });
    b += arrow(320, 140, 320, 164) + t(336, 158, 'いいえ', { anchor: 'start', size: 12, fill: MUTE });
    b += '<path d="M320 166 L420 202 L320 238 L220 202 Z" fill="' + TINT + '" stroke="' + BP + '" stroke-width="1.2"/>';
    b += t(320, 207, 'score >= 60 ?', { mono: true, size: 13, fill: BP, bold: true });
    b += arrow(220, 202, 130, 202) + t(175, 194, 'はい', { size: 12, fill: MUTE });
    b += box(20, 182, 110, 40, { fill: TINT, stroke: BP }) + t(75, 207, '"B"', { mono: true, bold: true, fill: BP });
    b += arrow(420, 202, 508, 202) + t(464, 194, 'いいえ', { size: 12, fill: MUTE });
    b += box(510, 182, 110, 40, { fill: BG }) + t(565, 207, '"C"', { mono: true });
    b += t(565, 109, 'if → elif → else', { mono: true, size: 12, fill: MUTE });
    b += t(565, 128, '上から順に調べ、', { size: 12, fill: MUTE });
    b += t(565, 146, '最初に当たった所だけ実行', { size: 12, fill: MUTE });
    shell(host, 'if / elif / else', '上から順に1つだけ', svg(640, 250, 'scoreが72のとき、80以上ではないので次の条件へ進み、60以上なのでBになる流れ図', b),
      'if・elif・else は上から順に条件を調べ、最初に当てはまったところだけを実行します。score が 72 なら、1つ目の条件は外れ、2つ目で当たって "B" になります。');
  }

  // 06 関数
  function func(host) {
    var b = '';
    b += box(16, 70, 130, 56, { fill: BG }) + t(81, 94, '入力（引数）', { size: 12, fill: MUTE }) + t(81, 114, '3, 4', { mono: true, bold: true });
    b += arrow(150, 98, 214, 98);
    b += box(218, 40, 204, 116, { fill: TINT, stroke: BP }) + t(320, 66, 'def area(w, h):', { mono: true, size: 13, fill: BP, bold: true });
    b += t(320, 96, 'return w * h', { mono: true, size: 13 });
    b += t(320, 134, '中身は一度書けばよい', { size: 12, fill: SOFT });
    b += arrow(426, 98, 490, 98);
    b += box(494, 70, 130, 56, { fill: BG }) + t(559, 94, '出力（戻り値）', { size: 12, fill: MUTE }) + t(559, 114, '12', { mono: true, bold: true });
    b += t(320, 186, 'area(3, 4) → 12　　area(10, 2) → 20', { mono: true, size: 13, fill: SOFT });
    shell(host, '関数', '入れて、処理して、返す', svg(640, 204, '関数は入力を受け取り、中の処理をして、結果を返す箱', b),
      '関数は「入力を受け取って、決まった処理をして、結果を返す箱」です。一度作っておけば、値を変えて何度でも呼び出せます。本編のコードはほとんどが関数の組み合わせです。');
  }

  // 08 エラーメッセージの見かた
  function traceback(host) {
    var b = '';
    b += box(16, 12, 608, 150, { fill: BG, r: 10 });
    var lines = [['Traceback (most recent call last):', MUTE], ['  File "<exec>", line 3, in <module>', SOFT], ['    print(total / count)', SOFT], ['          ~~~~~~^~~~~~~', MUTE], ['ZeroDivisionError: division by zero', WARN]];
    lines.forEach(function (l, i) { b += t(32, 40 + i * 26, l[0], { anchor: 'start', mono: true, size: 13, fill: l[1], bold: i === 4 }); });
    b += box(16, 176, 196, 64, { fill: TINT, stroke: BP, r: 10 }) + t(114, 202, '① いちばん下を読む', { bold: true, fill: BP, size: 13 }) + t(114, 224, 'エラーの種類と理由', { size: 12, fill: SOFT });
    b += box(222, 176, 196, 64, { fill: TINT, stroke: BP, r: 10 }) + t(320, 202, '② line の番号を見る', { bold: true, fill: BP, size: 13 }) + t(320, 224, 'どの行で止まったか', { size: 12, fill: SOFT });
    b += box(428, 176, 196, 64, { fill: TINT, stroke: BP, r: 10 }) + t(526, 202, '③ その行の値を確かめる', { bold: true, fill: BP, size: 13 }) + t(526, 224, 'print で中身を見る', { size: 12, fill: SOFT });
    shell(host, 'エラーメッセージ', '下から読む', svg(640, 252, 'エラーメッセージは最後の行に種類と理由、上のlineに止まった行番号が書いてある', b),
      'エラーメッセージは下から読みます。最後の行に「何が起きたか」、その上に「どの行で止まったか」が書いてあります。あとはその行の値を print して確かめるだけです。');
  }

  // 10 ループと NumPy
  function numpyFig(host) {
    var b = '';
    b += t(160, 26, 'for でひとつずつ', { bold: true, size: 13 });
    for (var i = 0; i < 4; i++) {
      var y = 44 + i * 40;
      b += box(30, y, 70, 30, { fill: BG, r: 6 }) + t(65, y + 20, String([3, 5, 2, 8][i]), { mono: true });
      b += arrow(104, y + 15, 176, y + 15, MUTE);
      b += t(140, y + 10, '×2', { mono: true, size: 11, fill: MUTE });
      b += box(180, y, 70, 30, { fill: BG, r: 6 }) + t(215, y + 20, String([6, 10, 4, 16][i]), { mono: true });
      b += t(270, y + 20, (i + 1) + '回目', { anchor: 'start', size: 11, fill: MUTE });
    }
    b += line(320, 20, 320, 210, RULE, { dash: true });
    b += t(480, 26, 'NumPy ならまとめて1回', { bold: true, size: 13, fill: BP });
    b += box(360, 44, 70, 150, { fill: TINT, stroke: BP, r: 8 });
    b += box(530, 44, 70, 150, { fill: TINT, stroke: BP, r: 8 });
    [3, 5, 2, 8].forEach(function (v, i) { b += t(395, 74 + i * 36, String(v), { mono: true }); b += t(565, 74 + i * 36, String(v * 2), { mono: true }); });
    b += arrow(436, 119, 524, 119, BP, 2.4) + t(480, 110, 'a * 2', { mono: true, size: 13, fill: BP, bold: true });
    shell(host, 'NumPy', '配列をまとめて計算', svg(640, 220, 'forで1つずつ2倍するのと、NumPyの配列をまとめて2倍するのの比較', b),
      'for ループは1つずつ計算しますが、NumPy の配列なら a * 2 の一言で全部の値をまとめて計算できます。書くのが短いうえに、数が多いときは何十倍も速くなります。');
  }

  // 11-12 表からグラフへ
  function tableToGraph(host) {
    var b = '', rows = [['month', 'sales'], ['1', '120'], ['2', '135'], ['3', '160'], ['4', '150'], ['5', '190']];
    rows.forEach(function (r, i) {
      var y = 24 + i * 30;
      b += box(20, y, 80, 30, { fill: i ? BG : TINT, stroke: i ? RULE : BP, r: 0 }) + t(60, y + 20, r[0], { mono: true, size: 12, bold: !i, fill: i ? INK : BP });
      b += box(100, y, 90, 30, { fill: i ? BG : TINT, stroke: i ? RULE : BP, r: 0 }) + t(145, y + 20, r[1], { mono: true, size: 12, bold: !i, fill: i ? INK : BP });
    });
    b += t(105, 240, 'pandas の DataFrame（表）', { size: 12, fill: MUTE });
    b += arrow(214, 110, 284, 110, BP, 2.2) + t(249, 100, '.plot()', { mono: true, size: 12, fill: BP });
    var ox = 320, oy = 200, vals = [120, 135, 160, 150, 190];
    b += line(ox, 30, ox, oy, SOFT) + line(ox, oy, 620, oy, SOFT);
    var pts = vals.map(function (v, i) { return [ox + 40 + i * 60, oy - (v - 100) * 1.6]; });
    b += '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="' + BP + '" stroke-width="2.4"/>';
    pts.forEach(function (p, i) { b += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="' + BP + '"/>' + t(p[0], oy + 18, String(i + 1), { size: 11, fill: MUTE }); });
    b += t(470, 240, '折れ線グラフ（月ごとの売上）', { size: 12, fill: MUTE });
    shell(host, '表 → グラフ', '数字の並びが形になる', svg(640, 252, '月と売上の表を折れ線グラフにした図。3月から4月だけ下がっているのがひと目でわかる', b),
      '表のままだと見落としやすい「4月だけ下がった」が、グラフにするとひと目でわかります。データを触るときは、まず表で中身を確かめ、次にグラフで形を見るのが基本です。');
  }

  // 13 ベクトル
  function vector(host) {
    var ox = 150, oy = 200, u = 34, b = '';
    for (var i = -1; i <= 7; i++) b += line(ox + i * u, oy - 5 * u, ox + i * u, oy + u, RULE, { sw: i === 0 ? 1.4 : 0.6 });
    for (var j = -1; j <= 5; j++) b += line(ox - u, oy - j * u, ox + 7 * u, oy - j * u, RULE, { sw: j === 0 ? 1.4 : 0.6 });
    function P(x, y) { return [ox + x * u, oy - y * u]; }
    var a = P(3, 1), c = P(1, 3), s = P(4, 4), o = P(0, 0);
    b += arrow(o[0], o[1], a[0], a[1], BP, 2.6) + t(a[0] + 4, a[1] + 20, 'a = [3, 1]', { mono: true, size: 13, fill: BP, bold: true, anchor: 'start' });
    b += arrow(o[0], o[1], c[0], c[1], WARN, 2.6) + t(c[0] - 6, c[1] - 8, 'b = [1, 3]', { mono: true, size: 13, fill: WARN, bold: true, anchor: 'end' });
    b += arrow(a[0], a[1], s[0], s[1], WARN, 1.4) + arrow(o[0], o[1], s[0], s[1], INK, 2.6);
    b += t(s[0] + 8, s[1] - 4, 'a + b = [4, 4]', { mono: true, size: 13, bold: true, anchor: 'start' });
    b += t(470, 60, 'ベクトル = 数のならび', { bold: true, size: 14, anchor: 'start' });
    b += t(470, 84, '= 向きと長さをもつ矢印', { size: 13, fill: SOFT, anchor: 'start' });
    b += t(470, 124, '足し算は矢印をつなぐ', { size: 13, fill: SOFT, anchor: 'start' });
    b += t(470, 148, '2倍すると同じ向きで', { size: 13, fill: SOFT, anchor: 'start' });
    b += t(470, 168, '長さが2倍', { size: 13, fill: SOFT, anchor: 'start' });
    shell(host, 'ベクトル', '矢印として見る', svg(640, 244, 'ベクトルaとbを矢印で描き、aの先にbをつなぐとa+bになる図', b),
      '[3, 1] という数のならびは、「右に3、上に1」の矢印として描けます。足し算は矢印をつなぐこと。AIでは、言葉や画像を何百個もの数のならび（ベクトル）で表します。');
  }

  // 14 内積と似ている度
  function dot(host) {
    var b = '', cases = [['同じ向き', 0, '大きいプラス', BP], ['直角', 90, 'ほぼ 0', SOFT], ['反対向き', 180, 'マイナス', WARN]];
    cases.forEach(function (c, i) {
      var cx = 110 + i * 210, cy = 110, L = 70, ang = c[1] * Math.PI / 180;
      b += box(cx - 96, 18, 192, 200, { fill: i === 0 ? TINT : SURF, stroke: i === 0 ? BP : RULE });
      b += arrow(cx - 5, cy + 30, cx - 5 + L, cy + 30, INK, 2.4);
      b += arrow(cx - 5, cy + 30, cx - 5 + L * Math.cos(ang) * 0.95, cy + 30 - L * Math.sin(ang) * 0.95 - (i === 0 ? 14 : 0), c[3], 2.4);
      b += t(cx, 44, c[0], { bold: true, size: 14 });
      b += t(cx, 186, '内積：' + c[2], { size: 13, fill: c[3], bold: true });
      b += t(cx, 206, i === 0 ? '似ている' : i === 1 ? '関係が薄い' : '逆の意味', { size: 12, fill: MUTE });
    });
    shell(host, '内積', '向きがそろうほど大きい', svg(640, 232, '2つの矢印が同じ向きなら内積は大きいプラス、直角なら0、反対ならマイナスになる図', b),
      '内積は「2つの矢印の向きがどれくらいそろっているか」を1つの数にしたものです。検索や推薦で「似ている文章」を探すときは、文章をベクトルにして、この似ている度を計算しています。');
  }

  // 15 行列で空間を動かす
  function matrix(host) {
    var b = '', u = 30;
    function panel(ox, oy, m, title, sub, hot) {
      var s = '';
      for (var i = -3; i <= 3; i++) {
        s += line(ox + i * u, oy - 3 * u, ox + i * u, oy + 3 * u, RULE, { sw: i === 0 ? 1.2 : 0.5 });
        s += line(ox - 3 * u, oy + i * u, ox + 3 * u, oy + i * u, RULE, { sw: i === 0 ? 1.2 : 0.5 });
      }
      var pts = [[0, 0], [2, 0], [2, 1], [0, 1]].map(function (p) {
        var x = m[0][0] * p[0] + m[0][1] * p[1], y = m[1][0] * p[0] + m[1][1] * p[1];
        return (ox + x * u) + ',' + (oy - y * u);
      });
      s += '<polygon points="' + pts.join(' ') + '" fill="' + (hot ? TINT : 'rgba(127,127,127,.12)') + '" stroke="' + (hot ? BP : SOFT) + '" stroke-width="2"/>';
      s += t(ox, 22, title, { bold: true, size: 13, fill: hot ? BP : INK });
      s += t(ox, oy + 3 * u + 22, sub, { mono: true, size: 12, fill: MUTE });
      return s;
    }
    b += panel(110, 130, [[1, 0], [0, 1]], 'もとの形', '[[1,0],[0,1]]', false);
    b += panel(320, 130, [[1.5, 0], [0, 2]], '引きのばす', '[[1.5,0],[0,2]]', true);
    b += panel(530, 130, [[0, -1], [1, 0]], '90度まわす', '[[0,-1],[1,0]]', true);
    shell(host, '行列', '空間を動かす機械', svg(640, 250, '同じ長方形に、引きのばす行列と90度回す行列をかけた結果', b),
      '行列をベクトルにかけると、点が別の場所へ動きます。どう動くかは行列の数字で決まり、引きのばしたり、回したりできます。ニューラルネットワークの1つの層は、この「行列で動かす」に足し算と簡単な曲げを加えたものです。');
  }

  // 17 傾きと坂を下る
  function slope(host) {
    var b = '', ox = 60, oy = 210, sx = 46, sy = 16;
    function X(x) { return ox + (x + 0) * sx; }
    function Y(y) { return oy - y * sy; }
    var d = '';
    for (var x = 0; x <= 10.01; x += 0.25) d += (x ? ' L' : 'M') + X(x).toFixed(1) + ' ' + Y(0.4 * (x - 5) * (x - 5) + 1).toFixed(1);
    b += line(ox, 20, ox, oy + 4, SOFT) + line(ox - 4, oy, 560, oy, SOFT);
    b += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="2"/>';
    b += t(560, oy + 18, 'つまみの値 w', { size: 12, fill: MUTE, anchor: 'end' });
    b += t(ox + 6, 28, 'ずれ（損失）', { size: 12, fill: MUTE, anchor: 'start' });
    var steps = [1, 2.6, 3.6, 4.2, 4.6];
    steps.forEach(function (w, i) {
      var y = 0.4 * (w - 5) * (w - 5) + 1;
      b += '<circle cx="' + X(w) + '" cy="' + Y(y) + '" r="' + (i ? 5 : 7) + '" fill="' + (i ? BP : WARN) + '" opacity="' + (0.45 + i * 0.13) + '"/>';
      if (i < steps.length - 1) {
        var w2 = steps[i + 1], y2 = 0.4 * (w2 - 5) * (w2 - 5) + 1;
        b += arrow(X(w) + 6, Y(y) + 2, X(w2) - 6, Y(y2) - 4, BP, 1.4);
      }
    });
    var w0 = 1, y0 = 0.4 * 16 + 1, k = 0.8 * (w0 - 5);
    b += line(X(w0 - 0.9), Y(y0 - k * 0.9), X(w0 + 1.1), Y(y0 + k * 1.1), WARN, { sw: 1.6, dash: true });
    b += t(X(w0) + 14, Y(y0) - 12, '傾き = マイナス → 右へ進む', { size: 12, fill: WARN, anchor: 'start', bold: true });
    b += t(X(5), Y(1) + 26, 'いちばん低い所', { size: 12, fill: BP });
    b += t(600, 70, '傾きの逆へ', { size: 13, bold: true, anchor: 'end' });
    b += t(600, 92, '少しずつ進む', { size: 13, bold: true, anchor: 'end' });
    b += t(600, 116, '＝ 勾配降下法', { size: 13, fill: BP, bold: true, anchor: 'end' });
    shell(host, '傾きと坂', '下り坂の向きがわかれば学べる', svg(640, 236, '谷の形のグラフ上で、傾きの逆向きに少しずつ進んで一番低い所に近づく図', b),
      '傾き（微分）は「つまみを少し右に回すと、ずれが増えるか減るか」を教えてくれます。傾きがマイナスなら右へ、プラスなら左へ。これを少しずつくり返すのが、AIの学習の中心にある勾配降下法です。');
  }

  // 18 点数を確率に
  function softmax(host) {
    var b = '', words = [['ねこ', 2.0, 0.61], ['いぬ', 1.2, 0.27], ['とり', 0.1, 0.09], ['さかな', -1.0, 0.03]];
    b += t(140, 24, 'モデルが出した点数', { bold: true, size: 13 });
    b += t(470, 24, '確率（合計 1）', { bold: true, size: 13, fill: BP });
    words.forEach(function (w, i) {
      var y = 44 + i * 44;
      b += t(52, y + 19, w[0], { size: 13, anchor: 'end' });
      var zero = 150, len = w[1] * 50;
      b += line(zero, 40, zero, 216, RULE);
      b += '<rect x="' + (len >= 0 ? zero : zero + len) + '" y="' + (y + 4) + '" width="' + Math.abs(len) + '" height="22" rx="4" fill="' + (len >= 0 ? SOFT : WARN) + '" opacity=".55"/>';
      b += t(zero + (len >= 0 ? len + 8 : 8), y + 20, w[1].toFixed(1), { size: 12, mono: true, anchor: 'start', fill: MUTE });
      b += t(338, y + 19, w[0], { size: 13, anchor: 'end' });
      b += growBar(350, y + 4, Math.max(4, w[2] * 260), 22, BP, i * 0.08);
      b += t(356 + w[2] * 260 + 6, y + 20, Math.round(w[2] * 100) + '%', { size: 12, mono: true, anchor: 'start', fill: BP, bold: true });
    });
    b += arrow(250, 230, 330, 230, BP) + t(290, 222, 'softmax', { mono: true, size: 12, fill: BP });
    shell(host, '点数 → 確率', 'マイナスも 0〜1 に', svg(640, 244, '次の言葉の点数をsoftmaxで確率に直すと、全部足して100%になる図', b),
      'AIが次の言葉を選ぶとき、まず候補ごとに点数を出し、softmax という計算で「足して1になる確率」に直します。点数が高いほど確率も高く、マイナスの点数でも0より大きい小さな確率になります。');
  }

  // 20 API のやりとり
  function api(host) {
    var b = '';
    b += box(16, 50, 170, 130, { fill: BG }) + t(101, 78, 'あなたのコード', { bold: true });
    b += t(101, 106, 'APIキー', { size: 12, fill: WARN, bold: true }) + t(101, 124, '環境変数から読む', { size: 12, fill: SOFT });
    b += t(101, 156, '（コードに書かない）', { size: 12, fill: MUTE });
    b += box(454, 50, 170, 130, { fill: TINT, stroke: BP }) + t(539, 78, 'AIサービス', { bold: true, fill: BP }) + t(539, 104, '（APIサーバー）', { size: 12, fill: SOFT });
    b += t(539, 138, 'キーを確かめて', { size: 12, fill: SOFT }) + t(539, 156, 'モデルで推論', { size: 12, fill: SOFT });
    b += arrow(192, 88, 448, 88, BP, 2.2);
    b += t(320, 70, 'リクエスト（JSON）', { size: 12, fill: BP, bold: true });
    b += t(320, 108, '{"model": …, "messages": [質問]}', { size: 11, mono: true, fill: SOFT });
    b += arrow(448, 146, 192, 146, INK, 2.2);
    b += t(320, 136, 'レスポンス（JSON）', { size: 12, bold: true });
    b += t(320, 168, '{"content": [答え], "usage": …}', { size: 11, mono: true, fill: SOFT });
    b += t(320, 212, 'インターネットごしに「頼む → 答えが返る」を1往復するだけ', { size: 13, fill: SOFT });
    shell(host, 'API', '頼んで、答えが返る', svg(640, 228, 'コードがAPIキーを添えてJSONで質問を送り、AIサービスがJSONで答えを返す図', b),
      'コードからAIを呼ぶのは、決まった形（JSON）で質問を送り、決まった形で答えを受け取るやりとりです。本人確認に使うAPIキーはパスワードと同じなので、コードに直接書かず、環境変数に入れておきます。');
  }

  // 22 フェーズ00の歩き方
  function walk(host) {
    var b = '', cols = [
      ['最初に読む', BP, TINT, ['13 AIのためのPython', '05 Jupyter Notebook', '06 Python環境', '04 APIとキー']],
      ['必要になったら', SOFT, SURF, ['01 開発環境', '02 Git', '08 エディター', '10 端末とシェル', '09 データ管理', '12 デバッグ']],
      ['後回しでいい', MUTE, SURF, ['03 GPUとクラウド', '07 Docker', '11 Linux', '14 国内GPU（中国）']]
    ];
    cols.forEach(function (c, i) {
      var x = 16 + i * 208;
      b += box(x, 14, 196, 246, { fill: c[2], stroke: i === 0 ? BP : RULE });
      b += t(x + 98, 42, c[0], { bold: true, fill: c[1] });
      c[3].forEach(function (s, k) {
        b += box(x + 12, 58 + k * 32, 172, 26, { fill: BG, r: 6 }) + t(x + 24, 76 + k * 32, s, { anchor: 'start', size: 12, fill: i === 2 ? MUTE : INK });
      });
    });
    shell(host, 'フェーズ00', '14本を3つに分ける', svg(640, 272, 'フェーズ00の14本を、最初に読む4本、必要になったら読む6本、後回しでいい4本に分けた図', b),
      'フェーズ00は開発者向けの道具の話が14本並んでいますが、最初から全部は要りません。左の4本でPythonを書いて動かせるようになったら、ほかは必要になったときに戻ってくれば十分です。');
  }


  // 16 場所ごとに傾きがちがう
  function tangent(host) {
    var b = '', ox = 60, oy = 210, sx = 50, sy = 16;
    function X(x) { return ox + x * sx; }
    function Y(y) { return oy - y * sy; }
    function f(w) { return 0.4 * (w - 5) * (w - 5) + 1; }
    var d = '';
    for (var x = 0; x <= 10.01; x += 0.25) d += (x ? ' L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1);
    b += line(ox, 20, ox, oy + 4, SOFT) + line(ox - 4, oy, 580, oy, SOFT);
    b += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="2"/>';
    b += t(580, oy + 18, 'つまみの値 w', { size: 12, fill: MUTE, anchor: 'end' });
    b += t(ox + 6, 28, 'ずれ（損失）', { size: 12, fill: MUTE, anchor: 'start' });
    var pts = [[2, '傾き −2.4', '右へ行くと下がる', WARN, 'start'], [5, '傾き 0', '平ら（谷底）', BP, 'middle'], [8, '傾き +2.4', '右へ行くと上がる', SOFT, 'end']];
    pts.forEach(function (p) {
      var w = p[0], y = f(w), k = 0.8 * (w - 5), r = 1.1;
      b += line(X(w - r), Y(y - k * r), X(w + r), Y(y + k * r), p[3], { sw: 2.2 });
      b += '<circle cx="' + X(w) + '" cy="' + Y(y) + '" r="6" fill="' + p[3] + '"/>';
      // 左右のラベルは谷の内側（接線と重ならない側）に、谷底のラベルは点の下に置く
      var tx = p[4] === 'end' ? X(w) - 14 : p[4] === 'start' ? X(w) + 14 : X(w);
      var ty = w === 5 ? Y(y) + 28 : Y(y) - 40;
      b += t(tx, ty, p[1], { size: 13, bold: true, fill: p[3], anchor: p[4] });
      b += t(tx, ty + 17, p[2], { size: 12, fill: SOFT, anchor: p[4] });
    });
    shell(host, '場所ごとの傾き', '曲がったグラフは、場所で傾きが変わる', svg(640, 256, '谷の形のグラフの3か所に接する直線を引き、左は傾きマイナス、谷底は0、右はプラスであることを示す図', b),
      '曲がったグラフにぴったり接する直線の傾きが、その場所での傾き（微分の値）です。左の下り坂ではマイナス、谷底では0、右の上り坂ではプラスになります。');
  }

  // 19 Σ をコードに直す
  function notation(host) {
    var b = '';
    b += box(20, 30, 250, 170, { fill: BG });
    b += t(130, 140, 'Σ', { size: 72, fill: INK });
    b += t(130, 70, 'n', { size: 20, fill: BP, bold: true });
    b += t(130, 178, 'i = 1', { size: 18, fill: WARN, bold: true });
    b += t(196, 132, 'x', { size: 30 }) + t(212, 140, 'i', { size: 16 });
    b += box(318, 92, 300, 46, { fill: SURF, r: 8 });
    var code = '<text x="330" y="121" ' + MONO + ' font-size="14" fill="' + INK + '">sum(<tspan fill="' + SOFT + '" font-weight="650">x[i]</tspan> for i in range(<tspan fill="' + BP + '" font-weight="650">n</tspan>))</text>';
    b += code;
    b += arrow(272, 115, 312, 115, SOFT, 1.8);
    b += t(468, 40, '上の n：数え終わり', { size: 13, fill: BP, bold: true });
    b += t(468, 62, '→ range(n) の n', { size: 12, fill: SOFT });
    b += t(468, 168, '下の i=1：数えはじめ', { size: 13, fill: WARN, bold: true });
    b += t(468, 190, '→ Python は 0 から数える', { size: 12, fill: SOFT });
    b += t(196, 220, '右の x_i：足すもの → x[i]', { size: 12, fill: SOFT });
    shell(host, '記号をコードに', 'Σ は合計の for 文', svg(640, 236, '合計の記号Σの、上の数・下の数・右の式が、Pythonのsumとrangeとx[i]にそれぞれ対応することを示す図', b),
      'Σ の下は数えはじめ、上は数え終わり、右は足すものです。「i を 1 から n まで動かして x_i を足す」は、Python では sum(x[i] for i in range(n)) と書けます。');
  }

  // 21 動かす場所は3つ
  function local(host) {
    var b = '', cols = [
      ['このサイト', 'ブラウザの中の Python', ['準備なしですぐ試せる', 'ファイルの読み書きは不可', '大きなライブラリは不可', 'このコースはここで完結'], TINT, BP],
      ['Google Colab', 'Google のサーバーで動く', ['Googleアカウントで使える', 'よく使うライブラリ入り', 'GPU も無料枠で試せる', '使える時間には上限あり'], SURF, SOFT],
      ['自分のパソコン', 'ターミナルから動かす', ['Python 等を入れる準備', 'ファイルの読み書き自由', 'ライブラリも自由に入る', '本編を本格的に進める場所'], BG, INK]
    ];
    cols.forEach(function (c, i) {
      var x = 16 + i * 206;
      b += box(x, 40, 192, 166, { fill: c[3], stroke: c[4] === INK ? RULE : c[4] });
      b += t(x + 96, 68, c[0], { size: 15, bold: true, fill: c[4] === SOFT ? INK : c[4] });
      b += t(x + 96, 88, c[1], { size: 11.5, fill: MUTE });
      b += line(x + 14, 100, x + 178, 100, RULE);
      c[2].forEach(function (s, j) { b += t(x + 12, 122 + j * 22, '・' + s, { size: 11.5, fill: SOFT, anchor: 'start' }); });
      if (i < 2) b += arrow(x + 194, 123, x + 204, 123, MUTE, 1.6);
    });
    b += t(16, 24, '手軽', { size: 12, fill: MUTE, anchor: 'start', bold: true });
    b += t(624, 24, '自由', { size: 12, fill: MUTE, anchor: 'end', bold: true });
    b += arrow(60, 20, 580, 20, RULE, 1.2);
    shell(host, '動かす場所', '手軽さと自由さのちがい', svg(640, 220, 'このサイト・Google Colab・自分のパソコンの3つを、手軽さと自由さで並べてくらべた図', b),
      '左ほど準備がいらず手軽で、右ほどできることが増えます。まずこのサイトかColabで試し、本編でファイルや大きなライブラリを使うようになったら、自分のパソコンに環境を作ります。');
  }

  LF.register({
    'bridge-values': values,
    'bridge-list-index': listIndex,
    'bridge-dict': dict,
    'bridge-if-flow': ifFlow,
    'bridge-function': func,
    'bridge-traceback': traceback,
    'bridge-numpy': numpyFig,
    'bridge-table-to-graph': tableToGraph,
    'bridge-vector': vector,
    'bridge-dot': dot,
    'bridge-matrix': matrix,
    'bridge-slope': slope,
    'bridge-tangent': tangent,
    'bridge-notation': notation,
    'bridge-local': local,
    'bridge-softmax': softmax,
    'bridge-api': api,
    'bridge-walk': walk
  });
})();
