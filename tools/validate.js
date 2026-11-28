// Usage: node validate.js [chXX ...]   (no args = all files in ../content)
// Checks structure, ar/fr parity, and that every $...$ formula renders with KaTeX.
const fs = require('fs'), path = require('path'), katex = require('katex');
const dir = path.join(__dirname, '..', 'content');
const files = process.argv.slice(2).length
  ? process.argv.slice(2).map(f => path.join(dir, f.replace(/\.json$/, '') + '.json'))
  : fs.readdirSync(dir).filter(f => /^ch\d+\.json$/.test(f)).map(f => path.join(dir, f));

const MIN = { objectives: 3, lesson: 4, examples: 3, mistakes: 3, practice: 6, quiz: 10, cards: 8, summary: 5 };
let errors = 0;
const err = (f, m) => { errors++; console.log(`ERR ${path.basename(f)}: ${m}`); };

function checkMath(f, where, s) {
  if (typeof s !== 'string') return err(f, `${where}: not a string`);
  // No string needs a tab, newline or other control char: they come from a single backslash (\t in \times, \n in \neq, \f in \frac, \b in \beta).
  if (/[\x00-\x1f]/.test(s)) err(f, `${where}: control char (single backslash like \\t, \\n, \\f or \\b?)`);
  // $$...$$ first, then $...$
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let m, stripped = s.replace(re, '');
  if (stripped.includes('$')) err(f, `${where}: unbalanced $`);
  while ((m = re.exec(s))) {
    const tex = m[1] || m[2];
    try { katex.renderToString(tex, { throwOnError: true, displayMode: !!m[1] }); }
    catch (e) { err(f, `${where}: KaTeX "${tex}" -> ${e.message.split('\n')[0]}`); }
  }
}
function walk(f, where, v) {
  if (typeof v === 'string') return checkMath(f, where, v);
  if (Array.isArray(v)) return v.forEach((x, i) => walk(f, `${where}[${i}]`, x));
  if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(f, `${where}.${k}`, v[k]);
}

