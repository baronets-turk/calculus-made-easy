import { createRequire } from 'node:module';
import { join } from 'node:path';
import { root, read, loadLessons, chapterText, languages } from './load.mjs';

const require = createRequire(import.meta.url);
const katex = require(join(root, 'node_modules', 'katex'));
require(join(root, 'src', 'expr.js'));
const Expr = globalThis.Expr;

const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const MATH_RE = /\\begin\{(align\*|alignat\*|aligned|equation\*|gather\*)\}[\s\S]*?\\end\{\1\}|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$]+\$/g;
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function checkMath(where, html) {
  for (const m of String(html).matchAll(MATH_RE)) {
    let src = m[0], display = true;
    if (src[0] === '$') { src = src.slice(1, -1); display = false; }
    else if (src.startsWith('\\(')) { src = src.slice(2, -2); display = false; }
    else if (src.startsWith('\\[')) src = src.slice(2, -2);
    try { katex.renderToString(unesc(src), { displayMode: display, throwOnError: true, strict: 'ignore' }); }
    catch (e) { err(where, `KaTeX: ${e.message.split('\n')[0]} in ${src.slice(0, 80)}`); }
  }
}
function walkStrings(obj, fn, path = '') {
  if (typeof obj === 'string') return fn(obj, path);
  if (Array.isArray(obj)) return obj.forEach((x, i) => walkStrings(x, fn, `${path}[${i}]`));
  if (obj && typeof obj === 'object') for (const k in obj) if (typeof obj[k] !== 'function') walkStrings(obj[k], fn, `${path}.${k}`);
}

const { lessons, glossary, autoterms, files } = loadLessons();
const ids = new Set();
for (const term of autoterms) if (!glossary[term[1]]) err('autoterm', `“${term[1]}” has no glossary entry`);
for (const k in glossary) walkStrings(glossary[k], s => checkMath(`glossary ${k}`, s));
for (const x of languages().filter(x => x !== 'en')) for (const k in glossary) { const g = glossary[k]; if (typeof g === 'string' || !(x in g) || !(g.term && g.term[x])) err(`glossary ${k}`, `no “${x}” definition or term name`); }

