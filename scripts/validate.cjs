#!/usr/bin/env node
/* Checks every course data file: shape, unique ids, 4-choice questions, known figure types,
   and that every \( \) and \[ \] math snippet parses in KaTeX (vendor/katex/katex.min.js).
   Run: node scripts/validate.cjs */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const files = [...html.matchAll(/<script src="(data\/[^"?]+)/g)].map((m) => m[1]);
const ctx = { window: {}, console };
ctx.window.window = ctx.window; vm.createContext(ctx);
vm.runInContext("var window = this.window;", ctx);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8").replace(/\bCourse\./g, "window.Course."), ctx, { filename: f });
const katexCtx = { module: { exports: {} }, exports: {}, window: {}, document: undefined };
vm.createContext(katexCtx);
vm.runInContext(fs.readFileSync(path.join(root, "vendor/katex/katex.min.js"), "utf8"), katexCtx);
const katex = katexCtx.module.exports.render ? katexCtx.module.exports : katexCtx.katex || katexCtx.window.katex;
const figSrc = fs.readFileSync(path.join(root, "figs.js"), "utf8");
const figTypes = new Set([...figSrc.match(/var TYPES = \{([\s\S]*?)\n/)[1].matchAll(/(\w+):/g)].map((m) => m[1]).concat(["html", "multi"]));

let errors = 0, warns = 0;
function err(m) { errors += 1; console.log("ERROR " + m); }
function warn(m) { warns += 1; console.log("warn  " + m); }
function checkMath(s, where) {
  if (typeof s !== "string") return;
  const re = /\\\((.+?)\\\)|\\\[([\s\S]+?)\\\]/g; let m;
  while ((m = re.exec(s))) {
    const tex = (m[1] || m[2]).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    try { katex.renderToString(tex, { throwOnError: true, displayMode: !!m[2] }); } catch (e) { err(where + ": KaTeX: " + e.message.slice(0, 140) + " in «" + tex.slice(0, 80) + "»"); }
  }
  const opens = (s.match(/\\\(/g) || []).length, closes = (s.match(/\\\)/g) || []).length;
  if (opens !== closes) err(where + ": unbalanced \\( \\)");
}
function checkFig(f, where) {
  if (!f) return;
  if (!figTypes.has(f.type)) err(where + ": unknown figure type " + f.type);
  if (f.type === "multi") f.figs.forEach((g, i) => checkFig(g, where + ".multi" + i));
  checkMath(JSON.stringify(f).replace(/\\\\/g, "\\"), where + ".fig");
}
const C = ctx.window.Course;
let counts = { chunks: 0, pages: 0, qs: 0, cards: 0 };
for (const course of C.list) {
  const lecIds = new Set();
  for (const lec of course.lectures) {
    if (lecIds.has(lec.id)) err("duplicate lecture id " + lec.id); lecIds.add(lec.id);
    const prompts = new Set(), fronts = new Set();
    for (const t of C.tiers) {
      const tier = lec.tiers[t.id];
      if (!tier) { err(lec.id + ": missing tier " + t.id); continue; }
      if (!tier.chunks.length && !tier.skip) err(lec.id + "|" + t.id + ": no chunks and no skip reason");
      const chunkIds = new Set();
      for (const ch of tier.chunks) {
        const w = course.id + "/" + lec.id + "|" + t.id + "|" + ch.id;
        counts.chunks += 1;
        if (chunkIds.has(ch.id)) err(w + ": duplicate chunk id"); chunkIds.add(ch.id);
        if (!/^[a-z0-9-]+$/.test(ch.id)) err(w + ": bad id");
        if (!ch.pages || !ch.pages.length) err(w + ": no pages");
        (ch.pages || []).forEach((p, i) => {
          counts.pages += 1;
          if (!p.title) err(w + " page " + i + ": no title");
          if (!p.fig) warn(w + " page " + i + ": no figure");
          checkFig(p.fig, w + " page " + i); (p.visuals || []).forEach((v, j) => { checkFig(v.fig, w + " page " + i + " visual " + j); checkMath(v.html, w + " page " + i + " visual " + j); if (!v.fig) err(w + " visual without fig"); });
          checkMath(p.html, w + " page " + i); checkMath(p.words, w + " page " + i + " words"); checkMath(p.title, w + " page " + i + " title");
          (p.steps || []).forEach((s, j) => checkMath(s, w + " page " + i + " step " + j));
        });
        (ch.remember || []).forEach((r, i) => checkMath(r, w + " remember " + i));
        if (!ch.check || ch.check.length < 3) warn(w + ": fewer than 3 questions");
        (ch.check || []).forEach((q, i) => {
          counts.qs += 1; const qw = w + " Q" + i;
          if (!q.prompt) err(qw + ": no prompt");
          if (prompts.has(q.prompt)) err(qw + ": duplicate prompt in lecture"); prompts.add(q.prompt);
          if (!q.why) err(qw + ": no why");
          checkMath(q.prompt, qw); checkMath(q.why, qw + " why");
          if (q.tf) { if (typeof q.truth !== "boolean") err(qw + ": TF without truth"); }
          else {
            if (!Array.isArray(q.wrong) || q.wrong.length !== 3) err(qw + ": needs exactly 3 wrong answers");
            else { if (q.wrong.includes(q.answer)) err(qw + ": answer repeated in wrong"); if (new Set(q.wrong).size !== 3) err(qw + ": duplicate wrong answers"); }
            checkMath(q.answer, qw + " answer"); (q.wrong || []).forEach((x) => checkMath(x, qw + " wrong"));
          }
        });
      }
      (tier.cards || []).forEach((c, i) => {
        counts.cards += 1; const cw = course.id + "/" + lec.id + "|" + t.id + " card " + i;
        if (!Array.isArray(c) || c.length !== 2 || !c[0] || !c[1]) err(cw + ": card must be [front, back]");
        if (fronts.has(c[0])) err(cw + ": duplicate front"); fronts.add(c[0]);
        checkMath(c[0], cw); checkMath(c[1], cw);
      });
    }
  }
  // TF balance per course
  const tfs = course.lectures.flatMap((l) => C.tiers.flatMap((t) => l.tiers[t.id].chunks.flatMap((c) => c.check.filter((q) => q.tf))));
  if (tfs.length) console.log(course.id + ": " + tfs.length + " true/false (" + tfs.filter((q) => q.truth).length + " true)");
}
console.log(JSON.stringify(counts));
console.log(errors ? errors + " error(s)" : "OK", warns ? "(" + warns + " warnings)" : "");
process.exit(errors ? 1 : 0);
