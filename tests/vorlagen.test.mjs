// Aufruf: node --test tests/*.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const lies = n => readFileSync(new URL('../' + n, import.meta.url), 'utf8'), html = lies('DaStruDraw-Klausur.html'), kern = html.match(/<script id="kern">([\s\S]*?)<\/script>/)[1];
const K = new Function(kern + lies('vorlagen/kern.js').replace("'use strict';", '') + '\nreturn { leer, form, familie, verschiebe, loesche, kopiere, punkte, alsSvg, ausSvg, inhalt, grenzen, VORLAGEN, leseKanten, kreisfolge, baumAus };')();
const mass = (t, g) => t.length * g * .5, ohne = Q => ({ formen: Q.formen, linien: Q.linien }), nach = (Q, t) => Q.formen.find(f => f.text === t), ziel = (Q, l) => { const n = Q.formen.filter(f => f.in === l.nach.f).map(f => f.text)[0]; return n; };
const liste = o => K.VORLAGEN.liste({ werte: ['A', 'B', 'C'], namen: true, op: '', neu: 'X', pos: 2, ...o }, mass);
test('Alle Vorlagen lassen sich speichern und wieder öffnen, in jeder Größe', () => {
  for (const [art, v] of Object.entries(K.VORLAGEN)) for (const n of [1, 2, 3, 5, 9, 12]) for (const op of ['', 'ein', 'aus']) for (const pos of [1, 2, n, n + 1]) {
    const werte = [...'ABCDEFGHIJKL'].slice(0, n), Q = v({ werte, namen: true, op, neu: 'Neu', pos, kanten: 'A-B 3, B->C, A<->C' }, mass), R = K.ausSvg(K.alsSvg(ohne(Q), mass)); assert.deepEqual(R, JSON.parse(JSON.stringify(ohne(Q))), art); assert.ok(!/NaN|undefined|Infinity/.test(K.inhalt(R, mass)), `${art} ${n} ${op} ${pos}`);
  }
});
test('Liste: letzter Zeiger ist NULL, umbrochene Zeilen bleiben verbunden', () => { const Q = K.VORLAGEN.liste({ werte: [...'ABCDEFG'], pro: 3 }, mass); assert.equal(Q.formen.filter(f => f.text.includes('NULL')).length, 1); assert.equal(Q.linien.length, 7); assert.equal(Q.linien.filter(l => l.knicke.length === 4).length, 2); });
test('Liste, Einfügen in der Mitte: 1 Knoten, 2 neuer Zeiger, 3 Vorgänger, alter Zeiger durchgestrichen', () => { const Q = liste({ op: 'ein' }); assert.ok(nach(Q, '1')); assert.deepEqual(Q.linien.filter(l => l.nr).map(l => [l.nr, ziel(Q, l)]), [[2, 'B'], [3, 'X']]); assert.deepEqual(Q.linien.filter(l => l.kreuz).map(l => ziel(Q, l)), ['B']); });
test('Liste, Einfügen am Anfang und am Ende', () => {
  const a = liste({ op: 'ein', pos: 1 }); assert.deepEqual(a.linien.filter(l => l.nr).map(l => ziel(a, l)), ['A', 'X']); assert.equal(K.form(a, a.linien.find(l => l.nr === 3).von.f).text, 'Anker'); assert.equal(a.linien.filter(l => l.kreuz).length, 1);
  const e = liste({ op: 'ein', pos: 4 }); assert.deepEqual(e.linien.filter(l => l.nr).map(l => ziel(e, l)), ['X']); assert.equal(e.linien.filter(l => l.kreuz).length, 0); assert.equal(e.formen.filter(f => f.text.includes('NULL')).length, 1);
});
test('Liste, Löschen: Zeiger überspringt den Knoten; am Ende wird der Vorgänger NULL', () => {
  const m = liste({ op: 'aus' }); assert.deepEqual(m.linien.filter(l => l.nr).map(l => [l.nr, ziel(m, l)]), [[1, 'C']]); assert.deepEqual(m.linien.filter(l => l.kreuz).map(l => ziel(m, l)), ['B']);
  const a = liste({ op: 'aus', pos: 1 }); assert.deepEqual(a.linien.filter(l => l.nr).map(l => ziel(a, l)), ['B']); const e = liste({ op: 'aus', pos: 3 }); assert.equal(e.linien.filter(l => l.nr).length, 0); assert.equal(e.formen.filter(f => f.text.includes('NULL')).length, 2); assert.ok(nach(e, '1'));
});
test('Stapel: zuerst abgelegt liegt unten, POP nimmt das oberste; Schlange: vorne steht das erste', () => {
  const s = K.VORLAGEN.stapel({ werte: ['A', 'B', 'C'], op: 'aus' }, mass); assert.ok(nach(s, 'A').y > nach(s, 'B').y); assert.equal(K.form(s, s.linien.at(-1).nach.f).text, 'C');
  const q = K.VORLAGEN.schlange({ werte: ['A', 'B', 'C'], op: 'aus' }, mass); assert.ok(nach(q, 'B').x > nach(q, 'C').x); assert.equal(K.form(q, q.linien.at(-1).nach.f).text, 'A');
});
test('Suchbaum: links kleiner, rechts größer, Zahlen nach Wert, Doppelte nur einmal', () => {
  const Q = K.VORLAGEN.baum({ werte: ['10', '9', '100', '9', '2,5', '11'] }, mass); assert.deepEqual([...Q.formen].sort((a, b) => a.x - b.x).map(f => f.text), ['2,5', '9', '10', '11', '100']); assert.equal(Q.hinweise.length, 1); assert.equal(Q.linien.length, 4);
  const f = K.baumAus(['W', 'X', 'Y', 'Z', '', '', 'V'], false); assert.equal(f.w.l.l.t, 'Z'); assert.equal(f.w.r.r.t, 'V'); assert.equal(f.w.r.l, null); assert.equal(K.baumAus(['W', '', 'Y', 'Z'], false).hinweise.length, 1);
});
test('Kanten lesen: Richtung, Gewichte, Namen mit Bindestrich, Zahlen und Kommazahlen', () => {
  const l = (t, n = ['A', 'B', 'C']) => { const r = K.leseKanten(t, n); assert.deepEqual(r.hinweise, [], t); return r.kanten.map(k => [n[k.a], k.art, n[k.b], k.wert].join(' ').trim()); };
  assert.deepEqual(l('A-B 3, b->c: 2,5\nA<-C (4)'), ['A - B 3', 'B > C 2,5', 'C > A 4']); assert.deepEqual(l('1-2,2-3,', ['1', '2', '3']), ['1 - 2', '2 - 3']); assert.deepEqual(l('Bad-Urach - Ulm 70', ['Bad-Urach', 'Ulm']), ['Bad-Urach - Ulm 70']);
  assert.deepEqual(l('A->B, B->A'), ['A <> B']); assert.deepEqual(l('A->B 1, B->A 2'), ['A > B 1', 'B > A 2']); assert.equal(K.leseKanten('A-G', ['A', 'B']).hinweise.length, 1); assert.equal(K.leseKanten('A-A', ['A', 'B']).hinweise.length, 1);
});
test('Kreisfolge vermeidet Kreuzungen', () => { const o = K.kreisfolge(4, [{ a: 0, b: 2 }, { a: 2, b: 1 }, { a: 1, b: 3 }, { a: 3, b: 0 }]); for (const [a, b] of [[0, 2], [2, 1], [1, 3], [3, 0]]) assert.ok([1, 3].includes(Math.abs(o[a] - o[b]))); });
test('Beschriftung wandert mit ihrer Form, wird mitkopiert und mitgelöscht', () => {
  const Q = ohne(liste()), a = Q.formen.find(f => f.text === 'A').in, t = Q.formen.find(f => f.an === a), x = t.x; K.verschiebe(Q, [a], 30, 0); assert.equal(t.x, x + 30);
  const Z = K.leer(); let n = 0; K.kopiere(Q, [a], Z, 0, 0, () => 'n' + n++); assert.equal(Z.formen.find(f => f.art === 't').an, Z.formen[0].id); K.loesche(Q, [a]); assert.ok(!Q.formen.includes(t));
});
test('Klausurfassung enthält keine Vorlagen, DaStruDraw.html ist aktuell gebaut', () => { assert.ok(!html.includes('VORLAGEN')); const v = lies('DaStruDraw.html'); assert.ok(v.includes(kern) && v.includes(lies('vorlagen/kern.js')) && v.includes(lies('vorlagen/oberflaeche.js'))); });
test('Beide Fassungen heißen richtig, bieten sich selbst zum Herunterladen an und brauchen dafür keine weitere Datei', () => {
  for (const [datei, name, lade] of [['DaStruDraw-Klausur.html', 'DaStruDraw Klausur', 'DaStruDraw-Klausur.html'], ['DaStruDraw.html', 'DaStruDraw', 'DaStruDraw.html']]) { const t = lies(datei); assert.ok(t.includes(`<title>${name}</title>`)); assert.ok(t.includes(`href="${datei}" download="${lade}"`)); assert.ok(!/<script[^>]+src=|<link rel="(stylesheet|icon)" href="(?!data:)/.test(t)); }
  assert.ok(!html.includes('DaStruDraw.html'));
});
