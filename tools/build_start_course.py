#!/usr/bin/env python3
"""日本語版オリジナルのコースのページを作るスクリプト。
    「はじめてのAI（超入門）」     start/   ← tools/start_course_content.py
    「つなぎコース（本編への準備）」 bridge/  ← tools/bridge_course_content.py

使い方（リポジトリのルートで）:
    python3 tools/build_start_course.py

やること（コースごとに）:
    DIR/index.html と DIR/NN-.../index.html を中身のファイルから作る
    assets/search-index.js の末尾にコースのレッスンを入れる（何度流しても同じ結果）
    sitemap.xml にコースのページを入れる
    assets/learn/runnable.js にコースの実行できるコードを入れる（他のレッスンの分はそのまま）
その後 python3 tools/build_learn_data.py を流すと、検索と用語辞書のデータもコースに追従する。
（build_learn_data.py は runnable.js も作り直すので、手元の環境で既存の判定が変わる場合は
  先に build_learn_data.py を流し、最後にこのスクリプトを流して runnable.js を整えること）
"""
import hashlib, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import start_course_content  # noqa: E402
import bridge_course_content  # noqa: E402

SITE = 'https://ssongtian481-ctrl.github.io/ai-engineering-jp/'
TEMPLATE = os.path.join(ROOT, 'phases', '00-setup-and-tooling', 'index.html')  # 深さ2のページ

# コースごとの設定。超入門の値は、このスクリプトを2コース対応にする前の出力と同じになるようにしてある。
START = {
    'dir': 'start', 'label': start_course_content.COURSE['title'], 'mark': '★', 'minutes': 5,
    'course': start_course_content.COURSE, 'lessons': start_course_content.LESSONS,
    'figures_js': 'assets/start/figures-start.js',
    'page_title': start_course_content.COURSE['title'] + '：プログラミングも数学も初めての人のAI入門',
    'tag': 'はじめての方へ・日本語版オリジナル',
    'facts': [('対象', 'プログラミングも数学もしたことがない人'), ('時間', '1本5分ほど×12本（全部で1時間ほど）'),
              ('必要なもの', 'ブラウザだけ。インストール不要・数式なし'), ('ゴール', 'AIの仕組みをことばで説明でき、本編のどこから入るか決められる')],
    'cta2': ('本編の学習パスを見る', '{base}learning-paths/index.html'),
    'origin': 'このコースは「AIエンジニアリング入門 日本語版」のために書き下ろしたオリジナル教材です。原典「AI Engineering from Scratch」の翻訳ではありません。本編（フェーズ00〜19）は原典の日本語版です。',
    'footer_note': '「はじめてのAI（超入門）」は日本語版のオリジナル教材で、原典の翻訳ではありません。用語辞書（タップで説明表示）も日本語版の独自追加です。',
    'last_next': ('{base}bridge/index.html', bridge_course_content.COURSE['title'], '次はつなぎコースへ →'),
    'parts': None, 'intro': '',
}
_B = bridge_course_content.COURSE
BRIDGE = {
    'dir': 'bridge', 'label': _B['title'], 'mark': _B['nav_mark'], 'minutes': _B['minutes'],
    'course': _B, 'lessons': bridge_course_content.LESSONS,
    'figures_js': 'assets/bridge/figures-bridge.js',
    'page_title': _B['page_title'], 'tag': _B['tag'], 'facts': _B['facts'],
    'cta2': (_B['cta2'][0], _B['cta2'][1]),
    'origin': _B['origin'], 'footer_note': _B['footer_note'],
    'last_next': ('{base}' + _B['last_next'][0].replace('../../', ''), _B['last_next'][1], _B['last_next'][2]),
    'parts': _B['parts'],
    'intro': '<div class="st-note"><b>このコースの前に</b>AIとは何か、チャットAIの仕組み、Pythonの最初の一歩は<a href="../start/index.html">はじめてのAI（超入門）</a>で扱っています。まだの人は、そちらからどうぞ。</div>\n',
}
COURSES = [START, BRIDGE]

ICON_LAYERS = '<svg viewbox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path></svg>'
ICON_CLOCK = '<svg viewbox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>'
ICON_STAR = '<svg viewbox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"></path></svg>'
ICON_TARGET = '<svg viewbox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>'

