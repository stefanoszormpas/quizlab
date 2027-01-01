#!/usr/bin/env python3
"""STEM LAB — αρχική σελίδα με «δωμάτια» ανά τάξη (§15.23).

Παράγει το index.html: πρώτη οθόνη με τρεις πόρτες (Α΄, Β΄, Γ΄ Λυκείου) και ένα δωμάτιο ανά τάξη
(index.html#a, #b, #c), με τα εργαστήρια ανά μάθημα και κεφάλαιο, στη σειρά του βιβλίου.
Για νέο εργαστήριο: πρόσθεσε μία εγγραφή L(...) στο σωστό κεφάλαιο και ξανατρέξε.

  python3 shell/build_index.py                     # → index.html
  python3 shell/build_index.py --out x.html --base https://…/   # προεπισκόπηση με πλήρεις συνδέσμους
"""
import argparse, base64, html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def L(title, name, text, counts, href, key):
    """title, όνομα εργαστηρίου, περιγραφή, (δράσεις, κάρτες, ερωτήσεις), διαδρομή, κλειδί καλύτερης επίδοσης"""
    return dict(title=title, name=name, text=text, counts=counts, href=href, key=key)


def S(title):
    """«Έρχεται σύντομα»"""
    return dict(title=title, soon=True)


PC, PB, PA = 'physics/grade-c/', 'physics/grade-b/', 'physics/grade-a/'
ROOMS = [
    dict(id='a', letter='Α', name='Α΄ Λυκείου', subjects=[
        ('Φυσική', [
            ('Δυναμική', [
                L('Δυναμική σε μία διάσταση', 'DynamicsLab', 'Δύναμη, νόμος Hooke, νόμοι Newton, κατακόρυφη κίνηση και τριβή.', (73, None, 148), PA + 'mechanics/dynamics.html', 'DynamicsLab'),
                L('Δυναμική στο επίπεδο', 'ΕπίπεδοLab', 'Σύνθεση και ανάλυση δυνάμεων, ισορροπία, κεκλιμένο επίπεδο, τροχαλίες.', (29, 36, 64), PA + 'mechanics/plane-dynamics.html', 'EpipedoLab'),
            ]),
            ('Έργο και ενέργεια', [
                L('Έργο, ενέργεια και ισχύς', 'ΕνέργειαLab', 'Έργο δύναμης και βάρους, ΘΜΚΕ, διατήρηση μηχανικής ενέργειας, ισχύς.', (34, 40, 89), PA + 'mechanics/energy.html', 'EnergeiaLab'),
            ]),
        ]),
    ]),
    dict(id='b', letter='Β', name='Β΄ Λυκείου', subjects=[
        ('Φυσική', [
            ('Καμπυλόγραμμες κινήσεις', [
                L('Οριζόντια βολή', 'ΒολήLab', 'Ανεξαρτησία κινήσεων, χρόνος πτώσης, βεληνεκές, ταχύτητα και ενέργεια.', (24, 34, 64), PB + 'mechanics/horizontal-throw.html', 'VoliLab'),
                L('Ομαλή κυκλική κίνηση', 'ΚυκλικήLab', 'Περίοδος, γραμμική και γωνιακή ταχύτητα, κεντρομόλος επιτάχυνση, συναντήσεις.', (22, 32, 57), PB + 'mechanics/circular-motion.html', 'KyklikiLab'),
                L('Κεντρομόλος δύναμη', 'ΚεντρομόλοςLab', 'Τάση και τριβή ως κεντρομόλος, κατακόρυφος κύκλος, όριο και κόψιμο του νήματος.', (22, 32, 56), PB + 'mechanics/centripetal-force.html', 'KentromolosLab'),
            ]),
            ('Ορμή και κρούσεις', [
                L('Ορμή – Δύναμη και μεταβολή της ορμής', 'MechanicsLab', 'Διανύσματα ορμής, δύναμη και γραφικές παραστάσεις.', (22, 35, 42), PB + 'mechanics/momentum.html', 'MechanicsLab-Ορμή'),
                L('Αρχή διατήρησης της ορμής – Κρούσεις', 'MechanicsLab', 'Μονωμένα συστήματα, κρούσεις και κίνηση μετά την κρούση.', (14, 34, 36), PB + 'mechanics/collisions.html', 'MechanicsLab-ΑΔΟ και κρούσεις'),
                L('Εκρήξεις – Ανάκρουση – Εκτίναξη', 'MechanicsLab', 'Αποχωρισμός σωμάτων, ανάκρουση και βολές.', (20, 28, 30), PB + 'mechanics/explosions.html', 'MechanicsLab-Εκρήξεις και ανάκρουση'),
            ]),
            ('Πεδία', [
                L('Βαρυτικό πεδίο', 'ΒαρυτικόLab', 'Παγκόσμια έλξη, ένταση και δυναμικό, ταχύτητα διαφυγής, δορυφόροι.', (30, 40, 72), PB + 'gravity/gravitational-field.html', 'VarytikoLab'),
                L('Ηλεκτρικό πεδίο', 'ΗλεκτρικόLab', 'Νόμος του Coulomb, ένταση και δυναμικό, κινήσεις φορτίων, ομογενές πεδίο.', (30, 45, 79), PB + 'electricity/electric-field.html', 'IlektrikoLab'),
            ]),
        ]),
    ]),
    dict(id='c', letter='Γ', name='Γ΄ Λυκείου', subjects=[
        ('Φυσική', [
            ('Κρούσεις', [
                L('Κεντρική ελαστική κρούση', 'ΚρούσειςLab 01', 'Ταχύτητες, λόγος μαζών, ποσοστό ενέργειας, δύναμη, διαδοχικές κρούσεις, νήμα, ελατήριο, τεταρτοκύκλιο.', (33, 44, 124), PC + 'collisions/elastic.html', 'ElasticLab'),
                L('Ανελαστική και πλαστική κρούση, έκρηξη', 'ΚρούσειςLab 02', 'Κοινή ταχύτητα, θερμότητα, βλήμα μέσα στο ξύλο, πλατφόρμα, τριβή, ελατήριο, νήμα, έκρηξη.', (34, 45, 124), PC + 'collisions/inelastic.html', 'InelasticLab'),
                L('Πλάγια και έκκεντρη κρούση', 'ΚρούσειςLab 03', 'Ορμή σε άξονες, σημείο επαφής, τρίγωνο ορμών, τοίχος και δάπεδο, κεκλιμένο, ράβδος, έκρηξη σε τρία.', (32, 42, 116), PC + 'collisions/oblique.html', 'ObliqueLab'),
            ]),
            ('Στερεό', [
                L('Μη ομαλή κυκλική κίνηση', 'ΣτερεόLab 01', 'Γωνιακή ταχύτητα και επιτάχυνση, στροφές, διάγραμμα που σύρεται, σημεία δίσκου και ράβδου, νήμα, ιμάντας, γρανάζια, ρολόι.', (30, 38, 102), PC + 'rigid-body/rotation.html', 'RotationLab'),
                L('Κύλιση χωρίς ολίσθηση', 'ΣτερεόLab 02', 'Ταχύτητα και επιτάχυνση σημείων του τροχού, στροφές, σύνθετη κίνηση με ολίσθηση, καρούλι, κιβώτιο σε κυλίνδρους, καμπύλη τροχιά.', (30, 38, 114), PC + 'rigid-body/rolling.html', 'RollingLab'),
                L('Τροχαλίες και γιο-γιο', 'ΣτερεόLab 03', 'Νήμα σε τροχό που κυλίεται, διπλή τροχαλία, γιο-γιο με ακίνητο ή κινούμενο άκρο, ράγα, νήμα υπό γωνία, δύο στερεά με κοινό νήμα.', (27, 30, 75), PC + 'rigid-body/pulleys.html', 'PulleysLab'),
                L('Ροπή και ισορροπία ράβδου', 'ΣτερεόLab 04', 'Ροπή δύναμης και βραχίονας, ζεύγος, συνθήκες ισορροπίας, ράβδος σε στηρίγματα και νήματα, άρθρωση με πλάγιο σχοινί, τροχαλίες.', (29, 36, 106), PC + 'rigid-body/torque.html', 'TorqueLab'),
                L('Σκάλα, κύλινδροι και μεταβλητή ροπή', 'ΣτερεόLab 05', 'Σκάλα και στατική τριβή, κύλινδρος με νήμα, σκαλοπάτι, συστήματα σωμάτων, φορτίο που κινείται, θραύση νήματος, ανατροπή.', (31, 35, 99), PC + 'rigid-body/variable-torque.html', 'VarTorqueLab'),
                L('Στροφορμή υλικού σημείου', 'ΣτερεόLab 06', 'Στροφορμή και ροπή, στροφή του άξονα, διατήρηση της στροφορμής, σφαίρες σε ράβδο, πλανήτες, πλαστική κρούση σε κυκλική τροχιά.', (30, 34, 99), PC + 'rigid-body/angular-momentum.html', 'AngMomLab'),
            ]),
            ('Ταλαντώσεις', [
                L('Απλή αρμονική ταλάντωση', 'ΤαλάντωσηLab 01', 'Απομάκρυνση, ταχύτητα, επιτάχυνση, περιστρεφόμενο διάνυσμα, δύναμη επαναφοράς, ενέργειες.', (30, 44, 114), PC + 'oscillations/shm.html', 'ShmLab'),
                L('Ταλαντωτής μάζα–ελατήριο', 'ΤαλάντωσηLab 02', 'Οριζόντιος, κατακόρυφος και πλάγιος ταλαντωτής, αλλαγή μάζας, χάσιμο επαφής, νήμα, τριβή.', (31, 42, 109), PC + 'oscillations/spring.html', 'SpringLab'),
                L('Κρούσεις με ταλαντωτή', 'ΤαλάντωσηLab 03', 'Πλαστική και ελαστική κρούση, βλήμα που διαπερνά, νέα θέση ισορροπίας, δύο ελατήρια, διάσπαση.', (26, 42, 105), PC + 'oscillations/collisions.html', 'OscCollLab'),
                L('Φθίνουσες και εξαναγκασμένες ταλαντώσεις', 'ΤαλάντωσηLab 04', 'Απόσβεση, πλάτος και ενέργεια ανά περίοδο, διεγέρτης, συντονισμός, καμπύλη συντονισμού, αμορτισέρ.', (27, 42, 106), PC + 'oscillations/damped-forced.html', 'OsDampLab'),
            ]),
            ('Κύματα', [
                L('Οδεύοντα αρμονικά κύματα', 'WaveLab 01', 'Εγκάρσια και διαμήκη κύματα, μέτωπο, φάση, γραφικές παραστάσεις.', (18, 35, 35), PC + 'waves/traveling.html', 'WaveLab01-traveling'),
                L('Συμβολή κυμάτων', 'WaveLab 02', 'Δύο σύγχρονες πηγές, ενισχυτική και ακυρωτική συμβολή, υπερβολές.', (11, 36, 36), PC + 'waves/interference.html', 'WaveLab02-interference'),
                L('Στάσιμο κύμα', 'WaveLab 03', 'Σχηματισμός, δεσμοί και κοιλίες, φάση, ενέργεια, χορδές ορισμένου μήκους.', (24, 34, 63), PC + 'waves/standing.html', 'WaveLab03'),
                L('Ηλεκτρομαγνητικά κύματα', 'WaveLab 04', 'Πώς δημιουργούνται, τα πεδία E και B, το φάσμα με μνημονικό κανόνα, ραντάρ.', (29, 34, 92), PC + 'waves/electromagnetic.html', 'EMWavesLab'),
            ]),
            ('Ηλεκτρομαγνητισμός', [
                L('Ο νόμος Biot–Savart', 'ElectroMagLab', 'Στοιχειώδες τμήμα αγωγού, κυκλικό τόξο και επαλληλία μαγνητικών πεδίων.', (14, 35, 42), PC + 'electromagnetism/biot-savart.html', 'ElectroMagLab01-biot-savart'),
                L('Ο νόμος του Ampère', 'AmpereLab', 'Σωληνοειδές, σωληνοειδές σε κύκλωμα, αμπεριανός βρόχος, κυλινδρικός αγωγός.', (19, 31, 44), PC + 'electromagnetism/ampere.html', 'AmpereLab'),
                L('Δύναμη Lorentz', 'LorentzLab', 'Κυκλική και ελικοειδής κίνηση, είσοδος σε πεδίο περιορισμένου εύρους.', (17, 36, 42), PC + 'electromagnetism/lorentz.html', 'LorentzLab'),
                L('Φασματογράφος μάζας', 'MassSpecLab', 'Επιλογέας ταχυτήτων, επιτάχυνση σωματιδίων και διαχωρισμός ισοτόπων.', (17, 23, 23), PC + 'electromagnetism/mass-spectrometer.html', 'MassSpecLab'),
                L('Δύναμη Laplace', 'LaplaceLab', 'Ρευματοφόροι αγωγοί, παράλληλοι αγωγοί, πλαίσια και ισορροπία.', (27, 28, 28), PC + 'electromagnetism/laplace.html', 'LaplaceLab'),
                L('Ηλεκτρομαγνητική επαγωγή', 'FaradayLab', 'Μαγνητική ροή, νόμος Faraday, κανόνας Lenz, μαγνήτης και πηνίο.', (19, 34, 44), PC + 'electromagnetism/faraday.html', 'FaradayLab'),
                L('Επαγωγή σε κινούμενους αγωγούς', 'FaradayLab 02', 'Ράγες, οριακή ταχύτητα, κινούμενο πλαίσιο, στρεφόμενος αγωγός, δίσκος Faraday.', (32, 40, 87), PC + 'electromagnetism/moving-conductors.html', 'FaradayLab02'),
                L('Αυτεπαγωγή', 'FaradayLab 03', 'Συντελεστής L, κλείσιμο και άνοιγμα κυκλώματος, ενέργεια πηνίου, παράλληλοι κλάδοι, πηνίο σε ράγες.', (26, 36, 88), PC + 'electromagnetism/self-induction.html', 'FaradayLab03'),
                L('Εναλλασσόμενη τάση και ρεύμα', 'ΕναλλασσόμενοLab', 'Στρεφόμενο πλαίσιο, φάση και χρονικές στιγμές, ενεργές τιμές, ισχύς και θερμότητα, λαμπτήρες και συσκευές.', (29, 34, 104), PC + 'electromagnetism/alternating.html', 'AlternatingLab'),
            ]),
            ('Κβαντική φυσική', [
                L('Μέλαν σώμα', 'QuantumLab 03', 'Καμπύλη I(λ), νόμος του Wien, ολική ένταση, κλασική πρόβλεψη και κβάντα του Planck.', (23, 36, 78), PC + 'quantum/blackbody.html', 'BlackbodyLab'),
                L('Φωτοηλεκτρικό φαινόμενο', 'QuantumLab 01', 'Εικονικό φωτοκύτταρο, τάση αποκοπής και γραφικές παραστάσεις.', (13, 33, 39), PC + 'quantum/photoelectric.html', 'QuantumLab01-photoelectric'),
                L('Φαινόμενο Compton', 'QuantumLab 02', 'Σκέδαση φωτονίου από ηλεκτρόνιο, μήκος κύματος, ενέργειες, ορμές.', (22, 34, 72), PC + 'quantum/compton.html', 'ComptonLab'),
                L('Κύματα ύλης', 'QuantumLab 04', 'Μήκος κύματος de Broglie, δύο σχισμές, αρχή αβεβαιότητας, κυματοσυνάρτηση και πιθανότητα.', (28, 42, 99), PC + 'quantum/matter-waves.html', 'MatterWavesLab'),
            ]),
        ]),
        ('Μαθηματικά', [
            ('Διαφορικός λογισμός', [
                L('Η έννοια της παραγώγου', 'ΠαράγωγοςLab', 'Τέμνουσα και εφαπτομένη, πλευρικοί λόγοι, γραφική της f′.', (16, 28, 69), 'math/grade-c/calculus/derivative.html', 'ParagogosLab'),
                S('Ρυθμός μεταβολής'),
            ]),
        ]),
    ]),
]

