/* PRP Lecture 7: Multiple random variables (Lecture7_MultiRV.pptx).
   T1: joint CDF/PMF/PDF of n RVs, marginals, conditionals and the chain rule, independence; expectations of
       functions (sum, product), covariance matrix; the n-variate Gaussian PDF and its three key properties.
   T2: general transformations (Jacobian theorem), joint characteristic functions (marginals, independence,
       sums, joint moments), linear transformation of a Gaussian vector.
   T3: KLT / PCA (diagonalizing K), principal components for dimensionality reduction, generating correlated
       Gaussian RVs (A = QΛ^½).
   Slide fixes: "E(ΠX_k) = ΠE(X_k) iff independent" (only "if"); f_Y(y) = f_X(A⁻¹y)/|A| needs |det A|;
   PCA reconstruction error is the SUM of the excluded eigenvalues, not of their squares.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  var ELLIPSE = R`<svg class="fg-plot" viewBox="0 0 320 220"><g stroke="#8f98a9" stroke-width="1.4"><line x1="30" y1="190" x2="300" y2="190"/><line x1="30" y1="190" x2="30" y2="15"/></g>` +
    [[95, 45], [70, 32], [45, 20]].map(function (r) { return '<ellipse cx="170" cy="105" rx="' + r[0] + '" ry="' + r[1] + '" transform="rotate(-40 170 105)" fill="none" stroke="#7fa8ff" stroke-width="2"/>'; }).join("") +
    R`<g stroke-width="3"><line x1="170" y1="105" x2="240" y2="46" stroke="#ffa76b"/><line x1="170" y1="105" x2="200" y2="141" stroke="#4cd6a0"/></g>` +
    R`<text x="246" y="44" class="fg-note">y₁ (largest λ)</text><text x="205" y="158" class="fg-note">y₂</text><text x="292" y="207" class="fg-note">x₁</text><text x="10" y="22" class="fg-note">x₂</text></svg>`;

  Course.lecture("prp", {
    id: "l7", n: 7, title: "Multiple random variables",
    blurb: "n jointly distributed RVs: joint, marginal and conditional distributions, independence, the covariance matrix, the n-variate Gaussian, Jacobian transformations, joint characteristic functions, PCA/KLT and generating correlated Gaussians.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "njoint", title: "Joint, marginal and conditional for n RVs", goal: "Everything from the pair case, with n variables.",
            pages: [
              { title: "Joint CDF, PMF, PDF", fig: { type: "grid", colLabels: ["", "Definition"], rows: [
                  ["CDF", R`\(F_{X_1..X_n}(x_1..x_n) = P(X_1 \le x_1, \dots, X_n \le x_n)\)`],
                  ["PMF", R`\(P_{X_1..X_n}(x_1..x_n) = P(X_1 = x_1, \dots, X_n = x_n)\)`],
                  ["PDF", R`\(f_{X_1..X_n} = \dfrac{\partial^n}{\partial x_1\cdots\partial x_n}F_{X_1..X_n}\)`]] },
                html: h.def("Joint CDF of n random variables", R`\[F_{X_1,\dots,X_n}(x_1, \dots, x_n) = P(X_1 \le x_1, \dots, X_n \le x_n).\] Discrete: \(P_{X_1,\dots,X_n}(x_1, \dots, x_n) = P(X_1 = x_1, \dots, X_n = x_n)\). Continuous: \(f_{X_1,\dots,X_n} = \dfrac{\partial^n}{\partial x_1\cdots\partial x_n}F_{X_1,\dots,X_n}\).`) +
                  R`<p><b>Marginal CDFs</b>: put \(\infty\) in every slot you don't want. \(F_{X_k}(x_k) = F(\infty, \dots, \infty, x_k, \infty, \dots, \infty)\); \(F_{X_j, X_k}(x_j, x_k) = F(\infty, \dots, x_j, \dots, x_k, \dots, \infty)\).</p>` },
              { title: "Marginal PMFs and PDFs", fig: { type: "flow", steps: ["joint of all n", "sum / integrate out the unwanted ones", "marginal of the rest"] },
                html: R`<p>Sum (or integrate) over every variable you want to remove:</p>\[P_{X_j}(x_j) = \sum_{x_1}\cdots\sum_{x_{j-1}}\sum_{x_{j+1}}\cdots\sum_{x_n}P_{X_1..X_n}(x_1, \dots, x_n),\]\[f_{X_j}(x_j) = \int_{-\infty}^{\infty}\!\!\cdots\!\int_{-\infty}^{\infty} f_{X_1..X_n}(x_1, \dots, x_n)\,dx_1\cdots dx_{j-1}\,dx_{j+1}\cdots dx_n.\]<p>Dropping just one: \(f_{X_1..X_{n-1}}(x_1..x_{n-1}) = \int f_{X_1..X_n}(x_1..x_n)\,dx_n\). Marginals of any other order are found the same way.</p>` },
              { title: "Conditionals and the chain rule", fig: { type: "flow", steps: ["\\(f(x_1)\\)", "× \\(f(x_2 \\mid x_1)\\)", "× \\(f(x_3 \\mid x_1, x_2)\\)", "⋯", "× \\(f(x_n \\mid x_1..x_{n-1})\\)"] },
                html: h.def("Conditional PDF (PMF the same)", R`\[f_{X_n}(x_n \mid x_1, \dots, x_{n-1}) = \frac{f_{X_1..X_n}(x_1, \dots, x_n)}{f_{X_1..X_{n-1}}(x_1, \dots, x_{n-1})}, \quad \text{if } f_{X_1..X_{n-1}}(x_1, \dots, x_{n-1}) &gt; 0.\]`) +
                  h.thm("Chain rule", R`Applying the definition repeatedly: \[f_{X_1..X_n}(x_1..x_n) = f_{X_n}(x_n \mid x_1..x_{n-1})\,f_{X_{n-1}}(x_{n-1} \mid x_1..x_{n-2})\cdots f_{X_2}(x_2 \mid x_1)\,f_{X_1}(x_1).\] It works in any order of the variables.`) +
                  R`<p>Higher-order conditionals also exist, e.g. \(P_{X_j, X_k}(x_j, x_k \mid \text{all } x_i \text{ except } x_j, x_k)\).</p>` },
              { title: "Independence", fig: { type: "html", html: R`<div class="formula">\[F_{X_1..X_n}(x_1..x_n) = \prod_{k} F_{X_k}(x_k)\quad \forall x_k\]</div>` },
                html: h.def("Independence of n RVs", R`\(X_1, \dots, X_n\) are independent iff \[F_{X_1,\dots,X_n}(x_1, \dots, x_n) = \prod_{k=1}^n F_{X_k}(x_k) \quad \text{for all } x_1, \dots, x_n\] (equivalently the joint PMF or PDF is the product of the marginals).`) +
                  R`<p>Example: \(n\) samples of a white noise signal have joint PDF \[f(x_1, \dots, x_n) = \frac{e^{-(x_1^2 + \dots + x_n^2)/2}}{(2\pi)^{n/2}} = \prod_k \frac{e^{-x_k^2/2}}{\sqrt{2\pi}},\] so they are independent standard Gaussian RVs.</p>` }
            ],
            remember: [R`\(F_{X_1..X_n}(x_1..x_n) = P(X_1 \le x_1, \dots, X_n \le x_n)\); \(f = \partial^nF/\partial x_1\cdots\partial x_n\). ✍️`, R`Marginal: put ∞ in the CDF slots you drop, or sum/integrate them out of the PMF/PDF.`, R`\(f(x_n \mid x_1..x_{n-1}) = f(x_1..x_n)/f(x_1..x_{n-1})\). ✍️`, R`Chain rule: \(f(x_1..x_n) = f(x_n \mid x_1..x_{n-1})\cdots f(x_2 \mid x_1)f(x_1)\). ✍️`, R`Independent ⇔ joint CDF (or PMF/PDF) = product of marginals for all \(x\). ✍️`],
            check: [
              Q(R`\(F_{X_2}(x_2)\) from \(F_{X_1,X_2,X_3}\) is…`, R`\(F_{X_1,X_2,X_3}(\infty, x_2, \infty)\)`, [R`\(F_{X_1,X_2,X_3}(0, x_2, 0)\)`, R`\(F_{X_1,X_2,X_3}(-\infty, x_2, -\infty)\)`, R`\(\int F_{X_1,X_2,X_3}\,dx_1\,dx_3\)`], R`Let the other variables be anything.`),
              Q(R`\(f_{X_1,X_2}(x_1,x_2)\) from \(f_{X_1,X_2,X_3}\):`, R`\(\int_{-\infty}^{\infty} f_{X_1,X_2,X_3}(x_1,x_2,x_3)\,dx_3\)`, [R`\(f_{X_1,X_2,X_3}(x_1, x_2, \infty)\)`, R`\(\partial f_{X_1,X_2,X_3}/\partial x_3\)`, R`\(f_{X_1}(x_1)f_{X_2}(x_2)\)`], R`Integrate out the variable you drop. Putting ∞ in a slot works for the CDF, not the PDF.`),
              TF(R`\(f_{X_1,X_2,X_3} = f_{X_3}(x_3 \mid x_1, x_2)\,f_{X_2}(x_2 \mid x_1)\,f_{X_1}(x_1)\) holds for any \(X_1, X_2, X_3\) (where the conditionals are defined).`, true, R`The chain rule needs no independence.`),
              TF(R`The chain rule only works in the order \(X_1, X_2, \dots, X_n\).`, false, R`Any order of the variables works.`),
              TF(R`\(n\) RVs whose joint PDF is \((2\pi)^{-n/2}e^{-(x_1^2 + \cdots + x_n^2)/2}\) are independent.`, true, R`It factors into \(n\) standard Gaussian PDFs.`),
              Q(R`\(X_1, \dots, X_n\) are independent iff…`, R`\(F_{X_1..X_n}(x_1..x_n) = \prod_k F_{X_k}(x_k)\) for all \(x_k\)`, [R`every pair \(X_j, X_k\) is uncorrelated`, R`\(E(\prod_k X_k) = \prod_k E(X_k)\)`, R`the joint CDF factors at \(x_1 = \cdots = x_n\)`], R`The joint distribution must factor everywhere.`)
            ] },

          { id: "nexpect", title: "Expectations and the covariance matrix", goal: "E of sums and products; define K.",
            pages: [
              { title: "Statistics of functions of RVs", fig: { type: "vs", items: [["Always", R`\[E\Big(\sum_k X_k\Big) = \sum_k E(X_k)\]`], ["If independent", R`\[E\Big(\prod_k X_k\Big) = \prod_k E(X_k)\]`]] },
                html: R`<p>For \(Z = g(X, Y)\): \[E(Z) = \int_{-\infty}^{\infty}\!\!\int_{-\infty}^{\infty} g(x, y)f_{X,Y}(x, y)\,dx\,dy \quad\text{or}\quad \sum_i\sum_j g(x_i, y_j)\,p_{X,Y}(x_i, y_j).\]</p>` +
                  R`<p>Special cases: (1) the mean of a sum is the sum of the means, always. (2) The mean of a product is the product of the means if the \(X_k\) are independent. In general \(E(\prod_k X_k) \ne \prod_k E(X_k)\).</p>` +
                  h.fix(R`The slide says "iff \(X_k\) are independent". It is only <b>if</b>: independence is enough but not needed. For two RVs, \(E(XY) = E(X)E(Y)\) just means uncorrelated, and uncorrelated RVs need not be independent (e.g. \(X\) uniform on \([-1, 1]\), \(Y = X^2\)).`) },
              { title: "The covariance matrix", fig: { type: "html", html: R`<div class="formula">\[K = \begin{bmatrix} \mathrm{var}(X_1) & \mathrm{cov}(X_1,X_2) & \cdots & \mathrm{cov}(X_1,X_n) \\ \mathrm{cov}(X_2,X_1) & \mathrm{var}(X_2) & \cdots & \mathrm{cov}(X_2,X_n) \\ \vdots & & \ddots & \vdots \\ \mathrm{cov}(X_n,X_1) & \cdots & & \mathrm{var}(X_n)\end{bmatrix}\]</div>` },
                html: h.def("Covariance matrix", R`For \(\mathbf X = [X_1, \dots, X_n]^T\) with mean vector \(\mathbf m = [m_1, \dots, m_n]^T\), \(K_{ik} = \mathrm{cov}(X_i, X_k) = E[(X_i - m_i)(X_k - m_k)]\), i.e. \(K = E[(\mathbf X - \mathbf m)(\mathbf X - \mathbf m)^T]\). The diagonal holds the variances.`) +
                  R`<p>Since \(\mathrm{cov}(X_i, X_k) = \mathrm{cov}(X_k, X_i)\), <b>\(K\) is symmetric</b>. Uncorrelated \(X_k\) ⇔ \(K\) is diagonal.</p>` +
                  h.aside(R`Standard teaching, used in Lecture 9: \(\mathrm{Var}\big(\sum_k X_k\big) = \sum_j\sum_k \mathrm{cov}(X_j, X_k)\) = the sum of all entries of \(K\); for uncorrelated \(X_k\) this is \(\sum_k \mathrm{Var}(X_k)\).`) }
            ],
            remember: [R`\(E(\sum X_k) = \sum E(X_k)\) always. ✍️`, R`\(E(\prod X_k) = \prod E(X_k)\) if independent (sufficient, not necessary). ✍️`, R`\(K_{ik} = \mathrm{cov}(X_i, X_k)\); \(K = E[(\mathbf X - \mathbf m)(\mathbf X - \mathbf m)^T]\), symmetric, variances on the diagonal. ✍️`],
            check: [
              TF(R`\(E(X_1 + X_2 + X_3) = E(X_1) + E(X_2) + E(X_3)\) even if the \(X_k\) are dependent.`, true, R`Linearity of expectation needs no independence.`),
              TF(R`If \(E(XY) = E(X)E(Y)\) then \(X\) and \(Y\) must be independent.`, false, R`It only means uncorrelated. (The slide's "iff" is a slip.)`),
              Q(R`Entry \((2, 3)\) of the covariance matrix is…`, R`\(\mathrm{cov}(X_2, X_3)\)`, [R`\(E(X_2X_3)\)`, R`\(\mathrm{var}(X_2)\mathrm{var}(X_3)\)`, R`\(\rho_{2,3}\)`], R`\(K_{ik} = \mathrm{cov}(X_i, X_k)\).`),
              Q(R`Why is \(K\) symmetric?`, R`\(\mathrm{cov}(X_i, X_k) = \mathrm{cov}(X_k, X_i)\)`, [R`all variances are positive`, R`the \(X_k\) are independent`, R`\(K\) is diagonal`], R`Covariance is symmetric in its two arguments.`),
              TF(R`If \(X_1, \dots, X_n\) are pairwise uncorrelated, \(K\) is diagonal.`, true, R`All off-diagonal covariances are 0.`)
            ] },

          { id: "ngauss", title: "The n-variate Gaussian", goal: "Write the PDF; know the three key properties.",
            pages: [
              { title: "The PDF", fig: { type: "tiles", items: [["\\(\\mathbf m\\)", "mean vector", "n numbers"], ["\\(K\\)", "covariance matrix", "symmetric"], ["\\(|K|\\)", "its determinant", "in the normalizer"]] },
                html: h.def("n-variate Gaussian", R`\(\mathbf X = [X_1, \dots, X_n]^T\) is jointly Gaussian with mean \(\mathbf m\) and covariance matrix \(K\) if \[f_{\mathbf X}(\mathbf x) = \frac{\exp\!\left[-\tfrac12(\mathbf x - \mathbf m)^T K^{-1}(\mathbf x - \mathbf m)\right]}{(2\pi)^{n/2}\,|K|^{1/2}}.\]`) +
                  R`<p>Check with \(n = 1\): \(K = \sigma^2\), \(|K|^{1/2} = \sigma\), exponent \(-(x - m)^2/(2\sigma^2)\): the usual Gaussian.</p>` +
                  R`<p>Since \(K\) is symmetric (and all variances are non-zero): its eigenvalues are real, it has \(n\) linearly independent (orthonormal) eigenvectors, and there is an orthogonal matrix \(A\) with \(AKA^T = \Lambda\) diagonal.</p>` },
              { title: "Three important characteristics", fig: { type: "flow", steps: ["means, variances, covariances", "Y = AX is Gaussian", "some A makes the Yᵢ independent"] },
                html: h.thm("Properties of jointly Gaussian RVs", R`<ol><li>The PDF of \(n\) jointly Gaussian RVs is <b>completely described by the means, variances and covariances</b>: \(2n + \frac{n(n-1)}{2}\) parameters (\(n\) means, \(n\) variances, \(n(n-1)/2\) covariances).</li><li><b>Linear transformations</b> of jointly Gaussian RVs give jointly Gaussian RVs: \(\mathbf X\) Gaussian ⇒ \(\mathbf Y = A\mathbf X\) Gaussian.</li><li>Any vector of \(n\) jointly Gaussian RVs can be <b>linearly</b> transformed to a vector of \(n\) <b>independent</b> Gaussian RVs: find \(A\) and diagonal \(\Lambda\) with \(AKA^T = \Lambda\). The components of \(\mathbf Y = A\mathbf X\) are the <b>principal components</b> of \(\mathbf X\).</li></ol>`) +
                  h.key(R`For jointly Gaussian RVs, uncorrelated ⇔ independent: with \(K\) diagonal, the exponent splits into a sum and the PDF into a product.`) }
            ],
            remember: [R`\(f_{\mathbf X}(\mathbf x) = \dfrac{\exp[-\frac12(\mathbf x - \mathbf m)^TK^{-1}(\mathbf x - \mathbf m)]}{(2\pi)^{n/2}|K|^{1/2}}\). ✍️`, R`Fully described by \(2n + n(n-1)/2\) parameters (means, variances, covariances).`, R`Linear transform of Gaussian is Gaussian. ✍️`, R`Can always be linearly transformed into \(n\) independent Gaussians (principal components).`, R`Jointly Gaussian: uncorrelated ⇔ independent. ✍️`],
            check: [
              Q(R`How many parameters fully describe 3 jointly Gaussian RVs?`, "9", ["6", "12", "3"], R`\(2n + n(n-1)/2 = 6 + 3\).`),
              Q(R`The normalizing constant of the n-variate Gaussian PDF is…`, R`\(1/\big((2\pi)^{n/2}|K|^{1/2}\big)\)`, [R`\(1/\big((2\pi)^{n}|K|\big)\)`, R`\(1/\big(\sqrt{2\pi}\,|K|^{n/2}\big)\)`, R`\(1/\big((2\pi)^{n/2}|K|^{2}\big)\)`], R`Reduces to \(1/(\sqrt{2\pi}\sigma)\) for \(n = 1\).`),
              TF(R`If \(\mathbf X\) is jointly Gaussian and \(A\) is a matrix, \(A\mathbf X\) is jointly Gaussian.`, true, R`Property 2.`),
              TF(R`Jointly Gaussian RVs that are pairwise uncorrelated are independent.`, true, R`\(K\) diagonal ⇒ the PDF factors.`),
              Q(R`The exponent of the n-variate Gaussian is…`, R`\(-\tfrac12(\mathbf x - \mathbf m)^TK^{-1}(\mathbf x - \mathbf m)\)`, [R`\(-\tfrac12(\mathbf x - \mathbf m)^TK(\mathbf x - \mathbf m)\)`, R`\(-(\mathbf x - \mathbf m)^T(\mathbf x - \mathbf m)/(2|K|)\)`, R`\(-\tfrac12 K^{-1}(\mathbf x - \mathbf m)(\mathbf x - \mathbf m)^T\)`], R`The inverse of K, sandwiched: a scalar.`),
              TF(R`Any vector of jointly Gaussian RVs can be linearly transformed into a vector of independent Gaussian RVs.`, true, R`Diagonalize K: \(AKA^T = \Lambda\).`)
            ] }
        ],
        cards: [
          [R`Joint CDF of \(X_1..X_n\)`, R`\(F(x_1..x_n) = P(X_1 \le x_1, \dots, X_n \le x_n)\)`],
          [R`Joint PDF of \(X_1..X_n\) from the CDF`, R`\(f = \dfrac{\partial^n}{\partial x_1\cdots\partial x_n}F\)`],
          [R`Marginal CDF \(F_{X_k}\) from the joint CDF`, R`\(F(\infty, \dots, \infty, x_k, \infty, \dots, \infty)\)`],
          [R`Marginal PDF \(f_{X_j}\) from the joint PDF`, R`Integrate the joint PDF over every variable except \(x_j\).`],
          [R`Conditional PDF \(f_{X_n}(x_n \mid x_1..x_{n-1})\)`, R`\(\dfrac{f_{X_1..X_n}(x_1..x_n)}{f_{X_1..X_{n-1}}(x_1..x_{n-1})}\), if the denominator \(&gt; 0\).`],
          [R`Chain rule for n RVs`, R`\(f(x_1..x_n) = f(x_n \mid x_1..x_{n-1})f(x_{n-1} \mid x_1..x_{n-2})\cdots f(x_2 \mid x_1)f(x_1)\), any order.`],
          [R`Independence of \(X_1..X_n\)`, R`\(F_{X_1..X_n}(x_1..x_n) = \prod_k F_{X_k}(x_k)\) for all \(x_k\).`],
          [R`\(E(\sum_k X_k)\)`, R`\(\sum_k E(X_k)\), always.`],
          [R`\(E(\prod_k X_k)\)`, R`\(= \prod_k E(X_k)\) if the \(X_k\) are independent; not in general.`],
          [R`\(E(g(X,Y))\)`, R`\(\iint g(x,y)f_{X,Y}(x,y)\,dx\,dy\) (or the double sum with the PMF).`],
          [R`Covariance matrix \(K\)`, R`\(K_{ik} = \mathrm{cov}(X_i, X_k)\); \(K = E[(\mathbf X - \mathbf m)(\mathbf X - \mathbf m)^T]\); symmetric, variances on the diagonal.`],
          [R`n-variate Gaussian PDF`, R`\(\dfrac{\exp[-\frac12(\mathbf x - \mathbf m)^TK^{-1}(\mathbf x - \mathbf m)]}{(2\pi)^{n/2}|K|^{1/2}}\)`],
          [R`Number of parameters of n jointly Gaussian RVs`, R`\(2n + n(n-1)/2\): means, variances, covariances.`],
          [R`Three properties of jointly Gaussian RVs`, R`(1) described fully by means, variances, covariances; (2) linear transforms stay Gaussian; (3) can be linearly transformed to n independent Gaussians.`],
          [R`Jointly Gaussian and uncorrelated ⇒ ?`, R`Independent.`],
          [R`Consequences of \(K\) being symmetric`, R`Real eigenvalues, n orthonormal eigenvectors, an orthogonal \(A\) with \(AKA^T = \Lambda\) diagonal.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "jacobian", title: "Transformations: the Jacobian theorem", goal: "Find the joint PDF of V = g₁(X,Y), W = g₂(X,Y).",
            pages: [
              { title: "One function of n RVs", fig: { type: "flow", steps: ["region \\(R_z = \\{\\mathbf x: g(\\mathbf x) \\le z\\}\\)", "\\(F_Z(z) = \\int_{R_z} f_{\\mathbf X}\\,d\\mathbf x\\)", "\\(f_Z = dF_Z/dz\\)"] },
                html: R`<p>For \(Z = g(X_1, \dots, X_n)\), define \(R_z = \{(x_1, \dots, x_n) : g(x_1, \dots, x_n) \le z\}\). Then \[F_Z(z) = P(\mathbf X \in R_z) = \int\!\!\cdots\!\!\int_{R_z} f_{X_1..X_n}(x_1', \dots, x_n')\,dx_1'\cdots dx_n', \qquad f_Z(z) = \frac{d}{dz}F_Z(z).\] Or condition: \(f_Z(z) = \int f_Z(z \mid \mathbf x)f_{\mathbf X}(\mathbf x)\,d\mathbf x\).</p><p>For a vector \(\mathbf Z = \mathbf g(\mathbf X)\): \(F_{Z_1..Z_n}(z_1..z_n) = P(g_1(\mathbf X) \le z_1, \dots, g_n(\mathbf X) \le z_n)\), the integral of \(f_{\mathbf X}\) over \(\{\mathbf x : g_k(\mathbf x) \le z_k\ \forall k\}\).</p>` },
              { title: "The theorem", fig: { type: "html", html: R`<div class="formula">\[f_{V,W}(v,w) = \sum_k \frac{f_{X,Y}(x_k, y_k)}{|J(x_k, y_k)|}, \qquad J(x,y) = \det\begin{bmatrix} \partial v/\partial x & \partial v/\partial y \\ \partial w/\partial x & \partial w/\partial y\end{bmatrix}\]</div>` },
                html: h.thm("Transformation of two RVs", R`Let \(V = g_1(X, Y)\), \(W = g_2(X, Y)\) (possibly nonlinear). Then \[f_{V,W}(v, w) = \sum_k \frac{f_{X,Y}(x_k, y_k)}{|J(x_k, y_k)|},\] where \((x_k, y_k)\) are the <b>real roots</b> of \(v = g_1(x, y)\), \(w = g_2(x, y)\), and \(J(x, y) = \det\begin{bmatrix} \frac{\partial v}{\partial x} & \frac{\partial v}{\partial y} \\ \frac{\partial w}{\partial x} & \frac{\partial w}{\partial y}\end{bmatrix}\) is the Jacobian (determinant).`) +
                  R`<p>Equivalently \(f_{V,W}(v, w) = \sum_k f_{X,Y}(x_k, y_k)\,|J(v, w)|\) with \(J(v, w) = \det\begin{bmatrix} \partial x/\partial v & \partial x/\partial w \\ \partial y/\partial v & \partial y/\partial w\end{bmatrix}\), evaluated at each root, because \(|J(v, w)| = 1/|J(x, y)|\).</p>` +
                  R`<p>For \(n\) functions of \(n\) RVs the same holds with the \(n \times n\) Jacobian \(\det[\partial g_i/\partial x_j]\): \(f_{Z_1..Z_n}(z_1..z_n) = \sum_k f_{\mathbf X}(\mathbf x_k)/|J(\mathbf x_k)|\).</p>` },
              { title: "Why it works", fig: { type: "flow", steps: ["small box ΔR: dv dw", "maps back to little regions R₁, R₂ near each root", "area(Rₖ) ≈ dv dw / |J(xₖ, yₖ)|", "equate probability masses"] },
                html: h.why(R`Take the small rectangle \(\Delta R\) between \(v, v + dv\) and \(w, w + dw\). Its preimage in the \(x\)-\(y\) plane is one small region \(R_k\) near each root. The probability mass in \(\Delta R\) equals the mass in all the \(R_k\): \[f_{V,W}(v,w)\,dv\,dw = \sum_k f_{X,Y}(x_k, y_k)\,[\text{Area of } R_k].\] To first order the map stretches areas by \(|J|\): \(dv\,dw \approx |J(x_k, y_k)|\,[\text{Area of } R_k]\). Substitute \(\text{Area of } R_k \approx dv\,dw/|J(x_k, y_k)|\) and cancel \(dv\,dw\). (Textbook p. 313.)`),
                steps: [R`<b>Problem.</b> \(X, Y\) have joint PDF \(f_{X,Y}\). Find \(f_{V,W}\) for \(V = X + Y\), \(W = X - Y\).`, R`One root: \(x = (v + w)/2\), \(y = (v - w)/2\).`, R`\(J(x,y) = \det\begin{bmatrix}1 & 1\\ 1 & -1\end{bmatrix} = -2\), so \(|J| = 2\).`, R`\(f_{V,W}(v,w) = \tfrac12 f_{X,Y}\!\left(\tfrac{v+w}{2}, \tfrac{v-w}{2}\right)\).`] },
              { title: "Worked example: polar coordinates", fig: { type: "tiles", items: [["\\(R\\)", "Rayleigh", "\\(re^{-r^2/2}\\)"], ["\\(\\Theta\\)", "uniform", "on \\([0, 2\\pi)\\)"], ["independent", "", "\\(f_{R,\\Theta} = f_Rf_\\Theta\\)"]] },
                html: R`<p>Standard teaching (links to the Lecture 5 Rayleigh example).</p>`,
                steps: [R`<b>Problem.</b> \(X, Y\) iid \(N(0,1)\). \(R = \sqrt{X^2 + Y^2}\), \(\Theta = \text{angle of }(X, Y)\). Find \(f_{R,\Theta}\).`, R`One root: \(x = r\cos\theta\), \(y = r\sin\theta\). Easier Jacobian the other way: \(J(r,\theta) = \det\begin{bmatrix}\cos\theta & -r\sin\theta\\ \sin\theta & r\cos\theta\end{bmatrix} = r\).`, R`\(f_{R,\Theta}(r,\theta) = f_{X,Y}(r\cos\theta, r\sin\theta)\cdot r = \frac{1}{2\pi}e^{-r^2/2}\,r\), for \(r \ge 0\), \(0 \le \theta &lt; 2\pi\).`, R`It factors: \(f_R(r) = re^{-r^2/2}\) (Rayleigh), \(f_\Theta = 1/(2\pi)\) (uniform), and \(R, \Theta\) are independent.`] }
            ],
            remember: [R`\(f_{V,W}(v,w) = \sum_k f_{X,Y}(x_k, y_k)/|J(x_k, y_k)|\) over the real roots. ✍️`, R`\(J(x, y) = \det[\partial(v,w)/\partial(x,y)]\); \(|J(v,w)| = 1/|J(x,y)|\). ✍️`, R`Why: equal probability mass; areas scale by \(|J|\).`, R`Single function: \(F_Z(z) = \int_{R_z} f_{\mathbf X}\), \(R_z = \{g(\mathbf x) \le z\}\), then differentiate.`],
            check: [
              Q(R`\(V = 2X\), \(W = 3Y\). \(|J(x,y)| = ?\)`, "6", ["5", "1/6", "1"], R`\(\det\mathrm{diag}(2, 3) = 6\), so \(f_{V,W} = f_{X,Y}(v/2, w/3)/6\).`),
              Q(R`In the theorem, the \((x_k, y_k)\) are…`, R`the real roots of \(v = g_1(x,y)\), \(w = g_2(x,y)\)`, [R`the points where \(J = 0\)`, R`the means of \(X\) and \(Y\)`, R`the maxima of \(f_{X,Y}\)`], R`Every preimage of the point \((v, w)\) contributes.`),
              TF(R`\(|J(v,w)| = 1/|J(x,y)|\) at corresponding points.`, true, R`Jacobians of inverse maps are reciprocal.`),
              TF(R`The theorem divides by \(J(x_k,y_k)\) without absolute value.`, false, R`Areas are positive: use \(|J|\).`),
              Q(R`\(V = X + Y\), \(W = X - Y\). \(f_{V,W}(v,w) = ?\)`, R`\(\tfrac12 f_{X,Y}\big(\tfrac{v+w}{2}, \tfrac{v-w}{2}\big)\)`, [R`\(2f_{X,Y}\big(\tfrac{v+w}{2}, \tfrac{v-w}{2}\big)\)`, R`\(f_{X,Y}(v + w, v - w)\)`, R`\(\tfrac12 f_{X,Y}(v, w)\)`], R`\(|J| = 2\), one root.`),
              TF(R`The proof equates the probability in a small box \(dv\,dw\) with the probability in its preimages.`, true, R`Then uses area(\(R_k\)) ≈ \(dv\,dw/|J|\).`)
            ] },

          { id: "jointcf", title: "Joint characteristic functions", goal: "Definition, marginals, independence, sums and joint moments.",
            pages: [
              { title: "Definition and inversion", fig: { type: "html", html: R`<div class="formula">\[\phi_{X_1..X_n}(\omega_1..\omega_n) = E\big(e^{j(\omega_1X_1 + \cdots + \omega_nX_n)}\big)\]</div>` },
                html: h.def("Joint characteristic function", R`\[\phi_{X_1..X_n}(\omega_1, \dots, \omega_n) = E\big(e^{j(\omega_1X_1 + \cdots + \omega_nX_n)}\big) = \int\!\!\cdots\!\!\int f_{X_1..X_n}(x_1..x_n)\,e^{j\sum_k\omega_kx_k}\,d\mathbf x.\] Inversion: \[f_{X_1..X_n}(x_1..x_n) = \frac{1}{(2\pi)^n}\int\!\!\cdots\!\!\int \phi_{X_1..X_n}(\omega_1..\omega_n)\,e^{-j\sum_k\omega_kx_k}\,d\boldsymbol\omega.\]`) +
                  R`<p><b>Marginals</b>: set the other \(\omega\)'s to 0. \(\phi_{X_k}(\omega_k) = \phi_{X_1..X_n}(0, \dots, \omega_k, \dots, 0)\); \(\phi_{X_k,X_j}(\omega_k, \omega_j) = \phi(0, \dots, \omega_k, \dots, \omega_j, \dots, 0)\).</p>` },
              { title: "Independence → product", fig: { type: "flow", steps: ["\\(E(e^{j\\omega_1X_1}\\cdots e^{j\\omega_nX_n})\\)", "independent: E of product = product of E", "\\(\\prod_k \\phi_{X_k}(\\omega_k)\\)"] },
                html: h.thm("Independent RVs", R`If the \(X_k\) are independent, \[\phi_{X_1..X_n}(\omega_1, \dots, \omega_n) = \prod_{k=1}^n \phi_{X_k}(\omega_k).\] The joint characteristic function of independent RVs is the product of their characteristic functions.`) +
                  h.why(R`\(e^{j(\omega_1X_1 + \cdots + \omega_nX_n)} = e^{j\omega_1X_1}\cdots e^{j\omega_nX_n}\) (always true). The factors are functions of independent RVs, so the mean of the product is the product of the means.`) },
              { title: "Sums of random variables", fig: { type: "vs", items: [["\\(Z = \\sum_k a_kX_k\\)", R`\(\phi_Z(\omega) = \phi_{X_1..X_n}(a_1\omega, \dots, a_n\omega)\)`], ["independent", R`\(\phi_Z(\omega) = \prod_k \phi_{X_k}(a_k\omega)\)`], ["iid, \\(a_k = 1\\)", R`\(\phi_Z(\omega) = [\phi_X(\omega)]^n\)`]] },
                html: R`<p>Let \(Z = \sum_k a_kX_k\). Note \(\phi_Z(\omega) = E(e^{j\omega Z})\) is a scalar function: only one \(\omega\), not \(\omega_k\).</p>\[\phi_Z(\omega) = E\big(e^{j\omega\sum_k a_kX_k}\big) = E\big(e^{j(\omega a_1X_1 + \cdots + \omega a_nX_n)}\big) = \phi_{X_1..X_n}(a_1\omega, a_2\omega, \dots, a_n\omega).\]<p>If the \(X_k\) are independent: \(\phi_Z(\omega) = \prod_{k=1}^n\phi_{X_k}(a_k\omega)\). If they are also identically distributed and \(a_k = 1\): \(\phi_Z(\omega) = [\phi_X(\omega)]^n\).</p>`,
                steps: [R`<b>Problem.</b> \(X_1, \dots, X_n\) iid Poisson(\(\alpha\)), \(\phi_X(\omega) = e^{\alpha(e^{j\omega} - 1)}\). Distribution of \(Z = \sum X_k\)?`, R`\(\phi_Z(\omega) = [\phi_X(\omega)]^n = e^{n\alpha(e^{j\omega} - 1)}\).`, R`That is the characteristic function of a Poisson(\(n\alpha\)), so \(Z\) is Poisson(\(n\alpha\)) (characteristic functions determine the distribution).`] },
              { title: "Joint moments", fig: { type: "html", html: R`<div class="formula">\[E(X_1^aX_2^b) = \frac{1}{j^{a+b}}\frac{\partial^a}{\partial\omega_1^a}\frac{\partial^b}{\partial\omega_2^b}\phi_{X_1,X_2}(\omega_1, \omega_2)\Big|_{\omega_1 = \omega_2 = 0}\]</div>` },
                html: h.why(R`Expand both exponentials as power series: \[\phi_{X_1,X_2}(\omega_1, \omega_2) = E\Big(\sum_{i=0}^\infty\frac{(j\omega_1X_1)^i}{i!}\sum_{k=0}^\infty\frac{(j\omega_2X_2)^k}{k!}\Big) = \sum_i\sum_k E(X_1^iX_2^k)\frac{(j\omega_1)^i}{i!}\frac{(j\omega_2)^k}{k!}.\] Differentiating \(a\) times in \(\omega_1\) and \(b\) times in \(\omega_2\) at 0 keeps only the \(i = a\), \(k = b\) term: \(j^{a+b}E(X_1^aX_2^b)\).`) }
            ],
            remember: [R`\(\phi_{X_1..X_n}(\omega_1..\omega_n) = E(e^{j(\omega_1X_1 + \cdots + \omega_nX_n)})\). ✍️`, R`Marginal: set the other \(\omega\)'s to 0.`, R`Independent ⇒ \(\phi_{X_1..X_n} = \prod_k\phi_{X_k}(\omega_k)\). ✍️`, R`\(Z = \sum a_kX_k\): \(\phi_Z(\omega) = \phi_{\mathbf X}(a_1\omega, \dots, a_n\omega)\); independent ⇒ \(\prod\phi_{X_k}(a_k\omega)\); iid sum ⇒ \([\phi_X(\omega)]^n\). ✍️`, R`\(E(X_1^aX_2^b) = j^{-(a+b)}\,\partial^a_{\omega_1}\partial^b_{\omega_2}\phi\,|_{0,0}\). ✍️`],
            check: [
              Q(R`\(\phi_{X_2}(\omega)\) from \(\phi_{X_1,X_2,X_3}\):`, R`\(\phi_{X_1,X_2,X_3}(0, \omega, 0)\)`, [R`\(\phi_{X_1,X_2,X_3}(\infty, \omega, \infty)\)`, R`\(\int\phi_{X_1,X_2,X_3}\,d\omega_1\,d\omega_3\)`, R`\(\phi_{X_1,X_2,X_3}(1, \omega, 1)\)`], R`\(e^{j0} = 1\) removes the other variables.`),
              Q(R`\(X, Y\) independent, \(Z = 2X - Y\). \(\phi_Z(\omega) = ?\)`, R`\(\phi_X(2\omega)\,\phi_Y(-\omega)\)`, [R`\(2\phi_X(\omega) - \phi_Y(\omega)\)`, R`\(\phi_X(2\omega) - \phi_Y(\omega)\)`, R`\(\phi_X(\omega)^2/\phi_Y(\omega)\)`], R`\(\prod_k\phi_{X_k}(a_k\omega)\) with \(a = (2, -1)\).`),
              TF(R`For iid \(X_k\), \(\phi_{X_1 + \cdots + X_n}(\omega) = [\phi_X(\omega)]^n\).`, true, R`Product of \(n\) equal factors.`),
              TF(R`\(\phi_Z(\omega)\) for \(Z = \sum a_kX_k\) is a function of \(n\) frequencies \(\omega_1..\omega_n\).`, false, R`\(Z\) is a scalar: one \(\omega\).`),
              Q(R`\(E(X_1X_2)\) from the joint characteristic function:`, R`\(-\dfrac{\partial^2\phi}{\partial\omega_1\partial\omega_2}\Big|_{0,0}\)`, [R`\(\dfrac{\partial^2\phi}{\partial\omega_1\partial\omega_2}\Big|_{0,0}\)`, R`\(j\dfrac{\partial^2\phi}{\partial\omega_1\partial\omega_2}\Big|_{0,0}\)`, R`\(\phi(1,1)\)`], R`\(1/j^2 = -1\).`),
              Q(R`\(X_1, X_2, X_3\) iid Poisson(2). \(X_1 + X_2 + X_3\) is…`, "Poisson(6)", ["Poisson(2)", "Binomial(3, 2/3)", "Poisson(8)"], R`\([e^{2(e^{j\omega} - 1)}]^3 = e^{6(e^{j\omega} - 1)}\).`)
            ] },

          { id: "lingauss", title: "Linear transformation of a Gaussian vector", goal: "Y = AX is Gaussian with mean Am and covariance AKAᵀ.",
            pages: [
              { title: "The result", fig: { type: "vs", items: [["\\(\\mathbf X\\)", R`mean \(\mathbf m\), covariance \(K\)`], ["\\(\\mathbf Y = A\\mathbf X\\)", R`mean \(\boldsymbol\eta = A\mathbf m\), covariance \(C = AKA^T\)`]] },
                html: h.thm("Linear transformation", R`If \(\mathbf X\) is n-variate Gaussian with mean \(\mathbf m\) and covariance \(K\), and \(A\) is \(n \times n\) invertible, then \(\mathbf Y = A\mathbf X\) is Gaussian with mean \(\boldsymbol\eta = A\mathbf m\) and covariance \(C = AKA^T\): \[f_{\mathbf Y}(\mathbf y) = \frac{\exp\!\left[-\tfrac12(\mathbf y - \boldsymbol\eta)^TC^{-1}(\mathbf y - \boldsymbol\eta)\right]}{(2\pi)^{n/2}|C|^{1/2}}.\]`) +
                  h.why(R`Linear map, one root \(\mathbf x = A^{-1}\mathbf y\), Jacobian \(\det A\): \(f_{\mathbf Y}(\mathbf y) = f_{\mathbf X}(A^{-1}\mathbf y)/|\det A|\). Then: \(A^{-1}\mathbf y - \mathbf m = A^{-1}(\mathbf y - A\mathbf m)\); its transpose is \((\mathbf y - A\mathbf m)^T(A^{-1})^T\) (use \((PQ)^T = Q^TP^T\)). The quadratic form becomes \((\mathbf y - A\mathbf m)^T(A^{-1})^TK^{-1}A^{-1}(\mathbf y - A\mathbf m) = (\mathbf y - A\mathbf m)^T(AKA^T)^{-1}(\mathbf y - A\mathbf m)\) (use \(P^{-1}Q^{-1}R^{-1} = (RQP)^{-1}\)). And \(|C| = |A||K||A^T| = |A|^2|K|\), so \(|\det A|\,|K|^{1/2} = |C|^{1/2}\).`) +
                  h.fix(R`The slide writes \(f_{\mathbf Y}(\mathbf y) = f_{\mathbf X}(A^{-1}\mathbf y)/|A|\) and later \(|C|^{1/2} = |A||K|^{1/2}\). Here \(|A|\) must mean the <b>absolute value of the determinant</b>; \(\det A\) itself can be negative.`) }
            ],
            remember: [R`\(\mathbf Y = A\mathbf X\): mean \(A\mathbf m\), covariance \(C = AKA^T\), still Gaussian. ✍️`, R`Proof: Jacobian \(\det A\), \((A^{-1})^TK^{-1}A^{-1} = (AKA^T)^{-1}\), \(|C| = |\det A|^2|K|\).`],
            check: [
              Q(R`\(\mathbf X\) has covariance \(K\). The covariance of \(A\mathbf X\) is…`, R`\(AKA^T\)`, [R`\(A^TKA\)`, R`\(AK\)`, R`\(A^2K\)`], R`\(E[A(\mathbf X - \mathbf m)(\mathbf X - \mathbf m)^TA^T]\).`),
              Q(R`\(X_1, X_2\) iid \(N(0,1)\), \(Y_1 = X_1 + X_2\), \(Y_2 = X_1 - X_2\). \(\mathrm{cov}(Y_1, Y_2) = ?\)`, "0", ["1", "2", "−1"], R`\(C = AA^T = \begin{bmatrix}2 & 0\\ 0 & 2\end{bmatrix}\): uncorrelated, so (Gaussian) independent.`),
              TF(R`If \(\mathbf X\) is Gaussian, \(A\mathbf X + \mathbf b\) is Gaussian with mean \(A\mathbf m + \mathbf b\).`, true, R`Shifting changes only the mean.`),
              TF(R`\(|C| = |A|^2|K|\) when \(C = AKA^T\).`, true, R`Determinant of a product; \(|A^T| = |A|\).`),
              Q(R`\(X \sim N(0, K)\) with \(K = \begin{bmatrix}1 & 0\\ 0 & 4\end{bmatrix}\), \(Y = X_1 + X_2\). \(\mathrm{Var}(Y) = ?\)`, "5", ["4", "1", "3"], R`\(A = [1\ 1]\): \(AKA^T = 1 + 4\).`)
            ] }
        ],
        cards: [
          [R`\(F_Z(z)\) for \(Z = g(X_1..X_n)\)`, R`\(\int_{R_z} f_{\mathbf X}(\mathbf x)d\mathbf x\) with \(R_z = \{\mathbf x : g(\mathbf x) \le z\}\); then \(f_Z = dF_Z/dz\).`],
          [R`Jacobian transformation theorem (two RVs)`, R`\(f_{V,W}(v,w) = \sum_k f_{X,Y}(x_k,y_k)/|J(x_k,y_k)|\), \((x_k, y_k)\) the real roots of \(v = g_1, w = g_2\).`],
          [R`Jacobian \(J(x,y)\) for \(V = g_1(X,Y)\), \(W = g_2(X,Y)\)`, R`\(\det\begin{bmatrix}\partial v/\partial x & \partial v/\partial y\\ \partial w/\partial x & \partial w/\partial y\end{bmatrix}\)`],
          [R`\(|J(v,w)|\) vs \(|J(x,y)|\)`, R`\(|J(v,w)| = 1/|J(x,y)|\); so \(f_{V,W} = \sum_k f_{X,Y}(x_k,y_k)|J(v,w)|\).`],
          [R`Why the Jacobian theorem works`, R`Equal probability mass in the box \(dv\,dw\) and its preimages; each preimage has area ≈ \(dv\,dw/|J(x_k,y_k)|\).`],
          [R`Jacobian for polar coordinates \(x = r\cos\theta\), \(y = r\sin\theta\)`, R`\(J(r,\theta) = r\).`],
          [R`Joint characteristic function`, R`\(\phi_{X_1..X_n}(\omega_1..\omega_n) = E(e^{j(\omega_1X_1 + \cdots + \omega_nX_n)})\)`],
          [R`Inversion formula for the joint PDF`, R`\(f(\mathbf x) = (2\pi)^{-n}\int\phi(\boldsymbol\omega)e^{-j\sum\omega_kx_k}d\boldsymbol\omega\)`],
          [R`Marginal characteristic function`, R`Set the other \(\omega\)'s to 0: \(\phi_{X_k}(\omega_k) = \phi(0, \dots, \omega_k, \dots, 0)\).`],
          [R`Joint characteristic function of independent RVs`, R`\(\prod_k\phi_{X_k}(\omega_k)\)`],
          [R`\(\phi_Z\) for \(Z = \sum_k a_kX_k\)`, R`\(\phi_{X_1..X_n}(a_1\omega, \dots, a_n\omega)\); independent: \(\prod_k\phi_{X_k}(a_k\omega)\); iid with \(a_k = 1\): \([\phi_X(\omega)]^n\).`],
          [R`\(E(X_1^aX_2^b)\) from \(\phi_{X_1,X_2}\)`, R`\(\dfrac{1}{j^{a+b}}\dfrac{\partial^a}{\partial\omega_1^a}\dfrac{\partial^b}{\partial\omega_2^b}\phi_{X_1,X_2}\Big|_{\omega_1 = \omega_2 = 0}\)`],
          [R`\(\mathbf Y = A\mathbf X\), \(\mathbf X\) Gaussian \((\mathbf m, K)\)`, R`Gaussian with mean \(A\mathbf m\) and covariance \(AKA^T\).`],
          [R`\(f_{\mathbf Y}(\mathbf y)\) for \(\mathbf Y = A\mathbf X\), \(A\) invertible (any \(\mathbf X\))`, R`\(f_{\mathbf X}(A^{-1}\mathbf y)/|\det A|\)`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "pca", title: "KLT / Principal Component Analysis", goal: "Diagonalize K to get independent components; reduce dimension.",
            pages: [
              { title: "Diagonalizing K", fig: { type: "html", html: ELLIPSE, caption: "PCA rotates to the principal axes of the Gaussian PDF's contours." },
                html: R`<p>\(K\) is symmetric, so \(K = P\Lambda P^T\), where \(\Lambda = \mathrm{diag}(\lambda_1, \dots, \lambda_n)\) holds the eigenvalues of \(K\) and \(P\)'s columns are orthonormal eigenvectors of \(K\) (so \(P^{-1} = P^T\)). Then \(P^TKP = P^TP\Lambda P^TP = \Lambda\).</p>` +
                  h.def("Karhunen–Loève Transform (KLT)", R`Choose \(A = P^T\) in \(\mathbf Y = A\mathbf X\). Then \(C = AKA^T = P^TKP = \Lambda\), diagonal: \(C_{ij} = 0\) for \(i \ne j\), so all \(Y_i\) are uncorrelated. \(A = P^T\) is the <b>KLT</b>; the process is <b>Principal Component Analysis (PCA)</b>; the \(Y_i\) are the <b>principal components</b> of \(\mathbf X\).`) +
                  R`<p>With \(C = \Lambda\): \[f_{\mathbf Y}(\mathbf y) = \frac{\exp[-\frac12\sum_i (y_i - \eta_i)^2/\lambda_i]}{(\prod_i 2\pi\lambda_i)^{1/2}} = \prod_{i=1}^n\frac{e^{-(y_i - \eta_i)^2/(2\lambda_i)}}{(2\pi\lambda_i)^{1/2}}\] (the determinant of a diagonal matrix is the product of its diagonal terms). So the \(Y_i\) are independent Gaussians with mean \(\eta_i\) and <b>variance \(\lambda_i\)</b>.</p>` +
                  h.key(R`Any multivariate Gaussian can be linearly transformed into <b>independent</b> Gaussian RVs. Non-Gaussian RVs can be transformed into <b>uncorrelated</b> ones (but not necessarily independent).`) },
              { title: "Maximum variance in the fewest components", fig: { type: "bars", labels: ["λ₁", "λ₂", "λ₃", "λ₄"], vals: [6, 2.5, 1, 0.5], caption: "Order the eigenvalues: Y₁ carries the most variance." },
                html: R`<p>Re-order so \(\lambda_1 &gt; \lambda_2 &gt; \cdots &gt; \lambda_n\). Then \(Y_1\) lies along the direction of maximum variance of \(\mathbf X\), \(Y_2\) along the direction of maximum variance orthogonal to \(Y_1\), and so on. The maximum amount of variance of \(\mathbf X\) is captured in the minimum number of components: useful for dimensionality reduction in pattern recognition and coding. (Textbook example 4.49.)</p>` },
              { title: "Dimensionality reduction", fig: { type: "flow", steps: ["\\(\\mathbf Y = P^T\\mathbf X\\)", "keep the first m columns: \\(R\\) (n × m)", "\\(\\mathbf Y' = R^T\\mathbf X \\in \\mathbb R^m\\)", "rebuild \\(\\mathbf X' = R\\mathbf Y'\\)"] },
                html: R`<p>\(\mathbf Y = P^T\mathbf X \Rightarrow \mathbf X = P\mathbf Y\). Keep only the first \(m &lt; n\) columns of \(P\) (in order of decreasing variance): \(R\) = the \(n \times m\) matrix of them. \(\mathbf Y' = R^T\mathbf X \in \mathbb R^m\). Rebuilding \(\mathbf X' = R\mathbf Y'\) gives some error \(J^2 = E(|\mathbf X' - \mathbf X|^2)\).</p>` +
                  h.thm("PCA reconstruction error", R`For zero-mean \(\mathbf X\): \[J^2 = E(|\mathbf X' - \mathbf X|^2) = \sum_{k \in \text{excluded}}\lambda_k.\] So keeping the eigenvectors of the \(m\) <b>largest</b> eigenvalues minimizes the error (maximizes the information kept).`) +
                  h.why(R`\(\mathbf X - \mathbf X' = \sum_{k &gt; m} Y_k\mathbf p_k\) (the dropped components). The \(\mathbf p_k\) are orthonormal, so \(|\mathbf X - \mathbf X'|^2 = \sum_{k &gt; m}Y_k^2\), whose mean is \(\sum_{k &gt; m}\mathrm{Var}(Y_k) = \sum_{k &gt; m}\lambda_k\).`) +
                  h.fix(R`The slide writes \(J^2 = \sum \lambda_k^2\). The \(\lambda_k\) are already variances, so the error is \(\sum_{\text{excluded}}\lambda_k\), not the sum of squares. The conclusion (keep the largest eigenvalues) is unchanged.`),
                steps: [R`<b>Problem.</b> Zero-mean \(\mathbf X\) with \(K = \begin{bmatrix}2 & 1\\ 1 & 2\end{bmatrix}\). Find the principal components and the error of keeping one.`, R`Eigenvalues: \((2 - \lambda)^2 - 1 = 0 \Rightarrow \lambda_1 = 3\), \(\lambda_2 = 1\).`, R`Eigenvectors: \(\mathbf p_1 = \tfrac{1}{\sqrt2}(1, 1)\), \(\mathbf p_2 = \tfrac{1}{\sqrt2}(1, -1)\). So \(Y_1 = (X_1 + X_2)/\sqrt2\) (variance 3), \(Y_2 = (X_1 - X_2)/\sqrt2\) (variance 1).`, R`Keep \(Y_1\) only: \(J^2 = \lambda_2 = 1\), out of total variance \(\mathrm{tr}K = 4\). 75% of the variance kept.`] }
            ],
            remember: [R`\(K = P\Lambda P^T\); KLT: \(A = P^T\) ⇒ \(C = \Lambda\) diagonal. ✍️`, R`Principal components \(Y_i\): uncorrelated (independent if Gaussian), variance \(\lambda_i\).`, R`Order \(\lambda_1 &gt; \lambda_2 &gt; \cdots\): \(Y_1\) is the direction of maximum variance.`, R`Keep the top \(m\): error \(E|\mathbf X' - \mathbf X|^2 = \sum_{\text{excluded}}\lambda_k\).`],
            check: [
              Q(R`The KLT matrix is…`, R`\(A = P^T\), \(P\) = orthonormal eigenvectors of \(K\) as columns`, [R`\(A = K^{-1}\)`, R`\(A = \Lambda^{1/2}\)`, R`\(A = P\Lambda\)`], R`Then \(AKA^T = P^TKP = \Lambda\).`),
              Q(R`The variance of the \(i\)-th principal component is…`, R`\(\lambda_i\), the \(i\)-th eigenvalue of \(K\)`, [R`\(\sqrt{\lambda_i}\)`, R`\(\lambda_i^2\)`, R`\(1\)`], R`\(C = \Lambda\).`),
              TF(R`Any non-Gaussian random vector can be linearly transformed into independent components by the KLT.`, false, R`Only into uncorrelated ones; uncorrelated = independent needs Gaussian.`),
              Q(R`\(K\) has eigenvalues 5, 3, 1, 1. Keeping the top 2 components, the reconstruction error is…`, "2", ["1", "4", "8"], R`Sum of the excluded eigenvalues: 1 + 1.`),
              TF(R`To minimize the reconstruction error, keep the eigenvectors of the largest eigenvalues.`, true, R`The error is the sum of what you drop.`),
              TF(R`\(P^{-1} = P^T\) when \(P\)'s columns are orthonormal.`, true, R`\(P^TP = I\).`)
            ] },

          { id: "generate", title: "Generating correlated Gaussian RVs", goal: "Turn iid N(0,1) samples into any covariance C with A = QΛ^½.",
            pages: [
              { title: "Reverse the KLT", fig: { type: "flow", steps: ["\\(\\mathbf X \\sim N(\\mathbf 0, I)\\)", "\\(\\mathbf Y = A\\mathbf X\\), \\(A = Q\\Lambda^{1/2}\\)", "\\(\\mathbf Y \\sim N(\\mathbf 0, C)\\)", "+ mean"] },
                html: R`<p>Goal: from \(\mathbf X\), n-variate Gaussian with mean \(\mathbf 0\) and covariance \(I\) (uncorrelated, unit variance), make \(\mathbf Y\), Gaussian with mean \(\mathbf 0\) and a desired covariance \(C\). Needed e.g. when building a model that needs Gaussian signals with certain means, variances and covariances. The mean is added afterwards by shifting.</p>` +
                  R`<p>With \(\mathbf Y = A\mathbf X\), \(Y_k = \sum_j a_{kj}X_j\): \[\mathrm{cov}(Y_k, Y_{k'}) = E(Y_kY_{k'}) = \sum_j\sum_{j'}a_{kj}a_{k'j'}E(X_jX_{j'}) = \sum_j a_{kj}a_{k'j},\] since \(E(X_jX_{j'}) = 1\) if \(j = j'\) and 0 otherwise. So \(C = AA^T\) (also from \(C = AKA^T\) with \(K = I\)).</p>` +
                  h.thm("Recipe", R`Write \(C = Q\Lambda Q^T\) (\(Q\): orthonormal eigenvectors of \(C\) as columns; \(\Lambda\): its eigenvalues). Take \[A = Q\Lambda^{1/2}, \qquad \Lambda^{1/2} = \mathrm{diag}(\sqrt{\lambda_1}, \dots, \sqrt{\lambda_n}).\] Check: \(AA^T = Q\Lambda^{1/2}(\Lambda^{1/2})^TQ^T = Q\Lambda Q^T = C\). Then \(\mathbf Y = A\mathbf X\).`),
                steps: [R`<b>Problem.</b> Make \(Y_1, Y_2\) with \(C = \begin{bmatrix}2 & 1\\ 1 & 2\end{bmatrix}\) from iid \(N(0,1)\) \(X_1, X_2\).`, R`Eigen: \(\lambda = 3, 1\); \(Q = \tfrac{1}{\sqrt2}\begin{bmatrix}1 & 1\\ 1 & -1\end{bmatrix}\).`, R`\(A = Q\Lambda^{1/2} = \tfrac{1}{\sqrt2}\begin{bmatrix}\sqrt3 & 1\\ \sqrt3 & -1\end{bmatrix}\).`, R`Check: \(AA^T = \tfrac12\begin{bmatrix}3 + 1 & 3 - 1\\ 3 - 1 & 3 + 1\end{bmatrix} = \begin{bmatrix}2 & 1\\ 1 & 2\end{bmatrix}\). ✓ So \(Y_1 = \sqrt{3/2}X_1 + X_2/\sqrt2\), \(Y_2 = \sqrt{3/2}X_1 - X_2/\sqrt2\).`] }
            ],
            remember: [R`From \(\mathbf X \sim N(\mathbf 0, I)\): \(\mathbf Y = A\mathbf X\) has covariance \(AA^T\).`, R`\(C = Q\Lambda Q^T\) ⇒ \(A = Q\Lambda^{1/2}\). ✍️`, R`Add the mean afterwards by shifting.`],
            check: [
              Q(R`\(\mathbf X \sim N(\mathbf 0, I)\), \(\mathbf Y = A\mathbf X\). The covariance of \(\mathbf Y\) is…`, R`\(AA^T\)`, [R`\(A\)`, R`\(A^TA\)`, R`\(A^2\)`], R`\(AKA^T\) with \(K = I\).`),
              Q(R`To get covariance \(C = Q\Lambda Q^T\), take \(A = \)…`, R`\(Q\Lambda^{1/2}\)`, [R`\(Q\Lambda\)`, R`\(Q^T\Lambda^{1/2}\)`, R`\(\Lambda^{1/2}Q\)`], R`\(Q\Lambda^{1/2}\Lambda^{1/2}Q^T = C\).`),
              TF(R`The generating method is the reverse of the KLT/PCA.`, true, R`KLT decorrelates; this correlates.`),
              Q(R`\(C = \mathrm{diag}(4, 9)\). A valid \(A\) is…`, R`\(\mathrm{diag}(2, 3)\)`, [R`\(\mathrm{diag}(4, 9)\)`, R`\(\mathrm{diag}(16, 81)\)`, R`\(\mathrm{diag}(1/2, 1/3)\)`], R`\(Q = I\), \(\Lambda^{1/2} = \mathrm{diag}(2, 3)\).`),
              TF(R`To get mean \(\mathbf m\) as well, use \(\mathbf Y = A\mathbf X + \mathbf m\).`, true, R`Shifting only changes the mean.`)
            ] }
        ],
        cards: [
          [R`Eigen-decomposition of the covariance matrix`, R`\(K = P\Lambda P^T\), \(P\) orthonormal eigenvectors (columns), \(\Lambda\) diagonal eigenvalues, \(P^{-1} = P^T\).`],
          [R`Karhunen–Loève Transform`, R`\(A = P^T\): \(\mathbf Y = P^T\mathbf X\) has \(C = \Lambda\), so the \(Y_i\) are uncorrelated.`],
          [R`Principal components of a Gaussian \(\mathbf X\)`, R`\(Y_i\) = components of \(P^T\mathbf X\): independent Gaussians, mean \(\eta_i\), variance \(\lambda_i\).`],
          [R`What the KLT does for non-Gaussian RVs`, R`Makes them uncorrelated, not necessarily independent.`],
          [R`Direction of \(Y_1\) when \(\lambda_1\) is the largest eigenvalue`, R`The direction of maximum variance of \(\mathbf X\); \(Y_2\): max variance orthogonal to \(Y_1\); etc.`],
          [R`PCA dimensionality reduction`, R`Keep \(R\) = first \(m\) columns of \(P\); \(\mathbf Y' = R^T\mathbf X\), rebuild \(\mathbf X' = R\mathbf Y'\).`],
          [R`PCA reconstruction error`, R`\(E|\mathbf X' - \mathbf X|^2 = \sum_{\text{excluded}}\lambda_k\) (zero mean). Keep the largest eigenvalues.`],
          [R`Covariance of \(A\mathbf X\) when \(\mathbf X \sim N(\mathbf 0, I)\)`, R`\(AA^T\)`],
          [R`Generate \(\mathbf Y \sim N(\mathbf 0, C)\) from iid \(N(0,1)\)`, R`\(C = Q\Lambda Q^T\), \(A = Q\Lambda^{1/2}\), \(\mathbf Y = A\mathbf X\).`]
        ]
      }
    }
  });
})();
