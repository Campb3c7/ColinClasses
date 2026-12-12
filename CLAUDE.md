# Colin's Classes

Static GitHub Pages study site (no build step, no framework). Home → class (DIP, PRP) → Learn or Anki.
Deployed from `main` by `.github/workflows/pages.yml` to https://campb3c7.github.io/ColinClasses/.

## Files
- `index.html` shell (local scripts/CSS carry `?v=<date>`: bump it when content changes so browsers don't show stale pages); `styles.css`; `app.js` hash router (`#/dip`, `#/dip/learn/l3/t1/<chunk>`, `#/dip/anki/l3[/cram]`).
- `learn.js` Learn engine: lecture → three tiers (t1 Must know, t2 Important, t3 Into the weeds) → chunks.
  A chunk = story pages (one idea per page, a figure on each, optional `steps` = worked solution revealed step by step)
  → Remember list → its questions (misses come back once). Progress `colin:<course>:learn`.
- `anki.js` light SM-2 spaced repetition (Again/Hard/Good/Easy, plus Cram). Every deck is always open (no Learn
  requirement, Anna 2026-12-08). Settings: new cards per day and new card order (course order, or "Tier 1 first":
  every lecture's t1, then t2, then t3; Anna 2026-12-10), saved as `newOrder`. Lecture checkboxes on the deck list limit
  "Study all" to the ticked lectures (`pick`, none = all; Anna 2026-12-10). Progress `colin:<course>:anki`.
- `figs.js` figure kit (list of types at the top): grid, plot, bars, flow, tiles, vs, `bin` (binary pixel pictures for
  morphology: `#` fg, `.` bg, `+` added, `x` removed, `*` highlight, `0` must-be-0, `?` don't care, `origin`), `swatch`
  (color chips), img (synthetic image + ops like `median:3`, `ghpf:10`, `wiener:0.01`, `open:3`, `grad`, `logzc:2:0.1`,
  `otsu`, `dctkeep:4`), interactive gamma/alias/lpf, calculators histeq/nbhd/dft/conv, `venn`, `chain` (Markov state
  diagram: `states`, `edges: [[from, to, label, bend?]]`, `layout: "line"|"circle"`), `multi`, `html` (custom SVG).
  Plot labels are plain text (no TeX); `bars` takes `vals` + `labels`.
- Look (Anna, 2026-12-07: the old white page was hard to read): dark "night" theme in `styles.css` CSS variables, Inter
  font self-hosted in `vendor/fonts/` (OFL). Don't copy pasem2's look. Plot colors are `COLORS` in figs.js.
- `data/courses.js` registry + helpers (`Course.Q`, `Course.TF`, `Course.h.key/trap/note/aside/F`; PRP also uses
  `h.def/thm` (✍️ memorize exactly), `h.why` (proof idea, understand only), `h.fix` (slide correction)). Don't use
  `h.note` in PRP: it says "notes sheet" and PRP allows no notes.
- `data/dip-l<n>.js` one file per DIP lecture, L1–L9 all built (content + Anki cards). Worked examples compute their
  numbers in the file (morphology, Otsu, Sobel, HSI, Huffman) so figures and answers always agree. Write content with `String.raw`; math in
  `\( \)` / `\[ \]` (KaTeX, vendored in `vendor/katex`).
- `data/prp-l<n>.js` one file per PRP lecture, L1–L15 all built. Each file's header lists its tiers and any slide
  errors found (taught correctly on the page in a `h.fix` box). ✍️ in a remember list = memorize word for word.
  In plain double-quoted strings write `\\(`; prefer `R\`...\`` for anything with math.
- Source slides are in the project files (not the repo): DIP = `lecture*.pdf`, PRP = `Lecture*_*.pptx`.

## Rules
- Lecture, chunk and tier ids are progress keys: never rename. Only APPEND questions and cards (ids are positions).
- Anna's priorities: DIP final is 55 min, true/false theory + 2-3 homework-style problems, one notes sheet.
  Cut filler (example images, trivia); teach concepts, exact terminology, step-by-step worked problems. 📝 marks
  notes-sheet material. A tier with nothing worth learning uses `skip: "reason"` (counts as done).
- PRP (no notes, no calculator): definitions/theorems must be memorized; proofs understood, not memorized.
- Run `node scripts/validate.cjs` after editing data (shape, 4-choice questions, figure types, every KaTeX snippet).
