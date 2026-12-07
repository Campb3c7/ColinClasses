/* PRP Lecture 2: Scalar random variables (Lecture2_RandomVariables.pptx).
   T1: random variable, CDF and its properties, PMF and PDF, three types of RV.
   T2: PDF properties, mean, variance, moments, conditional CDF/PDF.
   T3: point masses P(X = a) = F(a) − F(a⁻), endpoints of intervals, delta/step form of discrete PDF/CDF, when E(X) exists.
   Slide fix: slide 11 calls "number of heads in 3 tosses" a Bernoulli RV; it is binomial (n = 3, p = 1/2).
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function stepF(xs, ps) { return function (x) { var s = 0; for (var i = 0; i < xs.length; i += 1) if (x >= xs[i]) s += ps[i]; return s; }; }
  var binCdf = stepF([0, 1, 2, 3], [1 / 8, 3 / 8, 3 / 8, 1 / 8]);

  Course.lecture("prp", {
    id: "l2", n: 2, title: "Scalar random variables",
    blurb: "Random variables, the CDF and its seven properties, PMF and PDF, discrete/continuous/mixed, mean, variance, moments, conditional CDFs.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "rv", title: "What a random variable is", goal: "State the definition: a deterministic function from S to the real line.",
            pages: [
              { title: "A function from outcomes to numbers", fig: { type: "flow", steps: ["outcome ζ ∈ S", "X(·)", "real number X(ζ) = x"] },
                html: h.def("Random variable", R`A random variable \(X\) is a <b>function</b> that assigns a <b>real number</b> \(X(\zeta)\) to each outcome \(\zeta\) of a random experiment: \[X : S \to \mathbb{R}.\]`) +
                  R`<p>A random variable is a <b>deterministic</b> function, not a random one. The randomness is all in which \(\zeta\) the experiment produces; once \(\zeta\) is known, \(X(\zeta)\) is fixed. The set of values it can take is its range \(S_X\).</p><p>Example: toss a coin 3 times, set H = 1, T = 0 and read as a binary number: \(X(HHH) = 7\), \(X(TTT) = 0\), \(X(HTH) = 5\).</p>` +
                  h.trap(R`"A random variable is a random function" is <b>false</b>. It is a deterministic function of a random outcome.`) }
            ],
            remember: [R`Random variable: a function \(X : S \to \mathbb{R}\) assigning a real number \(X(\zeta)\) to each outcome \(\zeta\). ✍️`, R`It's deterministic; the randomness is in \(\zeta\).`],
            check: [
              TF(R`A random variable is a deterministic function.`, true, R`It maps each outcome to a fixed real number.`),
              Q(R`A random variable maps…`, R`outcomes of \(S\) to real numbers`, [R`real numbers to probabilities`, R`events to probabilities`, R`outcomes to events`], R`\(X : S \to \mathbb{R}\). Mapping events to probabilities is what \(P\) does.`),
              Q(R`3 tosses, H = 1, T = 0, read as binary. \(X(THH) = ?\)`, "3", ["6", "2", "5"], R`011 in binary = 3.`)
            ] },

          { id: "cdf", title: "The CDF and its properties", goal: "Define F_X and list its properties exactly.",
            pages: [
              { title: "How probability accumulates", fig: { type: "plot", x: [-1, 4], y: [0, 1.1], fns: [{ f: binCdf, n: 600 }], xticks: [0, 1, 2, 3], yticks: [[0.125, "1/8"], [0.5, "1/2"], [0.875, "7/8"], [1, "1"]], xl: "x", yl: "F_X(x)", caption: "X = number of heads in 3 fair tosses. Jumps of 1/8, 3/8, 3/8, 1/8 at 0, 1, 2, 3." },
                html: h.def("Cumulative distribution function", R`\[F_X(x) = P(X \le x) = P(\{\zeta : X(\zeta) \le x\}), \qquad -\infty &lt; x &lt; \infty.\]`) +
                  R`<p>It answers "how much probability lies at or to the left of \(x\)". Note the \(\le\): the point \(x\) itself is included.</p>` },
              { title: "Properties of the CDF", fig: { type: "tiles", items: [["0 ≤ F ≤ 1", "bounded", ""], ["→ 1", "as x → ∞", ""], ["→ 0", "as x → −∞", ""], ["↗", "nondecreasing", ""], ["F(a⁺)", "right-continuous", ""]] },
                html: h.thm("Properties of \\(F_X\\)", R`<ol><li>\(0 \le F_X(x) \le 1\)</li><li>\(\lim_{x \to \infty} F_X(x) = 1\)</li><li>\(\lim_{x \to -\infty} F_X(x) = 0\)</li><li>Nondecreasing: \(a &lt; b \Rightarrow F_X(a) \le F_X(b)\)</li><li>Right-continuous: \(F_X(a) = \lim_{h \to 0} F_X(a + h) = F_X(a^+)\), \(h &gt; 0\)</li><li>\(P(a &lt; X \le b) = F_X(b) - F_X(a)\), \(a \le b\)</li><li>\(P(X = a) = F_X(a) - F_X(a^-)\)</li></ol>`) +
                  h.why(R`(4) and (6): for \(a &lt; b\), \(\{X \le b\} = \{X \le a\} \cup \{a &lt; X \le b\}\), disjoint, so \(F_X(b) = F_X(a) + P(a &lt; X \le b)\), and the last term is \(\ge 0\). (5): right-continuity comes from the \(\le\) in the definition: the event \(\{X \le a + h\}\) shrinks down to \(\{X \le a\}\) as \(h \downarrow 0\).`),
                steps: [R`<b>Problem.</b> For the 3-toss head count, find \(P(1 &lt; X \le 3)\) and \(P(X = 2)\).`, R`\(P(1 &lt; X \le 3) = F_X(3) - F_X(1) = 1 - 1/2 = 1/2\).`, R`\(P(X = 2) = F_X(2) - F_X(2^-) = 7/8 - 1/2 = 3/8\) (the jump at 2).`] }
            ],
            remember: [R`\(F_X(x) = P(X \le x)\). ✍️`, R`Properties: \(0 \le F \le 1\); \(F(\infty) = 1\), \(F(-\infty) = 0\); nondecreasing; right-continuous. ✍️`, R`\(P(a &lt; X \le b) = F(b) - F(a)\); \(P(X = a) = F(a) - F(a^-)\) = jump at \(a\).`],
            check: [
              Q(R`\(F_X(x)\) is defined as…`, R`\(P(X \le x)\)`, [R`\(P(X &lt; x)\)`, R`\(P(X = x)\)`, R`\(P(X &gt; x)\)`], R`With \(\le\), which is why the CDF is right-continuous.`),
              TF(R`A CDF is always right-continuous.`, true, R`\(F_X(a) = F_X(a^+)\).`),
              TF(R`A CDF is always left-continuous.`, false, R`At a point mass it jumps; the left limit is smaller.`),
              Q(R`\(P(a &lt; X \le b) = ?\)`, R`\(F_X(b) - F_X(a)\)`, [R`\(F_X(b) + F_X(a)\)`, R`\(F_X(a) - F_X(b)\)`, R`\(F_X(b) - F_X(a^-)\)`], R`Property 6.`),
              Q(R`Which can NOT be a CDF?`, R`\(F(x) = 1 - e^{-x}\) for all real \(x\)`, [R`\(F(x) = 0\) for \(x &lt; 0\), \(1 - e^{-x}\) for \(x \ge 0\)`, R`\(F(x) = \tfrac12 + \tfrac1\pi \arctan x\)`, R`a staircase rising from 0 to 1`], R`For \(x &lt; 0\), \(1 - e^{-x} &lt; 0\), and it goes to \(-\infty\) as \(x \to -\infty\).`),
              TF(R`If \(a &lt; b\) then \(F_X(a) \le F_X(b)\).`, true, R`Nondecreasing.`)
            ] },

          { id: "pmfpdf", title: "PMF, PDF and the three types of RV", goal: "Define PMF and PDF; tell discrete, continuous and mixed apart from the CDF.",
            pages: [
              { title: "Three types, read off the CDF", fig: { type: "multi", figs: [
                  { type: "plot", w: 520, h: 150, x: [-1, 4], y: [0, 1.1], fns: [{ f: binCdf, n: 600 }], xticks: [0, 1, 2, 3], yticks: [0, 1], yl: "discrete: staircase" },
                  { type: "plot", w: 520, h: 150, x: [-3, 3], y: [0, 1.1], fns: [{ f: function (x) { return 1 / (1 + Math.exp(-2 * x)); } }], xticks: [0], yticks: [0, 1], yl: "continuous: no jumps" },
                  { type: "plot", w: 520, h: 150, x: [-1, 3], y: [0, 1.1], fns: [{ f: function (x) { return x < 0 ? 0 : x < 2 ? 0.3 + 0.2 * x : 1; }, n: 600 }], xticks: [0, 2], yticks: [0, 1], yl: "mixed: ramps and jumps" }] },
                html: R`<ul><li><b>Discrete</b>: the CDF is a staircase (only jumps).</li><li><b>Continuous</b>: the CDF is continuous (no jumps), so \(P(X = a) = 0\) for every \(a\).</li><li><b>Mixed</b>: both continuous pieces and jumps.</li></ul>` },
              { title: "PMF and PDF", fig: { type: "vs", items: [["PMF (discrete)", R`\[p_X(x_k) = P(X = x_k),\ x_k \in S_X\]<p>Range \(S_X = \{x_1, x_2, \dots\}\). A probability.</p>`], ["PDF", R`\[f_X(x) = \frac{dF_X(x)}{dx}\]<p>for differentiable \(F_X\). A <b>density</b>, not a probability.</p>`]] },
                html: h.def("PMF", R`For a discrete random variable \(X\) with range \(S_X = \{x_1, x_2, \dots\}\): \(p_X(x_k) = P(X = x_k)\), \(x_k \in S_X\).`) +
                  h.def("PDF", R`\(f_X(x) = \dfrac{dF_X(x)}{dx}\) for differentiable \(F_X(x)\). Equivalently \(P(x &lt; X \le x + h) \to h f_X(x)\) as \(h \to 0\), i.e. \(P(x &lt; X \le x + dx) = f_X(x)\,dx\).`) +
                  h.trap(R`A PDF value can be <b>greater than 1</b> (e.g. uniform on \([0, 0.5]\) has \(f = 2\)). Only areas under it are probabilities.`) }
            ],
            remember: [R`PMF: \(p_X(x_k) = P(X = x_k)\). PDF: \(f_X(x) = dF_X/dx\). ✍️`, R`\(P(x &lt; X \le x + dx) = f_X(x)\,dx\).`, R`Discrete = staircase CDF; continuous = continuous CDF; mixed = both.`, R`A PDF can exceed 1; a PMF can't.`],
            check: [
              TF(R`A probability density function can take values greater than 1.`, true, R`Uniform on \([0, 1/2]\) has density 2.`),
              Q(R`A CDF with both jumps and continuously rising pieces belongs to a…`, "mixed random variable", ["discrete random variable", "continuous random variable", "it isn't a valid CDF"], R`Three types: discrete, continuous, mixed.`),
              Q(R`For small \(dx\), \(P(x &lt; X \le x + dx) \approx\)`, R`\(f_X(x)\,dx\)`, [R`\(f_X(x)\)`, R`\(F_X(x)\,dx\)`, R`\(F_X(x)\)`], R`Density × width.`),
              TF(R`For a continuous random variable, \(P(X = a) = 0\) for every \(a\).`, true, R`No jumps in the CDF, so \(F(a) - F(a^-) = 0\).`),
              Q(R`The PDF is defined as…`, R`\(f_X(x) = \dfrac{dF_X(x)}{dx}\)`, [R`\(f_X(x) = P(X = x)\)`, R`\(f_X(x) = \int_{-\infty}^x F_X(s)\,ds\)`, R`\(f_X(x) = 1 - F_X(x)\)`], R`Derivative of the CDF.`)
            ] }
        ],
        cards: [
          [R`Define a random variable`, R`A function \(X : S \to \mathbb{R}\) that assigns a real number \(X(\zeta)\) to each outcome \(\zeta\) of a random experiment. It is deterministic.`],
          [R`Define the CDF`, R`\(F_X(x) = P(X \le x) = P(\{\zeta : X(\zeta) \le x\})\), \(-\infty &lt; x &lt; \infty\).`],
          [R`List the CDF properties (1–5)`, R`\(0 \le F_X \le 1\); \(F_X(\infty) = 1\); \(F_X(-\infty) = 0\); nondecreasing (\(a &lt; b \Rightarrow F(a) \le F(b)\)); right-continuous (\(F(a) = F(a^+)\)).`],
          [R`\(P(a &lt; X \le b)\) from the CDF`, R`\(F_X(b) - F_X(a)\)`],
          [R`\(P(X = a)\) from the CDF`, R`\(F_X(a) - F_X(a^-)\): the jump at \(a\).`],
          [R`Define the PMF`, R`\(p_X(x_k) = P(X = x_k)\), \(x_k \in S_X = \{x_1, x_2, \dots\}\).`],
          [R`Define the PDF`, R`\(f_X(x) = dF_X(x)/dx\) (for differentiable \(F_X\)); \(P(x &lt; X \le x + dx) = f_X(x)dx\).`],
          [R`Three types of random variable`, R`Discrete (staircase CDF), continuous (continuous CDF), mixed (both).`],
          [R`Can a PDF exceed 1?`, R`Yes. Only its integrals are probabilities.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "pdfprops", title: "Properties of the PDF", goal: "The four properties, and how to normalize a function into a PDF.",
            pages: [
              { title: "Area = probability", fig: { type: "plot", x: [-0.2, 3], y: [0, 1.05], fns: [{ f: function (x) { return x < 0 ? 0 : Math.exp(-x); }, area: true }], vlines: [[0.5, "a"], [1.5, "b"]], xticks: [0, 1, 2, 3], yticks: [0, 1], xl: "x", yl: "f_X(x)" },
                html: h.thm("Properties of \\(f_X\\)", R`<ol><li>\(f_X(x) \ge 0\)</li><li>\(P(a \le X \le b) = \int_a^b f_X(x)\,dx\)</li><li>\(F_X(x) = \int_{-\infty}^{x} f_X(s)\,ds\)</li><li>\(\int_{-\infty}^{\infty} f_X(x)\,dx = 1\)</li></ol>`) +
                  R`<p><b>Any</b> function \(g(x)\) with \(g(x) \ge 0\ \forall x\) and \(\int_{-\infty}^\infty g(x)\,dx = c\) (finite, \(c &gt; 0\)) can form a valid PDF: \(f_X(x) = \frac{1}{c}g(x)\).</p>` +
                  h.why(R`(1) \(F\) is nondecreasing, so its derivative is \(\ge 0\). (3) is the fundamental theorem of calculus with \(F(-\infty) = 0\). (4) is (3) at \(x = \infty\) with \(F(\infty) = 1\).`),
                steps: [R`<b>Problem.</b> \(g(x) = x\) on \([0, 2]\), 0 elsewhere. Make it a PDF and find \(P(X \le 1)\).`, R`\(c = \int_0^2 x\,dx = 2\), so \(f_X(x) = x/2\) on \([0, 2]\).`, R`\(P(X \le 1) = \int_0^1 x/2\,dx = 1/4\).`] }
            ],
            remember: [R`\(f_X \ge 0\); \(\int f_X = 1\); \(F_X(x) = \int_{-\infty}^x f_X(s)ds\); \(P(a \le X \le b) = \int_a^b f_X\). ✍️`, R`Normalize: \(f = g/c\) with \(c = \int g\).`],
            check: [
              Q(R`\(f_X(x) = kx^2\) on \([0, 3]\), 0 elsewhere. \(k = ?\)`, R`\(1/9\)`, [R`\(1/3\)`, R`\(1/27\)`, R`\(3\)`], R`\(\int_0^3 x^2 dx = 9\).`),
              Q(R`\(F_X(x)\) from the PDF:`, R`\(\int_{-\infty}^{x} f_X(s)\,ds\)`, [R`\(\int_x^\infty f_X(s)\,ds\)`, R`\(f_X'(x)\)`, R`\(\int_{-\infty}^\infty s f_X(s)\,ds\)`], R`Integrate up to \(x\).`),
              TF(R`Any nonnegative function with finite positive total area can be scaled into a valid PDF.`, true, R`Divide by its area \(c\).`),
              TF(R`\(f_X(x) = \cos x\) on \([0, \pi]\) (0 elsewhere) is a valid PDF.`, false, R`It is negative on \((\pi/2, \pi]\) and integrates to 0.`)
            ] },

          { id: "moments", title: "Mean, variance and moments", goal: "Define E(X), Var(X) and the four kinds of moments.",
            pages: [
              { title: "Mean and variance", fig: { type: "plot", x: [-4, 6], y: [0, 0.45], fns: [{ f: function (x) { return Math.exp(-(x - 1) * (x - 1) / 2) / Math.sqrt(2 * Math.PI); }, label: "σ = 1" }, { f: function (x) { return Math.exp(-(x - 1) * (x - 1) / 8) / Math.sqrt(8 * Math.PI); }, label: "σ = 2", lx: 4 }], vlines: [[1, "E(X)"]], xticks: [-4, 1, 6], yticks: [0], xl: "x" },
                html: h.def("Mean (expected value)", R`\[E(X) = \int_{-\infty}^{\infty} s\,f_X(s)\,ds \qquad\text{discrete: } E(X) = \sum_k x_k\,p_X(x_k).\]`) +
                  h.def("Variance", R`\[\sigma_X^2 = \mathrm{Var}(X) = E\big([X - E(X)]^2\big) = E(X^2) - (E(X))^2.\] Standard deviation \(\sigma_X = \sqrt{\mathrm{Var}(X)}\). Variance measures the dispersion of \(X\) about the mean.`) +
                  h.why(R`Expand: \(E[(X - \mu)^2] = E[X^2] - 2\mu E[X] + \mu^2 = E[X^2] - \mu^2\), using linearity of \(E\) and \(E[X] = \mu\).`),
                steps: [R`<b>Problem.</b> \(X\) = heads in 3 fair tosses (PMF 1/8, 3/8, 3/8, 1/8 at 0..3). Find \(E(X)\) and \(\mathrm{Var}(X)\).`, R`\(E(X) = 0 + 3/8 + 6/8 + 3/8 = 12/8 = 1.5\).`, R`\(E(X^2) = 0 + 3/8 + 12/8 + 9/8 = 24/8 = 3\).`, R`\(\mathrm{Var}(X) = 3 - 1.5^2 = 0.75\) (\(= np(1-p) = 3 \cdot \tfrac14\)).`] },
              { title: "Moments", fig: { type: "grid", colLabels: ["Name", "Definition"], rows: [["nth moment", R`\(E(X^n) = \int x^n f_X(x)\,dx\)`], ["nth central moment", R`\(E\big((X - E(X))^n\big)\)`], ["nth absolute moment", R`\(E(|X|^n)\)`], ["nth generalized moment about a", R`\(E\big((X - a)^n\big)\)`]] },
                html: R`<p>Mean = 1st moment. Variance = 2nd central moment. \(E(X^2)\) = 2nd moment (the "mean square").</p>` }
            ],
            remember: [R`\(E(X) = \int s f_X(s)ds\) (discrete: \(\sum x_k p_X(x_k)\)). ✍️`, R`\(\mathrm{Var}(X) = E[(X - E X)^2] = E(X^2) - (EX)^2\). ✍️`, R`nth moment \(E(X^n)\); central \(E[(X - EX)^n]\); absolute \(E|X|^n\); generalized about \(a\): \(E[(X - a)^n]\).`],
            check: [
              Q(R`\(E(X) = 2\), \(E(X^2) = 7\). \(\mathrm{Var}(X) = ?\)`, "3", ["5", "11", "7"], R`\(7 - 4\).`),
              Q(R`The variance is the…`, "2nd central moment", ["2nd moment", "2nd absolute moment", "1st central moment"], R`\(E[(X - EX)^2]\).`),
              TF(R`The 1st central moment of any random variable with a finite mean is 0.`, true, R`\(E[X - EX] = EX - EX = 0\).`),
              Q(R`\(X\) uniform on \(\{1, 2, 3\}\). \(E(X^2) = ?\)`, R`\(14/3\)`, ["4", "2", R`\(2/3\)`], R`\((1 + 4 + 9)/3\).`),
              TF(R`\(\mathrm{Var}(X) = E(X^2) + (E(X))^2\).`, false, R`Minus, not plus.`)
            ] },

          { id: "conditional", title: "Conditional CDF and PDF", goal: "Condition a CDF on an event, e.g. X > t.",
            pages: [
              { title: "Condition on an event A", fig: { type: "plot", x: [0, 7], y: [0, 1.08], fns: [{ f: stepF([1, 2, 3, 4, 5, 6], [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6]), n: 700, label: "F_X(x)", lx: 1.5 }, { f: stepF([2, 4, 6], [1 / 3, 1 / 3, 1 / 3]), n: 700, label: "F_X(x | X even)", lx: 2.6 }], xticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [0, 1], xl: "x", caption: "Fair die: conditioning on 'even' moves all the mass onto 2, 4, 6." },
                html: h.def("Conditional CDF and PDF", R`\[F_X(x \mid A) = \frac{P(\{X \le x\} \cap A)}{P(A)}, \quad A \subseteq S \qquad f_X(x \mid A) = \frac{d}{dx}F_X(x \mid A).\]`) +
                  R`<p>Die example: \(F_X(2 \mid X\ \text{even}) = \dfrac{P(X = 2)}{P(X\ \text{even})} = \dfrac{1/6}{1/2} = \dfrac13\).</p>`,
                steps: [R`<b>Slides' example 1.</b> Find \(F_X(x \mid X &gt; t)\).`, R`\(F_X(x \mid X &gt; t) = \dfrac{P(X \le x, X &gt; t)}{P(X &gt; t)}\).`, R`Numerator: 0 if \(x &lt; t\); otherwise \(P(t &lt; X \le x) = F_X(x) - F_X(t)\).`, R`So \(F_X(x \mid X &gt; t) = \begin{cases} 0 & x &lt; t \\ \dfrac{F_X(x) - F_X(t)}{1 - F_X(t)} & x \ge t \end{cases}\)`] }
            ],
            remember: [R`\(F_X(x \mid A) = P(\{X \le x\} \cap A)/P(A)\); \(f_X(x \mid A) = \frac{d}{dx}F_X(x \mid A)\). ✍️`, R`\(F_X(x \mid X &gt; t) = \dfrac{F_X(x) - F_X(t)}{1 - F_X(t)}\) for \(x \ge t\), 0 below.`],
            check: [
              Q(R`Fair die. \(F_X(4 \mid X\ \text{even}) = ?\)`, R`\(2/3\)`, [R`\(1/3\)`, R`\(4/6\)`, R`\(1/2\)`], R`Even values ≤ 4: {2, 4}, each 1/3 given even.`),
              Q(R`For \(x \ge t\), \(F_X(x \mid X &gt; t) = ?\)`, R`\(\dfrac{F_X(x) - F_X(t)}{1 - F_X(t)}\)`, [R`\(\dfrac{F_X(x)}{1 - F_X(t)}\)`, R`\(F_X(x) - F_X(t)\)`, R`\(\dfrac{F_X(x) - F_X(t)}{F_X(t)}\)`], R`Numerator \(P(t &lt; X \le x)\), denominator \(P(X &gt; t)\).`),
              TF(R`\(F_X(x \mid X &gt; t) = 0\) for every \(x &lt; t\).`, true, R`Given \(X &gt; t\), \(X \le x &lt; t\) is impossible.`)
            ] }
        ],
        cards: [
          [R`Properties of a PDF (4)`, R`\(f_X \ge 0\); \(P(a \le X \le b) = \int_a^b f_X\); \(F_X(x) = \int_{-\infty}^x f_X(s)ds\); \(\int_{-\infty}^\infty f_X = 1\).`],
          [R`Turn \(g(x) \ge 0\) with \(\int g = c\) into a PDF`, R`\(f_X(x) = g(x)/c\).`],
          [R`Define the mean \(E(X)\)`, R`\(E(X) = \int_{-\infty}^\infty s f_X(s)ds\); discrete: \(\sum_k x_k p_X(x_k)\).`],
          [R`Define the variance`, R`\(\mathrm{Var}(X) = E([X - E(X)]^2) = E(X^2) - (E(X))^2\); \(\sigma_X = \sqrt{\mathrm{Var}}\).`],
          [R`nth moment / central / absolute / generalized`, R`\(E(X^n)\); \(E((X - EX)^n)\); \(E(|X|^n)\); \(E((X - a)^n)\).`],
          [R`Define the conditional CDF given event \(A\)`, R`\(F_X(x \mid A) = \dfrac{P(\{X \le x\} \cap A)}{P(A)}\); \(f_X(x \mid A) = \frac{d}{dx}F_X(x \mid A)\).`],
          [R`\(F_X(x \mid X &gt; t)\)`, R`0 for \(x &lt; t\); \(\dfrac{F_X(x) - F_X(t)}{1 - F_X(t)}\) for \(x \ge t\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "points", title: "Point masses and interval endpoints", goal: "When do <, ≤ matter? When does E(X) exist?",
            pages: [
              { title: "P(X = a) and the endpoints", fig: { type: "plot", x: [-1, 3], y: [0, 1.1], fns: [{ f: function (x) { return x < 0 ? 0 : x < 2 ? 0.3 + 0.2 * x : 1; }, n: 600 }], vlines: [[0, "jump 0.3"], [2, "jump 0.3"]], xticks: [0, 1, 2], yticks: [0, 0.3, 0.7, 1], xl: "x" },
                html: R`<p>Property 7: \(P(X = a) = F_X(a) - F_X(a^-)\). The right side comes from \(P(X = a) = \lim_{h \to 0}[F_X(a) - F_X(a - h)]\) (that's \(P(a - h &lt; X \le a)\) shrinking to the point \(a\)).</p><p>If \(F_X\) is also <b>left</b>-continuous at \(a\), then \(P(X = a) = 0\).</p><p>If \(F_X\) is continuous at \(a\) and \(b\):</p>` +
                  h.F(R`P(a &lt; X &lt; b) = P(a \le X &lt; b) = P(a &lt; X \le b) = P(a \le X \le b)`) +
                  R`<p>If \(F_X\) is <b>not</b> continuous at \(a, b\), these equalities do <b>not</b> hold.</p>`,
                steps: [R`<b>Problem.</b> The mixed CDF in the figure: \(F = 0\) for \(x &lt; 0\), \(0.3 + 0.2x\) on \([0, 2)\), 1 for \(x \ge 2\). Find \(P(X = 0)\), \(P(X = 2)\), \(P(0 &lt; X &lt; 2)\).`, R`\(P(X = 0) = 0.3 - 0 = 0.3\).`, R`\(P(X = 2) = 1 - F(2^-) = 1 - 0.7 = 0.3\).`, R`\(P(0 &lt; X &lt; 2) = F(2^-) - F(0) = 0.7 - 0.3 = 0.4\). Check: \(0.3 + 0.4 + 0.3 = 1\) ✓.`] },
              { title: "Discrete PDFs with deltas; when E(X) exists", fig: { type: "plot", x: [-0.5, 3.5], y: [0, 0.45], fns: [{ f: function (k) { return [1, 3, 3, 1][k] / 8; }, stem: true, from: 0, to: 3 }], xticks: [0, 1, 2, 3], yticks: [[0.125, "1/8"], [0.375, "3/8"]], xl: "x", yl: "PDF: deltas with weights p_X(x_k)" },
                html: R`<p>A discrete RV still has a "PDF" if we allow the <b>delta function</b>, and its CDF is a sum of shifted <b>unit steps</b>:</p>` +
                  h.F(R`f_X(x) = \sum_k p_X(x_k)\,\delta(x - x_k) \qquad F_X(x) = \sum_k p_X(x_k)\,u(x - x_k) \qquad u(x) = \int_{-\infty}^{x}\delta(t)\,dt = \begin{cases}0 & x &lt; 0\\ 1 & x \ge 0\end{cases}`) +
                  R`<p><b>E(X) does not exist for all random variables.</b> It requires absolute convergence:</p>` + h.F(R`E(|X|) = \int_{-\infty}^{\infty} |s|\,f_X(s)\,ds &lt; \infty \qquad\text{or}\qquad \sum_k |x_k|\,p_X(x_k) &lt; \infty`) +
                  R`<p>Example (standard teaching): the Cauchy density \(f(x) = \frac{1}{\pi(1 + x^2)}\) has \(\int |x| f(x)\,dx = \infty\), so it has <b>no mean</b>.</p>` +
                  h.fix(R`Slide 11 calls "number of heads in 3 tosses of a fair coin" a <b>Bernoulli</b> random variable. A Bernoulli RV takes only the values 0 and 1 (one trial). The head count in 3 tosses is <b>binomial</b> with \(n = 3\), \(p = 1/2\).`) }
            ],
            remember: [R`\(P(X = a) = \lim_{h\to0}[F(a) - F(a - h)] = F(a) - F(a^-)\); 0 if \(F\) is continuous at \(a\).`, R`Endpoints don't matter when \(F\) is continuous there; they do at jumps.`, R`Discrete: \(f_X = \sum p_X(x_k)\delta(x - x_k)\), \(F_X = \sum p_X(x_k)u(x - x_k)\).`, R`\(E(X)\) exists only if \(E|X| &lt; \infty\) (Cauchy has no mean).`],
            check: [
              TF(R`\(P(a &lt; X &lt; b) = P(a \le X \le b)\) for every random variable.`, false, R`Only when \(F_X\) is continuous at \(a\) and \(b\).`),
              Q(R`\(E(X)\) exists when…`, R`\(E(|X|) &lt; \infty\)`, [R`\(f_X\) is continuous`, R`\(X\) is bounded below`, R`\(f_X\) is symmetric`], R`The integral must converge absolutely.`),
              Q(R`The CDF of a discrete RV written with unit steps is…`, R`\(\sum_k p_X(x_k)\,u(x - x_k)\)`, [R`\(\sum_k p_X(x_k)\,\delta(x - x_k)\)`, R`\(\sum_k x_k\,u(x - x_k)\)`, R`\(\prod_k u(x - x_k)\)`], R`Deltas are the PDF; steps are the CDF.`),
              TF(R`The number of heads in 3 fair coin tosses is a Bernoulli random variable.`, false, R`It's binomial (n = 3). Bernoulli = one trial, values 0/1. (The slide mislabels it.)`),
              TF(R`If \(F_X\) is continuous at \(a\), then \(P(X = a) = 0\).`, true, R`No jump at \(a\).`)
            ] }
        ],
        cards: [
          [R`\(P(X = a) = \lim_{h \to 0} ?\)`, R`\(\lim_{h\to0}[F_X(a) - F_X(a - h)] = F_X(a) - F_X(a^-)\)`],
          [R`When are \(P(a &lt; X &lt; b)\), \(P(a \le X \le b)\), etc. all equal?`, R`When \(F_X\) is continuous at \(a\) and \(b\). Not at jumps.`],
          [R`PDF of a discrete RV (with deltas)`, R`\(f_X(x) = \sum_k p_X(x_k)\delta(x - x_k)\)`],
          [R`CDF of a discrete RV (with unit steps)`, R`\(F_X(x) = \sum_k p_X(x_k)u(x - x_k)\), \(u(x) = \int_{-\infty}^x \delta(t)dt\).`],
          [R`Condition for \(E(X)\) to exist`, R`\(E|X| = \int |s| f_X(s)ds &lt; \infty\) (discrete: \(\sum |x_k| p_X(x_k) &lt; \infty\)).`]
        ]
      }
    }
  });
})();
