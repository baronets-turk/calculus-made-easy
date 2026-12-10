(() => {
'use strict';

const LS_KEY = 'calcmadeeasy.v1';
const store = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { s = {}; }
  s.done = s.done || {};
  s.typed = s.typed || {};
  s.last = s.last || null;
  return s;
})();
const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) {} };

/* ---------------- languages ---------------- */
const UI = {
  en: {
    book: 'Calculus Made Easy',
    author: 'Silvanus P. Thompson',
    chapters: 'Chapters', contents: 'Contents', glossary: 'Glossary', terms: 'terms', allTerms: 'All terms →', reference: 'Reference',
    filter: 'Filter terms…', noDef: 'No definition yet.', theme: 'Theme', themeNames: { auto: 'auto', light: 'light', dark: 'dark' },
    chapter: 'Chapter', minutes: 'min', done: 'done', solvedCount: 'exercises and questions solved', saved: 'Progress is saved in this browser',
    start: 'Start reading', cont: 'Continue', printBook: 'Book as PDF',
    checkYourself: 'Check yourself', correct: 'Correct.', notQuite: 'Not quite.', thinkAgain: 'Think again, then try another option.', solved: 'Solved.',
    check: 'Check', showAnswer: 'Show the answer', hideAnswer: 'Hide the answer', hint: 'Hint', answer: 'Answer', thompsonAnswer: "Thompson's answer",
    right: 'Right!', exercises: 'Exercises', try: 'Try it',
    keyNames: { sqrt: 'Square root', sq: 'Square', pow: 'Power', frac: 'Fraction', '(': 'Open bracket', ')': 'Close bracket', '+': 'Plus', '-': 'Minus', '*': 'Times', left: 'Move left', right: 'Move right', back: 'Delete', kbd: 'Phone keyboard (for letters)', '.': 'Decimal point' },
    build: 'Build it', buildEmpty: 'Answer', clear: 'Clear', typeHelp: [['sqrt', '√'], ['^', 'power'], ['/', 'fraction']],
    reset: '↺ Reset', resetTitle: 'Put everything back as it was at the start', failed: 'This figure failed to start: ',
    example: 'Example', back: '← Back', next: 'Next →', figure: 'Figure', answers: 'Answers', blockFailed: 'Block failed: ',
    chComplete: 'Chapter complete.', bookComplete: 'You have finished the book!', onward: 'On to the next one.',
    epigraph: 'What one fool can do, another can.', epigraphSrc: '(Ancient Simian Proverb.)',
    fullTitle: 'Being a very-simplest introduction to those beautiful methods of reckoning which are generally called by the terrifying names of the Differential Calculus and the Integral Calculus.',
  },
  ru: {
    book: 'Математический анализ — это просто',
    author: 'Сильванус Ф. Томпсон',
    chapters: 'Главы', contents: 'Содержание', glossary: 'Словарь', terms: 'терминов', allTerms: 'Все термины →', reference: 'Справка',
    filter: 'Найти термин…', noDef: 'Определения пока нет.', theme: 'Тема', themeNames: { auto: 'авто', light: 'светлая', dark: 'тёмная' },
    chapter: 'Глава', minutes: 'мин', done: 'готово', solvedCount: 'упражнений и вопросов решено', saved: 'Прогресс хранится в этом браузере',
    start: 'Начать читать', cont: 'Продолжить', printBook: 'Книга в PDF',
    checkYourself: 'Проверьте себя', correct: 'Верно.', notQuite: 'Не совсем.', thinkAgain: 'Подумайте ещё и выберите другой вариант.', solved: 'Решено.',
    check: 'Проверить', showAnswer: 'Показать ответ', hideAnswer: 'Скрыть ответ', hint: 'Подсказка', answer: 'Ответ', thompsonAnswer: 'Ответ Томпсона',
    right: 'Правильно!', exercises: 'Упражнения', try: 'Проверь себя',
    keyNames: { sqrt: 'Квадратный корень', sq: 'Квадрат', pow: 'Степень', frac: 'Дробь', '(': 'Открыть скобку', ')': 'Закрыть скобку', '+': 'Плюс', '-': 'Минус', '*': 'Умножить', left: 'Влево', right: 'Вправо', back: 'Удалить', kbd: 'Клавиатура телефона (для букв)', '.': 'Десятичная точка' },
    build: 'Соберите', buildEmpty: 'Ответ', clear: 'Очистить', typeHelp: [['sqrt', '√'], ['^', 'степень'], ['/', 'дробь']],
    reset: '↺ Сначала', resetTitle: 'Вернуть всё как было в начале', failed: 'Рисунок не запустился: ',
    example: 'Пример', back: '← Назад', next: 'Дальше →', figure: 'Рис.', answers: 'Ответы', blockFailed: 'Блок не отрисовался: ',
    chComplete: 'Глава пройдена.', bookComplete: 'Вы дочитали книгу!', onward: 'Дальше — следующая.',
    epigraph: 'Что может сделать один дурак, может и другой.', epigraphSrc: '(Древняя обезьянья пословица.)',
    fullTitle: 'Самое простейшее введение в те прекрасные способы счёта, которые обычно называют устрашающими именами дифференциального и интегрального исчисления.',
  },
};
let lang = 'en';
const t = k => (UI[lang] && UI[lang][k] !== undefined ? UI[lang][k] : UI.en[k]);
const L = x => (x && typeof x === 'object' && !Array.isArray(x) ? (x[lang] !== undefined ? x[lang] : x.en) : x);

const lessons = [];
const glossary = {};
const autoTerms = [];
const texts = {};
const images = {};
let disposers = [];
const onDispose = fn => disposers.push(fn);

const Course = window.Course = {
  /** Registers one chapter page. See AUTHORING.md for the object shape. */
  lesson(l) { lessons.push(l); },
  /** Adds glossary terms: { key: 'definition html' } or { key: { en, ru } }. */
  glossary(obj) { for (const k in obj) glossary[k.toLowerCase()] = obj[k]; },
  /** Marks phrases in Thompson's text as glossary terms: [['farthing', 'farthing'], [/Euclid I\. 47/, 'euclid i. 47']]. */
  autoterm(list) { list.forEach(x => autoTerms.push(x)); },
  /** Stores one chapter of the original text for a language (injected by the build). */
  text(key, lng, data) { (texts[lng] = texts[lng] || {})[key] = data; },
  /** Stores an original figure image as a data URL (injected by the build). */
  image(name, url) { images[name] = url; },
  boot,
};

