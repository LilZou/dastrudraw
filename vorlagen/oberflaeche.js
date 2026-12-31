'use strict';
/* ---------- Vorlagen: Fenster mit Vorschau ---------- */
const VART = {
  liste: { name: 'Liste', bild: '<path d="M2 9h14v10H2zM11 9v10M16 14h11M24 11l3 3-3 3M28 9h14v10H28zM37 9v10"/>', titel: 'Daten der Knoten', max: 16, op: ['Fertige Liste', 'Einfügen', 'Löschen'], namen: 'Knoten beschriften' },
  array: { name: 'Array', bild: '<path d="M2 9h40v10H2zM12 9v10M22 9v10M32 9v10"/>', titel: 'Inhalt der Felder', max: 20, null: true, namen: 'Index anzeigen' },
  stapel: { name: 'Stapel', bild: '<path d="M12 3v22h20V3M15 18h14v4H15zM15 11h14v4H15z"/>', titel: 'Elemente', max: 12, op: ['Fertiger Stapel', 'PUSH', 'POP'], namen: 'Beschriften' },
  schlange: { name: 'Schlange', bild: '<path d="M4 5h8v13H4zM16 5h8v13h-8zM28 5h8v13h-8zM2 23h38M37 20l3 3-3 3"/>', titel: 'Elemente', max: 12, op: ['Fertige Schlange', 'ENQUEUE', 'DEQUEUE'], namen: 'Beschriften' },
  baum: { name: 'Baum', bild: '<circle cx="22" cy="6" r="4"/><circle cx="11" cy="21" r="4"/><circle cx="33" cy="21" r="4"/><path d="M20 10l-7 8M24 10l7 8"/>', titel: 'Inhalt der Knoten', max: 31, namen: 'Höhen anzeigen' },
  graph: { name: 'Graph', bild: '<circle cx="8" cy="7" r="4"/><circle cx="34" cy="7" r="4"/><circle cx="21" cy="22" r="4"/><path d="M12 7h18M11 10l7 9M31 10l-7 9"/>', titel: 'Namen der Knoten', max: 14 } };
const VS = { art: 'liste',
  liste: { werte: ['Anna', 'Ben', 'Cem'], namen: true, anker: true, pro: 4, op: '', neu: 'Neu', pos: 2 }, array: { werte: ['12', '7', '25', '3', '18'], namen: true }, stapel: { werte: ['A', 'B', 'C'], namen: true, op: '', neu: 'D' }, schlange: { werte: ['A', 'B', 'C'], namen: true, op: '', neu: 'D' },
  baum: { werte: ['8', '3', '10', '1', '6', '14'], sortiert: true, namen: false }, graph: { werte: ['A', 'B', 'C', 'D', 'E'], kanten: 'A-B 3, B-C 2, B-D 1, C-E 4, D-E 1' } };
