'use strict';
/* ---------- Vorlagen: erzeugen aus Werten eine fertige Zeichnung ----------
   Jede Vorlage bekommt (o, mass) und liefert { formen, linien } mit gewöhnlichen Formen, die sich danach frei ändern lassen.
   Gemeinsame Angaben: o.werte (Liste von Texten), o.namen (Beschriftungen zeigen), o.op ('' | 'ein' | 'aus'), o.neu (neuer Wert), o.pos (ab 1) */
const NEU = '#1f6fb2', WEG = '#7c8899', TIEF = n => String(n).replace(/\d/g, z => '₀₁₂₃₄₅₆₇₈₉'[z]);
function bauer(mass) {
  const Q = leer(); let n = 0; const id = () => 'v' + ++n;
  const f = (art, x, y, b, h, text = '', mehr = {}) => { const o = { id: id(), art, x, y, b, h, text, gr: 16, linie: SCHWARZ, fuell: '#ffffff', strich: false, in: null, ...mehr }; Q.formen.push(o); return o; };
  /* freier Text, Mitte bei (x, y); an: Form, mit der er wandert */
  const text = (t, x, y, an, mehr = {}) => { const gr = mehr.gr ?? 14, z = t.split('\n'), b = Math.max(20, ...z.map(s => mass(s, gr) + 8)), h = z.length * gr * 1.2 + 6; return f('t', x - b / 2, y - h / 2, b, h, t, { gr, ...(an ? { an: an.id } : {}), ...mehr }); };
  const nummer = (k, x, y, an) => f('k', x - 11, y - 11, 22, 22, String(k), { gr: 14, linie: NEU, an: an.id });
  const linie = (von, nach, mehr = {}) => { const e = p => p.id ? { f: p.id } : { x: p.x, y: p.y }, l = { id: id(), von: e(von), nach: e(nach), knicke: [], spitze: 'e', punkt: false, strich: false, linie: SCHWARZ, text: '', gr: 16, ...mehr }; if (!l.kreuz) delete l.kreuz; Q.linien.push(l); return l; };
  return { Q, f, text, nummer, linie };
}
/* gemeinsame Feldgröße, damit alle Felder gleich aussehen */
function feldmass(werte, mass, klein, gross, hoch) {
  const wort = Math.max(0, ...werte.flatMap(t => t.split(/\s+/)).map(w => mass(w, 16))), b = Math.ceil(Math.max(klein, wort + 14, Math.min(gross, Math.max(0, ...werte.map(t => mass(t, 16))) + 24)));
  return { b, h: Math.ceil(Math.max(hoch, ...werte.map(t => zeilen(t, b - 12, 16, mass).length * 19.2 + 10))) };
}

function vorlageArray(o, mass) {
  const { Q, f, text } = bauer(mass), { b, h } = feldmass(o.werte, mass, 60, 160, 50), n = o.werte.length, a = f('r', 0, 0, b * n, h);
  o.werte.forEach((t, i) => { const z = f('r', i * b, 0, b, h, t, { in: a.id }); if (o.namen) text(String(i), i * b + b / 2, h + 16, z); });
  if (o.namen) text('Index', -34, h + 16, a); return Q;
}

