import fs from 'fs';
export default async function run(page) {
  const base = page.url().split('#')[0]; const bad = []; let pages = 0, katex = 0;
  // Unlock everything in this throwaway profile: every test passed, every PDF exercise solved.
  const D = JSON.parse(fs.readFileSync('C:/Users/hamza/projects/maths/site/data.js', 'utf8').replace(/^window.DATA = /, '').replace(/;\s*$/, ''));
  const st = { lang: 'ar', ch: {}, pdf: {}, days: [], srs: {}, log: [] };
  D.chapters.forEach(c => st.ch[c.id] = { best: 100, attempts: [{ d: '2026-11-28', pct: 100 }] });
  D.sections.forEach(s => (s.exercises || []).forEach(e => st.pdf[e.id] = 'done'));
  await page.evaluate(s => localStorage.setItem('tc-maths-v1', s), JSON.stringify(st));
  for (const lang of ['ar', 'fr']) {
    await page.evaluate(l => { const s = JSON.parse(localStorage.getItem('tc-maths-v1')); s.lang = l; localStorage.setItem('tc-maths-v1', JSON.stringify(s)); }, lang);
    for (let i = 1; i <= 15; i++) {
      const id = 'ch' + String(i).padStart(2, '0');
      for (const tab of ['prereq', 'learn', 'examples', 'practice', 'quiz', 'pdfex', 'cards', 'memo', 'docs']) {
        await page.goto(`${base}#/ch/${id}/${tab}`); await page.reload(); await page.waitForSelector('.tabs');
        if (tab === 'examples') for (const b of await page.locator('button[data-a=step]').all()) { for (let k = 0; k < 6; k++) { const x = page.locator('button[data-a=step]').first(); if (await x.count()) await x.click(); } }
        if (tab === 'practice') { for (let k = 0; k < 8; k++) { const x = page.locator('button[data-a=show]').first(); if (await x.count()) await x.click(); } }
        const e = await page.locator('.katex-error').count(); katex += await page.locator('.katex').count(); pages++;
        const raw = await page.evaluate(() => { const w = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT); let n, out = []; while ((n = w.nextNode())) { if (n.parentElement.closest('.katex')) continue; if (/\$|\[a-z]/.test(n.textContent)) out.push(n.textContent.slice(0, 60)); } return out; });
        if (e || raw.length) bad.push({ lang, id, tab, katexErrors: e, rawTex: raw.slice(0, 3) });
      }
    }
  }
  await page.goto(`${base}#/plan`); await page.reload(); await page.waitForSelector('.week');
  const now = await page.locator('.week.now').innerText().catch(() => null);
  await page.goto(`${base}#/tests`); await page.reload(); await page.waitForTimeout(300);
  const tests = await page.locator('a[data-f]').count();
  await page.screenshot({ path: 'C:/Users/hamza/AppData/Local/Temp/claude/119f1c40eb19f697/1be62745-b27b-4f36-8f51-8032957ad88f/scratchpad/tests-fr.png' });
  await page.goto(`${base}#/`); await page.reload(); await page.waitForSelector('.chap-card');
  await page.screenshot({ path: 'C:/Users/hamza/AppData/Local/Temp/claude/119f1c40eb19f697/1be62745-b27b-4f36-8f51-8032957ad88f/scratchpad/home-fr.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}#/ch/ch05/learn`); await page.reload(); await page.waitForSelector('.tabs');
  const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await page.screenshot({ path: 'C:/Users/hamza/AppData/Local/Temp/claude/119f1c40eb19f697/1be62745-b27b-4f36-8f51-8032957ad88f/scratchpad/mobile.png' });
  return { pages, katex, bad, now, tests, hscroll };
}
