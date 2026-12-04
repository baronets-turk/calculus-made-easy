import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const read = p => readFileSync(join(root, p), 'utf8');
export const lessonFiles = () => readdirSync(join(root, 'lessons')).filter(f => f.endsWith('.js')).sort();
export const languages = () => readdirSync(join(root, 'text')).filter(d => existsSync(join(root, 'text', d)));

/** Runs every lesson file in a sandbox with a stub Course and returns what they registered. */
export function loadLessons() {
  const out = { lessons: [], glossary: {}, autoterms: [], hero: null, files: {} };
  const Course = {
    lesson(l) { out.lessons.push(l); },
    glossary(o) { Object.assign(out.glossary, Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]))); },
    autoterm(list) { out.autoterms.push(...list); },
  };
  const ctx = vm.createContext({ Course, Math, console });
  for (const f of lessonFiles()) {
    const before = out.lessons.length;
    vm.runInContext(read('lessons/' + f), ctx, { filename: f });
    out.lessons.slice(before).forEach(l => { out.files[l.id] = f; });
  }
  out.hero = Course.hero || null;
  out.lessons.sort((a, b) => a.num - b.num);
  return out;
}

export function chapterText(lang, key) {
  const p = join(root, 'text', lang, key + '.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}