function vorlageListe(o, mass) {
  const { Q, f, text, nummer, linie } = bauer(mass), n = o.werte.length, op = o.op, ZB = 74, LUECKE = 64;
  const { b, h } = feldmass([...o.werte, ...(op === 'ein' ? [o.neu] : [])], mass, 90, 170, 52), W = b + ZB, pro = op ? Infinity : Math.max(1, o.pro ?? 4), anker = o.anker !== false || !!op, y0 = anker ? 104 : 0;
  const pos = Math.max(1, Math.min(op === 'ein' ? n + 1 : n, o.pos ?? 1)), blau = { linie: NEU };
  const knoten = (x, y, t, ende, name, stil = {}, nx = W / 2) => { const a = f('r', x, y, W, h, '', stil); f('r', x, y, b, h, t, { in: a.id, ...stil }); const z = f('r', x + b, y, ZB, h, ende ? 'Zeiger\n(NULL)' : 'Zeiger', { gr: 14, in: a.id, ...stil }); if (o.namen) text(name, x + nx, y + h + 15, a, stil.linie ? { linie: stil.linie } : {}); return { a, z, x, y, m: x + W / 2 }; };
  const amEnde = i => i === n - 1 && !(op === 'ein' && pos === n + 1) || op === 'aus' && pos === n && i === n - 2;
  const K = o.werte.map((t, i) => { const spalte = pro === Infinity ? i : i % pro, zeile = pro === Infinity ? 0 : Math.floor(i / pro); return knoten(spalte * (W + LUECKE), y0 + zeile * (h + 76), t, amEnde(i), `${i ? 'Knoten' : 'Listenkopf'} K${TIEF(i + 1)}`, op === 'aus' && i === pos - 1 ? { strich: true, linie: WEG } : {}, op === 'ein' && i === pos - 2 && pos <= n ? b / 2 : W / 2); }); // Name unter die Daten, wenn am Zeiger ein Pfeil nach unten geht
  const letzterWeg = op === 'aus' && n === 1, A = anker ? f('r', b / 2 - 45, 0, 90, 44, letzterWeg ? 'Anker\n(NULL)' : 'Anker', { gr: letzterWeg ? 14 : 16 }) : null;
  if (A) linie(A, K[0].a, { punkt: true, kreuz: !!op && pos === 1 });
  for (let i = 0; i + 1 < n; i++) {
    const v = K[i], w = K[i + 1], l = linie(v.z, w.a, { punkt: true, kreuz: op === 'ein' && pos === i + 2 || op === 'aus' && pos === i + 2 });
    if (w.y > v.y) { const re = v.x + W + 24, m = v.y + h + 44; l.knicke = [{ x: re, y: v.y + h / 2 }, { x: re, y: m }, { x: w.x - 28, y: m }, { x: w.x - 28, y: w.y + h / 2 }]; }
  }
  if (op === 'ein') {
    const amSchluss = pos === n + 1, erster = pos === 1, x = amSchluss ? n * (W + LUECKE) : K[pos - 1].x - LUECKE / 2 - W / 2, N = knoten(x, amSchluss ? y0 : y0 + h + 92, o.neu, amSchluss, 'neuer Knoten', blau);
    nummer(1, amSchluss ? N.x + 11 : N.x - 20, amSchluss ? N.y - 20 : N.y + h / 2, N.a);
    if (amSchluss) nummer(2, N.x + b + ZB / 2, N.y - 20, N.a); else linie(N.z, K[pos - 1].a, { punkt: true, nr: 2, ...blau });
    if (erster) linie(A, N.a, { punkt: true, nr: 3, ...blau, knicke: [{ x: N.m, y: 22 }] }); else linie(K[pos - 2].z, N.a, { punkt: true, nr: 3, ...blau });
  }
  if (op === 'aus') {
    if (letzterWeg) nummer(1, A.x + 112, 22, A);
    else if (pos === 1) linie(A, K[1].a, { punkt: true, nr: 1, ...blau, knicke: [{ x: K[1].m, y: 22 }] });
    else if (pos === n) nummer(1, K[n - 2].x + b + ZB / 2, y0 - 20, K[n - 2].a);
    else linie(K[pos - 2].z, K[pos].a, { punkt: true, nr: 1, ...blau, knicke: [{ x: K[pos - 2].x + b + ZB / 2, y: y0 - 34 }, { x: K[pos].m, y: y0 - 34 }] });
  }
  return Q;
}

