"""python3 tests/test_served.py : the "does it ship?" check on a small made-up site, with today's recipe and with the rule that left how-to/ out."""
import os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'site'))
import served as s

now = os.path.join(ROOT, 'tools', 'site', 'assemble.sh')
bad = 0
def expect(what, ok, got):
    global bad; print(('ok    ' if ok else 'WRONG ') + what + ('' if ok else f': {got}')); bad += not ok

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    repo = os.path.join(t, 'site'); os.makedirs(repo); subprocess.run(['git', 'init', '-q', repo], check=True)
    def put(f, w='x'):
        p = os.path.join(repo, f); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='\n').write(w)
    def look(recipe=now):
        subprocess.run(['git', '-C', repo, 'add', '-A'], check=True, capture_output=True); return s.look(repo, recipe)
    loc = lambda *a: '<urlset>' + ''.join(f'<url><loc>{s.SITE}{x}</loc></url>\n' for x in a) + '</urlset>'
    for f in ('CNAME', 'store-links.json', 'robots.txt', 'store-listings/a.json', 'assets/a.css', 'app/proofs.json', 'tools/x.py', 'docs/n.md', 'app/docs/n.md', 'how/docs/n.md', 'draft/index.html'): put(f)
    put('index.html', '<a href="/how/">How</a><a href="app/">App</a><img src="/assets/a.css?v=2"><a href="https://elsewhere.example/x">x</a><a href="/v/1.bin">b</a><a href="#top">t</a>')
    put('app/index.html', '<a href="../">home</a>'); put('how/index.html', '<a href="answer/">a</a>'); put('how/answer/index.html', '<a href="/how/">up</a>')
    put('sitemap.xml', loc('/', '/app/', '/how/', '/how/answer/'))
    k = '0123456789abcdef' * 2; put(k + '.txt', k); put('f' * 32 + '.txt', 'something else'); put('todo.txt', 'a note')
    pub, listed, unlisted, dead, links, leaked = look()
    expect('the key for the search engines ships, no other text file does', sorted(p for p in pub if p.endswith('.txt')) == [k + '.txt', 'robots.txt'], sorted(p for p in pub if p.endswith('.txt')))
    expect('a folder the site map names ships', not unlisted and not dead and len(listed) == 4, (unlisted, dead))
    expect('a folder nobody names stays home', not any(p.startswith('draft/') for p in pub), pub)
    expect('notes and tools stay home', not leaked and not any('/docs/' in p for p in pub), leaked)

    code = open(now, encoding='utf-8').read(); rule = ' || grep -qF "<loc>https://pulselabsstudio.com/${d}" sitemap.xml'
    expect('the rule is in the recipe', rule in code, 'not found')
    old = os.path.join(t, 'old.sh'); open(old, 'w', encoding='utf-8', newline='\n').write(code.replace(rule, ''))
    _, _, unlisted, dead, _, _ = look(old)
    expect('without it both missing pages are named', unlisted == [s.SITE + '/how/', s.SITE + '/how/answer/'], unlisted)
    expect('and the dead link, with its page', dead.get('/how/') == ['index.html'], dead)

    put('app/index.html', '<img src="gone.png"><a href="/draft/">d</a>')
    _, _, _, dead, _, _ = look()
    expect('a missing picture and a page left out are named', sorted(dead) == ['/app/gone.png', '/draft/'], dead)
print('RESULT: ' + (f'{bad} wrong' if bad else 'all right')); sys.exit(1 if bad else 0)
