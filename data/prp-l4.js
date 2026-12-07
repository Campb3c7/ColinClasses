/* PRP Lecture 4: Functions, bounds and transformations (Lecture4_RVII.pptx).
   T1: Y = g(X) (equivalent events, PDF of g(X) by roots, linear case), rules for E and Var, Markov and Chebyshev.
   T2: characteristic function (inverse, scaling, moment theorem), probability generating function, Laplace transform, MGF.
   T3: skew and kurtosis, Bienaymé, Chernoff bound.
   Slide notes: the MGF exists only if E(e^{sX}) is finite near s = 0, which is stronger than "all moments exist"
   (standard teaching); Chernoff's integrals run over all x, not just from 0, unless X ≥ 0.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  Course.lecture("prp", {
    id: "l4", n: 4, title: "Functions, bounds and transforms",
    blurb: "PDF of Y = g(X), linearity rules, Markov/Chebyshev/Bienaymé/Chernoff bounds, characteristic function, PGF, Laplace transform, MGF and the moment theorems, skew and kurtosis.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "gofx", title: "Functions of a random variable", goal: "Find f_Y(y) for Y = g(X) by summing over the roots.",
            pages: [
              { title: "Equivalent events", fig: { type: "plot", x: [0, 6], y: [-0.2, 2.4], fns: [{ f: function (x) { return 1 + 0.8 * Math.sin(1.4 * x) + 0.12 * x; } }], hlines: [[0.9, "a"]], xticks: [0, 6], yticks: [0], xl: "x", yl: "g(x)", caption: "{g(X) < a} happens exactly when X falls in the x-intervals where the curve is below the line." },
                html: R`<p>If \(X\) is a random variable, \(Y = g(X)\) is also a random variable, and</p>` + h.F(R`E(g(X)) = \int_{-\infty}^{\infty} g(x)\,f_X(x)\,dx`) +
                  R`<p>Any event \(\{g(X) \le a\}\) can be seen as a union of events in \(S_X\): the <b>equivalent event</b>. If \(\{g(X) &lt; a\} \leftrightarrow\) the x-intervals \(\{i, j, k\}\), then \(P(g(X) &lt; a) = P(X \in i) + P(X \in j) + P(X \in k)\).</p>` },
              { title: "The PDF of Y = g(X)", fig: { type: "flow", steps: ["solve y = g(x): roots x₁, …, xₙ", "at each root: f_X(x_k)", "divide by |dy/dx| there", "add them up"] },
                html: h.thm("PDF of a function of a RV", R`If \(y = g(x)\) has solutions \(\{x_k\}\): \[f_Y(y) = \sum_k f_X(x_k)\left|\frac{dx}{dy}\right|_{x = x_k} = \sum_k \frac{f_X(x_k)}{|dy/dx|_{x = x_k}}.\]`) +
                  h.why(R`The thin strip \(y &lt; Y &lt; y + dy\) comes from one thin x-interval per root: \(P(y &lt; Y &lt; y + dy) = \sum_k P(x_k &lt; X &lt; x_k + dx_k)\), so \(f_Y(y)|dy| \approx \sum_k f_X(x_k)|dx_k|\), exact as the increments go to 0. Absolute values because probabilities (lengths) are positive even where \(g\) decreases.`),
                steps: [R`<b>Problem.</b> \(X\) uniform on \([-1, 1]\), \(Y = X^2\). Find \(f_Y(y)\).`, R`For \(0 &lt; y \le 1\): roots \(x = \pm\sqrt y\). \(|dy/dx| = |2x| = 2\sqrt y\) at both.`, R`\(f_X = 1/2\) at both roots, so \(f_Y(y) = \dfrac{1/2}{2\sqrt y} + \dfrac{1/2}{2\sqrt y} = \dfrac{1}{2\sqrt y}\), \(0 &lt; y \le 1\).`, R`Check: \(\int_0^1 \frac{1}{2\sqrt y}dy = [\sqrt y]_0^1 = 1\) ✓.`] },
              { title: "Linear case: Y = aX + b", fig: { type: "plot", x: [-4, 8], y: [0, 0.42], fns: [{ f: function (x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }, label: "f_X", lx: -1.5 }, { f: function (x) { return Math.exp(-(x - 2) * (x - 2) / 8) / Math.sqrt(8 * Math.PI); }, label: "f_Y, Y = 2X + 2", lx: 4.5 }], xticks: [-4, 0, 2, 4, 8], yticks: [0], xl: "" },
                html: R`<p>Only one solution: \(x = (y - b)/a\), and \(|dy/dx| = |a|\):</p>` + h.F(R`f_Y(y) = \frac{1}{|a|}\,f_X\!\left(\frac{y - b}{a}\right)`) + R`<p>Shift by \(b\), stretch by \(|a|\), and divide the height by \(|a|\) so the area stays 1.</p>` }
            ],
            remember: [R`\(E(g(X)) = \int g(x)f_X(x)dx\). ✍️`, R`\(f_Y(y) = \sum_k f_X(x_k)/|dy/dx|_{x_k}\) over all roots of \(y = g(x)\). ✍️`, R`Linear: \(f_Y(y) = \frac{1}{|a|}f_X\big(\frac{y-b}{a}\big)\). ✍️`],
            check: [
              Q(R`\(Y = 3X - 1\). \(f_Y(y) = ?\)`, R`\(\tfrac13 f_X\big(\tfrac{y+1}{3}\big)\)`, [R`\(3 f_X(3y - 1)\)`, R`\(\tfrac13 f_X\big(\tfrac{y-1}{3}\big)\)`, R`\(f_X\big(\tfrac{y+1}{3}\big)\)`], R`\(a = 3\), \(b = -1\).`),
              Q(R`\(X\) uniform on \([0, 1]\), \(Y = X^2\). \(f_Y(y)\) on \((0, 1]\) = ?`, R`\(\dfrac{1}{2\sqrt y}\)`, [R`\(\dfrac{1}{\sqrt y}\)`, R`\(2\sqrt y\)`, R`\(2y\)`], R`One root \(\sqrt y\) (x ≥ 0 only); \(|dy/dx| = 2\sqrt y\).`),
              TF(R`In the formula for \(f_Y\), the derivative \(dy/dx\) is used in absolute value.`, true, R`Densities must stay positive where \(g\) is decreasing.`),
              TF(R`A function of a random variable is generally not a random variable.`, false, R`\(Y = g(X)\) is also a random variable.`),
              Q(R`If \(y = g(x)\) has 3 roots, \(f_Y(y)\) is…`, R`a sum of 3 terms, one per root`, [R`the largest of the 3 terms`, R`the product of 3 terms`, R`undefined`], R`Each root contributes a strip of probability.`)
            ] },

          { id: "rules", title: "Rules for E and Var", goal: "Constants and scaling inside E and Var.",
            pages: [
              { title: "Some useful facts", fig: { type: "vs", items: [["Expectation", R`\(E(c) = c\)<br>\(E(cX) = cE(X)\)<br>\(E(X + c) = E(X) + c\)`], ["Variance", R`\(\mathrm{Var}(c) = 0\)<br>\(\mathrm{Var}(cX) = c^2\mathrm{Var}(X)\)<br>\(\mathrm{Var}(X + c) = \mathrm{Var}(X)\)`]] },
                html: h.F(R`\mathrm{Var}(g(X)) = E\big[(g(X) - E(g(X)))^2\big] = \int_{-\infty}^\infty \big(g(x) - E(g(X))\big)^2 f_X(x)\,dx`) +
                  R`<p>Put together: \(E(aX + b) = aE(X) + b\) and \(\mathrm{Var}(aX + b) = a^2\mathrm{Var}(X)\).</p>` +
                  h.why(R`\(\mathrm{Var}(cX) = E[(cX - cE X)^2] = c^2E[(X - EX)^2]\). Adding a constant shifts \(X\) and its mean by the same amount, so the deviation \(X - EX\) is unchanged.`) }
            ],
            remember: [R`\(E(aX + b) = aE(X) + b\). ✍️`, R`\(\mathrm{Var}(aX + b) = a^2\mathrm{Var}(X)\); \(\mathrm{Var}(c) = 0\). ✍️`],
            check: [
              Q(R`\(\mathrm{Var}(X) = 4\). \(\mathrm{Var}(-3X + 7) = ?\)`, "36", ["-12", "12", "43"], R`\((-3)^2 \cdot 4\); the +7 doesn't matter.`),
              Q(R`\(E(X) = 2\). \(E(5X - 1) = ?\)`, "9", ["10", "11", "4"], R`\(5 \cdot 2 - 1\).`),
              TF(R`\(\mathrm{Var}(X + c) = \mathrm{Var}(X) + c^2\).`, false, R`Adding a constant doesn't change the variance.`),
              TF(R`\(\mathrm{Var}(-X) = \mathrm{Var}(X)\).`, true, R`\((-1)^2 = 1\).`)
            ] },

          { id: "markov", title: "Markov and Chebyshev inequalities", goal: "State both exactly and understand the one-line proofs.",
            pages: [
              { title: "Markov inequality", fig: { type: "plot", x: [-0.5, 5], y: [-0.1, 1.6], fns: [{ f: function (x) { return x < 2 ? 0 : 1; }, n: 600, label: "I_A(x)", lx: 3.5 }, { f: function (x) { return x / 2; }, from: 0, label: "g(x) = x/a", lx: 2.9 }], vlines: [[2, "a"]], xticks: [0, [2, "a"]], yticks: [0, 1], xl: "x", caption: "x/a sits above the indicator of {x ≥ a} for every x ≥ 0." },
                html: h.thm("Markov inequality", R`If \(X \ge 0\) and \(a &gt; 0\): \[P(X \ge a) \le \frac{E(X)}{a}.\] Useful only if \(a &gt; E(X)\) (otherwise the bound is ≥ 1).`) +
                  h.why(R`\[E(X) = \int_0^\infty x f(x)dx \ \ge\ \int_a^\infty x f(x)dx \ \ge\ a\int_a^\infty f(x)dx = aP(X \ge a).\] Step 1 drops a nonnegative piece (needs \(X \ge 0\)). Step 2 uses \(x \ge a\) on the remaining range.`) },
              { title: "Chebyshev inequality", fig: { type: "plot", x: [-4, 4], y: [0, 0.45], fns: [{ f: function (x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); } }, { f: function (x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }, from: 2, to: 4, area: true }, { f: function (x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }, from: -4, to: -2, area: true }], xticks: [[-2, "m − a"], [0, "m"], [2, "m + a"]], yticks: [0], caption: "Chebyshev bounds the two shaded tails together by σ²/a²." },
                html: h.thm("Chebyshev inequality", R`For \(a &gt; 0\), \(m = E(X)\), \(\sigma^2 = \mathrm{Var}(X)\): \[P(|X - m| \ge a) \le \frac{\sigma^2}{a^2}.\] Setting \(a = k\sigma\): \(P(|X - m| \ge k\sigma) \le \dfrac{1}{k^2}\), \(k &gt; 0\).`) +
                  h.why(R`(standard teaching) Apply Markov to the nonnegative RV \((X - m)^2\) with threshold \(a^2\): \(P(|X - m| \ge a) = P((X - m)^2 \ge a^2) \le \frac{E[(X-m)^2]}{a^2} = \frac{\sigma^2}{a^2}\).`) +
                  R`<p>Example from the slides: the probability that <b>any</b> random variable lies more than 4 standard deviations from its mean is less than \(1/16\). These bounds work for every distribution, so they are usually loose (a Gaussian's 2σ tail is ≈ 0.05, Chebyshev says ≤ 0.25).</p>` }
            ],
            remember: [R`Markov: \(X \ge 0\), \(a &gt; 0\): \(P(X \ge a) \le E(X)/a\). ✍️`, R`Chebyshev: \(P(|X - m| \ge a) \le \sigma^2/a^2\); \(P(|X - m| \ge k\sigma) \le 1/k^2\). ✍️`, R`Chebyshev = Markov applied to \((X - m)^2\).`],
            check: [
              Q(R`\(X \ge 0\), \(E(X) = 3\). Markov gives \(P(X \ge 12) \le\)`, R`\(1/4\)`, [R`\(1/12\)`, R`\(1/9\)`, R`\(3/4\)`], R`\(3/12\).`),
              Q(R`Chebyshev: \(P(|X - m| \ge 3\sigma) \le\)`, R`\(1/9\)`, [R`\(1/3\)`, R`\(0.003\)`, R`\(1/6\)`], R`\(1/k^2\) with \(k = 3\).`),
              TF(R`Markov's inequality holds for any random variable, even one that takes negative values.`, false, R`It needs \(X \ge 0\); the proof drops the integral over \([0, a)\), which must be nonnegative.`),
              TF(R`Chebyshev's inequality requires the random variable to be Gaussian.`, false, R`It holds for any RV with finite variance.`),
              Q(R`Chebyshev's inequality is proved by applying Markov's inequality to…`, R`\((X - m)^2\) with threshold \(a^2\)`, [R`\(|X|\) with threshold \(a\)`, R`\(e^{sX}\)`, R`\(X - m\) with threshold \(a\)`], R`\((X - m)^2 \ge 0\), so Markov applies.`),
              Q(R`\(E(X) = 10\), \(\mathrm{Var}(X) = 4\). A lower bound on \(P(6 &lt; X &lt; 14)\)?`, R`\(3/4\)`, [R`\(1/4\)`, R`\(0.95\)`, R`\(1/2\)`], R`\(P(|X - 10| \ge 4) \le 4/16\), so the complement is ≥ 3/4.`)
            ] }
        ],
        cards: [
          [R`\(E(g(X))\)`, R`\(\int_{-\infty}^\infty g(x)f_X(x)dx\)`],
          [R`What is an "equivalent event"?`, R`The event \(\{g(X) \le a\}\) written as the union of the x-sets in \(S_X\) where \(g(x) \le a\).`],
          [R`PDF of \(Y = g(X)\)`, R`\(f_Y(y) = \sum_k \dfrac{f_X(x_k)}{|dy/dx|_{x = x_k}}\), sum over all roots \(x_k\) of \(y = g(x)\).`],
          [R`PDF of \(Y = aX + b\)`, R`\(f_Y(y) = \frac{1}{|a|}f_X\big(\frac{y - b}{a}\big)\)`],
          [R`\(E(cX)\), \(E(X + c)\), \(E(c)\)`, R`\(cE(X)\), \(E(X) + c\), \(c\).`],
          [R`\(\mathrm{Var}(cX)\), \(\mathrm{Var}(X + c)\), \(\mathrm{Var}(c)\)`, R`\(c^2\mathrm{Var}(X)\), \(\mathrm{Var}(X)\), 0.`],
          [R`State the Markov inequality`, R`If \(X \ge 0\), \(a &gt; 0\): \(P(X \ge a) \le E(X)/a\). (Useful only if \(a &gt; E(X)\).)`],
          [R`Proof idea of Markov`, R`\(E X = \int_0^\infty xf \ge \int_a^\infty xf \ge a\int_a^\infty f = aP(X \ge a)\).`],
          [R`State the Chebyshev inequality`, R`\(P(|X - m| \ge a) \le \sigma^2/a^2\), \(a &gt; 0\), \(m = E(X)\). Equivalently \(P(|X - m| \ge k\sigma) \le 1/k^2\).`],
          [R`How does Chebyshev follow from Markov?`, R`Markov on \((X - m)^2 \ge 0\) with threshold \(a^2\).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "charfn", title: "Characteristic function", goal: "Define Φ_X, invert it, and state the moment theorem.",
            pages: [
              { title: "The Fourier transform of the PDF", fig: { type: "flow", steps: ["PDF \\(f_X(x)\\)", "FT ⇄ FT⁻¹", "characteristic function \\(\\Phi_X(\\omega)\\)"] },
                html: R`<p>Transforms are useful for: calculating moments, analyzing sums of random variables, proving general properties (e.g. stability), and simplifying the analysis of distributions.</p>` +
                  h.def("Characteristic function", R`\[\Phi_X(\omega) = E\big(e^{j\omega X}\big) = \int_{-\infty}^{\infty} f_X(x)e^{j\omega x}\,dx, \qquad j = \sqrt{-1}.\] It is the Fourier transform of \(f_X\) (with \(+j\)), so \[f_X(x) = \frac{1}{2\pi}\int_{-\infty}^\infty \Phi_X(\omega)e^{-j\omega x}\,d\omega.\]`) +
                  R`<p>Discrete: \(\Phi_X(\omega) = \sum_k p_X(x_k)e^{j\omega x_k}\). Integer-valued: \(\Phi_X(\omega) = \sum_k p_X(k)e^{j\omega k}\) is <b>periodic</b> (period \(2\pi\)), and \(p_X(k) = \frac{1}{2\pi}\int_0^{2\pi}\Phi_X(\omega)e^{-j\omega k}d\omega\).</p><p>Scaling: if \(Y = aX\), \(\Phi_Y(\omega) = E(e^{j\omega aX}) = \Phi_X(a\omega)\).</p>` },
              { title: "The moment theorem", fig: { type: "html", html: R`<div class="formula">\[\Phi_X(\omega) = \underbrace{\textstyle\int f_X\,dx}_{1} + j\omega\underbrace{\textstyle\int x f_X\,dx}_{E(X)} + \frac{(j\omega)^2}{2!}\underbrace{\textstyle\int x^2 f_X\,dx}_{E(X^2)} + \cdots = \sum_{k=0}^\infty \frac{(j\omega)^k}{k!}E(X^k)\]</div>` },
                html: h.thm("Moment theorem", R`\[E(X^n) = \frac{1}{j^n}\frac{d^n}{d\omega^n}\Phi_X(\omega)\Big|_{\omega = 0}.\]`) +
                  h.why(R`Expand \(e^{j\omega x} = 1 + j\omega x + \frac{(j\omega x)^2}{2!} + \cdots\) inside the integral to get the series above. Differentiate \(n\) times: terms with \(k &lt; n\) vanish (ω disappears after \(k\) derivatives); terms with \(k &gt; n\) still have a factor \(\omega^{k-n}\), which is 0 at \(\omega = 0\); the \(k = n\) term gives \(\frac{j^n}{n!}n!\,E(X^n) = j^nE(X^n)\). Holds only when the power series converges, and then <b>the PDF is completely determined by the moments of \(X\)</b>.`),
                steps: [R`<b>Problem.</b> Exponential: \(\Phi_X(\omega) = \dfrac{\lambda}{\lambda - j\omega}\) (standard teaching). Find \(E(X)\).`, R`\(\Phi_X'(\omega) = \dfrac{j\lambda}{(\lambda - j\omega)^2}\), so \(\Phi_X'(0) = j/\lambda\).`, R`\(E(X) = \frac1j\Phi_X'(0) = 1/\lambda\) ✓.`] }
            ],
            remember: [R`\(\Phi_X(\omega) = E(e^{j\omega X}) = \int f_X(x)e^{j\omega x}dx\); \(f_X(x) = \frac{1}{2\pi}\int \Phi_X(\omega)e^{-j\omega x}d\omega\). ✍️`, R`Moment theorem: \(E(X^n) = \frac{1}{j^n}\frac{d^n}{d\omega^n}\Phi_X(\omega)\big|_{\omega=0}\). ✍️`, R`\(Y = aX \Rightarrow \Phi_Y(\omega) = \Phi_X(a\omega)\). Integer-valued: Φ is \(2\pi\)-periodic.`],
            check: [
              Q(R`The characteristic function is defined as…`, R`\(E(e^{j\omega X})\)`, [R`\(E(e^{-sX})\)`, R`\(E(z^X)\)`, R`\(E(e^{sX})\)`], R`Laplace uses \(e^{-sX}\), PGF uses \(z^N\), MGF uses \(e^{sX}\).`),
              Q(R`\(E(X^2)\) from the characteristic function:`, R`\(-\Phi_X''(0)\)`, [R`\(\Phi_X''(0)\)`, R`\(j\Phi_X''(0)\)`, R`\(\Phi_X'(0)^2\)`], R`\(1/j^2 = -1\).`),
              TF(R`\(\Phi_X(0) = 1\) for every random variable.`, true, R`\(\int f_X = 1\).`),
              Q(R`\(Y = 2X\). \(\Phi_Y(\omega) = ?\)`, R`\(\Phi_X(2\omega)\)`, [R`\(2\Phi_X(\omega)\)`, R`\(\Phi_X(\omega/2)\)`, R`\(\Phi_X(\omega)^2\)`], R`\(E(e^{j\omega 2X})\).`),
              TF(R`For an integer-valued random variable, \(\Phi_X(\omega)\) is periodic in \(\omega\).`, true, R`\(e^{j(\omega + 2\pi)k} = e^{j\omega k}\).`),
              Q(R`In the moment-theorem proof, why do terms with \(k &gt; n\) vanish at \(\omega = 0\)?`, R`They still contain a factor \(\omega^{k-n}\)`, [R`They are differentiated to zero`, R`\(E(X^k) = 0\) for \(k &gt; n\)`, R`The series is truncated`], R`Terms with \(k &lt; n\) are differentiated away; terms with \(k &gt; n\) keep a power of ω.`)
            ] },

          { id: "pgf", title: "Probability generating function", goal: "PGF definition, PMF from derivatives, mean and variance from G(1).",
            pages: [
              { title: "z-transform of the PMF", fig: { type: "tiles", items: [["G(1)", "= 1", ""], ["G′(1)", "= E(N)", ""], ["G″(1)", "= E(N(N−1))", ""], ["G⁽ᵏ⁾(0)/k!", "= p_N(k)", ""]] },
                html: h.def("Probability generating function", R`For a nonnegative integer-valued random variable \(N\): \[G_N(z) = E(z^N) = \sum_{k=0}^\infty p_N(k)z^k.\] Note \(\Phi_N(\omega) = G_N(e^{j\omega})\).`) +
                  R`<p>It generates the PMF: \(p_N(k) = \dfrac{1}{k!}\dfrac{d^k}{dz^k}G_N(z)\Big|_{z = 0}\). (A 2-sided z-transform works when the RV is integer-valued but could be negative.)</p>` +
                  h.F(R`\frac{d^n}{dz^n}G_N(z) = \sum_{k=0}^\infty p_N(k)\prod_{i=0}^{n-1}(k - i)\,z^{k-n} \Rightarrow G_N'(1) = E(N),\quad G_N''(1) = E(N(N-1)) = E(N^2) - E(N)`) +
                  h.F(R`\mathrm{Var}(N) = G_N''(1) + G_N'(1) - \big(G_N'(1)\big)^2`),
                steps: [R`<b>Problem.</b> Poisson: \(G_N(z) = \sum \frac{\alpha^k}{k!}e^{-\alpha}z^k = e^{\alpha(z - 1)}\). Find mean and variance.`, R`\(G' = \alpha e^{\alpha(z-1)}\), \(G'(1) = \alpha\). \(G'' = \alpha^2 e^{\alpha(z-1)}\), \(G''(1) = \alpha^2\).`, R`\(E(N) = \alpha\); \(\mathrm{Var}(N) = \alpha^2 + \alpha - \alpha^2 = \alpha\) ✓.`] }
            ],
            remember: [R`PGF: \(G_N(z) = E(z^N) = \sum_k p_N(k)z^k\) (nonnegative integer RVs). ✍️`, R`\(p_N(k) = \frac{1}{k!}G_N^{(k)}(0)\); \(E(N) = G'(1)\); \(\mathrm{Var}(N) = G''(1) + G'(1) - G'(1)^2\). ✍️`, R`\(\Phi_N(\omega) = G_N(e^{j\omega})\).`],
            check: [
              Q(R`\(G_N(z) = (0.5 + 0.5z)^2\). \(E(N) = ?\)`, "1", ["0.5", "2", "0.25"], R`\(G' = 2(0.5 + 0.5z)(0.5)\); at 1: 1. (Binomial n = 2, p = ½.)`),
              Q(R`\(G_N''(1)\) equals…`, R`\(E(N(N-1))\)`, [R`\(E(N^2)\)`, R`\(\mathrm{Var}(N)\)`, R`\((E N)^2\)`], R`Each derivative pulls down \(k\), then \(k - 1\).`),
              Q(R`\(p_N(0)\) from the PGF is…`, R`\(G_N(0)\)`, [R`\(G_N(1)\)`, R`\(G_N'(0)\)`, R`\(G_N'(1)\)`], R`Only the \(z^0\) term survives at \(z = 0\).`),
              TF(R`\(G_N(1) = 1\) for any PGF.`, true, R`\(\sum_k p_N(k) = 1\).`),
              Q(R`Relation between PGF and characteristic function:`, R`\(\Phi_N(\omega) = G_N(e^{j\omega})\)`, [R`\(\Phi_N(\omega) = G_N(j\omega)\)`, R`\(G_N(z) = \Phi_N(z)\)`, R`\(\Phi_N(\omega) = G_N(e^{-j\omega})\)`], R`Substitute \(z = e^{j\omega}\).`)
            ] },

          { id: "laplace", title: "Laplace transform and moment generating function", goal: "X*(s) for nonnegative RVs; MGF in general; their moment theorems.",
            pages: [
              { title: "Two more transforms", fig: { type: "vs", items: [["Laplace (X ≥ 0)", R`\[X^*(s) = \int_0^\infty f_X(x)e^{-sx}dx = E(e^{-sX})\]\[E(X^n) = (-1)^n\frac{d^n}{ds^n}X^*(s)\Big|_{s=0}\]`], ["MGF (general)", R`\[\Theta_X(s) = E(e^{sX}) = \int_{-\infty}^\infty e^{sx}f_X(x)dx\]\[E(X^n) = \frac{d^n}{ds^n}\Theta_X(s)\Big|_{s=0}\]`]] },
                html: R`<p>For nonnegative continuous RVs use the Laplace transform. In general, the moment generating function (\(s\) complex):</p>` +
                  h.F(R`\Theta_X(s) = E(e^{sX}) = E\left[1 + sX + \frac{(sX)^2}{2!} + \cdots\right] = 1 + sE(X) + \frac{s^2}{2!}E(X^2) + \cdots + \frac{s^n}{n!}E(X^n) + \cdots`) +
                  R`<p>so the \(n\)th derivative at \(s = 0\) picks out \(E(X^n)\) (no \(j\) factors, no sign flips).</p>` +
                  h.fix(R`The slide says the MGF exists "if all \(E(X^n)\) exist". Strictly (standard teaching) it needs \(E(e^{sX}) &lt; \infty\) for \(s\) near 0, which is stronger: the lognormal has all moments but no MGF. The characteristic function always exists.`) }
            ],
            remember: [R`Laplace: \(X^*(s) = E(e^{-sX})\), \(E(X^n) = (-1)^n X^{*(n)}(0)\).`, R`MGF: \(\Theta_X(s) = E(e^{sX})\), \(E(X^n) = \Theta_X^{(n)}(0)\). ✍️`, R`Char. fn: divide by \(j^n\); Laplace: multiply by \((-1)^n\); MGF: nothing.`],
            check: [
              Q(R`MGF: \(E(X^n) = ?\)`, R`\(\frac{d^n}{ds^n}\Theta_X(s)\big|_{s=0}\)`, [R`\(\frac{1}{j^n}\frac{d^n}{ds^n}\Theta_X(s)\big|_{s=0}\)`, R`\((-1)^n\frac{d^n}{ds^n}\Theta_X(s)\big|_{s=0}\)`, R`\(\frac{1}{n!}\frac{d^n}{ds^n}\Theta_X(s)\big|_{s=1}\)`], R`\(\Theta = \sum \frac{s^n}{n!}E(X^n)\).`),
              Q(R`Laplace transform of a nonnegative RV:`, R`\(E(e^{-sX})\)`, [R`\(E(e^{sX})\)`, R`\(E(e^{j\omega X})\)`, R`\(E(s^X)\)`], R`\(\int_0^\infty f_X(x)e^{-sx}dx\).`),
              TF(R`With the Laplace transform, \(E(X) = -\frac{d}{ds}X^*(s)\big|_{s=0}\).`, true, R`\((-1)^1\).`),
              TF(R`If all moments \(E(X^n)\) exist, the MGF is guaranteed to exist.`, false, R`Counterexample: lognormal. (The slide's wording is loose.)`)
            ] }
        ],
        cards: [
          [R`Define the characteristic function`, R`\(\Phi_X(\omega) = E(e^{j\omega X}) = \int f_X(x)e^{j\omega x}dx\) (Fourier transform of the PDF).`],
          [R`Inverse: PDF from \(\Phi_X\)`, R`\(f_X(x) = \frac{1}{2\pi}\int_{-\infty}^\infty \Phi_X(\omega)e^{-j\omega x}d\omega\)`],
          [R`State the moment theorem (char. fn)`, R`\(E(X^n) = \frac{1}{j^n}\frac{d^n}{d\omega^n}\Phi_X(\omega)\big|_{\omega=0}\)`],
          [R`Proof idea of the moment theorem`, R`\(\Phi_X(\omega) = \sum_k \frac{(j\omega)^k}{k!}E(X^k)\); after \(n\) derivatives at ω = 0, only \(k = n\) survives: \(j^nE(X^n)\).`],
          [R`Char. fn of \(Y = aX\)`, R`\(\Phi_Y(\omega) = \Phi_X(a\omega)\)`],
          [R`Integer-valued RV: \(\Phi_X\) and inverse`, R`\(\Phi_X(\omega) = \sum_k p_X(k)e^{j\omega k}\) (periodic); \(p_X(k) = \frac{1}{2\pi}\int_0^{2\pi}\Phi_X(\omega)e^{-j\omega k}d\omega\).`],
          [R`Define the PGF`, R`\(G_N(z) = E(z^N) = \sum_{k\ge0} p_N(k)z^k\), for nonnegative integer \(N\).`],
          [R`PMF from the PGF`, R`\(p_N(k) = \frac{1}{k!}\frac{d^k}{dz^k}G_N(z)\big|_{z=0}\)`],
          [R`Mean and variance from the PGF`, R`\(E(N) = G'(1)\); \(\mathrm{Var}(N) = G''(1) + G'(1) - (G'(1))^2\).`],
          [R`PGF of Poisson(α)`, R`\(e^{\alpha(z-1)}\)`],
          [R`Laplace transform of \(X \ge 0\) and its moment theorem`, R`\(X^*(s) = E(e^{-sX})\); \(E(X^n) = (-1)^n\frac{d^n}{ds^n}X^*(s)|_{s=0}\).`],
          [R`Define the MGF and its moment theorem`, R`\(\Theta_X(s) = E(e^{sX})\); \(E(X^n) = \frac{d^n}{ds^n}\Theta_X(s)|_{s=0}\).`],
          [R`Four uses of transform methods`, R`Calculating moments; statistics of sums of RVs; proving general properties (e.g. stability); simplifying analysis of distributions.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "shape", title: "Skew and kurtosis", goal: "Formulas and what the sign means.",
            pages: [
              { title: "Asymmetry and peakiness", fig: { type: "plot", x: [0, 8], y: [0, 0.4], fns: [{ f: function (x) { return x * x * Math.exp(-x) / 2; }, label: "skew > 0 (right tail)", lx: 4.2 }], xticks: [0, 8], yticks: [0], xl: "x" },
                html: h.def("Skew", R`\[\mathrm{Skew}(X) = E\left[\left(\frac{X - E[X]}{\sigma_X}\right)^3\right]\] Skew &lt; 0: left tail bigger; = 0: symmetric tails; &gt; 0: right tail bigger.`) +
                  h.def("Kurtosis (excess)", R`\[\mathrm{Kurtosis}(X) = E\left[\left(\frac{X - E[X]}{\sigma_X}\right)^4\right] - 3\] The −3 sets the Gaussian's kurtosis to 0 (mesokurtic). Positive: leptokurtic (peakier, heavier tails). Negative: platykurtic (flatter).`) }
            ],
            remember: [R`Skew = \(E[((X - EX)/\sigma)^3]\): sign tells which tail is bigger.`, R`Excess kurtosis = \(E[((X - EX)/\sigma)^4] - 3\): Gaussian = 0; + peaky, − flat.`],
            check: [
              TF(R`A Gaussian has excess kurtosis 0.`, true, R`That's why 3 is subtracted.`),
              Q(R`A distribution with a long right tail has skew…`, "> 0", ["< 0", "= 0", "= 3"], R`Positive skew = right tail bigger.`),
              Q(R`Skew is built from the…`, "3rd standardized central moment", ["3rd moment", "4th standardized central moment", "2nd central moment"], R`\(E[((X - m)/\sigma)^3]\).`)
            ] },

          { id: "chernoff", title: "Bienaymé and Chernoff bounds", goal: "The general moment bound, and Chernoff via an exponential that dominates the indicator.",
            pages: [
              { title: "Bienaymé", fig: { type: "tiles", items: [["n = 2, b = m", "Chebyshev", ""], ["any n ≥ 2, any b", "Bienaymé", ""]] },
                html: h.thm("Bienaymé inequality", R`\[P(|X - b| \ge a) \le \frac{E(|X - b|^n)}{a^n}, \qquad a &gt; 0,\ n \ge 2.\] Chebyshev is the special case \(b = m\), \(n = 2\).`) +
                  h.why(R`Markov on \(|X - b|^n \ge 0\) with threshold \(a^n\).`) },
              { title: "Chernoff bound", fig: { type: "plot", x: [-1, 4], y: [-0.1, 2.2], fns: [{ f: function (x) { return x < 2 ? 0 : 1; }, n: 600, label: "I_A(x)", lx: 3.3 }, { f: function (x) { return Math.exp(1.2 * (x - 2)); }, label: "e^{s(x−a)}", lx: 2.35 }], vlines: [[2, "a"]], xticks: [[2, "a"]], yticks: [0, 1], xl: "x", caption: "e^{s(x−a)} ≥ the indicator everywhere, and equals 1 at x = a." },
                html: R`<p>Idea: for \(A = \{x \ge a\}\), bound the indicator \(I_A(x)\) by a function \(g(x) \ge I_A(x)\): \(P(X \ge a) = \int I_A f_X \le \int g f_X\). With \(g(x) = x/a\) you get Markov. With \(g(x) = e^{s(x-a)}\), \(s &gt; 0\):</p>` +
                  h.thm("Chernoff bound", R`\[P(X \ge a) \le \int e^{s(x-a)}f_X(x)\,dx = e^{-sa}E\big[e^{sX}\big], \qquad s &gt; 0.\] The bound is made tight by minimizing over \(s\).`) +
                  R`<p>Especially useful when \(X\) is the sum of many independent \(X_i\): \(X = \sum_i X_i \Rightarrow E[e^{sX}] = \prod_i E[e^{sX_i}]\).</p>` +
                  h.fix(R`The slides integrate from 0, which assumes \(X \ge 0\). Chernoff needs no such assumption: \(e^{s(x-a)} \ge 0\) everywhere, so integrate over all \(x\).`),
                steps: [R`<b>Problem (standard teaching).</b> \(X\) standard Gaussian, \(E[e^{sX}] = e^{s^2/2}\). Chernoff bound on \(P(X \ge a)\)?`, R`Bound: \(e^{-sa + s^2/2}\). Minimize the exponent: \(-a + s = 0 \Rightarrow s = a\).`, R`\(P(X \ge a) \le e^{-a^2/2}\).`] }
            ],
            remember: [R`Bienaymé: \(P(|X - b| \ge a) \le E|X - b|^n/a^n\), \(n \ge 2\); Chebyshev = (\(b = m\), \(n = 2\)).`, R`Chernoff: \(P(X \ge a) \le e^{-sa}E[e^{sX}]\), any \(s &gt; 0\); minimize over \(s\). ✍️`, R`For sums of independent RVs: \(E[e^{sX}] = \prod_i E[e^{sX_i}]\).`],
            check: [
              Q(R`Chernoff bound on \(P(X \ge a)\):`, R`\(e^{-sa}E[e^{sX}]\), \(s &gt; 0\)`, [R`\(e^{sa}E[e^{-sX}]\)`, R`\(E[X]/a\)`, R`\(\sigma^2/a^2\)`], R`From \(g(x) = e^{s(x-a)} \ge I_A(x)\).`),
              TF(R`Chebyshev's inequality is a special case of Bienaymé's with \(b = m\) and \(n = 2\).`, true, R`\(E|X - m|^2 = \sigma^2\).`),
              Q(R`Markov's inequality is the "bound the indicator" method with \(g(x) = \)`, R`\(x/a\)`, [R`\(e^{s(x-a)}\)`, R`\((x - m)^2/a^2\)`, R`\(1\)`], R`\(\int (x/a)f = E(X)/a\).`),
              TF(R`The Chernoff bound is tightened by choosing the \(s &gt; 0\) that minimizes \(e^{-sa}E[e^{sX}]\).`, true, R`Every \(s &gt; 0\) gives a valid bound; take the best.`)
            ] }
        ],
        cards: [
          [R`Define skew`, R`\(E[((X - E X)/\sigma_X)^3]\); &lt;0 left tail bigger, 0 symmetric, &gt;0 right tail bigger.`],
          [R`Define (excess) kurtosis`, R`\(E[((X - EX)/\sigma_X)^4] - 3\); Gaussian = 0.`],
          [R`State the Bienaymé inequality`, R`\(P(|X - b| \ge a) \le E(|X - b|^n)/a^n\), \(a &gt; 0\), \(n \ge 2\).`],
          [R`State the Chernoff bound`, R`\(P(X \ge a) \le e^{-sa}E[e^{sX}]\) for any \(s &gt; 0\); minimize over \(s\).`],
          [R`Chernoff: why it works`, R`\(e^{s(x-a)} \ge I_{\{x \ge a\}}(x)\) for all \(x\) (it is positive, and ≥ 1 when \(x \ge a\)); integrate against \(f_X\).`],
          [R`Chernoff for \(X = \sum X_i\) independent`, R`\(E[e^{sX}] = \prod_i E[e^{sX_i}]\).`]
        ]
      }
    }
  });
})();
