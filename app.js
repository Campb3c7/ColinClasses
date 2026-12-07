/* Router + home pages. Hash routes:
   #/                      home (pick a class)
   #/<course>              class page (Learn or Anki)
   #/<course>/learn/...    Learn (learn.js)
   #/<course>/anki/...     Anki (anki.js) */
(function () {
  "use strict";
  var C = window.Course, app = document.getElementById("app");
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.renderMath = function (el) {
    if (!window.renderMathInElement || !el) return;
    try {
      window.renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false, ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input"] });
    } catch (e) { /* leave the TeX visible */ }
  };

  function home() {
    document.title = "Colin's Classes";
    app.innerHTML = '<header class="page-head hero"><h1>Colin\'s Classes</h1><p class="lead">Pick a class.</p></header><div class="class-grid">' +
      C.list.map(function (c) {
        var l = c.lectures.length ? window.Learn.summary(c) : null;
        return '<a class="class-card ' + c.id + (c.soon ? " soon" : "") + '" href="#/' + c.id + '"><span class="class-short">' + c.short + "</span><h2>" + esc(c.title) + "</h2><p>" + esc(c.blurb) + "</p>" +
          (l ? '<span class="class-prog">' + l.done + " / " + l.total + " chunks learned</span>" : '<span class="class-prog">Coming soon</span>') + "</a>";
      }).join("") + "</div>";
  }
  function classPage(c) {
    document.title = c.short + " · Colin's Classes";
    if (c.soon || !c.lectures.length) {
      app.innerHTML = '<nav class="crumbs"><a href="#/">Home</a><i>›</i><span>' + c.short + '</span></nav><header class="page-head"><p class="eyebrow">' + c.short + "</p><h1>" + esc(c.title) + '</h1><p class="lead">Not built yet. DIP comes first; PRP Learn and Anki come next, lecture by lecture.</p></header>';
      return;
    }
    var l = window.Learn.summary(c), a = window.Anki.summary(c);
    app.innerHTML = '<nav class="crumbs"><a href="#/">Home</a><i>›</i><span>' + c.short + '</span></nav><header class="page-head"><p class="eyebrow">' + c.short + "</p><h1>" + esc(c.title) + '</h1><p class="lead">' + esc(c.blurb) + "</p></header>" +
      '<div class="class-grid two"><a class="mode-card learn" href="#/' + c.id + '/learn"><span class="mode-icon">📖</span><h2>Learn</h2><p>Lecture by lecture, in three tiers: must know → important → into the weeds. Pictures and worked problems, then questions.</p><span class="class-prog">' + l.done + " / " + l.total + " chunks done" + (l.next ? " · next: Lecture " + l.next.lec.n + ", " + esc(l.next.title) : "") + "</span></a>" +
      '<a class="mode-card anki" href="#/' + c.id + '/anki"><span class="mode-icon">🗂️</span><h2>Anki</h2><p>Spaced-repetition flashcards. Each tier you finish in Learn unlocks its cards.</p><span class="class-prog">' + a.open + " / " + a.total + " cards unlocked · " + (a.due + a.learn) + " due · " + a.new + " new</span></a></div>";
  }
  function route() {
    var parts = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean);
    var c = parts[0] && C.get(parts[0]);
    if (!c) home();
    else if (parts[1] === "learn") { document.title = c.short + " Learn"; window.Learn.view(app, c, parts.slice(2)); }
    else if (parts[1] === "anki") { document.title = c.short + " Anki"; window.Anki.view(app, c, parts.slice(2)); }
    else classPage(c);
    window.renderMath(app);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
