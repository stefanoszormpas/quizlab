#!/usr/bin/env python3
"""STEM LAB — συναρμολόγηση εργαστηρίου με το κοινό κέλυφος νεο επικεντρο (§15.0).

Παίρνει το εγκεκριμένο HTML ενός εργαστηρίου και ενσωματώνει:
  shell.css + ext-<lab>.css    → <style id="stemlab-shell-css"> πριν από το </head>
  SL_CONFIG, meta, ext, shell  → <script> πριν από το </body>
Το αποτέλεσμα είναι ένα αυτοτελές HTML (λειτουργία χωρίς διαδίκτυο, §6).

Χρήση:
  python3 shell/build.py interference                  # → preview/interference.html
  python3 shell/build.py interference --out physics/grade-c/waves/interference.html --home ../../../index.html
  python3 shell/build.py lorentz                       # → preview/lorentz.html
  python3 shell/build.py laplace                       # → preview/laplace.html
  python3 shell/build.py massspec                      # → preview/mass-spectrometer.html
  python3 shell/build.py faraday                       # → preview/faraday.html
  python3 shell/build.py derivative                    # → preview/derivative.html
  python3 shell/build.py ampere                        # → preview/ampere.html
  python3 shell/build.py plane                         # → preview/plane-dynamics.html
  python3 shell/build.py gravity                       # → preview/gravitational-field.html
  python3 shell/build.py electric                      # → preview/electric-field.html
  python3 shell/build.py standing                      # → preview/standing.html
  python3 shell/build.py moving                        # → preview/moving-conductors.html
  python3 shell/build.py selfind                       # → preview/self-induction.html
  python3 shell/build.py compton                       # → preview/compton.html
  python3 shell/build.py matter                        # → preview/matter.html
  python3 shell/build.py shm                           # → preview/shm.html
  python3 shell/build.py emwaves                    # → preview/emwaves.html
  python3 shell/build.py alternating                # → preview/alternating.html
  python3 shell/build.py angmom                     # → preview/angmom.html
  python3 shell/build.py vartorque                     # → preview/vartorque.html
  python3 shell/build.py torque                        # → preview/torque.html
  python3 shell/build.py pulleys                       # → preview/pulleys.html
  python3 shell/build.py rolling                       # → preview/rolling.html
  python3 shell/build.py rotation                      # → preview/rotation.html
  python3 shell/build.py oblique                       # → preview/oblique.html
  python3 shell/build.py inelastic                     # → preview/inelastic.html
  python3 shell/build.py elastic                       # → preview/elastic.html
  python3 shell/build.py oscoll                        # → preview/oscoll.html
  python3 shell/build.py osdamp                        # → preview/osdamp.html
  python3 shell/build.py spring                        # → preview/spring.html
  python3 shell/build.py blackbody                     # → preview/blackbody.html
  python3 shell/build.py traveling                     # → preview/traveling.html
  python3 shell/build.py dynamics                      # → preview/dynamics.html
  python3 shell/build.py momentum | collisions | explosions   # → preview/<lab>.html
"""
import argparse, base64, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHELL = ROOT / 'shell'

