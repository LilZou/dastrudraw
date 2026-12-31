# DaStruDraw

Zeichenprogramm für den Informatikunterricht, um Datenstrukturen darzustellen und als Bild in Word einzufügen. Es gibt zwei Fassungen:

| Fassung | Datei | Wofür |
|---|---|---|
| **DaStruDraw** | `DaStruDraw.html` | Für Lehrkräfte und Unterricht. Vorlagen für Array, verkettete Liste, Stapel, Schlange, Baum und Graph: Daten eingeben, das Bild entsteht von selbst und lässt sich danach frei ändern. Einfügen und Löschen in Listen mit nummerierten Pfeilen. |
| **DaStruDraw Klausur** | `DaStruDraw-Klausur.html` | Für SuS in Prüfungen. Nur Rechtecke, Kreise, Text, Linien und Pfeile, ohne Vorlagen und ohne Fachbegriffe in der Oberfläche. |

Beide Fassungen öffnen die Zeichnungen der jeweils anderen.

- Linien und Pfeile haften an den Formen und wandern beim Verschieben mit. Zieht man an einer Linie, bekommt sie Knicke.
- Formen aus der Leiste auf die Zeichenfläche ziehen, oder auswählen und klicken beziehungsweise aufziehen.
- Ein Rechteck in einem Rechteck gehört automatisch dazu. Klickt man mit dem Werkzeug „Rechteck“ auf ein vorhandenes, kommt das neue passend hinein, weitere landen daneben. Füllen die inneren Rechtecke das äußere aus, ändern sie ihre Größe mit ihm; mit gedrückter Umschalttaste nur das äußere.
- Bild kopieren, als PNG oder als SVG speichern. Die SVG-Datei lässt sich wieder öffnen und weiterbearbeiten.
- Die Zeichnung übersteht ein Neuladen, wird aber beim Schließen des Tabs verworfen.

Jede Fassung ist eine einzige Datei. Sie läuft ohne Internet und ohne Installation direkt im Browser. `index.html`, `icon.svg` und `icon.png` werden nur für die Webadresse gebraucht.

- **Im Browser:** https://maphinf.de/dastrudraw/, Klausurfassung: https://maphinf.de/dastrudraw/DaStruDraw-Klausur.html
- **iPad:** die Adresse in Safari öffnen, dann Teilen → „Zum Home-Bildschirm“
- **Ohne Internet:** in der Fußzeile auf „Für offline herunterladen“ klicken und die Datei per Doppelklick öffnen. Für Prüfungs-PCs reicht es, `DaStruDraw-Klausur.html` zu verteilen.
- **Ändern:** `DaStruDraw.html` wird mit `python3 vorlagen/bauen.py` aus `DaStruDraw-Klausur.html` und dem Ordner `vorlagen/` gebaut
- **Tests:** `node --test tests/*.mjs`

## Lizenz

© 2026 Patrick Hetzel. Freie Software unter der GNU General Public License, Version 3 oder neuer (siehe `LICENSE`). Jeder darf das Programm nutzen, weitergeben und verändern. Wer es weitergibt, auch verändert, muss den Quellcode unter derselben Lizenz mitgeben und den Urheber nennen.