e = html.escape
# style.css にはバージョンが付いていないので、ブラウザが古いCSSを持ったままになることがある。
# このコースのページだけでも、中身が変わったら別のURLになるよう、中身から作った短い値を付ける。
CSS_V = hashlib.sha1(open(os.path.join(ROOT, 'assets', 'style.css'), 'rb').read()).hexdigest()[:8]


def lesson_url(C, L):
    return '%s/%s/index.html' % (C['dir'], L['slug'])


def num(L):
    return L['slug'][:2]


# ---------------------------------------------------------------- ひな形（ナビ・サイドバー・フッター）
def template_parts(C):
    s = open(TEMPLATE, encoding='utf-8').read()
    nav = s[s.index('<header class="navbar">'):s.index('<aside class="sidebar"')]
    side = s[s.index('<aside class="sidebar"'):s.index('</aside>') + len('</aside>')]
    side = side.replace('class="nav-item active"', 'class="nav-item"')
    cta = s[s.index('<section class="cta-box">'):s.index('</footer>') + len('</footer>')]
    cta = cta.replace('本サイトは原典教材の日本語版です。用語辞書（タップで説明表示）は日本語版の独自追加です。', C['footer_note'])
    return nav, side, cta


def rebase(fragment, base):
    """深さ2（../../）で書かれた相対リンクを、指定の深さに置き換える。"""
    return fragment.replace('../../', base)


def sidebar(side, base, C, active_slug, on_course_top):
    """オリジナルのコースを学習パスより前（いちばん上）に置く。レッスンの一覧は、いま見ているコースの分だけ出す。"""
    out = ''
    for K in COURSES:
        here = K is C
        out += '<a class="nav-item%s" href="%s%s/index.html"><span class="nav-num">%s</span><span class="nav-title">%s</span><span class="nav-count">%d</span></a>' % (
            ' active' if here and (active_slug or on_course_top) else '', base, K['dir'], K['mark'], e(K['label']), len(K['lessons']))
        if here:
            out += '<div class="nav-lessons">' + ''.join(
                '<a%s href="%s%s">%s %s</a>' % (' class="active"' if L['slug'] == active_slug else '', base, lesson_url(K, L), num(L), e(L['title']))
                for L in K['lessons']) + '</div>'
    side = rebase(side, base)
    return side.replace('<div class="nav-special">', '<div class="nav-special">' + out, 1)


# ---------------------------------------------------------------- 本文の部品
KEYWORDS = r'\b(def|return|for|in|if|not|else|elif|while|import|from|as|and|or|True|False|None|print|len|range|max|try|except|lambda|break|is)\b'
TOKEN = re.compile(r'(?P<c>#[^\n]*)|(?P<s>"[^"\n]*"|\'[^\'\n]*\')|(?P<n>\b\d+(?:\.\d+)?\b)|(?P<k>' + KEYWORDS + ')')


def highlight(code):
    out, pos = [], 0
    for m in TOKEN.finditer(code):
        out.append(e(code[pos:m.start()], quote=False))
        cls = {'c': 'syn-comment', 's': 'syn-string', 'n': 'syn-number', 'k': 'syn-keyword'}[m.lastgroup if m.lastgroup in 'csnk' else 'k']
        out.append('<span class="%s">%s</span>' % (cls, e(m.group(0), quote=False)))
        pos = m.end()
    out.append(e(code[pos:], quote=False))
    return ''.join(out)


def code_block(code, mode='code'):
    """mode: code（実行できる）/ solo（前後と引き継がずに実行できる）/ show（見せるだけ）/ sh（ターミナルで打つコマンド。見せるだけ）"""
    if mode == 'sh':
        # 言語の表示が python ではないので、learn.js は実行ボタンを付けず、Python のコードの番号にも数えない
        return '<pre class="st-shell"><span class="code-lang">ターミナル</span><button class="code-copy" data-code="%s">Copy</button><code>%s</code></pre>' % (
            e(code, quote=True), highlight_shell(code))
    attr = ' data-run-solo' if mode == 'solo' else ''
    return '<pre%s><span class="code-lang">python</span><button class="code-copy" data-code="%s">Copy</button><code>%s</code></pre>' % (
        attr, e(code, quote=True), highlight(code))