LABS = {
    'interference': {
        'src': 'shell/src/interference.html',
        'out': 'preview/interference.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        'css': ['ext-interference.css'],
        'js': ['meta-interference.js', 'ext-interference.js'],
        # Κείμενα δράσεων «Πρόβλεψε» (τίτλος, ερώτηση, ερμηνεία) — ξαναγραμμένα 13/12/2026 ώστε να
        # είναι αυτοτελή· και αλλαγές ρυθμίσεων ανά δράση (αριθμός δράσης → [αρχικές, τελικές]).
        'actions': 'actions-interference.json',
        'action_settings': {9: [{'x': 0.25, 'y': 0, 't': 6}, {'x': 0, 'y': 3}]},
        # Η διάταξη «Αρχή της επαλληλίας» (σύνθεση ταλαντώσεων) αφαιρέθηκε (απόφαση διδάσκοντα 13/12/2026):
        # φεύγουν οι δράσεις της· το κουμπί κρύβεται από το ext-interference.css/js.
        'drop_action_modes': ['sum'],
        # Εγκεκριμένη λευκή παλέτα του ίδιου του εργαστηρίου (εξαγωγή PNG σε λευκό φόντο).
        'palette': {
            '#0a1323': '#ffffff', '#62e4d3': '#00796b', '#91b5ff': '#2454a0', '#ffd477': '#a36100',
            '#a8bad1': '#334155', '#40516a': '#a7b5c7', '#61758e': '#64748b', '#60738f': '#64748b',
            '#283950': '#d0d8e2', '#ff9cae': '#b42348', '#d9e4f5': '#68788d', '#fff': '#18263a',
        },
        # Αλλαγές στον κώδικα του εργαστηρίου: (1) έλεγχος κουμπιού γραφίδας (§15.0)·
        # (2)–(3) «Χρονική εξέλιξη στο Σ»: η απομάκρυνση y του Σ σε όλο το διάστημα,
        # οι y₁, y₂ μόνο μέχρι τη 2η άφιξη (ζητήθηκε από τον διδάσκοντα 13/12/2026).
        'patches': [
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ("$('play').textContent=running?'Παύση':'Συνέχεια'", "$('play').textContent=running?'❚❚ Παύση':'▶ Έναρξη'"),
            ('<button id="play" class="primary">Έναρξη</button>', '<button id="play" class="primary">▶ Έναρξη</button>'),
            (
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
            # (4) «Αρχή της επαλληλίας» με τη διαφορά δρόμου αντί για Δφ (απόφαση διδάσκοντα 13/12/2026):
            #     η παράμετρος p είναι πλέον |r₁ − r₂|/λ (0…2, βήμα λ/2: διδάσκεται μόνο ενίσχυση/απόσβεση).
            #     Ίδια φυσική: Δφ = 2π·p, A′ = 2A|συν(πp)|.
            "['p','Διαφορά φάσης Δφ','π rad',0,2]",
            "['p','Διαφορά δρόμου |r₁ − r₂|','λ',0,2]",
        ), (
            "const stepFor=id=>id==='A'||id==='p'?0.1:0.01;",
            "const stepFor=id=>id==='A'?0.1:id==='p'?0.5:0.01;",
        ), (
            "const sd={A:1,f:1,p:0.5,t:0}", "const sd={A:1,f:1,p:0,t:0}",
        ), (
            "b=ss.A*Math.sin(2*pi*ss.f*t+pi*ss.p)", "b=ss.A*Math.sin(2*pi*ss.f*t+2*pi*ss.p)",
        ), (
            "amp=2*ss.A*Math.abs(Math.cos(pi*ss.p/2))", "amp=2*ss.A*Math.abs(Math.cos(pi*ss.p))",
        ), (
            "ay(2*ss.A*Math.abs(Math.cos(pi*q/2)))", "ay(2*ss.A*Math.abs(Math.cos(pi*q)))",
        ), (
            "txt(ax(j)-10,238,fmt(j)+'π')", "txt(ax(j)-10,238,({0:'0',0.5:'λ/2',1:'λ',1.5:'3λ/2',2:'2λ'})[j])",
        ), (
            "txt(650,254,'Δφ (rad)')", "txt(640,254,'|r₁ − r₂|')",
        ), (
            "$('sumStatus').textContent=hide?'':amp<1e-8?'Αποσβεστική συμβολή':Math.abs(amp-2*ss.A)<1e-8?'Ενισχυτική συμβολή':'Ενδιάμεση συμβολή';",
            "$('sumStatus').textContent=hide?'':amp<1e-8?'Αποσβεστική συμβολή: |r₁ − r₂| = (2N+1)λ/2':Math.abs(amp-2*ss.A)<1e-8?'Ενισχυτική συμβολή: |r₁ − r₂| = Nλ':'Ενδιάμεση συμβολή: 0 < A′ < 2A';",
        ), (
            "el.innerHTML=mathSpan('s1')+'<br>'+mathSpan('s2')+($('sumHide').checked?'':'<br>'+mathSpan('s3')+'<br>'+mathSpan('s4'));",
            "el.innerHTML=mathSpan('s3')+($('sumHide').checked?'':'<br>'+mathSpan('amp')+'<br>'+mathSpan('e')+' (ενίσχυση)<br>'+mathSpan('d')+' (απόσβεση)');",
        ), (
            '<button data-phase="0">0</button><button data-phase="0.5">π/2</button><button data-phase="1">π</button><button data-phase="2">2π</button>',
            '<button data-phase="0">0</button><button data-phase="0.5">λ/2</button><button data-phase="1">λ</button><button data-phase="1.5">3λ/2</button><button data-phase="2">2λ</button>',
        ), (
            "<p>Στο ίδιο σημείο, μετά την άφιξη και των δύο κυμάτων. Ίδια συχνότητα και ίσα πλάτη.</p>",
            "<p>Στο ίδιο σημείο, μετά την άφιξη και των δύο κυμάτων. Ίδια συχνότητα και ίσα πλάτη. Η y₂ είναι μετατοπισμένη ως προς τη y₁ εξαιτίας της διαφοράς δρόμου |r₁ − r₂|.</p>",
        ), (
            '["sum", {"p": 0, "t": 0.25}, {"p": 1}, "Από την ενίσχυση στην απόσβεση", "Στην αρχική στιγμή οι δύο απομακρύνσεις είναι +A. Τι θα συμβεί αν η διαφορά φάσης γίνει π;", "Οι απομακρύνσεις γίνονται αντίθετες. Το άθροισμα και το πλάτος μηδενίζονται."]',
            '["sum", {"p": 0, "t": 0.25}, {"p": 0.5}, "Από την ενίσχυση στην απόσβεση", "Με |r₁ − r₂| = 0 οι δύο απομακρύνσεις είναι κάθε στιγμή ίσες. Τι θα συμβεί αν η διαφορά δρόμου γίνει λ/2;", "Οι απομακρύνσεις γίνονται αντίθετες κάθε στιγμή. Το άθροισμα και το πλάτος μηδενίζονται: |r₁ − r₂| = (2N+1)λ/2, απόσβεση."]',
        ), (
            '["sum", {"p": 0}, {"p": 0.5}, "Ενδιάμεσο πλάτος", "Πώς αλλάζει το πλάτος όταν η διαφορά φάσης γίνει π/2;", "Γίνεται A√2 αντί 2A."]',
            '["sum", {"p": 0.5}, {"p": 1}, "Από την απόσβεση στην ενίσχυση", "Με |r₁ − r₂| = λ/2 το σημείο μένει ακίνητο. Τι θα συμβεί αν η διαφορά δρόμου γίνει λ;", "Οι δύο ταλαντώσεις γίνονται ξανά ίδιες κάθε στιγμή: |r₁ − r₂| = Nλ με N = 1, ενίσχυση με A′ = 2A."]',
        ), (
            '["sum", {"p": 0.5, "f": 1}, {"f": 2}, "Συχνότητα συνισταμένης", "Αν διπλασιάσουμε τη συχνότητα και κρατήσουμε σταθερή τη διαφορά φάσης, αλλάζει το πλάτος;", "Το πλάτος μένει σταθερό, ενώ η περίοδος υποδιπλασιάζεται."]',
            '["sum", {"p": 1, "f": 1}, {"f": 2}, "Συχνότητα συνισταμένης", "Η διαφορά δρόμου μένει λ (σε μήκη κύματος), άρα ενίσχυση. Αν διπλασιάσουμε τη συχνότητα, αλλάζει το πλάτος;", "Το πλάτος μένει 2A, ενώ η περίοδος υποδιπλασιάζεται."]',
        ), (
            '["sum", {"p": 0.5, "A": 1}, {"A": 2}, "Πλάτος πηγών", "Αν διπλασιάσουμε το κοινό πλάτος, πώς μεταβάλλεται το πλάτος της συνισταμένης;", "Διπλασιάζεται, εφόσον η διαφορά φάσης παραμένει σταθερή."]',
            '["sum", {"p": 0, "A": 1}, {"A": 2}, "Πλάτος πηγών", "Σε σημείο ενίσχυσης (|r₁ − r₂| = 0), αν διπλασιάσουμε το κοινό πλάτος, πώς μεταβάλλεται το πλάτος της συνισταμένης;", "Διπλασιάζεται: A′ = 2A, από 2 cm γίνεται 4 cm. Σε σημείο απόσβεσης θα έμενε μηδέν."]',
        ), (
            "<h2>Πλάτος συναρτήσει της διαφοράς φάσης</h2>", "<h2>Πλάτος συναρτήσει της διαφοράς δρόμου</h2>",
        ), (
            "<p>Η διαφορά φάσης παραμένει σταθερή για δύο ταλαντώσεις ίδιας συχνότητας. Η στιγμιαία απομάκρυνση μεταβάλλεται με τον χρόνο, όχι το πλάτος της συνισταμένης.</p>",
            "<p>Ενίσχυση (A′ = 2A) για |r₁ − r₂| = Nλ, απόσβεση (A′ = 0) για |r₁ − r₂| = (2N+1)λ/2. Για σταθερή διαφορά δρόμου η στιγμιαία απομάκρυνση μεταβάλλεται με τον χρόνο, όχι το πλάτος της συνισταμένης.</p>",
        ), (
            "['ampGraph','Πλάτος – διαφορά φάσης']", "['ampGraph','Πλάτος – διαφορά δρόμου']",
        ), (
            "$('sumFormula').innerHTML='y₁ = A ημ(ωt)<br>y₂ = A ημ(ωt + Δφ)'+(hide?'':'<br>y = y₁ + y₂<br>A′ = 2A |συν(Δφ/2)|');",
            "$('sumFormula').innerHTML='y = y₁ + y₂'+(hide?'':'<br>A′ = 2A |συν(π(r₁ − r₂)/λ)|');",
        ), (
            # (6) Μόνο ενισχυτική/ακυρωτική συμβολή (απόφαση διδάσκοντα 13/12/2026): οι ερωτήσεις
            #     20, 24, 34 χωρίς ενδιάμεσο πλάτος ή διαφορά φάσης.
            '"Για λ=2 m, r₁=15,5 m και r₂=14 m, ποιο είναι το πλάτος μετά τη συμβολή δύο σύγχρονων πηγών ίσου πλάτους;", "A√2", "0", "A/2", "2A"]',
            '"Για λ=2 m, r₁=16 m και r₂=10 m, ποιο είναι το πλάτος μετά τη συμβολή δύο σύγχρονων πηγών ίσου πλάτους;", "2A", "0", "A", "A/2"]',
        ), (
            '"19": "Δr/λ=0,75 και |συν(3π/4)|=√2/2."',
            '"19": "|r₁ − r₂| = 6 m = 3λ, δηλαδή Nλ με N = 3: ενισχυτική συμβολή, A′ = 2A."',
        ), (
            '"Ποιο είναι το πλάτος δύο ίσων ταλαντώσεων με διαφορά φάσης π/2;", "A√2", "0", "2A", "A"]',
            '"Ποια είναι η μικρότερη διαφορά δρόμου |r₁ − r₂| για την οποία ένα σημείο μένει συνεχώς ακίνητο;", "λ/2", "λ", "λ/4", "2λ"]',
        ), (
            '"23": "Σωστό: A√2."',
            '"23": "Απόσβεση όταν |r₁ − r₂| = (2N+1)λ/2· για N = 0 προκύπτει λ/2. Το λ δίνει ενίσχυση."',
        ), (
            '"Αν διπλασιαστεί το A και μείνει σταθερή η διαφορά φάσης, πώς αλλάζει το A′;"',
            '"Αν διπλασιαστεί το A και μείνει σταθερή η διαφορά δρόμου |r₁ − r₂|, πώς αλλάζει το A′;"',
        ), (
            '"33": "Σωστό: Διπλασιάζεται (παραμένει μηδέν σε απόσβεση).."',
            '"33": "Σε ενίσχυση A′ = 2A, άρα διπλασιάζεται· σε απόσβεση μένει μηδέν."',
        ), (
            # (5) Γραμμή «Ρυθμίσεις» των δράσεων στον συμβολισμό του βιβλίου (|r₁ − r₂| = λ/2, A = 1 cm).
            "Object.entries(obj).map(([k,v])=>greek[k]+' = '+String(v).replace('.',',')).join(' · ')",
            "Object.entries(obj).map(([k,v])=>{const n=String(v).replace('.',',');if(k==='p')return '|r₁ − r₂| = '+({0:'0',0.25:'λ/4',0.5:'λ/2',0.75:'3λ/4',1:'λ',1.5:'3λ/2',2:'2λ'}[v]??n+'λ');const m=greek[k].match(/^(.+) \\((.+)\\)$/);return m?m[1]+' = '+n+' '+m[2]:greek[k]+' = '+n}).join(' · ')",
        )],
    },
    'lorentz': {
        'src': 'shell/src/lorentz.html',
        'out': 'preview/lorentz.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        'css': ['ext-lorentz.css'],
        'js': ['meta-lorentz.js', 'ext-lorentz.js'],
        # Δράσεις «Πρόβλεψε» σε αυτοτελή μορφή (§3.1, 13/12/2026). Οι δράσεις της διάταξης
        # επιλογέα/φασματογράφου ('s') φεύγουν: ανήκουν στο MassSpecLab.
        'actions': 'actions-lorentz.json',
        'actions_format': 'activities',
        'drop_action_modes': ['s'],
        # Εγκεκριμένη λευκή παλέτα του πιλοτικού: κάθε χρώμα της σκηνής είναι «ρόλος».
        'palette': {
            '#0b1628': '#ffffff', '#0a1323': '#ffffff', '#122138': '#f6f8fb', '#45607e': '#c3ccd8', '#233c55': '#e1e7ef', '#344a65': '#e1e7ef',
            '#a8bad1': '#3d4a5c', '#54758f': '#7a8ba0', '#37526e': '#8796a9',
            '#62e4d3': '#0f766e',                                   # τροχιά
            '#ffd477': '#1d5fd1', '#e9b65d': '#0284c7', '#b7a6ff': '#4338ca',   # υ, σωμάτιο, υ⊥, υ∥
            '#b8a6ff': '#7e22ce',                                   # B, άξονας z
            '#5fe3d2': '#d32f2f', '#b5a3fc': '#e65100',             # Fᴸ, Fᴱ
            '#ff9cae': '#be123c', '#d9e4f5': '#9fb3cc', '#142238': '#ffffff',
            '#ffffff': '#ffffff', 'white': 'white', '#f3f7ff': '#f3f7ff',   # το λευκό του πίνακα/σωματίου μένει λευκό
        },
        # Αλλαγές στον κώδικα (τρίτο στοιχείο = αναμενόμενες εμφανίσεις):
        # (1) δικά τους χρώματα για Fᴸ και Fᴱ, ώστε στο λευκό θέμα να γίνονται κόκκινο/πορτοκαλί
        #     χωρίς να αλλάζει η τροχιά (κυανό)· (2) υ∥ ξεχωριστό από το B· (3) κουμπί γραφίδας (§15.0).
        'patches': [
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ("'Έναρξη κίνησης'", "'▶ Έναρξη'", 5),
            ('class="primary">Έναρξη κίνησης</button>', 'class="primary">▶ Έναρξη</button>', 3),
            ("'Παύση κίνησης'", "'❚❚ Παύση'"),
            ("'Συνέχεια κίνησης'", "'▶ Συνέχεια'", 3),
            ("'Επανάληψη κίνησης'", "'↻ Επανάληψη'", 2),
            ("cyan='#62e4d3',gold='#ffd477',purple='#b8a6ff',muted='#a8bad1',eps=1e-9;",
             "cyan='#62e4d3',gold='#ffd477',purple='#b8a6ff',forceC='#5fe3d2',forceEC='#b5a3fc',muted='#a8bad1',eps=1e-9;"),
            ("cyan,'Fᴸ'", "forceC,'Fᴸ'", 6),
            ("purple,'Fᴱ'", "forceEC,'Fᴱ'"),
            ("'#b8a6ff','υ∥'", "'#b7a6ff','υ∥'"),
            ('ταχύτητα</span><span style="color:#62e4d3">', 'ταχύτητα</span><span style="color:#5fe3d2">'),
            ("if(teacherPointer!==null||e.button>0)return;", "if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
    'laplace': {
        'src': 'shell/src/laplace.html',
        'out': 'preview/laplace.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        'css': ['ext-laplace.css'],
        'js': ['meta-laplace.js', 'ext-laplace.js'],
        # Δράσεις «Πρόβλεψε» σε αυτοτελή μορφή (§3.1, 14/12/2026): window.SL_ACTIONS,
        # τα εφαρμόζει το ext-laplace.js (ο πίνακας data του εργαστηρίου δεν είναι JSON).
        'actions': 'actions-laplace.json',
        'actions_format': 'global',
        # Λευκή παλέτα = η εγκεκριμένη παλέτα του Teacher Mode του ίδιου του εργαστηρίου.
        'palette': {
            '#0a1323': '#ffffff',
            '#f3f7ff': '#18263a', '#62e4d3': '#00796b', '#ffd477': '#a36100', '#ff9cae': '#b42348',
            '#91a4bd': '#53647b', '#d9e4f5': '#68788d', '#a8bad1': '#334155', '#879bb7': '#7a8ba0',
        },
        # (1) το αρχείο δεν έχει ρητά <head>/<body>· (2) κουμπί γραφίδας (§15.0).
        'patches': [
            ('</style><main>', '</style></head><body><main>'),
            ('</script></html>', '</script></body></html>'),
            ("if(teacherPointer!==null||e.button>0)return;", "if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
            # (3) ετικέτες ρεύματος (I, I1, I2, I3): το βέλος μένει σκούρο πάνω στο ανοιχτό σύρμα,
            #     η ετικέτα όμως παίρνει το χρώμα του ρεύματος, για να διαβάζεται και στο σκούρο φόντο.
            ("if(t)txt([b[0]+7,b[1]-7],t,c)}", "if(t)txt([b[0]+7,b[1]-7],t,c===C.Idark?C.I:c)}"),
            # (4) Το σωληνοειδές μεταφέρθηκε στο AmpereLab (απόφαση διδάσκοντα 18/12/2026): φεύγουν η διάταξη,
            #     οι 2 δράσεις, οι 3 ερωτήσεις/κάρτες της (δύο με διάταξη 'solenoid' και μία χωρίς διάταξη, για σωληνοειδή). Οι θέσεις τους (window.SL_DROPPED) αφαιρούνται από τα
            #     κείμενα δράσεων και το SL_QUIZ_META στο ext-laplace.js. Αναστρέψιμο: αρκεί να σβηστούν αυτές οι δύο διορθώσεις.
            ('<option value="solenoid">Σωληνοειδές</option>', ''),
            ('"2", ["1", "1/2", "4"]]]);\nlet act=0;',
             '"2", ["1", "1/2", "4"]]]);\n'
             "window.SL_DROPPED={acts:data.map((a,i)=>a[1]==='solenoid'?i:-1).filter(i=>i>=0),qs:studyData.map((a,i)=>a[1]==='solenoid'||/σωληνοειδ/i.test(a[6]||'')?i:-1).filter(i=>i>=0)};"
             "for(let i=studyData.length-1;i>=0;i--)if(SL_DROPPED.qs.includes(i))studyData.splice(i,1);"
             "for(let i=data.length-1;i>=0;i--)if(data[i][1]==='solenoid')data.splice(i,1);\nlet act=0;"),
        ],
    },
    'massspec': {
        'src': 'shell/src/mass-spectrometer.html',
        'out': 'preview/mass-spectrometer.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Teacher Mode: κοινός πίνακας (teacher-board), όπως στα LorentzLab/LaplaceLab.
        'css': ['teacher-board.css', 'ext-massspec.css'],
        'js': ['meta-massspec.js', 'ext-massspec.js', 'teacher-board.js'],
        # Δράσεις «Πρόβλεψε» σε αυτοτελή μορφή (§3.1, 14/12/2026): window.SL_ACTIONS (τα εφαρμόζει το ext).
        'actions': 'actions-massspec.json',
        'actions_format': 'global',
        'palette': {
            '#a8bad1': '#334155', '#243853': '#e6ecf4', '#54758f': '#7a8ba0',
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#ff9cae': '#b42348', '#78aaff': '#1d5fd1',
        },
        'patches': [
            ('</style><body>', '</style></head><body>'),
        ],
    },
    'faraday': {
        'src': 'shell/src/faraday.html',
        'out': 'preview/faraday.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (14/12/2026), γραμμένο απευθείας για το κοινό κέλυφος, στο πρότυπο του MassSpecLab:
        # κοινός πίνακας Teacher Mode (teacher-board), δράσεις «Πρόβλεψε» από το actions-faraday.json.
        'css': ['teacher-board.css', 'ext-faraday.css'],
        # math-faraday.js: τύποι MathJax προαποδοσμένοι με shell/tools/math-table.cjs (§11)
        'js': ['meta-faraday.js', 'ext-faraday.js', 'teacher-board.js', 'math-faraday.js', 'math-render.js'],
        'actions': 'actions-faraday.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος (§15.5): πεδίο B μωβ, επαγωγικό πεδίο ματζέντα, ρεύμα μαύρο βέλος πάνω στον αγωγό,
        # δυνάμεις κόκκινες, αγωγός χάλκινος, πόλοι N κόκκινος / S μπλε.
        'palette': {
            '#b8a6ff': '#7e22ce', '#ff8fd8': '#c2185b', '#ffd477': '#111827', '#5fe3d2': '#d32f2f',
            '#e9b65d': '#b45309', '#ff6b6b': '#e53935', '#6fa8ff': '#1e6fd9', '#ff9cae': '#b42348',
            '#8fb8ff': '#2454a0', '#ffc46b': '#c2410c', '#6ee7b7': '#047857', '#c4b5fd': '#7e22ce', '#7a8ba6': '#64748b',
            '#a8bad1': '#334155', '#142238': '#ffffff', '#0b1628': '#ffffff',
        },
        'patches': [],
    },
    'derivative': {
        'src': 'shell/src/derivative.html',
        'out': 'preview/derivative.html',
        'subject': 'Μαθηματικά Γ΄ Λυκείου',
        # Νέο εργαστήριο (15/12/2026), γραμμένο απευθείας για το κοινό κέλυφος, στο πρότυπο του FaradayLab:
        # κοινός πίνακας Teacher Mode (teacher-board), δράσεις «Πρόβλεψε» από το actions-derivative.json.
        'css': ['teacher-board.css', 'ext-derivative.css'],
        'js': ['meta-derivative.js', 'ext-derivative.js', 'teacher-board.js', 'math-derivative.js', 'math-render.js'],
        'actions': 'actions-derivative.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος (§15.5): Cf μπλε, Cg πράσινη, τέμνουσα πορτοκαλί (αριστερή μωβ), εφαπτομένη κόκκινη,
        # σημεία μαύρα, Cf′ και ίχνος πετρόλ, βοηθητική ευθεία γκρι, γωνία ω καφέ.
        'palette': {
            '#8fb8ff': '#1d4ed8', '#6ee7b7': '#047857', '#ffc46b': '#e65100', '#c4b5fd': '#7e22ce',
            '#ff6b6b': '#d32f2f', '#ffd477': '#111827', '#5fe3d2': '#0f766e', '#7a8ba6': '#64748b', '#e9b65d': '#b45309',
            '#a8bad1': '#334155', '#142238': '#ffffff', '#0b1628': '#ffffff',
        },
        'patches': [],
    },
    'ampere': {
        'src': 'shell/src/ampere.html',
        'out': 'preview/ampere.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (18/12/2026), στο πρότυπο του FaradayLab. Το σωληνοειδές μεταφέρθηκε από το LaplaceLab
        # (ίδια έλικα, ίδια χάλκινα χρώματα)· στο LaplaceLab αφαιρείται με τις διορθώσεις της καταχώρισης 'laplace'.
        'css': ['teacher-board.css', 'ext-ampere.css'],
        'js': ['meta-ampere.js', 'ext-ampere.js', 'teacher-board.js', 'math-ampere.js', 'math-render.js'],
        'actions': 'actions-ampere.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος (§15.5): πεδίο B πετρόλ (όπως στο LaplaceLab), ρεύμα σκούρο βέλος πάνω στον χαλκό,
        # ετικέτες ρεύματος και ⊙/⊗ ώχρα, αμπεριανή διαδρομή πορτοκαλί, πόλοι N κόκκινος / S μπλε.
        'palette': {
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#ffc46b': '#c2410c', '#ff6b6b': '#e53935', '#6fa8ff': '#1e6fd9',
            '#e9b65d': '#b45309', '#7a8ba6': '#64748b', '#a8bad1': '#334155', '#f3f7ff': '#18263a',
            '#0b1628': '#ffffff', '#142238': '#ffffff',
        },
        'patches': [],
    },
    'plane': {
        'src': 'shell/src/plane.html',
        'out': 'preview/plane-dynamics.html',
        'subject': 'Φυσική Α΄ Λυκείου',
        # Νέο εργαστήριο (19/12/2026), στο πρότυπο του AmpereLab: Δυναμική στο επίπεδο (κεφ. 4 του βιβλίου Α΄ Λυκείου).
        'css': ['teacher-board.css', 'ext-plane.css'],
        'js': ['meta-plane.js', 'ext-plane.js', 'teacher-board.js', 'math-plane.js', 'math-render.js'],
        'actions': 'actions-plane.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος (§15.5): βάρος μωβ (συνιστώσες ανοιχτό μωβ), κάθετη αντίδραση μπλε, τριβή πορτοκαλί,
        # δύναμη F κόκκινη, τάση νήματος πράσινη, συνισταμένη μαύρη, ταχύτητα πετρόλ, σώμα ανοιχτό γκρι.
        'palette': {
            '#c4b5fd': '#7e22ce', '#ddd6fe': '#a855f7', '#6fa8ff': '#1e6fd9', '#ffc46b': '#e65100', '#ff6b6b': '#d32f2f',
            '#6ee7b7': '#047857', '#ffd477': '#111827', '#62e4d3': '#0f766e', '#2b405b': '#e8edf4', '#cbd5e1': '#334155',
            '#7a8ba6': '#475569', '#40516a': '#cbd5e1', '#e2e8f0': '#475569', '#94a3b8': '#64748b', '#e9b65d': '#b45309',
            '#a8bad1': '#334155', '#f3f7ff': '#18263a', '#0b1628': '#ffffff', '#142238': '#ffffff',
        },
        'patches': [],
    },
    'energy': {
        'src': 'shell/src/energy.html',
        'out': 'preview/energy.html',
        'subject': 'Φυσική Α΄ Λυκείου',
        # Νέο εργαστήριο (30/12/2026), στο πρότυπο του ΕπίπεδοLab: Έργο, ενέργεια και ισχύς (κεφ. 5–6 του βιβλίου Α΄ Λυκείου).
        'css': ['teacher-board.css', 'ext-energy.css'],
        'js': ['meta-energy.js', 'ext-energy.js', 'teacher-board.js', 'math-energy.js', 'math-render.js'],
        'actions': 'actions-energy.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος (§15.5): όπως στο ΕπίπεδοLab· επιπλέον K πετρόλ (= ταχύτητα), U μωβ (= βάρος), E μαύρη, θερμότητα Q πορτοκαλί (= τριβή).
        'palette': {
            '#c4b5fd': '#7e22ce', '#ddd6fe': '#a855f7', '#6fa8ff': '#1e6fd9', '#ffc46b': '#e65100', '#ff6b6b': '#d32f2f',
            '#6ee7b7': '#047857', '#ffd477': '#111827', '#62e4d3': '#0f766e', '#2b405b': '#e8edf4', '#cbd5e1': '#334155',
            '#7a8ba6': '#475569', '#40516a': '#cbd5e1', '#e2e8f0': '#475569', '#94a3b8': '#64748b', '#e9b65d': '#b45309',
            '#a8bad1': '#334155', '#f3f7ff': '#18263a', '#0b1628': '#ffffff', '#142238': '#ffffff',
        },
        'patches': [],
    },
    'gravity': {
        'src': 'shell/src/gravity.html',
        'out': 'preview/gravitational-field.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # Νέο εργαστήριο (19/12/2026), στο πρότυπο του ΕπίπεδοLab: Βαρυτικό πεδίο (κεφ. 3α του βιβλίου Β΄ Λυκείου).
        'css': ['teacher-board.css', 'ext-gravity.css'],
        'js': ['meta-gravity.js', 'ext-gravity.js', 'teacher-board.js', 'math-gravity.js', 'math-render.js'],
        'actions': 'actions-gravity.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: ένταση μωβ, δύναμη κόκκινη, ταχύτητα μπλε, τροχιά πετρόλ, K πράσινη, U πορτοκαλί,
        # E ροζ, δυναμικό καφέ-χρυσό, πλανήτης ανοιχτό μπλε, σημείο μηδενισμού ροζ.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#1e3a5f': '#dbeafe', '#6fa8ff': '#1e6fd9', '#c4b5fd': '#7e22ce',
            '#ff6b6b': '#d32f2f', '#ffd477': '#1d5fd1', '#62e4d3': '#0f766e', '#6ee7b7': '#047857', '#ffc46b': '#e65100',
            '#ff9ecf': '#be185d', '#e9b65d': '#b45309', '#2b405b': '#e8edf4', '#cbd5e1': '#334155', '#a8bad1': '#334155',
            '#233c55': '#e1e7ef', '#45607e': '#c3ccd8', '#f3f7ff': '#18263a', '#f472b6': '#db2777', '#94a3b8': '#64748b',
        },
        'patches': [],
    },
    'centripetal': {
        'src': 'shell/src/centripetal.html',
        'out': 'preview/centripetal-force.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # Νέο εργαστήριο (30/12/2026), στο πρότυπο του ΚυκλικήLab: Κεντρομόλος δύναμη (κεφ. 1 §3).
        'css': ['teacher-board.css', 'ext-centripetal.css'],
        'js': ['meta-centripetal.js', 'ext-centripetal.js', 'teacher-board.js', 'math-centripetal.js', 'math-render.js'],
        'actions': 'actions-centripetal.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: ταχύτητα μωβ, τάση και τριβή κόκκινο, βάρος πορτοκαλί, κάθετη δύναμη μπλε,
        # συνισταμένη ΣF πράσινο διακεκομμένο, σώμα σκούρο μπλε, προηγούμενη ρύθμιση αχνό γκρι.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'circular': {
        'src': 'shell/src/circular.html',
        'out': 'preview/circular-motion.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # Νέο εργαστήριο (29/12/2026), στο πρότυπο του ΒολήLab: Ομαλή κυκλική κίνηση (κεφ. 1 §2).
        'css': ['teacher-board.css', 'ext-circular.css'],
        'js': ['meta-circular.js', 'ext-circular.js', 'teacher-board.js', 'math-circular.js', 'math-render.js'],
        'actions': 'actions-circular.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: ταχύτητα μωβ, κεντρομόλος επιτάχυνση κόκκινο, ω πορτοκαλί, τόξο Δs πράσινο, γωνία Δθ μπλε,
        # κινητό (Α, 1) σκούρο μπλε, κινητό Β ή 2 πετρόλ, προηγούμενη ρύθμιση αχνό γκρι.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'throw': {
        'src': 'shell/src/throw.html',
        'out': 'preview/horizontal-throw.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # Νέο εργαστήριο (29/12/2026), στο πρότυπο του QuantumLab 02: Οριζόντια βολή (κεφ. 1 §1).
        'css': ['teacher-board.css', 'ext-throw.css'],
        'js': ['meta-throw.js', 'ext-throw.js', 'teacher-board.js', 'math-throw.js', 'math-render.js'],
        'actions': 'actions-throw.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: άξονας x μπλε, άξονας y πορτοκαλί, ταχύτητα μωβ, σώμα (Α) σκούρο μπλε, σώμα Β πετρόλ,
        # κινητική ενέργεια και στόχος πράσινο, επιτάχυνση g και ανιχνευτής κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'blackbody': {
        'src': 'shell/src/blackbody.html',
        'out': 'preview/blackbody.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του QuantumLab 02: QuantumLab 03, Μέλαν σώμα (Τεύχος Β, Κβαντική ενότητα 1).
        'css': ['teacher-board.css', 'ext-blackbody.css'],
        'js': ['meta-blackbody.js', 'ext-blackbody.js', 'teacher-board.js', 'math-blackbody.js', 'math-render.js'],
        'actions': 'actions-blackbody.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: καμπύλη και σώμα 1 πορτοκαλί, σώμα 2 μπλε, λmax σκούρο μπλε, δείκτης πράσινο, κλασική πρόβλεψη κόκκινη.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'spring': {
        'src': 'shell/src/spring.html',
        'out': 'preview/spring.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του ΤαλάντωσηLab 01: ΤαλάντωσηLab 02, Ταλαντωτής μάζα–ελατήριο (Τεύχος Β, κεφ. 3 §4–7).
        'css': ['teacher-board.css', 'ext-spring.css'],
        'js': ['meta-spring.js', 'ext-spring.js', 'teacher-board.js', 'math-spring.js', 'math-render.js'],
        'actions': 'actions-spring.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: x πετρόλ, υ μπλε, Fελ/N/U πορτοκαλί, βάρος και K πράσινο, ΣF μωβ, E και σώμα σκούρο μπλε, ΘΙ κόκκινο, ελατήριο γκρι-μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'osdamp': {
        'src': 'shell/src/osdamp.html',
        'out': 'preview/osdamp.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του ΤαλάντωσηLab 01: ΤαλάντωσηLab 04, Φθίνουσες και εξαναγκασμένες ταλαντώσεις (Τεύχος Β, κεφ. 3 §10–11).
        'css': ['teacher-board.css', 'ext-osdamp.css'],
        'js': ['meta-osdamp.js', 'ext-osdamp.js', 'teacher-board.js', 'math-osdamp.js', 'math-render.js'],
        'actions': 'actions-osdamp.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: x πετρόλ, υ μπλε, Fεπ/U πορτοκαλί, Fαν μωβ, Fδ, ταλαντωτής Β και K πράσινο, E κίτρινο, θερμότητα και ΘΙ κόκκινο, ελατήριο γκρι-μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'elastic': {
        'src': 'shell/src/elastic.html',
        'out': 'preview/elastic.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΤαλάντωσηLab 03: ΚρούσειςLab 01, Κεντρική ελαστική κρούση (Τεύχος Α, κεφ. 1 §1).
        'css': ['teacher-board.css', 'ext-elastic.css'],
        'js': ['meta-elastic.js', 'ext-elastic.js', 'teacher-board.js', 'math-elastic.js', 'math-render.js'],
        'actions': 'actions-elastic.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: Σ₁ μπλε, Σ₂ πράσινο, Σ₃ ή σφαίρα μωβ, δυνάμεις μωβ, βάρος πορτοκαλί, θερμότητα κόκκινο, ελατήριο γκρι-μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'inelastic': {
        'src': 'shell/src/inelastic.html',
        'out': 'preview/inelastic.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΚρούσειςLab 01: ΚρούσειςLab 02, Ανελαστική και πλαστική κρούση, έκρηξη (Τεύχος Α, κεφ. 1 §2).
        'css': ['teacher-board.css', 'ext-inelastic.css'],
        'js': ['meta-inelastic.js', 'ext-inelastic.js', 'teacher-board.js', 'math-inelastic.js', 'math-render.js'],
        'actions': 'actions-inelastic.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: Σ₁ μπλε, Σ₂ πράσινο, Σ₃ ή σφαίρα μωβ, δυνάμεις μωβ, βάρος πορτοκαλί, θερμότητα κρούσης κόκκινο, θερμότητα τριβής φούξια, ελατήριο γκρι-μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'emwaves': {
        'src': 'shell/src/emwaves.html',
        'out': 'preview/emwaves.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΕναλλασσόμενοLab: WaveLab 04, Ηλεκτρομαγνητικά κύματα (Τεύχος Β, κεφ. 4 §9).
        'css': ['teacher-board.css', 'ext-emwaves.css'],
        'js': ['meta-emwaves.js', 'ext-emwaves.js', 'teacher-board.js', 'math-emwaves.js', 'math-render.js'],
        'actions': 'actions-emwaves.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: ηλεκτρικό πεδίο πορτοκαλί, μαγνητικό μωβ, φορτίο και πομπός μπλε, δέκτης πράσινο, διάδοση και μέτωπο πετρόλ, πτυχή κόκκινο. Τα χρώματα του ορατού φωτός είναι σχηματικά.
        'palette': {
            '#ffe066': '#f5b301', '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'alternating': {
        'src': 'shell/src/alternating.html',
        'out': 'preview/alternating.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΣτερεόLab 06: ΕναλλασσόμενοLab, Εναλλασσόμενη τάση και ρεύμα (Τεύχος Β, κεφ. 5 §9).
        'css': ['teacher-board.css', 'ext-alternating.css'],
        'js': ['meta-alternating.js', 'ext-alternating.js', 'teacher-board.js', 'math-alternating.js', 'math-render.js'],
        'actions': 'actions-alternating.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: τάση μπλε, ρεύμα πορτοκαλί, ροή και ΗΕΔ μωβ, ισχύς και θερμότητα πράσινο, συνεχές ρεύμα φούξια, πεδίο B και ενεργή γραμμή πετρόλ.
        'palette': {
            '#ffe066': '#f5b301', '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'angmom': {
        'src': 'shell/src/angmom.html',
        'out': 'preview/angmom.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΣτερεόLab 05: ΣτερεόLab 06, Στροφορμή υλικού σημείου (Τεύχος Α, κεφ. 2 §5).
        'css': ['teacher-board.css', 'ext-angmom.css'],
        'js': ['meta-angmom.js', 'ext-angmom.js', 'teacher-board.js', 'math-angmom.js', 'math-render.js'],
        'actions': 'actions-angmom.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: στροφορμή πετρόλ, ταχύτητα και σώμα 1 μπλε, δύναμη και ροπή πορτοκαλί, βάρος και ενέργεια πράσινο, νήμα φούξια, κάθετη απόσταση σκούρο μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'vartorque': {
        'src': 'shell/src/vartorque.html',
        'out': 'preview/vartorque.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΣτερεόLab 04: ΣτερεόLab 05, Σκάλα, κύλινδροι και μεταβλητή ροπή (Τεύχος Α, κεφ. 2 §4.2–4.3).
        'css': ['teacher-board.css', 'ext-vartorque.css'],
        'js': ['meta-vartorque.js', 'ext-vartorque.js', 'teacher-board.js', 'math-vartorque.js', 'math-render.js'],
        'actions': 'actions-vartorque.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: φορτίο και δοσμένη δύναμη μπλε, βάρος πράσινο, τάση φούξια, κάθετες δυνάμεις στήριξης πορτοκαλί, στατική τριβή μωβ, σημείο αναφοράς πετρόλ, βραχίονας σκούρο μπλε, όριο κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'torque': {
        'src': 'shell/src/torque.html',
        'out': 'preview/torque.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΣτερεόLab 03: ΣτερεόLab 04, Ροπή και ισορροπία ράβδου (Τεύχος Α, κεφ. 2 §4).
        'css': ['teacher-board.css', 'ext-torque.css'],
        'js': ['meta-torque.js', 'ext-torque.js', 'teacher-board.js', 'math-torque.js', 'math-render.js'],
        'actions': 'actions-torque.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: δοσμένες δυνάμεις μπλε, βάρος πράσινο, τάση φούξια, στήριγμα και άρθρωση πορτοκαλί, δεύτερο φορτίο μωβ, σημείο αναφοράς και ροπή πετρόλ, βραχίονας σκούρο μπλε, μη ισορροπία κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'pulleys': {
        'src': 'shell/src/pulleys.html',
        'out': 'preview/pulleys.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΣτερεόLab 02: ΣτερεόLab 03, Τροχαλίες και γιο-γιο (Τεύχος Α, κεφ. 2 §3).
        'css': ['teacher-board.css', 'ext-pulleys.css'],
        'js': ['meta-pulleys.js', 'ext-pulleys.js', 'teacher-board.js', 'math-pulleys.js', 'math-render.js'],
        'actions': 'actions-pulleys.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: νήμα και σημείο επαφής του φούξια, νέο νήμα πορτοκαλί, στερεό και ω πετρόλ, υ_cm πράσινο, υ_γρ και α_ε πορτοκαλί, συνολική υ μπλε, α_κ μωβ, ολική επιτάχυνση κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'rolling': {
        'src': 'shell/src/rolling.html',
        'out': 'preview/rolling.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΣτερεόLab 01: ΣτερεόLab 02, Κύλιση χωρίς ολίσθηση (Τεύχος Α, κεφ. 2 §2).
        'css': ['teacher-board.css', 'ext-rolling.css'],
        'js': ['meta-rolling.js', 'ext-rolling.js', 'teacher-board.js', 'math-rolling.js', 'math-render.js'],
        'actions': 'actions-rolling.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: τροχός και ω πετρόλ, συνολική υ μπλε, υ_cm και α_cm πράσινο, υ_γρ, α_ε και δεύτερο σώμα πορτοκαλί, α_κ μωβ, α_γ φούξια, ολική επιτάχυνση και λωρίδα χρώματος κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'rotation': {
        'src': 'shell/src/rotation.html',
        'out': 'preview/rotation.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΚρούσειςLab 03: ΣτερεόLab 01, Μη ομαλή κυκλική κίνηση (Τεύχος Α, κεφ. 2 §1).
        'css': ['teacher-board.css', 'ext-rotation.css'],
        'js': ['meta-rotation.js', 'ext-rotation.js', 'teacher-board.js', 'math-rotation.js', 'math-render.js'],
        'actions': 'actions-rotation.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: σώμα και ω πετρόλ, υ μπλε, δεύτερο σώμα ή σημείο πράσινο, α_ε και νήμα πορτοκαλί, α_κ μωβ, α_γ φούξια, ολική επιτάχυνση και αρνητικό εμβαδόν κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'oblique': {
        'src': 'shell/src/oblique.html',
        'out': 'preview/oblique.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (01/01/2027), στο πρότυπο του ΚρούσειςLab 02: ΚρούσειςLab 03, Πλάγια και έκκεντρη κρούση (Τεύχος Α, κεφ. 1 §4–5).
        'css': ['teacher-board.css', 'ext-oblique.css'],
        'js': ['meta-oblique.js', 'ext-oblique.js', 'teacher-board.js', 'math-oblique.js', 'math-render.js'],
        'actions': 'actions-oblique.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: Σ₁ μπλε, Σ₂ πράσινο, Σ₃ ή σφαίρα μωβ, δυνάμεις μωβ, βάρος πορτοκαλί, θερμότητα κρούσης κόκκινο, θερμότητα τριβής φούξια, ελατήριο γκρι-μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#f9a8d4': '#be185d', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'oscoll': {
        'src': 'shell/src/oscoll.html',
        'out': 'preview/oscoll.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του ΤαλάντωσηLab 01: ΤαλάντωσηLab 03, Κρούσεις με ταλαντωτή (Τεύχος Β, κεφ. 3 §8–9).
        'css': ['teacher-board.css', 'ext-oscoll.css'],
        'js': ['meta-oscoll.js', 'ext-oscoll.js', 'teacher-board.js', 'math-oscoll.js', 'math-render.js'],
        'actions': 'actions-oscoll.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: x πετρόλ, υ μπλε, Fελ/U πορτοκαλί, m₂, βάρος και K πράσινο, ΣF μωβ, E και σώμα σκούρο μπλε, ΘΙ κόκκινο, ελατήριο γκρι-μπλε.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
            '#cbd5e1': '#2b3a52', '#7c8ba1': '#5f6d82', '#eef4fb': '#a9b8cc',
        },
        'patches': [],
    },
    'shm': {
        'src': 'shell/src/shm.html',
        'out': 'preview/shm.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του QuantumLab 04: ΤαλάντωσηLab 01, Απλή αρμονική ταλάντωση (Τεύχος Β, κεφ. 3 §2–3).
        'css': ['teacher-board.css', 'ext-shm.css'],
        'js': ['meta-shm.js', 'ext-shm.js', 'teacher-board.js', 'math-shm.js', 'math-render.js'],
        'actions': 'actions-shm.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: x πετρόλ, υ μπλε, α και U πορτοκαλί, ΣF μωβ, K πράσινο, E και σώμα σκούρο μπλε, σημάδια κόκκινα, «πριν» γκρι.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'matter': {
        'src': 'shell/src/matter.html',
        'out': 'preview/matter.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του QuantumLab 03: QuantumLab 04, Κύματα ύλης (Τεύχος Β, Κβαντική ενότητες 4–6).
        'css': ['teacher-board.css', 'ext-matter.css'],
        'js': ['meta-matter.js', 'ext-matter.js', 'teacher-board.js', 'math-matter.js', 'math-render.js'],
        'actions': 'actions-matter.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: κύμα και σωματίδιο 1 πορτοκαλί, σωματίδιο 2, Δx και r μπλε, λ σκούρο μπλε, Δp και μετρήσεις πράσινο, αδύνατο κόκκινο.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'compton': {
        'src': 'shell/src/compton.html',
        'out': 'preview/compton.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (29/12/2026), στο πρότυπο του ΗλεκτρικόLab: QuantumLab 02, Φαινόμενο Compton (Τεύχος Β, Κβαντική ενότητα 3).
        'css': ['teacher-board.css', 'ext-compton.css'],
        'js': ['meta-compton.js', 'ext-compton.js', 'teacher-board.js', 'math-compton.js', 'math-render.js'],
        'actions': 'actions-compton.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: προσπίπτον φωτόνιο μωβ, σκεδαζόμενο πορτοκαλί, ηλεκτρόνιο μπλε, κινητική ενέργεια πράσινη,
        # ανιχνευτής σκούρο μπλε νεο επικεντρο, δεύτερη δέσμη πετρόλ, ορατό φως πράσινο, αδύνατη τιμή κόκκινη.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#ffa24d': '#d9480f', '#6fa8ff': '#1d5fd1', '#1e3a5f': '#dbeafe',
            '#6ee7b7': '#047857', '#ffd477': '#062a5e', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f', '#4ade80': '#15803d', '#94a3b8': '#64748b',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#8fa3b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'electric': {
        'src': 'shell/src/electric.html',
        'out': 'preview/electric-field.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # Νέο εργαστήριο (23/12/2026), στο πρότυπο του ΒαρυτικόLab: Ηλεκτρικό πεδίο (κεφ. 3β του βιβλίου Β΄ Λυκείου).
        'css': ['teacher-board.css', 'ext-electric.css'],
        'js': ['meta-electric.js', 'ext-electric.js', 'teacher-board.js', 'math-electric.js', 'math-render.js'],
        'actions': 'actions-electric.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: θετικό φορτίο κόκκινο, αρνητικό μπλε, ένταση μωβ, ηλεκτρική δύναμη πορτοκαλί, βάρος κόκκινο,
        # ταχύτητα μπλε, τροχιά πετρόλ, K πράσινη, U ώχρα, E μηχανική ροζ, δυναμικό καφέ-χρυσό, σημείο μηδενισμού φούξια.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#5b1f2a': '#fde2e2', '#fca5a5': '#b91c1c', '#1e3a5f': '#dbeafe', '#6fa8ff': '#1e6fd9',
            '#c4b5fd': '#7e22ce', '#ffa24d': '#e65100', '#ff6b6b': '#d32f2f', '#ffd477': '#1d5fd1', '#62e4d3': '#0f766e', '#6ee7b7': '#047857',
            '#ffc46b': '#a16207', '#ff9ecf': '#be185d', '#e9b65d': '#b45309', '#2b405b': '#e8edf4', '#cbd5e1': '#334155', '#a8bad1': '#334155',
            '#233c55': '#e1e7ef', '#45607e': '#c3ccd8', '#f3f7ff': '#18263a', '#f472b6': '#db2777', '#94a3b8': '#64748b', '#5b7896': '#8fa3b8',
        },
        'patches': [],
    },
    'moving': {
        'src': 'shell/src/moving.html',
        'out': 'preview/moving-conductors.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του WaveLab 03: Επαγωγή σε κινούμενους αγωγούς (Τεύχος Β, §7.4–7.6).
        'css': ['teacher-board.css', 'ext-moving.css'],
        'js': ['meta-moving.js', 'ext-moving.js', 'teacher-board.js', 'math-moving.js', 'math-render.js'],
        'actions': 'actions-moving.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: B μωβ, αγωγός χάλκινος, ρεύμα μαύρο, υ μπλε, F πράσινη, δύναμη Laplace κόκκινη, βάρος γκρι,
        # τριβή ώχρα, R πορτοκαλί, r ροζ, U πετρόλ, ζώνη πεδίου ανοιχτό μωβ.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#e9b65d': '#b45309', '#94a3b8': '#64748b', '#ffa24d': '#e65100', '#ff9ecf': '#be185d',
            '#ffd477': '#111827', '#6fa8ff': '#1d5fd1', '#6ee7b7': '#047857', '#ff6b6b': '#d32f2f', '#8fa3bd': '#475569', '#ffc46b': '#a16207', '#62e4d3': '#0f766e',
            '#ff8a80': '#c62828', '#8fb8ff': '#1e50a2', '#7a8ba6': '#8493a6', '#1b1f3d': '#f5effd', '#ff8a3d': '#e65100',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#9aa8b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'selfind': {
        'src': 'shell/src/selfind.html',
        'out': 'preview/self-induction.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (31/12/2026), στο πρότυπο του FaradayLab 02: Αυτεπαγωγή (Τεύχος Β, κεφ. 8).
        'css': ['teacher-board.css', 'ext-selfind.css'],
        'js': ['meta-selfind.js', 'ext-selfind.js', 'teacher-board.js', 'math-selfind.js', 'math-render.js'],
        'actions': 'actions-selfind.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: B και ενέργεια πεδίου μωβ, πηνίο χάλκινο, ρεύμα μαύρο, Eαυτ και F_L κόκκινα, υ μπλε, F πράσινη,
        # αντιστάτες πορτοκαλί, r και Rπ ροζ, τάσεις πετρόλ, διακόπτης γαλάζιος, λαμπτήρας κίτρινος.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#c4b5fd': '#7e22ce', '#e9b65d': '#b45309', '#94a3b8': '#64748b', '#ffa24d': '#e65100', '#ff9ecf': '#be185d',
            '#ffd477': '#111827', '#6fa8ff': '#1d5fd1', '#6ee7b7': '#047857', '#ff6b6b': '#d32f2f', '#8fa3bd': '#475569', '#ffc46b': '#a16207', '#62e4d3': '#0f766e',
            '#ff8a80': '#c62828', '#8fb8ff': '#1e50a2', '#7a8ba6': '#8493a6', '#33415c': '#dbe3ee', '#ffe27a': '#fbbf24', '#e0b341': '#a16207', '#7dd3fc': '#0369a1', '#86efac': '#15803d',
            '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#9aa8b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'standing': {
        'src': 'shell/src/standing.html',
        'out': 'preview/standing.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Νέο εργαστήριο (27/12/2026), στο πρότυπο του ΗλεκτρικόLab: Στάσιμο κύμα (Τεύχος Β, κεφ. 7).
        'css': ['teacher-board.css', 'ext-standing.css'],
        'js': ['meta-standing.js', 'ext-standing.js', 'teacher-board.js', 'math-standing.js', 'math-render.js'],
        'actions': 'actions-standing.json',
        'actions_format': 'global',
        # Ρόλοι χρώματος: y₁ μπλε, y₂ πορτοκαλί, στάσιμο πετρόλ, δεσμοί κόκκινο, κοιλίες μωβ, σημείο Κ (Σ) μπλε, Λ ροζ,
        # K πράσινη, U ώχρα, στιγμιότυπα γκρι, περιοχή όπου υπάρχει το στάσιμο ανοιχτό πετρόλ.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#ffd477': '#1d5fd1', '#ffa24d': '#e65100', '#62e4d3': '#0f766e', '#ff6b6b': '#d32f2f',
            '#c4b5fd': '#7e22ce', '#6fa8ff': '#1e6fd9', '#ff9ecf': '#be185d', '#6ee7b7': '#047857', '#ffc46b': '#a16207', '#94a3b8': '#64748b',
            '#13304a': '#e3f3f0', '#2b405b': '#e8edf4', '#a8bad1': '#334155', '#233c55': '#e1e7ef', '#45607e': '#9aa8b8', '#f3f7ff': '#18263a',
        },
        'patches': [],
    },
    'traveling': {
        'src': 'shell/src/traveling.html',
        'out': 'preview/traveling.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Μεταφορά του WaveLab 01 στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # νέο κέλυφος, Teacher Mode με κάρτα παραμέτρων, δράσεις «Πρόβλεψε» σε αυτοτελή μορφή.
        # Η πηγή είναι το εγκεκριμένο WaveLab 01 v5 με </head><body> (το αρχικό αρχείο δεν τα είχε).
        'css': ['ext-traveling.css'],
        'js': ['meta-traveling.js', 'ext-traveling.js', 'math-traveling.js', 'math-render.js'],
        'actions': 'actions-traveling.json',
        'actions_format': 'global',
        # Λευκή παλέτα: ίδια με τη δική του λευκή εκδοχή (Teacher/PNG) και με το WaveLab 02.
        'palette': {
            '#0a1323': '#ffffff', '#62e4d3': '#00796b', '#ffd477': '#a36100', '#ff9cae': '#b42348',
            '#a8bad1': '#334155', '#d9e4f5': '#68788d', '#91a4bd': '#53647b', '#283950': '#d0d8e2',
        },
        # Κουμπί γραφίδας (§15.0): το πλαϊνό κουμπί δίνει γόμα.
        'patches': [
            ("teacherSvg.onpointerdown=e=>{if(teacherPointer!==null||e.button>0)return;",
             "teacherSvg.onpointerdown=e=>{if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
    'photoelectric': {
        'src': 'shell/src/photoelectric.html',
        'out': 'preview/photoelectric.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Μεταφορά του QuantumLab 01 στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # νέο κέλυφος, Teacher Mode με τον κοινό πίνακα (το εργαστήριο δεν είχε), κάρτα παραμέτρων,
        # 13 δράσεις «Πρόβλεψε» σε αυτοτελή μορφή, ανάλυση εξάσκησης ανά ενότητα.
        'css': ['teacher-board.css', 'ext-photoelectric.css'],
        'js': ['meta-photoelectric.js', 'ext-photoelectric.js', 'teacher-board.js', 'math-photoelectric.js', 'math-render.js'],
        'actions': 'actions-photoelectric.json',
        'actions_format': 'global',
        'palette': {
            '#0a1323': '#ffffff', '#142238': '#f3f6fa', '#7893ae': '#8796a9', '#344d6d': '#c9d6e6',
            '#a8bad1': '#334155', '#d8e7f3': '#1e293b', '#b9cce0': '#334155', '#98b0c7': '#475569',
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#b8a6ff': '#6d28d9', '#a98cff': '#6d28d9',
            '#d9e6f5': '#334155', '#344a65': '#d0d8e2', '#b4c5d9': '#475569', '#f18d68': '#c2410c',
            '#536075': '#94a3b8', '#0b2430': '#e6f4f1',
        },
        'patches': [
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ("'Έναρξη κίνησης'", "'▶ Έναρξη'", 2),
            ("'Παύση κίνησης'", "'❚❚ Παύση'"),
            ('>Παύση κίνησης</button>', '>❚❚ Παύση</button>'),
        ],
    },
    'biot-savart': {
        'src': 'shell/src/biot-savart.html',
        'out': 'preview/biot-savart.html',
        'subject': 'Φυσική Γ΄ Λυκείου',
        # Μεταφορά του ElectroMagLab 01 στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # νέο κέλυφος, Teacher Mode με διατάξεις στην εργαλειοθήκη και κάρτα παραμέτρων,
        # 14 δράσεις «Πρόβλεψε» σε αυτοτελή μορφή, ανάλυση εξάσκησης ανά ενότητα.
        'css': ['ext-biot-savart.css'],
        'js': ['meta-biot-savart.js', 'ext-biot-savart.js', 'math-biot-savart.js', 'math-render.js'],
        'actions': 'actions-biot-savart.json',
        'actions_format': 'global',
        # Λευκή παλέτα: η δική του λευκή εκδοχή (Teacher/PNG) συν τα υπόλοιπα χρώματα της σκηνής.
        'palette': {
            '#0b1628': '#ffffff', '#142238': '#ffffff', '#283950': '#dce4ec', '#344a65': '#91a0b2', '#667c96': '#64748b',
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#a8bad1': '#334155', '#d9e6f5': '#334155',
            '#b8a6ff': '#6747b7', '#e9b65d': '#b45309', '#ff9cae': '#b42348', '#233c55': '#e1e7ef',
            '#a8b7c8': '#475569', '#54758f': '#7a8ba0', '#627b95': '#64748b', '#ffffff': '#111111',
        },
        'patches': [
            ("if(teacherPointer!==null||e.button>0)return;", "if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
    'dynamics': {
        'src': 'shell/src/dynamics.html',
        'out': 'preview/dynamics.html',
        'subject': 'Φυσική Α΄ Λυκείου',
        # Μεταφορά του DynamicsLab v15 στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # νέο κέλυφος, Teacher Mode με πειράματα/ειδικά κουμπιά στην εργαλειοθήκη και κάρτα παραμέτρων,
        # 73 δράσεις «Πρόβλεψε» σε αυτοτελή μορφή, ενιαία εξάσκηση 148 ερωτήσεων με ανάλυση ανά ενότητα.
        # Πηγή: το εγκεκριμένο v15 με <head>/<body> (το αρχικό αρχείο δεν τα είχε).
        'css': ['ext-dynamics.css'],
        'js': ['meta-dynamics.js', 'ext-dynamics.js', 'math-dynamics.js', 'math-render.js'],
        'actions': 'actions-dynamics.json',
        'actions_format': 'global',
        # Λευκή παλέτα: ίδια με τη δική του λευκή εκδοχή (Teacher/PNG) και με τα WaveLab.
        'palette': {
            '#0a1323': '#ffffff', '#62e4d3': '#00796b', '#ffd477': '#a36100', '#ff9cae': '#b42348',
            '#a8bad1': '#334155', '#d9e4f5': '#68788d', '#91a4bd': '#53647b', '#283950': '#d0d8e2',
            # σώματα, δυναμόμετρα, στηρίγματα: ανοιχτά, ώστε το σκούρο κείμενο να διαβάζεται
            '#42617e': '#c9d6e6', '#253d56': '#9fb2c8', '#314c68': '#dbe4ef', '#203c55': '#e2e8f0', '#2b405b': '#cfd8e3',
            '#71859d': '#64748b', '#263648': '#94a3b8', '#38516d': '#b8c6d8', '#243853': '#d5dfeb', '#182332': '#e8edf4',
            '#0c1729': '#eef2f7', '#071420': '#cbd5e1',
            '#20364c': '#e3eaf3', '#47617b': '#c3cfdc',             # θάλαμος ανελκυστήρα, ζυγαριά
        },
        # Κουμπί γραφίδας (§15.0): το πλαϊνό κουμπί δίνει γόμα.
        'patches': [
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ("btn('Έναρξη',()=>runNewton());btn('Παύση',", "btn('▶ Έναρξη',()=>runNewton());btn('❚❚ Παύση',"),
            ("b('Παύση',", "b('❚❚ Παύση',", 4),
            # newtonFrame = 0 όταν η κίνηση τελειώσει, ώστε το κουμπί του Teacher Mode να ξέρει αν τρέχει (27/12/2026).
            ("if(v.t<limit)newtonFrame=requestAnimationFrame(frame)}", "newtonFrame=v.t<limit?requestAnimationFrame(frame):0}"),
            ("if(v.t<T)newtonFrame=requestAnimationFrame(frame)}", "newtonFrame=v.t<T?requestAnimationFrame(frame):0}"),
            ("if(v.t6<T)newtonFrame=requestAnimationFrame(frame)}", "newtonFrame=v.t6<T?requestAnimationFrame(frame):0}"),
            ("teacherSvg.onpointerdown=e=>{if(teacherPointer!==null||e.button>0)return;",
             "teacherSvg.onpointerdown=e=>{if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
    'momentum': {
        'src': 'shell/src/momentum.html',
        'out': 'preview/momentum.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # MechanicsLab «Ορμή – Δύναμη και μεταβολή της ορμής» στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # κοινός προσαρμογέας ext-mechanics.js, δράσεις «Πρόβλεψε» σε αυτοτελή μορφή (SL_ACTIONS).
        # Πηγή: το εγκεκριμένο physics/grade-b/mechanics/momentum.html.
        'css': ['ext-mechanics.css'],
        'js': ['meta-momentum.js', 'ext-mechanics.js', 'math-momentum.js', 'math-render.js'],
        'actions': 'actions-momentum.json',
        'actions_format': 'global',
        # Λευκή παλέτα: η ίδια με τη λευκή εκδοχή του εργαστηρίου (teacherThemePlot).
        'palette': {
            '#142238': '#ffffff', '#0a1323': '#ffffff', '#283950': '#dce4ec', '#344a65': '#91a0b2', '#667c96': '#64748b',
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#a8bad1': '#334155', '#89b9ff': '#24599d', '#ff9cae': '#b42348',
            '#45607e': '#64748b', '#2b405b': '#b4c1ce', '#21324a': '#e3e9f1', '#243853': '#d5dfeb', '#182332': '#e8edf4',
        },
        # Κουμπί γραφίδας (§15.0): το πλαϊνό κουμπί δίνει γόμα.
        'patches': [
            # Ετικέτες διανυσμάτων: το ext-mechanics.js τις βάζει σε ελεύθερη θέση δίπλα στο βέλος (27/12/2026).
            ("$('scene').innerHTML=z;", "$('scene').innerHTML=z;if(window.SL_placeLabels)SL_placeLabels($('scene'));"),
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ('class="primary">▶ Εκτέλεση</button>', 'class="primary">▶ Έναρξη</button>'),
            ("'⏸ Παύση'", "'❚❚ Παύση'"),
            ("'▶ Εκτέλεση'", "phase>0?'▶ Συνέχεια':'▶ Έναρξη'"),
            ("if(teacherPointer!==null||e.button>0)return;", "if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
    'collisions': {
        'src': 'shell/src/collisions.html',
        'out': 'preview/collisions.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # MechanicsLab «ΑΔΟ και κρούσεις» στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # κοινός προσαρμογέας ext-mechanics.js, δράσεις «Πρόβλεψε» σε αυτοτελή μορφή (SL_ACTIONS).
        # Πηγή: το εγκεκριμένο physics/grade-b/mechanics/collisions.html.
        'css': ['ext-mechanics.css'],
        'js': ['meta-collisions.js', 'ext-mechanics.js', 'math-collisions.js', 'math-render.js'],
        'actions': 'actions-collisions.json',
        'actions_format': 'global',
        # Λευκή παλέτα: η ίδια με τη λευκή εκδοχή του εργαστηρίου (teacherThemePlot).
        'palette': {
            '#142238': '#ffffff', '#0a1323': '#ffffff', '#283950': '#dce4ec', '#344a65': '#91a0b2', '#667c96': '#64748b',
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#a8bad1': '#334155', '#89b9ff': '#24599d', '#ff9cae': '#b42348',
            '#45607e': '#64748b', '#2b405b': '#b4c1ce', '#21324a': '#e3e9f1', '#243853': '#d5dfeb', '#182332': '#e8edf4',
        },
        # Κουμπί γραφίδας (§15.0): το πλαϊνό κουμπί δίνει γόμα.
        'patches': [
            # Συμβολισμός ορμών (27/12/2026, οδηγία διδάσκοντα): πριν χωρίς τόνο (p₁, p₂, P), μετά με τόνο (p₁′, p₂′, P′)·
            # όσο διαρκεί η διάτρηση ή η εκτόνωση του ελατηρίου p₁(t), p₂(t).
            ('function carts(p1,p2,x1,x2,joined=false){', "function carts(p1,p2,x1,x2,joined=false,tn=''){"),
            ("arrow(x1,140,p1*sc,0,C,'p₁','reveal')+arrow(x2,105,p2*sc,0,G,'p₂','reveal')", "arrow(x1,140,p1*sc,0,C,'p₁'+tn,'reveal')+arrow(x2,105,p2*sc,0,G,'p₂'+tn,'reveal')"),
            ('else img=carts(p1,p2,x1,x2);', 'else img=carts(p1,p2,x1,x2,false,tn);'),
            ('let p1=a*(after?w:u),p2=b*(after?z:v);', "let p1=a*(after?w:u),p2=b*(after?z:v),tn=after?'′':'';"),
            (" img+=label(300,265,'Ολική ορμή P = '+fmt(p1+p2)+' kg·m/s',B,17,'middle','reveal')+arrow(300,295,(p1+p2)*scaleP,0,B,'P','reveal');", " img+=label(300,265,'Ολική ορμή P'+tn+' = '+fmt(p1+p2)+' kg·m/s',B,17,'middle','reveal')+arrow(300,295,(p1+p2)*scaleP,0,B,'P'+tn,'reveal');", 2),
            ("else{metric('Τρέχουσα p₁',p1,'kg·m/s');metric('Τρέχουσα p₂',p2,'kg·m/s');}metric('Τρέχουσα P',p1+p2,'kg·m/s');", "else{metric('Τρέχουσα p₁'+tn,p1,'kg·m/s');metric('Τρέχουσα p₂'+tn,p2,'kg·m/s');}metric('Τρέχουσα P'+tn,p1+p2,'kg·m/s');"),
            ("metric('P μετά',", "metric('P′ μετά',", 2),
            ('p1=a*(u+A1*h),p2=b*A2*h;', "p1=a*(u+A1*h),p2=b*A2*h,tn=before?'':after?'′':'(t)';"),
            ("arrow(x1,120,p1*scaleP,0,C,'p₁','reveal')+arrow(x2,75,p2*scaleP,0,G,'p₂','reveal')", "arrow(x1,120,p1*scaleP,0,C,'p₁'+tn,'reveal')+arrow(x2,75,p2*scaleP,0,G,'p₂'+tn,'reveal')"),
            ("metric('Τρέχουσα p₁',p1,'kg·m/s');metric('Τρέχουσα p₂',p2,'kg·m/s');metric('Τρέχουσα P',p1+p2,'kg·m/s');", "metric('Τρέχουσα p₁'+tn,p1,'kg·m/s');metric('Τρέχουσα p₂'+tn,p2,'kg·m/s');metric('Τρέχουσα P'+tn,p1+p2,'kg·m/s');"),
            ("'m₁υ₁ = m₁υ₁′ + m₂V'", "'m₁υ₁ = m₁υ₁′ + m₂υ₂′'", 2),
            ("'Απαιτείται υ₁′ > V και υ₁′ < υ₁'", "'Απαιτείται υ₁′ > υ₂′ και υ₁′ < υ₁'", 2),
            ('const p1=-impulse,p2=impulse,', "const tn=before?'':free?'′':'(t)', p1=-impulse,p2=impulse,"),
            ("arrow(x1,95,p1*scaleP,0,C,'p₁','reveal')+arrow(x2,95,p2*scaleP,0,G,'p₂','reveal')", "arrow(x1,95,p1*scaleP,0,C,'p₁'+tn,'reveal')+arrow(x2,95,p2*scaleP,0,G,'p₂'+tn,'reveal')"),
            ("'Ολική ορμή P = 0 kg·m/s'", "'Ολική ορμή P'+tn+' = 0 kg·m/s'"),
            ("metric('p₁',p1,'kg·m/s');metric('p₂',p2,'kg·m/s');metric('Pολ',0,'kg·m/s');metric('υ₁',p1/a,'m/s');metric('υ₂',p2/b,'m/s');", "metric('p₁'+tn,p1,'kg·m/s');metric('p₂'+tn,p2,'kg·m/s');metric('P'+tn,0,'kg·m/s');metric('υ₁'+tn,p1/a,'m/s');metric('υ₂'+tn,p2/b,'m/s');"),
            ("formula='p₁ = −p₂';", "formula='p₁′ = −p₂′';"),
            ("joined?'P':'p₂′'", "joined?'P′':'p₂′'"),
            ("c:C,name:'p₁'}", "c:C,name:'p₁ → p₁′'}", 4),
            ("c:G,name:'p₂'}", "c:G,name:'p₂ → p₂′'}", 4),
            # Ετικέτες διανυσμάτων σε ελεύθερη θέση, όπως στην Ορμή (27/12/2026).
            ("$('scene').innerHTML=img;", "$('scene').innerHTML=img;if(window.SL_placeLabels)SL_placeLabels($('scene'));"),
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ('class="primary">▶ Εκτέλεση</button>', 'class="primary">▶ Έναρξη</button>'),
            ("'⏸ Παύση'", "'❚❚ Παύση'"),
            ("'▶ Εκτέλεση'", "phase>0?'▶ Συνέχεια':'▶ Έναρξη'"),
            ("if(teacherPointer!==null||e.button>0)return;", "if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
    'explosions': {
        'src': 'shell/src/explosions.html',
        'out': 'preview/explosions.html',
        'subject': 'Φυσική Β΄ Λυκείου',
        # MechanicsLab «Εκρήξεις – Ανάκρουση – Εκτίναξη» στο κοινό κέλυφος (23/12/2026): ίδιο περιεχόμενο και υπολογισμοί,
        # κοινός προσαρμογέας ext-mechanics.js, δράσεις «Πρόβλεψε» σε αυτοτελή μορφή (SL_ACTIONS).
        # Πηγή: το εγκεκριμένο physics/grade-b/mechanics/explosions.html.
        'css': ['ext-mechanics.css'],
        'js': ['meta-explosions.js', 'ext-mechanics.js', 'math-explosions.js', 'math-render.js'],
        'actions': 'actions-explosions.json',
        'actions_format': 'global',
        # Λευκή παλέτα: η ίδια με τη λευκή εκδοχή του εργαστηρίου (teacherThemePlot).
        'palette': {
            '#142238': '#ffffff', '#0a1323': '#ffffff', '#283950': '#dce4ec', '#344a65': '#91a0b2', '#667c96': '#64748b',
            '#62e4d3': '#00796b', '#ffd477': '#a36100', '#a8bad1': '#334155', '#89b9ff': '#24599d', '#ff9cae': '#b42348',
            '#45607e': '#64748b', '#2b405b': '#b4c1ce', '#21324a': '#e3e9f1', '#243853': '#d5dfeb', '#182332': '#e8edf4',
        },
        # Κουμπί γραφίδας (§15.0): το πλαϊνό κουμπί δίνει γόμα.
        'patches': [
            # Ενιαία ονόματα κουμπιού κίνησης σε όλα τα εργαστήρια (27/12/2026): ▶ Έναρξη / ❚❚ Παύση / ▶ Συνέχεια / ↻ Επανάληψη.
            ('class="primary">▶ Εκτέλεση</button>', 'class="primary">▶ Έναρξη</button>'),
            ("'⏸ Παύση'", "'❚❚ Παύση'"),
            ("'▶ Εκτέλεση'", "phase>0?'▶ Συνέχεια':'▶ Έναρξη'"),
            ("'▶ Συνέχιση πτήσης'", "'▶ Συνέχεια πτήσης'"),
            ("«Συνέχιση πτήσης»", "«Συνέχεια πτήσης»"),
            ("'▶ Συνέχιση'", "'▶ Συνέχεια'"),
            # Το «πριν» διαρκεί 0,5 s σε κάθε ταχύτητα προβολής (πριν: 2,4 s στο 0,25×), ώστε να φαίνεται ότι ξεκίνησε.
            # Εξαιρείται η «Έκρηξη σε κίνηση», όπου το σώμα ήδη κινείται πριν από την έκρηξη.
            ("phase+18*playbackRate*dt/.6", "phase+18*dt*(mode==='moving'?playbackRate/.6:2)"),
            ("if(teacherPointer!==null||e.button>0)return;", "if(teacherPointer!==null||!(e.button===0||(window.slPenButton&&window.slPenButton(e))))return;"),
        ],
    },
}


def rewrite_actions(html, texts, settings, drop=()):
    start = html.index('const eduActions=') + len('const eduActions=')
    end = html.index(', eduCards=', start)
    acts = json.loads(html[start:end])
    if len(acts) != len(texts):
        sys.exit(f'Δράσεις: {len(acts)} στο εργαστήριο, {len(texts)} στο αρχείο κειμένων')
    for i, (a, t) in enumerate(zip(acts, texts), 1):
        a[3], a[4], a[5] = t['title'], t['prompt'], t['answer']
        if i in settings:
            a[1], a[2] = settings[i]
    acts = [a for a in acts if a[0] not in drop]
    return html[:start] + json.dumps(acts, ensure_ascii=False) + html[end:]


def rewrite_activities(html, texts, drop=()):
    """LorentzLab κ.ά.: const activities=[[τίτλος, ερώτηση, διάταξη, αρχικές, τελικές, κλειδί, ερμηνεία, γράφημα], …]"""
    start = html.index('const activities=') + len('const activities=')
    acts, end = json.JSONDecoder().raw_decode(html, start)
    acts = [a for a in acts if a[2] not in drop]
    if len(acts) != len(texts):
        sys.exit(f'Δράσεις: {len(acts)} στο εργαστήριο, {len(texts)} στο αρχείο κειμένων')
    for a, t in zip(acts, texts):
        a[0], a[1], a[6] = t['title'], t['prompt'], t['answer']
    return html[:start] + json.dumps(acts, ensure_ascii=False) + html[end:]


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
    for old, new, *n in lab['patches']:
        want = n[0] if n else 1
        if html.count(old) != want:
            sys.exit(f'Η διόρθωση δεν εφαρμόζεται (βρέθηκε {html.count(old)} φορές, αναμένονταν {want}): {old[:70]}…')
        html = html.replace(old, new)

    if lab.get('actions_format') == 'activities':
        html = rewrite_activities(html, json.loads((SHELL / lab['actions']).read_text(encoding='utf-8')), lab.get('drop_action_modes', []))
    elif lab.get('actions') and lab.get('actions_format') != 'global':
        html = rewrite_actions(html, json.loads((SHELL / lab['actions']).read_text(encoding='utf-8')), lab.get('action_settings', {}), lab.get('drop_action_modes', []))

    css = '\n'.join((SHELL / f).read_text(encoding='utf-8') for f in ['shell.css', *lab['css']])
    logo = 'data:image/png;base64,' + base64.b64encode((SHELL / 'assets/logo-neo-epikentro.png').read_bytes()).decode()
    # επιστροφή στο δωμάτιο της τάξης (§15.23): index.html#a, #b, #c
    room = next((r for c, r in (('Α΄', 'a'), ('Β΄', 'b'), ('Γ΄', 'c')) if c + ' Λυκείου' in lab['subject']), '')
    if room and '#' not in home:
        home += '#' + room
    config = {'logo': logo, 'home': home, 'subject': lab['subject'], 'theme': 'light', 'palette': lab['palette']}
    scripts = ['window.SL_CONFIG=' + json.dumps(config, ensure_ascii=False) + ';']
    if lab.get('actions_format') == 'global':
        scripts.append('window.SL_ACTIONS=' + json.dumps(json.loads((SHELL / lab['actions']).read_text(encoding='utf-8')), ensure_ascii=False) + ';')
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
