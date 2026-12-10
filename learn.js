/* Learn: lecture by lecture, each lecture in three tiers, each tier in small chunks.
   A chunk = story pages (one idea per page, a figure on every page, optional step-by-step worked solutions)
   → a Remember list → its questions (misses come back once at the end; every answer has a one-line why).
   Progress: localStorage "colin:<course>:learn" = { read: {chunkKey:1}, done: {chunkKey:{right,total}}, q: {qid:{right,tries}} }. */
(function () {
  "use strict";
  var C = window.Course;
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { var c = a.slice(); for (var i = c.length - 1; i > 0; i -= 1) { var j = Math.floor(Math.random() * (i + 1)); var t = c[i]; c[i] = c[j]; c[j] = t; } return c; }
  function key(cid) { return "colin:" + cid + ":learn"; }
  function load(cid) { try { var v = JSON.parse(localStorage.getItem(key(cid)) || "{}"); v.read = v.read || {}; v.done = v.done || {}; v.q = v.q || {}; return v; } catch (e) { return { read: {}, done: {}, q: {} }; } }
  function save(cid, v) { try { localStorage.setItem(key(cid), JSON.stringify(v)); } catch (e) { /* private mode */ } }

  // Stamp keys on chunks/questions once.
  function prep(course) {
    if (course._prepped) return; course._prepped = true;
    course.lectures.forEach(function (lec) {
      C.tiers.forEach(function (t) {
        var tier = lec.tiers[t.id] = lec.tiers[t.id] || { chunks: [], cards: [] };
        tier.chunks = tier.chunks || []; tier.cards = tier.cards || [];
        tier.chunks.forEach(function (ch) {
          ch.key = lec.id + "|" + t.id + "|" + ch.id; ch.lec = lec; ch.tier = t.id;
          ch.check = ch.check || []; ch.remember = ch.remember || [];
          ch.check.forEach(function (q, i) { q.id = ch.key + "|" + i; q.chunk = ch; });
        });
      });
    });
  }
  function tierOf(id) { return C.tiers.filter(function (t) { return t.id === id; })[0]; }
  function allChunks(course) { var out = []; course.lectures.forEach(function (l) { C.tiers.forEach(function (t) { out = out.concat(l.tiers[t.id].chunks); }); }); return out; }
  function tierDone(course, lec, tid, p) {
    var tier = lec.tiers[tid]; if (!tier) return false;
    if (tier.skip && !tier.chunks.length) return true;
    return tier.chunks.length > 0 && tier.chunks.every(function (ch) { return p.done[ch.key]; });
  }
  function lectureDone(course, lec, p) { return C.tiers.every(function (t) { return tierDone(course, lec, t.id, p); }); }
  function nextChunk(course, p, after) {
    var list = allChunks(course), start = 0;
    if (after) start = list.indexOf(after) + 1;
    for (var i = start; i < list.length; i += 1) if (!p.done[list[i].key]) return list[i];
    return null;
  }
  function chunkByKey(course, k) { return allChunks(course).filter(function (c) { return c.key === k; })[0]; }
  function href(course, parts) { return "#/" + course.id + "/learn" + (parts && parts.length ? "/" + parts.join("/") : ""); }
  function crumbs(course, lec, tid, ch) {
    var a = ['<a href="#/' + course.id + '">' + esc(course.short) + "</a>", '<a href="' + href(course) + '">Learn</a>'];
    if (lec) a.push('<a href="' + href(course, [lec.id]) + '">Lecture ' + lec.n + "</a>");
    if (tid) a.push("<span>" + tierOf(tid).name + "</span>");
    if (ch) a.push("<span>" + esc(ch.title) + "</span>");
    return '<nav class="crumbs">' + a.join("<i>›</i>") + "</nav>";
  }
  function pctBar(n, d) { return '<span class="minibar"><span style="width:' + (d ? Math.round(100 * n / d) : 0) + '%"></span></span>'; }

  /* ---------- Lecture list ---------- */
  function renderList(el, course) {
    var p = load(course.id), next = nextChunk(course, p);
    el.innerHTML = crumbs(course) +
      '<header class="page-head"><p class="eyebrow">' + esc(course.title) + '</p><h1>Learn</h1><p class="lead">Lecture by lecture. Each lecture has three tiers: <b>Must know</b>, <b>Important</b>, <b>Into the weeds</b>. Each tier is a few short chunks: read the pages, then answer the questions.</p></header>' +
      (next ? '<a class="big-action" href="' + href(course, [next.lec.id, next.tier, next.id]) + '">▶ Continue: Lecture ' + next.lec.n + " · " + tierOf(next.tier).name + " · " + esc(next.title) + "</a>" : '<p class="all-done">✓ Every chunk done.</p>') +
      '<div class="lec-list">' + course.lectures.map(function (lec) {
        return '<a class="lec-card' + (lectureDone(course, lec, p) ? " done" : "") + '" href="' + href(course, [lec.id]) + '"><div class="lec-n">Lecture ' + lec.n + "</div><h3>" + esc(lec.title) + "</h3><p>" + esc(lec.blurb || "") + '</p><div class="tier-pills">' +
          C.tiers.map(function (t) {
            var tier = lec.tiers[t.id], n = tier.chunks.filter(function (ch) { return p.done[ch.key]; }).length, d = tier.chunks.length;
            return '<span class="tier-pill ' + t.id + (tierDone(course, lec, t.id, p) ? " done" : "") + '"><b>' + t.title + "</b>" + (tier.skip && !d ? "skip" : n + "/" + d) + pctBar(n, d) + "</span>";
          }).join("") + "</div></a>";
      }).join("") + "</div>";
  }

  /* ---------- One lecture ---------- */
  function renderLecture(el, course, lec) {
    var p = load(course.id);
    var all = []; C.tiers.forEach(function (t) { lec.tiers[t.id].chunks.forEach(function (ch) { all = all.concat(ch.check); }); });
    var miss = all.filter(function (q) { return p.q[q.id] && !p.q[q.id].right; });
    el.innerHTML = crumbs(course, lec) +
      '<header class="page-head"><p class="eyebrow">Lecture ' + lec.n + '</p><h1>' + esc(lec.title) + '</h1>' + (lec.blurb ? '<p class="lead">' + lec.blurb + "</p>" : "") + "</header>" +
      C.tiers.map(function (t) {
        var tier = lec.tiers[t.id], done = tierDone(course, lec, t.id, p);
        return '<section class="tier-box ' + t.id + (done ? " done" : "") + '"><div class="tier-head"><div><span class="tier-tag">' + t.name + "</span><h2>" + t.title + "</h2><p>" + t.blurb + '</p></div>' +
          (tier.cards.length ? '<div class="tier-anki">' + ("🗂️ " + tier.cards.length + " Anki cards") + "</div>" : "") + "</div>" +
          (tier.skip && !tier.chunks.length ? '<p class="tier-skip">' + tier.skip + "</p>" : "") +
          '<ol class="chunk-list">' + tier.chunks.map(function (ch) {
            var d = p.done[ch.key];
            return '<li class="chunk-row' + (d ? " done" : p.read[ch.key] ? " read" : "") + '"><a href="' + href(course, [lec.id, t.id, ch.id]) + '"><span class="chunk-state">' + (d ? "✓" : p.read[ch.key] ? "◐" : "○") + '</span><span class="chunk-main"><strong>' + esc(ch.title) + "</strong><small>" + (ch.goal || "") + '</small></span><span class="chunk-meta">' + ch.pages.length + " pages · " + ch.check.length + " Qs" + (d ? "<br><b>" + d.right + "/" + d.total + " first try</b>" : "") + "</span></a></li>";
          }).join("") + "</ol></section>";
      }).join("") +
      (all.length ? '<div class="lec-extra"><button class="btn" id="lx-all">Mix every question in this lecture (' + all.length + ")</button>" + (miss.length ? '<button class="btn" id="lx-miss">Redo my misses (' + miss.length + ")</button>" : "") + "</div>" : "");
    var b1 = document.getElementById("lx-all"), b2 = document.getElementById("lx-miss");
    if (b1) b1.onclick = function () { runQuiz(el, course, shuffle(all), { title: "Lecture " + lec.n + ": every question", back: href(course, [lec.id]), lec: lec }); };
    if (b2) b2.onclick = function () { runQuiz(el, course, shuffle(miss), { title: "Lecture " + lec.n + ": my misses", back: href(course, [lec.id]), lec: lec }); };
  }

  /* ---------- One chunk: pages → remember → questions → result ---------- */
  var session = null;
  function renderChunk(el, course, ch) {
    session = { course: course, ch: ch, page: 0, el: el };
    showPage();
  }
  function showPage() {
    var s = session, ch = s.ch, course = s.course, n = ch.pages.length, el = s.el;
    if (s.page >= n) return showRemember();
    var pg = ch.pages[s.page];
    var dots = ch.pages.map(function (x, i) { return '<button class="dot' + (i === s.page ? " on" : i < s.page ? " past" : "") + '" data-go="' + i + '" title="Page ' + (i + 1) + '"></button>'; }).join("") + '<button class="dot q" data-go="' + n + '" title="Remember + questions">?</button>';
    el.innerHTML = crumbs(course, ch.lec, ch.tier, ch) +
      '<div class="lesson"><div class="lesson-top"><span class="tier-tag ' + ch.tier + '">' + tierOf(ch.tier).name + " · " + tierOf(ch.tier).title + '</span><div class="dots">' + dots + "</div></div>" +
      (s.page === 0 && ch.goal ? '<p class="goal"><b>Goal:</b> ' + ch.goal + "</p>" : "") +
      "<h2>" + pg.title + "</h2>" + (pg.fig ? Fig.render(pg.fig) : "") + '<div class="prose">' + (pg.html || "") + "</div>" +
      (pg.visuals ? '<div class="visuals"><div class="vis-h">See it</div>' + pg.visuals.map(function (v) { return '<div class="visual">' + Fig.render(v.fig) + (v.html ? '<div class="vis-txt">' + v.html + "</div>" : "") + "</div>"; }).join("") + "</div>" : "") +
      (pg.words ? '<div class="words"><b>In plain words</b>' + pg.words + "</div>" : "") +
      (pg.steps ? '<div class="worked"><div class="worked-h">Worked solution</div>' + pg.steps.map(function (st, i) { return '<div class="wstep" data-i="' + i + '"' + (i ? " hidden" : "") + '><span class="wn">' + (i + 1) + "</span><div>" + st + "</div></div>"; }).join("") +
        (pg.steps.length > 1 ? '<button class="btn small" id="wnext">Show step 2 of ' + pg.steps.length + '</button> <button class="link" id="wall">show all</button>' : "") + "</div>" : "") +
      '<div class="nav-row"><button class="btn ghost" id="pg-back"' + (s.page === 0 ? " disabled" : "") + '>← Back</button><span class="pg-n">' + (s.page + 1) + " / " + n + '</span><button class="btn primary" id="pg-next">' + (s.page === n - 1 ? "Wrap up →" : "Next →") + "</button></div></div>";
    Fig.bind(el); window.renderMath(el);
    el.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { s.page = +b.dataset.go; showPage(); top(); }; });
    document.getElementById("pg-back").onclick = function () { if (s.page > 0) { s.page -= 1; showPage(); top(); } };
    document.getElementById("pg-next").onclick = function () { s.page += 1; showPage(); top(); };
    var wn = document.getElementById("wnext"), wa = document.getElementById("wall");
    if (wn) {
      var shown = 1;
      wn.onclick = function () { var x = el.querySelector('.wstep[data-i="' + shown + '"]'); if (x) { x.hidden = false; window.renderMath(x); } shown += 1; if (shown >= pg.steps.length) { wn.remove(); wa.remove(); } else wn.textContent = "Show step " + (shown + 1) + " of " + pg.steps.length; };
      wa.onclick = function () { el.querySelectorAll(".wstep").forEach(function (x) { x.hidden = false; }); wn.remove(); wa.remove(); };
    }
  }
  function showRemember() {
    var s = session, ch = s.ch, el = s.el, p = load(s.course.id);
    p.read[ch.key] = 1; save(s.course.id, p);
    el.innerHTML = crumbs(s.course, ch.lec, ch.tier, ch) + '<div class="lesson"><h2>Remember</h2>' +
      (ch.remember.length ? '<ul class="remember">' + ch.remember.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul>" : "") +
      (s.course.hint ? '<p class="hint">' + s.course.hint + "</p>" : "") +
      '<div class="nav-row"><button class="btn ghost" id="rm-back">← Read it again</button><button class="btn primary" id="rm-q">' + (ch.check.length ? "Questions (" + ch.check.length + ") →" : "Finish chunk →") + "</button></div></div>";
    window.renderMath(el);
    document.getElementById("rm-back").onclick = function () { s.page = 0; showPage(); top(); };
    document.getElementById("rm-q").onclick = function () { runQuiz(el, s.course, ch.check.slice(), { chunk: ch, title: ch.title, back: href(s.course, [ch.lec.id]) }); };
  }

  /* ---------- Question runner (chunk, lecture mix, misses) ---------- */
  function runQuiz(el, course, list, opt) {
    var q = { list: list.slice(), i: 0, first: {}, missed: [], requeued: {}, right: 0 };
    session = { course: course, el: el, quiz: q, opt: opt, ch: opt.chunk };
    if (!list.length) return finish();
    ask();
    function ask() {
      var item = q.list[q.i], ch = item.chunk;
      var choices = item.tf ? null : shuffle([item.answer].concat(item.wrong));
      q.cur = { item: item, choices: choices, answered: false };
      el.innerHTML = crumbs(course, ch.lec, opt.chunk ? ch.tier : null, opt.chunk ? ch : null) +
        '<div class="lesson quiz"><div class="lesson-top"><span class="tier-tag ' + ch.tier + '">' + esc(opt.title) + '</span><span class="pg-n">Question ' + (q.i + 1) + " of " + q.list.length + (q.requeued[item.id] ? " · second try" : "") + "</span></div>" +
        (opt.chunk ? "" : '<p class="q-from">Lecture ' + ch.lec.n + " · " + tierOf(ch.tier).title + " · " + esc(ch.title) + "</p>") +
        (item.tf ? '<p class="tf-tag">True or false?</p>' : "") + '<div class="q-prompt">' + item.prompt + "</div>" +
        (item.tf ? '<div class="choices tf"><button class="choice" data-v="1"><kbd>T</kbd> True</button><button class="choice" data-v="0"><kbd>F</kbd> False</button></div>'
          : '<div class="choices">' + choices.map(function (c, i) { return '<button class="choice" data-i="' + i + '"><kbd>' + "ABCD"[i] + "</kbd> " + c + "</button>"; }).join("") + "</div>") +
        '<div id="q-fb"></div></div>';
      window.renderMath(el);
      el.querySelectorAll(".choice").forEach(function (b) { b.onclick = function () { answer(b); }; });
    }
    function answer(b) {
      var cur = q.cur; if (cur.answered) return; cur.answered = true;
      var item = cur.item, ok;
      if (item.tf) ok = (b.dataset.v === "1") === item.truth; else ok = cur.choices[+b.dataset.i] === item.answer;
      el.querySelectorAll(".choice").forEach(function (x) {
        x.disabled = true;
        var isRight = item.tf ? (x.dataset.v === "1") === item.truth : cur.choices[+x.dataset.i] === item.answer;
        if (isRight) x.classList.add("right"); else if (x === b) x.classList.add("wrong");
      });
      if (!(item.id in q.first)) {
        q.first[item.id] = ok; if (ok) q.right += 1;
        var p = load(course.id), r = p.q[item.id] || { tries: 0 }; r.tries += 1; r.right = ok; p.q[item.id] = r; save(course.id, p);
      }
      var comeBack = !ok && !q.requeued[item.id];
      if (comeBack) { q.requeued[item.id] = 1; q.list.push(item); }
      var fb = document.getElementById("q-fb");
      fb.innerHTML = '<div class="feedback ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? "Right." : "Not quite.") + "</b> " + (item.tf ? "It's <b>" + (item.truth ? "true" : "false") + "</b>. " : "") + (item.why || "") +
        (comeBack ? '<div class="fb-note">It will come back once at the end.</div>' : "") + "</div>" +
        '<div class="nav-row">' + (!ok && item.chunk && opt.chunk ? '<button class="btn ghost" id="q-reread">Re-read this chunk</button>' : "<span></span>") + '<button class="btn primary" id="q-next">' + (q.i + 1 < q.list.length ? "Next →" : "Finish →") + "</button></div>";
      window.renderMath(fb);
      document.getElementById("q-next").onclick = next;
      var rr = document.getElementById("q-reread"); if (rr) rr.onclick = function () { session = { course: course, ch: item.chunk, page: 0, el: el }; showPage(); top(); };
      document.getElementById("q-next").focus({ preventScroll: true });
    }
    function next() { q.i += 1; if (q.i < q.list.length) { ask(); top(); } else finish(); }
    function finish() {
      var total = Object.keys(q.first).length, p = load(course.id), ch = opt.chunk, msg = "";
      if (ch) {
        var tierWasDone = tierDone(course, ch.lec, ch.tier, p);
        p.done[ch.key] = { right: q.right, total: total }; p.read[ch.key] = 1; save(course.id, p);
        var tierNow = tierDone(course, ch.lec, ch.tier, p), cards = ch.lec.tiers[ch.tier].cards.length;
        if (!tierWasDone && tierNow && cards) msg = '<div class="unlock">✓ ' + tierOf(ch.tier).name + " of Lecture " + ch.lec.n + " done: <b>" + cards + ' Anki cards for this tier.</b> <a href="#/' + course.id + '/anki">Go to Anki</a></div>';
        var nx = nextChunk(course, p, ch) || nextChunk(course, p);
      }
      el.innerHTML = crumbs(course, ch ? ch.lec : opt.lec, ch ? ch.tier : null, ch) + '<div class="lesson"><h2>' + (ch ? "Chunk done" : "Done") + '</h2><p class="score">' + q.right + " / " + total + " right on the first try</p>" + msg +
        '<div class="end-actions">' + (nx ? '<a class="btn primary" href="' + href(course, [nx.lec.id, nx.tier, nx.id]) + '">Next: ' + (nx.lec !== (ch && ch.lec) ? "Lecture " + nx.lec.n + " · " : "") + tierOf(nx.tier).name + " · " + esc(nx.title) + " →</a>" : "") +
        (ch ? '<a class="btn" href="' + href(course, [ch.lec.id, ch.tier, ch.id]) + '" id="again">Read this chunk again</a>' : "") + '<a class="btn ghost" href="' + opt.back + '">Back to the lecture</a></div></div>';
      var ag = document.getElementById("again"); if (ag) ag.onclick = function (e) { e.preventDefault(); renderChunk(el, course, ch); top(); };
    }
  }
  function top() { window.scrollTo({ top: 0, behavior: "smooth" }); }

  // Keyboard: ←/→ pages; A-D or 1-4 answers; T/F; Enter/Space next.
  document.addEventListener("keydown", function (e) {
    if (!session || !document.body.contains(session.el) || e.target.tagName === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase(), el = session.el;
    var nx = document.getElementById("q-next") || null;
    if ((k === " " || k === "enter") && nx) { e.preventDefault(); nx.click(); return; }
    var choices = el.querySelectorAll(".choice:not([disabled])");
    if (choices.length) {
      if (el.querySelector(".choices.tf")) { if (k === "t") choices[0].click(); if (k === "f") choices[1].click(); return; }
      var idx = "abcd".indexOf(k); if (idx < 0) idx = "1234".indexOf(k);
      if (idx >= 0 && choices[idx]) choices[idx].click();
      return;
    }
    if (k === "arrowright") { var n = document.getElementById("pg-next") || document.getElementById("rm-q"); if (n) n.click(); }
    if (k === "arrowleft") { var b = document.getElementById("pg-back"); if (b && !b.disabled) b.click(); }
  });

  window.Learn = {
    view: function (el, course, parts) {
      prep(course); session = null;
      var lec = parts[0] && course.lectures.filter(function (l) { return l.id === parts[0]; })[0];
      if (!lec) return renderList(el, course);
      if (!parts[1]) return renderLecture(el, course, lec);
      var tier = lec.tiers[parts[1]], ch = tier && tier.chunks.filter(function (c) { return c.id === parts[2]; })[0];
      if (!ch) return renderLecture(el, course, lec);
      renderChunk(el, course, ch);
    },
    prep: prep, load: load, tierDone: function (course, lec, tid) { prep(course); return tierDone(course, lec, tid, load(course.id)); },
    summary: function (course) { prep(course); var p = load(course.id), all = allChunks(course); return { done: all.filter(function (c) { return p.done[c.key]; }).length, total: all.length, next: nextChunk(course, p) }; }
  };
})();