def highlight_shell(code):
    """ターミナルのコマンド。# から後ろ（説明）だけ色を変える。"""
    out = []
    for ln in code.split('\n'):
        i = ln.find('#')
        out.append(e(ln, quote=False) if i < 0 else e(ln[:i], quote=False) + '<span class="syn-comment">%s</span>' % e(ln[i:], quote=False))
    return '\n'.join(out)


# ---------------------------------------------------------------- 数式
# 本文では {{m:…}}（文中）と {{M:…}}（1行で大きく）に LaTeX で書く。
# 本編と同じ LaTeX をそのまま data-tex に残し、いまは下の小さな変換で HTML にして表示する。
# KaTeX がページに読み込まれていれば（本編側で入る予定）、st-math の要素は data-tex から描き直される。
GREEK = {'alpha': 'α', 'beta': 'β', 'gamma': 'γ', 'delta': 'δ', 'epsilon': 'ε', 'eta': 'η', 'theta': 'θ', 'lambda': 'λ',
         'mu': 'μ', 'pi': 'π', 'sigma': 'σ', 'Sigma': 'Σ', 'Delta': 'Δ'}
SYMBOLS = {'partial': '∂', 'nabla': '∇', 'cdot': '·', 'times': '×', 'leftarrow': ' ← ', 'rightarrow': ' → ', 'approx': ' ≈ ',
           'in': ' ∈ ', 'ldots': '…', 'cdots': '⋯', 'le': ' ≤ ', 'ge': ' ≥ ', 'neq': ' ≠ ', 'top': '⊤', 'quad': '\u2003', ',': '\u2009'}
FUNCS = {'log', 'exp', 'max', 'min', 'sin', 'cos'}
TEX_TOKEN = re.compile(r'\\[A-Za-z]+|\\.|[{}_^]|[A-Za-z]|\d+(?:\.\d+)?|\s+|.', re.S)


