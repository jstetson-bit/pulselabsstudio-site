"""python3 tests/test_howto_buttons.py : the button check on a small made-up app: a renamed button, words that only stand in a comment or a test, a tag without code."""
import os, subprocess, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools', 'site'))
import howto_buttons as h

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    repo, src = os.path.join(t, 'pulse-main'), os.path.join(t, 'pages'); os.makedirs(src)
    git = lambda *a: subprocess.run(['git', '-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', *a], check=True, capture_output=True)
    def put(f, s): f = os.path.join(repo, f); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8').write(s)
    os.makedirs(repo); subprocess.run(['git', 'init', '-q', repo], check=True); git('remote', 'add', 'origin', repo)
    put('README.md', 'x'); git('add', '-A'); git('commit', '-qm', '0'); git('tag', 'pls-pdf-v1.0.0-vc1')
    code = 'pls-pdf/app/src/main/A.kt'
    put('pls-pdf/app/build.gradle.kts', 'versionName = "1.1.0"'); put(code, 'button("✔  Add another page"); // "Only a comment"\nval s = "Page $n of my book"; toast("SAVE COPY")\n')
    put('pls-pdf/app/src/test/T.kt', 'tap("Only in a test")'); git('add', '-A'); git('commit', '-qm', '1'); git('tag', 'pls-pdf-v1.1.0-vc2')
    put('pls-pdf/app/build.gradle.kts', 'versionName = "1.2.0"'); put(code, 'button("✔  Add page")\nval s = "Page $n of my book"; toast("SAVE COPY")\n'); git('add', '-A'); git('commit', '-qm', '2'); git('tag', 'pls-pdf-v1.2.0-vc3')
    h.SRC = src
    def run(quotes, *args, extra=''):
        open(os.path.join(src, 'p.txt'), 'w', encoding='utf-8').write(f'title: x\napp: pls-pdf\nchecked: 2026-12-24, PLS PDF 1.1.0{extra}\n\n' + ''.join(f'1. Tap "{q}".\n' for q in quotes) + '\n## Without our app\n\nChoose "Something else".\n')
        import contextlib, io; sys.argv = ['x', '--repo', repo, *args]; o = io.StringIO(); o.reconfigure = lambda **k: None
        with contextlib.redirect_stdout(o):
            try: h.main(); code = 0
            except SystemExit as e: code = e.code
        return code, o.getvalue()
    bad = 0
    def expect(what, got, code, *words):
        global bad; ok = got[0] == code and all(w in got[1] for w in words); bad += not ok; print(('ok    ' if ok else 'WRONG ') + what + ('' if ok else f': {got}'))
    expect('all there, other programs left out', run(['Add another page', 'Save copy', 'of my book'], '--against', 'pls-pdf=pls-pdf-v1.1.0-vc2'), 0, '3 names looked up, 0 not found')
    expect('the newest release is taken, the renamed button named with its line and the new name', run(['Save copy', 'Add another page']), 1, 'pls-pdf-v1.2.0-vc3', 'line 6: "Add another page"', '"✔  Add page"')
    expect('a comment is no button', run(['Only a comment'], '--against', 'pls-pdf=pls-pdf-v1.1.0-vc2'), 1, '1 not found')
    expect('a test is no button', run(['Only in a test'], '--against', 'pls-pdf=pls-pdf-v1.1.0-vc2'), 1, '1 not found')
    expect('the page says it is not ours', run(['Add page', 'Transfer accounts'], extra='\nnot ours: Transfer accounts'), 0, '1 names looked up')
    expect("a tag without the code: can't tell, and no pass", run(['Add page'], '--against', 'pls-pdf=pls-pdf-v1.0.0-vc1'), 1, "can't tell", "1 pages can't be checked")
print('RESULT: ' + ('FAIL' if bad else 'PASS')); sys.exit(1 if bad else 0)
