# -*- coding: utf-8 -*-
"""「つなぎコース（本編への準備）」の中身（日本語版オリジナル教材）。

超入門「はじめてのAI」を終えた人が、本編のフェーズ00・01で止まらないように、
Python・データ・図で分かる数学・AIを呼ぶコードを先に体験するコース。
原典の翻訳ではなく、日本語版のために書き下ろしたレッスン。
ページは tools/build_start_course.py がこのファイルから作る。
本文は HTML の断片。図は {{fig:名前}}、Python のコードは次の3種類で差し込む。
    {{code:名前}}  ブラウザで実行できるコード（同じページの前の実行できるコードを引き継ぐ）
    {{solo:名前}}  ブラウザで実行できるが、前のコードを引き継がず、後ろにも引き継がれないコード（わざとエラーを出す例など）
    {{show:名前}}  見せるだけで実行ボタンを付けないコード（ブラウザでは動かないもの）
"""

P = '../../phases/'  # レッスンページ（bridge/NN-…/index.html）から本編への相対パス

COURSE = {
    'dir': 'bridge',
    'title': 'つなぎコース（本編への準備）',
    'short': 'つなぎコース',
    'nav_mark': '→',
    'minutes': 10,
    'hook': '超入門のあと、本編に入る前の準備運動。Pythonの基本、表とグラフ、図で分かる数学、AIを呼ぶコードを、ブラウザで動かしながら1本10分ほどで身につけます。',
    'description': '超入門を終えた人が本編でつまずかないための準備コース。Pythonの基本（変数・リスト・辞書・if・for・関数・エラーの読みかた）、NumPyとpandasとグラフ、ベクトル・内積・行列・傾き・確率を図で、APIでAIを呼ぶしくみ、本編フェーズ00の歩き方まで、19本で学べます。すべてブラウザで実行でき、無料です。',
    'page_title': 'つなぎコース：超入門から本編へ進むための準備',
    'tag': '超入門のあとに・日本語版オリジナル',
    'facts': [
        ('対象', '「はじめてのAI（超入門）」を終えた人、Pythonをほぼ書いたことがない人'),
        ('時間', '1本10分ほど×19本（全部で3時間ほど）'),
        ('必要なもの', 'ブラウザだけ。コードはすべてページ上で実行できます'),
        ('ゴール', '本編のコードと数式の「読みかた」がわかり、フェーズ00・01に自分で入っていける'),
    ],
    'parts': [
        (0, 'Pythonの基本', '本編のコードを読むのに必要な書きかたを、動かしながら'),
        (10, 'データを触る', '表を読んで、グラフにする'),
        (12, '図で分かる数学', '数式より先に、絵で意味をつかむ'),
        (17, 'AIと本編へ', 'AIをコードから呼ぶしくみと、本編の歩き方'),
    ],
    'cta2': ('本編の歩き方を先に見る', '19-how-to-walk-the-main-course/index.html'),
    'origin': 'このコースは「AIエンジニアリング入門 日本語版」のために書き下ろしたオリジナル教材です。原典「AI Engineering from Scratch」の翻訳ではありません。本編（フェーズ00〜19）は原典の日本語版です。',
    'footer_note': '「つなぎコース（本編への準備）」は日本語版のオリジナル教材で、原典の翻訳ではありません。用語辞書（タップで説明表示）も日本語版の独自追加です。',
    'last_next': ('../../phases/00-setup-and-tooling/13-python-for-ai-engineering/index.html', 'フェーズ00 AIエンジニアリングのためのPython', '次は本編へ →'),
}