function vorlageStapel(o, mass) { // zuerst eingegeben liegt unten
  const { Q, f, text, linie } = bauer(mass), alle = [...o.werte, ...(o.op === 'ein' ? [o.neu] : [])], { b, h } = feldmass(alle, mass, 110, 200, 38), H = h + 6, drin = o.op === 'aus' ? o.werte.slice(0, -1) : o.werte, oben = -Math.max(1, o.werte.length + (o.op === 'ein' ? 1 : 0)) * H - 14;
  linie({ x: -8, y: oben }, { x: b + 8, y: oben }, { spitze: '', knicke: [{ x: -8, y: 0 }, { x: b + 8, y: 0 }] });
  drin.forEach((t, i) => f('r', 0, -(i + 1) * H, b, h, t)); if (o.namen) text('Stapel', b / 2, 20);
  if (o.op) {
    const y = oben - 30 - h, blau = { linie: NEU }, E = f('r', b + 60, y, b, h, o.op === 'ein' ? o.neu : o.werte.at(-1), blau), knicke = [{ x: b / 2, y: y + h / 2 }], frei = { x: b / 2, y: -drin.length * H - 8 };
    if (o.op === 'ein') linie(E, frei, { knicke, ...blau }); else linie(frei, E, { knicke, ...blau });
    if (o.namen) text(o.op === 'ein' ? `PUSH("${o.neu}")` : 'POP()', b + 60 + b / 2, y + h + 15, E, blau);
  }
  return Q;
}

function vorlageSchlange(o, mass) { // zuerst eingegeben steht rechts, also vorne
  const { Q, f, text, linie } = bauer(mass), alle = [...o.werte, ...(o.op === 'ein' ? [o.neu] : [])], { b, h } = feldmass(alle, mass, 70, 160, 56), B = b + 8, drin = o.op === 'aus' ? o.werte.slice(1) : o.werte, n = Math.max(1, drin.length), breit = n * B - 8, blau = { linie: NEU };
  drin.forEach((t, i) => f('r', (n - 1 - i) * B, 0, b, h, t)); linie({ x: -10, y: h + 12 }, { x: breit + 14, y: h + 12 });
  if (o.namen) { if (n > 1) text('hinten', b / 2, h + 30); text('vorne', breit - b / 2, h + 30); }
  if (o.op) {
    const E = f('r', o.op === 'ein' ? -b - 90 : breit + 90, 0, b, h, o.op === 'ein' ? o.neu : o.werte[0], blau); if (o.op === 'ein') linie(E, { x: -14, y: h / 2 }, blau); else linie({ x: breit + 14, y: h / 2 }, E, blau);
    if (o.namen) text(o.op === 'ein' ? `ENQUEUE("${o.neu}")` : 'DEQUEUE()', E.x + b / 2, -16, E, blau);
  }
  return Q;
}

