/* DIP Lecture 5: Image Restoration (lecture5-final.pdf, G&W ch. 5).
   T1: degradation model, the main noise PDFs, mean filters, order-statistic filters, inverse vs Wiener.
   T2: Rayleigh/Erlang/exponential, adaptive local filter, adaptive median, periodic noise + estimating noise,
       estimating H (turbulence, motion blur).
   T3: optimum notch filtering, constrained least squares, SNR/MSE.
   Slide fixes: Rayleigh mean is a + sqrt(πb/4) (slide drops the root); Gaussian ±σ holds ~68% (slide says 70%).
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  var SQ2PI = Math.sqrt(2 * Math.PI);
  function fact(n) { return n <= 1 ? 1 : n * fact(n - 1); }
  function sinc(x) { return Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x); }
  var BLUR = ["motion:9:6", "gn:0.01"];

  Course.lecture("dip", {
    id: "l5", n: 5, title: "Image restoration",
    blurb: "The degradation model, noise PDFs, mean and order-statistic filters, adaptive filters, periodic noise, motion blur, inverse and Wiener filtering.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "model", title: "The degradation model", goal: "Write g = h * f + η and G = HF + N, and know what restoration means.",
            pages: [
              { title: "What went wrong, as an equation", fig: { type: "flow", steps: ["f(x,y)<br><small>true image</small>", "degradation H<br><small>blur: h(x,y)</small>", "+ noise η(x,y)", "g(x,y)<br><small>what we have</small>", "restoration filter(s)", "f̂(x,y)<br><small>estimate</small>"], hi: [3] },
                html: R`<p><b>Restoration</b> recovers an image that was degraded, using <b>prior knowledge</b> of the degradation: model the damage, then apply the inverse process. It is <b>objective</b> (aims at the true \(f\)); enhancement is subjective.</p>` +
                  h.F(R`g(x,y) = h(x,y) * f(x,y) + \eta(x,y) \qquad\Longleftrightarrow\qquad G(u,v) = H(u,v)F(u,v) + N(u,v)`) +
                  R`<p>This form needs \(H\) to be <b>linear and position-invariant</b> (LPI): then the degradation is a convolution with \(h\), the <b>point spread function</b> (PSF). Blur sources: camera motion/shake, out-of-focus optics, atmospheric scattering. Noise sources: the sensor (CCD/CMOS) and circuits, quantization, transmission.</p>` },
              { title: "Two cases", fig: { type: "vs", items: [["Noise only (H = 1)", R`<p>\(g = f + \eta\), \(G = F + N\).</p><p>Random noise → <b>spatial filters</b> (mean, order-statistic, adaptive).<br>Periodic noise → <b>frequency</b> filters (notch).</p>`], ["Blur + noise", R`<p>\(G = HF + N\).</p><p>Estimate \(H\), then <b>inverse</b>, <b>Wiener</b> or <b>constrained least squares</b> filtering.</p>`]] },
                html: R`<p>Standard noise assumptions (except periodic noise): the noise is <b>independent of spatial coordinates</b> and <b>uncorrelated with the image</b>. <b>White noise</b> = its Fourier spectrum is <b>constant</b> (all frequencies equally).</p>` +
                  h.trap(R`"White noise has a Fourier spectrum concentrated at low frequencies" is <b>false</b>. White = constant spectrum.`) }
            ],
            remember: [R`\(g = h * f + \eta\); \(G = HF + N\) (H linear, position-invariant; h = PSF). 📝`, R`Restoration = objective, model-based; enhancement = subjective.`, R`Noise only: spatial filters (random) or notch (periodic). Blur + noise: inverse / Wiener / CLS.`, R`White noise: constant spectrum. Usual assumptions: independent of position, uncorrelated with the image.`],
            check: [
              Q(R`The frequency-domain degradation model is…`, R`\(G = HF + N\)`, [R`\(G = H * F + N\)`, R`\(G = F/H + N\)`, R`\(G = HF \cdot N\)`], "Convolution in space becomes multiplication."),
              TF(R`Image restoration is objective, while image enhancement is subjective.`, true, "Restoration aims at the true image using a degradation model."),
              TF(R`White noise has a constant Fourier spectrum.`, true, "All frequencies equally, like white light."),
              Q(R`For the degradation to be written as a convolution, H must be…`, "Linear and position-invariant", ["Nonlinear", "Periodic", "Zero-mean"], "LPI systems are fully described by their impulse response (PSF).")
            ] },

          { id: "noise", title: "Noise models: Gaussian, uniform, impulse", goal: "Know each PDF's shape, mean, variance, and where it shows up.",
            pages: [
              { title: "Gaussian noise", fig: { type: "plot", x: [-4, 4], y: [0, 0.45], xl: "z", vlines: [[-1, "−σ"], [1, "+σ"]], fns: [{ f: function (z) { return Math.exp(-z * z / 2) / SQ2PI; }, label: "p(z)", area: true }], caption: "About 68% of values within ±σ (slide rounds to 70%), 95% within ±2σ." },
                html: h.F(R`p(z) = \frac{1}{\sqrt{2\pi}\,\sigma}e^{-(z - \bar z)^2/2\sigma^2}`) +
                  R`<p>Mean \(\bar z\), standard deviation \(\sigma\). Arises in <b>acquisition</b>: sensor/<b>electronic circuit</b> noise, thermal vibration of atoms, poor illumination, high temperature. The standard model for amplifier noise. Mathematically the easiest, so it's used most.</p>` },
              { title: "Uniform noise", fig: { type: "plot", x: [-1, 7], y: [0, 0.3], xl: "z", xticks: [[0, "a"], [5, "b"]], fns: [{ f: function (z) { return z >= 0 && z <= 5 ? 0.2 : 0; }, label: "1/(b−a)", area: true, n: 800, lx: 2 }] },
                html: h.F(R`p(z) = \frac{1}{b - a},\ a \le z \le b \qquad \bar z = \frac{a + b}{2} \qquad \sigma^2 = \frac{(b - a)^2}{12}`),
                steps: [R`<b>Problem.</b> Uniform noise on [−6, 6]. Mean and variance?`, R`\(\bar z = 0\).`, R`\(\sigma^2 = 12^2/12 = 12\).`] },
              { title: "Impulse (salt-and-pepper) noise", fig: { type: "plot", x: [-20, 280], y: [0, 1], xl: "z", xticks: [[0, "a = 0"], [255, "b = 255"]], fns: [{ f: function (z) { return Math.abs(z) < 2 ? 0.8 : 0; }, n: 1500, label: "P_a (pepper)", lx: 4 }, { f: function (z) { return Math.abs(z - 255) < 2 ? 0.6 : 0; }, n: 1500, label: "P_b (salt)", lx: 180 }] },
                html: h.F(R`p(z) = \begin{cases} P_a & z = a \\ P_b & z = b \\ 0 & \text{otherwise}\end{cases}`) +
                  R`<p>If \(b &gt; a\), level \(b\) shows as a <b>light dot</b> (<b>salt</b>) and \(a\) as a <b>dark dot</b> (<b>pepper</b>). Both present: <b>bipolar</b>. Only one (\(P_a\) or \(P_b = 0\)): <b>unipolar</b>. Caused by quick transients (faulty switching).</p>` +
                  h.key(R`Salt = white dots. Pepper = black dots. The filter choices in the next chunks depend on which one you have.`) }
            ],
            remember: [R`Gaussian: \(\frac{1}{\sqrt{2\pi}\sigma}e^{-(z-\bar z)^2/2\sigma^2}\); ~68% within ±σ, 95% within ±2σ; electronic/sensor noise. 📝`, R`Uniform: mean \((a+b)/2\), variance \((b-a)^2/12\). 📝`, R`Impulse: \(P_a\) at a (pepper, dark), \(P_b\) at b (salt, light); bipolar vs unipolar.`],
            check: [
              Q(R`Uniform noise on [2, 8]: variance?`, "3", ["5", "6", "36"], R`\((8-2)^2/12 = 36/12\).`),
              Q(R`In impulse noise with b > a, salt is…`, "Level b, light dots", ["Level a, dark dots", "Gaussian noise", "Level b, dark dots"], "Salt = bright."),
              TF(R`Impulse noise with only pepper is called unipolar.`, true, "Only one of Pa, Pb is nonzero."),
              Q(R`Which noise is the standard model for sensor/amplifier (electronic circuit) noise?`, "Gaussian", ["Impulse", "Uniform", "Rayleigh"], "Thermal noise is Gaussian."),
              Q(R`Uniform noise on [0, 20]: mean?`, "10", ["20", "33.3", "0"], R`\((0 + 20)/2\).`)
            ] },

          { id: "means", title: "Mean filters: arithmetic, geometric, harmonic, contraharmonic", goal: "Compute all four on a 3×3 window and match them to noise types.",
            pages: [
              { title: "The four formulas", fig: { type: "img", panels: [["Gaussian noise", ["gn:0.12"]], ["Arithmetic 3×3", ["gn:0.12", "box:3"]], ["Geometric 3×3", ["gn:0.12", "geo:3"]]] },
                html: R`<p>\(S_{xy}\) = the \(m \times n\) window centered at \((x, y)\); \(g\) = noisy image.</p>` +
                  h.F(R`\text{arithmetic: } \hat f = \frac{1}{mn}\sum g(s,t) \qquad \text{geometric: } \hat f = \Big[\prod g(s,t)\Big]^{1/mn}`) +
                  h.F(R`\text{harmonic: } \hat f = \frac{mn}{\sum \frac{1}{g(s,t)}} \qquad \text{contraharmonic: } \hat f = \frac{\sum g(s,t)^{Q+1}}{\sum g(s,t)^{Q}}`) +
                  R`<table><tr><th>Filter</th><th>Good for</th></tr>
                  <tr><td>Arithmetic</td><td>random noise (Gaussian, uniform); blurs</td></tr>
                  <tr><td>Geometric</td><td>same smoothing as arithmetic but <b>loses less detail</b></td></tr>
                  <tr><td>Harmonic</td><td>works for <b>salt</b>, <b>fails for pepper</b>; also OK for Gaussian</td></tr>
                  <tr><td>Contraharmonic</td><td><b>Q &gt; 0 removes pepper</b>, <b>Q &lt; 0 removes salt</b>. Can't do both at once. Q = 0 → arithmetic; Q = −1 → harmonic.</td></tr></table>` },
              { title: "Worked: one window with a salt pixel", fig: { type: "grid", rows: [[10, 10, 10], [10, 250, 10], [10, 10, 10]], hi: { "1,1": "d" }, caption: "Eight 10s and one salt value (250)." },
                html: R`<p>Compute each mean filter's output at the center.</p>`,
                steps: [
                  R`<b>Arithmetic:</b> \((8 \cdot 10 + 250)/9 = 330/9 = 36.7\). The salt drags it way up.`,
                  R`<b>Geometric:</b> \((10^8 \cdot 250)^{1/9} = 10 \cdot 25^{1/9} \approx 14.3\). Better.`,
                  R`<b>Harmonic:</b> \(9 / (8/10 + 1/250) = 9 / 0.804 \approx 11.2\). Good for salt.`,
                  R`<b>Contraharmonic, Q = −1.5</b> (negative for salt): \(\dfrac{8 \cdot 10^{-0.5} + 250^{-0.5}}{8 \cdot 10^{-1.5} + 250^{-1.5}} = \dfrac{2.593}{0.2532} \approx 10.2\). Best.`,
                  R`<b>Now pepper</b> (center 0 instead of 250): harmonic has \(1/0\) → output 0 (fails). Contraharmonic with \(Q = +1.5\): the 0 adds nothing to either sum, \(\dfrac{8 \cdot 10^{2.5}}{8 \cdot 10^{1.5}} = 10\). Perfect.`,
                  R`<b>Wrong sign of Q is a disaster:</b> Q &gt; 0 on salt (or Q &lt; 0 on pepper) makes the impulse <b>dominate</b> the sum. You must know which noise you have.`
                ] },
              { title: "Your turn: every filter at once", fig: { type: "nbhd", vals: [10, 10, 10, 10, 250, 10, 10, 10, 10], Q: -1.5, d: 2 },
                html: R`<p>Change the window, Q and d. Try a pepper center (0) with Q = +1.5, then flip Q to −1.5 and watch it break.</p>` }
            ],
            remember: [R`Arithmetic \(\frac1{mn}\sum g\); geometric \((\prod g)^{1/mn}\); harmonic \(mn/\sum(1/g)\); contraharmonic \(\sum g^{Q+1}/\sum g^Q\). 📝`, R`Geometric: like arithmetic but keeps more detail. Harmonic: salt yes, pepper no. 📝`, R`Contraharmonic: Q &gt; 0 pepper, Q &lt; 0 salt; Q = 0 arithmetic, Q = −1 harmonic. 📝`],
            check: [
              Q(R`Contraharmonic filter to remove <b>pepper</b> noise: Q should be…`, "Positive", ["Negative", "Zero", "−1"], "Q > 0 raises bright values' weight, so the 0s vanish."),
              Q(R`Contraharmonic with Q = −1 is the same as…`, "The harmonic mean", ["The arithmetic mean", "The geometric mean", "The median"], R`\(\sum g^0 / \sum g^{-1} = mn/\sum(1/g)\).`),
              TF(R`The harmonic mean filter works well for pepper noise.`, false, "It works for salt and fails for pepper."),
              Q(R`Window: 2, 2, 2, 2, 2, 2, 2, 2, 8. Geometric mean?`, R`\(2 \cdot 4^{1/9} \approx 2.33\)`, ["2.67", "2", "8"], R`\((2^8 \cdot 8)^{1/9} = (2^{11})^{1/9} = 2^{11/9} \approx 2.33\).`),
              TF(R`A geometric mean filter smooths about as much as an arithmetic mean filter but tends to lose less detail.`, true, "That's the slide's comparison."),
              Q(R`Window of nine pixels all equal to 50. Contraharmonic output with Q = 2?`, "50", ["100", "2500", "25"], "Any mean of a constant window is that constant.")
            ] },

          { id: "orders", title: "Order-statistic filters: median, max, min, midpoint, alpha-trimmed", goal: "Sort, pick, and know which noise each one handles.",
            pages: [
              { title: "Sort the window, then pick", fig: { type: "img", panels: [["Salt + pepper", ["sp:0.15"]], ["Median 3×3", ["sp:0.15", "median:3"]], ["Pepper only", ["pepper:0.08"]], ["Max 3×3", ["pepper:0.08", "max:3"]], ["Salt only", ["salt:0.08"]], ["Min 3×3", ["salt:0.08", "min:3"]]] },
                html: h.F(R`\text{median}\{g\} \quad \max\{g\} \quad \min\{g\} \quad \text{midpoint} = \tfrac12[\max + \min] \quad \text{alpha-trimmed} = \frac{1}{mn - d}\sum g_r`) +
                  R`<table><tr><th>Filter</th><th>Use</th></tr>
                  <tr><td>Median</td><td>bipolar or unipolar <b>impulse</b> noise; little blurring</td></tr>
                  <tr><td>Max</td><td>finds the brightest points; <b>removes pepper</b></td></tr>
                  <tr><td>Min</td><td>finds the darkest points; <b>removes salt</b></td></tr>
                  <tr><td>Midpoint</td><td>combines ordering and averaging; best for randomly distributed noise like <b>Gaussian or uniform</b></td></tr>
                  <tr><td>Alpha-trimmed</td><td>drop the \(d/2\) lowest and \(d/2\) highest, average the rest; good for <b>mixed</b> noise (Gaussian + salt-and-pepper)</td></tr></table>` },
              { title: "Worked: one window, five filters", fig: { type: "grid", rows: [[12, 15, 200], [14, 0, 13], [15, 16, 14]], hi: { "0,2": "d", "1,1": "d" } },
                html: R`<p>Sort first: 0, 12, 13, 14, 14, 15, 15, 16, 200.</p>`,
                steps: [R`<b>Median:</b> the 5th value = <b>14</b>.`, R`<b>Max:</b> 200. <b>Min:</b> 0. (Each just picks an impulse here: wrong tool.)`, R`<b>Midpoint:</b> \((200 + 0)/2 = 100\). Terrible with impulses; it's for Gaussian/uniform.`, R`<b>Alpha-trimmed, d = 2:</b> drop 0 and 200; average the other 7: \(99/7 \approx 14.1\).`, R`<b>Limits:</b> \(d = 0\) → arithmetic mean. \(d = mn - 1\) (keep one value) → median.`] }
            ],
            remember: [R`Median → impulse noise. Max → pepper. Min → salt. Midpoint → Gaussian/uniform. Alpha-trimmed → mixed noise. 📝`, R`Alpha-trimmed: d = 0 is the arithmetic mean; d = mn − 1 is the median. 📝`],
            check: [
              Q(R`Which filter removes <b>salt</b> noise by picking the darkest value?`, "Min filter", ["Max filter", "Midpoint filter", "Contraharmonic with Q > 0"], "Salt is bright; min ignores it."),
              Q(R`Alpha-trimmed mean with d = 0 is…`, "The arithmetic mean", ["The median", "The midpoint", "The geometric mean"], "Nothing trimmed."),
              Q(R`Window: 5, 9, 3, 7, 255, 6, 4, 8, 0. Median?`, "6", ["5", "7", "33"], "Sorted: 0, 3, 4, 5, 6, 7, 8, 9, 255."),
              TF(R`The midpoint filter works best for randomly distributed noise such as Gaussian or uniform.`, true, "It averages the extremes; impulses ruin it."),
              Q(R`Best choice for an image with both Gaussian and salt-and-pepper noise?`, "Alpha-trimmed mean", ["Max filter", "Harmonic mean", "Contraharmonic with Q > 0"], "Trim the impulses, average the rest."),
              Q(R`3×3 window, alpha-trimmed with d = 8 equals…`, "The median", ["The arithmetic mean", "The max", "The midpoint"], "d = mn − 1 keeps only the middle value.")
            ] },

          { id: "invwiener", title: "Inverse filtering vs Wiener filtering", goal: "See why the inverse filter fails, and how Wiener (and K) fix it.",
            pages: [
              { title: "Inverse filtering: divide by H", fig: { type: "img", panels: [["Original", []], ["Motion blur + a little noise", BLUR], ["Inverse filter (full)", BLUR.concat(["inverse"])], ["Inverse, only D ≤ 20", BLUR.concat(["inverse:20"])]] },
                html: h.F(R`\hat F(u,v) = \frac{G(u,v)}{H(u,v)} = F(u,v) + \frac{N(u,v)}{H(u,v)}`) +
                  R`<ol><li>Even if you know \(H\) exactly, you can't recover \(F\) exactly, because \(N\) is unknown (random).</li><li>Where \(H\) is <b>zero or very small</b>, \(N/H\) explodes and <b>dominates</b> the estimate. Motion blur's \(H\) has many zeros.</li></ol>
                  <p>Partial fix: only divide near the origin (limit the radius, e.g. with a Butterworth lowpass), where \(H\) is big. Inverse filtering handles the <b>degradation only</b>, not the noise.</p>` },
              { title: "Wiener (minimum mean square error) filter", fig: { type: "img", panels: [["Blurred + noise", BLUR], ["Inverse, D ≤ 20", BLUR.concat(["inverse:20"])], ["Wiener, K = 0.01", BLUR.concat(["wiener:0.01"])], ["Wiener, K = 0.001", BLUR.concat(["wiener:0.001"])]] },
                html: R`<p>Goal: minimize \(e^2 = E\{(f - \hat f)^2\}\). Handles <b>both</b> degradation and noise. Assumptions: (1) image and noise <b>uncorrelated</b>; (2) one of them has <b>zero mean</b>; (3) the estimate is a <b>linear</b> function of the degraded image.</p>` +
                  h.F(R`\hat F = \left[\frac{H^*S_f}{S_f|H|^2 + S_\eta}\right]G = \left[\frac{1}{H}\,\frac{|H|^2}{|H|^2 + S_\eta/S_f}\right]G`) +
                  R`<p>\(S_\eta = |N|^2\) and \(S_f = |F|^2\) are the noise and image <b>power spectra</b>; \(|H|^2 = H^*H\). We rarely know \(S_f\), so replace the ratio with a constant \(K\), tuned by eye:</p>` + h.F(R`\hat F = \left[\frac{1}{H}\,\frac{|H|^2}{|H|^2 + K}\right]G`) +
                  R`<p>Where \(|H|\) is large: factor ≈ \(1/H\) (inverse). Where \(|H|\) is small: factor ≈ \(H^*/K\) → 0 (no blow-up). \(K = 0\) (no noise) → plain inverse filter.</p>`,
                steps: [R`<b>Problem.</b> At one frequency \(H = 0.5\), \(G = 10\), \(K = 0.25\). Inverse vs Wiener?`, R`Inverse: \(10/0.5 = 20\).`, R`Wiener: \(\frac{1}{0.5}\cdot\frac{0.25}{0.25 + 0.25}\cdot 10 = 2 \cdot 0.5 \cdot 10 = 10\).`, R`Where \(H = 0.01\): inverse multiplies by 100; Wiener by \(100 \cdot \frac{0.0001}{0.2501} \approx 0.04\). Noise is suppressed instead of amplified.`] }
            ],
            remember: [R`Inverse: \(\hat F = G/H = F + N/H\); fails where H ≈ 0; handles degradation only. 📝`, R`Wiener: \(\hat F = \frac1H\frac{|H|^2}{|H|^2 + S_\eta/S_f}G\), or with constant K. Minimizes MSE; handles blur + noise. 📝`, R`Wiener assumptions: f and η uncorrelated, one zero-mean, linear estimate. K = 0 → inverse filter.`],
            check: [
              TF(R`Inverse filtering can exactly recover the original image if H is known.`, false, "The unknown noise term N/H remains (and explodes where H is small)."),
              Q(R`What is the main problem with direct inverse filtering?`, "N/H blows up where H is zero or very small", ["It needs the noise PDF", "It only works on binary images", "It removes the phase"], "Small H values amplify noise enormously."),
              Q(R`In the parametric Wiener filter, setting K = 0 gives…`, "The inverse filter", ["The arithmetic mean filter", "A zero output", "The constrained least squares filter"], R`\(\frac1H\frac{|H|^2}{|H|^2} = 1/H\).`),
              Q(R`H = 1, K = 1, G = 8. Wiener estimate?`, "4", ["8", "16", "0"], R`\(1 \cdot \frac{1}{1 + 1} \cdot 8\).`),
              TF(R`The Wiener filter needs the power spectra of the undegraded image and of the noise (or their ratio, approximated by K).`, true, R`\(S_\eta/S_f\), usually replaced by K.`),
              Q(R`Which criterion does the Wiener filter minimize?`, "Mean square error between f and its estimate", ["The maximum pixel error", "The noise variance only", "The number of zeros in H"], R`\(e^2 = E\{(f - \hat f)^2\}\).`)
            ] }
        ],
        cards: [
          [R`Degradation model (spatial and frequency)`, R`\(g = h * f + \eta\); \(G = HF + N\).`],
          [R`Restoration vs enhancement`, R`Restoration: objective, uses a model of the degradation. Enhancement: subjective.`],
          [R`Point spread function (PSF)`, R`The impulse response h(x,y) of a linear, position-invariant degradation.`],
          [R`White noise`, R`Noise whose Fourier spectrum is constant.`],
          [R`Gaussian noise PDF`, R`\(\frac{1}{\sqrt{2\pi}\sigma}e^{-(z-\bar z)^2/2\sigma^2}\)`],
          [R`Gaussian: fraction within ±σ and ±2σ`, R`≈ 68% (slide: 70%) and 95%.`],
          [R`Where Gaussian noise comes from`, R`Acquisition: sensor/electronic circuit noise, thermal vibration; the standard amplifier-noise model.`],
          [R`Uniform noise mean and variance`, R`\((a+b)/2\) and \((b-a)^2/12\).`],
          [R`Salt vs pepper`, R`Salt: bright dots (level b). Pepper: dark dots (level a).`],
          [R`Bipolar vs unipolar impulse noise`, R`Bipolar: both Pa and Pb nonzero. Unipolar: only one.`],
          [R`Arithmetic mean filter`, R`\(\frac{1}{mn}\sum g(s,t)\)`],
          [R`Geometric mean filter`, R`\([\prod g(s,t)]^{1/mn}\); smooths like arithmetic, loses less detail.`],
          [R`Harmonic mean filter`, R`\(mn / \sum (1/g)\); good for salt, fails for pepper.`],
          [R`Contraharmonic mean filter`, R`\(\sum g^{Q+1}/\sum g^Q\); Q > 0 removes pepper, Q < 0 removes salt.`],
          [R`Contraharmonic special cases`, R`Q = 0: arithmetic. Q = −1: harmonic.`],
          [R`Median filter is best for…`, R`Impulse (salt-and-pepper) noise, bipolar or unipolar.`],
          [R`Max filter / min filter remove…`, R`Max: pepper. Min: salt.`],
          [R`Midpoint filter`, R`\(\frac12(\max + \min)\); best for Gaussian or uniform noise.`],
          [R`Alpha-trimmed mean filter`, R`Drop d/2 lowest and d/2 highest, average the remaining mn − d. Good for mixed noise.`],
          [R`Alpha-trimmed limits`, R`d = 0: arithmetic mean. d = mn − 1: median.`],
          [R`Inverse filter`, R`\(\hat F = G/H = F + N/H\).`],
          [R`Two problems with inverse filtering`, R`N is unknown so F can't be recovered exactly; N/H explodes where H ≈ 0.`],
          [R`Wiener filter (with K)`, R`\(\hat F = \left[\frac{1}{H}\frac{|H|^2}{|H|^2 + K}\right]G\)`],
          [R`Wiener filter assumptions`, R`f and η uncorrelated; one of them zero-mean; estimate linear in g.`],
          [R`What does the Wiener filter minimize?`, R`The mean square error \(E\{(f - \hat f)^2\}\).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "morenoise", title: "Rayleigh, Erlang and exponential noise", goal: "Have the formulas on your sheet and compute a mean/variance.",
            pages: [
              { title: "Three skewed PDFs", fig: { type: "plot", x: [0, 6], y: [0, 1.05], xl: "z", fns: [{ f: function (z) { var a = 0.5, b = 2; return z >= a ? (2 / b) * (z - a) * Math.exp(-(z - a) * (z - a) / b) : 0; }, label: "Rayleigh", lx: 1.2 }, { f: function (z) { var a = 2, b = 3; return z >= 0 ? Math.pow(a, b) * Math.pow(z, b - 1) * Math.exp(-a * z) / fact(b - 1) : 0; }, label: "Erlang (b=3)", lx: 2.2 }, { f: function (z) { return 1 * Math.exp(-1 * z); }, label: "exponential", lx: 4.5 }] },
                html: R`<table><tr><th>Noise</th><th>PDF</th><th>Mean</th><th>Variance</th><th>Where</th></tr>
                <tr><td>Rayleigh</td><td>\(\frac{2}{b}(z-a)e^{-(z-a)^2/b},\ z \ge a\)</td><td>\(a + \sqrt{\pi b/4}\)</td><td>\(\frac{b(4-\pi)}{4}\)</td><td>radar/LiDAR range images</td></tr>
                <tr><td>Erlang (gamma)</td><td>\(\frac{a^b z^{b-1}}{(b-1)!}e^{-az},\ z \ge 0\)</td><td>\(b/a\)</td><td>\(b/a^2\)</td><td>laser imaging</td></tr>
                <tr><td>Exponential</td><td>\(a e^{-az},\ z \ge 0\)</td><td>\(1/a\)</td><td>\(1/a^2\)</td><td>laser imaging</td></tr></table>` +
                  R`<p>Exponential = Erlang with \(b = 1\). Rayleigh is shifted by \(a\) and skewed right, good for skewed histograms. (The slide prints the Rayleigh mean as \(a + \pi b/4\); the correct one has the square root.)</p>`,
                steps: [R`<b>Problem.</b> Exponential noise with \(a = 0.5\). Mean, variance?`, R`Mean \(1/a = 2\). Variance \(1/a^2 = 4\).`, R`<b>Problem.</b> Erlang with \(a = 2\), \(b = 4\). Mean \(4/2 = 2\), variance \(4/4 = 1\).`, R`<b>Problem.</b> Rayleigh with \(a = 0\), \(b = 4\). Mean \(\sqrt{\pi} \approx 1.77\), variance \(4(4 - \pi)/4 \approx 0.86\).`] }
            ],
            remember: [R`Rayleigh: mean \(a + \sqrt{\pi b/4}\), var \(b(4-\pi)/4\) (range imaging). 📝`, R`Erlang: mean \(b/a\), var \(b/a^2\). Exponential: mean \(1/a\), var \(1/a^2\) (laser imaging). 📝`],
            check: [
              Q(R`Exponential noise with a = 4: variance?`, R`\(1/16\)`, [R`\(1/4\)`, "4", "16"], R`\(1/a^2\).`),
              Q(R`Erlang noise with a = 3, b = 6: mean?`, "2", ["18", "0.67", "3"], R`\(b/a = 6/3\).`),
              TF(R`Exponential noise is a special case of Erlang noise with b = 1.`, true, R`\(a^1z^0e^{-az}/0! = ae^{-az}\).`),
              Q(R`Rayleigh noise is associated with…`, "Range (radar/LiDAR) images", ["Salt-and-pepper switching", "Quantization", "Thermal amplifier noise"], "The slide's label.")
            ] },

          { id: "adaptive", title: "Adaptive local noise reduction filter", goal: "Plug into the formula and explain its three behaviors.",
            pages: [
              { title: "A filter that changes with local statistics", fig: { type: "tiles", items: [["g(x,y)", "noisy value"], ["σ²_η", "noise variance (must know)"], ["m_L", "local mean"], ["σ²_L", "local variance"]] },
                html: h.F(R`\hat f(x,y) = g(x,y) - \frac{\sigma^2_\eta}{\sigma^2_L}\left[g(x,y) - m_L\right]`) +
                  R`<p>Three behaviors (memorize them):</p><ol><li>\(\sigma^2_\eta = 0\) (no noise) → returns \(g\) unchanged.</li><li>Local variance <b>high</b> relative to \(\sigma^2_\eta\) (an <b>edge</b>) → returns a value <b>close to \(g\)</b>: edges preserved.</li><li>The two variances <b>equal</b> (a flat area with just noise) → returns the <b>local mean</b> \(m_L\).</li></ol>
                  <p>If an estimate gives \(\sigma^2_\eta &gt; \sigma^2_L\), set the ratio to 1 (otherwise the output can go negative/nonsensical). Prior knowledge of \(\sigma^2_\eta\) is required; result is much sharper than plain mean filtering at the same noise reduction.</p>`,
                steps: [R`<b>Problem.</b> \(g = 120\), \(\sigma^2_\eta = 100\), \(m_L = 100\), \(\sigma^2_L = 400\).`, R`Ratio \(100/400 = 0.25\).`, R`\(\hat f = 120 - 0.25(120 - 100) = 120 - 5 = \mathbf{115}\). High local variance → stays near g.`, R`If instead \(\sigma^2_L = 100\): ratio 1 → \(\hat f = 100 = m_L\).`] }
            ],
            remember: [R`\(\hat f = g - \frac{\sigma^2_\eta}{\sigma^2_L}(g - m_L)\). 📝`, R`σ²η = 0 → g. σ²L ≫ σ²η (edge) → ≈ g. σ²L = σ²η → m_L. Clamp the ratio at 1.`],
            check: [
              Q(R`\(g = 80\), \(m_L = 60\), \(\sigma^2_\eta = 50\), \(\sigma^2_L = 200\). \(\hat f\) = ?`, "75", ["80", "60", "70"], R`\(80 - 0.25(20) = 75\).`),
              Q(R`If the local variance equals the noise variance, the adaptive filter returns…`, "The local mean", ["g(x,y)", "Zero", "The median"], "Ratio 1 → g − (g − m_L) = m_L."),
              TF(R`Where local variance is much larger than the noise variance (edges), the adaptive filter returns a value close to g(x,y).`, true, "It preserves edges."),
              TF(R`The adaptive local noise reduction filter needs no knowledge of the noise.`, false, "It needs σ²η.")
            ] },

          { id: "adaptmedian", title: "Adaptive median filter", goal: "Run stages A and B by hand.",
            pages: [
              { title: "Two stages", fig: { type: "flow", steps: ["Stage A: is z_med an impulse?<br><small>A1 = z_med − z_min &gt; 0 and A2 = z_med − z_max &lt; 0?</small>", "yes → Stage B<br>no → grow window (≤ S_max), else output z_med", "Stage B: is z_xy an impulse?<br><small>B1 = z_xy − z_min &gt; 0 and B2 = z_xy − z_max &lt; 0?</small>", "yes (not an impulse) → output z_xy<br>no → output z_med"], arrow: "↓" },
                html: R`<p>Notation: \(z_{min}, z_{max}, z_{med}\) in the window \(S_{xy}\); \(z_{xy}\) = the center value; \(S_{max}\) = largest allowed window. Goals: remove <b>dense</b> impulse noise (high probability), smooth other noise, and <b>keep detail</b> by leaving non-impulse pixels alone.</p>
                <ul><li>Stage A asks: is the median itself an impulse (equal to min or max)? If so, the window is too small: grow it.</li><li>Stage B asks: is the center pixel an impulse? If not, keep it (no blurring). If it is, replace it with the median.</li></ul>`,
                steps: [R`<b>Window 1:</b> 10, 12, 255, 11, <b>255</b> (center), 13, 12, 0, 11. Sorted: 0, 10, 11, 11, 12, 12, 13, 255, 255. \(z_{min} = 0\), \(z_{med} = 12\), \(z_{max} = 255\).`, R`Stage A: \(A1 = 12 &gt; 0\), \(A2 = 12 - 255 &lt; 0\) → go to B.`, R`Stage B: \(B1 = 255 - 0 &gt; 0\) but \(B2 = 255 - 255 = 0\), not &lt; 0 → center is an impulse → output \(z_{med} = \mathbf{12}\).`, R`<b>Same window, center 11:</b> B1 = 11 &gt; 0, B2 = 11 − 255 &lt; 0 → output <b>11</b> (unchanged: detail kept).`, R`<b>If the window were 255, 255, 255, 0, 255, 10, 255, 12, 255:</b> \(z_{med} = 255 = z_{max}\), so A2 = 0 → grow the window and try again.`] }
            ],
            remember: [R`Stage A: \(z_{min} &lt; z_{med} &lt; z_{max}\)? yes → B; no → bigger window (up to S_max), else output z_med. 📝`, R`Stage B: \(z_{min} &lt; z_{xy} &lt; z_{max}\)? yes → keep z_xy; no → output z_med. 📝`, R`Handles denser impulse noise than the median and preserves detail.`],
            check: [
              Q(R`Stage B finds \(z_{min} < z_{xy} < z_{max}\). Output?`, R`\(z_{xy}\)`, [R`\(z_{med}\)`, R`\(z_{max}\)`, "Grow the window"], "The center isn't an impulse, so keep it."),
              Q(R`In stage A, \(z_{med} = z_{max}\). What happens?`, "Increase the window size (if ≤ S_max)", ["Output z_xy", "Output z_max", "Go to stage B"], "The median is itself an impulse."),
              TF(R`The adaptive median filter can handle impulse noise with higher probability than the standard median filter.`, true, "It grows the window when needed."),
              Q(R`Window: 0, 0, 5, 6, 7 (center), 8, 9, 255, 255. Output?`, "7", ["6", "0", "255"], R`z_min = 0, z_med = 7, z_max = 255 → B: 0 < 7 < 255 → keep 7.`)
            ] },

          { id: "periodic", title: "Periodic noise and estimating noise parameters", goal: "Spot periodic noise in a spectrum and estimate a noise PDF from a flat patch.",
            pages: [
              { title: "Periodic noise lives in a few spikes", fig: { type: "img", panels: [["Image + sinusoidal interference", ["sine:0.3:10:-14"]], ["Spectrum: one pair of spikes per sinusoid", ["sine:0.3:10:-14", "spec"]], ["Notch reject", ["sine:0.3:10:-14", "notch:4"]]] },
                html: R`<ul><li>Periodic noise comes from <b>electrical or electromechanical interference</b> during acquisition. It is the one <b>spatially dependent</b> noise in this chapter.</li><li>Each sine wave → a <b>pair of impulses</b> (symmetric about the center) in the spectrum: concentrated bursts of energy.</li><li>Remove it with <b>selective</b> frequency filters: bandreject (for a ring of spikes) or <b>notch reject</b> (for individual spikes). A notch <b>pass</b> filter instead isolates the noise pattern itself.</li></ul>` },
              { title: "Estimating the noise from the image", fig: { type: "bars", vals: [2, 6, 14, 22, 26, 20, 11, 5, 2], labels: ["", "", "", "", "z̄", "", "", "", ""], h: 160, caption: "Histogram of a small flat patch: its shape ≈ the noise PDF (here Gaussian-looking)." },
                html: R`<p>Take a small sub-image \(S\) of nearly <b>constant</b> background. Its histogram's <b>shape</b> identifies the closest PDF; its statistics give the parameters:</p>` +
                  h.F(R`\bar z = \sum_{i=0}^{L-1} z_i\,p_S(z_i) \qquad \sigma^2 = \sum_{i=0}^{L-1} (z_i - \bar z)^2\,p_S(z_i)`) +
                  R`<p>Then solve for the PDF's parameters (e.g. uniform: \(a, b\) from mean and variance). Impulse noise: estimate \(P_a, P_b\) from the counts of black and white pixels.</p>` }
            ],
            remember: [R`Periodic noise: electrical interference; spatially dependent; pairs of spikes in the spectrum; notch/bandreject filters.`, R`Estimate noise from a flat patch: histogram shape → PDF type; mean and variance → parameters.`],
            check: [
              TF(R`A sinusoidal interference pattern appears as a symmetric pair of impulses in the Fourier spectrum.`, true, "One pair per sine component."),
              Q(R`Periodic noise is best removed with…`, "A notch reject filter in the frequency domain", ["A median filter", "A geometric mean filter", "Histogram equalization"], "Its energy sits in a few known spots."),
              Q(R`To estimate noise parameters from an image, you analyze…`, "A small patch of nearly constant intensity", ["The brightest edge", "The whole image's histogram", "The phase spectrum"], "Variation in a flat patch is pure noise."),
              TF(R`Periodic noise is independent of spatial coordinates.`, false, "It is the spatially dependent exception.")
            ] },

          { id: "estimateh", title: "Estimating H: turbulence and motion blur", goal: "Know the three ways to get H and the motion-blur formula.",
            pages: [
              { title: "Observation, experimentation, modeling", fig: { type: "tiles", items: [["👀", "Observation", "look at a small piece with strong signal, guess the undegraded version, H ≈ G/F̂ there"], ["🔦", "Experimentation", "image an impulse (bright dot of light) with the same equipment: the result is h"], ["📐", "Mathematical modeling", "derive H from physics (turbulence, motion)"]] },
                html: R`<p>Turbulence model (Hufnagel–Stanley):</p>` + h.F(R`H(u,v) = e^{-k(u^2 + v^2)^{5/6}}`) + R`<p>\(k\) depends on the nature of the turbulence (bigger k, more blur). It looks like a Gaussian with a 5/6 power.</p>` },
              { title: "Uniform linear motion", fig: { type: "plot", x: [-3, 3], y: [0, 1.05], xl: "ua + vb", fns: [{ f: function (x) { return Math.abs(sinc(x)); }, label: "|H| = T |sinc(ua + vb)|", lx: 0.5 }], caption: "Zeros wherever ua + vb is a nonzero integer: inverse filtering blows up there." },
                html: R`<p>The scene moves by \(x_0(t), y_0(t)\) during an exposure of length \(T\): \(g(x,y) = \int_0^T f[x - x_0(t), y - y_0(t)]\,dt\). Transforming:</p>` +
                  h.F(R`H(u,v) = \int_0^T e^{-j2\pi[ux_0(t) + vy_0(t)]}dt`) +
                  R`<p>For uniform motion \(x_0 = at/T\), \(y_0 = bt/T\) (a and b = total distance moved):</p>` +
                  h.F(R`H(u,v) = \frac{T}{\pi(ua + vb)}\sin[\pi(ua + vb)]\,e^{-j\pi(ua + vb)}`),
                steps: [R`<b>Problem.</b> \(T = 1\), \(a = b = 0.1\), \((u, v) = (5, 0)\). Find \(|H|\).`, R`\(ua + vb = 0.5\).`, R`\(|H| = \frac{1}{0.5\pi}|\sin(0.5\pi)| = \frac{1}{1.571} \approx 0.637\).`, R`At \((u,v) = (10, 0)\): \(ua + vb = 1\) → \(\sin\pi = 0\) → \(H = 0\). Dividing by it is impossible.`] }
            ],
            remember: [R`Estimate H by observation, experimentation (image an impulse), or modeling.`, R`Turbulence: \(H = e^{-k(u^2+v^2)^{5/6}}\).`, R`Motion: \(H = \frac{T}{\pi(ua+vb)}\sin[\pi(ua+vb)]e^{-j\pi(ua+vb)}\); zeros when ua + vb is a nonzero integer. 📝`],
            check: [
              Q(R`Imaging a bright point of light with the same equipment to find h is called…`, "Estimation by experimentation", ["Estimation by observation", "Mathematical modeling", "Inverse filtering"], "The image of an impulse is the impulse response."),
              Q(R`Motion blur with T = 1, a = 0.25, b = 0, at u = 4: |H| = ?`, "0", ["1", "0.637", "0.25"], R`\(ua = 1\) → \(\sin(\pi) = 0\).`),
              TF(R`The atmospheric turbulence model is \(H = e^{-k(u^2+v^2)^{5/6}}\).`, true, "That's the slide's model."),
              Q(R`Motion blur with T = 1, a = 0.1, b = 0, at u = 0 (dc): |H| = ?`, "1", ["0", "0.1", "0.637"], R`Limit of \(\sin(x)/x\) as \(x \to 0\) is 1, times T = 1.`)
            ] }
        ],
        cards: [
          [R`Rayleigh noise: mean, variance, use`, R`\(a + \sqrt{\pi b/4}\); \(b(4-\pi)/4\); range (radar/LiDAR) images.`],
          [R`Erlang (gamma) noise: mean, variance`, R`\(b/a\); \(b/a^2\). Laser imaging.`],
          [R`Exponential noise: mean, variance`, R`\(1/a\); \(1/a^2\). Erlang with b = 1.`],
          [R`Adaptive local noise reduction filter`, R`\(\hat f = g - \frac{\sigma^2_\eta}{\sigma^2_L}(g - m_L)\)`],
          [R`Adaptive local filter: three behaviors`, R`σ²η = 0 → g. σ²L ≫ σ²η → ≈ g (edges kept). σ²L = σ²η → local mean.`],
          [R`Adaptive median stage A`, R`If z_min < z_med < z_max go to B; else enlarge window (≤ S_max), else output z_med.`],
          [R`Adaptive median stage B`, R`If z_min < z_xy < z_max output z_xy; else output z_med.`],
          [R`Periodic noise: cause and appearance in the spectrum`, R`Electrical/electromechanical interference; symmetric pairs of impulses.`],
          [R`Estimating noise parameters`, R`Use a flat (constant) patch: histogram shape → PDF type; mean/variance → parameters.`],
          [R`Three ways to estimate the degradation function`, R`Observation, experimentation, mathematical modeling.`],
          [R`Atmospheric turbulence model`, R`\(H = e^{-k(u^2+v^2)^{5/6}}\)`],
          [R`Uniform linear motion blur H`, R`\(\frac{T}{\pi(ua+vb)}\sin[\pi(ua+vb)]e^{-j\pi(ua+vb)}\)`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "optnotch", title: "Optimum notch filtering", goal: "The idea and the weight formula.",
            pages: [
              { title: "Subtract a weighted copy of the interference", fig: { type: "flow", steps: ["notch PASS at each spike", "N = H_NP · G", "η = IDFT(N)", "f̂ = g − w·η", "pick w to minimize local variance of f̂"], hi: 4 },
                html: R`<p>When there are several interference components with broad "skirts", plain notch reject removes too much image. Instead:</p><ol><li>Isolate the interference: \(N(u,v) = H_{NP}(u,v)G(u,v)\), \(\eta(x,y) = \mathcal F^{-1}\{N\}\).</li><li>Subtract a <b>weighted</b> portion: \(\hat f = g - w(x,y)\eta(x,y)\).</li><li>Choose \(w\) to <b>minimize the local variance</b> of \(\hat f\) (assume w is constant over the neighborhood):</li></ol>` +
                  h.F(R`w(x,y) = \frac{\overline{g\eta} - \bar g\,\bar\eta}{\overline{\eta^2} - \bar\eta^2}`) +
                  R`<p>(Bars = averages over the neighborhood: mean of the product minus product of the means, over mean square minus squared mean of the noise.)</p>` }
            ],
            remember: [R`Optimum notch: notch-pass to get η, then \(\hat f = g - w\eta\), w minimizes local variance: \(w = (\overline{g\eta} - \bar g\bar\eta)/(\overline{\eta^2} - \bar\eta^2)\).`],
            check: [
              Q(R`In optimum notch filtering, w(x,y) is chosen to…`, R`Minimize the local variance of \(\hat f\)`, ["Maximize the noise", "Make H real", "Equalize the histogram"], "That's the optimization criterion."),
              Q(R`Which filter isolates the interference pattern in optimum notch filtering?`, "A notch pass filter", ["A notch reject filter", "A Gaussian lowpass", "A median filter"], R`\(N = H_{NP}G\).`),
              TF(R`Optimum notch filtering subtracts a weighted portion of the estimated interference from the corrupted image.`, true, R`\(\hat f = g - w\eta\).`)
            ] },

          { id: "cls", title: "Constrained least squares and quality measures", goal: "Know how CLS differs from Wiener, and the SNR/MSE formulas.",
            pages: [
              { title: "Constrained least squares (CLS) filter", fig: { type: "grid", rows: [[0, -1, 0], [-1, 4, -1], [0, -1, 0]], caption: "p(x,y): the Laplacian kernel. P(u,v) is its (padded) DFT." },
                html: h.F(R`\hat F(u,v) = \left[\frac{H^*(u,v)}{|H(u,v)|^2 + \gamma|P(u,v)|^2}\right]G(u,v)`) +
                  R`<ul><li>Wiener needs the image and noise <b>power spectra</b> (or a guessed constant K). CLS only needs the noise <b>mean and variance</b>.</li><li>It minimizes the roughness (Laplacian) of the result, subject to fitting the data; \(\gamma\) controls the trade-off. \(\gamma = 0\) → inverse filter.</li><li>\(\gamma\) can be tuned interactively, but its <b>optimum</b> can be computed from the noise mean and variance, so having the <b>right noise parameters</b> matters (the slide shows wrong parameters giving a bad result).</li></ul>` },
              { title: "How good is the restoration?", fig: { type: "tiles", items: [["SNR", "Σ|F|² / Σ|N|²", "signal power ÷ noise power"], ["MSE", "(1/MN) ΣΣ (f − f̂)²", "average squared error"]] },
                html: h.F(R`\text{SNR} = \frac{\sum_u\sum_v |F(u,v)|^2}{\sum_u\sum_v |N(u,v)|^2} \qquad \text{MSE} = \frac{1}{MN}\sum_x\sum_y [f(x,y) - \hat f(x,y)]^2`) +
                  R`<p>Spatial-domain SNR of a restored image: \(\sum \hat f^2 / \sum (f - \hat f)^2\). Higher SNR, lower MSE = better.</p>` }
            ],
            remember: [R`CLS: \(\hat F = \frac{H^*}{|H|^2 + \gamma|P|^2}G\), P = DFT of the Laplacian; needs only noise mean and variance. γ = 0 → inverse.`, R`SNR = Σ|F|²/Σ|N|². MSE = (1/MN)ΣΣ(f − f̂)².`],
            check: [
              Q(R`What does the CLS filter need to know about the noise?`, "Only its mean and variance", ["Its full power spectrum", "Nothing at all", "The original image"], "That's its advantage over Wiener."),
              Q(R`In the CLS filter, P(u,v) is the transform of…`, "The Laplacian kernel", ["The Sobel kernel", "The noise", "A Gaussian"], "It measures roughness."),
              TF(R`A higher SNR means a better (less noisy) result.`, true, "More signal power relative to noise power.")
            ] }
        ],
        cards: [
          [R`Optimum notch filtering idea`, R`Notch-pass to estimate interference η; \(\hat f = g - w\eta\) with w minimizing local variance.`],
          [R`Constrained least squares filter`, R`\(\hat F = \frac{H^*}{|H|^2 + \gamma|P|^2}G\), P = DFT of the Laplacian.`],
          [R`CLS vs Wiener: what each needs`, R`Wiener: power spectra (or constant K). CLS: only the noise mean and variance.`],
          [R`SNR (frequency domain)`, R`\(\sum|F|^2 / \sum|N|^2\)`],
          [R`Mean square error`, R`\(\frac{1}{MN}\sum\sum (f - \hat f)^2\)`]
        ]
      }
    }
  });
})();
