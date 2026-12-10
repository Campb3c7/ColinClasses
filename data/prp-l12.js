/* PRP Lecture 12: Ergodicity (Lecture12_Ergodicity.pptx).
   T1: ensemble vs time averages, ergodic processes, X(t) = A (WSS, not ergodic); the time average is unbiased,
       its variance formula, mean ergodicity; Slutsky's theorem and sufficient conditions.
   T2: worked examples (white noise, random telegraph signal); discrete-time version; ergodicity of the autocorrelation.
   T3: deriving Var(⟨X⟩_T): the strip change of variables.
   Slide fixes: the "simpler version" one-sided integral runs over [0, 2T] (the slide shows [0, T] with 1 − u/2T);
   the sufficient condition (a) needs ∫|C_X| < ∞.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  /* ---- pictures for the "See it" boxes ---- */
  var PV = window.PV;
  function runAvg(f, T) { var N = 400, v = [], acc = 0; for (var k = 1; k <= N; k += 1) { acc += f(k * T / N); v.push(acc / k); } return function (t) { var i = Math.max(0, Math.min(N - 1, Math.round(t / T * N) - 1)); return v[i]; }; }
  var erg = [61, 62, 63].map(function (s) { return PV.ar(s, 60, 0.9, 1); });
  function cAvg(C, T) { var N = 400, s = 0; for (var k = 1; k <= N; k += 1) s += C(k * T / N); return s / N; }

  var STRIP = R`<svg class="fg-plot" viewBox="0 0 300 240"><g stroke="#8f98a9" stroke-width="1.2"><line x1="20" y1="120" x2="285" y2="120"/><line x1="150" y1="230" x2="150" y2="10"/></g>` +
    R`<rect x="70" y="40" width="160" height="160" fill="none" stroke="#7fa8ff" stroke-width="2"/>` +
    R`<line x1="50" y1="220" x2="250" y2="20" stroke="#8f98a9" stroke-dasharray="4 4"/>` +
    R`<polygon points="150,200 160,200 230,130 230,120" fill="#ffa76b55" stroke="#ffa76b"/>` +
    R`<text x="236" y="125" class="fg-note">t₁ − t₂ = u</text><text x="236" y="114" class="fg-note">T</text><text x="58" y="114" class="fg-note">−T</text>` +
    R`<text x="242" y="32" class="fg-note">t₁ = t₂</text><text x="276" y="135" class="fg-note">t₁</text><text x="156" y="18" class="fg-note">t₂</text>` +
    R`<text x="160" y="222" class="fg-note">strip length ∝ 2T − |u|</text></svg>`;

  Course.lecture("prp", {
    id: "l12", n: 12, title: "Ergodicity",
    blurb: "Ensemble averages vs time averages, ergodic processes, the time average as an estimator of the mean, mean ergodicity (variance criterion, Slutsky's theorem, sufficient conditions), discrete time, and ergodicity of the autocorrelation.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "averages", title: "Ensemble vs time averages", goal: "Two ways to average; ergodic = they agree.",
            pages: [
              { title: "The problem ergodicity solves", words: R`<p>Ergodic = "one long run tells you everything about the average behavior". Watching one realization for long enough is as good as watching many realizations at one instant.</p>
    <p><b>Why this connects to \(R_X\) and \(C_X\).</b> Lecture 11 described processes by \(m_X\), \(R_X\) and \(C_X\). But those are all expected values, so to <i>use</i> them on a real signal you have to estimate them. Ergodicity is what makes estimation from one recording legitimate: average the recording to get \(m_X\); average \(X(t)X(t + \tau)\) along the recording to get \(R_X(\tau)\). Every spectrum analyzer and every "measure the noise" step in engineering quietly assumes this.</p>
    <p><b>How the lecture is organized.</b> (1) Define the two kinds of average and what ergodic means. (2) Show the time average is right on average (unbiased). (3) Find how much it scatters (its variance), and call the process mean ergodic when that scatter goes to 0. (4) Give easy tests based on \(C_X\). The recurring message: <b>a process is ergodic when its memory (its covariance) fades out over time.</b></p>`, fig: { type: "vs", items: [["What theory gives us", R`\(m_X = E[X(t)]\): an average over <b>all possible</b> runs of the experiment at one time`], ["What we actually have", "one long recording of one run: one sample path"]] },
                html: R`<p>Everything we have defined so far (mean \(m_X(t)\), autocorrelation \(R_X\), covariance \(C_X\)) is an <b>expected value</b>: an average over the whole <b>ensemble</b>, meaning over every waveform the process could have produced, weighted by probability. To estimate one honestly you would need many independent copies of the experiment running side by side, and you would average across them at a fixed time.</p>
                  <p>In practice you almost never have that. You have one radio receiver, one stock price history, one microphone recording. What you <i>can</i> do is average that one recording over a long stretch of time.</p>
                  <p>This lecture asks: <b>when does the time average of one recording give the same answer as the ensemble average?</b> A process for which it does is called <b>ergodic</b>. Ergodicity is the assumption that lets engineers measure the statistics of a random signal from a single long observation.</p>` },
              { title: "Two kinds of average", visuals: [{ fig: { type: "plot", x: [0, 60], y: [-1.5, 1.5], xl: "length of recording T", yl: "time average so far", fns: erg.map(function (f) { return { f: runAvg(f, 60), from: 1 }; }), hlines: [[0, "true mean 0"]], caption: "Three different runs of an ergodic process. Each run's running time average wanders at first, then all settle on the true (ensemble) mean 0." },
      html: R`Ergodic in one picture: no matter which run you happen to record, a long enough time average lands on the ensemble mean.` }], words: R`<p>Picture several sample paths drawn on top of each other. An <b>ensemble average</b> cuts vertically: fix a time, look at the value of every path there, average them. A <b>time average</b> runs horizontally: follow one path from left to right and average its values.</p>
    <p>The SLLN is the simplest ergodic result: for an iid sequence, the running average of one sequence of draws converges (with probability 1) to the true mean. Ergodicity extends that idea to processes whose samples are <i>not</i> independent.</p>
    <p><b>Reading the symbols.</b> \(X(t, \xi)\) means "the value at time \(t\) of the waveform produced by outcome \(\xi\)": \(\xi\) picks <i>which run</i>, \(t\) picks <i>when</i>. \(\hat m_X(t)\) fixes \(t\) and averages over runs \(\xi_1, \dots, \xi_N\). \(\langle X(t)\rangle_T\) fixes the run \(\xi\) and averages over \(t\) from \(-T\) to \(T\) (the window has length \(2T\), hence the \(\frac{1}{2T}\)). Angle brackets \(\langle\ \rangle\) always mean "time average" in this lecture.</p>
    <p>Note the time average is itself a <b>random variable</b>: a different run gives a different waveform and so a different average. That is why we can ask about its mean and variance next.</p>
    <p><b>Example.</b> Temperature readings in a room with a thermostat: one sensor logged for a week (time average) or 100 identical rooms read at noon (ensemble average). If the rooms are all alike and the thermostat keeps things fluctuating around a fixed setpoint, both give the setpoint: ergodic. If each room has its own setpoint chosen at random, one room's week only tells you that room's setpoint: not ergodic (exactly the \(X(t) = A\) example on the next page).</p>`, fig: { type: "plot", x: [0, 10], y: [-2.2, 2.2], xl: "t", fns: [{ f: function (t) { return Math.sin(1.1 * t) + 0.4 * Math.sin(3 * t); }, label: "ξ₁" }, { f: function (t) { return Math.cos(0.8 * t + 1) - 0.5 * Math.sin(2.3 * t); }, label: "ξ₂" }, { f: function (t) { return 0.9 * Math.sin(1.7 * t + 2); }, label: "ξ₃" }], vlines: [[3, "tᵢ: ensemble average across"]] },
                html: h.def("Ensemble average", R`Taken over different realizations of the process at a fixed time, e.g. \(\hat m_X(t) = \frac1N\sum_{i=1}^N X(t, \xi_i)\).`) +
                  h.def("Time average", R`Taken over one realization over a time interval, e.g. \(\langle X(t)\rangle_T = \dfrac{1}{2T}\displaystyle\int_{-T}^{T}X(t, \xi)\,dt\).`) +
                  h.def("Ergodic process", R`A process whose time average converges to the ensemble average.`) +
                  R`<p>E.g. the strong law of large numbers: \(P\big[\lim_{n\to\infty}\frac1n\sum_{i=1}^n X_i = E(X)\big] = 1\) if the \(X_i\) are iid. The left side is a time average, \(E(X)\) the true (ensemble) average: an iid sequence is ergodic in the mean.</p>` },
              { title: "A WSS process that is not ergodic", visuals: [{ fig: { type: "plot", x: [0, 60], y: [-1.5, 1.5], xl: "length of recording T", yl: "time average so far", fns: [{ f: function () { return 1.2; } }, { f: function () { return -0.5; } }, { f: function () { return 0.3; } }], hlines: [[0, "true mean 0"]], caption: "X(t) = A: each run's time average is stuck at its own A forever. Recording longer never helps." },
      html: R`Compare with the previous picture: here the lines never move toward 0.` }], words: R`<p>Here each run picks a random level \(A\) once and then stays at it forever. Following one run tells you only that run's level; it never shows you the other values \(A\) could have taken, so the time average is \(A\), not \(E(A) = 0\).</p>
    <p>The lesson: <b>stationarity is needed but not enough</b>. Time averaging only makes sense if the mean doesn't change with time (otherwise "the" mean you are trying to estimate doesn't exist). On top of that, the process must keep "exploring": values far apart in time must eventually become unrelated, so that a long recording contains many effectively fresh samples. \(X(t) = A\) is perfectly correlated with itself forever (\(C_X(\tau) = 1\)), so it never explores.</p>
    <p><b>In terms of \(C_X\):</b> here \(C_X(\tau) = \mathrm{Var}(A) = 1\) for every lag \(\tau\). The covariance never decays, which is the signature of a non-ergodic process. Compare the telegraph signal, whose \(C_X(\tau) = e^{-2\alpha|\tau|}\) dies out, and which is ergodic (Tier 2).</p>`, fig: { type: "plot", x: [0, 10], y: [-2, 2], xl: "t", fns: [{ f: function () { return 1.2; }, label: "A = 1.2" }, { f: function () { return -0.5; }, label: "A = −0.5" }, { f: function () { return 0.3; }, label: "A = 0.3" }] },
                html: R`<p><b>Example 6.42.</b> \(A\) a RV with \(E(A) = 0\), \(\mathrm{Var}(A) = 1\). Let \(X(t) = A\ \forall t\). Then \(m_X(t) = E(A) = 0\ \forall t\), but \[\langle X(t)\rangle_T = \frac{1}{2T}\int_{-T}^{T}X(t, \xi)\,dt = A \ne m_X(t).\] Any one realization cannot give us the ensemble mean at any time.</p>` +
                  h.key(R`Time averages make sense only for processes with a time-invariant mean \(m_X(t) = m\). But not all WSS processes are ergodic (e.g. the example above: it is WSS, with \(C_X(\tau) = 1\) for all \(\tau\)).`) }
            ],
            remember: [R`Ensemble average: across realizations at fixed \(t\). Time average: along one realization. ✍️`, R`\(\langle X(t)\rangle_T = \frac{1}{2T}\int_{-T}^TX(t)dt\). ✍️`, R`Ergodic: time average → ensemble average. ✍️`, R`\(X(t) = A\): WSS but not ergodic.`],
            check: [
              Q(R`\(\langle X(t)\rangle_T\) is…`, "a time average over one realization", ["an ensemble average at time T", "the true mean", "an average over many realizations"], R`\(\frac{1}{2T}\int_{-T}^TX(t, \xi)dt\).`),
              TF(R`Every WSS process is ergodic.`, false, R`\(X(t) = A\) is WSS but its time average is \(A\), not 0.`),
              Q(R`\(X(t) = A\), \(E A = 0\). The time average of one realization is…`, R`\(A\)`, [R`\(0\)`, R`\(E(A^2)\)`, R`\(A/2T\)`], R`A constant averages to itself.`),
              TF(R`Time averages only make sense as estimates of the mean if \(m_X(t)\) is constant.`, true, R`A time-varying mean has no single value to converge to.`),
              Q(R`An ergodic process is one where…`, "the time average converges to the ensemble average", ["the ensemble average is 0", "all samples are independent", "the autocorrelation is periodic"], R`Definition.`),
              TF(R`Every WSS process is ergodic in the mean.`, false, R`\(X(t) = A\) is WSS but its time average is \(A\), not \(E(A)\). Its memory never fades.`)
            ] },

          { id: "meanergodic", title: "Mean ergodicity", goal: "The time average is unbiased; ergodic iff its variance → 0.",
            pages: [
              { title: "Unbiased", words: R`<p>Unbiased means the time average is right <b>on average</b>: if you could repeat the whole recording many times, the time averages would center on the true mean \(m\). It does not yet say that <i>your one</i> time average is close to \(m\). That is the job of the variance.</p>
    <p><b>Why the calculation works.</b> Expectation and the time integral can be swapped (both are just sums), and WSS says \(E X(t) = m\) at every time, so you are averaging the constant \(m\) over the window, which gives \(m\). This is the first place stationarity is used: without a constant mean there would be no single \(m\) to estimate.</p>`, fig: { type: "html", html: R`<div class="formula">\[E\big(\langle X(t)\rangle_T\big) = \frac{1}{2T}\int_{-T}^{T}E(X(t))\,dt = m\]</div>` },
                html: R`<p>For a WSS process: \(E(\langle X(t)\rangle_T) = E\big[\frac{1}{2T}\int_{-T}^TX(t)dt\big] = \frac{1}{2T}\int_{-T}^TE(X(t))dt = m\) (because WSS: \(E X(t) = m\)). So \(\langle X(t)\rangle_T\) is an <b>unbiased estimator</b> of \(m\).</p>` },
              { title: "Its variance", visuals: [{ fig: { type: "plot", x: [0.5, 20], y: [0, 1.1], xl: "T", yl: "Var(time average)", fns: [{ f: function (T) { return (1 - Math.exp(-4 * T)) / (2 * T); }, label: "telegraph (bound): → 0, ergodic", lx: 6 }, { f: function () { return 1; }, color: "#ff7d78", label: "X = A: stays 1, not ergodic", lx: 9 }], caption: "How much the time average scatters as the recording gets longer." },
      html: R`Mean ergodic = the blue kind of curve: the scatter of your estimate shrinks to 0, so one long recording pins down \(m\).` }], words: R`<p>An unbiased estimator is a good one when its spread around the target goes to zero. So the whole question of ergodicity becomes: does \(\mathrm{Var}(\langle X\rangle_T)\) shrink to 0 as the recording gets longer?</p>
    <p>The formula says this variance is a <b>weighted average of the covariance</b> \(C_X(u)\) over lags up to \(2T\). If samples far apart are nearly uncorrelated, \(C_X(u)\) is small for most lags, the average is small, and the time average settles on \(m\). If \(C_X(u)\) stays large at long lags (as for \(X(t) = A\)), the variance never shrinks: a longer recording doesn't give you new information.</p>
    <p><b>Mean ergodic</b> is then the precise statement "the time average converges to the true mean in mean square": the expected squared error goes to 0.</p>
    <p><b>How to read the variance formula.</b> \(\mathrm{Var}(\langle X\rangle_T) = \frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)\,du\). The \(C_X(u)\) part: how much samples \(u\) apart move together. The triangle weight \(1 - |u|/2T\): in a window of length \(2T\) there are many pairs of times close together and few far apart. The \(\frac{1}{2T}\) in front: the longer the window, the smaller the result, <i>if</i> the integral stays bounded.</p>
    <p><b>Quick sense check.</b> If \(C_X(u)\) is nonzero only for \(|u|\) less than some correlation time \(\tau_c\), the integral is roughly a constant times \(\tau_c\), so \(\mathrm{Var} \approx \text{const}\cdot\tau_c/T\). Interpretation: a recording of length \(2T\) contains about \(T/\tau_c\) "independent chunks", and averaging that many independent things shrinks the variance by that factor, just like the sample mean of iid data.</p>
    <p><b>"Mean square" convergence</b> just means the expected squared error \(E[(\langle X\rangle_T - m)^2]\) goes to 0. Because the estimator is unbiased, that expected squared error <i>is</i> its variance, which is why ergodicity reduces to "the variance goes to 0".</p>`, fig: { type: "html", html: R`<div class="formula">\[\mathrm{Var}\big(\langle X(t)\rangle_T\big) = \frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)C_X(u)\,du\]</div>` },
                html: R`\[\mathrm{Var}(\langle X\rangle_T) = E\Big[\Big(\frac{1}{2T}\int_{-T}^T(X(t_1) - m)dt_1\Big)\Big(\frac{1}{2T}\int_{-T}^T(X(t_2) - m)dt_2\Big)\Big] = \frac{1}{4T^2}\int_{-T}^T\!\!\int_{-T}^T C_X(t_1 - t_2)\,dt_1dt_2\] <p>(a function of \(T\), not of \(t\); the last step uses WSS). Changing variables to \(u = t_1 - t_2\) (Tier 3) gives the boxed formula.</p>` +
                  h.def("Mean ergodic", R`\(X(t)\) is mean ergodic if \(\langle X(t)\rangle_T \xrightarrow{MS} m\), i.e. \(E[(\langle X(t)\rangle_T - m)^2] \to 0\) as \(T \to \infty\). This happens iff \[\lim_{T\to\infty}\frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)C_X(u)\,du = 0.\]`) }
            ],
            remember: [R`WSS: \(E\langle X\rangle_T = m\): unbiased. ✍️`, R`\(\mathrm{Var}\langle X\rangle_T = \frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)du\). ✍️`, R`Mean ergodic: \(\langle X\rangle_T \to m\) in mean square ⇔ that variance → 0. ✍️`],
            check: [
              Q(R`Mean ergodic means \(\langle X(t)\rangle_T \to m\)…`, "in mean square", ["surely", "in distribution only", "for one particular T"], R`\(E[(\langle X\rangle_T - m)^2] \to 0\).`),
              TF(R`For a WSS process, \(\langle X(t)\rangle_T\) is an unbiased estimator of \(m\) for every \(T\).`, true, R`Swap expectation and integral.`),
              Q(R`\(X(t) = A\) (\(\mathrm{Var}A = 1\)), so \(C_X(u) = 1\). \(\mathrm{Var}\langle X\rangle_T = ?\)`, "1", ["0", "1/(2T)", "2T"], R`\(\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})du = 1\): never → 0, not ergodic.`),
              Q(R`\(\mathrm{Var}(\langle X(t)\rangle_T)\) depends on…`, R`\(T\), not on \(t\)`, [R`\(t\), not on \(T\)`, R`both \(t\) and \(T\)`, R`neither`], R`\(t\) is integrated out.`)
            ] },

          { id: "conditions", title: "Slutsky's theorem and sufficient conditions", goal: "Quick tests for mean ergodicity.",
            pages: [
              { title: "Simpler versions", visuals: [{ fig: { type: "plot", x: [0, 15], y: [-1.1, 1.3], xl: "τ", yl: "C_X(τ)", fns: [{ f: function (t) { return Math.exp(-0.6 * t); } }, { f: function (t) { return Math.cos(1.5 * t); }, dash: true }, { f: function () { return 0.6; }, color: "#ff7d78" }], caption: "Three covariance shapes. Blue: decays to 0 (ergodic). Dashed orange: cos ωτ, never dies out but averages to 0 (ergodic). Red: a constant part (not ergodic)." },
      html: R`Slutsky asks whether the <i>average</i> of \(C_X\) over \([0, T]\) goes to 0.` },
    { fig: { type: "plot", x: [1, 40], y: [-0.2, 1], xl: "T", yl: "(1/T)∫₀ᵀ C_X", fns: [{ f: function (T) { return cAvg(function (t) { return Math.exp(-0.6 * t); }, T); } }, { f: function (T) { return cAvg(function (t) { return Math.cos(1.5 * t); }, T); }, dash: true }, { f: function () { return 0.6; }, color: "#ff7d78" }], caption: "Their running averages: the first two → 0 (mean ergodic), the constant stays at 0.6 (not ergodic)." },
      html: R`The cosine never dies out, but its ups and downs cancel on average, so Slutsky still says ergodic.` }], words: R`<p>All these tests say the same thing in different strengths: <b>a WSS process is mean ergodic when its memory fades</b>.</p>
    <ul><li><b>Slutsky</b> (necessary and sufficient): the <i>average</i> of the covariance over lags \(0\) to \(T\) must go to 0. The covariance may wiggle, but on average it must die out.</li><li><b>(b)</b> If \(C_X(\tau) \to 0\) (samples far apart become uncorrelated), its average certainly goes to 0, so the process is mean ergodic. Equivalently \(R_X(\tau) \to m^2\).</li><li><b>(a)</b> If the total area under \(|C_X|\) is finite, the memory dies out fast enough too.</li></ul>
    <p>Conditions (a) and (b) are <b>sufficient, not necessary</b>: a process can fail them and still be mean ergodic, as long as Slutsky's condition holds.</p>
    <p><b>How you use them on the exam.</b> Given a \(C_X(\tau)\): (1) if it goes to 0 as \(\tau \to \infty\), say "mean ergodic by the sufficient condition"; (2) if it doesn't (e.g. a constant part, like \(X = A\), or \(C_X(\tau) = \cos\omega\tau + \) constant), check Slutsky: compute \(\frac1T\int_0^TC_X\) and see whether it tends to 0. A pure \(\cos\omega\tau\) averages to 0, so a random-phase sinusoid with fixed amplitude is mean ergodic even though its \(C_X\) never dies out; a constant part never averages away, so a random constant offset destroys ergodicity.</p>
    <p><b>Connection to Lecture 11</b>, property 6: if \(X = m + N\) with \(R_N \to 0\), then \(R_X \to m^2\), i.e. \(C_X \to 0\): such a process is mean ergodic. That is why "\(R_X(\tau) \to m^2\)" appears as condition (b).</p>`, fig: { type: "flow", steps: ["\\(C_X\\) even", "one-sided integral", "Slutsky: average of \\(C_X\\) → 0", "sufficient: \\(C_X\\) integrable, or \\(C_X(\\tau) \\to 0\\)"] },
                html: R`<p>(1) Since \(C_X(\tau) = C_X(-\tau)\) for WSS processes, \(\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)du = \frac1T\int_0^{2T}(1 - \frac{u}{2T})C_X(u)du\). So \(X(t)\) is mean ergodic iff \(\lim_{T\to\infty}\frac1T\int_0^{2T}(1 - \frac u{2T})C_X(u)du = 0\).</p>` +
                  h.fix(R`The slide writes the one-sided integral over \([0, T]\) with the weight \(1 - u/(2T)\). Folding the integral over \([-2T, 2T]\) gives \([0, 2T]\). (The limit condition is the same either way, by Slutsky.)`) +
                  h.thm("(2) Slutsky's theorem", R`A WSS process \(X(t)\) is mean ergodic iff \[\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)\,d\tau = 0.\]`) +
                  h.thm("(3) Sufficient conditions", R`(a) \(\int_0^\infty|C_X(\tau)|\,d\tau &lt; \infty\) ⇒ \(X(t)\) is mean ergodic. (b) If \(R_X(\tau) \to m^2\), i.e. \(\lim_{\tau\to\infty}C_X(\tau) = 0\) ⇒ \(X(t)\) is mean ergodic.`) +
                  h.fix(R`The slide writes (a) without the absolute value; the integral of \(|C_X|\) is what guarantees it.`) }
            ],
            remember: [R`Slutsky: WSS \(X\) mean ergodic ⇔ \(\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)d\tau = 0\). ✍️`, R`Sufficient: \(\int_0^\infty|C_X| &lt; \infty\), or \(C_X(\tau) \to 0\) (\(R_X \to m^2\)). ✍️`, R`Decorrelating over time ⇒ mean ergodic.`],
            check: [
              Q(R`Slutsky's theorem: a WSS process is mean ergodic iff…`, R`\(\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)d\tau = 0\)`, [R`\(C_X(0) = 0\)`, R`\(\lim_{T\to\infty}\int_0^TC_X(\tau)d\tau = 0\)`, R`\(R_X(\tau)\) is periodic`], R`The running average of the autocovariance must vanish.`),
              TF(R`If \(C_X(\tau) \to 0\) as \(\tau \to \infty\), the WSS process is mean ergodic.`, true, R`Sufficient condition (b).`),
              Q(R`\(C_X(\tau) = e^{-|\tau|}\). Mean ergodic?`, "Yes", ["No", "Only if Gaussian", "Can't tell"], R`Integrable and → 0.`),
              Q(R`\(C_X(\tau) = 4\) for all \(\tau\). Mean ergodic?`, "No", ["Yes", "Only if m = 0", "Only for large T"], R`\(\frac1T\int_0^T4\,d\tau = 4 \not\to 0\).`),
              Q(R`\(R_X(\tau) = 9 + 2e^{-|\tau|}\). Is \(X\) mean ergodic?`, "Yes: R_X → m² = 9", ["No: R_X doesn't go to 0", "No: C_X(0) ≠ 0", "Only if X is Gaussian"], R`\(C_X(\tau) = 2e^{-|\tau|} \to 0\).`),
              Q(R`In plain words, a WSS process is mean ergodic when…`, "samples far apart in time become (on average) uncorrelated", ["its mean is zero", "it is Gaussian", "its variance grows with time"], R`Fading memory means a long recording holds many effectively fresh samples.`)
            ] }
        ],
        cards: [
          [R`Ensemble average`, R`Average over different realizations at a fixed time: \(\hat m_X(t) = \frac1N\sum_i X(t, \xi_i)\).`],
          [R`Time average`, R`Average over one realization: \(\langle X(t)\rangle_T = \frac{1}{2T}\int_{-T}^TX(t, \xi)dt\).`],
          [R`Define an ergodic process`, R`One whose time average converges to the ensemble average.`],
          [R`Example of a WSS process that is not ergodic`, R`\(X(t) = A\), \(E A = 0\): time average is \(A \ne 0\).`],
          [R`Mean of the time average (WSS)`, R`\(E\langle X(t)\rangle_T = m\): unbiased.`],
          [R`Variance of the time average`, R`\(\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})C_X(u)du\)`],
          [R`Define mean ergodic`, R`\(\langle X(t)\rangle_T \to m\) in mean square as \(T \to \infty\) ⇔ the variance above → 0.`],
          [R`Slutsky's theorem`, R`WSS \(X(t)\) is mean ergodic iff \(\lim_{T\to\infty}\frac1T\int_0^TC_X(\tau)d\tau = 0\).`],
          [R`Sufficient conditions for mean ergodicity`, R`\(\int_0^\infty|C_X(\tau)|d\tau &lt; \infty\); or \(C_X(\tau) \to 0\) (\(R_X(\tau) \to m^2\)).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "ergex", title: "Worked: white noise and the telegraph signal", goal: "Compute Var⟨X⟩_T and decide.",
            pages: [
              { title: "Constant plus white noise", visuals: [{ fig: { type: "plot", x: [1, 40], y: [0, 1.05], xl: "T", yl: "Var = α/(2T)", fns: [{ f: function (T) { return 1 / (2 * T); } }], caption: "α = 1: the variance of the time average falls like 1/T." },
      html: R`Twice the recording, half the variance: just like averaging twice as many independent samples.` }], words: R`<p>White noise has no memory at all: samples at different times are uncorrelated. So averaging over a window of length \(2T\) is like averaging \(\propto T\) independent samples, and the variance falls like \(1/T\), exactly as for the sample mean of iid data. You can estimate the constant \(m\) buried in white noise as accurately as you like by averaging long enough.</p>
    <p><b>The symbols.</b> White noise \(Z(t)\) has \(R_Z(\tau) = \alpha\delta(\tau)\): correlation only at zero lag, and \(\alpha\) is its strength. The Dirac delta inside the integral just picks out the value of the rest at \(\tau = 0\), which is \(\alpha \cdot 1\). Adding the constant \(m\) shifts the mean but does not change \(C_X\), because covariance measures wiggles around the mean.</p>`, fig: { type: "flow", steps: ["\\(C_Z(\\tau) = \\alpha\\delta(\\tau)\\)", "only τ = 0 survives the integral", "\\(\\mathrm{Var} = \\alpha/(2T)\\)", "→ 0: mean ergodic"] },
                html: R`<p>Let \(X(t) = m + Z(t)\), \(Z(t)\) uncorrelated white noise with \(R_Z(\tau) = \alpha\delta(\tau)\) and mean 0. \(C_Z(\tau) = R_Z(\tau) = \alpha\delta(\tau)\), and \(C_X = C_Z\):</p>\[\mathrm{Var}(\langle X(t)\rangle_T) = \frac{1}{2T}\int_{-2T}^{2T}\alpha\delta(\tau)\Big(1 - \frac{|\tau|}{2T}\Big)d\tau = \frac{\alpha}{2T}.\]<p>\(\lim_{T\to\infty}\mathrm{Var}(\langle X\rangle_T) = 0\) ⇒ \(X(t)\) is mean ergodic.</p>` },
              { title: "Random telegraph signal", words: R`<p>The telegraph signal does have memory (nearby samples are usually equal), but that memory fades exponentially. A long recording therefore contains many nearly independent stretches, and the time average still converges to the mean 0. The faster it flips (larger \(\alpha\)), the faster the convergence.</p>
    <p><b>The trick used.</b> We don't need the exact variance, only to show it goes to 0. Replace the weight \(1 - u/2T\) by the bigger number 1: that gives an upper bound, which is easy to integrate. If an upper bound goes to 0, the variance (which is \(\ge 0\)) is squeezed to 0. Expect to use this bounding step on exam problems.</p>`, fig: { type: "plot", x: [0, 10], y: [0, 1.1], xl: "T", yl: "bound", fns: [{ f: function (T) { return (1 - Math.exp(-4 * T)) / (2 * T); }, from: 0.05, label: "(1 − e^{−4αT})/(2αT), α = 1" }] },
                html: R`<p>\(C_X(\tau) = e^{-2\alpha|\tau|}\):</p>\[\mathrm{Var}(\langle X\rangle_T) = \frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)e^{-2\alpha|u|}du = \frac{2}{2T}\int_0^{2T}\Big(1 - \frac{u}{2T}\Big)e^{-2\alpha u}du &lt; \frac1T\int_0^{2T}e^{-2\alpha u}du = \frac{1 - e^{-4\alpha T}}{2\alpha T},\]<p>which → 0 as \(T \to \infty\) ⇒ the RTSP is mean ergodic.</p>` }
            ],
            remember: [R`\(m\) + white noise: \(\mathrm{Var}\langle X\rangle_T = \alpha/(2T) \to 0\): mean ergodic.`, R`Telegraph: \(\mathrm{Var}\langle X\rangle_T &lt; (1 - e^{-4\alpha T})/(2\alpha T) \to 0\): mean ergodic.`, R`Bound trick: drop the factor \(1 - u/2T \le 1\).`],
            check: [
              Q(R`\(X = m + Z\), \(R_Z(\tau) = 3\delta(\tau)\). \(\mathrm{Var}\langle X\rangle_T = ?\)`, R`\(3/(2T)\)`, [R`\(3\)`, R`\(3/T^2\)`, R`\(0\)`], R`\(\alpha/(2T)\).`),
              TF(R`The random telegraph signal is mean ergodic.`, true, R`Its time-average variance → 0.`),
              Q(R`In the telegraph bound, why can we drop \((1 - u/2T)\)?`, R`it is between 0 and 1 on \([0, 2T]\)`, [R`it equals 1`, R`it integrates to 0`, R`\(e^{-2\alpha u}\) is negative`], R`Gives an upper bound.`)
            ] },

          { id: "discrete", title: "Discrete time and autocorrelation ergodicity", goal: "Same ideas with sums; ergodic theorems for other quantities.",
            pages: [
              { title: "Discrete-time process", words: R`<p>Nothing new happens in discrete time: integrals become sums and \(2T\) becomes \(2T + 1\) samples. The sample mean of a WSS sequence is unbiased, and it converges to the true mean exactly when the weighted average of the covariance goes to 0.</p>
    <p><b>Reading it.</b> \(2T + 1\) is the number of samples from \(-T\) to \(T\). \(C_X(k)\) is the covariance at a lag of \(k\) samples. For iid samples (\(C_X(k) = \sigma^2\) at \(k = 0\), else 0) the formula gives \(\sigma^2/(2T + 1)\): exactly the familiar variance of a sample mean.</p>`, fig: { type: "html", html: R`<div class="formula">\[\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^{T}X_n, \qquad \mathrm{Var}(\langle X_n\rangle_T) = \frac{1}{2T+1}\sum_{k=-2T}^{2T}\Big(1 - \frac{|k|}{2T+1}\Big)C_X(k)\]</div>` },
                html: R`<p>Time average \(\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^TX_n\); time-averaged autocorrelation \(\langle X_{n+k}X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^TX_{n+k}X_n\).</p><p>If \(X_n\) is WSS, \(\langle X_n\rangle_T\) is an unbiased estimator of \(m\): \(E(\langle X_n\rangle_T) = m\), with the variance above. ⇒ \(\langle X_n\rangle_T \xrightarrow{MS} m\) iff \(\lim_{T\to\infty}\frac{1}{2T+1}\sum_{k=-2T}^{2T}(1 - \frac{|k|}{2T+1})C_X(k) = 0\).</p>` },
              { title: "Ergodic in autocorrelation", words: R`<p>Ergodicity is always "ergodic <b>in</b> something". Mean ergodic means the time average estimates the mean. Autocorrelation ergodic means multiplying the recording by a shifted copy of itself and averaging over time estimates \(R_X(\tau)\). It is the same idea applied to the new process \(Y(t) = X(t)X(t + \tau)\): its own covariance must fade out. This is how \(R_X(\tau)\) (and hence the power spectrum) is measured in practice from one recording.</p>
    <p><b>Why fourth-order moments appear.</b> To check whether the estimate of \(R_X\) settles down, we need the variance of products like \(X(t)X(t + \tau)\), and the variance of a product of two things involves the average of four things multiplied together. That is why autocorrelation ergodicity is harder to verify than mean ergodicity; for Gaussian processes it reduces to a condition on \(C_X\) again (standard teaching).</p>`, fig: { type: "flow", steps: ["replace X(t) by X(t)X(t + τ)", "time average → \\(R_X(\\tau)\\)?", "same criterion with \\(K_X\\)"] },
                html: R`<p>\(X(t)\) can be replaced by other quantities in the criterion to get ergodic theorems for those quantities, e.g. the autocorrelation:</p>\[\langle X(t)X(t + \tau)\rangle_T \equiv \frac{1}{2T}\int_{-T}^TX(t)X(t + \tau)\,dt, \qquad E\big(\langle X(t)X(t + \tau)\rangle_T\big) = R_X(\tau)\ \ (\text{WSS}).\]` +
                  h.thm("Autocorrelation ergodicity", R`\(\langle X(t)X(t + \tau)\rangle_T \xrightarrow{MS} R_X(\tau)\) if \[\lim_{T\to\infty}\frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)K_X(u)\,du = 0,\] where \(K_X\) is the autocovariance of the product process: \(K_X(t_2 - t_1) = E\big[(X(t_1)X(t_1 + \tau) - R_X(\tau))(X(t_2)X(t_2 + \tau) - R_X(\tau))\big]\), which involves fourth-order moments.`) }
            ],
            remember: [R`Discrete: \(\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{-T}^TX_n\); \(\mathrm{Var} = \frac{1}{2T+1}\sum_{-2T}^{2T}(1 - \frac{|k|}{2T+1})C_X(k)\).`, R`Autocorrelation ergodic: same criterion with \(K_X\), the autocovariance of \(X(t)X(t + \tau)\) (4th-order moments).`],
            check: [
              Q(R`The discrete-time average over \(n = -T..T\) divides by…`, R`\(2T + 1\)`, [R`\(2T\)`, R`\(T\)`, R`\(2T - 1\)`], R`That many samples.`),
              TF(R`Checking ergodicity of the autocorrelation needs fourth-order moments of \(X\).`, true, R`\(K_X\) involves \(E[X X X X]\).`),
              Q(R`For WSS \(X\), \(E(\langle X(t)X(t + \tau)\rangle_T) = \)…`, R`\(R_X(\tau)\)`, [R`\(C_X(\tau)\)`, R`\(m^2\)`, R`\(R_X(0)\)`], R`Swap E and the integral.`)
            ] }
        ],
        cards: [
          [R`Var of time average: constant + white noise \(\alpha\delta(\tau)\)`, R`\(\alpha/(2T)\) → 0: mean ergodic.`],
          [R`Is the random telegraph signal mean ergodic?`, R`Yes: \(\mathrm{Var}\langle X\rangle_T &lt; (1 - e^{-4\alpha T})/(2\alpha T) \to 0\).`],
          [R`Discrete-time time average`, R`\(\langle X_n\rangle_T = \frac{1}{2T+1}\sum_{n=-T}^TX_n\)`],
          [R`Discrete-time variance of the time average`, R`\(\frac{1}{2T+1}\sum_{k=-2T}^{2T}(1 - \frac{|k|}{2T+1})C_X(k)\)`],
          [R`Time-averaged autocorrelation`, R`\(\langle X(t)X(t + \tau)\rangle_T = \frac{1}{2T}\int_{-T}^TX(t)X(t + \tau)dt\); mean \(R_X(\tau)\).`],
          [R`Condition for autocorrelation ergodicity`, R`\(\lim\frac{1}{2T}\int_{-2T}^{2T}(1 - \frac{|u|}{2T})K_X(u)du = 0\), \(K_X\) = autocovariance of \(X(t)X(t + \tau)\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "strip", title: "Deriving the variance formula", goal: "Turn the double integral over a square into one integral over u.",
            pages: [
              { title: "The strip", words: R`<p>The point of this calculation: the double integral over all pairs of times \((t_1, t_2)\) depends only on the gap \(u = t_1 - t_2\) (thanks to WSS), so we group the pairs by their gap. Small gaps occur often in a window of length \(2T\) (weight \(2T - |u|\)) and the largest gaps \(\pm 2T\) only once. That is where the triangular weight \(1 - |u|/2T\) comes from.</p>
    <p><b>Step by step.</b> The double integral adds \(C_X(t_1 - t_2)\) over every pair of times in the square \([-T, T]^2\). All pairs on a 45° line \(t_1 - t_2 = u\) contribute the same value \(C_X(u)\). The length of that line inside the square shrinks from its longest at \(u = 0\) (the diagonal) to zero at the corners \(u = \pm 2T\), which gives the factor \(2T - |u|\). So we trade a 2-D integral for a 1-D one weighted by how many pairs have each gap.</p>`, fig: { type: "html", html: STRIP, caption: "Area of integration for the variance integral: the square [−T, T]², sliced along lines t₁ − t₂ = u." },
                html: R`<p>Start from \(\mathrm{Var}(\langle X\rangle_T) = \frac{1}{4T^2}\int_{-T}^T\int_{-T}^TC_X(t_1 - t_2)\,dt_1dt_2\). The integrand is constant on each line \(t_1 - t_2 = u\), \(-2T \le u \le 2T\).</p>` +
                  h.why(R`The strip between \(t_1 - t_2 = u\) and \(u + du\) inside the square has area \((2T - |u|)\,du\). So \[\mathrm{Var}(\langle X\rangle_T) = \frac{1}{4T^2}\int_{-2T}^{2T}(2T - |u|)C_X(u)\,du = \frac{1}{2T}\int_{-2T}^{2T}\Big(1 - \frac{|u|}{2T}\Big)C_X(u)\,du.\] Then \(E[(\langle X\rangle_T - m)^2] \to 0\) as \(T \to \infty\) exactly when this → 0.`) }
            ],
            remember: [R`Integrand depends only on \(u = t_1 - t_2\); strip area \((2T - |u|)du\).`, R`\(\frac{1}{4T^2}(2T - |u|) = \frac{1}{2T}(1 - \frac{|u|}{2T})\).`],
            check: [
              Q(R`The area of the strip \(u \le t_1 - t_2 \le u + du\) inside \([-T, T]^2\) is…`, R`\((2T - |u|)\,du\)`, [R`\(2T\,du\)`, R`\(|u|\,du\)`, R`\((T - |u|)\,du\)`], R`The diagonal strips shrink linearly away from \(u = 0\).`),
              TF(R`\(u = t_1 - t_2\) ranges over \([-2T, 2T]\) when \(t_1, t_2 \in [-T, T]\).`, true, R`Extremes at opposite corners.`),
              TF(R`The change of variables works because WSS makes \(C_X(t_1, t_2)\) depend only on \(t_1 - t_2\).`, true, R`Constant along each strip.`)
            ] }
        ],
        cards: [
          [R`Key step in deriving \(\mathrm{Var}\langle X\rangle_T\)`, R`\(C_X\) depends only on \(u = t_1 - t_2\); the strip at \(u\) in \([-T, T]^2\) has area \((2T - |u|)du\).`]
        ]
      }
    }
  });
})();