/* Zahlen nach Größe, alles andere alphabetisch */
function vergleiche(a, b) { const z = t => /^[-+]?\d+([.,]\d+)?$/.test(t) ? +t.replace(',', '.') : NaN, x = z(a), y = z(b); return Number.isNaN(x) || Number.isNaN(y) ? a.localeCompare(b, 'de') : x - y; }
/* sortiert: der Reihe nach als Suchbaum einfügen; sonst Ebene für Ebene, leere Felder bleiben frei */
function baumAus(werte, sortiert) {
  const hinweise = []; let w = null;
  if (sortiert) for (const t of werte.map(s => s.trim()).filter(Boolean)) {
    const neu = { t, l: null, r: null }; if (!w) { w = neu; continue; }
    for (let k = w; ;) { const v = vergleiche(t, k.t); if (!v) { hinweise.push(`„${t}“ kommt doppelt vor und steht nur einmal im Baum.`); break; } const s = v < 0 ? 'l' : 'r'; if (!k[s]) { k[s] = neu; break; } k = k[s]; }
  } else {
    const k = werte.map(s => s.trim() ? { t: s.trim(), l: null, r: null } : null); w = k[0] ?? null;
    k.forEach((e, i) => { if (!e || !i) return; const p = k[(i - 1) >> 1]; if (p) p[i % 2 ? 'l' : 'r'] = e; else { hinweise.push(`„${e.t}“ hängt in der Luft: Das Feld darüber ist leer.`); k[i] = null; } });
  }
  return { w, hinweise };
}
const kreisMass = (werte, mass) => { const d = 46; return Math.max(d, ...werte.map(t => { const g = { art: 'k', x: 0, y: 0, b: d, h: d, text: t, gr: 16, in: null }; passeAn({ formen: [g], linien: [] }, g, mass); return Math.ceil(g.b); })); };
function vorlageBaum(o, mass) {
  const { Q, f, text, linie } = bauer(mass), { w, hinweise } = baumAus(o.werte, o.sortiert !== false), d = kreisMass(o.werte, mass), dx = d * .72, dy = d + 38; let x = 0, tiefe = 0;
  const lege = (k, e) => { tiefe = Math.max(tiefe, e + 1); if (k.l) lege(k.l, e + 1); k.f = f('k', x++ * dx, e * dy, d, d, k.t); if (k.r) lege(k.r, e + 1); }, verbinde = k => { for (const c of [k.l, k.r]) if (c) { linie(k.f, c.f, { spitze: '' }); verbinde(c); } };
  if (w) { lege(w, 0); verbinde(w); if (o.namen) for (let e = 0; e < tiefe; e++) text(`Höhe ${e + 1}`, -58, e * dy + d / 2, null, { gr: 16 }); }
  Q.hinweise = hinweise; return Q;
}

