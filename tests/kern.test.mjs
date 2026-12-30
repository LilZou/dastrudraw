// Aufruf: node --test tests/*.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../dastrudraw.html', import.meta.url), 'utf8'), kern = html.match(/<script id="kern">([\s\S]*?)<\/script>/)[1];
const K = new Function(kern + '\nreturn { leer, form, familie, kette, reihenfolge, ordneEin, verschiebe, loesche, kopiere, randpunkt, punkte, formAn, linieAn, zeilen, passeAn, alsSvg, ausSvg, raste, wegMitte, textFeld };')();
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
  const D = { formen: [F('a', 'r', 0, 0, 100, 40, { text: 'x < y & "z" &lt;' }), F('b', 'r', 0, 0, 50, 40, { in: 'a' })], linien: [L('l', { f: 'b' }, { x: 200, y: 5.5 }, { text: '7', knicke: [{ x: 90, y: 90 }], punkt: true })] };
  assert.deepEqual(K.ausSvg(K.alsSvg(D, mass)), D); assert.ok(!/NaN|undefined/.test(K.alsSvg(D, mass))); assert.throws(() => K.ausSvg('<svg/>'), /nicht mit DaStruDraw/);
  const boese = K.ausSvg(`<metadata id="dastrudraw">${JSON.stringify({ formen: [F('a', 'r', 0, 0, 9, 9, { linie: '"/><script>', in: 'a' })], linien: [L('l', { f: 'weg' }, { f: 'a' })] })}</metadata>`); assert.equal(boese.formen[0].linie, '#1d2433'); assert.equal(boese.formen[0].in, null); assert.equal(boese.linien.length, 0);
});
test('Oberfläche nennt keine Fachbegriffe, die in Prüfungen gefragt sind', () => { const sichtbar = html.replace(/<script id="kern">[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '').replace(/\/\/ .*/g, ''); for (const w of ['Knoten', 'Zeiger', 'Anker', 'NULL', 'Listenkopf', 'Wurzel', 'Blatt', 'Kante', 'Graph', 'Stapel', 'Schlange', 'Binär']) assert.ok(!sichtbar.includes(w), w); });
test('Text im äußeren Rechteck steht neben dem inneren, beide wachsen gemeinsam', () => {
  const D = { formen: [F('p', 'r', 0, 0, 150, 40, { text: 'Donaudampfschifffahrt und mehr und mehr' }), F('a', 'r', 90, 0, 60, 40, { in: 'p' })], linien: [] }, [p, a] = D.formen; assert.equal(K.textFeld(D, p).seite, 'l'); K.passeAn(D, p, mass);
  const s = K.textFeld(D, p); assert.equal(s.seite, 'l'); assert.ok(s.b >= mass('Donaudampfschifffahrt', 16) + 12); assert.equal(a.x + a.b, p.x + p.b); assert.equal(a.h, p.h); assert.equal(a.y, p.y); assert.ok(p.h > 40);
});
