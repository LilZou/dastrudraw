# DaStruDraw

Einfaches Zeichenprogramm für den Informatikunterricht: Rechtecke, Kreise, Text, Linien und Pfeile. Damit lassen sich zum Beispiel verkettete Listen, Bäume und Graphen zeichnen und als Bild in Word einfügen.

Das Programm ist bewusst neutral. Es gibt keine fertigen Datenstrukturen vor und verwendet in der Oberfläche keine Fachbegriffe, damit es sich auch für Klausuren eignet.

- Linien und Pfeile haften an den Formen und wandern beim Verschieben mit. Zieht man an einer Linie, bekommt sie Knicke.
- Formen aus der Leiste auf die Zeichenfläche ziehen, oder auswählen und klicken beziehungsweise aufziehen.
- Ein Rechteck in einem Rechteck gehört automatisch dazu. Klickt man mit dem Werkzeug „Rechteck“ auf ein vorhandenes, kommt das neue passend hinein, weitere landen daneben. Füllen die inneren Rechtecke das äußere aus, ändern sie ihre Größe mit ihm; mit gedrückter Umschalttaste nur das äußere.
- Bild kopieren, als PNG oder als SVG speichern. Die SVG-Datei lässt sich wieder öffnen und weiterbearbeiten.
- Die Zeichnung übersteht ein Neuladen, wird aber beim Schließen des Tabs verworfen.

Alles steckt in einer Datei, `dastrudraw.html`. Sie läuft ohne Internet und ohne Installation direkt im Browser. `index.html`, `icon.svg` und `icon.png` werden nur für die Webadresse gebraucht.

- **Im Browser:** https://maphinf.de/dastrudraw/
- **iPad:** die Adresse in Safari öffnen, dann Teilen → „Zum Home-Bildschirm“
- **Ohne Internet:** `dastrudraw.html` herunterladen und per Doppelklick öffnen
- **Tests:** `node --test tests/*.mjs`

## Lizenz

© 2026 Patrick Hetzel. Freie Software unter der GNU General Public License, Version 3 oder neuer (siehe `LICENSE`). Jeder darf das Programm nutzen, weitergeben und verändern. Wer es weitergibt, auch verändert, muss den Quellcode unter derselben Lizenz mitgeben und den Urheber nennen.
