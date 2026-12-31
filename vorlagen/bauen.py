"""Baut DaStruDraw.html (Fassung für den Unterricht) aus DaStruDraw-Klausur.html und den Dateien in diesem Ordner.
Aufruf: python3 vorlagen/bauen.py
Die Klausurfassung DaStruDraw-Klausur.html bleibt dabei unverändert und enthält keine Vorlagen."""
from pathlib import Path
O = Path(__file__).resolve().parent
t = (O.parent / 'DaStruDraw-Klausur.html').read_text(encoding='utf-8')
lies = lambda n: (O / n).read_text(encoding='utf-8')

def ersetze(alt, neu, anzahl=1):
    global t
    assert t.count(alt) == anzahl, f'{t.count(alt)}-mal statt {anzahl}-mal gefunden: {alt[:80]}'
    t = t.replace(alt, neu)

ersetze('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Automatisch gebaut aus DaStruDraw-Klausur.html und vorlagen/ mit vorlagen/bauen.py. Bitte nicht hier ändern. -->\n')
# Diese Fassung heißt einfach DaStruDraw, die reduzierte DaStruDraw Klausur
ersetze('<title>DaStruDraw Klausur</title>', '<title>DaStruDraw</title>')
ersetze('content="DaStruDraw Klausur">', 'content="DaStruDraw">')
ersetze('<h1>DaStruDraw <small>Klausur</small></h1>', '<h1>DaStruDraw</h1>')
ersetze('href="DaStruDraw-Klausur.html" download="DaStruDraw-Klausur.html"', 'href="DaStruDraw.html" download="DaStruDraw.html"')
ersetze('Für offline herunterladen</a>', 'Für offline herunterladen</a> <a class="netz" href="DaStruDraw-Klausur.html" title="Ohne Vorlagen und Fachbegriffe, damit SuS selbst zeichnen">Klausurfassung</a>')
ersetze('<a class="netz laden"', '<a class="netz" href="https://maphinf.de/anleitung-dastrudraw.html">Anleitung</a> <a class="netz laden"')
ersetze("'dastrudraw'", "'dastrudraw-vorlagen'", 2)  # eigener Zwischenspeicher
ersetze('@media (max-width:1580px)', '@media (max-width:1700px)')  # Platz für den Knopf „Vorlage“
ersetze('</style>', lies('stil.css') + '</style>')
ersetze('aria-label="Werkzeug"></div>', 'aria-label="Werkzeug"></div>\n  <button id="vorlage" class="oberhalb" title="Array, Liste, Stapel, Schlange, Baum oder Graph einfügen">Vorlage …</button>')
ersetze('Ziehe eine Form von oben hierher. Oder wähle sie oben aus und klicke hier.', 'Wähle oben „Vorlage …“ oder ziehe eine Form hierher.')
ersetze('<input type="file"', lies('dialog.html') + '<input type="file"')
ersetze("\n  if (t.some(o => o.text)) gruppe('Schrift'", "\n  if (L.length && !F.length) vlinien(L, gruppe, knopf);\n  if (t.some(o => o.text)) gruppe('Schrift'")
ersetze('</script>\n<script>\n', '</script>\n<script id="vorlagen-kern">\n' + lies('kern.js') + '</script>\n<script>\n')
ersetze('</script>\n</body>', '</script>\n<script>\n' + lies('oberflaeche.js') + '</script>\n</body>')
(O.parent / 'DaStruDraw.html').write_text(t, encoding='utf-8')
print('DaStruDraw.html gebaut')
