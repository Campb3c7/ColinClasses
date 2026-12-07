/* DIP Lecture 4: Frequency Domain Image Processing (lecture4_final_0218.pdf, G&W ch. 4).
   T1: why frequency, the DFT (1-D/2-D, dc term), a DFT by hand, key properties (shift, centering, spectrum/phase),
       sampling theorem + aliasing, ILPF/BLPF/GLPF + highpass, filtering steps + zero padding (circular conv).
   T2: Fourier series/impulses/continuous FT pairs, frequency-domain Laplacian/unsharp/high-frequency emphasis,
       homomorphic filtering, bandreject/bandpass/notch.
   T3: smaller facts (Δu, zero-phase filters, filter from a spatial kernel, ringing by order, DoG, moiré).
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function sinc(x) { return Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x); }

  Course.lecture("dip", {
    id: "l4", n: 4, title: "Filtering in the frequency domain",
    blurb: "The DFT and its properties, sampling and aliasing, ideal/Butterworth/Gaussian lowpass and highpass filters, zero padding, homomorphic and notch filtering.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "dft", title: "What frequency means in an image, and the DFT", goal: "Read a spectrum and write the DFT pair from memory.",
            pages: [
              { title: "Low frequency = slow change, high frequency = fast change", fig: { type: "img", panels: [["Image", []], ["Its spectrum |F| (log, centered)", ["spec"]], ["Keep only low frequencies", ["glpf:10"]], ["Keep only high frequencies", ["ghpf:10"]]] },
                html: R`<p>Any image can be written as a sum of 2-D sinusoids of different frequencies, each with its own weight. The Fourier transform finds those weights.</p>
                <ul><li><b>Low frequencies</b> (near the center of a centered spectrum): slowly varying parts: smooth areas, overall shading, the average brightness.</li>
                <li><b>High frequencies</b> (far from the center): fast changes: <b>edges</b>, fine detail, <b>noise</b>.</li></ul>
                <p>So: <b>lowpass = smoothing/blurring</b>, <b>highpass = sharpening/edges</b>. Same ideas as Lecture 3, now exact.</p>` +
                  h.key(R`The big reason to bother: <b>convolution in space = multiplication in frequency</b>. \(f * h \Leftrightarrow F \cdot H\). Filtering becomes one multiply per frequency, and big kernels get cheap (FFT).`) },
              { title: "The DFT pair", fig: { type: "flow", steps: ["f(x,y)<br><small>M × N image</small>", "DFT", "F(u,v)<br><small>M × N complex numbers</small>", "IDFT", "f(x,y)"], hi: 2 },
                html: h.F(R`F(u) = \sum_{x=0}^{M-1} f(x)\,e^{-j2\pi ux/M} \qquad f(x) = \frac{1}{M}\sum_{u=0}^{M-1} F(u)\,e^{j2\pi ux/M}`) +
                  h.F(R`F(u,v) = \sum_{x=0}^{M-1}\sum_{y=0}^{N-1} f(x,y)\,e^{-j2\pi(ux/M + vy/N)} \qquad f(x,y) = \frac{1}{MN}\sum_{u=0}^{M-1}\sum_{v=0}^{N-1} F(u,v)\,e^{j2\pi(ux/M + vy/N)}`) +
                  R`<p>Forward: minus sign in the exponent, no scale factor. Inverse: plus sign, \(1/MN\) in front. (This is the book's convention; the slides use it too.)</p>
                  <p>Euler: \(e^{j\theta} = \cos\theta + j\sin\theta\). A complex number \(C = R + jI = |C|e^{j\theta}\) with \(|C| = \sqrt{R^2 + I^2}\), \(\theta = \arctan(I/R)\).</p>` },
              { title: "The dc term F(0, 0)", fig: { type: "tiles", items: [["F(0,0)", "= Σ Σ f(x,y)", "the sum of all pixels"], ["= MN · f̄", "MN × the average", "the 'dc coefficient'"]] },
                html: h.F(R`F(0,0) = \sum_x\sum_y f(x,y) = MN\,\bar f`) +
                  R`<p>Put \(u = v = 0\) into the DFT: every exponential becomes 1. So \(F(0,0)\) is the <b>sum</b> of the image, i.e. \(MN\) times the average intensity. It is usually by far the largest value in the spectrum, which is why spectra are shown with a log.</p>`,
                steps: [R`<b>Problem.</b> A 256 × 256 image has average intensity 100. What is \(F(0,0)\)?`, R`\(F(0,0) = MN\bar f = 65{,}536 \times 100 = 6{,}553{,}600\).`, R`<b>Twist (slide question):</b> a filter that is 0 at the center and 1 everywhere else zeroes \(F(0,0)\), so the output's <b>average becomes 0</b>: the image goes dark/gray with edges still visible (it needs rescaling to display).`] }
            ],
            remember: [R`Low frequency ↔ slow change (smooth areas, average); high frequency ↔ edges, detail, noise.`, R`\(F(u,v) = \sum\sum f e^{-j2\pi(ux/M+vy/N)}\); inverse has \(+\) and \(1/MN\). 📝`, R`\(F(0,0) = \sum\sum f = MN\bar f\) (dc term). 📝`, R`Convolution in space ⇔ multiplication in frequency. 📝`],
            check: [
              Q(R`A 100 × 100 image has average intensity 50. \(F(0,0) = \)?`, "500,000", ["50", "5,000", "2,500,000"], R`\(MN\bar f = 10{,}000 \times 50\).`),
              TF(R`Edges and noise are mostly high-frequency content.`, true, "Fast intensity changes = high frequencies."),
              TF(R`The inverse DFT has a negative exponent and no scaling factor.`, false, R`The forward DFT has the minus sign; the inverse has \(+\) and \(1/MN\).`),
              Q(R`A filter H(u,v) is 0 at the center of the (centered) spectrum and 1 elsewhere. The output image…`, "Has zero average intensity", ["Is unchanged", "Is completely black everywhere", "Has only its edges removed"], "Only F(0,0), the average, is removed."),
              Q(R`Convolution in the spatial domain corresponds to what in the frequency domain?`, "Multiplication", ["Convolution", "Addition", "Differentiation"], R`\(f * h \Leftrightarrow FH\).`)
            ] },

          { id: "byhand", title: "A DFT by hand", goal: "Compute a 4-point DFT and a 2×2 DFT fast.",
            pages: [
              { title: "The 4-point trick: the exponentials are just 1, −j, −1, j", fig: { type: "grid", colLabels: ["", "x = 0", "x = 1", "x = 2", "x = 3"], rows: [["u = 0", 1, 1, 1, 1], ["u = 1", 1, "−j", "−1", "j"], ["u = 2", 1, "−1", 1, "−1"], ["u = 3", 1, "j", "−1", "−j"]], small: true, caption: "e^{−j2πux/4} = (−j)^{ux}. Each row is what you multiply f by." },
                html: R`<p>With \(M = 4\), \(e^{-j2\pi ux/4} = e^{-j\pi ux/2}\) only takes the values \(1, -j, -1, j\). So a 4-point DFT is just additions.</p>`,
                steps: [
                  R`<b>Problem.</b> \(f = [1, 2, 4, 4]\). Find \(F(u)\) and \(|F(u)|\).`,
                  R`\(F(0) = 1 + 2 + 4 + 4 = \mathbf{11}\) (the sum).`,
                  R`\(F(1) = 1(1) + 2(-j) + 4(-1) + 4(j) = 1 - 4 + (-2 + 4)j = \mathbf{-3 + 2j}\).`,
                  R`\(F(2) = 1 - 2 + 4 - 4 = \mathbf{-1}\).`,
                  R`\(F(3) = 1 + 2j - 4 - 4j = \mathbf{-3 - 2j}\). Note \(F(3) = F^*(1)\): for real \(f\), \(F(M-u) = F^*(u)\) (conjugate symmetry).`,
                  R`Magnitudes: \(|F| = 11, \sqrt{13}, 1, \sqrt{13}\) (\(\sqrt{9+4} = 3.61\)).`,
                  R`<b>Check with the inverse:</b> \(f(0) = \frac14(11 + (-3+2j) + (-1) + (-3-2j)) = \frac14(4) = 1\). ✓`
                ] },
              { title: "2×2 DFT: signs only", fig: { type: "grids", items: [{ rows: [[1, 2], [3, 4]], label: "f(x,y)" }, { rows: [[10, -2], [-4, 0]], label: "F(u,v)" }] },
                html: R`<p>With \(M = N = 2\), \(e^{-j2\pi(ux + vy)/2} = (-1)^{ux + vy}\): every term is \(\pm\) a pixel.</p>`,
                steps: [R`\(F(0,0) = 1 + 2 + 3 + 4 = 10\).`, R`\(F(0,1)\): sign \((-1)^{y}\): \(1 - 2 + 3 - 4 = -2\).`, R`\(F(1,0)\): sign \((-1)^{x}\): \(1 + 2 - 3 - 4 = -4\).`, R`\(F(1,1)\): sign \((-1)^{x+y}\): \(1 - 2 - 3 + 4 = 0\).`] },
              { title: "Your turn: the calculator", fig: { type: "dft", vals: [1, 2, 4, 4] },
                html: R`<p>Type any sequence (try 4 or 8 values) to check homework. Try a constant like [3, 3, 3, 3]: all the energy goes to \(F(0)\). Try [1, −1, 1, −1]: it all goes to \(F(2)\), the highest frequency.</p>` }
            ],
            remember: [R`4-point DFT: multiply by rows of \(1, -j, -1, j\) powers; \(F(0)\) = sum. 📝`, R`Real f → \(F(M-u) = F^*(u)\); \(|F|\) is symmetric.`, R`2×2 DFT: \(F(u,v) = \sum f(x,y)(-1)^{ux+vy}\).`],
            check: [
              Q(R`\(f = [2, 0, 2, 0]\). \(F(2) = \)?`, "4", ["0", "2", "−4"], R`\(F(2) = 2 - 0 + 2 - 0 = 4\).`),
              Q(R`\(f = [1, 1, 0, 0]\). \(F(1) = \)?`, R`\(1 - j\)`, [R`\(1 + j\)`, R`\(2\)`, R`\(0\)`], R`\(1(1) + 1(-j) + 0 + 0 = 1 - j\).`),
              Q(R`\(f = [5, 5, 5, 5]\). Which DFT values are nonzero?`, "Only F(0) = 20", ["All four equal 5", "Only F(2)", "F(0) and F(2)"], "A constant has only a dc component."),
              TF(R`For a real image, \(|F(u,v)|\) is symmetric about the origin.`, true, R`Conjugate symmetry: \(F(-u,-v) = F^*(u,v)\), equal magnitudes.`),
              Q(R`2×2 image \(\begin{bmatrix}4&0\\0&4\end{bmatrix}\). \(F(1,1) = \)?`, "8", ["0", "4", "−8"], R`\(4 - 0 - 0 + 4 = 8\).`)
            ] },

          { id: "props", title: "DFT properties: shift, centering, spectrum, phase", goal: "Know what each property says, especially for true/false.",
            pages: [
              { title: "Translation changes only the phase", fig: { type: "html", html: R`<div class="formula">\[f(x - x_0, y - y_0) \Leftrightarrow F(u,v)\,e^{-j2\pi(ux_0/M + vy_0/N)}\]</div><div class="formula">\[f(x,y)\,e^{j2\pi(u_0x/M + v_0y/N)} \Leftrightarrow F(u - u_0, v - v_0)\]</div>` },
                html: R`<ul><li>Shifting the image multiplies \(F\) by a pure phase term (magnitude 1). So <b>the spectrum \(|F|\) does not change when you move the image</b>; only the phase does.</li>
                <li>Multiplying the image by a complex exponential <b>shifts the spectrum</b>.</li>
                <li><b>Rotation</b>: rotating the image by \(\theta_0\) rotates its spectrum by the same \(\theta_0\).</li>
                <li><b>Periodicity</b>: \(F(u,v) = F(u + k_1M, v + k_2N)\), and the same for \(f\). The DFT treats the image as one tile of an infinite periodic pattern.</li></ul>` +
                  h.trap(R`"Translating an image changes its Fourier spectrum" is <b>false</b>. Magnitude unchanged; phase changes.`) },
              { title: "Centering: multiply by (−1)^(x+y)", fig: { type: "img", panels: [["Image: tilted stripes", [], "stripes"], ["Centered spectrum: dc in the middle, the stripes as a symmetric pair of dots", ["spec"], "stripes"]] },
                html: h.F(R`f(x,y)(-1)^{x+y} \Leftrightarrow F(u - M/2,\ v - N/2)`) +
                  R`<p>The raw DFT puts \(F(0,0)\) at the top-left corner, with the four quarter-periods arranged so low frequencies sit in the corners. For display and for designing filters we want dc in the <b>center</b> at \((M/2, N/2)\). Two equivalent ways:</p><ul><li>multiply the image by \((-1)^{x+y}\) before the DFT (that's \(u_0 = M/2\) in the shift property), or</li><li>swap the four quadrants afterward (Matlab <code>fftshift</code>).</li></ul>` },
              { title: "Spectrum, power spectrum, phase", fig: { type: "img", panels: [["Original", []], ["Rebuilt from phase only", ["phaseonly"]], ["Rebuilt from magnitude only", ["magonly"]]], caption: "Phase alone keeps the shapes and edges; magnitude alone keeps nothing recognizable." },
                html: h.F(R`F = |F|e^{j\phi} \qquad |F| = \sqrt{R^2 + I^2} \qquad P = |F|^2 = R^2 + I^2 \qquad \phi = \arctan\frac{I}{R}`) +
                  R`<ul><li><b>Fourier spectrum</b> \(|F|\): how much of each frequency. Says nothing about where things are.</li><li><b>Power spectrum</b> \(P = |F|^2\).</li><li><b>Phase angle</b> \(\phi\): looks like noise when you display it, but it carries the <b>shape</b> / location information. An image rebuilt from phase only still shows the outlines; one rebuilt from the spectrum only does not.</li></ul>` +
                  h.key(R`Phase = where (shape). Magnitude = how much (intensity/contrast). Even small phase changes wreck an image, which is why filters are designed to be <b>zero-phase-shift</b> (next tier).`) }
            ],
            remember: [R`Shift in space → phase factor only; \(|F|\) unchanged. Rotation rotates the spectrum by the same angle.`, R`Center the spectrum: multiply f by \((-1)^{x+y}\) (or swap quadrants). 📝`, R`\(|F| = \sqrt{R^2+I^2}\), \(P = |F|^2\), \(\phi = \arctan(I/R)\). Phase carries shape. 📝`, R`DFT and IDFT are periodic (period M, N).`],
            check: [
              TF(R`Rotating an image rotates its Fourier spectrum by the same angle.`, true, "Rotation property."),
              TF(R`Translating an image changes its Fourier spectrum magnitude.`, false, "Only the phase changes."),
              Q(R`Multiplying \(f(x,y)\) by \((-1)^{x+y}\) before the DFT…`, "Moves F(0,0) to the center of the frequency rectangle", ["Squares the spectrum", "Removes the phase", "Doubles the image size"], R`It shifts the transform by \((M/2, N/2)\).`),
              Q(R`An image rebuilt from its phase alone…`, "Keeps the shapes/outlines", ["Looks like the original", "Is a uniform gray", "Keeps only the average brightness"], "Phase carries the shape information."),
              Q(R`\(F(u,v) = 3 + 4j\). Power spectrum \(P(u,v)\)?`, "25", ["5", "7", "12"], R`\(R^2 + I^2 = 9 + 16\).`)
            ] },

          { id: "sampling", title: "Sampling theorem and aliasing", goal: "Use 1/ΔT > 2μmax, and explain aliasing.",
            pages: [
              { title: "Sampling makes the spectrum repeat", fig: { type: "alias" },
                html: R`<p>Sampling = multiplying \(f(t)\) by an <b>impulse train</b> with spacing \(\Delta T\). In frequency that becomes convolution with another impulse train (spacing \(1/\Delta T\)), so the sampled signal's spectrum is <b>copies of \(F(\mu)\) repeated every \(1/\Delta T\)</b>:</p>` +
                  h.F(R`\tilde F(\mu) = \frac{1}{\Delta T}\sum_{n=-\infty}^{\infty} F\!\left(\mu - \frac{n}{\Delta T}\right)`) +
                  R`<p>It is <b>continuous</b> and <b>periodic</b> (slide question: the transform of a sampled function is continuous, not discrete). Drag the slider: if the copies overlap you can no longer pull one out.</p>` },
              { title: "The theorem", fig: { type: "tiles", items: [["band-limited", "F(μ) = 0 for |μ| > μmax"], ["1/ΔT > 2μmax", "sample faster than twice the highest frequency"], ["Nyquist rate", "2μmax"]] },
                html: R`<p><b>Sampling theorem</b>: a continuous, <b>band-limited</b> function can be recovered <b>completely</b> from its samples if the sampling rate <b>exceeds twice</b> its highest frequency:</p>` + h.F(R`\frac{1}{\Delta T} > 2\mu_{max} \qquad\text{2-D: } \Delta T < \frac{1}{2\mu_{max}},\ \ \Delta Z < \frac{1}{2\nu_{max}}`) +
                  R`<p>Recovery: lowpass filter one copy out (ideal LPF in frequency = <b>sinc interpolation</b> in space: \(f(t) = \sum f(n\Delta T)\,\text{sinc}[(t - n\Delta T)/\Delta T]\)).</p>`,
                steps: [R`<b>Problem.</b> An image's finest detail is 100 cycles/mm. What sample spacing do you need?`, R`Rate \(> 2 \times 100 = 200\) samples/mm.`, R`\(\Delta T < 1/200\) mm \(= 5\ \mu\)m.`, R`<b>Reverse:</b> a camera samples at 50 pixels/mm. Highest frequency it can capture without aliasing: just under 25 cycles/mm.`] },
              { title: "Aliasing and moiré", fig: { type: "img", panels: [["Fine stripes", [], "stripes"], ["Sampled every 4th pixel: false, coarser pattern", ["down:4"], "stripes"]] },
                html: R`<p>Sample <b>below</b> the Nyquist rate and the copies overlap: high frequencies masquerade as low ones. That corruption is <b>aliasing</b>. Once the samples are taken, it <b>cannot be undone</b>.</p>
                <ul><li>Practical fix: blur (lowpass) <b>before</b> sampling (anti-aliasing) so nothing exceeds the limit.</li><li>Strictly, no real image is band-limited (it has finite extent), so some aliasing always exists.</li><li><b>Moiré patterns</b>: a special case of aliasing from under-sampling a fine <b>regular</b> (periodic) pattern, like a checkerboard or fabric.</li></ul>` }
            ],
            remember: [R`Sampled spectrum = copies of F every \(1/\Delta T\), scaled by \(1/\Delta T\); continuous and periodic.`, R`Sampling theorem: band-limited + \(1/\Delta T > 2\mu_{max}\) → perfect recovery (lowpass / sinc interpolation). 📝`, R`Under-sampling → overlap → aliasing, irreversible. Moiré = aliasing of a fine periodic pattern.`],
            check: [
              Q(R`A signal's highest frequency is 40 Hz. Minimum sampling rate for perfect recovery?`, "More than 80 samples/s", ["More than 40 samples/s", "More than 20 samples/s", "Exactly 40 samples/s"], R`Exceed \(2\mu_{max}\).`),
              TF(R`The Fourier transform of a sampled continuous function is continuous and periodic.`, true, "Copies of F every 1/ΔT."),
              TF(R`Aliasing can be removed after sampling with a good lowpass filter.`, false, "Overlapped copies can't be separated; you must filter before sampling."),
              Q(R`Moiré patterns are…`, "Aliasing from under-sampling a fine periodic pattern", ["Ringing from an ideal filter", "Salt-and-pepper noise", "False contouring from too few gray levels"], "The slide calls them a special case of aliasing."),
              Q(R`Sample spacing ΔT = 0.01 s. The highest frequency you can capture without aliasing is just under…`, "50 Hz", ["100 Hz", "200 Hz", "25 Hz"], R`Rate 100/s, so \(\mu_{max} < 50\).`)
            ] },

          { id: "lowhigh", title: "Ideal, Butterworth and Gaussian filters", goal: "Write the three lowpass formulas, get highpass from them, and know which ones ring.",
            pages: [
              { title: "Three lowpass filters", fig: { type: "lpf", d0: 12 },
                html: R`<p>\(D(u,v)\) = distance from the center of the (centered) frequency rectangle: \(D = \sqrt{(u - P/2)^2 + (v - Q/2)^2}\). \(D_0\) is the cutoff.</p>` +
                  h.F(R`\text{ILPF: } H = \begin{cases}1 & D \le D_0\\ 0 & D > D_0\end{cases} \qquad \text{BLPF: } H = \frac{1}{1 + [D/D_0]^{2n}} \qquad \text{GLPF: } H = e^{-D^2/2D_0^2}`) +
                  R`<p>Move the sliders. At \(D = D_0\): ideal = 1 (still in), Butterworth = 0.5 (always, any n), Gaussian = \(e^{-1/2} \approx 0.607\).</p>` },
              { title: "Ringing", fig: { type: "plot", x: [-6, 6], y: [-0.3, 1.05], xl: "x (space)", fns: [{ f: function (x) { return sinc(x / 1.5); }, label: "ILPF in space: sinc → ripples", lx: 1.6 }, { f: function (x) { return Math.exp(-x * x / 3); }, label: "GLPF in space: Gaussian", dash: true, lx: -5.5 }] },
                html: R`<p>A sharp cutoff in frequency becomes a <b>sinc</b> in space, and the sinc's side lobes (ripples) copy themselves around every edge: <b>ringing</b>.</p>
                <table><tr><th>Filter</th><th>Ringing</th><th>Notes</th></tr>
                <tr><td>Ideal</td><td><b>Severe</b></td><td>sharp cutoff; can't be built in hardware, only simulated</td></tr>
                <tr><td>Butterworth</td><td>none at n = 1, slight at n = 2, grows with n</td><td>"maximally flat" passband, smooth transition; large n → behaves like ideal</td></tr>
                <tr><td>Gaussian</td><td><b>None</b></td><td>its inverse transform is also a Gaussian (no ripples); less sharp cutoff</td></tr></table>` +
                  h.trap(R`"A Gaussian lowpass filter produces ringing" is <b>false</b>. Gaussian ↔ Gaussian, no side lobes.`) },
              { title: "Highpass = 1 − lowpass", fig: { type: "lpf", d0: 12, hp: true },
                html: h.F(R`H_{HP}(u,v) = 1 - H_{LP}(u,v)`) +
                  h.F(R`\text{IHPF: } H = \begin{cases}0 & D \le D_0\\1 & D > D_0\end{cases} \qquad \text{BHPF: } H = \frac{1}{1 + [D_0/D]^{2n}} \qquad \text{GHPF: } H = 1 - e^{-D^2/2D_0^2}`) +
                  R`<p>Highpass keeps edges and removes the smooth parts, <b>including the average</b> (\(H(0,0) = 0\)), so the result is dark with bright edges. Same ringing story: ideal worst, Gaussian none.</p>`,
                steps: [R`<b>Problem.</b> \(D_0 = 20\). Find \(H\) at \(D = 40\) for BLPF (n = 2), GLPF, and GHPF.`, R`BLPF: \(1/(1 + 2^{4}) = 1/17 \approx 0.059\).`, R`GLPF: \(e^{-1600/800} = e^{-2} \approx 0.135\).`, R`GHPF: \(1 - 0.135 = 0.865\).`, R`<b>Problem.</b> P = Q = 512, point \((u, v) = (262, 280)\), ILPF with \(D_0 = 30\). Passed? \(D = \sqrt{(262-256)^2 + (280-256)^2} = \sqrt{36 + 576} = 24.7 \le 30\) → yes, \(H = 1\).`] }
            ],
            remember: [R`ILPF: 1 if \(D \le D_0\). BLPF: \(1/(1 + (D/D_0)^{2n})\). GLPF: \(e^{-D^2/2D_0^2}\). 📝`, R`At \(D = D_0\): 1, 0.5, 0.607.`, R`\(H_{HP} = 1 - H_{LP}\); BHPF \(1/(1 + (D_0/D)^{2n})\). 📝`, R`Ringing: ideal severe; Butterworth grows with n (none at n = 1); Gaussian none. 📝`],
            check: [
              Q(R`Butterworth lowpass at \(D = D_0\), any order n:`, "0.5", ["1", "0.607", "0"], R`\(1/(1 + 1) = 0.5\).`),
              Q(R`Gaussian lowpass, \(D_0 = 10\), at \(D = 10\):`, R`\(e^{-0.5} \approx 0.607\)`, [R`\(e^{-1} \approx 0.368\)`, "0.5", "1"], R`\(e^{-100/200}\).`),
              TF(R`The ideal lowpass filter causes ringing because its spatial representation is a sinc function.`, true, "The sinc's ripples appear around edges."),
              TF(R`A Butterworth filter of order 1 produces strong ringing.`, false, "No visible ringing at n = 1; it grows with n."),
              Q(R`Which highpass formula is correct for Butterworth?`, R`\(1/(1 + [D_0/D]^{2n})\)`, [R`\(1/(1 + [D/D_0]^{2n})\)`, R`\(e^{-D^2/2D_0^2}\)`, R`\(1 - 1/(1 + [D_0/D]^{2n})\)`], "1 − BLPF simplifies to this."),
              Q(R`ILPF with \(D_0 = 50\) on a centered 400 × 400 spectrum. Is \((u, v) = (230, 240)\) passed?`, "Yes, D ≈ 50 → H = 1", ["No, D ≈ 300", "No, D ≈ 62", "Yes, D = 0"], R`\(\sqrt{30^2 + 40^2} = 50 \le 50\).`)
            ] },

          { id: "padding", title: "Filtering steps and zero padding", goal: "Know the 8 steps and why P ≥ A + B − 1.",
            pages: [
              { title: "The circular convolution surprise", fig: { type: "conv", x: [1, 2, -1, 5], h: [1, 3, 4, 0] },
                html: R`<p>Slide example: \(x = \{1, 2, -1, 5\}\), \(h = \{1, 3, 4, 0\}\).</p><ul><li>Ordinary (linear) convolution: \(y = \{1, 5, 9, 10, 11, 20, 0\}\).</li><li>DFT route with N = 4 (multiply the DFTs, invert): \(\{12, 25, 9, 10\}\). Different!</li></ul>
                <p>The DFT assumes both sequences are <b>periodic</b>, so it computes <b>circular</b> convolution: the tail of the linear result <b>wraps around</b> onto the start (12 = 1 + 11, 25 = 5 + 20). That's <b>wraparound error</b>.</p>` },
              { title: "Fix: zero padding", fig: { type: "tiles", items: [["P ≥ A + B − 1", "1-D: lengths A and B"], ["P ≥ A + C − 1", "2-D rows (image A×B, kernel C×D)"], ["Q ≥ B + D − 1", "2-D columns"], ["P = 2M, Q = 2N", "the usual choice for images"]] },
                html: R`<p>Append zeros to both so they have length \(P \ge A + B - 1\). Then the circular result has room for the whole linear result and nothing wraps.</p>`,
                steps: [R`<b>Problem.</b> A 600 × 600 image filtered with a 3 × 3 kernel via the DFT. Minimum padded size?`, R`\(P \ge 600 + 3 - 1 = 602\), \(Q \ge 602\).`, R`So pad both to at least 602 × 602 (in practice the next convenient size, or 2M = 1200).`, R`For the 1-D example: \(4 + 4 - 1 = 7\). (The slide padded to 6 because h's last sample is 0, so it really has length 3: \(4 + 3 - 1 = 6\).)`] },
              { title: "The 8 steps of frequency-domain filtering", fig: { type: "flow", steps: ["1 P, Q (= 2M, 2N)", "2 zero-pad to P×Q", "3 × (−1)^{x+y}", "4 DFT → F", "5 build centered H (P×Q)", "6 G = H·F", "7 g = real(IDFT G) × (−1)^{x+y}", "8 crop top-left M×N"], hi: 5 },
                html: R`<ol><li>Pick padding sizes \(P, Q\) (typically \(P = 2M\), \(Q = 2N\)).</li><li>Zero-pad \(f\) to \(P \times Q\).</li><li>Multiply by \((-1)^{x+y}\) to center the transform.</li><li>Compute the DFT \(F(u,v)\).</li><li>Build a <b>real, symmetric</b> filter \(H(u,v)\), \(P \times Q\), centered at \((P/2, Q/2)\).</li><li>\(G = HF\) (array multiplication).</li><li>\(g_p = \text{real}[\mathcal F^{-1}(G)](-1)^{x+y}\). Take the real part because rounding leaves tiny imaginary parts.</li><li>Extract the top-left \(M \times N\) region.</li></ol>` }
            ],
            remember: [R`DFT multiplication = circular convolution → wraparound error.`, R`Zero-pad to \(P \ge A + B - 1\) (2-D: \(P \ge A + C - 1\), \(Q \ge B + D - 1\)); usually \(P = 2M\). 📝`, R`Steps: pad → \((-1)^{x+y}\) → DFT → H (real, symmetric, centered) → multiply → IDFT, real part, \((-1)^{x+y}\) → crop. 📝`],
            check: [
              Q(R`Two 1-D sequences of lengths 5 and 3. Minimum padded length to avoid wraparound?`, "7", ["8", "5", "15"], R`\(5 + 3 - 1\).`),
              Q(R`A 256 × 256 image and a 5 × 5 kernel. Minimum P?`, "260", ["256", "261", "512"], R`\(256 + 5 - 1 = 260\).`),
              TF(R`Multiplying two DFTs and inverting gives circular, not linear, convolution unless the sequences are zero-padded.`, true, "The DFT treats sequences as periodic."),
              Q(R`Why take the real part after the inverse DFT in step 7?`, "Round-off leaves tiny imaginary parts even though the answer should be real", ["To remove the phase", "To center the spectrum", "To undo zero padding"], "A real, symmetric H on a real image gives a real result in theory."),
              Q(R`Circular convolution (N = 4) of x = [1, 0, 0, 1] with h = [1, 1, 0, 0]: first value?`, "2", ["1", "0", "3"], "Linear: [1, 1, 0, 1, 1, 0, 0]; wrap the 5th value onto the 1st: 1 + 1 = 2.")
            ] }
        ],
        cards: [
          [R`Low vs high frequencies in an image`, R`Low: slow variation, smooth areas, average. High: edges, fine detail, noise.`],
          [R`2-D DFT`, R`\(F(u,v) = \sum_x\sum_y f(x,y)e^{-j2\pi(ux/M + vy/N)}\)`],
          [R`2-D inverse DFT`, R`\(f(x,y) = \frac{1}{MN}\sum_u\sum_v F(u,v)e^{j2\pi(ux/M + vy/N)}\)`],
          [R`F(0,0)`, R`Sum of all pixels = MN × average (dc coefficient).`],
          [R`Convolution theorem`, R`\(f * h \Leftrightarrow F\,H\) and \(f\,h \Leftrightarrow F * H\).`],
          [R`4-point DFT of [1, 2, 4, 4]`, R`[11, −3+2j, −1, −3−2j]`],
          [R`Values of \(e^{-j2\pi ux/4}\)`, R`\(1, -j, -1, j\) (powers of −j).`],
          [R`2×2 DFT shortcut`, R`\(F(u,v) = \sum f(x,y)(-1)^{ux+vy}\)`],
          [R`Conjugate symmetry`, R`Real f: \(F(-u,-v) = F^*(u,v)\), so \(|F|\) is symmetric.`],
          [R`Translation property`, R`\(f(x-x_0,y-y_0) \Leftrightarrow F(u,v)e^{-j2\pi(ux_0/M+vy_0/N)}\): only the phase changes.`],
          [R`Rotation property`, R`Rotating f by θ₀ rotates F by θ₀.`],
          [R`How to center the spectrum`, R`Multiply f by \((-1)^{x+y}\) before the DFT (or swap quadrants / fftshift).`],
          [R`Fourier spectrum, power spectrum, phase`, R`\(|F| = \sqrt{R^2+I^2}\); \(P = |F|^2\); \(\phi = \arctan(I/R)\).`],
          [R`What does the phase angle carry?`, R`Shape/location information (phase-only reconstruction keeps outlines).`],
          [R`Spectrum of a sampled function`, R`Copies of F every 1/ΔT, scaled by 1/ΔT: continuous and periodic.`],
          [R`Sampling theorem`, R`A band-limited function is recoverable from samples taken at a rate exceeding twice its highest frequency: \(1/\Delta T > 2\mu_{max}\).`],
          [R`Aliasing`, R`Under-sampling makes spectrum copies overlap; high frequencies show up as low ones. Irreversible after sampling.`],
          [R`Moiré pattern`, R`Aliasing from under-sampling a fine periodic pattern.`],
          [R`Ideal lowpass filter`, R`H = 1 if D ≤ D₀, 0 otherwise. Severe ringing.`],
          [R`Butterworth lowpass filter`, R`\(H = 1/(1 + [D/D_0]^{2n})\); 0.5 at D₀; ringing grows with n.`],
          [R`Gaussian lowpass filter`, R`\(H = e^{-D^2/2D_0^2}\); 0.607 at D₀; no ringing.`],
          [R`D(u,v)`, R`\(\sqrt{(u-P/2)^2 + (v-Q/2)^2}\): distance from the center.`],
          [R`Highpass from lowpass`, R`\(H_{HP} = 1 - H_{LP}\)`],
          [R`Butterworth highpass`, R`\(H = 1/(1 + [D_0/D]^{2n})\)`],
          [R`Gaussian highpass`, R`\(H = 1 - e^{-D^2/2D_0^2}\)`],
          [R`Why does the ideal filter ring?`, R`Its spatial kernel is a sinc; the side lobes repeat around edges.`],
          [R`Wraparound error`, R`DFT products give circular convolution; the tail wraps onto the start. Fix: zero padding.`],
          [R`Zero padding size`, R`\(P \ge A + B - 1\) (2-D: \(P \ge A + C - 1\), \(Q \ge B + D - 1\)); usually P = 2M, Q = 2N.`],
          [R`Slide example: x = {1 2 −1 5}, h = {1 3 4 0}. Linear vs circular (N = 4)?`, R`Linear: 1 5 9 10 11 20 0. Circular: 12 25 9 10.`],
          [R`Frequency-domain filtering steps`, R`Pad → ×(−1)^{x+y} → DFT → multiply by centered real symmetric H → IDFT → real part → ×(−1)^{x+y} → crop M×N.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "pairs", title: "Fourier series, impulses and transform pairs", goal: "Know the handful of pairs everything else is built from.",
            pages: [
              { title: "Series vs transform", fig: { type: "vs", items: [["Fourier series", R`<p>Any <b>periodic</b> function = a <b>sum</b> of sines/cosines of different frequencies, each times a coefficient.</p>\(f(t) = \sum_n c_n e^{j2\pi nt/T}\), \(c_n = \frac1T\int_{-T/2}^{T/2} f(t)e^{-j2\pi nt/T}dt\)`], ["Fourier transform", R`<p>Any <b>non-periodic</b> function (finite area under the curve) = an <b>integral</b> of sines/cosines times a weighting function.</p>\(F(\mu) = \int f(t)e^{-j2\pi\mu t}dt\), \(f(t) = \int F(\mu)e^{j2\pi\mu t}d\mu\)`]] },
                html: R`<p>Both rebuild the function perfectly from the sinusoids, with no loss of information.</p>` },
              { title: "Impulse and sifting", fig: { type: "plot", x: [-3, 3], y: [0, 1.2], xl: "t", fns: [{ f: function (x) { return Math.abs(x - 1) < 0.03 ? 1 : 0; }, n: 1200, label: "δ(t − t₀)", lx: 1.05 }] },
                html: R`<p>Unit impulse \(\delta(t)\): infinite at 0, zero elsewhere, area 1. Discrete \(\delta(x)\): 1 at \(x = 0\), 0 elsewhere. <b>Sifting property</b>: an impulse picks out a value:</p>` +
                  h.F(R`\int f(t)\,\delta(t - t_0)\,dt = f(t_0) \qquad \sum_x f(x)\,\delta(x - x_0) = f(x_0)`) },
              { title: "The pairs to know", fig: { type: "plot", x: [-3, 3], y: [-0.3, 1.1], xl: "μ", fns: [{ f: function (m) { return sinc(m); }, label: "AW sinc(μW)", lx: 0.6 }] },
                html: R`<table><tr><th>Space</th><th>Frequency</th></tr>
                <tr><td>box of height A, width W</td><td>\(AW\,\dfrac{\sin(\pi\mu W)}{\pi\mu W}\) (a sinc; first zeros at \(\mu = \pm1/W\))</td></tr>
                <tr><td>2-D box \(A\), \(T \times Z\)</td><td>\(ATZ\,\dfrac{\sin(\pi\mu T)}{\pi\mu T}\dfrac{\sin(\pi\nu Z)}{\pi\nu Z}\)</td></tr>
                <tr><td>\(\delta(t)\)</td><td>\(1\) (all frequencies equally)</td></tr>
                <tr><td>\(\delta(t - t_0)\)</td><td>\(e^{-j2\pi\mu t_0} = \cos(2\pi\mu t_0) - j\sin(2\pi\mu t_0)\)</td></tr>
                <tr><td>impulse train, spacing \(\Delta T\)</td><td>impulse train, spacing \(1/\Delta T\), height \(1/\Delta T\)</td></tr>
                <tr><td>Gaussian</td><td>Gaussian (widths reciprocal)</td></tr>
                <tr><td>\(f * h\)</td><td>\(F\,H\)</td></tr><tr><td>\(f\,h\)</td><td>\(F * H\)</td></tr></table>` +
                  h.key(R`Narrow in one domain ⇔ wide in the other. A wider box gives a narrower sinc; a narrow Gaussian in space is a wide Gaussian in frequency.`) }
            ],
            remember: [R`Series: periodic → sum. Transform: non-periodic → integral.`, R`Sifting: \(\int f(t)\delta(t-t_0)dt = f(t_0)\).`, R`Box ↔ sinc (\(AW\sin(\pi\mu W)/\pi\mu W\)); δ ↔ 1; shifted δ ↔ \(e^{-j2\pi\mu t_0}\); impulse train ↔ impulse train (1/ΔT); Gaussian ↔ Gaussian. 📝`, R`Width in space and width in frequency are reciprocal.`],
            check: [
              Q(R`The Fourier transform of a unit impulse at the origin is…`, "1", ["0", "A sinc", "An impulse"], "Equal weight at every frequency."),
              Q(R`The Fourier transform of a box function is…`, "A sinc", ["A box", "A Gaussian", "An impulse train"], R`\(AW\,\sin(\pi\mu W)/(\pi\mu W)\).`),
              TF(R`Making a box function wider makes its sinc transform wider too.`, false, "Reciprocal: wider box → narrower sinc."),
              TF(R`A Fourier series represents periodic functions; the Fourier transform handles non-periodic ones.`, true, "Sum vs integral."),
              Q(R`An impulse train with spacing ΔT transforms to…`, "An impulse train with spacing 1/ΔT", ["An impulse train with spacing ΔT", "A sinc", "A constant"], "That's what makes sampled spectra periodic.")
            ] },

          { id: "sharpfreq", title: "Laplacian, unsharp and high-frequency emphasis in frequency", goal: "Write each sharpening filter in H(u,v) form.",
            pages: [
              { title: "Laplacian as a filter", fig: { type: "plot", x: [0, 1], y: [0, 4.5], xl: "D", fns: [{ f: function (d) { return 1 + 4 * Math.PI * Math.PI * d * d * 0.09; }, label: "1 + 4π²D² (enhance)", lx: 0.55 }] },
                html: h.F(R`H(u,v) = -4\pi^2(u^2 + v^2) = -4\pi^2 D^2(u,v) \text{ (centered)}`) +
                  h.F(R`g(x,y) = f + c\nabla^2 f,\ c = -1 \ \Rightarrow\ g = \mathcal F^{-1}\{[1 + 4\pi^2 D^2(u,v)]F(u,v)\}`) +
                  R`<p>Same sharpening as Lecture 3, written in frequency: the Laplacian multiplies each frequency by \(-4\pi^2D^2\) (bigger boost for higher frequencies). In practice \(f\) and \(\nabla^2 f\) are scaled to similar ranges first.</p>` },
              { title: "Unsharp, highboost, high-frequency emphasis", fig: { type: "plot", x: [0, 60], y: [0, 2.2], xl: "D", yl: "H", fns: [{ f: function (d) { return 1 + 1 * (1 - Math.exp(-d * d / 800)); }, label: "1 + k·H_HP (k = 1)", lx: 35 }, { f: function (d) { return 0.5 + 1.5 * (1 - Math.exp(-d * d / 800)); }, label: "k₁ + k₂·H_HP (0.5, 1.5)", dash: true, lx: 8 }] },
                html: h.F(R`g_{mask} = f - f_{LP},\quad f_{LP} = \mathcal F^{-1}[H_{LP}F] \qquad g = \mathcal F^{-1}\{[1 + k\,H_{HP}(u,v)]F(u,v)\}`) +
                  R`<p>Unsharp masking (k = 1) and highboost (k &gt; 1), now one filter \(1 + kH_{HP}\). Generalize to <b>high-frequency-emphasis</b>:</p>` +
                  h.F(R`g = \mathcal F^{-1}\{[k_1 + k_2\,H_{HP}(u,v)]F(u,v)\}, \qquad k_1 \ge 0,\ k_2 \ge 0`) +
                  R`<p>\(k_1\) = <b>offset</b>: keeps some low frequencies, so the dc term isn't zeroed (a plain highpass kills the average and makes the image dark). \(k_2\) = how much the high frequencies are boosted. Often followed by histogram equalization (the slide's chest X-ray).</p>` }
            ],
            remember: [R`Laplacian: \(H = -4\pi^2D^2\); enhance with \(1 + 4\pi^2D^2\).`, R`Highboost: \(1 + kH_{HP}\). High-frequency emphasis: \(k_1 + k_2H_{HP}\); \(k_1\) keeps dc, \(k_2\) boosts highs. 📝`],
            check: [
              Q(R`In \(k_1 + k_2H_{HP}\), what does \(k_1\) do?`, "Sets an offset so the dc (average) term isn't zeroed out", ["Controls the cutoff frequency", "Sets the filter order", "Removes the phase"], "A plain highpass has H(0,0) = 0; k₁ keeps some of it."),
              Q(R`The frequency-domain Laplacian is…`, R`\(-4\pi^2 D^2(u,v)\)`, [R`\(4\pi^2 / D^2\)`, R`\(e^{-D^2/2D_0^2}\)`, R`\(1 - D^2\)`], "Second derivative multiplies by −(2πu)² − (2πv)²."),
              TF(R`Highboost filtering in the frequency domain can be written as \(1 + kH_{HP}\) with k > 1.`, true, "k = 1 is unsharp masking."),
              TF(R`Highpass filtering alone preserves the average intensity of an image.`, false, "H(0,0) = 0 removes the average.")
            ] },

          { id: "homomorphic", title: "Homomorphic filtering", goal: "Know the 5 steps and what γL and γH do.",
            pages: [
              { title: "Why a log first", fig: { type: "flow", steps: ["f = i · r", "ln", "DFT", "H(u,v)", "IDFT", "exp", "g"], hi: 3 },
                html: R`<p>Recall \(f = i \cdot r\) (illumination × reflectance). The Fourier transform of a <b>product</b> is not the product of transforms, so a filter can't treat \(i\) and \(r\) separately. Take the log: products become sums, and the DFT is linear on sums:</p>` +
                  h.F(R`z = \ln f = \ln i + \ln r \ \Rightarrow\ Z(u,v) = F_i(u,v) + F_r(u,v)`) +
                  R`<p>Filter: \(S = HZ = HF_i + HF_r\). Invert: \(s = i' + r'\). Undo the log: \(g = e^{s} = e^{i'}e^{r'} = i_0\,r_0\).</p>` },
              { title: "The filter: squash illumination, boost reflectance", fig: { type: "plot", x: [0, 60], y: [0, 2.2], xl: "D", yl: "H", hlines: [[0.5, "γL"], [2, "γH"]], fns: [{ f: function (d) { return 1.5 * (1 - Math.exp(-1 * d * d / 400)) + 0.5; }, label: "homomorphic H", lx: 25 }] },
                html: h.F(R`H(u,v) = (\gamma_H - \gamma_L)\left[1 - e^{-c\,D^2(u,v)/D_0^2}\right] + \gamma_L, \qquad \gamma_L < 1,\ \gamma_H > 1`) +
                  R`<ul><li><b>Illumination</b> varies <b>slowly</b> → <b>low</b> frequencies of \(\ln f\). <b>Reflectance</b> changes abruptly (edges of objects) → <b>high</b> frequencies.</li>
                  <li>\(\gamma_L &lt; 1\) <b>attenuates</b> low frequencies → <b>dynamic range compression</b> (evens out lighting).</li>
                  <li>\(\gamma_H &gt; 1\) <b>amplifies</b> high frequencies → <b>contrast enhancement</b>.</li>
                  <li>\(c\) controls how sharp the transition is (like a Gaussian highpass shifted up).</li></ul>` +
                  h.trap(R`"In homomorphic filtering, illumination is associated with high frequencies" is <b>false</b>. Illumination = low; reflectance = high.`) }
            ],
            remember: [R`Steps: ln → DFT → H → IDFT → exp. 📝`, R`Illumination = low frequencies, reflectance = high frequencies.`, R`\(H = (\gamma_H - \gamma_L)[1 - e^{-cD^2/D_0^2}] + \gamma_L\), \(\gamma_L &lt; 1\), \(\gamma_H &gt; 1\): range compression + contrast enhancement. 📝`],
            check: [
              Q(R`Why does homomorphic filtering take a logarithm first?`, "To turn the product i·r into a sum so the parts can be filtered separately", ["To compress the spectrum for display", "To center the spectrum", "To remove noise"], "The FT of a product isn't the product of FTs; the FT of a sum is the sum."),
              TF(R`In homomorphic filtering, γL < 1 and γH > 1.`, true, "Attenuate low (illumination), amplify high (reflectance)."),
              Q(R`What is the last step of homomorphic filtering?`, "Exponentiate (exp)", ["Take the log", "Multiply by (−1)^(x+y)", "Histogram equalization"], "Undo the log you took first."),
              TF(R`The illumination component is associated with high frequencies.`, false, "Illumination varies slowly → low frequencies.")
            ] },

          { id: "selective", title: "Bandreject, bandpass and notch filters", goal: "Know the relations and why notches come in symmetric pairs.",
            pages: [
              { title: "Selective filters", fig: { type: "plot", x: [0, 60], y: [0, 1.05], xl: "D", yl: "H", fns: [{ f: function (d) { return 1 - Math.exp(-Math.pow((d * d - 900) / (d * 10 + 1e-6), 2)); }, label: "Gaussian bandreject", lx: 45 }, { f: function (d) { return Math.exp(-Math.pow((d * d - 900) / (d * 10 + 1e-6), 2)); }, label: "bandpass = 1 − bandreject", dash: true, lx: 33 }] },
                html: R`<p><b>Non-selective</b> filters (lowpass, highpass) act on the <b>entire</b> frequency rectangle. <b>Selective</b> filters act on <b>part</b> of it:</p><ul><li><b>Bandreject / bandpass</b>: a ring (band) of frequencies. \(H_{BP} = 1 - H_{BR}\).</li><li><b>Notch</b> filters: small regions (points) of the rectangle.</li></ul>` },
              { title: "Notch filters come in pairs", fig: { type: "img", panels: [["Image + periodic interference", ["sine:0.25:12:5"]], ["Its spectrum: a pair of bright dots", ["sine:0.25:12:5", "spec"]], ["Notch reject the pair", ["sine:0.25:12:5", "notch:4"]]] },
                html: R`<ul><li>A <b>zero-phase-shift</b> filter must be symmetric about the origin, so a notch at \((u_0, v_0)\) needs a partner at \((-u_0, -v_0)\). (A real sinusoid's spectrum is also a symmetric pair of impulses.)</li>
                <li><b>Notch reject</b> = a <b>product of highpass filters</b> whose centers are moved to the notches:</li></ul>` +
                  h.F(R`H_{NR}(u,v) = \prod_{k=1}^{Q} H_k(u,v)\,H_{-k}(u,v)`) +
                  R`<p>e.g. Butterworth notch: \(H_k = 1/(1 + [D_{0k}/D_k(u,v)]^{2n})\), with \(D_k\) the distance from \((M/2 + u_k, N/2 + v_k)\). <b>Notch pass</b> \(= 1 - H_{NR}\). Use: removing periodic patterns (moiré, scan lines, sinusoidal interference); more in Lecture 5.</p>` }
            ],
            remember: [R`Non-selective: whole rectangle (LP/HP). Selective: bands (BR/BP) or notches. \(H_{BP} = 1 - H_{BR}\). 📝`, R`Notches come in symmetric pairs \((u_0,v_0)\), \((-u_0,-v_0)\) (zero phase). Notch reject = product of shifted highpass filters; notch pass = 1 − notch reject.`],
            check: [
              TF(R`A notch at \((u_0, v_0)\) must have a matching notch at \((-u_0, -v_0)\) for a zero-phase-shift filter.`, true, "Symmetry about the origin."),
              Q(R`How is a notch reject filter constructed?`, "As a product of highpass filters centered at the notches", ["As a sum of lowpass filters", "As 1 − a Gaussian lowpass", "By thresholding the spectrum"], R`\(\prod H_kH_{-k}\).`),
              Q(R`\(H_{BP}\) in terms of \(H_{BR}\):`, R`\(1 - H_{BR}\)`, [R`\(1/H_{BR}\)`, R`\(H_{BR}^2\)`, R`\(-H_{BR}\)`], "Same as HP = 1 − LP."),
              TF(R`Lowpass and highpass filters are selective filters.`, false, "They are non-selective: they act on the whole frequency rectangle.")
            ] }
        ],
        cards: [
          [R`Fourier series vs Fourier transform`, R`Series: periodic function = sum of sinusoids. Transform: non-periodic function = integral of sinusoids × weighting.`],
          [R`Sifting property`, R`\(\int f(t)\delta(t-t_0)dt = f(t_0)\); \(\sum f(x)\delta(x-x_0) = f(x_0)\).`],
          [R`FT of a box (height A, width W)`, R`\(AW\,\sin(\pi\mu W)/(\pi\mu W)\), a sinc.`],
          [R`FT of δ(t) and δ(t − t₀)`, R`1 and \(e^{-j2\pi\mu t_0}\).`],
          [R`FT of an impulse train with spacing ΔT`, R`Impulse train with spacing 1/ΔT (height 1/ΔT).`],
          [R`Gaussian pair`, R`Gaussian ↔ Gaussian, with reciprocal widths.`],
          [R`Frequency-domain Laplacian`, R`\(H = -4\pi^2D^2(u,v)\); enhancement \(g = \mathcal F^{-1}\{[1 + 4\pi^2D^2]F\}\).`],
          [R`Highboost in frequency`, R`\(g = \mathcal F^{-1}\{[1 + kH_{HP}]F\}\)`],
          [R`High-frequency emphasis filter`, R`\(k_1 + k_2H_{HP}\): k₁ offset (keeps dc), k₂ boosts highs.`],
          [R`Homomorphic filtering steps`, R`ln → DFT → H → IDFT → exp.`],
          [R`Homomorphic: what's low and high frequency?`, R`Illumination (slow) = low. Reflectance (abrupt) = high.`],
          [R`Homomorphic filter`, R`\(H = (\gamma_H - \gamma_L)[1 - e^{-cD^2/D_0^2}] + \gamma_L\), γL < 1, γH > 1.`],
          [R`Effect of homomorphic filtering`, R`Dynamic range compression (γL < 1) + contrast enhancement (γH > 1).`],
          [R`Selective vs non-selective filters`, R`Non-selective: whole frequency rectangle. Selective: bands (BR/BP) or small regions (notch).`],
          [R`Bandpass from bandreject`, R`\(H_{BP} = 1 - H_{BR}\)`],
          [R`Notch reject filter construction`, R`Product of highpass filters centered at the notch pairs: \(\prod H_kH_{-k}\).`],
          [R`Why notches come in pairs`, R`Zero-phase-shift filters must be symmetric about the origin.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "details", title: "Small facts the exam can still ask", goal: "One page each, all true/false fodder.",
            pages: [
              { title: "Zero-phase-shift filters", fig: { type: "flow", steps: ["F = R + jI", "× real H", "HR + jHI", "phase unchanged"], hi: 3 },
                html: h.F(R`g = \mathcal F^{-1}[H(u,v)R(u,v) + jH(u,v)I(u,v)]`) +
                  R`<p>A <b>real</b> H scales the real and imaginary parts equally, so \(\arctan(I/R)\) is unchanged: <b>zero-phase-shift</b> filter. All the LP/HP filters above are of this kind. Changing the phase (the slide multiplied it by 0.5 and 0.25) wrecks the image even when the change is small.</p>` },
              { title: "Frequency spacing", fig: { type: "tiles", items: [["Δu = 1/(MΔT)", "frequency resolution"], ["Δv = 1/(NΔZ)", "same in the other direction"]] },
                html: R`<p>M samples taken \(\Delta T\) apart span \(M\Delta T\); the DFT's frequency samples are \(1/(M\Delta T)\) apart. Example: 1000 samples, \(\Delta T = 1\) ms → \(\Delta u = 1\) Hz. Longer record → finer frequency resolution.</p>` },
              { title: "Making H(u,v) from a spatial kernel", fig: { type: "flow", steps: ["pad h to P×Q", "× (−1)^{x+y}", "DFT", "set real part to 0 (odd kernels like Sobel)", "× (−1)^{u+v}"], hi: 3 },
                html: R`<p>To compare with spatial filtering (slide: a 3×3 Sobel on a 600×600 image), build H from the kernel: zero-pad \(h\) to \(P \times Q\) (602 × 602), center with \((-1)^{x+y}\), DFT, zero the small parasitic real part (an odd/antisymmetric kernel has a purely imaginary transform), multiply by \((-1)^{u+v}\). The frequency-domain result then matches spatial filtering exactly.</p>` },
              { title: "More one-liners", fig: { type: "tiles", items: [["ILPF", "power removed at radii 10, 30, 60, 160, 460 on a 688² image: 13.1, 7.2, 4.9, 2.4, 0.6%"], ["Butterworth", "n = 1: no ringing; n = 2: barely; n = 20: like ideal"], ["DoG", "H = Ae^{−u²/2σ₁²} − Be^{−u²/2σ₂²}, A ≥ B, σ₁ > σ₂: a highpass/sharpening filter"], ["Mirror padding", "avoids the dark borders zero padding causes"]] },
                html: R`<ul><li>Most image energy is at low frequencies: even a small ILPF radius keeps most of the power, which is why blur is "cheap".</li><li>GLPF uses: bridging small gaps in broken characters (helps machine reading), smoothing skin (cosmetic), removing scan lines in satellite images.</li><li>A highpass + threshold enhances fingerprint ridges and removes smudges (slide: BHPF order 4, cutoff 50).</li><li>Spatial and frequency Gaussians are <b>both real</b> and behave <b>reciprocally</b>: a narrow H (strong blur) is a wide spatial kernel.</li></ul>` }
            ],
            remember: [R`Real H → zero-phase-shift; phase changes are destructive.`, R`\(\Delta u = 1/(M\Delta T)\).`, R`Ringing grows with Butterworth order; DoG with σ₁ > σ₂ sharpens; narrow H ↔ wide spatial kernel.`],
            check: [
              TF(R`A filter with real H(u,v) does not change the phase of the transform.`, true, "Real and imaginary parts are scaled equally."),
              Q(R`M = 500 samples, ΔT = 2 ms. Δu = ?`, "1 Hz", ["0.5 Hz", "2 Hz", "250 Hz"], R`\(1/(500 \times 0.002) = 1\).`),
              TF(R`A very narrow Gaussian lowpass filter in frequency corresponds to a very narrow spatial kernel.`, false, "Reciprocal: narrow in frequency = wide in space (more blur)."),
              TF(R`Small changes to the phase angle can have dramatic effects on the filtered image.`, true, "That's why zero-phase filters are used.")
            ] }
        ],
        cards: [
          [R`Zero-phase-shift filter`, R`Real H: scales real and imaginary parts equally, so the phase is unchanged.`],
          [R`Frequency spacing of the DFT`, R`\(\Delta u = 1/(M\Delta T)\), \(\Delta v = 1/(N\Delta Z)\).`],
          [R`Butterworth ringing vs order`, R`None at n = 1, slight at 2, grows with n (n large ≈ ideal).`],
          [R`Difference of Gaussians (A ≥ B, σ₁ > σ₂)`, R`A highpass (sharpening) filter.`]
        ]
      }
    }
  });
})();
