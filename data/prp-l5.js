/* PRP Lecture 5: Pairs of random variables (Lecture5_RVpairs.pptx).
   T1: vector RVs, joint CDF/PMF/PDF and marginals, independence, conditional PMF/PDF and total probability,
       conditional expectation, correlation/covariance/correlation coefficient.
   T2: proof that |ρ| ≤ 1, jointly Gaussian pair, Z = g(X, Y) (sum → convolution, ratio), linear transformations.
   T3: product-form events, Poisson arrivals during an exponential service (→ geometric), ratio of Gaussians (→ Cauchy).
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  Course.lecture("prp", {
    id: "l5", n: 5, title: "Pairs of random variables",
    blurb: "Joint and marginal CDF/PMF/PDF, independence, conditional densities and expectation, covariance and the correlation coefficient, jointly Gaussian pairs, sums (convolution), ratios, linear transformations.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "joint", title: "Joint and marginal distributions", goal: "Define the joint CDF/PMF/PDF and get marginals from them.",
            pages: [
              { title: "Vector random variables", fig: { type: "vs", items: [["\\(\\{0 \\le A, B \\le 1\\}\\)", "<p>a square region</p>"], ["\\(\\{A^2 + B^2 \\le 1\\}\\)", "<p>a disk region</p>"]] },
                html: h.def("Vector random variable", R`A vector random variable \(\mathbf X\) is a function that assigns a <b>vector of real numbers</b> to each outcome of a random experiment.`) +
                  R`<p>An event for an \(n\)-dimensional RV ↔ a <b>region</b> in \(n\)-dimensional real space. E.g. \(\mathbf X = (A, B)\): \(\{0 \le A, B \le 1\}\) is a square, \(\{A^2 + B^2 \le 1\}\) a disk.</p>` },
              { title: "Joint CDF, PMF, PDF", fig: { type: "grid", colLabels: ["", "Joint", "Marginal"], rows: [
                  ["PMF", R`\(p_{X,Y}(x,y) = P(X = x, Y = y)\)`, R`\(p_X(x) = \sum_k p_{X,Y}(x, y_k)\)`],
                  ["CDF", R`\(F_{X,Y}(x,y) = P(X \le x, Y \le y)\)`, R`\(F_X(x) = F_{X,Y}(x, \infty)\)`],
                  ["PDF", R`\(f_{X,Y}(x,y) = \dfrac{\partial^2 F_{X,Y}}{\partial x\,\partial y}\)`, R`\(f_X(x) = \int_{-\infty}^\infty f_{X,Y}(x,y)\,dy\)`]] },
                html: h.def("Joint CDF", R`\(F_{X,Y}(x, y) = P(X \le x, Y \le y)\). Properties: (1) \(F(x_1, y_1) \le F(x_2, y_2)\) if \(x_1 \le x_2\), \(y_1 \le y_2\); (2) \(F(-\infty, y) = F(x, -\infty) = 0\); (3) \(F(\infty, \infty) = 1\).`) +
                  h.def("Joint PDF", R`\[f_{X,Y}(x,y) = \frac{\partial^2 F_{X,Y}(x,y)}{\partial x\,\partial y}, \qquad F_{X,Y}(x,y) = \int_{-\infty}^{x}\int_{-\infty}^{y} f_{X,Y}(x', y')\,dy'\,dx',\] \[P(\mathbf X \in A) = \iint_A f_{X,Y}(x', y')\,dx'\,dy'.\] If \(f_{X,Y}\) exists, \(X, Y\) are <b>jointly continuous</b>.`) +
                  R`<p><b>Marginals</b>: "\(X = x\) and \(Y\) = anything". Sum or integrate the other variable out: \(p_X(x) = \sum_k p_{X,Y}(x, y_k)\), \(f_X(x) = \int f_{X,Y}(x,y)dy\), \(F_X(x) = F_{X,Y}(x, \infty) = P(X \le x, Y \le \infty)\).</p>`,
                steps: [R`<b>Problem.</b> \(f_{X,Y}(x,y) = 2\) on the triangle \(0 \le y \le x \le 1\). Find \(f_X(x)\) and \(f_Y(y)\).`, R`\(f_X(x) = \int_0^x 2\,dy = 2x\), \(0 \le x \le 1\).`, R`\(f_Y(y) = \int_y^1 2\,dx = 2(1 - y)\), \(0 \le y \le 1\).`, R`Not independent: \(f_X f_Y = 4x(1-y) \ne 2\). (The support isn't a rectangle, a quick tell.)`] }
            ],
            remember: [R`\(F_{X,Y}(x,y) = P(X \le x, Y \le y)\); \(f_{X,Y} = \partial^2F/\partial x\partial y\). ✍️`, R`Marginals: integrate/sum out the other variable; \(F_X(x) = F_{X,Y}(x, \infty)\). ✍️`, R`\(P(\mathbf X \in A) = \iint_A f_{X,Y}\).`],
            check: [
              Q(R`\(F_X(x)\) from the joint CDF is…`, R`\(F_{X,Y}(x, \infty)\)`, [R`\(F_{X,Y}(x, 0)\)`, R`\(F_{X,Y}(x, -\infty)\)`, R`\(\int F_{X,Y}(x,y)dy\)`], R`Let \(Y\) be anything.`),
              Q(R`\(f_{X,Y}(x,y) = x + y\) on the unit square. \(f_X(x) = ?\)`, R`\(x + \tfrac12\)`, [R`\(x\)`, R`\(2x\)`, R`\(x + 1\)`], R`\(\int_0^1 (x + y)dy = x + 1/2\).`),
              TF(R`\(F_{X,Y}(x, -\infty) = 0\).`, true, R`\(Y \le -\infty\) is impossible.`),
              TF(R`The marginals \(f_X\) and \(f_Y\) always determine the joint PDF \(f_{X,Y}\).`, false, R`Only if \(X\) and \(Y\) are independent.`),
              Q(R`The joint PDF is obtained from the joint CDF by…`, R`\(\partial^2 F/\partial x\,\partial y\)`, [R`\(\partial F/\partial x + \partial F/\partial y\)`, R`\(dF/dx \cdot dF/dy\)`, R`integrating over x and y`], R`Mixed second partial.`)
            ] },

          { id: "indep", title: "Independent random variables", goal: "The factorization test, and what it buys you.",
            pages: [
              { title: "Factorization", fig: { type: "vs", items: [["Discrete", R`\(p_{X,Y}(x,y) = p_X(x)p_Y(y)\ \ \forall x, y\)`], ["Continuous", R`\(f_{X,Y}(x,y) = f_X(x)f_Y(y)\)<br>\(F_{X,Y}(x,y) = F_X(x)F_Y(y)\)`]] },
                html: h.def("Independent random variables", R`\(X_1, \dots, X_n\) are independent iff \[P(X_1 \in A_1, \dots, X_n \in A_n) = P(X_1 \in A_1)P(X_2 \in A_2)\cdots P(X_n \in A_n)\] for all sets \(A_k\). For pairs: the joint PMF / PDF / CDF factors into the marginals for all \(x, y\).`) +
                  R`<p>If \(X, Y\) are independent then \(g(X)\) and \(h(Y)\) are also independent, for any functions \(g, h\). Two coin tosses are independent; two pressure gauges on the same boiler are not.</p>` }
            ],
            remember: [R`Independent ⇔ \(f_{X,Y}(x,y) = f_X(x)f_Y(y)\) for all \(x, y\) (or PMF/CDF factor). ✍️`, R`Independent ⇒ \(g(X)\), \(h(Y)\) independent.`],
            check: [
              TF(R`If \(X\) and \(Y\) are independent then \(X^2\) and \(e^Y\) are independent.`, true, R`Functions of independent RVs are independent.`),
              Q(R`\(f_{X,Y}(x,y) = 6e^{-2x}e^{-3y}\) for \(x, y \ge 0\). Are \(X, Y\) independent?`, R`Yes: it factors as \(2e^{-2x} \cdot 3e^{-3y}\) on a rectangle`, [R`No: the constant 6 couples them`, R`Only if their means are equal`, R`Can't tell without the CDF`], R`Product form on a product-shaped support.`),
              TF(R`Independence requires \(f_{X,Y}(x,y) = f_X(x)f_Y(y)\) only at \(x = y\).`, false, R`For all \(x, y\).`)
            ] },

          { id: "conditional", title: "Conditional PMF/PDF and total probability", goal: "f_Y(y|x) = f_{X,Y}/f_X, and averaging over the condition.",
            pages: [
              { title: "Conditioning on X = x", fig: { type: "flow", steps: ["joint \\(f_{X,Y}(x,y)\\)", "slice at \\(X = x\\)", "divide by \\(f_X(x)\\)", "\\(f_Y(y \\mid x)\\)"] },
                html: h.def("Conditional PMF and PDF", R`Discrete: \(p_Y(y_j \mid x_k) = P(Y = y_j \mid X = x_k) = \dfrac{p_{X,Y}(x_k, y_j)}{p_X(x_k)}\), \(p_X(x_k) &gt; 0\) (define it as 0 if \(p_X(x_k) = 0\)). <br>Continuous: \[f_Y(y \mid x) = \frac{f_{X,Y}(x, y)}{f_X(x)} \quad\Rightarrow\quad f_{X,Y}(x,y) = f_Y(y \mid x)\,f_X(x).\] If \(X, Y\) are independent: \(f_Y(y \mid x) = f_Y(y)\), \(F_Y(y \mid x) = F_Y(y)\).`) +
                  h.why(R`For continuous \(X\), \(P(X = x) = 0\), so condition on \(x &lt; X &lt; x + h\) and let \(h \to 0\): \[F_Y(y \mid x &lt; X &lt; x + h) = \frac{\int_{-\infty}^y\int_x^{x+h}f_{X,Y}\,dx'dy'}{\int_x^{x+h}f_X\,dx'} \approx \frac{h\int_{-\infty}^y f_{X,Y}(x,y')dy'}{h f_X(x)}.\] The \(h\)'s cancel; differentiate in \(y\) to get \(f_{X,Y}(x,y)/f_X(x)\).`) },
              { title: "Total probability for random variables", fig: { type: "vs", items: [["Discrete X", R`\[P(Y \in A) = \sum_k P(Y \in A \mid X = x_k)\,p_X(x_k)\]`], ["Continuous X", R`\[P(Y \in A) = \int_{-\infty}^\infty P(Y \in A \mid X = x)\,f_X(x)\,dx\]`]] },
                html: R`<p>This approach works when conditional probabilities are easier to calculate (\(Y\) may be continuous or discrete either way).</p>` }
            ],
            remember: [R`\(f_Y(y \mid x) = f_{X,Y}(x,y)/f_X(x)\); \(p_Y(y_j \mid x_k) = p_{X,Y}(x_k, y_j)/p_X(x_k)\). ✍️`, R`\(f_{X,Y} = f_Y(y \mid x)f_X(x)\).`, R`Total probability: \(P(Y \in A) = \int P(Y \in A \mid X = x)f_X(x)dx\).`],
            check: [
              Q(R`\(f_{X,Y}(x,y) = 2\) on \(0 \le y \le x \le 1\), \(f_X(x) = 2x\). \(f_Y(y \mid x) = ?\)`, R`\(1/x\) for \(0 \le y \le x\)`, [R`\(2\)`, R`\(2x\)`, R`\(1/(1-y)\)`], R`\(2/(2x)\): uniform on \([0, x]\).`),
              TF(R`If \(X\) and \(Y\) are independent then \(f_Y(y \mid x) = f_Y(y)\).`, true, R`The joint factors; \(f_X\) cancels.`),
              Q(R`\(P(Y \in A)\) by conditioning on continuous \(X\):`, R`\(\int P(Y \in A \mid X = x)f_X(x)\,dx\)`, [R`\(\int P(Y \in A \mid X = x)\,dx\)`, R`\(\sum_k P(Y \in A \mid X = x_k)\)`, R`\(P(Y \in A \mid X = E X)\)`], R`Weight each condition by how likely it is.`)
            ] },

          { id: "condexp", title: "Conditional expectation", goal: "E(Y|x) and the law of iterated expectation.",
            pages: [
              { title: "Average of the averages", fig: { type: "flow", steps: ["for each x: \\(E(Y \\mid x)\\)", "weight by \\(f_X(x)\\)", "add up: \\(E(Y)\\)"] },
                html: h.def("Conditional expectation", R`\[E(Y \mid x) = E(Y \mid X = x) = \int_{-\infty}^\infty y\,f_Y(y \mid x)\,dy \qquad (\text{discrete } Y: \ \textstyle\sum_j y_j\,p_Y(y_j \mid x)).\]`) +
                  h.thm("Iterated expectation", R`\[E(Y) = \int_{-\infty}^\infty E(Y \mid x)f_X(x)\,dx\ \ (\text{continuous } X), \qquad E(Y) = \sum_k E(Y \mid x_k)\,p_X(x_k)\ \ (\text{discrete } X).\] In general \(E(Y^k) = E_X\big(E_Y(Y^k \mid X)\big)\).`),
                steps: [R`<b>Problem.</b> \(X\) uniform on \([0, 1]\); given \(X = x\), \(Y\) is uniform on \([0, x]\). \(E(Y) = ?\)`, R`\(E(Y \mid x) = x/2\).`, R`\(E(Y) = \int_0^1 \frac{x}{2}\cdot 1\,dx = 1/4\).`] }
            ],
            remember: [R`\(E(Y \mid x) = \int y f_Y(y \mid x)dy\). ✍️`, R`\(E(Y) = E_X[E(Y \mid X)]\); more generally \(E(Y^k) = E_X[E(Y^k \mid X)]\). ✍️`],
            check: [
              Q(R`\(N\) = number of coin tosses, \(P(N = 1) = P(N = 2) = 1/2\); each toss gives 1 point w.p. 1/2. Expected points?`, R`\(3/4\)`, [R`\(1/2\)`, R`\(1\)`, R`\(3/2\)`], R`\(E(\text{pts} \mid N = n) = n/2\); average: \((1/2)(1/2) + (1/2)(1)\).`),
              TF(R`\(E(Y \mid x)\) is a function of \(x\).`, true, R`Different conditions give different averages.`),
              Q(R`\(E(Y) = ?\) (continuous \(X\))`, R`\(\int E(Y \mid x)f_X(x)\,dx\)`, [R`\(\int E(Y \mid x)\,dx\)`, R`\(E(Y \mid E X)\)`, R`\(\int y f_Y(y \mid x)\,dx\)`], R`Iterated expectation.`)
            ] },

          { id: "cov", title: "Correlation, covariance and ρ", goal: "Define them; uncorrelated vs orthogonal vs independent.",
            pages: [
              { title: "Three measures of linear relation", fig: { type: "grid", colLabels: ["Name", "Definition", "Zero means"], rows: [
                  ["Correlation", R`\(\mathrm{Corr}(X,Y) = E(XY) = \langle XY\rangle\)`, "orthogonal"],
                  ["Covariance", R`\(\mathrm{Cov}(X,Y) = E[(X - EX)(Y - EY)] = \langle XY\rangle - \langle X\rangle\langle Y\rangle\)`, "uncorrelated"],
                  ["Corr. coefficient", R`\(\rho_{X,Y} = \dfrac{\mathrm{Cov}(X,Y)}{\sigma_X\sigma_Y}\), \(-1 \le \rho \le 1\)`, "uncorrelated"]] },
                html: h.def("Correlation, covariance, correlation coefficient", R`\(\mathrm{Corr}(X,Y) = E(XY)\). \(\mathrm{Cov}(X,Y) = E[(X - E(X))(Y - E(Y))] = E(XY) - E(X)E(Y)\). \(\rho_{X,Y} = \dfrac{\mathrm{Cov}(X,Y)}{\sigma_X\sigma_Y}\).`) +
                  R`<ol><li>\(X, Y\) independent \(\Rightarrow \mathrm{Cov}(X,Y) = 0\).</li><li>If \(\mathrm{Cov}(X,Y) = 0\), \(X, Y\) are <b>uncorrelated</b>.</li><li>\(\langle X\rangle = 0\) or \(\langle Y\rangle = 0 \Rightarrow \mathrm{Cov} = \mathrm{Corr}\).</li><li>If \(\mathrm{Corr}(X,Y) = 0\), \(X, Y\) are <b>orthogonal</b>.</li></ol>` +
                  R`<p>For \(\rho\): \(Y = aX + b \Rightarrow \rho = 1\) if \(a &gt; 0\), \(-1\) if \(a &lt; 0\). Independent \(\Rightarrow \rho = 0\). \(\rho = 0 \not\Rightarrow\) independence in general, <b>but</b> \(\rho = 0 \Rightarrow\) independence if \(X, Y\) are <b>jointly Gaussian</b>.</p>` +
                  h.trap(R`Uncorrelated does NOT imply independent. Example (standard teaching): \(X\) uniform on \([-1, 1]\), \(Y = X^2\): \(\mathrm{Cov} = E(X^3) - E(X)E(X^2) = 0\), yet \(Y\) is a function of \(X\).`) }
            ],
            remember: [R`\(\mathrm{Corr} = E(XY)\); \(\mathrm{Cov} = E(XY) - E(X)E(Y)\); \(\rho = \mathrm{Cov}/(\sigma_X\sigma_Y)\), \(|\rho| \le 1\). ✍️`, R`Cov = 0: uncorrelated. Corr = 0: orthogonal.`, R`Independent ⇒ uncorrelated; NOT the reverse (except jointly Gaussian). ✍️`],
            check: [
              Q(R`\(E(X) = 1\), \(E(Y) = 2\), \(E(XY) = 5\). \(\mathrm{Cov}(X,Y) = ?\)`, "3", ["5", "7", "2"], R`\(5 - 1 \cdot 2\).`),
              TF(R`If \(\mathrm{Cov}(X,Y) = 0\) then \(X\) and \(Y\) are independent.`, false, R`Uncorrelated ≠ independent (unless jointly Gaussian).`),
              Q(R`\(Y = -2X + 5\). \(\rho_{X,Y} = ?\)`, "−1", ["−2", "1", "0"], R`Linear with negative slope.`),
              Q(R`\(E(XY) = 0\) means \(X, Y\) are…`, "orthogonal", ["uncorrelated", "independent", "jointly Gaussian"], R`Correlation = 0 is orthogonality.`),
              TF(R`If \(X\) and \(Y\) are jointly Gaussian and uncorrelated, they are independent.`, true, R`The joint PDF factors when ρ = 0.`),
              TF(R`If \(E(X) = 0\), then \(X, Y\) uncorrelated ⇔ orthogonal.`, true, R`Cov = Corr when one mean is 0.`)
            ] }
        ],
        cards: [
          [R`Define a vector random variable`, R`A function assigning a vector of real numbers to each outcome of a random experiment.`],
          [R`Joint CDF and its three properties`, R`\(F_{X,Y}(x,y) = P(X \le x, Y \le y)\). Nondecreasing in each; \(F(-\infty, y) = F(x, -\infty) = 0\); \(F(\infty, \infty) = 1\).`],
          [R`Joint PDF from joint CDF (and back)`, R`\(f = \partial^2F/\partial x\partial y\); \(F(x,y) = \int_{-\infty}^x\int_{-\infty}^y f\).`],
          [R`Marginal PDF and marginal CDF`, R`\(f_X(x) = \int f_{X,Y}(x,y)dy\); \(F_X(x) = F_{X,Y}(x, \infty)\).`],
          [R`Marginal PMF`, R`\(p_X(x) = \sum_k p_{X,Y}(x, y_k)\)`],
          [R`Define independence of \(X_1..X_n\)`, R`\(P(X_1 \in A_1, \dots, X_n \in A_n) = \prod_k P(X_k \in A_k)\) for all sets; for pairs \(f_{X,Y} = f_Xf_Y\).`],
          [R`Conditional PDF`, R`\(f_Y(y \mid x) = f_{X,Y}(x,y)/f_X(x)\)`],
          [R`Conditional PMF`, R`\(p_Y(y_j \mid x_k) = p_{X,Y}(x_k, y_j)/p_X(x_k)\), \(p_X(x_k) &gt; 0\)`],
          [R`Total probability (continuous X)`, R`\(P(Y \in A) = \int P(Y \in A \mid X = x)f_X(x)dx\)`],
          [R`Define \(E(Y \mid x)\)`, R`\(\int y f_Y(y \mid x)dy\)`],
          [R`Law of iterated expectation`, R`\(E(Y) = \int E(Y \mid x)f_X(x)dx\); generally \(E(Y^k) = E_X[E(Y^k \mid X)]\).`],
          [R`Define correlation and covariance`, R`\(\mathrm{Corr}(X,Y) = E(XY)\); \(\mathrm{Cov}(X,Y) = E[(X - EX)(Y - EY)] = E(XY) - E(X)E(Y)\).`],
          [R`Define the correlation coefficient`, R`\(\rho_{X,Y} = \mathrm{Cov}(X,Y)/(\sigma_X\sigma_Y)\), \(-1 \le \rho \le 1\).`],
          [R`Uncorrelated vs orthogonal`, R`Uncorrelated: Cov = 0. Orthogonal: Corr = E(XY) = 0.`],
          [R`Independent vs uncorrelated`, R`Independent ⇒ uncorrelated. Uncorrelated ⇏ independent, except for jointly Gaussian RVs.`],
          [R`\(\rho\) for \(Y = aX + b\)`, R`+1 if \(a &gt; 0\), −1 if \(a &lt; 0\).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "rhobound", title: "Why |ρ| ≤ 1", goal: "Follow the proof from E[(standardized X ± standardized Y)²] ≥ 0.",
            pages: [
              { title: "The proof", fig: { type: "flow", steps: ["a square has nonnegative mean", "expand", "each squared term averages to 1", "2 ± 2ρ ≥ 0"] },
                html: h.thm("Bound on ρ", R`\(|\rho_{XY}| \le 1\), i.e. \(|\mathrm{Cov}(X,Y)| \le \sigma_X\sigma_Y\).`) +
                  h.why(R`\[E\left[\left(\frac{X - \langle X\rangle}{\sigma_X} \pm \frac{Y - \langle Y\rangle}{\sigma_Y}\right)^2\right] \ge 0\] (the mean of a square can't be negative). Expanding: \(\frac{E[(X - \langle X\rangle)^2]}{\sigma_X^2} + \frac{E[(Y - \langle Y\rangle)^2]}{\sigma_Y^2} \pm 2\frac{E[(X - \langle X\rangle)(Y - \langle Y\rangle)]}{\sigma_X\sigma_Y} \ge 0\). The numerators equal the variances, so this is \(1 + 1 \pm 2\rho_{XY} \ge 0\): \(1 + \rho \ge 0 \Rightarrow \rho \ge -1\) and \(1 - \rho \ge 0 \Rightarrow \rho \le 1\).`) +
                  R`<p>Equality (\(\rho = \pm1\)) needs the square to be 0 with probability 1, i.e. the standardized \(Y\) is exactly \(\pm\) the standardized \(X\): \(Y\) is a linear function of \(X\).</p>` }
            ],
            remember: [R`Proof: \(E[(\tilde X \pm \tilde Y)^2] \ge 0\) with standardized \(\tilde X, \tilde Y\) gives \(2 \pm 2\rho \ge 0\).`, R`\(|\rho| = 1\) ⇔ \(Y\) is a linear function of \(X\).`],
            check: [
              Q(R`The proof of \(|\rho| \le 1\) starts from…`, R`\(E\big[(\tfrac{X - \langle X\rangle}{\sigma_X} \pm \tfrac{Y - \langle Y\rangle}{\sigma_Y})^2\big] \ge 0\)`, [R`Chebyshev's inequality`, R`\(\mathrm{Cov}(X,Y) = E(XY) - E(X)E(Y)\)`, R`independence of \(X\) and \(Y\)`], R`A nonnegative quantity has a nonnegative mean.`),
              TF(R`\(|\mathrm{Cov}(X,Y)| \le \sigma_X\sigma_Y\) for any \(X, Y\) with finite variances.`, true, R`Same statement as \(|\rho| \le 1\).`),
              Q(R`After expanding, the inequality becomes…`, R`\(2 \pm 2\rho \ge 0\)`, [R`\(1 \pm \rho^2 \ge 0\)`, R`\(\sigma_X^2 + \sigma_Y^2 \ge 0\)`, R`\(\rho^2 \le 2\)`], R`Each standardized square averages to 1.`)
            ] },

          { id: "gauss2", title: "Jointly Gaussian pairs", goal: "The joint PDF, its marginals and conditionals.",
            pages: [
              { title: "The bivariate Gaussian", fig: { type: "vs", items: [["ρ = 0", "<p>contour ellipses aligned with the axes (circles if σ₁ = σ₂)</p>"], ["ρ ≠ 0", R`<p>ellipses tilted by \(\theta = \frac12\tan^{-1}\frac{2\rho\sigma_1\sigma_2}{\sigma_1^2 - \sigma_2^2}\)</p>`]] },
                html: h.def("Jointly Gaussian", R`\[f_{X,Y}(x,y) = \frac{1}{2\pi\sigma_1\sigma_2\sqrt{1 - \rho^2}}\exp\left\{\frac{-1}{2(1 - \rho^2)}\left[\Big(\frac{x - m_1}{\sigma_1}\Big)^2 + \Big(\frac{y - m_2}{\sigma_2}\Big)^2 - 2\rho\Big(\frac{x - m_1}{\sigma_1}\Big)\Big(\frac{y - m_2}{\sigma_2}\Big)\right]\right\}\] \((m_1, m_2)\) = means, \((\sigma_1^2, \sigma_2^2)\) = variances, \(\rho\) = correlation coefficient.`) +
                  R`<p><b>Marginals</b>: \(f_X(x) = \frac{e^{-(x - m_1)^2/2\sigma_1^2}}{\sqrt{2\pi}\sigma_1}\), \(f_Y(y) = \frac{e^{-(y - m_2)^2/2\sigma_2^2}}{\sqrt{2\pi}\sigma_2}\): Gaussian. <b>Conditional</b>:</p>` +
                  h.F(R`f_X(x \mid y) = \frac{f_{X,Y}(x,y)}{f_Y(y)} = \frac{\exp\left\{\frac{-1}{2(1 - \rho^2)\sigma_1^2}\left[x - \rho\frac{\sigma_1}{\sigma_2}(y - m_2) - m_1\right]^2\right\}}{\sqrt{2\pi\sigma_1^2(1 - \rho^2)}}`) +
                  R`<p>So given \(Y = y\), \(X\) is Gaussian with mean \(m_1 + \rho\frac{\sigma_1}{\sigma_2}(y - m_2)\) and variance \(\sigma_1^2(1 - \rho^2)\).</p>` +
                  h.trap(R`Jointly Gaussian ⇒ each of \(X, Y\) is Gaussian. But \(X, Y\) each Gaussian ⇏ jointly Gaussian.`),
                steps: [R`<b>Slides' Example 5.19.</b> Find \(f_X(x)\) for zero means, unit variances.`, R`Take non-\(y\) terms out: \(f_X(x) = \frac{e^{-x^2/2(1-\rho^2)}}{2\pi\sqrt{1-\rho^2}}\int e^{-(y^2 - 2\rho xy)/2(1-\rho^2)}dy\).`, R`Complete the square: \(y^2 - 2\rho xy = (y - \rho x)^2 - \rho^2x^2\).`, R`\(f_X(x) = \frac{e^{-x^2/2}}{\sqrt{2\pi}}\int \frac{e^{-(y - \rho x)^2/2(1-\rho^2)}}{\sqrt{2\pi(1-\rho^2)}}dy = \frac{e^{-x^2/2}}{\sqrt{2\pi}}\), since the integrand is a Gaussian PDF (integrates to 1).`] }
            ],
            remember: [R`Bivariate Gaussian PDF: \(\frac{1}{2\pi\sigma_1\sigma_2\sqrt{1-\rho^2}}\exp\{\frac{-1}{2(1-\rho^2)}[\tilde x^2 + \tilde y^2 - 2\rho\tilde x\tilde y]\}\), \(\tilde x = (x - m_1)/\sigma_1\). ✍️`, R`Marginals Gaussian; \(X \mid Y = y\) Gaussian with mean \(m_1 + \rho\frac{\sigma_1}{\sigma_2}(y - m_2)\), variance \(\sigma_1^2(1 - \rho^2)\).`, R`Marginals Gaussian ⇏ jointly Gaussian.`],
            check: [
              Q(R`Jointly Gaussian, \(m_1 = m_2 = 0\), \(\sigma_1 = \sigma_2 = 1\), \(\rho = 0.5\). \(E(X \mid Y = 2) = ?\)`, "1", ["0", "2", "0.5"], R`\(\rho\frac{\sigma_1}{\sigma_2}y = 0.5 \cdot 2\).`),
              Q(R`Same pair: \(\mathrm{Var}(X \mid Y = 2) = ?\)`, "0.75", ["1", "0.5", "0.25"], R`\(\sigma_1^2(1 - \rho^2) = 1 - 0.25\).`),
              TF(R`If \(X\) and \(Y\) are each Gaussian, then \((X, Y)\) is jointly Gaussian.`, false, R`Marginals don't determine the joint.`),
              TF(R`For a jointly Gaussian pair, setting ρ = 0 makes the joint PDF factor into \(f_X(x)f_Y(y)\).`, true, R`The cross term vanishes.`)
            ] },

          { id: "funcs2", title: "Functions of two RVs: sums and ratios", goal: "f_{X+Y} is a convolution (if independent); f_{X/Y} = ∫|y| f(yz, y) dy.",
            pages: [
              { title: "General method", fig: { type: "flow", steps: ["region \\(R_z = \\{(x,y): g(x,y) \\le z\\}\\)", "\\(F_Z(z) = \\iint_{R_z} f_{X,Y}\\)", "\\(f_Z = dF_Z/dz\\)"] },
                html: R`<p>For \(Z = g(X, Y)\): \(F_Z(z) = P(Z \le z) = \iint_{(x,y) \in R_z} f_{X,Y}(x', y')\,dx'dy'\) and \(f_Z(z) = \frac{d}{dz}F_Z(z)\). Also \(f_Z(z) = \int f_Z(z \mid y')f_Y(y')dy' = \int f_Z(z \mid x')f_X(x')dx'\).</p>` },
              { title: "Z = X + Y", fig: { type: "plot", x: [-0.5, 2.5], y: [0, 1.15], fns: [{ f: function (z) { return z < 0 ? 0 : z < 1 ? z : z < 2 ? 2 - z : 0; }, n: 600, label: "f_Z: two uniforms → triangle", lx: 1.05 }], xticks: [0, 1, 2], yticks: [0, 1], xl: "z" },
                html: h.thm("Sum of two RVs", R`\[f_Z(z) = \int_{-\infty}^\infty f_{X,Y}(z - y, y)\,dy = \int_{-\infty}^\infty f_{X,Y}(x, z - x)\,dx.\] If \(X, Y\) are <b>independent</b>: \[f_{X+Y}(z) = \int_{-\infty}^\infty f_X(z - y)f_Y(y)\,dy = \int f_X(x)f_Y(z - x)\,dx,\] the <b>convolution</b> of \(f_X\) and \(f_Y\). If both are 0 for negative arguments: \(f_Z(z) = \int_0^z f_X(z - y)f_Y(y)dy\) for \(z \ge 0\), 0 for \(z &lt; 0\).`) +
                  h.why(R`\(f_Z(z)\,dz = P(z \le Z \le z + dz)\) = the mass on the thin diagonal strip between \(x + y = z\) and \(x + y = z + dz\). Slice it by \(y\): each slice is a parallelogram at \((z - y, y)\) with area \(dy\,dz\). So \(f_Z(z)dz = \int f_{X,Y}(z - y, y)\,dy\,dz\); the \(dz\) cancels.`),
                steps: [R`<b>Problem.</b> \(X, Y\) independent exponential(λ). Find \(f_{X+Y}\).`, R`\(f_Z(z) = \int_0^z \lambda e^{-\lambda(z - y)}\lambda e^{-\lambda y}dy = \lambda^2e^{-\lambda z}\int_0^z dy\).`, R`\(= \lambda^2 z e^{-\lambda z}\), \(z \ge 0\): a 2-Erlang (gamma with α = 2), as expected for the time to the 2nd Poisson event.`] },
              { title: "Z = X / Y", fig: { type: "tiles", items: [["given Y = y", "X = yZ", "scale by 1/a with a = 1/y"], ["area element", "|y| dz dy", ""]] },
                html: h.thm("Ratio of two RVs", R`\[f_Z(z) = \int_{-\infty}^{\infty}|y|\,f_{X,Y}(yz, y)\,dy.\]`) +
                  h.why(R`Alternative solution: for a constant \(a\), \(Z = aX\) has \(f_Z(z) = f_X(z/a)/|a|\). Given \(Y = y\), \(Z = X/y\) is that case with \(a = 1/y\): \(f_Z(z \mid y) = |y|f_X(yz \mid y)\). (Use \(f_X(\cdot \mid y)\), not \(f_X\), because each \(y\) gives a different distribution.) Average over \(y\): \(\int |y| f_X(yz \mid y)f_Y(y)dy = \int |y| f_{X,Y}(yz, y)dy\).`),
                steps: [R`<b>Problem (slides).</b> \(X, Y\) independent exponential, mean 1. \(f_{X/Y}(z)\)?`, R`\(f_Z(z) = \int_0^\infty y\,e^{-yz}e^{-y}dy = \int_0^\infty y e^{-y(1+z)}dy\).`, R`\(= \dfrac{1}{(1 + z)^2}\), \(z &gt; 0\).`] }
            ],
            remember: [R`\(f_{X+Y}(z) = \int f_{X,Y}(z - y, y)dy\); independent ⇒ convolution \(\int f_X(z - y)f_Y(y)dy\). ✍️`, R`\(f_{X/Y}(z) = \int |y| f_{X,Y}(yz, y)dy\).`, R`Two exponential(λ) summed: \(\lambda^2 z e^{-\lambda z}\) (2-Erlang).`],
            check: [
              TF(R`If \(X\) and \(Y\) are independent, the PDF of \(X + Y\) is the convolution of \(f_X\) and \(f_Y\).`, true, R`\(\int f_X(z - y)f_Y(y)dy\).`),
              Q(R`\(X, Y\) independent uniform on \([0, 1]\). \(f_{X+Y}(1.5) = ?\)`, "0.5", ["1.5", "1", "0.25"], R`Triangle on [0, 2]: \(2 - 1.5\).`),
              Q(R`PDF of \(Z = X/Y\):`, R`\(\int |y|\,f_{X,Y}(yz, y)\,dy\)`, [R`\(\int f_{X,Y}(yz, y)\,dy\)`, R`\(\int \frac{1}{|y|}f_{X,Y}(z/y, y)\,dy\)`, R`\(f_X(z)/f_Y(z)\)`], R`Area element \(|y|\,dz\,dy\).`),
              TF(R`For a general (dependent) pair, \(f_{X+Y}(z) = \int f_X(z - y)f_Y(y)dy\).`, false, R`That needs independence; in general use \(\int f_{X,Y}(z - y, y)dy\).`),
              Q(R`\(X, Y\) independent exponential(2). \(f_{X+Y}(z)\) for \(z \ge 0\):`, R`\(4ze^{-2z}\)`, [R`\(2e^{-2z}\)`, R`\(4e^{-4z}\)`, R`\(2ze^{-2z}\)`], R`\(\lambda^2ze^{-\lambda z}\).`)
            ] },

          { id: "lintrans", title: "Linear transformations", goal: "f_{V,W}(v,w) = f_{X,Y}(x,y)/|det A|.",
            pages: [
              { title: "Rectangles become parallelograms", fig: { type: "flow", steps: ["rectangle dx·dy at (x, y)", "→ A →", "parallelogram of area |ae − bc| dx dy at (v, w)"] },
                html: R`<p>Let \(V = aX + bY\), \(W = cX + eY\), i.e. \(\begin{bmatrix}V\\W\end{bmatrix} = A\begin{bmatrix}X\\Y\end{bmatrix}\) with \(A = \begin{bmatrix}a & b\\ c & e\end{bmatrix}\). If \(A\) is invertible, \(\begin{bmatrix}X\\Y\end{bmatrix} = A^{-1}\begin{bmatrix}V\\W\end{bmatrix}\).</p>` +
                  h.thm("Linear transformation of a random vector", R`\[f_{V,W}(v,w) = \frac{f_{X,Y}(x,y)}{|ae - bc|} = \frac{f_{X,Y}(x,y)}{|\det A|},\] where \((x, y)\) is the root for the given \((v, w)\). In \(n\) dimensions, \(\mathbf Z = A\mathbf X\) with invertible \(n \times n\) \(A\): \[f_{\mathbf Z}(\mathbf z) = \frac{f_{\mathbf X}(A^{-1}\mathbf z)}{|\det A|}.\]`) +
                  h.why(R`Probability is conserved: Prob(infinitesimal rectangle) = Prob(equivalent region), so \(f_{X,Y}(x,y)\,dx\,dy = f_{V,W}(v,w)\,dP\), where \(dP\) = area of the parallelogram \(= |ae - bc|\,dx\,dy\). Divide. (The slides write \(|A|\) for \(|\det A|\).)`) }
            ],
            remember: [R`\(f_{\mathbf Z}(\mathbf z) = f_{\mathbf X}(A^{-1}\mathbf z)/|\det A|\) for \(\mathbf Z = A\mathbf X\), \(A\) invertible. ✍️`, R`Reason: area scales by \(|\det A|\), and probability is conserved.`],
            check: [
              Q(R`\(V = 2X\), \(W = X + 3Y\). Then \(f_{V,W}(v,w) = f_{X,Y}(x,y)/?\)`, "6", ["5", "2", "3"], R`\(\det\begin{bmatrix}2&0\\1&3\end{bmatrix} = 6\).`),
              TF(R`The linear-transformation formula needs \(A\) to be invertible.`, true, R`So each \((v, w)\) has exactly one root \((x, y)\).`),
              Q(R`Why divide by \(|\det A|\)?`, R`The image of an infinitesimal rectangle has area \(|\det A|\,dx\,dy\)`, [R`To make the means match`, R`Because \(A\) is orthogonal`, R`To normalize the variance`], R`Same probability spread over a bigger/smaller area.`)
            ] }
        ],
        cards: [
          [R`Prove \(|\rho| \le 1\) (idea)`, R`\(E[(\frac{X - \langle X\rangle}{\sigma_X} \pm \frac{Y - \langle Y\rangle}{\sigma_Y})^2] \ge 0\) expands to \(2 \pm 2\rho \ge 0\).`],
          [R`Jointly Gaussian PDF`, R`\(\frac{1}{2\pi\sigma_1\sigma_2\sqrt{1-\rho^2}}\exp\{\frac{-1}{2(1-\rho^2)}[(\frac{x-m_1}{\sigma_1})^2 + (\frac{y-m_2}{\sigma_2})^2 - 2\rho\frac{x-m_1}{\sigma_1}\frac{y-m_2}{\sigma_2}]\}\)`],
          [R`Jointly Gaussian: conditional mean and variance of \(X\) given \(Y = y\)`, R`Mean \(m_1 + \rho\frac{\sigma_1}{\sigma_2}(y - m_2)\); variance \(\sigma_1^2(1 - \rho^2)\).`],
          [R`Gaussian marginals vs jointly Gaussian`, R`Jointly Gaussian ⇒ Gaussian marginals. Gaussian marginals ⇏ jointly Gaussian.`],
          [R`CDF of \(Z = g(X, Y)\)`, R`\(F_Z(z) = \iint_{R_z} f_{X,Y}\), \(R_z = \{(x,y): g(x,y) \le z\}\); \(f_Z = dF_Z/dz\).`],
          [R`PDF of \(Z = X + Y\) (general)`, R`\(f_Z(z) = \int f_{X,Y}(z - y, y)dy\)`],
          [R`PDF of \(X + Y\), independent`, R`Convolution: \(\int f_X(z - y)f_Y(y)dy\).`],
          [R`PDF of \(Z = X/Y\)`, R`\(\int |y| f_{X,Y}(yz, y)dy\)`],
          [R`Linear transformation of a random vector`, R`\(\mathbf Z = A\mathbf X\), \(A\) invertible: \(f_{\mathbf Z}(\mathbf z) = f_{\mathbf X}(A^{-1}\mathbf z)/|\det A|\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "product", title: "Product-form events", goal: "Rectangles, and approximating any event by them.",
            pages: [
              { title: "Product form", fig: { type: "html", html: R`<svg class="fg-plot" viewBox="0 0 320 170"><rect x="40" y="20" width="260" height="130" fill="none" class="fg-ax"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var x = 70 + i * 17, hh = 60 * Math.sqrt(1 - Math.pow((x + 8.5 - 170) / 110, 2)); return '<rect x="' + x + '" y="' + (85 - hh) + '" width="17" height="' + (2 * hh) + '" fill="rgba(127,168,255,.35)" stroke="#7fa8ff"/>'; }).join("") + R`<ellipse cx="170" cy="85" rx="110" ry="60" fill="none" stroke="#ffa76b" stroke-width="2"/></svg>`, caption: "Approximating a 2-D event (ellipse) as a union of disjoint product forms (thin rectangles)." },
                html: h.def("Product form", R`For \(\mathbf X = (X_1, \dots, X_n)\), an event of the form \(W = \{X_1 \in W_1\} \cap \{X_2 \in W_2\} \cap \cdots \cap \{X_n \in W_n\}\). \(P(W) = P(X_1 \in W_1, \dots, X_n \in W_n)\) = P(region of \(W\) in \(n\)-dimensional \(S\)).`) +
                  R`<p>E.g. \(\{3 \le X_1 \le 5\} \cap \{6 \le X_2 \le 8\}\) is a rectangle. Almost all events can be approximated as <b>unions of disjoint product forms</b>: Event \(\approx \bigcup_k R_k\), \(R_j \cap R_k = \varnothing\) (\(j \ne k\)), so \(P(\text{Event}) \approx \sum_k P(R_k)\).</p>` }
            ],
            remember: [R`Product form: \(\bigcap_k \{X_k \in W_k\}\) (a "rectangle").`, R`Any event ≈ union of disjoint product forms ⇒ \(P \approx \sum P(R_k)\).`],
            check: [
              TF(R`The event \(\{X^2 + Y^2 \le 1\}\) is a product-form event.`, false, R`A disk isn't a Cartesian product; it can only be approximated by unions of rectangles.`),
              Q(R`\(\{3 \le X_1 \le 5\} \cap \{6 \le X_2 \le 8\}\) is shaped like a…`, "rectangle", ["disk", "triangle", "line"], R`Product of two intervals.`),
              TF(R`If \(X_1, X_2\) are independent, the probability of a product-form event is the product of the individual probabilities.`, true, R`That's the definition of independence.`)
            ] },

          { id: "examples", title: "Two worked examples from the slides", goal: "Poisson arrivals during an exponential service; ratio of correlated Gaussians.",
            pages: [
              { title: "Customers arriving during a service time (Ex 5.33)", fig: { type: "flow", steps: ["condition on service time T = t", "N | t ~ Poisson(βt)", "average over T ~ exponential(α)", "N is geometric with p = α/(α+β)"] },
                html: R`<p>Arrivals in time \(T\) are Poisson with parameter \(\beta T\); a service time is exponential with parameter \(\alpha\); arrivals are independent of service times. Find the PMF of \(N\), the number of customers arriving during one service.</p>`,
                steps: [R`Total probability over \(T\): \(P(N = k) = \int_0^\infty P(N = k \mid T = t)f_T(t)\,dt = \int_0^\infty \frac{(\beta t)^k}{k!}e^{-\beta t}\,\alpha e^{-\alpha t}dt = \frac{\alpha\beta^k}{k!}\int_0^\infty t^ke^{-(\alpha+\beta)t}dt\).`, R`Substitute \(r = (\alpha + \beta)t\), \(dt = dr/(\alpha + \beta)\): \(P(N = k) = \frac{\alpha\beta^k}{k!(\alpha+\beta)^{k+1}}\int_0^\infty r^ke^{-r}dr\).`, R`\(\int_0^\infty r^ke^{-r}dr = \Gamma(k+1) = k!\), so \(P(N = k) = \frac{\alpha\beta^k}{(\alpha+\beta)^{k+1}} = \Big(\frac{\alpha}{\alpha+\beta}\Big)\Big(\frac{\beta}{\alpha+\beta}\Big)^k\).`, R`Geometric (type II, \(k = 0, 1, \dots\)) with \(p = \frac{\alpha}{\alpha + \beta}\).`] },
              { title: "Ratio of zero-mean, unit-variance jointly Gaussian X, Y", fig: { type: "plot", x: [-4, 5], y: [0, 0.75], fns: [{ f: function (z) { var r = 0.5, s = Math.sqrt(1 - r * r); return (s / Math.PI) / ((z - r) * (z - r) + s * s); }, label: "ρ = 0.5", lx: 1.6 }, { f: function (z) { return (1 / Math.PI) / (z * z + 1); }, dash: true, label: "ρ = 0", lx: -2.8 }], xticks: [-4, 0, 0.5, 5], yticks: [0], xl: "z" },
                html: R`<p>Using \(f_Z(z) = \int |y| f_{X,Y}(yz, y)dy\) and the symmetry \(f_{X,Y}(-x, -y) = f_{X,Y}(x, y)\):</p>` +
                  h.F(R`f_Z(z) = \frac{2}{2\pi\sqrt{1-\rho^2}}\int_0^\infty y\exp\left[-y^2\frac{z^2 - 2\rho z + 1}{2(1-\rho^2)}\right]dy = \frac{\sqrt{1-\rho^2}}{\pi}\cdot\frac{1}{(z - \rho)^2 + (1 - \rho^2)}`) +
                  R`<p>which is <b>Cauchy</b> with width \(\alpha = \sqrt{1 - \rho^2}\), centered at \(\rho\). \(F_Z(z) = \frac12 + \frac1\pi\tan^{-1}\frac{z - \rho}{\sqrt{1 - \rho^2}}\). (A Cauchy has no mean: see Lecture 2.)</p>` }
            ],
            remember: [R`Poisson(βT) arrivals during exponential(α) service ⇒ \(N\) geometric with \(p = \alpha/(\alpha+\beta)\).`, R`\(X/Y\) for zero-mean unit-variance jointly Gaussian ⇒ Cauchy centered at ρ, width \(\sqrt{1-\rho^2}\).`, R`Trick: \(\int_0^\infty r^ke^{-r}dr = \Gamma(k+1) = k!\).`],
            check: [
              Q(R`Ex 5.33: arrival rate β = 2, service rate α = 3. \(P(N = 0) = ?\)`, R`\(3/5\)`, [R`\(2/5\)`, R`\(e^{-2}\)`, R`\(1/3\)`], R`\(p = \alpha/(\alpha+\beta)\).`),
              Q(R`The ratio of two independent zero-mean, unit-variance Gaussians is…`, "Cauchy", ["Gaussian", "exponential", "uniform"], R`ρ = 0: \(\frac{1}{\pi(1 + z^2)}\).`),
              TF(R`In Ex 5.33 the key step is conditioning on the service time and using total probability.`, true, R`Given \(T = t\), \(N\) is Poisson(βt).`)
            ] }
        ],
        cards: [
          [R`Define a product-form event`, R`\(W = \{X_1 \in W_1\} \cap \dots \cap \{X_n \in W_n\}\).`],
          [R`Ex 5.33 result`, R`Poisson(βT) arrivals during an exponential(α) service: \(P(N = k) = \frac{\alpha}{\alpha+\beta}\big(\frac{\beta}{\alpha+\beta}\big)^k\), geometric.`],
          [R`Ratio of zero-mean unit-variance jointly Gaussians`, R`Cauchy: \(f_Z(z) = \frac{\sqrt{1-\rho^2}}{\pi}\frac{1}{(z-\rho)^2 + 1 - \rho^2}\).`],
          [R`Ratio of two independent exponential(1)`, R`\(f_Z(z) = 1/(1 + z)^2\), \(z &gt; 0\).`]
        ]
      }
    }
  });
})();