const vjetzt = () => VORLAGEN[VS.art](VS[VS.art], mass), vel = (tag, mehr = {}, ...k) => { const e = Object.assign(document.createElement(tag), mehr); e.append(...k); return e; };
const vzaehler = (name, wert, von, bis, tun) => { const z = (t, n, d) => { const b = vel('button', { type: 'button', textContent: t, disabled: wert + d < von || wert + d > bis, onclick: () => tun(wert + d) }); b.setAttribute('aria-label', `${name}: ${n}`); return b; }; return vel('div', { className: 'zaehler' }, z('−', 'einer weniger', -1), vel('output', { textContent: wert }), z('+', 'einer mehr', 1)); };
function vschau() {
  const Q = vjetzt(), g = grenzen(Q, mass), h = Q.hinweise ?? []; $('vbild').setAttribute('viewBox', `${g.x} ${g.y} ${Math.max(g.b, 260)} ${Math.max(g.h, 160)}`); $('vbild').innerHTML = inhalt(Q, mass); $('vhinweis').hidden = !h.length; $('vhinweis').textContent = h.slice(0, 2).join(' '); $('vein').disabled = !Q.formen.length;
}
function vfelder(fokus) {
  const s = VS[VS.art], a = VART[VS.art], neu = f => { vfelder(f); vschau(); }, felder = $('vfelder'), hoehe = felder.scrollTop;
  const anzahl = n => { while (s.werte.length < n) s.werte.push(VS.art === 'graph' ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(b => !s.werte.includes(b)) : ''); s.werte.length = n; }, haken = (k, t) => { const i = vel('input', { type: 'checkbox', checked: s[k], onchange: () => { s[k] = i.checked; neu(); } }); return vel('label', { className: 'haken' }, i, t); };
  const reihe = (name, l, jetzt, tun) => { const r = vel('div', { className: 'wahlreihe' }, ...l.map(([w, t]) => { const b = vel('button', { type: 'button', textContent: t, onclick: () => { tun(w); neu(); } }); b.setAttribute('aria-pressed', w === jetzt); return b; })); r.setAttribute('role', 'group'); r.setAttribute('aria-label', name); return r; };
  const eingaben = s.werte.map((w, i) => { const nr = a.null ? i : i + 1, e = vel('input', { type: 'text', value: w, spellcheck: false, autocomplete: 'off', oninput: () => {
      /* mehrere Werte auf einmal: 3, 8, 15 füllt die nächsten Felder */
      const teile = e.value.split(/[,;\n\t]\s*/); if (teile.length > 1 && !/^\d+,\d*$/.test(e.value)) { teile.forEach((t, k) => { if (i + k < a.max) { if (i + k >= s.werte.length) s.werte.push(''); s.werte[i + k] = t.trim(); } }); neu(Math.min(i + teile.length, a.max) - 1); return; } s.werte[i] = e.value; vschau(); },
    onkeydown: v => { if (v.key !== 'Enter' || v.isComposing) return; v.preventDefault(); if (i + 1 >= s.werte.length && i + 1 < a.max) { anzahl(i + 2); neu(i + 1); } else felder.querySelectorAll('.wert input')[i + 1]?.focus(); } }); e.setAttribute('aria-label', `Wert ${nr}`); return vel('label', { className: 'wert' }, vel('span', { textContent: nr }), e); });
  const teile = [];
  if (a.op) teile.push(reihe('Was soll das Bild zeigen?', a.op.map((t, i) => [['', 'ein', 'aus'][i], t]), s.op, w => s.op = w));
  if (VS.art === 'baum') teile.push(reihe('Aufbau', [[true, 'Suchbaum'], [false, 'Frei angeordnet']], s.sortiert, w => s.sortiert = w));
  teile.push(vel('section', {}, vel('div', { className: 'kopfzeile' }, vel('h2', { textContent: a.titel }), vzaehler('Anzahl', s.werte.length, 1, a.max, n => { anzahl(n); neu(); })), vel('div', { className: 'werte' }, ...eingaben),
    vel('p', { textContent: VS.art === 'baum' ? s.sortiert ? 'Die Werte werden der Reihe nach einsortiert: Kleinere kommen nach links, größere nach rechts.' : 'Von oben nach unten, je Ebene von links nach rechts. Ein leeres Feld lässt den Platz frei.' : ({ stapel: 'Nummer 1 wurde zuerst abgelegt und liegt unten. ', schlange: 'Nummer 1 war zuerst da und steht vorne. ' }[VS.art] ?? '') + 'Mit Enter geht es zum nächsten Feld. Du kannst auch mehrere Werte mit Komma eingeben.' })));
  if (s.op) { // Position und neuer Wert
    const sek = vel('section', {}, vel('h2', { textContent: a.op[s.op === 'ein' ? 1 : 2] })), n = s.werte.length;
    if (s.op === 'ein') { const e = vel('input', { type: 'text', value: s.neu, spellcheck: false, autocomplete: 'off', oninput: () => { s.neu = e.value; vschau(); } }); sek.append(vel('label', { className: 'zeile' }, 'Neuer Wert', e)); }
    if (VS.art === 'liste') { const bis = s.op === 'ein' ? n + 1 : n; s.pos = Math.max(1, Math.min(bis, s.pos)); sek.append(vel('div', { className: 'zeile' }, s.op === 'ein' ? 'Wird Knoten Nummer' : 'Knoten Nummer', vzaehler('Nummer', s.pos, 1, bis, w => { s.pos = w; neu(); }))); }
    else if (s.op === 'aus') sek.append(vel('p', { textContent: VS.art === 'stapel' ? 'Entnommen wird das oberste Element.' : 'Entnommen wird das vorderste Element.' }));
    teile.push(sek);
  }
  if (VS.art === 'graph') { const t = vel('textarea', { value: s.kanten, spellcheck: false, autocapitalize: 'off', oninput: () => { s.kanten = t.value; vschau(); } }); t.setAttribute('aria-label', 'Kanten'); teile.push(vel('section', {}, vel('h2', { textContent: 'Kanten' }), t, vel('p', { textContent: 'A-B verbindet A und B, A->B zeichnet einen Pfeil. Ein Gewicht schreibst du dahinter: A-B 5. Trenne mit Komma oder neuer Zeile.' }))); }
  const mehr = vel('section', {}); if (a.namen) mehr.append(haken('namen', a.namen));
  if (VS.art === 'liste' && !s.op) mehr.append(haken('anker', 'Anker zeichnen'), vel('div', { className: 'zeile' }, 'Knoten pro Zeile', vzaehler('Knoten pro Zeile', s.pro, 1, 10, w => { s.pro = w; neu(); }))); if (mehr.childElementCount) teile.push(mehr);
  felder.replaceChildren(...teile); felder.scrollTop = hoehe; if (fokus !== undefined) { const e = felder.querySelectorAll('.wert input')[fokus]; e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); }
}
function varten() { for (const b of $('varten').children) b.setAttribute('aria-pressed', b.dataset.a === VS.art); vfelder(); $('vfelder').scrollTop = 0; vschau(); }
for (const [k, a] of Object.entries(VART)) { const b = vel('button', { type: 'button', innerHTML: `<svg viewBox="0 0 44 28" aria-hidden="true">${a.bild}</svg>${a.name}`, onclick: () => { VS.art = k; varten(); } }); b.dataset.a = k; $('varten').append(b); }
$('vorlage').onclick = () => { beendeText(); setzeWerkzeug('wahl'); varten(); $('vorlagen').showModal(); $('varten').querySelector('[aria-pressed=true]').focus(); };
$('vab').onclick = () => $('vorlagen').close();
$('vein').onclick = () => {
  const Q = vjetzt(), q = grenzen(Q, mass), leerBlatt = !D.formen.length && !D.linien.length, g = grenzen(D, mass), auf5 = w => Math.round(w / 5) * 5; $('vorlagen').close();
  /* unter das Vorhandene, linksbündig */
  wahl = kopiere(Q, [...Q.formen.filter(f => f.in === null && !f.an).map(f => f.id), ...Q.linien.map(l => l.id)], D, leerBlatt ? 0 : auf5(g.x - q.x), leerBlatt ? 0 : auf5(g.y + g.h + 40 - q.y), neueId); merke(); $('alles').click();
};
/* Zusätzliche Eigenschaften für Pfeile: Nummer und durchgestrichen */
function vlinien(L, gruppe, knopf) {
  const alle = D.linien.map(l => l.nr ?? 0), an = L.every(l => l.nr), eine = L.length === 1 && an ? L[0] : null, schritt = d => () => { eine.nr = Math.max(1, Math.min(99, eine.nr + d)); merke(); };
  gruppe('Nummer', knopf('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 9.500l2.500-2v9"/></svg>', an ? 'Nummer entfernen' : 'Nummerieren', () => { if (an) L.forEach(l => delete l.nr); else { let n = Math.max(0, ...alle); L.forEach(l => l.nr ??= Math.min(99, ++n)); } merke(); }, an), ...(eine ? [knopf('−', 'Kleinere Nummer', schritt(-1)), knopf('+', 'Größere Nummer', schritt(1))] : []));
  const x = L.every(l => l.kreuz); gruppe('', knopf('<svg viewBox="0 0 24 24"><path d="M2 12h20" /><path d="M7 7l10 10M17 7L7 17" stroke="#c62828" stroke-width="2.6"/></svg>', 'Durchstreichen', () => { L.forEach(l => { if (x) delete l.kreuz; else l.kreuz = true; }); merke(); }, x));
}
