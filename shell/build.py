#!/usr/bin/env python3
"""STEM LAB — συναρμολόγηση εργαστηρίου με το κοινό κέλυφος νεο επικεντρο (§15.0).

Παίρνει το εγκεκριμένο HTML ενός εργαστηρίου και ενσωματώνει:
  shell.css + ext-<lab>.css    → <style id="stemlab-shell-css"> πριν από το </head>
  SL_CONFIG, meta, ext, shell  → <script> πριν από το </body>
Το αποτέλεσμα είναι ένα αυτοτελές HTML (λειτουργία χωρίς διαδίκτυο, §6).

Χρήση:
  python3 shell/build.py interference                  # → preview/interference.html
  python3 shell/build.py interference --out physics/grade-c/waves/interference.html --home ../../../index.html
"""
import argparse, base64, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHELL = ROOT / 'shell'

LABS = {
    'interference': {
        'src': 'physics/grade-c/waves/interference.html',
        'out': 'preview/interference.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        'css': ['ext-interference.css'],
        'js': ['meta-interference.js', 'ext-interference.js'],
        # Εγκεκριμένη λευκή παλέτα του ίδιου του εργαστηρίου (εξαγωγή PNG σε λευκό φόντο).
        'palette': {
            '#0a1323': '#ffffff', '#62e4d3': '#00796b', '#91b5ff': '#2454a0', '#ffd477': '#a36100',
            '#a8bad1': '#334155', '#40516a': '#a7b5c7', '#61758e': '#64748b', '#60738f': '#64748b',
            '#283950': '#d0d8e2', '#ff9cae': '#b42348', '#d9e4f5': '#68788d', '#fff': '#18263a',
        },
        # Επιτρεπτές αλλαγές στον κώδικα του εργαστηρίου (§15.0): μόνο ο έλεγχος κουμπιού γραφίδας.
        'patches': [(
            "teacherSvg.addEventListener('pointerdown',e=>{if(teacherTool==='orbit'||teacherPointer!==null||e.button>0)return;",
            "teacherSvg.addEventListener('pointerdown',e=>{if(e.button>0&&!(window.slPenButton&&window.slPenButton(e)))return;if(teacherTool==='orbit'||teacherPointer!==null)return;",
        )],
    },
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('lab', choices=sorted(LABS))
    ap.add_argument('--out')
    ap.add_argument('--home', help='σχετική διαδρομή προς τον κατάλογο STEM LAB')
    a = ap.parse_args()
    lab = LABS[a.lab]
    out = ROOT / (a.out or lab['out'])
    home = a.home or ('../index.html' if out.parent.name == 'preview' else '../../../index.html')

    html = (ROOT / lab['src']).read_text(encoding='utf-8')
    for old, new in lab['patches']:
        if html.count(old) != 1:
            sys.exit(f'Η διόρθωση δεν εφαρμόζεται (βρέθηκε {html.count(old)} φορές): {old[:70]}…')
        html = html.replace(old, new)

    css = '\n'.join((SHELL / f).read_text(encoding='utf-8') for f in ['shell.css', *lab['css']])
    logo = 'data:image/png;base64,' + base64.b64encode((SHELL / 'assets/logo-neo-epikentro.png').read_bytes()).decode()
    config = {'logo': logo, 'home': home, 'subject': lab['subject'], 'theme': 'light', 'palette': lab['palette']}
    scripts = ['window.SL_CONFIG=' + json.dumps(config, ensure_ascii=False) + ';']
    scripts += [(SHELL / f).read_text(encoding='utf-8') for f in lab['js']]
    scripts.append((SHELL / 'shell.js').read_text(encoding='utf-8'))
    for s in scripts:
        if '</script' in s.lower():
            sys.exit('Μη επιτρεπτό </script> μέσα σε script')

    if html.count('</head>') != 1 or html.count('</body>') != 1:
        sys.exit('Δεν βρέθηκαν μοναδικά </head> / </body>')
    html = html.replace('</head>', f'<style id="stemlab-shell-css">\n{css}\n</style></head>')
    html = html.replace('</body>', ''.join(f'<script>\n{s}\n</script>' for s in scripts) + '</body>')

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding='utf-8')
    print(f'{out.relative_to(ROOT)}  ({len(html.encode()) // 1024} KB, αρχική σελίδα: {home})')


if __name__ == '__main__':
    main()