const $ = (sel, root = document) => root.querySelector(sel);
function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/* ---------------- math ---------------- */
const mathCache = new Map();
const MATH_RE = /\\begin\{(align\*|alignat\*|aligned|equation\*|gather\*)\}[\s\S]*?\\end\{\1\}|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$]+\$/g;
const MATH_PUNCT_RE = new RegExp(`(${MATH_RE.source.replace('\\1', '\\2')})([.,;:!?)]?)`, 'g');
/** Colours x, dx, y, dy in a TeX string the way figures draw them (classes c-x, c-dx, c-y, c-dy). */
const paintTex = s => s.replace(/(?<![\\a-zA-Z])(d?)([xy])(?![a-zA-Z])/g, (m, d, v) => `{\\htmlClass{c-${d}${v}}{${d}${v}}}`);
const KATEX_TRUST = ctx => ctx.command === '\\htmlClass' && /^c-d?[xy]$/.test(ctx.class);
function tex(src, display, paint) {
  const key = (display ? 'D' : 'I') + (paint ? 'P' : '') + src;
  let out = mathCache.get(key);
  if (out === undefined) {
    src = src.replace(/(\d),(?=\d{3}(?!\d))/g, '$1{,}').replace(/°/g, '^{\\circ}');
    if (paint) src = paintTex(src);
    try { out = window.katex.renderToString(src, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'html', trust: KATEX_TRUST }); }
    catch (e) { out = `<code>${esc(src)}</code>`; }
    mathCache.set(key, out);
  }
  return out;
}
const UNIT_RE = /(\d\$?) +(?=(?:inch|inches|feet|foot|ft|yards?|miles?|seconds?|minutes?|hours?|days?|years?|lbs?|pounds?|shillings?|pence|degrees?|per cent|sq\.|cubic|cm|mm|metres?|grammes?|дюйм\p{L}*|фут\p{L}*|ярд\p{L}*|мил\p{L}*|секунд\p{L}*|минут\p{L}*|час\p{L}*|дн\p{L}*|день|лет|год\p{L}*|фунт\p{L}*|шиллинг\p{L}*|пенс\p{L}*|пенни|градус\p{L}*|процент\p{L}*|см|мм|метр\p{L}*|грамм\p{L}*)(?!\p{L}))/gu;
function math(html, paint) {
  if (!html) return html;
  html = html.replace(UNIT_RE, (m, a) => a + ' ');
  if (html.indexOf('$') < 0 && html.indexOf('\\') < 0) return html;
  return html.replace(MATH_PUNCT_RE, (all, m, env, p) => {
    const nwrap = s => p && m.length < 40 ? `<span class="nw">${s}${p}</span>` : s + p;
    if (m[0] === '$') return nwrap(tex(unesc(m.slice(1, -1)), false, paint));
    if (m.startsWith('\\(')) return nwrap(tex(unesc(m.slice(2, -2)), false, paint));
    if (m.startsWith('\\[')) return tex(unesc(m.slice(2, -2)), true, paint) + p;
    if (env === 'align*') return splitAlign(m, paint) + p;
    return tex(unesc(m), true, paint) + p;
  });
}
/** Renders an align* whose rows that are only \text{…} become plain text lines between the formula blocks. */
function splitAlign(src, paint) {
  const rows = src.slice('\\begin{align*}'.length, -'\\end{align*}'.length).split(/\\\\/);
  const out = [];
  let group = [];
  const flush = () => { if (group.length) out.push(tex(unesc(`\\begin{align*}${group.join('\\\\')}\\end{align*}`), true, paint)); group = []; };
  for (const r of rows) {
    const t = r.match(/^\s*\\text\{([\s\S]*)\}\s*(?:\\[;,!]|\\quad|\s)*$/);
    if (t && !/&amp;|&(?!\w+;)/.test(r)) { flush(); out.push(`<span class="d-text">${math(t[1].trim(), paint)}</span>`); }
    else if (r.trim()) group.push(r);
  }
  flush();
  return out.join('');
}
const terms = s => String(s || '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, k, x) => `<button type="button" class="term" data-k="${esc(k.trim().toLowerCase())}">${x || k}</button>`);
const rich = (s, paint) => math(terms(L(s)), paint);

/* ---------------- toast ---------------- */
function toast(msg, kind = 'ok') {
  const e = h('div', 'toast ' + kind, msg);
  document.body.appendChild(e);
  requestAnimationFrame(() => e.classList.add('in'));
  setTimeout(() => { e.classList.remove('in'); setTimeout(() => e.remove(), 400); }, 2600);
}

const probeEl = h('i');
probeEl.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
const colorCache = new Map();
let colorGen = 0;
const css = name => {
  const key = colorGen + name;
  let c = colorCache.get(key);
  if (c) return c;
  if (!probeEl.isConnected) document.body.appendChild(probeEl);
  probeEl.style.color = `var(${name})`;
  c = getComputedStyle(probeEl).color;
  colorCache.set(key, c);
  return c;
};
const refreshColors = () => { colorGen++; colorCache.clear(); };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PRINT = () => document.body.classList.contains('print');

/* ---------------- progress ---------------- */
let page = null;
function requiredKeys(l) {
  const keys = [];
  l.blocks.forEach((b, i) => {
    if (b.type === 'quiz' || b.type === 'check' || b.type === 'build') keys.push(`${l.id}:${b.id || i}`);
    if (b.type === 'exercises') Object.keys(b.items || {}).forEach(n => keys.push(`${l.id}:ex-${b.set}-${n}`));
  });
  return keys;
}
function lessonProgress(l) {
  const k = requiredKeys(l);
  return { done: k.filter(x => store.done[x]).length, total: k.length };
}
const readKey = l => `${l.id}:read`;
function chapterProgress(l) {
  const p = lessonProgress(l);
  return p.total ? p : { done: store.done[readKey(l)] ? 1 : 0, total: 1 };
}
const chapterDone = l => { const p = chapterProgress(l); return p.done === p.total; };
function markDone(key, lesson) {
  if (store.done[key]) return;
  store.done[key] = true;
  save();
  refreshSidebar();
  const p = lessonProgress(lesson);
  const lp = document.querySelector('.l-prog');
  if (lp) lp.textContent = `${p.done} / ${p.total} ${t('done')}`;
  if (p.total && p.done === p.total) toast(`${t('chComplete')} ${lesson !== lessons[lessons.length - 1] ? t('onward') : t('bookComplete')}`, 'big');
}

/* ---------------- original text ---------------- */
function chapterText(key) {
  const tx = (texts[lang] && texts[lang][key]) || (texts.en && texts.en[key]);
  if (!tx) throw new Error('No text for chapter ' + key);
  return tx;
}
function applyAutoTerms(html, seen) {
  if (!autoTerms.length) return html;
  const parts = html.split(/(<[^>]+>|\$[^$]+\$|\\\[[\s\S]*?\\\]|\\begin\{[\s\S]*?\\end\{[^}]+\})/);
  for (let i = 0; i < parts.length; i += 2) {
    for (const [p0, key] of autoTerms) {
      const pat = p0 instanceof RegExp || typeof p0 === 'string' ? p0 : p0[lang];
      if (!pat || seen.has(key)) continue;
      const re = pat instanceof RegExp ? new RegExp(pat.source, pat.flags.replace('g', '')) : new RegExp(`\\b${pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      const m = parts[i].match(re);
      if (m) {
        seen.add(key);
        parts[i] = parts[i].slice(0, m.index) + `<button type="button" class="term" data-k="${esc(key)}">${m[0]}</button>` + parts[i].slice(m.index + m[0].length);
      }
    }
  }
  return parts.join('');
}
function figureImg(b) {
  const src = images[b.src];
  const f = h('figure', 'o-fig');
  if (b.fig) f.dataset.fig = b.fig;
  f.innerHTML = src ? `<img src="${src}" alt="">` : `<div class="o-missing">${esc(b.src)}</div>`;
  if (b.fig) f.append(h('figcaption', '', `${t('figure')} ${b.fig.slice(1)}`));
  return f;
}
const tipDefs = new Map();
function renderOrig(b, ctx) {
  const tx = chapterText(ctx.lesson.chapter);
  const all = tx.blocks;
  const start = b.from ? all.findIndex(x => x.id === b.from) : ctx.cursor;
  const end = b.to === 'end' ? all.length - 1 : all.findIndex(x => x.id === b.to);
  if (start < 0 || end < 0) throw new Error(`orig range ${b.from || ''}..${b.to} not found`);
  ctx.cursor = end + 1;
  const skip = new Set(b.skip || []);
  const d = h('div', 'o-text');
  const notes = b.notes || {};
  const key = b.key || {};
  const tips = b.tips || {};
  for (let i = start; i <= end; i++) {
    const x = all[i];
    if (skip.has(x.id) || x.mode === 'ex' || x.mode === 'ans' || (x.kind === 'h' && (x.set || x.answers))) continue;
    if (notes[x.id]) d.append(renderNote({ html: notes[x.id] }));
    let el;
    let html = applyAutoTerms(L(x.html), ctx.seenTerms);
    [].concat(tips[x.id] || []).forEach((tp, j) => {
      const k = `${ctx.lesson.id}:${x.id}:${j}`;
      tipDefs.set(k, tp.html);
      const tex = L(tp.text || tp.tex), inline = !!tp.text || html.includes('$' + tex + '$');
      const find = tp.text || !inline ? tex : '$' + tex + '$';
      html = html.replace(find, m => inline ? `<button type="button" class="term tip" data-tip="${k}">${m}</button>` : `<span class="term tip tip-d" role="button" tabindex="0" data-tip="${k}">${m}</span>`);
    });
    switch (x.kind) {
      case 'h': el = h('h3', 'o-h', rich(html)); break;
      case 'fn': el = h('p', 'o-fn', rich(html)); break;
      case 'verse': el = h('pre', 'o-verse', x.html); break;
      case 'table': el = h('div', 'o-table', rich(html)); break;
      case 'list': el = h('div', 'o-list', rich(html)); break;
      case 'fig': el = (b.figs && b.figs[x.id]) ? svgFigure(b.figs[x.id], x.fig) : figureImg(x); break;
      default: {
        const tidy = html.replace(/\((<button[^>]*class="figref"[^>]*>[^<]*<\/button>)\)/g, '<span class="nw">($1)</span>');
        const num = tidy.match(/^\((\d+)\)\s*/);
        el = h('p', 'o-p' + (num ? ' o-num' : ''), num ? `<span class="o-n" aria-label="${t('example')} ${num[1]}">${num[1]}</span>${rich(tidy.slice(num[0].length))}` : rich(tidy));
        if (key[x.id]) {
          const lone = tidy.trim().match(/^\$([^$]+)\$([.,]?)$/);
          el = h('div', 'o-key', `<span class="o-key-l">${esc(L(key[x.id]))}</span>` + (lone ? rich(`\\[${lone[1]}${lone[2]}\\]`) : `<p class="o-key-t">${rich(tidy)}</p>`));
        }
      }
    }
    el.dataset.b = x.id;
    if (x.kind === 'p' && i > start && all[i - 1].kind === 'h') el.classList.add('first');
    const ref = x.kind === 'fn' && [...d.children].reverse().find(c => !c.matches('.o-fn,.mnote'));
    if (ref) { d.insertBefore(el, ref); el.ref = ref; } else d.append(el);
  }
  const kids = [...d.children];
  kids.forEach((c, i) => { c.style.order = 2 * i; });
  kids.forEach(c => { if (c.ref) c.style.order = 2 * kids.indexOf(c.ref) + 1; });
  return d;
}
function svgFigure(fg, fig) {
  const f = h('figure', 'o-fig svg');
  if (fig) f.dataset.fig = fig;
  f.innerHTML = L(fg.svg) + (fg.caption ? `<figcaption>${fig ? `<b>${t('figure')} ${fig.slice(1)}.</b> ` : ''}${rich(fg.caption)}</figcaption>` : '');
  return f;
}
function renderNote(b) {
  const a = h('aside', 'mnote');
  a.innerHTML = rich(b.html);
  return a;
}

/* ---------------- generic blocks ---------------- */
function renderText(b) { return h('div', 'b-text prose', rich(b.html)); }
function renderH(b, ctx, i) { const e = h('h2', 'b-h', rich(b.text)); e.id = `s-${ctx.lesson.id}-${i}`; return e; }
function renderCallout(b) {
  const d = h('aside', 'b-callout k-' + (b.kind || 'tip'));
  if (b.title) d.append(h('div', 'co-t', rich(b.title)));
  d.append(h('div', 'prose', rich(b.html)));
  return d;
}
function renderTable(b) {
  const w = h('div', 'b-table');
  const tb = h('table');
  if (b.head) tb.append(h('thead', '', '<tr>' + b.head.map(c => `<th>${rich(c)}</th>`).join('') + '</tr>'));
  tb.append(h('tbody', '', b.rows.map(r => '<tr>' + r.map(c => `<td>${rich(c)}</td>`).join('') + '</tr>').join('')));
  w.append(tb);
  if (b.caption) w.append(h('div', 'cap', rich(b.caption)));
  return w;
}
function renderRecap(b) {
  const d = h('div', 'b-recap');
  if (b.title) d.append(h('div', 'co-k', rich(b.title)));
  d.append(h('ul', '', b.items.map(x => `<li>${rich(x)}</li>`).join('')));
  return d;
}
function renderSteps(b) {
  const d = h('div', 'b-steps');
  if (b.title) d.append(h('div', 'st-title', rich(b.title)));
  if (PRINT()) {
    b.items.forEach((it, i) => d.append(h('div', 'st-body prose', `<h4>${i + 1}. ${rich(it.title)}</h4>${rich(it.html)}`)));
    return d;
  }
  const nav = h('div', 'st-nav'), body = h('div', 'st-body prose'), foot = h('div', 'st-foot');
  let k = 0;
  const prev = h('button', 'btn', t('back')), next = h('button', 'btn pri', t('next'));
  const show = () => {
    [...nav.children].forEach((c, i) => c.classList.toggle('on', i === k));
    body.innerHTML = `<h4>${rich(b.items[k].title)}</h4>` + rich(b.items[k].html);
    prev.disabled = k === 0; next.disabled = k === b.items.length - 1;
  };
  b.items.forEach((it, i) => { const p = h('button', 'st-pill', `<span>${i + 1}</span>${rich(it.title)}`); p.onclick = () => { k = i; show(); }; nav.append(p); });
  prev.onclick = () => { if (k > 0) { k--; show(); } };
  next.onclick = () => { if (k < b.items.length - 1) { k++; show(); } };
  foot.append(prev, next);
  d.append(nav, body, foot);
  show();
  return d;
}
function renderQuiz(b, ctx, i) {
  const key = `${ctx.lesson.id}:${b.id || i}`;
  const d = h('div', 'b-quiz' + (store.done[key] ? ' solved' : ''));
  d.append(h('div', 'co-k', t('checkYourself')));
  d.append(h('div', 'q', rich(b.q)));
  const opts = h('div', 'opts'), ex = h('div', 'explain prose');
  b.options.forEach((o, k) => {
    const text = typeof o === 'string' || !o.text ? o : o.text, why = typeof o === 'string' || !o.text ? '' : (o.why || '');
    const btn = h('button', 'opt', `<span class="mk">${String.fromCharCode(65 + k)}</span><span>${rich(text)}</span>`);
    btn.onclick = () => {
      const right = k === b.answer;
      btn.classList.add(right ? 'right' : 'wrong');
      ex.innerHTML = (right ? `<b class="ok">${t('correct')}</b> ` : `<b class="bad">${t('notQuite')}</b> `) + rich(right ? (b.explain || '') : (why || t('thinkAgain')));
      ex.classList.add('in');
      if (right) { d.classList.add('solved'); markDone(key, ctx.lesson); [...opts.children].forEach(c => { c.disabled = true; }); }
    };
    opts.append(btn);
  });
  d.append(opts, ex);
  if (store.done[key]) { const rb = opts.children[b.answer]; rb.classList.add('right'); [...opts.children].forEach(c => { c.disabled = true; }); ex.innerHTML = `<b class="ok">${t('solved')}</b> ` + rich(b.explain || ''); ex.classList.add('in'); }
  return d;
}

/* ---------------- answer input ---------------- */
const EXPR_MSG_RU = [
  [/^I can't read the number near “(.*)”$/, 'Не могу прочитать число около «$1»'],
  [/^I don't know the symbol “(.*)”$/, 'Не знаю символа «$1»'],
  [/^Type an expression first$/, 'Сначала введите выражение'],
  [/^The expression ends too early$/, 'Выражение обрывается слишком рано'],
  [/^A bracket is not closed$/, 'Скобка не закрыта'],
  [/^(\w+) takes one value$/, '$1 принимает одно значение'],
  [/^There is a closing bracket without an opening one$/, 'Есть закрывающая скобка без открывающей'],
  [/^Something is missing before “(.*)”$/, 'Чего-то не хватает перед «$1»'],
  [/^I could not read the end of the expression$/, 'Не могу прочитать конец выражения'],
  [/^Your answer uses (\w+), but the answer only needs (.*)$/, 'В вашем ответе есть $1, а ответу нужно только $2'],
  [/^Your answer uses (\w+), but the answer is a plain number$/, 'В вашем ответе есть $1, а ответ — просто число'],
  [/^I could not compute your expression$/, 'Не получается вычислить ваше выражение'],
  [/^Close: the sign is wrong$/, 'Почти: не тот знак'],
  [/^Not equal to the answer$/, 'Не равно ответу'],
  [/^I could not test this answer$/, 'Не получается проверить этот ответ'],
];
const exprMsg = m => { if (lang !== 'ru') return m; for (const [re, s] of EXPR_MSG_RU) if (re.test(m)) return m.replace(re, s); return m; };
let activeAnswer = null;
const BASE_KEYS = ['sqrt', 'sq', 'pow', 'frac', '(', ')', '+', '-', '*', 'left', 'right', 'back'];
/** An answer field: the maths editor, its buttons (shown while it is the active field), the live value and the check. */
function answerRow(opt) {
  const row = h('div', 'ans' + (store.done[opt.key] ? ' ok' : ''));
  const mkey = opt.key + '#me';
  let saved = null;
  try { saved = JSON.parse(store.typed[mkey] || 'null'); } catch (e) {}
  const val = h('div', 'bd-val'), msg = h('div', 'ans-msg');
  const paintVal = () => {
    const s = ed.serialize(), v = exprValue(s);
    if (v === null) { val.innerHTML = ''; return; }
    const dec = `<b>${String(+v.toPrecision(6)).replace('-', '−')}</b>`, fr = exprFraction(s);
    const exact = fr && fr[1] !== 1n && fr[1] < 10n ** 9n ? `<b>${rich(`$${fr[0] < 0n ? '-' : ''}\\dfrac{${fr[0] < 0n ? -fr[0] : fr[0]}}{${fr[1]}}$`)}</b> = ` : '';
    val.innerHTML = `= ${exact}${dec}`;
  };
  const ed = mathEditor(() => { store.typed[mkey] = JSON.stringify(ed.data); save(); row.classList.remove('miss'); msg.innerHTML = ''; paintVal(); }, saved, L(opt.placeholder));
  const activate = () => { if (activeAnswer && activeAnswer !== row) activeAnswer.classList.remove('active'); activeAnswer = row; row.classList.add('active'); };
  ed.field.addEventListener('focusin', activate);
  let pressing = false;
  ed.field.addEventListener('focusout', () => setTimeout(() => { if (!pressing && !row.contains(document.activeElement)) row.classList.remove('active'); }, 150));
  let letters = [];
  try { if (typeof opt.answer === 'string') letters = [...window.Expr.vars(window.Expr.parse(opt.answer))].filter(v => v.length === 1).sort(); } catch (e) {}
  const touch = matchMedia('(pointer: coarse)').matches;
  const extra = [...letters, ...(opt.keys || []).filter(k => !BASE_KEYS.includes(k) && !letters.includes(k))];
  const layout = touch
    ? ['7', '8', '9', 'sqrt', 'left', '4', '5', '6', 'sq', 'right', '1', '2', '3', 'pow', 'back', '0', '.', '(', ')', 'frac', '+', '-', '*', ...extra, 'kbd']
    : [...extra, ...BASE_KEYS];
  if (touch) ed.keyboard('none');
  const keys = h('div', 'me-keys' + (touch ? ' pad' : ''));
  layout.forEach(k => {
    const btn = h('button', 'me-key' + (['left', 'right', 'back', 'kbd'].includes(k) ? ' nav' : '') + (k === 'left' || k === 'right' || k === 'back' ? ' arrow' : '') + (k === 'left' ? ' first' : '') + (/^[a-z]$/i.test(k) ? ' letter' : ''), ME_KEYS[k] || (/^[a-z]$/i.test(k) ? `<i>${esc(k)}</i>` : esc(k)));
    btn.type = 'button'; btn.dataset.k = k;
    const name = (t('keyNames')[k]) || '';
    if (name) { btn.title = name; btn.setAttribute('aria-label', name); }
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('pointerdown', () => { pressing = true; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, () => { setTimeout(() => { pressing = false; }, 0); }));
    btn.onclick = k === 'kbd' ? () => { const sys = ed.keyboardMode === 'none'; ed.keyboard(sys ? 'text' : 'none'); btn.classList.toggle('on', sys); } : () => { activate(); ed.key(k); };
    if (/^[0-9.]$/.test(k)) btn.classList.add('digit');
    keys.append(btn);
  });
  const go = h('button', 'btn pri', t('check'));
  const run = () => {
    const s = ed.serialize();
    if (!s) return;
    const r = window.Expr.check(s, opt.answer, opt.check || {});
    if (r.ok) {
      row.classList.add('ok'); row.classList.remove('miss');
      msg.innerHTML = `<b class="ok">${t('right')}</b> ${opt.explain ? rich(opt.explain) : ''}`;
      markDone(opt.key, opt.lesson);
      if (opt.onRight) opt.onRight();
    } else {
      row.classList.remove('ok', 'miss');
      void row.offsetWidth;
      row.classList.add('miss');
      msg.innerHTML = `<b class="bad">${t('notQuite')}</b> ${esc(exprMsg(r.msg))}.`;
    }
  };
  go.onclick = run;
  ed.field.addEventListener('submit', run);
  const line = h('div', 'ans-line');
  line.append(ed.field, go);
  const under = h('div', 'bd-under');
  under.append(val);
  if (!touch) under.append(h('div', 'bd-help', t('typeHelp').map(([k, v]) => `<span><kbd>${esc(k)}</kbd> ${esc(v)}</span>`).join('')));
  row.append(line, under, keys, msg);
  paintVal();
  if (store.done[opt.key]) msg.innerHTML = `<b class="ok">${t('right')}</b> ${opt.explain ? rich(opt.explain) : ''}`;
  return row;
}
function revealer(label, labelHide, html) {
  const w = h('div', 'reveal');
  const b = h('button', 'link', label);
  const body = h('div', 'reveal-body', html);
  body.hidden = true;
  b.onclick = () => { body.hidden = !body.hidden; b.textContent = body.hidden ? label : labelHide; };
  w.append(b, body);
  return w;
}
function renderCheck(b, ctx, i) {
  const key = `${ctx.lesson.id}:${b.id || i}`;
  const d = h('div', 'b-check');
  d.append(h('div', 'co-k', b.title ? rich(b.title) : t('try')));
  d.append(h('div', 'q prose', rich(b.q)));
  if (PRINT()) {
    ctx.tries = (ctx.tries || 0) + 1;
    const label = `${t('try')} ${ctx.tries}`;
    const ans = b.printAnswer || ('$' + (typeof b.answer === 'number' ? +b.answer.toPrecision(4) : window.Expr.preview(b.answer)) + '$');
    ctx.answers.push({ label, html: rich(ans) });
    d.querySelector('.co-k').textContent = label;
    return d;
  }
  d.append(answerRow({ key, lesson: ctx.lesson, answer: b.answer, check: Object.assign(typeof b.answer === 'number' ? { tol: 0.005, rel: true } : { tol: 1e-6 }, b.check || {}), explain: b.explain, keys: b.keys, placeholder: b.placeholder }));
  if (b.hint) d.append(revealer(t('hint'), t('hint'), rich(b.hint)));
  if (b.answerText) d.append(revealer(t('showAnswer'), t('hideAnswer'), rich(b.answerText)));
  return d;
}
/** The exact value of a typed number expression as a reduced fraction [p, q] of BigInts, or null when it is not rational. */
function exprFraction(s) {
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const mk = (p, q) => { if (!q) throw 0; if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return [p / g, q / g]; };
  const ev = n => {
    if ('num' in n) {
      const m = /^(\d+)(?:\.(\d+))?$/.exec(String(n.num));
      if (!m) throw 0;
      return mk(BigInt(m[1] + (m[2] || '')), 10n ** BigInt((m[2] || '').length));
    }
    if (n.v || n.c || n.fn) throw 0;
    const [p, q] = ev(n.a);
    if (n.op === 'neg') return [-p, q];
    if (n.op === '^') {
      const [ep, eq] = ev(n.b);
      if (eq !== 1n || ep > 64n || ep < -64n) throw 0;
      const e = ep < 0n ? -ep : ep;
      return ep < 0n ? mk(q ** e, p ** e) : mk(p ** e, q ** e);
    }
    const [r, t] = ev(n.b);
    if (n.op === '+') return mk(p * t + r * q, q * t);
    if (n.op === '-') return mk(p * t - r * q, q * t);
    if (n.op === '*') return mk(p * r, q * t);
    if (n.op === '/') return mk(p * t, q * r);
    throw 0;
  };
  try { return ev(window.Expr.parse(s)); } catch (e) { return null; }
}
function exprValue(s) {
  try { const n = window.Expr.parse(s); if (window.Expr.vars(n).size) return null; const v = window.Expr.evaluate(n, {}); return Number.isFinite(v) ? v : null; } catch (e) { return null; }
}
const ME_RAD = '<svg class="me-rad" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.6 11.2 L5.4 19.2 L9.6 0.75 L10 0.75" /></svg>';
/** A small structured maths field (rows of characters, roots, powers, fractions) edited by typing or by buttons; serialize() gives the typed-answer syntax. */
function mathEditor(onChange, saved, placeholder) {
  const root = Array.isArray(saved) ? saved : [];
  let cur = { row: root, i: root.length }, opened = null, focused = false;
  const field = h('div', 'me-field'), view = h('span', 'me-view'), ta = h('textarea', 'me-ta');
  ta.rows = 1; ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocorrect', 'off'); ta.setAttribute('autocomplete', 'off');
  field.append(view, ta);
  const SENT = '​';
  const rowsOf = n => n.t === 'frac' ? [n.a, n.b] : n.t === 'c' ? [] : [n.a];
  const parentOf = (row, within = root) => {
    for (let k = 0; k < within.length; k++) for (const r of rowsOf(within[k])) { if (r === row) return { node: within[k], prow: within, idx: k }; const f = parentOf(row, r); if (f) return f; }
    return null;
  };
  const isEmpty = n => rowsOf(n).every(r => !r.length);
  const ser = row => row.map(n => n.t === 'c' ? n.v : n.t === 'sqrt' ? `sqrt(${ser(n.a)})` : n.t === 'pow' ? `^(${ser(n.a)})` : n.t === 'grp' ? `(${ser(n.a)})` : `((${ser(n.a)})/(${ser(n.b)}))`).join('');
  const OPS = { '+': '+', '-': '−', '*': '·', '/': '/', '=': '=' };
  const charHTML = v => OPS[v] ? `<span class="me-op">${OPS[v]}</span>` : /[a-zA-Zα-ω]/.test(v) ? `<i>${esc(v)}</i>` : esc(v);
  function rowEl(row, cls = '') {
    const e = h('span', `me-row${cls}${row.length ? '' : ' empty'}${focused && row === cur.row ? ' here' : ''}`);
    e._row = row;
    const put = k => { if (focused && row === cur.row && cur.i === k) e.append(h('span', 'me-cur')); };
    row.forEach((n, k) => {
      put(k);
      let c;
      if (n.t === 'c') c = h('span', 'me-c', charHTML(n.v));
      else if (n.t === 'sqrt') { c = h('span', 'me-sqrt', ME_RAD); c.append(rowEl(n.a, ' me-under')); }
      else if (n.t === 'pow') { c = h('span', 'me-sup'); c.append(rowEl(n.a)); }
      else if (n.t === 'grp') {
        const bare = !n.a.length || (n.a.length === 1 && n.a[0].t === 'c' && !(focused && n.a === cur.row));
        c = h('span', 'me-grp');
        if (!bare) c.append(h('span', 'me-c me-par', '('));
        c.append(rowEl(n.a));
        if (!bare) c.append(h('span', 'me-c me-par', ')'));
      }
      else { c = h('span', 'me-frac'); c.append(rowEl(n.a, ' me-num'), rowEl(n.b, ' me-den')); }
      c._row = row; c._i = k;
      e.append(c);
    });
    put(row.length);
    return e;
  }
  const paint = () => { view.innerHTML = ''; view.append(!root.length && !focused ? h('span', 'me-ph', esc(placeholder || t('buildEmpty'))) : rowEl(root, ' me-root')); };
  const insert = n => { cur.row.splice(cur.i, 0, n); cur.i++; };
  const enter = (row, atEnd) => { cur = { row, i: atEnd ? row.length : 0 }; };
  const node = (tp, a = []) => tp === 'frac' ? { t: tp, a, b: [] } : { t: tp, a };
  function frac() {
    const r = cur.row;
    let s = cur.i, depth = 0;
    while (s > 0) {
      const n = r[s - 1];
      if (n.t === 'c' && n.v === ')') depth++;
      else if (n.t === 'c' && n.v === '(') { if (!depth) break; depth--; }
      else if (!depth && n.t === 'c' && '+-*/='.includes(n.v)) break;
      s--;
    }
    const n = node('frac', r.splice(s, cur.i - s));
    cur.i = s; insert(n); enter(n.a.length ? n.b : n.a);
  }
  function typeChar(ch) {
    if (ch === ' ' || ch === SENT) return;
    if (ch === '(' && opened && cur.row === opened.a && !opened.a.length) { opened.grouped = true; opened = null; return; }
    opened = null;
    if ('+-*=−×·/÷'.includes(ch)) {
      const p = parentOf(cur.row);
      if (p && p.node.t === 'pow' && !p.node.grouped && cur.i === cur.row.length && cur.row.length) cur = { row: p.prow, i: p.idx + 1 };
      else if (p && p.node.t === 'frac' && cur.row === p.node.b && '+-=−'.includes(ch) && cur.i === cur.row.length && cur.row.length && !cur.row.some(n => n.t === 'c' && '+-*/=()'.includes(n.v))) cur = { row: p.prow, i: p.idx + 1 };
    }
    if (ch === ')') {
      const p = parentOf(cur.row), open = cur.row.filter(n => n.v === '(').length - cur.row.filter(n => n.v === ')').length;
      if (p && cur.i === cur.row.length && open <= 0) {
        cur = { row: p.prow, i: p.idx + 1 };
        if (p.node.t === 'pow' && !p.node.grouped) typeChar(')');
        return;
      }
    }
    if (ch === '^') { const n = node('pow'); insert(n); enter(n.a); opened = n; return; }
    if (ch === '/' || ch === '÷') { frac(); return; }
    if (ch === '²' || ch === '³') { insert(node('pow', [{ t: 'c', v: ch === '²' ? '2' : '3' }])); return; }
    if (ch === '√') { const n = node('sqrt'); insert(n); enter(n.a); opened = n; return; }
    insert({ t: 'c', v: ch === '×' || ch === '·' ? '*' : ch === '−' ? '-' : ch });
    const r = cur.row, k = cur.i;
    if (k >= 4 && r.slice(k - 4, k).map(n => n.t === 'c' ? n.v : '#').join('').toLowerCase() === 'sqrt') {
      r.splice(k - 4, 4); cur.i = k - 4;
      const n = node('sqrt'); insert(n); enter(n.a); opened = n;
    }
  }
  function left() {
    if (cur.i > 0) { const n = cur.row[cur.i - 1]; if (n.t === 'c') cur.i--; else { const rs = rowsOf(n); enter(rs[rs.length - 1], true); } return; }
    const p = parentOf(cur.row);
    if (!p) return;
    if (p.node.t === 'frac' && cur.row === p.node.b) enter(p.node.a, true); else cur = { row: p.prow, i: p.idx };
  }
  function right() {
    if (cur.i < cur.row.length) { const n = cur.row[cur.i]; if (n.t === 'c') cur.i++; else enter(rowsOf(n)[0]); return; }
    const p = parentOf(cur.row);
    if (!p) return;
    const nx = p.prow[p.idx + 1];
    if (p.node.t === 'frac' && cur.row === p.node.a) enter(p.node.b);
    else if (p.node.t === 'grp' && nx && nx.t === 'pow') { if (nx.a.length) cur = { row: p.prow, i: p.idx + 2 }; else enter(nx.a); }
    else cur = { row: p.prow, i: p.idx + 1 };
  }
  function vert(up) { const p = parentOf(cur.row); if (p && p.node.t === 'frac') enter(up ? p.node.a : p.node.b, true); }
  function back() {
    opened = null;
    if (cur.i > 0) {
      const n = cur.row[cur.i - 1];
      if (n.t === 'c' || isEmpty(n)) { cur.row.splice(cur.i - 1, 1); cur.i--; } else { const rs = rowsOf(n); enter(rs[rs.length - 1], true); }
      return;
    }
    const p = parentOf(cur.row);
    if (!p) return;
    if (p.node.t === 'frac' && cur.row === p.node.b && p.node.b.length) { enter(p.node.a, true); return; }
    if (p.node.t === 'frac' && p.node.b.length) { cur = { row: p.prow, i: p.idx }; return; }
    const items = p.node.a;
    const nx = p.prow[p.idx + 1];
    p.prow.splice(p.idx, p.node.t === 'grp' && !items.length && nx && nx.t === 'pow' ? 2 : 1, ...items);
    cur = { row: p.prow, i: p.idx };
  }
  const changed = () => { paint(); onChange(); };
  ta.value = SENT;
  ta.addEventListener('keydown', e => {
    const moves = { ArrowLeft: left, ArrowRight: right, ArrowUp: () => vert(true), ArrowDown: () => vert(false), Home: () => { cur = { row: root, i: 0 }; }, End: () => { cur = { row: root, i: root.length }; } };
    if (e.key === 'Enter') { e.preventDefault(); field.dispatchEvent(new Event('submit')); }
    else if (e.key === 'Backspace') { e.preventDefault(); back(); changed(); }
    else if (moves[e.key]) { e.preventDefault(); opened = null; moves[e.key](); paint(); }
  });
  ta.addEventListener('input', () => {
    const v = ta.value;
    if (!v) back(); else for (const ch of v) typeChar(ch);
    ta.value = SENT; ta.setSelectionRange(1, 1);
    changed();
  });
  ta.addEventListener('focus', () => { focused = true; field.classList.add('focus'); paint(); });
  ta.addEventListener('blur', () => { focused = false; field.classList.remove('focus'); paint(); });
  field.addEventListener('mousedown', e => {
    e.preventDefault();
    const el = e.target.closest('.me-c:not(.me-par),.me-sqrt,.me-sup,.me-frac,.me-grp,.me-row');
    const r = el && el.getBoundingClientRect(), after = el && e.clientX > r.left + r.width / 2;
    if (el && el._i !== undefined) cur = { row: el._row, i: el._i + (el.classList.contains('me-sqrt') && !after ? 0 : el.classList.contains('me-c') ? (after ? 1 : 0) : 1) };
    else if (el && el._row) cur = { row: el._row, i: after ? el._row.length : 0 };
    else cur = { row: root, i: root.length };
    opened = null; ta.focus(); paint();
  });
  paint();
  const noBase = () => { const n = cur.row[cur.i - 1]; return !n || (n.t === 'c' && '(+-*/='.includes(n.v)); };
  const withBase = (ch) => {
    if (!noBase()) { typeChar(ch); return; }
    const g = node('grp'), p = ch === '²' ? node('pow', [{ t: 'c', v: '2' }]) : node('pow');
    insert(g); insert(p); enter(g.a);
  };
  const actions = { sqrt: () => typeChar('√'), pow: () => withBase('^'), sq: () => withBase('²'), frac, left, right, back, clear: () => { root.length = 0; cur = { row: root, i: 0 }; } };
  return {
    field, data: root,
    serialize: () => ser(root),
    keyboard(mode) { ta.inputMode = mode; if (document.activeElement === ta) { ta.blur(); setTimeout(() => ta.focus(), 30); } },
    get keyboardMode() { return ta.inputMode; },
    key(a) { if (actions[a]) { if (a !== 'sqrt') opened = null; actions[a](); } else typeChar(a); changed(); ta.focus(); },
  };
}
const ME_KEYS = {
  sqrt: '<svg class="me-ico" viewBox="0 0 28 24"><path class="ln" d="M3 14 L6 12.5 L9.5 21 L14 3 L26 3"/><rect class="bx" rx="2" x="16" y="7" width="8" height="12"/></svg>',
  sq: '<svg class="me-ico" viewBox="0 0 28 24"><rect class="bx" rx="2" x="5" y="8" width="10" height="13"/><text x="17.5" y="10" class="tx">2</text></svg>',
  pow: '<svg class="me-ico" viewBox="0 0 28 24"><rect class="bx" rx="2" x="4" y="8" width="10" height="13"/><rect class="bx" rx="2" x="16.5" y="2.5" width="7" height="8.5"/></svg>',
  frac: '<svg class="me-ico" viewBox="0 0 28 24"><rect class="bx" rx="2" x="9" y="1.5" width="10" height="8"/><path class="ln" d="M5 12 L23 12"/><rect class="bx" rx="2" x="9" y="14.5" width="10" height="8"/></svg>',
  '+': '+', '-': '−', '*': '×', '(': '(', ')': ')', left: '←', right: '→', back: '⌫', kbd: '⌨',
};
function renderBuild(b, ctx, i) {
  return renderCheck(Object.assign({ title: { en: UI.en.build, ru: UI.ru.build } }, b), ctx, i);
}
function renderExercises(b, ctx) {
  const tx = chapterText(ctx.lesson.chapter);
  const ex = tx.blocks.filter(x => x.set === b.set && x.mode === 'ex');
  const ans = tx.blocks.filter(x => x.set === b.set && x.mode === 'ans');
  const head = tx.blocks.find(x => x.kind === 'h' && x.set === b.set && !x.answers);
  const d = h('section', 'b-ex');
  d.append(h('h2', 'b-h', rich(head ? head.html : t('exercises') + ' ' + b.set)));
  const firstItem = ex.findIndex(x => x.n);
  const lastItem = ex.length - 1 - [...ex].reverse().findIndex(x => x.n);
  ex.slice(0, firstItem).forEach(x => d.append(h('p', 'o-p ex-intro', rich(x.html))));
  const group = (arr, upTo) => { const out = []; arr.slice(0, upTo).forEach(x => { if (x.n) out.push({ n: x.n, parts: [x] }); else if (out.length) out[out.length - 1].parts.push(x); }); return out; };
  const strip = s => s.replace(/^\(\d+\)\s*/, '');
  const ansGroups = group(ans, ans.length);
  const list = h('ol', 'ex-list');
  group(ex, lastItem + 1).forEach(gx => {
    const x = gx.parts[0];
    const li = h('li', 'ex-item');
    const q = h('div', 'ex-q');
    gx.parts.forEach((p, k) => q.append(h('div', 'o-p', rich(k ? p.html : strip(p.html)))));
    li.append(h('span', 'ex-n', `(${x.n})`), q);
    const ag = ansGroups.filter(y => y.n === x.n).flatMap(y => y.parts);
    const a = ag.length ? { html: ag.map((p, k) => k ? p.html : strip(p.html)).join('<br>') } : null;
    const item = (b.items || {})[x.n];
    if (PRINT()) { if (a) ctx.answers.push({ label: `${t('exercises')} ${b.set} (${x.n})`, html: rich(a.html) }); }
    else {
      const box = h('div', 'ex-work');
      if (item) box.append(answerRow({ key: `${ctx.lesson.id}:ex-${b.set}-${x.n}`, lesson: ctx.lesson, answer: item.answer, check: item.check, keys: item.keys, placeholder: item.placeholder }));
      if (item && item.hint) box.append(revealer(t('hint'), t('hint'), rich(item.hint)));
      if (a) box.append(revealer(t('thompsonAnswer'), t('hideAnswer'), rich(a.html)));
      li.append(box);
    }
    list.append(li);
  });
  d.append(list);
  ex.slice(lastItem + 1).forEach(x => d.append(h('p', 'o-p ex-outro', rich(x.html))));
  return d;
}

/* ---------------- widget API ---------------- */
const EASE_MS = 240;
const easeOut = x => 1 - Math.pow(1 - x, 3);
let themeFigs = [];
function widgetAPI(el, own, paint = true) {
  const wr = s => rich(s, paint);
  const api = { css, h, esc, rich: wr, tex: (s, d) => tex(s, !!d, paint), math: s => math(s, paint), print: PRINT(), lang, L };
  api.fig = (parent, draw, opt = {}) => {
    const box = h('div', 'fig');
    box.style.height = (opt.height || 320) + 'px';
    if (opt.aspect) { box.style.height = 'auto'; box.style.aspectRatio = opt.aspect; }
    const c = h('canvas');
    box.append(c);
    parent.append(box);
    const g = c.getContext('2d');
    const anims = new Map();
    let raf = 0;
    const f = {
      canvas: c, ctx: g, box, W: 0, H: 0, colL: 0, ptr: { x: -1, y: -1, in: false },
      redraw() { if (f.W > 0) { g.clearRect(0, 0, f.W, f.H); draw(g, f.W, f.H, f); } },
      left(w) { const r = f.W - f.colL; return w <= r - 20 ? f.colL + (r - w) / 2 : Math.max(0, (f.W - w) / 2); },
      later() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; f.redraw(); }); },
      anim(key, target) {
        const now = performance.now();
        let a = anims.get(key);
        if (!a || reduceMotion() || api.print) { anims.set(key, { from: target, to: target, t: now, v: target }); return target; }
        if (a.to !== target) { a.from = a.v; a.to = target; a.t = now; }
        const k = Math.min(1, (now - a.t) / EASE_MS);
        a.v = a.from + (a.to - a.from) * easeOut(k);
        if (k < 1) f.later();
        return a.v;
      },
    };
    const ro = new ResizeObserver(() => {
      const r = c.getBoundingClientRect(), d = api.print ? 3 : Math.min(devicePixelRatio || 1, 2);
      f.W = r.width; f.H = r.height;
      const cap = c.closest('.b-widget')?.querySelector('.w-cap');
      f.colL = cap ? Math.max(0, Math.min(r.width / 2, cap.getBoundingClientRect().left - r.left)) : 0;
      c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d));
      g.setTransform(d, 0, 0, d, 0, 0);
      f.redraw();
    });
    ro.observe(c);
    own(() => { ro.disconnect(); if (raf) cancelAnimationFrame(raf); });
    const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointermove', e => { const [x, y] = pos(e); f.ptr = { x, y, in: true }; f.redraw(); });
    c.addEventListener('pointerleave', () => { f.ptr = { x: -1, y: -1, in: false }; f.redraw(); });
    themeFigs.push(f);
    return f;
  };
  api.drag = (f, handles, opt = {}) => {
    let act = null;
    const pos = e => { const r = f.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    f.canvas.style.touchAction = 'none';
    f.canvas.addEventListener('pointerdown', e => {
      const [x, y] = pos(e);
      let best = opt.radius || 28; act = null;
      for (const hd of handles()) { const dd = Math.hypot(hd.x - x, hd.y - y); if (dd < best) { best = dd; act = hd; } }
      if (!act && opt.onEmpty) { opt.onEmpty(x, y); f.redraw(); }
      if (act) { f.canvas.setPointerCapture(e.pointerId); e.preventDefault(); document.body.classList.add('dragging'); f.dragging = true; act.set(x, y); f.redraw(); }
    });
    f.canvas.addEventListener('pointermove', e => {
      const [x, y] = pos(e);
      if (!act) { const near = handles().some(hd => Math.hypot(hd.x - x, hd.y - y) < (opt.radius || 28)); f.canvas.style.cursor = near ? 'grab' : ''; f.nearHandle = near; return; }
      f.canvas.style.cursor = 'grabbing';
      act.set(x, y); f.redraw();
    });
    const end = () => { if (act) { act = null; f.dragging = false; document.body.classList.remove('dragging'); f.redraw(); } };
    f.canvas.addEventListener('pointerup', end);
    f.canvas.addEventListener('pointercancel', end);
  };
  api.controls = parent => {
    const row = h('div', 'ctl');
    parent.append(row);
    return {
      row,
      slider({ label, min = 0, max = 1, step = 0.01, value = 0, format = v => (+v).toFixed(2), onInput }) {
        const l = h('label', 'ctl-s');
        const top = h('span', 'ctl-top', `<span>${wr(label)}</span>`);
        const out = h('b', '', format(value));
        top.append(out);
        const inp = h('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = value;
        const fill = () => inp.style.setProperty('--p', `${(parseFloat(inp.value) - min) / (max - min) * 100}%`);
        fill();
        inp.addEventListener('input', () => { fill(); out.innerHTML = format(parseFloat(inp.value)); if (onInput) onInput(parseFloat(inp.value)); });
        l.append(top, inp); row.append(l);
        return { input: inp, get value() { return parseFloat(inp.value); }, set(v) { inp.value = v; fill(); out.innerHTML = format(+v); } };
      },
      seg({ label, options, value, onChange }) {
        const l = h('div', 'ctl-seg');
        if (label) l.append(h('span', 'ctl-lab', wr(label)));
        const g = h('div', 'seg');
        const btns = options.map(([v, text]) => { const b = h('button', '', wr(text)); b.type = 'button'; b.onclick = () => { set(v); if (onChange) onChange(v); }; g.append(b); return [v, b]; });
        const set = v => btns.forEach(([x, b]) => b.classList.toggle('on', x === v));
        set(value);
        l.append(g); row.append(l);
        return { set };
      },
      check({ label, value = false, onChange }) {
        const l = h('label', 'ctl-c');
        const inp = h('input'); inp.type = 'checkbox'; inp.checked = value;
        inp.addEventListener('change', () => onChange && onChange(inp.checked));
        l.append(inp, h('span', '', wr(label))); row.append(l);
        return { input: inp, get value() { return inp.checked; } };
      },
      button({ label, primary, onClick }) {
        const bt = h('button', 'btn' + (primary ? ' pri' : ''), wr(label));
        bt.onclick = onClick; row.append(bt);
        return bt;
      },
    };
  };
  api.toggle = (f, { options, value, onChange }) => {
    const g = h('div', 'fig-tog');
    const btns = options.map(([v, icon, title]) => {
      const b = h('button', '', icon); b.type = 'button';
      b.title = L(title); b.setAttribute('aria-label', L(title));
      b.onclick = () => { set(v); if (onChange) onChange(v); };
      g.append(b); return [v, b];
    });
    const set = v => btns.forEach(([x, b]) => { b.classList.toggle('on', x === v); b.setAttribute('aria-pressed', x === v); });
    set(value);
    f.box.append(g);
    return { set };
  };
  api.readout = parent => { const r = h('div', 'readout'); parent.append(r); return r; };
  api.line = (g, a, b, color, w = 2, dash) => { g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); };
  api.arrow = (g, a, b, color, w = 2) => {
    api.line(g, a, b, color, w);
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 7 + w * 1.2;
    g.fillStyle = color; g.beginPath(); g.moveTo(b[0], b[1]);
    g.lineTo(b[0] - s * Math.cos(an - 0.42), b[1] - s * Math.sin(an - 0.42));
    g.lineTo(b[0] - s * Math.cos(an + 0.42), b[1] - s * Math.sin(an + 0.42));
    g.closePath(); g.fill();
  };
  api.dim = (g, a, b, color, label, side = 1) => {
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an) * side, ny = Math.cos(an) * side;
    const off = 0;
    api.line(g, [a[0] + nx * off, a[1] + ny * off], [b[0] + nx * off, b[1] + ny * off], color, 1.2);
    [a, b].forEach(p => api.line(g, [p[0] - nx * 5, p[1] - ny * 5], [p[0] + nx * 5, p[1] + ny * 5], color, 1.2));
    if (label) api.label(g, label, (a[0] + b[0]) / 2 + nx * 14, (a[1] + b[1]) / 2 + ny * 14, color, 'center');
  };
  api.span = (g, a, b, color, label, off = 10, side = 1) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len * side, ny = (b[0] - a[0]) / len * side;
    const p = [a[0] + nx * off, a[1] + ny * off], q = [b[0] + nx * off, b[1] + ny * off], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const ext = api.alpha(color, 0.5);
    if (off > 4) [[a, p], [b, q]].forEach(([s, e]) => api.line(g, [s[0] + nx * 3, s[1] + ny * 3], [e[0] + nx * 3, e[1] + ny * 3], ext, 0.8));
    if (len > 22) { api.arrow(g, m, p, color, 1); api.arrow(g, m, q, color, 1); }
    else { api.line(g, p, q, color, 1); [p, q].forEach(e => api.line(g, [e[0] - nx * 4, e[1] - ny * 4], [e[0] + nx * 4, e[1] + ny * 4], color, 1)); }
    if (label) api.label(g, label, m[0] + nx * 11, m[1] + ny * 11, color, 'center');
    return { m, n: [nx, ny] };
  };
  api.circle = (g, c, r, stroke, fill, w = 2) => { g.beginPath(); g.arc(c[0], c[1], r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
  api.knob = (g, p, color, hot = 0) => {
    if (api.print) { api.circle(g, p, 2.6, null, color); return; }
    if (hot > 0.01) api.circle(g, p, 9 + 7 * hot, null, color.replace('rgb(', 'rgba(').replace(')', `, ${0.16 * hot})`));
    api.circle(g, p, 5.5 + hot, css('--bg'), color, 2);
  };
  api.text = (g, s, x, y, color, align = 'left', size = 13, weight = 500) => {
    g.font = `${weight} ${size}px -apple-system, "Segoe UI", system-ui, sans-serif`;
    g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = css('--bg'); g.strokeText(s, x, y);
    g.fillStyle = color; g.fillText(s, x, y);
  };
  api.label = (g, s, x, y, color, align = 'center', size = 15) => {
    g.font = `italic ${size}px "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`;
    g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = css('--bg'); g.strokeText(s, x, y);
    g.fillStyle = color; g.fillText(s, x, y);
  };
  api.alpha = (color, a) => color.startsWith('rgba') ? color.replace(/[\d.]+\)$/, a + ')') : color.replace('rgb(', 'rgba(').replace(')', `, ${a})`);
  api.inRect = (p, x, y, w, hh) => p.in && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + hh;
  api.near = (p, x, y, r = 14) => p.in && Math.hypot(p.x - x, p.y - y) <= r;
  api.segDist = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    const k = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
    return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy);
  };
  api.plot = (f, o) => {
    const pad = Object.assign({ l: 46, r: 18, t: 16, b: 34 }, o.pad || {});
    const [x0, x1] = o.x, [y0, y1] = o.y;
    const W = f.W - pad.l - pad.r, H = f.H - pad.t - pad.b;
    const P = {
      pad, W, H,
      X: x => pad.l + (x - x0) / (x1 - x0) * W,
      Y: y => pad.t + (1 - (y - y0) / (y1 - y0)) * H,
      iX: px => x0 + (px - pad.l) / W * (x1 - x0),
      iY: py => y0 + (1 - (py - pad.t) / H) * (y1 - y0),
      inside: p => p.in && p.x >= pad.l && p.x <= pad.l + W && p.y >= pad.t && p.y <= pad.t + H,
      grid(g, go = {}) {
        const step = (a, b, n) => { const raw = (b - a) / n, m = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= raw); };
        const sx = go.dx || step(x0, x1, 6), sy = go.dy || step(y0, y1, 5);
        const ink = css('--ink'), mute = css('--mute');
        const ay = y0 <= 0 && y1 >= 0 ? P.Y(0) : pad.t + H, ax = x0 <= 0 && x1 >= 0 ? P.X(0) : pad.l;
        const ex = pad.l + W + Math.min(12, pad.r - 2), ey = pad.t - Math.min(10, pad.t - 2);
        api.arrow(g, [pad.l - 4, ay], [ex, ay], ink, 1);
        api.arrow(g, [ax, pad.t + H + 4], [ax, ey], ink, 1);
        const fmt = v => Math.abs(v) < 1e-9 ? '0' : +v.toFixed(4) + '';
        g.strokeStyle = ink; g.lineWidth = 1; g.beginPath();
        for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) { g.moveTo(P.X(x), ay); g.lineTo(P.X(x), ay + 4); }
        for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { g.moveTo(ax, P.Y(y)); g.lineTo(ax - 4, P.Y(y)); }
        g.stroke();
        for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) if (Math.abs(x) > 1e-9 || ax !== P.X(0)) api.text(g, fmt(x), P.X(x), ay + 14, mute, 'center', 11.5, 400);
        for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) if (Math.abs(y) > 1e-9 || ay !== P.Y(0)) api.text(g, fmt(y), ax - 8, P.Y(y), mute, 'right', 11.5, 400);
        if (ax === P.X(0) && ay === P.Y(0)) api.text(g, '0', ax - 8, ay + 12, mute, 'right', 11.5, 400);
        if (go.xl) api.label(g, go.xl, ex - 2, ay - 12, ink, 'right', 15);
        if (go.yl) api.label(g, go.yl, ax + 10, ey + 6, ink, 'left', 15);
      },
      curve(g, fn, color, w = 2.5, from = x0, to = x1) {
        g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath();
        let pen = false;
        const n = Math.max(80, Math.round(W));
        for (let i = 0; i <= n; i++) {
          const x = from + (to - from) * i / n, y = fn(x);
          if (!Number.isFinite(y) || y < y0 - (y1 - y0) * 2 || y > y1 + (y1 - y0) * 2) { pen = false; continue; }
          if (pen) g.lineTo(P.X(x), P.Y(y)); else { g.moveTo(P.X(x), P.Y(y)); pen = true; }
        }
        g.stroke();
      },
      clip(g) { g.save(); g.beginPath(); g.rect(pad.l, pad.t, W, H); g.clip(); },
    };
    return P;
  };
  api.onDispose = own;
  api.loop = fn => {
    let raf = 0, vis = false, last = performance.now(), alive = true;
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf && alive) { last = performance.now(); raf = requestAnimationFrame(tick); } });
    io.observe(el);
    function tick(now) {
      raf = 0;
      if (!alive || !vis) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (fn(dt, now / 1000) === false) { alive = false; return; }
      raf = requestAnimationFrame(tick);
    }
    const ctl = { stop() { alive = false; if (raf) cancelAnimationFrame(raf); raf = 0; }, start() { alive = true; if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(tick); } } };
    own(() => { alive = false; io.disconnect(); if (raf) cancelAnimationFrame(raf); });
    return ctl;
  };
  return api;
}
function renderWidget(b) {
  const d = h('figure', 'b-widget');
  if (b.figs) d.dataset.fig = b.figs.join(' ');
  const paint = b.colors !== false;
  const el = h('div', 'w-body');
  d.append(el);
  const cap = h('figcaption', 'w-cap');
  const nums = (b.figs || []).map(x => x.slice(1));
  const run = nums.length > 2 && nums.every((n, i) => i === 0 || +n === +nums[i - 1] + 1);
  const figText = n => `${t('figure')} ${n}`;
  const lab = nums.length ? `<span class="w-lab">${figText(run ? `${nums[0]}–${nums[nums.length - 1]}` : nums.join(', '))}</span>` : '';
  cap.append(h('div', 'w-text', `${lab}${b.title ? `<span class="w-title">${rich(b.title, paint)}${b.caption && !/[.?!:]$/.test(L(b.title).trim()) ? '.' : ''}</span>` : ''}${b.caption ? ` ${rich(b.caption, paint)}` : ''}`));
  const bReset = h('button', 'w-reset', t('reset'));
  bReset.type = 'button'; bReset.title = t('resetTitle');
  cap.append(bReset);
  d.append(cap);
  let mine = [];
  const stopMine = () => { mine.forEach(fn => { try { fn(); } catch (e) {} }); mine = []; };
  onDispose(stopMine);
  const start = () => {
    try {
      const api = widgetAPI(el, fn => mine.push(fn), paint);
      api.showFig = n => { const x = cap.querySelector('.w-lab'); if (x) x.textContent = figText(n); };
      api.onFig = fn => { d.figGo = fn; };
      d.figGo = null;
      b.setup(el, api);
    }
    catch (e) { console.error(e); el.append(h('div', 'cl bad', t('failed') + esc(e.message))); }
  };
  bReset.onclick = () => {
    el.style.minHeight = el.offsetHeight + 'px';
    stopMine();
    el.innerHTML = '';
    themeFigs = themeFigs.filter(f => f.canvas.isConnected);
    start();
    requestAnimationFrame(() => { el.style.minHeight = ''; });
  };
  if (PRINT()) start(); else setTimeout(start, 0);
  return d;
}

