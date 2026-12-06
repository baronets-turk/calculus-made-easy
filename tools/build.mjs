import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, read, lessonFiles, loadLessons, chapterText, languages } from './load.mjs';
import { seoHead, HOME_DESCRIPTION } from './meta.mjs';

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

const scripts = [katexJs, read('src/expr.js'), read('src/core.js'), textCalls.join('\n') + '\n' + imgCalls.join('\n'), ...lessonFiles().map(f => `/* ${f} */\n${read('lessons/' + f)}`)];
const styles = [katexCss, read('src/style.css')];
const snapFile = join(root, 'assets', 'home-en.html');
const snapshot = existsSync(snapFile) ? readFileSync(snapFile, 'utf8') : '';

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${seoHead({ lang: 'en', title: 'Calculus Made Easy', description: HOME_DESCRIPTION.en, langs: languages(), home: true })}
${styles.map(s => `<style>\n${s}\n</style>`).join('\n')}
</head>
<body>
${snapshot}
${scripts.map(s => `<script>\n${js(s)}\n</script>`).join('\n')}
<script>Course.boot();</script>
</body>
</html>
`;
writeFileSync(join(root, 'index.html'), html);
mkdirSync(join(root, 'assets'), { recursive: true });
writeFileSync(join(root, 'assets', 'book.js'), scripts.join('\n;\n'));
writeFileSync(join(root, 'assets', 'book.css'), styles.join('\n'));
console.log(`Built index.html: ${lessons.length} chapters, ${images.size} original figures, ${(html.length / 1024).toFixed(0)} KB`);
