/* PRP Lecture 13: Markov chains I (Lecture13_MarkovChainsI.pptx).
   T1: Markov property and Markov chains; discrete-time chains (initial PMF, TPM, probability of a path);
       n-step transitions, Chapman–Kolmogorov, state PMF p(n) = p(0)Pⁿ; stationary PMF π = πP.
   T2: classification (accessible, communicate, classes, irreducible); recurrence and transience (Σ p_ii(n));
       periodicity; limiting probabilities (π_i = 1/E(T_i), positive/null recurrent, ergodic, the two theorems,
       multiple classes).
   T3: a process that is not Markov (Y_n = (X_n + X_{n−1})/2); Google PageRank.
   No slide errors found (the PageRank damping symbol α was lost in the slide export).
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  /* ---- pictures for the "See it" boxes ---- */
  var PV = window.PV;
  var PW = [[0.9, 0.1], [0.5, 0.5]];                       // machine: 0 = working, 1 = broken
  var WEATHER = [[0.6, 0.3, 0.1], [0.3, 0.4, 0.3], [0.2, 0.3, 0.5]];
  var P3 = [[0.5, 0.5, 0], [0.25, 0.5, 0.25], [0, 0.5, 0.5]];
  var mpath = PV.dtmc(7, PW, 0, 40), wpath = PV.dtmc(3, WEATHER, 0, 30);
  function runFrac(states, s) { var c = 0, out = []; states.forEach(function (x, k) { if (x === s) c += 1; out.push(c / (k + 1)); }); return function (t) { return out[Math.max(0, Math.min(out.length - 1, Math.floor(t)))]; }; }
  var longRun = PV.dtmc(11, PW, 1, 300);
  function gridP(M, label, hi) { return { rows: PV.fmt(M, 3), rowLabels: M.map(function (_, i) { return "from " + i; }), colLabels: M.map(function (_, j) { return "to " + j; }), label: label, hi: hi || {}, small: true }; }
  var ABS = [[0.4, 0.3, 0.3, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]];
  var absA = PV.dtmc(5, ABS, 0, 20), absB = PV.dtmc(9, ABS, 0, 20);
  var cyc = PV.pmfs([[0, 1, 0], [0, 0, 1], [1, 0, 0]], [1, 0, 0], 12), acyc = PV.pmfs([[0, 1, 0], [0.3, 0, 0.7], [1, 0, 0]], [1, 0, 0], 12);
  var two = PV.pmfs(PW, [1, 0], 10), twoB = PV.pmfs(PW, [0, 1], 10);
  var PR = (function () {
    var P = [[0, 0.5, 0, 0.25, 0.25], [0, 0, 1 / 3, 1 / 3, 1 / 3], [0.2, 0.2, 0.2, 0.2, 0.2], [0, 0, 1, 0, 0], [0.75, 0.25, 0, 0, 0]];
    var Pf = P.map(function (r) { return r.map(function (x) { return 0.85 * x + 0.15 / 5; }); });
    return PV.pmfs(Pf, [0.2, 0.2, 0.2, 0.2, 0.2], 60)[60];
  })();

  var PATHS = (function () {
    var N = [["i", 50, 100], ["k₁", 170, 30], ["k₂", 170, 100], ["kᵣ", 170, 175], ["j", 290, 100]], g = '<svg class="fg-plot" viewBox="0 0 340 210"><defs><marker id="pth" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#c9ceda"/></marker></defs>';
    [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4]].forEach(function (e) { var a = N[e[0]], b = N[e[1]], dx = b[1] - a[1], dy = b[2] - a[2], L = Math.sqrt(dx * dx + dy * dy); g += '<line x1="' + (a[1] + dx / L * 22) + '" y1="' + (a[2] + dy / L * 22) + '" x2="' + (b[1] - dx / L * 24) + '" y2="' + (b[2] - dy / L * 24) + '" stroke="#8f98a9" stroke-width="1.8" marker-end="url(#pth)"/>'; });
    N.forEach(function (n) { g += '<circle cx="' + n[1] + '" cy="' + n[2] + '" r="20" fill="#1d222c" stroke="#7fa8ff" stroke-width="2.2"/><text x="' + n[1] + '" y="' + (n[2] + 5) + '" class="fg-flab" fill="#eceef3" text-anchor="middle">' + n[0] + "</text>"; });
    return g + '<text x="170" y="142" class="fg-note" text-anchor="middle">⋮</text><text x="50" y="140" class="fg-note" text-anchor="middle">step 0</text><text x="170" y="207" class="fg-note" text-anchor="middle">step 1</text><text x="290" y="140" class="fg-note" text-anchor="middle">step 2</text></svg>';
  })();
  var TWO = { type: "chain", states: ["0", "1"], edges: [[0, 0, "0.9"], [0, 1, "0.1"], [1, 0, "0.5"], [1, 1, "0.5"]] };

  Course.lecture("prp", {
    id: "l13", n: 13, title: "Markov chains I",
    blurb: "The Markov property, discrete-time Markov chains, transition probability matrices, n-step transitions and Chapman–Kolmogorov, state and stationary PMFs, classification of states, recurrence, periodicity, limiting probabilities and ergodic chains, PageRank.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "markov", title: "The Markov property", goal: "The future depends only on the present.",
            pages: [
              { title: "Markov process", visuals: [{ fig: { type: "chain", states: ["Sun", "Cloud", "Rain"], layout: "circle", edges: [[0, 0, "0.6"], [0, 1, "0.3"], [0, 2, "0.1"], [1, 0, "0.3"], [1, 1, "0.4"], [1, 2, "0.3"], [2, 0, "0.2"], [2, 1, "0.3"], [2, 2, "0.5"]], hi: [1] },
      html: R`A weather Markov chain. Today is <b>Cloud</b> (orange). Tomorrow's odds are just the three arrows leaving Cloud: 0.3 sun, 0.4 cloud, 0.3 rain. Whether last week was sunny or rainy doesn't change those arrows. That is the Markov property in one picture.` },
    { fig: { type: "plot", x: [0, 30], y: [-0.3, 2.4], xl: "day n", yl: "state", yticks: [[0, "Sun"], [1, "Cloud"], [2, "Rain"]], fns: [{ f: wpath.f, n: 600 }], caption: "One run of the chain for 30 days: it hops between states, one step per day." },
      html: R`A Markov chain is a process like this: at each step it looks at where it is now, rolls the dice from that state's arrows, and moves.` }], words: R`<p>The Markov property says: <b>if you know where the process is now, knowing how it got there adds nothing</b> about where it goes next. The present state carries all the information about the past that matters for the future. This is "memorylessness" at the level of the whole process.</p>
    <p>A board game like Snakes and Ladders is Markov: your next square depends only on your current square and the die. A process whose next value depends on the last two values (Tier 3 example) is not.</p>
    <p>Why it is so useful: the whole future can be described by a single table of "from here, go there with probability ..." numbers, instead of a separate rule for every possible history.</p>
    <p><b>Reading the definition.</b> The left side is "the chance of the next value, given the <i>whole</i> history". The right side is "the chance of the next value, given only the <i>latest</i> value". Markov means these are equal: throwing away everything except the present loses nothing. The times must be in order (\(t_1 &lt; \cdots &lt; t_{k+1}\)) because the property is about predicting the <i>future</i> from the past.</p>
    <p><b>Why the examples are Markov.</b> Sum process: the next total is the current total plus a fresh independent step, so only the current total matters. Poisson: the future count is the current count plus new events that are independent of the past (independent increments). In general, <b>any process with independent increments is Markov</b>: the past only matters through where you are now.</p>`, fig: { type: "flow", steps: ["past \\(X(t_1)..X(t_{k-1})\\)", "present \\(X(t_k)\\)", "future \\(X(t_{k+1})\\)"] },
                html: h.def("Markov process", R`\(X(t)\) is a Markov process if, for arbitrary times \(t_1 &lt; t_2 &lt; \cdots &lt; t_k &lt; t_{k+1}\): discrete-valued, \[P(X(t_{k+1}) = x_{k+1} \mid X(t_k) = x_k, \dots, X(t_1) = x_1) = P(X(t_{k+1}) = x_{k+1} \mid X(t_k) = x_k);\] continuous-valued, \[P(a &lt; X(t_{k+1}) \le b \mid X(t_k) = x_k, \dots, X(t_1) = x_1) = P(a &lt; X(t_{k+1}) \le b \mid X(t_k) = x_k).\] I.e. the future of the process depends only on the present and not on the past: the <b>Markov property</b>.`) +
                  R`<p>Examples: (1) the sum process \(S_n = S_{n-1} + X_n\): \(P(S_{n+1} = s_{n+1} \mid S_n = s_n, \dots, S_1 = s_1) = P(S_{n+1} = s_{n+1} \mid S_n = s_n)\). (2) The Poisson process: \(P(N(t_{k+1}) = x_{k+1} \mid N(t_k) = x_k, \dots) = P(x_{k+1} - x_k \text{ events in } t_{k+1} - t_k \text{ seconds}) = P(N(t_{k+1}) = x_{k+1} \mid N(t_k) = x_k)\).</p>` },
              { title: "Markov chains", visuals: [{ fig: { type: "grid", colLabels: ["step", "move", "probability", "running product"], rows: [["start", "at 4", "\\(P(X(t_2) = 4)\\)", "\\(P(X(t_2) = 4)\\)"], ["1", "4 → 7", "\\(P(7 \\mid 4)\\)", "× \\(P(7 \\mid 4)\\)"], ["2", "7 → 8", "\\(P(8 \\mid 7)\\)", "× \\(P(8 \\mid 7)\\)"], ["3", "8 → 12", "\\(P(12 \\mid 8)\\)", "× \\(P(12 \\mid 8)\\)"]] },
      html: R`The probability of a whole path = start probability × one arrow per step. Each step only looks back one state.` }], words: R`<p>A Markov chain is just a Markov process whose values are whole numbers, called <b>states</b>. The joint-probability formula is the payoff of the Markov property: the probability of a whole history is the probability of the first state times one transition probability per step, like following a path on a map and multiplying the odds of each turn.</p>
    <p><b>Why this formula is the payoff.</b> For a general process, the probability of a whole history needs a separate conditional at every step, each depending on everything before it. For a Markov chain each factor depends only on the previous value, so the joint probability is a simple chain of one-step factors. In the example, to get the chance of the path 4 → 7 → 8 → 12 you multiply "start at 4", "4 to 7", "7 to 8", "8 to 12".</p>`, fig: { type: "tiles", items: [["sum process", "", ""], ["counting process", "", ""], ["random walk", "", ""], ["Poisson process", "", ""]] },
                html: h.def("Markov chain", R`Integer-valued Markov processes are called Markov chains. They can be discrete-time <b>or</b> continuous-time.`) +
                  R`<p>The Markov property makes joint probabilities of any order simple: \[P(X(t_{k+1}) = x_{k+1}, \dots, X(t_1) = x_1) = P(X(t_1) = x_1)\prod_{i=1}^kP(X(t_{i+1}) = x_{i+1} \mid X(t_i) = x_i).\] E.g. \(P(X(t_{10}) = 12, X(t_7) = 8, X(t_5) = 7, X(t_2) = 4) = P(X(t_{10}) = 12 \mid X(t_7) = 8)P(X(t_7) = 8 \mid X(t_5) = 7)P(X(t_5) = 7 \mid X(t_2) = 4)P(X(t_2) = 4)\).</p>` }
            ],
            remember: [R`Markov: \(P(X(t_{k+1}) = x_{k+1} \mid X(t_k), \dots, X(t_1)) = P(X(t_{k+1}) = x_{k+1} \mid X(t_k))\), \(t_1 &lt; \cdots &lt; t_{k+1}\). ✍️`, R`Markov chain: integer-valued Markov process (discrete or continuous time). ✍️`, R`Joint = first PMF × product of one-step conditionals.`],
            check: [
              Q(R`The Markov property says the future depends…`, "only on the present", ["only on the past", "on the whole history equally", "on nothing (independent)"], R`Given the present, the past is irrelevant.`),
              TF(R`The Poisson process is a Markov process.`, true, R`Future counts depend only on the current count (independent increments).`),
              Q(R`\(P(X_3 = c, X_2 = b, X_1 = a)\) for a Markov chain equals…`, R`\(P(X_1 = a)P(X_2 = b \mid X_1 = a)P(X_3 = c \mid X_2 = b)\)`, [R`\(P(X_1 = a)P(X_2 = b)P(X_3 = c)\)`, R`\(P(X_3 = c \mid X_2 = b, X_1 = a)\)`, R`\(P(X_1 = a)P(X_3 = c \mid X_1 = a)\)`], R`Chain rule + Markov.`),
              TF(R`A Markov chain must be discrete-time.`, false, R`Discrete-time or continuous-time.`),
              Q(R`A Markov chain is a Markov process that is…`, "integer-valued", ["Gaussian", "stationary", "continuous-valued"], R`Definition on the slide.`)
            ] },

          { id: "dtmc", title: "Discrete-time Markov chains and the TPM", goal: "Initial PMF + transition matrix determine everything.",
            pages: [
              { title: "Initial PMF and transition probabilities", visuals: [{ fig: { type: "grid", colLabels: ["", "to 0 (working)", "to 1 (broken)", "row sum"], rows: [["from 0 (working)", "0.9", "0.1", "1"], ["from 1 (broken)", "0.5", "0.5", "1"]], hi: { "0,1": "a", "0,2": "dim", "1,3": "dim", "0,3": "b", "1,1": "a" } },
      html: R`Read the TPM row by row. Row = where you are now, column = where you go. Each row is a full PMF for "next state", so it adds to 1.` },
    { fig: { type: "plot", x: [0, 40], y: [-0.3, 1.4], xl: "day n", yl: "state", yticks: [[0, "working"], [1, "broken"]], fns: [{ f: mpath.f, n: 800 }], caption: "40 days of the machine chain: long working stretches (stays with 0.9), short broken spells (leaves with 0.5)." },
      html: R`The numbers in \(P\) shape what a run looks like: a big diagonal entry means the chain lingers in that state.` }], words: R`<p>A discrete-time Markov chain is completely described by two things: <b>where it starts</b> (the initial PMF \(\mathbf p(0)\)) and <b>how it moves</b> (the TPM \(P\)). Row \(i\) of \(P\) is the PMF of the next state given the current state is \(i\), so each row sums to 1: from any state the chain must go somewhere (possibly staying put).</p>
    <p><b>Homogeneous</b> means the rules of motion never change over time: the probability of going from \(i\) to \(j\) is the same at step 1 as at step 1000.</p>
    <p><b>How to read a TPM.</b> Row = where you are now, column = where you go next. For \(P = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}\): from state 0 you stay with probability 0.9 and move to 1 with 0.1; from state 1 you go back to 0 or stay, each with 0.5. The state diagram is the same information drawn as arrows: an arrow from \(i\) to \(j\) labeled \(p_{ij}\). Think of state 0 = "machine working", 1 = "machine broken": it rarely breaks (0.1 per day) and is fixed half the time each day.</p>
    <p><b>Using the path formula.</b> Start probability × each transition along the path. The example on the next page does this.</p>`, fig: TWO,
                html: h.def("Initial PMF", R`\(p_j(0) \equiv P(X_0 = j)\), \(j = 0, 1, \dots\)`) +
                  h.def("Transition probability matrix (TPM)", R`\(p_{ij} = P(X_{n+1} = j \mid X_n = i)\). Being the same \(\forall n\) means the transition probabilities are <b>homogeneous</b>. \(P = [p_{ij}]\): row = from, column = to. Clearly \(\sum_j p_{ij} = 1\) (each row sums to 1).`) +
                  h.thm("Probability of a path", R`\[P(X_n = i_n, \dots, X_0 = i_0) = p_{i_0}(0)\prod_{k=0}^{n-1}p_{i_k,i_{k+1}},\] i.e. P(any sequence) = P(initial state) × \(\prod_k\) P(transition \(k\)).`) +
                  R`<p>For the chain shown: \(P = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}\).</p>` },
              { title: "Example: binomial counting process", visuals: [{ fig: { type: "plot", x: [0, 20], y: [0, 14], xl: "n", yl: "Sₙ", fns: [{ f: PV.steps([1, 2, 4, 5, 7, 11, 14, 15, 16, 18, 19, 20], 0) }], caption: "A run of the counting chain: from state k it stays (prob. 1 − p) or climbs to k + 1 (prob. p). It never goes back down." },
      html: R`Every state is visited for a while and then left for good: no state is ever returned to.` }], words: R`<p><b>What it shows.</b> The count of successes only ever stays or goes up by one, so each row has just two nonzero entries: \(1 - p\) on the diagonal, \(p\) just to its right. This is a chain where the state keeps climbing, so it never settles into a steady state (every state is eventually left forever).</p>`, fig: { type: "chain", states: ["0", "1", "2", "3"], edges: [[0, 0, "1−p"], [0, 1, "p"], [1, 1, "1−p"], [1, 2, "p"], [2, 2, "1−p"], [2, 3, "p"], [3, 3, "1−p"]] },
                html: R`<p>\(S_n = S_{n-1} + X_n\), \(X_n\) ~ Bernoulli(\(p\)): from state \(k\), stay with probability \(1 - p\) or move to \(k + 1\) with probability \(p\):</p>\[P = \begin{bmatrix}1-p & p & 0 & 0 & \cdots\\ 0 & 1-p & p & 0 & \cdots\\ 0 & 0 & 1-p & p & \cdots\\ \vdots & & & \ddots\end{bmatrix}\]`,
                steps: [R`<b>Problem.</b> Two-state chain above, \(p_0(0) = 1\). \(P(X_0 = 0, X_1 = 0, X_2 = 1, X_3 = 1) = ?\)`, R`\(p_0(0) = 1\).`, R`Transitions: \(p_{00}p_{01}p_{11} = 0.9 \cdot 0.1 \cdot 0.5\).`, R`\(= 0.045\).`] }
            ],
            remember: [R`\(p_j(0) = P(X_0 = j)\); \(p_{ij} = P(X_{n+1} = j \mid X_n = i)\), homogeneous if the same \(\forall n\). ✍️`, R`Rows of the TPM sum to 1. ✍️`, R`\(P(X_0 = i_0, \dots, X_n = i_n) = p_{i_0}(0)\prod_k p_{i_ki_{k+1}}\). ✍️`],
            check: [
              Q(R`In the TPM, \(p_{ij}\) is…`, R`\(P(X_{n+1} = j \mid X_n = i)\)`, [R`\(P(X_{n+1} = i \mid X_n = j)\)`, R`\(P(X_n = i, X_{n+1} = j)\)`, R`\(P(X_n = j)\)`], R`Row \(i\) = from, column \(j\) = to.`),
              TF(R`Each column of a TPM sums to 1.`, false, R`Each <b>row</b> sums to 1.`),
              Q(R`\(P = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}\), \(X_0 = 1\). \(P(X_1 = 1, X_2 = 0) = ?\)`, "0.25", ["0.05", "0.45", "0.5"], R`\(p_{11}p_{10} = 0.5 \cdot 0.5\).`),
              TF(R`"Homogeneous" means the transition probabilities don't depend on \(n\).`, true, R`Same \(p_{ij}\) at every step.`),
              Q(R`What determines the whole distribution of a discrete-time Markov chain?`, "the initial PMF and the TPM", ["the TPM only", "the stationary PMF only", "the mean and variance"], R`Path probability formula.`)
            ] },

          { id: "nstep", title: "n-step transitions and state probabilities", goal: "P(n) = Pⁿ, Chapman–Kolmogorov, p(n) = p(0)Pⁿ.",
            pages: [
              { title: "Two steps: sum over the middle state", visuals: [{ fig: { type: "grids", op: "×", items: [gridP(PW, "P", { "0,0": "a", "0,1": "a" }), gridP(PW, "P", { "0,1": "b", "1,1": "b" })] },
      html: R`To fill entry (0, 1) of \(P^2\): take row 0 of the first \(P\) (orange) and column 1 of the second (blue), multiply matching entries and add: \(0.9 \times 0.1 + 0.1 \times 0.5 = 0.14\).` },
    { fig: { type: "grids", items: [gridP(PV.matpow(PW, 2), "P² (two steps)", { "0,1": "a" }), gridP(PV.matpow(PW, 3), "P³ (three steps)")] },
      html: R`Those two terms are the two routes: working → working → broken (0.9 · 0.1) and working → broken → broken (0.1 · 0.5).` }], words: R`<p>To get from \(i\) to \(j\) in two steps, the chain must pass through <i>some</i> middle state \(k\). Add up the probability of every route: that is matrix multiplication, so \(P(2) = P^2\). Chapman–Kolmogorov is the same idea for any split: to go \(l + m\) steps, go \(l\) steps to some intermediate state, then \(m\) more.</p>
    <p><b>What \(p_{ij}(n)\) is used for.</b> "If the machine is working today, what is the chance it is broken in 2 days?" That is \(p_{01}(2)\), the (0, 1) entry of \(P^2\). With the example matrix, \(p_{01}(2) = 0.9 \cdot 0.1 + 0.1 \cdot 0.5 = 0.14\): either it stays working then breaks, or breaks then stays broken.</p>
    <p><b>Chapman–Kolmogorov in words.</b> Going \(l + m\) steps = going \(l\) steps to some intermediate state, then \(m\) more, summed over all intermediate states. In matrix language, \(P(l + m) = P(l)P(m)\), and that is why \(n\) steps is just the \(n\)-th power of \(P\).</p>`, fig: { type: "html", html: PATHS, caption: "p_ij(2) = Σ_k p_ik p_kj: add up every two-step path through a middle state k." },
                html: h.def("n-step transition probabilities", R`\(p_{ij}(n) \equiv P(X_{k+n} = j \mid X_k = i)\), \(n &gt; 0\), \(i, j \ge 0\).`) +
                  R`<p>Two-step path: \(P(X_2 = j, X_1 = k \mid X_0 = i) = P(X_2 = j \mid X_1 = k)P(X_1 = k \mid X_0 = i) = p_{ik}p_{kj}\). To get the total probability of going from \(i\) to \(j\) in 2 steps, sum the probabilities of all possible paths, through all possible \(k\)'s: \(p_{ij}(2) = \sum_k p_{ik}p_{kj}\).</p>` +
                  h.thm("n-step TPM and Chapman–Kolmogorov", R`\(P(2) = P^2\), and in general \(P(n) = P^n\) (since \(P\) is time-invariant). Chapman–Kolmogorov: \[p_{ij}(l + m) = \sum_k p_{ik}(l)\,p_{kj}(m), \qquad P(l + m) = P(l)P(m) = P^lP^m.\]`) },
              { title: "State probabilities", visuals: [{ fig: { type: "plot", x: [0, 10], y: [0, 1.1], xl: "step n", yl: "P(Xₙ = 0)", fns: [{ f: function (n) { return two[Math.round(n)][0]; }, stem: true, color: "#7fa8ff", n: 10 }], caption: "Start working for sure: p(0) = [1, 0]. Each multiplication by P updates the odds: 1, 0.9, 0.86, 0.844, … → 5/6." },
      html: R`\(\mathbf p(n) = \mathbf p(0)P^n\) is a sequence of PMFs. Plotting one entry over \(n\) shows how the odds move step by step.` },
    { fig: { type: "grid", colLabels: ["n", "P(working)", "P(broken)"], rows: two.slice(0, 6).map(function (p, n) { return [n, p[0], p[1]]; }) },
      html: R`Each row is a PMF (adds to 1). Next row = this row times \(P\).` }], words: R`<p>\(\mathbf p(n)\) answers "where is the chain likely to be after \(n\) steps?". Each step multiplies the current PMF by \(P\), which spreads the probability of each state across the states it can move to. So the whole future of the PMF is \(\mathbf p(0)P^n\): you only need the starting odds and the matrix.</p>
    <p><b>Difference between \(p_{ij}(n)\) and \(p_j(n)\).</b> \(p_{ij}(n)\) is conditional: "given you <i>started</i> in \(i\)". \(p_j(n)\) is unconditional: "the probability of being in \(j\) at step \(n\)", averaging over the (possibly random) start using \(\mathbf p(0)\). They are linked by \(p_j(n) = \sum_i p_i(0)p_{ij}(n)\), which is the row-vector formula \(\mathbf p(n) = \mathbf p(0)P^n\).</p>`, fig: { type: "flow", steps: ["\\(\\mathbf p(0)\\)", "× P", "\\(\\mathbf p(1)\\)", "× P", "⋯", "\\(\\mathbf p(n) = \\mathbf p(0)P^n\\)"] },
                html: h.def("State PMF", R`\(p_j(n) = P(X_n = j)\); the row vector \(\mathbf p(n) = [p_0(n)\ p_1(n)\ \cdots]\) is the state PMF at step \(n\).`) +
                  R`<p>\(p_j(n) = \sum_i P(X_n = j, X_{n-1} = i) = \sum_i P(X_n = j \mid X_{n-1} = i)P(X_{n-1} = i) = \sum_i p_{ij}p_i(n - 1)\). In matrix form:</p>` +
                  h.thm("State PMF recursion", R`\(\mathbf p(n) = \mathbf p(n - 1)P\) (a discrete-time dynamical system; \(\mathbf p\) is a row vector), so \(\mathbf p(n) = \mathbf p(0)P^n\ \forall n\). The PMF at any time can be obtained from the initial PMF and the TPM.`),
                steps: [R`<b>Problem.</b> \(P = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}\), \(\mathbf p(0) = [1\ \ 0]\). Find \(P^2\) and \(\mathbf p(2)\).`, R`\(P^2 = \begin{bmatrix}0.9 \cdot 0.9 + 0.1 \cdot 0.5 & 0.9 \cdot 0.1 + 0.1 \cdot 0.5\\ 0.5 \cdot 0.9 + 0.5 \cdot 0.5 & 0.5 \cdot 0.1 + 0.5 \cdot 0.5\end{bmatrix} = \begin{bmatrix}0.86 & 0.14\\ 0.70 & 0.30\end{bmatrix}\).`, R`\(\mathbf p(2) = \mathbf p(0)P^2 = [0.86\ \ 0.14]\) (the first row).`, R`Check: rows of \(P^2\) still sum to 1.`] }
            ],
            remember: [R`\(p_{ij}(n) = P(X_{k+n} = j \mid X_k = i)\); \(P(n) = P^n\). ✍️`, R`Chapman–Kolmogorov: \(p_{ij}(l + m) = \sum_k p_{ik}(l)p_{kj}(m)\). ✍️`, R`\(\mathbf p(n) = \mathbf p(n-1)P = \mathbf p(0)P^n\) (row vector on the left). ✍️`],
            check: [
              Q(R`\(p_{ij}(2) = \)…`, R`\(\sum_k p_{ik}p_{kj}\)`, [R`\(p_{ij}^2\)`, R`\(\sum_k p_{ki}p_{jk}\)`, R`\(p_{ii}p_{jj}\)`], R`Sum over the middle state.`),
              Q(R`The Chapman–Kolmogorov equation in matrix form:`, R`\(P(l + m) = P(l)P(m)\)`, [R`\(P(l + m) = P(l) + P(m)\)`, R`\(P(lm) = P(l)P(m)\)`, R`\(P(l + m) = P(m)P(l)^T\)`], R`Equivalent to \(P^{l+m} = P^lP^m\).`),
              Q(R`\(\mathbf p(n) = \)…`, R`\(\mathbf p(0)P^n\)`, [R`\(P^n\mathbf p(0)\)`, R`\(\mathbf p(0) + nP\)`, R`\(\mathbf p(0)P\,n\)`], R`Row vector times matrix power.`),
              Q(R`\(P = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}\). \(p_{10}(2) = ?\)`, "0.70", ["0.50", "0.86", "0.30"], R`\(0.5 \cdot 0.9 + 0.5 \cdot 0.5\).`),
              TF(R`\(P(n) = P^n\) requires homogeneous (time-invariant) transition probabilities.`, true, R`"Since P is time-invariant."`)
            ] },

          { id: "stationary", title: "Stationary (steady-state) PMF", goal: "Solve π = πP with Σπ = 1.",
            pages: [
              { title: "What steady state means, and why it matters", visuals: [{ fig: { type: "grids", items: [gridP(PV.matpow(PW, 1), "P"), gridP(PV.matpow(PW, 2), "P²"), gridP(PV.matpow(PW, 5), "P⁵"), gridP(PV.matpow(PW, 20), "P²⁰")] },
      html: R`Powers of \(P\): by \(P^{20}\) both rows are \([0.833, 0.167] = [5/6, 1/6]\). Identical rows mean the starting state no longer matters. That common row is the steady state \(\boldsymbol\pi\).` }], fig: { type: "plot", x: [0, 10], y: [0, 1.2], xl: "n", yl: "P(Xₙ = 0)", fns: [{ f: function (n) { return 5 / 6 + (1 / 6) * Math.pow(0.4, Math.floor(n)); } }, { f: function (n) { return 5 / 6 - (5 / 6) * Math.pow(0.4, Math.floor(n)); }, dash: true }], hlines: [[5 / 6, ""]], caption: "Two-state chain (0.9/0.1, 0.5/0.5). Solid: start in state 0. Dashed: start in state 1. Either way P(Xₙ = 0) settles at π₀ = 5/6." },
                html: R`<p>Run a Markov chain and watch the state PMF \(\mathbf p(n)\). At the start it depends heavily on where you began. But for many chains, after enough steps the PMF stops changing: \(\mathbf p(n + 1) = \mathbf p(n)\). The chain keeps jumping between states forever; what settles down is the <b>probability</b> of finding it in each state. That settled PMF is the <b>steady-state</b> (or stationary) PMF \(\boldsymbol\pi\).</p>
                  <p>"Steady" does <b>not</b> mean the chain stops moving. It means it has reached statistical balance: in every step, the probability flowing into each state equals the probability flowing out, so the totals stay put. That balance is exactly the equation \(\boldsymbol\pi = \boldsymbol\pi P\): if the PMF is \(\boldsymbol\pi\) now, one more step leaves it at \(\boldsymbol\pi\).</p>
                  <p>Why it matters:</p><ul><li><b>The starting point is forgotten.</b> For a well-behaved (ergodic) chain, long-run predictions don't depend on the initial state at all.</li><li><b>It answers the long-run questions.</b> \(\pi_j\) is the long-term fraction of time the chain spends in state \(j\): the fraction of time a server is busy, a link is down, a web surfer is on page \(j\).</li><li><b>It makes the process stationary.</b> If you start the chain with PMF \(\boldsymbol\pi\), it has PMF \(\boldsymbol\pi\) at every step: the Markov chain is then a stationary random process in the sense of Lecture 10.</li></ul>`,
                words: R`<p>Steady state = the long-run balance of a random system. The chain never stops moving, but the odds of where you will find it stop changing, and they no longer depend on where it started.</p>` },
              { title: "π = πP", visuals: [{ fig: { type: "chain", states: ["working  π₀ = 5/6", "broken  π₁ = 1/6"], edges: [[0, 1, "flow = 5/6 × 0.1 = 1/12"], [1, 0, "flow = 1/6 × 0.5 = 1/12"]] },
      html: R`Balance you can see: in steady state the probability flowing working → broken each step (\(\pi_0 \times 0.1\)) equals the flow back (\(\pi_1 \times 0.5\)). Equal flows both ways = nothing changes = steady.` },
    { fig: { type: "bars", labels: ["working", "broken"], vals: [0.8333, 0.1667], caption: "The steady-state PMF π: 5/6 of the days working, 1/6 broken." },
      html: R`What \(\boldsymbol\pi\) means in practice: the long-run fraction of days in each state.` }], words: R`<p>To find the steady state, don't iterate forever: solve the balance equations \(\boldsymbol\pi = \boldsymbol\pi P\) (one equation per state, one of them redundant) together with \(\sum\pi_i = 1\). In the example, the chain leaves 0 with probability 0.1 and leaves 1 with probability 0.5, so it spends 5 times as long in state 0 as in state 1: \(\boldsymbol\pi = [5/6, 1/6]\).</p>
    <p><b>How to solve it on the exam.</b> Write one balance equation per state, \(\pi_j = \sum_i\pi_ip_{ij}\) (column \(j\) of \(P\) times \(\boldsymbol\pi\)). One of them is always redundant, so drop one and add \(\sum_i\pi_i = 1\). For two states it reduces to the "cut" equation \(\pi_0p_{01} = \pi_1p_{10}\) (flow 0→1 = flow 1→0), which is the quickest route.</p>`, fig: TWO,
                html: R`<p>In some cases the probabilities \(p_j(n)\) approach a fixed point as \(n \to \infty\).</p>` +
                  h.def("Stationary state PMF (SSP)", R`The PMF \(\boldsymbol\pi = [\pi_1\ \pi_2\ \cdots]\) with \[\pi_j = \sum_i p_{ij}\pi_i\ \ \forall j \quad\Leftrightarrow\quad \boldsymbol\pi = \boldsymbol\pi P, \qquad \sum_i\pi_i = 1.\]`) +
                  h.why(R`If \(\mathbf p(n) \to \boldsymbol\pi\), take limits in \(\mathbf p(n) = \mathbf p(n - 1)P\): \(\boldsymbol\pi = \boldsymbol\pi P\). Flow reading: the long-term fraction of time in \(j\) = sum over \(i\) of (fraction of time in \(i\)) × \(P(i \to j)\).`),
                steps: [R`<b>Problem.</b> \(P = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}\). Find \(\boldsymbol\pi\).`, R`\(\pi_0 = 0.9\pi_0 + 0.5\pi_1 \Rightarrow 0.1\pi_0 = 0.5\pi_1 \Rightarrow \pi_0 = 5\pi_1\).`, R`\(\pi_0 + \pi_1 = 1 \Rightarrow 6\pi_1 = 1\).`, R`\(\boldsymbol\pi = [5/6\ \ 1/6]\). (General two-state with \(p_{01} = a\), \(p_{10} = b\): \(\boldsymbol\pi = [\frac{b}{a+b}\ \ \frac{a}{a+b}]\).)`] }
            ],
            remember: [R`Stationary PMF: \(\boldsymbol\pi = \boldsymbol\pi P\), \(\sum_i\pi_i = 1\). ✍️`, R`Component form: \(\pi_j = \sum_i\pi_ip_{ij}\).`, R`Two-state (\(p_{01} = a\), \(p_{10} = b\)): \(\pi = [b/(a+b),\ a/(a+b)]\).`],
            check: [
              Q(R`The stationary PMF satisfies…`, R`\(\boldsymbol\pi = \boldsymbol\pi P\) and \(\sum\pi_i = 1\)`, [R`\(\boldsymbol\pi = P\boldsymbol\pi\)`, R`\(\boldsymbol\pi P = \mathbf 0\)`, R`\(\boldsymbol\pi = P^T\) row 1`], R`Row vector on the left.`),
              Q(R`Two-state chain, \(p_{01} = 0.2\), \(p_{10} = 0.3\). \(\pi_0 = ?\)`, "0.6", ["0.4", "0.2", "0.5"], R`\(b/(a + b) = 0.3/0.5\).`),
              TF(R`\(\boldsymbol\pi = \boldsymbol\pi P\) alone (without \(\sum\pi_i = 1\)) determines \(\boldsymbol\pi\) uniquely.`, false, R`Any multiple also works; normalization fixes it.`),
              Q(R`\(P = \begin{bmatrix}0 & 1\\ 1 & 0\end{bmatrix}\). The stationary PMF is…`, R`\([1/2\ \ 1/2]\)`, [R`\([1\ \ 0]\)`, R`\([0\ \ 1]\)`, R`it doesn't exist`], R`\(\pi_0 = \pi_1\). (But \(\mathbf p(n)\) oscillates: the chain is periodic.)`),
              TF(R`Once a Markov chain reaches steady state, it stops changing state.`, false, R`It keeps jumping; only the probabilities of being in each state stop changing.`)
            ] }
        ],
        cards: [
          [R`Markov property (discrete-valued)`, R`\(P(X(t_{k+1}) = x_{k+1} \mid X(t_k) = x_k, \dots, X(t_1) = x_1) = P(X(t_{k+1}) = x_{k+1} \mid X(t_k) = x_k)\), \(t_1 &lt; \cdots &lt; t_{k+1}\).`],
          [R`Markov property (continuous-valued)`, R`\(P(a &lt; X(t_{k+1}) \le b \mid X(t_k), \dots, X(t_1)) = P(a &lt; X(t_{k+1}) \le b \mid X(t_k) = x_k)\).`],
          [R`Define a Markov chain`, R`An integer-valued Markov process (discrete-time or continuous-time).`],
          [R`Four examples of Markov chains`, R`Sum process, counting process, random walk, Poisson process.`],
          [R`Joint probability of a Markov process`, R`\(P(X(t_1) = x_1)\prod_i P(X(t_{i+1}) = x_{i+1} \mid X(t_i) = x_i)\)`],
          [R`Initial PMF`, R`\(p_j(0) = P(X_0 = j)\)`],
          [R`Transition probability \(p_{ij}\); homogeneous`, R`\(P(X_{n+1} = j \mid X_n = i)\); homogeneous if the same for all \(n\).`],
          [R`Row sums of a TPM`, R`\(\sum_j p_{ij} = 1\)`],
          [R`Probability of a path \(i_0, \dots, i_n\)`, R`\(p_{i_0}(0)\prod_{k=0}^{n-1}p_{i_ki_{k+1}}\)`],
          [R`n-step transition probability`, R`\(p_{ij}(n) = P(X_{k+n} = j \mid X_k = i)\); \(P(n) = P^n\).`],
          [R`Chapman–Kolmogorov equation`, R`\(p_{ij}(l + m) = \sum_k p_{ik}(l)p_{kj}(m)\); \(P(l + m) = P(l)P(m)\).`],
          [R`State PMF recursion`, R`\(\mathbf p(n) = \mathbf p(n - 1)P\) ⇒ \(\mathbf p(n) = \mathbf p(0)P^n\).`],
          [R`Stationary state PMF`, R`\(\boldsymbol\pi = \boldsymbol\pi P\), \(\sum_i\pi_i = 1\).`],
          [R`Stationary PMF of a two-state chain (\(p_{01} = a\), \(p_{10} = b\))`, R`\([b/(a+b),\ a/(a+b)]\)`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "classes", title: "Classifying states", goal: "Accessible, communicate, classes, irreducible.",
            pages: [
              { title: "Communicating classes", visuals: [{ fig: { type: "multi", row: true, figs: [{ type: "chain", states: ["1", "2", "3", "4", "5"], layout: "circle", edges: [[0, 2, ""], [2, 1, ""], [1, 0, ""], [2, 2, ""], [1, 3, ""], [3, 4, ""], [4, 3, ""], [4, 4, ""]], hi: [0, 1, 2], caption: "Class {1, 2, 3}: can leave (2 → 4), never come back." }, { type: "chain", states: ["1", "2", "3", "4", "5"], layout: "circle", edges: [[0, 2, ""], [2, 1, ""], [1, 0, ""], [2, 2, ""], [1, 3, ""], [3, 4, ""], [4, 3, ""], [4, 4, ""]], hi: [3, 4], caption: "Class {4, 5}: a trap, once in you stay." }] },
      html: R`Two classes, two colors. Inside a class you can get from any state to any other by following arrows.` }], words: R`<p>Before asking about the long run we need the "map" of the chain: which states can reach which. States that can reach each other form a <b>class</b>, a group the chain can move around inside freely. Some classes can be left but never re-entered (the chain eventually leaves them for good); others are traps the chain never leaves.</p>
    <p><b>Irreducible</b> means everything is one class: from any state you can eventually get to any other. That is the first condition for a chain to have a single, start-independent long run.</p>
    <p><b>How to find the classes.</b> Look at the arrows only (ignore the numbers). Two states are in the same class if you can walk from each to the other following arrows. In the figure, 1 → 3 → 2 → 1 is a loop, so {1, 2, 3} communicate; 4 ↔ 5 is another loop. The arrow 2 → 4 goes one way only, so the two groups are different classes.</p>
    <p><b>Why classes matter.</b> Every long-run property (recurrent/transient, period, steady state) is the same for all states in a class, so you analyze classes, not individual states.</p>`, fig: { type: "chain", states: ["1", "2", "3", "4", "5"], layout: "circle", edges: [[0, 2, ""], [2, 1, ""], [1, 0, ""], [2, 2, ""], [1, 3, ""], [3, 4, ""], [4, 3, ""], [4, 4, ""]], hi: [3, 4] },
                html: R`<ul><li>State \(j\) is <b>accessible</b> from state \(i\) if \(p_{ij}(n) &gt; 0\) for some \(n \ge 0\).</li><li>States \(i\) and \(j\) <b>communicate</b>, \(i \leftrightarrow j\), if \(i\) is accessible from \(j\) and \(j\) from \(i\).</li><li>\(i \leftrightarrow i\); and \(i \leftrightarrow j\), \(j \leftrightarrow k\) ⇒ \(i \leftrightarrow k\).</li></ul>` +
                  h.def("Class; irreducible", R`States \(i\) and \(j\) belong to the same <b>class</b> if \(i \leftrightarrow j\). The set of states \(S = \bigcup_k\text{Class}_k\), with \(\text{Class}_k \cap \text{Class}_l = \emptyset\) for \(k \ne l\). If a Markov chain has only one class, it is called <b>irreducible</b>.`) +
                  R`<p>In the figure: {1, 2, 3} is one class (it can leave to 4 but never return: transient); {4, 5} is another (once there, it stays: recurrent). The binomial counting chain has every state in its own class: not irreducible.</p>` }
            ],
            remember: [R`Accessible: \(p_{ij}(n) &gt; 0\) for some \(n \ge 0\). ✍️`, R`Communicate \(i \leftrightarrow j\): each accessible from the other; reflexive, symmetric, transitive. ✍️`, R`Classes partition the states; one class ⇒ irreducible. ✍️`],
            check: [
              Q(R`States \(i\) and \(j\) communicate if…`, R`each is accessible from the other`, [R`\(p_{ij} &gt; 0\)`, R`\(j\) is accessible from \(i\)`, R`they have the same stationary probability`], R`Both directions.`),
              Q(R`A Markov chain is irreducible if…`, "it has only one class", ["all states are recurrent", "it has a stationary PMF", "every p_ij > 0"], R`Every state communicates with every other.`),
              TF(R`Two different communicating classes can share a state.`, false, R`Classes are disjoint.`),
              TF(R`If \(i \leftrightarrow j\) and \(j \leftrightarrow k\) then \(i \leftrightarrow k\).`, true, R`Communication is transitive.`),
              Q(R`In the binomial counting chain (move up with prob. p or stay), how many states does each class have?`, "1", ["2", "all of them", "0"], R`You can never go back down.`)
            ] },

          { id: "recurrence", title: "Recurrence and transience", goal: "f_i = 1 vs < 1; test with Σ p_ii(n).",
            pages: [
              { title: "Definitions", visuals: [{ fig: { type: "multi", figs: [
        { type: "plot", x: [0, 40], y: [0, 1.2], xl: "n", yl: "in state 0?", h: 190, fns: [{ f: function (n) { return mpath.states[Math.round(n)] === 0 ? 1 : 0; }, stem: true, noline: true, n: 40 }], caption: "Recurrent: the machine chain keeps returning to 0 forever." },
        { type: "plot", x: [0, 20], y: [0, 1.2], xl: "n", yl: "in state 1?", h: 190, fns: [{ f: function (n) { return absA.states[Math.round(n)] === 0 ? 1 : 0; }, stem: true, noline: true, n: 20, color: "#ff7d78" }], caption: "Transient: a few visits, then never again." }] },
      html: R`Each spike is a visit. Recurrent: spikes forever (infinitely many returns). Transient: the spikes stop.` }], words: R`<p><b>Recurrent</b>: started in \(i\), the chain is certain to come back to \(i\), and therefore comes back again and again, infinitely often. <b>Transient</b>: there is a positive chance of never returning, so after some finite number of visits the chain leaves \(i\) forever. In the long run, transient states get probability 0.</p>
    <p>The test turns this into arithmetic: \(\sum_n p_{ii}(n)\) is the expected number of returns. Infinite expected returns means recurrent.</p>
    <p><b>The quantity \(f_i\)</b> is "probability of ever coming back to \(i\)". If it is 1, each return sets up another sure return, so returns go on forever. If it is less than 1, each visit has a fixed chance of being the last one, so the number of visits is geometric and finite.</p>
    <p><b>Example.</b> In the 5-state figure on the classes page, states 1, 2, 3 are transient: from 2 there is a path to 4 with no way back, so eventually the chain falls into {4, 5} and never returns. States 4, 5 are recurrent.</p>`, fig: { type: "vs", items: [["Recurrent", R`\(f_i = 1\)<br>infinitely many returns<br>\(\sum_n p_{ii}(n) = \infty\)`], ["Transient", R`\(f_i &lt; 1\)<br>finitely many returns<br>\(\sum_n p_{ii}(n) &lt; \infty\)`]] },
                html: h.def("Recurrent and transient states", R`Let \(f_i \equiv P(X_n \text{ ever returns to } i \mid X_0 = i)\). If \(f_i = 1\), \(i\) is <b>recurrent</b>; if \(f_i &lt; 1\), \(i\) is <b>transient</b>.`) +
                  R`<p>If \(i\) is recurrent and \(X_0 = i\) ⇒ infinite number of returns to \(i\). If transient ⇒ finite number of returns.</p>` +
                  h.thm("Test", R`\(i\) is recurrent iff \(\sum_{n=1}^\infty p_{ii}(n) = \infty\); transient iff \(\sum_{n=1}^\infty p_{ii}(n) &lt; \infty\).`) +
                  h.why(R`Let \(I_i(X_k) = 1\) if \(X_k = i\), else 0. \[E(\text{number of returns to } i \mid X_0 = i) = E\Big(\sum_{n=1}^\infty I_i(X_n) \,\Big|\, X_0 = i\Big) = \sum_{n=1}^\infty P(X_n = i \mid X_0 = i) = \sum_{n=1}^\infty p_{ii}(n),\] since for a binary RV \(z\), \(E(z) = P(z = 1)\). Recurrent ⇔ infinitely many returns ⇔ this sum is infinite.`) },
              { title: "Class properties", visuals: [{ fig: { type: "plot", x: [0, 12], y: [0, 1.05], xl: "n", yl: "pᵢᵢ(n)", fns: [{ f: function (n) { return PV.matpow(PW, Math.round(n))[0][0]; }, stem: true, noline: true, n: 12, color: "#7fa8ff" }, { f: function (n) { return Math.pow(0.4, Math.round(n)); }, stem: true, noline: true, n: 12, color: "#ff7d78" }], caption: "Blue: recurrent state, pᵢᵢ(n) → 5/6, so Σ pᵢᵢ(n) = ∞. Red: transient state, pᵢᵢ(n) = 0.4ⁿ shrinks fast, so the sum is finite." },
      html: R`The test \(\sum_n p_{ii}(n)\) in a picture: add up the heights of the stems. Stems that stay up add to infinity (recurrent); stems that die off add to a finite number (transient).` }], words: R`<p>Recurrence is shared by a whole class: if one state of a class keeps coming back, so do all of them, because they can reach each other. In a chain with finitely many states the chain must spend its infinite time <i>somewhere</i>, so at least one state is visited infinitely often; hence a finite irreducible chain is entirely recurrent.</p>
    <p><b>Exam shortcut.</b> Finite chain? Find the classes. A class you can leave (an arrow goes out and never comes back) is transient. A class you cannot leave is recurrent. Infinite chains (like a random walk on all integers) are where null recurrence and transience of whole irreducible chains can happen.</p>`, fig: { type: "chain", states: ["1", "2", "3", "4", "5"], edges: [[0, 0, ""], [0, 1, ""], [1, 2, ""], [2, 3, ""], [3, 3, ""], [3, 4, ""], [1, 4, "", -0.4], [4, 0, "", 0.5], [4, 4, ""]] },
                html: h.thm("Recurrence is a class property", R`If \(i\) is recurrent and \(i \in \text{Class}_k\), then all \(j \in \text{Class}_k\) are recurrent. If \(i\) is transient, all \(j\) in its class are transient. ⇒ The states of an irreducible Markov chain are either all transient or all recurrent.`) +
                  h.thm("Finite chains", R`If the number of states is finite, not all states can be transient. ⇒ All states in a finite-state irreducible Markov chain are recurrent.`) +
                  R`<p>The figure is an irreducible chain (every state reaches every other), with 5 states: all recurrent.</p>` }
            ],
            remember: [R`\(f_i = P(\text{ever return to } i \mid X_0 = i)\): recurrent if 1, transient if \(&lt; 1\). ✍️`, R`Recurrent ⇔ \(\sum_n p_{ii}(n) = \infty\) (= expected number of returns). ✍️`, R`Recurrence/transience is a class property. ✍️`, R`Finite irreducible ⇒ all states recurrent. ✍️`],
            check: [
              Q(R`State \(i\) is transient iff…`, R`\(\sum_n p_{ii}(n) &lt; \infty\)`, [R`\(\sum_n p_{ii}(n) = \infty\)`, R`\(p_{ii} = 0\)`, R`\(\pi_i = 0\)`], R`Finitely many expected returns.`),
              TF(R`A finite-state irreducible Markov chain can have all its states transient.`, false, R`Finite ⇒ not all transient; irreducible ⇒ all recurrent.`),
              TF(R`If one state of a class is recurrent, every state of that class is recurrent.`, true, R`Class property.`),
              Q(R`\(\sum_{n=1}^\infty p_{ii}(n)\) equals…`, R`the expected number of returns to \(i\) starting from \(i\)`, [R`the probability of ever returning`, R`the mean return time`, R`\(\pi_i\)`], R`Sum of indicator expectations.`),
              Q(R`If \(i\) is recurrent and \(X_0 = i\), the number of returns to \(i\) is…`, "infinite (with probability 1)", ["exactly one", "finite", "geometric"], R`Each return restarts the process.`)
            ] },

          { id: "period", title: "Periodicity", goal: "Period = gcd of possible return times; aperiodic = period 1.",
            pages: [
              { title: "Period of a state", visuals: [{ fig: { type: "multi", figs: [
        { type: "plot", x: [0, 12], y: [0, 1.1], xl: "n", yl: "p₁₁(n)", h: 190, fns: [{ f: function (n) { return cyc[Math.round(n)][0]; }, stem: true, noline: true, n: 12, color: "#ff7d78" }], caption: "Period 3: returns only at n = 3, 6, 9, … The odds jump 1, 0, 0, 1, … forever." },
        { type: "plot", x: [0, 12], y: [0, 1.1], xl: "n", yl: "p₁₁(n)", h: 190, fns: [{ f: function (n) { return acyc[Math.round(n)][0]; }, stem: true, noline: true, n: 12, color: "#4cd6a0" }], caption: "Aperiodic (added the 2 → 1 arrow): the odds settle to a limit." }] },
      html: R`Why periodicity matters: a periodic chain's probabilities keep oscillating and never converge. Breaking the rhythm lets them settle.` }], words: R`<p>A periodic chain moves in a rigid rhythm: in the 3-cycle, the chain is in state 1 only at steps 0, 3, 6, ..., so \(P(X_n = 1)\) keeps cycling 1, 0, 0, 1, 0, 0, ... and never settles. Periodicity is the reason a PMF can fail to converge even in a nice irreducible chain. <b>Aperiodic</b> (period 1) breaks the rhythm; a single self-loop is enough.</p>
    <p><b>How to find a period.</b> List the step counts at which you can return to the state, then take their greatest common divisor. Returns possible in 2 and 3 steps → gcd 1 → aperiodic. Returns only in 2, 4, 6, … → period 2. A self-loop gives a return in 1 step, so gcd = 1 immediately.</p>
    <p><b>Why it matters for steady state.</b> With period \(d &gt; 1\), \(p_{ii}(n)\) is zero for most \(n\) and positive for others, so \(p_{ij}(n)\) cannot converge to one number. A steady state \(\boldsymbol\pi\) may still solve \(\boldsymbol\pi = \boldsymbol\pi P\) (and still gives fractions of time), but the chain does not <i>converge</i> to it.</p>`, fig: { type: "multi", figs: [{ type: "chain", states: ["1", "2", "3"], layout: "circle", edges: [[0, 1, "1"], [1, 2, "1"], [2, 0, "1"]] }, { type: "chain", states: ["1", "2", "3"], layout: "circle", edges: [[0, 1, "1"], [1, 2, "0.7"], [1, 0, "0.3"], [2, 0, "1"]] }] },
                html: h.def("Period", R`If for state \(i\), \(p_{ii}(n) = 0\) except when \(n\) is a multiple of \(d\), where \(d\) is the largest such integer, \(i\) has <b>period</b> \(d\). Period is also a class property. An irreducible Markov chain is <b>aperiodic</b> if all of its states have period 1.`) +
                  R`<p>Top: 1→2→3→1 with probability 1: returns only at 3, 6, 9, …: <b>periodic</b> (period 3). Bottom: from 2 go back to 1 with 0.3: returns to 1 in 2 steps (1→2→1) or 3 steps (1→2→3→1); gcd(2, 3) = 1: <b>aperiodic</b>.</p>`,
                steps: [R`<b>Problem.</b> 0→1 (1); 1→0 (1/2), 1→2 (1/2); 2→3 (1); 3→0 (1). Period?`, R`Returns to 0: 0→1→0 (2 steps), 0→1→2→3→0 (4 steps), and combinations: {2, 4, 6, 8, …}.`, R`Returns to 2: 2→3→0→1→2 (4 steps), plus extra 0→1→0 loops (2 each): {4, 6, 8, …}.`, R`gcd = 2 for every state: period 2.`] }
            ],
            remember: [R`Period \(d\): largest integer such that \(p_{ii}(n) = 0\) unless \(d \mid n\) (gcd of return times). ✍️`, R`Period is a class property.`, R`Aperiodic: all states have period 1. ✍️`, R`A self-loop (\(p_{ii} &gt; 0\)) makes a state aperiodic.`],
            check: [
              Q(R`Possible return times to \(i\): {4, 6, 8, 10, …}. Period?`, "2", ["4", "1", "6"], R`gcd = 2.`),
              Q(R`Possible return times {2, 3, 4, 5, …}. Period?`, "1", ["2", "3", "undefined"], R`gcd(2, 3) = 1: aperiodic.`),
              TF(R`If \(p_{ii} &gt; 0\), state \(i\) is aperiodic.`, true, R`A return in 1 step makes the gcd 1.`),
              TF(R`Different states in the same class can have different periods.`, false, R`Period is a class property.`),
              Q(R`1→2→3→1 deterministically. Period of each state?`, "3", ["1", "2", "∞"], R`Returns only at multiples of 3.`)
            ] },

          { id: "limiting", title: "Limiting probabilities and ergodic chains", goal: "π_i = 1/E(T_i); positive vs null recurrent; the theorems.",
            pages: [
              { title: "Fraction of time in a state", visuals: [{ fig: { type: "plot", x: [0, 300], y: [0, 1.05], xl: "steps n", yl: "fraction of time in state 0", fns: [{ f: runFrac(longRun.states, 0), n: 600 }], hlines: [[5 / 6, "π₀ = 5/6"]], caption: "One long run of the machine chain (started broken). The running fraction of time spent working settles on π₀ = 5/6." },
      html: R`This is the meaning of \(\pi_0\) you can watch: count how often the chain is in state 0 along one run; the fraction converges to \(\pi_0 = 1/E(T_0)\).` }], words: R`<p>This is the meaning of \(\pi_i\) to remember: if the chain takes on average \(E(T_i)\) steps to come back to \(i\), then it is in \(i\) once every \(E(T_i)\) steps, so <b>\(\pi_i = 1/E(T_i)\) is the long-run fraction of time spent in \(i\)</b>.</p>
    <p><b>Positive recurrent</b>: returns are certain <i>and</i> come back in finite average time, so \(\pi_i &gt; 0\). <b>Null recurrent</b>: returns are certain but take infinitely long on average, so the fraction of time in \(i\) is 0 (the symmetric random walk always comes home, eventually, but spends a vanishing fraction of time at any one spot).</p>
    <p><b>The symbols.</b> \(T_i\) = return time: how many steps from leaving \(i\) until the next visit to \(i\). \(E(T_i)\) = its average, the "mean recurrence time". Example: if a machine on average comes back to "working" every 1.2 days, it is working \(1/1.2 = 5/6\) of the time, matching \(\pi_0 = 5/6\) for the example chain.</p>`, fig: { type: "flow", steps: ["returns to i at gaps T_i(1), T_i(2), …", "fraction of time in i = k / Σ T_i(q)", "LLN: → 1/E(T_i)", "= π_i"] },
                html: R`<p>Let \(X_0 = i\), \(i\) recurrent; \(T_i(q)\) = interval between the \((q - 1)\)th and \(q\)th returns to \(i\). Fraction of time spent in \(i\) after \(k\) returns \(= k/\sum_{q=1}^kT_i(q)\) (total time in the denominator). As \(k \to \infty\), by the law of large numbers, \[\text{fraction of time in } i \to \frac{1}{E(T_i)} \equiv \pi_i,\] the long-term fraction of time spent in state \(i\).</p>` +
                  h.def("Positive recurrent, null recurrent, ergodic", R`\(i\) is <b>positive recurrent</b> if \(E(T_i) &lt; \infty\), \(\pi_i &gt; 0\). <b>Null recurrent</b> if \(E(T_i) = \infty\), \(\pi_i = 0\) (e.g. all states in a random walk with \(p = 0.5\)). \(i\) is <b>ergodic</b> if it is positive recurrent and aperiodic. <b>Ergodic Markov chain</b>: irreducible, aperiodic, positive recurrent.`) },
              { title: "The limit theorems", visuals: [{ fig: { type: "grids", items: [gridP(P3, "P"), gridP(PV.matpow(P3, 4), "P⁴"), gridP(PV.matpow(P3, 16), "P¹⁶")] },
      html: R`A 3-state ergodic chain. The rows of \(P^n\) start very different (row 0 can't even reach state 2 in one step) and end identical, all equal to \(\boldsymbol\pi = [0.25, 0.5, 0.25]\). That is "\(p_{ij}(n) \to \pi_j\) for every \(i\)".` },
    { fig: { type: "plot", x: [0, 10], y: [0, 1.05], xl: "n", yl: "P(Xₙ = working)", fns: [{ f: function (n) { return two[Math.round(n)][0]; }, stem: true, noline: true, n: 10, color: "#7fa8ff" }, { f: function (n) { return twoB[Math.round(n)][0]; }, stem: true, noline: true, n: 10, color: "#ffa76b" }], hlines: [[5 / 6, "5/6"]], caption: "Blue: start working. Orange: start broken. Both converge to 5/6." },
      html: R`Different starts, same limit: the chain forgets where it started.` }], words: R`<p>This is the main theorem of the lecture. An <b>ergodic</b> chain (irreducible: one class; aperiodic: no rigid rhythm; positive recurrent: returns come back in finite average time) has a steady state, it is unique, and the chain converges to it <b>from any starting state</b>. Three statements become the same number \(\pi_j\):</p>
    <ol><li>the probability of being in \(j\) after many steps, whatever the start;</li><li>the solution of the balance equations \(\boldsymbol\pi = \boldsymbol\pi P\);</li><li>the long-run fraction of time the chain spends in \(j\).</li></ol>
    <p>That last point is why it is called ergodic, just like in Lecture 12: the time average along one long run equals the ensemble probability. Remove any condition and it can fail: reducible ⇒ the answer depends on the start; periodic ⇒ the PMF oscillates; null recurrent ⇒ every probability drains to 0.</p>
    <p><b>"\(P^n\) has identical rows".</b> Row \(i\) of \(P^n\) is the PMF after \(n\) steps starting from \(i\). If every row becomes \(\boldsymbol\pi\), the starting row no longer matters: the chain has forgotten where it began. For the example, \(P^n \to \begin{bmatrix}5/6 & 1/6\\ 5/6 & 1/6\end{bmatrix}\).</p>
    <p><b>Exam checklist</b> for "does it have a unique limiting distribution?": is it irreducible (one class)? aperiodic (gcd 1)? positive recurrent (for a finite irreducible chain this is automatic)? If yes to all, solve \(\boldsymbol\pi = \boldsymbol\pi P\), \(\sum\pi = 1\), and that is the limit for every start.</p>`, fig: { type: "vs", items: [["Irreducible, aperiodic, positive recurrent", R`\(\lim_{n\to\infty}p_{ij}(n) = \pi_j\ \forall i, j\)<br>unique solution of π = πP, Σπ = 1`], ["Irreducible, aperiodic, null recurrent", R`\(\lim_{n\to\infty}p_{ij}(n) = 0\ \forall i, j\)<br>no steady-state PMF`]] },
                html: R`<p>The \(\pi_j\) satisfy the rule for the stationary state PMF: \(\pi_j = \sum_i\pi_ip_{ij}\ \forall j\), \(\sum_j\pi_j = 1\) (A). Because: long-term fraction of time in which \(j\) follows \(i\) = (fraction of time in \(i\)) × \(P(i \to j) = \pi_ip_{ij}\); and the fraction of time in \(j\) = \(\sum_i\)(fraction of time in which \(j\) follows \(i\)) = \(\sum_i\pi_ip_{ij}\).</p>` +
                  h.thm("Ergodic chains", R`For an irreducible, aperiodic and positive recurrent Markov chain, \[\lim_{n\to\infty}p_{ij}(n) = \pi_j\quad\forall i, j,\] where \(\pi_j\) is the unique non-negative solution of (A).`) +
                  R`<p>What this means: the \(n\)-step transition probabilities approach constants independent of \(n\), equal to the steady-state PMF; the probability of being in state \(j\) after \(n\) steps becomes independent of the current state ⇒ the \(n\)-step TPM comes to have identical rows, each equal to \(\boldsymbol\pi\). Steady state prob of \(j\) = long-term fraction of time in \(j\) → ergodicity. The steady state may not exist in all cases, but it always does when the chain is irreducible, aperiodic and positive recurrent.</p>` +
                  h.thm("Null recurrent chains", R`For an irreducible, aperiodic and null recurrent Markov chain, \(\lim_{n\to\infty}p_{ij}(n) = 0\ \forall i, j\), and no steady-state PMF emerges. Still \(\sum_jp_{ij}(n) = 1\ \forall i\) (e.g. in a random walk the probability of any one state in \(n\) steps → 0, but the sum over all states is 1).`) },
              { title: "Chains with multiple classes", visuals: [{ fig: { type: "plot", x: [0, 20], y: [-0.3, 3.4], xl: "n", yl: "state", yticks: [[0, "1"], [1, "2"], [2, "3"], [3, "4"]], fns: [{ f: absA.f, n: 400, color: "#ff7d78" }, { f: absB.f, n: 400, color: "#7fa8ff" }], caption: "Two runs from the same start. Red got trapped in one class, blue in the other: different long runs." },
      html: R`With two traps, the long-run behavior depends on luck early on, so there is no single steady state.` }], words: R`<p>With several trap classes, the long run depends on which trap the chain falls into first, which is random and depends on the start. Each trap has its own steady state, but the chain as a whole has no single one.</p>
    <p><b>Example.</b> In the figure, from state 1 the chain may get absorbed at 2 (a trap) or fall into the {3, 4} loop. Start at 2 and the long run is "always at 2"; fall into {3, 4} and it is "half the time at each". Two different long runs, so no single steady state.</p>`, fig: { type: "chain", states: ["1", "2", "3", "4"], edges: [[0, 0, ""], [0, 1, ""], [0, 2, "", -0.4], [1, 1, ""], [2, 3, ""], [3, 2, ""]], hi: [1, 2, 3] },
                html: R`<p>If a Markov chain is not irreducible but has some positive recurrent classes, each of these classes can be seen as its own ergodic Markov chain with its own steady-state PMF. The main chain will eventually enter one of these classes and remain in it, its distribution converging to the steady-state PMF of that class. However, the process as a whole does not have a unique steady-state PMF, and long-term probabilities are path-dependent.</p>` }
            ],
            remember: [R`\(\pi_i = 1/E(T_i)\): long-term fraction of time in \(i\). ✍️`, R`Positive recurrent: \(E(T_i) &lt; \infty\), \(\pi_i &gt; 0\). Null recurrent: \(E(T_i) = \infty\), \(\pi_i = 0\). ✍️`, R`Ergodic chain: irreducible, aperiodic, positive recurrent. ✍️`, R`Ergodic ⇒ \(\lim p_{ij}(n) = \pi_j\ \forall i\), unique solution of \(\pi = \pi P\), \(\sum\pi = 1\); \(P^n\) → identical rows \(\boldsymbol\pi\). ✍️`, R`Irreducible aperiodic null recurrent ⇒ \(p_{ij}(n) \to 0\), no steady state.`, R`Multiple recurrent classes: no unique steady state; path-dependent.`],
            check: [
              Q(R`Mean return time to state 2 is 4 steps (ergodic chain). \(\pi_2 = ?\)`, "1/4", ["4", "1/2", "can't tell"], R`\(\pi_i = 1/E(T_i)\).`),
              Q(R`An ergodic Markov chain is…`, "irreducible, aperiodic and positive recurrent", ["irreducible and recurrent", "aperiodic and finite", "positive recurrent only"], R`All three.`),
              TF(R`For an ergodic chain, every row of \(P^n\) tends to \(\boldsymbol\pi\).`, true, R`\(\lim p_{ij}(n) = \pi_j\) for all \(i\).`),
              Q(R`The symmetric random walk (\(p = 0.5\)) on the integers is…`, "null recurrent", ["positive recurrent", "transient", "periodic with period 1"], R`Returns surely, but \(E(T_i) = \infty\). (It has period 2, too.)`),
              TF(R`For an irreducible, aperiodic, null recurrent chain, \(\lim_{n\to\infty}p_{ij}(n) = 0\) for all \(i, j\).`, true, R`No steady-state PMF.`),
              TF(R`A chain with two separate closed recurrent classes has a unique stationary PMF.`, false, R`Long-term behavior depends on which class it enters.`),
              Q(R`For an ergodic Markov chain, \(\pi_j\) is NOT…`, "dependent on the initial state", ["the long-run fraction of time in \\(j\\)", "the limit of \\(p_{ij}(n)\\)", "a solution of \\(\\boldsymbol\\pi = \\boldsymbol\\pi P\\)"], R`The whole point: the start is forgotten.`)
            ] }
        ],
        cards: [
          [R`State \(j\) accessible from \(i\)`, R`\(p_{ij}(n) &gt; 0\) for some \(n \ge 0\).`],
          [R`States \(i, j\) communicate`, R`\(i\) accessible from \(j\) and \(j\) from \(i\); \(i \leftrightarrow j\).`],
          [R`Define a class; irreducible chain`, R`Class: states that communicate. Irreducible: only one class.`],
          [R`Define recurrent / transient (via \(f_i\))`, R`\(f_i = P(\text{ever return to } i \mid X_0 = i)\); recurrent if \(f_i = 1\), transient if \(f_i &lt; 1\).`],
          [R`Recurrence test with \(p_{ii}(n)\)`, R`Recurrent iff \(\sum_{n \ge 1}p_{ii}(n) = \infty\); transient iff \(&lt; \infty\).`],
          [R`Why \(\sum_n p_{ii}(n)\) tests recurrence`, R`It equals the expected number of returns to \(i\): \(E\sum_nI_i(X_n) = \sum_nP(X_n = i \mid X_0 = i)\).`],
          [R`Class properties of Markov chain states`, R`Recurrence, transience and period.`],
          [R`Finite-state irreducible chain: recurrent or transient?`, R`All states recurrent (finite chains can't have all states transient).`],
          [R`Define the period of a state`, R`Largest \(d\) such that \(p_{ii}(n) = 0\) unless \(n\) is a multiple of \(d\).`],
          [R`Aperiodic chain`, R`Irreducible with all states of period 1.`],
          [R`\(\pi_i\) and the mean return time`, R`\(\pi_i = 1/E(T_i)\) = long-term fraction of time in \(i\).`],
          [R`Positive vs null recurrent`, R`Positive: \(E(T_i) &lt; \infty\), \(\pi_i &gt; 0\). Null: \(E(T_i) = \infty\), \(\pi_i = 0\).`],
          [R`Ergodic state; ergodic Markov chain`, R`State: positive recurrent and aperiodic. Chain: irreducible, aperiodic, positive recurrent.`],
          [R`Limit theorem for ergodic chains`, R`\(\lim_{n\to\infty}p_{ij}(n) = \pi_j\ \forall i, j\), \(\pi\) the unique non-negative solution of \(\pi = \pi P\), \(\sum\pi = 1\).`],
          [R`Limit theorem for irreducible aperiodic null recurrent chains`, R`\(\lim_{n\to\infty}p_{ij}(n) = 0\ \forall i, j\); no steady-state PMF.`],
          [R`Why \(\pi_j = \sum_i\pi_ip_{ij}\) (flow argument)`, R`Fraction of time in \(j\) = sum over \(i\) of fraction of time in \(i\) × \(P(i \to j)\).`],
          [R`Chain with several positive recurrent classes`, R`Each class has its own steady state; the chain ends in one; no unique steady state, path-dependent.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "notmarkov", title: "A process that is not Markov", goal: "Y_n = (X_n + X_{n−1})/2 remembers more than one step.",
            pages: [
              { title: "Moving average of bits", visuals: [{ fig: { type: "grid", colLabels: ["n", "0", "1", "2", "3", "4", "5", "6"], rows: [["\\(X_n\\)", "1", "1", "0", "1", "1", "0", "0"], ["\\(Y_n = \\frac12(X_n + X_{n-1})\\)", "–", "1", "½", "½", "1", "½", "0"]] },
      html: R`Each \(Y_n\) averages two neighboring bits, so consecutive \(Y\)'s share a bit, and \(Y\)'s two steps apart can carry information about the bit in between.` }], words: R`<p>\(Y_n\) depends on two coin flips, \(X_n\) and \(X_{n-1}\). Knowing only \(Y_{n-1}\) doesn't pin down \(X_{n-1}\), but knowing \(Y_{n-2}\) as well can. So older values carry extra information: the process has memory longer than one step, and it is not Markov.</p>
    <p><b>How to prove something is not Markov.</b> Find a case where adding an older value to the condition changes the probability. Here knowing \(Y_{n-2} = 1\) on top of \(Y_{n-1} = 1/2\) changes \(P(Y_n = 1)\) from 1/4 to 0, so the older value carried information the present didn't.</p>`, fig: { type: "grid", colLabels: ["y", "0", "1/2", "1"], rows: [["\\(P(Y_n = y)\\)", "1/4", "1/2", "1/4"]] },
                html: R`<p>\(Y_n = \frac12(X_n + X_{n-1})\), \(X_k\) ~ Bernoulli(\(p = 1/2\)) iid. Is \(Y_n\) Markov? Clearly \(Y_n \in \{0, 1/2, 1\}\) with the PMF above.</p>`,
                steps: [R`\(P(Y_n = 1 \mid Y_{n-1} = \tfrac12) = \dfrac{P(Y_n = 1, Y_{n-1} = \frac12)}{P(Y_{n-1} = \frac12)} = \dfrac{P(X_n = 1, X_{n-1} = 1, X_{n-2} = 0)}{1/2} = \dfrac{1/8}{1/2} = \dfrac14\) (\(Y_n = 1\) needs \(X_n = X_{n-1} = 1\); then \(Y_{n-1} = \frac12\) needs \(X_{n-2} = 0\)).`, R`But \(P(Y_n = 1 \mid Y_{n-1} = \frac12, Y_{n-2} = 1) = 0\): the sequence \(1, \frac12, 1\) is impossible (\(Y_{n-2} = 1\) forces \(X_{n-2} = 1\), but \(Y_n = 1\) and \(Y_{n-1} = \frac12\) force \(X_{n-2} = 0\)).`, R`\(\frac14 \ne 0\): conditioning on more of the past changes the answer ⇒ \(Y_n\) is <b>not Markov</b>.`] }
            ],
            remember: [R`To show "not Markov": find a case where adding a past value to the condition changes the probability.`, R`\(Y_n = (X_n + X_{n-1})/2\) is not Markov.`],
            check: [
              TF(R`A function of a Markov chain (or of iid bits) is always Markov.`, false, R`\(Y_n = (X_n + X_{n-1})/2\) is a counterexample.`),
              Q(R`For \(Y_n = (X_n + X_{n-1})/2\) with fair bits, \(P(Y_n = 1/2) = ?\)`, "1/2", ["1/4", "1/3", "3/4"], R`\(X_n \ne X_{n-1}\): two of four patterns.`),
              Q(R`Which shows \(Y_n\) is not Markov?`, R`\(P(Y_n = 1 \mid Y_{n-1} = \frac12) \ne P(Y_n = 1 \mid Y_{n-1} = \frac12, Y_{n-2} = 1)\)`, [R`\(P(Y_n = 1) \ne P(Y_n = 0)\)`, R`\(Y_n\) takes three values`, R`\(Y_n\) is not WSS`], R`Extra past information changes the conditional.`)
            ] },

          { id: "pagerank", title: "Application: Google PageRank", goal: "Importance of a page = its steady-state probability.",
            pages: [
              { title: "Pages as states", words: R`<p>Imagine a surfer who keeps clicking random links forever. Pages that many important pages link to get visited often. PageRank defines a page's importance as the long-run fraction of time the surfer spends there: its steady-state probability.</p>
    <p><b>Why a zero row is a problem.</b> Each row of a TPM must be a PMF (sum to 1): the surfer has to go somewhere. A page with no links would leave the surfer stuck with nowhere to go, so we pretend they jump to a random page.</p>`, fig: { type: "chain", states: ["1", "2", "3", "4", "5"], layout: "circle", edges: [[0, 1, ""], [0, 3, ""], [0, 4, ""], [1, 2, ""], [1, 3, ""], [1, 4, ""], [3, 2, ""], [4, 0, ""], [4, 1, ""]] },
                html: R`<p><b>Given</b>: the WWW, a graph of pages (nodes) and hyperlinks (directed edges). <b>Goal</b>: a number quantifying the importance of each page. <b>Assumption</b>: importance ↔ how often a page is visited relative to others.</p><p><b>Approach</b>: pages are states of a discrete-time Markov chain; estimate transition probabilities from click data; where data is missing, or for pages with no outgoing links, assume probabilities (e.g. equal for all pages); modify the TPM to make the chain irreducible and to add special information; compute the steady-state PMF; use \(\pi_k\) as the importance of page \(k\).</p>` +
                  R`<p>Example TPM (no click data): \(P = \begin{bmatrix}0 & \frac12 & 0 & \frac14 & \frac14\\ 0 & 0 & \frac13 & \frac13 & \frac13\\ 0&0&0&0&0\\ 0&0&1&0&0\\ \frac34 & \frac14 & 0&0&0\end{bmatrix}\). Page 3 has no outgoing links (a zero row: not a valid TPM). Fix: from page 3 visit every page with equal probability, row 3 = \([\frac15\ \frac15\ \frac15\ \frac15\ \frac15]\), giving \(P'\). In fact row 3 can be any vector \(\mathbf v\) with \(\mathbf v^T\mathbf u = 1\), \(\mathbf u = [1\ 1\ 1\ 1\ 1]^T\).</p>` },
              { title: "Personalization and computing it", visuals: [{ fig: { type: "bars", labels: ["page 1", "page 2", "page 3", "page 4", "page 5"], vals: PR.map(function (x) { return +x.toFixed(3); }), caption: "PageRank of the 5-page example (α = 0.85, uniform v): the steady state of the surfer chain." },
      html: R`Page 3 wins: pages 2 and 4 both link to it and page 4 links <i>only</i> to it, so the surfer keeps landing there.` }], words: R`<p>The \((1 - \alpha)Q\) term means: with probability \(1 - \alpha\) the surfer gets bored and jumps to a page chosen by \(\mathbf v\). This guarantees the chain is ergodic, so a unique steady state exists and the iteration finds it from any starting guess.</p>
    <p><b>Why iterate.</b> The web has billions of pages, so solving \(\boldsymbol\pi = \boldsymbol\pi P_f\) directly is impossible. Repeatedly multiplying by \(P_f\) is just running the chain forward, and because the chain is ergodic it converges to \(\boldsymbol\pi\) from any start. This is the limit theorem used as an algorithm.</p>`, fig: { type: "flow", steps: ["\\(P'\\) (dangling rows fixed)", "\\(P_f = \\alpha P' + (1 - \\alpha)Q\\)", "iterate \\(\\mathbf p(k+1) = \\mathbf p(k)P_f\\)", "\\(\\boldsymbol\\pi\\) = PageRank"] },
                html: R`<p>The process may still not be irreducible (unlikely on the WWW), and we may want to add "magic sauce" information → <b>personalization</b>. Define a personalization vector \(\mathbf v\) with \(\mathbf u^T\mathbf v = 1\) and \(Q = \mathbf u\mathbf v^T\) (a 5 × 5 matrix whose every row is \(\mathbf v^T\)).</p>` +
                  h.def("Final TPM", R`\(P_f = \alpha P' + (1 - \alpha)Q\), \(0 &lt; \alpha &lt; 1\).`) +
                  R`<p>Calculation: choose an initial rank (PMF) vector, e.g. \(\mathbf p(0) = [\frac15\ \frac15\ \frac15\ \frac15\ \frac15]\); iterate \(\mathbf p(k + 1) = \mathbf p(k)P_f\) until \(\mathbf p(k)\) converges sufficiently. This can be computationally quite expensive.</p>` +
                  h.why(R`(Standard teaching.) If every entry of \(\mathbf v\) is positive, every entry of \(P_f\) is positive: the chain is irreducible and aperiodic (and finite, so positive recurrent), i.e. ergodic, so the iteration converges to the unique \(\boldsymbol\pi\).`) }
            ],
            remember: [R`PageRank of page \(k\) = steady-state probability \(\pi_k\) of the web-surfing chain.`, R`Fix dangling pages (zero rows) with a PMF row; personalize: \(P_f = \alpha P' + (1 - \alpha)\mathbf u\mathbf v^T\).`, R`Compute by iterating \(\mathbf p(k+1) = \mathbf p(k)P_f\).`],
            check: [
              Q(R`Why must row 3 (a page with no links) be changed?`, "a TPM row must sum to 1", ["it makes the chain periodic", "it makes the page too important", "Markov chains can't have 5 states"], R`A zero row isn't a probability distribution.`),
              TF(R`\(Q = \mathbf u\mathbf v^T\) has every row equal to \(\mathbf v^T\).`, true, R`\(\mathbf u\) is all ones.`),
              Q(R`PageRank uses which quantity as a page's importance?`, "its steady-state probability", ["its number of outgoing links", "its mean return time", "its period"], R`How often it's visited in the long run.`),
              TF(R`Each row of \(P_f = \alpha P' + (1 - \alpha)Q\) sums to 1.`, true, R`A convex combination of two TPMs.`)
            ] }
        ],
        cards: [
          [R`Show \(Y_n = (X_n + X_{n-1})/2\) is not Markov`, R`\(P(Y_n = 1 \mid Y_{n-1} = \frac12) = \frac14\) but \(P(Y_n = 1 \mid Y_{n-1} = \frac12, Y_{n-2} = 1) = 0\).`],
          [R`PageRank idea`, R`Pages = states of a Markov chain; importance = steady-state probability.`],
          [R`PageRank final TPM`, R`\(P_f = \alpha P' + (1 - \alpha)Q\), \(Q = \mathbf u\mathbf v^T\), \(\mathbf u^T\mathbf v = 1\).`],
          [R`How PageRank is computed`, R`Iterate \(\mathbf p(k+1) = \mathbf p(k)P_f\) from an initial PMF until it converges.`]
        ]
      }
    }
  });
})();