class Tex:
    """このコースで使う範囲だけの小さな LaTeX → HTML 変換（Σ・分数・添え字・∂・∇・太字・ハットなど）。"""
    def __init__(self, src, display):
        self.t = [x for x in TEX_TOKEN.findall(src)]
        self.i = 0
        self.display = display

    def peek(self):
        return self.t[self.i] if self.i < len(self.t) else None

    def take(self):
        x = self.peek()
        self.i += 1
        return x

    def group_raw(self):
        """{…} の中身の LaTeX をそのまま返す"""
        assert self.take() == '{', 'expected {'
        depth, out = 1, []
        while True:
            x = self.take()
            assert x is not None, 'unclosed {'
            if x == '{':
                depth += 1
            elif x == '}':
                depth -= 1
                if depth == 0:
                    return ''.join(out)
            out.append(x)

    def arg(self):
        """1つの引数（{…} か 1文字）を HTML にする"""
        while self.peek() is not None and self.peek().isspace():
            self.take()
        if self.peek() == '{':
            return Tex(self.group_raw(), False).html()
        return Tex(self.take(), False).html()

    def scripts(self):
        sub = sup = None
        while self.peek() in ('_', '^'):
            k = self.take()
            v = self.arg()
            if k == '_':
                sub = v
            else:
                sup = v
        return sub, sup

    def html(self):
        out = []
        while self.peek() is not None:
            x = self.take()
            if x == '\\sum':
                sub, sup = self.scripts()
                if self.display:
                    out.append('<span class="st-sum"><span class="st-sum-up">%s</span><span class="st-sum-sym">Σ</span><span class="st-sum-lo">%s</span></span>' % (sup or '', sub or ''))
                else:
                    out.append('Σ' + ('<sub>%s</sub>' % sub if sub else '') + ('<sup>%s</sup>' % sup if sup else ''))
                continue
            if x == '\\frac':
                a, b = self.arg(), self.arg()
                out.append('<span class="st-frac"><span class="st-num">%s</span><span class="st-den">%s</span></span>' % (a, b))
            elif x in ('\\mathbf', '\\boldsymbol'):
                out.append('<b class="st-bold">%s</b>' % re.sub(r'</?i>', '', self.arg()))
            elif x == '\\mathbb':
                v = self.group_raw() if self.peek() == '{' else self.take()
                out.append({'R': 'ℝ', 'N': 'ℕ', 'E': '𝔼'}.get(v, v))
            elif x in ('\\hat', '\\bar'):
                out.append('<span class="st-acc st-%s">%s</span>' % (x[1:], self.arg()))
            elif x == '\\text':
                out.append('<span class="st-text">%s</span>' % e(self.group_raw()))
            elif x in ('\\left', '\\right'):
                continue
            elif x.startswith('\\') and x[1:] in GREEK:
                out.append('<i>%s</i>' % GREEK[x[1:]])
            elif x.startswith('\\') and x[1:] in SYMBOLS:
                out.append(SYMBOLS[x[1:]])
            elif x.startswith('\\') and x[1:] in FUNCS:
                out.append('<span class="st-text">%s</span>' % x[1:])
            elif x.startswith('\\'):
                raise ValueError('unknown TeX command: ' + x)
            elif x in ('{',):
                self.i -= 1
                out.append(Tex(self.group_raw(), self.display).html())
            elif x in ('_', '^'):
                self.i -= 1
                sub, sup = self.scripts()
                out.append(('<sub>%s</sub>' % sub if sub else '') + ('<sup>%s</sup>' % sup if sup else ''))
                continue
            elif re.fullmatch(r'[A-Za-z]', x):
                out.append('<i>%s</i>' % x)
            elif x.isspace():
                continue
            elif x == ',':
                out.append(',\u2009')
            elif x in '=+<>←':
                out.append(' %s ' % e(x))
            elif x == '-':
                out.append(' − ')
            elif x == "'":
                out.append('′')
            else:
                out.append(e(x))
            sub, sup = self.scripts()
            if sub is not None or sup is not None:
                out.append(('<sub>%s</sub>' % sub if sub is not None else '') + ('<sup>%s</sup>' % sup if sup is not None else ''))
        return ''.join(out)


def tex_html(src, display):
    inner = Tex(src, display).html()
    inner = re.sub(r' +', ' ', inner).strip()
    tag = 'div' if display else 'span'
    return '<%s class="st-math%s" data-tex="%s">%s</%s>' % (tag, ' st-math-d' if display else '', e(src, quote=True), inner, tag)


MATH_RE = re.compile(r'\{\{(m|M):(.+?)\}\}(?!\})', re.S)


def render_math(text):
    return MATH_RE.sub(lambda m: tex_html(m.group(2), m.group(1) == 'M'), text)


CODE_RE = re.compile(r'\{\{(code|solo|show|sh):([a-z0-9_-]+)\}\}')


def code_slots(L):
    """本文に出てくる Python のコードの順番と種類。ブラウザ側の番号（main pre のうち python のもの）と同じ順。"""
    return [m.group(1) for m in CODE_RE.finditer(L['body']) if m.group(1) != 'sh']


def render_body(L):
    body = L['body']
    body = re.sub(r'\{\{fig:([a-z0-9-]+)\}\}', lambda m: '<div class="lesson-figure" data-figure="%s"></div>' % m.group(1), body)
    body = CODE_RE.sub(lambda m: code_block(L['code'][m.group(2)], m.group(1)), body)
    return render_math(body).strip()


def quiz_html(qs):
    out = ['<section class="quiz"><h2>クイズ</h2><p class="quiz-sub">選択肢をタップすると正解と解説が表示されます。</p>']
    for stage, q, opts, correct, exp in qs:
        out.append('<div class="quiz-q" data-correct="%d"><span class="quiz-stage">%s</span><div class="quiz-question">%s</div>%s<div class="quiz-exp">%s</div></div>' % (
            correct, e(stage), render_math(q), ''.join('<button type="button" class="quiz-opt">%s</button>' % e(o) for o in opts), e(exp)))
    out.append('</section>')
    return ''.join(out)


