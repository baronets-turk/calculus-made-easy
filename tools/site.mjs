import { join, relative, dirname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { root, loadLessons, languages } from './load.mjs';
import { SITE_URL, pagePath, seoHead, HOME_DESCRIPTION } from './meta.mjs';

const build = () => execFileSync(process.execPath, [join(root, 'tools', 'build.mjs')], { cwd: root, stdio: 'inherit' });
build();

const { lessons } = loadLessons();
const langs = languages();
const Ls = (x, lang) => (x && typeof x === 'object' ? x[lang] || x.en : x || '');
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', n: 'ⁿ', x: 'ˣ' };
const SYM = { epsilon: 'ε', pi: 'π', theta: 'θ', times: '×', cdot: '·', int: '∫', infty: '∞', pm: '±', le: '≤', ge: '≥', alpha: 'α', omega: 'ω', ldots: '…', dots: '…', sin: 'sin', cos: 'cos', tan: 'tan', log: 'log' };
const plainMath = s => s
  .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
  .replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, '$1')
  .replace(/\\sqrt\{([^{}]*)\}/g, '√$1')
  .replace(/\\log_\\epsilon/g, 'ln')
  .replace(/\\([a-zA-Z]+)/g, (m, w) => SYM[w] ?? (/^(left|right|displaystyle|quad|qquad)$/.test(w) ? '' : w))
  .replace(/\^\{?([0-9nx-]+)\}?/g, (m, d) => [...d].map(c => SUP[c] || c).join(''))
  .replace(/\\[,;!]/g, ' ').replace(/[{}]/g, '');
const plain = s => s.replace(/\$([^$]+)\$/g, (m, x) => plainMath(x)).replace(/<[^>]+>/g, '').replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
const GLOSSARY = {
  en: 'The old and new terms of Calculus Made Easy explained: differential coefficient, increment, the ε of 1914 and more.',
  ru: 'Старые и новые термины книги «Математический анализ — это просто»: дифференциальный коэффициент, приращение, ε 1914 года и другие.',
};

const pages = [];
for (const lang of langs) {
  pages.push({ lang, route: { kind: 'home' }, home: true, description: HOME_DESCRIPTION[lang] });
  for (const l of lessons) pages.push({ lang, id: l.id, route: { kind: 'lesson', id: l.id }, description: plain(Ls(l.summary, lang)) });
  pages.push({ lang, id: 'glossary', route: { kind: 'glossary' }, description: GLOSSARY[lang] });
}

const hash = f => createHash('sha1').update(readFileSync(join(root, 'assets', f))).digest('hex').slice(0, 10);
const ver = { js: hash('book.js'), css: hash('book.css') };
const fileOf = p => p.home && p.lang === 'en' ? join(root, '_home.html') : join(root, pagePath(p.lang, p.id), 'index.html');
const baseOf = file => { const r = relative(dirname(file), root).split(sep).join('/'); return r ? r + '/' : './'; };
const themeScript = `<script>try{var t=localStorage.getItem('calcmadeeasy.v1.theme');if(t&&t!=='auto')document.documentElement.dataset.theme=t}catch(e){}</script>`;
const shell = (p, file, head, body) => {
  const base = baseOf(file);
  return `<!doctype html>
<html lang="${p.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}
${themeScript}
<link rel="stylesheet" href="${base}assets/book.css?v=${ver.css}">
</head>
<body>
${body}
<script>window.BOOK_SITE=${JSON.stringify({ base, lang: p.lang, route: p.route })};</script>
<script src="${base}assets/book.js?v=${ver.js}"></script>
<script>Course.boot();</script>
</body>
</html>
`;
};

for (const lang of langs) rmSync(join(root, lang), { recursive: true, force: true });

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, colorScheme: 'light' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
let homeEn = '';
for (const p of pages) {
  const file = fileOf(p);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, shell(p, file, '', ''));
  await page.goto(pathToFileURL(file).href);
  await page.waitForSelector('main.main > *');
  await page.evaluate(() => document.fonts.ready);
  const { title, body } = await page.evaluate(() => {
    document.querySelectorAll('canvas').forEach(c => { c.removeAttribute('width'); c.removeAttribute('height'); });
    return { title: document.title, body: document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '').trim() };
  });
  if (p.home && p.lang === 'en') {
    homeEn = body;
    await page.screenshot({ path: join(root, 'assets', 'og.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
    rmSync(file);
    continue;
  }
  writeFileSync(file, shell(p, file, seoHead({ lang: p.lang, id: p.id, title, description: p.description, langs, home: p.home }), body));
}
await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

writeFileSync(join(root, 'assets', 'home-en.html'), homeEn);
build();

const today = new Date().toISOString().slice(0, 10);
const ids = [undefined, ...lessons.map(l => l.id), 'glossary'];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${ids.flatMap(id => langs.map(lang => `<url><loc>${SITE_URL + pagePath(lang, id)}</loc><lastmod>${today}</lastmod>${langs.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL + pagePath(l, id)}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`;
writeFileSync(join(root, 'sitemap.xml'), sitemap);
console.log(`Prerendered ${pages.length - 1} pages and the home snapshot, sitemap.xml has ${ids.length * langs.length} addresses`);
