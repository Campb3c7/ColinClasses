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
              { title: "What queueing theory studies", fig: { type: "html", html: BOX, caption: "Customers arrive at rate λ, wait in the queue, are served, and leave. Draw the box around the whole system, just the queue, or just the servers." },
                html: R`<p><b>Queueing</b>: a number of entities need service from a limited number of servers, so they wait in one or more queues. Queueing theory deals with situations where</p><ul><li>entities <b>arrive randomly</b>,</li><li><b>service times are random</b>,</li><li>the <b>number of servers is specified</b>.</li></ul><p>It answers questions like: what is the average waiting time? The distribution of waiting times? The rate at which customers depart? Are there enough servers? Should the queue length be capped?</p>` },
              { title: "The quantities", fig: { type: "tiles", items: [["λ", "arrival rate", ""], ["sᵢ", "arrival time", "of customer i"], ["wᵢ", "waiting time", "in the queue"], ["τᵢ", "service duration", ""], ["Tᵢ = wᵢ + τᵢ", "time-in-system", ""], ["N(t), N_q(t)", "number in system / in queue", "at time t"]] },
                html: h.def("Elements of a queueing system", R`Arrival rate \(\lambda\). For customer \(i\): arrival time \(s_i\), <b>waiting time</b> \(w_i\), <b>service duration</b> \(\tau_i\), <b>time-in-system</b> \(T_i = w_i + \tau_i\). At time \(t\): number of customers <b>in the system</b> \(N(t)\), number <b>in the queue</b> \(N_q(t)\).`) + h.trap(R`"Waiting time" \(w\) is time in the queue only. Time-in-system \(T\) also includes the service time: \(T = w + \tau\).`) },
              { title: "Kendall notation a/b/m/K", fig: { type: "tiles", items: [["a", "arrival process", "M = Markov (Poisson)"], ["b", "service time distribution", "M = exponential, D = fixed, G = general iid"], ["m", "number of servers", ""], ["K", "capacity", "unlimited if not given"]] },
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
              { title: "Arrivals, departures and N(t)", fig: { type: "html", html: LITTLE, caption: "Red A(t) counts arrivals, blue D(t) counts departures. The horizontal gap at height i is Tᵢ, customer i's time in the system. Below: N(t) = A(t) − D(t)." },
                html: R`<p>Take an M/M/1 system with first-come, first-served service. Let</p><ul><li>\(N(t)\) = number of customers in the system at time \(t\),</li><li>\(A(t)\) = number of arrivals until time \(t\),</li><li>\(D(t)\) = number of departures until time \(t\).</li></ul><p>Then \(N(t) = A(t) - D(t)\): the vertical gap between the two staircases.</p>` +
                  h.fix(R`The slide's figure labels \(T_i\) "wait time for customer \(i\)". The gap from arrival to departure is the <b>time-in-system</b> \(T_i = w_i + \tau_i\) (the lecture's own definition). The wait time is \(w_i\).`) },
              { title: "The formula", fig: { type: "html", html: R`<div class="formula">\[E(N) = \lambda\, E(T)\]</div>` },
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
              Q(R`\(N(t) = \)…`, R`\(A(t) - D(t)\)`, [R`\(A(t) + D(t)\)`, R`\(D(t) - A(t)\)`, R`\(\lambda t\)`], R`Arrived so far minus departed so far.`)
            ] },

          { id: "mm1", title: "M/M/1 performance", goal: "ρ = λ/μ < 1; E(N) = ρ/(1 − ρ), E(T) = 1/(μ − λ).",
            pages: [
              { title: "The M/M/1 formulas", fig: { type: "html", html: R`<div class="formula">\[\rho \equiv \frac{\lambda}{\mu} = \frac{\text{arrival rate}}{\text{service rate}} &lt; 1\]</div>` },
                html: R`<p>For the M/M/1 queue (previous lecture: \(p_j = \rho^j(1 - \rho)\)), the condition for reaching steady state is \(\rho = \lambda/\mu &lt; 1\). Then:</p>` +
                  h.thm("M/M/1 performance", R`\[E(N) = \frac{\rho}{1 - \rho}, \qquad E(T) = \frac{1}{\mu - \lambda}, \qquad E(w) = \frac{\rho}{1 - \rho}E(\tau),\]\[E(N_q) = \frac{\rho^2}{1 - \rho}, \qquad E(N_s) = \rho,\]where \(E(\tau) = 1/\mu\) is the mean service time and \(\mu &gt; \lambda\).`) },
              { title: "Heavy traffic: why ρ < 1", fig: { type: "plot", x: [0, 1], y: [0, 20], xl: "ρ", yl: "E(N) = ρ/(1 − ρ)", fns: [{ f: function (r) { return r / (1 - r); }, to: 0.95 }], vlines: [[1, ""]], pts: [[0.5, 1], [0.75, 3], [0.9, 9]], caption: "E(N) at ρ = 0.5, 0.75, 0.9 is 1, 3, 9. As ρ → 1 the queue grows without bound." },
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
              Q(R`M/M/1 with \(\rho = 0.9\). \(E(N) = ?\)`, "9", ["0.9", "10", "8.1"], R`\(0.9/0.1\).`)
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
              { title: "Move the box", fig: { type: "html", html: BOX, caption: "Little's formula holds for whatever you call 'the system': the dashed box, the queue alone, or the servers alone." },
                html: h.thm("Little's formula for the queue", R`\(N_q(t)\) = number in the queue (queue length), \(w_i\) = wait time: \[E(N_q) = \lambda E(w).\] Define the queue as the system: "number in the system" becomes the number in the queue, and "time-in-system" becomes the waiting time.`) +
                  h.thm("Little's formula for the servers", R`\(N_s(t)\) = number being served = number of busy servers, \(\tau_i\) = service time: \[E(N_s) = \lambda E(\tau).\] Define the set of servers as the system: "number in the system" is the number of busy servers, and "time-in-system" is the time a customer is being served.`) },
              { title: "Using all three together", fig: { type: "vs", items: [["Whole system", R`\(E(N) = \lambda E(T)\), \(T = w + \tau\)`], ["Queue / servers", R`\(E(N_q) = \lambda E(w)\), \(E(N_s) = \lambda E(\tau)\)`]] },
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
              { title: "E(N) from the steady-state PMF", fig: { type: "bars", labels: ["0", "1", "2", "3", "4", "5", "6"], vals: [0.25, 0.1875, 0.1406, 0.1055, 0.0791, 0.0593, 0.0445], caption: "M/M/1 with ρ = 3/4: pⱼ = ρʲ(1 − ρ), a geometric PMF starting at 0. Mean = ρ/(1 − ρ) = 3." },
                html: R`<p>From the previous lecture, \(p_j = \rho^j(1 - \rho)\), \(j = 0, 1, 2, \ldots\) Then</p>\[E(N) = \sum_{j \ge 0} j\rho^j(1 - \rho) = (1 - \rho)\rho\sum_{j \ge 1} j\rho^{j-1} = (1 - \rho)\frac{\rho}{(1 - \rho)^2} = \frac{\rho}{1 - \rho}.\]` + h.why(R`The middle step uses \(\sum_{j \ge 1} j\rho^{j-1} = \frac{d}{d\rho}\frac{1}{1 - \rho} = \frac{1}{(1 - \rho)^2}\) for \(|\rho| &lt; 1\).`) },
              { title: "Everything else from Little", fig: { type: "flow", steps: ["E(N) = ρ/(1−ρ)", "E(T) = E(N)/λ", "E(w) = E(T) − 1/μ", "E(N_q) = λE(w)", "E(N_s) = λ/μ = ρ"] },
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
              { title: "Area = total time spent", fig: { type: "html", html: AREA, caption: "Each customer adds a 1 × Tᵢ strip between A(t) and D(t). The total shaded area is ∫₀ᵗ N(u) du." },
                html: R`<p>Time-average number in the system over \([0, t]\):</p>\[\langle N\rangle_t \equiv \frac1t\int_0^t N(u)\,du.\]<p>\(\int_0^t N(u)\,du\) = area between \(A(t)\) and \(D(t)\) \(\approx \sum_{i=1}^{A(t)} T_i\) (exactly equal if \(N(t) = 0\), i.e. everyone who arrived has left). So</p>\[\langle N\rangle_t \approx \frac1t\sum_{i=1}^{A(t)} T_i. \qquad (1)\]` },
              { title: "Take the limit", fig: { type: "flow", steps: ["⟨N⟩ₜ ≈ (1/t) Σ Tᵢ", "t = A(t)/⟨λ⟩ₜ", "⟨N⟩ₜ = ⟨λ⟩ₜ⟨T⟩ₜ", "t → ∞: E(N) = λE(T)"] },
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
              { title: "Blocked customers (standard teaching)", fig: { type: "flow", steps: ["arrivals λ", "turned away λP(full)", "enter λₑ = λ(1 − P(full))", "Little: E(N) = λₑE(T)"] },
                html: R`<p>In a system with finite capacity (M/M/1/K, M/M/c/c) customers who find it full are turned away and never enter. Little's formula counts only customers who pass through the box, so \(\lambda\) must be the rate that <b>actually enters</b>:</p>\[E(N) = \lambda_e E(T), \qquad \lambda_e = \lambda\bigl(1 - P(\text{full})\bigr).\]` +
                  h.aside(R`This refinement is standard teaching, not on the slides. With unlimited capacity (M/M/1, M/M/∞) nobody is turned away and \(\lambda_e = \lambda\).`) },
              { title: "One server: P(busy) = ρ", fig: { type: "bars", labels: ["idle", "busy"], vals: [0.25, 0.75], caption: "M/M/1 with ρ = 3/4: the server is busy 75% of the time." },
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
