/* PRP Lecture 9: Sums of random variables and long-term averages (Lecture9_SumRVs.pptx).
   T1: mean and variance of a sum; the sample mean (unbiased, σ²/n, Chebyshev sample size); weak and strong
       laws of large numbers; central limit theorem (+ general version, de Moivre–Laplace).
   T2: PDF of a sum of independent RVs via characteristic functions; using the CLT on problems;
       convergence of sequences: deterministic, Cauchy, sure, almost sure, mean-square, probability, distribution.
   T3: the five example sequences (U, V, W, Y, Z); how the modes imply each other.
   Slide fixes: general CLT exponent is −(s − μ_s)²/(2σ_s²) (square missing); convergence in probability is about
   being within ε (a band of width 2ε) of X.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  function gauss(x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }
  var MODES = R`<svg class="fg-plot" viewBox="0 0 420 220">` +
    R`<ellipse cx="210" cy="110" rx="200" ry="102" fill="#7fa8ff14" stroke="#7fa8ff" stroke-width="2"/>` +
    R`<ellipse cx="190" cy="110" rx="150" ry="80" fill="#4cd6a014" stroke="#4cd6a0" stroke-width="2"/>` +
    R`<ellipse cx="175" cy="110" rx="105" ry="58" fill="#ffa76b14" stroke="#ffa76b" stroke-width="2"/>` +
    R`<ellipse cx="110" cy="100" rx="58" ry="46" fill="#c3a6ff18" stroke="#c3a6ff" stroke-width="2"/>` +
    R`<ellipse cx="165" cy="118" rx="45" ry="26" fill="#f3cb5c22" stroke="#f3cb5c" stroke-width="2"/>` +
    R`<text x="380" y="114" class="fg-note" text-anchor="middle">dist</text><text x="318" y="114" class="fg-note" text-anchor="middle">prob</text>` +
    R`<text x="248" y="114" class="fg-note" text-anchor="middle">a.s.</text><text x="80" y="88" class="fg-note" text-anchor="middle">m.s.</text><text x="178" y="122" class="fg-note" text-anchor="middle">sure</text></svg>`;

  Course.lecture("prp", {
    id: "l9", n: 9, title: "Sums of random variables and limit theorems",
    blurb: "Mean and variance of sums, the sample mean, the weak and strong laws of large numbers, the central limit theorem, PDFs of sums via characteristic functions, and the modes of convergence of random sequences.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "varsum", title: "Mean and variance of a sum", goal: "Var of a sum = sum of variances + all the covariances.",
            pages: [
              { title: "Is Var(X + Y) = Var(X) + Var(Y)?", fig: { type: "html", html: R`<div class="formula">\[\mathrm{Var}(S_n) = \sum_{k=1}^n\mathrm{Var}(X_k) + \sum_{j=1}^n\sum_{\substack{k=1\\k \ne j}}^n\mathrm{Cov}(X_j, X_k)\]</div>` },
                html: R`<p>Let \(S_n = X_1 + X_2 + \cdots + X_n\). Of course \(E(S_n) = \sum_k E(X_k)\). For the variance:</p>\[\mathrm{Var}(S_n) = \Big\langle\Big(\sum_k X_k - \sum_k\langle X_k\rangle\Big)^2\Big\rangle = \Big\langle\sum_j(X_j - \langle X_j\rangle)\sum_k(X_k - \langle X_k\rangle)\Big\rangle.\]<p>Multiply out: the \(j = k\) terms give the variances, the \(j \ne k\) terms the covariances.</p>` +
                  h.thm("Variance of a sum", R`\[\mathrm{Var}\Big(\sum_{k=1}^n X_k\Big) = \sum_{k=1}^n\mathrm{Var}(X_k) + \sum_{j \ne k}\mathrm{Cov}(X_j, X_k).\] So \(\mathrm{Var}(X + Y) = \mathrm{Var}(X) + \mathrm{Var}(Y) + 2\mathrm{Cov}(X, Y)\): the variances add only if \(\mathrm{Cov}(X, Y) = 0\). For <b>uncorrelated</b> (or independent) variables, \(\mathrm{Var}(\sum_k X_k) = \sum_k\mathrm{Var}(X_k)\).`) },
              { title: "iid sums", fig: { type: "tiles", items: [["\\(E(S_n)\\)", "", "\\(n\\mu\\)"], ["\\(\\mathrm{Var}(S_n)\\)", "", "\\(n\\sigma^2\\)"], ["\\(\\sigma_{S_n}\\)", "", "\\(\\sqrt n\\,\\sigma\\)"]] },
                html: h.def("iid", R`Independent, identically distributed. If the \(X_k\) are iid with mean \(\mu\) and variance \(\sigma^2\): \(E(S_n) = n\mu\), \(\mathrm{Var}(S_n) = n\sigma^2\).`) +
                  R`<p>The spread of the sum grows only like \(\sqrt n\) while the mean grows like \(n\). That's the seed of the law of large numbers.</p>` }
            ],
            remember: [R`\(E(\sum X_k) = \sum E(X_k)\) always. ✍️`, R`\(\mathrm{Var}(\sum X_k) = \sum\mathrm{Var}(X_k) + \sum_{j \ne k}\mathrm{Cov}(X_j, X_k)\). ✍️`, R`Uncorrelated ⇒ variances add. iid: \(E S_n = n\mu\), \(\mathrm{Var}\,S_n = n\sigma^2\). ✍️`],
            check: [
              Q(R`\(\mathrm{Var}(X) = 4\), \(\mathrm{Var}(Y) = 9\), \(\mathrm{Cov}(X,Y) = 1\). \(\mathrm{Var}(X + Y) = ?\)`, "15", ["13", "14", "25"], R`\(4 + 9 + 2 \cdot 1\).`),
              TF(R`\(\mathrm{Var}(X + Y) = \mathrm{Var}(X) + \mathrm{Var}(Y)\) for any \(X, Y\).`, false, R`Only if \(\mathrm{Cov}(X,Y) = 0\).`),
              Q(R`\(X_1..X_{25}\) iid, \(\mu = 2\), \(\sigma^2 = 4\). Standard deviation of \(S_{25}\)?`, "10", ["100", "50", "20"], R`\(\sqrt{25 \cdot 4}\).`),
              TF(R`Uncorrelated (not necessarily independent) RVs still have \(\mathrm{Var}(\sum X_k) = \sum\mathrm{Var}(X_k)\).`, true, R`Only the covariances matter.`),
              Q(R`\(\mathrm{Var}(X - Y)\) for uncorrelated \(X, Y\):`, R`\(\mathrm{Var}(X) + \mathrm{Var}(Y)\)`, [R`\(\mathrm{Var}(X) - \mathrm{Var}(Y)\)`, R`\(|\mathrm{Var}(X) - \mathrm{Var}(Y)|\)`, R`\(0\)`], R`\(\mathrm{Var}(-Y) = \mathrm{Var}(Y)\).`)
            ] },

          { id: "samplemean", title: "The sample mean", goal: "M_n is unbiased with variance σ²/n; Chebyshev gives a sample size.",
            pages: [
              { title: "Unbiased", fig: { type: "html", html: R`<div class="formula">\[M_n = \frac1n\sum_{k=1}^n X_k, \qquad E(M_n) = \mu, \qquad \mathrm{Var}(M_n) = \frac{\sigma^2}{n}\]</div>` },
                html: h.def("Sample mean", R`If the \(X_k\) are iid measurements of a RV \(X\), the sample mean is \(M_n = \frac1n\sum_{k=1}^n X_k\). \(M_n\) is a <b>random variable</b>.`) +
                  R`<p>\(E(M_n) = \frac1n E(\sum X_k) = \frac1n\sum E(X_k) = E(X) \equiv \mu\), the true mean.</p>` +
                  h.def("Unbiased estimator", R`An estimator is unbiased if its mean equals the true value of the estimated quantity. \(M_n\) is an unbiased estimator of \(\mu\).`) },
              { title: "Variance shrinks like 1/n", fig: { type: "plot", x: [-3, 3], y: [0, 1.3], xl: "M_n − μ", fns: [{ f: function (x) { return gauss(x); }, label: "n" }, { f: function (x) { return 2 * gauss(2 * x); }, label: "4n" }, { f: function (x) { return 3 * gauss(3 * x); }, label: "9n" }] },
                html: R`\[\mathrm{Var}(M_n) = \mathrm{Var}\Big(\frac{S_n}{n}\Big) = \frac{1}{n^2}\mathrm{Var}(S_n) = \frac{n\sigma^2}{n^2} = \frac{\sigma^2}{n}.\]<p>So \(\lim_{n\to\infty}\mathrm{Var}(M_n) = 0\): \(M_n\) gets close to \(\mu\) with probability → 1.</p>` +
                  h.thm("Chebyshev bound for the sample mean", R`\[P(|M_n - \mu| \ge \varepsilon) \le \frac{\mathrm{Var}(M_n)}{\varepsilon^2} = \frac{\sigma^2}{n\varepsilon^2}, \qquad P(|M_n - \mu| &lt; \varepsilon) \ge 1 - \frac{\sigma^2}{n\varepsilon^2}.\] To estimate \(\mu\) better than \(\varepsilon\) with probability \(&gt; 1 - \delta\), set \(\delta = \sigma^2/(n\varepsilon^2)\), i.e. choose \(n = \dfrac{\sigma^2}{\varepsilon^2\delta}\) samples.`),
                steps: [R`<b>Problem.</b> \(\sigma^2 = 1\). How many samples to be within \(\varepsilon = 0.1\) of \(\mu\) with probability at least 0.95?`, R`\(\delta = 0.05\).`, R`\(n = \sigma^2/(\varepsilon^2\delta) = 1/(0.01 \cdot 0.05) = 2000\).`, R`Chebyshev is conservative: the CLT would say about 385 (standard teaching), but Chebyshev needs no distribution.`] }
            ],
            remember: [R`\(M_n = \frac1n\sum X_k\) is a RV; \(E(M_n) = \mu\) (unbiased). ✍️`, R`Unbiased: mean of the estimator = true value. ✍️`, R`\(\mathrm{Var}(M_n) = \sigma^2/n\). ✍️`, R`Chebyshev: \(P(|M_n - \mu| \ge \varepsilon) \le \sigma^2/(n\varepsilon^2)\); \(n = \sigma^2/(\varepsilon^2\delta)\).`],
            check: [
              Q(R`\(\mathrm{Var}(M_n)\) for iid samples with variance \(\sigma^2\):`, R`\(\sigma^2/n\)`, [R`\(\sigma^2/\sqrt n\)`, R`\(n\sigma^2\)`, R`\(\sigma^2/n^2\)`], R`\(\frac{1}{n^2}\cdot n\sigma^2\).`),
              TF(R`The sample mean is an unbiased estimator of the true mean.`, true, R`\(E(M_n) = \mu\).`),
              TF(R`\(M_n\) is a fixed number once \(n\) is chosen.`, false, R`It's a function of random samples: a RV.`),
              Q(R`\(\sigma^2 = 4\), \(\varepsilon = 0.5\), \(\delta = 0.1\). Chebyshev sample size?`, "160", ["80", "16", "320"], R`\(4/(0.25 \cdot 0.1)\).`),
              Q(R`To halve the standard deviation of \(M_n\), multiply \(n\) by…`, "4", ["2", "√2", "8"], R`\(\sigma/\sqrt n\).`),
              Q(R`Chebyshev: \(P(|M_n - \mu| &lt; \varepsilon) \ge\)…`, R`\(1 - \dfrac{\sigma^2}{n\varepsilon^2}\)`, [R`\(\dfrac{\sigma^2}{n\varepsilon^2}\)`, R`\(1 - \dfrac{\sigma^2}{n\varepsilon}\)`, R`\(1 - \dfrac{\sigma}{\sqrt n\,\varepsilon}\)`], R`Complement of the Chebyshev tail.`)
            ] },

          { id: "lln", title: "Weak and strong laws of large numbers", goal: "State both exactly and say how they differ.",
            pages: [
              { title: "Weak law", fig: { type: "plot", x: [0, 100], y: [0, 1.05], xl: "n", yl: "P(|M_n − μ| < ε)", fns: [{ f: function (n) { return Math.max(0, 1 - 4 / n); }, from: 1, label: "→ 1" }], hlines: [[1, ""]] },
                html: h.thm("Weak Law of Large Numbers", R`If the \(X_k\) are iid samples of \(X\) with \(E(X) = \mu\) finite, then for all \(\varepsilon &gt; 0\), \[\lim_{n\to\infty}P(|M_n - \mu| &lt; \varepsilon) = 1.\] (Limit of a probability → 1.) This holds even when \(\sigma^2\) does not exist.`) +
                  R`<p>In words: for a large enough \(n\), \(M_n\) is close to \(\mu\) with high probability. It says nothing about any particular sequence of \(M_n\)'s converging as a function of \(n\); it only gives the probability of being close to \(\mu\) for each fixed \(n\), and this probability → 1.</p>` +
                  h.why(R`(When \(\sigma^2\) is finite.) Chebyshev: \(P(|M_n - \mu| &lt; \varepsilon) \ge 1 - \sigma^2/(n\varepsilon^2) \to 1\).`) },
              { title: "Strong law", fig: { type: "vs", items: [["Weak", R`\(\lim_{n\to\infty}P(|M_n - \mu| &lt; \varepsilon) = 1\)<br><i>limit of a probability</i>`], ["Strong", R`\(P\big(\lim_{n\to\infty}M_n = \mu\big) = 1\)<br><i>probability of a limit</i>`]] },
                html: h.thm("Strong Law of Large Numbers", R`If the \(X_k\) are iid samples of \(X\) with \(E(X) = \mu\) and \(\mathrm{Var}(X) = \sigma^2\) finite, then \[P\Big(\lim_{n\to\infty}M_n = \mu\Big) = 1.\] (Probability of the limit = 1.)`) +
                  R`<p>In words: with probability 1, the sequence of \(M_n\)'s calculated from more and more samples converges to \(\mu\) as \(n \to \infty\). This is a statement about whole sequences (almost sure convergence); the weak law is convergence in probability.</p>` +
                  h.aside(R`Standard teaching: the strong law actually only needs \(E|X| &lt; \infty\) (Kolmogorov); the slide's finite-variance version is the one to write on the exam.`) }
            ],
            remember: [R`WLLN: iid, \(\mu\) finite ⇒ \(\forall\varepsilon &gt; 0\): \(\lim_{n\to\infty}P(|M_n - \mu| &lt; \varepsilon) = 1\). ✍️`, R`SLLN: iid, \(\mu, \sigma^2\) finite ⇒ \(P(\lim_{n\to\infty}M_n = \mu) = 1\). ✍️`, R`Weak = limit of probability (in probability); strong = probability of limit (almost surely).`, R`Weak law proof (finite σ²): Chebyshev.`],
            check: [
              Q(R`The weak law of large numbers says…`, R`\(\lim_{n\to\infty}P(|M_n - \mu| &lt; \varepsilon) = 1\) for all \(\varepsilon &gt; 0\)`, [R`\(P(\lim_{n\to\infty}M_n = \mu) = 1\)`, R`\(M_n = \mu\) for large \(n\)`, R`\((M_n - \mu)\sqrt n/\sigma\) is approximately N(0, 1)`], R`Limit of a probability.`),
              Q(R`The strong law of large numbers says…`, R`\(P(\lim_{n\to\infty}M_n = \mu) = 1\)`, [R`\(\lim_{n\to\infty}P(|M_n - \mu| &lt; \varepsilon) = 1\)`, R`\(E(M_n) = \mu\)`, R`\(\mathrm{Var}(M_n) \to 0\)`], R`Probability of a limit.`),
              TF(R`The weak law guarantees that a particular sequence \(M_1, M_2, \dots\) converges to \(\mu\).`, false, R`That's the strong law. The weak law only talks about each fixed \(n\).`),
              TF(R`The weak law holds even if \(\sigma^2\) does not exist (as long as \(\mu\) is finite).`, true, R`Stated on the slide.`),
              TF(R`The weak law follows from Chebyshev's inequality when \(\sigma^2\) is finite.`, true, R`\(1 - \sigma^2/(n\varepsilon^2) \to 1\).`),
              Q(R`The weak law is a statement about which kind of convergence of \(M_n\) to \(\mu\)?`, "in probability", ["almost sure", "sure", "in distribution only"], R`\(X_n = M_n\), \(X = \mu\) in the definition of convergence in probability.`)
            ] },

          { id: "clt", title: "The central limit theorem", goal: "State it exactly; use the general and binomial versions.",
            pages: [
              { title: "The theorem", fig: { type: "plot", x: [-3.5, 3.5], y: [0, 0.45], xl: "z", fns: [{ f: gauss, label: "N(0, 1)" }, { f: gauss, from: -3.5, to: 1, area: true }], vlines: [[1, "z"]] },
                html: h.thm("Central Limit Theorem", R`Let \(X_1, X_2, \dots\) be iid RVs with mean \(\mu\) and variance \(\sigma^2\) (both exist). Let \(S_n = \sum_{k=1}^n X_k\) and \(Z_n = \dfrac{S_n - n\mu}{\sigma\sqrt n}\). Then \[\lim_{n\to\infty}P(Z_n \le z) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{z}e^{-x^2/2}\,dx.\]`) +
                  R`<p>The sum of "enough" iid RVs, properly normalized, is approximately normally distributed, whatever the distribution of the \(X_k\). \(Z_n\) has mean 0 and variance 1 for every \(n\); the CLT says its CDF tends to the standard Gaussian CDF (convergence in distribution).</p>` },
              { title: "General version and the discrete case", fig: { type: "plot", x: [0, 20], y: [0, 0.2], xl: "k", fns: [{ f: function (k) { if (Math.abs(k - Math.round(k)) > 1e-9) return NaN; var n = 20, p = 0.5, c = 1; for (var i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c * Math.pow(p, k) * Math.pow(1 - p, n - k); }, stem: true }, { f: function (k) { return Math.exp(-(k - 10) * (k - 10) / 10) / Math.sqrt(10 * Math.PI); } }], caption: "Stems: Binomial(20, ½). Curve: Gaussian with μ = np = 10, σ² = npq = 5." },
                html: R`<p><b>More general version</b>: if the \(X_k\) are independent (not necessarily identically distributed), \(S_n = \sum_{k=1}^n X_k\) has approximately \[f_{S_n}(s) \approx \frac{1}{\sigma_s\sqrt{2\pi}}e^{-(s - \mu_s)^2/(2\sigma_s^2)},\] where \(\mu_s, \sigma_s^2\) are the mean and variance of \(S_n\) (for iid: \(\mu_s = n\mu\), \(\sigma_s^2 = n\sigma^2\)).</p>` +
                  h.fix(R`The slide's exponent reads \(-(s - \mu_s)/2\sigma_s^2\): the square is missing. It is \(-(s - \mu_s)^2/(2\sigma_s^2)\). (Standard teaching: the non-identical version also needs a mild condition, e.g. no single \(X_k\) dominating the variance.)`) +
                  R`<p><b>Discrete case</b>: if \(S_n\) takes integer values, \(P(S_n = k) \approx \frac{1}{\sigma_s\sqrt{2\pi}}e^{-(k - \mu_s)^2/(2\sigma_s^2)}\).</p>` +
                  h.thm("de Moivre–Laplace", R`\(X_k\) = 0/1 Bernoulli outcomes ⇒ \(S_n\) is binomial with \(\mu_s = np\), \(\sigma_s^2 = npq\) (\(q = 1 - p\)): \[P(S_n = k) = \binom nk p^kq^{n-k} \approx \frac{1}{\sqrt{2\pi npq}}e^{-(k - np)^2/(2npq)}.\]`) }
            ],
            remember: [R`CLT: iid, \(\mu, \sigma^2\) exist, \(Z_n = \frac{S_n - n\mu}{\sigma\sqrt n}\) ⇒ \(\lim P(Z_n \le z) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^z e^{-x^2/2}dx\). ✍️`, R`General: independent \(X_k\): \(S_n\) ≈ Gaussian with its own mean \(\mu_s\) and variance \(\sigma_s^2\).`, R`de Moivre–Laplace: \(\binom nk p^kq^{n-k} \approx \frac{1}{\sqrt{2\pi npq}}e^{-(k - np)^2/(2npq)}\). ✍️`, R`CLT is convergence in distribution.`],
            check: [
              Q(R`In the CLT, \(Z_n = \)…`, R`\(\dfrac{S_n - n\mu}{\sigma\sqrt n}\)`, [R`\(\dfrac{S_n - \mu}{\sigma}\)`, R`\(\dfrac{S_n - n\mu}{n\sigma}\)`, R`\(\dfrac{S_n - n\mu}{\sigma^2 n}\)`], R`Subtract the mean \(n\mu\), divide by the standard deviation \(\sigma\sqrt n\).`),
              TF(R`The CLT requires the \(X_k\) to be Gaussian.`, false, R`Any iid with finite mean and variance.`),
              TF(R`The CLT needs the variance \(\sigma^2\) to exist.`, true, R`"If μ and σ² exist." (Unlike the weak law.)`),
              Q(R`de Moivre–Laplace: \(P(S_n = k)\) for Binomial(\(n, p\)) ≈ a Gaussian with variance…`, R`\(npq\)`, [R`\(np\)`, R`\(\sqrt{npq}\)`, R`\(pq\)`], R`\(\sigma_s^2 = npq\).`),
              Q(R`The CLT is a statement about which kind of convergence?`, "in distribution", ["almost sure", "mean-square", "sure"], R`CDFs converge.`),
              TF(R`For independent, non-identical \(X_k\), \(S_n\) is still approximately Gaussian with mean and variance those of \(S_n\).`, true, R`The general version.`)
            ] }
        ],
        cards: [
          [R`\(\mathrm{Var}(\sum_{k=1}^n X_k)\)`, R`\(\sum_k\mathrm{Var}(X_k) + \sum_{j \ne k}\mathrm{Cov}(X_j, X_k)\)`],
          [R`\(\mathrm{Var}(X + Y)\)`, R`\(\mathrm{Var}(X) + \mathrm{Var}(Y) + 2\mathrm{Cov}(X,Y)\); variances add iff Cov = 0.`],
          [R`Mean and variance of \(S_n\) for iid \((\mu, \sigma^2)\)`, R`\(n\mu\), \(n\sigma^2\)`],
          [R`Define the sample mean`, R`\(M_n = \frac1n\sum_{k=1}^n X_k\) (a RV), \(X_k\) iid samples of \(X\).`],
          [R`Define an unbiased estimator`, R`Its mean equals the true value of the estimated quantity; e.g. \(E(M_n) = \mu\).`],
          [R`\(\mathrm{Var}(M_n)\)`, R`\(\sigma^2/n\)`],
          [R`Chebyshev bound for the sample mean`, R`\(P(|M_n - \mu| \ge \varepsilon) \le \sigma^2/(n\varepsilon^2)\)`],
          [R`Samples needed for accuracy \(\varepsilon\) with probability \(1 - \delta\) (Chebyshev)`, R`\(n = \sigma^2/(\varepsilon^2\delta)\)`],
          [R`Weak Law of Large Numbers`, R`\(X_k\) iid, \(E X = \mu\) finite ⇒ for all \(\varepsilon &gt; 0\), \(\lim_{n\to\infty}P(|M_n - \mu| &lt; \varepsilon) = 1\).`],
          [R`Strong Law of Large Numbers`, R`\(X_k\) iid, \(\mu, \sigma^2\) finite ⇒ \(P(\lim_{n\to\infty}M_n = \mu) = 1\).`],
          [R`Weak vs strong law in words`, R`Weak: for each large fixed \(n\), \(M_n\) is close to \(\mu\) w.h.p. (limit of probability). Strong: with probability 1 the sequence \(M_n\) converges to \(\mu\) (probability of limit).`],
          [R`Central Limit Theorem`, R`\(X_k\) iid, \(\mu, \sigma^2\) exist; \(Z_n = (S_n - n\mu)/(\sigma\sqrt n)\) ⇒ \(\lim_{n\to\infty}P(Z_n \le z) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^z e^{-x^2/2}dx\).`],
          [R`General CLT (independent, not identical)`, R`\(f_{S_n}(s) \approx \frac{1}{\sigma_s\sqrt{2\pi}}e^{-(s - \mu_s)^2/(2\sigma_s^2)}\), \(\mu_s, \sigma_s^2\) = mean, variance of \(S_n\).`],
          [R`de Moivre–Laplace theorem`, R`\(\binom nk p^kq^{n-k} \approx \frac{1}{\sqrt{2\pi npq}}e^{-(k - np)^2/(2npq)}\)`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "pdfsum", title: "PDF of a sum of independent RVs", goal: "Multiply characteristic functions, then invert.",
            pages: [
              { title: "Characteristic function of the sum", fig: { type: "flow", steps: ["\\(\\phi_{S_n}(\\omega) = E(e^{j\\omega\\sum X_k})\\)", "independence", "\\(\\prod_k\\phi_{X_k}(\\omega)\\)", "invert: \\(f_{S_n}\\)"] },
                html: R`<p>Let \(S_n = \sum_{k=1}^n X_k\), \(X_k\) independent. Because of independence, \[\phi_{S_n}(\omega) = E\big(e^{j\omega\sum_k X_k}\big) = \prod_{k=1}^n E\big(e^{j\omega X_k}\big) = \prod_{k=1}^n\phi_{X_k}(\omega),\] \[f_{S_n}(x) = \frac{1}{2\pi}\int_{-\infty}^{\infty}\phi_{S_n}(\omega)e^{-j\omega x}\,d\omega = \frac{1}{2\pi}\int_{-\infty}^{\infty}\prod_{k=1}^n\phi_{X_k}(\omega)\,e^{-j\omega x}\,d\omega.\]</p><p>(Equivalently \(f_{S_n}\) is the convolution of the individual PDFs, Lecture 5.)</p>` +
                  R`<p><b>Sometimes inspection is enough.</b> \(X_k \sim\) Gaussian\((\mu_k, \sigma_k^2)\) independent: \(\phi_{X_k}(\omega) = e^{j\omega\mu_k - \omega^2\sigma_k^2/2}\), so \[\phi_{S_n}(\omega) = e^{j\omega(\mu_1 + \cdots + \mu_n) - \omega^2(\sigma_1^2 + \cdots + \sigma_n^2)/2},\] which is also Gaussian, with mean \(\sum\mu_k\) and variance \(\sum\sigma_k^2\).</p>`,
                steps: [R`<b>Problem</b> (standard teaching). \(X_1, \dots, X_n\) iid exponential(\(\lambda\)), \(\phi_X(\omega) = \frac{\lambda}{\lambda - j\omega}\). What is \(S_n\)?`, R`\(\phi_{S_n}(\omega) = \left(\frac{\lambda}{\lambda - j\omega}\right)^n\).`, R`That is the characteristic function of the \(m\)-Erlang (gamma with \(\alpha = n\)) RV from Lecture 3: \(f_{S_n}(x) = \frac{\lambda(\lambda x)^{n-1}e^{-\lambda x}}{(n-1)!}\), \(x \ge 0\).`] }
            ],
            remember: [R`Independent: \(\phi_{S_n}(\omega) = \prod_k\phi_{X_k}(\omega)\); invert to get \(f_{S_n}\). ✍️`, R`Sum of independent Gaussians is Gaussian (means add, variances add).`, R`Sum of \(n\) iid exponential(λ) is \(n\)-Erlang.`],
            check: [
              TF(R`The sum of independent Gaussian RVs is Gaussian.`, true, R`The characteristic functions multiply into a Gaussian one.`),
              Q(R`\(X \sim N(1, 4)\), \(Y \sim N(2, 5)\), independent. \(X + Y \sim\)…`, R`\(N(3, 9)\)`, [R`\(N(3, 3)\)`, R`\(N(3, 20)\)`, R`\(N(1.5, 4.5)\)`], R`Means add, variances add.`),
              Q(R`For independent \(X_k\), \(\phi_{S_n}(\omega) = \)…`, R`\(\prod_k\phi_{X_k}(\omega)\)`, [R`\(\sum_k\phi_{X_k}(\omega)\)`, R`\(\phi_{X_1}(n\omega)\)`, R`\(\prod_k\phi_{X_k}(\omega/n)\)`], R`Mean of a product of independent factors.`),
              Q(R`Sum of 3 iid exponential(2) RVs is…`, R`3-Erlang with \(\lambda = 2\)`, [R`exponential(6)`, R`exponential(2/3)`, R`Poisson(6)`], R`\((\lambda/(\lambda - j\omega))^3\).`)
            ] },

          { id: "usingclt", title: "Using the CLT on problems", goal: "Standardize the sum, then read the Gaussian table.",
            pages: [
              { title: "Recipe", fig: { type: "flow", steps: ["mean of the sum \\(n\\mu\\)", "st. dev. \\(\\sigma\\sqrt n\\)", "standardize the threshold", "\\(\\Phi\\) or \\(Q\\)"] },
                html: R`<p>\(P(S_n \le s) \approx \Phi\!\left(\dfrac{s - n\mu}{\sigma\sqrt n}\right)\), \(P(S_n &gt; s) \approx Q\!\left(\dfrac{s - n\mu}{\sigma\sqrt n}\right)\). For the sample mean: \(P(|M_n - \mu| &lt; \varepsilon) \approx 1 - 2Q(\varepsilon\sqrt n/\sigma)\).</p>` +
                  h.note(R`No calculator on the exam: remember \(Q(1) \approx 0.16\), \(Q(2) \approx 0.023\), \(Q(3) \approx 0.0013\) (the 68–95–99.7 rule).`),
                steps: [R`<b>Problem.</b> A fair coin is tossed 100 times. \(P(\text{at least 60 heads}) \approx\)?`, R`\(S\) = number of heads: \(np = 50\), \(npq = 25\), \(\sigma_s = 5\).`, R`Standardize: \((60 - 50)/5 = 2\).`, R`\(P(S \ge 60) \approx Q(2) \approx 0.023\).`] },
              { title: "CLT vs Chebyshev", fig: { type: "vs", items: [["Chebyshev", R`\(P(|M_n - \mu| \ge \varepsilon) \le \dfrac{\sigma^2}{n\varepsilon^2}\)<br>any distribution, loose`], ["CLT", R`\(P(|M_n - \mu| \ge \varepsilon) \approx 2Q\!\left(\dfrac{\varepsilon\sqrt n}{\sigma}\right)\)<br>large n, much tighter`]] },
                html: R`<p>Same question as before (\(\sigma = 1\), \(\varepsilon = 0.1\), 95%): CLT needs \(2Q(0.1\sqrt n) = 0.05\), i.e. \(0.1\sqrt n \approx 1.96\), \(n \approx 385\); Chebyshev said 2000.</p>`,
                steps: [R`<b>Problem.</b> \(X_k\) iid uniform on \([0, 1]\) (\(\mu = 1/2\), \(\sigma^2 = 1/12\)). \(n = 48\). \(P(S_{48} &gt; 26) \approx\)?`, R`\(n\mu = 24\), \(n\sigma^2 = 4\), \(\sigma_s = 2\).`, R`\((26 - 24)/2 = 1\).`, R`\(P \approx Q(1) \approx 0.16\).`] }
            ],
            remember: [R`\(P(S_n \le s) \approx \Phi((s - n\mu)/(\sigma\sqrt n))\).`, R`\(Q(1) \approx 0.16\), \(Q(2) \approx 0.023\), \(Q(3) \approx 0.0013\).`, R`CLT estimates are much tighter than Chebyshev bounds.`],
            check: [
              Q(R`100 fair coin tosses. \(P(\text{heads} \le 45) \approx\)?`, R`\(Q(1) \approx 0.16\)`, [R`\(Q(2) \approx 0.023\)`, R`\(0.45\)`, R`\(Q(0.5) \approx 0.31\)`], R`\((45 - 50)/5 = -1\); \(\Phi(-1) = Q(1)\).`),
              Q(R`iid, \(\mu = 0\), \(\sigma = 3\), \(n = 36\). \(P(S_{36} &gt; 36) \approx\)?`, R`\(Q(2)\)`, [R`\(Q(1)\)`, R`\(Q(4)\)`, R`\(Q(12)\)`], R`\(\sigma_s = 3 \cdot 6 = 18\); \(36/18 = 2\).`),
              TF(R`The CLT gives a guaranteed upper bound on tail probabilities.`, false, R`It's an approximation; Chebyshev is the guaranteed (but loose) bound.`),
              Q(R`\(P(|Z| &lt; 2)\) for standard Gaussian \(Z\) is about…`, "0.95", ["0.68", "0.997", "0.977"], R`\(1 - 2Q(2)\).`)
            ] },

          { id: "modes", title: "Convergence of random sequences", goal: "Define sure, a.s., mean-square, in-probability and in-distribution convergence.",
            pages: [
              { title: "Sequences and ordinary convergence", fig: { type: "plot", x: [0, 40], y: [0, 2], xl: "n", fns: [{ f: function (n) { return 1 + Math.sin(n * 1.7) * 3 / (n + 2); }, label: "xₙ" }], hlines: [[1.15, ""], [0.85, ""], [1, "x"]], vlines: [[12, "N"]] },
                html: h.def("Sequence of RVs", R`A function that assigns a countably infinite number of real values \(X_k\) to each outcome \(\zeta\) of a sample space \(S\): \(\{X_n(\zeta)\}\) or \(\{X_n\}\). E.g. \(S = (0, 1)\), \(X_n(\zeta) = \zeta(1 - 1/n) \to \zeta\).`) +
                  h.def("Convergence (deterministic)", R`\(x_n \to x\) if for any \(\varepsilon &gt; 0\) there is an integer \(N\) such that \(|x_n - x| &lt; \varepsilon\) for all \(n &gt; N\).`) +
                  h.def("Cauchy criterion", R`\(x_n\) converges iff for any \(\varepsilon &gt; 0\) there is an integer \(N\) such that \(|x_n - x_m| &lt; \varepsilon\) for all \(m, n &gt; N\). (No need to know the limit.)`) },
              { title: "Five modes", fig: { type: "grid", colLabels: ["Mode", "Definition"], rows: [
                  ["sure", R`\(X_n(\zeta) \to X(\zeta)\) for <b>every</b> \(\zeta \in S\)`],
                  ["almost sure", R`\(P(\zeta : X_n(\zeta) \to X(\zeta)) = 1\)`],
                  ["mean square", R`\(E[(X_n - X)^2] \to 0\)`],
                  ["in probability", R`\(\forall\varepsilon &gt; 0\): \(P(|X_n - X| &gt; \varepsilon) \to 0\)`],
                  ["in distribution", R`\(F_n(x) \to F(x)\) at every \(x\) where \(F\) is continuous`]] },
                html: h.def("Sure convergence", R`\(X_n(\zeta) \to X(\zeta)\) as \(n \to \infty\) for all \(\zeta \in S\). The sample sequence for each \(\zeta\) converges, though possibly to different values for different \(\zeta\)'s.`) +
                  h.def("Almost sure convergence", R`\(P\big(\zeta : X_n(\zeta) \to X(\zeta) \text{ as } n \to \infty\big) = 1\). There might be outcomes for which \(X_n(\zeta)\) does not converge, but they have probability 0. E.g. the strong law.`) +
                  h.def("Mean-square convergence", R`\(E[(X_n(\zeta) - X(\zeta))^2] \to 0\) as \(n \to \infty\). (Cauchy form: \(E[(X_n - X_m)^2] \to 0\) as \(m, n \to \infty\).)`) +
                  h.def("Convergence in probability", R`For any \(\varepsilon &gt; 0\), \(P(|X_n(\zeta) - X(\zeta)| &gt; \varepsilon) \to 0\) as \(n \to \infty\). The <b>probability</b> of being within \(\varepsilon\) of \(X(\zeta)\) converges, not the \(X_n(\zeta)\) themselves. E.g. the weak law (\(X_n = M_n\), \(X = \mu\)).`) +
                  h.def("Convergence in distribution", R`\(\{X_n\}\) with CDFs \(\{F_n(x)\}\) converges to \(X\) with CDF \(F(x)\) if \(F_n(x) \to F(x)\) as \(n \to \infty\) for all \(x\) at which \(F(x)\) is continuous. E.g. the central limit theorem.`) +
                  h.fix(R`The slide says the probability of being within "\(2\varepsilon\)" of \(X\) converges. It's within \(\varepsilon\) on each side, a band of total width \(2\varepsilon\), as in the definition.`) },
              { title: "How they relate", fig: { type: "html", html: MODES, caption: "Relationships between convergence modes: sure ⊂ almost sure ⊂ probability ⊂ distribution; mean square ⊂ probability." },
                html: R`<ul><li>sure ⇒ almost sure ⇒ in probability ⇒ in distribution</li><li>mean square ⇒ in probability</li><li>Mean square and almost sure overlap but neither implies the other; a surely convergent sequence need not converge in mean square.</li></ul>` +
                  h.why(R`(Standard teaching.) Mean square ⇒ probability by Markov's inequality on \((X_n - X)^2\): \(P(|X_n - X| &gt; \varepsilon) \le E[(X_n - X)^2]/\varepsilon^2 \to 0\).`) }
            ],
            remember: [R`Sure: every \(\zeta\). A.s.: \(P(X_n \to X) = 1\). ✍️`, R`m.s.: \(E[(X_n - X)^2] \to 0\). ✍️`, R`Probability: \(P(|X_n - X| &gt; \varepsilon) \to 0\ \forall\varepsilon\). ✍️`, R`Distribution: \(F_n(x) \to F(x)\) at continuity points of \(F\). ✍️`, R`sure ⇒ a.s. ⇒ prob ⇒ dist; m.s. ⇒ prob. SLLN = a.s., WLLN = prob, CLT = dist.`],
            check: [
              Q(R`\(P(|X_n - X| &gt; \varepsilon) \to 0\) for every \(\varepsilon &gt; 0\) defines…`, "convergence in probability", ["almost sure convergence", "mean-square convergence", "convergence in distribution"], R`The weak-law kind.`),
              TF(R`Almost sure convergence implies convergence in probability.`, true, R`See the nesting.`),
              TF(R`Convergence in probability implies mean-square convergence.`, false, R`It's the other way: m.s. ⇒ probability.`),
              Q(R`Which mode does the CLT describe?`, "in distribution", ["in probability", "almost sure", "mean square"], R`The CDF of \(Z_n\) converges.`),
              TF(R`Convergence in distribution requires \(F_n(x) \to F(x)\) at every \(x\), including jumps of \(F\).`, false, R`Only where \(F\) is continuous.`),
              Q(R`Which mode allows a set of outcomes of probability 0 where \(X_n(\zeta)\) doesn't converge?`, "almost sure", ["sure", "deterministic", "none of them"], R`Sure needs every outcome.`),
              Q(R`The Cauchy criterion lets you prove convergence…`, "without knowing the limit", ["only for Gaussian sequences", "only in distribution", "only for decreasing sequences"], R`It compares terms with each other.`)
            ] }
        ],
        cards: [
          [R`Characteristic function of a sum of independent RVs`, R`\(\phi_{S_n}(\omega) = \prod_k\phi_{X_k}(\omega)\)`],
          [R`PDF of \(S_n\) from its characteristic function`, R`\(f_{S_n}(x) = \frac{1}{2\pi}\int\prod_k\phi_{X_k}(\omega)e^{-j\omega x}d\omega\)`],
          [R`Sum of independent Gaussians \(N(\mu_k, \sigma_k^2)\)`, R`Gaussian \(N(\sum\mu_k, \sum\sigma_k^2)\)`],
          [R`Sum of \(n\) iid exponential(λ)`, R`\(n\)-Erlang: \(\frac{\lambda(\lambda x)^{n-1}e^{-\lambda x}}{(n-1)!}\)`],
          [R`CLT approximation of \(P(S_n \le s)\)`, R`\(\Phi\big((s - n\mu)/(\sigma\sqrt n)\big)\)`],
          [R`\(Q(1), Q(2), Q(3)\)`, R`≈ 0.16, 0.023, 0.0013`],
          [R`Define a sequence of RVs`, R`A function assigning a countably infinite number of real values \(X_k\) to each outcome \(\zeta\) of \(S\).`],
          [R`Deterministic convergence \(x_n \to x\)`, R`\(\forall\varepsilon &gt; 0\ \exists N\): \(|x_n - x| &lt; \varepsilon\ \forall n &gt; N\).`],
          [R`Cauchy criterion`, R`\(x_n\) converges iff \(\forall\varepsilon &gt; 0\ \exists N\): \(|x_n - x_m| &lt; \varepsilon\ \forall m, n &gt; N\).`],
          [R`Sure convergence`, R`\(X_n(\zeta) \to X(\zeta)\) for all \(\zeta \in S\).`],
          [R`Almost sure convergence`, R`\(P(\zeta : X_n(\zeta) \to X(\zeta)) = 1\).`],
          [R`Mean-square convergence`, R`\(E[(X_n - X)^2] \to 0\) as \(n \to \infty\).`],
          [R`Convergence in probability`, R`\(\forall\varepsilon &gt; 0\): \(P(|X_n - X| &gt; \varepsilon) \to 0\).`],
          [R`Convergence in distribution`, R`\(F_n(x) \to F(x)\) for all \(x\) where \(F\) is continuous.`],
          [R`Implications between convergence modes`, R`sure ⇒ a.s. ⇒ probability ⇒ distribution; mean square ⇒ probability.`],
          [R`Which law/theorem goes with which mode?`, R`SLLN: almost sure. WLLN: in probability. CLT: in distribution.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "examples", title: "The five example sequences", goal: "Decide how each one converges.",
            pages: [
              { title: "Setup", fig: { type: "grid", colLabels: ["Sequence", "Behavior", "Converges?"], rows: [
                  [R`\(U_n = \zeta/n\)`, R`→ 0 for every ζ`, "surely, to 0"],
                  [R`\(V_n = \zeta(1 - 1/n)\)`, R`→ ζ for every ζ`, "surely, to ζ"],
                  [R`\(W_n = \zeta e^n\)`, R`\(W_n(0) = 0\), \(W_n(\zeta &gt; 0) \to \infty\)`, "no"],
                  [R`\(Y_n = \cos 2\pi n\zeta\)`, R`\(Y_n(0) = Y_n(1) = 1\); oscillates otherwise`, "in distribution"],
                  [R`\(Z_n = e^{-n(n\zeta - 1)}\)`, R`\(Z_n(0) \to \infty\), \(Z_n(\zeta &gt; 0) \to 0\)`, "almost surely, to 0"]] },
                html: R`<p>\(\zeta\) is picked from \(S = [0, 1]\) with \(P(x &lt; \zeta \le x + h) = h\) (uniform).</p><ul><li><b>\(U_n, V_n\)</b>: converge for every \(\zeta\): surely.</li><li><b>\(W_n\)</b>: blows up for every \(\zeta &gt; 0\): does not converge.</li><li><b>\(Y_n\)</b>: for most \(\zeta\) the values keep oscillating, but \(Y_n\) has a well-defined distribution \(F_{Y_n}(y) = P(Y_n(\zeta) \le y)\), the same for every \(n\) (standard teaching: \(n\zeta\) mod 1 is uniform), so \(Y_n\) converges in distribution.</li><li><b>\(Z_n\)</b>: \(Z_n(0) = e^n \to \infty\), but for \(\zeta &gt; 0\) the exponent \(-n^2\zeta + n \to -\infty\), so \(Z_n \to 0\). Since \(P(\zeta &gt; 0) = 1\), \(Z_n\) converges almost surely (not surely).</li></ul>` }
            ],
            remember: [R`Surely: every outcome converges (\(U_n\), \(V_n\)).`, R`Almost surely: all but a probability-0 set (\(Z_n\), bad at \(\zeta = 0\)).`, R`In distribution only: values oscillate but the CDF settles (\(Y_n\)).`],
            check: [
              Q(R`\(Z_n(\zeta) = e^{-n(n\zeta - 1)}\), \(\zeta\) uniform on [0, 1]. \(Z_n\) converges…`, "almost surely to 0", ["surely to 0", "surely to ∞", "not at all"], R`Fails only at \(\zeta = 0\), which has probability 0.`),
              Q(R`\(V_n(\zeta) = \zeta(1 - 1/n)\) converges…`, R`surely, to \(\zeta\)`, [R`surely, to 0`, R`almost surely, to 1`, R`only in distribution`], R`For every \(\zeta\).`),
              TF(R`\(W_n(\zeta) = \zeta e^n\) converges almost surely.`, false, R`It diverges for all \(\zeta &gt; 0\), probability 1.`),
              TF(R`\(Y_n = \cos 2\pi n\zeta\) converges in distribution even though the sample values keep oscillating.`, true, R`Its distribution is the same for every \(n\).`),
              TF(R`Every surely convergent sequence also converges almost surely.`, true, R`Sure ⇒ almost sure.`)
            ] }
        ],
        cards: [
          [R`\(U_n(\zeta) = \zeta/n\)`, R`Converges surely to 0.`],
          [R`\(W_n(\zeta) = \zeta e^n\)`, R`Does not converge (→ ∞ for ζ &gt; 0).`],
          [R`\(Y_n(\zeta) = \cos 2\pi n\zeta\)`, R`Converges in distribution only.`],
          [R`\(Z_n(\zeta) = e^{-n(n\zeta - 1)}\), ζ uniform on [0, 1]`, R`Converges almost surely to 0 (fails only at ζ = 0).`],
          [R`Why mean square ⇒ in probability`, R`Markov on \((X_n - X)^2\): \(P(|X_n - X| &gt; \varepsilon) \le E[(X_n - X)^2]/\varepsilon^2 \to 0\).`]
        ]
      }
    }
  });
})();
