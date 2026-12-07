/* DIP Lecture 7: Edge detection and image segmentation (lecture7C-2023.pdf, G&W ch. 10).
   T1: what segmentation is + derivative review, point and line detection, edge models, gradient (Sobel/Prewitt),
       basic global thresholding, Otsu.
   T2: Marr-Hildreth (LoG), Canny, Hough transform, local edge linking.
   T3: Roberts/Kirsch masks, what breaks thresholding, multiple thresholds, edge-guided thresholding.
   Axes follow G&W: x = row (down), y = column (right).
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function r2(v) { return Math.round(v * 100) / 100; }
  function r3(v) { return Math.round(v * 1000) / 1000; }

  /* Otsu / iterative thresholding example: 3-bit image, 40 pixels. */
  var HN = [4, 10, 6, 2, 2, 6, 8, 2], MN = 40, HP = HN.map(function (v) { return v / MN; });
  var mG = HP.reduce(function (s, v, i) { return s + i * v; }, 0);
  var sG = HP.reduce(function (s, v, i) { return s + (i - mG) * (i - mG) * v; }, 0);
  var OT = (function () { var P1 = 0, m = 0, rows = [], best = -1, kb = 0; for (var k = 0; k < 7; k += 1) { P1 += HP[k]; m += k * HP[k]; var sb = Math.pow(mG * P1 - m, 2) / (P1 * (1 - P1)); rows.push({ k: k, P1: P1, m: m, m1: m / P1, m2: (mG - m) / (1 - P1), sb: sb }); if (sb > best) { best = sb; kb = k; } } return { rows: rows, k: kb, sb: best }; })();
  var IT = (function () { var T = mG, out = []; for (var it = 0; it < 10; it += 1) { var g1 = 0, c1 = 0, g2 = 0, c2 = 0; HN.forEach(function (v, i) { if (i > T) { g1 += i * v; c1 += v; } else { g2 += i * v; c2 += v; } }); var m1 = g1 / c1, m2 = g2 / c2, Tn = (m1 + m2) / 2; out.push({ T: T, m1: m1, m2: m2, Tn: Tn }); if (Math.abs(Tn - T) < 0.01) break; T = Tn; } return out; })();
  var otsuTable = { type: "grid", small: true, colLabels: ["k", "P₁(k)", "m(k)", "m₁", "m₂", "σ²_B(k)"], rows: OT.rows.map(function (r) { return [r.k, r3(r.P1), r3(r.m), r3(r.m1), r3(r.m2), r3(r.sb)]; }), hi: (function () { var o = {}; for (var c = 0; c < 6; c += 1) o[OT.k + "," + c] = "a"; return o; })() };

  /* Sobel / Prewitt worked region (z1..z9 row by row). */
  var Z = [[20, 20, 80], [20, 50, 80], [20, 80, 80]];
  var gxS = (Z[2][0] + 2 * Z[2][1] + Z[2][2]) - (Z[0][0] + 2 * Z[0][1] + Z[0][2]);
  var gyS = (Z[0][2] + 2 * Z[1][2] + Z[2][2]) - (Z[0][0] + 2 * Z[1][0] + Z[2][0]);
  var gxP = (Z[2][0] + Z[2][1] + Z[2][2]) - (Z[0][0] + Z[0][1] + Z[0][2]);
  var gyP = (Z[0][2] + Z[1][2] + Z[2][2]) - (Z[0][0] + Z[1][0] + Z[2][0]);
  var MS = Math.sqrt(gxS * gxS + gyS * gyS), AS = Math.atan2(gyS, gxS) * 180 / Math.PI;

  /* Hough: three points on x + y = 6. */
  var HPTS = [[2, 4], [3, 3], [5, 1]];
  function rho(p) { return function (t) { var a = t * Math.PI / 180; return p[0] * Math.cos(a) + p[1] * Math.sin(a); }; }

  Course.lecture("dip", {
    id: "l7", n: 7, title: "Edge detection and segmentation",
    blurb: "Points, lines and edges with derivatives; Sobel, LoG and Canny; Hough transform and edge linking; global and Otsu thresholding.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "segdef", title: "What segmentation is (and the derivative review)", goal: "State the five conditions, and how 1st and 2nd derivatives react to edges.",
            pages: [
              { title: "Segmentation: partition R into regions", fig: { type: "vs", items: [["Edge-based", R`<p>Find abrupt <b>changes</b> (discontinuities) in intensity: points, lines, edges. Uses 1st/2nd derivative operators.</p>`], ["Region-based", R`<p>Group pixels by <b>similarity</b> to a predicate: thresholding, region growing (e.g. by local standard deviation).</p>`]] },
                html: R`<p>Let \(R\) be the whole image region. <b>Segmentation</b> partitions \(R\) into sub-regions \(R_1, \dots, R_n\) such that:</p>
                <ol type="a"><li>\(\bigcup_{i=1}^{n} R_i = R\) (every pixel belongs somewhere)</li><li>each \(R_i\) is a <b>connected</b> set</li><li>\(R_i \cap R_j = \varnothing\) for \(i \ne j\) (disjoint)</li><li>\(Q(R_i) = \text{TRUE}\) for every \(i\) (each region satisfies the predicate)</li><li>\(Q(R_i \cup R_j) = \text{FALSE}\) for any <b>adjacent</b> \(R_i, R_j\) (neighbors differ)</li></ol>
                <p>\(Q\) is a logical predicate defined over the pixels in a region (e.g. "all intensities within some range").</p>` },
              { title: "Review: 1st vs 2nd derivative", fig: { type: "plot", x: [0, 12], y: [-1.2, 1.4], xl: "x", fns: [{ f: function (x) { return x < 4 ? 0 : x > 8 ? 1 : (x - 4) / 4; }, label: "ramp f", lx: 9.5 }, { f: function (x) { return x > 4 && x < 8 ? 0.6 : 0; }, label: "f′", lx: 5.2, n: 600 }, { f: function (x) { return Math.abs(x - 4) < 0.15 ? 1 : Math.abs(x - 8) < 0.15 ? -1 : 0; }, label: "f″", lx: 8.3, n: 1200 }], caption: "A ramp: f′ is a wide plateau (thick edge); f″ has a + spike and a − spike (double edge)." },
                html: h.F(R`\frac{\partial f}{\partial x} = f(x+1) - f(x) \qquad \frac{\partial^2 f}{\partial x^2} = f(x+1) + f(x-1) - 2f(x)`) +
                  R`<ul><li>1st derivatives generally produce <b>thicker</b> edges.</li><li>2nd derivatives respond more strongly to <b>fine detail</b> (thin lines, isolated points, <b>noise</b>).</li><li>2nd derivatives give a <b>double-edge</b> response at ramps and steps.</li><li>The <b>sign</b> of the 2nd derivative tells whether the transition is light→dark or dark→light.</li></ul>` }
            ],
            remember: [R`Segmentation: \(\bigcup R_i = R\); each \(R_i\) connected; disjoint; \(Q(R_i)\) TRUE; \(Q(R_i \cup R_j)\) FALSE for adjacent regions. 📝`, R`Edge-based (discontinuity) vs region-based (similarity).`, R`1st derivative: thick edges. 2nd: fine detail + noise, double edge, sign gives direction of transition.`],
            check: [
              TF(R`In a segmentation, two adjacent regions \(R_i\) and \(R_j\) must satisfy \(Q(R_i \cup R_j) = \text{TRUE}\).`, false, "FALSE: if the union still satisfied Q, the two regions should have been one region."),
              TF(R`Each region \(R_i\) of a segmentation must be a connected set.`, true, "Condition (b)."),
              Q(R`Which derivative produces a double-edge response at a ramp or step?`, "The second derivative", ["The first derivative", "Neither", "Both equally"], "A positive spike entering, a negative one leaving."),
              TF(R`First-order derivatives respond more strongly than second-order ones to fine detail such as thin lines and noise.`, false, "Second-order derivatives respond more strongly to fine detail (and noise)."),
              Q(R`The discrete second derivative \(\partial^2 f / \partial x^2\) is…`, R`\(f(x+1) + f(x-1) - 2f(x)\)`, [R`\(f(x+1) - f(x)\)`, R`\(f(x+1) - f(x-1)\)`, R`\(f(x+1) + f(x-1) + 2f(x)\)`], "Difference of the forward and backward differences.")
            ] },

          { id: "pointline", title: "Detecting isolated points and lines", goal: "Apply the point mask and the four line masks to a 3×3 region.",
            pages: [
              { title: "Isolated points: Laplacian + threshold", fig: { type: "grids", items: [{ rows: [[1, 1, 1], [1, -8, 1], [1, 1, 1]], hi: { "1,1": "a" }, label: "Point mask (Laplacian with diagonals)" }, { rows: [[10, 10, 10], [10, 200, 10], [10, 10, 10]], hi: { "1,1": "d" }, label: "Region" }] },
                html: h.F(R`\nabla^2 f = f(x+1,y) + f(x-1,y) + f(x,y+1) + f(x,y-1) - 4f(x,y)`) +
                  h.F(R`R = \sum_{k=1}^{9} w_k z_k \qquad g(x,y) = \begin{cases} 1 & |R(x,y)| \ge T \\ 0 & \text{otherwise}\end{cases}`) +
                  R`<p>An isolated point stands out from its surroundings, so the Laplacian response \(|R|\) exceeds \(T\). The mask's coefficients <b>sum to 0</b>, so flat areas give \(R = 0\). (It can also be thought of as a <b>correlation</b> mask.)</p>`,
                steps: [R`\(R = 8 \cdot 10 + (-8) \cdot 200 = 80 - 1600 = -1520\).`, R`\(|R| = 1520\). With, say, \(T = 900\): \(|R| \ge T\) → <b>point detected</b>.`, R`A flat region of all 10s: \(R = 8 \cdot 10 - 8 \cdot 10 = 0\) → nothing.`] },
              { title: "Lines: four direction masks", fig: { type: "grids", items: [{ rows: [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]], small: true, label: "Horizontal" }, { rows: [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]], small: true, label: "+45°" }, { rows: [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]], small: true, label: "Vertical" }, { rows: [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]], small: true, label: "−45°" }] },
                html: R`<p>Let \(R_1, R_2, R_3, R_4\) be the responses of these masks. If at a point \(|R_k| &gt; |R_j|\) for all \(j \ne k\), that point is most likely on a line in the <b>direction of mask k</b>. (Angles are measured in the book's axes, x down, y right, which is why "+45°" runs down the main diagonal.) To find lines in one direction only, run that mask and threshold its output (keeping positive values gives thinner lines).</p>`,
                steps: [R`<b>Region:</b> a thin bright horizontal line: rows \([0, 0, 0], [5, 5, 5], [0, 0, 0]\).`, R`Horizontal mask: \(2 \cdot (5 + 5 + 5) = 30\).`, R`Vertical mask: middle column hits one 5 in the middle row: \(-5 + 10 - 5 = 0\). Same for both diagonals: 0.`, R`\(|R_1| = 30\) is the largest → a <b>horizontal</b> line.`] },
              { title: "Why the Laplacian for lines, and the double-line effect", fig: { type: "img", src: "shapes", panels: [["Image", []], ["|Laplacian| (wide lines)", ["lapimg"]]] },
                html: R`<p>Second derivatives give a <b>stronger</b> response and <b>thinner</b> lines than first derivatives, so line detection uses the Laplacian. But a 2nd derivative gives a <b>double-line</b> effect (a positive and a negative response on either side). Handle it properly: taking the <b>absolute value</b> doubles the line width; keeping only the <b>positive</b> values gives narrower lines.</p>` +
                  h.note(R`Point mask: 8 neighbors = 1, center = −8; detect if \(|R| \ge T\). Line masks: 2s along the direction, −1 elsewhere; biggest \(|R_k|\) wins.`) }
            ],
            remember: [R`Point detection: Laplacian mask (1s, center −8), \(g = 1\) if \(|R| \ge T\). Coefficients sum to 0. 📝`, R`Line masks: row/column/diagonal of 2s, −1 elsewhere. Largest \(|R_k|\) gives the direction. 📝`, R`Laplacian for lines: stronger + thinner, but double-line effect; use positive values only for narrow lines.`],
            check: [
              Q(R`The point-detection mask [1 1 1; 1 −8 1; 1 1 1] is applied to a region whose 8 neighbors are 50 and center is 50. R = ?`, "0", ["400", "−400", "50"], "8·50 − 8·50 = 0: flat regions give no response."),
              Q(R`Same mask, neighbors all 20, center 100. R = ?`, "−640", ["640", "−800", "0"], "8·20 − 8·100 = 160 − 800 = −640."),
              TF(R`A point is declared detected when the mask response R itself (not its absolute value) exceeds T.`, false, R`It uses \(|R| \ge T\), so dark points on a bright background count too.`),
              Q(R`Responses at a pixel: horizontal 12, +45° 40, vertical 8, −45° 15. The pixel most likely lies on a line that is…`, "+45°", ["horizontal", "vertical", "−45°"], R`Largest \(|R_k|\) wins.`),
              TF(R`Taking the absolute value of the Laplacian gives narrower lines than keeping only its positive values.`, false, "Absolute value keeps both lobes of the double line, so lines are wider. Positive values only gives narrower lines."),
              TF(R`The coefficients of the point and line detection masks sum to zero.`, true, "So constant regions give zero response.")
            ] },

          { id: "edges", title: "Edge models and what derivatives tell you", goal: "Step, ramp, roof; the three observations; the three steps of edge detection.",
            pages: [
              { title: "Three edge models", fig: { type: "plot", x: [0, 12], y: [-0.1, 1.2], xl: "x", fns: [{ f: function (x) { return x < 2.5 ? 0.1 : 0.9; }, label: "step", lx: 0.3, n: 800, to: 4 }, { f: function (x) { return x < 5 ? 0.1 : x > 7 ? 0.9 : 0.1 + 0.8 * (x - 5) / 2; }, label: "ramp", lx: 7.2, from: 4, to: 8, color: "#ffa76b" }, { f: function (x) { return 0.1 + 0.8 * Math.max(0, 1 - Math.abs(x - 10) / 1); }, label: "roof", lx: 10.6, from: 8.5, to: 12, color: "#4cd6a0" }] },
                html: R`<p><b>Edges</b> are pixels where the brightness function changes <b>abruptly</b>.</p><ul><li><b>Step</b>: an ideal jump over 1 pixel (e.g. computer-generated images).</li><li><b>Ramp</b>: real edges are blurred and noisy, so the change takes several pixels. The edge's thickness = the ramp's length.</li><li><b>Roof</b>: a line through a region; the roof's width = the line's thickness.</li></ul><p>Real images contain all three.</p>` },
              { title: "Three observations (memorize)", fig: { type: "tiles", items: [["|f′|", "1st derivative magnitude", "detects the presence of an edge"], ["sign f″", "2nd derivative sign", "which side of the edge a pixel is on"], ["0-cross", "zero crossing of f″", "locates the center of a thick edge"]] },
                html: R`<ol><li>The <b>magnitude of the first derivative</b> detects the presence of an edge at a point.</li><li>The <b>sign of the second derivative</b> tells which side of the edge (dark or light) a pixel is on.</li><li>The <b>zero crossings of the second derivative</b> locate the <b>centers</b> of thick edges.</li></ol>` },
              { title: "Noise: why we smooth first", fig: { type: "img", src: "shapes", panels: [["Ramp edges + noise", ["gn:0.06"]], ["Gradient, no smoothing", ["gn:0.06", "grad"]], ["Smooth, then gradient", ["gn:0.06", "gauss:1.5", "grad"]]] },
                html: R`<p>Derivatives amplify noise, the 2nd derivative most of all: even noise you can barely see in the image ruins the 2nd derivative of a ramp. So edge detection has three fundamental steps:</p><ol><li><b>Smoothing</b>, for noise reduction</li><li><b>Detection</b> of all potential edge points</li><li><b>Localization</b>: select the true edge points from the candidates</li></ol>` +
                  h.trap(R`"The second derivative is less sensitive to noise than the first" is <b>false</b>.`) }
            ],
            remember: [R`Edge models: step, ramp (thickness = ramp length), roof (line).`, R`|1st derivative| detects edges; sign of 2nd derivative = side; zero crossings of 2nd = edge center. 📝`, R`Edge detection = smoothing → detection → localization. 2nd derivative is the most noise-sensitive.`],
            check: [
              Q(R`What locates the center of a thick (ramp) edge?`, "The zero crossing of the second derivative", ["The maximum of the image", "The sign of the first derivative", "The minimum of the second derivative"], "Observation 3."),
              Q(R`What tells you which side of an edge (dark or light) a pixel is on?`, "The sign of the second derivative", ["The magnitude of the first derivative", "The gradient angle only", "The zero crossing of the first derivative"], "Observation 2."),
              TF(R`The second derivative is less sensitive to noise than the first derivative.`, false, "It is more sensitive."),
              Q(R`The three fundamental steps of edge detection, in order, are…`, "smoothing, detection, localization", ["detection, smoothing, thresholding", "localization, detection, linking", "thresholding, smoothing, detection"], "Reduce noise, find candidates, keep the real ones."),
              TF(R`A roof edge models a line running through a region.`, true, "Its width is the line's thickness.")
            ] },

          { id: "gradient", title: "The gradient: magnitude, angle, Sobel and Prewitt", goal: "Compute gx, gy, M and α on a 3×3 region with Sobel by hand.",
            pages: [
              { title: "Gradient vector", fig: { type: "tiles", items: [["M", "magnitude", "√(gx² + gy²)"], ["α", "direction", "tan⁻¹(gy / gx)"], ["α − 90°", "edge direction", "the edge is ⊥ to the gradient"]] },
                html: h.F(R`\nabla f = \begin{bmatrix} g_x \\ g_y \end{bmatrix} = \begin{bmatrix} \partial f/\partial x \\ \partial f/\partial y \end{bmatrix} \qquad M(x,y) = \sqrt{g_x^2 + g_y^2} \qquad \alpha(x,y) = \tan^{-1}\!\left(\frac{g_y}{g_x}\right)`) +
                  R`<p>The gradient points in the direction of the <b>greatest rate of change</b> and is <b>perpendicular</b> to the edge (it's the edge normal). Edge direction = \(\alpha - 90°\). In practice the magnitude is often approximated by \(|g_x| + |g_y|\) (or \(\max(|g_x|, |g_y|)\)), which is cheaper but not isotropic.</p>` },
              { title: "The masks", fig: { type: "grids", items: [{ rows: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], small: true, label: "Prewitt gx" }, { rows: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], small: true, label: "Prewitt gy" }, { rows: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], small: true, label: "Sobel gx" }, { rows: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], small: true, label: "Sobel gy" }] },
                html: R`<p>With \(z_1 \dots z_9\) the 3×3 region row by row (x = row, down):</p>` +
                  h.F(R`\text{Sobel: } g_x = (z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3) \qquad g_y = (z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7)`) +
                  R`<p>Prewitt is the same with 1s instead of 2s. 2×2 masks (Roberts) are simpler but less useful (no center, and they only see diagonals). <b>Prewitt and Sobel are the most used</b>; <b>Sobel has better noise suppression</b> (the 2 gives the center row/column more weight, a built-in smoothing). All coefficients sum to 0.</p>` },
              { title: "Worked: Sobel on one region", fig: { type: "grid", rows: Z, colLabels: ["", "", ""], hi: { "1,1": "a" }, caption: "z₁ … z₉ (center z₅ = 50)." },
                html: R`<p>Find \(g_x, g_y\), the magnitude (exact and \(|g_x| + |g_y|\)) and the angle at the center.</p>`,
                steps: [R`\(g_x = (z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3) = (20 + 160 + 80) - (20 + 40 + 80) = ` + gxS + R`\).`, R`\(g_y = (z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7) = (80 + 160 + 80) - (20 + 40 + 20) = ` + gyS + R`\).`, R`\(M = \sqrt{` + gxS + "^2 + " + gyS + "^2} \\approx " + r2(MS) + R`\). Approximation \(|g_x| + |g_y| = ` + (Math.abs(gxS) + Math.abs(gyS)) + R`\).`, R`\(\alpha = \tan^{-1}(` + gyS + "/" + gxS + ") \\approx " + r2(AS) + R`°\). The edge itself runs at \(\alpha - 90° \approx ` + r2(AS - 90) + R`°\).`, R`For comparison, Prewitt gives \(g_x = ` + gxP + R`\), \(g_y = ` + gyP + R`\).`] }
            ],
            remember: [R`\(M = \sqrt{g_x^2 + g_y^2} \approx |g_x| + |g_y|\); \(\alpha = \tan^{-1}(g_y/g_x)\); gradient ⟂ edge; edge direction \(\alpha - 90°\). 📝`, R`Sobel: \(g_x = (z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3)\), \(g_y = (z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7)\). 📝`, R`Prewitt and Sobel most used; Sobel suppresses noise better. Coefficients sum to 0.`],
            check: [
              Q(R`Region rows [10 10 10], [10 10 10], [70 70 70]. Sobel \(g_x\) = ?`, "240", ["180", "0", "−240"], "(70 + 140 + 70) − (10 + 20 + 10) = 280 − 40 = 240."),
              Q(R`Same region. Sobel \(g_y\) = ?`, "0", ["240", "60", "−60"], "Each column is identical, so the right minus left column is 0."),
              Q(R`\(g_x = 30\), \(g_y = 40\). The gradient magnitude is…`, "50", ["70", "10", "1200"], "√(900 + 1600) = 50."),
              TF(R`The gradient vector at an edge point is parallel to the edge.`, false, "It's perpendicular to the edge (the edge normal)."),
              TF(R`Sobel masks have better noise-suppression characteristics than Prewitt masks.`, true, "The center weight of 2 adds smoothing."),
              Q(R`\(g_x = 20\), \(g_y = 20\). Using the approximation \(|g_x| + |g_y|\), M ≈ ?`, "40", ["28.3", "20", "400"], "20 + 20. (Exact would be 28.3.)")
            ] },

          { id: "globalt", title: "Thresholding and the basic global algorithm", goal: "Run the T = (m₁ + m₂)/2 iteration on a histogram.",
            pages: [
              { title: "Thresholding", fig: { type: "bars", vals: HN, labels: HN.map(function (_, i) { return String(i); }), caption: "A 3-bit image, 40 pixels: a dark mode and a bright mode." },
                html: h.F(R`g(x,y) = \begin{cases} 1 & f(x,y) > T \ \ (\text{object}) \\ 0 & f(x,y) \le T \ \ (\text{background})\end{cases}`) +
                  R`<p><b>Global</b> thresholding: one \(T\) for the whole image. It's intuitive, easy to implement, and computationally cheap, so it's central to segmentation. With three dominant modes, use <b>multiple</b> thresholds \(T_1 &lt; T_2\) (three output levels).</p>` },
              { title: "Basic global thresholding (iterative)", fig: { type: "flow", steps: ["pick T₀ (e.g. the mean)", "split: G₁ > T, G₂ ≤ T", "means m₁, m₂", "T = (m₁ + m₂)/2", "repeat until ΔT small"], hi: [3] },
                html: R`<ol><li>Select an initial estimate of \(T\) (the image mean is a good choice).</li><li>Segment with \(T\): \(G_1\) = pixels \(&gt; T\), \(G_2\) = pixels \(\le T\).</li><li>Compute the mean intensities \(m_1\), \(m_2\) of \(G_1\) and \(G_2\).</li><li>New threshold \(T = \tfrac{1}{2}(m_1 + m_2)\).</li><li>Repeat 2–4 until \(T\) changes by less than \(\Delta T\).</li></ol>` +
                  h.note(R`Basic global: \(T \leftarrow (m_1 + m_2)/2\), repeat until the change is below \(\Delta T\).`) },
              { title: "Worked: iterate on the histogram", fig: { type: "grid", small: true, colLabels: ["r", "0", "1", "2", "3", "4", "5", "6", "7"], rows: [["n"].concat(HN)] },
                html: R`<p>Counts above (40 pixels). Start from the mean.</p>`,
                steps: [R`<b>Mean:</b> \(m_G = \tfrac{1}{40}\sum r\,n_r = \tfrac{1}{40}(0 + 10 + 12 + 6 + 8 + 30 + 48 + 14) = ` + r2(mG) + R`\). So \(T_0 = ` + r2(mG) + R`\).`, R`\(G_2\) (\(\le ` + r2(IT[0].T) + R`\)): levels 0–3, 22 pixels, sum 28: \(m_2 = ` + r2(IT[0].m2) + R`\). \(G_1\) (levels 4–7): 18 pixels, sum 100: \(m_1 = ` + r2(IT[0].m1) + R`\).`, R`\(T_1 = (` + r2(IT[0].m1) + " + " + r2(IT[0].m2) + ")/2 = " + r2(IT[0].Tn) + R`\).`, R`Re-split with \(T_1\): still levels 0–3 vs 4–7, so the same means and \(T_2 = ` + r2(IT[IT.length - 1].Tn) + R`\). Change = 0 → <b>stop</b>. Pixels with value ≥ 4 are object.`] }
            ],
            remember: [R`\(g = 1\) if \(f &gt; T\) else 0. Global = one T. Multiple thresholds for 3 modes.`, R`Basic global algorithm: start (e.g. mean), split, \(T = (m_1 + m_2)/2\), repeat until \(\Delta T\) small. 📝`],
            check: [
              Q(R`In the basic global thresholding algorithm, the new threshold is…`, R`\((m_1 + m_2)/2\)`, [R`\(m_1 + m_2\)`, R`\(\sqrt{m_1 m_2}\)`, R`\(\max(m_1, m_2)\)`], "Midway between the two group means."),
              Q(R`With T = 100, the pixels above T have mean 160 and those at or below have mean 60. Next T?`, "110", ["100", "120", "220"], "(160 + 60)/2 = 110."),
              TF(R`The basic global thresholding algorithm stops when the change in T between iterations is smaller than a predefined ΔT.`, true, "That's step 5."),
              TF(R`Global thresholding uses a different threshold for every region of the image.`, false, "Global = one T for the whole image (that's variable/local thresholding otherwise).")
            ] },

          { id: "otsu", title: "Otsu's method", goal: "Compute σ²_B(k) for each k and pick the maximum.",
            pages: [
              { title: "Idea: maximize the between-class variance", fig: { type: "bars", vals: HP.map(r3), labels: HN.map(function (_, i) { return String(i); }), caption: "Same histogram, as probabilities pᵢ = nᵢ / MN." },
                html: R`<p>A threshold \(k\) splits the levels into \(C_1 = [0, k]\) and \(C_2 = [k+1, L-1]\). Otsu picks the \(k\) that makes the two classes as <b>separated</b> as possible: the one that <b>maximizes the between-class variance</b>.</p>` +
                  h.F(R`P_1(k) = \sum_{i=0}^{k} p_i \qquad m(k) = \sum_{i=0}^{k} i\,p_i \qquad m_G = \sum_{i=0}^{L-1} i\,p_i`) +
                  h.F(R`m_1 = \frac{m(k)}{P_1}, \quad m_2 = \frac{m_G - m(k)}{1 - P_1}, \qquad P_1 m_1 + P_2 m_2 = m_G`) +
                  h.F(R`\sigma_B^2 = P_1(m_1 - m_G)^2 + P_2(m_2 - m_G)^2 = P_1P_2(m_1 - m_2)^2 = \frac{[m_G P_1(k) - m(k)]^2}{P_1(k)[1 - P_1(k)]}`) +
                  R`<p>The farther apart the class means, the larger \(\sigma_B^2\). Choose \(k^* = \arg\max \sigma_B^2(k)\). It uses only the histogram (cumulative sums), so it's fast.</p>` },
              { title: "Worked: Otsu by hand", fig: otsuTable,
                html: R`<p>\(m_G = ` + r2(mG) + R`\). For each \(k\): accumulate \(P_1(k)\) and \(m(k)\), then \(\sigma_B^2 = [m_G P_1 - m]^2 / [P_1(1 - P_1)]\).</p>`,
                steps: [R`\(k = 0\): \(P_1 = 4/40 = 0.1\), \(m = 0\). \(\sigma_B^2 = (` + r2(mG) + R` \cdot 0.1)^2 / (0.1 \cdot 0.9) = ` + r3(OT.rows[0].sb) + R`\).`, R`\(k = 2\): \(P_1 = 20/40 = 0.5\), \(m = (10 + 12)/40 = 0.55\). \(\sigma_B^2 = (1.6 - 0.55)^2 / 0.25 = ` + r3(OT.rows[2].sb) + R`\).`, R`\(k = 3\): \(P_1 = 22/40 = 0.55\), \(m = 28/40 = 0.7\). \(\sigma_B^2 = (` + r2(mG) + R` \cdot 0.55 - 0.7)^2 / (0.55 \cdot 0.45) = ` + r3(OT.rows[3].sb) + R`\).`, R`\(k = 4\): \(\sigma_B^2 = ` + r3(OT.rows[4].sb) + R`\). It dropped, and the table shows \(k = 3\) is the max: <b>\(k^* = ` + OT.k + R`\)</b>. Pixels \(&gt; 3\) → object. (Same split as the iterative method.)`, R`Separability: \(\sigma_G^2 = \sum (i - m_G)^2 p_i = ` + r2(sG) + R`\), so \(\eta = \sigma_B^2(k^*)/\sigma_G^2 = ` + r3(OT.sb / sG) + R`\): well separated.`] },
              { title: "Separability, and when it struggles", fig: { type: "img", src: "shapes", panels: [["Noisy image", ["gn:0.15"]], ["Otsu on it", ["gn:0.15", "otsu"]], ["Smooth first, then Otsu", ["gn:0.15", "box:5", "otsu"]]] },
                html: h.F(R`\eta = \frac{\sigma_B^2(k^*)}{\sigma_G^2}, \qquad 0 \le \eta \le 1`) +
                  R`<p>\(\eta\) measures how easily separable the classes are: <b>0</b> for an image with a single constant level (no split possible), close to <b>1</b> for a clearly bimodal histogram. Noise smears the two modes together; <b>averaging</b> first sharpens them and greatly improves separability.</p>` +
                  h.note(R`Otsu: \(\sigma_B^2(k) = \frac{[m_G P_1(k) - m(k)]^2}{P_1(k)[1 - P_1(k)]}\), \(k^* = \arg\max\). \(\eta = \sigma_B^2/\sigma_G^2\).`) }
            ],
            remember: [R`Otsu maximizes the between-class variance \(\sigma_B^2 = P_1P_2(m_1 - m_2)^2\). 📝`, R`Compute form: \(\sigma_B^2(k) = [m_G P_1(k) - m(k)]^2 / (P_1(k)[1 - P_1(k)])\). 📝`, R`\(\eta = \sigma_B^2(k^*)/\sigma_G^2 \in [0, 1]\). Smoothing helps a noisy image.`],
            check: [
              Q(R`Otsu's method chooses the threshold that…`, "maximizes the between-class variance", ["minimizes the between-class variance", "maximizes the global variance", "equals the global mean"], R`\(k^* = \arg\max \sigma_B^2(k)\).`),
              Q(R`\(P_1 = 0.5\), \(m_1 = 2\), \(m_2 = 6\). \(\sigma_B^2\) = ?`, "4", ["2", "8", "16"], R`\(P_1P_2(m_1 - m_2)^2 = 0.25 \cdot 16 = 4\).`),
              TF(R`Otsu's separability measure η is 1 for an image with a single constant intensity.`, false, "It's 0 then: there's nothing to separate. Close to 1 = clearly bimodal."),
              TF(R`Otsu's method needs only the image histogram.`, true, "Everything comes from pᵢ and cumulative sums."),
              Q(R`Which is a correct expression for the global mean?`, R`\(m_G = P_1 m_1 + P_2 m_2\)`, [R`\(m_G = (m_1 + m_2)/2\)`, R`\(m_G = m_1 m_2\)`, R`\(m_G = P_1 m_2 + P_2 m_1\)`], "The class means weighted by class probabilities."),
              TF(R`Smoothing a noisy image before Otsu thresholding can greatly improve separability.`, true, "The slides' example: averaging improves separability.")
            ] }
        ],
        cards: [
          [R`Five conditions of a segmentation`, R`\(\bigcup R_i = R\); each \(R_i\) connected; \(R_i \cap R_j = \varnothing\); \(Q(R_i)\) TRUE; \(Q(R_i \cup R_j)\) FALSE for adjacent regions.`],
          [R`Discrete 1st and 2nd derivatives`, R`\(f(x+1) - f(x)\); \(f(x+1) + f(x-1) - 2f(x)\)`],
          [R`1st vs 2nd derivative: which gives thicker edges? double edges? more noise?`, R`Thicker: 1st. Double edge: 2nd. More noise-sensitive: 2nd.`],
          [R`Point detection mask and rule`, R`[1 1 1; 1 −8 1; 1 1 1]; point if \(|R| \ge T\).`],
          [R`Horizontal line mask`, R`[−1 −1 −1; 2 2 2; −1 −1 −1]`],
          [R`How to pick a line's direction from 4 masks`, R`The mask with the largest \(|R_k|\).`],
          [R`Three edge models`, R`Step, ramp, roof.`],
          [R`What does each tell you: |f′|, sign of f″, zero crossing of f″?`, R`Edge present; which side of the edge; center of a thick edge.`],
          [R`Three steps of edge detection`, R`Smoothing, detection, localization.`],
          [R`Gradient magnitude and angle`, R`\(M = \sqrt{g_x^2 + g_y^2} \approx |g_x| + |g_y|\); \(\alpha = \tan^{-1}(g_y/g_x)\); edge ⟂ gradient.`],
          [R`Sobel \(g_x\) and \(g_y\)`, R`\(g_x = (z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3)\); \(g_y = (z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7)\)`],
          [R`Sobel vs Prewitt`, R`Sobel has a 2 in the middle: better noise suppression.`],
          [R`Basic global thresholding`, R`Start T, split, \(T = (m_1 + m_2)/2\), repeat until change < ΔT.`],
          [R`Otsu criterion`, R`Maximize \(\sigma_B^2(k) = \frac{[m_G P_1 - m]^2}{P_1(1 - P_1)} = P_1P_2(m_1 - m_2)^2\).`],
          [R`Otsu separability measure`, R`\(\eta = \sigma_B^2(k^*)/\sigma_G^2\), between 0 (one level) and 1 (clear bimodal).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "log", title: "Marr-Hildreth: the Laplacian of Gaussian", goal: "LoG formula, the three steps, and the 6σ rule.",
            pages: [
              { title: "LoG: smooth and take the Laplacian in one operator", fig: { type: "plot", x: [-4, 4], y: [-2.2, 0.6], xl: "r = √(x² + y²), σ = 1", vlines: [[-Math.SQRT2, "−σ√2"], [Math.SQRT2, "σ√2"]], fns: [{ f: function (r) { return (r * r - 2) * Math.exp(-r * r / 2); }, label: "∇²G", lx: 2.2 }], caption: "∇²G for σ = 1: negative in the middle, zero at r = σ√2. Flip the sign and it looks like a sombrero (the Mexican hat)." },
                html: h.F(R`G(x,y) = e^{-\frac{x^2 + y^2}{2\sigma^2}} \qquad \nabla^2 G(x,y) = \left[\frac{x^2 + y^2 - 2\sigma^2}{\sigma^4}\right] e^{-\frac{x^2 + y^2}{2\sigma^2}}`) +
                  R`<p>The Laplacian is <b>never used alone</b> because it's so noise-sensitive. Combining it with a Gaussian gives the <b>Laplacian of Gaussian</b> (LoG), sometimes called the <b>Mexican hat</b> operator (strictly, \(-\nabla^2 G\) is the upright hat). \(\sigma\) is the <b>space constant</b>: small operators for sharp detail, large ones for blurry edges.</p>` +
                  h.trap(R`The slide's last line writes the numerator as \(x^2 + y^2 - \sigma^2\). Doing the derivative carefully (sum the two terms \(\frac{x^2}{\sigma^4} - \frac{1}{\sigma^2}\) and \(\frac{y^2}{\sigma^4} - \frac{1}{\sigma^2}\)) gives \(x^2 + y^2 - 2\sigma^2\), the standard G&W form. Zero crossings are at \(x^2 + y^2 = 2\sigma^2\).`) },
              { title: "The algorithm", fig: { type: "img", src: "shapes", panels: [["Image", []], ["Zero crossings, T = 0", ["logzc:2:0"]], ["Zero crossings, T > 0", ["logzc:2:0.12"]]] },
                html: R`<ol><li>Filter the image with an \(n \times n\) <b>Gaussian lowpass</b> filter, \(n\) = the smallest <b>odd</b> integer \(\ge 6\sigma\). (Gaussian = smooth in both space and frequency, so no ringing.)</li><li>Compute the <b>Laplacian</b> of the result: \(g(x,y) = \nabla^2[G(x,y) \star f(x,y)]\) (equivalently, filter with the LoG).</li><li>Find the <b>zero crossings</b> of \(g\).</li></ol>
                <p>The Laplacian is <b>isotropic</b> (rotation-invariant), so one operator finds edges in every direction (no need for multiple masks). Zero crossings with \(T = 0\) give the closed-loop <b>"spaghetti effect"</b>; requiring the sign change to be bigger than a threshold (e.g. 4% of the max) keeps only the strong edges.</p>` +
                  h.note(R`\(n\) = smallest odd integer \(\ge 6\sigma\). Rule of thumb: \(\sigma\) ≈ the smallest dimension of interest. Steps: Gaussian → Laplacian → zero crossings.`),
                steps: [R`<b>Problem.</b> \(\sigma = 2\). Kernel size?`, R`\(6\sigma = 12\); smallest odd integer \(\ge 12\) is <b>13</b> → a 13×13 Gaussian.`, R`\(\sigma = 1.5\): \(6\sigma = 9\), already odd → <b>9×9</b>.`] }
            ],
            remember: [R`LoG: \(\nabla^2 G = \frac{x^2 + y^2 - 2\sigma^2}{\sigma^4} e^{-(x^2 + y^2)/2\sigma^2}\); "Mexican hat". 📝`, R`Marr-Hildreth: Gaussian n×n (n = smallest odd ≥ 6σ) → Laplacian → zero crossings. 📝`, R`Laplacian is isotropic. T = 0 gives spaghetti; threshold the zero crossings.`],
            check: [
              Q(R`For σ = 3, the Marr-Hildreth Gaussian kernel size n is…`, "19", ["18", "9", "17"], "6σ = 18; the smallest odd integer ≥ 18 is 19."),
              Q(R`The steps of the Marr-Hildreth detector are…`, "Gaussian smoothing, Laplacian, zero crossings", ["Gradient, non-maxima suppression, hysteresis", "Laplacian, Gaussian, thresholding at T = 0", "Sobel, Hough, linking"], "Smooth, second derivative, find where it crosses zero."),
              TF(R`The Laplacian is commonly used directly for edge detection, without smoothing.`, false, "It is never used alone because of its strong noise sensitivity."),
              TF(R`The LoG operator is isotropic, so a single operator detects edges in any direction.`, true, "The Laplacian is rotation-invariant."),
              Q(R`Zero crossings found with threshold T = 0 produce…`, "the spaghetti effect (many closed loops)", ["no edges at all", "only the strongest edges", "double edges"], "Every tiny sign change counts."),
              TF(R`The LoG is sometimes called the Mexican hat operator.`, true, "From its shape (strictly, −∇²G is the upright hat).")
            ] },

          { id: "canny", title: "The Canny edge detector", goal: "Three criteria, four steps, nonmaxima suppression and hysteresis.",
            pages: [
              { title: "Three goals", fig: { type: "tiles", items: [["1", "Low error rate", "find all real edges, no spurious ones"], ["2", "Well localized", "edge points as close as possible to the true edge"], ["3", "Single response", "one point per true edge point"]] },
                html: R`<p>Canny's detector is <b>optimal for step edges corrupted by white (Gaussian) noise</b>. It's designed to meet three criteria: low error rate, good localization, and a single edge-point response (minimum number of local maxima around the true edge).</p>` },
              { title: "The four steps", fig: { type: "flow", steps: ["1. Gaussian smoothing", "2. gradient M and α", "3. nonmaxima suppression", "4. double threshold + connectivity"], hi: [2, 3] },
                html: R`<ol><li><b>Smooth</b> with a Gaussian: \(f_s = G \star f\).</li><li><b>Gradient</b> magnitude \(M = \sqrt{g_x^2 + g_y^2}\) and angle \(\alpha = \tan^{-1}(g_y/g_x)\) (any mask pair: Sobel, Prewitt...).</li><li><b>Nonmaxima suppression</b>: M has wide ridges around maxima; thin them.<ul><li>Quantize \(\alpha\) to the nearest of 4 directions \(d_k\): horizontal, −45°, vertical, +45°.</li><li>If \(M(x,y)\) is <b>less than at least one</b> of its two neighbors along \(d_k\), set \(g_N = 0\); otherwise \(g_N = M\).</li></ul></li><li><b>Hysteresis thresholding</b> with two thresholds, then <b>connectivity analysis</b> to link edges.</li></ol>` },
              { title: "Hysteresis (double) thresholding", fig: { type: "vs", items: [["Strong: g_NH", R`<p>\(g_N \ge T_H\). Definitely edges, but with gaps.</p>`], ["Weak: g_NL", R`<p>\(T_L \le g_N &lt; T_H\) (computed as \(g_{NL} - g_{NH}\)). Kept <b>only if 8-connected to a strong pixel</b>.</p>`]] },
                html: R`<p>Recommended ratio \(T_H : T_L\) = <b>2:1 or 3:1</b>. Linking: visit each strong pixel \(p\); mark every weak pixel 8-connected to it as valid; at the end set all unmarked weak pixels to 0. Final edges = \(g_{NH}\) + the valid weak pixels.</p>` +
                  h.note(R`Canny: Gaussian → gradient (M, α) → nonmaxima suppression (4 directions) → hysteresis \(T_H : T_L\) = 2:1 or 3:1 + 8-connected linking.`),
                steps: [R`<b>Problem.</b> \(T_H = 90\), ratio 3:1. A pixel has \(g_N = 40\) and touches (8-connected) a pixel with \(g_N = 120\). Keep it?`, R`\(T_L = 30\). \(40 \ge 30\) but \(&lt; 90\): weak.`, R`It is 8-connected to a strong pixel (\(120 \ge 90\)) → <b>kept</b>. If it touched only other weak pixels with no path to a strong one, it would be dropped.`] }
            ],
            remember: [R`Canny goals: low error, good localization, single response. Optimal for step edges + white noise.`, R`Steps: Gaussian → M, α → nonmaxima suppression → hysteresis + connectivity. 📝`, R`NMS: zero M if it's smaller than either neighbor along the quantized gradient direction.`, R`\(T_H : T_L\) = 2:1 or 3:1; weak pixels kept only if 8-connected to strong ones. 📝`],
            check: [
              Q(R`Which step of Canny thins the wide ridges of the gradient magnitude?`, "Nonmaxima suppression", ["Gaussian smoothing", "Hysteresis thresholding", "Zero-crossing detection"], "It keeps only local maxima along the gradient direction."),
              Q(R`Recommended ratio of high to low threshold in Canny?`, "2:1 or 3:1", ["1:1", "10:1", "1:2"], "From the slides."),
              TF(R`In Canny's method, a weak edge pixel is kept only if it is connected to a strong edge pixel.`, true, "Using 8-connectivity."),
              TF(R`Canny's detector finds edges as zero crossings of the second derivative.`, false, "That's Marr-Hildreth. Canny uses the gradient magnitude with nonmaxima suppression."),
              Q(R`In nonmaxima suppression, \(M(x,y)\) is set to 0 when…`, "it is smaller than at least one of its two neighbors along the gradient direction", ["it is larger than both neighbors", "it is below the low threshold", "its angle is not horizontal"], "Only the ridge's peak survives."),
              TF(R`Canny's detector is designed to be optimal for step edges corrupted by white noise.`, true, "That's its design assumption.")
            ] },

          { id: "hough", title: "The Hough transform", goal: "Map points to sinusoids in ρθ space and read off a line.",
            pages: [
              { title: "From points to curves", fig: { type: "plot", x: [-90, 90], y: [-6, 7], xl: "θ (degrees)", yl: "ρ", xticks: [[-90, "−90"], [-45, "−45"], [0, "0"], [45, "45"], [90, "90"]], pts: [[45, 6 / Math.SQRT2, "(45°, 4.24)"]], fns: HPTS.map(function (p, i) { return { f: rho(p), label: "(" + p[0] + "," + p[1] + ")", lx: -85 + i * 22 }; }), caption: "Three collinear points on x + y = 6: their sinusoids meet at one (ρ, θ)." },
                html: R`<p>Each point \((x_i, y_i)\) lies on infinitely many lines. In slope-intercept form \(y_i = a x_i + b\), so in <b>parameter space</b> \((a, b)\) the point becomes the line \(b = -x_i a + y_i\). Collinear points give lines that all cross at the \((a', b')\) of their common line.</p>
                <p>Problem: \(a \to \infty\) for vertical lines, so the \((a, b)\) space is unbounded. That's why the practical version uses the <b>normal representation</b>:</p>` +
                  h.F(R`x\cos\theta + y\sin\theta = \rho, \qquad -90° \le \theta \le 90°`) +
                  R`<p>Each point gives a <b>sinusoid</b> in the \(\rho\theta\) plane. \(M\) collinear points give \(M\) sinusoids that <b>intersect at one \((\rho_i, \theta_j)\)</b>. In G&W's axes a horizontal line has \(\theta = 0°\) and a vertical line \(\theta = 90°\).</p>` },
              { title: "Accumulator cells", fig: { type: "flow", steps: ["binary edge image", "quantize ρθ into cells", "each edge point votes along its sinusoid", "peaks = lines", "check the pixels in each peak's cell"], hi: [3] },
                html: R`<p>Quantize the \(\rho\theta\) plane into <b>accumulator cells</b>, all set to 0. For every edge point and every \(\theta\), compute \(\rho\) and increment the nearest cell. A cell with count \(Q\) means \(Q\) points lie on that line. <b>Local maxima</b> = significant lines.</p>
                <p>Edge linking with Hough: (1) binary edge image (e.g. Canny); (2) specify subdivisions of the \(\rho\theta\) plane; (3) examine the counts for high concentrations; (4) examine the relationship (continuity) between pixels in a chosen cell.</p>`,
                steps: [R`<b>Problem.</b> Which \((\rho, \theta)\) does the line through (2, 4), (3, 3), (5, 1) have?`, R`All satisfy \(x + y = 6\). Normalize: divide by \(\sqrt{2}\): \(x \cos 45° + y \sin 45° = 6/\sqrt{2}\).`, R`So \(\theta = 45°\), \(\rho = 6/\sqrt 2 \approx 4.24\): the crossing point in the plot.`] },
              { title: "Pros and cons", fig: { type: "vs", items: [["Advantages", R`<ul><li>Conceptually simple, easy to implement</li><li>Handles <b>missing and occluded</b> data (robust to noise)</li><li>Works for any parametric curve (circles: 3 parameters)</li></ul>`], ["Disadvantages", R`<ul><li>Computationally complex for objects with many parameters</li><li>Looks for only one type of object</li><li>Can't find the <b>length and position</b> of a line segment</li></ul>`]] },
                html: R`<p>Developed by Paul Hough (1962, patented by IBM). It is a <b>global</b> edge-linking method: it doesn't need the points to be neighbors.</p>` +
                  h.note(R`Hough: \(\rho = x\cos\theta + y\sin\theta\); point → sinusoid; collinear points → sinusoids meet at one \((\rho, \theta)\); peaks in the accumulator = lines.`) }
            ],
            remember: [R`\(\rho = x\cos\theta + y\sin\theta\): each point → a sinusoid in ρθ space. Collinear points → common intersection. 📝`, R`(a, b) slope-intercept form fails because the slope → ∞ for vertical lines.`, R`Accumulator cells: vote, peaks = lines. Robust to gaps/occlusion; can't give segment length/position; costly with many parameters.`],
            check: [
              Q(R`In the normal (ρ, θ) parameterization, a single image point maps to…`, "a sinusoid in the ρθ plane", ["a single point", "a straight line in the ρθ plane", "a circle"], R`\(\rho = x\cos\theta + y\sin\theta\) as a function of θ.`),
              TF(R`The (a, b) slope-intercept parameter space is preferred in practice because it is bounded.`, false, "It's unbounded (vertical lines have infinite slope); that's why ρθ is used."),
              Q(R`The line \(x = 5\) (θ = 0° in the ρθ form) has ρ = ?`, "5", ["0", "−5", "5√2"], R`\(x\cos 0 + y \sin 0 = x = 5\).`),
              TF(R`The Hough transform can tell you the exact length and end points of the line segment it detects.`, false, "That's one of its listed disadvantages."),
              TF(R`The Hough transform can detect lines even when parts of them are missing or occluded.`, true, "Every point votes independently."),
              Q(R`In the accumulator array, a significant line shows up as…`, "a local maximum (a cell with a high count)", ["a cell with count zero", "a sinusoid", "a ridge of constant height"], "Many points voted for the same (ρ, θ).")
            ] },

          { id: "linking", title: "Local edge linking", goal: "Link neighbors that are similar in gradient magnitude and angle.",
            pages: [
              { title: "Similar magnitude and similar angle", fig: { type: "tiles", items: [["|ΔM| ≤ E", "magnitude test", "M(s,t) close to M(x,y)"], ["|Δα| ≤ A", "angle test", "α(s,t) close to α(x,y)"], ["both", "→ link", "(s,t) joins (x,y)'s edge"]] },
                html: R`<p>Edge detection is typically followed by <b>linking</b> to assemble edge pixels into meaningful edges. <b>Local</b> processing looks at a small neighborhood \(S_{xy}\) of every edge point. A pixel \((s,t) \in S_{xy}\) is linked to \((x,y)\) if <b>both</b>:</p>` +
                  h.F(R`|M(s,t) - M(x,y)| \le E \qquad\text{and}\qquad |\alpha(s,t) - \alpha(x,y)| \le A`) },
              { title: "The simplified algorithm", fig: { type: "flow", steps: ["M and α", "g = 1 if M > T_M and α = A ± T_A", "fill row gaps ≤ K", "rotate g, repeat for other directions"], hi: [1] },
                html: R`<ol><li>Compute the gradient magnitude and angle arrays \(M\) and \(\alpha\).</li><li>Binary image: \(g(x,y) = 1\) if \(M(x,y) &gt; T_M\) <b>and</b> \(\alpha(x,y) = A \pm T_A\), else 0. (\(A\) = a chosen direction, \(T_A\) = a band of acceptable directions.)</li><li>Scan each row of \(g\) and fill (set to 1) every gap of 0s no longer than \(K\).</li><li>For other directions, rotate \(g\) by that angle and repeat step 3.</li></ol>` +
                  h.trap(R`Local linking is <b>local</b>: it only links neighbors. Hough is the <b>global</b> method.`) }
            ],
            remember: [R`Local linking: link (s, t) to (x, y) if \(|M(s,t) - M(x,y)| \le E\) and \(|\alpha(s,t) - \alpha(x,y)| \le A\). 📝`, R`Simplified: threshold M (\(T_M\)) and angle (\(A \pm T_A\)), fill row gaps ≤ K, rotate for other directions.`, R`Local = neighborhood based; Hough = global.`],
            check: [
              Q(R`In local edge linking, two edge pixels are linked when…`, "both their gradient magnitudes and angles are similar", ["their intensities are equal", "they lie on the same Hough sinusoid", "either magnitude or angle is similar"], "Both criteria must hold."),
              Q(R`In the simplified local-linking algorithm, K is…`, "the longest gap of 0s in a row that gets filled", ["the gradient threshold", "the angle band", "the neighborhood size"], "Gaps up to K pixels are bridged."),
              TF(R`Local edge linking is a global method that doesn't need edge points to be neighbors.`, false, "That describes the Hough transform. Local linking works within a small neighborhood."),
              TF(R`To link edges in a direction other than horizontal, the simplified algorithm rotates the image and repeats the row scan.`, true, "Step 4.")
            ] }
        ],
        cards: [
          [R`LoG formula`, R`\(\nabla^2 G = \frac{x^2 + y^2 - 2\sigma^2}{\sigma^4} e^{-(x^2 + y^2)/2\sigma^2}\)`],
          [R`Marr-Hildreth steps`, R`n×n Gaussian (n = smallest odd ≥ 6σ) → Laplacian → zero crossings.`],
          [R`Why is the Laplacian never used alone?`, R`Strong noise sensitivity. Combine with a Gaussian (LoG).`],
          [R`Spaghetti effect`, R`Many closed-loop edges from zero crossings with threshold T = 0.`],
          [R`Canny's three criteria`, R`Low error rate, good localization, single response per edge point.`],
          [R`Canny's four steps`, R`Gaussian smoothing; gradient M, α; nonmaxima suppression; hysteresis thresholding + connectivity.`],
          [R`Nonmaxima suppression rule`, R`Quantize α to 4 directions; if M is less than either neighbor along that direction, set it to 0.`],
          [R`Canny threshold ratio`, R`\(T_H : T_L\) = 2:1 or 3:1. Weak pixels kept if 8-connected to strong.`],
          [R`Hough normal representation`, R`\(x\cos\theta + y\sin\theta = \rho\); a point → sinusoid.`],
          [R`Why not use (a, b) for Hough?`, R`Slope → ∞ for vertical lines (unbounded).`],
          [R`Hough disadvantages`, R`Costly with many parameters; one object type; no segment length/position.`],
          [R`Local edge linking criteria`, R`\(|M(s,t) - M(x,y)| \le E\) and \(|\alpha(s,t) - \alpha(x,y)| \le A\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "masks", title: "Roberts and Kirsch compass masks", goal: "Recognize the 2×2 Roberts pair and the 8 Kirsch kernels.",
            pages: [
              { title: "Roberts cross-gradient", fig: { type: "grids", items: [{ rows: [[-1, 0], [0, 1]], label: "gx" }, { rows: [[0, -1], [1, 0]], label: "gy" }] },
                html: h.F(R`g_x = z_9 - z_5, \qquad g_y = z_8 - z_6`) +
                  R`<p>The 2×2 Roberts masks take <b>diagonal</b> differences. Simple, but even-sized masks have no center of symmetry and are less useful than 3×3 masks. For diagonal edges, 3×3 versions of Prewitt and Sobel exist too (rotated by 45°).</p>` },
              { title: "Kirsch compass kernels", fig: { type: "grids", items: [{ rows: [[-3, -3, 5], [-3, 0, 5], [-3, -3, 5]], small: true, label: "N" }, { rows: [[-3, 5, 5], [-3, 0, 5], [-3, -3, -3]], small: true, label: "NW" }, { rows: [[5, 5, 5], [-3, 0, -3], [-3, -3, -3]], small: true, label: "W" }, { rows: [[5, 5, -3], [5, 0, -3], [-3, -3, -3]], small: true, label: "SW" }] },
                html: R`<p><b>Eight</b> 3×3 kernels (N, NW, W, SW, S, SE, E, NE), each with three 5s and five −3s (sum = 0), rotated in 45° steps. Convolve with all eight; at each pixel the <b>strongest response</b> gives the edge magnitude and its kernel gives the edge <b>direction</b>. (The labels follow the book's figure; the other four are the 180° rotations.)</p>` +
                  h.aside(R`The gradient <b>angle image</b> isn't as obviously useful as the magnitude, but it complements it: areas of constant intensity have the same gradient vector.`) }
            ],
            remember: [R`Roberts: 2×2 diagonal differences \(z_9 - z_5\), \(z_8 - z_6\); simple but less useful than 3×3.`, R`Kirsch: 8 compass kernels (5s and −3s); the strongest response gives magnitude and direction.`],
            check: [
              Q(R`How many Kirsch compass kernels are there?`, "8", ["4", "2", "9"], "One per 45° direction."),
              TF(R`The Roberts cross-gradient operators are 3×3 masks.`, false, "They're 2×2."),
              Q(R`Kirsch kernel coefficients are…`, "three 5s and five −3s (center 0)", ["four 2s and four −2s", "all 1s with center −8", "a row of 2s and the rest −1"], "They sum to 0."),
              TF(R`With compass kernels, the edge direction at a pixel is given by the kernel with the strongest response.`, true, "That's the point of using all eight.")
            ] },

          { id: "threshmore", title: "What makes thresholding hard, and using edges to help", goal: "Noise, illumination, multiple thresholds, and edge-guided histograms.",
            pages: [
              { title: "Things that break a global threshold", fig: { type: "img", src: "shapes", panels: [["Clean", []], ["Small noise", ["gn:0.04"]], ["Large noise", ["gn:0.2"]]] },
                html: R`<p>Thresholding works when the histogram has <b>well-separated peaks</b>. What spoils it:</p><ul><li><b>Noise</b>: with Gaussian noise of σ = 10 the peaks are still separate; at σ = 50 they merge and no single T works.</li><li><b>Nonuniform illumination and reflectance</b>: multiplying by an intensity ramp (0.2 to 0.6) smears the modes. (Recall \(f = i \cdot r\).)</li><li>Also: the distance between peaks, the relative sizes of object and background.</li></ul>` +
                  h.F(R`\text{Multiple thresholds: } g(x,y) = \begin{cases} a & f > T_2 \\ b & T_1 < f \le T_2 \\ c & f \le T_1 \end{cases}`) },
              { title: "Use edges to improve global thresholding", fig: { type: "flow", steps: ["edge image (|∇f| or |∇²f|)", "threshold it (high T) → mask", "keep f only at strong-edge pixels", "histogram of those pixels", "Otsu on that histogram, apply to f"], hi: [3] },
                html: R`<p>When the object is <b>small</b> compared to the background, its peak is tiny and even smoothing doesn't help. Fix: build the histogram only from pixels <b>near edges</b>, where object and background are about equally represented, so the histogram becomes balanced and bimodal.</p><ol><li>Compute an edge image: gradient magnitude or |Laplacian|.</li><li>Threshold it with a (high) value T.</li><li>Use that as a mask: keep \(f(x,y)\) only at "strong" edge pixels.</li><li>Histogram the kept pixels.</li><li>Use that histogram (e.g. with Otsu) to segment the <b>original</b> \(f\) globally.</li></ol>` +
                  h.trap(R`The threshold found on the edge-masked histogram is applied to the <b>whole original image</b>, not just to the edge pixels.`) }
            ],
            remember: [R`Noise, uneven illumination/reflectance, small objects, close peaks all hurt global thresholding.`, R`Multiple thresholds \(T_1 &lt; T_2\) for three modes.`, R`Edge-guided: histogram only the pixels at strong edges (gradient or |Laplacian| mask), then threshold the original image with it.`],
            check: [
              TF(R`Nonuniform illumination can make a global threshold fail even when the objects are clearly visible.`, true, "The ramp smears the histogram modes together."),
              Q(R`Why use only pixels near edges to build the thresholding histogram?`, "Object and background are about equally represented there, giving a balanced bimodal histogram", ["Edge pixels have no noise", "It makes the image smaller", "Edges have the global mean intensity"], "Helps when the object is small."),
              TF(R`When the object is very small relative to the background, averaging the image always solves the thresholding problem.`, false, "The slides' example: averaging does not improve separability there; edge masking does."),
              Q(R`Multiple thresholding with T₁ < T₂ produces how many output classes?`, "3", ["2", "4", "1"], R`Above \(T_2\), between, and below \(T_1\).`)
            ] }
        ],
        cards: [
          [R`Roberts masks`, R`2×2: [−1 0; 0 1] and [0 −1; 1 0] (diagonal differences).`],
          [R`Kirsch compass kernels`, R`8 kernels, 5s and −3s; the strongest response gives magnitude and direction.`],
          [R`What spoils global thresholding?`, R`Noise, nonuniform illumination/reflectance, small objects, close or unequal peaks.`],
          [R`Edge-guided thresholding`, R`Mask with strong edges (gradient or |Laplacian|), histogram those pixels, threshold the original with it.`]
        ]
      }
    }
  });
})();