for (const f of files) {
  let d;
  try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { err(f, 'JSON parse: ' + e.message); continue; }
  for (const k of ['id', 'section', 'semester', 'weeks', 'icon']) if (d[k] === undefined) err(f, `missing ${k}`);
  for (const L of ['fr', 'ar']) {
    const c = d[L];
    if (!c) { err(f, `missing ${L}`); continue; }
    for (const k of ['title', 'hook']) if (typeof c[k] !== 'string' || !c[k]) err(f, `${L}.${k} missing`);
    for (const [k, n] of Object.entries(MIN)) if (!Array.isArray(c[k]) || c[k].length < n) err(f, `${L}.${k} needs >= ${n} items (has ${c[k] ? c[k].length : 0})`);
    (c.lesson || []).forEach((s, i) => { if (!s.title || !s.body) err(f, `${L}.lesson[${i}] needs title, body`); if (s.check && (!s.check.q || !s.check.a)) err(f, `${L}.lesson[${i}].check needs q,a`); });
    (c.examples || []).forEach((e, i) => { if (!e.problem || !e.answer || !Array.isArray(e.steps) || !e.steps.length) err(f, `${L}.examples[${i}] incomplete`); (e.steps || []).forEach((s, j) => { if (!s.do) err(f, `${L}.examples[${i}].steps[${j}] needs do`); }); });
    (c.mistakes || []).forEach((m, i) => { if (!m.wrong || !m.right || !m.why) err(f, `${L}.mistakes[${i}] needs wrong,right,why`); });
    (c.practice || []).forEach((p, i) => { if (!p.q || !p.answer || ![1, 2, 3].includes(p.level) || !Array.isArray(p.hints)) err(f, `${L}.practice[${i}] needs q,answer,level 1-3,hints[]`); });
    (c.quiz || []).forEach((q, i) => {
      if (!q.q || !Array.isArray(q.choices) || q.choices.length !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3 || !q.explain || ![1, 2, 3].includes(q.level)) err(f, `${L}.quiz[${i}] needs q, 4 choices, answer 0-3, explain, level`);
      else if (new Set(q.choices).size !== 4) err(f, `${L}.quiz[${i}] duplicate choices`);
    });
    (c.cards || []).forEach((k, i) => { if (!k.front || !k.back) err(f, `${L}.cards[${i}] needs front, back`); });
    walk(f, L, c);
  }
  if (d.fr && d.ar) {
    for (const k of ['lesson', 'examples', 'practice', 'quiz', 'cards']) if ((d.fr[k] || []).length !== (d.ar[k] || []).length) err(f, `fr/ar ${k} count differs`);
    (d.fr.quiz || []).forEach((q, i) => { const a = (d.ar.quiz || [])[i]; if (a && a.answer !== q.answer) err(f, `quiz[${i}] answer index differs fr=${q.answer} ar=${a.answer}`); });
  }
  if (!errors) console.log(`OK  ${path.basename(f)}`);
}
/* ---- Gate files: content/chXX.gate.json (prerequisites, lesson step checks, extra quiz pool) ---- */
function checkQcm(f, where, q, needLevel) {
  if (!q || !q.q || !Array.isArray(q.choices) || q.choices.length !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3 || !q.explain)
    return err(f, `${where}: needs q, 4 choices, answer 0-3, explain`);
  if (new Set(q.choices).size !== 4) err(f, `${where}: duplicate choices`);
  if (needLevel && ![1, 2, 3].includes(q.level)) err(f, `${where}: needs level 1-3`);
}
for (const base of files) {
  const gf = base.replace(/\.json$/, '.gate.json');
  if (!fs.existsSync(gf)) { console.log(`--  ${path.basename(gf)} missing`); continue; }
  const before = errors;
  let g, d;
  try { g = JSON.parse(fs.readFileSync(gf, 'utf8')); d = JSON.parse(fs.readFileSync(base, 'utf8')); } catch (e) { err(gf, 'JSON parse: ' + e.message); continue; }
  if (g.id !== d.id) err(gf, `id ${g.id} differs from ${d.id}`);
  for (const L of ['fr', 'ar']) {
    const c = g[L]; if (!c) { err(gf, `missing ${L}`); continue; }
    if (!Array.isArray(c.prereqs) || c.prereqs.length < 3 || c.prereqs.length > 5) err(gf, `${L}.prereqs needs 3-5 concepts`);
    (c.prereqs || []).forEach((p, i) => {
      if (!p.concept || !p.reminder) err(gf, `${L}.prereqs[${i}] needs concept, reminder`);
      if (p.from !== null && !(typeof p.from === 'string' && /^ch\d\d$/.test(p.from) && p.from < d.id)) err(gf, `${L}.prereqs[${i}].from must be null or an earlier chapter id`);
      if (!Array.isArray(p.questions) || p.questions.length < 2) err(gf, `${L}.prereqs[${i}] needs >= 2 questions`);
      (p.questions || []).forEach((q, j) => checkQcm(gf, `${L}.prereqs[${i}].questions[${j}]`, q));
    });
    const n = (d[L].lesson || []).length;
    if (!Array.isArray(c.stepChecks) || c.stepChecks.length !== n) err(gf, `${L}.stepChecks needs ${n} entries (one per lesson step)`);
    (c.stepChecks || []).forEach((arr, i) => {
      if (!Array.isArray(arr) || arr.length < 2) err(gf, `${L}.stepChecks[${i}] needs >= 2 questions`);
      (arr || []).forEach((q, j) => checkQcm(gf, `${L}.stepChecks[${i}][${j}]`, q));
    });
    if (!Array.isArray(c.quizMore) || c.quizMore.length < 10) err(gf, `${L}.quizMore needs >= 10 questions`);
    (c.quizMore || []).forEach((q, i) => checkQcm(gf, `${L}.quizMore[${i}]`, q, true));
    const old = new Set((d[L].quiz || []).map(q => q.q));
    (c.quizMore || []).forEach((q, i) => { if (old.has(q.q)) err(gf, `${L}.quizMore[${i}] repeats a quiz question`); });
    walk(gf, L, c);
  }
  if (g.fr && g.ar) {
    const flat = c => [...(c.prereqs || []).flatMap(p => p.questions || []), ...(c.stepChecks || []).flat(), ...(c.quizMore || [])];
    const a = flat(g.fr), b = flat(g.ar);
    if (a.length !== b.length) err(gf, `fr/ar question count differs (${a.length} vs ${b.length})`);
    a.forEach((q, i) => { if (b[i] && b[i].answer !== q.answer) err(gf, `fr/ar answer index differs at question #${i}`); });
    (g.fr.prereqs || []).forEach((p, i) => { const o = (g.ar.prereqs || [])[i]; if (o && o.from !== p.from) err(gf, `prereqs[${i}].from differs fr/ar`); });
  }
  if (errors === before) console.log(`OK  ${path.basename(gf)}`);
}
console.log(errors ? `${errors} error(s)` : 'ALL OK');
process.exit(errors ? 1 : 0);
