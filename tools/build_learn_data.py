#!/usr/bin/env python3
"""学習機能（assets/learn.js）が使うデータを、生成済みHTMLから作り直すスクリプト。

使い方（リポジトリのルートで）:
    python3 tools/build_learn_data.py            # データを作る（コード実行判定は静的チェックのみ）
    python3 tools/build_learn_data.py --run-check # 静的チェックに加えて手元のPythonで実際に動かして確かめる

出力:
    assets/learn/search-data.js  レッスンごとの見出し（検索の精度向上用、検索を開いたときだけ読み込む）
    assets/learn/terms.js        用語1,573語の説明・表記ゆれ・関連レッスン（検索と復習カード用、必要なときだけ読み込む）
    assets/learn/runnable.js     ブラウザ（Pyodide）で実行できるPythonコードブロックの一覧

サイトを再生成したあとにこのスクリプトを流せば、レッスンの増減に追従する。
"""
import ast, html, json, os, re, subprocess, sys, tempfile
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'learn')


def load_search_index():
    s = open(os.path.join(ROOT, 'assets', 'search-index.js'), encoding='utf-8').read()
    return json.loads(s[s.index('['):s.rindex(']') + 1])


def load_gloss():
    s = open(os.path.join(ROOT, 'assets', 'glossary.js'), encoding='utf-8').read()
    i = s.index('var GLOSS = ') + len('var GLOSS = ')
    g, _ = json.JSONDecoder().raw_decode(s[i:])
    return g


def strip_tags(x):
    return html.unescape(re.sub(r'<[^>]+>', '', x))


def article_parts(page):
    m = re.search(r'<article[^>]*>(.*?)</article>', page, re.S)
    art = m.group(1) if m else page
    heads = [strip_tags(h).strip() for h in re.findall(r'<h[23][^>]*>(.*?)</h[23]>', art, re.S)]
    prose = re.sub(r'<pre.*?</pre>', ' ', art, flags=re.S)
    prose = re.sub(r'<code.*?</code>', ' ', prose, flags=re.S)
    prose = strip_tags(prose)
    return heads, prose


# ---- Python コードブロックの実行可否 ----
PYODIDE_PKGS = {
    'numpy', 'pandas', 'scipy', 'sklearn', 'matplotlib', 'sympy', 'networkx', 'regex',
    'yaml', 'PIL', 'statsmodels', 'bs4', 'pydantic', 'attr', 'attrs', 'dateutil', 'pytz',
    'mpmath', 'joblib', 'tqdm',
}
BLOCKED_STDLIB = {
    'subprocess', 'socket', 'multiprocessing', 'threading', 'concurrent', 'ssl', 'http',
    'urllib', 'ftplib', 'smtplib', 'telnetlib', 'xmlrpc', 'tkinter', 'curses', 'pty',
    'signal', 'resource', 'mmap', 'webbrowser', 'select', 'selectors', 'ctypes', 'sqlite3',
    'readline', 'getpass', 'socketserver', 'asyncio', 'imaplib', 'poplib', 'pdb', 'venv',
    'ensurepip', 'idlelib', 'turtle', 'turtledemo',
}
ALLOWED = (set(sys.stdlib_module_names) - BLOCKED_STDLIB) | PYODIDE_PKGS
BAD_CALLS = re.compile(r'\binput\s*\(|os\.system|os\.popen|__import__|\bexec\s*\(|\beval\s*\(|open\s*\([^)]*["\']r|\.read_csv\s*\(|\bargv\b|argparse')


def py_blocks(page):
    out = []
    for m in re.finditer(r'<pre><span class="code-lang">python</span><button class="code-copy" data-code=(["\'])(.*?)\1>', page, re.S):
        out.append(html.unescape(m.group(2)))
    return out


def static_ok(code):
    if len(code) > 20000:
        return False
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return False
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            mods = [a.name.split('.')[0] for a in node.names]
        elif isinstance(node, ast.ImportFrom):
            if node.level:
                return False
            mods = [(node.module or '').split('.')[0]]
        else:
            continue
        if any(m not in ALLOWED for m in mods):
            return False
    if BAD_CALLS.search(code):
        return False
    return True


RUNNER = r"""
import io, json, sys, contextlib, os
os.environ.setdefault('MPLBACKEND', 'Agg')
blocks = json.load(open(sys.argv[1], encoding='utf-8'))
ns = {'__name__': '__main__'}
for code in blocks[:-1]:
    with contextlib.redirect_stdout(io.StringIO()):
        exec(compile(code, '<exec>', 'exec'), ns)
exec(compile(blocks[-1], '<exec>', 'exec'), ns)
"""