/* "A-B 5, B->C" → [{ a, b, art: '-' | '>' | '<>', wert }]; Namen müssen in der Liste stehen */
function leseKanten(t, namen) {
  const kanten = [], hinweise = [], klein = s => s.trim().toLowerCase(), finde = s => namen.findIndex(n => n.trim() && klein(n) === klein(s));
  const teile = t.split(/[;\n]|,(?=[^,;\n]*[-–—→←↔<>])/).map(s => s.replace(/,\s*$/, '').trim()).filter(Boolean), sorten = namen.map((n, i) => [n.trim(), i]).filter(([n]) => n).sort((a, b) => b[0].length - a[0].length);
  for (const s of teile) {
    let k = null;
    for (const m of s.matchAll(/<-+>|-+>|<-+|[-–—→←↔<>]/g)) {
      const a = finde(s.slice(0, m.index)), rest = s.slice(m.index + m[0].length).trim(); if (a < 0) continue;
      const z = sorten.find(([n]) => klein(rest).startsWith(n.toLowerCase()) && (rest.length === n.length || /[\s:=(]/.test(rest[n.length]))); if (!z || z[1] === a) continue;
      const wert = rest.slice(z[0].length).replace(/^[\s:=(]+|[\s)]+$/g, ''), hin = /[>→↔]/.test(m[0]), her = /[<←↔]/.test(m[0]);
      k = hin && her ? { a, b: z[1], art: '<>', wert } : her ? { a: z[1], b: a, art: '>', wert } : { a, b: z[1], art: hin ? '>' : '-', wert }; break;
    }
    if (!k) { hinweise.push(`„${s}“ verstehe ich nicht. Schreibe zum Beispiel ${namen[0] || 'A'}-${namen[1] || 'B'}.`); continue; }
    const alt = kanten.find(e => e.a === k.a && e.b === k.b || e.a === k.b && e.b === k.a);
    if (!alt) kanten.push(k); else if (alt.art === '>' && k.art === '>' && alt.a !== k.a) { if (alt.wert === k.wert) alt.art = '<>'; else if (!kanten.some(e => e !== alt && e.a === k.a && e.b === k.b)) kanten.push(k); } else if (alt.a === k.a || alt.art !== '>') { alt.wert = k.wert || alt.wert; }
  }
  return { kanten, hinweise };
}
/* Reihenfolge auf dem Kreis so tauschen, dass sich möglichst wenige Verbindungen kreuzen */
function kreisfolge(n, kanten) {
  const ort = [...Array(n).keys()], preis = () => { let s = 0; kanten.forEach((k, i) => { const [a, b] = [ort[k.a], ort[k.b]].sort((x, y) => x - y); s += Math.min(b - a, n - b + a) / 100; for (let j = 0; j < i; j++) { const c = ort[kanten[j].a], d = ort[kanten[j].b], in1 = c > a && c < b, in2 = d > a && d < b; if (in1 !== in2 && ![a, b].includes(c) && ![a, b].includes(d)) s++; } }); return s; };
  let jetzt = preis(); for (let lauf = 0, besser = true; besser && lauf < 30; lauf++) { besser = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { [ort[i], ort[j]] = [ort[j], ort[i]]; const p = preis(); if (p < jetzt - 1e-9) { jetzt = p; besser = true; } else [ort[i], ort[j]] = [ort[j], ort[i]]; } }
  return ort;
}
function vorlageGraph(o, mass) {
  const { Q, f, linie } = bauer(mass), namen = o.werte.map(s => s.trim()), { kanten, hinweise } = leseKanten(o.kanten ?? '', namen), da = namen.map((t, i) => i).filter(i => namen[i]), n = da.length, nr = new Map(da.map((i, k) => [i, k])), d = kreisMass(namen, mass);
  const ort = kreisfolge(n, kanten.map(k => ({ a: nr.get(k.a), b: nr.get(k.b) }))), r = n < 2 ? 0 : n === 2 ? d + 35 : Math.max(d * 1.7, (d + 56) / 2 / Math.sin(Math.PI / n)), start = n === 2 ? Math.PI : n === 4 ? -Math.PI * 3 / 4 : -Math.PI / 2;
  const F = da.map((_, k) => { const w = start + ort[k] * 2 * Math.PI / Math.max(1, n); return f('k', Math.round(r * Math.cos(w)) - d / 2, Math.round(r * Math.sin(w)) - d / 2, d, d, namen[da[k]]); });
  const L = kanten.map(k => { const a = F[nr.get(k.a)], b = F[nr.get(k.b)], l = linie(a, b, { spitze: { '-': '', '>': 'e', '<>': 'be' }[k.art], text: k.wert }); if (kanten.some(e => e !== k && e.a === k.b && e.b === k.a)) { const p = mitte(a), q = mitte(b), s = Math.hypot(q.x - p.x, q.y - p.y); l.knicke = [{ x: (p.x + q.x) / 2 - (q.y - p.y) / s * 20, y: (p.y + q.y) / 2 + (q.x - p.x) / s * 20 }]; } return l; });
  /* Zahlen an Verbindungen so verschieben, dass sie weder aufeinander noch auf anderen Linien liegen */
  const belegt = []; for (const l of L) if (l.text) {
    const p = punkte(Q, l), guete = t => { const m = wegPunkt(p, t); return Math.min(...belegt.map(q => Math.hypot(q.x - m.x, q.y - m.y) / 30), ...L.filter(e => e !== l).map(e => { const q = punkte(Q, e); return Math.min(...q.slice(1).map((z, i) => abstand(m, q[i], z))) / 16; }), 1); };
    const t = [.5, .4, .6, .35, .65, .3, .7, .25, .75].reduce((a, b) => guete(b) > guete(a) + .05 ? b : a); if (t !== .5) l.ort = t; belegt.push(wegPunkt(p, t));
  }
  Q.hinweise = hinweise; return Q;
}
const VORLAGEN = { array: vorlageArray, liste: vorlageListe, stapel: vorlageStapel, schlange: vorlageSchlange, baum: vorlageBaum, graph: vorlageGraph };
