# Maths Tronc Commun — study site for Abderahman

Open `site/index.html` in a browser (double-click), or publish it with GitHub Pages (see below).

- The button at the top right switches between Arabic and French.
- Progress is saved in the browser. Use "Save progress" in the footer to keep a backup file or to move to another device.

## The mastery path

Each chapter is a locked path. A part opens only when the previous part is done:

1. Prerequisites: a reminder and a test for each concept the chapter needs (all its questions right).
2. Lesson: each step ends with a graded check question.
3. Examples: every worked example revealed to the end.
4. Exercises: level ★ before ★★ before ★★★.
5. Mastery test: 10 random questions, 80 % needed.
6. PDF exercises: every exercise PDF of the alloschool section marked solved (alone or with help).

The next chapter opens when the chapter is complete. Semester 2 opens only when all semester 1 tests (فروض) are solved.
A skip test lets him jump to the mastery test of an open chapter he already knows.
The coach praises good work and calls him to order (failed tests, low accuracy, days without work, late reviews).
"My progress" (حصيلتي) shows the continuous evaluation: accuracy, active days, weak points, scores per chapter.

## GitHub Pages

- `.github/workflows/pages.yml` validates the content, rebuilds `site/data.js` and publishes the `site/` folder on every push to `master`.
- One-time setup: repository Settings > Pages > Source = "GitHub Actions".
- `raw/` (the 148 MB of alloschool PDFs) is not committed. Online, the site links to the original PDFs on alloschool.com; from disk, it opens the local copies. Only `raw/manifest.json` is committed.
- A GitHub Pages site is public: anyone with the address can open it.

## Folders

- `site/` — the website (HTML, CSS, JS, KaTeX, generated `data.js`).
- `content/chXX.json` — lesson, examples, exercises, QCM, flashcards of each chapter (fr + ar).
- `content/chXX.gate.json` — prerequisite tests, one check per lesson step, extra mastery-test questions.
- `content/pdf-levels.json` (optional) — `{ "<alloschool element id>": 1|2|3 }` to set the real level of a PDF exercise (default: estimate from the PDF type).
- `content/pdf-levels.part-*.json` — levels measured by reading each exercise PDF (`pdf-levels.json` overrides them).
- `content/pdf-exclude.json` — PDFs with wrong content at the source; they never count as exercises.
- `raw/` — downloaded PDFs and `manifest.json`.
- `tools/` — scripts:
  - `python -I tools/download.py` — download the PDFs again (skips files already present).
  - `python -I tools/videos.py` — collect the YouTube links of pages without a PDF.
  - `node tools/validate.js` — check every chapter and gate file (structure, fr/ar parity, every formula renders).
  - `node tools/build.js` — rebuild `site/data.js`.
  - `tools/qa/*.mjs` — browser tests (`flow.mjs` needs `?qa` in the address).