def head(title, desc, url, base, ld, og_type='article'):
    full = '%s｜AIエンジニアリング入門 日本語版' % title
    return '''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="AIエンジニアリング入門 日本語版">
<meta property="og:title" content="{full}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{site}assets/og-default-v3.png">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{full}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}assets/og-default-v3.png">
<script type="application/ld+json">{ld}</script>

<link rel="stylesheet" href="{base}assets/style.css?v={css_v}">
</head>
<body data-base="{base}">
'''.format(full=e(full), desc=e(desc), url=e(url), base=base, og_type=og_type, site=SITE,
           ld=json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'), css_v=CSS_V)


# KaTeX が読み込まれているページでは、HTML で代わりに出している数式を KaTeX で描き直す（無ければ何もしない）
MATH_JS = ('<script>window.addEventListener("load",function(){if(!window.katex)return;'
           'document.querySelectorAll(".st-math[data-tex]").forEach(function(el){try{'
           'katex.render(el.getAttribute("data-tex"),el,{displayMode:el.classList.contains("st-math-d"),throwOnError:false});'
           'el.classList.add("st-math-katex")}catch(err){}})});</script>\n')


def scripts(C, base, figures, math=False):
    s = '<script src="%sassets/search-index.js"></script>\n<script src="%sassets/app.js"></script>\n<script src="%sassets/glossary.js" defer></script>\n' % (base, base, base)
    if math:
        s += MATH_JS
    if figures:
        s += '<script src="%sassets/figures/lesson-figures.js"></script><script src="%s%s"></script><script>if(window.mountLessonFigures)mountLessonFigures();</script>\n' % (base, base, C['figures_js'])
    return s


def course_url(C):
    return SITE + C['dir'] + '/'


def crumbs(*items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}


# ---------------------------------------------------------------- ページ
def lesson_page(C, i, L, nav, side, cta):
    base = '../../'
    LESSONS, label, mins = C['lessons'], C['label'], C['minutes']
    url = SITE + '%s/%s/' % (C['dir'], L['slug'])
    ld = [crumbs(('ホーム', SITE), (label, course_url(C)), (L['title'], url)),
          {"@context": "https://schema.org", "@type": "LearningResource", "name": L['title'], "description": L['desc'],
           "inLanguage": "ja", "url": url, "educationalLevel": "初心者", "timeRequired": "PT%dM" % mins,
           "learningResourceType": "レッスン", "isAccessibleForFree": True,
           "isPartOf": {"@type": "Course", "name": label, "url": course_url(C)}}]
    h = head('%s｜%s' % (L['title'], label), L['desc'], url, base, ld)
    h += rebase(nav, base) + sidebar(side, base, C, L['slug'], False) + '\n'
    h += '<main class="main"><div class="wrap">\n'
    h += '<nav class="breadcrumb"><a href="%sindex.html">ホーム</a><span>/</span>\n<a href="%s%s/index.html">%s</a><span>/</span><span>%s</span></nav>\n' % (base, base, C['dir'], e(label), e(L['title']))
    h += '<header class="lesson-header"><h1 class="lesson-title">%s</h1>\n<div class="lesson-meta"><span class="meta-chip">%s<b>%s</b></span><span class="meta-chip">%s約%d分</span><span class="meta-chip">%s日本語版オリジナル</span></div>\n</header>\n' % (
        e(L['title']), ICON_LAYERS, e(L['kind']), ICON_CLOCK, mins, ICON_STAR)
    h += '<article class="content">\n<div class="motto">%s</div>' % e(L['motto'])
    h += '<div class="learning-objectives"><div class="learning-objectives-title"><span class="lo-icon" aria-hidden="true">%s</span> 学習目標</div><ul>%s</ul></div>\n' % (
        ICON_TARGET, ''.join('<li>%s</li>' % e(g) for g in L['goals']))
    body = render_body(L) + '\n' + quiz_html(L['quiz'])
    h += body + '\n</article>\n'
    prev = ('%s%s/index.html' % (base, C['dir']), 'コースの目次') if i == 0 else (base + lesson_url(C, LESSONS[i - 1]), LESSONS[i - 1]['title'])
    if i + 1 < len(LESSONS):
        nxt = (base + lesson_url(C, LESSONS[i + 1]), LESSONS[i + 1]['title'], '次のレッスン →')
    else:
        nxt = (C['last_next'][0].format(base=base), C['last_next'][1], C['last_next'][2])
    h += '<nav class="pager"><a href="%s"><div class="pg-label">← %s</div><div class="pg-title">%s</div></a><a class="pg-next" href="%s"><div class="pg-label">%s</div><div class="pg-title">%s</div></a></nav>\n' % (
        prev[0], '前のレッスン' if i else 'コースのはじめ', e(prev[1]), nxt[0], nxt[2], e(nxt[1]))
    h += rebase(cta, base) + '\n</div></main>\n</div>\n' + scripts(C, base, '{{fig:' in L['body'] or 'lesson-figure' in L['body'], 'st-math' in body) + '</body>\n</html>\n'
    return h


def lesson_rows(C, lessons):
    return '<section class="lesson-list">' + ''.join(
        '<a class="lesson-row" href="%s/index.html"><span class="lr-num">%s</span><span class="lr-title">%s</span><span class="lr-badges"><span class="lr-badge">%s</span><span class="lr-badge">約%d 分</span>%s<span class="lr-badge">クイズ</span></span></a>' % (
            L['slug'], num(L), e(L['title']), e(L['kind']), C['minutes'],
            '<span class="lr-badge">コード実行</span>' if any(m != 'show' for m in code_slots(L)) else '')
        for L in lessons) + '</section>\n'


def course_page(C, nav, side, cta):
    base = '../'
    LESSONS, label, COURSE = C['lessons'], C['label'], C['course']
    url = course_url(C)
    ld = [crumbs(('ホーム', SITE), (label, url)),
          {"@context": "https://schema.org", "@type": "Course", "name": label, "description": COURSE['description'],
           "inLanguage": "ja", "url": url, "educationalLevel": "初心者", "isAccessibleForFree": True,
           "hasPart": [{"@type": "LearningResource", "name": L['title'], "url": SITE + '%s/%s/' % (C['dir'], L['slug'])} for L in LESSONS]}]
    h = head(C['page_title'], COURSE['description'], url, base, ld, og_type='website')
    h += rebase(nav, base) + sidebar(side, base, C, None, True) + '\n'
    h += '<main class="main"><div class="wrap">\n'
    h += '<nav class="breadcrumb"><a href="%sindex.html">ホーム</a><span>/</span><span>%s</span></nav>\n' % (base, e(label))
    h += '<header class="phase-hero"><span class="phase-tag">%s</span><h1>%s</h1>\n<p class="phase-hook">%s</p></header>\n' % (e(C['tag']), e(label), e(COURSE['hook']))
    h += '<div class="st-facts">' + ''.join('<div><b>%s</b><span>%s</span></div>' % (e(k), e(v)) for k, v in C['facts']) + '</div>\n'
    h += C['intro']
    if C['parts']:
        starts = [p[0] for p in C['parts']] + [len(LESSONS)]
        for k, (st, name, sub) in enumerate(C['parts']):
            h += '<h2 class="st-part">%s<small class="st-part-sub">%s</small></h2>\n' % (e(name), e(sub))
            h += lesson_rows(C, LESSONS[st:starts[k + 1]])
    else:
        h += lesson_rows(C, LESSONS)
    h += '<div class="cta st-cta"><a class="btn btn-primary" href="%s/index.html">レッスン01から始める</a><a class="btn" href="%s">%s</a></div>\n' % (
        LESSONS[0]['slug'], C['cta2'][1].format(base=base), e(C['cta2'][0]))
    h += '<p class="st-origin">%s</p>\n' % e(C['origin'])
    h += rebase(cta, base) + '\n</div></main>\n</div>\n' + scripts(C, base, False) + '</body>\n</html>\n'
    return h


# ---------------------------------------------------------------- データの更新
def update_search_index(C):
    p = os.path.join(ROOT, 'assets', 'search-index.js')
    s = open(p, encoding='utf-8').read()
    pre, arr, post = s[:s.index('[')], json.loads(s[s.index('['):s.rindex(']') + 1]), s[s.rindex(']') + 1:]
    arr = [x for x in arr if not x['u'].startswith(C['dir'] + '/')]
    arr += [{"t": L['title'], "en": L['en'], "p": C['label'], "u": lesson_url(C, L)} for L in C['lessons']]
    open(p, 'w', encoding='utf-8').write(pre + json.dumps(arr, ensure_ascii=False) + post)
    return len(arr)


def update_sitemap(C, anchor_dir):
    p = os.path.join(ROOT, 'sitemap.xml')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'<url><loc>%s%s/[^<]*</loc><priority>[^<]*</priority></url>\n' % (re.escape(SITE), C['dir']), '', s)
    lines = '<url><loc>%s%s/</loc><priority>0.9</priority></url>\n' % (SITE, C['dir'])
    lines += ''.join('<url><loc>%s%s/%s/</loc><priority>0.7</priority></url>\n' % (SITE, C['dir'], L['slug']) for L in C['lessons'])
    # 直前のコースのいちばん最後のページのうしろ（最初のコースは学習パスのうしろ）に入れる
    m = None
    if anchor_dir:
        m = list(re.finditer(r'<url><loc>%s%s/[^<]*</loc><priority>[^<]*</priority></url>\n' % (re.escape(SITE), anchor_dir), s))
    if m:
        s = s[:m[-1].end()] + lines + s[m[-1].end():]
    else:
        anchor = '<url><loc>%slearning-paths/</loc><priority>0.8</priority></url>\n' % SITE
        s = s.replace(anchor, anchor + lines, 1) if anchor in s else s.replace('</urlset>', lines + '</urlset>')
    open(p, 'w', encoding='utf-8').write(s)


