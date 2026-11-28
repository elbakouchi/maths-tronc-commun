export default async function run(page) {
  const out = {};
  const shot = (n) => page.screenshot({ path: `C:/Users/hamza/AppData/Local/Temp/claude/119f1c40eb19f697/1be62745-b27b-4f36-8f51-8032957ad88f/scratchpad/${n}.png`, fullPage: false });
  await page.waitForSelector('.chap-card');
  out.homeCards = await page.locator('.chap-card').count();
  await shot('home-ar');
  await page.goto(page.url().split('#')[0] + '#/ch/ch01/learn'); await page.waitForTimeout(400);
  out.katexErrors = await page.locator('.katex-error').count();
  out.katex = await page.locator('.katex').count();
  await page.click('#reveal'); await page.click('#next'); await page.waitForTimeout(200);
  await shot('learn-ar');
  // quiz
  await page.goto(page.url().split('#')[0] + '#/ch/ch01/quiz'); await page.waitForTimeout(300);
  for (let i = 0; i < 10; i++) { await page.locator('.choice').first().click(); await page.click('#nextq'); }
  out.score = await page.locator('.score-big').innerText();
  // switch to fr, review
  await page.click('#lang-btn'); await page.goto(page.url().split('#')[0] + '#/review'); await page.waitForTimeout(300);
  out.reviewHasItem = await page.locator('.choice, .flash').count();
  await page.goto(page.url().split('#')[0] + '#/ch/ch01/examples'); await page.waitForTimeout(200);
  await page.locator('button[data-a=step]').first().click(); await page.locator('button[data-a=step]').first().click();
  await shot('examples-fr');
  await page.goto(page.url().split('#')[0] + '#/ch/ch01/docs'); await page.waitForTimeout(200);
  out.docLinks = await page.locator('a[data-f]').count();
  out.firstDoc = await page.locator('a[data-f]').first().getAttribute('href');
  await page.goto(page.url().split('#')[0] + '#/plan'); await page.waitForTimeout(200);
  out.nowWeek = await page.locator('.week.now').innerText().catch(() => null);
  await page.goto(page.url().split('#')[0] + '#/tests'); await page.waitForTimeout(200);
  out.testLinks = await page.locator('a[data-f]').count();
  return out;
}
