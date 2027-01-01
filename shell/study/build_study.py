#!/usr/bin/env python3
"""STEM LAB · Μελέτη: φτιάχνει τη σελίδα μιας άσκησης σε ένα αυτοτελές HTML.
   node shell/tools/math-table.cjs study-d1-3 -      (όταν αλλάζουν τύποι)
   python3 shell/study/build_study.py d1-3 --out physics/grade-c/study/d1-3.html --lab ../collisions/elastic.html"""
import argparse, base64, pathlib
S = pathlib.Path(__file__).resolve().parents[1]
a = argparse.ArgumentParser(); a.add_argument('ex'); a.add_argument('--out', required=True); a.add_argument('--lab', help='σχετική διαδρομή του εργαστηρίου από τη σελίδα'); a = a.parse_args()
rd = lambda p: (S / p).read_text(encoding='utf-8')
logo = 'data:image/png;base64,' + base64.b64encode((S / 'assets/logo-neo-epikentro.png').read_bytes()).decode()
js = [rd(f'meta-study-{a.ex}.js'), rd(f'study/fig-{a.ex}.js'), rd(f'math-study-{a.ex}.js'), rd('study/study.js'), rd('math-render.js')]
if a.lab: js.insert(1, f'window.ST_EX.lab.file={a.lab!r};')
assert not any('</script' in x.lower() for x in js)
code = 'Δ' + a.ex[1:].replace('-', '.')
html = f'''<!DOCTYPE html>
<html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Μελέτη: Άσκηση {code}</title>
<meta name="claude:search" content="Σελίδα μελέτης για μία άσκηση Φυσικής Γ΄ Λυκείου. Ο μαθητής λύνει στο χαρτί, γράφει το αποτέλεσμα κάθε ερωτήματος, παίρνει μία υπόδειξη τη φορά και στο τέλος ανοίγει το πείραμα. Λευκή, για κινητό. Guided homework checker with hints.">
<style>
{rd('study/study.css')}</style></head><body>
<div class="bar"><div><b>STEM LAB · Μελέτη</b><img src="{logo}" alt="νεο επικεντρο"></div></div>
<main><h1 id="code"></h1><p class="src" id="src"></p>
<section class="card"><p id="given"></p><p class="small" id="sym"></p><div id="fig"></div></section>
<div class="tabs" id="tabs" role="tablist" aria-label="Ερωτήματα"></div>
<section class="card" id="part" aria-live="polite"></section>
<section class="card" id="end" hidden></section>
<button type="button" class="re" id="again">Ξεκίνα από την αρχή</button></main>
<div id="lab" hidden role="dialog" aria-label="Πείραμα"><div><span>Το πείραμα της άσκησης</span><button type="button" id="labx">Κλείσιμο</button></div><iframe id="labf" title="STEM Lab: Κεντρική ελαστική κρούση"></iframe></div>
''' + ''.join(f'<script>\n{x}\n</script>\n' for x in js) + '</body></html>'
out = pathlib.Path(a.out); out.parent.mkdir(parents=True, exist_ok=True); out.write_text(html, encoding='utf-8')
print(out, len(html.encode()) // 1024, 'KB')
