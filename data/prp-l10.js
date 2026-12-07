/* PRP Lecture 10: Random processes I (Lecture10_RandProcI.pptx).
   T1: definition (index set, realization, continuous/discrete time); specifying a RP (joint distributions of
       all orders); mean, autocorrelation, autocovariance, variance, correlation coefficient; stationarity, WSS.
   T2: three special cases (independent values, independent increments, Markov) and the theorem
       "independent increments ⇒ Markov, not conversely"; multiple RPs: independence, cross-correlation,
       orthogonal, cross-covariance, uncorrelated, signal plus noise.
   T3: the random-binary-digits example; worked WSS examples (random-phase sinusoid, X(t) = At; standard teaching).
   Slide notes: the Markov condition needs t_1 < t_2 < … < t_k (implied on the slide); the PDF is ∂^k F/∂x_1…∂x_k.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  Course.lecture("prp", {
    id: "l10", n: 10, title: "Random processes I",
    blurb: "Random processes: realizations, specification by joint distributions, mean, autocorrelation and autocovariance functions, stationarity and wide-sense stationarity, independent increments and Markov processes, cross-correlation of two processes.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "rpdef", title: "What a random process is", goal: "A random function of time: index set, realization, a RV at each t.",
            pages: [
              { title: "Definition", fig: { type: "plot", x: [0, 10], y: [-2.2, 2.2], xl: "t", yl: "X(t, ζ)", fns: [{ f: function (t) { return Math.sin(1.3 * t) + 0.5 * Math.sin(3.1 * t + 1); }, label: "ζ₁" }, { f: function (t) { return 1.2 * Math.cos(0.9 * t + 2) + 0.4 * Math.sin(4 * t); }, label: "ζ₂" }, { f: function (t) { return 0.8 * Math.sin(2.2 * t + 0.5) - 0.6 * Math.cos(0.7 * t); }, label: "ζ₃" }], vlines: [[4, "t_k"]] },
                html: h.def("Random (stochastic) process", R`Let \(\zeta \in S\) be the outcome of some (possibly unspecified) random experiment, and \(X(t, \zeta)\) a time-dependent function for outcome \(\zeta\), \(t \in I\). <ul><li>\(I\) is the <b>index set</b>.</li><li>\(\{X(t, \zeta), t \in I\}\) is a <b>random process</b> or <b>stochastic process</b>.</li><li>The graph of \(X(t, \zeta)\) vs \(t\) for a fixed \(\zeta\) is a <b>realization</b> of the process.</li></ul> Continuous \(I\) → continuous-time RP; countable \(I\) → discrete-time RP.`) +
                  R`<p>The figure shows three realizations for three \(\zeta\)'s. At any given \(t_k\), \(X(t_k, \zeta)\) is a <b>random variable</b>. \(X(t_1)\) and \(X(t_2)\) have joint statistics and are not necessarily independent.</p>` +
                  h.key(R`Fix \(\zeta\): a function of time (a realization). Fix \(t\): a random variable. Fix both: a number.`) }
            ],
            remember: [R`RP: \(\{X(t, \zeta), t \in I\}\), \(\zeta \in S\), \(I\) = index set. ✍️`, R`Realization: \(X(t, \zeta)\) vs \(t\) for a fixed \(\zeta\). ✍️`, R`Fixed \(t\): a RV. Continuous \(I\): continuous-time; countable \(I\): discrete-time.`],
            check: [
              Q(R`For a fixed outcome \(\zeta\), \(X(t, \zeta)\) as a function of \(t\) is…`, "a realization of the process", ["a random variable", "the mean function", "the index set"], R`One sample path.`),
              Q(R`For a fixed time \(t_k\), \(X(t_k, \zeta)\) is…`, "a random variable", ["a realization", "a deterministic number", "a random process"], R`It depends on the random outcome.`),
              TF(R`A random process with a countable index set is a discrete-time random process.`, true, R`E.g. \(I = \{1, 2, 3, \dots\}\).`),
              TF(R`\(X(t_1)\) and \(X(t_2)\) are always independent.`, false, R`They have joint statistics; generally dependent.`),
              Q(R`The set \(I\) of allowed times is called…`, "the index set", ["the sample space", "the realization", "the support"], R`\(t \in I\).`)
            ] },

          { id: "moments", title: "Mean, autocorrelation, autocovariance", goal: "Define the first- and second-order statistics of a RP.",
            pages: [
              { title: "Specifying a random process", fig: { type: "html", html: R`<div class="formula">\[F_{X_1..X_k}(x_1..x_k) = P\big(X(t_1) \le x_1, \dots, X(t_k) \le x_k\big)\]</div>` },
                html: R`<p>RPs are specified by joint CDFs, PDFs and PMFs of samples \(X_i = X(t_i)\):</p>\[f_{X_1..X_k}(x_1..x_k) = \frac{\partial^k}{\partial x_1\cdots\partial x_k}F_{X_1..X_k}(x_1..x_k)\ \ (\text{continuous}), \qquad P_{X_1..X_k}(x_1..x_k) = P(X_1 = x_1, \dots, X_k = x_k)\ \ (\text{discrete}).\]<p>In general, a <b>full specification requires all joint distributions of all orders</b> (every \(k\), every choice of times).</p>` },
              { title: "The moment functions", fig: { type: "grid", colLabels: ["Function", "Definition"], rows: [
                  ["Mean", R`\(m_X(t) = E(X(t)) = \int x f_{X(t)}(x)\,dx\)`],
                  ["Autocorrelation", R`\(R_X(t_1, t_2) = E(X(t_1)X(t_2))\)`],
                  ["Autocovariance", R`\(C_X(t_1, t_2) = E\{[X(t_1) - m_X(t_1)][X(t_2) - m_X(t_2)]\}\)`],
                  ["Variance", R`\(\mathrm{Var}(X(t)) = C_X(t, t)\)`],
                  ["Corr. coefficient", R`\(\rho_X(t_1, t_2) = \dfrac{C_X(t_1, t_2)}{\sqrt{C_X(t_1, t_1)C_X(t_2, t_2)}}\)`]] },
                html: h.def("Mean function", R`\(m_X(t) = E(X(t)) = \int_{-\infty}^{\infty}x f_{X(t)}(x)\,dx\). In general the mean is time-varying.`) +
                  h.def("Autocorrelation function", R`\(R_X(t_1, t_2) = E(X(t_1)X(t_2)) = \iint xy\,f_{X(t_1)X(t_2)}(x, y)\,dx\,dy\). It depends on both \(t_1\) and \(t_2\): e.g. \(R_X(1, 2)\) may not equal \(R_X(11, 12)\).`) +
                  h.def("Autocovariance function", R`\(C_X(t_1, t_2) = E\{[X(t_1) - m_X(t_1)][X(t_2) - m_X(t_2)]\} = R_X(t_1, t_2) - m_X(t_1)m_X(t_2)\).`) +
                  R`<p>Note \(\mathrm{Var}(X(t)) = E([X(t) - m_X(t)]^2) = C_X(t, t)\). Correlation coefficient: \(\rho_X(t_1, t_2) = C_X(t_1, t_2)/\sqrt{C_X(t_1, t_1)C_X(t_2, t_2)}\).</p>` +
                  h.key(R`\(m_X(t)\) is only a first-order statistic; \(R_X, C_X, \rho_X\) are only second-order statistics. They do <b>not</b> completely specify the RP, except in exceptional cases (e.g. Gaussian processes, standard teaching).`) }
            ],
            remember: [R`Full specification: all joint distributions of all orders. ✍️`, R`\(m_X(t) = E X(t)\); \(R_X(t_1, t_2) = E[X(t_1)X(t_2)]\). ✍️`, R`\(C_X(t_1, t_2) = R_X(t_1, t_2) - m_X(t_1)m_X(t_2)\); \(\mathrm{Var}X(t) = C_X(t, t)\). ✍️`, R`\(\rho_X(t_1, t_2) = C_X(t_1, t_2)/\sqrt{C_X(t_1, t_1)C_X(t_2, t_2)}\). ✍️`, R`Mean: 1st order; \(R, C, \rho\): 2nd order. Not a full specification.`],
            check: [
              Q(R`\(C_X(t_1, t_2) = \)…`, R`\(R_X(t_1, t_2) - m_X(t_1)m_X(t_2)\)`, [R`\(R_X(t_1, t_2) - m_X(t_1 - t_2)\)`, R`\(R_X(t_1, t_2) + m_X(t_1)m_X(t_2)\)`, R`\(R_X(t_1, t_2)/(m_X(t_1)m_X(t_2))\)`], R`Covariance = correlation − product of means.`),
              Q(R`\(\mathrm{Var}(X(t))\) in terms of the autocovariance:`, R`\(C_X(t, t)\)`, [R`\(C_X(0, t)\)`, R`\(R_X(t, t)\)`, R`\(C_X(t, 0)\)`], R`Set \(t_1 = t_2 = t\).`),
              TF(R`The mean and autocorrelation functions completely specify any random process.`, false, R`Only second-order statistics; full specification needs all orders.`),
              Q(R`\(R_X(t, t) = \)…`, R`\(E(X(t)^2)\)`, [R`\(\mathrm{Var}(X(t))\)`, R`\(m_X(t)^2\)`, R`\(1\)`], R`The second moment at time \(t\).`),
              TF(R`The mean function \(m_X(t)\) may change with \(t\).`, true, R`In general it's time-varying.`),
              Q(R`\(m_X(t) = 2\) for all \(t\), \(R_X(t_1, t_2) = 4 + e^{-|t_1 - t_2|}\). \(\mathrm{Var}(X(t)) = ?\)`, "1", ["5", "4", "3"], R`\(C_X(t, t) = 5 - 4\).`)
            ] },

          { id: "stationary", title: "Stationarity and WSS", goal: "Define strict-sense and wide-sense stationarity.",
            pages: [
              { title: "Stationary", fig: { type: "flow", steps: ["shift every time by τ", "all joint CDFs unchanged", "⇒ constant mean and variance", "⇒ R, C depend only on t₂ − t₁"] },
                html: h.def("Stationary random process", R`\(X(t)\) is stationary if \[F_{X(t_1),\dots,X(t_k)}(x_1, \dots, x_k) = F_{X(t_1 + \tau),\dots,X(t_k + \tau)}(x_1, \dots, x_k) \quad \forall\tau, k \text{ and } t_1, \dots, t_k.\] The underlying distribution is time-invariant.`) +
                  R`<p>Consequences: \(F_{X(t)}(x) = F_{X(t+\tau)}(x) = F_X(x)\) for all \(\tau, t\), so \(m_X(t) = m\) and \(\mathrm{Var}(X(t)) = \sigma^2\) for all \(t\). And \(F_{X(t_1),X(t_2)}(x_1, x_2) = F_{X(0),X(t_2 - t_1)}(x_1, x_2)\), so \[R_X(t_1, t_2) = R_X(t_2 - t_1), \qquad C_X(t_1, t_2) = C_X(t_2 - t_1) \quad \forall t_1, t_2:\] the second-order stats depend only on the interval, not the times.</p>` },
              { title: "Wide-sense stationary", fig: { type: "vs", items: [["Stationary (strict)", "all joint distributions of all orders shift-invariant"], ["WSS", R`\(m_X(t) = m\) and \(C_X(t_1, t_2) = C_X(t_2 - t_1)\)`]] },
                html: h.def("Wide-sense stationary (WSS)", R`If \(m_X(t) = m\ \forall t\) and \(C_X(t_1, t_2) = C_X(t_2 - t_1)\ \forall t_1, t_2\) (or equivalently \(R_X(t_1, t_2) = R_X(t_2 - t_1)\)), \(X(t)\) is called wide-sense stationary or WSS.`) +
                  R`<p>WSS is usually easier to verify than full stationarity: only the mean and one second-order function are checked.</p>` +
                  h.key(R`Stationary ⇒ WSS (if the second moments exist). WSS ⇏ stationary in general (standard teaching: it is enough for Gaussian processes).`) }
            ],
            remember: [R`Stationary: \(F_{X(t_1)..X(t_k)} = F_{X(t_1 + \tau)..X(t_k + \tau)}\ \forall\tau, k, t_1..t_k\). ✍️`, R`⇒ constant mean and variance; \(R_X, C_X\) depend only on \(t_2 - t_1\).`, R`WSS: \(m_X(t) = m\) and \(C_X(t_1, t_2) = C_X(t_2 - t_1)\) (or \(R_X\)). ✍️`, R`Stationary ⇒ WSS; not the reverse in general.`],
            check: [
              Q(R`A process is WSS if…`, R`its mean is constant and \(C_X(t_1, t_2)\) depends only on \(t_2 - t_1\)`, [R`all its joint distributions are shift-invariant`, R`its mean is 0`, R`\(X(t_1), X(t_2)\) are independent for \(t_1 \ne t_2\)`], R`Two conditions: first and second order.`),
              TF(R`Every stationary process (with finite second moments) is WSS.`, true, R`Shift-invariant distributions give constant mean and \(R_X(t_2 - t_1)\).`),
              TF(R`Every WSS process is stationary.`, false, R`WSS checks only first and second order.`),
              TF(R`For a stationary process, \(R_X(1, 2) = R_X(11, 12)\).`, true, R`Same interval.`),
              Q(R`\(m_X(t) = 3\), \(R_X(t_1, t_2) = 9 + e^{-|t_2 - t_1|}\). Is \(X\) WSS?`, "Yes", ["No: R isn't constant", "No: the mean isn't 0", "Only if X is Gaussian"], R`Constant mean; \(R_X\) depends only on the interval.`),
              Q(R`\(m_X(t) = t\). Can \(X\) be WSS?`, "No", ["Yes, if R_X depends only on t₂ − t₁", "Yes, always", "Only if it is Gaussian"], R`WSS needs a constant mean.`)
            ] }
        ],
        cards: [
          [R`Define a random (stochastic) process`, R`\(\{X(t, \zeta), t \in I\}\): a time-dependent function \(X(t, \zeta)\) for each outcome \(\zeta \in S\); \(I\) is the index set.`],
          [R`Define a realization`, R`The graph of \(X(t, \zeta)\) vs \(t\) for a fixed \(\zeta\).`],
          [R`Continuous-time vs discrete-time RP`, R`Continuous index set vs countable index set.`],
          [R`\(X(t_k, \zeta)\) for fixed \(t_k\) is…`, R`a random variable`],
          [R`How is a random process fully specified?`, R`By all joint distributions of all orders: \(F(x_1..x_k) = P(X(t_1) \le x_1, \dots, X(t_k) \le x_k)\) for all \(k\), \(t_i\).`],
          [R`Mean function`, R`\(m_X(t) = E(X(t)) = \int x f_{X(t)}(x)dx\)`],
          [R`Autocorrelation function`, R`\(R_X(t_1, t_2) = E(X(t_1)X(t_2))\)`],
          [R`Autocovariance function`, R`\(C_X(t_1, t_2) = E\{[X(t_1) - m_X(t_1)][X(t_2) - m_X(t_2)]\} = R_X(t_1, t_2) - m_X(t_1)m_X(t_2)\)`],
          [R`Variance of \(X(t)\) from \(C_X\)`, R`\(C_X(t, t)\)`],
          [R`Correlation coefficient of a RP`, R`\(\rho_X(t_1, t_2) = C_X(t_1, t_2)/\sqrt{C_X(t_1, t_1)C_X(t_2, t_2)}\)`],
          [R`Order of \(m_X\) and of \(R_X, C_X, \rho_X\)`, R`First order; second order. They don't fully specify the RP except in exceptional cases.`],
          [R`Define a stationary random process`, R`\(F_{X(t_1)..X(t_k)}(x_1..x_k) = F_{X(t_1 + \tau)..X(t_k + \tau)}(x_1..x_k)\) for all \(\tau\), \(k\), \(t_1..t_k\).`],
          [R`Consequences of stationarity`, R`\(m_X(t) = m\), \(\mathrm{Var}X(t) = \sigma^2\), \(R_X(t_1, t_2) = R_X(t_2 - t_1)\), \(C_X(t_1, t_2) = C_X(t_2 - t_1)\).`],
          [R`Define wide-sense stationary (WSS)`, R`\(m_X(t) = m\ \forall t\) and \(C_X(t_1, t_2) = C_X(t_2 - t_1)\ \forall t_1, t_2\) (or \(R_X\)).`],
          [R`Stationary vs WSS`, R`Stationary ⇒ WSS; WSS ⇏ stationary. WSS is easier to verify.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "special", title: "Independent increments and Markov processes", goal: "Three special cases and the theorem linking them.",
            pages: [
              { title: "Three interesting special cases", fig: { type: "tiles", items: [["1", "all X(t) independent", "e.g. white noise"], ["2", "independent increments", "Wiener, Poisson"], ["3", "Markov", "future ⫫ past | present"]] },
                html: R`<ol><li><b>All \(X(t)\) independent</b>, e.g. white noise.</li><li><b>Independent increments</b>: \(X(t_2) - X(t_1)\), \(X(t_3) - X(t_2)\), \(X(t_4) - X(t_3)\), … are independent (for \(t_1 &lt; t_2 &lt; t_3 &lt; \cdots\)). E.g. the Wiener process and the Poisson process.</li><li><b>Markov</b>: \(X(t_k)\) depends only on \(X(t_{k-1})\).</li></ol>` +
                  h.def("Markov process", R`For \(t_1 &lt; t_2 &lt; \cdots &lt; t_k\): \[F_{X(t_k)}\big(x_k \mid X(t_{k-1}) = x_{k-1}, \dots, X(t_1) = x_1\big) = F_{X(t_k)}\big(x_k \mid X(t_{k-1}) = x_{k-1}\big).\] The future of the process given the present is independent of the past.`) },
              { title: "The theorem", fig: { type: "vs", items: [["True", "Independent increments ⇒ Markov"], ["False", "Markov ⇏ independent increments"]] },
                html: h.thm("Independent increments and Markov", R`Independent increments ⇒ Markov. Markov ⇏ independent increments.`) +
                  h.why(R`(Standard teaching.) With independent increments, \(X(t_k) = X(t_{k-1}) + [X(t_k) - X(t_{k-1})]\), and the increment is independent of \(X(t_1), \dots, X(t_{k-1})\) (those are built from earlier increments, given a fixed start). So once \(X(t_{k-1})\) is known, the earlier values add nothing. Converse fails: e.g. a Markov chain whose next step depends on the current state (like "jump toward 0") has increments that depend on the present value.`) }
            ],
            remember: [R`Special cases: independent values (white noise); independent increments (Wiener, Poisson); Markov.`, R`Markov: \(F(x_k \mid x_{k-1}, \dots, x_1) = F(x_k \mid x_{k-1})\), \(t_1 &lt; \cdots &lt; t_k\). ✍️`, R`Independent increments ⇒ Markov; Markov ⇏ independent increments. ✍️`],
            check: [
              TF(R`Every process with independent increments is Markov.`, true, R`The theorem.`),
              TF(R`Every Markov process has independent increments.`, false, R`The converse fails.`),
              Q(R`Which is an example of a process with independent increments?`, "the Poisson process", ["white noise filtered by a lowpass filter", "a random-phase sinusoid", "any WSS process"], R`Wiener and Poisson (slide).`),
              Q(R`The Markov property says…`, "given the present, the future is independent of the past", ["the future is independent of the present", "all samples are independent", "increments are identically distributed"], R`Condition on the most recent value only.`),
              Q(R`White noise (as on the slide) is an example of…`, R`all \(X(t)\) independent`, [R`a Wiener process`, R`independent increments but dependent values`, R`a non-Markov process`], R`Special case 1.`)
            ] },

          { id: "multiple", title: "Two random processes", goal: "Cross-correlation, cross-covariance, orthogonal, uncorrelated, independent.",
            pages: [
              { title: "Definitions", fig: { type: "grid", colLabels: ["", "Definition", "= 0 for all t₁, t₂ means"], rows: [
                  ["Cross-correlation", R`\(R_{X,Y}(t_1, t_2) = E(X(t_1)Y(t_2))\)`, "orthogonal"],
                  ["Cross-covariance", R`\(C_{X,Y}(t_1, t_2) = R_{X,Y}(t_1, t_2) - m_X(t_1)m_Y(t_2)\)`, "uncorrelated"]] },
                html: R`<p>The joint behavior of multiple RPs is described by all joint PDFs of all orders.</p>` +
                  h.def("Independent processes", R`\(X(t)\) and \(Y(t)\) are independent if the vector RVs \([X(t_1), \dots, X(t_k)]\) and \([Y(t_1'), \dots, Y(t_j')]\) are independent for all \(k, j, t_i, t_i'\).`) +
                  h.def("Cross-correlation, orthogonal", R`\(R_{X,Y}(t_1, t_2) \equiv E(X(t_1)Y(t_2))\). If \(R_{X,Y}(t_1, t_2) = 0\ \forall t_1, t_2\), \(X(t)\) and \(Y(t)\) are <b>orthogonal</b>.`) +
                  h.def("Cross-covariance, uncorrelated", R`\(C_{X,Y}(t_1, t_2) = E\{(X(t_1) - m_X(t_1))(Y(t_2) - m_Y(t_2))\} = R_{X,Y}(t_1, t_2) - m_X(t_1)m_Y(t_2)\). If \(C_{X,Y}(t_1, t_2) = 0\ \forall t_1, t_2\), \(X(t)\) and \(Y(t)\) are <b>uncorrelated</b>.`) },
              { title: "Example: signal plus noise", fig: { type: "flow", steps: ["\\(Y(t) = X(t) + N(t)\\)", "\\(R_{X,Y} = R_X + E[X(t_1)N(t_2)]\\)", "X, N independent: \\(R_X + m_Xm_N\\)", "zero-mean noise: \\(R_X\\)"] },
                html: R`\[R_{X,Y}(t_1, t_2) = E\big(X(t_1)[X(t_2) + N(t_2)]\big) = R_X(t_1, t_2) + E\big(X(t_1)N(t_2)\big).\]<p>If \(X(t)\) and \(N(t)\) are independent: \(R_{X,Y}(t_1, t_2) = R_X(t_1, t_2) + m_X(t_1)m_N(t_2)\). If also \(m_N(t_2) = 0\ \forall t_2\): \(R_{X,Y}(t_1, t_2) = R_X(t_1, t_2)\).</p>` }
            ],
            remember: [R`Independent RPs: every finite set of \(X\) samples is independent of every finite set of \(Y\) samples. ✍️`, R`\(R_{X,Y}(t_1, t_2) = E[X(t_1)Y(t_2)]\); \(\equiv 0\) ⇒ orthogonal. ✍️`, R`\(C_{X,Y} = R_{X,Y} - m_X(t_1)m_Y(t_2)\); \(\equiv 0\) ⇒ uncorrelated. ✍️`, R`\(Y = X + N\), independent, zero-mean noise ⇒ \(R_{X,Y} = R_X\).`],
            check: [
              Q(R`\(R_{X,Y}(t_1, t_2) = 0\) for all \(t_1, t_2\) means \(X, Y\) are…`, "orthogonal", ["uncorrelated", "independent", "jointly stationary"], R`Cross-correlation zero.`),
              Q(R`\(C_{X,Y}(t_1, t_2) = 0\) for all \(t_1, t_2\) means \(X, Y\) are…`, "uncorrelated", ["orthogonal", "independent", "Markov"], R`Cross-covariance zero.`),
              Q(R`\(Y = X + N\), \(X, N\) independent, \(m_N = 0\). \(R_{X,Y}(t_1, t_2) = ?\)`, R`\(R_X(t_1, t_2)\)`, [R`\(R_X + R_N\)`, R`\(0\)`, R`\(R_N(t_1, t_2)\)`], R`The cross term \(m_Xm_N = 0\).`),
              TF(R`If \(m_X(t) = 0\) for all \(t\), orthogonal and uncorrelated mean the same thing for \(X, Y\).`, true, R`\(C_{X,Y} = R_{X,Y}\) when one mean is 0.`),
              TF(R`Independent processes are uncorrelated.`, true, R`\(E[X(t_1)Y(t_2)] = m_X(t_1)m_Y(t_2)\).`)
            ] }
        ],
        cards: [
          [R`Three special cases of RPs`, R`(1) all \(X(t)\) independent (white noise); (2) independent increments (Wiener, Poisson); (3) Markov.`],
          [R`Independent increments`, R`\(X(t_2) - X(t_1), X(t_3) - X(t_2), \dots\) independent for \(t_1 &lt; t_2 &lt; \cdots\).`],
          [R`Define a Markov process`, R`\(F_{X(t_k)}(x_k \mid X(t_{k-1}) = x_{k-1}, \dots, X(t_1) = x_1) = F_{X(t_k)}(x_k \mid X(t_{k-1}) = x_{k-1})\), \(t_1 &lt; \cdots &lt; t_k\).`],
          [R`Markov property in words`, R`The future of the process given the present is independent of the past.`],
          [R`Theorem: independent increments vs Markov`, R`Independent increments ⇒ Markov; Markov ⇏ independent increments.`],
          [R`Independence of two RPs`, R`\([X(t_1)..X(t_k)]\) and \([Y(t_1')..Y(t_j')]\) independent for all \(k, j, t_i, t_i'\).`],
          [R`Cross-correlation; orthogonal`, R`\(R_{X,Y}(t_1, t_2) = E(X(t_1)Y(t_2))\); orthogonal if \(\equiv 0\).`],
          [R`Cross-covariance; uncorrelated`, R`\(C_{X,Y}(t_1, t_2) = R_{X,Y}(t_1, t_2) - m_X(t_1)m_Y(t_2)\); uncorrelated if \(\equiv 0\).`],
          [R`\(R_{X,Y}\) for \(Y = X + N\), \(X, N\) independent`, R`\(R_X(t_1, t_2) + m_X(t_1)m_N(t_2)\); \(= R_X\) if \(m_N = 0\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "binary", title: "Example: random binary digits", goal: "A uniform number in [0, 1] = a sequence of fair coin flips.",
            pages: [
              { title: "Bits of ζ", fig: { type: "grid", colLabels: ["ζ", "X(1)", "X(2)", "X(3)", "X(4)"], rows: [["1/2", 1, 0, 0, 0], ["1/4", 0, 1, 0, 0], ["5/8", 1, 0, 1, 0]] },
                html: R`<p>\(\zeta \sim U[0, 1]\), written in binary \(\zeta = \sum_{i=1}^\infty b_i2^{-i}\) (i.e. \(\zeta = .b_1b_2b_3\ldots\)). Define the discrete-time process \(X(n, \zeta) \equiv b_n\).</p><p>Thus \(X(n, \tfrac12) = 10000\ldots\), \(X(n, \tfrac14) = 01000\ldots\), and \[P(X(1, \zeta) = 1) = P(\tfrac12 \le \zeta &lt; 1) = \tfrac12, \qquad P(X(1, \zeta) = 1, X(2, \zeta) = 0) = P(\tfrac12 \le \zeta &lt; \tfrac34) = \tfrac14.\] In general, P(a particular \(k\)-bit sequence) \(= 2^{-k}\).</p>` +
                  h.key(R`Picking \(\zeta\) in \([0, 1]\) ↔ picking binary bits randomly, i.e. independent Bernoulli trials with \(p = 0.5\).`) }
            ],
            remember: [R`\(X(n, \zeta) = b_n\), the \(n\)-th binary digit of a uniform \(\zeta\).`, R`Any particular \(k\)-bit sequence has probability \(2^{-k}\): iid Bernoulli(½).`],
            check: [
              Q(R`\(P(X(1) = 0, X(2) = 1, X(3) = 1)\) for the binary-digits process:`, "1/8", ["1/2", "1/4", "3/8"], R`\(2^{-3}\): \(\zeta \in [3/8, 1/2)\).`),
              Q(R`\(X(n, \tfrac34) = \)…`, "11000…", ["01100…", "10000…", "11100…"], R`\(3/4 = .11\) in binary.`),
              TF(R`The bits \(X(1), X(2), \dots\) of a uniform \(\zeta\) are independent Bernoulli(½) trials.`, true, R`Each \(k\)-bit pattern has probability \(2^{-k}\).`)
            ] },

          { id: "wssex", title: "Worked: checking WSS", goal: "Compute m_X and R_X and test the two conditions.",
            pages: [
              { title: "Random-phase sinusoid (standard teaching)", fig: { type: "plot", x: [0, 10], y: [-1.3, 1.3], xl: "t", fns: [{ f: function (t) { return Math.cos(1.5 * t); }, label: "Θ = 0" }, { f: function (t) { return Math.cos(1.5 * t + 2); }, label: "Θ = 2" }, { f: function (t) { return Math.cos(1.5 * t + 4.2); }, label: "Θ = 4.2" }] },
                html: R`<p>Not on the slides, but the classic exam check.</p>`,
                steps: [R`<b>Problem.</b> \(X(t) = A\cos(\omega t + \Theta)\), \(A, \omega\) constants, \(\Theta \sim U[0, 2\pi)\). Is \(X\) WSS?`, R`Mean: \(m_X(t) = \frac{A}{2\pi}\int_0^{2\pi}\cos(\omega t + \theta)\,d\theta = 0\) (integral over a full period). Constant ✓.`, R`\(R_X(t_1, t_2) = A^2E[\cos(\omega t_1 + \Theta)\cos(\omega t_2 + \Theta)] = \frac{A^2}{2}E[\cos(\omega(t_1 - t_2)) + \cos(\omega(t_1 + t_2) + 2\Theta)]\).`, R`The second term averages to 0, so \(R_X(t_1, t_2) = \frac{A^2}{2}\cos(\omega(t_2 - t_1))\): depends only on \(t_2 - t_1\) ✓. WSS. Variance \(R_X(0) = A^2/2\).`] },
              { title: "A non-stationary example", fig: { type: "plot", x: [0, 5], y: [-3, 3], xl: "t", fns: [{ f: function (t) { return 0.5 * t; }, label: "A = 0.5" }, { f: function (t) { return -0.3 * t; }, label: "A = −0.3" }, { f: function (t) { return 0.2 * t; }, label: "A = 0.2" }] },
                html: R`<p>Realizations are straight lines through the origin with random slope.</p>`,
                steps: [R`<b>Problem.</b> \(X(t) = At\), \(A\) a RV with \(E(A) = 0\), \(E(A^2) = 1\). Is \(X\) WSS?`, R`\(m_X(t) = tE(A) = 0\): constant ✓.`, R`\(R_X(t_1, t_2) = t_1t_2E(A^2) = t_1t_2\). Depends on the times, not just the interval ✗.`, R`Not WSS (and not stationary): the variance \(t^2\) grows with time.`] }
            ],
            remember: [R`Random-phase sinusoid: \(m_X = 0\), \(R_X = \frac{A^2}{2}\cos(\omega(t_2 - t_1))\): WSS.`, R`\(X(t) = At\): \(R_X = t_1t_2E(A^2)\): not WSS.`, R`To check WSS: is \(m_X\) constant? Is \(R_X\) a function of \(t_2 - t_1\) only?`],
            check: [
              Q(R`\(X(t) = A\cos(\omega t + \Theta)\), \(\Theta \sim U[0, 2\pi)\). \(R_X(\tau) = ?\)`, R`\(\frac{A^2}{2}\cos\omega\tau\)`, [R`\(A^2\cos\omega\tau\)`, R`\(\frac{A^2}{2}\)`, R`\(\frac{A}{2}\cos\omega\tau\)`], R`The \(2\Theta\) term averages out.`),
              TF(R`\(X(t) = At\) with random \(A\), \(E A = 0\), is WSS because its mean is constant.`, false, R`\(R_X = t_1t_2E(A^2)\) isn't a function of the interval.`),
              Q(R`\(X(t) = A\cos(\omega t)\) with random \(A\) (\(E A = 0\), \(E A^2 = 1\)) and NO random phase. \(R_X(t_1, t_2) = ?\)`, R`\(\cos\omega t_1\cos\omega t_2\)`, [R`\(\frac12\cos\omega(t_2 - t_1)\)`, R`\(\cos\omega(t_2 - t_1)\)`, R`\(0\)`], R`Not a function of \(t_2 - t_1\) alone: not WSS.`)
            ] }
        ],
        cards: [
          [R`Binary-digits process \(X(n, \zeta) = b_n\)`, R`Bits of a uniform \(\zeta\): iid Bernoulli(½); each \(k\)-bit pattern has probability \(2^{-k}\).`],
          [R`Mean and autocorrelation of \(A\cos(\omega t + \Theta)\), \(\Theta \sim U[0, 2\pi)\)`, R`\(m_X = 0\); \(R_X(\tau) = \frac{A^2}{2}\cos\omega\tau\): WSS.`],
          [R`How to check WSS`, R`(1) \(m_X(t)\) constant; (2) \(R_X(t_1, t_2)\) (or \(C_X\)) depends only on \(t_2 - t_1\).`]
        ]
      }
    }
  });
})();
