// Joins content/*.json and raw/manifest.json into site/data.js (works from file://, no server needed).
// Usage: node build.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const contentDir = path.join(ROOT, 'content');
const manifestPath = path.join(ROOT, 'raw', 'manifest.json');

const chapters = fs.readdirSync(contentDir).filter(f => /^ch\d+\.json$/.test(f)).sort()
  .map(f => {
    const c = JSON.parse(fs.readFileSync(path.join(contentDir, f), 'utf8'));
    const gf = path.join(contentDir, f.replace(/\.json$/, '.gate.json'));
    if (fs.existsSync(gf)) {
      const g = JSON.parse(fs.readFileSync(gf, 'utf8'));
      for (const L of ['fr', 'ar']) Object.assign(c[L], { prereqs: g[L].prereqs, stepChecks: g[L].stepChecks, quizMore: g[L].quizMore });
    } else console.warn('no gate file for', c.id);
    return c;
  });

// Resource type from the Arabic title. Order of the checks matters.
function typeOf(t) {
  if (/QCM|الإختيار من متعدد/.test(t)) return 'qcm';
  if (/ملخص/.test(t)) return 'summary';
  if (/سلسلة/.test(t)) return 'series';
  if (/غير محلولة/.test(t)) return 'unsolved';
  if (/محلولة|تمرين/.test(t)) return 'solved';
  if (/فرض|امتحان|أولمبياد|الأولمبياد/.test(t)) return 'test';
  if (/الدرس|جذاذة/.test(t)) return 'course';
  return 'other';
}
const ORDER = ['summary', 'course', 'solved', 'series', 'unsolved', 'test', 'other', 'qcm'];

let sections = [];
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  sections = manifest.map((s, i) => ({
    index: i,
    name: s.name,
    items: s.items
      .filter(it => it.files && it.files.length)
      .map(it => ({ id: it.id, title: it.title, type: typeOf(it.title),
        // l = local copy (used when the site is opened from disk), r = original alloschool address (used online, e.g. GitHub Pages)
        files: it.files.map((f, k) => ({ l: '../raw/' + f.split(/[\\/]/).map(encodeURIComponent).join('/'), r: (it.urls || [])[k] || null })) }))
      .sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type)),
    videos: s.items.filter(it => it.videos && it.videos.length).map(it => ({ title: it.title, ids: it.videos }))
  }));
} else console.warn('raw/manifest.json not found: no PDF links');

// Exercises to solve: every exercise/test PDF, paired with its correction PDF (a correction is never an exercise).
// level = estimate from the PDF type (1 easy, 2 medium, 3 hard); content/pdf-levels.json { "<itemId>": 1|2|3 } overrides it.
const levelsPath = path.join(contentDir, 'pdf-levels.json');
const levelOverride = {};
// pdf-levels.part-*.json come from reading each PDF; pdf-levels.json (hand corrections) wins over them.
fs.readdirSync(contentDir).filter(f => /^pdf-levels\.part-.+\.json$/.test(f)).sort()
  .forEach(f => Object.assign(levelOverride, JSON.parse(fs.readFileSync(path.join(contentDir, f), 'utf8'))));
if (fs.existsSync(levelsPath)) Object.assign(levelOverride, JSON.parse(fs.readFileSync(levelsPath, 'utf8')));
// content/pdf-exclude.json { "<itemId>": "reason" }: PDFs with wrong content, never counted as exercises.
const exclude = fs.existsSync(path.join(contentDir, 'pdf-exclude.json')) ? JSON.parse(fs.readFileSync(path.join(contentDir, 'pdf-exclude.json'), 'utf8')) : {};
const isCorrection = t => /تصحيح|التصحيح/.test(t);
const norm = t => t.replace(/\(?\s*(ال)?تصحيح\s*\)?/g, '').replace(/الموضوع/g, '').replace(/[\s\-–():]+/g, '');
const baseLevel = { solved: 1, series: 2, unsolved: 2, test: 2 };
sections.forEach(s => {
  const olympiad = /أولمبياد|الأولمبياد/.test(s.name);
  const cands = s.items.filter(it => ['solved', 'series', 'unsolved', 'test'].includes(it.type) && !exclude[it.id]);
  const corr = {};
  cands.filter(it => isCorrection(it.title)).forEach(it => (corr[norm(it.title)] = corr[norm(it.title)] || []).push(...it.files));
  s.exercises = cands.filter(it => !isCorrection(it.title)).map(it => ({
    id: it.id, title: it.title, kind: olympiad ? 'olympiad' : it.type === 'test' ? 'test' : 'exercise',
    level: levelOverride[it.id] || (olympiad ? 3 : baseLevel[it.type] || 2), estimated: !levelOverride[it.id],
    files: it.files, solution: corr[norm(it.title)] || null
  }));
});
const exN = sections.reduce((n, s) => n + s.exercises.length, 0);
console.log(`${exN} exercise PDFs to solve (${sections.reduce((n, s) => n + s.exercises.filter(e => e.solution).length, 0)} with a correction PDF)`);

const data = { builtAt: new Date().toISOString(), chapters, sections };
const out = path.join(ROOT, 'site', 'data.js');
fs.writeFileSync(out, 'window.DATA = ' + JSON.stringify(data) + ';\n');
const pdfs = sections.reduce((n, s) => n + s.items.reduce((m, it) => m + it.files.length, 0), 0);
console.log(`wrote ${out}: ${chapters.length} chapters, ${sections.length} sections, ${pdfs} PDF links`);