const only = process.argv.slice(2);
for (const l of lessons) {
  if (only.length && !only.includes(l.chapter)) continue;
  const where = `${files[l.id]} (${l.id})`;
  if (ids.has(l.id)) err(where, 'duplicate id'); ids.add(l.id);
  walkStrings(l, (s, p) => {
    checkMath(`${where} ${p}`, s);
    for (const m of s.matchAll(/\[\[([^\]|]+)/g)) if (!glossary[m[1].trim().toLowerCase()]) err(`${where} ${p}`, `glossary term [[${m[1]}]] is not defined`);
  });
  const others = languages().filter(x => x !== 'en' && l.chapter && chapterText(x, l.chapter));
  if (others.length) {
    const VIS = new Set(['title', 'summary', 'part', 'caption', 'q', 'hint', 'explain', 'placeholder', 'text', 'why', 'label', 'printAnswer']);
    const prose = s => /[A-Za-z][a-z]{2,}/.test(String(s).replace(MATH_RE, '').replace(/<[^>]+>/g, '').replace(/\[\[[^\]]*\]\]/g, ''));
    const walk = (o, p, field) => {
      if (typeof o === 'string') { if (VIS.has(field) && prose(o)) err(`${where} ${p}`, `not translated (${others.join(', ')}): ${o.slice(0, 50)}`); return; }
      if (!o || typeof o !== 'object' || o instanceof RegExp) return;
      if (!Array.isArray(o) && 'en' in o) { for (const x of others) if (!(x in o)) err(`${where} ${p}`, `missing “${x}”`); return; }
      if (Array.isArray(o)) return o.forEach((x, i) => walk(x, `${p}[${i}]`, field));
      for (const k in o) if (typeof o[k] !== 'function') walk(o[k], `${p}.${k}`, field === 'notes' || field === 'key' ? field : k);
    };
    walk(l, '', '');
    l.blocks.forEach((b, i) => ['notes', 'key'].forEach(f => b[f] && Object.entries(b[f]).forEach(([id, v]) => { if (typeof v === 'string' && prose(v)) err(`${where} block ${i} ${f}.${id}`, `not translated (${others.join(', ')})`); })));
  }
  const blockIds = new Set();
  l.blocks.forEach((b, i) => {
    const bw = `${where} block ${i} (${b.type})`;
    if (b.id) { if (blockIds.has(b.id)) err(bw, `duplicate block id ${b.id}`); blockIds.add(b.id); }
    if (b.type === 'check') {
      if (!b.id) err(bw, 'a check needs an id (progress is saved under it)');
      const r = typeof b.answer === 'number' ? { ok: Number.isFinite(b.answer) } : Expr.check(b.answer, b.answer);
      if (!r.ok) err(bw, `answer “${b.answer}” does not check against itself: ${r.msg}`);
    }
    if (b.type === 'build') {
      if (!b.id) err(bw, 'a build needs an id (progress is saved under it)');
      const r = Expr.check(b.answer, b.answer, Object.assign({ tol: 1e-9, rel: true }, b.check || {}));
      if (!r.ok) err(bw, `answer “${b.answer}” does not check against itself: ${r.msg}`);
      const KEYS = ['sqrt', 'sq', 'pow', 'frac', 'left', 'right', 'back'];
      for (const k of b.keys || []) if (!KEYS.includes(k) && k.length !== 1) err(bw, `unknown key “${k}” (use ${KEYS.join(', ')} or one character)`);
    }
    if (b.type === 'quiz' && !(b.answer >= 0 && b.answer < b.options.length)) err(bw, 'quiz answer index out of range');
  });
  if (!l.chapter) continue;
  const en = chapterText('en', l.chapter);
  for (const lang of languages()) {
    const tx = chapterText(lang, l.chapter);
    const tw = `text/${lang}/${l.chapter}.json`;
    if (!tx) { if (lang === 'en') err(where, `no text/en/${l.chapter}.json`); else err(where, `no ${tw}`); continue; }
    tx.blocks.forEach(b => checkMath(`${tw} ${b.id}`, b.html));
    if (lang === 'en' || !en) continue;
    if (tx.blocks.length !== en.blocks.length) err(tw, `${tx.blocks.length} blocks, English has ${en.blocks.length}`);
    en.blocks.forEach((e, i) => {
      const b = tx.blocks[i];
      if (!b) return;
      for (const k of ['id', 'kind', 'mode', 'set', 'n', 'fig', 'src']) if (b[k] !== e[k]) err(`${tw} ${e.id}`, `${k} is ${JSON.stringify(b[k])}, English has ${JSON.stringify(e[k])}`);
      if (b.kind === 'fig') return;
      const refs = s => [...String(s).matchAll(/data-fig="(f\d+)"/g)].map(m => m[1]).join(',');
      if (refs(b.html) !== refs(e.html)) err(`${tw} ${e.id}`, `figure links ${refs(b.html)} differ from English ${refs(e.html)}`);
      const maths = s => [...unesc(String(s)).matchAll(MATH_RE)].map(m => m[0].replace(/\\text\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '\\text{}').replace(/\s+/g, ''));
      const a = maths(b.html).sort(), c = maths(e.html).sort();
      if (a.join('|') !== c.join('|')) err(`${tw} ${e.id}`, `formulas differ from English (${a.length} vs ${c.length})${a.find((x, j) => x !== c[j]) ? ': ' + a.find((x, j) => x !== c[j]).slice(0, 70) : ''}`);
    });
  }
  const tx = chapterText('en', l.chapter);
  if (!tx) continue;
  const all = tx.blocks, idx = id => all.findIndex(x => x.id === id);
  let cursor = 0;
  const shown = new Set(), figsHere = new Set();
  l.blocks.forEach((b, i) => {
    if (b.type === 'widget' && b.figs) b.figs.forEach(x => figsHere.add(x));
    if (b.type === 'exercises') {
      const ex = all.filter(x => x.set === b.set && x.mode === 'ex' && x.n);
      if (!ex.length) err(`${where} block ${i}`, `exercise set ${b.set} not found in the text`);
      for (const n in b.items || {}) {
        const it = b.items[n];
        if (!ex.find(x => x.n === +n)) err(`${where} exercises ${b.set}`, `item ${n} is not in the text`);
        const r = Expr.check(it.answer, it.answer, it.check || {});
        if (!r.ok) err(`${where} exercises ${b.set}.${n}`, `answer “${it.answer}” does not check against itself: ${r.msg}`);
        for (const k of ['hint']) if (it[k]) checkMath(`${where} exercises ${b.set}.${n}`, it[k]);
      }
      ex.forEach(x => { if (!(b.items || {})[x.n]) warns.push(`${where}: exercise ${b.set}.${x.n} has no answer check`); });
    }
    if (b.type !== 'orig') return;
    const start = b.from ? idx(b.from) : cursor, end = b.to === 'end' ? all.length - 1 : idx(b.to);
    if (start < 0 || end < 0) { err(`${where} block ${i}`, `orig range ${b.from || ''}..${b.to} not found`); return; }
    if (start !== cursor) err(`${where} block ${i}`, `orig starts at ${all[start].id}, but the previous one ended before ${all[cursor] ? all[cursor].id : 'the end'}`);
    if (end < start) err(`${where} block ${i}`, `orig range is empty or backwards (${all[start].id}..${b.to})`);
    for (const id of [...(b.skip || []), ...Object.keys(b.notes || {}), ...Object.keys(b.figs || {})]) { const k = idx(id); if (k < start || k > end) err(`${where} block ${i}`, `${id} is outside this orig range`); }
    for (const [id, tps] of Object.entries(b.tips || {})) for (const tp of [].concat(tps)) {
      const k = idx(id), tw = `${where} block ${i} tips.${id}`;
      if (k < start || k > end) { err(tw, `${id} is outside this orig range`); continue; }
      for (const lg of ['en', 'ru']) {
        const html = String((chapterText(lg, l.chapter)?.blocks.find(x => x.id === id) || {}).html || '');
        const want = tp.text || tp.tex;
        const tex = typeof want === 'string' ? want : (want || {})[lg] || '';
        if (!tex || !html.includes(tex)) err(tw, `${tp.text ? 'words' : 'formula'} “${tex.slice(0, 50)}” not found in the ${lg} text`);
        if (!tp.html || typeof tp.html[lg] !== 'string') err(tw, `no ${lg} text`); else checkMath(tw, tp.html[lg]);
      }
    }
    for (let k = start; k <= end; k++) { if (!(b.skip || []).includes(all[k].id)) shown.add(all[k].id); if (all[k].kind === 'fig' && all[k].fig && !(b.skip || []).includes(all[k].id)) figsHere.add(all[k].fig); }
    cursor = end + 1;
  });
  const isEx = x => x.mode === 'ex' || x.mode === 'ans' || (x.kind === 'h' && (x.set || x.answers));
  while (cursor < all.length && isEx(all[cursor])) cursor++;
  if (cursor < all.length) err(where, `the text of chapter ${l.chapter} is not shown to the end: stops before ${all[cursor].id}`);
  for (const b of all) for (const m of String(b.html).matchAll(/data-fig="(f\d+)"/g)) if (!figsHere.has(m[1])) err(where, `${b.id} refers to Figure ${m[1].slice(1)}, which is neither shown nor replaced by a widget`);
}

for (const w of warns) console.log('warn: ' + w);
if (errors.length) { for (const e of errors) console.log('ERROR ' + e); console.log(`\n${errors.length} error(s).`); process.exit(1); }
console.log(`All good: ${lessons.length} chapters checked.`);