CSS = '''
:root{--navy:#062a5e;--orange:#ff7a00;--otext:#b85400;--ink:#1b2433;--mut:#566277;--line:#d8dfeb;--bg:#eef2f8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}
.bar{position:sticky;top:0;z-index:5;background:#fff;border-bottom:3px solid var(--orange);box-shadow:0 2px 10px rgba(6,42,94,.08)}
.bar>div{max-width:1140px;margin:0 auto;padding:6px 24px;min-height:62px;display:flex;align-items:center;justify-content:space-between;gap:14px}
.bar a{color:var(--navy);font-weight:750;text-decoration:none;font-size:17px}.bar img{height:46px;display:block}
main{max-width:1140px;margin:0 auto;padding:34px 24px 56px}
h1,h2,h3{color:var(--navy);line-height:1.2;text-wrap:balance}h1{font-size:clamp(28px,4.4vw,42px);margin:0 0 8px;letter-spacing:-.4px}
.lead{color:var(--mut);font-size:18px;margin:0 0 26px;max-width:62ch}
a:focus-visible,button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}
.hidden{display:none!important}
/* πρόταση για την τελευταία τάξη */
.last{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 22px;padding:12px 16px;background:#fff;border:1px solid var(--line);border-radius:12px}
.last a{background:var(--orange);color:#1c0e00;font-weight:750;text-decoration:none;border-radius:10px;padding:10px 16px}
.last button{border:0;background:none;color:var(--mut);font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;padding:10px 4px}
/* πόρτες */
.doors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.door{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:18px 18px 12px 12px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .16s,box-shadow .16s}
.door:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(6,42,94,.16)}
.door .plate{background:var(--navy);color:#fff;padding:26px 24px 20px;border-bottom:4px solid var(--orange)}
.door .plate b{display:block;font-size:76px;line-height:.95;font-weight:800;letter-spacing:-2px}.door .plate span{font-size:19px;font-weight:650}
.door .in{padding:18px 24px 22px;display:flex;flex-direction:column;flex:1;gap:4px}
.door .in p{margin:0;color:var(--mut)}.door .in p b{color:var(--ink)}
.door .n{font-weight:700;color:var(--otext)!important;margin-top:10px!important}
.door .go{margin-top:auto;padding-top:16px;color:var(--navy);font-weight:750}
/* δωμάτιο */
.rooms{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 22px}
.rooms a{min-height:44px;display:inline-flex;align-items:center;padding:8px 16px;border:1px solid #b9c6dc;border-radius:10px;background:#fff;color:var(--navy);font-weight:650;text-decoration:none}
.rooms a[aria-current]{background:var(--navy);color:#fff;border-color:var(--navy)}
.subject>h2{font-size:26px;margin:34px 0 0;padding-bottom:8px;border-bottom:2px solid var(--navy)}
.chapter>h3{font-size:19px;margin:22px 0 12px}
.labs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.lab{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:14px;padding:17px 18px 16px;text-decoration:none;color:inherit;transition:border-color .15s,box-shadow .15s}
a.lab:hover{border-color:var(--navy);box-shadow:0 6px 16px rgba(6,42,94,.12)}
.lab small{color:var(--mut);font-size:13.5px}.lab h4{margin:2px 0 6px;font-size:18.5px;line-height:1.28;color:var(--navy)}
.lab p{margin:0 0 10px;font-size:15px;color:var(--mut)}.lab .c{margin-top:auto;font-size:14px;color:var(--ink)}
.lab .best{margin-top:8px;font-size:14.5px;font-weight:700;color:#0a6b3d}
.lab.soon{background:transparent;border-style:dashed;border-color:#a9b6cb;justify-content:center;min-height:118px}.lab.soon h4{color:var(--mut)}.lab.soon small{font-weight:650;color:var(--otext)}
.note{margin:34px 0 0;font-size:14px;color:var(--mut)}
@media(max-width:940px){.labs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.bar>div{padding:4px 14px;min-height:52px}.bar img{height:36px}main{padding:22px 14px 40px}.lead{font-size:16.5px;margin-bottom:20px}
 .doors{grid-template-columns:1fr;gap:14px}.door{flex-direction:row;border-radius:14px}.door .plate{width:104px;flex:none;padding:16px 8px;text-align:center;border-bottom:0;border-right:4px solid var(--orange);display:flex;flex-direction:column;justify-content:center}.door .plate b{font-size:56px}.door .plate span{font-size:14.5px}
 .door .in{padding:14px 16px}.door .go{padding-top:8px}.rooms a{flex:1;justify-content:center;padding:8px 6px}.last{margin-bottom:16px}}
@media(max-width:600px){.labs{grid-template-columns:1fr;gap:12px}.lab.soon{min-height:0}}
@media(prefers-reduced-motion:reduce){.door,.lab{transition:none}.door:hover{transform:none}}
'''
JS = '''
(function(){
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const IDS=['a','b','c'],NAMES=__NAMES__,K='stemlab-class',$=id=>document.getElementById(id);
  // καλύτερη επίδοση κάθε εργαστηρίου σε αυτή τη συσκευή (τη γράφει η εξάσκηση του εργαστηρίου)
  function scores(){document.querySelectorAll('[data-key]').forEach(el=>{let b=null;try{b=JSON.parse(get('stemlab-best:'+el.dataset.key)||'null')}catch(e){}
    const o=el.querySelector('.best'),ok=b&&b.total>0;o.hidden=!ok;if(ok)o.textContent='Καλύτερος βαθμός: '+(Math.round(b.pct*200)/10).toLocaleString('el-GR')+'/20 ('+b.right+' από '+b.total+' σωστές)'})}
  function show(id,scroll){const room=IDS.includes(id)?id:'';$('home').classList.toggle('hidden',!!room);IDS.forEach(x=>$('room-'+x).classList.toggle('hidden',x!==room));
    document.title=(room?NAMES[room]+' | ':'')+'STEM Lab | νεο επικεντρο';if(room)set(K,room);
    const last=get(K);$('last').classList.toggle('hidden',!(!room&&IDS.includes(last)));if(IDS.includes(last)){$('lastGo').textContent='Συνέχισε στη '+NAMES[last]+' →';$('lastGo').href='#'+last}
    scores();if(scroll!==false)window.scrollTo(0,0)}
  const cur=()=>location.hash.slice(1);
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const id=a.getAttribute('href').slice(1);try{history.pushState(null,'',id?'#'+id:location.pathname+location.search)}catch(_){}show(id)});
  $('forget').onclick=()=>{set(K,null);$('last').classList.add('hidden')};
  window.addEventListener('popstate',()=>show(cur(),false));window.addEventListener('hashchange',()=>show(cur()));
  window.addEventListener('pageshow',scores);show(cur(),false);
})();
'''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='index.html')
    ap.add_argument('--base', default='')
    a = ap.parse_args()
    e = html.escape
    logo = 'data:image/png;base64,' + base64.b64encode((ROOT / 'shell/assets/logo-neo-epikentro.png').read_bytes()).decode()
    tgt = ' target="_blank" rel="noopener"' if a.base else ''

    def card(x):
        if x.get('soon'):
            return f'<div class="lab soon"><small>Έρχεται σύντομα</small><h4>{e(x["title"])}</h4></div>'
        if not (ROOT / x['href']).exists():
            raise SystemExit('Λείπει το εργαστήριο: ' + x['href'])
        c = ' · '.join(f'{n} {w}' for n, w in zip(x['counts'], ('δράσεις', 'κάρτες', 'ερωτήσεις')) if n)
        return (f'<a class="lab" href="{a.base}{x["href"]}" data-key="{e(x["key"])}"{tgt}><small>{e(x["name"])}</small><h4>{e(x["title"])}</h4>'
                f'<p>{e(x["text"])}</p><span class="c">{c}</span><span class="best" hidden></span></a>')

    doors, rooms = '', ''
    for r in ROOMS:
        n = sum(1 for _, ch in r['subjects'] for _, ls in ch for x in ls if not x.get('soon'))
        subs = ''.join(f'<p><b>{s}:</b> {", ".join(c for c, ls in ch if any(not x.get("soon") for x in ls))}</p>' for s, ch in r['subjects'])
        doors += (f'<a class="door" href="#{r["id"]}"><span class="plate"><b>{r["letter"]}΄</b><span>Λυκείου</span></span>'
                  f'<span class="in">{subs}<p class="n">{n} εργαστήρια</p><span class="go">Μπες στην τάξη →</span></span></a>').replace('<p', '<span style="display:block"').replace('</p>', '</span>')
        nav = ''.join(f'<a href="#{q["id"]}"{" aria-current=page" if q is r else ""}>{q["name"]}</a>' for q in ROOMS)
        body = ''.join(f'<section class="subject"><h2>{s}</h2>' + ''.join(f'<div class="chapter"><h3>{c}</h3><div class="labs">{"".join(map(card, ls))}</div></div>' for c, ls in ch) + '</section>' for s, ch in r['subjects'])
        rooms += f'<div id="room-{r["id"]}" class="hidden"><nav class="rooms" aria-label="Τάξεις">{nav}</nav><h1>Εργαστήριο {r["name"]}</h1><p class="lead">Διάλεξε εργαστήριο. Ξεκίνα από το πείραμα, συνέχισε με τις κάρτες και κλείσε με την εξάσκηση.</p>{body}</div>'
    doors = doors.replace('<span style="display:block" class="n">', '<span class="n">')
    js = JS.replace('__NAMES__', json.dumps({r['id']: r['name'] for r in ROOMS}, ensure_ascii=False))
    page = f'''<!DOCTYPE html>
<html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Διαδραστικά εργαστήρια Φυσικής και Μαθηματικών για το Λύκειο, ανά τάξη."><title>STEM Lab | νεο επικεντρο</title><style>{CSS}</style></head><body>
<!-- Παράγεται από το shell/build_index.py — μην το επεξεργάζεσαι με το χέρι. -->
<div class="bar"><div><a href="#">STEM LAB</a><img src="{logo}" alt="νεο επικεντρο"></div></div>
<main><div id="home"><h1>Διάλεξε την τάξη σου</h1><p class="lead">Διαδραστικά εργαστήρια Φυσικής και Μαθηματικών. Κάθε τάξη έχει το δικό της εργαστήριο.</p>
<div id="last" class="last hidden"><a id="lastGo" href="#">Συνέχισε</a><button type="button" id="forget">Δεν είναι η τάξη μου</button></div>
<div class="doors">{doors}</div></div>{rooms}
<p class="note">Οι βαθμοί και η τάξη σου αποθηκεύονται μόνο σε αυτή τη συσκευή.</p></main>
<script>{js}</script></body></html>
'''
    out = pathlib.Path(a.out)
    out = out if out.is_absolute() else ROOT / out
    out.write_text(page, encoding='utf-8')
    print(out, len(page.encode()) // 1024, 'KB')


if __name__ == '__main__':
    main()