/* ---------------- glossary popover ---------------- */
const pop = h('div', 'pop');
pop.hidden = true;
let popFor = null;
function showPop(btn) {
  const k = btn.dataset.k, def = glossary[k];
  pop.innerHTML = btn.dataset.tip ? rich(tipDefs.get(btn.dataset.tip) || '') : `<b>${btn.innerHTML}</b>${def ? rich(def) : `<i>${t('noDef')}</i>`}<a href="${GLOSSARY_HREF()}">${t('allTerms')}</a>`;
  pop.hidden = false;
  popFor = btn;
  const r = btn.getBoundingClientRect(), pw = Math.min(btn.dataset.tip ? 400 : 340, innerWidth - 24);
  pop.style.width = pw + 'px';
  let x = r.left + r.width / 2 - pw / 2 + scrollX;
  x = Math.max(12 + scrollX, Math.min(x, scrollX + innerWidth - pw - 12));
  pop.style.left = x + 'px';
  pop.style.top = (r.bottom + 10 + scrollY) + 'px';
  const ph = pop.getBoundingClientRect().height;
  if (r.bottom + 10 + ph > innerHeight && r.top - ph - 10 > 0) pop.style.top = (r.top - ph - 10 + scrollY) + 'px';
}
function hidePop() { pop.hidden = true; popFor = null; }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const x = e.target.closest && e.target.closest('.term'); if (x) showPop(x); else if (popFor && !e.target.closest('.pop')) hidePop(); });
document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('.term'); if (x) { e.preventDefault(); if (popFor === x && !pop.hidden) hidePop(); else showPop(x); } else if (!e.target.closest('.pop')) hidePop(); });
addEventListener('keydown', e => { if (e.key === 'Escape') hidePop(); });

