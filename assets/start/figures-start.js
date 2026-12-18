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

  // 01 決まりを書く vs 例を見せる
  function rulesVsExamples(host) {
    var b = '';
    b += box(16, 16, 296, 208) + t(164, 44, '① 決まりを書く', { bold: true });
    b += t(164, 68, '人が決まりを全部書く', { size: 12, fill: MUTE });
    b += box(40, 84, 248, 84, { fill: BG });
    b += t(56, 110, 'もし「耳がとがっている」', { anchor: 'start', size: 13, fill: SOFT });
    b += t(56, 132, 'で「ひげがある」なら', { anchor: 'start', size: 13, fill: SOFT });
    b += t(56, 154, '→ ねこ', { anchor: 'start', size: 13, fill: SOFT });
    b += t(164, 200, '耳が折れたねこは？ 決まりが追いつかない', { size: 12, fill: WARN });
    b += box(328, 16, 296, 208, { fill: TINT, stroke: BP });
    b += t(476, 44, '② 例を見せる（今のAI）', { bold: true, fill: BP });
    b += t(476, 68, '人は答えつきの写真を見せるだけ', { size: 12, fill: MUTE });
    var labels = ['ねこ', 'いぬ', 'ねこ', 'いぬ', 'ねこ'];
    for (var i = 0; i < 5; i++) {
      b += box(348 + i * 52, 88, 44, 44, { fill: BG, r: 8 }) + t(370 + i * 52, 115, labels[i], { size: 11, fill: SOFT });
    }
    b += arrow(476, 140, 476, 164, BP);
    b += t(476, 186, 'コンピュータが見分けかたのコツを見つける', { size: 13, bold: true, fill: BP });
    b += t(476, 208, 'はじめて見る写真にも答えられる', { size: 12, fill: SOFT });
    shell(host, '2つの教えかた', 'AIのいちばん大事な考えかた', svg(640, 240, '決まりを書くやり方と、例を見せるAIのやり方のくらべ', b),
      '左は、人が決まりを全部書くやり方。右は、答えつきの例をたくさん見せて、コンピュータにコツを見つけさせるやり方です。今のAIのほとんどは右のやり方です。');
  }

  // 02 機械学習の流れ
  function mlFlow(host) {
    var b = '';
    var xs = [16, 176, 336, 496], names = ['データ', '学習', 'モデル', '予測'], subs = ['答えつきの例', 'コツを見つける', 'コツが入った箱', '新しいものに答える'];
    for (var i = 0; i < 4; i++) {
      var hot = i === 2;
      b += box(xs[i], 60, 128, 96, { fill: hot ? TINT : SURF, stroke: hot ? BP : RULE });
      b += t(xs[i] + 64, 100, names[i], { bold: true, fill: hot ? BP : INK });
      b += t(xs[i] + 64, 126, subs[i], { size: 12, fill: SOFT });
      if (i < 3) b += arrow(xs[i] + 132, 108, xs[i + 1] - 6, 108);
    }
    b += t(16, 40, '例：めいわくメール1万通と、ふつうのメール1万通', { anchor: 'start', size: 12, fill: MUTE });
    b += t(634, 190, '「このメールは、めいわくメール？」', { size: 12, fill: MUTE, anchor: 'end' });
    b += arrow(560, 176, 560, 160, MUTE);
    shell(host, '機械学習の流れ', 'データ → 学習 → モデル → 予測', svg(640, 210, '例から学習してモデルを作り、新しいものに予測を出す流れ', b),
      '答えつきの例（データ）をたくさん集め、学習でコツを見つけます。コツが入った箱がモデルです。新しいものが来たら、モデルが答え（予測）を出します。');
  }

  // 03 学習と推論
  function trainInfer(host) {
    var b = '';
    function side(x, title, sub, rows, hot) {
      var s = box(x, 16, 296, 200, hot ? { fill: TINT, stroke: BP } : { fill: SURF });
      s += t(x + 148, 46, title, { bold: true, fill: hot ? BP : INK });
      s += t(x + 148, 70, sub, { size: 12, fill: MUTE });
      for (var i = 0; i < rows.length; i++) {
        s += t(x + 20, 104 + i * 28, rows[i][0], { anchor: 'start', size: 12, fill: MUTE }) + t(x + 88, 104 + i * 28, rows[i][1], { anchor: 'start', size: 13, fill: SOFT });
      }
      return s;
    }
    b += side(16, '学習（勉強する時間）', 'テスト勉強', [['いつ', 'AIを作るとき、先にまとめて'], ['見るもの', 'ものすごい量の例'], ['大変さ', 'とても大変'], ['AIの中身', '変わる（つまみが動く）']], false);
    b += side(328, '推論（使う時間）', 'テスト本番', [['いつ', 'わたしたちが質問するたび'], ['見るもの', 'いまの質問と会話'], ['大変さ', '勉強よりずっと軽い'], ['AIの中身', '変わらない']], true);
    shell(host, '学習と推論', '勉強する時間と、使う時間', svg(640, 232, '学習と推論のちがいのくらべ', b),
      '学習は、AIを作るときに先にまとめてすませる大変な勉強。推論は、できあがったAIで答えを出すことです。チャットAIに質問しているときに動いているのは推論です。');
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
    // 回されているつまみ（線）をひとつ強調
    b += '<line x1="230" y1="100" x2="400" y2="130" stroke="' + BP + '" stroke-width="2"><animate attributeName="stroke-width" values="1;5;2;4;1" dur="5s" repeatCount="indefinite"/></line>';
    L.forEach(function (col) {
      col[1].forEach(function (y) { b += '<circle cx="' + col[0] + '" cy="' + y + '" r="13" fill="' + BG + '" stroke="' + SOFT + '" stroke-width="1.4"/>'; });
    });
    b += t(60, 234, '入れる', { size: 12, fill: MUTE }) + t(310, 234, '線の1本1本に「つまみ」がある', { size: 12, fill: BP }) + t(560, 234, '答え', { size: 12, fill: MUTE });
    shell(host, 'AIの中身', 'つまみのかたまり', svg(640, 250, '丸と線でできたあみ。線ごとに回せるつまみがある', b),
      '丸と丸をつなぐ線の1本1本に、つまみがあります。答えがずれたら、ずれが小さくなるほうへ、つまみを全部少しずつ回す。これを何回もくりかえすのが学習です。');
  }

  // 05 つづき当て
  function nextWord(host) {
    var b = '', cands = [['おじいさんと', 0.46], ['おばあさんが', 0.22], ['ひとりの', 0.14], ['小さな', 0.10], ['…ほか', 0.08]];
    b += box(16, 20, 180, 64, { fill: SURF }) + t(106, 46, 'むかしむかし、', { bold: true }) + t(106, 70, 'あるところに', { bold: true });
    b += arrow(200, 52, 234, 52);
    b += t(244, 30, 'つぎに来そうな言葉と、その来やすさ（数字はイメージ）', { anchor: 'start', size: 12, fill: MUTE });
    cands.forEach(function (c, i) {
      var y = 46 + i * 34, w = Math.round(c[1] * 520);
      b += t(330, y + 15, c[0], { anchor: 'end', size: 13, fill: i === 0 ? BP : SOFT, bold: i === 0 });
      b += '<rect x="340" y="' + y + '" width="250" height="20" rx="4" fill="' + SURF + '"/>';
      b += growBar(340, y, Math.min(250, w), 20, i === 0 ? BP : TINT2, 0.05 + i * 0.08);
      b += t(600, y + 15, Math.round(c[1] * 100) + '%', { anchor: 'start', size: 12, fill: MUTE });
    });
    b += t(330, 238, '1つ選んでくっつけ、また次を当てる。くりかえすと文章になる', { size: 12, fill: SOFT });
    shell(host, 'つづき当てゲーム', 'ChatGPTの中で起きていること', svg(640, 250, 'ここまでの文から、次に来そうな言葉の候補と来やすさを出している図', b),
      'チャットAIは、ここまでの文章を見て「次に来そうな言葉」を当て、1つ選んでくっつけます。長い返事も、この1歩のくりかえしでできています。');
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
    b += t(320, 160, '区切りかたはAIによってちがう（この図はイメージ）', { size: 12, fill: MUTE });
    b += t(320, 186, 'AIは、この「かけら（トークン）」で読んだり書いたりする', { size: 13, fill: SOFT });
    shell(host, 'トークン', '文章のかけら', svg(640, 200, '文章が小さなかけらに分けられている図', b),
      'AIは文章を、トークンという小さなかけらに分けてあつかいます。かけら1つは1文字とはかぎらず、区切りかたはAIによって変わります。');
  }

  // 07 それっぽさと正しさ
  function plausible(host) {
    var b = '';
    b += box(16, 16, 296, 176, { fill: SURF });
    b += t(164, 46, 'AIが得意なこと', { bold: true });
    b += t(164, 82, '文として自然か', { size: 15, fill: BP, bold: true });
    b += t(164, 108, '（それっぽさ）', { size: 12, fill: MUTE });
    b += t(164, 150, '自然な文なら、まちがいでも', { size: 12, fill: SOFT });
    b += t(164, 170, '自信ありげに出てくることがある', { size: 12, fill: SOFT });
    b += box(328, 16, 296, 176, { fill: BG, stroke: WARN, dash: true });
    b += t(476, 46, 'あなたがたしかめること', { bold: true });
    b += t(476, 82, '本当のことか', { size: 15, fill: WARN, bold: true });
    b += t(476, 108, '（正しさ）', { size: 12, fill: MUTE });
    b += t(476, 150, '数字・日付・名前・お店のことは', { size: 12, fill: SOFT });
    b += t(476, 170, '元の情報で見直す', { size: 12, fill: SOFT });
    shell(host, '知ったかぶりに注意', 'それっぽい ≠ 正しい', svg(640, 208, '文として自然かどうかと、本当のことかどうかは別物という図', b),
      'AIは「自然な文」を作るのが得意ですが、それが本当のことかどうかは別の話です。それらしいまちがいをハルシネーションとよびます。大事なことほど、元の情報でたしかめましょう。');
  }

  // 08 たのみかたの3つのコツ
  function promptParts(host) {
    var b = '', parts = [['なにがしたいか', '何のため？', '夕ごはんを20分で作りたい'], ['条件', '守ってほしいこと', '冷蔵庫の3つだけ・からくない'], ['どんな形で', '答えの形', '作りかたを5行くらいで2つ']];
    parts.forEach(function (p, i) {
      var y = 14 + i * 48;
      b += box(16, y, 140, 38, { fill: TINT, stroke: BP, r: 8 }) + t(86, y + 24, p[0], { bold: true, fill: BP });
      b += t(172, y + 24, p[1], { anchor: 'start', size: 13, fill: MUTE });
      b += t(312, y + 24, p[2], { anchor: 'start', size: 13, fill: SOFT });
    });
    shell(host, 'たのみかたの3つのコツ', '全部そろわなくてもOK', svg(640, 160, 'AIへのたのみかたに入れると効く3つのことと、その例', b),
      'たのみかたに迷ったら、この3つを思い出してください。全部そろえなくても、足りないと思ったものを1つたすだけで、答えが変わります。');
  }

  // 09 名前シール（変数）
  function nameLabel(host) {
    var b = '';
    function item(x, val, name) {
      var s = box(x, 70, 200, 90, { fill: SURF });
      s += t(x + 100, 124, val, { size: 24, bold: true });
      s += '<path d="M' + (x + 20) + ' 54 h120 l18 14 l-18 14 h-120 z" fill="' + TINT + '" stroke="' + BP + '" stroke-width="1.4"/>';
      s += t(x + 80, 73, name, { size: 14, bold: true, fill: BP });
      return s;
    }
    b += item(40, '3', 'apples');
    b += item(340, '"はなこ"', 'name');
    b += t(140, 192, 'apples = 3', { size: 14, fill: SOFT });
    b += t(440, 192, 'name = "はなこ"', { size: 14, fill: SOFT });
    b += t(320, 30, '= は「右のものに、左の名前シールをはる」', { size: 13, fill: MUTE });
    shell(host, '変数', '名前シール', svg(640, 210, '3という数に apples、はなこという文字に name という名前シールをはった図', b),
      '= の左が名前、右が中身です。一度シールをはれば、あとは apples や name と書くだけで中身を使えます。');
  }

  // 10 言葉をつないで文にする
  function chain(host) {
    var b = '', ws = ['わたし', 'は', 'ねこ', 'が', '好き', '。'], x = 20;
    b += t(320, 28, '「わたし」から始めて、次の言葉を当ててはくっつける', { size: 13, fill: MUTE });
    ws.forEach(function (w, i) {
      var bw = 24 + w.length * 16;
      b += box(x, 56, bw, 42, { fill: i === 0 ? SURF : TINT, stroke: i === 0 ? RULE : BP, r: 8 }) + t(x + bw / 2, 83, w, { size: 15, bold: i === 0 });
      if (i < ws.length - 1) {
        b += arrow(x + bw + 4, 77, x + bw + 44, 77, BP);
        b += t(x + bw + 24, 118, '当てる', { size: 11, fill: MUTE });
      }
      x += bw + 48;
    });
    b += t(320, 150, '当てかた：読んだ文章の中で、その言葉のあとにいちばん多く来た言葉', { size: 12, fill: SOFT });
    shell(host, 'つづき当てマシン', '1語ずつつないで文を作る', svg(640, 166, 'わたし、は、ねこ、が、好き、。と、言葉を1つずつ当ててつないでいく図', b),
      'このレッスンで作るマシンの動き方です。本物のチャットAIも、考えかたは同じです。');
  }

  // 11 入れた文章のゆくえ
  function safeInput(host) {
    var b = '';
    b += box(16, 30, 150, 96, { fill: SURF }) + t(91, 70, 'あなたの', { size: 13 }) + t(91, 92, 'スマホ・パソコン', { size: 13 });
    b += arrow(172, 78, 300, 78, SOFT) + t(236, 66, 'インターネット', { size: 12, fill: MUTE });
    b += box(306, 30, 150, 96, { fill: SURF }) + t(381, 70, 'AIの会社の', { size: 13 }) + t(381, 92, 'コンピュータ', { size: 13 });
    b += box(476, 14, 148, 58, { fill: TINT, stroke: BP }) + t(550, 38, '入れてOK', { size: 13, bold: true, fill: BP }) + t(550, 58, '料理・勉強・天気', { size: 12, fill: SOFT });
    b += box(476, 84, 148, 58, { fill: BG, stroke: WARN, dash: true }) + t(550, 108, '入れない', { size: 13, bold: true, fill: WARN }) + t(550, 128, 'パスワード・住所', { size: 12, fill: SOFT });
    b += t(320, 170, '「知らない人に見られても大丈夫？」と聞いてから入れる', { size: 13, fill: SOFT });
    shell(host, '入れた文章のゆくえ', '自分のスマホだけで終わらない', svg(640, 186, '入れた文章がインターネットを通ってAIの会社のコンピュータに届く図', b),
      'チャットAIに入れた文章は、AIの会社のコンピュータに送られます。ひみつの番号や、だれのことかわかる情報は入れないようにしましょう。');
  }

  // 12 次の行き先
  function roadmap(host) {
    var b = '', goals = [['仕事でAIをうまく使う', 'フェーズ11 LLMエンジニアリング'], ['AIのしくみを基礎から', 'フェーズ01 → 02 → 03'], ['ChatGPTのようなしくみを作る', 'フェーズ07 → 10'], ['自分で動くAIを作る', 'フェーズ14 エージェント']];
    b += box(16, 98, 112, 56, { fill: SURF }) + t(72, 122, '超入門', { bold: true }) + t(72, 142, '（ここ）', { size: 12, fill: MUTE });
    b += arrow(132, 126, 158, 126, BP);
    b += box(162, 98, 128, 56, { fill: TINT, stroke: BP }) + t(226, 122, 'つなぎコース', { bold: true, fill: BP }) + t(226, 142, '本編への準備', { size: 12, fill: SOFT });
    goals.forEach(function (g, i) {
      var y = 16 + i * 56;
      b += arrow(294, 126, 322, y + 24, RULE);
      b += box(326, y, 298, 46, { fill: SURF, r: 10 });
      b += t(340, y + 20, g[0], { anchor: 'start', size: 13, bold: true });
      b += t(340, y + 38, g[1], { anchor: 'start', size: 12, fill: MUTE });
    });
    shell(host, 'つぎの行き先', 'つなぎコースから、やってみたいことへ', svg(640, 240, '超入門のあと、つなぎコースを通って4つの目的別の入口へ進む図', b),
      'どこから入っても大丈夫です。迷ったら、いちばん「やってみたい」と思えるものを選んでください。学習の記録はブラウザに残るので、寄り道しても続きから戻れます。');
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
    'start-name-label': nameLabel,
    'start-chain': chain,
    'start-safe-input': safeInput,
    'start-roadmap': roadmap
  });
})();
