/* PRP Lecture 12: Ergodicity (Lecture12_Ergodicity.pptx).
   T1: ensemble vs time averages, ergodic processes, X(t) = A (WSS, not ergodic); the time average is unbiased,
       its variance formula, mean ergodicity; Slutsky's theorem and sufficient conditions.
   T2: worked examples (white noise, random telegraph signal); discrete-time version; ergodicity of the autocorrelation.
   T3: deriving Var(⟨X⟩_T): the strip change of variables.
   Slide fixes: the "simpler version" one-sided integral runs over [0, 2T] (the slide shows [0, T] with 1 − u/2T);
   the sufficient condition (a) needs ∫|C_X| < ∞.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  var STRIP = R`<svg class="fg-plot" viewBox="0 0 300 240"><g stroke="#8f98a9" stroke-width="1.2"><line x1="20" y1="120" x2="285" y2="120"/><line x1="150" y1="230" x2="150" y2="10"/></g>` +
    R`<rect x="70" y="40" width="160" height="160" fill="none" stroke="#7fa8ff" stroke-width="2"/>` +
    R`<line x1="50" y1="220" x2="250" y2="20" stroke="#8f98a9" stroke-dasharray="4 4"/>` +
    R`<polygon points="150,200 160,200 230,130 230,120" fill="#ffa76b55" stroke="#ffa76b"/>` +
    R`<text x="236" y="125" class="fg-note">t₁ − t₂ = u</text><text x="236" y="114" class="fg-note">T</text><text x="58" y="114" class="fg-note">−T</text>` +
    R`<text x="242" y="32" class="fg-note">t₁ = t₂</text><text x="276" y="135" class="fg-note">t₁</text><text x="156" y="18" class="fg-note">t₂</text>` +
    R`<text x="160" y="222" class="fg-note">strip length ∝ 2T − |u|</text></svg>`;

  Course.lecture("prp", {
    id: "l12", n: 12, title: "Ergodicity",
    blurb: "Ensemble averages vs time averages, ergodic processes, the time average as an estimator of the mean, mean ergodicity (variance criterion, Slutsky's theorem, sufficient conditions), discrete time, and ergodicity of the autocorrelation.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "averages", title: "Ensemble vs time averages", goal: "Two ways to average; ergodic = they agree.",
            pages: [
              { title: "Two kinds of average", fig: { type: "plot", x: [0, 10], y: [-2.2, 2.2], xl: "t", fns: [{ f: function (t) { return Math.sin(1.1 * t) + 0.4 * Math.sin(3 * t); }, label: "ξ₁" }, { f: function (t) { return Math.cos(0.8 * t + 1) - 0.5 * Math.sin(2.3 * t); }, label: "ξ₂" }, { f: function (t) { return 0.9 * Math.sin(1.7 * t + 2); }, label: "ξ₃" }], vlines: [[3, "tᵢ: ensemble average across"]] },
                html: h.def("Ensemble average", R`Taken over different realizations of the process at a fixed time, e.g. \(\hat m_X(t) = \frac1N\sum_{i=1}^N X(t, \xi_i)\).`) +
                  h.def("Time average", R`Taken over one realization over a time interval, e.g. \(\langle X(t)\rangle_T = \dfrac{1}{2T}\displaystyle\int_{-T}^{T}X(t, \xi)\,dt\).`) +
                  h.def("Ergodic process", R`A process whose time average converges to the ensemble average.`) +
                  R`<p>E.g. the strong law of large numbers: \(P\big[\lim_{n\to\infty}\frac1n\sum_{i=1}^n X_i = E(X)\big] = 1\) if the \(X_i\) are iid. The left side is a time average, \(E(X)\) the true (ensemble) average: an iid sequence is ergodic in the mean.</p>` },
              { title: "A WSS process that is not ergodic", fig: { type: "plot", x: [0, 10], y: [-2, 2], xl: "t", fns: [{ f: function () { return 1.2; }, label: "A = 1.2" }, { f: function () { return -0.5; }, label: "A = −0.5" }, { f: function () { return 0.3; }, label: "A = 0.3" }] },
                html: R`<p><b>Example 6.42.</b> \(A\) a RV with \(E(A) = 0\), \(\mathrm{Var}(A) = 1\). Let \(X(t) = A\ \forall t\). Then \(m_X(t) = E(A) = 0\ \forall t\), but \[\langle X(t)\rangle_T = \frac{1}{2T}\int_{-T}^{T}X(t, \xi)\,dt = A \ne m_X(t).\] Any one realization cannot give us the ensemble mean at any time.</p>` +
                  h.key(R`Time averages make sense only for processes with a time-invariant mean \(m_X(t) = m\). But not all WSS processes are ergodic (e.g. the example above: it is WSS, with \(C_X(\tau) = 1\) for all \(\tau\)).`) }
            ],
            remember: [R`Ensemble average: across realizations at fixed \(t\). Time average: along one realization. ✍️`, R`\(\langle X(t)\rangle_T = \frac{1}{2T}\int_{-T}^TX(t)dt\). ✍️`, R`Ergodic: time average → ensemble average. ✍️`, R`\(X(t) = A\): WSS but not ergodic.`],
            check: [
              Q(R`\(\langle X(t)\rangle_T\) is…`, "a time average over one realization", ["an ensemble average at time T", "the true mean", "an average over many realizations"], R`\(\frac{1}{2T}\int_{-T}^TX(t, \xi)dt\).`),
              TF(R`Every WSS process is ergodic.`, false, R`\(X(t) = A\) is WSS but its time average is \(A\), not 0.`),
              Q(R`\(X(t) = A\), \(E A = 0\). The time average of one realization is…`, R`\(A\)`, [R`\(0\)`, R`\(E(A^2)\)`, R`\(A/2T\)`], R`A constant averages to itself.`),
              TF(R`Time averages only make sense as estimates of the mean if \(m_X(t)\) is constant.`, true, R`A time-varying mean has no single value to converge to.`),
              Q(R`An ergodic process is one where…`, "the time average converges to the ensemble average", ["the ensemble average is 0", "all samples are independent", "the autocorrelation is periodic"], R`Definition.`)
            ] },

          { id: "meanergodic", title: "Mean ergodicity", goal: "The time average is unbiased; ergodic iff its variance → 0.",
            pages: [
              { title: "Unbiased", fig: { type: "html", html: R`<div class="formula">\[E\big(\langle X(t)\rangle_T\big) = \frac{1}{2T}\int_{-T}^{T}E(X(t))\,dt = m\]</div>` },
                html: R`<p>For a WSS process: \(E(\langle X(t)\rangle_T) = E\big[\frac{1}{2T}\int_{-T}^TX(t)dt\big] = \frac{1}{2T}\int_{-T}^TE(X(t))dt = m\) (because WSS: \(E X(t) = m\)). So \(\langle X(t)\rangle_T\) is an <b>unbiased estimator</b> of \(m\).</p>` },
              { title: "Its variance", fig: { type: "html", html: R`<div class="formula">\[\mathrm{Var}\big(\langle X(t)\rangle_T\big) = \frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)C_X(u)\,du\]</div>` },
                html: R`\[\mathrm{Var}(\langle X\rangle_T) = E\Big[\Big(\frac{1}{2T}\int_{-T}^T(X(t_1) - m)dt_1\Big)\Big(\frac{1}{2T}\int_{-T}^T(X(t_2) - m)dt_2\Big)\Big] = \frac{1}{4T^2}\int_{-T}^T\!\!\int_{-T}^T C_X(t_1 - t_2)\,dt_1dt_2\] <p>(a function of \(T\), not of \(t\); the last step uses WSS). Changing variables to \(u = t_1 - t_2\) (Tier 3) gives the boxed formula.</p>` +
                  h.def("Mean ergodic", R`\(X(t)\) is mean ergodic if \(\langle X(t)\rangle_T \xrightarrow{MS} m\), i.e. \(E[(\langle X(t)\rangle_T - m)^2] \to 0\) as \(T \to \infty\). This happens iff \[\lim_{T\to\infty}\frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)C_X(u)\,du = 0.\]`) }
            ],
            remember: [R`WSS: \(E\langle X\rangle_T = m\): unbiased. ✍️`, R`\(\mathrm{Var}\langle X\rangle_T = \frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)du\). ✍️`, R`Mean ergodic: \(\langle X\rangle_T \to m\) in mean square ⇔ that variance → 0. ✍️`],
            check: [
              Q(R`Mean ergodic means \(\langle X(t)\rangle_T \to m\)…`, "in mean square", ["surely", "in distribution only", "for one particular T"], R`\(E[(\langle X\rangle_T - m)^2] \to 0\).`),
              TF(R`For a WSS process, \(\langle X(t)\rangle_T\) is an unbiased estimator of \(m\) for every \(T\).`, true, R`Swap expectation and integral.`),
              Q(R`\(X(t) = A\) (\(\mathrm{Var}A = 1\)), so \(C_X(u) = 1\). \(\mathrm{Var}\langle X\rangle_T = ?\)`, "1", ["0", "1/(2T)", "2T"], R`\(\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})du = 1\): never → 0, not ergodic.`),
              Q(R`\(\mathrm{Var}(\langle X(t)\rangle_T)\) depends on…`, R`\(T\), not on \(t\)`, [R`\(t\), not on \(T\)`, R`both \(t\) and \(T\)`, R`neither`], R`\(t\) is integrated out.`)
            ] },

          { id: "conditions", title: "Slutsky's theorem and sufficient conditions", goal: "Quick tests for mean ergodicity.",
            pages: [
              { title: "Simpler versions", fig: { type: "flow", steps: ["\\(C_X\\) even", "one-sided integral", "Slutsky: average of \\(C_X\\) → 0", "sufficient: \\(C_X\\) integrable, or \\(C_X(\\tau) \\to 0\\)"] },
                html: R`<p>(1) Since \(C_X(\tau) = C_X(-\tau)\) for WSS processes, \(\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)du = \frac1T\int_0^{2T}(1 - \frac{u}{2T})C_X(u)du\). So \(X(t)\) is mean ergodic iff \(\lim_{T\to\infty}\frac1T\int_0^{2T}(1 - \frac u{2T})C_X(u)du = 0\).</p>` +
                  h.fix(R`The slide writes the one-sided integral over \([0, T]\) with the weight \(1 - u/(2T)\). Folding the integral over \([-2T, 2T]\) gives \([0, 2T]\). (The limit condition is the same either way, by Slutsky.)`) +
                  h.thm("(2) Slutsky's theorem", R`A WSS process \(X(t)\) is mean ergodic iff \[\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)\,d\tau = 0.\]`) +
                  h.thm("(3) Sufficient conditions", R`(a) \(\int_0^\infty|C_X(\tau)|\,d\tau &lt; \infty\) ⇒ \(X(t)\) is mean ergodic. (b) If \(R_X(\tau) \to m^2\), i.e. \(\lim_{\tau\to\infty}C_X(\tau) = 0\) ⇒ \(X(t)\) is mean ergodic.`) +
                  h.note(R`The slide writes (a) without the absolute value; the integral of \(|C_X|\) is what guarantees it.`) }
            ],
            remember: [R`Slutsky: WSS \(X\) mean ergodic ⇔ \(\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)d\tau = 0\). ✍️`, R`Sufficient: \(\int_0^\infty|C_X| &lt; \infty\), or \(C_X(\tau) \to 0\) (\(R_X \to m^2\)). ✍️`, R`Decorrelating over time ⇒ mean ergodic.`],
            check: [
              Q(R`Slutsky's theorem: a WSS process is mean ergodic iff…`, R`\(\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)d\tau = 0\)`, [R`\(C_X(0) = 0\)`, R`\(\lim_{T\to\infty}\int_0^TC_X(\tau)d\tau = 0\)`, R`\(R_X(\tau)\) is periodic`], R`The running average of the autocovariance must vanish.`),
              TF(R`If \(C_X(\tau) \to 0\) as \(\tau \to \infty\), the WSS process is mean ergodic.`, true, R`Sufficient condition (b).`),
              Q(R`\(C_X(\tau) = e^{-|\tau|}\). Mean ergodic?`, "Yes", ["No", "Only if Gaussian", "Can't tell"], R`Integrable and → 0.`),
              Q(R`\(C_X(\tau) = 4\) for all \(\tau\). Mean ergodic?`, "No", ["Yes", "Only if m = 0", "Only for large T"], R`\(\frac1T\int_0^T4\,d\tau = 4 \not\to 0\).`),
              Q(R`\(R_X(\tau) = 9 + 2e^{-|\tau|}\). Is \(X\) mean ergodic?`, "Yes: R_X → m² = 9", ["No: R_X doesn't go to 0", "No: C_X(0) ≠ 0", "Only if X is Gaussian"], R`\(C_X(\tau) = 2e^{-|\tau|} \to 0\).`)
            ] }
        ],
        cards: [
          [R`Ensemble average`, R`Average over different realizations at a fixed time: \(\hat m_X(t) = \frac1N\sum_i X(t, \xi_i)\).`],
          [R`Time average`, R`Average over one realization: \(\langle X(t)\rangle_T = \frac{1}{2T}\int_{-T}^TX(t, \xi)dt\).`],
          [R`Define an ergodic process`, R`One whose time average converges to the ensemble average.`],
          [R`Example of a WSS process that is not ergodic`, R`\(X(t) = A\), \(E A = 0\): time average is \(A \ne 0\).`],
          [R`Mean of the time average (WSS)`, R`\(E\langle X(t)\rangle_T = m\): unbiased.`],
          [R`Variance of the time average`, R`\(\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)du\)`],
          [R`Define mean ergodic`, R`\(\langle X(t)\rangle_T \to m\) in mean square as \(T \to \infty\) ⇔ the variance above → 0.`],
          [R`Slutsky's theorem`, R`WSS \(X(t)\) is mean ergodic iff \(\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)d\tau = 0\).`],
          [R`Sufficient conditions for mean ergodicity`, R`\(\int_0^\infty|C_X(\tau)|d\tau &lt; \infty\); or \(C_X(\tau) \to 0\) (\(R_X(\tau) \to m^2\)).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "ergex", title: "Worked: white noise and the telegraph signal", goal: "Compute Var⟨X⟩_T and decide.",
            pages: [
              { title: "Constant plus white noise", fig: { type: "flow", steps: ["\\(C_Z(\\tau) = \\alpha\\delta(\\tau)\\)", "only τ = 0 survives the integral", "\\(\\mathrm{Var} = \\alpha/(2T)\\)", "→ 0: mean ergodic"] },
                html: R`<p>Let \(X(t) = m + Z(t)\), \(Z(t)\) uncorrelated white noise with \(R_Z(\tau) = \alpha\delta(\tau)\) and mean 0. \(C_Z(\tau) = R_Z(\tau) = \alpha\delta(\tau)\), and \(C_X = C_Z\):</p>\[\mathrm{Var}(\langle X(t)\rangle_T) = \frac{1}{2T}\int_{-2T}^{2T}\alpha\delta(\tau)\Big(1 - \frac{|\tau|}{2T}\Big)d\tau = \frac{\alpha}{2T}.\]<p>\(\lim_{T\to\infty}\mathrm{Var}(\langle X\rangle_T) = 0\) ⇒ \(X(t)\) is mean ergodic.</p>` },
              { title: "Random telegraph signal", fig: { type: "plot", x: [0, 10], y: [0, 1.1], xl: "T", yl: "bound", fns: [{ f: function (T) { return (1 - Math.exp(-4 * T)) / (2 * T); }, from: 0.05, label: "(1 − e^{−4αT})/(2αT), α = 1" }] },
                html: R`<p>\(C_X(\tau) = e^{-2\alpha|\tau|}\):</p>\[\mathrm{Var}(\langle X\rangle_T) = \frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)e^{-2\alpha|u|}du = \frac{2}{2T}\int_0^{2T}\Big(1 - \frac{u}{2T}\Big)e^{-2\alpha u}du &lt; \frac1T\int_0^{2T}e^{-2\alpha u}du = \frac{1 - e^{-4\alpha T}}{2\alpha T},\]<p>which → 0 as \(T \to \infty\) ⇒ the RTSP is mean ergodic.</p>` }
            ],
            remember: [R`\(m\) + white noise: \(\mathrm{Var}\langle X\rangle_T = \alpha/(2T) \to 0\): mean ergodic.`, R`Telegraph: \(\mathrm{Var}\langle X\rangle_T &lt; (1 - e^{-4\alpha T})/(2\alpha T) \to 0\): mean ergodic.`, R`Bound trick: drop the factor \(1 - u/2T \le 1\).`],
            check: [
              Q(R`\(X = m + Z\), \(R_Z(\tau) = 3\delta(\tau)\). \(\mathrm{Var}\langle X\rangle_T = ?\)`, R`\(3/(2T)\)`, [R`\(3\)`, R`\(3/T^2\)`, R`\(0\)`], R`\(\alpha/(2T)\).`),
              TF(R`The random telegraph signal is mean ergodic.`, true, R`Its time-average variance → 0.`),
              Q(R`In the telegraph bound, why can we drop \((1 - u/2T)\)?`, R`it is between 0 and 1 on \([0, 2T]\)`, [R`it equals 1`, R`it integrates to 0`, R`\(e^{-2\alpha u}\) is negative`], R`Gives an upper bound.`)
            ] },

          { id: "discrete", title: "Discrete time and autocorrelation ergodicity", goal: "Same ideas with sums; ergodic theorems for other quantities.",
            pages: [
              { title: "Discrete-time process", fig: { type: "html", html: R`<div class="formula">\[\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^{T}X_n, \qquad \mathrm{Var}(\langle X_n\rangle_T) = \frac{1}{2T+1}\sum_{k=-2T}^{2T}\Big(1 - \frac{|k|}{2T+1}\Big)C_X(k)\]</div>` },
                html: R`<p>Time average \(\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^TX_n\); time-averaged autocorrelation \(\langle X_{n+k}X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^TX_{n+k}X_n\).</p><p>If \(X_n\) is WSS, \(\langle X_n\rangle_T\) is an unbiased estimator of \(m\): \(E(\langle X_n\rangle_T) = m\), with the variance above. ⇒ \(\langle X_n\rangle_T \xrightarrow{MS} m\) iff \(\lim_{T\to\infty}\frac{1}{2T+1}\sum_{k=-2T}^{2T}(1 - \frac{|k|}{2T+1})C_X(k) = 0\).</p>` },
              { title: "Ergodic in autocorrelation", fig: { type: "flow", steps: ["replace X(t) by X(t)X(t + τ)", "time average → \\(R_X(\\tau)\\)?", "same criterion with \\(K_X\\)"] },
                html: R`<p>\(X(t)\) can be replaced by other quantities in the criterion to get ergodic theorems for those quantities, e.g. the autocorrelation:</p>\[\langle X(t)X(t + \tau)\rangle_T \equiv \frac{1}{2T}\int_{-T}^TX(t)X(t + \tau)\,dt, \qquad E\big(\langle X(t)X(t + \tau)\rangle_T\big) = R_X(\tau)\ \ (\text{WSS}).\]` +
                  h.thm("Autocorrelation ergodicity", R`\(\langle X(t)X(t + \tau)\rangle_T \xrightarrow{MS} R_X(\tau)\) if \[\lim_{T\to\infty}\frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)K_X(u)\,du = 0,\] where \(K_X\) is the autocovariance of the product process: \(K_X(t_2 - t_1) = E\big[(X(t_1)X(t_1 + \tau) - R_X(\tau))(X(t_2)X(t_2 + \tau) - R_X(\tau))\big]\), which involves fourth-order moments.`) }
            ],
            remember: [R`Discrete: \(\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{-T}^TX_n\); \(\mathrm{Var} = \frac{1}{2T+1}\sum_{-2T}^{2T}(1 - \frac{|k|}{2T+1})C_X(k)\).`, R`Autocorrelation ergodic: same criterion with \(K_X\), the autocovariance of \(X(t)X(t + \tau)\) (4th-order moments).`],
            check: [
              Q(R`The discrete-time average over \(n = -T..T\) divides by…`, R`\(2T + 1\)`, [R`\(2T\)`, R`\(T\)`, R`\(2T - 1\)`], R`That many samples.`),
              TF(R`Checking ergodicity of the autocorrelation needs fourth-order moments of \(X\).`, true, R`\(K_X\) involves \(E[X X X X]\).`),
              Q(R`For WSS \(X\), \(E(\langle X(t)X(t + \tau)\rangle_T) = \)…`, R`\(R_X(\tau)\)`, [R`\(C_X(\tau)\)`, R`\(m^2\)`, R`\(R_X(0)\)`], R`Swap E and the integral.`)
            ] }
        ],
        cards: [
          [R`Var of time average: constant + white noise \(\alpha\delta(\tau)\)`, R`\(\alpha/(2T)\) → 0: mean ergodic.`],
          [R`Is the random telegraph signal mean ergodic?`, R`Yes: \(\mathrm{Var}\langle X\rangle_T &lt; (1 - e^{-4\alpha T})/(2\alpha T) \to 0\).`],
          [R`Discrete-time time average`, R`\(\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^TX_n\)`],
          [R`Discrete-time variance of the time average`, R`\(\frac{1}{2T+1}\sum_{k=-2T}^{2T}(1 - \frac{|k|}{2T+1})C_X(k)\)`],
          [R`Time-averaged autocorrelation`, R`\(\langle X(t)X(t + \tau)\rangle_T = \frac{1}{2T}\int_{-T}^TX(t)X(t + \tau)dt\); mean \(R_X(\tau)\).`],
          [R`Condition for autocorrelation ergodicity`, R`\(\lim\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})K_X(u)du = 0\), \(K_X\) = autocovariance of \(X(t)X(t + \tau)\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "strip", title: "Deriving the variance formula", goal: "Turn the double integral over a square into one integral over u.",
            pages: [
              { title: "The strip", fig: { type: "html", html: STRIP, caption: "Area of integration for the variance integral: the square [−T, T]², sliced along lines t₁ − t₂ = u." },
                html: R`<p>Start from \(\mathrm{Var}(\langle X\rangle_T) = \frac{1}{4T^2}\int_{-T}^T\int_{-T}^TC_X(t_1 - t_2)\,dt_1dt_2\). The integrand is constant on each line \(t_1 - t_2 = u\), \(-2T \le u \le 2T\).</p>` +
                  h.why(R`The strip between \(t_1 - t_2 = u\) and \(u + du\) inside the square has area \((2T - |u|)\,du\). So \[\mathrm{Var}(\langle X\rangle_T) = \frac{1}{4T^2}\int_{-2T}^{2T}(2T - |u|)C_X(u)\,du = \frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)C_X(u)\,du.\] Then \(E[(\langle X\rangle_T - m)^2] \to 0\) as \(T \to \infty\) exactly when this → 0.`) }
            ],
            remember: [R`Integrand depends only on \(u = t_1 - t_2\); strip area \((2T - |u|)du\).`, R`\(\frac{1}{4T^2}(2T - |u|) = \frac{1}{2T}(1 - \frac{|u|}{2T})\).`],
            check: [
              Q(R`The area of the strip \(u \le t_1 - t_2 \le u + du\) inside \([-T, T]^2\) is…`, R`\((2T - |u|)\,du\)`, [R`\(2T\,du\)`, R`\(|u|\,du\)`, R`\((T - |u|)\,du\)`], R`The diagonal strips shrink linearly away from \(u = 0\).`),
              TF(R`\(u = t_1 - t_2\) ranges over \([-2T, 2T]\) when \(t_1, t_2 \in [-T, T]\).`, true, R`Extremes at opposite corners.`),
              TF(R`The change of variables works because WSS makes \(C_X(t_1, t_2)\) depend only on \(t_1 - t_2\).`, true, R`Constant along each strip.`)
            ] }
        ],
        cards: [
          [R`Key step in deriving \(\mathrm{Var}\langle X\rangle_T\)`, R`\(C_X\) depends only on \(u = t_1 - t_2\); the strip at \(u\) in \([-T, T]^2\) has area \((2T - |u|)du\).`]
        ]
      }
    }
  });
})();
