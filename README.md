# Maths Tronc Commun — study site

Open `site/index.html` in a browser (double-click). No server and no internet are needed.

- The button at the top right switches between Arabic and French.
- Progress is saved in the browser. Use "Save progress" in the footer to keep a backup file.

## Folders

- `site/` — the website (HTML, CSS, JS, KaTeX, generated `data.js`).
- `content/chXX.json` — the lesson, examples, exercises, QCM and flashcards of each chapter, in French and Arabic.
- `raw/` — the PDFs downloaded from alloschool.com, one folder per course section, plus `manifest.json`.
- `tools/` — scripts:
  - `python -I tools/download.py` — download the PDFs again (it skips files already present).
  - `node tools/validate.js` — check every chapter file (structure, fr/ar parity, every formula renders).
  - `node tools/build.js` — rebuild `site/data.js` after a change in `content/` or `raw/`.