/* ---------------- figure references ---------------- */
document.addEventListener('click', e => {
  const r = e.target.closest && e.target.closest('.figref');
  if (!r) return;
  const f = document.querySelector(`[data-fig~="${r.dataset.fig}"]:not(.figref)`);
  if (!f) return;
  if (f.figGo) f.figGo(+r.dataset.fig.slice(1));
  f.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
  f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash');
});

/* ---------------- layout & routing ---------------- */
let sideEl, mainEl;
const SITE = window.BOOK_SITE || null;
const ONLINE = !SITE && /\.github\.io$/.test(location.hostname);
const PATHS = !!SITE || ONLINE;
const BASE = SITE ? SITE.base : './';
const pathFor = (r, lg = lang) => r.kind === 'lesson' ? `${BASE}${lg}/${r.id}/` : r.kind === 'glossary' ? `${BASE}${lg}/glossary/` : lg === 'en' ? BASE : `${BASE}${lg}/`;
const lessonHref = id => PATHS ? pathFor({ kind: 'lesson', id }) : '?ch=' + encodeURIComponent(id);
const GLOSSARY_HREF = () => PATHS ? pathFor({ kind: 'glossary' }) : '?glossary';
const PDF_HREF = () => `https://github.com/baronets-turk/calculus-made-easy/releases/download/pdf/calculus-made-easy${lang === 'en' ? '' : '.' + lang}.pdf`;
const HOME_HREF = () => PATHS ? pathFor({ kind: 'home' }) : '?';
/** The browser-tab title of a route, also used as the <title> of the prerendered pages. */
function pageTitle(r) {
  if (r.kind === 'glossary') return `${t('glossary')} — ${t('book')}`;
  const l = r.kind === 'lesson' && lessons.find(x => x.id === r.id);
  if (!l) return t('book');
  return `${l.label ? `${t('chapter')} ${l.label}. ` : ''}${L(l.title)} — ${t('book')}`;
}
function currentRoute() {
  if (SITE) return SITE.route;
  const q = new URLSearchParams(location.search);
  if (q.has('ch')) return { kind: 'lesson', id: q.get('ch') };
  if (q.has('glossary')) return { kind: 'glossary' };
  if (q.has('print')) return { kind: 'print' };
  return { kind: 'home' };
}
const routeKey = r => r.kind === 'lesson' ? 'ch:' + r.id : r.kind;
function navigate(url) {
  try { history.pushState(null, '', url); } catch (e) { location.href = url; return; }
  route();
}
function closeNav() { document.body.classList.remove('nav-open'); }
function partsOf() {
  const parts = [];
  lessons.forEach(l => { const name = L(l.part); let p = parts.find(x => x.name === name); if (!p) { p = { name, items: [] }; parts.push(p); } p.items.push(l); });
  return parts;
}
function ring(p) {
  const f = p.total ? p.done / p.total : 0, C = 2 * Math.PI * 7;
  return `<svg class="ring${f >= 1 ? ' full' : ''}" viewBox="0 0 18 18" width="18" height="18"><circle cx="9" cy="9" r="7" class="r0"/><circle cx="9" cy="9" r="7" class="r1" stroke-dasharray="${(f * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 9 9)"/></svg>`;
}
const numLabel = l => l.label || '';
function refreshSidebar() {
  if (!sideEl) return;
  const cur = routeKey(currentRoute());
  const total = lessons.reduce((s, l) => { const p = lessonProgress(l); return [s[0] + p.done, s[1] + p.total]; }, [0, 0]);
  sideEl.innerHTML = `
    <a class="brand" href="${HOME_HREF()}"><span class="mark">∫</span>${t('book')}</a>
    <div class="overall"><div class="bar"><i style="width:${total[1] ? (100 * total[0] / total[1]).toFixed(1) : 0}%"></i></div><span>${total[0]} / ${total[1]} ${t('solvedCount')}</span><div class="sync">${t('saved')}</div></div>
    ${partsOf().map(p => `<div class="part"><div class="pn">${esc(p.name)}</div>${p.items.map(l => `<a class="li${cur === 'ch:' + l.id ? ' on' : ''}" href="${lessonHref(l.id)}">${ring(chapterProgress(l))}<span class="n">${numLabel(l)}</span><span class="t">${esc(L(l.title))}</span></a>`).join('')}</div>`).join('')}
    <div class="part"><div class="pn">${t('reference')}</div><a class="li${cur === 'glossary' ? ' on' : ''}" href="${GLOSSARY_HREF()}"><span class="n">Aa</span><span class="t">${t('glossary')} (${Object.keys(glossary).length} ${t('terms')})</span></a></div>
    <div class="side-foot"><button class="btn ghost" id="themeBtn">${t('theme')}: ${t('themeNames')[document.documentElement.dataset.theme || 'auto']}</button>${Object.keys(texts).length > 1 ? `<button class="btn ghost" id="langBtn" lang="${nextLang()}">${({ en: 'English', ru: 'Русский' })[nextLang()] || nextLang().toUpperCase()}</button>` : ''}</div>`;
  $('#themeBtn', sideEl).onclick = () => {
    const order = ['auto', 'light', 'dark'], curT = document.documentElement.dataset.theme || 'auto';
    const next = order[(order.indexOf(curT) + 1) % 3];
    if (next === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = next;
    try { localStorage.setItem(LS_KEY + '.theme', next); } catch (e) {}
    refreshColors();
    refreshSidebar();
    themeFigs.forEach(f => f.redraw());
  };
  const lb = $('#langBtn', sideEl);
  if (lb) lb.onclick = () => {
    lang = nextLang();
    try { localStorage.setItem(LS_KEY + '.lang', lang); } catch (e) {}
    if (PATHS) { location.href = pathFor(currentRoute()); return; }
    document.documentElement.lang = lang;
    route();
  };
}
function dispose() { disposers.forEach(fn => { try { fn(); } catch (e) {} }); disposers = []; themeFigs = []; hidePop(); }

function showHome() {
  const counts = lessons.reduce((s, l) => { l.blocks.forEach(b => { if (b.type === 'widget') s.wid++; if (b.type === 'quiz' || b.type === 'check') s.q++; if (b.type === 'exercises') s.ex += Object.keys(b.items || {}).length; }); return s; }, { wid: 0, q: 0, ex: 0 });
  const last = Object.keys(store.done).length > 0 || !!store.last;
  const go = lessons.find(l => !chapterDone(l)) || lessons.find(l => l.id === store.last) || lessons[0];
  mainEl.innerHTML = '';
  const hero = h('section', 'hero');
  hero.innerHTML = `<div class="hero-top"><div>
      <div class="hero-kicker">${t('author')}</div>
      <h1>${t('book')}</h1>
      <p class="sub">${t('fullTitle')}</p>
      <div class="hero-cta"><a class="btn pri big" href="${lessonHref(go ? go.id : '')}">${last ? `${t('cont')}: ${esc(L(go.title))}` : t('start')}</a><a class="btn big" href="${GLOSSARY_HREF()}">${t('glossary')}</a><a class="btn big" href="${PDF_HREF()}">${t('printBook')}</a></div>
    </div>
    <blockquote class="epi"><p>${t('epigraph')}</p><cite>${t('epigraphSrc')}</cite></blockquote></div>`;
  const stage = h('div', 'hero-stage');
  hero.append(stage);
  mainEl.append(hero);
  if (Course.hero) {
    const el = h('div', 'w-body');
    stage.append(el);
    try { Course.hero(el, widgetAPI(el, onDispose)); } catch (e) { console.error(e); }
  }
  const map = h('section', 'home-sec');
  map.innerHTML = `<h2>${t('contents')}</h2>` + partsOf().map(p => `<div class="map-part"><div class="pn">${esc(p.name)}</div><div class="map">${p.items.map(l => { const pr = chapterProgress(l); return `<a href="${lessonHref(l.id)}" class="${pr.done === pr.total ? 'done' : ''}"><small>${l.label ? `${t('chapter')} ${l.label} · ` : ''}${l.minutes || 15} ${t('minutes')}</small><b>${esc(L(l.title))}</b><span>${rich(l.summary || '')}</span><i class="mbar"><i style="width:${pr.total ? 100 * pr.done / pr.total : 0}%"></i></i></a>`; }).join('')}</div></div>`).join('');
  mainEl.append(map);
}

function showGlossary() {
  mainEl.innerHTML = '';
  const s = h('section', 'lesson');
  s.append(h('div', 'l-kicker', t('reference')));
  s.append(h('h1', '', t('glossary')));
  const inp = h('input', 'gl-search'); inp.placeholder = t('filter'); inp.type = 'search';
  s.append(inp);
  const list = h('dl', 'gl');
  const name = k => (glossary[k] && glossary[k].term && glossary[k].term[lang]) || k;
  const keys = Object.keys(glossary).sort((a, b) => name(a).localeCompare(name(b), lang));
  const paint = q => { list.innerHTML = keys.filter(k => !q || name(k).toLowerCase().includes(q) || String(L(glossary[k])).toLowerCase().includes(q)).map(k => `<dt id="g-${esc(k)}">${esc(name(k))}</dt><dd>${rich(glossary[k])}</dd>`).join(''); };
  inp.oninput = () => paint(inp.value.trim().toLowerCase());
  paint('');
  s.append(list);
  mainEl.append(s);
}

function renderBlocks(l, s, ctx) {
  l.blocks.forEach((b, i) => {
    let el;
    try {
      switch (b.type) {
        case 'orig': el = renderOrig(b, ctx); break;
        case 'note': el = renderNote(b); break;
        case 'text': el = renderText(b); break;
        case 'h': el = renderH(b, ctx, i); break;
        case 'callout': el = renderCallout(b); break;
        case 'table': el = renderTable(b); break;
        case 'recap': el = renderRecap(b); break;
        case 'steps': el = renderSteps(b); break;
        case 'quiz': el = PRINT() ? null : renderQuiz(b, ctx, i); break;
        case 'check': el = renderCheck(b, ctx, i); break;
        case 'build': el = renderBuild(b, ctx, i); break;
        case 'exercises': el = renderExercises(b, ctx); break;
        case 'widget': el = (PRINT() && b.print === false) ? null : renderWidget(b); break;
        default: el = h('div', 'cl bad', 'Unknown block type: ' + esc(b.type));
      }
    } catch (e) { console.error(e); el = h('div', 'cl bad', `${t('blockFailed')}${i}: ${esc(e.message)}`); }
    if (el) s.append(el);
  });
}

function showLesson(id) {
  const idx = lessons.findIndex(l => l.id === id);
  if (idx < 0) return showHome();
  const l = lessons[idx];
  if (store.last !== l.id) { store.last = l.id; save(); }
  mainEl.innerHTML = '';
  const s = h('article', 'lesson');
  s.append(h('header', 'l-head', `${l.label ? `<div class="l-num"><span>${t('chapter')}</span>${l.label}</div>` : `<div class="l-kicker">${esc(L(l.part))}</div>`}<h1>${esc(L(l.title))}</h1>`));
  const ctx = { lesson: l, cursor: 0, seenTerms: new Set(), answers: [] };
  renderBlocks(l, s, ctx);
  const nav = h('div', 'l-nav');
  const prev = lessons[idx - 1], next = lessons[idx + 1];
  const pr = lessonProgress(l);
  nav.innerHTML = `${prev ? `<a class="btn" href="${lessonHref(prev.id)}">← ${esc(L(prev.title))}</a>` : '<span></span>'}<span class="l-prog">${pr.total ? `${pr.done} / ${pr.total} ${t('done')}` : ''}</span>${next ? `<a class="btn pri" href="${lessonHref(next.id)}">${esc(L(next.title))} →</a>` : '<span></span>'}`;
  const markRead = () => { if (!store.done[readKey(l)]) { store.done[readKey(l)] = true; save(); refreshSidebar(); } };
  if (!pr.total && next) nav.querySelector('.btn.pri').addEventListener('click', markRead);
  if (!pr.total && !next) markRead();
  s.append(nav);
  mainEl.append(s);
}

/* ---------------- print: the whole book as pages ---------------- */
function showPrint() {
  document.body.classList.add('print');
  document.body.innerHTML = '';
  const q = new URLSearchParams(location.search);
  const pages = Object.fromEntries((q.get('pages') || '').split(',').filter(Boolean).map(x => x.split(':')));
  const pad = new Set((q.get('pad') || '').split(',').filter(Boolean));
  const book = h('div', 'book');
  const pageCss = [];
  book.innerHTML = `<section class="pg-title"><div class="tt-top"><h1>${t('book')}</h1><p class="tt-sub">${t('fullTitle')}</p></div><div class="tt-mid"><p class="tt-epi">${t('epigraph')}</p><p class="tt-epis">${t('epigraphSrc')}</p></div><div class="tt-bot">${t('author')}</div></section><section class="pg-blank"></section>`;
  const toc = h('section', 'pg-toc');
  const tocRow = (id, n, title) => `<li><a href="#p-${id}"><span class="tn">${n}</span><span class="tt">${title}</span><span class="tp">${pages[id] || ''}</span></a></li>`;
  toc.innerHTML = `<h2>${t('contents')}</h2><ol>${lessons.map(l => tocRow(l.id, l.label || '', esc(L(l.title)))).join('')}${tocRow('answers', '', t('answers'))}</ol>`;
  book.append(toc);
  const blank = id => { if (pad.has(id)) book.append(h('section', 'pg-blank')); };
  const answers = [];
  lessons.forEach(l => {
    blank(l.id);
    const s = h('article', 'pchap');
    s.id = 'p-' + l.id;
    s.dataset.mark = l.id;
    s.style.page = 'c-' + l.id;
    const run = esc(L(l.title)).replace(/"/g, '\\"');
    pageCss.push(`@page c-${l.id}:left{@top-left{content:counter(page) "\\2003\\2003 ${t('book')}"}}@page c-${l.id}:right{@top-right{content:"${run}\\2003\\2003" counter(page)}}`);
    s.append(h('div', 'pc-num', l.label ? `${t('chapter')} ${l.label}` : ''));
    s.append(h('h1', 'pc-title', esc(L(l.title))));
    const ctx = { lesson: l, cursor: 0, seenTerms: new Set(), answers: [] };
    renderBlocks(l, s, ctx);
    if (ctx.answers.length) answers.push({ l, items: ctx.answers });
    book.append(s);
  });
  blank('answers');
  const ap = h('section', 'pchap pg-answers');
  ap.id = 'p-answers';
  ap.innerHTML = `<h1 class="pc-title">${t('answers')}</h1>` + answers.map(a => `<h3>${a.l.label ? `${t('chapter')} ${a.l.label}. ` : ''}${esc(L(a.l.title))}</h3><ol class="pa-list">${a.items.map((x, i) => `<li><b>${x.label || i + 1}</b> ${x.html}</li>`).join('')}</ol>`).join('');
  book.append(ap);
  const st = h('style', '', pageCss.join('\n'));
  document.head.append(st);
  document.body.append(book);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    themeFigs.forEach(f => f.redraw());
    book.querySelectorAll('.fig canvas').forEach(c => {
      try { const img = new Image(); img.src = c.toDataURL('image/png'); img.className = 'fig-img'; c.replaceWith(img); } catch (e) {}
    });
    document.body.classList.add('print-ready');
  }));
}

