/* PRP Lecture 14: Continuous-time Markov chains (Lecture14_MarkovChainsII.pptx).
   T1: transition probabilities p_ij(t), P(0) = I, the Poisson example; exponential state occupancy times and
       transition rates γ_ij (γ_ii = −ν_i, Σ_{j≠i} γ_ij = ν_i); Chapman–Kolmogorov ODEs; steady state and global
       balance; the M/M/1 queue.
   T2: birth–death processes (R_j product solution); embedded Markov chain, q_ij = γ_ij/ν_i, simulating a CTMC;
       Theorem 3 linking embedded π_j and continuous-time p_j.
   T3: why Theorem 3 holds (fraction of time, SLLN); worked two-state chain (standard teaching).
   No slide errors found.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  /* ---- pictures for the "See it" boxes ---- */
  var PV = window.PV;
  var ON = { a: 1, b: 2 };                                  // two-state chain: 0 → 1 at rate a, 1 → 0 at rate b
  function p0t(start, t) { var lim = ON.b / (ON.a + ON.b); return lim + ((start === 0 ? 1 : 0) - lim) * Math.exp(-(ON.a + ON.b) * t); }
  var mm1Rates = []; for (var q = 0; q <= 40; q += 1) mm1Rates.push(q === 0 ? [[1, 3]] : [[q + 1, 3], [q - 1, 4]]);
  var mm1Path = PV.ctmc(13, mm1Rates, 0, 12);
  var onPath = PV.ctmc(2, [[[1, 1]], [[0, 2]]], 0, 10);
  var dPath = PV.dtmc(2, [[0.6, 0.4], [0.7, 0.3]], 0, 10);
  var mm1pmf = []; for (var j = 0; j <= 10; j += 1) mm1pmf.push(+(Math.pow(0.75, j) * 0.25).toFixed(4));

  var MM1 = { type: "chain", states: ["0", "1", "2", "3"], edges: [[0, 1, "λ"], [1, 0, "μ"], [1, 2, "λ"], [2, 1, "μ"], [2, 3, "λ"], [3, 2, "μ"]] };

  Course.lecture("prp", {
    id: "l14", n: 14, title: "Continuous-time Markov chains",
    blurb: "Continuous-time Markov chains: transition probability matrices P(t), exponential occupancy times, transition rates, the Chapman–Kolmogorov differential equations, global balance, M/M/1 and birth–death processes, embedded chains and limiting probabilities.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "ctmc", title: "Transition probabilities P(t)", goal: "p_ij(t) depends only on the elapsed time.",
            pages: [
              { title: "From steps to clock time", visuals: [{ fig: { type: "plot", x: [0, 10], y: [-0.3, 1.4], xl: "step n", yl: "state", h: 170, yticks: [[0, "0"], [1, "1"]], fns: [{ f: dPath.f, n: 1000, color: "#ffa76b" }], caption: "Discrete time: the state can only change at n = 1, 2, 3, …" },
      html: R`Lecture 13: one move per tick of the clock.` },
    { fig: { type: "plot", x: [0, 10], y: [-0.3, 1.4], xl: "time t (seconds)", yl: "state", h: 170, yticks: [[0, "0"], [1, "1"]], fns: [{ f: onPath.f, n: 1000 }], vlines: onPath.times.map(function (t) { return [t, ""]; }), caption: "Continuous time: the state changes at random instants (dotted lines). The flat pieces are the occupancy times." },
      html: R`This lecture: the chain <b>waits</b> a random time in each state, then jumps. How long it waits is governed by a rate.` }], words: R`<p><b>Map of the lecture.</b> (1) \(P(t)\): transition probabilities over a time \(t\) (replaces \(P^n\)). (2) Occupancy times and rates \(\nu_i\), \(\gamma_{ij}\): how fast the chain leaves and where it goes (replaces the one-step \(P\)). (3) Chapman–Kolmogorov differential equations: how the state PMF changes in time (replaces \(\mathbf p(n) = \mathbf p(n-1)P\)). (4) Global balance: the steady state (replaces \(\boldsymbol\pi = \boldsymbol\pi P\)). (5) M/M/1 and birth–death chains: the main applications. (6) The embedded chain: links back to Lecture 13.</p>`, fig: { type: "vs", items: [["Discrete time (Lecture 13)", "the chain moves only at steps n = 1, 2, 3, …; one matrix P says where it goes"], ["Continuous time (this lecture)", "the chain sits in a state for a random amount of time, then jumps; jumps can happen at any instant"]] },
                html: R`<p>In Lecture 13 the chain moved on a fixed beat: one transition per step. Many real systems don't work like that. The number of customers in a bank changes whenever someone arrives or leaves, which can happen at any moment. A machine runs until it breaks, at a random time, and is repaired after another random time.</p>
                  <p>A <b>continuous-time Markov chain</b> describes such a system. It still has whole-number states and the Markov property (the future depends only on the current state, not on the history), but time runs continuously. Its behavior is described by two things:</p>
                  <ol><li><b>how long</b> it stays in each state (the occupancy time), and</li><li><b>where</b> it goes when it leaves.</li></ol>
                  <p>Instead of probabilities per step, we will work with <b>rates</b>: how many transitions per second the chain tends to make. The big questions are the same as before: how do the state probabilities evolve, and where do they settle in the long run?</p>`,
                words: R`<p>A continuous-time Markov chain is a system that waits a random time in each state and then jumps, forgetting its past at every instant. Rates (per second) replace probabilities (per step).</p>` },
              { title: "Homogeneous transition probabilities", visuals: [{ fig: { type: "plot", x: [0, 3], y: [0, 1.05], xl: "t", yl: "probability", fns: [{ f: function (t) { return p0t(0, t); }, label: "p₀₀(t)", lx: 0.25 }, { f: function (t) { return 1 - p0t(0, t); }, label: "p₀₁(t)", lx: 0.6 }], hlines: [[2 / 3, "2/3"], [1 / 3, "1/3"]], caption: "Two-state chain (0 → 1 at rate 1, 1 → 0 at rate 2), starting in 0. At t = 0: p₀₀ = 1, p₀₁ = 0 (P(0) = I). As t grows they level off at 2/3 and 1/3." },
      html: R`Row 0 of \(P(t)\) drawn as curves: the odds of where you'll be after \(t\) seconds. The two curves always add to 1.` }], words: R`<p>\(p_{ij}(t)\) answers: "if the chain is in \(i\) now, what is the chance it is in \(j\) after \(t\) more seconds?". <b>Homogeneous</b> means the answer depends only on the elapsed time \(t\), not on the clock time \(s\) at which you start: the rules of the system don't change during the day. \(P(0) = I\) just says that after zero time you are certainly where you started.</p>
    <p><b>Same as Lecture 13, with \(t\) for \(n\).</b> Each row of \(P(t)\) is a PMF (where you might be after \(t\) seconds starting from that row's state), so rows sum to 1. Chapman–Kolmogorov still holds: \(P(s + t) = P(s)P(t)\). The difference is that \(t\) can be any positive real number, so we can't just take powers; we will use rates and differential equations instead.</p>`, fig: { type: "html", html: R`<div class="formula">\[p_{ij}(t) = P(X(s + t) = j \mid X(s) = i) = P(X(t) = j \mid X(0) = i), \quad t \ge 0\]</div>` },
                html: h.def("Transition probabilities of a continuous-time MC", R`\(P(X(s + t) = j \mid X(s) = i) = P(X(t) = j \mid X(0) = i) \equiv p_{ij}(t)\), \(t \ge 0\): the transition probabilities depend only on \(t\), not on \(s\) (time-invariant ↔ homogeneous). \(P(t)\) = TPM = matrix of \(p_{ij}(t)\) for all \(i, j\). Clearly \(P(0) = I\) (identity matrix).`) },
              { title: "Example 8.12: Poisson process", visuals: [{ fig: { type: "bars", labels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"], vals: PV.poisson(1, 9), vals2: PV.poisson(4, 9), legend: ["αt = 1", "αt = 4"], caption: "Row 0 of P(t) for the Poisson counter: the Poisson PMF. Filled: after a short time (αt = 1). Outline: after a longer time (αt = 4) the count has moved right." },
      html: R`Each row of \(P(t)\) is "how many more events in \(t\) seconds?", shifted to start at the current count.` }], words: R`<p>The Poisson counter is the simplest continuous-time chain: it can only go up by one. The important observation is the last line: over a tiny interval \(\delta\), the chance of a jump is proportional to \(\delta\) (about \(\alpha\delta\)), and two jumps are essentially impossible. This "probability ≈ rate × \(\delta\)" behavior is what defines transition rates for every continuous-time chain.</p>
    <p><b>Reading \(P(t)\).</b> Row \(i\) column \(j\) = "probability of \(j - i\) events in \(t\) seconds" = the Poisson PMF. Entries below the diagonal are 0 because the count can't go down. For tiny \(\delta\): \(1 - \alpha\delta\) to stay, \(\alpha\delta\) to go up one, essentially 0 for two or more. The coefficient \(\alpha\) on \(\delta\) is the transition rate.</p>`, fig: { type: "chain", states: ["1", "2", "3"], edges: [[0, 0, "1−αδ"], [0, 1, "αδ"], [1, 1, "1−αδ"], [1, 2, "αδ"], [2, 2, "1−αδ"]] },
                html: R`<p>\(p_{ij}(t) = P(j - i \text{ events in } t \text{ seconds}) = p_{0,j-i}(t) = \dfrac{(\alpha t)^{j-i}}{(j - i)!}e^{-\alpha t}\), \(j \ge i\). So</p>\[P(t) = \begin{bmatrix}e^{-\alpha t} & \alpha te^{-\alpha t} & \frac{(\alpha t)^2}{2!}e^{-\alpha t} & \cdots\\ 0 & e^{-\alpha t} & \alpha te^{-\alpha t} & \cdots\\ 0 & 0 & e^{-\alpha t} & \cdots\\ \vdots & & & \ddots\end{bmatrix}.\]<p>Since \(e^{-\alpha t} = 1 - \alpha t + \frac{(\alpha t)^2}{2!} - \cdots \to 1 - \alpha t\) as \(t \to 0\), for a very small interval \(\delta\):</p>\[P(\delta) = \begin{bmatrix}1 - \alpha\delta & \alpha\delta & 0 & \cdots\\ 0 & 1 - \alpha\delta & \alpha\delta & \cdots\\ \vdots & & \ddots\end{bmatrix}.\]<p>In \(\delta\) the chain can only go from \(j\) to \(j + 1\) or stay in \(j\): \(\delta\) is too small for 2 transitions.</p>` }
            ],
            remember: [R`\(p_{ij}(t) = P(X(s + t) = j \mid X(s) = i)\), independent of \(s\) (homogeneous). ✍️`, R`\(P(0) = I\).`, R`Poisson: \(p_{ij}(t) = \frac{(\alpha t)^{j-i}}{(j-i)!}e^{-\alpha t}\); \(P(\delta)\): stay \(1 - \alpha\delta\), up \(\alpha\delta\).`],
            check: [
              Q(R`\(P(0)\) for any continuous-time Markov chain is…`, "the identity matrix", ["the zero matrix", "the stationary PMF", "the rate matrix"], R`In zero time you stay put.`),
              Q(R`Poisson process with rate \(\alpha\). \(p_{2,4}(t) = ?\)`, R`\(\frac{(\alpha t)^2}{2}e^{-\alpha t}\)`, [R`\(\frac{(\alpha t)^4}{24}e^{-\alpha t}\)`, R`\(\alpha te^{-\alpha t}\)`, R`\(0\)`], R`Two events in \(t\) seconds.`),
              TF(R`"Homogeneous" means \(p_{ij}(t)\) does not depend on the starting time \(s\).`, true, R`Only the elapsed time \(t\) matters.`),
              Q(R`For the Poisson process, \(p_{ii}(\delta) \approx\)…`, R`\(1 - \alpha\delta\)`, [R`\(\alpha\delta\)`, R`\(e^{\alpha\delta}\)`, R`\(1\)`], R`\(e^{-\alpha\delta} \approx 1 - \alpha\delta\).`)
            ] },

          { id: "rates", title: "Occupancy times and transition rates", goal: "T_i ~ exponential(ν_i); γ_ij = ν_i q_ij; γ_ii = −ν_i.",
            pages: [
              { title: "State occupancy times", visuals: [{ fig: { type: "plot", x: [0, 4], y: [0, 2.1], xl: "time spent in the state", yl: "density", fns: [{ f: function (t) { return 0.5 * Math.exp(-0.5 * t); }, label: "ν = 0.5 (mean 2)", lx: 3 }, { f: function (t) { return Math.exp(-t); }, label: "ν = 1 (mean 1)", lx: 1.6 }, { f: function (t) { return 2 * Math.exp(-2 * t); }, label: "ν = 2 (mean 0.5)", lx: 0.5 }], caption: "Exponential occupancy times. A big leaving rate ν means short stays." },
      html: R`Short visits are the most likely, but a few are long. The larger \(\nu_i\), the faster the chain leaves state \(i\).` }], words: R`<p>Why must the time spent in a state be exponential? The Markov property says the future depends only on the present state. If the chain has already sat in state \(i\) for 5 seconds, it is still just "in state \(i\)", so its remaining time there must have the same distribution as when it arrived. Only the exponential distribution has this memoryless property. \(\nu_i\) is the rate of leaving \(i\): a large \(\nu_i\) means the chain passes through \(i\) quickly (mean stay \(1/\nu_i\)).</p>
    <p><b>The quantities.</b> \(T_i\) = how long one visit to state \(i\) lasts (random). \(\nu_i\) = leaving rate of state \(i\), in transitions per second. \(E(T_i) = 1/\nu_i\). Example: a machine fails at rate 0.1 per hour, so it runs 10 hours on average before failing; it is repaired at rate 2 per hour, so repairs take 30 minutes on average.</p>`, fig: { type: "plot", x: [0, 3], y: [0, 1.05], xl: "t", yl: "P(Tᵢ > t)", fns: [{ f: function (t) { return Math.exp(-2 * t); }, label: "e^(−νᵢt)" }] },
                html: R`<p>\(T_i\) = time spent in state \(i\). From the Markov property, \(P(T_i &gt; s + t \mid T_i &gt; s) = P(T_i &gt; t)\): memoryless.</p>` +
                  h.thm("Occupancy times are exponential", R`\(T_i\) ~ exponential(\(\nu_i\)) (the exponential is the only memoryless continuous RV): \(P(T_i &gt; t) = e^{-\nu_it}\), mean state occupancy time \(E(T_i) = 1/\nu_i\). \(\nu_i\) may differ for different \(i\).`) },
              { title: "Transition rates", visuals: [{ fig: { type: "chain", states: ["minor fault", "working", "major fault"], edges: [[1, 0, "1.5 /h"], [0, 1, "4 /h"], [1, 2, "0.5 /h"], [2, 1, "1 /h"]] },
      html: R`Arrows carry <b>rates</b>, not probabilities. "Working" is left at total rate \(\nu = 1.5 + 0.5 = 2\) per hour (mean 30 min working), and 3/4 of departures go to "minor fault".` },
    { fig: { type: "grid", colLabels: ["", "to minor", "to working", "to major", "row sum"], rows: [["from minor", "−4", "4", "0", "0"], ["from working", "1.5", "−2", "0.5", "0"], ["from major", "0", "1", "−1", "0"]], hi: { "0,0": "b", "1,1": "b", "2,2": "b", "0,4": "dim", "1,4": "dim", "2,4": "dim" } },
      html: R`The rate matrix \([\gamma_{ij}]\): off-diagonal = arrow rates; diagonal = \(-\nu_i\) (minus the total leaving rate), so every row sums to 0.` }], words: R`<p>\(\gamma_{ij}\) is the <b>rate of jumping from \(i\) to \(j\)</b>: in a short time \(\delta\), the chance of that jump is about \(\gamma_{ij}\delta\). It splits the total leaving rate \(\nu_i\) among the possible destinations in proportion \(q_{ij}\). For example, if a machine leaves "working" at rate 2 per hour and 3/4 of the time goes to "minor fault", 1/4 to "major fault", the rates are 1.5 and 0.5 per hour.</p>
    <p>The diagonal entry \(\gamma_{ii} = -\nu_i\) is a bookkeeping choice: it makes every row of the rate matrix add to 0, because the probability that leaves \(i\) has to go somewhere.</p>
    <p><b>Why we use rates.</b> In continuous time there is no "next step", so a one-step matrix makes no sense. But over a very short time \(\delta\) the chance of a jump \(i \to j\) is approximately \(\gamma_{ij}\delta\): proportional to how long you wait. The proportionality constant \(\gamma_{ij}\) is a fixed number that fully describes the chain's motion, the way \(P\) did in discrete time. The rates are what you read off a state diagram in this lecture (arrows labeled \(\lambda\), \(\mu\), …).</p>
    <p><b>The \(o(\delta)\) notation</b> means "terms that shrink faster than \(\delta\)", such as \(\delta^2\). They are negligible for small \(\delta\) and disappear when we divide by \(\delta\) and take the limit. They account for the chance of two or more jumps in \(\delta\).</p>
    <p><b>Reading result (A).</b> The rates out of \(i\) add up to the total leaving rate \(\nu_i\). So a state diagram tells you \(\nu_i\) directly: add the labels on the arrows leaving \(i\).</p>`, fig: { type: "grid", colLabels: ["Symbol", "Meaning", "Small δ"], rows: [
                  [R`\(\nu_i\)`, "rate the process leaves i", R`\(1 - p_{ii}(\delta) = \nu_i\delta + o(\delta)\)`],
                  [R`\(q_{ij}\)`, "P(enter j upon leaving i)", ""],
                  [R`\(\gamma_{ij} = \nu_iq_{ij}\)`, "rate the process enters j from i (i ≠ j)", R`\(p_{ij}(\delta) = \gamma_{ij}\delta + o(\delta)\)`],
                  [R`\(\gamma_{ii} = -\nu_i\)`, "rate(staying) = −rate(leaving)", R`\(p_{ii}(\delta) - 1 = \gamma_{ii}\delta + o(\delta)\)`]] },
                html: R`<p>\(P(T_i &gt; \delta) = e^{-\nu_i\delta} = 1 - \nu_i\delta + \frac{\nu_i^2\delta^2}{2} - \cdots = 1 - \nu_i\delta + o(\delta)\) for small \(\delta\). So \(p_{ii}(\delta) = 1 - \nu_i\delta + o(\delta)\), i.e. \(1 - p_{ii}(\delta) = \nu_i\delta + o(\delta)\): \(\nu_i\) is the rate at which the process leaves \(i\).</p>` +
                  h.def("Transition rates", R`With \(q_{ij} = P(\text{process enters } j \text{ upon leaving } i)\): \(p_{ij}(\delta) = (1 - p_{ii}(\delta))q_{ij} = \nu_iq_{ij}\delta + o(\delta)\). Define \(\gamma_{ij} \equiv \nu_iq_{ij}\) (\(i \ne j\)), so \(p_{ij}(\delta) = \gamma_{ij}\delta + o(\delta)\), and \(\gamma_{ii} = -\nu_i\). Then \[\gamma_{ij} = \lim_{\delta\to0}\frac{p_{ij}(\delta)}{\delta}, \qquad \gamma_{ii} = \lim_{\delta\to0}\frac{p_{ii}(\delta) - 1}{\delta}\] (since \(\lim o(\delta)/\delta = 0\) by definition).`) +
                  h.thm("Rates out balance", R`\(\sum_j\gamma_{ij} = 0\) (each row of the rate matrix sums to 0), and the important result (A): \[\sum_{j \ne i}\gamma_{ij} = \nu_i = -\gamma_{ii}, \quad\text{so } \gamma_{ii} \le 0.\]`) +
                  h.why(R`\(\sum_j\gamma_{ij} = \lim\frac1\delta\big[\sum_{j \ne i}p_{ij}(\delta) + p_{ii}(\delta) - 1\big] = \lim\frac1\delta\big[\sum_jp_{ij}(\delta) - 1\big] = 0\) since \(\sum_jp_{ij}(\delta) = 1\). Also \(\sum_{j \ne i}\gamma_{ij} = \nu_i\sum_{j \ne i}q_{ij} = \nu_i\).`) }
            ],
            remember: [R`\(T_i\) ~ exponential(\(\nu_i\)): \(P(T_i &gt; t) = e^{-\nu_it}\), \(E T_i = 1/\nu_i\) (memoryless). ✍️`, R`\(1 - p_{ii}(\delta) = \nu_i\delta + o(\delta)\); \(p_{ij}(\delta) = \gamma_{ij}\delta + o(\delta)\). ✍️`, R`\(\gamma_{ij} = \nu_iq_{ij}\) (\(i \ne j\)), \(\gamma_{ii} = -\nu_i\). ✍️`, R`\(\sum_{j \ne i}\gamma_{ij} = \nu_i\); rows of the rate matrix sum to 0. ✍️`],
            check: [
              Q(R`Why must the state occupancy time be exponential?`, "it must be memoryless (Markov property)", ["it is a sum of Bernoulli trials", "the CLT", "the states are finite"], R`Exponential is the only memoryless continuous RV.`),
              Q(R`\(\nu_3 = 4\)/s. Mean time spent in state 3 per visit?`, "0.25 s", ["4 s", "1 s", "e⁻⁴ s"], R`\(1/\nu_i\).`),
              Q(R`\(\nu_1 = 6\), \(q_{12} = 1/3\), \(q_{13} = 2/3\). \(\gamma_{12} = ?\)`, "2", ["1/3", "6", "4"], R`\(\nu_iq_{ij}\).`),
              Q(R`Same chain: \(\gamma_{11} = ?\)`, "−6", ["6", "0", "−2"], R`\(\gamma_{ii} = -\nu_i\).`),
              TF(R`Each row of the matrix \([\gamma_{ij}]\) sums to 0.`, true, R`\(\sum_{j \ne i}\gamma_{ij} = \nu_i = -\gamma_{ii}\).`),
              TF(R`\(o(\delta)\) means a term with \(o(\delta)/\delta \to 0\) as \(\delta \to 0\).`, true, R`By definition.`)
            ] },

          { id: "ck", title: "Chapman–Kolmogorov equations and global balance", goal: "dp_j/dt = Σ γ_ij p_i; at steady state, flow out = flow in.",
            pages: [
              { title: "The differential equations", visuals: [{ fig: { type: "plot", x: [0, 3], y: [0, 1.05], xl: "t", yl: "p₀(t)", fns: [{ f: function (t) { return p0t(0, t); }, label: "start in 0", lx: 0.3 }, { f: function (t) { return p0t(1, t); }, label: "start in 1", lx: 0.5 }], hlines: [[2 / 3, "steady 2/3"]], caption: "Solutions of the C-K equation for the two-state chain from two starts. Both approach the same level: the steady state." },
      html: R`The C-K equations tell you how fast and in which direction each \(p_j(t)\) moves. Where the curves flatten (\(dp/dt = 0\)) is steady state.` }], words: R`<p>The equations describe how probability moves around. The rate of change of \(p_j(t)\) is (probability flowing into \(j\) from every other state, \(\gamma_{ij}p_i\)) minus (probability flowing out of \(j\), \(\nu_jp_j\)). Given the starting PMF, they determine the PMF at every later time, just like \(\mathbf p(n) = \mathbf p(0)P^n\) in discrete time.</p>
    <p><b>Term by term</b> (separating \(i = j\)): \(\frac{d}{dt}p_j = \sum_{i \ne j}\gamma_{ij}p_i - \nu_jp_j\). The first part: probability arriving from each state \(i\) (probability of being in \(i\) times the rate from \(i\) to \(j\)). The second: probability leaving \(j\) (probability of being in \(j\) times its leaving rate). Rate of change = in − out, like water in a tank.</p>
    <p><b>Used for</b> the transient (how the system behaves right after it starts). In practice we mostly care about the steady state, where the derivatives are 0 and the equations become algebraic (next page).</p>`, fig: { type: "html", html: R`<div class="formula">\[\frac{d}{dt}p_j(t) = \sum_i\gamma_{ij}\,p_i(t), \qquad i, j = 0, 1, 2, \dots\]</div>` },
                html: R`<p>State probabilities \(p_j(t) \equiv P(X(t) = j)\):</p>` +
                  h.why(R`\(p_j(t + \delta) = \sum_iP(X(t + \delta) = j \mid X(t) = i)P(X(t) = i) = \sum_ip_{ij}(\delta)p_i(t) = \sum_{i \ne j}p_{ij}(\delta)p_i(t) + p_{jj}(\delta)p_j(t)\). Subtract \(p_j(t)\): \(p_j(t + \delta) - p_j(t) = \sum_{i \ne j}p_{ij}(\delta)p_i(t) + (p_{jj}(\delta) - 1)p_j(t)\). Divide by \(\delta\) and let \(\delta \to 0\): \(p_{ij}(\delta)/\delta \to \gamma_{ij}\), \((p_{jj}(\delta) - 1)/\delta \to \gamma_{jj}\).`) +
                  h.thm("Chapman–Kolmogorov equations (continuous time)", R`\(\dfrac{d}{dt}p_j(t) = \sum_i\gamma_{ij}p_i(t)\), \(j = 0, 1, 2, \dots\), solved for each \(p_j(t)\) using the initial PMF \(\mathbf p(0) = [p_0(0)\ p_1(0)\ \cdots]\).`) +
                  R`<p>Note: if we start with \(p_i(0) = 1\), \(p_j(0) = 0\ \forall j \ne i\), then \(p_j(t) \leftrightarrow p_{ij}(t)\): the C-K equations can be used to find the TPM \(P(t)\).</p>` },
              { title: "Steady state: global balance", visuals: [{ fig: { type: "chain", states: ["0   p₀ = 2/3", "1   p₁ = 1/3"], edges: [[0, 1, "flow = p₀ × 1 = 2/3"], [1, 0, "flow = p₁ × 2 = 2/3"]] },
      html: R`Two-state chain with rates 1 (0 → 1) and 2 (1 → 0). At steady state the flow each way is equal, so neither probability changes, even though the chain keeps jumping.` }], words: R`<p><b>Steady state</b> (equilibrium) means the probabilities have stopped changing: \(dp_j/dt = 0\) for every state. The chain itself keeps jumping; what is steady is the long-run proportion of time it spends in each state, which no longer depends on where it started.</p>
    <p>The global balance equations say why it can be steady: for every state, <b>probability flows out at the same rate it flows in</b>. Think of water levels in connected tanks: the levels are constant not because the water stops moving but because inflow equals outflow everywhere.</p>
    <p>Why it matters: the steady-state \(p_j\) is the long-run fraction of time spent in state \(j\). That is what you use to answer design questions: what fraction of the time is the server idle? How often is the buffer full? And if the chain starts in its steady-state PMF, it is a stationary process.</p>
    <p><b>How to write the GBE from a diagram.</b> For each state \(j\): (probability of \(j\)) × (sum of the arrows leaving \(j\)) = sum over arrows coming into \(j\) of (probability of the source state × that arrow's rate). Then add \(\sum p_j = 1\). Drop one balance equation (one is always redundant) and solve.</p>
    <p><b>Example.</b> Machine: working → broken at rate \(a\), broken → working at rate \(b\). Balance for "working": \(p_W a = p_B b\). With \(p_W + p_B = 1\): \(p_W = b/(a + b)\). With \(a = 0.1\)/h and \(b = 2\)/h, it is working \(2/2.1 \approx 95\%\) of the time.</p>`, fig: { type: "vs", items: [["flow out of j", R`\(p_j\sum_{i \ne j}\gamma_{ji}\)`], ["flow into j", R`\(\sum_{i \ne j}\gamma_{ij}p_i\)`]] },
                html: R`<p>If \(p_j(t) \to p_j\ \forall j\) as \(t \to \infty\), the system reaches equilibrium (steady state). Then \(\frac{d}{dt}p_j = 0\): \(0 = \sum_i\gamma_{ij}p_i\ \forall j\). Since \(\gamma_{jj} = -\nu_j\): \(\nu_jp_j = \sum_{i \ne j}\gamma_{ij}p_i\), and \(\nu_j = \sum_{i \ne j}\gamma_{ji}\) (the rate at which \(j\) is left, from (A)).</p>` +
                  h.thm("Global Balance Equations (GBE)", R`\[p_j\sum_{i \ne j}\gamma_{ji} = \sum_{i \ne j}\gamma_{ij}p_i \quad \forall j, \qquad \sum_jp_j = 1.\] At equilibrium, the rate of probability flow out of \(j\) (LHS) equals the rate of probability flow into \(j\) (RHS). Solve for all \(j\) to obtain the equilibrium PMF.`) +
                  R`<p>With \(\mathbf p = [p_0\ p_1\ \cdots]\): if \(\mathbf p(0) = \mathbf p\), then \(p_i(t) = p_i\ \forall t\) → a stationary process.</p>` }
            ],
            remember: [R`C-K (continuous time): \(\frac{d}{dt}p_j(t) = \sum_i\gamma_{ij}p_i(t)\). ✍️`, R`Start in \(i\) ⇒ \(p_j(t) = p_{ij}(t)\): C-K gives \(P(t)\).`, R`GBE: \(p_j\sum_{i \ne j}\gamma_{ji} = \sum_{i \ne j}\gamma_{ij}p_i\), \(\sum p_j = 1\): flow out = flow in. ✍️`, R`Start in the steady-state PMF ⇒ stationary process.`],
            check: [
              Q(R`The continuous-time Chapman–Kolmogorov equations are…`, R`\(\frac{d}{dt}p_j(t) = \sum_i\gamma_{ij}p_i(t)\)`, [R`\(p_j(t) = \sum_i\gamma_{ij}p_i(t)\)`, R`\(\frac{d}{dt}p_j(t) = \sum_i\gamma_{ji}p_i(t)\)`, R`\(\mathbf p(t) = \mathbf p(0)P^t\)`], R`Rates into \(j\) weighted by where you are.`),
              Q(R`The global balance equation for state \(j\) says…`, "rate of probability flow out of j = rate of probability flow into j", ["p_j = 1/ν_j", "Σ_i γ_ij = 0", "the chain is reversible"], R`Equilibrium.`),
              TF(R`At steady state, \(\sum_i\gamma_{ij}p_i = 0\) for every \(j\).`, true, R`\(dp_j/dt = 0\).`),
              Q(R`Two states, rate \(0 \to 1\) is 2, rate \(1 \to 0\) is 3. Steady-state \(p_0 = ?\)`, "3/5", ["2/5", "2/3", "1/2"], R`GBE: \(2p_0 = 3p_1\), \(p_0 + p_1 = 1\).`),
              TF(R`If the chain starts in its steady-state PMF, it is a stationary process.`, true, R`\(p_i(t) = p_i\ \forall t\).`),
              TF(R`Global balance means: for each state, the rate of probability flowing out equals the rate flowing in.`, true, R`That is why the probabilities stay constant even though the chain keeps jumping.`)
            ] },

          { id: "mm1", title: "The M/M/1 queue", goal: "p_j = ρʲ(1 − ρ), steady state only if λ < μ.",
            pages: [
              { title: "Setup and balance", visuals: [{ fig: { type: "plot", x: [0, 12], y: [0, 6], xl: "time (min)", yl: "customers in system", fns: [{ f: mm1Path.f, n: 2400 }], caption: "One run of an M/M/1 queue, λ = 3/min, μ = 4/min: up 1 at each arrival, down 1 at each departure, never below 0." },
      html: R`This is the birth–death chain in action: the line grows and shrinks randomly but keeps coming back to 0 because \(\lambda &lt; \mu\).` },
    { fig: { type: "bars", labels: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], vals: mm1pmf, caption: "Steady state pⱼ = ρʲ(1 − ρ) with ρ = 3/4: 25% of the time empty, each bar 3/4 of the one before." },
      html: R`The long-run fraction of time with \(j\) customers. Most of the time the queue is short; long queues are rare but possible.` }], words: R`<p>In words: customers arrive at rate \(\lambda\) and the server finishes them at rate \(\mu\). The ratio \(\rho = \lambda/\mu\) is the <b>load</b>: the fraction of the server's capacity that the arrivals demand.</p>
    <p>The result \(p_j = \rho^j(1 - \rho)\) says each extra customer in line is \(\rho\) times as likely as one fewer: with \(\rho = 0.75\), a queue of 4 is 0.75 times as likely as a queue of 3. The server is idle a fraction \(1 - \rho\) of the time.</p>
    <p>The condition \(\lambda &lt; \mu\) has a plain meaning: the server must, on average, work faster than customers arrive. If not, the line grows forever and no steady state exists.</p>
    <p><b>Reading the diagram.</b> State = number of customers present. An arrival (rate \(\lambda\)) moves you one step right; a service completion (rate \(\mu\)) moves you one step left, only possible if someone is there. In state 0 the only thing that can happen is an arrival.</p>
    <p><b>The key step in words.</b> The balance equations reduce to "flow right across the cut between \(j - 1\) and \(j\) = flow left across it": \(\lambda p_{j-1} = \mu p_j\). That gives each probability from the previous one, times \(\rho\). Then \(\sum p_j = 1\) fixes \(p_0\). Lecture 15 builds every queue formula on this \(p_j\).</p>`, fig: MM1,
                html: R`<p>M/M/1: Poisson arrivals, exponential service times, 1 server. Arrival rate \(\lambda\), service rate \(\mu\). State = number of customers. \(\gamma_{i,i+1} = \lambda\) (\(i = 0, 1, 2, \dots\): \(i \to i + 1\) customers), \(\gamma_{i,i-1} = \mu\) (\(i = 1, 2, \dots\): \(i \to i - 1\)).</p>` +
                  R`<p>GBE: \(\lambda p_0 = \mu p_1\) (\(j = 0\)); \((\lambda + \mu)p_j = \lambda p_{j-1} + \mu p_{j+1}\) (\(j = 1, 2, \dots\)) — (1). Rearranged: \(\lambda p_j - \mu p_{j+1} = \lambda p_{j-1} - \mu p_j\) — (2). So \(\lambda p_{j-1} - \mu p_j\) is constant for all \(j \ge 1\), and it equals \(\lambda p_0 - \mu p_1 = 0\) — (3). Hence \(\lambda p_{j-1} - \mu p_j = 0\ \forall j \ge 1\).</p>` +
                  h.thm("M/M/1 steady state", R`\(p_j = \frac\lambda\mu p_{j-1} \equiv \rho p_{j-1}\), so \(p_j = \rho^jp_0\). Normalizing, \(\sum_jp_j = (1 + \rho + \rho^2 + \cdots)p_0 = \frac{1}{1 - \rho}p_0 = 1\): \[p_0 = 1 - \rho, \qquad p_j = \rho^j(1 - \rho) \quad \text{if } \rho = \lambda/\mu &lt; 1.\] For a steady state to exist, \(\lambda &lt; \mu\) (the geometric series must converge).`),
                steps: [R`<b>Problem.</b> \(\lambda = 3\)/min, \(\mu = 4\)/min. \(P(\text{system empty})\) and \(P(\text{at least 2 customers})\)?`, R`\(\rho = 3/4\).`, R`\(p_0 = 1 - \rho = 1/4\).`, R`\(P(N \ge 2) = 1 - p_0 - p_1 = 1 - \frac14 - \frac34\cdot\frac14 = \frac{9}{16} = \rho^2\).`] }
            ],
            remember: [R`M/M/1: \(\gamma_{i,i+1} = \lambda\), \(\gamma_{i,i-1} = \mu\).`, R`Balance: \(\lambda p_{j-1} = \mu p_j\) ⇒ \(p_j = \rho^j(1 - \rho)\), \(\rho = \lambda/\mu\). ✍️`, R`Steady state exists iff \(\lambda &lt; \mu\). ✍️`, R`\(P(N \ge k) = \rho^k\).`],
            check: [
              Q(R`M/M/1 with \(\rho = 0.5\). \(p_0 = ?\)`, "0.5", ["0.25", "1", "0"], R`\(1 - \rho\).`),
              Q(R`M/M/1 with \(\rho = 0.5\). \(p_2 = ?\)`, "0.125", ["0.25", "0.5", "0.0625"], R`\(\rho^2(1 - \rho)\).`),
              TF(R`An M/M/1 queue with \(\lambda = \mu\) has a steady-state PMF.`, false, R`Needs \(\rho &lt; 1\).`),
              Q(R`In M/M/1 the GBE for \(j \ge 1\) reduces to…`, R`\(\lambda p_{j-1} = \mu p_j\)`, [R`\(\mu p_{j-1} = \lambda p_j\)`, R`\(p_j = p_{j-1}\)`, R`\(\lambda p_j = \mu p_j\)`], R`Flow up across a cut = flow down.`),
              Q(R`What does M/M/1 stand for?`, "Poisson arrivals, exponential service, 1 server", ["Markov arrivals, 1 customer, 1 queue", "memoryless queue with 1 customer max", "mean-mean with 1 server"], R`Markovian arrivals and service.`)
            ] }
        ],
        cards: [
          [R`Transition probability \(p_{ij}(t)\) of a continuous-time MC`, R`\(P(X(s + t) = j \mid X(s) = i) = P(X(t) = j \mid X(0) = i)\), independent of \(s\).`],
          [R`\(P(0)\)`, R`The identity matrix.`],
          [R`Poisson process \(p_{ij}(t)\)`, R`\(\frac{(\alpha t)^{j-i}}{(j-i)!}e^{-\alpha t}\), \(j \ge i\).`],
          [R`Distribution of the state occupancy time \(T_i\)`, R`Exponential(\(\nu_i\)): \(P(T_i &gt; t) = e^{-\nu_it}\), mean \(1/\nu_i\). (Memoryless.)`],
          [R`\(\nu_i\) in terms of \(p_{ii}(\delta)\)`, R`\(1 - p_{ii}(\delta) = \nu_i\delta + o(\delta)\): rate of leaving \(i\).`],
          [R`Define \(q_{ij}\) and \(\gamma_{ij}\)`, R`\(q_{ij}\) = P(enter \(j\) upon leaving \(i\)); \(\gamma_{ij} = \nu_iq_{ij}\) = rate of entering \(j\) from \(i\); \(p_{ij}(\delta) = \gamma_{ij}\delta + o(\delta)\).`],
          [R`\(\gamma_{ii}\)`, R`\(-\nu_i\); \(p_{ii}(\delta) - 1 = \gamma_{ii}\delta + o(\delta)\).`],
          [R`\(\gamma_{ij}\) as a limit`, R`\(\lim_{\delta\to0}p_{ij}(\delta)/\delta\); \(\gamma_{ii} = \lim(p_{ii}(\delta) - 1)/\delta\).`],
          [R`Row sums of the rate matrix`, R`\(\sum_j\gamma_{ij} = 0\); \(\sum_{j \ne i}\gamma_{ij} = \nu_i\).`],
          [R`Chapman–Kolmogorov equations (continuous time)`, R`\(\frac{d}{dt}p_j(t) = \sum_i\gamma_{ij}p_i(t)\)`],
          [R`Global balance equations`, R`\(p_j\sum_{i \ne j}\gamma_{ji} = \sum_{i \ne j}\gamma_{ij}p_i\ \forall j\), \(\sum_jp_j = 1\).`],
          [R`Meaning of global balance`, R`At equilibrium, rate of probability flow out of \(j\) = rate of flow into \(j\).`],
          [R`M/M/1 steady state`, R`\(p_j = \rho^j(1 - \rho)\), \(\rho = \lambda/\mu &lt; 1\).`],
          [R`Condition for an M/M/1 steady state`, R`\(\lambda &lt; \mu\).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "birthdeath", title: "Birth–death processes", goal: "p_j = R_j / Σ R_k with R_j = ∏ λ_{i−1}/μ_i.",
            pages: [
              { title: "General birth–death chain", visuals: [{ fig: { type: "bars", labels: ["state 0", "state 1", "state 2"], vals: [0.25, 0.5, 0.25], caption: "The worked example: R = [1, 2, 1] normalized → p = [1/4, 1/2, 1/4]." },
      html: R`Each \(r_j\) says how state \(j\) compares with \(j - 1\): state 1 is twice as likely as 0 (\(r_1 = 2\)), state 2 half as likely as 1 (\(r_2 = 1/2\)).` }], words: R`<p>A birth–death chain models any population that changes by one at a time: customers in a system, packets in a buffer, people infected. Between neighbors \(j - 1\) and \(j\), the only way up is a birth and the only way down is a death, so at steady state the flow up across that "cut" must equal the flow down: \(\lambda_{j-1}p_{j-1} = \mu_jp_j\). Each state's probability is the previous one times the ratio (birth rate below / death rate here).</p>
    <p>If births outweigh deaths so much that the \(R_j\) don't sum to something finite, the population drifts off to infinity and there is no steady state, exactly like M/M/1 with \(\lambda \ge \mu\).</p>
    <p><b>The quantities.</b> \(\lambda_j\) = rate of going up from \(j\) (a "birth"), \(\mu_j\) = rate of going down from \(j\) (a "death"). \(r_j = \lambda_{j-1}/\mu_j\) = how much more (or less) likely state \(j\) is than state \(j - 1\). \(R_j\) = product of those ratios = how likely \(j\) is compared with state 0. Normalizing turns these relative weights into probabilities.</p>
    <p><b>Examples of rates.</b> M/M/1: \(\lambda_j = \lambda\), \(\mu_j = \mu\). M/M/c: \(\mu_j = \min(j, c)\mu\) (each busy server completes at rate \(\mu\)). M/M/1/K: \(\lambda_j = 0\) for \(j \ge K\) (no more room). All solved by the same product formula.</p>`, fig: { type: "chain", states: ["0", "1", "2", "3"], edges: [[0, 1, "λ₀"], [1, 0, "μ₁"], [1, 2, "λ₁"], [2, 1, "μ₂"], [2, 3, "λ₂"], [3, 2, "μ₃"]] },
                html: R`<p>\(\lambda_j\) = birth rate at state \(j\), \(\mu_j\) = death rate at state \(j\). From \(j\) the process can transition only to \(j - 1\) or \(j + 1\), so the GBE \(p_j\sum_{i \ne j}\gamma_{ji} = \sum_{i \ne j}\gamma_{ij}p_i\) becomes \(p_j(\gamma_{j,j-1} + \gamma_{j,j+1}) = \gamma_{j-1,j}p_{j-1} + \gamma_{j+1,j}p_{j+1}\):</p>\[\lambda_jp_j - \mu_{j+1}p_{j+1} = \lambda_{j-1}p_{j-1} - \mu_jp_j\ \ (j &gt; 0), \qquad \lambda_0p_0 = \mu_1p_1.\]<p>So \(\lambda_{j-1}p_{j-1} - \mu_jp_j = K\) (constant) \(\forall j &gt; 0\), and \(K = \lambda_0p_0 - \mu_1p_1 = 0\).</p>` +
                  h.thm("Birth–death steady state", R`\(p_j = \dfrac{\lambda_{j-1}}{\mu_j}p_{j-1} \equiv r_jp_{j-1}\), so \(p_j = r_jr_{j-1}\cdots r_1p_0 = R_jp_0\) with \(R_j = \prod_{i=1}^j r_i\), \(R_0 = 1\). From \(\sum_jp_j = 1 = \sum_jR_jp_0\): \[p_0 = \frac{1}{\sum_{j=0}^\infty R_j}, \qquad p_j = \frac{R_j}{\sum_{k=0}^\infty R_k}\] if the series converges. If \(\sum_kR_k\) does not converge, a stationary PMF does not exist.`) +
                  R`<p>M/M/1 is the special case \(\lambda_j = \lambda\), \(\mu_j = \mu\): \(R_j = \rho^j\), \(\sum R_j = 1/(1 - \rho)\).</p>`,
                steps: [R`<b>Problem.</b> States 0, 1, 2 only. \(\lambda_0 = 2\), \(\lambda_1 = 1\); \(\mu_1 = 1\), \(\mu_2 = 2\). Find the steady state.`, R`\(r_1 = \lambda_0/\mu_1 = 2\), \(r_2 = \lambda_1/\mu_2 = 1/2\). \(R_0 = 1\), \(R_1 = 2\), \(R_2 = 1\).`, R`\(\sum R = 4\).`, R`\(\mathbf p = [1/4,\ 1/2,\ 1/4]\).`] }
            ],
            remember: [R`Birth–death: \(\lambda_{j-1}p_{j-1} = \mu_jp_j\) (cut balance). ✍️`, R`\(r_j = \lambda_{j-1}/\mu_j\), \(R_j = \prod_{i \le j}r_i\), \(R_0 = 1\), \(p_j = R_j/\sum_kR_k\). ✍️`, R`No stationary PMF if \(\sum R_k\) diverges.`],
            check: [
              Q(R`Birth–death: \(p_j = \)…`, R`\(\dfrac{\lambda_{j-1}}{\mu_j}p_{j-1}\)`, [R`\(\dfrac{\mu_j}{\lambda_{j-1}}p_{j-1}\)`, R`\(\dfrac{\lambda_j}{\mu_j}p_{j-1}\)`, R`\(\dfrac{\lambda_{j-1}}{\mu_{j-1}}p_{j-1}\)`], R`Flow up from \(j - 1\) = flow down from \(j\).`),
              TF(R`If \(\sum_kR_k\) diverges, the birth–death chain has no stationary PMF.`, true, R`\(p_0\) would be 0.`),
              Q(R`\(\lambda_j = 1\) for all \(j\), \(\mu_j = j\) (infinite servers). \(R_j = ?\)`, R`\(1/j!\)`, [R`\(1/j\)`, R`\(j!\)`, R`\(1\)`], R`\(\prod 1/i\): the steady state is Poisson(1) (standard teaching).`),
              Q(R`Birth–death chain: from state \(j\) you can go to…`, R`\(j - 1\) or \(j + 1\) only`, [R`any state`, R`\(j + 1\) only`, R`\(0\) or \(j + 1\)`], R`One birth or one death at a time.`)
            ] },

          { id: "embedded", title: "Embedded chains and limiting probabilities", goal: "Jump chain q_ij = γ_ij/ν_i; p_j ∝ π_j/ν_j.",
            pages: [
              { title: "Embedded Markov chain", visuals: [{ fig: { type: "plot", x: [0, 10], y: [-0.3, 1.4], xl: "time t", yl: "state", h: 170, yticks: [[0, "0"], [1, "1"]], fns: [{ f: onPath.f, n: 1000 }], pts: onPath.times.map(function (t, k) { return [t, onPath.states[k + 1], "", "#ffa76b", 4]; }), caption: "Orange dots: the jumps. The embedded chain is just the list of states at the dots: 0, 1, 0, 1, … The flat pieces in between are the occupancy times." },
      html: R`Continuous chain = embedded chain (where it goes) + exponential clocks (how long it stays).` }], words: R`<p>Split the continuous chain into its two ingredients. The <b>embedded chain</b> records only <i>which</i> states are visited, in order, ignoring how long each visit lasts. It is an ordinary discrete-time chain: from \(i\), go to \(j\) with probability \(q_{ij}\), the share of \(i\)'s leaving rate that points to \(j\). The holding times \(T_i\) put the clock back in. The simulation recipe is exactly this: wait, jump, wait, jump.</p>
    <p><b>Reading \(q_{ij}\).</b> When the chain leaves \(i\), the possible jumps "race" each other: the jump to \(j\) wins with probability equal to its rate divided by the total rate, \(\gamma_{ij}/\nu_i\). Example: from state 2 of an M/M/1 queue, up with rate \(\lambda\), down with rate \(\mu\): next state is 3 with probability \(\lambda/(\lambda + \mu)\), 1 with \(\mu/(\lambda + \mu)\). \(q_{ii} = 0\) because "leaving" means going to a different state.</p>`, fig: { type: "flow", steps: ["enter state i", "wait Tᵢ ~ exp(νᵢ)", "jump to j with prob. \\(q_{ij} = \\gamma_{ij}/\\nu_i\\)", "repeat"] },
                html: h.def("Embedded Markov chain", R`For a continuous-time MC with occupancy times \(P(T_i &gt; t) = e^{-\nu_it}\), the embedded MC is the discrete-time MC with the same states. Each time state \(i\) is entered, a \(T_i\) ~ exponential(\(\nu_i\)) is chosen; after \(T_i\) elapses, a new state \(j\) is entered with probability \[q_{ij} = \begin{cases}\dfrac{p_{ij}(\delta)}{\sum_{k \ne i}p_{ik}(\delta)} = \dfrac{\gamma_{ij}\delta}{\sum_{k \ne i}\gamma_{ik}\delta} = \dfrac{\gamma_{ij}}{\nu_i} & i \ne j\\ 0 & \text{else.}\end{cases}\]`) +
                  R`<p><b>Generating (simulating) a continuous-time MC</b>, given the states \(S\), occupancy rates \(\nu_i\) and transition rates \(\gamma_{ij}\): (1) choose an initial state \(i\) with probability \(p_i(0)\); (2) generate the occupancy time \(T_i\) as exponential(\(\nu_i\)); (3) generate the next state \(j\) from \(Q = [q_{ij}]\); (4) repeat from 2 until done.</p>` },
              { title: "Theorem 3", visuals: [{ fig: { type: "bars", labels: ["state 0", "state 1"], vals: [0.5, 0.5], vals2: [0.25, 0.75], legend: ["π (share of visits)", "p (share of time)"], caption: "A chain that alternates 0, 1, 0, 1: half the visits each. But visits to 1 last 3× longer (ν₀ = 1, ν₁ = 1/3), so it spends 3/4 of the time in 1." },
      html: R`Visits vs time: \(\pi\) counts jumps, \(p\) counts seconds. Weight each visit by its mean length to convert.` }], words: R`<p>The embedded chain's \(\pi_j\) is the fraction of <b>visits</b> that go to \(j\). The continuous chain's \(p_j\) is the fraction of <b>time</b> spent in \(j\). They differ because visits have different lengths: a state visited often but left quickly (large \(\nu_j\)) gets little time. So \(p_j\) is \(\pi_j\) weighted by the mean visit length \(1/\nu_j\), then normalized.</p>
    <p>The theorem also guarantees the good news from Lecture 13 carries over: when the embedded chain is irreducible and positive recurrent, the continuous chain has a unique steady state, it solves the global balance equations, and it equals the long-run fraction of time in each state.</p>
    <p><b>Example.</b> A two-state chain alternates 0 → 1 → 0 → …, so the embedded chain visits each state half the time: \(\pi = [1/2, 1/2]\). If visits to 0 last 1 minute on average and visits to 1 last 3 minutes, the chain spends 3 times as long in 1: \(p = [1/4, 3/4]\), which is \(\pi_j/\nu_j\) normalized (\(\nu_0 = 1\), \(\nu_1 = 1/3\)).</p>`, fig: { type: "vs", items: [["embedded → continuous", R`\(p_j = \dfrac{\pi_j/\nu_j}{\sum_k\pi_k/\nu_k}\)`], ["continuous → embedded", R`\(\pi_j = \dfrac{p_j\nu_j}{\sum_kp_k\nu_k}\)`]] },
                html: h.thm("Theorem 3", R`Given a continuous-time MC \(X(t)\) with embedded MC \([q_{ij}]\) with steady-state PMF \(\pi_j\), and \(\sum_k\pi_k/\nu_k &lt; \infty\): if \([q_{ij}]\) is irreducible and positive recurrent, <ol><li>the PMF of \(X(t)\) converges to steady-state values \(\lim_{t\to\infty}p_j(t) = p_j = \dfrac{\pi_j/\nu_j}{\sum_k\pi_k/\nu_k}\ \forall j\);</li><li>the steady-state PMF is the unique solution to the global balance equations for \(X(t)\);</li><li>the long-term fraction of time spent by \(X(t)\) in state \(j\) is \(p_j\).</li></ol>`) +
                  R`<p>Conversely, if \(X(t)\) is irreducible and a solution \(\{p_j\}\) of its GBE exists, the embedded MC has steady-state PMF \(\pi_j = \dfrac{p_j\nu_j}{\sum_kp_k\nu_k}\), provided \(\sum_kp_k\nu_k &lt; \infty\); this convergence indicates the embedded chain is irreducible and positive recurrent.</p>` +
                  h.key(R`\(\pi_j\) counts <b>visits</b> (jumps); \(p_j\) counts <b>time</b>. Weight each visit by its mean length \(1/\nu_j\) to go from \(\pi\) to \(p\).`) }
            ],
            remember: [R`Embedded chain: \(q_{ij} = \gamma_{ij}/\nu_i\) (\(i \ne j\)), \(q_{ii} = 0\). ✍️`, R`Simulate: exponential(\(\nu_i\)) wait, then jump by \(Q\).`, R`Theorem 3: \(p_j = \frac{\pi_j/\nu_j}{\sum_k\pi_k/\nu_k}\); converse \(\pi_j = \frac{p_j\nu_j}{\sum_kp_k\nu_k}\). ✍️`, R`\(p_j\) = long-term fraction of time in \(j\); unique solution of the GBE.`],
            check: [
              Q(R`Embedded chain transition probability \(q_{ij}\) (\(i \ne j\)):`, R`\(\gamma_{ij}/\nu_i\)`, [R`\(\gamma_{ij}\nu_i\)`, R`\(\gamma_{ij}\delta\)`, R`\(\nu_j/\nu_i\)`], R`Rate to \(j\) over total leaving rate.`),
              TF(R`In the embedded chain, \(q_{ii} = 0\).`, true, R`It records jumps; a jump always changes state.`),
              Q(R`Embedded chain \(\pi = [1/2, 1/2]\), \(\nu_0 = 1\), \(\nu_1 = 3\). Fraction of time in state 0?`, "3/4", ["1/2", "1/4", "1/3"], R`\(\frac{1/2}{1/2 + 1/6} = 3/4\).`),
              Q(R`Theorem 3: \(p_j \propto\)…`, R`\(\pi_j/\nu_j\)`, [R`\(\pi_j\nu_j\)`, R`\(\pi_j\)`, R`\(1/\nu_j\)`], R`Visits × mean time per visit.`),
              Q(R`Step 2 of simulating a CTMC is…`, R`draw the occupancy time \(T_i\) ~ exponential(\(\nu_i\))`, [R`draw \(T_i\) uniform on \([0, 1/\nu_i]\)`, R`draw the next state from \(P(t)\)`, R`solve the GBE`], R`Then pick the next state from \(Q\).`),
              Q(R`Embedded-chain \(\pi_j\) vs continuous-time \(p_j\):`, R`\(\pi_j\) = fraction of visits, \(p_j\) = fraction of time`, [R`\(\pi_j\) = fraction of time, \(p_j\) = fraction of visits`, R`they are always equal`, R`\(p_j = \pi_j\nu_j\) exactly`], R`Weight each visit by its mean length \(1/\nu_j\) and normalize.`)
            ] }
        ],
        cards: [
          [R`Birth–death balance relation`, R`\(\lambda_{j-1}p_{j-1} = \mu_jp_j\), \(j &gt; 0\).`],
          [R`Birth–death steady-state PMF`, R`\(p_j = R_j/\sum_kR_k\), \(R_j = \prod_{i=1}^j\lambda_{i-1}/\mu_i\), \(R_0 = 1\).`],
          [R`When does a birth–death chain have no stationary PMF?`, R`When \(\sum_kR_k\) diverges.`],
          [R`Embedded Markov chain`, R`Discrete-time chain of the jumps: \(q_{ij} = \gamma_{ij}/\nu_i\) for \(i \ne j\), 0 else.`],
          [R`How to simulate a continuous-time MC`, R`Pick \(i\) from \(\mathbf p(0)\); wait exponential(\(\nu_i\)); jump to \(j\) w.p. \(q_{ij}\); repeat.`],
          [R`Theorem 3 (continuous-time limiting probabilities)`, R`Embedded chain irreducible, positive recurrent, \(\sum\pi_k/\nu_k &lt; \infty\) ⇒ \(p_j(t) \to p_j = \frac{\pi_j/\nu_j}{\sum_k\pi_k/\nu_k}\), the unique GBE solution and the long-run fraction of time in \(j\).`],
          [R`Embedded steady state from the continuous-time one`, R`\(\pi_j = p_j\nu_j/\sum_kp_k\nu_k\) (if \(\sum p_k\nu_k &lt; \infty\)).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "thm3proof", title: "Why Theorem 3 holds", goal: "Count visits, weight by time, use the law of large numbers.",
            pages: [
              { title: "Fraction of time", words: R`<p>The idea in one sentence: (fraction of time in \(i\)) = (how often you visit \(i\)) × (how long each visit lasts), normalized. The law of large numbers turns "how often" into \(\pi_i\) and "how long" into \(1/\nu_i\).</p>
    <p><b>Steps of the argument.</b> (1) Write the fraction of time in \(i\) as (time in \(i\)) / (total time). (2) Divide top and bottom by the number of jumps \(n\), so each term becomes (fraction of visits to \(k\)) × (average length of a visit to \(k\)). (3) Long run: fraction of visits → \(\pi_k\) (Lecture 13) and average visit length → \(1/\nu_k\) (law of large numbers). (4) Check the answer satisfies the global balance equations, so it is the steady state.</p>`, fig: { type: "flow", steps: ["\\(N_i(n)/n \\to \\pi_i\\)", "mean visit length → \\(1/\\nu_i\\) (SLLN)", "time fraction \\(\\propto \\pi_i/\\nu_i\\)", "satisfies the GBE"] },
                html: R`<p>Consider an irreducible, positive recurrent embedded chain \(X_n\) with TPM \(Q = [q_{ij}]\) and its first \(n\) transitions. \(N_i(n)\) = number of times state \(i\) occurs in the \(n\) transitions; \(T_i(j)\) = occupancy time in state \(i\) on the \(j\)th visit. The fraction of time \(X(t)\) spends in \(i\) is</p>\[p_i \equiv \frac{\text{time in state } i}{\text{time in all states}} = \frac{\sum_{j=1}^{N_i(n)}T_i(j)}{\sum_k\sum_{j=1}^{N_k(n)}T_k(j)} = \frac{\frac{N_i(n)}{n}\cdot\frac{1}{N_i(n)}\sum_{j=1}^{N_i(n)}T_i(j)}{\sum_k\frac{N_k(n)}{n}\cdot\frac{1}{N_k(n)}\sum_{j=1}^{N_k(n)}T_k(j)} \quad (1)\]<p>(multiply and divide by \(N_i(n)\), divide by \(n\)). (Here \(p_i\) is the long-term fraction of time in \(i\), not yet shown to be a steady-state probability.)</p>` +
                  h.why(R`(2) For an ergodic embedded chain, \(N_i(n)/n \to \pi_i\). (3) \(N_i(n) \to \infty\), so by the strong law of large numbers \(\frac{1}{N_i(n)}\sum_jT_i(j) \to E[T_i] = 1/\nu_i\). Substituting into (1): \(p_i = \dfrac{\pi_i/\nu_i}{\sum_k\pi_k/\nu_k} \equiv c\pi_i/\nu_i\). The \(\pi_j\) solve \(\pi_j = \sum_iq_{ij}\pi_i\) (4); put \(q_{ij} = \gamma_{ij}/\nu_i\) and \(\pi_i = \nu_ip_i/c\) into (4): \(\nu_jp_j/c = \sum_i\frac{\gamma_{ij}}{\nu_i}\nu_ip_i/c\), i.e. \(\nu_jp_j = \sum_{i}\gamma_{ij}p_i\): the global balance equations. So the \(p_i\) are their unique solution: the steady-state probabilities of \(X(t)\).`) }
            ],
            remember: [R`Visits: \(N_i(n)/n \to \pi_i\). Mean stay: \(1/\nu_i\) (SLLN). Time fraction \(\propto \pi_i/\nu_i\).`, R`Substituting into \(\pi = \pi Q\) gives \(\nu_jp_j = \sum_{i \ne j}\gamma_{ij}p_i\): the GBE.`],
            check: [
              Q(R`Which theorem makes the average occupancy time converge to \(1/\nu_i\)?`, "the strong law of large numbers", ["the central limit theorem", "Chapman–Kolmogorov", "Slutsky's theorem"], R`Average of iid exponential stays.`),
              TF(R`\(N_i(n)/n\) is the fraction of jumps that land in \(i\), not the fraction of time.`, true, R`Time needs the stay lengths too.`),
              Q(R`Substituting \(p_i \propto \pi_i/\nu_i\) into \(\pi_j = \sum_i q_{ij}\pi_i\) gives…`, "the global balance equations", ["the Chapman–Kolmogorov ODEs", "P(t) = e^{t}", "the Poisson PMF"], R`\(\nu_jp_j = \sum_{i \ne j}\gamma_{ij}p_i\).`)
            ] },

          { id: "twostate", title: "Worked: the two-state chain", goal: "Solve the C-K ODE in closed form (standard teaching).",
            pages: [
              { title: "On–off chain", visuals: [{ fig: { type: "plot", x: [0, 3], y: [0, 1.05], xl: "t", yl: "p₀(t)", fns: [{ f: function (t) { return p0t(0, t); } }, { f: function (t) { return p0t(1, t); }, dash: true }], hlines: [[2 / 3, "β/(α+β) = 2/3"]], caption: "α = 1, β = 2. Solid: start in 0. Dashed: start in 1. The gap to 2/3 shrinks like e^(−3t)." },
      html: R`Steady part + transient part, as a picture.` }], words: R`<p>The solution shows the two parts of every ergodic chain's behavior: a <b>steady part</b> \(\beta/(\alpha + \beta)\) and a <b>transient part</b> that dies out like \(e^{-(\alpha + \beta)t}\). The faster the switching, the faster the chain forgets its start. In the long run the chain is "off" a fraction \(\beta/(\alpha + \beta)\) of the time: the more quickly it is pulled back to 0 (\(\beta\)) relative to being pushed away (\(\alpha\)), the more time it spends there.</p>
    <p><b>The symbols.</b> \(\alpha\) = rate of switching on (0 → 1), \(\beta\) = rate of switching off (1 → 0). Mean off time \(1/\alpha\), mean on time \(1/\beta\). So the fraction of time off is \(\frac{1/\alpha}{1/\alpha + 1/\beta} = \frac{\beta}{\alpha + \beta}\): mean off time over mean cycle time. The transient decays with time constant \(1/(\alpha + \beta)\).</p>`, fig: { type: "chain", states: ["0", "1"], edges: [[0, 1, "α"], [1, 0, "β"]] },
                html: R`<p>Standard teaching example: rate \(\alpha\) from 0 to 1, rate \(\beta\) from 1 to 0 (\(\nu_0 = \alpha\), \(\nu_1 = \beta\), \(\gamma_{00} = -\alpha\), \(\gamma_{11} = -\beta\)).</p>`,
                steps: [R`C-K for state 0: \(\frac{d}{dt}p_0 = \gamma_{00}p_0 + \gamma_{10}p_1 = -\alpha p_0 + \beta(1 - p_0) = \beta - (\alpha + \beta)p_0\).`, R`Solution: \(p_0(t) = \frac{\beta}{\alpha + \beta} + \Big(p_0(0) - \frac{\beta}{\alpha + \beta}\Big)e^{-(\alpha + \beta)t}\).`, R`As \(t \to \infty\): \(p_0 = \frac{\beta}{\alpha + \beta}\), \(p_1 = \frac{\alpha}{\alpha + \beta}\). Check with GBE: \(\alpha p_0 = \beta p_1\) ✓.`, R`Embedded chain: \(q_{01} = q_{10} = 1\) (it alternates), \(\pi = [\frac12, \frac12]\); Theorem 3: \(p_0 = \frac{1/(2\alpha)}{1/(2\alpha) + 1/(2\beta)} = \frac{\beta}{\alpha + \beta}\) ✓.`] }
            ],
            remember: [R`Two-state: \(p_0 = \beta/(\alpha + \beta)\); approach rate \(\alpha + \beta\).`, R`Embedded chain alternates (π = ½, ½); time fractions differ because stays differ.`],
            check: [
              Q(R`Two-state chain, \(\alpha = 1\) (0→1), \(\beta = 4\) (1→0). Long-run fraction of time in state 1?`, "1/5", ["4/5", "1/4", "1/2"], R`\(\alpha/(\alpha + \beta)\).`),
              Q(R`Same chain. \(p_0(t)\) approaches its limit like…`, R`\(e^{-5t}\)`, [R`\(e^{-t}\)`, R`\(e^{-4t}\)`, R`\(e^{-t/5}\)`], R`Rate \(\alpha + \beta\).`),
              TF(R`The embedded chain of a two-state CTMC spends half its jumps in each state.`, true, R`It must alternate.`)
            ] }
        ],
        cards: [
          [R`Why Theorem 3 holds, in one line`, R`Visits to \(i\) ∝ \(\pi_i\); each visit lasts \(1/\nu_i\) on average (SLLN); so time fraction ∝ \(\pi_i/\nu_i\), which satisfies the GBE.`],
          [R`Two-state CTMC (rates α: 0→1, β: 1→0) steady state`, R`\(p_0 = \beta/(\alpha + \beta)\), \(p_1 = \alpha/(\alpha + \beta)\).`]
        ]
      }
    }
  });
})();
