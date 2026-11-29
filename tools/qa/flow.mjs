// Walks chapter 1 through the full mastery path and checks the locks, the coach and the progress page.
// Run: node browser.mjs "file:///.../site/index.html?qa" --script flow.mjs
export default async function run(page) {
  const o = {}; try { return await inner(page, o); } catch (e) { return { failedAt: page.url().split('#')[1], error: e.message.split(String.fromCharCode(10))[0], partial: o, text: (await page.locator('#app').innerText()).slice(0, 400) }; }
}
async function inner(page, out) {
  const base = page.url().split('#')[0]; const errs = [];
  const go = async h => { await page.goto(base + '#/blank'); await page.goto(base + h); await page.waitForTimeout(120); };
  const shot = n => page.screenshot({ path: `C:/Users/hamza/AppData/Local/Temp/claude/119f1c40eb19f697/1be62745-b27b-4f36-8f51-8032957ad88f/scratchpad/${n}.png` });
  // Answer the visible QCM: right (true) or wrong (false).
  const answer = async right => {
    const a = await page.evaluate(() => document.documentElement.dataset.qa);
    const sel = right ? `.choice[data-j="${a}"]` : `.choice:not([data-j="${a}"])`;
    await page.locator(sel).first().click();
  };
  const quizRun = async (rightFn) => { for (let n = 0; n < 60; n++) { if (!(await page.locator('.choice:not([disabled])').count())) break; await answer(rightFn(n)); await page.click('#nextq'); } };

  await page.evaluate(() => localStorage.clear()); await go('#/'); await page.reload(); await page.waitForSelector('.chap-card');
  out.locked = await page.locator('.chap-card.is-locked').count();

  // 1. Prerequisites: fail the first question, then retry and pass.
  await go('#/ch/ch01/prereq'); await page.click('#go');
  await quizRun(n => n !== 0);
  out.afterPrereqFail = { koCards: await page.locator('.prereq.ko').count(), learnLocked: await page.locator('.tabs a.locked').count() };
  await shot('prereq-fail');
  await page.click('#go'); await quizRun(() => true);
  out.prereqPassed = await page.locator('.coach.good').count() > 0;

  // 2. Lesson: first check wrong, then right on each step.
  await go('#/ch/ch01/learn');
  for (let i = 0; i < 15; i++) {
    if (!(await page.locator('.gate .choice:not([disabled])').count())) break;
    if (i === 0) { await answer(false); out.stepWrongCoach = await page.locator('.coach.bad').innerText(); await shot('step-wrong'); await page.click('#again'); }
    await answer(true);
    const nx = page.locator('#go'); if (await nx.count()) await nx.click();
  }
  out.examplesOpen = !(await page.locator('.tabs a.locked', { hasText: 'أمثلة' }).count());

  // 3. Examples: reveal every step.
  await go('#/ch/ch01/examples');
  for (let n = 0; n < 40; n++) { const b = page.locator('button[data-a=step]').first(); if (!(await b.count())) break; await b.click(); }
  // 4. Practice: level 2 locked until level 1 done.
  await go('#/ch/ch01/practice');
  out.practiceLevelLock = await page.locator('.card.muted').count();
  for (let n = 0; n < 30; n++) {
    const show = page.locator('button[data-a=show]').first(); if (!(await show.count())) break;
    await show.click(); await page.locator('button[data-a=ok]').first().click();
  }
  out.quizOpen = await page.locator('a[href$="/quiz"].btn').count();

  // 5. Mastery test: fail twice (summons), then pass.
  for (let k = 0; k < 2; k++) { await go('#/ch/ch01/quiz'); await page.click('#go'); await quizRun(n => n < 5); }
  out.failCoach = await page.locator('.coach.bad').innerText();
  await shot('mastery-fail');
  await go('#/ch/ch01/quiz'); await page.click('#go'); await quizRun(() => true);
  out.passCoach = await page.locator('.coach.good').innerText();
  await go('#/'); await page.waitForSelector('.chap-card');
  out.lockedAfterTestOnly = await page.locator('.chap-card.is-locked').count();
  await go('#/ch/ch01/pdfex');
  await page.locator('button[data-s=stuck]').first().click(); out.helpbox = await page.locator('.helpbox').count();
  await shot('pdfex-stuck');
  for (let n = 0; n < 40; n++) { const b = page.locator('button[data-s=done]').first(); if (!(await b.count())) break; await b.click(); }
  out.chapterDoneCoach = await page.locator('.coach.good').last().innerText();
  await go('#/'); await page.waitForSelector('.chap-card');
  out.lockedAfter = await page.locator('.chap-card.is-locked').count();

  // 6. Test-out of chapter 2 directly.
  await go('#/ch/ch02/testout'); await page.click('#go'); await quizRun(() => true);
  await go('#/ch/ch02/pdfex'); for (let n = 0; n < 40; n++) { const b = page.locator('button[data-s=done]').first(); if (!(await b.count())) break; await b.click(); }
  await go('#/'); await page.waitForSelector('.chap-card');
  out.lockedAfterTestout = await page.locator('.chap-card.is-locked').count();
  await shot('home-after');

  // 7. Progress page and French.
  await go('#/progress'); out.progressRows = await page.locator('.prog-table tr').count();
  await shot('progress-ar');
  await page.click('#lang-btn'); await go('#/'); out.helloFr = await page.locator('h1').innerText();
  // Inactivity summons: pretend last activity was 4 days ago.
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('tc-maths-v1')); const d = new Date(); d.setDate(d.getDate() - 4); s.days = [d.toISOString().slice(0, 10)]; localStorage.setItem('tc-maths-v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForSelector('.chap-card');
  out.inactiveCoach = await page.locator('.coach').first().innerText();
  await shot('home-inactive-fr');
  return out;
}