function nextLang() { const ls = Object.keys(texts); return ls[(ls.indexOf(lang) + 1) % ls.length]; }
function route() {
  dispose();
  const r = currentRoute();
  document.title = pageTitle(r);
  if (r.kind === 'print') return showPrint();
  if (r.kind === 'lesson') showLesson(r.id);
  else if (r.kind === 'glossary') showGlossary();
  else showHome();
  refreshSidebar();
  closeNav();
  window.scrollTo(0, 0);
}

/** Moves the phone header out of view with the page while scrolling down and back while scrolling up, then settles it fully in or out. */
function autoHide(bar) {
  let h = 0, off = 0, lastY = scrollY, dir = 0, raf = 0, timer = 0;
  const measure = () => { h = bar.offsetHeight; };
  const put = () => { bar.style.transform = off ? `translateY(${-off}px)` : ''; };
  const settle = () => {
    if (!off || off === h) return;
    off = dir > 0 && scrollY > h ? h : 0;
    if (!reduceMotion()) bar.classList.add('snap');
    put();
  };
  const frame = () => {
    raf = 0;
    const y = Math.max(0, scrollY), d = y - lastY;
    lastY = y;
    if (!h || !d) return;
    dir = Math.sign(d);
    bar.classList.remove('snap');
    off = y <= 0 ? 0 : Math.min(h, Math.max(0, off + d));
    put();
    clearTimeout(timer);
    timer = setTimeout(settle, 150);
  };
  measure();
  addEventListener('resize', () => { measure(); if (!h) { off = 0; put(); } }, { passive: true });
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
}