def run_ok(prefix, code, timeout=20):
    """ブラウザと同じく、同じレッスンの前の実行可能ブロックを黙って流してから対象を実行する。"""
    with tempfile.TemporaryDirectory() as d:
        r_path = os.path.join(d, 'runner.py')
        b_path = os.path.join(d, 'blocks.json')
        open(r_path, 'w', encoding='utf-8').write(RUNNER)
        json.dump(prefix + [code], open(b_path, 'w', encoding='utf-8'))
        env = dict(os.environ, MPLBACKEND='Agg', PYTHONHASHSEED='0')
        try:
            r = subprocess.run([sys.executable, '-I', r_path, b_path], cwd=d, env=env, capture_output=True,
                               timeout=timeout, stdin=subprocess.DEVNULL)
        except subprocess.TimeoutExpired:
            return False, 'timeout'
        if r.returncode != 0:
            last = (r.stderr.decode('utf-8', 'replace').strip().splitlines() or [''])[-1]
            return False, last[:120]
        return True, ''


def main():
    run_check = '--run-check' in sys.argv
    os.makedirs(OUT, exist_ok=True)
    idx = load_search_index()
    gloss = load_gloss()

    # 用語: 正規の見出し語 -> 表記ゆれ
    terms = {}
    for surface, entry in gloss.items():
        t = entry[0]
        terms.setdefault(t, {'def': entry[1], 'alias': set()})
        if surface != t:
            terms[t]['alias'].add(surface)

    def term_regex(words):
        parts = []
        for w in sorted(words, key=len, reverse=True):
            e = re.escape(w)
            if re.match(r'[A-Za-z0-9]', w):
                e = r'(?<![A-Za-z0-9_])' + e + r'(?![A-Za-z0-9_])'
            parts.append(e)
        return re.compile('|'.join(parts), re.I)

    term_list = list(terms.keys())
    term_res = [term_regex({t} | terms[t]['alias']) for t in term_list]

    headings = []
    hits = {t: [] for t in term_list}
    runnable = {}
    stats = Counter()
    fail_reasons = Counter()
    for li, e in enumerate(idx):
        page = open(os.path.join(ROOT, e['u']), encoding='utf-8').read()
        heads, prose = article_parts(page)
        heads = [h for h in heads if h not in ('クイズ', '参考文献', 'さらに学ぶ')]
        headings.append(' / '.join(dict.fromkeys(heads))[:600])
        title = e['t'] + ' ' + e.get('en', '')
        head_text = ' '.join(heads)
        for t, rx in zip(term_list, term_res):
            # 題名に出てくるレッスンを最優先、次に見出し、あとは本文での出現回数
            n = len(rx.findall(prose))
            if rx.search(title):
                n += 1000
            elif rx.search(head_text):
                n += 100
            if n:
                hits[t].append((n, len(e['t']), li))
        ok = []
        chain = []
        for bi, code in enumerate(py_blocks(page)):
            stats['python'] += 1
            if not static_ok(code):
                stats['static_ng'] += 1
                continue
            if run_check:
                good, why = run_ok(chain, code)
                if not good:
                    stats['run_ng'] += 1
                    fail_reasons[why.split(':')[0]] += 1
                    continue
            ok.append(bi)
            chain.append(code)
            stats['runnable'] += 1
        if ok:
            runnable[e['u']] = ok

    term_rows = []
    for t in term_list:
        rel = [li for n, tl, li in sorted(hits[t], key=lambda x: (-x[0], x[1], x[2]))[:8]]
        term_rows.append([t, terms[t]['def'], sorted(terms[t]['alias']), rel])

    def write(name, var, data):
        with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
            f.write('/* tools/build_learn_data.py で生成。手で編集しないこと */\n')
            f.write('window.%s=%s;\n' % (var, json.dumps(data, ensure_ascii=False, separators=(',', ':'))))

    write('search-data.js', 'LEARN_SEARCH', headings)
    write('terms.js', 'LEARN_TERMS', term_rows)
    write('runnable.js', 'LEARN_RUNNABLE', runnable)
    print('lessons', len(idx), 'terms', len(term_rows), 'terms_with_lessons', sum(1 for r in term_rows if r[3]))
    print(dict(stats))
    if fail_reasons:
        print('run failures:', fail_reasons.most_common(12))


if __name__ == '__main__':
    main()
