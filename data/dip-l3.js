/* DIP Lecture 3: Intensity Transformations & Spatial Filtering (lecture3-2026.pdf, G&W ch. 3).
   T1: negative/log/gamma, histogram equalization (discrete, worked), histogram matching (discrete, worked),
       correlation vs convolution, smoothing (box/weighted/median), Laplacian + unsharp/highboost, gradient/Sobel.
   T2: piecewise-linear + bit planes, continuous equalization/matching, 1st vs 2nd derivative behavior, kernel facts.
   T3: local histogram + statistics, Roberts, Gaussian kernel details, combined methods.
   Note: the matching slides list s4 = 7, but the equalization slide (same data) gives s4 = 6.23 → 6; we teach 6
   (it matches the slide's own "Actual" column). Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  var NK = [790, 1023, 850, 656, 329, 245, 122, 81];
  var HEQ_ROWS = [[0, 790, ".19", ".19", "1.33", "1"], [1, 1023, ".25", ".44", "3.08", "3"], [2, 850, ".21", ".65", "4.55", "5"], [3, 656, ".16", ".81", "5.67", "6"], [4, 329, ".08", ".89", "6.23", "6"], [5, 245, ".06", ".95", "6.65", "7"], [6, 122, ".03", ".98", "6.86", "7"], [7, 81, ".02", "1.00", "7.00", "7"]];
  var HEQ_COLS = ["r<sub>k</sub>", "n<sub>k</sub>", "p<sub>r</sub>(r<sub>k</sub>)", "running sum", "s<sub>k</sub> = 7 × sum", "round"];
  var M_ROWS = [[0, "0", "0", "0.00", "0"], [1, "0", "0", "0.00", "0"], [2, "0", "0", "0.00", "0"], [3, ".15", ".15", "1.05", "1"], [4, ".20", ".35", "2.45", "2"], [5, ".30", ".65", "4.55", "5"], [6, ".20", ".85", "5.95", "6"], [7, ".15", "1.00", "7.00", "7"]];

  Course.lecture("dip", {
    id: "l3", n: 3, title: "Intensity transformations and spatial filtering",
    blurb: "Gamma/log/negative, histogram equalization and matching (the big homework problems), correlation vs convolution, smoothing, Laplacian, unsharp masking, Sobel.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "point", title: "Negative, log and gamma", goal: "Know what each curve does to dark and bright pixels, and compute s from r.",
            pages: [
              { title: "s = T(r): one pixel in, one pixel out", fig: { type: "plot", x: [0, 1], y: [0, 1], xl: "input r", yl: "output s", xticks: [[0, "0"], [1, "L−1"]], yticks: [[0, "0"], [1, "L−1"]], fns: [{ f: function (r) { return 1 - r; }, label: "negative", lx: 0.15 }, { f: function (r) { return Math.log(1 + 255 * r) / Math.log(256); }, label: "log", lx: 0.08 }, { f: function (r) { return r; }, label: "identity", color: "#6a7385", dash: true, lx: 0.8 }, { f: function (r) { return Math.pow(r, 3); }, label: "γ = 3", lx: 0.72 }] },
                html: R`<p>Lecture 3 works in the <b>spatial domain</b>: directly on pixel values (Lecture 4 is the <b>transform domain</b>). The general form is \(g(x,y) = T[f(x,y)]\), where \(T\) works on a neighborhood of \((x,y)\).</p>
                <p>When the neighborhood is just one pixel (1×1), \(T\) is an <b>intensity (gray-level) transformation</b>: \(s = T(r)\), with \(r\) the input value and \(s\) the output. Every pixel with the same \(r\) gets the same \(s\).</p>` },
              { title: "Negative and log", fig: { type: "img", panels: [["Original", []], ["Negative s = L−1−r", ["neg"]], ["Dark original", [], "dark"], ["Log of the dark one", ["log"], "dark"]] },
                html: h.F(R`\text{negative: } s = L - 1 - r \qquad\qquad \text{log: } s = c\log(1 + r)`) +
                  R`<ul><li><b>Negative</b>: flips black and white. Good for seeing white or gray detail in large dark areas (e.g. a mammogram). No detail is lost or added.</li>
                  <li><b>Log</b>: <b>expands dark values</b> and <b>compresses bright values</b>. Its classic use is displaying a <b>Fourier spectrum</b>, whose values range from 0 to millions: without the log you'd see one bright dot. The \(1 +\) keeps \(\log 0\) out.</li></ul>
                  <p>Worked: \(L = 256\), \(r = 100\): negative \(s = 255 - 100 = 155\).</p>` },
              { title: "Gamma (power law): s = c·rᵞ", fig: { type: "gamma" },
                html: R`<p>Drag γ. With intensities normalized to [0, 1]:</p>
                <ul><li><b>γ &lt; 1</b>: curve bows <b>up</b>. Maps a <b>narrow range of dark</b> inputs to a <b>wide range</b> of outputs. Image gets brighter; dark detail appears. (Same idea as log.)</li>
                <li><b>γ &gt; 1</b>: curve bows <b>down</b>. The opposite: spreads the bright values, darkens the image. Fixes a washed-out image.</li>
                <li>γ = 1 (and c = 1): identity.</li></ul>` +
                  h.key(R`Dark image (detail hidden in shadows, like the MRI spine on the slide) → use <b>γ &lt; 1</b> (the slide used 0.6, 0.4, 0.3). Washed-out bright image → use <b>γ &gt; 1</b>.`),
                steps: [R`<b>Problem.</b> 8-bit image, \(c = 1\) on normalized values. What does \(r = 64\) become with \(\gamma = 0.5\)? With \(\gamma = 2\)?`, R`Normalize: \(64 / 255 \approx 0.251\).`, R`\(\gamma = 0.5\): \(0.251^{0.5} = 0.501\) → \(\times 255 \approx 128\). Brighter.`, R`\(\gamma = 2\): \(0.251^2 = 0.063\) → \(\times 255 \approx 16\). Darker.`, R`If the problem gives \(s = c r^\gamma\) without normalizing, pick \(c\) so that \(r = L-1\) maps to \(L-1\): \(c = (L-1)^{1-\gamma}\). Same answer.`] }
            ],
            remember: [R`Negative \(s = L-1-r\). Log \(s = c\log(1+r)\): expands dark, compresses bright (used to display spectra). 📝`, R`Gamma \(s = cr^\gamma\): γ &lt; 1 brightens / expands dark range; γ &gt; 1 darkens / expands bright range. 📝`, R`Intensity transforms are 1×1-neighborhood spatial operations: \(s = T(r)\).`],
            check: [
              Q(R`An MRI is too dark and its detail is hidden in the dark range. Which gamma helps?`, "γ < 1", ["γ > 1", "γ = 1", "A negative transform"], "γ < 1 expands the dark range."),
              Q(R`8-bit image: what is the negative of r = 30?`, "225", ["30", "226", "−30"], R`\(s = L-1-r = 255-30\).`),
              TF(R`The log transformation compresses the dynamic range of bright values, which is why it is used to display Fourier spectra.`, true, "It expands dark values and compresses bright ones."),
              TF(R`A gamma transformation with γ > 1 maps a narrow range of dark input values to a wide range of output values.`, false, "That's γ < 1. γ > 1 does the opposite."),
              Q(R`Normalized input r = 0.81 with γ = 0.5 and c = 1 gives s = ?`, "0.9", ["0.656", "0.405", "0.81"], R`\(\sqrt{0.81} = 0.9\).`)
            ] },

          { id: "equalize", title: "Histogram equalization (discrete), step by step", goal: "Solve the classic table problem without thinking.",
            pages: [
              { title: "What a histogram is", fig: { type: "bars", vals: [0.19, 0.25, 0.21, 0.16, 0.08, 0.06, 0.03, 0.02], labels: ["0", "1", "2", "3", "4", "5", "6", "7"], xl: "r_k", yl: "p_r(r_k)", caption: "The 3-bit 64×64 image from the slides: mostly dark." },
                html: h.F(R`h(r_k) = n_k \qquad\qquad p(r_k) = \frac{n_k}{MN}`) +
                  R`<p>\(n_k\) = number of pixels with intensity \(r_k\). The <b>unnormalized</b> histogram is just the counts. The <b>normalized</b> histogram divides by the total number of pixels \(MN\), so it adds up to 1 and works like a probability (an estimate of the PDF).</p>
                  <p>Shape tells you the look: bunched left = <b>dark</b>, bunched right = <b>bright</b>, narrow in the middle = <b>low contrast</b>, spread over the whole range = <b>high contrast</b>.</p>` +
                  h.key(R`A histogram says <b>how many</b> pixels have each value, not <b>where</b> they are. Two very different images can have the same histogram.`) },
              { title: "The formula", fig: { type: "flow", steps: ["n<sub>k</sub>", "÷ MN", "p<sub>r</sub>(r<sub>k</sub>)", "running sum (CDF)", "× (L−1)", "round", "s<sub>k</sub>"], hi: 6 },
                html: h.F(R`s_k = T(r_k) = (L-1)\sum_{j=0}^{k} p_r(r_j) = \frac{L-1}{MN}\sum_{j=0}^{k} n_j, \qquad k = 0, 1, \dots, L-1`) +
                  R`<p>In words: <b>s for level k = (L − 1) × (fraction of pixels at or below k)</b>, rounded to the nearest integer. That's the scaled cumulative histogram (CDF).</p>
                  <p>Why it works: dark levels with lots of pixels make the CDF climb fast, so they get pushed apart over the whole range. The result has <b>higher contrast</b>, and it's <b>automatic</b> (no parameters) and <b>data dependent</b>.</p>` },
              { title: "Worked: the 3-bit, 64 × 64 example", fig: { type: "grid", colLabels: HEQ_COLS, rows: HEQ_ROWS, hi: { "0,5": "a", "1,5": "a", "2,5": "a", "3,5": "a", "4,5": "a", "5,5": "a", "6,5": "a", "7,5": "a" }, small: true },
                html: R`<p>\(L = 8\) (3 bits), \(MN = 64 \times 64 = 4096\). Given \(n_k\), find the transformation and the new histogram.</p>`,
                steps: [
                  R`<b>Step 1: p.</b> Divide each count by 4096: \(790/4096 = 0.19\), \(1023/4096 = 0.25\), … (third column).`,
                  R`<b>Step 2: running sum.</b> 0.19, 0.19+0.25 = 0.44, 0.65, 0.81, 0.89, 0.95, 0.98, 1.00.`,
                  R`<b>Step 3: × (L − 1) = × 7.</b> \(s_0 = 7(0.19) = 1.33\), \(s_1 = 7(0.44) = 3.08\), 4.55, 5.67, 6.23, 6.65, 6.86, 7.00.`,
                  R`<b>Step 4: round.</b> \(s = 1, 3, 5, 6, 6, 7, 7, 7\). That list <b>is</b> the transformation: \(r_0 \to 1\), \(r_1 \to 3\), \(r_2 \to 5\), \(r_3 \to 6\), \(r_4 \to 6\), \(r_5, r_6, r_7 \to 7\).`,
                  R`<b>Step 5: new histogram.</b> Add up the p's that landed on the same s: \(p_s(1) = 0.19\), \(p_s(3) = 0.25\), \(p_s(5) = 0.21\), \(p_s(6) = 0.16 + 0.08 = 0.24\), \(p_s(7) = 0.06 + 0.03 + 0.02 = 0.11\). All other levels: 0.`,
                  R`<b>Observations (T/F material):</b> only <b>5</b> distinct levels remain (levels merged), the result is <b>not flat</b>, and it now spans the full range 1…7. A perfectly flat histogram is rare in the discrete case.`
                ] },
              { title: "Your turn: the calculator", fig: { type: "histeq", counts: NK },
                html: R`<p>Change the counts to any homework numbers and check your table. Try counts that are already spread out evenly: equalization barely changes them.</p>` +
                  h.trap(R`"Discrete histogram equalization always produces a perfectly uniform histogram" is <b>false</b>. Only the continuous version gives an exactly uniform PDF.`) },
              { title: "Is equalization always good?", fig: { type: "img", panels: [["Low-contrast original", [], "low"], ["Equalized", ["eq"], "low"], ["Dark original", [], "dark"], ["Equalized", ["eq"], "dark"]] },
                html: R`<p>Usually it boosts contrast nicely. But it can also <b>over-enhance</b>: when a big chunk of pixels sits near 0 (like a dark background), the CDF jumps and equalization throws those values up the scale, giving a washed-out, grainy look. In those cases <b>histogram matching (specification)</b> is preferred, which is the next chunk.</p>` }
            ],
            remember: [R`\(h(r_k) = n_k\); \(p(r_k) = n_k/MN\) (sums to 1).`, R`\(s_k = (L-1)\sum_{j=0}^{k} p_r(r_j)\), then round. 📝`, R`Recipe: p → running sum → × (L−1) → round → merge p's that land on the same s. 📝`, R`Discrete result is not flat; levels can merge; fully automatic.`],
            check: [
              Q(R`L = 8, MN = 100. Counts \(n_0 \dots n_7\) = 40, 30, 10, 10, 5, 5, 0, 0. What is \(s_1\) (rounded)?`, "5", ["2", "4", "7"], R`\(7 \times (0.40 + 0.30) = 4.9 \to 5\).`),
              Q(R`Same image: what is \(s_0\)?`, "3", ["0", "2", "4"], R`\(7 \times 0.40 = 2.8 \to 3\).`),
              TF(R`After discrete histogram equalization, two different input levels can map to the same output level.`, true, "Rounding merges levels (r₃ and r₄ both went to 6)."),
              TF(R`Histogram equalization needs the user to choose a target histogram.`, false, "Equalization is automatic; choosing a target is histogram matching."),
              Q(R`In the slide example, how many distinct gray levels does the equalized image have?`, "5", ["8", "7", "3"], "Outputs 1, 3, 5, 6, 7."),
              Q(R`What does the running sum of \(p_r\) represent?`, "The cumulative distribution function (CDF)", ["The mean intensity", "The variance", "The derivative of the histogram"], "Equalization = (L − 1) × CDF.")
            ] },

          { id: "match", title: "Histogram matching (specification), step by step", goal: "Map r → s → z using the specified histogram.",
            pages: [
              { title: "The idea: go through the equalized image", fig: { type: "flow", steps: ["r", "T: equalize the input", "s", "G⁻¹: un-equalize the target", "z"], hi: [2], caption: "Both the input and the target histogram are equalized to the same s; then you go backwards through the target's equalization." },
                html: R`<p><b>Histogram matching</b> (specification) forces the output to have a histogram you <b>choose</b>, \(p_z(z)\). Equalization is the special case where the chosen histogram is flat.</p>
                <ol><li>Equalize the input: \(s_k = T(r_k) = (L-1)\sum_{j\le k} p_r(r_j)\).</li>
                <li>Equalize the <b>specified</b> histogram: \(G(z_q) = (L-1)\sum_{i \le q} p_z(z_i)\).</li>
                <li>For each \(s_k\), find the \(z_q\) whose \(G(z_q)\) is <b>closest</b> to \(s_k\): \(z_q = G^{-1}(s_k)\). (Tie → take the smallest.)</li>
                <li>Map \(r_k \to z_q\).</li></ol>` },
              { title: "Worked: matching the 3-bit example", fig: { type: "grid", colLabels: ["z<sub>q</sub>", "specified p<sub>z</sub>", "running sum", "G = 7 × sum", "round"], rows: M_ROWS, small: true },
                html: R`<p>Same input as before (so \(s = 1, 3, 5, 6, 6, 7, 7, 7\)). The specified histogram puts nothing at 0–2 and peaks at 5.</p>`,
                steps: [
                  R`<b>Step 1</b> (done last chunk): \(s_0 \dots s_7 = 1, 3, 5, 6, 6, 7, 7, 7\).`,
                  R`<b>Step 2: G.</b> Running sums of \(p_z\): 0, 0, 0, 0.15, 0.35, 0.65, 0.85, 1.00. Times 7: 0, 0, 0, 1.05, 2.45, 4.55, 5.95, 7.00. Round: \(G = 0, 0, 0, 1, 2, 5, 6, 7\).`,
                  R`<b>Step 3: invert G.</b> For each s, find the z whose G is closest:<br>\(s = 1\): \(G(z_3) = 1\) → \(z_3\).<br>\(s = 3\): \(G(z_4) = 2\) is off by 1, \(G(z_5) = 5\) is off by 2 → \(z_4\).<br>\(s = 5\) → \(z_5\). \(s = 6\) → \(z_6\). \(s = 7\) → \(z_7\).`,
                  R`<b>Step 4: chain them.</b> \(r_0 \to 3\), \(r_1 \to 4\), \(r_2 \to 5\), \(r_3 \to 6\), \(r_4 \to 6\), \(r_5, r_6, r_7 \to 7\).`,
                  R`<b>Resulting histogram:</b> \(p(3) = 0.19\), \(p(4) = 0.25\), \(p(5) = 0.21\), \(p(6) = 0.16 + 0.08 = 0.24\), \(p(7) = 0.11\). Close to the target 0.15, 0.20, 0.30, 0.20, 0.15 but not exact (discrete again).`,
                  R`⚠️ The matching slides list \(s_4 = 7\) (so \(r_4 \to 7\)). That contradicts the equalization slide (\(s_4 = 6.23 \to 6\)) and the slide's own "Actual" column (0.24 at \(z_6\)). Use \(s_4 = 6\).`
                ] },
              { title: "Matching vs equalization", fig: { type: "vs", items: [["Equalization", R`<ul><li>target: flat</li><li>automatic, no choice</li><li>can over-enhance (dark backgrounds)</li></ul>`], ["Matching / specification", R`<ul><li>target: any histogram you specify</li><li>a generalization of equalization</li><li>"indirect": through s, then \(G^{-1}\)</li></ul>`]] },
                html: R`<p>Both are global, data-dependent, and use the CDF. The slide's question "is the matching one to one?" Not in the discrete case: several \(r\) can land on the same \(z\), and some \(z\) (here 0, 1, 2) are never used.</p>` }
            ],
            remember: [R`Matching: \(s_k = (L-1)\sum p_r\); \(G(z_q) = (L-1)\sum p_z\); \(z = G^{-1}(s)\) (closest G); then \(r \to z\). 📝`, R`Equalization is matching with a flat target.`, R`Worked answer: \(r_0..r_7 \to 3, 4, 5, 6, 6, 7, 7, 7\).`],
            check: [
              Q(R`In histogram matching, what is computed from the <b>specified</b> histogram?`, R`\(G(z_q) = (L-1)\sum_{i\le q} p_z(z_i)\)`, [R`\(s_k = (L-1)\sum p_r(r_j)\)`, R`\(p_r(r_k) = n_k/MN\)`, R`The inverse of the input image`], "G is the equalization function of the target histogram."),
              Q(R`G = 0, 0, 1, 2, 5, 6, 7, 7 (for z₀…z₇). Which z does s = 4 map to?`, R`\(z_4\)`, [R`\(z_3\)`, R`\(z_5\)`, R`\(z_2\)`], R`G(z₄) = 5 is 1 away from 4; G(z₃) = 2 is 2 away. Closest wins: z₄.`),
              TF(R`Histogram equalization is a special case of histogram matching.`, true, "It's matching with a uniform specified histogram."),
              TF(R`In the discrete case, histogram matching always reproduces the specified histogram exactly.`, false, "It only approximates it (0.19, 0.25, 0.21, 0.24, 0.11 vs the target)."),
              Q(R`G = 0, 0, 0, 1, 2, 5, 6, 7. Which z does s = 6 map to?`, R`\(z_6\)`, [R`\(z_5\)`, R`\(z_7\)`, R`\(z_4\)`], "G(z₆) = 6 exactly.")
            ] },

          { id: "corrconv", title: "Correlation vs convolution", goal: "Slide a kernel by hand, and know that convolution rotates it 180°.",
            pages: [
              { title: "Sum of products under a sliding kernel", fig: { type: "grids", op: "×", items: [{ rows: [["w(−1,−1)", "w(−1,0)", "w(−1,1)"], ["w(0,−1)", "w(0,0)", "w(0,1)"], ["w(1,−1)", "w(1,0)", "w(1,1)"]], hi: { "1,1": "a" }, small: true, label: "kernel w (origin at center)" }, { rows: [["f(x−1,y−1)", "f(x−1,y)", "f(x−1,y+1)"], ["f(x,y−1)", "f(x,y)", "f(x,y+1)"], ["f(x+1,y−1)", "f(x+1,y)", "f(x+1,y+1)"]], hi: { "1,1": "a" }, small: true, label: "image under it" }] },
                html: R`<p><b>Linear spatial filtering</b>: center the kernel (mask, filter) on pixel \((x,y)\), multiply each kernel coefficient by the pixel under it, add everything up. That sum is \(g(x,y)\). Then move one pixel and repeat.</p>` +
                  h.F(R`\text{correlation: } (w \star f)(x,y) = \sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)\,f(x+s, y+t)`) +
                  h.F(R`\text{convolution: } (w * f)(x,y) = \sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)\,f(x-s, y-t)`) +
                  R`<p>Kernel size \(m \times n\) with \(m = 2a+1\), \(n = 2b+1\) (odd). The only difference is the minus signs: <b>convolution = correlation with the kernel rotated 180°</b> (flip up-down and left-right).</p>` },
              { title: "The impulse test", fig: { type: "grids", items: [{ rows: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], hi: { "1,1": "a" }, label: "f: a unit impulse" }, { rows: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], label: "kernel w" }, { rows: [[9, 8, 7], [6, 5, 4], [3, 2, 1]], hi: { "1,1": "b" }, label: "correlation: w rotated 180°" }, { rows: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], hi: { "1,1": "c" }, label: "convolution: w itself" }] },
                html: R`<p>Filter a single 1 (a <b>unit impulse</b>) with a kernel:</p><ul><li><b>Correlation</b> gives a copy of the kernel <b>rotated 180°</b>.</li><li><b>Convolution</b> gives an <b>exact copy</b> of the kernel. That's why convolution is the "proper" filtering operation: the kernel is the impulse response.</li></ul>` +
                  h.key(R`If the kernel is <b>symmetric</b> (box, Gaussian, Laplacian), rotating it changes nothing, so correlation and convolution give the <b>same</b> result. They differ only for non-symmetric kernels (Sobel, Roberts, the 1-2-3 kernel above).`) +
                  R`<p>Use: <b>convolution</b> for smoothing/sharpening (filtering); <b>correlation</b> for <b>matching</b> (finding where a template appears).</p>` },
              { title: "Worked: one output pixel both ways", fig: { type: "grids", items: [{ rows: [[1, 2, 0], [3, 1, 2], [0, 1, 4]], hi: { "1,1": "a" }, label: "f around (x, y)" }, { rows: [[1, 0, -1], [2, 0, -2], [1, 0, -1]], label: "w" }, { rows: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], label: "w rotated 180°" }] },
                html: R`<p>Compute \(g\) at the center pixel.</p>`,
                steps: [
                  R`<b>Correlation:</b> lay \(w\) on \(f\) as is and multiply matching positions: \(1(1) + 0(2) + (-1)(0) + 2(3) + 0(1) + (-2)(2) + 1(0) + 0(1) + (-1)(4)\).`,
                  R`\(= 1 + 6 - 4 - 4 = \mathbf{-1}\).`,
                  R`<b>Convolution:</b> rotate \(w\) by 180° first (right panel), then do the same thing: \((-1)(1) + 0 + 1(0) + (-2)(3) + 0 + 2(2) + (-1)(0) + 0 + 1(4)\).`,
                  R`\(= -1 - 6 + 4 + 4 = \mathbf{+1}\). Opposite sign, because this kernel is antisymmetric.`,
                  R`<b>Edges of the image:</b> where the kernel hangs off the image, <b>pad</b> (usually with zeros; also replicate or mirror). Full output of an \(M\)-long signal with an \(m\)-long kernel has length \(M + m - 1\).`
                ] },
              { title: "1-D check: convolution by hand", fig: { type: "conv", x: [1, 2, 3], h: [1, 1] },
                html: R`<p>1-D convolution \(y(k) = \sum_m x(m)h(k-m)\): flip \(h\), slide it across \(x\), sum products at each shift. With \(x = [1, 2, 3]\), \(h = [1, 1]\): \(y = [1, 3, 5, 3]\), length \(3 + 2 - 1 = 4\). (Ignore the circular row for now; it comes back in Lecture 4.)</p>` }
            ],
            remember: [R`Correlation \(\sum w(s,t)f(x+s,y+t)\); convolution \(\sum w(s,t)f(x-s,y-t)\) = correlation with w rotated 180°. 📝`, R`Impulse: correlation → rotated kernel; convolution → the kernel itself.`, R`Symmetric kernels: corr = conv. Convolution for filtering; correlation for template matching.`, R`Full output length \(M + m - 1\); pad edges (zeros, replicate, mirror).`],
            check: [
              TF(R`Convolution is correlation with the kernel rotated by 180°.`, true, "Flip both ways, then correlate."),
              TF(R`For a 3×3 box (averaging) kernel, correlation and convolution give different results.`, false, "The box kernel is symmetric, so rotating it does nothing."),
              Q(R`Correlating a kernel with a unit impulse gives…`, "The kernel rotated by 180°", ["The kernel itself", "A unit impulse", "All zeros"], "Convolution gives the kernel itself; correlation gives it rotated."),
              Q(R`f around a pixel = [[0,0,0],[0,0,0],[0,0,9]], w = [[1,2,3],[4,5,6],[7,8,9]]. Correlation output at the center?`, "81", ["9", "0", "45"], "Correlation multiplies matching positions: bottom-right 9 × 9 = 81."),
              Q(R`Same f and w. Convolution output at the center?`, "9", ["81", "0", "45"], "Rotated w has 1 in the bottom-right: 1 × 9 = 9."),
              Q(R`Which operation is used for template matching?`, "Correlation", ["Convolution", "Histogram equalization", "Median filtering"], "Correlation measures similarity between the template and each image region.")
            ] },

          { id: "smooth", title: "Smoothing: box, weighted average, median", goal: "Compute smoothed values and pick median for salt-and-pepper noise.",
            pages: [
              { title: "Averaging blurs and reduces noise", fig: { type: "img", panels: [["Original", []], ["3×3 box", ["box:3"]], ["7×7 box", ["box:7"]], ["Gaussian σ = 2", ["gauss:2"]]] },
                html: h.F(R`g(x,y) = \frac{\sum_{s}\sum_{t} w(s,t)\,f(x+s,y+t)}{\sum_s\sum_t w(s,t)}`) +
                  R`<p>A smoothing (lowpass) kernel is a <b>weighted average</b>: divide by the sum of the weights so a flat region keeps its value. Uses: <b>blurring</b> (remove small details, bridge small gaps in lines) and <b>noise reduction</b>. Bigger kernel → more blur.</p>` +
                  R`<table><tr><th>Box</th><th>Weighted (Gaussian-like)</th></tr><tr><td>\(\frac19\begin{bmatrix}1&1&1\\1&1&1\\1&1&1\end{bmatrix}\)</td><td>\(\frac{1}{16}\begin{bmatrix}1&2&1\\2&4&2\\1&2&1\end{bmatrix}\)</td></tr></table>
                  <p>The weighted one trusts the center most, so it blurs less for the same size.</p>`,
                steps: [R`<b>Problem.</b> Neighborhood \(\begin{bmatrix}10&20&30\\20&40&20\\30&20&10\end{bmatrix}\). Box output? Weighted output?`, R`Box: sum = 200, \(200/9 \approx 22.2\).`, R`Weighted: corners \(1(10+30+30+10) = 80\), edges \(2(20+20+20+20) = 160\), center \(4(40) = 160\). Total 400, \(/16 = 25\).`] },
              { title: "Median: the noise killer for salt and pepper", fig: { type: "img", panels: [["Salt-and-pepper noise", ["sp:0.12"]], ["3×3 box (average)", ["sp:0.12", "box:3"]], ["3×3 median", ["sp:0.12", "median:3"]]] },
                html: R`<p><b>Order-statistic</b> filters are <b>nonlinear</b>: sort the pixels under the window, replace the center with a value picked by rank.</p>
                <ul><li><b>Median</b>: the middle value (5th of 9 for 3×3). Excellent for <b>salt-and-pepper (impulse) noise</b>, with much less blurring than averaging. An average smears a 255 spike into its neighbors; the median simply ignores it.</li>
                <li><b>Max</b> (100th percentile): finds the brightest points. <b>Min</b> (0th percentile): the darkest.</li></ul>`,
                steps: [R`<b>Problem.</b> 3×3 window: 10, 12, 11, 255, 13, 12, 0, 11, 14. Mean? Median?`, R`Mean \(= 338/9 \approx 37.6\): pulled way up by the 255.`, R`Sorted: 0, 10, 11, 11, <b>12</b>, 12, 13, 14, 255. Median = <b>12</b>. The spikes are gone.`] }
            ],
            remember: [R`Weighted average: divide by the sum of weights. Box \(\frac19\), weighted \(\frac1{16}[1\,2\,1;2\,4\,2;1\,2\,1]\). 📝`, R`Smoothing = blur + noise reduction; bigger kernel, more blur.`, R`Median (nonlinear, order statistic) is best for salt-and-pepper noise and blurs less. Max → brightest, min → darkest.`],
            check: [
              Q(R`3×3 box filter on a neighborhood whose values add to 90. Output?`, "10", ["90", "30", "9"], R`\(90 / 9 = 10\).`),
              Q(R`Best filter for salt-and-pepper noise?`, "Median", ["Box (mean)", "Laplacian", "Gamma with γ > 1"], "Median ignores the outliers."),
              TF(R`The median filter is a linear filter.`, false, "It's an order-statistic (nonlinear) filter."),
              Q(R`Window: 5, 7, 6, 200, 6, 5, 7, 6, 0. Median?`, "6", ["5", "26.9", "7"], "Sorted: 0, 5, 5, 6, 6, 6, 7, 7, 200 → 5th is 6."),
              TF(R`Smoothing filters can bridge small gaps in lines or curves.`, true, "Blurring fills in small breaks (listed on the slide).")
            ] },

          { id: "laplacian", title: "Sharpening with the Laplacian, unsharp masking, highboost", goal: "Compute a Laplacian, a sharpened pixel and a highboost result.",
            pages: [
              { title: "Sharpening = differentiation", fig: { type: "img", panels: [["Blurry original", ["box:3"]], ["Laplacian (scaled for display)", ["box:3", "lapimg"]], ["Sharpened f − ∇²f", ["box:3", "sharpen"]]] },
                html: R`<p>Smoothing = averaging = <b>integration</b>. Sharpening is the opposite: <b>differentiation</b>. Derivatives are zero where the image is flat and large at <b>edges</b> and other discontinuities (including <b>noise</b>, which sharpening also boosts).</p>` +
                  h.F(R`\frac{\partial f}{\partial x} = f(x+1) - f(x) \qquad \frac{\partial^2 f}{\partial x^2} = f(x+1) + f(x-1) - 2f(x)`) },
              { title: "The Laplacian and its kernels", fig: { type: "grids", items: [{ rows: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], hi: { "1,1": "a" }, label: "(a) −4 center" }, { rows: [[1, 1, 1], [1, -8, 1], [1, 1, 1]], hi: { "1,1": "a" }, label: "(b) with diagonals" }, { rows: [[0, -1, 0], [-1, 4, -1], [0, -1, 0]], hi: { "1,1": "c" }, label: "(c) = −(a)" }, { rows: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], hi: { "1,1": "c" }, label: "(d) = −(b)" }] },
                html: h.F(R`\nabla^2 f = f(x+1,y) + f(x-1,y) + f(x,y+1) + f(x,y-1) - 4f(x,y)`) +
                  R`<p>The Laplacian is the second derivative in both directions added up. It is <b>isotropic</b> (rotation invariant): kernel (a) for 90° steps, (b) for 45° steps. Every Laplacian kernel's coefficients <b>sum to 0</b>, so a flat region gives 0.</p>` +
                  h.F(R`g(x,y) = f(x,y) + c\,\nabla^2 f(x,y), \qquad c = -1 \text{ for (a),(b) (negative center)}, \quad c = +1 \text{ for (c),(d)}`) +
                  R`<p>Rule of thumb: <b>subtract</b> the Laplacian if the kernel's center is negative, <b>add</b> it if the center is positive. Either way the result is the same sharpened image.</p>`,
                steps: [
                  R`<b>Problem.</b> Neighborhood \(\begin{bmatrix}10&10&10\\10&50&10\\10&10&10\end{bmatrix}\). Laplacian with (a), and the sharpened center.`,
                  R`\(\nabla^2 f = 10 + 10 + 10 + 10 - 4(50) = -160\).`,
                  R`Center of (a) is negative → \(c = -1\): \(g = 50 - (-160) = \mathbf{210}\). The bright dot got brighter (more contrast).`,
                  R`With kernel (b): \(\nabla^2 f = 80 - 400 = -320\), \(g = 50 + 320 = 370\) → clip to 255. Including diagonals sharpens more.`,
                  R`<b>Shortcut:</b> \(f - \nabla^2 f\) with (a) is one kernel: \(\begin{bmatrix}0&-1&0\\-1&5&-1\\0&-1&0\end{bmatrix}\). Check: \(5(50) - 40 = 210\). ✓`
                ] },
              { title: "Unsharp masking and highboost", fig: { type: "plot", x: [0, 10], y: [-0.4, 1.5], xl: "x", fns: [{ f: function (x) { return x < 5 ? 0 : 1; }, label: "f", color: "#8f98a9", n: 400 }, { f: function (x) { return Math.max(0, Math.min(1, (x - 3.5) / 3)); }, label: "blurred f̄", dash: true, lx: 7.2 }, { f: function (x) { var fx = x < 5 ? 0 : 1, b = Math.max(0, Math.min(1, (x - 3.5) / 3)); return fx + (fx - b); }, label: "f + k(f − f̄), k = 1", color: "#ffa76b", n: 400, lx: 5.3 }], caption: "Adding the mask back makes an undershoot before the edge and an overshoot after it: that's the 'crisp' look." },
                html: R`<p>From the printing industry. Three steps:</p><ol><li><b>Blur</b> the original: \(\bar f\).</li><li><b>Subtract</b>: mask \(g_{mask} = f - \bar f\) (the edges only).</li><li><b>Add</b> a weighted mask back: \(g = f + k\,g_{mask}\).</li></ol>` +
                  h.F(R`g_{mask}(x,y) = f(x,y) - \bar f(x,y) \qquad g(x,y) = f(x,y) + k\,g_{mask}(x,y), \ k \ge 0`) +
                  R`<p>\(k = 1\): <b>unsharp masking</b>. \(k &gt; 1\): <b>highboost filtering</b>. \(k &lt; 1\): de-emphasizes the mask.</p>`,
                steps: [R`<b>Problem.</b> 1-D signal \(f = [0, 0, 0, 10, 10, 10]\), blur with a 3-point average (repeat the end values). Unsharp result with \(k = 1\)?`, R`\(\bar f = [0, 0, 3.3, 6.7, 10, 10]\).`, R`Mask \(f - \bar f = [0, 0, -3.3, 3.3, 0, 0]\).`, R`\(g = f + \text{mask} = [0, 0, -3.3, 13.3, 10, 10]\). Dip just before the edge, peak just after: sharper. (Negative values get clipped to 0 when displayed.)`, R`With \(k = 2\) (highboost): \(g = [0, 0, -6.7, 16.7, 10, 10]\).`] }
            ],
            remember: [R`\(\partial f/\partial x = f(x+1) - f(x)\); \(\partial^2 f/\partial x^2 = f(x+1) + f(x-1) - 2f(x)\). 📝`, R`\(\nabla^2 f\) kernel [0 1 0; 1 −4 1; 0 1 0] (or −8 with diagonals). Coefficients sum to 0. Isotropic. 📝`, R`\(g = f + c\nabla^2 f\): c = −1 if the center is negative. Combined kernel [0 −1 0; −1 5 −1; 0 −1 0]. 📝`, R`Unsharp: \(g = f + k(f - \bar f)\). k = 1 unsharp masking, k &gt; 1 highboost. 📝`],
            check: [
              Q(R`Laplacian (−4 center) at a pixel of value 20 whose 4-neighbors are 10, 10, 30, 30?`, "0", ["−80", "80", "20"], R`\(10+10+30+30 - 4(20) = 0\).`),
              Q(R`Same pixel, sharpened with \(g = f - \nabla^2 f\)?`, "20", ["0", "100", "−60"], "The Laplacian was 0, so nothing changes (it's on a linear ramp)."),
              TF(R`The coefficients of a Laplacian kernel sum to zero.`, true, "So the response in flat regions is zero."),
              Q(R`In \(g = f + k\,g_{mask}\), highboost filtering means…`, "k > 1", ["k = 1", "k < 1", "k = 0"], "k = 1 is unsharp masking; k > 1 highboost."),
              TF(R`When using a Laplacian kernel with a positive center coefficient, you subtract the Laplacian image from the original to sharpen.`, false, "Positive center → add it (c = +1). Negative center → subtract."),
              Q(R`Unsharp masking: f = 100 at a pixel and the blurred value there is 80. With k = 1, g = ?`, "120", ["100", "80", "20"], R`\(100 + (100 - 80) = 120\).`)
            ] },

          { id: "gradient", title: "The gradient: Sobel and Roberts", goal: "Compute a gradient magnitude with Sobel.",
            pages: [
              { title: "First derivative in 2-D: the gradient", fig: { type: "img", panels: [["Original", []], ["Sobel |gx| + |gy|", ["sobel"]]] },
                html: h.F(R`\nabla f = \begin{bmatrix} g_x \\ g_y \end{bmatrix} = \begin{bmatrix} \partial f/\partial x \\ \partial f/\partial y \end{bmatrix} \qquad M(x,y) = \sqrt{g_x^2 + g_y^2} \approx |g_x| + |g_y|`) +
                  R`<p>The gradient is a vector pointing toward the fastest increase. Its <b>magnitude</b> \(M(x,y)\) is the <b>gradient image</b>: bright at edges. The kernels for \(g_x, g_y\) are linear, but the <b>magnitude is nonlinear</b> (squares, roots, absolute values). \(|g_x| + |g_y|\) is a cheaper approximation.</p>` },
              { title: "Sobel kernels", fig: { type: "grids", items: [{ rows: [["z1", "z2", "z3"], ["z4", "z5", "z6"], ["z7", "z8", "z9"]], hi: { "1,1": "a" }, label: "neighborhood" }, { rows: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], label: "g_x: bottom row − top row" }, { rows: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], label: "g_y: right column − left column" }] },
                html: h.F(R`M \approx |(z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3)| + |(z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7)|`) +
                  R`<p>The 2 in the middle gives the center row/column more weight, which adds a little <b>smoothing</b> (Sobel handles noise better than Roberts). All coefficients <b>sum to 0</b>, as for any derivative kernel. (In the book, x runs down the rows, so \(g_x\) compares rows.)</p>`,
                steps: [R`<b>Problem.</b> \(\begin{bmatrix}10&10&80\\10&10&80\\10&10&80\end{bmatrix}\). Sobel magnitude at the center?`, R`\(g_x = (10 + 20 + 80) - (10 + 20 + 80) = 0\): no change from top to bottom.`, R`\(g_y = (80 + 160 + 80) - (10 + 20 + 10) = 320 - 40 = 280\).`, R`\(M \approx |0| + |280| = \mathbf{280}\). A strong vertical edge (the bright column on the right).`] },
              { title: "Roberts cross-gradient", fig: { type: "grids", items: [{ rows: [[-1, 0], [0, 1]], label: "z9 − z5" }, { rows: [[0, -1], [1, 0]], label: "z8 − z6" }] },
                html: h.F(R`M \approx |z_9 - z_5| + |z_8 - z_6|`) +
                  R`<p>2×2 kernels using <b>diagonal</b> differences. Even-sized kernels have no center pixel, which makes them awkward; that's why the 3×3 Sobel is preferred. The simplest version, \(|z_8 - z_5| + |z_6 - z_5|\), uses plain differences.</p>` +
                  h.key(R`Laplacian (2nd derivative) vs gradient (1st derivative): the gradient gives <b>thicker, stronger edges</b> and is less sensitive to noise; the Laplacian gives <b>finer detail</b> (thin lines, points) but amplifies noise more.`) }
            ],
            remember: [R`\(M = \sqrt{g_x^2 + g_y^2} \approx |g_x| + |g_y|\); magnitude is nonlinear. 📝`, R`Sobel: [−1 −2 −1; 0 0 0; 1 2 1] and its transpose; sums to 0; built-in smoothing. 📝`, R`Roberts: 2×2 diagonal differences \(|z_9 - z_5| + |z_8 - z_6|\).`, R`Gradient: thicker edges, less noise-sensitive. Laplacian: finer detail, more noise.`],
            check: [
              Q(R`Sobel on \(\begin{bmatrix}0&0&0\\0&0&0\\50&50&50\end{bmatrix}\): \(|g_x| + |g_y|\) at the center?`, "200", ["150", "0", "100"], R`\(g_x = (50+100+50) - 0 = 200\); \(g_y = (0+0+50) - (0+0+50) = 0\).`),
              TF(R`The gradient magnitude is a linear operator.`, false, "Squares and square roots (or absolute values) make it nonlinear."),
              TF(R`The coefficients of the Sobel kernels sum to zero.`, true, "Derivative kernels give 0 in flat regions."),
              Q(R`Why does Sobel use a 2 in the middle row/column?`, "To weight the center more, which adds some smoothing", ["To make the kernel sum to 1", "To make it a second derivative", "To detect only diagonal edges"], "The weights give a little noise suppression."),
              Q(R`Which operator uses 2×2 diagonal differences?`, "Roberts", ["Sobel", "Laplacian", "Median"], R`\(|z_9 - z_5| + |z_8 - z_6|\).`)
            ] }
        ],
        cards: [
          [R`Negative transformation`, R`\(s = L - 1 - r\)`],
          [R`Log transformation and its use`, R`\(s = c\log(1+r)\). Expands dark, compresses bright; displaying Fourier spectra.`],
          [R`Power-law (gamma) transformation`, R`\(s = c\,r^\gamma\)`],
          [R`Gamma < 1 does what?`, R`Maps a narrow range of dark inputs to a wide output range: brightens, reveals dark detail.`],
          [R`Gamma > 1 does what?`, R`Expands bright values / darkens; fixes washed-out images.`],
          [R`Normalized r = 0.25, γ = 0.5: s?`, R`0.5`],
          [R`Unnormalized vs normalized histogram`, R`\(h(r_k) = n_k\); \(p(r_k) = n_k / MN\) (sums to 1).`],
          [R`Discrete histogram equalization formula`, R`\(s_k = (L-1)\sum_{j=0}^{k} p_r(r_j) = \frac{L-1}{MN}\sum_{j=0}^{k} n_j\), then round.`],
          [R`Histogram equalization recipe`, R`p = n/MN → running sum → × (L−1) → round → add up the p's that land on the same s.`],
          [R`Slide example (L=8, MN=4096, n = 790, 1023, 850, 656, 329, 245, 122, 81): equalized s?`, R`1, 3, 5, 6, 6, 7, 7, 7`],
          [R`Same example: output histogram`, R`p(1)=.19, p(3)=.25, p(5)=.21, p(6)=.24, p(7)=.11`],
          [R`Is the discretely equalized histogram flat?`, R`No, usually not; levels merge. Only the continuous case gives an exactly uniform PDF.`],
          [R`Three properties of histogram equalization (slide)`, R`Fully automatic, data dependent, (usually) contrast enhanced.`],
          [R`Histogram matching steps`, R`(1) \(s_k = (L-1)\sum p_r\). (2) \(G(z_q) = (L-1)\sum p_z\). (3) \(z = G^{-1}(s)\): the z whose G is closest. (4) map r → z.`],
          [R`Slide matching example: r₀…r₇ → z?`, R`3, 4, 5, 6, 6, 7, 7, 7 (using s₄ = 6)`],
          [R`Histogram equalization vs matching`, R`Equalization targets a flat histogram, automatically. Matching targets a histogram you specify; equalization is its special case.`],
          [R`Correlation formula`, R`\(\sum_s\sum_t w(s,t)f(x+s,y+t)\)`],
          [R`Convolution formula`, R`\(\sum_s\sum_t w(s,t)f(x-s,y-t)\): correlation with w rotated 180°.`],
          [R`Correlation / convolution of a kernel with a unit impulse`, R`Correlation: kernel rotated 180°. Convolution: the kernel itself.`],
          [R`When do correlation and convolution give the same result?`, R`When the kernel is symmetric (rotating it 180° doesn't change it).`],
          [R`Convolution vs correlation: typical uses`, R`Convolution: filtering (smoothing, sharpening). Correlation: template matching.`],
          [R`Weighted average filter formula`, R`\(g = \sum w f / \sum w\) (normalize by the sum of weights).`],
          [R`3×3 weighted smoothing kernel`, R`\(\frac{1}{16}\begin{bmatrix}1&2&1\\2&4&2\\1&2&1\end{bmatrix}\)`],
          [R`Best spatial filter for salt-and-pepper noise`, R`Median (nonlinear order statistic); less blurring than averaging.`],
          [R`Max / min filters find…`, R`Max: brightest points. Min: darkest points.`],
          [R`First and second derivative (1-D, discrete)`, R`\(f(x+1) - f(x)\); \(f(x+1) + f(x-1) - 2f(x)\).`],
          [R`Laplacian (4-neighbor) formula`, R`\(f(x+1,y)+f(x-1,y)+f(x,y+1)+f(x,y-1)-4f(x,y)\)`],
          [R`Laplacian sharpening`, R`\(g = f + c\nabla^2 f\); c = −1 if the kernel center is negative, +1 if positive.`],
          [R`Single kernel for f − ∇²f (4-neighbor)`, R`\(\begin{bmatrix}0&-1&0\\-1&5&-1\\0&-1&0\end{bmatrix}\)`],
          [R`Laplacian at 50 with all 4-neighbors 10; sharpened value?`, R`∇² = −160; g = 50 + 160 = 210.`],
          [R`Unsharp masking steps`, R`Blur; mask = original − blurred; add k × mask to the original.`],
          [R`Unsharp masking vs highboost`, R`\(g = f + k(f - \bar f)\): k = 1 unsharp, k > 1 highboost, k < 1 de-emphasize.`],
          [R`Gradient magnitude`, R`\(M = \sqrt{g_x^2 + g_y^2} \approx |g_x| + |g_y|\) (nonlinear).`],
          [R`Sobel kernels`, R`\(\begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}\) and \(\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}\)`],
          [R`Roberts cross-gradient`, R`\(M \approx |z_9 - z_5| + |z_8 - z_6|\) (2×2 diagonal differences).`],
          [R`Sum of coefficients: smoothing kernel vs derivative kernel`, R`Smoothing: 1 (after normalizing). Derivative (Laplacian, Sobel, Roberts): 0.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "piecewise", title: "Contrast stretching, thresholding, slicing, bit planes", goal: "Compute a stretched value and know what each bit plane holds.",
            pages: [
              { title: "Contrast stretching and thresholding", fig: { type: "plot", x: [0, 1], y: [0, 1], xl: "r", yl: "s", xticks: [[0, "0"], [0.3, "r₁"], [0.7, "r₂"], [1, "L−1"]], yticks: [[0, "0"], [1, "L−1"]], fns: [{ f: function (r) { return r < 0.3 ? r / 3 : r < 0.7 ? 0.1 + (r - 0.3) * 2 : 0.9 + (r - 0.7) / 3; }, label: "stretching", lx: 0.45 }, { f: function (r) { return r < 0.5 ? 0 : 1; }, label: "thresholding", n: 500, lx: 0.52 }] },
                html: R`<p><b>Contrast stretching</b> expands the range of intensities so it spans the full range of the display. A piecewise-linear curve through \((r_1, s_1)\) and \((r_2, s_2)\):</p>
                <ul><li>\(r_1 = s_1\), \(r_2 = s_2\): identity (no change).</li>
                <li>\(r_1 = r_2\), \(s_1 = 0\), \(s_2 = L-1\): <b>thresholding</b> → a binary image.</li>
                <li>Full stretch: \((r_1, s_1) = (r_{min}, 0)\), \((r_2, s_2) = (r_{max}, L-1)\).</li></ul>` + h.F(R`s = \frac{(r - r_{min})(L-1)}{r_{max} - r_{min}}`),
                steps: [R`<b>Problem.</b> 8-bit image uses only 50…150. Stretch it fully. Where does 100 go?`, R`\(s = (100 - 50)(255)/(150 - 50) = 50 \times 2.55 = 127.5 \approx 128\).`, R`50 → 0 and 150 → 255. Requires \(r_1 \le r_2\) and \(s_1 \le s_2\) so the curve stays single-valued and increasing.`] },
              { title: "Intensity-level slicing", fig: { type: "plot", x: [0, 1], y: [0, 1], xl: "r", yl: "s", xticks: [[0, "0"], [0.45, "A"], [0.7, "B"], [1, "L−1"]], yticks: [[0, "0"], [1, "L−1"]], fns: [{ f: function (r) { return r >= 0.45 && r <= 0.7 ? 0.95 : 0.12; }, label: "binary slice", n: 600, lx: 0.5 }, { f: function (r) { return r >= 0.45 && r <= 0.7 ? 0.95 : r; }, label: "keep the rest", dash: true, n: 600, lx: 0.82 }] },
                html: R`<p>Highlight one range [A, B] of intensities. Two styles: (1) range → white, everything else → black (binary), or (2) range → white, everything else <b>unchanged</b>. Used to highlight major blood vessels in an angiogram, or flaws in X-ray images.</p>` },
              { title: "Bit-plane slicing", fig: { type: "img", panels: [["Original", []], ["Plane 8 (MSB)", ["bit:8"]], ["Plane 7", ["bit:7"]], ["Plane 5", ["bit:5"]], ["Plane 1 (LSB)", ["bit:1"]]] },
                html: R`<p>An 8-bit pixel is 8 bits; collect bit \(n\) of every pixel and you get <b>bit plane n</b> (a binary image). Plane 8 is the most significant bit (MSB), plane 1 the least (LSB).</p>
                <ul><li>Higher planes (8, 7, 6, 5) hold the <b>visually significant</b> structure; low planes look like noise / fine detail.</li>
                <li>Plane 8 = thresholding at 128: it is 1 exactly when \(r \ge 128\).</li>
                <li>Rebuilding from the top 4 planes looks nearly right → used for <b>compression</b> (store fewer planes).</li></ul>
                <p>Example: \(194 = 11000010_2\) → planes 8, 7 and 2 are 1.</p>` }
            ],
            remember: [R`Full stretch: \(s = (r - r_{min})(L-1)/(r_{max} - r_{min})\). Threshold = stretch with \(r_1 = r_2\), \(s_1 = 0\), \(s_2 = L-1\). 📝`, R`Slicing: highlight [A, B]; others black or unchanged.`, R`Bit planes: MSB = threshold at 128, carries the structure; LSBs ≈ noise; top planes enough for compression.`],
            check: [
              Q(R`Image range 20…120 stretched to 0…255. Where does 70 go?`, R`\(\approx 128\)`, ["70", "50", "255"], R`\((70-20)(255)/100 = 127.5\).`),
              Q(R`Which bit plane of an 8-bit image equals thresholding at 128?`, "Plane 8 (MSB)", ["Plane 1 (LSB)", "Plane 4", "Plane 7"], "The MSB is 1 exactly when r ≥ 128."),
              TF(R`The lower-order bit planes carry most of the visually significant information.`, false, "The higher-order planes do."),
              TF(R`A contrast-stretching function with r₁ = r₂, s₁ = 0 and s₂ = L − 1 is a thresholding function.`, true, "It jumps from 0 to L−1 at one point.")
            ] },

          { id: "continuous", title: "Continuous equalization and matching", goal: "Derive T(r) from a PDF, and know why the result is uniform.",
            pages: [
              { title: "Why the output is uniform", fig: { type: "plot", x: [0, 1], y: [0, 2.2], xl: "r (L−1 = 1)", fns: [{ f: function (r) { return 2 * r; }, label: "p_r(r) = 2r", lx: 0.6 }, { f: function (r) { return r * r; }, label: "T(r) = r²", lx: 0.85 }, { f: function () { return 1; }, label: "p_s(s) = 1", dash: true, lx: 0.1 }] },
                html: h.F(R`s = T(r) = (L-1)\int_0^r p_r(w)\,dw`) +
                  R`<p>Conditions on \(T\): (a) <b>monotonically increasing</b> on \([0, L-1]\) (strictly, if you want to invert it), and (b) \(0 \le T(r) \le L-1\). A CDF satisfies both.</p>
                  <p>Proof sketch (understand, don't memorize): \(\frac{ds}{dr} = (L-1)p_r(r)\), so</p>` +
                  h.F(R`p_s(s) = p_r(r)\left|\frac{dr}{ds}\right| = \frac{p_r(r)}{(L-1)p_r(r)} = \frac{1}{L-1}`) +
                  R`<p>a <b>uniform</b> PDF, whatever \(p_r\) was.</p>`,
                steps: [R`<b>Problem (slide).</b> \(p_r(r) = \frac{2r}{(L-1)^2}\) for \(0 \le r \le L-1\). Find the equalizing transformation.`, R`\(s = (L-1)\int_0^r \frac{2w}{(L-1)^2}dw = \frac{2}{L-1}\cdot\frac{r^2}{2}\).`, R`\(s = \dfrac{r^2}{L-1}\).`] },
              { title: "Continuous matching", fig: { type: "flow", steps: ["s = T(r) = r²/(L−1)", "G(z) = z³/(L−1)²", "set G(z) = s", "z = [(L−1) r²]^{1/3}"], hi: 3 },
                html: R`<p>Same steps as the discrete case, but with integrals and an exact inverse.</p>`,
                steps: [R`<b>Problem (slide).</b> Input \(p_r(r) = \frac{2r}{(L-1)^2}\); target \(p_z(z) = \frac{3z^2}{(L-1)^3}\). Find \(z(r)\).`, R`Equalize the input: \(s = r^2/(L-1)\) (previous page).`, R`Equalize the target: \(G(z) = (L-1)\int_0^z \frac{3t^2}{(L-1)^3}dt = \frac{z^3}{(L-1)^2}\).`, R`Set \(G(z) = s\): \(z^3 = (L-1)^2 s\), so \(z = [(L-1)^2 s]^{1/3}\).`, R`Substitute s: \(z = \left[(L-1)^2 \cdot \frac{r^2}{L-1}\right]^{1/3} = \mathbf{[(L-1)\,r^2]^{1/3}}\).`] }
            ],
            remember: [R`\(s = (L-1)\int_0^r p_r(w)dw\); output PDF \(p_s = 1/(L-1)\) (uniform). 📝`, R`T must be monotonically increasing and stay in [0, L−1].`, R`\(p_r = 2r/(L-1)^2\) → \(s = r^2/(L-1)\). Matching to \(3z^2/(L-1)^3\) → \(z = [(L-1)r^2]^{1/3}\).`],
            check: [
              Q(R`\(p_r(r) = 1/(L-1)\) (already uniform). The equalizing T(r) is…`, R`\(s = r\)`, [R`\(s = r^2/(L-1)\)`, R`\(s = L-1-r\)`, R`\(s = (L-1)/2\)`], R`\((L-1)\int_0^r \frac{1}{L-1}dw = r\): nothing to do.`),
              TF(R`In the continuous case, histogram equalization produces a uniform PDF regardless of the input PDF.`, true, R`\(p_s(s) = 1/(L-1)\).`),
              Q(R`Take L − 1 = 1 and \(p_r(r) = 2(1 - r)\). Then T(r) = ?`, R`\(2r - r^2\)`, [R`\(r^2\)`, R`\(2 - 2r\)`, R`\(1 - r^2\)`], R`\(\int_0^r 2(1-w)dw = 2r - r^2\).`),
              TF(R`The equalization transformation must be monotonically increasing.`, true, "Otherwise intensity order would flip (dark could become brighter than bright).")
            ] },

          { id: "derivs", title: "First vs second derivative on edges", goal: "Know what each derivative does on flats, ramps and steps (T/F favorite).",
            pages: [
              { title: "A scan line and its derivatives", fig: { type: "grid", rowLabels: ["f(x)", "1st: f(x+1) − f(x)", "2nd: f(x+1)+f(x−1)−2f(x)"], rows: [[6, 6, 5, 4, 3, 2, 1, 1, 1, 6, 6, 6], [0, -1, -1, -1, -1, -1, 0, 0, 5, 0, 0, ""], ["", -1, 0, 0, 0, 0, 1, 0, 5, -5, 0, ""]], hi: { "1,1": "b", "1,2": "b", "1,3": "b", "1,4": "b", "1,5": "b", "2,1": "a", "2,6": "a", "2,8": "d", "2,9": "d", "1,8": "c" }, small: true, caption: "A downward ramp (x = 1…6) then a step up (between x = 8 and 9)." },
                html: R`<table><tr><th></th><th>Flat</th><th>Ramp</th><th>Step</th></tr>
                <tr><td><b>1st derivative</b></td><td>0</td><td>nonzero <b>all along</b> the ramp</td><td>nonzero</td></tr>
                <tr><td><b>2nd derivative</b></td><td>0</td><td>nonzero only at the <b>start and end</b> of the ramp (opposite signs); 0 along it</td><td>a <b>double edge</b>: + then − (a <b>zero crossing</b>)</td></tr></table>` +
                  R`<ul><li>1st derivative → <b>thicker</b> edges. 2nd derivative → <b>thinner</b> edges, much stronger response to fine detail (thin lines, isolated points, noise).</li><li>The zero crossing of the 2nd derivative locates the <b>center</b> of an edge.</li></ul>` +
                  h.trap(R`"The second derivative is nonzero along the entire ramp" is <b>false</b>. That's the first derivative.`) }
            ],
            remember: [R`1st derivative: 0 on flats, nonzero along ramps and at steps → thick edges.`, R`2nd derivative: 0 on flats and along ramps, nonzero at ramp ends; double edge with a zero crossing at steps → thin edges, fine detail, more noise. 📝`],
            check: [
              TF(R`The first derivative is nonzero along a ramp.`, true, "Every step along the ramp has a constant nonzero difference."),
              TF(R`The second derivative produces a double-edge response (positive then negative) at a step.`, true, "That's the zero crossing."),
              Q(R`Which derivative responds more strongly to fine detail such as thin lines and isolated points?`, "Second derivative", ["First derivative", "Neither", "Both equally"], "That's why the Laplacian is used for fine-detail sharpening."),
              Q(R`f = 3, 3, 3, 9, 9. Second derivative at the third sample (value 3)?`, "6", ["0", "−6", "3"], R`\(9 + 3 - 2(3) = 6\).`)
            ] },

          { id: "kernels", title: "Properties of correlation, convolution and kernels", goal: "Remember the table and a few kernel facts.",
            pages: [
              { title: "Which properties hold", fig: { type: "html", html: R`<table class="fg-grid small"><tr><th>Property</th><th>Convolution</th><th>Correlation</th></tr><tr><td>Commutative</td><td>\(f * g = g * f\) ✓</td><td>—</td></tr><tr><td>Associative</td><td>\(f*(g*h) = (f*g)*h\) ✓</td><td>—</td></tr><tr><td>Distributive</td><td>\(f*(g+h) = f*g + f*h\) ✓</td><td>\(f \star (g+h) = f\star g + f\star h\) ✓</td></tr></table>` },
                html: R`<p>Convolution has all three; correlation is only distributive. <b>Associativity</b> is why you can combine several kernels into one ahead of time (or split a big one into small ones).</p>
                <ul><li>A kernel is <b>separable</b> if it is the product of a column and a row vector: \(w = v\,w^T\). Example: the 3×3 box = \([1\,1\,1]^T[1\,1\,1]\). Separable → filter rows then columns: cost \(\approx 2m\) instead of \(m^2\) per pixel.</li>
                <li>The <b>Gaussian</b> kernel \(G(s,t) = K e^{-(s^2+t^2)/2\sigma^2}\) is the only kernel that is both <b>separable</b> and <b>circularly symmetric</b>.</li>
                <li>Smoothing kernels are <b>lowpass</b> filters; sharpening kernels are <b>highpass</b>. Lecture 4 makes this exact.</li></ul>` }
            ],
            remember: [R`Convolution: commutative, associative, distributive. Correlation: only distributive. 📝`, R`Separable kernel = column × row; box and Gaussian are separable. Gaussian: separable and circularly symmetric.`, R`Smoothing = lowpass; sharpening = highpass.`],
            check: [
              TF(R`Correlation is commutative.`, false, "Only convolution is commutative."),
              TF(R`Convolution is associative, which lets you combine several kernels into one.`, true, "f * (g * h) = (f * g) * h."),
              Q(R`Which kernel is both separable and circularly symmetric?`, "Gaussian", ["Box", "Laplacian", "Sobel"], "Box is separable but not circularly symmetric."),
              Q(R`Which property holds for BOTH convolution and correlation?`, "Distributive", ["Commutative", "Associative", "None"], "Only distributivity is shared.")
            ] }
        ],
        cards: [
          [R`Contrast stretching (full range) formula`, R`\(s = (r - r_{min})(L-1)/(r_{max} - r_{min})\)`],
          [R`Thresholding as a special case of contrast stretching`, R`\(r_1 = r_2\), \(s_1 = 0\), \(s_2 = L-1\).`],
          [R`Intensity-level slicing`, R`Highlight a range [A, B] of intensities (others to black, or left unchanged).`],
          [R`Bit plane 8 (MSB) of an 8-bit image`, R`Equals thresholding at 128; higher planes hold the visually significant data.`],
          [R`Continuous histogram equalization`, R`\(s = (L-1)\int_0^r p_r(w)dw\); result \(p_s(s) = 1/(L-1)\), uniform.`],
          [R`Two conditions on T(r) for equalization`, R`Monotonically increasing on [0, L−1]; \(0 \le T(r) \le L-1\).`],
          [R`Equalize \(p_r = 2r/(L-1)^2\)`, R`\(s = r^2/(L-1)\)`],
          [R`Match \(p_r = 2r/(L-1)^2\) to \(p_z = 3z^2/(L-1)^3\)`, R`\(z = [(L-1)r^2]^{1/3}\)`],
          [R`1st vs 2nd derivative along a ramp`, R`1st: nonzero along the whole ramp. 2nd: nonzero only at its start and end.`],
          [R`2nd derivative at a step edge`, R`Double edge (+ then −) with a zero crossing at the edge center.`],
          [R`Which derivative gives thinner edges and stronger fine-detail response?`, R`The second derivative (Laplacian).`],
          [R`Properties of convolution vs correlation`, R`Convolution: commutative, associative, distributive. Correlation: distributive only.`],
          [R`Separable kernel`, R`Can be written as (column vector)(row vector); filter rows then columns, cost ~2m instead of m².`],
          [R`Kernel that is separable and circularly symmetric`, R`The Gaussian.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "localhist", title: "Local histogram processing and histogram statistics", goal: "Know the idea and the mean/variance formulas.",
            pages: [
              { title: "Global vs local", fig: { type: "flow", steps: ["pick neighborhood S<sub>xy</sub>", "histogram of S<sub>xy</sub>", "equalize (or match) it", "map only the center pixel", "move one pixel, repeat"], hi: 3 },
                html: R`<p>Global equalization uses the whole image's histogram, so small dark details in a big region barely affect it. <b>Local histogram processing</b> computes the transform from a neighborhood around each pixel and applies it to the center pixel only. It reveals hidden small detail (the slide's squares inside dark boxes) at the cost of computation and some noise.</p>` },
              { title: "Mean, variance, moments from a histogram", fig: { type: "bars", vals: [0.1, 0.2, 0.4, 0.2, 0.1], labels: ["0", "1", "2", "3", "4"], h: 170, caption: "Mean 2, variance 0.1·4 + 0.2·1 + 0 + 0.2·1 + 0.1·4 = 1.2." },
                html: h.F(R`m = \sum_{i=0}^{L-1} r_i\,p(r_i) = \frac{1}{MN}\sum_x\sum_y f(x,y) \qquad \sigma^2 = \mu_2 = \sum_{i=0}^{L-1}(r_i - m)^2 p(r_i)`) +
                  R`<p>\(n\)th moment about the mean: \(\mu_n(r) = \sum (r_i - m)^n p(r_i)\). Mean = average intensity (brightness); variance (or σ) = <b>contrast</b>. Local versions \(m_{S_{xy}}\), \(\sigma^2_{S_{xy}}\) use the neighborhood's histogram; local enhancement changes a pixel only when its local mean/variance say it's in a dark, low-contrast area.</p>` }
            ],
            remember: [R`Local histogram processing: transform from a neighborhood, applied to the center pixel, slide.`, R`\(m = \sum r_ip(r_i)\); \(\sigma^2 = \sum (r_i - m)^2 p(r_i)\); nth moment \(\sum (r_i - m)^n p(r_i)\). Mean ~ brightness, σ ~ contrast.`],
            check: [
              Q(R`p(r) = 0.5 at r = 0 and 0.5 at r = 4. Mean and variance?`, "m = 2, σ² = 4", ["m = 2, σ² = 2", "m = 4, σ² = 4", "m = 2, σ² = 8"], R`\(m = 2\); \(\sigma^2 = 0.5(4) + 0.5(4) = 4\).`),
              TF(R`Local histogram equalization can reveal small details that global equalization misses.`, true, "That's the slide's example."),
              Q(R`Which statistic is a measure of contrast?`, "Variance (standard deviation)", ["Mean", "Median", "Histogram sum"], "Spread of intensities = contrast.")
            ] },

          { id: "extras", title: "Gaussian kernels and combined methods", goal: "Last details from the deck.",
            pages: [
              { title: "Gaussian kernel details", fig: { type: "grid", rows: [["0.3679", "0.6065", "0.3679"], ["0.6065", "1.0000", "0.6065"], ["0.3679", "0.6065", "0.3679"]], caption: "Sampled with K = 1, σ = 1 (before normalizing by the sum, 4.8976)." },
                html: R`<ul><li>Sample \(G(s,t) = K e^{-(s^2+t^2)/2\sigma^2}\) on the grid, then divide by the sum so it adds to 1.</li><li>Values beyond about 3σ are negligible, so a size of about \(6\sigma\) (rounded up to odd) captures it: σ = 1 → 7×7 is plenty.</li><li>Gaussian smoothing gives a more natural blur than a box (no blocky artifacts).</li></ul>` },
              { title: "Combining methods (bone scan example)", fig: { type: "flow", steps: ["(a) original", "(b) Laplacian", "(c) a + b", "(d) Sobel of a", "(e) smooth d (5×5 box)", "(f) b × e (mask)", "(g) a + f", "(h) power law"], hi: 5 },
                html: R`<p>The slide's point: Laplacian alone brings out fine detail but also noise; the Sobel gradient gives strong edges with less noise. Multiplying the Laplacian by a smoothed gradient image (f) keeps strong edges' fine detail and suppresses noise in flat areas. Then a gamma transform spreads the intensities. No single method does it alone.</p>` }
            ],
            remember: [R`Gaussian kernel: sample \(Ke^{-(s^2+t^2)/2\sigma^2}\), normalize; size ≈ 6σ.`, R`Combined enhancement: Laplacian × smoothed Sobel as a mask, add to original, then gamma.`],
            check: [
              TF(R`A Gaussian kernel of about 6σ × 6σ captures essentially all of the Gaussian.`, true, "Values beyond 3σ from the center are negligible."),
              TF(R`Gaussian smoothing tends to produce blocky artifacts that a box filter avoids.`, false, "It's the other way around: the Gaussian gives a smoother, more natural blur."),
              Q(R`In the combined-methods example, why multiply the Laplacian by the smoothed gradient?`, "To keep fine detail at strong edges while suppressing noise in flat areas", ["To compute the histogram", "To make the image binary", "To remove the DC component"], "The smoothed gradient is small in flat (noisy) areas and large at edges.")
            ] }
        ],
        cards: [
          [R`Local histogram processing`, R`Compute equalization/matching from a neighborhood's histogram, apply it to the center pixel, slide to the next pixel.`],
          [R`Mean and variance from a normalized histogram`, R`\(m = \sum r_ip(r_i)\); \(\sigma^2 = \sum (r_i - m)^2 p(r_i)\).`],
          [R`nth moment about the mean`, R`\(\mu_n = \sum (r_i - m)^n p(r_i)\); \(\mu_2 = \sigma^2\).`],
          [R`Gaussian kernel size rule`, R`About 6σ (odd); values past 3σ are negligible.`]
        ]
      }
    }
  });
})();
