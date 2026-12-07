/* PRP Lecture 8: Estimation (Lecture8_Estimation.pptx).
   T1: two kinds of estimation; MAP and ML estimators; MMSE with a constant (→ mean); linear MMSE (a*, b*, error σ²(1−ρ²)).
   T2: Gaussian example (MAP vs ML differ); nonlinear MMSE = E(X|Y=y), the regression curve; jointly Gaussian → linear MMSE optimal and = MAP.
   T3: heuristic reading of the linear MMSE; orthogonality principle (standard teaching); MAP vs ML on a binary channel.
   No slide errors found.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  Course.lecture("prp", {
    id: "l8", n: 8, title: "Estimation",
    blurb: "Estimating an unobservable X from an observed Y: MAP and maximum likelihood estimators, minimum mean square error estimators (constant, linear, nonlinear = conditional mean), and the jointly Gaussian case.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "mapml", title: "MAP and ML estimators", goal: "Define both and know when each is usable.",
            pages: [
              { title: "Two types of estimation", fig: { type: "vs", items: [["1. Parameters from data", "estimate statistics of a RV from samples (e.g. with maximum entropy)"], ["2. X from Y", "estimate an inaccessible RV X from observations of another RV Y (e.g. tomorrow's stock price from today's)"]] },
                html: R`<p>This lecture is about type 2: we observe \(Y = y\) and want a guess \(\hat X\) of \(X\), which we can't see directly.</p>` },
              { title: "MAP: most probable X given what you saw", fig: { type: "html", html: R`<div class="formula">\[\hat X_{MAP} = \arg\max_x P(X = x \mid Y = y) = \arg\max_x \frac{P(Y = y \mid X = x)\,P(X = x)}{P(Y = y)}\]</div>` },
                html: h.def("Maximum A Posteriori (MAP) estimator", R`Given \(Y = y\), \(\hat X = x\) such that \(P(X = x \mid Y = y)\) is maximized. Jointly continuous: \(\hat X\) maximizes \(f_X(x \mid y)\) over \(x\).`) +
                  R`<p>By Bayes: \(P(X = x \mid Y = y) = \dfrac{P(Y = y \mid X = x)P(X = x)}{P(Y = y)}\). We need everything on the right, especially the prior \(P(X = x)\), which may not be available (remember, \(X\) is hard to observe). \(P(Y = y)\) doesn't depend on \(x\), so it doesn't change where the max is.</p>` },
              { title: "ML: the X that makes the observation most likely", fig: { type: "html", html: R`<div class="formula">\[\hat X_{ML} = \arg\max_x P(Y = y \mid X = x)\]</div>` },
                html: h.def("Maximum Likelihood (ML) estimator", R`Given \(Y = y\), \(\hat X = x\) such that \(P(Y = y \mid X = x)\) is maximized, i.e. find the \(X\) value that makes the observation most likely. Jointly continuous: maximize \(f_Y(y \mid x)\) over \(x\).`) +
                  R`<p>Useful when the <b>likelihood</b> \(P(Y = y \mid X)\) is available, e.g. the probability of receiving a 0 on a communication channel given that a 0 or 1 was sent. No prior on \(X\) needed.</p>` +
                  h.key(R`MAP maximizes the likelihood <b>times the prior</b>. If the prior \(P(X = x)\) is the same for every \(x\) (equally likely values), MAP = ML (standard teaching).`) }
            ],
            remember: [R`MAP: \(\hat X = \arg\max_x P(X = x \mid Y = y)\) (continuous: \(f_X(x \mid y)\)). Needs the prior. ✍️`, R`ML: \(\hat X = \arg\max_x P(Y = y \mid X = x)\) (continuous: \(f_Y(y \mid x)\)). Needs only the likelihood. ✍️`, R`Equal priors ⇒ MAP = ML.`],
            check: [
              Q(R`The ML estimator maximizes…`, R`\(P(Y = y \mid X = x)\) over \(x\)`, [R`\(P(X = x \mid Y = y)\) over \(x\)`, R`\(P(X = x)\) over \(x\)`, R`\(E[(X - \hat X)^2]\)`], R`Find the \(x\) that makes the observation most likely.`),
              Q(R`What does MAP need that ML doesn't?`, R`The prior \(P(X = x)\)`, [R`The likelihood \(P(Y = y \mid X = x)\)`, R`The variance of \(Y\)`, R`Nothing: they need the same information`], R`MAP ∝ likelihood × prior.`),
              TF(R`\(P(Y = y)\) affects which \(x\) maximizes \(P(X = x \mid Y = y)\).`, false, R`It's the same for every \(x\): just a scale factor.`),
              TF(R`If all values of \(X\) are equally likely a priori, MAP and ML give the same estimate.`, true, R`The prior is a constant factor.`),
              Q(R`MAP stands for…`, "Maximum A Posteriori probability", ["Minimum Average Probability", "Maximum Average Prediction", "Mean A Posteriori"], R`Posterior = \(P(X \mid Y)\).`)
            ] },

          { id: "mmseconst", title: "MMSE, case 1: the best constant", goal: "The best constant estimate of X is E(X), with error VAR(X).",
            pages: [
              { title: "Minimum mean square error", fig: { type: "plot", x: [-0.5, 3.5], y: [0, 6], xl: "a", yl: "E[(X − a)²]", fns: [{ f: function (a) { return (a - 1.5) * (a - 1.5) + 1; }, label: "Var(X) + (a − E X)²" }], pts: [[1.5, 1, "a* = E(X)"]], hlines: [[1, "Var(X)"]] },
                html: h.def("MMSE estimator", R`Estimate \(X\) from \(Y\) with \(\hat X = g(Y)\) such that the error \[e = E\big[(X - g(Y))^2\big]\] is minimized.`) +
                  h.thm("Case 1: constant estimator, g(Y) = a", R`\(\min_a E[(X - a)^2]\) is reached at \(a^* = E(X)\): the best constant MMSE estimate of \(X\) is its mean. The error is \(E[(X - E(X))^2] = \mathrm{VAR}(X)\).`) +
                  h.why(R`\(E[(X - a)^2] = E(X^2) + a^2 - 2aE(X)\). Set \(\frac{d}{da}\big[E(X^2) + a^2 - 2aE(X)\big] = 2(a - E(X)) = 0 \Rightarrow a^* = E(X)\).`) }
            ],
            remember: [R`MMSE: choose \(g\) to minimize \(E[(X - g(Y))^2]\). ✍️`, R`Best constant: \(a^* = E(X)\), error \(\mathrm{VAR}(X)\). ✍️`],
            check: [
              Q(R`The constant \(a\) minimizing \(E[(X - a)^2]\) is…`, R`\(E(X)\)`, [R`the median of \(X\)`, R`\(0\)`, R`\(\sqrt{E(X^2)}\)`], R`Derivative \(2(a - E X) = 0\).`),
              Q(R`The minimum mean square error with a constant estimator is…`, R`\(\mathrm{VAR}(X)\)`, [R`\(E(X^2)\)`, R`\(0\)`, R`\(\sigma_X\)`], R`\(E[(X - EX)^2]\).`),
              TF(R`\(E[(X - a)^2] = \mathrm{VAR}(X) + (a - E X)^2\).`, true, R`Expand; the cross term vanishes. Clearly smallest at \(a = EX\).`)
            ] },

          { id: "linmmse", title: "MMSE, case 2: the best linear estimator", goal: "Derive a*, b* and the error σ²_X(1 − ρ²).",
            pages: [
              { title: "The result", fig: { type: "html", html: R`<div class="formula">\[\hat X = \rho_{XY}\frac{\sigma_X}{\sigma_Y}\big(Y - E(Y)\big) + E(X), \qquad e^* = \sigma_X^2(1 - \rho_{XY}^2)\]</div>` },
                html: h.thm("Linear MMSE estimator", R`Among \(g(Y) = aY + b\), \(E[(X - aY - b)^2]\) is minimized by \[a^* = \frac{\mathrm{COV}(X,Y)}{\mathrm{VAR}(Y)} = \rho_{XY}\frac{\sigma_X}{\sigma_Y}, \qquad b^* = E(X - a^*Y) = E(X) - a^*E(Y),\] i.e. \(\hat X = \rho_{XY}\dfrac{\sigma_X}{\sigma_Y}(Y - E(Y)) + E(X)\), with minimum error \(e^* = \sigma_X^2(1 - \rho_{XY}^2)\).`) },
              { title: "Why: reduce to case 1, then differentiate", fig: { type: "flow", steps: ["fix a: estimate X − aY by a constant b", "case 1: b* = E(X − aY)", "minimize over a", "a* = COV/VAR(Y)"] },
                html: h.why(R`For fixed \(a\), this is estimating the RV \(X - aY\) by a constant \(b\): case 1 gives \(b^* = E(X - aY)\). The problem becomes \[\min_a E\Big[\big((X - E(X)) - a(Y - E(Y))\big)^2\Big].\] Expand and differentiate: \(\frac{d}{da}\big[\mathrm{VAR}(X) + a^2\mathrm{VAR}(Y) - 2a\,\mathrm{COV}(X,Y)\big] = 2a\,\mathrm{VAR}(Y) - 2\,\mathrm{COV}(X,Y) = 0\), so \(a^* = \mathrm{COV}(X,Y)/\mathrm{VAR}(Y) = \rho_{XY}\sigma_X/\sigma_Y\).<br>Error: \(e^* = \sigma_X^2 + a^{*2}\sigma_Y^2 - 2a^*\mathrm{COV}(X,Y) = \sigma_X^2 + \rho^2\sigma_X^2 - 2\rho^2\sigma_X^2 = \sigma_X^2(1 - \rho_{XY}^2)\).`),
                steps: [R`<b>Problem.</b> \(E(X) = 2\), \(E(Y) = 1\), \(\sigma_X = 3\), \(\sigma_Y = 2\), \(\rho = 0.5\). Best linear estimate of \(X\) from \(Y\), and its error?`, R`\(a^* = 0.5 \cdot 3/2 = 0.75\).`, R`\(\hat X = 0.75(Y - 1) + 2 = 0.75Y + 1.25\).`, R`\(e^* = 9(1 - 0.25) = 6.75\) (vs 9 with the constant estimator).`] },
              { title: "Reading the error", fig: { type: "plot", x: [-1, 1], y: [0, 1.1], xl: "ρ", yl: "e*/σ²_X", fns: [{ f: function (r) { return 1 - r * r; }, label: "1 − ρ²" }] },
                html: R`<ul><li>\(|\rho_{XY}| = 1\) (\(X, Y\) perfectly correlated): error \(= 0\).</li><li>\(|\rho_{XY}| &lt; 1\): error grows like \(1 - \rho^2\) and like \(\mathrm{VAR}(X)\): a high-variance \(X\) is harder to estimate.</li><li>\(\rho_{XY} = 0\): \(g^*(Y) = E(X)\), error \(= \mathrm{VAR}(X)\). The best linear estimator is the constant estimator: \(Y\) is useless to a linear estimator.</li></ul>` }
            ],
            remember: [R`\(a^* = \mathrm{COV}(X,Y)/\mathrm{VAR}(Y) = \rho\sigma_X/\sigma_Y\); \(b^* = E(X) - a^*E(Y)\). ✍️`, R`\(\hat X = \rho\frac{\sigma_X}{\sigma_Y}(Y - E Y) + E X\). ✍️`, R`Error \(\sigma_X^2(1 - \rho^2)\): 0 if \(|\rho| = 1\), \(\mathrm{VAR}(X)\) if \(\rho = 0\). ✍️`, R`Proof: fix \(a\) → case 1 gives \(b^*\); then \(d/da = 0\).`],
            check: [
              Q(R`The linear MMSE slope \(a^*\) is…`, R`\(\mathrm{COV}(X,Y)/\mathrm{VAR}(Y)\)`, [R`\(\mathrm{COV}(X,Y)/\mathrm{VAR}(X)\)`, R`\(\rho_{XY}\sigma_Y/\sigma_X\)`, R`\(\mathrm{COV}(X,Y)/(\sigma_X\sigma_Y)\)`], R`\(= \rho\sigma_X/\sigma_Y\).`),
              Q(R`\(\sigma_X^2 = 4\), \(\rho_{XY} = 0.5\). Minimum linear MSE?`, "3", ["2", "1", "4"], R`\(4(1 - 0.25)\).`),
              TF(R`If \(\rho_{XY} = 0\), the best linear estimator of \(X\) from \(Y\) is \(E(X)\).`, true, R`\(a^* = 0\), \(b^* = E X\).`),
              TF(R`If \(|\rho_{XY}| = 1\) the linear MMSE error is 0.`, true, R`\(\sigma_X^2(1 - 1) = 0\): \(X\) is a linear function of \(Y\).`),
              Q(R`\(E X = 0\), \(E Y = 0\), \(\mathrm{COV}(X,Y) = 2\), \(\mathrm{VAR}(Y) = 4\). \(\hat X = ?\)`, R`\(0.5Y\)`, [R`\(2Y\)`, R`\(0.25Y\)`, R`\(Y + 0.5\)`], R`\(a^* = 2/4\), \(b^* = 0\).`),
              TF(R`A higher \(\mathrm{VAR}(X)\) (same \(\rho\)) gives a smaller linear MMSE error.`, false, R`Error \(= \sigma_X^2(1 - \rho^2)\) grows with \(\sigma_X^2\).`)
            ] }
        ],
        cards: [
          [R`Two types of estimation`, R`(1) Parameters/statistics of a RV from data; (2) the value of an inaccessible RV \(X\) from observations of another RV \(Y\).`],
          [R`MAP estimator`, R`\(\hat X = \arg\max_x P(X = x \mid Y = y)\); continuous: \(\arg\max_x f_X(x \mid y)\).`],
          [R`ML estimator`, R`\(\hat X = \arg\max_x P(Y = y \mid X = x)\); continuous: \(\arg\max_x f_Y(y \mid x)\).`],
          [R`When is ML useful rather than MAP?`, R`When the likelihood \(P(Y \mid X)\) is known but the prior \(P(X = x)\) isn't.`],
          [R`MAP vs ML with equal priors`, R`Same estimate (prior is a constant factor).`],
          [R`MMSE criterion`, R`Choose \(\hat X = g(Y)\) to minimize \(E[(X - g(Y))^2]\).`],
          [R`Best constant MMSE estimate and its error`, R`\(a^* = E(X)\); error \(\mathrm{VAR}(X)\).`],
          [R`Linear MMSE \(a^*\) and \(b^*\)`, R`\(a^* = \mathrm{COV}(X,Y)/\mathrm{VAR}(Y) = \rho\sigma_X/\sigma_Y\); \(b^* = E(X) - a^*E(Y)\).`],
          [R`Linear MMSE estimator`, R`\(\hat X = \rho_{XY}\frac{\sigma_X}{\sigma_Y}(Y - E(Y)) + E(X)\)`],
          [R`Linear MMSE error`, R`\(\sigma_X^2(1 - \rho_{XY}^2)\)`],
          [R`Linear MMSE when \(\rho = 0\)`, R`\(\hat X = E(X)\), error \(\mathrm{VAR}(X)\): same as the constant estimator.`],
          [R`Derivation idea of linear MMSE`, R`For fixed \(a\), case 1 on \(X - aY\) gives \(b^*\); then set \(d/da\) of \(\mathrm{VAR}(X) + a^2\mathrm{VAR}(Y) - 2a\mathrm{COV}\) to 0.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "gaussex", title: "Jointly Gaussian: MAP vs ML", goal: "Work example 6.26; see that MAP ≠ ML here.",
            pages: [
              { title: "MAP from the conditional PDF", fig: { type: "html", html: R`<div class="formula">\[f_X(x \mid y) = \frac{\exp\left\{\frac{-1}{2(1 - \rho^2)\sigma_X^2}\left(x - \rho\frac{\sigma_X}{\sigma_Y}(y - m_Y) - m_X\right)^2\right\}}{\sqrt{2\pi\sigma_X^2(1 - \rho^2)}}\]</div>` },
                html: R`<p>For jointly Gaussian \(X, Y\), the conditional PDF above is Gaussian in \(x\). Since \(e^{-t}\) is maximized at \(t = 0\), it is maximized when the bracket \(\{\dots\} = 0\):</p>\[\hat X_{MAP} = \rho\frac{\sigma_X}{\sigma_Y}(y - m_Y) + m_X.\]` },
              { title: "ML from the likelihood", fig: { type: "vs", items: [["MAP", R`\(\hat X_{MAP} = \rho\dfrac{\sigma_X}{\sigma_Y}(y - m_Y) + m_X\)`], ["ML", R`\(\hat X_{ML} = \dfrac{\sigma_X}{\rho\sigma_Y}(y - m_Y) + m_X\)`]] },
                html: R`<p>\(f_Y(y \mid x) = \dfrac{\exp\{\frac{-1}{2(1 - \rho^2)\sigma_Y^2}(y - \rho\frac{\sigma_Y}{\sigma_X}(x - m_X) - m_Y)^2\}}{\sqrt{2\pi\sigma_Y^2(1 - \rho^2)}}\). Maximized over \(x\) when \(y - \rho\frac{\sigma_Y}{\sigma_X}(x - m_X) - m_Y = 0\):</p>\[\hat X_{ML} = \frac{\sigma_X}{\rho\,\sigma_Y}(y - m_Y) + m_X.\]` +
                  h.key(R`Here \(\hat X_{MAP} \ne \hat X_{ML}\) (unless \(\rho^2 = 1\)). This isn't always the case. MAP shrinks toward the mean \(m_X\) (factor \(\rho\)); ML doesn't use the prior and scales by \(1/\rho\).`) }
            ],
            remember: [R`Gaussian: \(\hat X_{MAP} = \rho\frac{\sigma_X}{\sigma_Y}(y - m_Y) + m_X\). ✍️`, R`Gaussian: \(\hat X_{ML} = \frac{\sigma_X}{\rho\sigma_Y}(y - m_Y) + m_X\).`, R`Maximize a Gaussian: set the squared bracket to 0 (\(e^{-t}\) max at \(t = 0\)).`],
            check: [
              Q(R`Jointly Gaussian, \(m_X = m_Y = 0\), \(\sigma_X = \sigma_Y = 1\), \(\rho = 0.5\), \(y = 2\). \(\hat X_{MAP} = ?\)`, "1", ["4", "2", "0.5"], R`\(\rho y = 1\).`),
              Q(R`Same numbers. \(\hat X_{ML} = ?\)`, "4", ["1", "2", "0.25"], R`\(y/\rho = 4\).`),
              TF(R`For jointly Gaussian \(X, Y\), MAP and ML always give the same estimate.`, false, R`They differ by a factor \(\rho^2\) in the slope.`),
              TF(R`\(f_X(x \mid y)\) for jointly Gaussian \(X, Y\) is maximized where the squared term in the exponent is 0.`, true, R`\(e^{-t}\) is largest at \(t = 0\).`)
            ] },

          { id: "nonlin", title: "MMSE, case 3: the regression curve", goal: "The best estimator of any form is E(X | Y = y).",
            pages: [
              { title: "The theorem", fig: { type: "flow", steps: ["\\(E[(X - g(Y))^2] = \\int E[(X - g(Y))^2 \\mid y]f_Y(y)dy\\)", "each piece ≥ 0: minimize for each y", "given y, g(y) is a constant: case 1", "\\(g^*(y) = E(X \\mid Y = y)\\)"] },
                html: h.thm("Optimal (nonlinear) MMSE estimator", R`Over all functions \(g\), \(E[(X - g(Y))^2]\) is minimized by \[g^*(y) = E(X \mid Y = y),\] called the <b>regression curve</b>. Its error is \[e^* = \int_{-\infty}^{\infty}\mathrm{VAR}(X \mid Y = y)\,f_Y(y)\,dy.\]`) +
                  h.why(R`By conditioning, \(E[(X - g(Y))^2] = \int E[(X - g(Y))^2 \mid Y = y]f_Y(y)\,dy\). Since \(E[(X - g(Y))^2 \mid Y = y] \ge 0\) for all \(y\), the integral is minimized by minimizing this quantity for every value of \(y\). Given \(Y = y\), \(g(Y) = g(y)\) is a constant, so it's a case 1 problem with \(a = g(y)\): the best constant is the (conditional) mean, \(E(X \mid Y = y)\), and the error is the conditional variance.`) },
              { title: "Jointly Gaussian: linear is optimal", fig: { type: "tiles", items: [["MAP", "", "\\(\\rho\\frac{\\sigma_X}{\\sigma_Y}(y - m_Y) + m_X\\)"], ["linear MMSE", "", "same"], ["E(X | Y = y)", "", "same"]] },
                html: R`<p>For jointly Gaussian \(X, Y\), \(f_X(x \mid y)\) is Gaussian with mean \(E(X \mid Y = y) = E(X) + \rho_{XY}\dfrac{\sigma_X}{\sigma_Y}(y - E(Y))\), which is already linear in \(y\) and equals the linear MMSE.</p>` +
                  h.thm("Jointly Gaussian X, Y", R`The linear MMSE estimator is optimal (no nonlinear estimator does better), and it is the same as the MAP estimator.`) +
                  R`<p>Its error: \(\mathrm{VAR}(X \mid y) = \sigma_X^2(1 - \rho^2)\) for every \(y\), so \(e^* = \sigma_X^2(1 - \rho^2)\), matching case 2.</p>` }
            ],
            remember: [R`Best estimator of any form: \(g^*(y) = E(X \mid Y = y)\), the regression curve. ✍️`, R`Its error: \(\int\mathrm{VAR}(X \mid Y = y)f_Y(y)dy\).`, R`Why: minimize the conditional MSE for each \(y\) → case 1 → conditional mean.`, R`Jointly Gaussian: linear MMSE is optimal and equals MAP. ✍️`],
            check: [
              Q(R`The MMSE-optimal estimator of \(X\) given \(Y = y\) (any function allowed) is…`, R`\(E(X \mid Y = y)\)`, [R`\(\arg\max_x f_X(x \mid y)\)`, R`\(\rho\frac{\sigma_X}{\sigma_Y}y\)`, R`\(E(X)\)`], R`The regression curve.`),
              TF(R`For jointly Gaussian \(X, Y\), a nonlinear estimator can beat the linear MMSE estimator.`, false, R`\(E(X \mid y)\) is already linear.`),
              TF(R`For jointly Gaussian \(X, Y\), the linear MMSE estimate equals the MAP estimate.`, true, R`The conditional PDF is Gaussian: its mean is its peak.`),
              Q(R`The error of the regression curve is…`, R`\(\int\mathrm{VAR}(X \mid Y = y)f_Y(y)\,dy\)`, [R`\(\mathrm{VAR}(X)\)`, R`\(\int E(X \mid y)f_Y(y)\,dy\)`, R`\(\sigma_X^2\rho^2\)`], R`Average conditional variance.`),
              Q(R`Why can we minimize \(E[(X - g(Y))^2 \mid Y = y]\) separately for each \(y\)?`, R`Each conditional term is ≥ 0 and the total is their \(f_Y\)-weighted integral`, [R`Because \(X\) and \(Y\) are independent`, R`Because \(g\) must be linear`, R`Because \(f_Y\) is constant`], R`Minimize every piece, minimize the sum.`)
            ] }
        ],
        cards: [
          [R`Jointly Gaussian \(\hat X_{MAP}\)`, R`\(\rho\frac{\sigma_X}{\sigma_Y}(y - m_Y) + m_X\)`],
          [R`Jointly Gaussian \(\hat X_{ML}\)`, R`\(\frac{\sigma_X}{\rho\sigma_Y}(y - m_Y) + m_X\)`],
          [R`Conditional PDF \(f_X(x \mid y)\), jointly Gaussian: mean and variance`, R`Mean \(m_X + \rho\frac{\sigma_X}{\sigma_Y}(y - m_Y)\), variance \(\sigma_X^2(1 - \rho^2)\).`],
          [R`Optimal nonlinear MMSE estimator`, R`\(g^*(y) = E(X \mid Y = y)\), the regression curve.`],
          [R`Error of the regression curve`, R`\(e^* = \int\mathrm{VAR}(X \mid Y = y)f_Y(y)dy\)`],
          [R`Why \(E(X \mid Y = y)\) is MMSE-optimal`, R`Minimize the nonnegative conditional MSE for each \(y\); given \(y\), \(g(y)\) is a constant, so case 1 gives the conditional mean.`],
          [R`Jointly Gaussian: linear MMSE vs optimal vs MAP`, R`All the same: linear MMSE is optimal and equals MAP.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "heuristic", title: "Reading the linear MMSE; orthogonality", goal: "Standardize, scale by ρσ_X, shift by E(X); the error is orthogonal to Y.",
            pages: [
              { title: "Heuristic explanation", fig: { type: "flow", steps: ["\\(\\frac{Y - E(Y)}{\\sigma_Y}\\): standardized Y (mean 0, var 1)", "× \\(\\rho_{XY}\\sigma_X\\): variance of X scaled by ρ", "+ E(X): shifted to the mean of X"] },
                html: R`<p>\(\hat X = \rho_{XY}\sigma_X\dfrac{Y - E(Y)}{\sigma_Y} + E(X)\). The standardized \(Y\) has mean 0 and variance 1; multiplying by \(\rho_{XY}\sigma_X\) rescales it to the spread of \(X\), shrunk by \(\rho\); adding \(E(X)\) shifts it to the mean of \(X\).</p>` },
              { title: "Orthogonality principle (standard teaching)", fig: { type: "html", html: R`<div class="formula">\[E\big[(X - a^*Y - b^*)\,Y\big] = 0, \qquad E\big[X - a^*Y - b^*\big] = 0\]</div>` },
                html: R`<p>Not on the slides, but a quick way to rederive the linear MMSE: at the optimum the error \(X - \hat X\) has mean 0 and is <b>orthogonal</b> to the observation \(Y\). These are just \(\partial e/\partial b = 0\) and \(\partial e/\partial a = 0\). The two equations give \(b^* = E X - a^*E Y\) and \(\mathrm{COV}(X,Y) = a^*\mathrm{VAR}(Y)\).</p>` }
            ],
            remember: [R`\(\hat X\) = standardize \(Y\) → scale by \(\rho\sigma_X\) → shift by \(E(X)\).`, R`Optimal linear error: mean 0 and orthogonal to \(Y\).`],
            check: [
              TF(R`In the linear MMSE, the estimation error \(X - \hat X\) is orthogonal to \(Y\).`, true, R`That's \(\partial e/\partial a = 0\).`),
              Q(R`In \(\hat X = \rho\sigma_X\frac{Y - EY}{\sigma_Y} + EX\), what does \(\frac{Y - EY}{\sigma_Y}\) have?`, "mean 0 and variance 1", ["mean E(X) and variance σ²_X", "mean 0 and variance ρ²", "mean 1 and variance 0"], R`It's the standardized Y.`),
              TF(R`The linear MMSE estimate \(\hat X\) has the same variance as \(X\).`, false, R`Its variance is \(\rho^2\sigma_X^2 \le \sigma_X^2\).`)
            ] },

          { id: "channel", title: "Worked: MAP vs ML on a binary channel", goal: "See the prior flip the decision.",
            pages: [
              { title: "A noisy bit", fig: { type: "grid", colLabels: ["sent X", "P(X)", "P(Y = 1 | X)", "product"], rows: [["0", "0.9", "0.2", "0.18"], ["1", "0.1", "0.8", "0.08"]], hi: { "0,3": "a", "1,2": "b" } },
                html: R`<p>Standard teaching example (the slide's channel idea with numbers).</p>`,
                steps: [R`<b>Problem.</b> A 1 is sent with probability 0.1. The channel flips a bit with probability 0.2. We receive \(Y = 1\). Find \(\hat X_{ML}\) and \(\hat X_{MAP}\).`, R`ML: compare likelihoods. \(P(Y = 1 \mid X = 1) = 0.8 &gt; P(Y = 1 \mid X = 0) = 0.2\), so \(\hat X_{ML} = 1\).`, R`MAP: compare likelihood × prior. \(X = 1\): \(0.8 \cdot 0.1 = 0.08\). \(X = 0\): \(0.2 \cdot 0.9 = 0.18\). So \(\hat X_{MAP} = 0\).`, R`Posterior: \(P(X = 1 \mid Y = 1) = 0.08/0.26 \approx 0.31\). The rare 1 is still less likely than a flipped 0.`] }
            ],
            remember: [R`ML compares \(P(y \mid x)\); MAP compares \(P(y \mid x)P(x)\).`, R`A strong prior can make MAP disagree with ML.`],
            check: [
              Q(R`Same channel, but 0 and 1 are equally likely. Received \(Y = 1\). \(\hat X_{MAP} = ?\)`, "1", ["0", "either", "can't tell"], R`Equal priors: MAP = ML = 1.`),
              Q(R`Prior \(P(X = 1) = 0.1\), flip probability 0.2, \(Y = 1\). \(P(X = 1 \mid Y = 1) = ?\)`, R`\(0.08/0.26\)`, [R`\(0.8\)`, R`\(0.08\)`, R`\(0.1\)`], R`Bayes: \(0.08/(0.08 + 0.18)\).`),
              TF(R`ML ignores the prior probabilities of \(X\).`, true, R`It uses only the likelihood.`)
            ] }
        ],
        cards: [
          [R`Heuristic reading of the linear MMSE`, R`Standardize \(Y\), scale by \(\rho\sigma_X\), shift by \(E(X)\).`],
          [R`Orthogonality principle (linear MMSE)`, R`\(E[(X - \hat X)Y] = 0\) and \(E[X - \hat X] = 0\) at the optimum.`],
          [R`Variance of the linear MMSE estimate \(\hat X\)`, R`\(\rho^2\sigma_X^2\)`]
        ]
      }
    }
  });
})();