function boot() {
  lessons.sort((a, b) => a.num - b.num);
  try { const x = localStorage.getItem(LS_KEY + '.theme'); if (x && x !== 'auto') document.documentElement.dataset.theme = x; } catch (e) {}
  try { const x = new URLSearchParams(location.search).get('lang') || localStorage.getItem(LS_KEY + '.lang'); if (x && texts[x]) lang = x; } catch (e) {}
  if (SITE) { lang = SITE.lang; try { localStorage.setItem(LS_KEY + '.lang', lang); } catch (e) {} }
  if (ONLINE) {
    const r = currentRoute();
    if (r.kind !== 'home' && r.kind !== 'print' || lang !== 'en') { location.replace(pathFor(r)); return; }
  }
  document.documentElement.lang = lang;
  if (new URLSearchParams(location.search).has('print')) { document.documentElement.dataset.theme = 'light'; return showPrint(); }
  document.body.innerHTML = '';
  const top = h('header', 'topbar', `<button class="btn ghost" id="navBtn">☰ ${t('chapters')}</button><a href="${HOME_HREF()}" class="brand"><span class="mark">∫</span>${t('book')}</a>`);
  sideEl = h('nav', 'side');
  mainEl = h('main', 'main');
  const scrim = h('div', 'scrim');
  document.body.append(top, sideEl, scrim, mainEl, pop);
  $('#navBtn').onclick = () => document.body.classList.toggle('nav-open');
  autoHide(top);
  scrim.addEventListener('click', closeNav);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { refreshColors(); themeFigs.forEach(f => f.redraw()); });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target) return;
    const href = a.getAttribute('href');
    if (!href.startsWith('?')) return;
    e.preventDefault();
    hidePop();
    navigate(href);
  });
  addEventListener('popstate', route);
  document.addEventListener('selectstart', e => { if (document.body.classList.contains('dragging')) e.preventDefault(); });
  route();
}
})();
