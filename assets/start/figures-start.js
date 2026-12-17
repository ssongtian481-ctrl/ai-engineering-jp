/* figures-start.js — 「はじめてのAI（超入門）」コースの図（日本語版オリジナル）。
   原典の図（assets/figures/）とは別のファイル。lesson-figures.js の後に読み込み、
   window.LF.register で登録する。依存なし、ES5、色はサイトのCSS変数に従う。 */
(function () {
  'use strict';
  var LF = window.LF;
  if (!LF) { return; }

  var BP = 'var(--blueprint,#10a37f)';
  var TINT = 'var(--blueprint-tint,rgba(16,163,127,.10))';
  var TINT2 = 'var(--blueprint-tint-strong,rgba(16,163,127,.22))';
  var INK = 'var(--ink,#0d0d0d)';
  var SOFT = 'var(--ink-soft,#4a4a4a)';
  var MUTE = 'var(--ink-mute,#6e6e73)';
  var RULE = 'var(--rule-soft,rgba(0,0,0,.14))';
  var WARN = 'var(--warn,#b8870f)';
  var BG = 'var(--bg,#fff)';
  var SURF = 'var(--bg-surface,#f7f7f8)';
  var FONT = 'font-family="inherit"';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" ' + FONT + ' font-size="' + (o.size || 14) + '" fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.bold ? ' font-weight="650"' : '') + '>' + esc(s) + '</text>';
  }
  function box(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 12 : o.r) + '" fill="' + (o.fill || SURF) + '" stroke="' + (o.stroke || RULE) + '" stroke-width="' + (o.sw || 1.2) + '"' + (o.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
  }
  function arrow(x1, y1, x2, y2, color) {
    var c = color || SOFT, a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    var p1 = (x2 - L * Math.cos(a - 0.45)) + ' ' + (y2 - L * Math.sin(a - 0.45));
    var p2 = (x2 - L * Math.cos(a + 0.45)) + ' ' + (y2 - L * Math.sin(a + 0.45));
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + p1 + ' L' + x2 + ' ' + y2 + ' L' + p2 + '" fill="none" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function svg(w, h, label, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + esc(label) + '" style="max-width:' + w + 'px;display:block;margin:0 auto">' + body + '</svg>';
  }
  function shell(host, label, sub, s, cap) {
    host.innerHTML = '<div class="lf"><div class="lf-head"><span class="lf-label">' + esc(label) + '</span><span>' + esc(sub) + '</span></div>' +
      '<div class="lf-body"><div class="lf-out">' + s + '</div></div><div class="lf-cap">' + esc(cap) + '</div></div>';
  }
  // 横棒が伸びるアニメーション（SMIL）
  // 棒を一度だけ伸ばす。アニメーションを減らす設定のときや、アニメーションが動かない環境では最終の長さで表示する
  function growBar(x, y, w, h, fill, delay) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var anim = still ? '' : '<animate attributeName="width" values="0;0;' + w + '" keyTimes="0;' + (delay / (delay + 0.3)).toFixed(3) + ';1" dur="' + (1.2 + delay * 4).toFixed(2) + 's" fill="freeze"/>';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '">' + anim + '</rect>';
  }

  // 01 ルールを書く vs 例から学ぶ
  function rulesVsExamples(host) {
    var b = '';
    b += box(16, 16, 296, 208) + t(164, 44, '昔ながらのプログラム', { bold: true });
    b += t(164, 68, '人がルールを全部書く', { size: 12, fill: MUTE });
    b += box(40, 84, 248, 84, { fill: BG });
    b += t(56, 110, 'もし「耳がとがっている」', { anchor: 'start', size: 13, fill: SOFT });
    b += t(56, 132, 'かつ「ひげがある」なら', { anchor: 'start', size: 13, fill: SOFT });
    b += t(56, 154, '→ ねこ', { anchor: 'start', size: 13, fill: SOFT });
    b += t(164, 200, '例外が出るたびにルールを足す', { size: 12, fill: WARN });
    b += box(328, 16, 296, 208, { fill: TINT, stroke: BP });
    b += t(476, 44, 'AI（機械学習）', { bold: true, fill: BP });
    b += t(476, 68, '人は例を見せるだけ', { size: 12, fill: MUTE });
    var labels = ['ねこ', 'いぬ', 'ねこ', 'いぬ', 'ねこ'];
    for (var i = 0; i < 5; i++) {
      b += box(348 + i * 52, 88, 44, 44, { fill: BG, r: 8 }) + t(370 + i * 52, 115, labels[i], { size: 11, fill: SOFT });
    }
    b += arrow(476, 140, 476, 164, BP);
    b += t(476, 186, 'コンピュータが「くせ」を見つける', { size: 13, bold: true, fill: BP });
    b += t(476, 208, '見たことのない写真にも答えられる', { size: 12, fill: SOFT });
    shell(host, 'ルール vs 例', 'AIのいちばん大事な考え方', svg(640, 240, 'ルールを書くプログラムと、例から学ぶAIの比較', b),
      '左は人がルールを書き切る方法、右はたくさんの例を見せてコンピュータにくせを見つけさせる方法です。今のAIのほとんどは右のやり方で作られています。');
  }

  // 02 機械学習の流れ
  function mlFlow(host) {
    var b = '';
    var xs = [16, 176, 336, 496], names = ['例（データ）', '学習', 'モデル', '予測'], subs = ['答えつきの例', 'くせを探す', 'くせが入った箱', '新しい入力に答える'];
    for (var i = 0; i < 4; i++) {
      var hot = i === 2;
      b += box(xs[i], 60, 128, 96, { fill: hot ? TINT : SURF, stroke: hot ? BP : RULE });
      b += t(xs[i] + 64, 100, names[i], { bold: true, fill: hot ? BP : INK });
      b += t(xs[i] + 64, 126, subs[i], { size: 12, fill: SOFT });
      if (i < 3) b += arrow(xs[i] + 132, 108, xs[i + 1] - 6, 108);
    }
    b += t(80, 40, '例: 迷惑メール1万通＋ふつうのメール1万通', { anchor: 'start', size: 12, fill: MUTE });
    b += t(634, 190, '「このメールは迷惑メール？」', { size: 12, fill: MUTE, anchor: 'end' });
    b += arrow(560, 176, 560, 160, MUTE);
    shell(host, '機械学習の流れ', '例 → 学習 → モデル → 予測', svg(640, 210, '例から学習してモデルを作り、新しい入力に予測を出す流れ', b),
      '答えつきの例をたくさん集め、学習でくせを見つけます。くせが入った箱を「モデル」と呼び、新しい入力が来たらモデルが答え（予測）を出します。');
  }

  // 03 学習と推論
  function trainInfer(host) {
    var b = '';
    b += box(16, 16, 296, 200, { fill: SURF });
    b += t(164, 46, '学習（トレーニング）', { bold: true });
    b += t(164, 70, '教科書で勉強する時間', { size: 12, fill: MUTE });
    var rows = [['いつ', 'モデルを作るときに、まとめて'], ['量', 'とても大量の例'], ['重さ', '多くの計算機と時間'], ['結果', 'モデルの中身が変わる']];
    for (var i = 0; i < rows.length; i++) {
      b += t(40, 104 + i * 28, rows[i][0], { anchor: 'start', size: 12, fill: MUTE }) + t(86, 104 + i * 28, rows[i][1], { anchor: 'start', size: 13, fill: SOFT });
    }
    b += box(328, 16, 296, 200, { fill: TINT, stroke: BP });
    b += t(476, 46, '推論（使うとき）', { bold: true, fill: BP });
    b += t(476, 70, 'テスト本番で答える時間', { size: 12, fill: MUTE });
    var rows2 = [['いつ', 'あなたが質問するたびに'], ['量', '1件ずつ'], ['重さ', '学習よりずっと軽い'], ['結果', 'モデルの中身は変わらない']];
    for (var j = 0; j < rows2.length; j++) {
      b += t(352, 104 + j * 28, rows2[j][0], { anchor: 'start', size: 12, fill: MUTE }) + t(398, 104 + j * 28, rows2[j][1], { anchor: 'start', size: 13, fill: SOFT });
    }
    shell(host, '学習と推論', '作る時間と使う時間', svg(640, 232, '学習と推論のちがいの比較表', b),
      '学習はモデルを作るときにまとめて行う重い作業、推論はできあがったモデルを使って答えを出す作業です。ふだんチャットAIに質問しているときに動いているのは推論です。');
  }

  // 04 つまみのかたまり
  function knobs(host) {
    var b = '', L = [[60, [70, 130, 190]], [230, [50, 100, 150, 200]], [400, [70, 130, 190]], [560, [130]]];
    for (var a = 0; a < L.length - 1; a++) {
      L[a][1].forEach(function (y1) {
        L[a + 1][1].forEach(function (y2) {
          b += '<line x1="' + L[a][0] + '" y1="' + y1 + '" x2="' + L[a + 1][0] + '" y2="' + y2 + '" stroke="' + RULE + '" stroke-width="1.2"/>';
        });
      });
    }
    // 調整されるつなぎ目をひとつ強調
    b += '<line x1="230" y1="100" x2="400" y2="130" stroke="' + BP + '" stroke-width="2"><animate attributeName="stroke-width" values="1;5;2;4;1" dur="5s" repeatCount="indefinite"/></line>';
    L.forEach(function (col) {
      col[1].forEach(function (y) { b += '<circle cx="' + col[0] + '" cy="' + y + '" r="13" fill="' + BG + '" stroke="' + SOFT + '" stroke-width="1.4"/>'; });
    });
    b += t(60, 234, '入力', { size: 12, fill: MUTE }) + t(310, 234, 'つなぎ目ごとに「つまみ」（パラメータ）がある', { size: 12, fill: BP }) + t(560, 234, '出力', { size: 12, fill: MUTE });
    shell(host, 'ニューラルネットワーク', 'つまみのかたまり', svg(640, 250, '丸と線でできたネットワーク。線ごとに調整できるつまみがある', b),
      '丸と丸をつなぐ線の一本一本に、強さを決める「つまみ」があります。答えがずれたら、ずれが小さくなる向きに全部のつまみを少しずつ回す。これを何度もくり返すのが学習です。');
  }

  // 05 次の言葉あて
  function nextWord(host) {
    var b = '', cands = [['暑い', 0.38], ['いい天気', 0.27], ['寒い', 0.17], ['眠い', 0.10], ['…ほか', 0.08]];
    b += box(16, 24, 200, 52, { fill: SURF }) + t(116, 56, '今日はとても', { bold: true });
    b += arrow(222, 50, 256, 50);
    b += t(264, 30, '次に来そうな言葉と、その見込み（数字はイメージ）', { anchor: 'start', size: 12, fill: MUTE });
    cands.forEach(function (c, i) {
      var y = 46 + i * 34, w = Math.round(c[1] * 520);
      b += t(330, y + 15, c[0], { anchor: 'end', size: 13, fill: i === 0 ? BP : SOFT, bold: i === 0 });
      b += '<rect x="340" y="' + y + '" width="250" height="20" rx="4" fill="' + SURF + '"/>';
      b += growBar(340, y, Math.min(250, w), 20, i === 0 ? BP : TINT2, 0.05 + i * 0.08);
      b += t(600, y + 15, Math.round(c[1] * 100) + '%', { anchor: 'start', size: 12, fill: MUTE });
    });
    b += t(330, 238, '1つ選んで文にくっつけ、また次を当てる。これをくり返して文章になる', { size: 12, fill: SOFT });
    shell(host, '次の言葉あて', 'ChatGPTの中で起きていること', svg(640, 250, 'ここまでの文から、次に来る言葉の候補と見込みを出している図', b),
      'チャットAIは、ここまでの文章を見て「次に来る言葉」の見込みを計算し、1つ選んでくっつけます。長い返事も、この1歩をくり返して作られています。');
  }

  // 06 トークン
  function tokens(host) {
    var b = '', parts = ['わたし', 'は', 'ラーメン', 'が', '大', '好き', 'です', '。'];
    var x = 88;
    b += t(320, 34, '「わたしはラーメンが大好きです。」', { bold: true });
    parts.forEach(function (p, i) {
      var w = 20 + p.length * 16;
      b += box(x, 60, w, 40, { fill: i % 2 ? TINT : SURF, stroke: i % 2 ? BP : RULE, r: 8 }) + t(x + w / 2, 86, p, { size: 15 });
      b += t(x + w / 2, 124, String(i + 1), { size: 11, fill: MUTE });
      x += w + 8;
    });
    b += t(320, 160, '区切りかたはモデルごとにちがう（この図はイメージ）', { size: 12, fill: MUTE });
    b += t(320, 186, 'AIはこの「かけら（トークン）」の単位で読み、書き、数を数える', { size: 13, fill: SOFT });
    shell(host, 'トークン', '文章のかけら', svg(640, 200, '文章が小さなかけらに分けられている図', b),
      'AIは文章を文字そのままではなく、トークンという小さなかけらに分けて扱います。日本語では1文字が1トークンとは限らず、区切りかたはモデルによって変わります。');
  }

  // 07 もっともらしさと正しさ
  function plausible(host) {
    var b = '';
    b += box(16, 16, 296, 176, { fill: SURF });
    b += t(164, 46, 'AIが見ているもの', { bold: true });
    b += t(164, 82, '文として自然か', { size: 15, fill: BP, bold: true });
    b += t(164, 108, '（もっともらしさ）', { size: 12, fill: MUTE });
    b += t(164, 150, '自然な文なら、まちがいでも', { size: 12, fill: SOFT });
    b += t(164, 170, '自信ありげに出てくることがある', { size: 12, fill: SOFT });
    b += box(328, 16, 296, 176, { fill: BG, stroke: WARN, dash: true });
    b += t(476, 46, 'あなたが確かめるもの', { bold: true });
    b += t(476, 82, '事実として正しいか', { size: 15, fill: WARN, bold: true });
    b += t(476, 108, '（正しさ）', { size: 12, fill: MUTE });
    b += t(476, 150, '数字・日付・人名・出典は', { size: 12, fill: SOFT });
    b += t(476, 170, '元の情報で確認する', { size: 12, fill: SOFT });
    shell(host, 'ハルシネーション', 'もっともらしさ ≠ 正しさ', svg(640, 208, '文として自然かどうかと、事実として正しいかどうかは別物という図', b),
      'AIは「自然な文章」を作るのが得意ですが、それが事実かどうかは別の話です。もっともらしいまちがいをハルシネーションと呼びます。大事な情報ほど元の情報で確かめましょう。');
  }

  // 08 プロンプトの部品
  function promptParts(host) {
    var b = '', parts = [['役割', 'だれとして答える？', 'ベテランの料理人として'], ['目的', '何のため？', '平日の夕飯を早く作りたい'], ['条件', '守ってほしいこと', '材料は冷蔵庫の3つ、20分以内'], ['形式', 'どんな形で？', '手順を5行以内の箇条書きで'], ['例', 'お手本', '「1. 玉ねぎを切る」の調子で']];
    parts.forEach(function (p, i) {
      var y = 14 + i * 44;
      b += box(16, y, 96, 36, { fill: TINT, stroke: BP, r: 8 }) + t(64, y + 23, p[0], { bold: true, fill: BP });
      b += t(128, y + 23, p[1], { anchor: 'start', size: 13, fill: MUTE });
      b += t(300, y + 23, p[2], { anchor: 'start', size: 13, fill: SOFT });
    });
    shell(host, 'プロンプトの部品', '全部入れなくてもOK', svg(640, 236, 'プロンプトに入れると効く5つの部品と例', b),
      '頼みかたに迷ったら、この5つを思い出してください。全部そろえる必要はなく、足りないと感じたものを1つ足すだけでも答えが変わります。');
  }

  // 12 目的別の行き先
  function roadmap(host) {
    var b = '', goals = [['仕事でAIを使いこなす', 'フェーズ11 LLMエンジニアリング'], ['AIの仕組みを基礎から', 'フェーズ01 → 02 → 03'], ['ChatGPTのような仕組みを作る', 'フェーズ07 → 10'], ['自分で動くAIを作る', 'フェーズ14 エージェント']];
    b += box(16, 98, 150, 56, { fill: TINT, stroke: BP }) + t(91, 122, 'この超入門', { bold: true, fill: BP }) + t(91, 142, 'を終えたら', { size: 12, fill: SOFT });
    goals.forEach(function (g, i) {
      var y = 16 + i * 56;
      b += arrow(170, 126, 236, y + 24, RULE);
      b += box(240, y, 384, 46, { fill: SURF, r: 10 });
      b += t(256, y + 20, g[0], { anchor: 'start', size: 13, bold: true });
      b += t(256, y + 38, g[1], { anchor: 'start', size: 12, fill: MUTE });
    });
    shell(host, '次の行き先', '目的で選ぶ', svg(640, 240, 'この超入門のあとに進む4つの目的別ルート', b),
      'どこから入っても大丈夫です。迷ったら、いちばん「やってみたい」と思えるものを選んでください。学習の記録はブラウザに残るので、途中で寄り道しても続きから戻れます。');
  }

  LF.register({
    'start-rules-vs-examples': rulesVsExamples,
    'start-ml-flow': mlFlow,
    'start-train-vs-infer': trainInfer,
    'start-knobs': knobs,
    'start-next-word': nextWord,
    'start-tokens': tokens,
    'start-plausible': plausible,
    'start-prompt-parts': promptParts,
    'start-roadmap': roadmap
  });
})();
