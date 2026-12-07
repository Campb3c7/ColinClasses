# Colin's Classes

Static GitHub Pages study site (no build step, no framework). Home → class (DIP, PRP) → Learn or Anki.
Deployed from `main` by `.github/workflows/pages.yml` to https://campb3c7.github.io/ColinClasses/.

## Files
- `index.html` shell; `styles.css`; `app.js` hash router (`#/dip`, `#/dip/learn/l3/t1/<chunk>`, `#/dip/anki/l3[/cram]`).
- `learn.js` Learn engine: lecture → three tiers (t1 Must know, t2 Important, t3 Into the weeds) → chunks.
  A chunk = story pages (one idea per page, a figure on each, optional `steps` = worked solution revealed step by step)
  → Remember list → its questions (misses come back once). Progress `colin:<course>:learn`.
- `anki.js` light SM-2 spaced repetition (Again/Hard/Good/Easy, plus Cram). A tier's cards unlock when every chunk of
  that tier is done in Learn. Progress `colin:<course>:anki`.
- `figs.js` figure kit (list of types at the top): grid, plot, bars, flow, tiles, vs, img (synthetic image + ops like
  `median:3`, `ghpf:10`, `wiener:0.01`), interactive gamma/alias/lpf, calculators histeq/nbhd/dft/conv.
- `data/courses.js` registry + helpers (`Course.Q`, `Course.TF`, `Course.h.key/trap/note/aside/F`).
- `data/dip-l<n>.js` one file per DIP lecture (content + Anki cards). Write content with `String.raw`; math in
  `\( \)` / `\[ \]` (KaTeX, vendored in `vendor/katex`).
- Source slides are in the project files (not the repo): DIP = `lecture*.pdf`, PRP = `Lecture*_*.pptx`.

## Rules
- Lecture, chunk and tier ids are progress keys: never rename. Only APPEND questions and cards (ids are positions).
- Anna's priorities: DIP final is 55 min, true/false theory + 2-3 homework-style problems, one notes sheet.
  Cut filler (example images, trivia); teach concepts, exact terminology, step-by-step worked problems. 📝 marks
  notes-sheet material. A tier with nothing worth learning uses `skip: "reason"` (counts as done).
- PRP (no notes, no calculator): definitions/theorems must be memorized; proofs understood, not memorized.
- Run `node scripts/validate.cjs` after editing data (shape, 4-choice questions, figure types, every KaTeX snippet).
