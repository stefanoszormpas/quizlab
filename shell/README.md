# STEM LAB — κοινό κέλυφος νεο επικεντρο (§15 προδιαγραφών)

Το εγκεκριμένο HTML κάθε εργαστηρίου μένει όπως είναι· το `build.py` προσθέτει το κοινό κέλυφος
και τις μικρές επεκτάσεις του εργαστηρίου και γράφει ένα αυτοτελές HTML.

| Αρχείο | Ρόλος |
|---|---|
| `shell.css`, `shell.js` | Κοινά για όλα τα εργαστήρια: λευκό/σκούρο θέμα, μπάρα κορυφής, κάτω καρτέλες στο κινητό, Teacher Mode σε όλη την οθόνη, Wacom Safe, αποτελέσματα εξάσκησης /20 |
| `ext-<lab>.css/js` | Προσαρμογέας εργαστηρίου (`window.SL_LAB`): εργαλειοθήκη Teacher, κάρτα παραμέτρων, σταθερή σκηνή στο κινητό, σύνδεση με την εξάσκηση |
| `meta-<lab>.js` | Ενότητες βιβλίου και Α/Β/Γ ανά ερώτηση (`window.SL_QUIZ_META`) — ελέγχονται από τον καθηγητή |
| `build.py` | Συναρμολόγηση. Ορισμός εργαστηρίων στο `LABS` (πηγή, έξοδος, παλέτα, επιτρεπτές διορθώσεις) |

```
python3 shell/build.py interference                       # → preview/interference.html
python3 shell/build.py interference --out physics/grade-c/waves/interference.html --home ../../../index.html   # επίσημη έκδοση
python3 shell/build.py lorentz                            # → preview/lorentz.html (μετά την έγκριση: --out physics/grade-c/electromagnetism/lorentz.html)
python3 shell/build.py laplace                            # → preview/laplace.html (μετά την έγκριση: --out physics/grade-c/electromagnetism/laplace.html)
python3 shell/build.py massspec                           # → preview/mass-spectrometer.html (μετά την έγκριση: --out physics/grade-c/electromagnetism/mass-spectrometer.html)
python3 shell/build.py faraday                            # → preview/faraday.html (μετά την έγκριση: --out physics/grade-c/electromagnetism/faraday.html)
```

| `src/<lab>.html` | Το εγκεκριμένο αρχικό HTML του εργαστηρίου — πηγή για κάθε νέα παραγωγή |
| `actions-<lab>.json` | Κείμενα δράσεων «Πρόβλεψε» σε αυτοτελή μορφή (§3.1): τίτλος, σκηνικό + ερώτηση, ερμηνεία |

Εργαστήρια στη ροή: **WaveLab 02 Συμβολή** (δημοσιευμένο), **LorentzLab** (δημοσιευμένο), **LaplaceLab** (δημοσιευμένο), **MassSpecLab** (προεπισκόπηση, 14/12/2026), **FaradayLab** (νέο, προεπισκόπηση 14/12/2026 — §7.1–7.3, 4 διατάξεις, 19 δράσεις, 34 κάρτες, 44 ερωτήσεις), αρχικά **LorentzLab** (13/12/2026 — μεταφορά του πιλοτικού: Κατευθύνσεις Oxyz, Ελικοειδής κίνηση με σταθερούς άξονες, κάρτα παραμέτρων στο Teacher, εύρος ύλης χωρίς επιλογέα/φασματογράφο).

### Κοινός πίνακας Teacher Mode (`teacher-board.js` / `teacher-board.css`)
Για εργαστήρια χωρίς δικό τους πίνακα πλήρους οθόνης. Φτιάχνει τον ίδιο πίνακα με τα LorentzLab/LaplaceLab (ίδια id), οπότε το `shell.js` τον στήνει ίδια: ομάδες εργαλείων, συρτάρι, κάρτα αποτελεσμάτων, Wacom Safe, γόμα στο πλαϊνό κουμπί. Το εργαστήριο δηλώνει `window.SL_BOARD` (πηγή σκηνής, διαστάσεις viewBox, id αποτελεσμάτων/τύπου/απόκρυψης, επαναφορά, όνομα PNG) και φορτώνει το `teacher-board.js` μετά το ext του. Πρώτο εργαστήριο: MassSpecLab.

## Τύποι MathJax (§11) — δράσεις, flashcards, εξάσκηση

Στα κείμενα των δράσεων (`actions-<lab>.json`), των flashcards/ερωτήσεων (πηγή) και των αιτιολογήσεων (`meta-<lab>.js`) οι τύποι γράφονται σε LaTeX ανάμεσα σε `$…$`. Αποδίδονται **μία φορά, κατά το build**, σε SVG:

```bash
npm i mathjax-full@3                                            # μία φορά
node shell/tools/math-table.cjs faraday shell/src/faraday.html  # → shell/math-faraday.js
python3 shell/build.py faraday
```

Η σελίδα δεν φορτώνει MathJax: το `math-render.js` βάζει τα έτοιμα SVG στη θέση των `$…$`. Η σκηνή, οι ενδείξεις και η γραμμή τύπων κάτω από τη γραφική μένουν σε Unicode. Πρώτο εργαστήριο: FaradayLab.
