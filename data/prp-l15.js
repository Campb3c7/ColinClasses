/* PRP Lecture 15: Introduction to queueing theory (Lecture15_QueueingTheory.pptx; the title slide says "Lecture 16").
   T1: elements of a queueing system (λ, s_i, w_i, τ_i, T_i = w_i + τ_i, N(t), N_q(t)) and a/b/m/K notation;
       Little's formula E(N) = λE(T); the M/M/1 performance formulas.
   T2: Little's formula for the queue (E(N_q) = λE(w)) and for the servers (E(N_s) = λE(τ)); deriving every M/M/1
       formula from p_j = ρ^j(1 − ρ) plus Little.
   T3: why Little's formula holds (area between A(t) and D(t)); what λ means when customers are turned away, and
       P(server busy) = ρ for one server (standard teaching).
   Slide notes: the A(t)/D(t) figure labels T_i "wait time for customer i", but T_i is the time-in-system w_i + τ_i
   (the lecture's own definition); the K in a/b/m/K is described as the maximum number "in the queue", while most texts
   (Leon-Garcia included) mean the maximum number in the whole system.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  /* ---- pictures for the "See it" boxes ---- */
  var PV = window.PV;
  var qRates = []; for (var q = 0; q <= 40; q += 1) qRates.push(q === 0 ? [[1, 3]] : [[q + 1, 3], [q - 1, 4]]);
  var qPath = PV.ctmc(13, qRates, 0, 12);

  /* A small FCFS single-server history: arrival times a_i and service times s_i give departures d_i. */
  var ARR = [0.4, 1.2, 1.6, 3.0, 3.4, 3.7, 6.0, 6.6], SRV = [1.0, 0.9, 0.8, 0.6, 1.1, 0.5, 0.9, 0.7], DEP = [];
  ARR.forEach(function (a, i) { DEP.push(+(Math.max(a, i ? DEP[i - 1] : 0) + SRV[i]).toFixed(2)); });

  function staircase(mode) {
    var X = function (t) { return 34 + t * 36; }, TOP = function (k) { return 150 - k * 13; }, NB = 232, NH = 13, END = 8.6;
    var g = '<svg class="fg-plot" viewBox="0 0 360 ' + (mode === "area" ? 166 : 250) + '"><defs><marker id="lit" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#c9ceda"/></marker></defs>';
    g += '<line x1="' + X(0) + '" y1="' + TOP(0) + '" x2="' + X(END) + '" y2="' + TOP(0) + '" stroke="#5d6575"/><line x1="' + X(0) + '" y1="' + TOP(0) + '" x2="' + X(0) + '" y2="' + TOP(8.6) + '" stroke="#5d6575"/>';
    ARR.forEach(function (a, i) {
      if (mode === "area") g += '<rect x="' + X(a) + '" y="' + TOP(i + 1) + '" width="' + (X(DEP[i]) - X(a)) + '" height="13" fill="rgba(127,168,255,.22)" stroke="rgba(127,168,255,.5)"/>';
      else if (i % 2 === 0 || i === 5) g += '<line x1="' + (X(a) + 2) + '" y1="' + (TOP(i + 1) + 6.5) + '" x2="' + (X(DEP[i]) - 2) + '" y2="' + (TOP(i + 1) + 6.5) + '" stroke="#c9ceda" stroke-width="1.2" marker-start="url(#lit)" marker-end="url(#lit)"/>';
    });
    function stairs(ts, col) {
      var d = "M" + X(0) + " " + TOP(0);
      ts.forEach(function (t, i) { d += " H" + X(t) + " V" + TOP(i + 1); });
      return '<path d="' + d + " H" + X(END) + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>';
    }
    g += stairs(ARR, "#ff7d78") + stairs(DEP, "#7fa8ff");
    g += '<text x="' + (X(END) - 4) + '" y="' + (TOP(8) - 6) + '" class="fg-flab" fill="#ff7d78" text-anchor="end">A(t)</text><text x="' + (X(END) - 4) + '" y="' + (TOP(6) + 16) + '" class="fg-flab" fill="#7fa8ff" text-anchor="end">D(t)</text>';
    if (mode === "area") {
      g += '<text x="' + (X(1.2) + 2) + '" y="' + (TOP(2) + 10) + '" class="fg-note">T₂</text>';
      return g + '<text x="' + X(END) + '" y="' + (TOP(0) + 13) + '" class="fg-note" text-anchor="end">t</text></svg>';
    }
    g += '<text x="' + (X(1.6) + 4) + '" y="' + (TOP(3) - 2) + '" class="fg-note">T₃</text>';
    /* N(t) = A(t) − D(t) */
    var ev = [];
    ARR.forEach(function (t) { ev.push([t, 1]); }); DEP.forEach(function (t) { ev.push([t, -1]); });
    ev.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
    var n = 0, d = "M" + X(0) + " " + NB;
    ev.forEach(function (e) { n += e[1]; d += " H" + X(e[0]) + " V" + (NB - n * NH); });
    g += '<line x1="' + X(0) + '" y1="' + NB + '" x2="' + X(END) + '" y2="' + NB + '" stroke="#5d6575"/>';
    g += '<path d="' + d + " H" + X(END) + '" fill="none" stroke="#f3cb5c" stroke-width="2.2"/><text x="' + (X(0) - 4) + '" y="' + (NB - 22) + '" class="fg-flab" fill="#f3cb5c" text-anchor="end">N(t)</text>';
    return g + '<text x="' + X(END) + '" y="' + (NB + 14) + '" class="fg-note" text-anchor="end">t</text></svg>';
  }
  var LITTLE = staircase("lines"), AREA = staircase("area");

  var BOX = R`<svg class="fg-plot" viewBox="0 0 360 156"><rect x="10" y="22" width="262" height="124" rx="10" fill="none" stroke="#ff7d78" stroke-dasharray="5 4"/><rect x="40" y="48" width="130" height="56" rx="8" fill="rgba(243,203,92,.08)" stroke="#f3cb5c"/><rect x="190" y="48" width="56" height="56" rx="28" fill="rgba(76,214,160,.1)" stroke="#4cd6a0"/>` +
    [60, 85, 110, 135].map(function (x) { return '<rect x="' + x + '" y="66" width="18" height="20" rx="3" fill="#7fa8ff"/>'; }).join("") +
    R`<rect x="209" y="66" width="18" height="20" rx="3" fill="#7fa8ff"/><line x1="0" y1="76" x2="38" y2="76" stroke="#c9ceda" stroke-width="1.6"/><line x1="248" y1="76" x2="330" y2="76" stroke="#c9ceda" stroke-width="1.6"/><text x="16" y="66" class="fg-note">λ</text><text x="290" y="66" class="fg-note">depart</text><text x="105" y="122" class="fg-note" fill="#f3cb5c" text-anchor="middle">queue: N_q, w</text><text x="218" y="122" class="fg-note" fill="#4cd6a0" text-anchor="middle">server: N_s, τ</text><text x="135" y="14" class="fg-note" fill="#ff7d78" text-anchor="middle">system: N, T = w + τ</text></svg>`;

  Course.lecture("prp", {
    id: "l15", n: 15, title: "Introduction to queueing theory",
    blurb: "Queueing systems: arrival rate, waiting, service and time-in-system, a/b/m/K notation, Little's formula E(N) = λE(T) and its versions for the queue and the servers, and the M/M/1 performance formulas.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "system", title: "Elements of a queueing system", goal: "Name every quantity; read a/b/m/K.",
            pages: [
              { title: "What queueing theory studies", visuals: [{ fig: { type: "plot", x: [0, 12], y: [0, 6], xl: "time (min)", yl: "customers in system", fns: [{ f: qPath.f, n: 2400 }], caption: "A simulated queue: 3 arrivals/min on average, server finishes 4/min on average. The server is fast enough, yet lines of 3–5 still build up." },
      html: R`Randomness alone creates queues: arrivals bunch up, some services run long. Queueing theory predicts how big these lines get on average.` }], words: R`<p>A queue forms whenever demand arrives randomly and service capacity is limited. Even if the server is fast enough <i>on average</i>, randomness creates lines: sometimes several customers arrive close together, sometimes one customer takes unusually long. Queueing theory predicts how long those lines get and how long people wait, so you can decide how many servers, how much buffer space, or how fast a server you need.</p>
    <p><b>How it connects to Lectures 13–14.</b> If arrivals are Poisson and service times are exponential, then "number of customers in the system" is a continuous-time Markov chain (a birth–death chain). So everything from Lecture 14 applies: its steady-state PMF \(p_j\) tells you how likely each queue length is, and from that we get average waits. Little's formula then links counts and times for <i>any</i> queue.</p>`, fig: { type: "html", html: BOX, caption: "Customers arrive at rate λ, wait in the queue, are served, and leave. Draw the box around the whole system, just the queue, or just the servers." },
                html: R`<p><b>Queueing</b>: a number of entities need service from a limited number of servers, so they wait in one or more queues. Queueing theory deals with situations where</p><ul><li>entities <b>arrive randomly</b>,</li><li><b>service times are random</b>,</li><li>the <b>number of servers is specified</b>.</li></ul><p>It answers questions like: what is the average waiting time? The distribution of waiting times? The rate at which customers depart? Are there enough servers? Should the queue length be capped?</p>` },
              { title: "The quantities", visuals: [{ fig: { type: "grid", colLabels: ["customer i", "arrives sᵢ", "waits wᵢ", "service τᵢ", "time in system Tᵢ = wᵢ + τᵢ"], rows: ARR.slice(0, 5).map(function (a, i) { var start = Math.max(a, i ? DEP[i - 1] : 0); return [i + 1, a, +(start - a).toFixed(2), SRV[i], +(DEP[i] - a).toFixed(2)]; }), hi: { "1,2": "a", "2,2": "a", "3,2": "a", "4,2": "a" } },
      html: R`The first five customers from the staircase figure (one server, first come first served). Customer 1 finds the server free and waits 0. Customers 2–5 each arrive while the one before is still being served, so they wait (orange) until the server frees up.` }], words: R`<p>Follow one customer: they arrive at time \(s_i\), stand in line for \(w_i\), are served for \(\tau_i\), and leave. Their total time in the system is \(T_i = w_i + \tau_i\). The counts \(N(t)\) (everyone inside) and \(N_q(t)\) (only those waiting) are snapshots of the system at time \(t\). The lecture's results connect the "per customer" times to the "snapshot" counts.</p>
    <p><b>Units help.</b> \(\lambda\) is customers per unit time (e.g. 3 per minute). \(w_i\), \(\tau_i\), \(T_i\) are times (minutes). \(N\), \(N_q\) are counts (people). Every formula in this lecture should balance units: count = (per minute) × (minutes). The service rate \(\mu\) (customers per minute the server can finish) is the inverse of the mean service time: \(E(\tau) = 1/\mu\).</p>`, fig: { type: "tiles", items: [["λ", "arrival rate", ""], ["sᵢ", "arrival time", "of customer i"], ["wᵢ", "waiting time", "in the queue"], ["τᵢ", "service duration", ""], ["Tᵢ = wᵢ + τᵢ", "time-in-system", ""], ["N(t), N_q(t)", "number in system / in queue", "at time t"]] },
                html: h.def("Elements of a queueing system", R`Arrival rate \(\lambda\). For customer \(i\): arrival time \(s_i\), <b>waiting time</b> \(w_i\), <b>service duration</b> \(\tau_i\), <b>time-in-system</b> \(T_i = w_i + \tau_i\). At time \(t\): number of customers <b>in the system</b> \(N(t)\), number <b>in the queue</b> \(N_q(t)\).`) + h.trap(R`"Waiting time" \(w\) is time in the queue only. Time-in-system \(T\) also includes the service time: \(T = w + \tau\).`) },
              { title: "Kendall notation a/b/m/K", visuals: [{ fig: { type: "grid", colLabels: ["label", "arrivals", "service", "servers", "room", "real example"], rows: [["M/M/1", "Poisson", "exponential", "1", "∞", "one bank teller"], ["M/M/3", "Poisson", "exponential", "3", "∞", "3 tellers, one line"], ["M/D/1", "Poisson", "fixed", "1", "∞", "car wash with fixed cycle"], ["M/M/1/K", "Poisson", "exponential", "1", "K", "router with a K-packet buffer"], ["M/M/c/c", "Poisson", "exponential", "c", "c", "c phone lines, busy = blocked"]] },
      html: R`Read each label left to right: arrivals / service / servers / room.` }], words: R`<p>The notation is just a compact label: how customers arrive / how long service takes / how many servers / how much room. "M" always means the memoryless (exponential) case, which is what makes the system a continuous-time Markov chain and lets us use Lecture 14.</p>
    <p><b>Reading examples.</b> M/M/1: Poisson arrivals, exponential service, one server, unlimited room (the queue we solve). M/D/1: same but every service takes exactly the same time. M/M/c/c: \(c\) servers and room only for those being served, e.g. phone lines: if all are busy, the call is blocked. M/M/∞: a server for everyone, nobody ever waits.</p>`, fig: { type: "tiles", items: [["a", "arrival process", "M = Markov (Poisson)"], ["b", "service time distribution", "M = exponential, D = fixed, G = general iid"], ["m", "number of servers", ""], ["K", "capacity", "unlimited if not given"]] },
                html: h.def("System specification a/b/m/K", R`\(a\) = type of arrival process (M = Markov, i.e. Poisson arrivals); \(b\) = service time distribution (M = exponential, D = fixed/deterministic, G = general iid); \(m\) = number of servers; \(K\) = maximum number of customers (unlimited if not specified). Typical queues: M/M/1, M/M/1/K, M/M/c, M/M/∞, M/M/c/c, M/D/1, M/G/1.`) +
                  h.aside(R`The slide says \(K\) is the maximum number "in the queue". Most textbooks (Leon-Garcia included) define \(K\) as the maximum number <b>in the system</b> (waiting plus being served). Example: in M/M/c/c, \(K = c\) means no one waits at all: a customer who finds all \(c\) servers busy is turned away.`) }
            ],
            remember: [R`\(T_i = w_i + \tau_i\): time-in-system = waiting time + service time. ✍️`, R`\(N(t)\) = number in the system, \(N_q(t)\) = number in the queue.`, R`a/b/m/K: arrivals / service / servers / capacity. M = Markov (Poisson arrivals or exponential service), D = deterministic, G = general. ✍️`, R`No \(K\) ⇒ unlimited capacity.`],
            check: [
              Q(R`Time-in-system for customer \(i\) is…`, R`\(T_i = w_i + \tau_i\)`, [R`\(T_i = w_i\)`, R`\(T_i = \tau_i - w_i\)`, R`\(T_i = s_i + \tau_i\)`], R`Wait in the queue, then get served.`),
              Q(R`In M/D/1, the "D" means…`, "fixed (deterministic) service times", ["Poisson arrivals", "one server", "exponential service times"], R`Second letter = service; D = deterministic.`),
              Q(R`M/M/3 is a queue with…`, "Poisson arrivals, exponential service, 3 servers, unlimited capacity", ["3 customers maximum", "exponential arrivals and fixed service, 3 servers", "Poisson arrivals, 3 queues, 1 server"], R`a/b/m with \(K\) left off.`),
              TF(R`The waiting time \(w_i\) includes the time customer \(i\) spends being served.`, false, R`\(w_i\) is queue time only; \(T_i = w_i + \tau_i\) adds the service.`),
              TF(R`In Kendall notation the first M stands for Poisson (Markov) arrivals.`, true, R`Poisson arrivals = exponential interarrival times = memoryless.`)
            ] },

          { id: "little", title: "Little's formula", goal: "E(N) = λE(T) for any system in steady state.",
            pages: [
              { title: "Why everything here needs steady state", words: R`<p><b>Connection to Lecture 14.</b> For M/M/1, steady state exists exactly when \(\rho = \lambda/\mu &lt; 1\), because the geometric series \(\sum\rho^j\) only converges then. So "\(\rho &lt; 1\)" in this lecture and "the steady-state PMF exists" in the last one are the same condition.</p>`, fig: { type: "plot", x: [0, 10], y: [0, 9], xl: "t", yl: "number in system", fns: [{ f: function (t) { return 3 * (1 - Math.exp(-0.8 * t)); } }, { f: function (t) { return 0.8 * t; }, dash: true }], caption: "Solid: ρ < 1, the average number in the system levels off (steady state). Dashed: ρ ≥ 1, it keeps growing and there is no steady state." },
                html: R`<p>Open a store at 9 a.m. with nobody inside. For a while the expected number of customers climbs: people arrive, but few have finished yet. This start-up period is the <b>transient</b>. If the store can serve people faster than they arrive, the expected number eventually levels off and stays there. From then on the system is in <b>steady state</b>: customers still come and go at random, but the probabilities (how likely the store is to have 0, 1, 2, … people) no longer change with time.</p>
                  <p>Every formula in this lecture is a <b>steady-state</b> formula. \(E(N)\), \(E(T)\), \(E(w)\) are long-run averages, and they only exist when the system settles down. If arrivals outpace service (\(\rho \ge 1\) for M/M/1), the line grows without limit, "the average number in the system" keeps increasing, and there is no single number to compute.</p>
                  <p>In steady state, long-run averages over time equal expected values (the system is ergodic, as in Lectures 12–14). So \(E(N)\) is both "the expected number at a random moment" and "the average number you would see if you watched for a very long time".</p>`,
                words: R`<p>Steady state = the system has "warmed up" and its random behavior follows the same odds every hour. Only then do long-run averages like "mean time in the store" make sense.</p>` },
              { title: "Arrivals, departures and N(t)", words: R`<p>The picture holds the whole idea. Reading it <b>vertically</b> at a time \(t\) gives the number of customers inside, \(N(t)\). Reading it <b>horizontally</b> at height \(i\) gives how long customer \(i\) stayed, \(T_i\). The area between the staircases can be computed either way, and that is exactly what Little's formula expresses (Tier 3).</p>
    <p><b>Reading the figure.</b> \(A(t)\) (red) steps up by 1 at each arrival; \(D(t)\) (blue) steps up by 1 at each departure. Departures can't get ahead of arrivals, so blue is always on or below red. Vertical distance at time \(t\) = arrived − left = still inside = \(N(t)\) (yellow, bottom). Horizontal distance at height \(i\) = time between customer \(i\) arriving and leaving = \(T_i\).</p>`, fig: { type: "html", html: LITTLE, caption: "Red A(t) counts arrivals, blue D(t) counts departures. The horizontal gap at height i is Tᵢ, customer i's time in the system. Below: N(t) = A(t) − D(t)." },
                html: R`<p>Take an M/M/1 system with first-come, first-served service. Let</p><ul><li>\(N(t)\) = number of customers in the system at time \(t\),</li><li>\(A(t)\) = number of arrivals until time \(t\),</li><li>\(D(t)\) = number of departures until time \(t\).</li></ul><p>Then \(N(t) = A(t) - D(t)\): the vertical gap between the two staircases.</p>` +
                  h.fix(R`The slide's figure labels \(T_i\) "wait time for customer \(i\)". The gap from arrival to departure is the <b>time-in-system</b> \(T_i = w_i + \tau_i\) (the lecture's own definition). The wait time is \(w_i\).`) },
              { title: "The formula", visuals: [{ fig: { type: "bars", labels: ["λ = 2 /min", "E(T) = 5 min", "E(N) = λE(T) = 10"], vals: [2, 5, 10], caption: "The bank example as numbers: rate × time = number inside." },
      html: R`Units: (customers per minute) × (minutes) = customers. Little's formula is always this unit bookkeeping.` }], words: R`<p>Little's formula is "number = rate × time". If 2 people enter per minute and each stays 5 minutes, then at any moment about 10 people are inside: each of the last 5 minutes' worth of arrivals is still there.</p>
    <p>Its power is its generality. It doesn't care about the arrival distribution, the service distribution, the number of servers or the order of service. It only needs the system to be in steady state. In practice it means you only have to find one of \(E(N)\) and \(E(T)\): the other follows by multiplying or dividing by \(\lambda\).</p>
    <p><b>Using it on the exam.</b> Any two of \(E(N)\), \(\lambda\), \(E(T)\) give the third. Watch units: if \(\lambda\) is per hour, \(E(T)\) must be in hours. Typical question: "a clinic sees 6 patients per hour; on average 4 are in the clinic; how long does a visit last?" \(E(T) = 4/6\) h = 40 minutes.</p>`, fig: { type: "html", html: R`<div class="formula">\[E(N) = \lambda\, E(T)\]</div>` },
                html: h.thm("Little's formula", R`For a system that <b>reaches steady state</b>: \(E(N) = \lambda E(T)\). The expected number of customers in the system equals the arrival rate times the expected time-in-system. It applies to a wide range of queueing systems, including M/M/1, M/M/c/c, M/M/∞, etc.`) +
                  h.key(R`It does not depend on the arrival or service distributions or the number of servers. Only steady state is needed.`) +
                  R`<p><b>Example.</b> 2 customers arrive per minute at a bank and each spends 5 minutes inside on average. In steady state the bank holds \(E(N) = 2 \times 5 = 10\) customers on average.</p>` }
            ],
            remember: [R`\(N(t) = A(t) - D(t)\).`, R`Little's formula: \(E(N) = \lambda E(T)\) for any system that reaches steady state. ✍️`, R`In words: mean number in the system = arrival rate × mean time-in-system. ✍️`, R`Holds for M/M/1, M/M/c/c, M/M/∞, … (no distribution assumptions).`],
            check: [
              Q(R`Little's formula is…`, R`\(E(N) = \lambda E(T)\)`, [R`\(E(T) = \lambda E(N)\)`, R`\(E(N) = E(T)/\lambda\)`, R`\(E(N) = \lambda/E(T)\)`], R`Number = rate × time.`),
              Q(R`Customers arrive at 4 per hour and stay 30 minutes on average. Mean number in the system?`, "2", ["8", "0.125", "120"], R`\(4 \times 0.5\) h = 2. Watch the units.`),
              Q(R`On average 12 customers are in a shop and 3 arrive per minute. Mean time-in-system?`, "4 minutes", ["36 minutes", "0.25 minutes", "9 minutes"], R`\(E(T) = E(N)/\lambda = 12/3\).`),
              TF(R`Little's formula holds only for M/M/1 queues.`, false, R`It holds for any system that reaches steady state.`),
              TF(R`Little's formula requires the system to reach steady state.`, true, R`It is a statement about long-run averages.`),
              Q(R`\(N(t) = \)…`, R`\(A(t) - D(t)\)`, [R`\(A(t) + D(t)\)`, R`\(D(t) - A(t)\)`, R`\(\lambda t\)`], R`Arrived so far minus departed so far.`),
              TF(R`Little's formula applies while the system is still warming up from empty.`, false, R`It is a steady-state result about long-run averages.`)
            ] },

          { id: "mm1", title: "M/M/1 performance", goal: "ρ = λ/μ < 1; E(N) = ρ/(1 − ρ), E(T) = 1/(μ − λ).",
            pages: [
              { title: "The M/M/1 formulas", visuals: [{ fig: { type: "bars", labels: ["E(N) in system", "E(N_q) waiting", "E(N_s) in service"], vals: [3, 2.25, 0.75], caption: "λ = 3, μ = 4 (ρ = 0.75): on average 3 inside = 2.25 waiting + 0.75 being served." },
      html: R`Counts: the people inside split into "in line" and "at the counter".` },
    { fig: { type: "bars", labels: ["E(T) in system", "E(w) waiting", "E(τ) service"], vals: [1, 0.75, 0.25], caption: "Times in minutes: each customer spends 1 min inside = 0.75 waiting + 0.25 being served." },
      html: R`Times: the same split. Each count = \(\lambda\) × the matching time (Little three times).` }], words: R`<p>\(\rho = \lambda/\mu\) is the <b>utilization</b>: the fraction of time the server is busy. Each formula has a plain reading:</p>
    <ul><li>\(E(N) = \rho/(1 - \rho)\): how many customers are inside on average.</li><li>\(E(T) = 1/(\mu - \lambda)\): average time from arrival to departure. The server's "spare capacity" is \(\mu - \lambda\) customers per unit time, and the time in the system is the inverse of that spare capacity.</li><li>\(E(w)\): average time standing in line, which is \(E(T)\) minus the average service time \(1/\mu\).</li><li>\(E(N_q)\): average line length (not counting the person being served).</li><li>\(E(N_s) = \rho\): average number being served, which for one server is the probability it is busy.</li></ul>
    <p><b>Which formula comes first.</b> Only \(E(N) = \rho/(1 - \rho)\) needs the probability model (it is the mean of the geometric PMF \(p_j = \rho^j(1 - \rho)\) from Lecture 14). The others follow by arithmetic: \(E(T) = E(N)/\lambda\) (Little), \(E(w) = E(T) - 1/\mu\) (subtract the service), \(E(N_q) = \lambda E(w)\) (Little on the queue), \(E(N_s) = \lambda/\mu\) (Little on the server). If you forget one on the exam, rebuild it this way.</p>
    <p><b>Sanity checks.</b> \(E(N) = E(N_q) + E(N_s)\) and \(E(T) = E(w) + 1/\mu\). Both must hold for your numbers.</p>`, fig: { type: "html", html: R`<div class="formula">\[\rho \equiv \frac{\lambda}{\mu} = \frac{\text{arrival rate}}{\text{service rate}} &lt; 1\]</div>` },
                html: R`<p>For the M/M/1 queue (previous lecture: \(p_j = \rho^j(1 - \rho)\)), the condition for reaching steady state is \(\rho = \lambda/\mu &lt; 1\). Then:</p>` +
                  h.thm("M/M/1 performance", R`\[E(N) = \frac{\rho}{1 - \rho}, \qquad E(T) = \frac{1}{\mu - \lambda}, \qquad E(w) = \frac{\rho}{1 - \rho}E(\tau),\]\[E(N_q) = \frac{\rho^2}{1 - \rho}, \qquad E(N_s) = \rho,\]where \(E(\tau) = 1/\mu\) is the mean service time and \(\mu &gt; \lambda\).`) },
              { title: "Heavy traffic: why ρ < 1", visuals: [{ fig: { type: "plot", x: [0, 4], y: [0, 5], xl: "arrival rate λ (server μ = 4 /min)", yl: "E(T) = 1/(μ − λ), minutes", fns: [{ f: function (l) { return 1 / (4 - l); }, to: 3.82 }], pts: [[2, 0.5, "λ = 2: 30 s"], [3, 1, "λ = 3: 1 min"], [3.6, 2.5, "λ = 3.6: 2.5 min"]], vlines: [[4, ""]], caption: "Same server, more arrivals: time in the system explodes as λ approaches μ = 4." },
      html: R`Going from 3 to 3.6 arrivals per minute (20% busier) makes the visit 2.5× longer.` }], words: R`<p>The key practical lesson: <b>delays explode as the server approaches full use</b>. Going from 50% to 75% busy triples the average number in the system (1 → 3); going to 90% triples it again (→ 9). A server that is "only" 90% busy already has long lines. That is why systems are designed with spare capacity rather than running at 100%.</p>
    <p><b>Why it blows up.</b> When \(\rho\) is near 1 the server is almost never idle, so any burst of arrivals leaves a backlog that takes a long time to clear, and new bursts arrive before it is cleared. The average line length \(\rho/(1 - \rho)\) has \(1 - \rho\) (the spare capacity) in the denominator: as spare capacity goes to 0, the line goes to infinity.</p>`, fig: { type: "plot", x: [0, 1], y: [0, 20], xl: "ρ", yl: "E(N) = ρ/(1 − ρ)", fns: [{ f: function (r) { return r / (1 - r); }, to: 0.95 }], vlines: [[1, ""]], pts: [[0.5, 1], [0.75, 3], [0.9, 9]], caption: "E(N) at ρ = 0.5, 0.75, 0.9 is 1, 3, 9. As ρ → 1 the queue grows without bound." },
                html: R`<p>As \(\rho \to 1\) (arrivals nearly as fast as service), \(E(N)\) and \(E(T)\) blow up. At \(\rho \ge 1\) there is no steady state: the queue grows forever.</p>`,
                steps: [R`<b>Problem.</b> M/M/1, \(\lambda = 3\)/min, \(\mu = 4\)/min. Find \(E(N), E(T), E(w), E(N_q), E(N_s)\).`, R`\(\rho = 3/4\). \(E(N) = \frac{3/4}{1/4} = 3\).`, R`\(E(T) = \frac{1}{4 - 3} = 1\) min. Check Little: \(\lambda E(T) = 3 = E(N)\). ✓`, R`\(E(w) = 3 \cdot \frac14 = 0.75\) min (\(= E(T) - 1/\mu\)).`, R`\(E(N_q) = \frac{9/16}{1/4} = 2.25\) \((= \lambda E(w))\); \(E(N_s) = 0.75\). And \(E(N_q) + E(N_s) = 3 = E(N)\). ✓`] }
            ],
            remember: [R`Steady state iff \(\rho = \lambda/\mu &lt; 1\). ✍️`, R`\(E(N) = \frac{\rho}{1-\rho}\), \(E(T) = \frac{1}{\mu - \lambda}\). ✍️`, R`\(E(w) = \frac{\rho}{1-\rho}\cdot\frac1\mu\), \(E(N_q) = \frac{\rho^2}{1-\rho}\), \(E(N_s) = \rho\). ✍️`, R`Check: \(E(N) = E(N_q) + E(N_s)\), \(E(T) = E(w) + 1/\mu\).`],
            check: [
              Q(R`M/M/1, \(\lambda = 2\), \(\mu = 3\). \(E(N) = ?\)`, "2", ["2/3", "1", "4/3"], R`\(\rho = 2/3\); \(\frac{2/3}{1/3} = 2\).`),
              Q(R`M/M/1, \(\lambda = 2\), \(\mu = 3\). \(E(T) = ?\)`, "1", ["1/3", "2", "1/5"], R`\(1/(\mu - \lambda) = 1/(3 - 2)\).`),
              Q(R`M/M/1, \(\lambda = 1\), \(\mu = 2\). \(E(N_q) = ?\)`, "0.5", ["1", "0.25", "2"], R`\(\rho = 0.5\); \(\rho^2/(1 - \rho) = 0.25/0.5\).`),
              Q(R`M/M/1 mean number being served, \(E(N_s)\):`, R`\(\rho\)`, [R`\(1\)`, R`\(\rho/(1 - \rho)\)`, R`\(1 - \rho\)`], R`One server, busy a fraction \(\rho\) of the time.`),
              TF(R`An M/M/1 queue with \(\lambda = \mu\) reaches steady state.`, false, R`Needs \(\rho &lt; 1\), i.e. \(\lambda &lt; \mu\).`),
              Q(R`M/M/1 with \(\rho = 0.9\). \(E(N) = ?\)`, "9", ["0.9", "10", "8.1"], R`\(0.9/0.1\).`),
              Q(R`In words, the M/M/1 condition \(\rho &lt; 1\) says…`, "on average the server works faster than customers arrive", ["the queue is never empty", "service times are shorter than one minute", "there is at most one customer"], R`Otherwise the line grows without limit.`)
            ] }
        ],
        cards: [
          [R`Queueing theory deals with situations where…`, R`Entities arrive randomly, service times are random, and the number of servers is specified.`],
          [R`\(w_i\), \(\tau_i\), \(T_i\)`, R`Waiting time (in queue), service duration, time-in-system \(T_i = w_i + \tau_i\).`],
          [R`\(N(t)\) vs \(N_q(t)\)`, R`Number of customers in the system vs in the queue at time \(t\).`],
          [R`Kendall notation a/b/m/K`, R`Arrival process / service time distribution / number of servers / maximum number of customers (unlimited if omitted).`],
          [R`M, D, G in Kendall notation`, R`M = Markov (Poisson arrivals, exponential service); D = fixed (deterministic); G = general iid.`],
          [R`M/M/c/c`, R`Poisson arrivals, exponential service, \(c\) servers, room for \(c\): no waiting, customers who find all servers busy are lost.`],
          [R`\(N(t)\) in terms of \(A(t)\), \(D(t)\)`, R`\(N(t) = A(t) - D(t)\) (arrivals minus departures so far).`],
          [R`Little's formula`, R`\(E(N) = \lambda E(T)\) for a system that reaches steady state: mean number in system = arrival rate × mean time-in-system.`],
          [R`Does Little's formula need Poisson arrivals or exponential service?`, R`No. Only steady state. It holds for M/M/1, M/M/c/c, M/M/∞, etc.`],
          [R`M/M/1 steady-state condition`, R`\(\rho = \lambda/\mu &lt; 1\) (arrival rate &lt; service rate).`],
          [R`M/M/1 \(E(N)\)`, R`\(\rho/(1 - \rho)\).`],
          [R`M/M/1 \(E(T)\)`, R`\(1/(\mu - \lambda)\).`],
          [R`M/M/1 \(E(w)\)`, R`\(\frac{\rho}{1 - \rho}E(\tau) = \frac{\rho}{1 - \rho}\cdot\frac1\mu\).`],
          [R`M/M/1 \(E(N_q)\)`, R`\(\rho^2/(1 - \rho)\).`],
          [R`M/M/1 \(E(N_s)\)`, R`\(\rho\).`],
          [R`What happens to an M/M/1 queue as \(\rho \to 1\)?`, R`\(E(N) = \rho/(1-\rho) \to \infty\); at \(\rho \ge 1\) there is no steady state.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "boxes", title: "Little for the queue and the servers", goal: "E(N_q) = λE(w), E(N_s) = λE(τ).",
            pages: [
              { title: "Move the box", words: R`<p>Little's formula holds for <i>any</i> part of the system you draw a box around, as long as you count the customers inside that box and the time they spend inside that box. Box around the line only: customers in line = rate × time in line. Box around the servers only: customers being served = rate × service time. That is the whole trick behind getting all the M/M/1 numbers from one of them.</p>
    <p><b>The three versions side by side.</b> Whole system: \(E(N) = \lambda E(T)\) (people inside, time inside). Queue only: \(E(N_q) = \lambda E(w)\) (people waiting, time waiting). Servers only: \(E(N_s) = \lambda E(\tau)\) (people being served, time being served). The arrival rate \(\lambda\) is the same in all three because, in steady state, everyone who enters the system also passes through the queue and the server.</p>`, fig: { type: "html", html: BOX, caption: "Little's formula holds for whatever you call 'the system': the dashed box, the queue alone, or the servers alone." },
                html: h.thm("Little's formula for the queue", R`\(N_q(t)\) = number in the queue (queue length), \(w_i\) = wait time: \[E(N_q) = \lambda E(w).\] Define the queue as the system: "number in the system" becomes the number in the queue, and "time-in-system" becomes the waiting time.`) +
                  h.thm("Little's formula for the servers", R`\(N_s(t)\) = number being served = number of busy servers, \(\tau_i\) = service time: \[E(N_s) = \lambda E(\tau).\] Define the set of servers as the system: "number in the system" is the number of busy servers, and "time-in-system" is the time a customer is being served.`) },
              { title: "Using all three together", visuals: [{ fig: { type: "bars", labels: ["busy servers E(N_s)", "waiting E(N_q)", "in system E(N)"], vals: [2, 1, 3], caption: "The 3-server example: 2 being served + 1 waiting = 3 inside." },
      html: R`Same arrival rate (6/h) multiplied by three different times: 20 min service, 10 min waiting, 30 min total.` }], words: R`<p><b>Why this matters.</b> These relations hold for any queue in steady state, not just M/M/1, so they work for M/M/c, M/D/1 and so on: if one quantity is given you can get the rest without knowing the distributions.</p>`, fig: { type: "vs", items: [["Whole system", R`\(E(N) = \lambda E(T)\), \(T = w + \tau\)`], ["Queue / servers", R`\(E(N_q) = \lambda E(w)\), \(E(N_s) = \lambda E(\tau)\)`]] },
                html: R`<p>Because \(N = N_q + N_s\) and \(T = w + \tau\), the three versions are consistent: \(E(N_q) + E(N_s) = \lambda E(w) + \lambda E(\tau) = \lambda E(T) = E(N)\).</p>`,
                steps: [R`<b>Problem.</b> A 3-server system gets \(\lambda = 6\) per hour. Service takes 20 min on average and customers wait 10 min in the queue on average. Find \(E(N_s)\), \(E(N_q)\), \(E(N)\).`, R`\(E(N_s) = \lambda E(\tau) = 6 \times \frac13 = 2\) busy servers on average.`, R`\(E(N_q) = \lambda E(w) = 6 \times \frac16 = 1\) customer waiting.`, R`\(E(N) = 2 + 1 = 3\); or \(\lambda E(T) = 6 \times \frac12 = 3\). ✓`] }
            ],
            remember: [R`Queue: \(E(N_q) = \lambda E(w)\). ✍️`, R`Servers: \(E(N_s) = \lambda E(\tau)\) (mean number of busy servers). ✍️`, R`Same formula, different box: pick what counts as "the system".`, R`\(E(N) = E(N_q) + E(N_s)\), \(E(T) = E(w) + E(\tau)\).`],
            check: [
              Q(R`Little's formula applied to the queue alone:`, R`\(E(N_q) = \lambda E(w)\)`, [R`\(E(N_q) = \lambda E(T)\)`, R`\(E(N_q) = \lambda E(\tau)\)`, R`\(E(w) = \lambda E(N_q)\)`], R`Queue length ↔ waiting time.`),
              Q(R`\(\lambda = 10\)/h, mean service 12 minutes. Mean number of busy servers?`, "2", ["0.2", "120", "5"], R`\(E(N_s) = 10 \times 0.2\) h.`),
              Q(R`Average queue length 4, arrival rate 2/min. Mean wait in the queue?`, "2 minutes", ["8 minutes", "0.5 minutes", "6 minutes"], R`\(E(w) = E(N_q)/\lambda\).`),
              TF(R`\(E(N_s) = \lambda E(\tau)\) is the mean number of busy servers.`, true, R`\(N_s\) = number being served = number of busy servers.`),
              TF(R`Little's formula can be applied to the servers alone but not to the queue alone.`, false, R`It applies to either, by redefining "the system".`)
            ] },

          { id: "derive", title: "Deriving the M/M/1 formulas", goal: "Get all five from p_j = ρ^j(1 − ρ) and Little.",
            pages: [
              { title: "E(N) from the steady-state PMF", words: R`<p>This is where Lecture 14 is used: the steady-state PMF \(p_j = \rho^j(1 - \rho)\) tells us how likely each queue length is, and \(E(N)\) is just its mean. Everything else follows from Little's formula, with no further probability needed.</p>
    <p><b>Reading the figure.</b> Each bar is \(p_j\), the long-run fraction of time with exactly \(j\) customers. The bars shrink by the factor \(\rho\) each step. The mean of that PMF is \(E(N)\). With \(\rho = 3/4\): 25% of the time the system is empty, and on average 3 people are present.</p>`, fig: { type: "bars", labels: ["0", "1", "2", "3", "4", "5", "6"], vals: [0.25, 0.1875, 0.1406, 0.1055, 0.0791, 0.0593, 0.0445], caption: "M/M/1 with ρ = 3/4: pⱼ = ρʲ(1 − ρ), a geometric PMF starting at 0. Mean = ρ/(1 − ρ) = 3." },
                html: R`<p>From the previous lecture, \(p_j = \rho^j(1 - \rho)\), \(j = 0, 1, 2, \ldots\) Then</p>\[E(N) = \sum_{j \ge 0} j\rho^j(1 - \rho) = (1 - \rho)\rho\sum_{j \ge 1} j\rho^{j-1} = (1 - \rho)\frac{\rho}{(1 - \rho)^2} = \frac{\rho}{1 - \rho}.\]` + h.why(R`The middle step uses \(\sum_{j \ge 1} j\rho^{j-1} = \frac{d}{d\rho}\frac{1}{1 - \rho} = \frac{1}{(1 - \rho)^2}\) for \(|\rho| &lt; 1\).`) },
              { title: "Everything else from Little", words: R`<p><b>Why \(E(N_q) = E(N) - \rho\).</b> The number waiting is the number present minus the one in service, but only when the server is busy. On average the number in service is \(P(\text{busy}) = \rho\), not 1, so subtract \(\rho\).</p>`, fig: { type: "flow", steps: ["E(N) = ρ/(1−ρ)", "E(T) = E(N)/λ", "E(w) = E(T) − 1/μ", "E(N_q) = λE(w)", "E(N_s) = λ/μ = ρ"] },
                html: R`<ul><li>\(E(T) = \frac{E(N)}{\lambda} = \frac{\rho}{\lambda(1 - \rho)} = \frac{1/\mu}{1 - \lambda/\mu} = \frac{1}{\mu - \lambda}\).</li><li>\(E(w) = E(T) - E(\tau) = \frac{1}{\mu - \lambda} - \frac1\mu = \frac{\lambda}{\mu(\mu - \lambda)} = \frac{\rho}{1 - \rho}\cdot\frac1\mu\).</li><li>\(E(N_q) = \lambda E(w) = \frac{\rho^2}{1 - \rho}\).</li><li>\(E(N_s) = \lambda E(\tau) = \lambda/\mu = \rho\). Check: \(E(N) - E(N_s) = \frac{\rho}{1 - \rho} - \rho = \frac{\rho^2}{1 - \rho} = E(N_q)\). ✓</li></ul>` +
                  h.trap(R`\(E(N_q) \ne E(N) - 1\). The queue is \(N - 1\) only when \(N \ge 1\); when the system is empty the queue is 0, not −1. So \(E(N_q) = E(N) - P(N \ge 1) = E(N) - \rho\).`) }
            ],
            remember: [R`\(E(N) = \sum j\rho^j(1 - \rho) = \rho/(1 - \rho)\) (geometric mean).`, R`Little gives \(E(T)\) from \(E(N)\); subtract \(1/\mu\) for \(E(w)\); Little again for \(E(N_q)\).`, R`\(E(N_q) = E(N) - \rho\), not \(E(N) - 1\).`],
            check: [
              Q(R`Given \(E(N) = \rho/(1 - \rho)\) for M/M/1, Little's formula gives \(E(T) = \)…`, R`\(\frac{1}{\mu - \lambda}\)`, [R`\(\frac{\lambda}{\mu - \lambda}\)`, R`\(\frac{1}{\mu}\)`, R`\(\frac{\mu}{\mu - \lambda}\)`], R`\(E(N)/\lambda = \frac{1/\mu}{1 - \rho}\).`),
              Q(R`M/M/1: \(E(w) = \)…`, R`\(E(T) - 1/\mu\)`, [R`\(E(T) - 1/\lambda\)`, R`\(E(T)/\mu\)`, R`\(E(N) - 1\)`], R`Time in system minus mean service time.`),
              TF(R`For M/M/1, \(E(N_q) = E(N) - 1\).`, false, R`\(E(N_q) = E(N) - \rho\): an empty system has an empty queue, not −1.`),
              Q(R`M/M/1, \(\lambda = 4\), \(\mu = 5\). \(E(w) = ?\)`, "0.8", ["1", "0.2", "4"], R`\(E(T) = 1\), minus \(1/\mu = 0.2\).`)
            ] }
        ],
        cards: [
          [R`Little's formula for the queue`, R`\(E(N_q) = \lambda E(w)\): define the queue as the system.`],
          [R`Little's formula for the servers`, R`\(E(N_s) = \lambda E(\tau)\): define the servers as the system; \(N_s\) = number of busy servers.`],
          [R`How the three Little formulas fit together`, R`\(N = N_q + N_s\), \(T = w + \tau\), so \(E(N_q) + E(N_s) = \lambda E(T) = E(N)\).`],
          [R`Derive M/M/1 \(E(N)\)`, R`\(\sum_j j\rho^j(1 - \rho) = (1-\rho)\frac{\rho}{(1-\rho)^2} = \frac{\rho}{1 - \rho}\).`],
          [R`Derive M/M/1 \(E(T)\)`, R`Little: \(E(N)/\lambda = \frac{1}{\mu - \lambda}\).`],
          [R`Derive M/M/1 \(E(w)\)`, R`\(E(T) - 1/\mu = \frac{\lambda}{\mu(\mu - \lambda)}\).`],
          [R`M/M/1: \(E(N_q)\) in terms of \(E(N)\)`, R`\(E(N) - \rho\) (not \(E(N) - 1\)).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "littleproof", title: "Why Little's formula holds", goal: "Area between A(t) and D(t) = sum of the Tᵢ.",
            pages: [
              { title: "Area = total time spent", words: R`<p>Count "customer-seconds" in two ways. Vertically: at each instant \(N(u)\) customers are inside, so the total is \(\int N(u)\,du\). Horizontally: customer \(i\) contributes \(T_i\) seconds, so the total is \(\sum T_i\). Both count the same thing, so they are equal (up to customers still inside at the end).</p>
    <p><b>Example.</b> Two customers: one stays 3 minutes, one 5 minutes, and both are gone by minute 10. Total customer-minutes = 8. Averaged over 10 minutes, the system held \(8/10 = 0.8\) customers on average. Two customers arrived in 10 minutes (\(\lambda = 0.2\)/min), and the average stay was 4 minutes: \(0.2 \times 4 = 0.8\). ✓ Little's formula is this bookkeeping in the long run.</p>`, fig: { type: "html", html: AREA, caption: "Each customer adds a 1 × Tᵢ strip between A(t) and D(t). The total shaded area is ∫₀ᵗ N(u) du." },
                html: R`<p>Time-average number in the system over \([0, t]\):</p>\[\langle N\rangle_t \equiv \frac1t\int_0^t N(u)\,du.\]<p>\(\int_0^t N(u)\,du\) = area between \(A(t)\) and \(D(t)\) \(\approx \sum_{i=1}^{A(t)} T_i\) (exactly equal if \(N(t) = 0\), i.e. everyone who arrived has left). So</p>\[\langle N\rangle_t \approx \frac1t\sum_{i=1}^{A(t)} T_i. \qquad (1)\]` },
              { title: "Take the limit", words: R`<p>Divide the customer-seconds by the elapsed time and you get the average number inside. Divide it by the number of customers and you get the average time each spent. The ratio between those two divisors is the arrival rate. That is all Little's formula is; steady state is needed so that these long-run averages settle to fixed values.</p>
    <p><b>The three averages.</b> \(\langle N\rangle_t\): average number inside over \([0, t]\). \(\langle\lambda\rangle_t = A(t)/t\): arrivals per unit time so far. \(\langle T\rangle_t\): average stay of the customers so far. The identity \(\langle N\rangle_t = \langle\lambda\rangle_t\langle T\rangle_t\) holds for every recording; steady state (and ergodicity, as in Lecture 12) makes these time averages converge to the expected values.</p>`, fig: { type: "flow", steps: ["⟨N⟩ₜ ≈ (1/t) Σ Tᵢ", "t = A(t)/⟨λ⟩ₜ", "⟨N⟩ₜ = ⟨λ⟩ₜ⟨T⟩ₜ", "t → ∞: E(N) = λE(T)"] },
                html: h.why(R`Estimate the arrival rate at time \(t\): \(\langle\lambda\rangle_t = A(t)/t\), so \(t = A(t)/\langle\lambda\rangle_t\) (2). Put (2) into (1): \[\langle N\rangle_t = \langle\lambda\rangle_t\,\frac{1}{A(t)}\sum_{i=1}^{A(t)}T_i = \langle\lambda\rangle_t\langle T\rangle_t,\] where \(\langle T\rangle_t\) is the mean time-in-system of the first \(A(t)\) customers. As \(t \to \infty\) (steady state): \(\langle N\rangle_t \to E(N)\), \(\langle\lambda\rangle_t \to \lambda\), \(\langle T\rangle_t \to E(T)\). Hence \(E(N) = \lambda E(T)\).`) +
                  h.key(R`No step used the arrival or service distributions or FCFS order: that's why Little's formula is so general.`) }
            ],
            remember: [R`\(\int_0^t N(u)\,du\) = area between \(A(t)\) and \(D(t)\) ≈ \(\sum T_i\).`, R`\(\langle\lambda\rangle_t = A(t)/t\); \(\langle N\rangle_t = \langle\lambda\rangle_t\langle T\rangle_t\); let \(t \to \infty\).`, R`Steady state is what makes the time averages converge to \(E(N)\), \(\lambda\), \(E(T)\).`],
            check: [
              Q(R`In the proof of Little's formula, \(\int_0^t N(u)\,du\) equals…`, R`the area between \(A(t)\) and \(D(t)\)`, [R`\(A(t) - D(t)\)`, R`\(\lambda t\)`, R`the area under \(D(t)\)`], R`\(N(u)\) is the vertical gap, so its integral is the area between the curves.`),
              Q(R`The approximation \(\int_0^t N\,du \approx \sum_{i \le A(t)} T_i\) is exact when…`, R`\(N(t) = 0\)`, [R`\(t = 0\)`, R`service is exponential`, R`\(\lambda = \mu\)`], R`Then every customer counted has finished, so no strip is cut off at \(t\).`),
              Q(R`The arrival-rate estimate at time \(t\) used in the proof:`, R`\(A(t)/t\)`, [R`\(D(t)/t\)`, R`\(N(t)/t\)`, R`\(t/A(t)\)`], R`Arrivals so far per unit time.`),
              TF(R`The proof of Little's formula uses the exponential distribution of service times.`, false, R`It only uses areas and long-run averages.`)
            ] },

          { id: "lost", title: "Lost customers and busy servers", goal: "Use the rate that actually enters; P(busy) = ρ.",
            pages: [
              { title: "Blocked customers (standard teaching)", visuals: [{ fig: { type: "bars", labels: ["offered λ", "turned away", "entering λₑ"], vals: [10, 5, 5], caption: "One phone line (M/M/1/1), 10 calls/h offered, half find the line busy." },
      html: R`Only the 5/h that get in spend time in the system, so Little uses \(\lambda_e = 5\).` }], words: R`<p>Little's formula only counts customers who actually enter the box. People turned away at the door never add to the count or to the time, so the rate to use is the rate of people who get in.</p>
    <p><b>Example</b> (M/M/1/1, one phone line, no waiting). Calls are offered at \(\lambda = 10\)/h and last 6 min on average (\(\mu = 10\)/h). Balance: \(\lambda p_0 = \mu p_1\) ⇒ \(p_0 = p_1 = 1/2\), so half the calls find the line busy and are lost. The rate that enters is \(\lambda_e = 10 \times \frac12 = 5\)/h, and Little gives \(E(N) = 5 \times 0.1 = 0.5\), which matches \(p_1 = 0.5\) (the line holds one call half the time). Using the offered \(\lambda = 10\) would wrongly give 1.</p>`, fig: { type: "flow", steps: ["arrivals λ", "turned away λP(full)", "enter λₑ = λ(1 − P(full))", "Little: E(N) = λₑE(T)"] },
                html: R`<p>In a system with finite capacity (M/M/1/K, M/M/c/c) customers who find it full are turned away and never enter. Little's formula counts only customers who pass through the box, so \(\lambda\) must be the rate that <b>actually enters</b>:</p>\[E(N) = \lambda_e E(T), \qquad \lambda_e = \lambda\bigl(1 - P(\text{full})\bigr).\]` +
                  h.aside(R`This refinement is standard teaching, not on the slides. With unlimited capacity (M/M/1, M/M/∞) nobody is turned away and \(\lambda_e = \lambda\).`) },
              { title: "One server: P(busy) = ρ", words: R`<p>This gives a second, physical meaning to \(\rho\): the fraction of time the server is working. A server that must handle \(\lambda\) customers per unit time, each needing \(1/\mu\) time on average, is busy \(\lambda/\mu\) of the time. With \(c\) servers the same logic says on average \(\lambda/\mu\) of them are busy, so you need more than \(\lambda/\mu\) servers to keep up.</p>
    <p><b>Exam use.</b> "What fraction of time is the server idle?" \(1 - \rho\). "Probability an arriving customer has to wait?" For Poisson arrivals, arrivals see the time-average state, so it is \(P(\text{busy}) = \rho\).</p>`, fig: { type: "bars", labels: ["idle", "busy"], vals: [0.25, 0.75], caption: "M/M/1 with ρ = 3/4: the server is busy 75% of the time." },
                html: R`<p>With one server, \(N_s\) is 0 or 1, so \(E(N_s) = P(\text{server busy})\). Little for the server gives \(E(N_s) = \lambda E(\tau) = \lambda/\mu = \rho\). So</p>\[P(\text{server busy}) = \rho, \qquad P(\text{empty}) = 1 - \rho,\]<p>matching \(p_0 = 1 - \rho\) from the M/M/1 PMF. This argument works for any single-server queue in steady state (standard teaching), which is why \(\rho\) is called the <b>utilization</b>.</p>`,
                steps: [R`<b>Problem.</b> M/M/c with \(\lambda = 12\)/h and mean service time 15 min. How many servers are busy on average? Is \(c = 2\) enough?`, R`\(E(N_s) = \lambda E(\tau) = 12 \times \frac14 = 3\).`, R`On average 3 servers are busy, but 2 servers can never have 3 busy: the queue would grow forever. Need \(c \ge 4\) (\(c &gt; 3\)) for steady state.`] }
            ],
            remember: [R`With blocking, use the rate that enters: \(\lambda_e = \lambda(1 - P(\text{full}))\).`, R`One server: \(P(\text{busy}) = E(N_s) = \rho\), \(P(\text{empty}) = 1 - \rho\).`, R`\(c\) servers need \(\lambda E(\tau) &lt; c\) for steady state.`],
            check: [
              Q(R`In M/M/1/K, Little's formula uses which arrival rate?`, R`the rate of customers that actually enter`, [R`the offered rate \(\lambda\), always`, R`the service rate \(\mu\)`, R`\(\lambda/K\)`], R`Turned-away customers never spend time in the system.`),
              Q(R`M/M/1 with \(\lambda = 2\), \(\mu = 5\). Fraction of time the server is busy?`, "0.4", ["0.6", "2.5", "0.67"], R`\(\rho = 2/5\).`),
              TF(R`For a single-server queue in steady state, \(P(\text{server busy}) = \lambda E(\tau)\).`, true, R`\(N_s \in \{0, 1\}\), so \(E(N_s) = P(\text{busy})\), and Little gives \(\lambda E(\tau)\).`),
              Q(R`\(\lambda = 20\)/h, mean service 6 min, M/M/c. Smallest \(c\) with a steady state?`, "3", ["2", "1", "20"], R`\(\lambda E(\tau) = 2\) busy on average; need \(c &gt; 2\).`)
            ] }
        ],
        cards: [
          [R`Little's formula proof: what is \(\int_0^t N(u)\,du\)?`, R`The area between \(A(t)\) and \(D(t)\) ≈ \(\sum_{i=1}^{A(t)} T_i\) (exact if \(N(t) = 0\)).`],
          [R`Little's formula proof: the three time averages`, R`\(\langle N\rangle_t = \langle\lambda\rangle_t\langle T\rangle_t\) with \(\langle\lambda\rangle_t = A(t)/t\); as \(t \to \infty\) they tend to \(E(N)\), \(\lambda\), \(E(T)\).`],
          [R`Little's formula with blocking`, R`Use the rate that enters: \(\lambda_e = \lambda(1 - P(\text{full}))\). (Standard teaching.)`],
          [R`Single server: \(P(\text{busy})\)`, R`\(E(N_s) = \lambda E(\tau) = \rho\) (utilization).`]
        ]
      }
    }
  });
})();
