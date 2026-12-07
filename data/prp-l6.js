/* PRP Lecture 6: Entropy and information theory (Lecture6_EntropyInfoTheory.pptx).
   T1: self-information and entropy, binary entropy, 0 ≤ H ≤ ln K, relative entropy (KL divergence) and why it is ≥ 0.
   T2: instantaneous codes, Kraft inequality, Shannon's source coding theorem, Huffman codes;
       conditional and joint entropy (chain rule), mutual information.
   T3: differential entropy, maximum entropy method, cross entropy.
   Slide fixes (noted on the pages): D(q‖p) for the binary example has r log(r/s) → s log(s/r);
   I(X;X) = H_X − H_{X|X} (slide writes +); differential entropy is NOT invariant under invertible maps
   (h(aX) = h(X) + ln|a|); Gaussian max-entropy needs λ = 1/(2σ²), not 1/σ².
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function Hb(p) { return p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p); }

  Course.lecture("prp", {
    id: "l6", n: 6, title: "Entropy and information theory",
    blurb: "Entropy, relative entropy (KL), Kraft inequality, Shannon's source coding theorem, Huffman codes, conditional/joint entropy, mutual information, differential entropy, maximum entropy, cross entropy.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "entropy", title: "Uncertainty and entropy", goal: "Define I(X = k) and H_X exactly; compute them.",
            pages: [
              { title: "Uncertainty of one outcome", fig: { type: "plot", x: [0, 1], y: [0, 5], fns: [{ f: function (p) { return Math.log(1 / p); }, from: 0.005 }], xticks: [0, 0.5, 1], yticks: [0, 1, 2, 3, 4], xl: "p_k", yl: "ln(1/p_k)" },
                html: R`<p>Entropy measures the uncertainty in a random experiment. Let \(X\) be discrete with range \(S_X = \{1, \dots, K\}\) and PMF \(p_k = P(X = k)\).</p>` +
                  h.def("Uncertainty (self-information) of an outcome", R`\[I(X = k) = \ln\frac{1}{p_k}.\] \(p_k = 1 \Rightarrow\) uncertainty 0; \(p_k \to 0 \Rightarrow\) uncertainty \(\to \infty\).`) +
                  h.def("Entropy", R`The expected uncertainty of the outcomes: \[H_X = E(I(X)) = \sum_{k=1}^{K}p_k\ln\frac{1}{p_k} = -\sum_{k=1}^{K}p_k\ln p_k.\] With \(\log_2\) the units are <b>bits</b>; with \(\ln\), <b>nats</b>. Convention: \(0\log 0 = 0\).`) },
              { title: "Binary entropy and equally likely outcomes", fig: { type: "plot", x: [0, 1], y: [0, 1.08], fns: [{ f: Hb, n: 300 }], xticks: [0, 0.5, 1], yticks: [0, 0.5, 1], xl: "p = P(X = 1)", yl: "H_X (bits)" },
                html: R`<p>Binary \(X \in \{0, 1\}\), \(p = P(X = 1)\):</p>` + h.F(R`H_X = -(1 - p)\log(1 - p) - p\log p`) +
                  R`<p>Maximum (1 bit) at \(p = 0.5\): both values equally probable ↔ maximum uncertainty. \(p = 0\) or \(1\) ⇒ no uncertainty, \(H_X = 0\).</p><p>In general, \(H_X\) of \(n\) equally probable outcomes is \(\log n\). Example: \(S_X = \{00, 01, 11, 10\}\) equally probable: \(H_X = -\sum \frac14\log_2\frac14 = 2\) bits. Given the first bit is 1, two outcomes remain: \(H = 1\) bit. Each specified bit lowers \(H_X\) by 1 bit; with all \(n\) bits specified, \(H_X = 0\).</p>`,
                steps: [R`<b>Problem.</b> \(p = (1/2, 1/4, 1/8, 1/8)\). \(H_X\) in bits?`, R`\(H = \frac12\log_2 2 + \frac14\log_2 4 + 2\cdot\frac18\log_2 8\).`, R`\(= 0.5 + 0.5 + 0.75 = 1.75\) bits.`] }
            ],
            remember: [R`\(I(X = k) = \ln(1/p_k)\). ✍️`, R`\(H_X = E[I(X)] = -\sum_k p_k\ln p_k\); \(\log_2\) → bits, \(\ln\) → nats; \(0\log0 = 0\). ✍️`, R`Binary: \(H = -p\log p - (1-p)\log(1-p)\), max 1 bit at \(p = 1/2\).`, R`\(n\) equally likely outcomes: \(H = \log n\).`],
            check: [
              Q(R`8 equally likely outcomes. \(H_X\) in bits?`, "3", ["8", "1/8", "2"], R`\(\log_2 8\).`),
              Q(R`Binary entropy is maximal at…`, R`\(p = 0.5\)`, [R`\(p = 0\)`, R`\(p = 1\)`, R`\(p = 1/e\)`], R`Equal probabilities = max uncertainty.`),
              TF(R`An outcome with probability 1 has uncertainty 0.`, true, R`\(\ln(1/1) = 0\).`),
              Q(R`\(p = (1/2, 1/4, 1/4)\). \(H_X\) in bits?`, "1.5", ["1", "2", "1.25"], R`\(0.5 + 0.5 + 0.5\).`),
              TF(R`Entropy measured with \(\ln\) is in bits.`, false, R`\(\ln\) → nats; \(\log_2\) → bits.`)
            ] },

          { id: "kl", title: "Relative entropy (KL divergence)", goal: "Define H(p; q), prove it's ≥ 0, and know it isn't symmetric.",
            pages: [
              { title: "Comparing two PMFs", fig: { type: "plot", x: [0, 3], y: [-2, 2.5], fns: [{ f: function (x) { return Math.log(1 / x); }, from: 0.1, label: "ln(1/x)", lx: 0.3 }, { f: function (x) { return 1 - x; }, label: "1 − x", lx: 2.4 }], pts: [[1, 0, "touch at x = 1"]], xticks: [0, 1, 2, 3], yticks: [-2, 0, 2], xl: "x" },
                html: h.def("Relative entropy (Kullback–Leibler divergence)", R`For two PMFs \(p = (p_1..p_K)\) (\(X \sim p\)) and \(q = (q_1..q_K)\) (\(Y \sim q\)) on the same \(K\) outcomes: \[H(p; q) = D(p\,\|\,q) = \sum_{k=1}^{K}p_k\ln\frac{p_k}{q_k} = -\sum_k p_k\ln q_k - H_{X \sim p}.\]`) +
                  R`<p>It's the loss of information (inefficiency) when a random variable with PMF \(p\) is modeled with PMF \(q\). Used as a metric for comparing distributions, the "K-L distance".</p>` +
                  h.thm("Gibbs' inequality", R`\(H(p; q) \ge 0\), with equality iff \(q = p\).`) +
                  h.why(R`Use \(\ln(1/x) \ge 1 - x\) (equality only at \(x = 1\)) with \(x = q_k/p_k\): \[H(p;q) = \sum_k p_k\ln\frac{p_k}{q_k} \ge \sum_k p_k\Big(1 - \frac{q_k}{p_k}\Big) = \sum_k p_k - \sum_k q_k = 0.\] Equality needs \(q_k/p_k = 1\) for all \(k\).`) },
              { title: "Not a true metric", fig: { type: "vs", items: [["\\(D(p\\|q)\\)", R`\((1-r)\log\frac{1-r}{1-s} + r\log\frac rs\)`], ["\\(D(q\\|p)\\)", R`\((1-s)\log\frac{1-s}{1-r} + s\log\frac sr\)`]] },
                html: R`<p>Binary example: \(p(0) = 1 - r\), \(p(1) = r\); \(q(0) = 1 - s\), \(q(1) = s\). The two directions differ, so \(H(p;q)\) is <b>not symmetric</b>, and not a true metric.</p>` +
                  h.fix(R`The slide's \(D(q\|p)\) ends in "\(+\,r\log r\)"; it should be \(+\,s\log\frac{s}{r}\).`),
                steps: [R`<b>Problem.</b> \(r = 1/2\), \(s = 1/4\). Compute both in bits.`, R`\(D(p\|q) = \frac12\log_2\frac{1/2}{3/4} + \frac12\log_2\frac{1/2}{1/4} = \frac12(-0.585) + \frac12(1) \approx 0.208\).`, R`\(D(q\|p) = \frac34\log_2\frac{3/4}{1/2} + \frac14\log_2\frac{1/4}{1/2} = \frac34(0.585) - \frac14 \approx 0.189\). Different ✓.`] },
              { title: "Maximum entropy: 0 ≤ H_X ≤ ln K", fig: { type: "tiles", items: [["0", "only one possible outcome", ""], ["H_X", "", ""], ["ln K", "K equally probable outcomes", ""]] },
                html: h.thm("Bounds on entropy", R`\[0 \le H_X \le \ln K,\] with \(H_X = \ln K\) iff \(p_k = 1/K\) for all \(k\) (the maximum entropy (ME) or minimum relative entropy (MRE) situation).`) +
                  h.why(R`Take \(q\) uniform, \(q_k = 1/K\): \(H(p;q) = \sum p_k\ln\frac{p_k}{1/K} = \sum p_k(\ln K + \ln p_k) = \ln K - H_{X\sim p} \ge 0\). So \(H_X \le \ln K\), equal iff \(p = q\) = uniform. Rearranged: \(H_{X\sim p} = \ln K - D(p\,\|\,\text{uniform})\): max entropy minus the divergence from max entropy.`) }
            ],
            remember: [R`\(D(p\|q) = H(p;q) = \sum_k p_k\ln(p_k/q_k)\). ✍️`, R`\(D(p\|q) \ge 0\), \(= 0\) iff \(p = q\); proof uses \(\ln(1/x) \ge 1 - x\). ✍️`, R`Not symmetric ⇒ not a true metric.`, R`\(0 \le H_X \le \ln K\), max iff uniform. ✍️`],
            check: [
              TF(R`\(D(p\|q) = D(q\|p)\) for all PMFs \(p, q\).`, false, R`KL divergence is asymmetric.`),
              Q(R`The proof that \(D(p\|q) \ge 0\) uses…`, R`\(\ln(1/x) \ge 1 - x\)`, [R`Chebyshev's inequality`, R`\(\ln x \ge x - 1\)`, R`Kraft's inequality`], R`With \(x = q_k/p_k\); the sum collapses to \(\sum p_k - \sum q_k = 0\).`),
              Q(R`A RV with 16 outcomes has entropy at most…`, "4 bits", ["16 bits", "2 bits", "1 bit"], R`\(\log_2 16\), reached only by the uniform PMF.`),
              TF(R`\(D(p\|q) = 0\) implies \(p = q\).`, true, R`Equality in \(\ln(1/x) \ge 1 - x\) only at \(x = 1\).`),
              Q(R`\(H_{X \sim p} = \ln K - ?\)`, R`\(D(p\,\|\,\text{uniform})\)`, [R`\(D(\text{uniform}\,\|\,p)\)`, R`\(\ln p_{\max}\)`, R`\(H(p;p)\)`], R`From \(D(p\|u) = \ln K - H_X\).`)
            ] }
        ],
        cards: [
          [R`Uncertainty (self-information) of outcome \(k\)`, R`\(I(X = k) = \ln(1/p_k)\)`],
          [R`Define entropy \(H_X\)`, R`\(H_X = E[I(X)] = \sum_k p_k\ln(1/p_k) = -\sum_k p_k\ln p_k\).`],
          [R`Units of entropy`, R`\(\log_2\): bits. \(\ln\): nats.`],
          [R`Binary entropy`, R`\(H = -p\log p - (1-p)\log(1-p)\); max 1 bit at \(p = 1/2\); 0 at \(p = 0, 1\).`],
          [R`Entropy of \(n\) equally probable outcomes`, R`\(\log n\)`],
          [R`Define relative entropy / KL divergence`, R`\(H(p;q) = D(p\|q) = \sum_k p_k\ln\frac{p_k}{q_k}\).`],
          [R`KL divergence: interpretation`, R`Loss of information (inefficiency) when a RV with PMF \(p\) is modeled with PMF \(q\).`],
          [R`Gibbs' inequality and proof idea`, R`\(D(p\|q) \ge 0\), = 0 iff \(p = q\). Use \(\ln(1/x) \ge 1 - x\) with \(x = q_k/p_k\).`],
          [R`Is KL divergence a metric?`, R`No: it is not symmetric, \(D(p\|q) \ne D(q\|p)\) in general.`],
          [R`Bounds on entropy`, R`\(0 \le H_X \le \ln K\); 0 iff one certain outcome; \(\ln K\) iff uniform.`],
          [R`Entropy vs divergence from uniform`, R`\(H_{X\sim p} = \ln K - D(p\|\text{uniform})\)`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "coding", title: "Codes, Kraft and Shannon's source coding theorem", goal: "Kraft's inequality, E(l) ≥ H_X, and when equality holds.",
            pages: [
              { title: "Instantaneous codes", fig: { type: "grid", colLabels: ["x₁", "x₂", "x₃", "x₄", "x₅"], rows: [["00", "01", "10", "110", "111"]], caption: "5 equally likely outcomes, a binary-tree code: E(l) = (2+2+2+3+3)/5 = 2.4 bits, vs H = log₂5 ≈ 2.32." },
                html: R`<p>Outcomes of \(X\), \(S_X = \{x_1..x_K\}\), are sent over a channel (transmitter → receiver). How should they be coded so all the information is carried with maximal efficiency?</p>` +
                  h.def("Instantaneous decodability", R`Each codeword can be uniquely decoded from the data stream <b>as soon as it ends</b>. (Codewords = leaves of a binary tree, so no codeword is a prefix of another.)`) +
                  R`<p>If \(l_k\) = length of the code for \(x_k\): \(E(l_k) = \sum_k p_kl_k\). Best code → maximal efficiency → minimum expected codeword length.</p>` },
              { title: "Kraft inequality", fig: { type: "html", html: R`<svg class="fg-plot" viewBox="0 0 320 170"><g stroke="#8f98a9" stroke-width="1.8">` + [[160, 20, 90, 60], [160, 20, 230, 60], [230, 60, 200, 100], [230, 60, 270, 100], [200, 100, 180, 140], [200, 100, 220, 140]].map(function (l) { return '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '"/>'; }).join("") + R`</g>` + [[160, 20, ""], [90, 60, "A"], [230, 60, ""], [200, 100, ""], [270, 100, "B"], [180, 140, "C"], [220, 140, "D"]].map(function (n) { return '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="9" fill="' + (n[2] ? "#ffa76b" : "#7fa8ff") + '"/><text x="' + n[0] + '" y="' + (n[1] + 25) + '" class="fg-note" text-anchor="middle">' + n[2] + "</text>"; }).join("") + R`</svg>`, caption: "Complete tree: lengths 1, 2, 3, 3 → 2⁻¹ + 2⁻² + 2⁻³ + 2⁻³ = 1." },
                html: h.thm("Kraft inequality", R`For instantaneous binary codes: \[\sum_{k=1}^{K}2^{-l_k} \le 1,\] with equality if the tree is complete (all non-leaf nodes have 2 children). For a D-ary code: \(\sum_k D^{-l_k} \le 1\).`) +
                  h.why(R`Let \(l_{\max}\) = longest codeword. A full tree to depth \(l_{\max}\) has \(2^{l_{\max}}\) leaves. A codeword (leaf) at depth \(l_k\) "eliminates" the \(2^{l_{\max} - l_k}\) full-tree leaves below it, and each full-tree leaf is eliminated by at most one codeword (its unique ancestor). So \(\sum_k 2^{l_{\max} - l_k} \le 2^{l_{\max}}\); divide by \(2^{l_{\max}}\).`) },
              { title: "Shannon's source coding theorem", fig: { type: "flow", steps: ["\\(E(l) - H_X = \\sum p_k\\log\\frac{p_k}{2^{-l_k}}\\)", "= relative entropy of \\(p\\) and \\(q_k = 2^{-l_k}\\)", "\\(\\ge 0\\)", "\\(E(l) \\ge H_X\\)"] },
                html: h.thm("Shannon's source coding theorem", R`<ol><li>The minimum average codeword length = the entropy of \(X\): \(E(l) \ge H_X\) (base-2 logs).</li><li>The most efficient code has \(l_k = \log_2(1/p_k)\): word lengths proportional to the log of their inverse probabilities. \(E(l) = H_X\) iff \(p_k = 2^{-l_k}\) for all \(k\).</li></ol>Otherwise \(H_X \le E(l)_{\text{best}} &lt; H_X + 1\).`) +
                  R`<p>Consequences: (1) bits of information in \(X\) = entropy of \(X\). (2) A maximally efficient code (\(E(l) = H_X\)) can always be found when all \(p_k\) are powers of 2.</p>` +
                  h.why(R`Assume a complete tree. \(E(l) - H_X = \sum p_kl_k + \sum p_k\log p_k = \sum p_k(\log p_k - \log 2^{-l_k}) = \sum p_k\log\frac{p_k}{2^{-l_k}}\), the relative entropy between \(p\) and \(q_k = 2^{-l_k}\). Kraft (with equality for a complete tree) makes the \(q_k\) legitimate probabilities, so it's \(\ge 0\), with equality iff \(p_k = 2^{-l_k}\).`) },
              { title: "Huffman's algorithm", fig: { type: "grid", colLabels: ["Symbol", "p", "Code", "Length"], rows: [["A", "0.10", "000", "3"], ["B", "0.30", "01", "2"], ["C", "0.25", "10", "2"], ["D", "0.20", "11", "2"], ["E", "0.15", "001", "3"]] },
                html: R`<p>At every step, <b>combine the two nodes with the smallest sums</b>, then read codes from the root (0 = left, 1 = right).</p>`,
                steps: [R`<b>Slides' example.</b> PMF {A 0.1, B 0.3, C 0.25, D 0.2, E 0.15}.`, R`Combine A + E = 0.25. Then C + D = 0.45 (D = 0.2 with one of the 0.25s). Then (AE) + B = 0.55. Then 0.55 + 0.45 = 1.`, R`Codes: A = 000, E = 001, B = 01, C = 10, D = 11.`, R`\(E(l) = 3(0.1) + 2(0.3) + 2(0.25) + 2(0.2) + 3(0.15) = 2.25\) bits. \(H_X \approx 2.23\) bits. So \(H \le E(l) &lt; H + 1\) ✓.`] }
            ],
            remember: [R`Instantaneous code: each word decodable as soon as it ends (leaves of a tree).`, R`Kraft: \(\sum_k 2^{-l_k} \le 1\) (= 1 for a complete tree); D-ary: \(\sum D^{-l_k} \le 1\). ✍️`, R`Source coding: \(E(l) \ge H_X\), equality iff \(l_k = \log_2(1/p_k)\); best code has \(H_X \le E(l) &lt; H_X + 1\). ✍️`, R`Huffman: repeatedly merge the two smallest.`],
            check: [
              Q(R`Can a binary instantaneous code have lengths 1, 1, 2?`, R`No: \(2^{-1} + 2^{-1} + 2^{-2} = 1.25 &gt; 1\)`, [R`Yes, always`, R`Yes, if the tree is complete`, R`Only for D = 3`], R`Kraft is violated.`),
              Q(R`\(p = (1/2, 1/4, 1/4)\). The optimal codeword lengths are…`, "1, 2, 2", ["2, 2, 2", "1, 1, 2", "1, 2, 3"], R`\(\log_2(1/p_k)\); powers of 2, so \(E(l) = H = 1.5\).`),
              TF(R`The expected length of any instantaneous binary code is at least the entropy in bits.`, true, R`Shannon's source coding theorem.`),
              Q(R`The proof of \(E(l) \ge H_X\) rewrites \(E(l) - H_X\) as…`, R`a relative entropy between \(p_k\) and \(2^{-l_k}\)`, [R`a variance`, R`a mutual information`, R`\(\sum 2^{-l_k} - 1\)`], R`\(\sum p_k\log\frac{p_k}{2^{-l_k}}\).`),
              TF(R`A code achieving \(E(l) = H_X\) exactly can always be found, for any PMF.`, false, R`Only when all \(p_k\) are powers of 2; otherwise \(E(l) &lt; H + 1\).`),
              Q(R`In Huffman coding you repeatedly combine…`, "the two nodes with the smallest probabilities", ["the two largest", "the smallest and largest", "adjacent symbols alphabetically"], R`Smallest sums first.`)
            ] },

          { id: "joint", title: "Conditional and joint entropy", goal: "Define H_{X|Y}, H_{X,Y}, and derive H_{X,Y} = H_Y + H_{X|Y}.",
            pages: [
              { title: "Conditional entropy", fig: { type: "flow", steps: ["\\(H_{X|Y=y}\\) for each y", "weight by \\(P(y)\\)", "\\(H_{X|Y}\\)"] },
                html: h.def("Conditional entropy", R`Given a particular value: \(H_{X|Y=y} = -\sum_x P(x \mid Y = y)\log P(x \mid Y = y)\). Given the random variable \(Y\): \[H_{X|Y} = \sum_y P(y)H_{X|Y=y} = -\sum_y\sum_x P(x,y)\log P(x \mid y) = -\sum_y\sum_x P(x,y)\log\frac{P(x,y)}{P(y)}.\]`) +
                  R`<p>\(H_{X|Y} = 0 \iff\) the value of \(X\) is completely determined by \(Y\). If \(X, Y\) are independent: \(H_{X|Y} = H_X\) and \(H_{Y|X} = H_Y\) (knowing \(Y\) leaves the uncertainty of \(X\) intact). In general \(H_{X|Y} \ne H_{Y|X}\).</p>` },
              { title: "Joint entropy and the chain rule", fig: { type: "html", html: R`<div class="formula">\[H_{X,Y} = H_Y + H_{X|Y} = H_X + H_{Y|X}\]</div><p class="fig-cap">Uncertainty in X and Y = uncertainty in Y + uncertainty remaining in X when Y is known.</p>` },
                html: h.def("Joint entropy", R`\(H_{X,Y} = -\sum_x\sum_y P(x,y)\log P(x,y)\).`) +
                  h.why(R`\(H_{X|Y} = -\sum\sum P(x,y)\log\frac{P(x,y)}{P(y)} = -\sum\sum P(x,y)\log P(x,y) + \sum_y\sum_x P(x,y)\log P(y)\). Using \(\sum_x P(x,y) = P(y)\), the second term is \(\sum_y P(y)\log P(y) = -H_Y\). So \(H_{X|Y} = H_{X,Y} - H_Y\).`) }
            ],
            remember: [R`\(H_{X|Y} = \sum_y P(y)H_{X|Y=y} = -\sum\sum P(x,y)\log P(x \mid y)\). ✍️`, R`\(H_{X,Y} = -\sum\sum P(x,y)\log P(x,y) = H_Y + H_{X|Y}\). ✍️`, R`Independent: \(H_{X|Y} = H_X\). Determined: \(H_{X|Y} = 0\). In general \(H_{X|Y} \ne H_{Y|X}\).`],
            check: [
              Q(R`\(H_X = 2\), \(H_{X,Y} = 3.5\). \(H_{Y|X} = ?\)`, "1.5", ["5.5", "1.75", "2"], R`\(H_{X,Y} = H_X + H_{Y|X}\).`),
              TF(R`If \(X\) is a function of \(Y\), then \(H_{X|Y} = 0\).`, true, R`Knowing \(Y\) determines \(X\).`),
              TF(R`\(H_{X|Y} = H_{Y|X}\) in general.`, false, R`Only \(I(X;Y)\) is symmetric.`),
              Q(R`\(X, Y\) independent, \(H_X = 1\), \(H_Y = 2\). \(H_{X,Y} = ?\)`, "3", ["2", "1", "0"], R`\(H_Y + H_{X|Y} = 2 + 1\).`)
            ] },

          { id: "mutual", title: "Mutual information", goal: "Define I(X;Y) and know every identity for it.",
            pages: [
              { title: "How much X and Y share", fig: { type: "venn", sets: ["X", "Y"], shade: ["XY"], caption: "Left circle H(X), right circle H(Y). Overlap = I(X;Y); left-only = H(X|Y); right-only = H(Y|X); union = H(X,Y)." },
                html: h.def("Mutual information", R`Discrete: \[I(X;Y) = \sum_y\sum_x P(x,y)\log\frac{P(x,y)}{P(x)P(y)} = H(P_{X,Y}\,;\,P_XP_Y).\] Jointly continuous: \(I(X;Y) = \iint f_{X,Y}(x,y)\log\frac{f_{X,Y}(x,y)}{f_X(x)f_Y(y)}dx\,dy\).`) +
                  R`<p>It quantifies statistical dependence: how much information they share; how much each provides about, or reduces the uncertainty (entropy) of, the other. It is the KL divergence between the true joint \(P(x,y)\) and the independent model \(P(x)P(y)\).</p>` },
              { title: "The identities", fig: { type: "html", html: R`<div class="formula">\[\begin{aligned} I(X;Y) &= H_X - H_{X|Y} = H_Y - H_{Y|X} \\ &= H_X + H_Y - H_{X,Y} \\ &= H_{X,Y} - H_{X|Y} - H_{Y|X}\end{aligned}\]</div>` },
                html: h.why(R`\(I = \sum\sum P(x,y)\log\frac{P(x \mid y)}{P(x)} = -\sum\sum P(x,y)\log P(x) + \sum\sum P(x,y)\log P(x \mid y) = H_X - H_{X|Y}\): reduction in uncertainty about \(X\) due to \(Y\). The other forms follow from \(H_{X,Y} = H_Y + H_{X|Y}\).`) +
                  R`<ul><li>\(X\) independent of \(Y\): \(H_{X|Y} = H_X \Rightarrow I(X;Y) = 0\).</li><li>\(X\) completely dependent on \(Y\): \(H_{X|Y} = 0 \Rightarrow I(X;Y) = H_X\).</li><li>In general \(H_{X|Y} \ne H_{Y|X}\), but mutual information is <b>symmetric</b>: \(I(X;Y) = I(Y;X)\).</li><li>\(I(X;X) = H_X - H_{X|X} = H_X - 0 = H_X\): entropy = self-information.</li></ul>` +
                  h.fix(R`The slide writes \(I(X;X) = H_X + H_{X|X}\). It should be \(H_X - H_{X|X}\); the result \(H_X\) is the same because \(H_{X|X} = 0\).`) }
            ],
            remember: [R`\(I(X;Y) = \sum\sum P(x,y)\log\frac{P(x,y)}{P(x)P(y)} = D(P_{XY}\|P_XP_Y)\). ✍️`, R`\(I = H_X - H_{X|Y} = H_Y - H_{Y|X} = H_X + H_Y - H_{X,Y}\). ✍️`, R`Symmetric; ≥ 0; = 0 iff independent; \(I(X;X) = H_X\).`],
            check: [
              Q(R`\(H_X = 3\), \(H_Y = 2\), \(H_{X,Y} = 4\). \(I(X;Y) = ?\)`, "1", ["5", "9", "2"], R`\(H_X + H_Y - H_{X,Y}\).`),
              TF(R`Mutual information is symmetric: \(I(X;Y) = I(Y;X)\).`, true, R`Even though \(H_{X|Y} \ne H_{Y|X}\).`),
              Q(R`If \(X\) and \(Y\) are independent, \(I(X;Y) = ?\)`, "0", [R`\(H_X\)`, R`\(H_X + H_Y\)`, "1"], R`\(\log\frac{P(x)P(y)}{P(x)P(y)} = 0\).`),
              Q(R`\(I(X;X) = ?\)`, R`\(H_X\)`, ["0", R`\(2H_X\)`, R`\(H_X^2\)`], R`\(H_X - H_{X|X}\) and \(H_{X|X} = 0\).`),
              Q(R`Mutual information is the KL divergence between…`, R`\(P(x,y)\) and \(P(x)P(y)\)`, [R`\(P(x)\) and \(P(y)\)`, R`\(P(x \mid y)\) and \(P(y \mid x)\)`, R`\(P(x,y)\) and the uniform PMF`], R`True joint vs the independence model.`),
              TF(R`Mutual information can be negative.`, false, R`It's a KL divergence, so ≥ 0.`)
            ] }
        ],
        cards: [
          [R`Define instantaneous decodability`, R`Each codeword can be uniquely decoded from the data stream as soon as it ends.`],
          [R`Expected codeword length`, R`\(E(l) = \sum_k p_kl_k\)`],
          [R`State the Kraft inequality`, R`Instantaneous binary code: \(\sum_k 2^{-l_k} \le 1\) (= 1 if the tree is complete). D-ary: \(\sum_k D^{-l_k} \le 1\).`],
          [R`Kraft proof idea`, R`A codeword at depth \(l_k\) eliminates \(2^{l_{\max} - l_k}\) of the \(2^{l_{\max}}\) full-tree leaves; no leaf is eliminated twice.`],
          [R`State Shannon's source coding theorem`, R`Minimum average codeword length = \(H_X\): \(E(l) \ge H_X\), equality iff \(l_k = \log_2(1/p_k)\). Best code: \(H_X \le E(l) &lt; H_X + 1\).`],
          [R`Source coding proof idea`, R`\(E(l) - H_X = \sum p_k\log\frac{p_k}{2^{-l_k}}\) = relative entropy (Kraft makes \(2^{-l_k}\) a PMF) ≥ 0.`],
          [R`When can a code reach \(E(l) = H_X\) exactly?`, R`When all \(p_k\) are powers of 2.`],
          [R`Huffman algorithm`, R`At every step combine the two nodes with minimal sum; read codes from the root.`],
          [R`Define conditional entropy \(H_{X|Y}\)`, R`\(\sum_y P(y)H_{X|Y=y} = -\sum_y\sum_x P(x,y)\log P(x \mid y)\).`],
          [R`Define joint entropy`, R`\(H_{X,Y} = -\sum_x\sum_y P(x,y)\log P(x,y)\)`],
          [R`Chain rule for entropy`, R`\(H_{X,Y} = H_Y + H_{X|Y} = H_X + H_{Y|X}\).`],
          [R`\(H_{X|Y} = 0\) means?`, R`\(X\) is completely determined by \(Y\).`],
          [R`Define mutual information`, R`\(I(X;Y) = \sum_x\sum_y P(x,y)\log\frac{P(x,y)}{P(x)P(y)}\).`],
          [R`Mutual information identities`, R`\(H_X - H_{X|Y} = H_Y - H_{Y|X} = H_X + H_Y - H_{X,Y} = H_{X,Y} - H_{X|Y} - H_{Y|X}\).`],
          [R`Mutual information as a KL divergence`, R`\(I(X;Y) = D(P(x,y)\,\|\,P(x)P(y))\).`],
          [R`\(I(X;Y)\) if independent / if X determined by Y`, R`0 / \(H_X\).`],
          [R`\(I(X;X)\)`, R`\(H_X\) (entropy = self-information).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "diffent", title: "Differential entropy", goal: "Define it, compute it for a Gaussian, know how it differs from entropy.",
            pages: [
              { title: "Entropy for continuous RVs", fig: { type: "plot", x: [0.1, 4], y: [-1, 3], fns: [{ f: function (s) { return Math.log(Math.sqrt(2 * Math.PI * Math.E) * s); } }], hlines: [[0, ""]], xticks: [0.1, 1, 2, 3, 4], yticks: [-1, 0, 1, 2, 3], xl: "σ", yl: "H (nats), Gaussian", caption: "ln(√(2πe) σ): negative for σ < 1/√(2πe) ≈ 0.24." },
                html: R`<p>For a continuous RV every exact outcome is maximally uncertain, so entropy can't be defined as for discrete RVs. Instead:</p>` +
                  h.def("Differential entropy", R`\[H_X = -\int_{-\infty}^\infty f_X(x)\ln f_X(x)\,dx = E(-\ln f_X(X)),\] the integral running only where \(f_X(x) &gt; 0\) (\(f\ln f = 0\) where \(f = 0\)). Relative entropy: \(H(f_X; f_Y) = \int f_X(x)\ln\frac{f_X(x)}{f_Y(x)}dx\).`) +
                  R`<p>Gaussian: \(E(-\ln f_X) = \ln(\sqrt{2\pi}\sigma) + \frac{E[(x - \mu)^2]}{2\sigma^2} = \ln(\sqrt{2\pi}\sigma) + \frac12\), so</p>` + h.F(R`H_{X \sim \text{Gaussian}} = \ln\big(\sqrt{2\pi e}\,\sigma\big)`) + R`<p>Higher variance → higher differential entropy.</p>` },
              { title: "How it differs from entropy", fig: { type: "tiles", items: [["can be < 0", "", ""], ["units", "depend on the units of X", ""], ["no clear", "information interpretation", ""], ["changes", "under scaling", "h(aX) = h(X) + ln|a|"]] },
                html: R`<ul><li>D.E. <b>can be negative</b>.</li><li>Its value depends on the units (dimensions) of the underlying quantity.</li><li>It does not have a clear interpretation in terms of information.</li><li>But it shares many mathematical properties with entropy and can often be used the same way.</li></ul>` +
                  h.fix(R`The slide says "an invertible function of \(X\) has the same D.E. as \(X\) (e.g. \(Y = 2X\))". That's true for <b>discrete</b> entropy, not differential entropy. \(f_Y(y) = \frac12 f_X(y/2)\) gives \(H_Y = H_X + \ln 2\); in general \(h(aX) = h(X) + \ln|a|\). Check with the Gaussian: \(\ln(\sqrt{2\pi e}\cdot 2\sigma) = \ln(\sqrt{2\pi e}\sigma) + \ln 2\).`) }
            ],
            remember: [R`\(H_X = -\int f_X\ln f_X\,dx\). Gaussian: \(\ln(\sqrt{2\pi e}\,\sigma)\). ✍️`, R`D.E. can be negative, depends on units, has no clear information meaning.`, R`\(h(aX) = h(X) + \ln|a|\) (slide's "same D.E." claim is wrong).`],
            check: [
              TF(R`Differential entropy can be negative.`, true, R`E.g. a narrow Gaussian or uniform on \([0, 1/2]\): \(\ln(1/2) &lt; 0\).`),
              Q(R`Uniform on \([0, a]\): differential entropy = ?`, R`\(\ln a\)`, [R`\(\ln(1/a)\)`, R`\(a\)`, R`\(\log_2 a + 1\)`], R`\(-\int_0^a \frac1a\ln\frac1a dx = \ln a\).`),
              TF(R`\(Y = 2X\) has the same differential entropy as \(X\).`, false, R`\(h(2X) = h(X) + \ln 2\). (The slide states otherwise; it's wrong.)`),
              Q(R`Differential entropy of a Gaussian with std σ:`, R`\(\ln(\sqrt{2\pi e}\,\sigma)\)`, [R`\(\ln(\sqrt{2\pi}\,\sigma)\)`, R`\(\frac12\ln\sigma\)`, R`\(\sigma\sqrt{2\pi e}\)`], R`\(\ln(\sqrt{2\pi}\sigma) + \frac12\).`)
            ] },

          { id: "maxent", title: "Maximum entropy method", goal: "Constraints E[g(X)] = r ⇒ p_k = c e^{−λg(x_k)}; know the special cases.",
            pages: [
              { title: "Assume the least, given the constraints", fig: { type: "grid", colLabels: ["Constraint", "Max-entropy distribution"], rows: [["none, N outcomes", "uniform, p_k = 1/N"], ["S_X = {0, 1, …}, E[X] = m", "geometric, p_k = (1 − α)α^k, α = m/(m+1)"], ["continuous S_X ≥ 0, E[X] = m", "exponential λe^{−λx}"], ["continuous on ℝ, Var[X] = σ²", "Gaussian"]] },
                html: R`<p>Given \(X\) with unknown PMF \(p_k\) and a constraint \(E[g(X)] = r\) ①, estimate \(p_k\) so the entropy of \(X\) is maximized. The maximum entropy distribution is the one that assumes the least given the constraints.</p>` +
                  h.thm("Maximum entropy PMF", R`\(p_k = c\,e^{-\lambda g(x_k)}\) is the maximum entropy PMF, with \(c, \lambda\) chosen to satisfy ① and \(\sum_k p_k = 1\). With \(n\) constraints \(E[g_i(X)] = r_i\): \(p_k = c\,e^{-\lambda_1g_1(x_k) - \cdots - \lambda_ng_n(x_k)}\). Continuous: \(f_X(x) = c\,e^{-\lambda_1g_1(x) - \cdots - \lambda_ng_n(x)}\).`) +
                  h.why(R`First, \(H_X(p) = -\sum p_k\ln(ce^{-\lambda g(x_k)}) = -\ln c + \lambda\sum p_kg(x_k) = -\ln c + \lambda r\). Now let any \(q \ne p\) satisfy ①: \[0 \le H(q;p) = \sum_k q_k\ln\frac{q_k}{p_k} = \sum q_k[\ln q_k - \ln c + \lambda g(x_k)] = -H_X(q) - \ln c + \lambda r = H_X(p) - H_X(q).\] So \(H_X(p) \ge H_X(q)\): no distribution satisfying ① has higher entropy. Note the \(g_i\) may be moments, so ME gives PMF/PDF estimates when some moments are known.`) +
                  h.fix(R`Gaussian case: with \(g(x) = (x - m)^2\), \(f_X(x) = ce^{-\lambda(x - m)^2}\) needs \(\lambda = \frac{1}{2\sigma^2}\) (the slide writes \(1/\sigma^2\)) and \(c = 1/\sqrt{2\pi\sigma^2}\).`) }
            ],
            remember: [R`ME with constraints \(E[g_i(X)] = r_i\): \(p_k = c\,e^{-\sum_i\lambda_ig_i(x_k)}\). ✍️`, R`Proof: \(0 \le H(q;p) = H_X(p) - H_X(q)\).`, R`No constraint → uniform; mean on {0,1,…} → geometric; mean on [0, ∞) → exponential; variance on ℝ → Gaussian.`],
            check: [
              Q(R`Max-entropy continuous distribution on \([0, \infty)\) with a given mean:`, "exponential", ["uniform", "Gaussian", "Pareto"], R`\(ce^{-\lambda x}\) with \(g(x) = x\).`),
              Q(R`Max-entropy distribution on \(\mathbb R\) with a given variance:`, "Gaussian", ["exponential", "uniform", "Cauchy"], R`\(g(x) = (x - m)^2\).`),
              TF(R`With no constraints and \(N\) outcomes, the maximum entropy PMF is uniform.`, true, R`\(H \le \ln N\), equality iff uniform.`),
              Q(R`The ME proof shows \(H(q;p) = ?\) for any \(q\) satisfying the constraint`, R`\(H_X(p) - H_X(q)\)`, [R`\(H_X(q) - H_X(p)\)`, R`\(\lambda r\)`, R`\(0\)`], R`And \(H(q;p) \ge 0\).`)
            ] },

          { id: "cross", title: "Cross entropy", goal: "Why minimizing KL over q = minimizing −Σ p ln q.",
            pages: [
              { title: "Fitting q to p", fig: { type: "flow", steps: ["min over q of \\(D(p\\|q)\\)", "\\(= \\sum p\\ln p - \\sum p\\ln q\\)", "first term has no q", "min \\(-\\sum p_k\\ln q_k\\) = cross entropy"] },
                html: h.def("Cross entropy", R`\(-\sum_{k=1}^{K}p_k\ln q_k\). Used to find a PMF \(q\) that estimates the original PMF \(p\) very well; "very well" is measured by KL divergence, and since \(\sum p_k\ln p_k\) doesn't depend on \(q\), minimizing \(D(p\|q)\) = minimizing the cross entropy.`) +
                  R`<p>If \(p\) and \(q\) are Bernoulli:</p>` + h.F(R`-\sum_{k=0}^{1}p_k\ln q_k = -\big[(1 - p_1)\ln(1 - q_1) + p_1\ln q_1\big]`) + R`<p>This is the loss function in machine learning and logistic regression.</p>` }
            ],
            remember: [R`Cross entropy \(-\sum p_k\ln q_k = H_X + D(p\|q)\).`, R`Minimizing it over \(q\) = minimizing KL; Bernoulli case = log loss.`],
            check: [
              TF(R`Minimizing cross entropy over \(q\) is equivalent to minimizing \(D(p\|q)\) over \(q\).`, true, R`They differ by \(H_X\), which doesn't depend on \(q\).`),
              Q(R`Cross entropy \(-\sum p_k\ln q_k\) equals…`, R`\(H_X + D(p\|q)\)`, [R`\(H_X - D(p\|q)\)`, R`\(D(q\|p)\)`, R`\(I(X;Y)\)`], R`\(-\sum p\ln q = -\sum p\ln p + \sum p\ln(p/q)\).`),
              TF(R`Cross entropy can be smaller than the entropy \(H_X\).`, false, R`It's \(H_X\) plus a nonnegative KL term.`)
            ] }
        ],
        cards: [
          [R`Define differential entropy`, R`\(H_X = -\int f_X(x)\ln f_X(x)dx = E(-\ln f_X(X))\).`],
          [R`Differential entropy of a Gaussian`, R`\(\ln(\sqrt{2\pi e}\,\sigma)\)`],
          [R`Ways differential entropy differs from entropy`, R`Can be negative; depends on units; no clear information meaning; changes under scaling \(h(aX) = h(X) + \ln|a|\).`],
          [R`State the maximum entropy result`, R`Constraints \(E[g_i(X)] = r_i\) ⇒ ME PMF \(p_k = c\,e^{-\lambda_1g_1(x_k) - \dots - \lambda_ng_n(x_k)}\), \(c, \lambda_i\) fit the constraints and normalization.`],
          [R`ME proof idea`, R`For any \(q\) meeting the constraint, \(0 \le H(q;p) = H_X(p) - H_X(q)\).`],
          [R`ME special cases`, R`None → uniform; mean on {0,1,…} → geometric; mean on [0,∞) → exponential; variance on ℝ → Gaussian.`],
          [R`Define cross entropy`, R`\(-\sum_k p_k\ln q_k\); minimizing it over \(q\) = minimizing \(D(p\|q)\).`]
        ]
      }
    }
  });
})();
