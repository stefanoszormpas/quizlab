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
        # Αλλαγές στον κώδικα του εργαστηρίου: (1) έλεγχος κουμπιού γραφίδας (§15.0)·
        # (2)–(3) «Χρονική εξέλιξη στο Σ»: η απομάκρυνση y του Σ σε όλο το διάστημα,
        # οι y₁, y₂ μόνο μέχρι τη 2η άφιξη (ζητήθηκε από τον διδάσκοντα 13/12/2026).
        'patches': [(
            "teacherSvg.addEventListener('pointerdown',e=>{if(teacherTool==='orbit'||teacherPointer!==null||e.button>0)return;",
            "teacherSvg.addEventListener('pointerdown',e=>{if(e.button>0&&!(window.slPenButton&&window.slPenButton(e)))return;if(teacherTool==='orbit'||teacherPointer!==null)return;",
        ), (
            '<h2>Χρονική εξέλιξη στο Σ</h2><div class="legend"><span style="color:#62e4d3">y₁</span><span style="color:#91b5ff">y₂</span><span style="color:#ffd477">y = y₁ + y₂</span></div>',
            '<h2>Χρονική εξέλιξη στο Σ</h2><div class="legend"><span style="color:#ffd477"><b>y = y₁ + y₂</b> · απομάκρυνση του Σ</span><span style="color:#62e4d3">y₁</span><span style="color:#91b5ff">y₂</span><span>(y₁, y₂ έως τη 2η άφιξη)</span>'
            '<label class="toggle"><input id="graphAll" type="checkbox" onchange="render()"> y₁, y₂ αχνά και μετά τη 2η άφιξη</label></div>',
        ), (
            "for(const [fn,col] of [[t=>wave(r1,t),'#62e4d3'],[t=>wave(r2,t),'#91b5ff'],[t=>wave(r1,t)+wave(r2,t),'#ffd477']]){let p='';for(let i=0;i<=1200;i++){let t=tm*i/1200;p+=(i?'L':'M')+xx(t).toFixed(2)+' '+(gy-scale*fn(t)).toFixed(2)+' '}g+=`<path d=\"${p}\" fill=\"none\" stroke=\"${col}\" stroke-width=\"1.8\"/>`}",
            "const tA=Math.min(r1,r2)/s.u,tB=Math.max(r1,r2)/s.u,showAll=$('graphAll')&&$('graphAll').checked;"
            "for(const [a,b,lab] of [[0,tA,'ηρεμία'],[tA,tB,'ένα κύμα'],[tB,tm,'συμβολή']]){const A0=Math.min(a,tm),B0=Math.min(b,tm);if(xx(B0)-xx(A0)>58)g+=`<text x=\"${(xx(A0)+xx(B0))/2}\" y=\"250\" fill=\"#a8bad1\" font-size=\"12\" text-anchor=\"middle\">${lab}</text>`}"
            "const path=(fn,a,b)=>{const n=Math.max(2,Math.ceil(1200*(b-a)/tm));let p='';for(let i=0;i<=n;i++){let t=a+(b-a)*i/n;p+=(i?'L':'M')+xx(t).toFixed(2)+' '+(gy-scale*fn(t)).toFixed(2)+' '}return p};"
            "for(const [fn,col] of [[t=>wave(r1,t),'#62e4d3'],[t=>wave(r2,t),'#91b5ff']]){const end=Math.min(tB,tm);if(end>0)g+=`<path d=\"${path(fn,0,end)}\" fill=\"none\" stroke=\"${col}\" stroke-width=\"1.5\"/>`;if(showAll&&tB<tm)g+=`<path d=\"${path(fn,tB,tm)}\" fill=\"none\" stroke=\"${col}\" stroke-width=\"1.2\" opacity=\".35\"/>`}"
            "g+=`<path d=\"${path(t=>wave(r1,t)+wave(r2,t),0,tm)}\" fill=\"none\" stroke=\"#ffd477\" stroke-width=\"2.8\"/>`;",
        ), (
            # (4) «Αρχή της επαλληλίας»: το Δφ είναι η διαφορά φάσης των δύο ταλαντώσεων στο Σ
            #     (από τη διαφορά δρόμου), όχι των πηγών — ζητήθηκε από τον διδάσκοντα 13/12/2026.
            "['p','Διαφορά φάσης Δφ','π rad',0,2]",
            "['p','Διαφορά φάσης στο Σ: Δφ = 2π|r₁ − r₂|/λ','π rad',0,2]",
        ), (
            # (5) Γραμμή «Ρυθμίσεις» των δράσεων στον συμβολισμό του βιβλίου (Δφ = π/2, A = 1 cm).
            "Object.entries(obj).map(([k,v])=>greek[k]+' = '+String(v).replace('.',',')).join(' · ')",
            "Object.entries(obj).map(([k,v])=>{const n=String(v).replace('.',',');if(k==='p')return 'Δφ = '+({0:'0',0.5:'π/2',1:'π',1.5:'3π/2',2:'2π'}[v]??n+'π');const m=greek[k].match(/^(.+) \\((.+)\\)$/);return m?m[1]+' = '+n+' '+m[2]:greek[k]+' = '+n}).join(' · ')",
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
