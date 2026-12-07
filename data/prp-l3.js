/* PRP Lecture 3: Some common random variables (Lecture3_CommonRVs.pptx).
   T1: Bernoulli/binomial, geometric (types I, II), Poisson (+ binomial approximation), uniform/exponential/Gaussian,
       Poisson ↔ exponential, memoryless, standard Gaussian G and Q.
   T2: table of means and variances, gamma function and gamma RV (Erlang, chi-square), De Moivre–Laplace, erf.
   T3: Zipf and zeta (when moments exist), beta, Pareto, incomplete gamma/beta CDFs.
   Slide fixes (noted on the pages): P(T ≤ t) = 1 − P(N = 0); Q(x) integrand is e^{−y²/2}; c_n is the nth harmonic NUMBER;
   gamma CDF is Γ_{λx}(α)/Γ(α) (the slide's Γ_x(α)/Γ(α) is the λ = 1 case); the slides' erf is not the textbook-standard erf.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function fact(n) { var f = 1; for (var i = 2; i <= n; i += 1) f *= i; return f; }
  function choose(n, k) { return fact(n) / (fact(k) * fact(n - k)); }
  function gauss(m, s) { return function (x) { return Math.exp(-(x - m) * (x - m) / (2 * s * s)) / (Math.sqrt(2 * Math.PI) * s); }; }
  function isInt(k) { return Math.abs(k - Math.round(k)) < 1e-9; }

  Course.lecture("prp", {
    id: "l3", n: 3, title: "Some common random variables",
    blurb: "Binomial, geometric, Poisson, uniform, exponential, Gaussian, gamma, beta, Zipf, Pareto: their PMFs/PDFs, means, variances, memorylessness, Q-function, De Moivre–Laplace.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "binomgeo", title: "Bernoulli, binomial and geometric", goal: "Write each PMF with its range, and say what it counts.",
            pages: [
              { title: "Bernoulli and binomial", fig: { type: "plot", x: [-0.5, 10.5], y: [0, 0.32], fns: [{ f: function (k) { return isInt(k) ? choose(10, Math.round(k)) * Math.pow(0.3, k) * Math.pow(0.7, 10 - k) : NaN; }, stem: true, from: 0, to: 10 }], xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 0.1, 0.2, 0.3], xl: "k", yl: "binomial n = 10, p = 0.3" },
                html: h.def("Bernoulli random variable (standard teaching)", R`\(S_X = \{0, 1\}\), \(P(X = 1) = p\), \(P(X = 0) = 1 - p\). The indicator of success in ONE trial.`) +
                  h.def("Binomial", R`\(S_X = \{0, 1, \dots, n\}\): \[p_k = \binom{n}{k}p^k(1-p)^{n-k}, \qquad k = 0, 1, \dots, n,\quad 0 \le p \le 1.\] Number of successes in \(n\) independent Bernoulli trials.`) },
              { title: "Geometric: waiting for the first success", fig: { type: "plot", x: [0.5, 10.5], y: [0, 0.55], fns: [{ f: function (k) { return isInt(k) ? 0.5 * Math.pow(0.5, k - 1) : NaN; }, stem: true, from: 1, to: 10 }], xticks: [1, 2, 4, 6, 8, 10], yticks: [0, 0.25, 0.5], xl: "k", yl: "type I, p = 0.5" },
                html: h.def("Geometric", R`<b>Type I</b> (number of Bernoulli trials <b>until</b> success, \(S_X = \{1, 2, \dots\}\)): \[p_k = p(1-p)^{k-1}, \quad k = 1, 2, 3, \dots\] <b>Type II</b> (number of <b>failed</b> trials <b>before</b> success, \(S_X = \{0, 1, 2, \dots\}\)): \[p_k = p(1-p)^{k}, \quad k = 0, 1, 2, \dots\]`) +
                  h.why(R`Type I: the first \(k - 1\) trials fail (\((1-p)^{k-1}\)) and trial \(k\) succeeds (\(p\)); independence lets you multiply. Type II = Type I minus 1. Sum check: \(\sum_{k\ge1} p(1-p)^{k-1} = p \cdot \frac{1}{1 - (1-p)} = 1\).`) +
                  h.trap(R`Check which type a question means: "trials until" (starts at 1) vs "failures before" (starts at 0).`) }
            ],
            remember: [R`Bernoulli: \(P(1) = p\), \(P(0) = 1 - p\).`, R`Binomial: \(p_k = \binom nk p^k(1-p)^{n-k}\), \(k = 0..n\). ✍️`, R`Geometric I: \(p(1-p)^{k-1}\), \(k \ge 1\) (trials until success). II: \(p(1-p)^k\), \(k \ge 0\) (failures before success). ✍️`],
            check: [
              Q(R`Number of tosses of a fair coin until the first head. \(P(X = 3) = ?\)`, R`\(1/8\)`, [R`\(1/4\)`, R`\(3/8\)`, R`\(1/2\)`], R`Type I geometric: \((1/2)(1/2)^2\).`),
              Q(R`Type II geometric PMF:`, R`\(p(1-p)^k,\ k = 0, 1, \dots\)`, [R`\(p(1-p)^{k-1},\ k = 1, 2, \dots\)`, R`\(p^k(1-p),\ k = 0, 1, \dots\)`, R`\(\binom nk p^k(1-p)^{n-k}\)`], R`Counts failures before the success.`),
              TF(R`A binomial random variable with \(n = 1\) is a Bernoulli random variable.`, true, R`One trial: values 0 or 1.`),
              Q(R`\(p = 0.2\). Type II geometric: \(P(X = 0) = ?\)`, "0.2", ["0.8", "0", "0.04"], R`Zero failures: succeed on the first trial.`)
            ] },

          { id: "poisson", title: "Poisson", goal: "State the Poisson PMF, what α means, and the binomial approximation.",
            pages: [
              { title: "Counting random, independent events", fig: { type: "plot", x: [-0.5, 16.5], y: [0, 0.4], fns: [{ f: function (k) { return isInt(k) ? Math.pow(1, k) * Math.exp(-1) / fact(Math.round(k)) : NaN; }, stem: true, from: 0, to: 16, label: "α = 1", lx: 1 }, { f: function (k) { return isInt(k) ? Math.pow(4, k) * Math.exp(-4) / fact(Math.round(k)) : NaN; }, stem: true, from: 0, to: 16, label: "α = 4", lx: 6 }], xticks: [0, 4, 8, 12, 16], yticks: [0, 0.2, 0.4], xl: "k" },
                html: h.def("Poisson", R`\(S_X = \{0, 1, 2, \dots\}\): \[p_k = \frac{\alpha^k}{k!}e^{-\alpha}, \qquad k = 0, 1, \dots, \quad \alpha &gt; 0.\]`) +
                  R`<p>Used for the <b>number of events in an interval or set</b> when the events occur <b>randomly and independently</b>. For \(N\) = number of events in an interval \(T\):</p>` +
                  h.F(R`P(N = k) = \frac{\alpha^k}{k!}e^{-\alpha}, \qquad \alpha = \lambda T`) +
                  R`<p>\(\lambda\) = event rate, so \(\alpha\) = average number of events per interval of size \(T\). The events are discrete but the time or set where they happen is continuous.</p>`,
                steps: [R`<b>Problem (slides).</b> Chips fail at rate 2 / year. P(10 failures in a year)?`, R`\(\alpha = \lambda T = 2 \cdot 1 = 2\).`, R`\(P(N = 10) = \dfrac{2^{10}}{10!}e^{-2}\).`] },
              { title: "Binomial → Poisson", fig: { type: "flow", steps: ["binomial \\(\\binom nk p^k(1-p)^{n-k}\\)", "\\(n \\to \\infty\\), \\(p\\) small, \\(np = \\alpha\\) constant", "Poisson \\(\\frac{\\alpha^k}{k!}e^{-\\alpha}\\)"] },
                html: h.thm("Poisson approximation to the binomial", R`\[\binom{n}{k}p^k(1-p)^{n-k} \approx \frac{\alpha^k}{k!}e^{-\alpha} \quad\text{with } \alpha = np \text{ as } n \to \infty \text{ and } np \text{ constant.}\] For a large number of Bernoulli trials with small success rate \(p\), the number of successes is Poisson.`) +
                  h.why(R`(standard teaching) \(\binom nk p^k = \frac{n(n-1)\cdots(n-k+1)}{k!}\frac{\alpha^k}{n^k} \to \frac{\alpha^k}{k!}\), and \((1 - \alpha/n)^{n-k} \to e^{-\alpha}\).`),
                steps: [R`<b>Problem (slides).</b> Bit error probability \(10^{-3}\). P(more than 10 errors in a 1000-bit block)?`, R`\(n = 1000\), \(p = 10^{-3}\), \(\alpha = np = 1\). Each bit's transmission is a trial.`, R`\(P(&gt;10) = 1 - P(\le 10) \approx 1 - e^{-1}\sum_{k=0}^{10}\dfrac{1}{k!}\).`, R`<b>Problem 2.</b> 1000 components, each defective w.p. \(10^{-3}\). P(machine works) = P(no defects) \(\approx \dfrac{1^0}{0!}e^{-1} = e^{-1}\). Here "trials" aren't in time at all: checking each component is a trial.`] }
            ],
            remember: [R`Poisson: \(p_k = \frac{\alpha^k}{k!}e^{-\alpha}\), \(k = 0, 1, \dots\); \(\alpha = \lambda T\) = mean count. ✍️`, R`Models the number of events in an interval/set when they occur randomly and independently.`, R`Binomial ≈ Poisson with \(\alpha = np\) when \(n \to \infty\), \(p\) small, \(np\) constant. ✍️`],
            check: [
              Q(R`Calls arrive at rate 3 per minute (Poisson). P(no calls in 2 minutes)?`, R`\(e^{-6}\)`, [R`\(e^{-3}\)`, R`\(6e^{-6}\)`, R`\(1 - e^{-6}\)`], R`\(\alpha = \lambda T = 6\); \(k = 0\).`),
              Q(R`\(n = 2000\), \(p = 0.001\). The Poisson approximation uses \(\alpha = ?\)`, "2", ["0.001", "2000", "0.5"], R`\(\alpha = np\).`),
              TF(R`The Poisson approximation to the binomial works best for large \(n\) and small \(p\).`, true, R`With \(np\) held fixed.`),
              Q(R`In \(\alpha = \lambda T\), \(\lambda\) is…`, "the event rate", ["the number of events", "the interval length", "the probability of one event"], R`Average events per unit time.`),
              TF(R`A Poisson random variable can take any nonnegative real value.`, false, R`Only \(0, 1, 2, \dots\).`)
            ] },

          { id: "continuous", title: "Uniform, exponential, Gaussian", goal: "Write the three PDFs from memory.",
            pages: [
              { title: "Three PDFs to know cold", fig: { type: "multi", figs: [
                  { type: "plot", w: 520, h: 140, x: [-0.5, 3.5], y: [0, 0.65], fns: [{ f: function (x) { return x >= 1 && x <= 3 ? 0.5 : 0; }, n: 800 }], xticks: [[1, "a"], [3, "b"]], yticks: [[0.5, "1/(b−a)"]], yl: "uniform" },
                  { type: "plot", w: 520, h: 140, x: [0, 5], y: [0, 1.6], fns: [{ f: function (x) { return 0.5 * Math.exp(-0.5 * x); }, label: "λ = 0.5" }, { f: function (x) { return 1.5 * Math.exp(-1.5 * x); }, label: "λ = 1.5", lx: 0.6 }], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 1], yl: "exponential" },
                  { type: "plot", w: 520, h: 140, x: [-5, 5], y: [0, 0.9], fns: [{ f: gauss(0, 0.5), label: "σ² = 0.25", lx: 0.6 }, { f: gauss(0, 1), label: "σ² = 1", lx: 1.5 }, { f: gauss(-2, 0.7), label: "m = −2", lx: -2.5 }], xticks: [-4, -2, 0, 2, 4], yticks: [0], yl: "Gaussian" }] },
                html: h.def("Uniform", R`\(S_X = [a, b]\), \(a &lt; b\): \(f_X(x) = \dfrac{1}{b - a}\) for \(a \le x \le b\) (0 elsewhere).`) +
                  h.def("Exponential", R`\(S_X = [0, \infty)\): \(f_X(x) = \lambda e^{-\lambda x}\), \(x \ge 0\), \(\lambda &gt; 0\). CDF \(F_X(x) = 1 - e^{-\lambda x}\). \(E[X] = 1/\lambda\), \(\mathrm{Var}[X] = 1/\lambda^2\).`) +
                  h.def("Gaussian (normal)", R`\(S_X = (-\infty, \infty)\): \[f_X(x) = \frac{1}{\sqrt{2\pi}\,\sigma}e^{-(x - m)^2/2\sigma^2}, \qquad F_X(x) = \frac{1}{\sqrt{2\pi}\,\sigma}\int_{-\infty}^{x}e^{-(s-m)^2/2\sigma^2}ds.\] Mean \(m\), variance \(\sigma^2\). There is <b>no closed form</b> for \(F_X(x)\).`) }
            ],
            remember: [R`Uniform: \(1/(b - a)\) on \([a, b]\). ✍️`, R`Exponential: \(\lambda e^{-\lambda x}\), \(x \ge 0\); CDF \(1 - e^{-\lambda x}\); mean \(1/\lambda\), var \(1/\lambda^2\). ✍️`, R`Gaussian: \(\frac{1}{\sqrt{2\pi}\sigma}e^{-(x-m)^2/2\sigma^2}\); no closed-form CDF. ✍️`],
            check: [
              Q(R`Exponential with \(\lambda = 2\). \(P(X &gt; 1) = ?\)`, R`\(e^{-2}\)`, [R`\(1 - e^{-2}\)`, R`\(2e^{-2}\)`, R`\(e^{-1/2}\)`], R`\(1 - F(1) = e^{-\lambda}\).`),
              Q(R`Uniform on \([2, 6]\). \(f_X(3) = ?\)`, R`\(1/4\)`, [R`\(1/6\)`, R`\(1/3\)`, R`\(3/4\)`], R`\(1/(6 - 2)\).`),
              TF(R`The Gaussian CDF has a closed-form expression in elementary functions.`, false, R`It must be written as an integral (or via G, Q, erf).`),
              Q(R`Exponential: mean and standard deviation are…`, R`both \(1/\lambda\)`, [R`\(1/\lambda\) and \(1/\lambda^2\)`, R`\(\lambda\) and \(\lambda^2\)`, R`\(1/\lambda\) and \(1/\sqrt\lambda\)`], R`Variance \(1/\lambda^2\) ⇒ \(\sigma = 1/\lambda\).`)
            ] },

          { id: "memoryless", title: "Exponential = time between Poisson events; memorylessness", goal: "Derive the exponential from the Poisson; prove memorylessness.",
            pages: [
              { title: "From counts to waiting times", fig: { type: "flow", steps: ["Poisson: number of events in time t, \\(\\alpha = \\lambda t\\)", "\\(P(N = 0) = e^{-\\lambda t}\\)", "\\(P(T &gt; t) = P(N = 0) = e^{-\\lambda t}\\)", "\\(T\\) is exponential(\\(\\lambda\\))"] },
                html: R`<p>If the Poisson describes the <b>number of occurrences per interval of time</b>, then the exponential describes the <b>length of time between occurrences</b> (inter-arrival times for Poisson events at rate \(\lambda\)).</p>` +
                  h.why(R`Starting from an event, the time \(T\) to the next event is greater than \(t\) exactly when there are <b>no</b> events in \((0, t]\): \(P(T &gt; t) = P(N = 0) = \frac{(\lambda t)^0}{0!}e^{-\lambda t} = e^{-\lambda t}\). So \(P(T \le t) = 1 - e^{-\lambda t}\), the exponential CDF.`) +
                  h.fix(R`The slide writes \(P(T \le t) = P(N = 0) = 1 - e^{-\lambda t}\). The middle step should be \(1 - P(N = 0)\).`) },
              { title: "Memoryless", fig: { type: "plot", x: [0, 4], y: [0, 1.05], fns: [{ f: function (x) { return Math.exp(-x); }, label: "P(X > x) = e^{−λx}" }, { f: function (x) { return x < 1 ? NaN : Math.exp(-(x - 1)); }, dash: true, label: "P(X > x | X > 1)", lx: 2.2 }], vlines: [[1, ""]], xticks: [0, 1, 2, 3, 4], yticks: [0, 1], xl: "x", caption: "Given X > 1, the remaining wait looks exactly like a fresh start." },
                html: h.def("Memoryless", R`A random variable \(X\) is memoryless if, for \(h &gt; 0\), \[P(X &gt; x + h \mid X &gt; x) = P(X &gt; h).\] The incremental probability of \(x + h\) is independent of \(x\): context is meaningless.`) +
                  h.thm("Uniqueness", R`The <b>geometric</b> is the only memoryless <b>discrete</b> random variable. The <b>exponential</b> is the only memoryless <b>continuous</b> random variable.`) +
                  h.why(R`\[P(X &gt; x + h \mid X &gt; x) = \frac{P(X &gt; x + h, X &gt; x)}{P(X &gt; x)} = \frac{P(X &gt; x + h)}{P(X &gt; x)} = \frac{e^{-\lambda(x+h)}}{e^{-\lambda x}} = e^{-\lambda h} = P(X &gt; h).\] The key step: \(\{X &gt; x + h\} \subset \{X &gt; x\}\), so the intersection is just \(\{X &gt; x + h\}\). Then the exponential's tail turns a sum in the exponent into a product.`) }
            ],
            remember: [R`Poisson counts ↔ exponential gaps: \(P(T &gt; t) = P(N = 0) = e^{-\lambda t}\).`, R`Memoryless: \(P(X &gt; x + h \mid X &gt; x) = P(X &gt; h)\), \(h &gt; 0\). ✍️`, R`Only memoryless: geometric (discrete), exponential (continuous). ✍️`],
            check: [
              Q(R`Bulb lifetime is exponential with mean 1000 h. It has already lasted 500 h. P(lasts 1000 h more)?`, R`\(e^{-1}\)`, [R`\(e^{-1.5}\)`, R`\(e^{-0.5}\)`, R`\(1 - e^{-1}\)`], R`Memoryless: same as a new bulb, \(P(X &gt; 1000) = e^{-1000/1000}\).`),
              TF(R`The Gaussian distribution is memoryless.`, false, R`Only exponential (continuous) and geometric (discrete).`),
              Q(R`The only memoryless discrete random variable is the…`, "geometric", ["Poisson", "binomial", "uniform"], R`Its continuous counterpart is the exponential.`),
              Q(R`In the memoryless proof, \(P(X &gt; x + h, X &gt; x)\) simplifies to…`, R`\(P(X &gt; x + h)\)`, [R`\(P(X &gt; x)P(X &gt; h)\)`, R`\(P(X &gt; h)\)`, R`\(P(X &gt; x)\)`], R`\(X &gt; x + h\) already implies \(X &gt; x\).`),
              TF(R`If arrivals are Poisson with rate \(\lambda\), the inter-arrival times are exponential with mean \(1/\lambda\).`, true, R`\(P(T &gt; t) = e^{-\lambda t}\).`)
            ] },

          { id: "stdgauss", title: "Standard Gaussian, G and Q", goal: "Standardize X, use G and Q and their symmetry rules.",
            pages: [
              { title: "68 – 95 – 99.7", fig: { type: "plot", x: [-3.6, 3.6], y: [0, 0.45], fns: [{ f: gauss(0, 1), area: true }], vlines: [[-1, ""], [1, ""], [-2, ""], [2, ""], [-3, ""], [3, ""]], xticks: [[-3, "μ−3σ"], [-2, "μ−2σ"], [-1, "μ−σ"], [0, "μ"], [1, "μ+σ"], [2, "μ+2σ"], [3, "μ+3σ"]], yticks: [0], caption: "≈68% within 1σ, 95% within 2σ, 99.7% within 3σ." },
                html: R`<p>Let \(X\) be Gaussian with mean \(m\) and standard deviation \(\sigma\). Define \(Y = \dfrac{X - m}{\sigma}\): a zero-mean, unit-variance Gaussian, the <b>standard Gaussian</b>.</p>` +
                  h.def("Standard Gaussian CDF", R`\[G(y) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{y}e^{-t^2/2}\,dt \qquad F_X(x) = G\!\left(\frac{x - m}{\sigma}\right).\] (The textbook uses \(\Phi\) for \(G\); this course saves \(\Phi\) for something else.)`) +
                  h.why(R`When \(X = x\), \(Y = (x - m)/\sigma\), so \(P(X \le x) = P\big(Y \le \frac{x - m}{\sigma}\big) = G\big(\frac{x - m}{\sigma}\big)\).`) },
              { title: "The tail probability Q", fig: { type: "plot", x: [-3.6, 3.6], y: [0, 0.45], fns: [{ f: gauss(0, 1) }, { f: gauss(0, 1), from: 1, to: 3.6, area: true, label: "Q(1)", lx: 1.6 }], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [0], xl: "y" },
                html: h.def("Q-function", R`\[Q(x) = 1 - G(x) = \frac{1}{\sqrt{2\pi}}\int_{x}^{\infty}e^{-y^2/2}\,dy.\]`) +
                  R`<p>Properties: \(Q(0) = \tfrac12\); \(Q(-x) = 1 - Q(x)\) (symmetry); and, matching, \(G(-x) = 1 - G(x)\).</p>` +
                  h.fix(R`The slide writes \(1 - \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{x}e^{y^2/2}dy\): the exponent must be <b>negative</b>, \(e^{-y^2/2}\).`),
                steps: [R`<b>Problem.</b> \(X \sim\) Gaussian, \(m = 10\), \(\sigma = 2\). Write \(P(X &gt; 14)\) and \(P(8 &lt; X \le 12)\) with \(Q\).`, R`\(P(X &gt; 14) = Q\big(\frac{14 - 10}{2}\big) = Q(2)\).`, R`\(P(8 &lt; X \le 12) = G(1) - G(-1) = (1 - Q(1)) - Q(1) = 1 - 2Q(1) \approx 0.68\).`] }
            ],
            remember: [R`Standardize: \(Y = (X - m)/\sigma\); \(F_X(x) = G\big(\frac{x-m}{\sigma}\big)\). ✍️`, R`\(G(y) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^y e^{-t^2/2}dt\); \(Q(x) = 1 - G(x)\). ✍️`, R`\(Q(0) = 1/2\); \(Q(-x) = 1 - Q(x)\).`, R`68% within 1σ, 95% within 2σ, 99.7% within 3σ.`],
            check: [
              Q(R`\(X\) Gaussian, \(m = 5\), \(\sigma = 3\). \(P(X \le 11) = ?\)`, R`\(G(2)\)`, [R`\(G(11)\)`, R`\(Q(2)\)`, R`\(G(6)\)`], R`\((11 - 5)/3 = 2\).`),
              Q(R`\(Q(-1.5) = ?\)`, R`\(1 - Q(1.5)\)`, [R`\(-Q(1.5)\)`, R`\(Q(1.5)\)`, R`\(1/Q(1.5)\)`], R`Symmetry of the Gaussian.`),
              TF(R`\(Q(0) = 1/2\).`, true, R`Half the mass is above the mean.`),
              Q(R`About what fraction of a Gaussian lies within 2σ of the mean?`, "95%", ["68%", "99.7%", "50%"], R`68–95–99.7.`),
              Q(R`\(P(|X - m| &gt; \sigma)\) for a Gaussian, in terms of \(Q\):`, R`\(2Q(1)\)`, [R`\(Q(1)\)`, R`\(1 - Q(1)\)`, R`\(1 - 2Q(1)\)`], R`Two equal tails.`)
            ] }
        ],
        cards: [
          [R`Binomial PMF`, R`\(p_k = \binom nk p^k(1-p)^{n-k}\), \(k = 0..n\), \(0 \le p \le 1\).`],
          [R`Geometric PMF, type I and type II`, R`I (trials until success): \(p(1-p)^{k-1}\), \(k = 1, 2, \dots\). II (failures before success): \(p(1-p)^k\), \(k = 0, 1, \dots\).`],
          [R`Poisson PMF`, R`\(p_k = \frac{\alpha^k}{k!}e^{-\alpha}\), \(k = 0, 1, \dots\), \(\alpha &gt; 0\).`],
          [R`Poisson: what is \(\alpha\)?`, R`\(\alpha = \lambda T\): event rate × interval length = average number of events per interval.`],
          [R`When is the Poisson used?`, R`For the number of events in an interval or set, when events occur randomly and independently.`],
          [R`Poisson approximation to the binomial`, R`\(\binom nk p^k(1-p)^{n-k} \approx \frac{\alpha^k}{k!}e^{-\alpha}\), \(\alpha = np\), as \(n \to \infty\) with \(np\) constant (small \(p\)).`],
          [R`Uniform PDF`, R`\(f_X(x) = 1/(b - a)\), \(a \le x \le b\).`],
          [R`Exponential PDF and CDF`, R`\(f_X(x) = \lambda e^{-\lambda x}\), \(F_X(x) = 1 - e^{-\lambda x}\), \(x \ge 0\), \(\lambda &gt; 0\).`],
          [R`Exponential mean, variance, CV`, R`\(E = 1/\lambda\), \(\mathrm{Var} = 1/\lambda^2\), \(\sigma = 1/\lambda = E\), so CV = 1.`],
          [R`Gaussian PDF`, R`\(f_X(x) = \frac{1}{\sqrt{2\pi}\sigma}e^{-(x-m)^2/2\sigma^2}\)`],
          [R`Exponential from Poisson`, R`\(P(T &gt; t) = P(N(t) = 0) = e^{-\lambda t}\): time between Poisson events is exponential(\(\lambda\)).`],
          [R`Define memoryless`, R`\(P(X &gt; x + h \mid X &gt; x) = P(X &gt; h)\) for \(h &gt; 0\).`],
          [R`Which RVs are memoryless?`, R`Geometric: the only discrete one. Exponential: the only continuous one.`],
          [R`Prove the exponential is memoryless`, R`\(\frac{P(X &gt; x+h, X &gt; x)}{P(X &gt; x)} = \frac{P(X &gt; x+h)}{P(X &gt; x)} = \frac{e^{-\lambda(x+h)}}{e^{-\lambda x}} = e^{-\lambda h} = P(X &gt; h)\).`],
          [R`Standard Gaussian CDF \(G(y)\)`, R`\(G(y) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^y e^{-t^2/2}dt\)`],
          [R`Gaussian CDF via \(G\)`, R`\(F_X(x) = G\big(\frac{x - m}{\sigma}\big)\)`],
          [R`Define \(Q(x)\)`, R`\(Q(x) = 1 - G(x) = \frac{1}{\sqrt{2\pi}}\int_x^\infty e^{-y^2/2}dy\)`],
          [R`Q-function properties`, R`\(Q(0) = 1/2\); \(Q(-x) = 1 - Q(x)\).`],
          [R`68–95–99.7 rule`, R`Gaussian: ≈68% within 1σ, 95% within 2σ, 99.7% within 3σ of the mean.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "table", title: "Means and variances: the table", goal: "Know E and Var of every common RV.",
            pages: [
              { title: "Memorize this table", fig: { type: "grid", colLabels: ["RV", "E[X]", "Var[X]"], rows: [
                  ["Bernoulli(p)", "p", "p(1 − p)"], ["Binomial(n, p)", "np", "np(1 − p)"], ["Geometric I", "1/p", "(1 − p)/p²"], ["Geometric II", "(1 − p)/p", "(1 − p)/p²"], ["Poisson(α)", "α", "α"],
                  ["Uniform[a, b]", "(a + b)/2", "(b − a)²/12"], ["Exponential(λ)", "1/λ", "1/λ²"], ["Gaussian(m, σ²)", "m", "σ²"], ["Gamma(α, λ)", "α/λ", "α/λ²"], ["Beta(α, β)", "α/(α + β)", "αβ/[(α + β)²(α + β + 1)]"]], hi: { "4,1": "a", "4,2": "a", "6,1": "b", "6,2": "b" } },
                html: R`<p>The slides give exponential, gamma, beta and Pareto; the rest are standard teaching you'll be expected to know. Two patterns worth noticing: the Poisson's mean <b>equals</b> its variance, and the exponential's mean <b>equals</b> its standard deviation.</p>` +
                  h.def("Coefficient of variation", R`\(\mathrm{CV}[X] = \sigma_X / E[X]\) (also called the "relative standard deviation"). For the exponential, \(\mathrm{CV} = 1\), which is used as a test for exponentiality.`) +
                  h.why(R`Binomial: a sum of \(n\) independent Bernoullis, each with mean \(p\) and variance \(p(1-p)\); means and (for independent terms) variances add. Uniform: \(E[X^2] = \frac{a^2 + ab + b^2}{3}\), minus \(\big(\frac{a+b}{2}\big)^2\) gives \(\frac{(b-a)^2}{12}\).`) }
            ],
            remember: [R`Binomial \(np\), \(np(1-p)\). Poisson \(\alpha\), \(\alpha\). Geometric I \(1/p\), \((1-p)/p^2\).`, R`Uniform \((a+b)/2\), \((b-a)^2/12\). Exponential \(1/\lambda\), \(1/\lambda^2\). Gamma \(\alpha/\lambda\), \(\alpha/\lambda^2\).`, R`CV = \(\sigma/E\); exponential has CV = 1.`],
            check: [
              Q(R`Poisson with \(\alpha = 4\). Standard deviation = ?`, "2", ["4", "16", "1/4"], R`Variance = α = 4.`),
              Q(R`Uniform on \([0, 6]\). Variance = ?`, "3", ["6", "1/12", "36"], R`\(36/12\).`),
              Q(R`Binomial \(n = 100\), \(p = 0.2\). Variance = ?`, "16", ["20", "80", "4"], R`\(np(1-p) = 100(0.2)(0.8)\).`),
              Q(R`Type I geometric, \(p = 0.25\). Mean number of trials until success?`, "4", ["3", "0.25", "0.75"], R`\(1/p\).`),
              TF(R`An exponential random variable has coefficient of variation equal to 1.`, true, R`\(\sigma = 1/\lambda = E[X]\).`),
              TF(R`For a Poisson random variable the variance is the square of the mean.`, false, R`Variance equals the mean (α).`)
            ] },

          { id: "gamma", title: "The gamma function and gamma RV", goal: "Γ(z) facts, the gamma PDF, and its special cases.",
            pages: [
              { title: "Gamma function: the generalized factorial", fig: { type: "tiles", items: [["Γ(n+1) = n!", "integer n ≥ 0", ""], ["Γ(z+1) = zΓ(z)", "z > 0", ""], ["Γ(½) = √π", "", ""]] },
                html: h.def("Gamma function", R`\[\Gamma(z) = \int_0^\infty s^{z-1}e^{-s}\,ds, \qquad z &gt; 0.\]`) +
                  h.why(R`(standard teaching) Integrate by parts: \(\Gamma(z+1) = \int_0^\infty s^z e^{-s}ds = [-s^z e^{-s}]_0^\infty + z\int_0^\infty s^{z-1}e^{-s}ds = z\Gamma(z)\). With \(\Gamma(1) = 1\), this gives \(\Gamma(n + 1) = n!\).`),
                steps: [R`<b>Problem.</b> \(\Gamma(5/2) = ?\)`, R`\(\Gamma(5/2) = \tfrac32\Gamma(3/2) = \tfrac32 \cdot \tfrac12\Gamma(1/2)\).`, R`\(= \tfrac34\sqrt\pi\).`] },
              { title: "Gamma random variable", fig: { type: "plot", x: [0, 12], y: [0, 0.5], fns: [{ f: function (x) { return 0.5 * Math.exp(-0.5 * x); }, label: "α = 1", lx: 0.3 }, { f: function (x) { return 0.25 * x * Math.exp(-0.5 * x); }, label: "α = 2", lx: 2 }, { f: function (x) { return Math.pow(0.5, 4) * x * x * x * Math.exp(-0.5 * x) / 6; }, label: "α = 4", lx: 6.5 }], xticks: [0, 4, 8, 12], yticks: [0, 0.5], xl: "x (λ = 0.5)" },
                html: h.def("Gamma", R`\[f_X(x) = \frac{\lambda(\lambda x)^{\alpha-1}e^{-\lambda x}}{\Gamma(\alpha)}, \quad 0 &lt; x &lt; \infty,\ \alpha &gt; 0,\ \lambda &gt; 0.\] Also written \(f_X(x) = \dfrac{x^{\alpha-1}e^{-x/\theta}}{\theta^\alpha\Gamma(\alpha)}\): \(\theta = 1/\lambda\) = <b>scale</b>, \(\alpha\) = <b>shape</b>, \(\lambda\) = <b>rate</b>. \(E[X] = \alpha/\lambda\), \(\mathrm{Var}[X] = \alpha/\lambda^2\).`) +
                  R`<p>Useful because it can take many shapes and can be scaled easily. Special cases:</p><ul><li><b>Exponential</b>: \(\alpha = 1\), \(\lambda\) = event rate.</li><li><b>Chi-square</b> with \(k\) degrees of freedom: \(\lambda = 1/2\), \(\alpha = k/2\), \(k\) a positive integer. It is the distribution of a <b>sum of \(k\) squared independent standard Gaussians</b>.</li><li><b>m-Erlang</b>: \(\alpha = m\) (positive integer), \(\lambda\) = event rate. The <b>time to the \(m\)th Poisson event</b> is m-Erlang.</li></ul>` }
            ],
            remember: [R`\(\Gamma(z) = \int_0^\infty s^{z-1}e^{-s}ds\); \(\Gamma(z+1) = z\Gamma(z)\); \(\Gamma(n+1) = n!\); \(\Gamma(1/2) = \sqrt\pi\). ✍️`, R`Gamma PDF \(\frac{\lambda(\lambda x)^{\alpha-1}e^{-\lambda x}}{\Gamma(\alpha)}\); mean \(\alpha/\lambda\), var \(\alpha/\lambda^2\). ✍️`, R`α = 1 → exponential; α = m → m-Erlang (time to mth Poisson event); λ = 1/2, α = k/2 → chi-square.`],
            check: [
              Q(R`\(\Gamma(4) = ?\)`, "6", ["24", "4", "3"], R`\(\Gamma(n+1) = n!\), so \(\Gamma(4) = 3!\).`),
              Q(R`A gamma RV with \(\alpha = 1\) is…`, "exponential", ["Gaussian", "chi-square", "uniform"], R`\(f = \lambda e^{-\lambda x}\).`),
              Q(R`The time until the 3rd event of a rate-λ Poisson process is…`, "3-Erlang (gamma with α = 3)", ["exponential with rate 3λ", "Poisson with α = 3", "chi-square with 3 degrees of freedom"], R`m-Erlang = time to the mth Poisson event.`),
              TF(R`The chi-square distribution is the distribution of a sum of squared independent standard Gaussian random variables.`, true, R`Gamma with λ = 1/2, α = k/2.`),
              Q(R`Gamma, \(\alpha = 3\), \(\lambda = 2\). Mean and variance?`, R`\(3/2\) and \(3/4\)`, [R`\(6\) and \(12\)`, R`\(3/2\) and \(3/2\)`, R`\(2/3\) and \(4/3\)`], R`\(\alpha/\lambda\), \(\alpha/\lambda^2\).`)
            ] },

          { id: "demoivre", title: "De Moivre–Laplace and the error function", goal: "Approximate binomial probabilities with G; know the slides' erf.",
            pages: [
              { title: "Binomial → Gaussian", fig: { type: "plot", x: [-0.5, 20.5], y: [0, 0.2], fns: [{ f: function (k) { return isInt(k) ? choose(20, Math.round(k)) * Math.pow(0.5, 20) : NaN; }, stem: true, from: 0, to: 20 }, { f: gauss(10, Math.sqrt(5)) }], xticks: [0, 5, 10, 15, 20], yticks: [0, 0.1], xl: "k (n = 20, p = ½)" },
                html: h.thm("De Moivre–Laplace", R`If \(np(1-p) \gg 1\): \[\binom nk p^k(1-p)^{n-k} \approx \frac{1}{\sqrt{2\pi np(1-p)}}\,e^{-(k - np)^2/2np(1-p)},\] i.e. binomial → Gaussian with \(m = np\), \(\sigma^2 = np(1-p)\) (large \(n\), finite \(p\)).`) +
                  h.F(R`P(k_1 \le k \le k_2) = \sum_{k=k_1}^{k_2}\binom nk p^k(1-p)^{n-k} \approx G\!\left(\frac{k_2 - np}{\sqrt{np(1-p)}}\right) - G\!\left(\frac{k_1 - np}{\sqrt{np(1-p)}}\right)`) +
                  h.trap(R`Two approximations, two regimes: <b>Poisson</b> when \(n\) is large and \(p\) small (\(np\) moderate); <b>Gaussian</b> (De Moivre–Laplace) when \(np(1-p) \gg 1\).`) },
              { title: "The error function as these slides define it", fig: { type: "plot", x: [-3, 3], y: [-0.55, 0.55], fns: [{ f: function (x) { var s = 0, n = 200; for (var i = 0; i < n; i += 1) { var t = x * (i + 0.5) / n; s += Math.exp(-t * t / 2); } return s * x / n / Math.sqrt(2 * Math.PI); } }], xticks: [-3, 0, 3], yticks: [[-0.5, "−½"], 0, [0.5, "½"]], xl: "x", yl: "erf(x) (course def.)" },
                html: h.def("erf (this course's definition)", R`\[\mathrm{erf}(x) = \frac{1}{\sqrt{2\pi}}\int_0^x e^{-y^2/2}\,dy, \qquad \mathrm{erf}(-x) = -\mathrm{erf}(x),\] \[G(x) = \tfrac12 + \mathrm{erf}(x), \qquad Q(x) = \tfrac12 - \mathrm{erf}(x).\]`) +
                  h.fix(R`This is <b>not</b> the textbook/standard error function, which is \(\mathrm{erf}(x) = \frac{2}{\sqrt\pi}\int_0^x e^{-t^2}dt\) and gives \(G(x) = \tfrac12\big[1 + \mathrm{erf}(x/\sqrt2)\big]\). On the exam, use the course's definition unless told otherwise.`) +
                  R`<p>An approximation for the tail (from the slides), good for all \(0 &lt; x &lt; \infty\):</p>` + h.F(R`Q(x) \approx \left[\frac{1}{(1 - \frac1\pi)x + \frac1\pi\sqrt{x^2 + 2\pi}}\right]\frac{1}{\sqrt{2\pi}}e^{-x^2/2}`) }
            ],
            remember: [R`De Moivre–Laplace: binomial ≈ Gaussian(\(np\), \(np(1-p)\)) when \(np(1-p) \gg 1\). ✍️`, R`\(P(k_1 \le k \le k_2) \approx G\big(\frac{k_2 - np}{\sqrt{np(1-p)}}\big) - G\big(\frac{k_1 - np}{\sqrt{np(1-p)}}\big)\).`, R`Course erf: \(\frac{1}{\sqrt{2\pi}}\int_0^x e^{-y^2/2}dy\); odd; \(G = \frac12 + \mathrm{erf}\), \(Q = \frac12 - \mathrm{erf}\).`],
            check: [
              Q(R`De Moivre–Laplace approximates the binomial by a Gaussian with…`, R`\(m = np\), \(\sigma^2 = np(1-p)\)`, [R`\(m = np\), \(\sigma^2 = np\)`, R`\(m = p\), \(\sigma^2 = p(1-p)\)`, R`\(m = n\), \(\sigma^2 = p\)`], R`Binomial mean and variance.`),
              Q(R`With the course's erf, \(Q(x) = ?\)`, R`\(\tfrac12 - \mathrm{erf}(x)\)`, [R`\(1 - \mathrm{erf}(x)\)`, R`\(\tfrac12 + \mathrm{erf}(x)\)`, R`\(\mathrm{erf}(-x)\)`], R`\(Q = 1 - G = 1 - \frac12 - \mathrm{erf}\).`),
              TF(R`De Moivre–Laplace is the right approximation when \(n\) is large and \(p\) is tiny with \(np \approx 1\).`, false, R`That's the Poisson regime; De Moivre–Laplace needs \(np(1-p) \gg 1\).`),
              TF(R`The error function is odd: erf(−x) = −erf(x).`, true, R`The integrand is even, integrated from 0.`)
            ] }
        ],
        cards: [
          [R`Mean/variance: binomial, Poisson`, R`Binomial: \(np\), \(np(1-p)\). Poisson: \(\alpha\), \(\alpha\).`],
          [R`Mean/variance: geometric type I`, R`\(1/p\), \((1-p)/p^2\).`],
          [R`Mean/variance: uniform \([a, b]\)`, R`\((a+b)/2\), \((b-a)^2/12\).`],
          [R`Mean/variance: Bernoulli`, R`\(p\), \(p(1-p)\).`],
          [R`Define coefficient of variation`, R`\(\mathrm{CV}[X] = \sigma_X/E[X]\). CV = 1 is a test for exponentiality.`],
          [R`Define the gamma function`, R`\(\Gamma(z) = \int_0^\infty s^{z-1}e^{-s}ds\), \(z &gt; 0\).`],
          [R`Gamma function identities`, R`\(\Gamma(z+1) = z\Gamma(z)\); \(\Gamma(n+1) = n!\); \(\Gamma(1/2) = \sqrt\pi\).`],
          [R`Gamma PDF (rate form)`, R`\(f_X(x) = \frac{\lambda(\lambda x)^{\alpha-1}e^{-\lambda x}}{\Gamma(\alpha)}\), \(x &gt; 0\).`],
          [R`Gamma PDF (scale form) and parameter names`, R`\(\frac{x^{\alpha-1}e^{-x/\theta}}{\theta^\alpha\Gamma(\alpha)}\); \(\theta = 1/\lambda\) scale, \(\alpha\) shape, \(\lambda\) rate.`],
          [R`Gamma mean and variance`, R`\(\alpha/\lambda\), \(\alpha/\lambda^2\).`],
          [R`Gamma special cases`, R`Exponential (\(\alpha = 1\)); chi-square (\(\lambda = 1/2\), \(\alpha = k/2\)); m-Erlang (\(\alpha = m\) integer).`],
          [R`What is m-Erlang?`, R`Gamma with integer \(\alpha = m\): the time to the mth Poisson event.`],
          [R`What is chi-square?`, R`Distribution of a sum of \(k\) squared independent standard Gaussians: gamma with \(\lambda = 1/2\), \(\alpha = k/2\).`],
          [R`State De Moivre–Laplace`, R`If \(np(1-p) \gg 1\), \(\binom nk p^k(1-p)^{n-k} \approx \frac{1}{\sqrt{2\pi np(1-p)}}e^{-(k-np)^2/2np(1-p)}\).`],
          [R`Course definition of erf and its link to G, Q`, R`\(\mathrm{erf}(x) = \frac{1}{\sqrt{2\pi}}\int_0^x e^{-y^2/2}dy\); \(G = \frac12 + \mathrm{erf}\); \(Q = \frac12 - \mathrm{erf}\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "zipf", title: "Zipf and zeta: when do moments exist?", goal: "Zipf PMF, why it needs finite n, and the zeta thresholds α > 1, 2, 3.",
            pages: [
              { title: "Zipf (finite n)", fig: { type: "plot", x: [0.5, 10.5], y: [0, 0.4], fns: [{ f: function (k) { var c = 0; for (var j = 1; j <= 10; j += 1) c += 1 / j; return isInt(k) ? 1 / (c * k) : NaN; }, stem: true, from: 1, to: 10 }], xticks: [1, 2, 4, 6, 8, 10], yticks: [0, 0.2, 0.4], xl: "k (n = 10)", yl: "p_k ∝ 1/k" },
                html: h.def("Zipf", R`\[p_k = \frac{1}{c_n}\frac1k, \quad k = 1, 2, \dots, n, \qquad c_n = \sum_{j=1}^{n}\frac1j.\] So \(p_k \sim k^{-1}\); \(c_n\) is a normalization constant.`) +
                  R`<p><b>Zipf's law</b>: frequencies of words are inversely proportional to their rank: freq of the \(k\)th rank word \(= k^{-1}\) × freq of the 1st. Found in most languages, city populations, DNA, …</p>` +
                  h.fix(R`The slide calls \(c_n\) the "nth harmonic mean". It is the <b>nth harmonic number</b> \(H_n = 1 + \frac12 + \dots + \frac1n\).`) +
                  R`<p>Classic Zipf is legal only for <b>finite</b> \(n\), because the harmonic series diverges: \(\sum_{j=1}^\infty \frac1j \to \infty\).</p>` },
              { title: "Generalized Zipf (zeta)", fig: { type: "html", html: R`<table class="fg-grid"><tr><th>α</th><th>(0, 1]</th><th>(1, 2]</th><th>(2, 3]</th><th>&gt; 3</th></tr><tr><th>distribution?</th><td class="hi-b">no</td><td>yes</td><td>yes</td><td>yes</td></tr><tr><th>mean?</th><td class="hi-dim">—</td><td class="hi-b">diverges</td><td>yes</td><td>yes</td></tr><tr><th>variance?</th><td class="hi-dim">—</td><td class="hi-b">diverges</td><td class="hi-b">diverges</td><td>yes</td></tr></table>` },
                html: h.def("Zeta (generalized Zipf)", R`\[p_k = \frac{1}{z_\alpha}\frac{1}{k^\alpha}, \quad k = 1, 2, \dots, \infty, \qquad z_\alpha = \sum_{j=1}^\infty \frac{1}{j^\alpha} \ \ (\text{Riemann zeta function}).\]`) +
                  h.why(R`A \(p\)-series \(\sum 1/j^s\) converges iff \(s &gt; 1\). Normalizer: \(s = \alpha\), so need \(\alpha &gt; 1\). Mean: \(E[X] = \frac{1}{z_\alpha}\sum j \cdot j^{-\alpha} = \frac{1}{z_\alpha}\sum \frac{1}{j^{\alpha-1}}\), so need \(\alpha - 1 &gt; 1\), i.e. \(\alpha &gt; 2\). Second moment: \(\sum j^2 j^{-\alpha}\) needs \(\alpha - 2 &gt; 1\), i.e. \(\alpha &gt; 3\).`) }
            ],
            remember: [R`Zipf: \(p_k = \frac{1}{c_n k}\), \(k = 1..n\), \(c_n = \sum_{j=1}^n 1/j\); needs finite \(n\).`, R`Zeta: \(p_k = \frac{1}{z_\alpha k^\alpha}\); legal for α > 1, mean exists for α > 2, \(E[X^2]\) and variance for α > 3.`],
            check: [
              Q(R`Zeta distribution with \(\alpha = 2.5\). Which is true?`, "The mean exists but the variance does not", ["Neither exists", "Both exist", "It isn't a valid distribution"], R`Mean needs α > 2; variance needs α > 3.`),
              TF(R`The classic Zipf distribution \(p_k \propto 1/k\) can be defined on all positive integers \(k\).`, false, R`The harmonic series diverges; only finite \(n\).`),
              Q(R`Zipf with \(n\) words: \(p_2 / p_1 = ?\)`, R`\(1/2\)`, [R`\(2\)`, R`\(1/c_n\)`, R`\(1/4\)`], R`\(p_k \propto 1/k\).`)
            ] },

          { id: "beta", title: "Beta", goal: "Beta PDF, beta function, mean and variance.",
            pages: [
              { title: "A shape-shifter on (0, 1)", fig: { type: "plot", x: [0, 1], y: [0, 2.6], fns: [{ f: function (x) { return 6 * x * (1 - x); }, label: "α = β = 2", lx: 0.5 }, { f: function (x) { return 30 * x * Math.pow(1 - x, 4); }, label: "α = 2, β = 5", lx: 0.2 }, { f: function (x) { return 1 / (Math.PI * Math.sqrt(x * (1 - x))); }, label: "α = β = ½", lx: 0.9 }], xticks: [0, 0.5, 1], yticks: [0, 1, 2], xl: "x" },
                html: h.def("Beta", R`\[f_X(x) = \frac{\Gamma(\alpha + \beta)}{\Gamma(\alpha)\Gamma(\beta)}x^{\alpha-1}(1 - x)^{\beta-1}, \quad 0 &lt; x &lt; 1,\ \alpha, \beta &gt; 0\] (0 elsewhere). \(E[X] = \frac{\alpha}{\alpha + \beta}\), \(\mathrm{Var}[X] = \frac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}\).`) +
                  h.def("Beta function", R`\(B(\alpha, \beta) = \int_0^1 s^{\alpha-1}(1-s)^{\beta-1}ds = \dfrac{\Gamma(\alpha)\Gamma(\beta)}{\Gamma(\alpha + \beta)}\), \(\alpha, \beta &gt; 0\). (The PDF's constant is \(1/B(\alpha, \beta)\).)`) +
                  R`<p>CDF: \(F_X(x) = B_x(\alpha, \beta)/B(\alpha, \beta)\) with the incomplete beta function \(B_x(\alpha, \beta) = \int_0^x s^{\alpha-1}(1-s)^{\beta-1}ds\).</p><p>Useful because it can change shape and applies only over a limited range, so it models variables with limited range, e.g. the distribution of \(p\) in Bernoulli trials if \(p\) is itself random. \(\alpha = \beta = 1\) gives the uniform on (0, 1).</p>` }
            ],
            remember: [R`Beta: \(\frac{\Gamma(\alpha+\beta)}{\Gamma(\alpha)\Gamma(\beta)}x^{\alpha-1}(1-x)^{\beta-1}\) on (0, 1).`, R`Mean \(\alpha/(\alpha+\beta)\); var \(\alpha\beta/[(\alpha+\beta)^2(\alpha+\beta+1)]\).`, R`\(B(\alpha, \beta) = \Gamma(\alpha)\Gamma(\beta)/\Gamma(\alpha+\beta)\).`],
            check: [
              Q(R`Beta with \(\alpha = 2\), \(\beta = 6\). Mean?`, R`\(1/4\)`, [R`\(1/3\)`, R`\(3/4\)`, R`\(2/6\)`], R`\(2/8\).`),
              TF(R`Beta(1, 1) is the uniform distribution on (0, 1).`, true, R`\(f = \frac{\Gamma(2)}{\Gamma(1)^2} = 1\).`),
              Q(R`The beta distribution is a natural model for…`, R`a random probability \(p\) of a Bernoulli trial`, [R`waiting times between arrivals`, R`counts of rare events`, R`word frequencies`], R`It lives on (0, 1).`)
            ] },

          { id: "pareto", title: "Pareto", goal: "Pareto CCDF/CDF/PDF; mean exists for α > 1, variance for α > 2.",
            pages: [
              { title: "Power-law tails", fig: { type: "plot", x: [0, 5], y: [0, 3.1], fns: [{ f: function (x) { return x < 1 ? NaN : 3 / Math.pow(x, 4); }, label: "α = 3", lx: 1.15 }, { f: function (x) { return x < 1 ? NaN : 2 / Math.pow(x, 3); }, label: "α = 2", lx: 1.6 }, { f: function (x) { return x < 1 ? NaN : 1 / (x * x); }, label: "α = 1", lx: 3 }], xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 1, 2, 3], xl: "x (x_m = 1)", yl: "f_X(x)" },
                html: h.def("Pareto", R`\[P(X &gt; x) = \begin{cases} 1 & x &lt; x_m \\ \dfrac{x_m^\alpha}{x^\alpha} & x \ge x_m\end{cases} \quad F_X(x) = \begin{cases} 0 & x &lt; x_m \\ 1 - \dfrac{x_m^\alpha}{x^\alpha} & x \ge x_m\end{cases} \quad f_X(x) = \begin{cases} 0 & x &lt; x_m \\ \alpha\dfrac{x_m^\alpha}{x^{\alpha+1}} & x \ge x_m\end{cases}\]`) +
                  R`<p>\(P(X &gt; x)\) is the <b>complementary CDF</b> (CCDF). Power laws: \(1 - F_X(x) \sim x^{-\alpha}\), \(f_X(x) \sim x^{-(\alpha+1)}\): straight lines of slope \(-\alpha\) and \(-(\alpha+1)\) on log-log axes. The Pareto is the <b>continuous equivalent of Zipf</b>: wealth and income, file sizes, traffic jams.</p>` },
              { title: "Mean and variance", fig: { type: "tiles", items: [["α ≤ 1", "mean undefined", ""], ["α > 1", "E[X] = αx_m/(α − 1)", ""], ["α > 2", "Var = αx_m²/[(α−1)²(α−2)]", ""]] },
                html: h.why(R`\[E[X] = \int_{x_m}^\infty x\,\alpha\frac{x_m^\alpha}{x^{\alpha+1}}dx = \alpha x_m^\alpha\int_{x_m}^\infty x^{-\alpha}dx = \frac{\alpha}{1 - \alpha}x_m^\alpha\,x^{1-\alpha}\Big|_{x_m}^{\infty}.\] If \(\alpha \le 1\), \(x^{1-\alpha} \to \infty\) as \(x \to \infty\) (or log for α = 1): undefined. If \(\alpha &gt; 1\) the upper limit vanishes: \(E[X] = \frac{\alpha x_m}{\alpha - 1}\).`) +
                  h.F(R`E[X^2] = \frac{\alpha x_m^2}{\alpha - 2}\ (\alpha &gt; 2), \qquad \mathrm{Var}[X] = \frac{\alpha x_m^2}{(\alpha-1)^2(\alpha-2)}\ (\alpha &gt; 2)`) },
              { title: "Gamma and beta CDFs (incomplete functions)", fig: { type: "vs", items: [["Gamma CDF", R`\[F_X(x) = \frac{\Gamma_{\lambda x}(\alpha)}{\Gamma(\alpha)},\ \ \Gamma_x(z) = \int_0^x s^{z-1}e^{-s}ds\]`], ["Beta CDF", R`\[F_X(x) = \frac{B_x(\alpha,\beta)}{B(\alpha,\beta)}\]`]] },
                html: R`<p>The gamma CDF has a closed form only in special cases (exponential, m-Erlang). In general it uses the <b>incomplete gamma function</b> \(\Gamma_x(z)\).</p>` +
                  h.fix(R`The slide writes \(F_X(x) = \Gamma_x(\alpha)/\Gamma(\alpha)\). That is only right for \(\lambda = 1\); in general substitute \(s = \lambda t\) to get \(\Gamma_{\lambda x}(\alpha)/\Gamma(\alpha)\).`) }
            ],
            remember: [R`Pareto CCDF \((x_m/x)^\alpha\) for \(x \ge x_m\); PDF \(\alpha x_m^\alpha/x^{\alpha+1}\).`, R`Mean \(\alpha x_m/(\alpha-1)\) only for α > 1; variance \(\alpha x_m^2/[(\alpha-1)^2(\alpha-2)]\) only for α > 2.`, R`Pareto = continuous Zipf; power law straight on log-log.`, R`Gamma CDF \(= \Gamma_{\lambda x}(\alpha)/\Gamma(\alpha)\) (incomplete gamma).`],
            check: [
              Q(R`Pareto with \(x_m = 2\), \(\alpha = 3\). \(E[X] = ?\)`, "3", ["6", "2", "1.5"], R`\(\alpha x_m/(\alpha - 1) = 6/2\).`),
              TF(R`A Pareto random variable with α = 1.5 has a finite variance.`, false, R`Variance needs α > 2.`),
              Q(R`On log-log axes, the Pareto CCDF is a straight line with slope…`, R`\(-\alpha\)`, [R`\(-(\alpha + 1)\)`, R`\(\alpha\)`, R`\(-1\)`], R`\(1 - F \sim x^{-\alpha}\); the PDF has slope \(-(\alpha+1)\).`),
              Q(R`Pareto, \(x_m = 1\), \(\alpha = 2\). \(P(X &gt; 4) = ?\)`, R`\(1/16\)`, [R`\(1/4\)`, R`\(1/8\)`, R`\(15/16\)`], R`\((1/4)^2\).`)
            ] }
        ],
        cards: [
          [R`Zipf PMF`, R`\(p_k = \frac{1}{c_n}\frac1k\), \(k = 1..n\), \(c_n = \sum_{j=1}^n 1/j\) (harmonic number).`],
          [R`Why must classic Zipf have finite \(n\)?`, R`The harmonic series \(\sum 1/j\) diverges, so it can't be normalized on all \(k\).`],
          [R`Zeta PMF and when it is legal`, R`\(p_k = \frac{1}{z_\alpha k^\alpha}\), \(z_\alpha = \sum_{j\ge1} j^{-\alpha}\). Legal for α > 1.`],
          [R`Zeta: when do mean and variance exist?`, R`Mean: α > 2. \(E[X^2]\) and variance: α > 3.`],
          [R`Beta PDF`, R`\(\frac{\Gamma(\alpha+\beta)}{\Gamma(\alpha)\Gamma(\beta)}x^{\alpha-1}(1-x)^{\beta-1}\), \(0 &lt; x &lt; 1\).`],
          [R`Beta mean and variance`, R`\(\frac{\alpha}{\alpha+\beta}\); \(\frac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}\).`],
          [R`Beta function`, R`\(B(\alpha,\beta) = \int_0^1 s^{\alpha-1}(1-s)^{\beta-1}ds = \frac{\Gamma(\alpha)\Gamma(\beta)}{\Gamma(\alpha+\beta)}\).`],
          [R`Pareto CCDF, CDF, PDF`, R`\(P(X&gt;x) = (x_m/x)^\alpha\), \(F = 1 - (x_m/x)^\alpha\), \(f = \alpha x_m^\alpha/x^{\alpha+1}\), all for \(x \ge x_m\).`],
          [R`Pareto mean and variance`, R`\(E = \frac{\alpha x_m}{\alpha - 1}\) (α > 1); \(\mathrm{Var} = \frac{\alpha x_m^2}{(\alpha-1)^2(\alpha-2)}\) (α > 2).`],
          [R`Gamma CDF in general`, R`\(F_X(x) = \Gamma_{\lambda x}(\alpha)/\Gamma(\alpha)\), \(\Gamma_x(z) = \int_0^x s^{z-1}e^{-s}ds\) (incomplete gamma).`]
        ]
      }
    }
  });
})();
