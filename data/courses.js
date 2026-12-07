/* Course registry. Each lecture file calls Course.lecture(courseId, {...}) to add itself.
   Lecture shape:
     { id: "l3", n: 3, title, blurb,
       tiers: { t1: Tier, t2: Tier, t3: Tier } }
   Tier shape:
     { chunks: [ { id, title, goal, pages: [{ title, fig, html, steps: [html, ...] }], remember: [html], check: [Q] } ],
       cards: [ [front, back], ... ],            // Anki cards, unlocked when every chunk of this tier is done
       skip: "reason"                              // optional: tier has nothing worth learning; counts as done }
   Q: Course.Q(prompt, answer, [3 wrong], why)  4-choice
      Course.TF(statement, true|false, why)       true/false
   Ids are progress keys: chunk keys "<lecture>|<tier>|<chunk>", question ids "<chunk key>|<i>",
   card ids "<course>|<lecture>|<tier>|<i>". Never rename a chunk or lecture id; only APPEND questions and cards. */
(function () {
  "use strict";
  var TIERS = [
    { id: "t1", name: "Tier 1", title: "Must know", blurb: "The core ideas and the math you will be asked to do. Do this first." },
    { id: "t2", name: "Tier 2", title: "Important", blurb: "The rest of what the exam can ask: formulas, properties, the usual true/false traps." },
    { id: "t3", name: "Tier 3", title: "Into the weeds", blurb: "Details and edge cases. Worth points, but only after Tiers 1 and 2." }
  ];
  var courses = [
    { id: "dip", short: "DIP", title: "Digital Image Processing", blurb: "Gonzalez & Woods. Final: 55 minutes, true/false theory + 2–3 homework-style problems, one sheet of notes.", lectures: [],
      hint: "Good things to copy onto your notes sheet are marked 📝." },
    { id: "prp", short: "PRP", title: "Probability and Random Processes", blurb: "15 lectures. Final: no notes, no calculator. State definitions and theorems mathematically, understand why the proofs work, true/false.", lectures: [],
      hint: "Lines marked ✍️ are exact statements to memorize: the exam asks you to write them out." }
  ];
  function course(id) { return courses.filter(function (c) { return c.id === id; })[0]; }
  window.Course = {
    tiers: TIERS,
    list: courses,
    get: course,
    lecture: function (cid, lec) { var c = course(cid); c.lectures.push(lec); c.lectures.sort(function (a, b) { return a.n - b.n; }); },
    Q: function (prompt, answer, wrong, why) { return { prompt: prompt, answer: answer, wrong: wrong, why: why }; },
    TF: function (statement, truth, why) { return { tf: true, prompt: statement, truth: !!truth, why: why }; },
    // HTML helpers for lesson pages. Math: \( inline \) and \[ display \] (KaTeX). Write content with String.raw.
    h: {
      key: function (x) { return '<div class="key"><b>Key idea</b>' + x + "</div>"; },
      trap: function (x) { return '<div class="trap"><b>True/false trap</b>' + x + "</div>"; },
      note: function (x) { return '<div class="note"><b>📝 Put this on your notes sheet</b>' + x + "</div>"; },
      aside: function (x) { return '<div class="note"><b>Good to know</b>' + x + "</div>"; },
      F: function (tex) { return '<div class="formula">\\[' + tex + "\\]</div>"; },
      // PRP: exact statements to memorize, and why a proof works
      def: function (name, x) { return '<div class="def"><b>✍️ Definition · ' + name + "</b>" + x + "</div>"; },
      thm: function (name, x) { return '<div class="thm"><b>✍️ Theorem · ' + name + "</b>" + x + "</div>"; },
      why: function (x) { return '<div class="proof"><b>Why it works (understand, don\'t memorize)</b>' + x + "</div>"; },
      fix: function (x) { return '<div class="trap"><b>Slide correction</b>' + x + "</div>"; }
    }
  };
})();
