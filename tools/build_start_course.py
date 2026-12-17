#!/usr/bin/env python3
"""「はじめてのAI（超入門）」コース（日本語版オリジナル）のページを作るスクリプト。

使い方（リポジトリのルートで）:
    python3 tools/build_start_course.py

やること:
    start/index.html と start/NN-.../index.html を tools/start_course_content.py から作る
    assets/search-index.js の末尾にコースのレッスンを入れる（何度流しても同じ結果）
    sitemap.xml にコースのページを入れる
    assets/learn/runnable.js にコースの実行できるコードを入れる（他のレッスンの分はそのまま）
その後 python3 tools/build_learn_data.py を流すと、検索と用語辞書のデータもコースに追従する。
（build_learn_data.py は runnable.js も作り直すので、手元の環境で既存の判定が変わる場合は
  先に build_learn_data.py を流し、最後にこのスクリプトを流して runnable.js を整えること）
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from start_course_content import COURSE, LESSONS  # noqa: E402

SITE = 'https://ssongtian481-ctrl.github.io/ai-engineering-jp/'
DIR = 'start'
PHASE_LABEL = COURSE['title']
TEMPLATE = os.path.join(ROOT, 'phases', '00-setup-and-tooling', 'index.html')  # 深さ2のページ

ICON_LAYERS = '<svg viewbox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path></svg>'
ICON_CLOCK = '<svg viewbox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>'
ICON_STAR = '<svg viewbox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"></path></svg>'
ICON_TARGET = '<svg viewbox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>'

FOOTER_NOTE = '「はじめてのAI（超入門）」は日本語版のオリジナル教材で、原典の翻訳ではありません。用語辞書（タップで説明表示）も日本語版の独自追加です。'

e = html.escape


def lesson_url(L):
    return '%s/%s/index.html' % (DIR, L['slug'])


def num(L):
    return L['slug'][:2]


# ---------------------------------------------------------------- ひな形（ナビ・サイドバー・フッター）
def template_parts():
    s = open(TEMPLATE, encoding='utf-8').read()
    nav = s[s.index('<header class="navbar">'):s.index('<aside class="sidebar"')]
    side = s[s.index('<aside class="sidebar"'):s.index('</aside>') + len('</aside>')]
    side = side.replace('class="nav-item active"', 'class="nav-item"')
    cta = s[s.index('<section class="cta-box">'):s.index('</footer>') + len('</footer>')]
    cta = cta.replace('本サイトは原典教材の日本語版です。用語辞書（タップで説明表示）は日本語版の独自追加です。', FOOTER_NOTE)
    return nav, side, cta


def rebase(fragment, base):
    """深さ2（../../）で書かれた相対リンクを、指定の深さに置き換える。"""
    return fragment.replace('../../', base)


def sidebar(side, base, active_slug, on_course_top):
    item = '<a class="nav-item%s" href="%sstart/index.html"><span class="nav-num">★</span><span class="nav-title">%s</span><span class="nav-count">%d</span></a>' % (
        ' active' if (active_slug or on_course_top) else '', base, e(PHASE_LABEL), len(LESSONS))
    lessons = '<div class="nav-lessons">' + ''.join(
        '<a%s href="%s%s">%s %s</a>' % (' class="active"' if L['slug'] == active_slug else '', base, lesson_url(L), num(L), e(L['title']))
        for L in LESSONS) + '</div>'
    side = rebase(side, base)
    # 学習パスより前（いちばん上）に置く
    return side.replace('<div class="nav-special">', '<div class="nav-special">' + item + lessons, 1)


# ---------------------------------------------------------------- 本文の部品
KEYWORDS = r'\b(def|return|for|in|if|not|else|elif|while|import|from|as|and|or|True|False|None|print|len|range|max)\b'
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


def code_block(code):
    return '<pre><span class="code-lang">python</span><button class="code-copy" data-code="%s">Copy</button><code>%s</code></pre>' % (
        e(code, quote=True), highlight(code))


def render_body(L):
    body = L['body']
    body = re.sub(r'\{\{fig:([a-z0-9-]+)\}\}', lambda m: '<div class="lesson-figure" data-figure="%s"></div>' % m.group(1), body)
    body = re.sub(r'\{\{code:([a-z0-9_-]+)\}\}', lambda m: code_block(L['code'][m.group(1)]), body)
    return body.strip()


def quiz_html(qs):
    out = ['<section class="quiz"><h2>クイズ</h2><p class="quiz-sub">選択肢をタップすると正解と解説が表示されます。</p>']
    for stage, q, opts, correct, exp in qs:
        out.append('<div class="quiz-q" data-correct="%d"><span class="quiz-stage">%s</span><div class="quiz-question">%s</div>%s<div class="quiz-exp">%s</div></div>' % (
            correct, e(stage), q, ''.join('<button type="button" class="quiz-opt">%s</button>' % e(o) for o in opts), e(exp)))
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

<link rel="stylesheet" href="{base}assets/style.css">
</head>
<body data-base="{base}">
'''.format(full=e(full), desc=e(desc), url=e(url), base=base, og_type=og_type, site=SITE,
           ld=json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'))


def scripts(base, figures):
    s = '<script src="%sassets/search-index.js"></script>\n<script src="%sassets/app.js"></script>\n<script src="%sassets/glossary.js" defer></script>\n' % (base, base, base)
    if figures:
        s += '<script src="%sassets/figures/lesson-figures.js"></script><script src="%sassets/start/figures-start.js"></script><script>if(window.mountLessonFigures)mountLessonFigures();</script>\n' % (base, base)
    return s


def course_url():
    return SITE + DIR + '/'


def crumbs(*items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}


# ---------------------------------------------------------------- ページ
def lesson_page(i, L, nav, side, cta):
    base = '../../'
    url = SITE + '%s/%s/' % (DIR, L['slug'])
    ld = [crumbs(('ホーム', SITE), (PHASE_LABEL, course_url()), (L['title'], url)),
          {"@context": "https://schema.org", "@type": "LearningResource", "name": L['title'], "description": L['desc'],
           "inLanguage": "ja", "url": url, "educationalLevel": "初心者", "timeRequired": "PT5M",
           "learningResourceType": "レッスン", "isAccessibleForFree": True,
           "isPartOf": {"@type": "Course", "name": PHASE_LABEL, "url": course_url()}}]
    h = head('%s｜%s' % (L['title'], PHASE_LABEL), L['desc'], url, base, ld)
    h += rebase(nav, base) + sidebar(side, base, L['slug'], False) + '\n'
    h += '<main class="main"><div class="wrap">\n'
    h += '<nav class="breadcrumb"><a href="%sindex.html">ホーム</a><span>/</span>\n<a href="%sstart/index.html">%s</a><span>/</span><span>%s</span></nav>\n' % (base, base, e(PHASE_LABEL), e(L['title']))
    h += '<header class="lesson-header"><h1 class="lesson-title">%s</h1>\n<div class="lesson-meta"><span class="meta-chip">%s<b>%s</b></span><span class="meta-chip">%s約5分</span><span class="meta-chip">%s日本語版オリジナル</span></div>\n</header>\n' % (
        e(L['title']), ICON_LAYERS, e(L['kind']), ICON_CLOCK, ICON_STAR)
    h += '<article class="content">\n<div class="motto">%s</div>' % e(L['motto'])
    h += '<div class="learning-objectives"><div class="learning-objectives-title"><span class="lo-icon" aria-hidden="true">%s</span> 学習目標</div><ul>%s</ul></div>\n' % (
        ICON_TARGET, ''.join('<li>%s</li>' % e(g) for g in L['goals']))
    h += render_body(L) + '\n' + quiz_html(L['quiz']) + '\n</article>\n'
    prev = ('%sstart/index.html' % base, 'コースの目次') if i == 0 else (base + lesson_url(LESSONS[i - 1]), LESSONS[i - 1]['title'])
    if i + 1 < len(LESSONS):
        nxt = (base + lesson_url(LESSONS[i + 1]), LESSONS[i + 1]['title'], '次のレッスン →')
    else:
        nxt = (base + 'learning-paths/index.html', '学習パス（目的別ルート）', '次は本編へ →')
    h += '<nav class="pager"><a href="%s"><div class="pg-label">← %s</div><div class="pg-title">%s</div></a><a class="pg-next" href="%s"><div class="pg-label">%s</div><div class="pg-title">%s</div></a></nav>\n' % (
        prev[0], '前のレッスン' if i else 'コースのはじめ', e(prev[1]), nxt[0], nxt[2], e(nxt[1]))
    h += rebase(cta, base) + '\n</div></main>\n</div>\n' + scripts(base, '{{fig:' in L['body'] or 'lesson-figure' in L['body']) + '</body>\n</html>\n'
    return h


def course_page(nav, side, cta):
    base = '../'
    url = course_url()
    ld = [crumbs(('ホーム', SITE), (PHASE_LABEL, url)),
          {"@context": "https://schema.org", "@type": "Course", "name": PHASE_LABEL, "description": COURSE['description'],
           "inLanguage": "ja", "url": url, "educationalLevel": "初心者", "isAccessibleForFree": True,
           "hasPart": [{"@type": "LearningResource", "name": L['title'], "url": SITE + '%s/%s/' % (DIR, L['slug'])} for L in LESSONS]}]
    h = head(PHASE_LABEL + '：プログラミングも数学も初めての人のAI入門', COURSE['description'], url, base, ld, og_type='website')
    h += rebase(nav, base) + sidebar(side, base, None, True) + '\n'
    h += '<main class="main"><div class="wrap">\n'
    h += '<nav class="breadcrumb"><a href="%sindex.html">ホーム</a><span>/</span><span>%s</span></nav>\n' % (base, e(PHASE_LABEL))
    h += '<header class="phase-hero"><span class="phase-tag">はじめての方へ・日本語版オリジナル</span><h1>%s</h1>\n<p class="phase-hook">%s</p></header>\n' % (e(PHASE_LABEL), e(COURSE['hook']))
    h += ('<div class="st-facts"><div><b>対象</b><span>プログラミングも数学もしたことがない人</span></div>'
          '<div><b>時間</b><span>1本5分ほど×12本（全部で1時間ほど）</span></div>'
          '<div><b>必要なもの</b><span>ブラウザだけ。インストール不要・数式なし</span></div>'
          '<div><b>ゴール</b><span>AIの仕組みをことばで説明でき、本編のどこから入るか決められる</span></div></div>\n')
    h += '<section class="lesson-list">' + ''.join(
        '<a class="lesson-row" href="%s/index.html"><span class="lr-num">%s</span><span class="lr-title">%s</span><span class="lr-badges"><span class="lr-badge">%s</span><span class="lr-badge">約5 分</span>%s<span class="lr-badge">クイズ</span></span></a>' % (
            L['slug'], num(L), e(L['title']), e(L['kind']), '<span class="lr-badge">コード実行</span>' if L.get('code') else '')
        for L in LESSONS) + '</section>\n'
    h += '<div class="cta st-cta"><a class="btn btn-primary" href="%s/index.html">レッスン01から始める</a><a class="btn" href="%slearning-paths/index.html">本編の学習パスを見る</a></div>\n' % (LESSONS[0]['slug'], base)
    h += '<p class="st-origin">このコースは「AIエンジニアリング入門 日本語版」のために書き下ろしたオリジナル教材です。原典「AI Engineering from Scratch」の翻訳ではありません。本編（フェーズ00〜19）は原典の日本語版です。</p>\n'
    h += rebase(cta, base) + '\n</div></main>\n</div>\n' + scripts(base, False) + '</body>\n</html>\n'
    return h


# ---------------------------------------------------------------- データの更新
def update_search_index():
    p = os.path.join(ROOT, 'assets', 'search-index.js')
    s = open(p, encoding='utf-8').read()
    pre, arr, post = s[:s.index('[')], json.loads(s[s.index('['):s.rindex(']') + 1]), s[s.rindex(']') + 1:]
    arr = [x for x in arr if not x['u'].startswith(DIR + '/')]
    arr += [{"t": L['title'], "en": L['en'], "p": PHASE_LABEL, "u": lesson_url(L)} for L in LESSONS]
    open(p, 'w', encoding='utf-8').write(pre + json.dumps(arr, ensure_ascii=False) + post)
    return len(arr)


def update_sitemap():
    p = os.path.join(ROOT, 'sitemap.xml')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'<url><loc>%s%s/[^<]*</loc><priority>[^<]*</priority></url>\n' % (re.escape(SITE), DIR), '', s)
    lines = '<url><loc>%s%s/</loc><priority>0.9</priority></url>\n' % (SITE, DIR)
    lines += ''.join('<url><loc>%s%s/%s/</loc><priority>0.7</priority></url>\n' % (SITE, DIR, L['slug']) for L in LESSONS)
    anchor = '<url><loc>%slearning-paths/</loc><priority>0.8</priority></url>\n' % SITE
    s = s.replace(anchor, anchor + lines, 1) if anchor in s else s.replace('</urlset>', lines + '</urlset>')
    open(p, 'w', encoding='utf-8').write(s)


def update_runnable():
    p = os.path.join(ROOT, 'assets', 'learn', 'runnable.js')
    s = open(p, encoding='utf-8').read()
    i = s.index('window.LEARN_RUNNABLE=') + len('window.LEARN_RUNNABLE=')
    data, _ = json.JSONDecoder().raw_decode(s[i:])
    data = {k: v for k, v in data.items() if not k.startswith(DIR + '/')}
    for L in LESSONS:
        n = len(re.findall(r'\{\{code:', L['body']))
        if n:
            data[lesson_url(L)] = list(range(n))
    open(p, 'w', encoding='utf-8').write(s[:i] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')


def main():
    nav, side, cta = template_parts()
    os.makedirs(os.path.join(ROOT, DIR), exist_ok=True)
    open(os.path.join(ROOT, DIR, 'index.html'), 'w', encoding='utf-8').write(course_page(nav, side, cta))
    for i, L in enumerate(LESSONS):
        d = os.path.join(ROOT, DIR, L['slug'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(lesson_page(i, L, nav, side, cta))
    n = update_search_index()
    update_sitemap()
    update_runnable()
    print('course pages:', len(LESSONS) + 1, 'search index entries:', n)


if __name__ == '__main__':
    main()