LESSONS = [
    # ------------------------------------------------------------------ 01
    {
        'slug': '01-values-and-variables',
        'title': '値と変数：数・文字・True/False',
        'en': 'Values and Variables',
        'kind': '手を動かす',
        'desc': 'Pythonで扱う値の種類（整数・小数・文字・True/False）と、値に名札をつける変数、f文字列での表示を、ブラウザで動かしながら学びます。',
        'motto': '値には種類がある。種類がわかれば、エラーの半分は読める。',
        'goals': [
            '整数・小数・文字・真偽（True/False）の4つの型を見分けられる',
            '変数に値を入れ、書き換えられる',
            'f文字列で、変数の中身を文の中に入れて表示できる',
        ],
        'body': '''
<h2 id="recap">超入門のおさらいから</h2>
<p>超入門のレッスン09では、<code>print</code> で表示し、<code>=</code> で値に名前をつけました。このコースでは、その続きを本編のコードが読めるところまで進めます。コードの下の「▶ 実行」で動かし、「✎ 書き換えて試す」で数字や文字を変えてみてください。</p>
{{fig:bridge-values}}

<h2 id="types">値の種類（型）</h2>
<p>Pythonの値には種類があり、これを<strong>型</strong>と呼びます。<code>type()</code> を使うと、値の型を調べられます。</p>
{{code:types}}
<p><code>int</code> は整数、<code>float</code> は小数、<code>str</code> は文字（文字列）、<code>bool</code> は True か False のどちらかです。同じ「20」でも、<code>20</code> は数、<code>"20"</code> は文字なので、ふるまいがちがいます。</p>
{{code:str_vs_int}}
<p>数の <code>+</code> は足し算、文字の <code>+</code> はつなげる、という意味になります。文字の「20」を数として使いたいときは <code>int()</code> で変換します。</p>

<h2 id="update">変数は書き換えられる</h2>
<p>変数に入れた値は、あとから入れ直せます。右側を先に計算してから、左の名前に入れる、という順番を覚えておくと読みやすくなります。</p>
{{code:update}}

<h2 id="fstring">f文字列：文の中に値を入れる</h2>
<p>文字の前に <code>f</code> をつけると、<code>{ }</code> の中に変数や計算を書けます。本編のコードでも結果の表示によく出てきます。<code>:.2f</code> は「小数点以下2けたで」という指定です。</p>
{{code:fstring}}
<div class="st-note"><b>本編でよく見る形</b><code>print(f"loss={loss:.4f}")</code> のような行は、「loss という変数を小数4けたで表示する」という意味です。学習が進むにつれて数が小さくなっていくのを見るために使われます。</div>
''',
        'code': {
            'types': 'print(type(20))\nprint(type(158.5))\nprint(type("はなこ"))\nprint(type(True))',
            'str_vs_int': 'print(20 + 20)\nprint("20" + "20")\nprint(int("20") + 5)',
            'update': 'count = 0\ncount = count + 1\ncount += 1   # count = count + 1 の短い書きかた\nprint(count)',
            'fstring': 'name = "はなこ"\nscore = 87.456\nprint(f"{name}さんの点数は{score}点")\nprint(f"小数2けたなら {score:.2f}")\nprint(f"10点足すと {score + 10:.1f}")',
        },
        'quiz': [
            ('確認', '<code>type("3")</code> の結果は？',
             ['int（整数）', 'float（小数）', 'str（文字）', 'bool（真偽）'], 2,
             '" " で囲まれているので、見た目が数字でも文字（str）です。数として計算したいときは int() で変換します。'),
            ('確認', '<code>"5" + "5"</code> の結果は？',
             ['10', '"55"', 'エラーになる', '"5 5"'], 1,
             '文字どうしの + は足し算ではなく「つなげる」です。"5" と "5" がつながって "55" になります。'),
            ('考えてみよう', '<code>x = 3</code> のあとに <code>x = x * 2</code> を実行すると、x はいくつ？',
             ['3', '5', '6', '9'], 2,
             '右側の x * 2 を先に計算して（3×2=6）、その結果を x に入れ直します。'),
        ],
    },
    # ------------------------------------------------------------------ 02
    {
        'slug': '02-lists',
        'title': 'リスト：値をならべて持つ',
        'en': 'Lists',
        'kind': '手を動かす',
        'desc': 'たくさんの値をまとめて持つリストの使いかた（番号での取り出し、範囲の取り出し、追加、長さ・合計・最大）を学びます。番号が0から始まる理由もわかります。',
        'motto': '番号は0から。いちばんうしろは -1。',
        'goals': [
            'リストを作り、番号で値を取り出せる',
            '[1:3] のような範囲の取り出し（スライス）が読める',
            'append・len・sum・max を使える',
        ],
        'body': '''
<h2 id="make">リストを作る</h2>
<p>リストは、値を <code>[ ]</code> の中にカンマで区切ってならべたものです。AIのコードでは、データの行、テストの点数、学習中の損失の記録など、あらゆるものがリストに入ります。</p>
{{fig:bridge-list-index}}
{{code:index}}
<p>番号（インデックス）は<strong>0から</strong>数えます。最初が0なのは「先頭からいくつ進んだ位置か」を表しているからです。先頭は0歩進んだ所、というわけです。</p>

<h2 id="slice">範囲で取り出す（スライス）</h2>
<p><code>[開始:終わり]</code> と書くと、開始の番号から、終わりの番号の<strong>手前まで</strong>を取り出せます。終わりの番号そのものは入らない点に注意してください。</p>
{{code:slice}}
<p>本編では、データを「学習用」と「確認用」に分けるときによく使います。たとえば <code>data[:80]</code> と <code>data[80:]</code> で、前の80個と残りに分けられます。</p>

<h2 id="change">足す・数える・集計する</h2>
{{code:change}}
<p><code>append</code> はうしろに1つ足す、<code>len</code> は個数、<code>sum</code> は合計、<code>max</code> と <code>min</code> は最大と最小です。平均は合計を個数で割れば出せます。</p>
<div class="st-note"><b>リストの中にリスト</b><code>[[1, 2], [3, 4]]</code> のように、リストの中にリストを入れることもできます。これは表（行と列）を表す形で、あとの NumPy や行列のレッスンにつながります。</div>
''',
        'code': {
            'index': 'fruits = ["りんご", "みかん", "ぶどう", "もも", "なし"]\nprint(fruits[0])\nprint(fruits[2])\nprint(fruits[-1])',
            'slice': 'print(fruits[1:3])\nprint(fruits[:2])   # 最初から2の手前まで\nprint(fruits[3:])   # 3から最後まで',
            'change': 'scores = [72, 85, 90]\nscores.append(64)\nprint(scores)\nprint("人数:", len(scores))\nprint("合計:", sum(scores))\nprint("最高:", max(scores), "最低:", min(scores))\nprint("平均:", sum(scores) / len(scores))',
        },
        'quiz': [
            ('確認', '<code>a = [10, 20, 30, 40]</code> のとき、<code>a[1]</code> は？',
             ['10', '20', '30', '40'], 1,
             '番号は0から数えるので、a[0] が10、a[1] が20です。'),
            ('確認', '<code>a = [10, 20, 30, 40]</code> のとき、<code>a[1:3]</code> は？',
             ['[10, 20, 30]', '[20, 30]', '[20, 30, 40]', '[30]'], 1,
             '1番から、3番の手前（2番）までなので、[20, 30] です。終わりの番号は入りません。'),
            ('考えてみよう', '100個のデータが入ったリスト data を、前の80個と残り20個に分けたい。正しい組み合わせは？',
             ['data[:80] と data[80:]', 'data[:79] と data[80:]', 'data[1:80] と data[81:]', 'data[80] と data[20]'], 0,
             'data[:80] は0〜79番の80個、data[80:] は80〜99番の20個です。終わりの番号が入らないので、同じ80を使えばすき間も重なりもなく分けられます。'),
        ],
    },
    # ------------------------------------------------------------------ 03
    {
        'slug': '03-dicts',
        'title': '辞書：名前で値を引く',
        'en': 'Dictionaries',
        'kind': '手を動かす',
        'desc': 'キーと値の組をまとめる辞書（dict）の使いかたを学びます。AIのAPIや設定ファイルで使われるJSONと同じ形なので、本編のあらゆる所に出てきます。',
        'motto': '番号ではなく、名前で取り出す。',
        'goals': [
            '辞書を作り、キーで値を取り出せる',
            '値の追加・書き換え、get での安全な取り出しができる',
            '辞書をfor文で回して、キーと値を両方取り出せる',
        ],
        'body': '''
<h2 id="make">辞書を作る</h2>
<p>辞書は <code>{キー: 値, ...}</code> の形で書きます。リストが「番号 → 値」なら、辞書は「名前（キー） → 値」です。</p>
{{fig:bridge-dict}}
{{code:make}}

<h2 id="update">足す・書き換える・安全に引く</h2>
<p>存在しないキーで引くとエラーになります。あるかどうかわからないときは <code>get</code> を使うと、なかったときの値を決めておけます。</p>
{{code:update}}

<h2 id="loop">中身を全部見る</h2>
<p><code>.items()</code> を使うと、キーと値を1組ずつ取り出せます。</p>
{{code:loop}}

<h2 id="json">辞書はJSONと同じ形</h2>
<p>AIのサービスとやりとりするときに使う <strong>JSON</strong>（ジェイソン）は、辞書とリストを組み合わせた形とほぼ同じです。レッスン18でAIをコードから呼ぶときも、質問はこの形で送り、答えもこの形で返ってきます。</p>
{{code:nested}}
<p><code>["messages"][0]["content"]</code> のように、外側から順にキーや番号をたどっていけば、奥にある値も取り出せます。本編でAPIの返事を読むときは、この読みかたが基本です。</p>
''',
        'code': {
            'make': 'person = {"name": "はなこ", "age": 20, "likes": ["ねこ", "本"]}\nprint(person["name"])\nprint(person["likes"])\nprint(len(person), "個の組")',
            'update': 'person["age"] = 21          # 書き換え\nperson["city"] = "北九州"   # 新しく追加\nprint(person)\nprint(person.get("email", "未登録"))',
            'loop': 'stock = {"りんご": 3, "みかん": 0, "ぶどう": 5}\nfor fruit, n in stock.items():\n    print(f"{fruit}: {n}個")',
            'nested': 'request = {\n    "model": "モデルの名前",\n    "messages": [\n        {"role": "user", "content": "こんにちは"}\n    ],\n}\nprint(request["messages"][0]["content"])\nprint(request["messages"][0]["role"])',
        },
        'quiz': [
            ('確認', '<code>d = {"a": 1, "b": 2}</code> のとき、<code>d["b"]</code> は？',
             ['1', '2', '"b"', 'エラーになる'], 1,
             'キー "b" に対応する値は 2 です。'),
            ('確認', '<code>d.get("z", 0)</code> は、d にキー "z" がないとき何を返す？',
             ['エラーになる', 'None', '0', '"z"'], 2,
             'get の2つ目に書いた値（ここでは0）が、キーがなかったときの値として返ります。エラーにならないのが利点です。'),
            ('考えてみよう', '<code>r = {"content": [{"text": "やあ"}]}</code> から「やあ」を取り出す書きかたは？',
             ['r["text"]', 'r["content"]["text"]', 'r["content"][0]["text"]', 'r[0]["content"]'], 2,
             '外側から順に、"content" のリスト → その0番の辞書 → "text" とたどります。'),
        ],
    },
    # ------------------------------------------------------------------ 04
    {
        'slug': '04-if',
        'title': 'if：条件で分ける',
        'en': 'Conditions with if',
        'kind': '手を動かす',
        'desc': '比べる記号（==、!=、>=など）とif・elif・elseで処理を分ける方法を学びます。and・or・not や、リストに含まれているかを調べる in も扱います。',
        'motto': '上から順に調べて、最初に当たった1つだけ。',
        'goals': [
            '比べる記号の結果が True / False になることがわかる',
            'if・elif・else で処理を分けられる',
            'and・or・not と in を使って条件を組み立てられる',
        ],
        'body': '''
<h2 id="compare">比べると True か False になる</h2>
<p><code>==</code> は「等しい？」、<code>!=</code> は「ちがう？」、<code>&gt;=</code> は「以上？」です。比べた結果は True か False になります。<code>=</code>（入れる）と <code>==</code>（比べる）をまちがえやすいので注意してください。</p>
{{code:compare}}

<h2 id="if">if・elif・else</h2>
{{fig:bridge-if-flow}}
{{code:grade}}
<p>if の行の最後には <code>:</code> を書き、実行したい行は字下げ（スペース4つ）します。字下げがそろっている所までが、その条件のときに実行される部分です。<code>score</code> の数を変えて、何が出るか試してみてください。</p>

<h2 id="logic">条件を組み合わせる</h2>
<p><code>and</code> は「どちらも」、<code>or</code> は「どちらか」、<code>not</code> は「ではない」です。<code>in</code> を使うと、リストや文字の中に含まれているかを調べられます。</p>
{{code:logic}}
<div class="st-note"><b>本編での使われかた</b>「損失が十分小さくなったら学習を止める」「AIの返事に特定の言葉が入っていたらやり直す」など、条件分けはAIのコードのいたる所にあります。</div>
''',
        'code': {
            'compare': 'x = 7\nprint(x == 7)\nprint(x != 7)\nprint(x >= 10)\nprint("ねこ" == "いぬ")',
            'grade': 'score = 72\nif score >= 80:\n    print("A")\nelif score >= 60:\n    print("B")\nelse:\n    print("C")',
            'logic': 'age = 20\nhas_ticket = True\nif age >= 18 and has_ticket:\n    print("入場できます")\n\nbanned = ["パスワード", "カード番号"]\ntext = "私のパスワードは秘密です"\nfor word in banned:\n    if word in text:\n        print(f"「{word}」が入っています。送る前に消しましょう")',
        },
        'quiz': [
            ('確認', '<code>5 == 5.0</code> の結果は？',
             ['True', 'False', 'エラーになる', '5'], 0,
             '整数の5と小数の5.0は、数としては等しいので True です。'),
            ('確認', 'score が 85 のとき、レッスンの if・elif・else は何を表示する？',
             ['A', 'B', 'C', 'A と B の両方'], 0,
             '最初の score >= 80 が当たるので "A" を表示し、残りの elif・else は調べません。'),
            ('考えてみよう', '「18歳以上、または保護者がいっしょ」を表す条件は？',
             ['age >= 18 and with_parent', 'age >= 18 or with_parent', 'not age >= 18', 'age = 18 or with_parent'], 1,
             'どちらか一方でよいので or です。= は「入れる」なので、比べるときは使えません。'),
        ],
    },
    # ------------------------------------------------------------------ 05
    {
        'slug': '05-loops',
        'title': 'くり返し：for と while をきわめる',
        'en': 'Loops',
        'kind': '手を動かす',
        'desc': 'for文と range・enumerate・zip、while文、break を学びます。AIの学習が「同じ手順をたくさんくり返す」ことを、コードの形で確かめます。',
        'motto': '学習とは、同じ手順の何千回ものくり返し。',
        'goals': [
            'range を使って決まった回数くり返せる',
            'enumerate で番号つき、zip で2つのリストをいっしょに回せる',
            'while と break で「条件を満たすまで」くり返せる',
        ],
        'body': '''
<h2 id="range">決まった回数くり返す：range</h2>
<p><code>range(5)</code> は 0, 1, 2, 3, 4 を順に作ります。リストの番号と同じく0から始まり、5の手前で終わります。</p>
{{code:range}}

<h2 id="enumerate-zip">番号つき・2つ同時</h2>
<p><code>enumerate</code> は「番号と値」を、<code>zip</code> は「2つのリストの同じ位置の値」をいっしょに取り出します。本編のコードでとてもよく見る形です。</p>
{{code:enumerate_zip}}

<h2 id="accumulate">くり返しながらためる</h2>
<p>最初に空の入れもの（0 や空のリスト）を用意し、くり返しの中で少しずつ足していくのが定番の形です。</p>
{{code:accumulate}}

<h2 id="while">条件を満たすまで：while</h2>
<p><code>while</code> は、条件が True のあいだくり返します。下の例は、値を毎回半分にしていき、0.01より小さくなったら止めます。AIの学習で「ずれが十分小さくなるまで続ける」のと同じ形です。</p>
{{code:while}}
<p>くり返しの途中で抜けたいときは <code>break</code> を使います。while の条件がいつまでも True のままだと終わらなくなるので、必ず値が変わるように書きます。</p>
{{code:break}}
''',
        'code': {
            'range': 'for i in range(5):\n    print(i, "回目")\nprint(list(range(2, 10, 3)))   # 2から10の手前まで、3とびに',
            'enumerate_zip': 'names = ["あおい", "けん", "さくら"]\nscores = [72, 85, 90]\nfor i, name in enumerate(names):\n    print(i, name)\nfor name, score in zip(names, scores):\n    print(f"{name}: {score}点")',
            'accumulate': 'total = 0\npassed = []\nfor name, score in zip(names, scores):\n    total += score\n    if score >= 80:\n        passed.append(name)\nprint("合計", total)\nprint("80点以上", passed)',
            'while': 'loss = 1.0\nstep = 0\nwhile loss >= 0.01:\n    loss = loss / 2\n    step += 1\nprint(f"{step}回で {loss:.4f} になった")',
            'break': 'for n in range(1, 100):\n    if n * n > 50:\n        print("2乗が50を超える最初の数:", n)\n        break',
        },
        'quiz': [
            ('確認', '<code>for i in range(3):</code> で、i が取る値は？',
             ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3 だけ'], 1,
             'range(3) は 0 から始まり、3 の手前の 2 で終わります。'),
            ('確認', '<code>zip(["a", "b"], [1, 2])</code> を for で回すと、1回目に取り出されるのは？',
             ['"a" と "b"', '"a" と 1', '1 と 2', '"b" と 2'], 1,
             'zip は2つのリストの同じ位置の値を組にします。1回目は0番どうしの "a" と 1 です。'),
            ('考えてみよう', '<code>while x &gt; 0:</code> の中で x を一度も変えないと、どうなる？',
             ['1回だけ実行される', '実行されない', 'x が最初から正なら、終わらなくなる', '自動で止まる'], 2,
             '条件がずっと True のままなので、くり返しが止まりません。while の中では条件に関わる値を必ず変えます。'),
        ],
    },
    # ------------------------------------------------------------------ 06
    {
        'slug': '06-functions',
        'title': '関数：処理に名前をつける',
        'en': 'Functions',
        'kind': '手を動かす',
        'desc': 'def で関数を作り、引数と戻り値（return）で値を受け渡す方法を学びます。既定値つきの引数や、名前つきで渡す引数（キーワード引数）も扱います。',
        'motto': '一度書いて、何度も呼ぶ。',
        'goals': [
            'def で関数を作り、呼び出せる',
            '引数と return の役割がわかる',
            '既定値つきの引数と、名前をつけて渡す書きかたが読める',
        ],
        'body': '''
<h2 id="def">関数を作る</h2>
<p>同じ計算を何度も書くかわりに、処理に名前をつけておくのが<strong>関数</strong>です。<code>def 名前(引数):</code> で作り、<code>return</code> で結果を返します。</p>
{{fig:bridge-function}}
{{code:def}}

<h2 id="print-vs-return">print と return のちがい</h2>
<p><code>print</code> は画面に出すだけ、<code>return</code> は呼んだ所に値を返します。返した値は変数に入れたり、別の計算に使ったりできます。関数の中で print しかしていないと、結果を次の計算に使えません。</p>
{{code:return}}

<h2 id="default">既定値と、名前つきの引数</h2>
<p>引数に <code>=</code> で既定値をつけておくと、呼ぶときに省略できます。呼ぶ側で <code>名前=値</code> と書けば、どの引数に渡すのかがはっきりします。</p>
{{code:default}}
<div class="st-note"><b>本編でよく見る形</b><code>model.fit(X, y, epochs=10, lr=0.01)</code> のような行は、関数（ここではモデルの学習）を呼び、くり返し回数や学習の歩幅を名前つきで渡しています。AIのライブラリは、こうした名前つきの引数をたくさん持っています。</div>

<h2 id="small">小さな関数を組み合わせる</h2>
<p>本編のコードは、小さな関数を組み合わせて大きな処理を作ります。下の例では「平均を出す関数」を使って「平均からのずれを出す関数」を作っています。</p>
{{code:compose}}
''',
        'code': {
            'def': 'def area(w, h):\n    return w * h\n\nprint(area(3, 4))\nprint(area(10, 2))',
            'return': 'def tax_in(price):\n    return int(price * 1.1)\n\ntotal = tax_in(1000) + tax_in(500)\nprint("税込みの合計:", total)',
            'default': 'def greet(name, greeting="こんにちは"):\n    return f"{greeting}、{name}さん"\n\nprint(greet("はなこ"))\nprint(greet("けん", greeting="おはよう"))',
            'compose': 'def mean(xs):\n    return sum(xs) / len(xs)\n\ndef diffs(xs):\n    m = mean(xs)\n    return [x - m for x in xs]\n\nprint(mean([2, 4, 9]))\nprint(diffs([2, 4, 9]))',
        },
        'quiz': [
            ('確認', '<code>def double(x): return x * 2</code> のとき、<code>double(double(3))</code> は？',
             ['6', '9', '12', 'エラーになる'], 2,
             '内側の double(3) が 6 になり、それをもう一度 double して 12 です。'),
            ('確認', '関数の中で return のかわりに print だけを書くと、どうなる？',
             ['画面には出るが、呼んだ所に値は返らない', '何も表示されない', '自動で return される', '必ずエラーになる'], 0,
             'print は表示するだけです。値を返すには return が必要で、return がない関数は None を返します。'),
            ('考えてみよう', '<code>def f(a, b=10): return a + b</code> のとき、<code>f(1)</code> と <code>f(1, b=2)</code> の結果は？',
             ['11 と 3', '1 と 3', '11 と 12', 'エラーと 3'], 0,
             'f(1) は b が既定値の10なので11、f(1, b=2) は b に2を渡したので3です。'),
        ],
    },
    # ------------------------------------------------------------------ 07
    {
        'slug': '07-pythonic-idioms',
        'title': 'よく見る書きかた：内包表記・並べかえ・アンパック',
        'en': 'Common Python Idioms',
        'kind': '手を動かす',
        'desc': '本編のコードで頻繁に出てくる短い書きかた（リスト内包表記、sortedとkey、アンパック、文字の分割と結合）を、長い書きかたと並べて読めるようにします。',
        'motto': '短い書きかたは、長い書きかたの省略形。読めれば怖くない。',
        'goals': [
            'リスト内包表記を、for文の形に戻して読める',
            'sorted と key で並べかえができる',
            'アンパック（a, b = ...）と split・join が読める',
        ],
        'body': '''
<h2 id="comprehension">リスト内包表記</h2>
<p>「リストの各値に何かをして、新しいリストを作る」は、1行で書けます。これを<strong>リスト内包表記</strong>と呼びます。下の2つは同じ結果です。</p>
{{code:comp}}
<p>読むときは「<code>for x in nums</code> で1つずつ取り出し、<code>if</code> に合うものだけ、<code>x * x</code> にして集める」と、真ん中から読むとわかりやすくなります。</p>

<h2 id="sorted">並べかえ：sorted と key</h2>
<p><code>sorted</code> は並べかえた新しいリストを返します。<code>key=</code> に「何を基準にするか」を渡せます。<code>lambda</code> は、その場で使う小さな関数の書きかたです。</p>
{{code:sorted}}

<h2 id="unpack">アンパック：まとめて受け取る</h2>
<p>カンマで区切って並べると、まとめて値を受け取れます。関数から2つの値を返すときにもよく使います。</p>
{{code:unpack}}

<h2 id="split-join">文字を分ける・つなぐ</h2>
<p>文章を扱うAIのコードでは、<code>split</code>（分ける）と <code>join</code>（つなぐ）が何度も出てきます。超入門レッスン10の「次の言葉あて」でも使いました。</p>
{{code:split_join}}
<div class="st-note"><b>読めないコードに出会ったら</b>本編で見慣れない1行に出会ったら、その行だけを「✎ 書き換えて試す」で取り出し、途中の値を print してみてください。1行ずつ分解すれば、どんなコードも読めます。</div>
''',
        'code': {
            'comp': 'nums = [1, 2, 3, 4, 5, 6]\n\n# 長い書きかた\nsquares = []\nfor x in nums:\n    if x % 2 == 0:      # % はわり算のあまり。偶数だけ\n        squares.append(x * x)\nprint(squares)\n\n# 内包表記\nprint([x * x for x in nums if x % 2 == 0])',
            'sorted': 'words = ["ぶどう", "もも", "りんご", "いちじく"]\nprint(sorted(words, key=len))\n\npeople = [("あおい", 72), ("けん", 85), ("さくら", 90)]\nprint(sorted(people, key=lambda p: p[1], reverse=True))',
            'unpack': 'a, b = 3, 5\na, b = b, a          # 入れかえ\nprint(a, b)\n\ndef min_max(xs):\n    return min(xs), max(xs)\n\nlow, high = min_max([4, 9, 1, 7])\nprint(low, high)',
            'split_join': 'text = "AI は 例 から 学ぶ"\nwords = text.split()\nprint(words)\nprint("-".join(words))\nprint(len(words), "語")',
        },
        'quiz': [
            ('確認', '<code>[x + 1 for x in [1, 2, 3]]</code> の結果は？',
             ['[1, 2, 3]', '[2, 3, 4]', '[1, 2, 3, 1]', '6'], 1,
             '各値に1を足したリストを作るので [2, 3, 4] です。'),
            ('確認', '<code>a, b = 1, 2</code> のあと <code>a, b = b, a</code> を実行すると？',
             ['a=1, b=2', 'a=2, b=1', 'a=2, b=2', 'エラーになる'], 1,
             '右側の (b, a) すなわち (2, 1) が先に作られ、それが a と b に入るので入れかわります。'),
            ('考えてみよう', '<code>sorted(["ccc", "a", "bb"], key=len)</code> の結果は？',
             ['["a", "bb", "ccc"]', '["ccc", "bb", "a"]', '["a", "ccc", "bb"]', '[1, 2, 3]'], 0,
             'key=len なので文字数の少ない順に並びます。'),
        ],
    },
    # ------------------------------------------------------------------ 08
    {
        'slug': '08-reading-errors',
        'title': 'エラーメッセージの読みかた',
        'en': 'Reading Error Messages',
        'kind': '手を動かす',
        'desc': 'Pythonのエラーメッセージ（Traceback）の読みかたと、よく出る5つのエラー（NameError・TypeError・IndexError・KeyError・ZeroDivisionError）の意味と直しかたを、わざとエラーを起こして学びます。',
        'motto': 'エラーは叱られているのではなく、場所と理由を教えてもらっている。',
        'goals': [
            'エラーメッセージを下から読んで、種類と場所をつかめる',
            'よく出る5つのエラーの意味と、まず確かめることがわかる',
            'try と except で、エラーが起きたときの動きを決められる',
        ],
        'body': '''
<h2 id="read-from-bottom">エラーは下から読む</h2>
<p>本編のコードを動かすと、必ずどこかでエラーに出会います。あわてずに、メッセージを<strong>下から</strong>読んでください。</p>
{{fig:bridge-traceback}}
<p>このレッスンのコードは、わざとエラーを起こします。「▶ 実行」を押して、赤い文字のいちばん下の行を読んでみてください。それぞれ独立して動くので、どれから試してもかまいません。</p>

<h2 id="name-error">NameError：その名前を知らない</h2>
<p>まだ作っていない変数や、つづりのまちがった名前を使うと出ます。まず<strong>つづり</strong>と、<strong>その変数を作る行を先に実行したか</strong>を確かめます。</p>
{{solo:name_error}}

<h2 id="type-error">TypeError：型が合わない</h2>
<p>文字と数を足すなど、組み合わせられない型どうしで計算すると出ます。レッスン01の型を思い出し、<code>int()</code> や <code>str()</code> で変換します。</p>
{{solo:type_error}}

<h2 id="index-key">IndexError と KeyError：そこには何もない</h2>
<p>リストの番号が大きすぎると IndexError、辞書にないキーで引くと KeyError です。<code>len()</code> で長さを、<code>.keys()</code> でキーを確かめます。</p>
{{solo:index_error}}
{{solo:key_error}}

<h2 id="zero">ZeroDivisionError：0でわった</h2>
<p>0でわり算をすると出ます。データが空のときに平均を出そうとして起きることがよくあります。</p>
{{solo:zero_error}}

<h2 id="try">try と except：起きたときの動きを決める</h2>
<p>エラーが起きるかもしれない所を <code>try</code> で囲み、<code>except</code> に起きたときの動きを書くと、プログラムを止めずに続けられます。ただし、原因のわからないエラーを何でも隠すのは逆効果です。どのエラーを受け止めるのかを書くのが基本です。</p>
{{code:try}}
<div class="st-note"><b>それでもわからないときは</b>エラーメッセージの最後の行をそのまま検索するか、チャットAIに「このエラーの意味と直しかたを教えて」とコードといっしょに聞くのも有効です。ただし、APIキーやパスワードがコードに入っていないか、送る前に必ず確かめてください。</div>
''',
        'code': {
            'name_error': 'message = "こんにちは"\nprint(mesage)',
            'type_error': 'age = 20\nprint("年齢は" + age + "歳")',
            'index_error': 'fruits = ["りんご", "みかん", "ぶどう"]\nprint(fruits[3])',
            'key_error': 'stock = {"りんご": 3, "みかん": 0}\nprint(stock["ぶどう"])',
            'zero_error': 'scores = []\nprint(sum(scores) / len(scores))',
            'try': 'def safe_mean(xs):\n    try:\n        return sum(xs) / len(xs)\n    except ZeroDivisionError:\n        print("データが空なので平均は出せません")\n        return None\n\nprint(safe_mean([60, 80]))\nprint(safe_mean([]))',
        },
        'quiz': [
            ('確認', 'エラーメッセージで、エラーの種類と理由が書いてあるのはどこ？',
             ['いちばん上の行', 'いちばん下の行', '真ん中あたり', 'どこにも書いていない'], 1,
             '最後の行に「ZeroDivisionError: division by zero」のように種類と理由が書かれています。上の line の番号で場所がわかります。'),
            ('確認', '<code>prnt("やあ")</code> と書いて実行すると、出やすいエラーは？',
             ['NameError', 'TypeError', 'IndexError', 'KeyError'], 0,
             'print のつづりがまちがっていて、prnt という名前を知らないので NameError になります。'),
            ('考えてみよう', '<code>"合計:" + 100</code> で TypeError が出た。いちばん素直な直しかたは？',
             ['"合計:" + str(100)', '"合計:" - 100', 'int("合計:") + 100', 'try で囲んで何もしない'], 0,
             '文字と数は + でつなげないので、数を str() で文字に変換します。f"合計:{100}" と書いてもかまいません。'),
        ],
    },
    # ------------------------------------------------------------------ 09
    {
        'slug': '09-import-and-libraries',
        'title': 'import：道具箱を借りる',
        'en': 'Modules and Libraries',
        'kind': '手を動かす',
        'desc': 'import でPythonの道具（モジュール・ライブラリ）を使う方法を、math・random・statistics で学びます。乱数のシード（種）を固定して結果をそろえる理由と、pip でライブラリを入れるしくみもわかります。',
        'motto': '全部を自分で作らない。よくできた道具箱を借りる。',
        'goals': [
            'import と from ... import の書きかたが読める',
            'random でシードを固定すると、毎回同じ乱数になることがわかる',
            '自分のパソコンでは pip でライブラリを入れることがわかる',
        ],
        'body': '''
<h2 id="import">import で道具を借りる</h2>
<p>Pythonには、よく使う道具がまとまった<strong>モジュール</strong>がたくさん用意されています。<code>import</code> で読み込むと使えるようになります。</p>
{{code:import}}
<p><code>import math</code> と書いたら <code>math.sqrt</code> のように「どの道具箱の何か」を書きます。<code>from statistics import mean</code> のように、道具箱から1つだけ取り出す書きかたもあります。</p>

<h2 id="random">乱数と「シード」</h2>
<p>AIの学習では、データを混ぜたり、つまみ（パラメータ）の最初の値を決めたりするのに乱数を使います。乱数は毎回ちがう値になりますが、<strong>シード（種）</strong>を決めておくと、何度実行しても同じ並びになります。</p>
{{code:random}}
<p>シードを固定すると、自分の実験をやり直したときや、ほかの人がコードを動かしたときに同じ結果を再現できます。本編のコードの最初のほうに <code>random.seed(42)</code> や <code>np.random.seed(0)</code> があったら、この目的です。</p>

<h2 id="pip">ライブラリと pip</h2>
<p>Pythonに最初から入っているもの以外にも、世界中の人が作った<strong>ライブラリ</strong>があります。AIでよく使うのは次のようなものです。</p>
<ul>
<li><strong>NumPy</strong>：数をまとめて計算する（次のレッスン）</li>
<li><strong>pandas</strong>：表のデータを扱う（レッスン11）</li>
<li><strong>matplotlib</strong>：グラフを描く（レッスン12）</li>
<li><strong>scikit-learn</strong>、<strong>PyTorch</strong>：機械学習・ディープラーニング（本編フェーズ02・03〜）</li>
</ul>
<p>このサイトのブラウザ実行では、よく使うライブラリが自動で読み込まれます。自分のパソコンで使うときは、ターミナルで <code>pip install numpy</code> のように入れます。プロジェクトごとに入れものを分けるやり方（仮想環境）は、本編フェーズ00の「Python環境」で学びます。</p>
{{show:pip}}
''',
        'code': {
            'import': 'import math\nfrom statistics import mean, median\n\nprint(math.sqrt(16))\nprint(math.pi)\nprint(mean([3, 5, 10]))\nprint(median([3, 5, 10]))',
            'random': 'import random\n\nrandom.seed(42)\nprint([random.randint(1, 6) for _ in range(5)])\n\nrandom.seed(42)\nprint([random.randint(1, 6) for _ in range(5)])   # 同じシードなら同じ並び\n\ncards = ["A", "B", "C", "D"]\nrandom.shuffle(cards)\nprint(cards)',
            'pip': '# 自分のパソコンのターミナルで実行するコマンドの例（このページでは実行しません）\n# pip install numpy pandas matplotlib',
        },
        'quiz': [
            ('確認', '<code>import math</code> のあと、平方根を求める正しい書きかたは？',
             ['sqrt(9)', 'math.sqrt(9)', 'math(9)', 'import sqrt(9)'], 1,
             'import math と書いたときは「math.道具の名前」で使います。from math import sqrt と書けば sqrt(9) でも使えます。'),
            ('確認', '<code>random.seed(0)</code> を書いておく主な目的は？',
             ['乱数を使えなくする', '実行するたびに同じ乱数の並びにして、結果を再現できるようにする', '計算を速くする', 'エラーを消す'], 1,
             'シードを固定すると乱数の並びが毎回同じになり、実験をやり直したときやほかの人が動かしたときに同じ結果になります。'),
            ('考えてみよう', '自分のパソコンで <code>import pandas</code> が「No module named \'pandas\'」というエラーになった。まず何をする？',
             ['Pythonを消す', 'pip install pandas でライブラリを入れる', 'import を消す', 'pandas という変数を作る'], 1,
             'そのライブラリがまだ入っていないという意味です。pip install で入れます。仮想環境を使っているなら、その環境の中で入れます。'),
        ],
    },
    # ------------------------------------------------------------------ 10
    {
        'slug': '10-numpy',
        'title': 'NumPy：数のかたまりを一気に計算',
        'en': 'NumPy Basics',
        'kind': '手を動かす',
        'desc': 'AIのコードの土台であるNumPyの配列（array）を学びます。まとめて計算、形（shape）、2次元の配列、平均や合計、条件での取り出しを体験します。',
        'motto': 'for で1つずつより、配列でまとめて。',
        'goals': [
            'NumPyの配列を作り、まとめて計算できる',
            'shape（形）を見て、配列が何行何列かわかる',
            '2次元配列から行・列を取り出し、合計や平均を出せる',
        ],
        'body': '''
<h2 id="array">配列でまとめて計算</h2>
<p><strong>NumPy</strong>（ナムパイ）は、数のかたまり（配列）をまとめて計算するライブラリです。本編のコードでは、ほぼ必ず <code>import numpy as np</code> から始まります。<code>as np</code> は「np という短い名前で呼ぶ」という意味です。</p>
{{fig:bridge-numpy}}
{{code:array}}
<p>リストに <code>* 2</code> をすると中身がくり返されるだけですが、NumPyの配列では全部の値が2倍になります。同じ位置どうしの足し算やかけ算も、記号1つでできます。</p>

<h2 id="shape">形（shape）を見る</h2>
<p>AIのデータは、表（2次元）や、もっと多くの次元を持つ配列で扱います。<code>shape</code> は配列の形を教えてくれます。本編のエラーの多くは「形が合わない」ことなので、shape を見るくせをつけておくと助かります。</p>
{{code:shape}}

<h2 id="axis">行・列を取り出す、集計する</h2>
<p><code>M[0]</code> は0行目、<code>M[:, 1]</code> は1列目（すべての行の1番）です。<code>axis=0</code> は「縦方向にまとめる（列ごと）」、<code>axis=1</code> は「横方向にまとめる（行ごと）」です。</p>
{{code:axis}}

<h2 id="mask">条件で取り出す</h2>
<p>配列を比べると、True/False の配列ができます。それを使って、条件に合う値だけを取り出せます。</p>
{{code:mask}}
<div class="st-note"><b>速さのちがい</b>NumPy の計算は、中でまとめて処理されるので、数が多いときは Python の for ループより何十倍も速くなります。本編フェーズ00の「AIエンジニアリングのためのPython」で、実際に速さを測ります。</div>
''',
        'code': {
            'array': 'import numpy as np\n\nnums = [3, 5, 2, 8]\nprint(nums * 2)          # リスト：くり返される\n\na = np.array([3, 5, 2, 8])\nprint(a * 2)             # 配列：全部2倍\nb = np.array([1, 1, 2, 2])\nprint(a + b)\nprint(a.sum(), a.mean(), a.max())',
            'shape': 'M = np.array([[1, 2, 3],\n              [4, 5, 6]])\nprint(M)\nprint("形:", M.shape)    # (行の数, 列の数)\nprint(np.zeros((2, 4)))\nprint(np.arange(6).reshape(3, 2))',
            'axis': 'scores = np.array([[72, 85],\n                   [90, 60],\n                   [65, 95]])   # 3人 × 2科目\nprint(scores[0])        # 1人目\nprint(scores[:, 1])     # 2科目めの全員分\nprint(scores.mean(axis=0))   # 科目ごとの平均\nprint(scores.sum(axis=1))    # 1人ごとの合計',
            'mask': 'a = np.array([3, 5, 2, 8, 7])\nprint(a > 4)\nprint(a[a > 4])\nprint((a > 4).sum(), "個が4より大きい")',
        },
        'quiz': [
            ('確認', '<code>np.array([1, 2, 3]) * 3</code> の結果は？',
             ['[1, 2, 3, 1, 2, 3, 1, 2, 3]', '[3, 6, 9]', '18', 'エラーになる'], 1,
             'NumPyの配列では、全部の値がそれぞれ3倍になります。くり返しになるのはリストの場合です。'),
            ('確認', '3行4列の配列の shape は？',
             ['(4, 3)', '(3, 4)', '12', '(3, 4, 1)'], 1,
             'shape は（行の数, 列の数）の順で表されるので (3, 4) です。'),
            ('考えてみよう', '「1人ごとの合計」を出したい。行が人、列が科目の配列 scores に使うのは？',
             ['scores.sum(axis=0)', 'scores.sum(axis=1)', 'scores.sum()', 'scores[0]'], 1,
             'axis=1 は横方向（1行の中）でまとめるので、行ごと＝1人ごとの合計になります。axis=0 は科目ごと、引数なしは全体の合計です。'),
        ],
    },
    # ------------------------------------------------------------------ 11
    {
        'slug': '11-pandas-tables',
        'title': 'pandasで表を読む',
        'en': 'Reading Tables with pandas',
        'kind': '手を動かす',
        'desc': 'pandasでCSV形式の表を読み込み、中身の確認（head・describe）、列の取り出し、条件での絞り込み、グループごとの集計をします。データを触る最初の一歩です。',
        'motto': 'データを触るときは、まず中身を見る。',
        'goals': [
            'CSVを読み込んで、表（DataFrame）として扱える',
            'head・shape・describe で中身をざっと確かめられる',
            '条件での絞り込みと、グループごとの集計ができる',
        ],
        'body': '''
<h2 id="read">CSVを読む</h2>
<p><strong>pandas</strong>（パンダス）は、表のデータを扱うライブラリです。Excelの表のようなものを、Pythonで自由に計算・加工できます。表のことを <strong>DataFrame</strong>（データフレーム）と呼びます。</p>
<p>ふつうは <code>pd.read_csv("ファイル名.csv")</code> でファイルを読みますが、ここではブラウザで動かすので、CSVの中身を文字としてコードに書き、それを読み込みます。</p>
{{code:read}}
<p>最後の行に変数名だけを書くと、その中身が表として表示されます。</p>

<h2 id="look">まず中身を確かめる</h2>
<p>データを受け取ったら、いきなり計算せず、まず「何行あるか」「どんな列があるか」「おかしな値はないか」を見ます。</p>
{{code:look}}
<p><code>describe()</code> は、数の列について個数・平均・ばらつき（std）・最小・最大などをまとめて出してくれます。最小や最大がありえない値（マイナスの気温など）になっていないかを見るだけでも、データの問題に気づけます。</p>

<h2 id="filter">列を取り出す・絞り込む</h2>
{{code:filter}}

<h2 id="group">グループごとに集計する</h2>
<p><code>groupby</code> を使うと、「店ごとの売上合計」のように、グループに分けて集計できます。</p>
{{code:group}}
<div class="st-note"><b>本編とのつながり</b>本編フェーズ02（機械学習の基礎）では、こうした表の一部の列を「入力」、ある列を「予測したい答え」としてモデルに学習させます。データの確認と手入れは、AI作りの時間の大きな部分を占めます。</div>
''',
        'code': {
            'read': 'import io\nimport pandas as pd\n\ncsv = """month,store,sales,visitors\n1,小倉,120,300\n1,門司,80,210\n2,小倉,135,320\n2,門司,95,240\n3,小倉,160,380\n3,門司,90,230\n4,小倉,150,350\n4,門司,110,260\n"""\ndf = pd.read_csv(io.StringIO(csv))\ndf',
            'look': 'print(df.shape)          # (行, 列)\nprint(list(df.columns))\nprint(df.head(3))\nprint(df.describe())',
            'filter': 'print(df["sales"].sum())\nkokura = df[df["store"] == "小倉"]\nprint(kokura)\nprint(df[df["sales"] >= 120][["month", "store"]])',
            'group': 'print(df.groupby("store")["sales"].sum())\ndf["per_visitor"] = df["sales"] / df["visitors"]   # 新しい列を計算で作る\nprint(df.round(3))',
        },
        'quiz': [
            ('確認', 'pandas で表を表すものの名前は？',
             ['DataFrame', 'Spreadsheet', 'NumPy', 'CSV'], 0,
             'pandas の表は DataFrame と呼びます。CSV は表をファイルに保存する形式の名前です。'),
            ('確認', '数の列について、個数・平均・最小・最大などをまとめて見たいときに使うのは？',
             ['df.head()', 'df.describe()', 'df.shape', 'df.columns'], 1,
             'describe() が要約の数字をまとめて出します。head() は最初の数行、shape は行と列の数です。'),
            ('考えてみよう', '<code>df[df["sales"] >= 120]</code> は何をしている？',
             ['sales 列を120に書き換える', 'sales が120以上の行だけを取り出す', '120行目を取り出す', 'sales 列を消す'], 1,
             'df["sales"] >= 120 で行ごとの True/False ができ、True の行だけが取り出されます。NumPy の条件での取り出しと同じ考えかたです。'),
        ],
    },
    # ------------------------------------------------------------------ 12
    {
        'slug': '12-plotting',
        'title': 'グラフにする：matplotlib',
        'en': 'Plotting with matplotlib',
        'kind': '手を動かす',
        'desc': 'matplotlibで折れ線グラフ・棒グラフ・散布図を描きます。AIの学習のようすを確かめる「損失のグラフ」も描いて、本編で見るグラフの読みかたを身につけます。',
        'motto': '表で見落とすことを、グラフは一瞬で教えてくれる。',
        'goals': [
            '折れ線・棒・散布図を描き分けられる',
            '軸のラベルとタイトルをつけられる',
            '学習の「損失のグラフ」が下がっていく意味がわかる',
        ],
        'body': '''
<h2 id="why">なぜグラフにするのか</h2>
<p>数の表は、細かい値を確かめるのには向いていますが、「増えているのか」「どこかでおかしくなっていないか」をつかむのは苦手です。そこでグラフにします。</p>
{{fig:bridge-table-to-graph}}
<div class="st-note"><b>グラフの文字について</b>このページのブラウザ実行には日本語の文字の形（フォント）が入っていないため、グラフの中の文字は英語にしています。自分のパソコンでは日本語フォントを設定すれば日本語も使えます。</div>

<h2 id="line">折れ線グラフ</h2>
<p><code>plt.plot(x, y)</code> で折れ線グラフになります。<code>marker="o"</code> は点に丸をつける指定です。<code>plt.show()</code> でグラフを表示します。このレッスンのコードは、1つずつ独立して動くように、どれも <code>import</code> から書いてあります。</p>
{{solo:line}}

<h2 id="bar-scatter">棒グラフと散布図</h2>
<p>種類ごとの大きさを比べるなら棒グラフ（<code>plt.bar</code>）、2つの数の関係を見るなら散布図（<code>plt.scatter</code>）です。散布図で点が右上がりに並んでいれば、「来店者が多いほど売上も多い」という関係が見えます。</p>
{{solo:bar}}
{{solo:scatter}}

<h2 id="loss">学習のようすを見る：損失のグラフ</h2>
<p>本編でAIを学習させると、毎回の「ずれ（損失）」を記録してグラフにします。下はその形をまねた例です。順調なら、最初は大きく下がり、だんだん平らになっていきます。</p>
{{solo:loss}}
<p>線が下がらない、途中で急に上がる、学習用は下がるのに確認用だけ上がっていく、といった形は、何かがうまくいっていない合図です。本編ではこのグラフを何度も読みます。</p>
''',
        'code': {
            'line': 'import matplotlib.pyplot as plt\n\nmonths = [1, 2, 3, 4, 5]\nsales = [120, 135, 160, 150, 190]\nplt.plot(months, sales, marker="o")\nplt.xlabel("month")\nplt.ylabel("sales")\nplt.title("Monthly sales")\nplt.show()',
            'bar': 'import matplotlib.pyplot as plt\n\nstores = ["Kokura", "Moji", "Yahata"]\ntotals = [565, 375, 420]\nplt.bar(stores, totals)\nplt.ylabel("sales")\nplt.show()',
            'scatter': 'import matplotlib.pyplot as plt\n\nvisitors = [300, 210, 320, 240, 380, 230, 350, 260]\nsales2 = [120, 80, 135, 95, 160, 90, 150, 110]\nplt.scatter(visitors, sales2)\nplt.xlabel("visitors")\nplt.ylabel("sales")\nplt.show()',
            'loss': 'import numpy as np\nimport matplotlib.pyplot as plt\n\nnp.random.seed(0)\nsteps = np.arange(1, 51)\nloss = 2.0 / steps ** 0.7 + np.random.normal(0, 0.03, 50)\nplt.plot(steps, loss)\nplt.xlabel("step")\nplt.ylabel("loss")\nplt.title("Training loss (example)")\nplt.show()\nprint(f"最初 {loss[0]:.2f} → 最後 {loss[-1]:.2f}")',
        },
        'quiz': [
            ('確認', '2つの数（たとえば来店者数と売上）の関係を見たいときに向いているグラフは？',
             ['棒グラフ', '散布図', '円グラフ', 'グラフは使わない'], 1,
             '散布図は、横軸と縦軸に2つの数をとって点を打つので、関係（右上がりなど）が見えます。'),
            ('確認', '<code>plt.xlabel("step")</code> は何をする？',
             ['横軸に名前をつける', '縦軸に名前をつける', 'グラフを消す', 'グラフを保存する'], 0,
             'xlabel は横軸（x軸）、ylabel は縦軸（y軸）の名前です。'),
            ('考えてみよう', 'AIの学習で、損失のグラフが最初から最後までほとんど下がらなかった。考えられることは？',
             ['学習がうまくいっている', '学習がうまく進んでいない可能性がある', 'グラフの色が悪い', '損失は下がらないのがふつう'], 1,
             '損失は学習が進むほど下がるのが順調な形です。下がらないなら、学習の歩幅やデータ、コードのどこかを疑います。'),
        ],
    },
    # ------------------------------------------------------------------ 13
    {
        'slug': '13-vectors',
        'title': 'ベクトル：矢印と数のならび',
        'en': 'Vectors as Arrows',
        'kind': '図で分かる',
        'desc': 'ベクトルを「数のならび」と「矢印」の2つの見かたで説明します。足し算・何倍・長さを図とNumPyで確かめ、AIが言葉をベクトルで表す（埋め込み）意味につなげます。',
        'motto': '数のならびは、向きと長さをもつ矢印でもある。',
        'goals': [
            'ベクトルを数のならびとしても、矢印としても思い描ける',
            '足し算・何倍・長さが、矢印でどうなるかわかる',
            'AIが言葉や画像をベクトルで表すことの意味がつかめる',
        ],
        'body': '''
<h2 id="two-views">2つの見かた</h2>
<p><strong>ベクトル</strong>は、数をならべたものです。<code>[3, 1]</code> は2つの数のならびですが、方眼紙の上では「右に3、上に1」進む<strong>矢印</strong>としても描けます。数学の記号が出てきたら、まず矢印を思い浮かべるのがこのレッスンのコツです。</p>
{{fig:bridge-vector}}

<h2 id="operations">足す・何倍・長さ</h2>
<ul>
<li><strong>足し算</strong>：同じ位置どうしを足す。矢印では「aの先にbをつなぐ」こと。</li>
<li><strong>何倍</strong>：全部の数を同じだけかける。矢印では「向きはそのまま、長さが変わる」こと。</li>
<li><strong>長さ</strong>：矢印の長さ。三平方の定理で求めます（<code>np.linalg.norm</code>）。</li>
</ul>
{{code:ops}}
<p>本編ではベクトルを太字の <b>a</b> や、上に矢印をつけた記号で書きます。<code>[3, 1]</code> の長さを <code>‖a‖</code> と書くこともあります。記号は見慣れなくても、やっていることはこのコードと同じです。</p>

<h2 id="embedding">AIは言葉をベクトルにする</h2>
<p>AIは、言葉や文章、画像を、何百〜何千個もの数のならび（ベクトル）に変えて扱います。これを<strong>埋め込み（エンベディング）</strong>と呼びます。2つや3つの数なら矢印を描けますが、数が増えても考えかたは同じです。</p>
<p>下は、説明のために作った小さな例です。「どれくらい動物っぽいか」「どれくらい食べ物っぽいか」の2つの数で言葉を表すと、意味の近い言葉は近い場所に集まります。</p>
{{code:embed}}
<p>本物の埋め込みでは、1つ1つの数が何を意味するかは人が決めるのではなく、学習で自動的に決まります。それでも「意味が近いものは近くにある」という性質は同じで、次のレッスンの「似ている度」につながります。</p>
''',
        'code': {
            'ops': 'import numpy as np\n\na = np.array([3, 1])\nb = np.array([1, 3])\nprint("a + b =", a + b)\nprint("2 * a =", 2 * a)\nprint("a の長さ =", np.linalg.norm(a))   # √(3² + 1²)\nprint("2a の長さ =", np.linalg.norm(2 * a))',
            'embed': '# [動物っぽさ, 食べ物っぽさ]（説明用に人が決めた数）\nwords = {\n    "ねこ":   np.array([0.9, 0.1]),\n    "いぬ":   np.array([0.8, 0.2]),\n    "りんご": np.array([0.1, 0.9]),\n    "パン":   np.array([0.0, 0.8]),\n}\ndef dist(w1, w2):\n    return np.linalg.norm(words[w1] - words[w2])\n\nprint(f"ねこ と いぬ   の距離: {dist(\'ねこ\', \'いぬ\'):.2f}")\nprint(f"ねこ と りんご の距離: {dist(\'ねこ\', \'りんご\'):.2f}")',
        },
        'quiz': [
            ('確認', 'ベクトル [2, 0] を矢印で描くと？',
             ['右に2進む矢印', '上に2進む矢印', '点', '左に2進む矢印'], 0,
             '1つ目が横（右が正）、2つ目が縦（上が正）なので、右に2進む矢印です。'),
            ('確認', 'ベクトル a を3倍すると、矢印はどうなる？',
             ['向きが変わり、長さはそのまま', '向きはそのまま、長さが3倍', '向きが逆になる', '何も変わらない'], 1,
             '全部の数を同じだけかけるので、向きは変わらず長さだけが3倍になります（マイナスをかけると逆向きになります）。'),
            ('考えてみよう', 'AIの埋め込みで「ねこ」と「いぬ」のベクトルが近い所にあるのは、何を表している？',
             ['文字の形が似ている', '意味や使われかたが似ている', '文字数が同じ', 'たまたま'], 1,
             '埋め込みは、意味や使われかたが近い言葉ほど近い場所に来るように学習されます。'),
        ],
    },
    # ------------------------------------------------------------------ 14
    {
        'slug': '14-dot-product-similarity',
        'title': '内積：2つのベクトルの「似ている度」',
        'en': 'Dot Product and Similarity',
        'kind': '図で分かる',
        'desc': '内積を「向きのそろいぐあい」として図で説明し、コサイン類似度で文章の似ている度を計算します。検索・推薦・RAG・アテンションの土台になる考えかたです。',
        'motto': 'かけて、足す。それで「どれくらい同じ向きか」がわかる。',
        'goals': [
            '内積の計算（同じ位置どうしをかけて足す）ができる',
            '内積が大きい・0・マイナスの意味を矢印で説明できる',
            'コサイン類似度で、似ているものを探す流れがわかる',
        ],
        'body': '''
<h2 id="compute">内積の計算</h2>
<p><strong>内積</strong>は、2つのベクトルの同じ位置どうしをかけて、全部足した数です。<code>[1, 2]</code> と <code>[3, 4]</code> なら、1×3 + 2×4 = 11。NumPyでは <code>np.dot(a, b)</code> または <code>a @ b</code> と書きます。</p>
{{code:dot}}

<h2 id="meaning">内積は「向きのそろいぐあい」</h2>
{{fig:bridge-dot}}
<p>長さが同じなら、2本の矢印が同じ向きに近いほど内積は大きく、直角なら0、反対向きならマイナスになります。</p>
{{code:directions}}

<h2 id="cosine">長さの影響を消す：コサイン類似度</h2>
<p>内積は長さにも左右されます。向きだけで比べたいときは、内積を2つの長さでわります。これを<strong>コサイン類似度</strong>と呼び、-1（正反対）〜1（同じ向き）の数になります。</p>
<p>下の例では、文章を「お金・料理・旅行」の3つの話題がどれくらい含まれるかで表し（説明用に人が決めた数）、質問にいちばん近い文章を探します。</p>
{{code:cosine}}
<div class="st-note"><b>本編とのつながり</b>この「質問に近い文章を探す」は、本編フェーズ11のRAG（検索拡張生成）の中心です。また、Transformerのアテンション（フェーズ07）も、内積で「どの言葉に注目するか」を決めています。数式で <code>q · k</code> や <code>QKᵀ</code> を見たら、内積で似ている度を測っているのだと思い出してください。</div>
''',
        'code': {
            'dot': 'import numpy as np\n\na = np.array([1, 2])\nb = np.array([3, 4])\nprint(1 * 3 + 2 * 4)\nprint(np.dot(a, b))\nprint(a @ b)',
            'directions': 'base = np.array([1, 0])\nprint("同じ向き:", base @ np.array([1, 0]))\nprint("直角   :", base @ np.array([0, 1]))\nprint("反対   :", base @ np.array([-1, 0]))',
            'cosine': 'def cos_sim(u, v):\n    return (u @ v) / (np.linalg.norm(u) * np.linalg.norm(v))\n\n# [お金, 料理, 旅行]\ndocs = {\n    "家計の見直しかた":  np.array([0.9, 0.1, 0.0]),\n    "時短レシピ10選":    np.array([0.1, 0.9, 0.0]),\n    "温泉旅行の予算":    np.array([0.5, 0.0, 0.8]),\n}\nquestion = np.array([0.7, 0.0, 0.6])   # 「旅行にいくらかかる？」\nfor title, v in docs.items():\n    print(f"{cos_sim(question, v):.2f}  {title}")\nbest = max(docs, key=lambda t: cos_sim(question, docs[t]))\nprint("いちばん近いのは:", best)',
        },
        'quiz': [
            ('確認', '<code>[2, 3]</code> と <code>[4, 1]</code> の内積は？',
             ['6', '11', '10', '[8, 3]'], 1,
             '同じ位置どうしをかけて足すので、2×4 + 3×1 = 8 + 3 = 11 です。'),
            ('確認', '2つのベクトルが直角のとき、内積は？',
             ['大きいプラス', '0', 'マイナス', '1'], 1,
             '直角なら内積は0です。「関係がない向き」を表します。'),
            ('考えてみよう', 'コサイン類似度を使って文章を探すとき、質問にいちばん近いとみなすのは？',
             ['コサイン類似度がいちばん1に近い文章', 'いちばん0に近い文章', 'いちばん長い文章', 'いちばん-1に近い文章'], 0,
             'コサイン類似度は同じ向きほど1に近くなるので、1に近い文章ほど似ていると考えます。'),
        ],
    },
    # ------------------------------------------------------------------ 15
    {
        'slug': '15-matrices',
        'title': '行列：ベクトルを動かす機械',
        'en': 'Matrices as Transformations',
        'kind': '図で分かる',
        'desc': '行列を「ベクトルを別のベクトルに動かす機械」として図で説明します。行列とベクトルのかけ算、引きのばしと回転、そしてニューラルネットワークの1つの層（W @ x + b）を、NumPyで確かめます。',
        'motto': '行列は、空間ごと動かす機械。ニューラルネットの層はその連続。',
        'goals': [
            '行列とベクトルのかけ算を、「各行との内積」として計算できる',
            '行列が点を引きのばしたり回したりすることを、図で説明できる',
            'ニューラルネットワークの1つの層が W @ x + b の形だとわかる',
        ],
        'body': '''
<h2 id="table">行列は数の表</h2>
<p><strong>行列</strong>は、数を縦横の表にならべたものです。NumPyのレッスンで見た2次元の配列そのものです。行列の使い道はいろいろありますが、AIで大事なのは「ベクトルにかけて、別のベクトルに変える機械」という見かたです。</p>

<h2 id="matvec">行列 × ベクトル</h2>
<p>行列にベクトルをかけると、行列の<strong>各行とベクトルの内積</strong>をならべた、新しいベクトルができます。前のレッスンの内積が、そのまま使われています。</p>
{{code:matvec}}

<h2 id="transform">空間を動かす</h2>
{{fig:bridge-matrix}}
<p>行列の数字を変えると、点の動きかたが変わります。下のコードで、長方形の4つの角に行列をかけて、どこへ動くか確かめてみましょう。</p>
{{code:transform}}
<p>2つの行列を続けてかけると、2つの動きを続けて行ったことになります。ただし、順番を入れかえると結果が変わることがあります（先に回してから引きのばすのと、その逆はちがう）。</p>

<h2 id="layer">ニューラルネットワークの1つの層</h2>
<p>超入門のレッスン04で、ニューラルネットワークは「つまみ（パラメータ）のかたまり」だと説明しました。そのつまみの正体は、ほとんどが行列 <code>W</code> の中の数と、足し算用のベクトル <code>b</code> です。1つの層の計算は次のようになります。</p>
<ol>
<li>入力 <code>x</code> に行列 <code>W</code> をかける（空間を動かす）</li>
<li>ベクトル <code>b</code> を足す（ずらす）</li>
<li>マイナスを0にするなど、簡単な「曲げ」を入れる（活性化関数）</li>
</ol>
{{code:layer}}
<p>層を何枚も重ねると、まっすぐな動きと曲げのくり返しで、複雑な形も表せるようになります。学習とは、この <code>W</code> と <code>b</code> の数を少しずつ調整することです。調整のしかたは次のレッスンで見ます。</p>
''',
        'code': {
            'matvec': 'import numpy as np\n\nM = np.array([[2, 0],\n              [1, 3]])\nv = np.array([1, 2])\nprint(M @ v)\nprint("1行目との内積:", M[0] @ v, " 2行目との内積:", M[1] @ v)',
            'transform': 'corners = np.array([[0, 0], [2, 0], [2, 1], [0, 1]])   # 長方形の角\nstretch = np.array([[1.5, 0],\n                    [0,   2]])\nrotate = np.array([[0, -1],\n                   [1,  0]])        # 90度回す\nprint("引きのばし:", [(stretch @ c).tolist() for c in corners])\nprint("90度回転  :", [(rotate @ c).tolist() for c in corners])\nprint("回してから引きのばす:", stretch @ rotate @ np.array([2, 1]))\nprint("引きのばしてから回す:", rotate @ stretch @ np.array([2, 1]))',
            'layer': 'np.random.seed(0)\nx = np.array([0.5, -1.0, 2.0])       # 入力（3つの数）\nW = np.random.randn(4, 3) * 0.5       # 4行3列：3つの数を4つの数に変える\nb = np.zeros(4)\nh = W @ x + b\nprint("W @ x + b      :", h.round(2))\nprint("曲げ（ReLU）後 :", np.maximum(h, 0).round(2))\nprint("形:", x.shape, "→", h.shape)',
        },
        'quiz': [
            ('確認', '<code>[[1, 0], [0, 1]]</code> の行列をベクトルにかけると、ベクトルはどうなる？',
             ['2倍になる', '変わらない', '90度回る', '0になる'], 1,
             'この行列は「何もしない行列」（単位行列）で、どんなベクトルもそのままになります。'),
            ('確認', '<code>[[2, 0], [1, 3]] @ [1, 2]</code> の結果は？',
             ['[2, 7]', '[3, 4]', '[2, 6]', '[4, 5]'], 0,
             '1行目との内積は 2×1 + 0×2 = 2、2行目との内積は 1×1 + 3×2 = 7 です。'),
            ('考えてみよう', '3つの数の入力を、4つの数に変える層の行列 W の形は？',
             ['(3, 4)', '(4, 3)', '(3, 3)', '(4, 4)'], 1,
             'W @ x で x（3つ）を4つに変えるには、4行3列の行列が必要です。行の数が出力の数、列の数が入力の数になります。'),
        ],
    },
    # ------------------------------------------------------------------ 16
    {
        'slug': '16-slopes-and-gradient-descent',
        'title': '傾きと坂くだり：微分のこころ',
        'en': 'Slopes and Gradient Descent',
        'kind': '図で分かる',
        'desc': '微分を「少し動かしたときの変化の割合（傾き）」として図で説明し、傾きの逆向きに少しずつ進む勾配降下法を、Pythonで1本のつまみについて動かします。AIの学習のしくみの核心です。',
        'motto': '傾きがわかれば、下り坂の向きがわかる。あとは少しずつ進むだけ。',
        'goals': [
            '傾き（微分）を「少し動かしたときの変化の割合」として説明できる',
            '傾きの符号から、どちらへ動けばずれが減るか判断できる',
            '勾配降下法と、学習率（歩幅）の役割がわかる',
        ],
        'body': '''
<h2 id="slope">傾き＝少し動かしたときの変化</h2>
<p>坂道で、一歩前に出たときにどれだけ高さが変わるか。それが<strong>傾き</strong>です。数学では、これを細かく考えたものを<strong>微分</strong>と呼びます。数式を使わなくても、「ほんの少し動かして、変化をはかる」ことで傾きは計算できます。</p>
{{code:slope}}
<p>この関数は w が 5 のときにいちばん小さくなる谷の形です。w=2 では傾きがマイナス（右へ行くと下がる）、w=8 ではプラス（右へ行くと上がる）、w=5 ではほぼ0（谷底）です。</p>

<h2 id="descent">傾きの逆へ、少しずつ進む</h2>
{{fig:bridge-slope}}
<p>AIの学習では、「ずれ（損失）」をできるだけ小さくしたい。そこで、つまみ w を<strong>傾きの逆向きに少しだけ</strong>動かします。傾きがマイナスなら右へ、プラスなら左へ。これをくり返すのが<strong>勾配降下法</strong>です。</p>
{{code:descent}}
<p>何回もくり返すうちに、w が谷底の 5 に近づき、ずれが小さくなっていくのがわかります。</p>

<h2 id="lr">歩幅（学習率）</h2>
<p>一度にどれだけ動くかを決める数を<strong>学習率</strong>（learning rate、<code>lr</code>）と呼びます。小さすぎるとなかなか着かず、大きすぎると谷を飛びこえて行ったり来たりし、さらに大きいと外へ飛んでいってしまいます。下のコードで、学習率ごとに w が6回でどう動くかを見てみましょう。</p>
{{code:lr}}
<p>0.05 はゆっくりしか近づかず、0.3 はなめらかに 5 へ近づきます。2.2 は 5 をはさんで右と左を行ったり来たりし、3.0 は往復のたびに谷底から遠ざかっていきます。ちょうどよい歩幅は問題ごとにちがうので、本編でも学習率はいくつか試して決めます。</p>
<div class="st-note"><b>つまみが何億個あっても</b>本物のAIでは、つまみは1本ではなく何百万〜何千億本あります。それぞれのつまみについて「その1本を少し動かすと損失がどう変わるか」（偏微分）をまとめたものを<strong>勾配</strong>と呼びます。全部を少しずつ動かして小さな計算で済ませるために、本編フェーズ01の「連鎖律と自動微分」で学ぶ誤差逆伝播法が使われます。</div>
''',
        'code': {
            'slope': 'def loss(w):\n    return 0.4 * (w - 5) ** 2 + 1   # w=5 で最小になる谷\n\ndef slope(f, w, h=1e-4):\n    return (f(w + h) - f(w)) / h      # 少し動かして、変化をはかる\n\nfor w in [2, 5, 8]:\n    print(f"w={w}: ずれ={loss(w):.2f}  傾き={slope(loss, w):+.2f}")',
            'descent': 'w = 1.0     # でたらめな出発点\nlr = 0.3    # 歩幅（学習率）\nfor step in range(10):\n    g = slope(loss, w)\n    w = w - lr * g          # 傾きの逆へ少しだけ\n    print(f"{step + 1:2d}回目 w={w:.3f} ずれ={loss(w):.4f}")',
            'lr': 'for lr in [0.05, 0.3, 2.2, 3.0]:\n    w = 1.0\n    path = []\n    for _ in range(6):\n        w = w - lr * slope(loss, w)\n        path.append(round(w, 1))\n    print(f"学習率 {lr}: w の動き {path}")',
        },
        'quiz': [
            ('確認', 'ある所で傾きがプラスだった。ずれを小さくするには、つまみをどちらへ動かす？',
             ['右（大きくする）', '左（小さくする）', '動かさない', 'どちらでも同じ'], 1,
             '傾きがプラスは「右へ行くと上がる」なので、逆の左へ動かすと下がります。勾配降下法は傾きの逆向きに動きます。'),
            ('確認', '谷底（いちばん低い所）での傾きは？',
             ['大きなプラス', 'ほぼ0', '大きなマイナス', '無限大'], 1,
             '谷底は平らなので傾きはほぼ0です。勾配降下法は、傾きが0に近づくと動きも小さくなり、谷底の近くで落ち着きます。'),
            ('考えてみよう', '学習率を大きくしすぎると、どうなりやすい？',
             ['いつも速く正確に着く', '谷を飛びこえて行ったり来たりしたり、外へ飛んでいったりする', '何も変わらない', 'つまみが増える'], 1,
             '歩幅が大きすぎると、谷底を通りこしてしまいます。本編でも学習率は結果を大きく左右する大事な設定です。'),
        ],
    },
    # ------------------------------------------------------------------ 17
    {
        'slug': '17-probability',
        'title': '確率：「どれくらいありそう」を数にする',
        'en': 'Probability for AI',
        'kind': '図で分かる',
        'desc': '確率・平均・ばらつき（標準偏差）を、サイコロのシミュレーションで体験します。AIが点数を確率に変えるsoftmaxと、確率に従って次の言葉を選ぶしくみも、Pythonで確かめます。',
        'motto': 'AIの答えは「いちばんありそう」を選んだ結果。',
        'goals': [
            '確率を「何回中何回くらい起きるか」として説明できる',
            '平均と標準偏差（ばらつき）の意味がわかる',
            'softmax で点数が確率に変わり、それに従って選ぶ流れがわかる',
        ],
        'body': '''
<h2 id="frequency">確率は「何回中何回」</h2>
<p>サイコロで1が出る確率は 1/6。これは「たくさん振ると、だいたい6回に1回出る」という意味です。実際にコンピュータで何回も振ってみると、回数を増やすほど 1/6（約0.167）に近づきます。</p>
{{code:dice}}

<h2 id="mean-std">平均とばらつき</h2>
<p>データを1つの数でまとめるときは<strong>平均</strong>を使いますが、平均が同じでも、値が平均の近くに集まっているか、大きく散らばっているかはちがいます。その散らばりを表すのが<strong>標準偏差</strong>（std）です。</p>
{{code:std}}
<p>本編では、データを「平均0、ばらつき1」にそろえる前処理（標準化）がよく出てきます。値の大きさがそろうと、学習が安定しやすくなるからです。</p>

<h2 id="softmax">点数を確率に変える：softmax</h2>
{{fig:bridge-softmax}}
<p>超入門のレッスン05で、チャットAIは「次の言葉の見込み」を計算してから言葉を選ぶと説明しました。その見込みは、まず候補ごとの点数として出され、<strong>softmax</strong>という計算で「全部足すと1になる確率」に直されます。</p>
{{code:softmax}}

<h2 id="sampling">確率に従って選ぶ</h2>
<p>いつもいちばん確率の高い言葉を選ぶと、毎回同じ答えになります。そこで多くのチャットAIは、確率に従って少し運を混ぜて選びます。同じ質問でも答えが毎回少しちがうのは、このためです。</p>
{{code:sample}}
<div class="st-note"><b>本編とのつながり</b>本編では、確率は「確率と分布」（フェーズ01）で、softmax と次の言葉の選びかたは、Transformer（フェーズ07）や「ゼロから作るLLM」（フェーズ10）でくわしく扱います。「温度」（temperature）という設定で、運の混ぜぐあいを調整する話も出てきます。</div>
''',
        'code': {
            'dice': 'import numpy as np\n\nnp.random.seed(1)\nfor n in [12, 600, 60000]:\n    rolls = np.random.randint(1, 7, size=n)   # 1〜6 を n 回\n    print(f"{n:>6}回振って 1が出た割合: {(rolls == 1).mean():.3f}")',
            'std': 'a = np.array([49, 50, 51, 50, 50])\nb = np.array([10, 90, 30, 70, 50])\nprint("a: 平均", a.mean(), " 標準偏差", round(a.std(), 1))\nprint("b: 平均", b.mean(), " 標準偏差", round(b.std(), 1))',
            'softmax': 'def softmax(scores):\n    e = np.exp(scores - np.max(scores))   # 大きすぎる数を避けるための工夫\n    return e / e.sum()\n\nwords = ["ねこ", "いぬ", "とり", "さかな"]\nscores = np.array([2.0, 1.2, 0.1, -1.0])\nprobs = softmax(scores)\nfor w, p in zip(words, probs):\n    print(f"{w}: {p:.2f}")\nprint("合計:", round(probs.sum(), 6))',
            'sample': 'rng = np.random.default_rng(0)\npicks = [rng.choice(words, p=probs) for _ in range(10)]\nprint(" ".join(picks))\nprint("いつも最大を選ぶと:", words[int(np.argmax(probs))])',
        },
        'quiz': [
            ('確認', 'コインを投げて表が出る確率が 0.5 のとき、1000回投げたら表はだいたい何回？',
             ['ちょうど1000回', 'だいたい500回', 'だいたい50回', '0回'], 1,
             '確率0.5は「2回に1回くらい」なので、1000回ならだいたい500回です。ぴったりではなく、少しずれるのがふつうです。'),
            ('確認', 'softmax の結果について正しいのは？',
             ['全部足すと1になる', 'マイナスの値が出ることがある', 'いちばん大きい値だけが1で、ほかは0', '必ず全部同じ値になる'], 0,
             'softmax は点数を0〜1の値に直し、全部足すとちょうど1になるようにします。点数が高いほど大きな値になります。'),
            ('考えてみよう', '同じ質問をチャットAIに2回したら、ちがう答えが返ってきた。主な理由として正しいのは？',
             ['AIが壊れている', '確率に従って、少し運を混ぜて言葉を選んでいるから', '1回目の答えを忘れて学習し直したから', 'インターネットが遅いから'], 1,
             '多くのチャットAIは、いちばん確率の高い言葉だけでなく、確率に従って選ぶので、答えが少しずつ変わります。'),
        ],
    },
    # ------------------------------------------------------------------ 18
    {
        'slug': '18-calling-ai-from-code',
        'title': 'AIをコードから呼ぶ：APIのしくみ',
        'en': 'Calling AI from Code',
        'kind': '手を動かす',
        'desc': 'ChatGPTやClaudeのようなAIを、画面ではなくコードから使う「API」のしくみを学びます。質問と答えのJSONを作って読み、APIキーを安全に扱う方法と、実際の呼び出しコードの形がわかります。',
        'motto': 'APIは「決まった形で頼むと、決まった形で返ってくる」窓口。APIキーはその合い鍵。',
        'goals': [
            'APIのやりとりが「リクエストを送ってレスポンスを受け取る」ことだとわかる',
            '質問と答えのJSONを、Pythonの辞書として作り、読める',
            'APIキーをコードに書かず、環境変数で扱う理由がわかる',
        ],
        'body': '''
<h2 id="what-is-api">APIとは</h2>
<p>チャットAIは、ふだんはブラウザやアプリの画面から使います。同じAIを<strong>自分のプログラムから</strong>使えるようにした窓口が <strong>API</strong> です。APIを使うと、たくさんの文章をまとめて要約する、自分のアプリにAIの返事を組みこむ、といったことができます。本編フェーズ11以降のアプリ作りやエージェント作りは、ほとんどがこのしくみの上に作られています。</p>
{{fig:bridge-api}}

<h2 id="request">頼みかたの形（リクエスト）</h2>
<p>多くのAIサービスでは、「どのモデルを使うか」「最大どれくらいの長さで答えるか」「これまでの会話」を、辞書（JSON）の形で送ります。会話は、だれの発言か（<code>role</code>）と中身（<code>content</code>）の組をならべたリストです。</p>
{{code:request}}
<p><code>json.dumps</code> は、辞書をインターネットで送れる文字の形（JSON）に変える命令です。実際に送るときは、この文字に APIキーなどを添えて、サービスのアドレスへ送ります。</p>

<h2 id="response">答えの読みかた（レスポンス）</h2>
<p>答えも JSON で返ってきます。下は、返ってくる形をまねた例です（実際の項目名はサービスによってちがいます）。レッスン03でやったように、外側から順にたどって中身を取り出します。</p>
{{code:response}}
<p><code>usage</code> には、使ったトークンの数が入っています。APIの料金は、多くの場合このトークン数で決まります（超入門レッスン06）。</p>

<h2 id="fake">本物を呼ばずに練習する</h2>
<p>本物のAPIを呼ぶには、サービスへの登録とAPIキーが必要で、使った分だけ料金がかかることもあります。最初は、返事をまねする「にせもののAI」の関数で、流れだけを確かめるのが安全です。本編でも、テストのときはこうした「にせもの」をよく使います。</p>
{{code:fake}}

<h2 id="key">APIキーの扱いかた</h2>
<p><strong>APIキー</strong>は、あなたのアカウントでAIを使うための合い鍵です。他人に知られると、勝手に使われて料金を請求されるおそれがあります。次の3つを必ず守ります。</p>
<ul>
<li><strong>コードに直接書かない</strong>：コードは人に見せたり、GitHubに上げたりすることがあります。</li>
<li><strong>環境変数から読む</strong>：パソコンの設定（環境変数）や、公開しない <code>.env</code> ファイルに入れ、コードではそこから読み込みます。</li>
<li><strong>人に送らない・貼らない</strong>：チャットAIや質問サイトにコードを貼るときも、キーが入っていないか確かめます。もし漏れたら、すぐにサービスの管理画面でそのキーを無効にします。</li>
</ul>
{{code:env}}
<p>このページのブラウザ実行には、APIキーが入っていないので <code>None</code>（なし）になります。それで正しい状態です。</p>

<h2 id="real">本物の呼び出しはこんな形</h2>
<p>自分のパソコンで、サービスの公式ライブラリを入れ、APIキーを環境変数に設定すると、次のような短いコードでAIを呼べます。下は Anthropic（Claude）の例です。OpenAI や Google のAPIも、名前はちがっても「モデル・最大の長さ・会話を送り、答えを受け取る」という流れは同じです。このコードはブラウザでは動かないので、実行ボタンはついていません。</p>
{{show:real}}
<p>くわしい準備と、エラーが出たときの対処は、本編フェーズ00の<a href="../../phases/00-setup-and-tooling/04-apis-and-keys/index.html">「APIとキー」</a>で学びます。モデルの名前や料金は変わることがあるので、使う前にサービスの公式の資料で確かめてください。</p>
''',
        'code': {
            'request': 'import json\n\nrequest = {\n    "model": "使うモデルの名前",\n    "max_tokens": 256,\n    "messages": [\n        {"role": "user", "content": "ニューラルネットワークを一文で説明して"},\n    ],\n}\nprint(json.dumps(request, ensure_ascii=False, indent=2))',
            'response': 'response_text = """\n{\n  "role": "assistant",\n  "content": [{"type": "text", "text": "例から学んで答えを出す、つまみのかたまりです。"}],\n  "usage": {"input_tokens": 18, "output_tokens": 21}\n}\n"""\nresponse = json.loads(response_text)    # JSONの文字 → 辞書\nprint(response["content"][0]["text"])\nprint("使ったトークン:", response["usage"]["input_tokens"] + response["usage"]["output_tokens"])',
            'fake': 'def fake_ai(messages):\n    question = messages[-1]["content"]\n    return {\n        "content": [{"type": "text", "text": f"（にせもの）「{question}」への答えです"}],\n        "usage": {"input_tokens": len(question), "output_tokens": 20},\n    }\n\nhistory = [{"role": "user", "content": "おすすめの勉強法は？"}]\nreply = fake_ai(history)\nanswer = reply["content"][0]["text"]\nhistory.append({"role": "assistant", "content": answer})   # 会話を続けるには履歴に足す\nprint(answer)\nprint(len(history), "件の会話")',
            'env': 'import os\n\nkey = os.environ.get("ANTHROPIC_API_KEY")\nprint("キーが設定されている？", key is not None)\n# print(key) のように、キーそのものを表示しないこと',
            'real': '# 準備（自分のパソコンのターミナルで）:\n#   pip install anthropic\n#   環境変数 ANTHROPIC_API_KEY にキーを設定し、LLM_MODEL に使うモデルの名前を入れておく\nimport os\nimport anthropic\n\nclient = anthropic.Anthropic()          # キーは環境変数 ANTHROPIC_API_KEY から自動で読まれる\nresponse = client.messages.create(\n    model=os.environ["LLM_MODEL"],       # モデルの名前は公式の資料で確認する\n    max_tokens=256,\n    messages=[{"role": "user", "content": "ニューラルネットワークを一文で説明して"}],\n)\nprint(response.content[0].text)',
        },
        'quiz': [
            ('確認', 'APIキーの扱いかたとして正しいのは？',
             ['コードの1行目に直接書いておく', '環境変数などに入れて、コードではそこから読み込む', 'チャットAIに貼って意味を聞く', 'GitHubで公開して共有する'], 1,
             'APIキーは合い鍵なので、コードに書かず、環境変数や公開しないファイルに置きます。漏れたらすぐ無効にします。'),
            ('確認', 'APIで会話を送るときの messages の中身として、いちばん近いものは？',
             ['質問の文字だけ', 'role（だれの発言か）と content（中身）の組をならべたリスト', 'APIキーだけ', '画像ファイル'], 1,
             '会話は「だれが何を言ったか」の組のリストで送ります。会話を続けるときは、AIの返事も履歴に足して次に送ります。'),
            ('考えてみよう', '答えが <code>{"content": [{"text": "OK"}]}</code> の形で返ってきた。「OK」を取り出すのは？',
             ['reply["text"]', 'reply["content"]["text"]', 'reply["content"][0]["text"]', 'reply[0]'], 2,
             '"content" はリストなので、まず [0] で最初の要素（辞書）を取り、その "text" を読みます。'),
        ],
    },
    # ------------------------------------------------------------------ 19
    {
        'slug': '19-how-to-walk-the-main-course',
        'title': '本編の歩き方：フェーズ00・01の進みかた',
        'en': 'How to Walk the Main Course',
        'kind': '読む',
        'desc': '本編フェーズ00（セットアップとツール）の14本のうち最初に読む4本と後回しでいいもの、フェーズ01（数学の基礎）の読む順番、つまずいたときの戻りかたを、実際のレッスンに沿って案内します。',
        'motto': '全部を順番にやらない。いま要るものから、必要になったら戻る。',
        'goals': [
            'フェーズ00で最初に読むレッスンと、後回しでいいレッスンがわかる',
            'フェーズ01の数学を、どの順番で読めばいいかわかる',
            '本編でつまずいたとき、このコースのどこに戻ればいいかわかる',
        ],
        'body': '''
<h2 id="congrats">ここまでできたこと</h2>
<p>おつかれさまでした。このコースで、Pythonの基本、NumPy・pandas・グラフ、ベクトル・内積・行列・傾き・確率、そしてAPIのしくみまで体験しました。本編のコードの多くは、この組み合わせでできています。</p>
<p>ここからの本編は、原典「AI Engineering from Scratch」の日本語版で、エンジニア向けの本格的な内容です。1本が30分〜2時間ほどあり、ブラウザだけでなく自分のパソコンで動かす前提のレッスンも多くなります。最初に「どこから読むか」を決めておきましょう。</p>

<h2 id="phase00">フェーズ00は、まず4本だけ</h2>
<p>フェーズ00「セットアップとツール」には14本ありますが、開発者向けの道具の話が多く、最初から全部は要りません。本文を読んで、次のように分けました。</p>
{{fig:bridge-walk}}
<div class="st-routes">
<div class="st-route"><h3>最初に読む4本</h3><ul>
<li><a href="''' + P + '''00-setup-and-tooling/13-python-for-ai-engineering/index.html">13 AIエンジニアリングのためのPython</a>：このコースのPythonの続き。本編のコードでよく使う書きかたと、NumPyが速い理由。2時間ほどあるので2回に分けてもOK。</li>
<li><a href="''' + P + '''00-setup-and-tooling/05-jupyter-notebooks/index.html">05 Jupyter Notebook</a>：自分の手元でコードを少しずつ試す道具。このサイトの「▶ 実行」の次の一歩です。</li>
<li><a href="''' + P + '''00-setup-and-tooling/06-python-environments/index.html">06 Python環境</a>：自分のパソコンにライブラリを入れるときの、プロジェクトごとの入れもの（仮想環境）の作りかた。</li>
<li><a href="''' + P + '''00-setup-and-tooling/04-apis-and-keys/index.html">04 APIとキー</a>：レッスン18の続き。APIキーの保存のしかたと、最初の呼び出し。LLMを使うアプリを作りたい人は早めに。</li>
</ul></div>
<div class="st-route"><h3>必要になったら読む</h3><ul>
<li><a href="''' + P + '''00-setup-and-tooling/01-dev-environment/index.html">01 開発環境</a>：Python・Node.js・Rustまで一式そろえる内容。最初はPythonの部分だけで十分です。</li>
<li><a href="''' + P + '''00-setup-and-tooling/02-git-and-collaboration/index.html">02 Git</a>：自分のコードの変更を記録し、保存・共有したくなったら。</li>
<li><a href="''' + P + '''00-setup-and-tooling/08-editor-setup/index.html">08 エディター</a>・<a href="''' + P + '''00-setup-and-tooling/10-terminal-and-shell/index.html">10 端末とシェル</a>：長いコードを書き始めたら。</li>
<li><a href="''' + P + '''00-setup-and-tooling/09-data-management/index.html">09 データ管理</a>：Hugging Faceなどのデータセットを読み込んだり、学習用と確認用に分けたりし始めたら（フェーズ02以降）。</li>
<li><a href="''' + P + '''00-setup-and-tooling/12-debugging-and-profiling/index.html">12 デバッグとプロファイリング</a>：学習のコードを自分で書いて、うまく動かなくなったら。</li>
</ul></div>
<div class="st-route"><h3>後回しでいい</h3><ul>
<li><a href="''' + P + '''00-setup-and-tooling/03-gpu-setup-and-cloud/index.html">03 GPUとクラウド</a>：このレッスン自身が「フェーズ1〜3のほとんどはCPUで動く」と書いています。CNNやTransformerを学習させるフェーズ04以降で必要になったら。無料のGoogle Colabの使いかたもここにあります。</li>
<li><a href="''' + P + '''00-setup-and-tooling/07-docker-for-ai/index.html">07 Docker</a>：作ったものをサーバーで動かすとき（フェーズ17あたり）。</li>
<li><a href="''' + P + '''00-setup-and-tooling/11-linux-for-ai/index.html">11 Linux</a>：クラウドのGPUマシンなど、Linuxのコンピュータを使うとき。</li>
<li><a href="''' + P + '''00-setup-and-tooling/14-domestic-gpu-ecosystems/index.html">14 国内GPUエコシステム</a>：中国のAI向け半導体（Huawei Ascendなど）をNVIDIAとくらべて選ぶ話で、ここでの「国内」は中国のことです。日本の読者は読まなくても先へ進めます。</li>
</ul></div>
</div>

<h2 id="phase01">フェーズ01の数学は、この順番で</h2>
<p>フェーズ01「数学の基礎」は22本あります。全部を先に終わらせる必要はありません。このコースの数学のレッスンと対応する本から読み、残りは本編で出てきたときに戻ってくるのがおすすめです。</p>
<ol>
<li><a href="''' + P + '''01-math-foundations/01-linear-algebra-intuition/index.html">01 線形代数の直観</a>・<a href="''' + P + '''01-math-foundations/02-vectors-matrices-operations/index.html">02 ベクトル、行列、演算</a>・<a href="''' + P + '''01-math-foundations/03-matrix-transformations/index.html">03 行列の変換</a>（このコースの13〜15の続き）</li>
<li><a href="''' + P + '''01-math-foundations/04-calculus-for-ml/index.html">04 機械学習のための微積分</a>・<a href="''' + P + '''01-math-foundations/05-chain-rule-and-autodiff/index.html">05 連鎖律と自動微分</a>（16の続き。05は誤差逆伝播法のしくみ）</li>
<li><a href="''' + P + '''01-math-foundations/06-probability-and-distributions/index.html">06 確率と分布</a>（17の続き）</li>
<li><a href="''' + P + '''01-math-foundations/08-optimization/index.html">08 最適化</a>（勾配降下法のいろいろな工夫）</li>
</ol>
<p>ここまで読めたら、<a href="''' + P + '''02-ml-fundamentals/01-what-is-machine-learning/index.html">フェーズ02「機械学習とは何か」</a>に進めます。フェーズ01の07（ベイズの定理）以降は、本編で名前が出てきたときに読めば十分です。</p>

<h2 id="routes">目的がはっきりしている人は</h2>
<p>LLMを使ったアプリを作りたい、エージェントを作りたいなど、目的が決まっているなら、<a href="../../learning-paths/index.html">学習パス（目的別ルート）</a>で役割を選ぶと、必要なレッスンだけを順番に案内してくれます。超入門のレッスン12の<a href="../../start/12-where-to-go-next/index.html">目的別の入口</a>も参考にしてください。</p>

<h2 id="stuck">つまずいたら、ここに戻る</h2>
<ul>
<li><strong>コードの書きかたがわからない</strong> → レッスン01〜07</li>
<li><strong>エラーが出て止まった</strong> → レッスン08（エラーは下から読む）</li>
<li><strong>np. や shape が出てきてわからない</strong> → レッスン10</li>
<li><strong>表やグラフの扱い</strong> → レッスン11・12</li>
<li><strong>ベクトル・内積・行列・埋め込み・アテンション</strong> → レッスン13〜15</li>
<li><strong>微分・勾配・学習率</strong> → レッスン16</li>
<li><strong>確率・softmax・サンプリング</strong> → レッスン17</li>
<li><strong>APIキー・LLMの呼び出し</strong> → レッスン18</li>
</ul>
<p>わからない言葉は、本文の緑の点線をタップすれば意味が出ます。「復習カードに追加」しておけば、<a href="../../my/index.html">学習の記録・復習</a>のページでまとめて見直せます。</p>
''',
        'quiz': [
            ('確認', 'このレッスンで、フェーズ00の中で「最初に読む」としたのは？',
             ['14本すべてを1番から順に', 'AIのためのPython・Jupyter・Python環境・APIとキーの4本', 'DockerとLinuxとGPU', 'どれも読まなくてよい'], 1,
             'フェーズ00は開発者向けの道具が多いので、まずPythonを書いて動かすのに必要な4本から読み、ほかは必要になったら戻るのがおすすめです。'),
            ('確認', 'フェーズ01（数学の基礎）の進めかたとして、このレッスンのおすすめは？',
             ['22本を全部終わらせてからフェーズ02へ', '線形代数・微積分・確率・最適化の数本を先に読み、残りは出てきたときに戻る', '数学は一切読まない', '22本目から逆順に読む'], 1,
             '先に読むのは、このコースの数学のレッスンとつながる01〜06と08です。残りは本編で必要になったときに戻れば十分です。'),
            ('考えてみよう', '本編のレッスンで「QKᵀ」という式が出てきて意味がわからない。このコースのどこに戻る？',
             ['レッスン08 エラーの読みかた', 'レッスン14 内積（似ている度）と15 行列', 'レッスン12 グラフ', 'レッスン18 API'], 1,
             'QKᵀ は、たくさんのベクトルどうしの内積をまとめて行列で計算したものです。内積と行列のレッスンに戻ると意味がつかめます。'),
        ],
    },
]
