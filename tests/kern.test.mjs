// Aufruf: node --test tests/*.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../DaStruDraw-Klausur.html', import.meta.url), 'utf8'), kern = html.match(/<script id="kern">([\s\S]*?)<\/script>/)[1];
const K = new Function(kern + '\nreturn { leer, form, familie, kette, reihenfolge, ordneEin, verschiebe, loesche, kopiere, randpunkt, punkte, formAn, linieAn, zeilen, passeAn, alsSvg, ausSvg, raste, wegPunkt, textFeld, zielForm, richteAus, ordneInnen, innenZiele, einsatzZiel, setzeEin, aendereGroesse };')();
const mass = (t, g) => t.length * g * .5, F = (id, art, x, y, b, h, mehr = {}) => ({ id, art, x, y, b, h, text: '', gr: 16, linie: '#1d2433', fuell: '#ffffff', strich: false, in: null, ...mehr });
const L = (id, von, nach, mehr = {}) => ({ id, von, nach, knicke: [], spitze: 'e', punkt: false, strich: false, linie: '#1d2433', text: '', gr: 16, ...mehr });
const ungefaehr = (a, b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < .01, JSON.stringify([a, b]));
test('Rechteck im Rechteck gehört dazu und wandert mit', () => {
  const D = { formen: [F('a', 'r', 0, 0, 120, 50), F('b', 'r', 70, 0, 50, 50), F('c', 'k', 300, 0, 40, 40)], linien: [L('l', { f: 'b' }, { f: 'c' })] };
  K.ordneEin(D, 'b'); assert.equal(K.form(D, 'b').in, 'a'); K.verschiebe(D, ['a'], 10, 20); assert.equal(K.form(D, 'b').x, 80); assert.equal(K.form(D, 'c').x, 300); assert.deepEqual(K.kette(D, 'b'), ['a', 'b']);
  K.verschiebe(D, ['b'], 200, 0); K.ordneEin(D, 'b'); assert.equal(K.form(D, 'b').in, null);
});
test('Neuer Rahmen nimmt Formen auf und liegt dahinter; keine Kreise in der Zuordnung', () => {
  const D = { formen: [F('a', 'k', 20, 20, 40, 40), F('b', 'k', 80, 20, 40, 40), F('r', 'r', 0, 0, 200, 100)], linien: [] }; K.ordneEin(D, 'r', true);
  assert.deepEqual(K.reihenfolge(D).map(f => f.id), ['r', 'a', 'b']); assert.equal(K.formAn(D, { x: 40, y: 40 }).id, 'a'); K.ordneEin(D, 'r', true); assert.equal(K.form(D, 'r').in, null); assert.equal(K.familie(D, 'r').length, 3);
});
test('Linien enden am Rand, gerade bei Überdeckung', () => {
  const D = { formen: [F('a', 'k', 0, 0, 40, 40), F('b', 'k', 100, 0, 40, 40), F('c', 'r', 0, 100, 60, 40), F('d', 'r', 100, 106, 60, 40)], linien: [] };
  let p = K.punkte(D, L('l', { f: 'a' }, { f: 'b' })); ungefaehr(p[0], { x: 40, y: 20 }); ungefaehr(p[1], { x: 100, y: 20 });
  p = K.punkte(D, L('l', { f: 'c' }, { f: 'd' })); assert.equal(p[0].y, p[1].y); assert.equal(p[0].x, 60); assert.equal(p[1].x, 100);
  p = K.punkte(D, L('l', { f: 'a' }, { x: 20, y: 200 }, { knicke: [{ x: 80, y: 20 }] })); assert.equal(p.length, 3); ungefaehr(p[0], { x: 40, y: 20 });
});
test('Löschen nimmt Inhalt und angehängte Linien mit', () => { const D = { formen: [F('a', 'r', 0, 0, 100, 50), F('b', 'r', 0, 0, 50, 50, { in: 'a' }), F('c', 'k', 200, 0, 40, 40)], linien: [L('l', { f: 'b' }, { f: 'c' })] }; K.loesche(D, ['a']); assert.equal(D.formen.length, 1); assert.equal(D.linien.length, 0); });
test('Kopieren verbindet die Kopien untereinander', () => {
  const D = { formen: [F('a', 'k', 0, 0, 40, 40), F('b', 'k', 100, 0, 40, 40)], linien: [L('l', { f: 'a' }, { f: 'b' })] }; let n = 0; const neu = K.kopiere(D, ['a', 'b'], D, 0, 100, () => 'n' + n++);
  assert.equal(neu.length, 2); assert.equal(D.linien.length, 2); assert.deepEqual(D.linien[1].von, { f: neu[0] }); K.kopiere(D, ['a'], D, 5, 5, () => 'n' + n++); assert.equal(D.linien.length, 2);
});
test('Text passt immer hinein', () => {
  const D = { formen: [F('p', 'r', 0, 0, 100, 40), F('a', 'r', 50, 0, 50, 40, { in: 'p', text: 'Schüssel geben und verrühren' }), F('k', 'k', 200, 0, 40, 40, { text: 'Baden-Württemberg' })], linien: [] };
  K.passeAn(D, D.formen[1], mass); const a = D.formen[1], p = D.formen[0]; assert.ok(K.zeilen(a.text, a.b - 12, 16, mass).every(z => mass(z, 16) <= a.b - 12)); assert.ok(p.x + p.b >= a.x + a.b && p.h >= a.h); K.passeAn(D, D.formen[2], mass); assert.ok(D.formen[2].b > mass('Baden-Württemberg', 16)); assert.equal(D.formen[2].b, D.formen[2].h);
});
test('SVG speichern und wieder öffnen', () => {
  const D = { formen: [F('a', 'r', 0, 0, 100, 40, { text: 'x < y & "z" &lt;', fuell: 'none' }), F('b', 'r', 0, 0, 50, 40, { in: 'a' })], linien: [L('l', { f: 'b' }, { x: 200, y: 5.5 }, { text: '7', knicke: [{ x: 90, y: 90 }], punkt: true })] };
  assert.deepEqual(K.ausSvg(K.alsSvg(D, mass)), D); assert.ok(!/NaN|undefined/.test(K.alsSvg(D, mass))); assert.throws(() => K.ausSvg('<svg/>'), /nicht mit DaStruDraw/);
  const boese = K.ausSvg(`<metadata id="dastrudraw">${JSON.stringify({ formen: [F('a', 'r', 0, 0, 9, 9, { linie: '"/><script>', in: 'a' })], linien: [L('l', { f: 'weg' }, { f: 'a' })] })}</metadata>`); assert.equal(boese.formen[0].linie, '#1d2433'); assert.equal(boese.formen[0].in, null); assert.equal(boese.linien.length, 0);
});
test('Oberfläche nennt keine Fachbegriffe, die in Prüfungen gefragt sind', () => { const sichtbar = html.replace(/<script id="kern">[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '').replace(/\/\/ .*/g, ''); for (const w of ['Knoten', 'Zeiger', 'Anker', 'NULL', 'Listenkopf', 'Wurzel', 'Blatt', 'Kante', 'Graph', 'Stapel', 'Schlange', 'Binär']) assert.ok(!sichtbar.includes(w), w); });
test('Text im äußeren Rechteck steht neben dem inneren, beide wachsen gemeinsam', () => {
  const D = { formen: [F('p', 'r', 0, 0, 150, 40, { text: 'Donaudampfschifffahrt und mehr und mehr' }), F('a', 'r', 90, 0, 60, 40, { in: 'p' })], linien: [] }, [p, a] = D.formen; assert.equal(K.textFeld(D, p).seite, 'l'); K.passeAn(D, p, mass);
  const s = K.textFeld(D, p); assert.equal(s.seite, 'l'); assert.ok(s.b >= mass('Donaudampfschifffahrt', 16) + 12); assert.equal(a.x + a.b, p.x + p.b); assert.equal(a.h, p.h); assert.equal(a.y, p.y); assert.ok(p.h > 40);
});
test('Zwei Felder mit Rand im Rechteck: beide wachsen, der Abstand bleibt', () => {
  const D = { formen: [F('p', 'r', 0, 0, 240, 100), F('a', 'r', 10, 10, 120, 80, { in: 'p', text: 'Hier könnte Ihre Werbung stehen und noch viel mehr Text Unterhaltungsprogramm' }), F('z', 'r', 130, 10, 100, 80, { in: 'p', text: 'Zeiger' })], linien: [] }, [p, a, z] = D.formen;
  K.passeAn(D, a, mass); assert.ok(a.h > 80 && a.b > 120); assert.equal(z.h, a.h); assert.equal(z.y, a.y); assert.equal(z.x, a.x + a.b); assert.equal(z.b, 100); assert.equal(p.y + p.h - a.y - a.h, 10); assert.equal(p.x + p.b - z.x - z.b, 10); assert.equal(p.x, 0);
});
test('Zeilen untereinander rücken nach unten und werden gemeinsam breiter', () => {
  const D = { formen: [F('p', 'r', 0, 0, 100, 90), F('a', 'r', 0, 0, 100, 30, { in: 'p', text: 'Donaudampfschifffahrt mit Kapitän' }), F('b', 'r', 0, 30, 100, 30, { in: 'p' }), F('c', 'r', 0, 60, 100, 30, { in: 'p' })], linien: [] }, [p, a, b, c] = D.formen;
  K.passeAn(D, a, mass); assert.equal(b.y, a.h); assert.equal(c.y, a.h + 30); assert.equal(b.h, 30); assert.deepEqual([b.b, c.b, p.b], [a.b, a.b, a.b]); assert.equal(p.h, a.h + 60);
});
test('Linien zielen auf das äußere Rechteck, Kreise in Rahmen bleiben Ziel', () => {
  const D = { formen: [F('p', 'r', 0, 0, 100, 40), F('a', 'r', 0, 0, 50, 40, { in: 'p' }), F('b', 'r', 50, 0, 50, 40, { in: 'p' }), F('q', 'r', 200, 0, 100, 100), F('k', 'k', 210, 10, 40, 40, { in: 'q' })], linien: [] }, f = i => K.form(D, i);
  assert.equal(K.zielForm(D, f('a'), 'k').id, 'p'); assert.equal(K.zielForm(D, f('a'), undefined).id, 'p'); assert.equal(K.zielForm(D, f('k'), 'b').id, 'k'); assert.equal(K.zielForm(D, f('a'), 'b').id, 'a'); assert.equal(K.zielForm(D, null), null);
});
test('Ausrichten und Verteilen', () => {
  const D = { formen: [F('a', 'r', 0, 0, 100, 40), F('b', 'r', 110, 17, 50, 60), F('i', 'r', 110, 17, 20, 60, { in: 'b' }), F('c', 'r', 400, 5, 100, 40)], linien: [] }, [a, b, i, c] = D.formen, ids = ['a', 'c', 'b', 'i'];
  K.richteAus(D, ids, 'zeile'); assert.deepEqual([a.y, b.y, i.y, c.y], [0, -10, -10, 0]); K.richteAus(D, ids, 'waagrecht'); assert.equal(b.x - 100, c.x - b.x - 50); assert.equal(i.x, b.x); assert.deepEqual([a.x, c.x], [0, 400]);
  K.richteAus(D, ['c', 'a', 'b'], 'spalte'); assert.deepEqual([a, b, c].map(f => f.x + f.b / 2), [450, 450, 450]); a.y = 7; b.y = 90; K.richteAus(D, ['b', 'a', 'c'], 'zeile'); assert.deepEqual([a, b, c].map(f => f.y + f.h / 2), [120, 120, 120]); // die zuerst gewählte bleibt
});
const lage = f => [f.x, f.y, f.b, f.h].map(w => +w.toFixed(2));
test('Einpassen: schief gezeichnete Felder bekommen ringsum gleichen Rand', () => {
  const D = { formen: [F('p', 'r', 0, 0, 240, 100), F('a', 'r', 8, 13, 118, 71, { in: 'p' }), F('z', 'r', 129, 9, 97, 80, { in: 'p' })], linien: [] }, [p, a, z] = D.formen; K.ordneInnen(D, p, 'rand', mass);
  assert.deepEqual([a.x, a.y, a.h, z.y, z.h], [10, 10, 80, 10, 80]); assert.ok(Math.abs(a.x + a.b - z.x) < .01 && Math.abs(z.x + z.b - 230) < .01); const vorher = JSON.stringify(D.formen.map(lage)); K.ordneInnen(D, p, 'rand', mass); assert.equal(JSON.stringify(D.formen.map(lage)), vorher);
});
test('Einpassen: freier Teil für den Text des äußeren Rechtecks bleibt, bündig bleibt bündig', () => {
  const D = { formen: [F('p', 'r', 0, 0, 200, 60), F('z', 'r', 120, 2, 78, 57, { in: 'p' })], linien: [] }, [p, z] = D.formen; K.ordneInnen(D, p, 'rand', mass); assert.deepEqual(lage(z), [120, 0, 80, 60]); p.text = 'Daten'; K.ordneInnen(D, p, 'mitteX', mass); assert.equal(z.x, 120); p.text = ''; K.ordneInnen(D, p, 'mitteX', mass); assert.equal(z.x, 60);
});
test('Einpassen untereinander und im Raster, samt Inhalt', () => {
  let D = { formen: [F('p', 'r', 0, 0, 100, 200), F('a', 'r', 12, 9, 70, 80, { in: 'p' }), F('b', 'r', 9, 92, 80, 95, { in: 'p' }), F('i', 'k', 30, 100, 20, 20, { in: 'b' })], linien: [] }; K.ordneInnen(D, D.formen[0], 'rand', mass); const [, a, b, i] = D.formen; assert.deepEqual([a.x, a.b, b.x, b.b], [10, 80, 10, 80]); assert.ok(Math.abs(b.y - a.y - a.h) < .01 && Math.abs(b.y + b.h - 190) < .01); assert.equal(i.b, 20); assert.ok(i.y > b.y);
  D = { formen: [F('p', 'r', 0, 0, 220, 220), ...[[12, 8], [112, 8], [12, 108], [112, 108]].map(([x, y], n) => F('q' + n, 'r', x, y, 100, 100, { in: 'p' }))], linien: [] }; K.ordneInnen(D, D.formen[0], 'rand', mass); assert.deepEqual(lage(D.formen[1]), [10, 10, 100, 100]); assert.deepEqual(lage(D.formen[4]), [110, 110, 100, 100]);
});
test('Mittig: Felder einer Reihe einzeln in der Höhe, gemeinsam in der Breite; Auswahl innen oder außen', () => {
  const D = { formen: [F('p', 'r', 0, 0, 200, 100), F('a', 'r', 10, 5, 50, 40, { in: 'p' }), F('b', 'r', 60, 30, 50, 60, { in: 'p' })], linien: [] }, [p, a, b] = D.formen; K.ordneInnen(D, p, 'mitteY', mass); assert.deepEqual([a.y, b.y], [30, 20]); K.ordneInnen(D, p, 'mitteX', mass); assert.equal(b.x - a.x, 50);
  assert.deepEqual(K.innenZiele(D, ['a']).map(f => f.id), ['p']); assert.deepEqual(K.innenZiele(D, ['p', 'b']).map(f => f.id), ['p']);
});
test('Mittig klappt in beiden Richtungen nacheinander, egal wo das Innere liegt', () => {
  for (const art of ['r', 'k']) for (const [x, y] of [[0, 0], [5, 60], [140, 3], [145, 65], [70, 40], [0, 35]]) for (const folge of [['mitteX', 'mitteY'], ['mitteY', 'mitteX']]) {
    const D = { formen: [F('p', 'r', 0, 0, 200, 100), F('a', art, x, y, 30, 30, { in: 'p' })], linien: [] }; for (const f of folge) K.ordneInnen(D, D.formen[0], f, mass); assert.deepEqual([D.formen[1].x, D.formen[1].y], [85, 35], `${art} ${x} ${y} ${folge}`);
  }
  for (const [a, b] of [[[5, 5, 40, 30], [50, 8, 40, 30]], [[5, 5, 60, 20], [8, 30, 60, 20]], [[100, 60, 50, 30], [140, 65, 50, 30]]]) { // zwei Felder: gemeinsam mittig
    const D = { formen: [F('p', 'r', 0, 0, 200, 100), F('a', 'r', ...a, { in: 'p' }), F('b', 'r', ...b, { in: 'p' })], linien: [] }, k = D.formen.slice(1); K.ordneInnen(D, D.formen[0], 'mitteX', mass); K.ordneInnen(D, D.formen[0], 'mitteY', mass);
    const m = (x, w) => (Math.min(...k.map(f => f[x])) + Math.max(...k.map(f => f[x] + f[w]))) / 2; assert.equal(m('x', 'b'), 100); assert.equal(m('y', 'h'), 50);
  }
});
const klicke = (D, id, x, y) => { const p = K.einsatzZiel(D, { x, y }); if (p) K.setzeEin(D, p, F(id, 'r', x, y, 140, 60), { x, y }, mass); return p?.id ?? null; };
test('Rechteck auf Rechteck geklickt: hinein, das nächste daneben, auch beim Klick auf ein inneres', () => {
  const D = { formen: [F('p', 'r', 0, 0, 140, 60)], linien: [] }, f = i => K.form(D, i);
  assert.equal(klicke(D, 'a', 70, 30), 'p'); assert.deepEqual(lage(f('a')), [10, 10, 120, 40]); assert.equal(klicke(D, 'b', 70, 30), 'p');
  assert.deepEqual([lage(f('p')), lage(f('a')), lage(f('b'))], [[0, 0, 140, 60], [10, 10, 60, 40], [70, 10, 60, 40]]); assert.deepEqual([f('a').in, f('b').in], ['p', 'p']);
  assert.equal(klicke(D, 'c', 5, 5), 'p'); assert.deepEqual([lage(f('p')), lage(f('a')), lage(f('b')), lage(f('c'))], [[0, 0, 200, 60], [10, 10, 60, 40], [70, 10, 60, 40], [130, 10, 60, 40]]);
});
test('Beschriftung bleibt lesbar, freier Platz wird genutzt, Spalten wachsen nach unten', () => {
  let D = { formen: [F('p', 'r', 0, 0, 140, 60, { text: 'Daten' })], linien: [] }, f = i => K.form(D, i); klicke(D, 'a', 20, 30); assert.deepEqual(lage(f('a')), [70, 10, 60, 40]); assert.equal(K.textFeld(D, f('p')).seite, 'l');
  D = { formen: [F('p', 'r', 0, 0, 140, 60)], linien: [] }; klicke(D, 'a', 70, 30); f('a').text = 'Unterhaltungsprogramm'; K.passeAn(D, f('a'), mass); klicke(D, 'b', 30, 30); assert.ok(f('a').b >= 21 * 8 + 12); assert.ok(Math.abs(f('a').x + f('a').b - f('b').x) < .01); assert.ok(Math.abs(f('b').x + f('b').b + 10 - f('p').b) < .01);
  D = { formen: [F('p', 'r', 0, 0, 200, 60), F('a', 'r', 10, 10, 80, 40, { in: 'p' })], linien: [] }; klicke(D, 'b', 150, 30); assert.deepEqual([lage(f('p')), lage(f('a')), lage(f('b'))], [[0, 0, 200, 60], [10, 10, 80, 40], [90, 10, 100, 40]]);
  D = { formen: [F('p', 'r', 0, 0, 100, 80), F('a', 'r', 0, 0, 100, 40, { in: 'p' }), F('b', 'r', 0, 40, 100, 40, { in: 'p' })], linien: [] }; klicke(D, 'c', 50, 20); assert.deepEqual([lage(f('p')), lage(f('c'))], [[0, 0, 100, 120], [0, 80, 100, 40]]);
});
test('Große Rahmen, Kreise und lose Formen bleiben, wie sie sind', () => {
  const D = { formen: [F('g', 'r', 0, 0, 600, 400), F('p', 'r', 20, 20, 140, 60, { in: 'g' }), F('q', 'r', 300, 20, 140, 60, { in: 'g' }), F('k', 'k', 20, 200, 60, 60, { in: 'g' }), F('l', 'r', 700, 0, 400, 300)], linien: [] };
  assert.equal(K.einsatzZiel(D, { x: 50, y: 230 }), null); assert.equal(K.einsatzZiel(D, { x: 500, y: 300 }), null); assert.equal(K.einsatzZiel(D, { x: 800, y: 100 }), null); assert.equal(K.einsatzZiel(D, { x: 2000, y: 0 }), null);
  assert.equal(klicke(D, 'a', 90, 50), 'p'); assert.equal(klicke(D, 'b', 90, 50), 'p'); assert.equal(K.form(D, 'q').x, 300);
});
test('Größe ändern: Inneres wächst mit, der Rand bleibt', () => {
  const D = { formen: [F('p', 'r', 0, 0, 140, 60), F('a', 'r', 10, 10, 60, 40, { in: 'p' }), F('b', 'r', 70, 10, 60, 40, { in: 'p' })], linien: [] }, [p, a, b] = D.formen;
  K.aendereGroesse(D, p, 0, 0, 220, 100); assert.deepEqual([p, a, b].map(lage), [[0, 0, 220, 100], [10, 10, 100, 80], [110, 10, 100, 80]]);
  K.aendereGroesse(D, p, 80, 40, 140, 60); assert.deepEqual([p, a, b].map(lage), [[80, 40, 140, 60], [90, 50, 60, 40], [150, 50, 60, 40]]);
  K.aendereGroesse(D, p, 80, 40, 10, 10); assert.ok(a.b >= 15 && b.b >= 15 && a.h >= 15); assert.ok(Math.abs(p.x + p.b - b.x - b.b - 10) < .01);
});
test('Größe ändern: neben Text und freiem Platz bleibt das Innere stehen, Geschachteltes behält jeden Rand', () => {
  let D = { formen: [F('p', 'r', 0, 0, 140, 60, { text: 'Daten' }), F('a', 'r', 70, 10, 60, 40, { in: 'p' })], linien: [] }; K.aendereGroesse(D, D.formen[0], 0, 0, 220, 60); assert.deepEqual(lage(D.formen[1]), [70, 10, 60, 40]);
  D = { formen: [F('p', 'r', 0, 0, 200, 60), F('a', 'r', 10, 10, 60, 40, { in: 'p' })], linien: [] }; K.aendereGroesse(D, D.formen[0], 0, 0, 300, 90); assert.deepEqual(lage(D.formen[1]), [10, 10, 60, 40]);
  D = { formen: [F('p', 'r', 0, 0, 140, 100), F('a', 'r', 10, 10, 120, 80, { in: 'p' }), F('i', 'r', 20, 20, 100, 60, { in: 'a' })], linien: [] }; K.aendereGroesse(D, D.formen[0], 0, 0, 240, 200); assert.deepEqual(lage(D.formen[2]), [20, 20, 200, 160]);
});
test('Version steht genau einmal als Datum in der Fußzeile', () => assert.equal(html.match(/<span class="version">Version \d\d\.\d\d\.\d{4}(-\d+)?<\/span>/g)?.length, 1));
