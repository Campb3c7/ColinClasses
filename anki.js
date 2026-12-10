/* Anki: simple spaced repetition over each lecture's cards.
   Every deck is always open (Anna, 2026-12-08: no Learn requirement).
   Scheduling (a light SM-2, like Anki):
     new / learning:  Again → 1 min, Good → 10 min then graduate to 1 day, Easy → graduate to 4 days
     review:          Again → back to 10-min relearning, interval halved, ease −0.2
                      Hard  → interval ×1.2, ease −0.15
                      Good  → interval × ease
                      Easy  → interval × ease × 1.3, ease +0.15
   Cram mode ignores the schedule (Again puts the card a few cards back) and saves nothing.
   Progress: localStorage "colin:<course>:anki" = { cards: { id: { due, ivl, ease, reps, lapses, step } }, day: { date, newSeen }, newPerDay, newOrder: "course"|"tier", pick: [lecture ids] }. */
(function () {
  "use strict";
  var C = window.Course, MIN = 60000, DAY = 86400000;
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { var c = a.slice(); for (var i = c.length - 1; i > 0; i -= 1) { var j = Math.floor(Math.random() * (i + 1)); var t = c[i]; c[i] = c[j]; c[j] = t; } return c; }
  function key(cid) { return "colin:" + cid + ":anki"; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function load(cid) {
    var v; try { v = JSON.parse(localStorage.getItem(key(cid)) || "{}"); } catch (e) { v = {}; }
    v.cards = v.cards || {}; v.newPerDay = v.newPerDay || 40;
    if (!v.day || v.day.date !== today()) v.day = { date: today(), newSeen: 0 };
    return v;
  }
  // Lectures ticked for "Study all" (none ticked = every lecture).
  function picked(course, st) { var p = (st.pick || []).filter(function (id) { return course.lectures.some(function (l) { return l.id === id; }); }); return p.length ? p : null; }
  function save(cid, v) { try { localStorage.setItem(key(cid), JSON.stringify(v)); } catch (e) { /* private */ } }

  // All cards of a course with lecture/tier info and lock state.
  function cardsOf(course, st) {
    window.Learn.prep(course);
    var out = [];
    course.lectures.forEach(function (lec) {
      C.tiers.forEach(function (t) {
        var tier = lec.tiers[t.id], open = true;
        (tier.cards || []).forEach(function (c, i) { out.push({ id: course.id + "|" + lec.id + "|" + t.id + "|" + i, front: c[0], back: c[1], lec: lec, tier: t, open: open }); });
      });
    });
    return out;
  }
  function counts(list, st, now) {
    var n = { new: 0, learn: 0, due: 0, total: list.length, open: 0, seen: 0 };
    list.forEach(function (c) {
      if (!c.open) return; n.open += 1;
      var s = st.cards[c.id];
      if (!s) n.new += 1; else { n.seen += 1; if (s.due <= now) { if (s.step != null) n.learn += 1; else n.due += 1; } }
    });
    return n;
  }
  function ivlText(ms) { if (ms < 60 * MIN) return Math.max(1, Math.round(ms / MIN)) + "m"; if (ms < DAY) return Math.round(ms / 3600000) + "h"; var d = ms / DAY; if (d < 31) return Math.round(d) + "d"; return (d / 30).toFixed(1).replace(/\.0$/, "") + "mo"; }
  function endOfToday() { var d = new Date(); d.setHours(4, 0, 0, 0); if (d.getTime() < Date.now()) d.setTime(d.getTime() + DAY); return d.getTime(); }
  // What each button would do; returns { state, ms }.
  function schedule(s, b, now) {
    s = s ? JSON.parse(JSON.stringify(s)) : { ivl: 0, ease: 2.5, reps: 0, lapses: 0, step: 0, isNew: true };
    var learning = s.step != null, out;
    if (learning) {
      if (b === "again") { s.step = 0; out = MIN; }
      else if (b === "hard") { out = 6 * MIN; }
      else if (b === "good") { if (s.step === 0 && !s.relearn) { s.step = 1; out = 10 * MIN; } else { s.step = null; s.ivl = Math.max(1, s.ivl || 1); out = s.ivl * DAY; } }
      else { s.step = null; s.ivl = Math.max(4, (s.ivl || 1) * 2); out = s.ivl * DAY; }
      if (s.step == null) delete s.relearn;
    } else {
      if (b === "again") { s.lapses += 1; s.ease = Math.max(1.3, s.ease - 0.2); s.ivl = Math.max(1, Math.round(s.ivl * 0.5)); s.step = 0; s.relearn = true; out = 10 * MIN; }
      else if (b === "hard") { s.ease = Math.max(1.3, s.ease - 0.15); s.ivl = Math.max(s.ivl + 1, Math.round(s.ivl * 1.2)); out = s.ivl * DAY; }
      else if (b === "good") { s.ivl = Math.max(s.ivl + 1, Math.round(s.ivl * s.ease)); out = s.ivl * DAY; }
      else { s.ease += 0.15; s.ivl = Math.max(s.ivl + 2, Math.round(s.ivl * s.ease * 1.3)); out = s.ivl * DAY; }
    }
    delete s.isNew; s.reps += 1;
    // Day intervals land at 4 AM so a "1d" card is due tomorrow morning, not at this exact minute.
    s.due = out >= DAY ? endOfToday() + (Math.round(out / DAY) - 1) * DAY : now + out;
    return { state: s, ms: out };
  }

  function href(course, x) { return "#/" + course.id + "/anki" + (x ? "/" + x : ""); }
  function crumbs(course, extra) { return '<nav class="crumbs"><a href="#/' + course.id + '">' + esc(course.short) + '</a><i>›</i><a href="' + href(course) + '">Anki</a>' + (extra ? "<i>›</i><span>" + esc(extra) + "</span>" : "") + "</nav>"; }

  /* ---------- Deck list ---------- */
  function renderHome(el, course) {
    var st = load(course.id), now = Date.now(), all = cardsOf(course, st), pick = picked(course, st);
    var tot = counts(all.filter(function (c) { return !pick || pick.indexOf(c.lec.id) >= 0; }), st, now);
    var newLeft = Math.max(0, st.newPerDay - st.day.newSeen);
    el.innerHTML = crumbs(course) +
      '<header class="page-head"><p class="eyebrow">' + esc(course.title) + '</p><h1>Anki</h1><p class="lead">Show the front, say the answer in your head, flip, then rate it: <b>Again</b> if you missed it (see it again in a minute), <b>Good</b> if you got it, <b>Easy</b> if it was instant. Cards you know get spaced further apart; cards you miss come back fast.</p></header>' +
      (tot.open ? '<a class="big-action" href="' + href(course, "all") + '">▶ Study ' + (pick ? (pick.length === 1 ? "1 picked lecture" : pick.length + " picked lectures") : "all decks") + (st.newOrder === "tier" ? " · Tier 1 first" : "") + ' · <span class="c-new">' + Math.min(tot.new, newLeft) + ' new</span> · <span class="c-learn">' + tot.learn + ' learning</span> · <span class="c-due">' + tot.due + " due</span></a>" : '<p class="all-done">No cards yet.</p>') +
      '<p class="muted ak-pick-help">Tick lectures to study only those with the button above (none ticked = all).' + (pick ? ' <button class="btn small ghost" id="ak-pick-clear">Clear picks</button>' : "") + '</p>' +
      '<table class="decks"><tr><th>Deck</th><th>New</th><th>Learning</th><th>Due</th><th></th></tr>' + course.lectures.map(function (lec) {
        var list = all.filter(function (c) { return c.lec === lec; }), n = counts(list, st, now);
        var tiers = C.tiers.map(function (t) { var tl = list.filter(function (c) { return c.tier === t; }); if (!tl.length) return ""; return '<span class="lock on" title="' + t.name + '">' + t.title + " (" + tl.length + ")</span>"; }).join("");
        return '<tr class="' + (n.open ? "" : "locked") + '"><td><label class="ak-pick-row"><input type="checkbox" class="ak-pick" data-lec="' + lec.id + '"' + (pick && pick.indexOf(lec.id) >= 0 ? " checked" : "") + '> <b>Lecture ' + lec.n + "</b> · " + esc(lec.title) + "</label>" + '<div class="locks">' + tiers + "</div></td>" +
          '<td class="c-new">' + n.new + '</td><td class="c-learn">' + n.learn + '</td><td class="c-due">' + n.due + "</td><td>" +
          (n.open ? '<a class="btn small primary" href="' + href(course, lec.id) + '">Study</a> <a class="btn small" href="' + href(course, lec.id + "/cram") + '">Cram</a>' : '<a class="btn small ghost" href="#/' + course.id + "/learn/" + lec.id + '">Learn it first</a>') + "</td></tr>";
      }).join("") + "</table>" +
      '<details class="anki-settings"><summary>Settings</summary><label>New cards per day <input type="number" id="ak-npd" min="1" max="999" value="' + st.newPerDay + '"></label> <span class="muted">(' + st.day.newSeen + " new seen today)</span><br>" +
      '<label>New card order <select id="ak-order"><option value="course"' + (st.newOrder === "tier" ? "" : " selected") + '>Course order (Lecture 1, then 2, …)</option><option value="tier"' + (st.newOrder === "tier" ? " selected" : "") + '>Tier 1 first (all lectures), then Tier 2, then Tier 3</option></select></label><br>' +
      '<button class="btn small ghost" id="ak-reset">Reset all Anki progress</button></details>' +
      '<p class="muted keys">Keys: <kbd>Space</kbd> flip · <kbd>1</kbd> Again · <kbd>2</kbd> Hard · <kbd>3</kbd> Good · <kbd>4</kbd> Easy</p>';
    document.getElementById("ak-npd").onchange = function () { var v = load(course.id); v.newPerDay = Math.max(1, parseInt(this.value, 10) || 40); save(course.id, v); renderHome(el, course); };
    document.getElementById("ak-order").onchange = function () { var v = load(course.id); v.newOrder = this.value === "tier" ? "tier" : "course"; save(course.id, v); renderHome(el, course); el.querySelector(".anki-settings").open = true; };
    Array.prototype.forEach.call(el.querySelectorAll(".ak-pick"), function (box) {
      box.onchange = function () { var v = load(course.id); v.pick = Array.prototype.map.call(el.querySelectorAll(".ak-pick:checked"), function (b) { return b.getAttribute("data-lec"); }); save(course.id, v); renderHome(el, course); };
    });
    if (pick) document.getElementById("ak-pick-clear").onclick = function () { var v = load(course.id); v.pick = []; save(course.id, v); renderHome(el, course); };
    document.getElementById("ak-reset").onclick = function () { if (window.confirm("Erase every Anki rating for " + course.short + "?")) { localStorage.removeItem(key(course.id)); renderHome(el, course); } };
  }

  /* ---------- Review session ---------- */
  var sess = null;
  function renderReview(el, course, deck, cram) {
    var st = load(course.id), pick = picked(course, st), all = cardsOf(course, st).filter(function (c) { return c.open && (deck === "all" ? (!pick || pick.indexOf(c.lec.id) >= 0) : c.lec.id === deck); });
    var lec = course.lectures.filter(function (l) { return l.id === deck; })[0];
    var title = deck === "all" ? (pick ? "Picked lectures" : "All decks") : "Lecture " + lec.n;
    sess = { el: el, course: course, deck: deck, cram: cram, title: title, shown: false, cur: null, done: 0, again: 0 };
    if (cram) { sess.queue = shuffle(all); }
    else {
      var newCards = all.filter(function (c) { return !st.cards[c.id]; });
      // "Tier 1 first": every lecture's tier 1, then every tier 2, then tier 3 (course order kept inside a tier).
      if (st.newOrder === "tier") newCards = C.tiers.reduce(function (acc, t) { return acc.concat(newCards.filter(function (c) { return c.tier === t; })); }, []);
      sess.newQueue = newCards.slice(0, Math.max(0, st.newPerDay - st.day.newSeen));
      sess.pool = all;
    }
    nextCard();
  }
  function pickScheduled() {
    var st = load(sess.course.id), now = Date.now();
    var due = sess.pool.filter(function (c) { var s = st.cards[c.id]; return s && s.due <= now; });
    // Learning cards first (oldest due first), then reviews, then new ones mixed in.
    due.sort(function (a, b) { var sa = st.cards[a.id], sb = st.cards[b.id]; return (sa.step != null ? 0 : 1) - (sb.step != null ? 0 : 1) || sa.due - sb.due; });
    var learnDue = due.filter(function (c) { return st.cards[c.id].step != null; }), revDue = due.filter(function (c) { return st.cards[c.id].step == null; });
    if (learnDue.length) return learnDue[0];
    if (revDue.length && (!sess.newQueue.length || sess.done % 3 !== 2)) return revDue[0];
    if (sess.newQueue.length) return sess.newQueue.shift();
    if (revDue.length) return revDue[0];
    // Nothing due: learn ahead on the soonest learning card if it is due within 20 minutes.
    var soon = sess.pool.filter(function (c) { var s = st.cards[c.id]; return s && s.step != null && s.due - now < 20 * MIN; }).sort(function (a, b) { return st.cards[a.id].due - st.cards[b.id].due; });
    return soon[0] || null;
  }
  function nextCard() {
    var s = sess; s.shown = false;
    s.cur = s.cram ? s.queue.shift() : pickScheduled();
    var el = s.el, course = s.course;
    if (!s.cur) {
      var st = load(course.id), later = s.cram ? [] : s.pool.filter(function (c) { var x = st.cards[c.id]; return x && x.step != null; });
      el.innerHTML = crumbs(course, s.title) + '<div class="lesson anki-done"><h2>' + (s.cram ? "Cram done" : "Done for now") + "</h2><p>" + s.done + " cards reviewed" + (s.cram ? ", " + s.again + " marked Again." : ".") + "</p>" +
        (later.length ? '<p class="muted">' + later.length + " card(s) are still in learning and come back in a few minutes.</p>" : "") +
        '<div class="end-actions"><a class="btn primary" href="' + href(course) + '">Back to decks</a>' + (s.cram ? "" : '<a class="btn" href="' + href(course, s.deck + "/cram") + '">Cram this deck anyway</a>') + "</div></div>";
      return;
    }
    draw();
  }
  function remaining() {
    var s = sess; if (s.cram) return '<span class="c-new">' + (s.queue.length + 1) + " left</span>";
    var st = load(s.course.id), now = Date.now(), n = counts(s.pool, st, now);
    return '<span class="c-new">' + s.newQueue.length + '</span> · <span class="c-learn">' + n.learn + '</span> · <span class="c-due">' + n.due + "</span>";
  }
  function draw() {
    var s = sess, c = s.cur, el = s.el, st = load(s.course.id), now = Date.now();
    var btns = "";
    if (s.shown) {
      if (s.cram) btns = '<button class="rate again" data-b="again"><kbd>1</kbd> Again</button><button class="rate good" data-b="good"><kbd>3</kbd> Good</button>';
      else btns = ["again", "hard", "good", "easy"].map(function (b, i) { return '<button class="rate ' + b + '" data-b="' + b + '"><small>' + ivlText(schedule(st.cards[c.id], b, now).ms) + "</small><kbd>" + (i + 1) + "</kbd> " + b[0].toUpperCase() + b.slice(1) + "</button>"; }).join("");
    }
    el.innerHTML = crumbs(s.course, s.title + (s.cram ? " · cram" : "")) +
      '<div class="anki-card"><div class="anki-top"><span>Lecture ' + c.lec.n + " · " + c.tier.title + (st.cards[c.id] ? "" : ' · <b class="c-new">new</b>') + '</span><span class="anki-left">' + remaining() + "</span></div>" +
      '<div class="anki-front">' + c.front + "</div>" + (s.shown ? '<hr><div class="anki-back">' + c.back + "</div>" : "") + "</div>" +
      '<div class="anki-btns">' + (s.shown ? btns : '<button class="btn primary wide" id="ak-flip"><kbd>Space</kbd> Show answer</button>') + "</div>";
    window.renderMath(el);
    var f = document.getElementById("ak-flip"); if (f) f.onclick = function () { s.shown = true; draw(); };
    el.querySelectorAll(".rate").forEach(function (b) { b.onclick = function () { rate(b.dataset.b); }; });
  }
  function rate(b) {
    var s = sess, c = s.cur; s.done += 1;
    if (s.cram) { if (b === "again") { s.again += 1; s.queue.splice(Math.min(4, s.queue.length), 0, c); } nextCard(); window.scrollTo(0, 0); return; }
    var st = load(s.course.id), wasNew = !st.cards[c.id];
    st.cards[c.id] = schedule(st.cards[c.id], b, Date.now()).state;
    if (wasNew) st.day.newSeen += 1;
    save(s.course.id, st); nextCard(); window.scrollTo(0, 0);
  }
  document.addEventListener("keydown", function (e) {
    if (!sess || !sess.cur || !document.body.contains(sess.el) || e.target.tagName === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!sess.shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); sess.shown = true; draw(); return; }
    if (sess.shown) {
      var m = { "1": "again", "2": "hard", "3": "good", "4": "easy" }[e.key];
      if (e.key === " ") { e.preventDefault(); m = "good"; }
      if (m && sess.el.querySelector('.rate[data-b="' + m + '"]')) rate(m);
    }
  });

  window.Anki = {
    view: function (el, course, parts) {
      sess = null;
      if (!parts[0]) return renderHome(el, course);
      renderReview(el, course, parts[0], parts[1] === "cram");
    },
    summary: function (course) { var st = load(course.id); return counts(cardsOf(course, st), st, Date.now()); },
    _schedule: schedule
  };
})();
