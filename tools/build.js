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

const data = { builtAt: new Date().toISOString(), chapters, sections };
const out = path.join(ROOT, 'site', 'data.js');
fs.writeFileSync(out, 'window.DATA = ' + JSON.stringify(data) + ';\n');
const pdfs = sections.reduce((n, s) => n + s.items.reduce((m, it) => m + it.files.length, 0), 0);
console.log(`wrote ${out}: ${chapters.length} chapters, ${sections.length} sections, ${pdfs} PDF links`);
