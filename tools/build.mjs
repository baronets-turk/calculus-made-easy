import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, read, lessonFiles, loadLessons, chapterText, languages } from './load.mjs';

const js = s => s.replace(/<\/script/gi, '<\\/script');
const katexDir = join(root, 'node_modules', 'katex', 'dist');
const katexCss = readFileSync(join(katexDir, 'katex.min.css'), 'utf8').replace(/src:url\(fonts\/([^)]+)\.woff2\) format\("woff2"\)[^;}]*/g, (m, name) =>
  `src:url(data:font/woff2;base64,${readFileSync(join(katexDir, 'fonts', name + '.woff2')).toString('base64')}) format("woff2")`);
const katexJs = readFileSync(join(katexDir, 'katex.min.js'), 'utf8');

const { lessons } = loadLessons();
const chapters = [...new Set(lessons.map(l => l.chapter).filter(Boolean))];
const textCalls = [], images = new Set();
for (const lang of languages()) for (const key of chapters) {
  const tx = chapterText(lang, key);
  if (!tx) continue;
  textCalls.push(`Course.text(${JSON.stringify(key)},${JSON.stringify(lang)},${JSON.stringify(tx)});`);
}
for (const l of lessons) {
  const tx = chapterText('en', l.chapter);
  if (!tx) continue;
  const hidden = new Set(l.blocks.filter(b => b.type === 'orig').flatMap(b => [...(b.skip || []), ...Object.keys(b.figs || {})]));
  tx.blocks.filter(b => b.kind === 'fig' && !hidden.has(b.id)).forEach(b => images.add(b.src));
}
const imgCalls = [...images].map(name => {
  const p = join(root, 'figs', 'orig', name);
  return existsSync(p) ? `Course.image(${JSON.stringify(name)},"data:image/png;base64,${readFileSync(p).toString('base64')}");` : '';
});

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Calculus Made Easy</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231a1916'/%3E%3Ctext x='16' y='24' font-size='22' font-style='italic' font-family='Georgia,serif' fill='%23fbfaf6' text-anchor='middle'%3E%E2%88%AB%3C/text%3E%3C/svg%3E">
<meta name="description" content="Silvanus P. Thompson's Calculus Made Easy with figures you can move and exercises that check your answers.">
<style>
${katexCss}
</style>
<style>
${read('src/style.css')}
</style>
</head>
<body>
<noscript>This book needs JavaScript.</noscript>
<script>
${js(katexJs)}
</script>
<script>
${js(read('src/expr.js'))}
</script>
<script>
${js(read('src/core.js'))}
</script>
<script>
${js(textCalls.join('\n'))}
${imgCalls.join('\n')}
</script>
${lessonFiles().map(f => `<script>\n/* ${f} */\n${js(read('lessons/' + f))}\n</script>`).join('\n')}
<script>Course.boot();</script>
</body>
</html>
`;
const out = join(root, 'index.html');
writeFileSync(out, html);
console.log(`Built index.html: ${lessons.length} chapters, ${images.size} original figures, ${(html.length / 1024).toFixed(0)} KB`);