def update_runnable(C):
    p = os.path.join(ROOT, 'assets', 'learn', 'runnable.js')
    s = open(p, encoding='utf-8').read()
    i = s.index('window.LEARN_RUNNABLE=') + len('window.LEARN_RUNNABLE=')
    data, _ = json.JSONDecoder().raw_decode(s[i:])
    data = {k: v for k, v in data.items() if not k.startswith(C['dir'] + '/')}
    for L in C['lessons']:
        idx = [k for k, mode in enumerate(code_slots(L)) if mode != 'show']
        if idx:
            data[lesson_url(C, L)] = idx
    open(p, 'w', encoding='utf-8').write(s[:i] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')


def redirect_page(C, old_slug, new_slug):
    """番号が変わったレッスンの古いURLに置く案内ページ。新しいページへすぐ移り、検索には出さない。"""
    to = SITE + '%s/%s/' % (C['dir'], new_slug)
    L = next(x for x in C['lessons'] if x['slug'] == new_slug)
    return '''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}｜AIエンジニアリング入門 日本語版</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{to}">
<meta http-equiv="refresh" content="0; url=../{slug}/index.html">
<link rel="stylesheet" href="../../assets/style.css?v={v}">
</head>
<body>
<main class="main"><div class="wrap"><p>このレッスンは番号が変わりました。<a href="../{slug}/index.html">「{t}」へ移動します</a>。</p></div></main>
<script>location.replace("../{slug}/index.html"+location.hash);</script>
</body>
</html>
'''.format(t=e(L['title']), to=to, slug=new_slug, v=CSS_V)


def main():
    prev_dir = None
    for C in COURSES:
        nav, side, cta = template_parts(C)
        os.makedirs(os.path.join(ROOT, C['dir']), exist_ok=True)
        open(os.path.join(ROOT, C['dir'], 'index.html'), 'w', encoding='utf-8').write(course_page(C, nav, side, cta))
        for i, L in enumerate(C['lessons']):
            d = os.path.join(ROOT, C['dir'], L['slug'])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(lesson_page(C, i, L, nav, side, cta))
        for old_slug, new_slug in C['course'].get('redirects', {}).items():
            d = os.path.join(ROOT, C['dir'], old_slug)
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(redirect_page(C, old_slug, new_slug))
        n = update_search_index(C)
        update_sitemap(C, prev_dir)
        update_runnable(C)
        prev_dir = C['dir']
        print(C['dir'], 'course pages:', len(C['lessons']) + 1, 'search index entries:', n)


if __name__ == '__main__':
    main()
