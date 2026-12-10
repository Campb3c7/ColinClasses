/* PRP Lecture 11: Random processes II (Lecture11_RanProcII.pptx).
   T1: Gaussian RPs; iid and sum processes (independent, stationary increments, C_s = min(n,k)σ²); the Poisson
       process (from Bernoulli trials, mean λt, C_N = λ min(t1,t2)); inter-arrival times, n-th arrival, random
       arrivals; properties of a WSS autocorrelation.
   T2: 1-D random walk; Wiener process (limit of a random walk, Var αt, Gaussian, C = α min); generalized walk;
       random telegraph signal; shot noise.
   T3: cyclostationary and wide-sense cyclostationary processes, random shift → stationary; worked Poisson joint PMF
       and autocovariance.
   Slide fixes: shot noise condition is ∫₀^∞ h(u)du = k < ∞ (slide shows "< α"); |R_X(τ)| ≤ R_X(0) comes from the
   Cauchy–Schwarz inequality, not the Markov inequality printed beside it.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  var EV = [0.8, 1.1, 2.3, 3.1, 3.6, 5.0, 6.2, 6.5, 8.1];
  function count(t) { var c = 0; for (var i = 0; i < EV.length; i++) if (EV[i] <= t) c++; return c; }
  var WALK = [1, 1, -1, 1, 1, -1, 1, -1, -1, -1, 1, -1, -1, 1, 1, 1, -1, 1, 1, 1];
  function walk(t) { var s = 0, n = Math.floor(t); for (var i = 0; i < n && i < WALK.length; i++) s += WALK[i]; return s; }
  var FLIPS = [0.7, 1.6, 2.0, 3.4, 4.9, 5.3, 7.2, 8.4];
  function tele(t) { var s = 1; for (var i = 0; i < FLIPS.length; i++) if (FLIPS[i] <= t) s = -s; return s; }

  Course.lecture("prp", {
    id: "l11", n: 11, title: "Random processes II",
    blurb: "Gaussian, iid and sum processes, the Poisson process and its inter-arrival times, random walks and the Wiener process, the random telegraph signal, shot noise, properties of WSS autocorrelations, and cyclostationarity.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "gaussrp", title: "Gaussian random processes", goal: "Defined by jointly Gaussian samples; mean and covariance say everything.",
            pages: [
              { title: "Recap: what a stationary process is", fig: { type: "vs", items: [["Stationary (strict)", "every joint distribution is unchanged if you shift all the times by the same amount"], ["Wide-sense stationary (WSS)", R`only two things are checked: the mean is constant and \(R_X(t_1, t_2)\) depends only on the gap \(t_2 - t_1\)`]] },
                html: R`<p>A <b>random process</b> \(X(t)\) is a whole family of random variables, one for every time \(t\). Each time you "run the experiment" you get an entire waveform, called a <b>sample path</b> or realization. A different run gives a different waveform. When we talk about the process we are talking about the <i>rules</i> that generate these waveforms, not any one waveform.</p>
                  <p>A process is <b>stationary</b> when those rules do not depend on when you look. Formally: for any number of samples \(k\), any times \(t_1, \dots, t_k\) and any shift \(\tau\), the joint distribution of \(X(t_1), \dots, X(t_k)\) is the same as that of \(X(t_1 + \tau), \dots, X(t_k + \tau)\). The waveform itself still wiggles randomly; what stays fixed is the "machine" that produces it. The noise in a resistor kept at a constant temperature is stationary. The temperature in Cincinnati over a year is not: July and January follow different rules.</p>
                  <p>Checking every joint distribution is usually impossible, so we often settle for <b>wide-sense stationarity</b>: the mean \(m_X(t) = m\) is a constant, and the autocorrelation \(R_X(t_1, t_2) = E[X(t_1)X(t_2)]\) depends only on the gap \(\tau = t_2 - t_1\). Strict stationarity implies WSS (when the second moments exist), but WSS does not imply strict stationarity in general.</p>`,
                words: R`<p>Stationary means "statistically the same at every moment". How likely each value is, and how strongly two samples are tied together, depend only on how far apart the samples are, never on the clock time. That is what makes a process easy to work with: one function of the lag, \(R_X(\tau)\), describes all the second-order behavior, and (Lecture 12) averaging one long recording over time can stand in for averaging over many recordings.</p>` },
              { title: "Definition", words: R`<p>A Gaussian process is one where <i>any</i> finite set of samples has a joint Gaussian (bell-shaped) distribution. That sounds like a lot to specify, but the big result is that two functions are enough: the mean \(m_X(t)\) and the covariance \(C_X(t_1, t_2)\). Know those and you know every probability about the process.</p>
    <p>Why Gaussian processes are everywhere: noise is usually the sum of many small independent effects, and the CLT makes such sums Gaussian. Why they are convenient: passing a Gaussian process through any linear system (a filter, an integrator, a differentiator) gives another Gaussian process, so the output is still described by just a mean and a covariance.</p>
    <p>Property 3 is special. For most processes WSS is weaker than strict stationarity. For a Gaussian process they are the same thing, because the mean and covariance are the whole description: if those don't change with a time shift, nothing does.</p>`, fig: { type: "html", html: R`<div class="formula">\[f_{X_1..X_k}(x_1..x_k) = \frac{e^{-\frac12(\mathbf x - \mathbf M)^TK^{-1}(\mathbf x - \mathbf M)}}{(2\pi)^{k/2}|K|^{1/2}}, \quad \mathbf M = \begin{bmatrix} m_X(t_1) \\ \vdots \\ m_X(t_k)\end{bmatrix}, \ K_{ij} = C_X(t_i, t_j)\]</div>` },
                html: h.def("Gaussian random process", R`\(X(t)\) is Gaussian if \(X_1 = X(t_1), \dots, X_k = X(t_k)\) are jointly Gaussian for all \(k\) and \(t_i\), with mean vector \(\mathbf M = [m_X(t_1) \cdots m_X(t_k)]^T\) and covariance matrix \(K_{ij} = C_X(t_i, t_j)\).`) +
                  h.thm("Properties", R`<ol><li>The PDFs of Gaussian processes are completely specified by their <b>mean and covariance function</b>.</li><li><b>Linear operations</b> (e.g. summation, integration, differentiation) on a Gaussian process lead to a Gaussian process.</li><li>If a Gaussian process is <b>WSS</b>, it is also <b>stationary</b>.</li></ol>`) +
                  h.why(R`(3) The PDFs of all orders depend only on \(m_X\) and \(C_X\). For a WSS process \(m_X\) is constant and \(C_X(t_1, t_2) = C_X(|t_2 - t_1|)\), so shifting all times by \(\tau\) changes nothing: PDFs of all orders are time-shift invariant ⇒ stationary.`) }
            ],
            remember: [R`Gaussian RP: \(X(t_1), \dots, X(t_k)\) jointly Gaussian \(\forall k, t_i\). ✍️`, R`Completely specified by \(m_X(t)\) and \(C_X(t_1, t_2)\).`, R`Linear operations keep it Gaussian.`, R`Gaussian + WSS ⇒ stationary. ✍️`],
            check: [
              TF(R`A WSS Gaussian process is stationary.`, true, R`Mean and covariance determine every PDF.`),
              TF(R`The integral of a Gaussian process is a Gaussian process.`, true, R`Linear operation.`),
              Q(R`What fully specifies a Gaussian random process?`, R`its mean function and covariance function`, [R`its mean function only`, R`its first-order PDF`, R`its variance at each time`], R`All joint PDFs come from \(m_X\) and \(C_X\).`),
              Q(R`In the joint PDF of \(X(t_1), \dots, X(t_k)\), \(K_{ij} = \)…`, R`\(C_X(t_i, t_j)\)`, [R`\(R_X(t_i, t_j)\)`, R`\(m_X(t_i)m_X(t_j)\)`, R`\(\delta_{ij}\)`], R`Covariance matrix of the samples.`),
              TF(R`For a general (non-Gaussian) process, WSS implies stationary.`, false, R`Only for Gaussian processes.`),
              TF(R`A stationary process has sample paths that stay constant over time.`, false, R`The waveform still fluctuates; what doesn't change with time are its probabilities (the rules generating it).`)
            ] },

          { id: "iidsum", title: "iid processes and sum processes", goal: "C = σ²δ for iid; C_s(n,k) = min(n,k)σ² for the sum.",
            pages: [
              { title: "iid random process", words: R`<p>An iid process has no memory at all: each sample is a fresh draw from the same distribution, so knowing the past tells you nothing about the next value. That is why the covariance is zero for any two different times and equals \(\sigma^2\) only when you compare a sample with itself. This is the discrete-time version of "white noise".</p>`, fig: { type: "grid", colLabels: ["", "n₁ = n₂", "n₁ ≠ n₂"], rows: [["\\(C_X(n_1, n_2)\\)", "\\(\\sigma^2\\)", "0"], ["\\(R_X(n_1, n_2)\\)", "\\(\\sigma^2 + m^2\\)", "\\(m^2\\)"]] },
                html: R`<p>\(X_n\) iid with CDF \(F_X(x)\), mean \(m\), variance \(\sigma^2\): \(f_{X_1..X_k}(x_1..x_k) = \prod_{i=1}^k f_X(x_i)\), \(m_X(n) = m\ \forall n\), and</p>\[C_X(n_1, n_2) = E[(X_{n_1} - m)(X_{n_2} - m)] = \begin{cases}E(X_{n_1} - m)E(X_{n_2} - m) = 0 & n_1 \ne n_2 \\ E[(X_{n_1} - m)^2] = \sigma^2 & n_1 = n_2\end{cases}\]\[\therefore\ C_X(n_1, n_2) = \sigma^2\delta_{n_1,n_2}, \qquad R_X(n_1, n_2) = \sigma^2\delta_{n_1,n_2} + m^2.\]` },
              { title: "Sum process", words: R`<p>A sum process is a running total: each step you add a new independent random amount. The totals themselves are strongly linked (\(S_{11}\) is just \(S_{10}\) plus one more step), so they are not independent.</p>
    <p>The key idea is the <b>increment</b>, the amount added over a window of time. Two windows that don't overlap are built from different \(X_k\)'s, so they are independent: <b>independent increments</b>. And how much gets added over a window depends only on how many steps it covers, not on when it starts: <b>stationary increments</b>.</p>
    <p>The process itself is <b>not</b> stationary: its variance \(n\sigma^2\) keeps growing, so the total wanders further and further from its mean as time goes on.</p>`, fig: { type: "plot", x: [0, 20], y: [-2, 6], xl: "n", yl: "Sₙ", fns: [{ f: walk, label: "Sₙ = Sₙ₋₁ + Xₙ" }] },
                html: h.def("Sum process", R`\(S_n = S_{n-1} + X_n\), \(S_0 = 0\), with \(X_n\) iid. E.g. \(X_k\) independent 0/1 Bernoulli: \(S_n\) = number of 1's by trial \(n\), \(P(S_n = k) = \binom nk p^k(1-p)^{n-k}\), mean \(np\), variance \(np(1-p)\).`) +
                  R`<p>The \(S_n\) are <b>not iid</b>, but the <b>increments are independent</b>: \((S_{n_1} - S_{n_0})\) and \((S_{n_3} - S_{n_2})\) are independent if \(n_0 &lt; n_1 \le n_2 &lt; n_3\) (they are sums of different \(X_k\)'s). Also they have the same distribution if \(n_1 - n_0 = n_3 - n_2\): the distribution of an interval depends only on its length, not on time → <b>stationary increments</b>.</p>` +
                  R`<p>\(m_S(n) = nE(X) = nm\), \(\mathrm{Var}(S_n) = n\mathrm{Var}(X) = n\sigma^2\).</p>` },
              { title: "Autocovariance of the sum process", words: R`<p>Why \(\min(n, k)\)? Take \(n &lt; k\). The later total \(S_k\) contains all of \(S_n\) plus \(k - n\) extra independent steps. Those extra steps are unrelated to \(S_n\), so the only thing the two totals share is the first \(n\) steps, whose variance is \(n\sigma^2\). In words: <b>the covariance of two totals is the variance of the part they have in common.</b></p>
    <p>The covariance depends on \(n\) and \(k\) themselves, not just on \(k - n\), which is another way to see the sum process is not WSS. The same "shared part" reasoning gives the Poisson and Wiener results later.</p>`, fig: { type: "html", html: R`<div class="formula">\[C_S(n, k) = \min(n, k)\,\sigma^2\]</div>` },
                html: h.why(R`\[C_S(n, k) = E[(S_n - nm)(S_k - km)] = E\Big[\sum_{i=1}^n(X_i - m)\sum_{j=1}^k(X_j - m)\Big] = \sum_{i=1}^n\sum_{j=1}^k C_X(i, j).\] \(C_X(i, j) = 0\) for \(i \ne j\), so only the common indices \(i = j \le \min(n, k)\) survive: \(\sum_{i=1}^{\min(n,k)}C_X(i, i) = \min(n, k)\sigma^2\).`) +
                  R`<p><b>Joint PMF from increments</b>: \[P(S_{n_1} = k_1, \dots, S_{n_j} = k_j) = P(S_{n_1} = k_1)P(S_{n_2} - S_{n_1} = k_2 - k_1)\cdots P(S_{n_j} - S_{n_{j-1}} = k_j - k_{j-1})\] (non-overlapping increments are independent), and by stationarity \(P(S_{n_2} - S_{n_1} = \cdot) = P(S_{n_2 - n_1} = \cdot)\). Continuous \(X_k\): \(f_{S_{n_1}..S_{n_j}}(y_1..y_j) = f_{S_{n_1}}(y_1)\prod_{k=2}^j f_{S_{n_k - n_{k-1}}}(y_k - y_{k-1})\).</p>` }
            ],
            remember: [R`iid process: \(C_X(n_1, n_2) = \sigma^2\delta_{n_1n_2}\), \(R_X = \sigma^2\delta_{n_1n_2} + m^2\). ✍️`, R`Sum process \(S_n = S_{n-1} + X_n\): independent, stationary increments. ✍️`, R`\(E S_n = nm\), \(\mathrm{Var}\,S_n = n\sigma^2\), \(C_S(n, k) = \min(n, k)\sigma^2\). ✍️`, R`Joint PMF = product of increment PMFs.`],
            check: [
              Q(R`iid process with mean 2, variance 3. \(R_X(5, 5) = ?\)`, "7", ["3", "4", "5"], R`\(\sigma^2 + m^2 = 3 + 4\).`),
              Q(R`Same process. \(R_X(5, 8) = ?\)`, "4", ["7", "0", "3"], R`\(m^2\) for \(n_1 \ne n_2\).`),
              Q(R`Sum process with \(\sigma^2 = 2\). \(C_S(3, 7) = ?\)`, "6", ["14", "20", "2"], R`\(\min(3, 7) \cdot 2\).`),
              TF(R`The values \(S_1, S_2, \dots\) of a sum process are iid.`, false, R`They are dependent; the increments are independent.`),
              TF(R`\(S_{10} - S_7\) and \(S_{23} - S_{20}\) have the same distribution in a sum process.`, true, R`Stationary increments: both are sums of 3 iid \(X\)'s.`),
              Q(R`Why is \(C_S(n, k) = \min(n, k)\sigma^2\)?`, R`only the \(X_i\) common to both sums are correlated`, [R`because \(S_n\) is Gaussian`, R`because \(S_n\) is WSS`, R`because \(C_X(i, j) = \sigma^2\) for all \(i, j\)`], R`\(C_X(i, j) = 0\) unless \(i = j\).`)
            ] },

          { id: "poisson", title: "The Poisson process", goal: "Derive it from Bernoulli trials; mean λt, C_N = λ min(t₁, t₂).",
            pages: [
              { title: "What the Poisson process models", fig: { type: "plot", x: [0, 9], y: [0, 10], xl: "t", yl: "N(t)", fns: [{ f: count, label: "N(t)" }] },
                html: R`<p>Many things happen "out of the blue": phone calls reaching a switchboard, customers walking into a store, clicks of a Geiger counter, photons hitting a detector, packets arriving at a router. The Poisson process is the standard model for such events. It rests on three plain assumptions:</p>
                  <ol><li>events happen at a constant average <b>rate</b> \(\lambda\) (events per second);</li><li>two events never happen at exactly the same instant;</li><li>what happens in one stretch of time tells you nothing about what happens in a different, non-overlapping stretch.</li></ol>
                  <p>\(N(t)\) counts the events in \([0, t]\). Every sample path is a staircase that starts at 0 and climbs by exactly 1 at each event.</p>`,
                words: R`<p>The Poisson process is the mathematical meaning of "completely random events at a steady rate". Everything in this chunk follows from the three assumptions above.</p>` },
              { title: "A counting process", fig: { type: "plot", x: [0, 9], y: [0, 10], xl: "t", yl: "N(t)", fns: [{ f: count, label: "N(t)" }], vlines: EV.slice(0, 6).map(function (e, i) { return [e, "E" + (i + 1)]; }) },
                html: R`<p>Events occur at random times at rate \(\lambda\) per second. \(N(t)\) = number of events in \([0, t]\): a <b>counting process</b>.</p><p>Divide \([0, t]\) into \(n\) intervals of size \(\delta\) such that (1) \(P(&gt; 1 \text{ event in an interval}) \approx 0\), (2) whether interval \(k\) has 0 or 1 events is independent of the other intervals. Then (1) ⇒ each interval is a Bernoulli trial; (2) ⇒ the trials are independent. So \(N(t) = q\) ↔ \(q\) successes in \(n\) trials. With \(p = P(\text{event in an interval})\), \(\langle N(t)\rangle = np = \lambda t\).</p>` },
              { title: "Binomial → Poisson", words: R`<p>The result: the number of events in <b>any</b> window of length \(t\) is a Poisson random variable with mean \(\lambda t\). Twice as long a window means twice as many events on average, and the variance equals the mean, so the count gets relatively more predictable for long windows (spread \(\sqrt{\lambda t}\) against mean \(\lambda t\)).</p>
    <p><b>Independent increments</b>: counts in non-overlapping windows are independent (a busy morning says nothing about the afternoon). <b>Stationary increments</b>: the count in a window depends only on its length, not on where it sits in time. \(N(t)\) itself is <b>not</b> stationary: its mean \(\lambda t\) keeps growing.</p>
    <p>The covariance \(\lambda\min(t_1, t_2)\) has the same meaning as for the sum process: \(N(t_1)\) and \(N(t_2)\) share the events of the first \(\min(t_1, t_2)\) seconds, and the variance of that shared count is \(\lambda\min(t_1, t_2)\). The Poisson process is a continuous-time sum process.</p>`, fig: { type: "flow", steps: ["\\(\\binom nk p^k(1-p)^{n-k}\\)", "\\(n \\to \\infty\\), \\(p \\to 0\\), \\(np = \\lambda t\\)", "\\(\\frac{(\\lambda t)^k}{k!}e^{-\\lambda t}\\)"] },
                html: R`<p>Let \(n \to \infty\) (so \(\delta \to 0\)) and \(p \to 0\) with \(np = \lambda t\) fixed:</p>` +
                  h.def("Poisson process", R`\[P(N(t) = k) = \frac{(\lambda t)^k}{k!}e^{-\lambda t}, \qquad k = 0, 1, \dots\] i.e. \(N(t)\) ~ Poisson with mean \(\lambda t\). It has <b>independent and stationary increments</b> (from the underlying independent, stationary Bernoulli process).`) +
                  h.thm("Autocovariance", R`\(C_N(t_1, t_2) = \lambda\min(t_1, t_2)\). (Mean \(\lambda t\), variance \(\lambda t\).)`) +
                  h.why(R`For \(t_1 &lt; t_2\) write \(N(t_2) - \lambda t_2 = [N(t_2) - N(t_1) - \lambda(t_2 - t_1)] + [N(t_1) - \lambda t_1]\). Then \(C_N = E[(N(t_1) - \lambda t_1)(\text{increment} - \text{its mean})] + E[(N(t_1) - \lambda t_1)^2]\). The first term factors by independent increments and is \(0 \cdot 0\); the second is \(\mathrm{Var}(N(t_1)) = \lambda t_1\).`) }
            ],
            remember: [R`\(N(t)\) = # events in \([0, t]\), rate \(\lambda\): \(P(N(t) = k) = \frac{(\lambda t)^k}{k!}e^{-\lambda t}\). ✍️`, R`Built from independent Bernoulli trials in tiny intervals; \(n \to \infty\), \(p \to 0\), \(np = \lambda t\).`, R`Independent, stationary increments. ✍️`, R`Mean = variance = \(\lambda t\); \(C_N(t_1, t_2) = \lambda\min(t_1, t_2)\). ✍️`],
            check: [
              Q(R`Poisson process, \(\lambda = 2\)/s. \(P(N(1) = 0) = ?\)`, R`\(e^{-2}\)`, [R`\(e^{-1}\)`, R`\(2e^{-2}\)`, R`\(1 - e^{-2}\)`], R`\((\lambda t)^0e^{-\lambda t}/0!\).`),
              Q(R`\(C_N(3, 5)\) for a Poisson process with rate \(\lambda\):`, R`\(3\lambda\)`, [R`\(5\lambda\)`, R`\(2\lambda\)`, R`\(15\lambda^2\)`], R`\(\lambda\min(t_1, t_2)\).`),
              TF(R`The Poisson process is WSS.`, false, R`Its mean \(\lambda t\) grows with time.`),
              TF(R`The Poisson process has independent and stationary increments.`, true, R`Inherited from the Bernoulli trials.`),
              Q(R`The two assumptions on each small interval are…`, R`at most one event, and intervals independent`, [R`exactly one event, and intervals equally likely`, R`Gaussian counts, and zero mean`, R`events at regular spacing`], R`They make each interval an independent Bernoulli trial.`),
              Q(R`\(\mathrm{Var}(N(t))\) for a Poisson process:`, R`\(\lambda t\)`, [R`\((\lambda t)^2\)`, R`\(\sqrt{\lambda t}\)`, R`\(\lambda\)`], R`Poisson: variance = mean.`),
              TF(R`The Poisson process \(N(t)\) is a stationary process.`, false, R`Its mean \(\lambda t\) grows with time. Its increments are stationary; the process is not.`)
            ] },

          { id: "arrivals", title: "Inter-arrival times and random arrivals", goal: "Exponential gaps, Erlang n-th arrival, uniform arrival times.",
            pages: [
              { title: "Time between arrivals", words: R`<p>The waiting time from one event to the next is <b>exponential</b> with mean \(1/\lambda\): at 3 calls per minute you wait 20 seconds on average. The exponential is <b>memoryless</b>: if you have already waited 30 seconds with no call, the remaining wait has exactly the same distribution as when you started. The process does not "owe" you an event.</p>
    <p>The gaps are independent and identically distributed, so the process "restarts" after every event. The time of the \(n\)-th event is just the sum of \(n\) gaps (Erlang), with mean \(n/\lambda\).</p>`, fig: { type: "plot", x: [0, 4], y: [0, 2.1], xl: "t", fns: [{ f: function (t) { return 2 * Math.exp(-2 * t); }, label: "λe^{−λt}" }] },
                html: R`<p>\(T\) = time between arrivals. \[P(T &gt; t) = P(\text{no events in } t \text{ sec}) = P(\text{no success in } n \text{ trials}) = (1 - p)^n = \Big(1 - \frac{\lambda t}{n}\Big)^n \to e^{-\lambda t}\] as \(n \to \infty\), which is exponential.</p>` +
                  h.thm("Inter-arrival times", R`The inter-arrival times in a Poisson process are <b>iid exponential</b> with parameter \(\lambda\): mean \(1/\lambda\), variance \(1/\lambda^2\).`) +
                  h.thm("Time of the n-th arrival", R`\(S_n = \sum_{i=1}^n T_i\) is Erlang: \[f_{S_n}(y) = \frac{(\lambda y)^{n-1}}{(n-1)!}\lambda e^{-\lambda y}, \quad y \ge 0.\]`) },
              { title: "Random arrivals", words: R`<p>Suppose someone tells you exactly 5 events happened in the first hour, but not when. Then the 5 times are spread like 5 darts thrown independently and uniformly at the interval: no instant is favored, and events don't bunch up or spread out on purpose. This is the precise sense in which Poisson arrivals are "completely random", and it is why the process is called the model of random arrivals.</p>`, fig: { type: "plot", x: [0, 5], y: [0, 0.4], xl: "x", fns: [{ f: function () { return 0.2; }, from: 0, to: 5, label: "1/t on [0, t]" }] },
                html: h.thm("Random arrivals", R`If there are \(k\) arrivals in \([0, t]\), the arrival times are distributed uniformly and independently in \([0, t]\).`) +
                  h.why(R`One arrival, at time \(X\). For \(0 &lt; x &lt; t\): \[P(X \le x) = P[N(x) = 1 \mid N(t) = 1] = \frac{P[N(x) = 1, N(t) - N(x) = 0]}{P[N(t) = 1]} = \frac{P[N(x) = 1]P[N(t) - N(x) = 0]}{P[N(t) = 1]}\] (independent increments) \(= \dfrac{\lambda xe^{-\lambda x}e^{-\lambda(t - x)}}{\lambda te^{-\lambda t}} = \dfrac xt\). So all times in \([0, t]\) are equally likely for the arrival in this interval.`) }
            ],
            remember: [R`Inter-arrival \(T\): \(P(T &gt; t) = e^{-\lambda t}\); iid exponential, mean \(1/\lambda\), var \(1/\lambda^2\). ✍️`, R`n-th arrival time: Erlang \(\frac{(\lambda y)^{n-1}}{(n-1)!}\lambda e^{-\lambda y}\). ✍️`, R`Given \(k\) arrivals in \([0, t]\), they are iid uniform on \([0, t]\). ✍️`],
            check: [
              Q(R`Poisson rate \(\lambda = 4\)/min. Mean time between arrivals?`, "1/4 min", ["4 min", "1/16 min", "2 min"], R`\(1/\lambda\).`),
              Q(R`Poisson process. \(P(T &gt; t) = \)…`, R`\(e^{-\lambda t}\)`, [R`\(1 - e^{-\lambda t}\)`, R`\(\lambda e^{-\lambda t}\)`, R`\((\lambda t)e^{-\lambda t}\)`], R`No events in \(t\) seconds.`),
              Q(R`The time of the 3rd arrival in a Poisson process is…`, "Erlang with n = 3", ["exponential with rate 3λ", "Poisson(3λ)", "uniform"], R`Sum of 3 iid exponentials.`),
              TF(R`Given exactly one arrival in \([0, 10]\), the probability it occurred in \([0, 2]\) is 0.2.`, true, R`Uniform: \(x/t\).`),
              TF(R`Inter-arrival times in a Poisson process are independent.`, true, R`iid exponential.`)
            ] },

          { id: "wssprops", title: "Properties of a WSS autocorrelation", goal: "Six facts about R_X(τ).",
            pages: [
              { title: "The properties", words: R`<ol><li>\(R_X(0) = E[X^2]\) is how big the signal is on average: its <b>power</b>. If the mean is \(m\), the variance is \(R_X(0) - m^2\).</li><li>Comparing \(t\) with \(t + \tau\) is the same as comparing \(t + \tau\) with \(t\), so \(R_X\) is symmetric.</li><li>If \(R_X(\tau)\) stays close to \(R_X(0)\) for small \(\tau\), the process cannot change much over a short time: a slowly falling \(R_X\) means a smooth, slowly varying signal; a sharply falling one means a jittery signal.</li><li>Nothing is more correlated with \(X(t)\) than \(X(t)\) itself, so the peak is at \(\tau = 0\).</li><li>If the correlation climbs back to its peak at lag \(d\), the signal at \(t + d\) is (in mean square) the same as at \(t\): the process repeats every \(d\).</li><li>If samples far apart become uncorrelated, the only thing left linking them is the constant mean, so \(R_X(\tau) \to m^2\). You can read the mean off the tail of \(R_X\) and the power off its peak.</li></ol>`, fig: { type: "plot", x: [-4, 4], y: [-0.3, 1.15], xl: "τ", yl: "R_X(τ)", fns: [{ f: function (t) { return Math.exp(-Math.abs(t)); }, label: "decorrelating" }, { f: function (t) { return Math.cos(2 * t); }, dash: true, label: "periodic" }] },
                html: R`<ol><li>\(R_X(0) = E(X^2(t))\ \forall t\): the autocorrelation at \(\tau = 0\) is the <b>average power</b> of the process.</li><li>\(R_X(\tau) = R_X(-\tau)\): even.</li><li>\(P(|X(t + \tau) - X(t)| &gt; \varepsilon) \le \dfrac{2(R_X(0) - R_X(\tau))}{\varepsilon^2}\): if the autocorrelation changes slowly, the process changes slowly.</li><li>\(|R_X(\tau)| \le R_X(0)\): maximum at \(\tau = 0\).</li><li>If \(R_X(0) = R_X(d)\): (a) \(R_X(\tau)\) is periodic with period \(d\); (b) \(X(t)\) is <b>mean-square periodic</b>: \(E[(X(t + d) - X(t))^2] = 0\).</li><li>If \(X(t) = m + N(t)\), \(E(N(t)) = 0\), with \(R_N(\tau) \to 0\) as \(\tau \to \infty\), then \(R_X(\tau) \to m^2\): \(R_X\) approaches the squared mean as \(\tau \to \infty\).</li></ol>` +
                  h.why(R`(3) \(E[(X(t + \tau) - X(t))^2] = R_X(0) - 2R_X(\tau) + R_X(0) = 2(R_X(0) - R_X(\tau))\); apply Markov's inequality \(P(Y \ge a) \le E(Y)/a\) to \(Y = (X(t + \tau) - X(t))^2\), \(a = \varepsilon^2\). (4) Standard teaching: Cauchy–Schwarz, \(E[X(t + \tau)X(t)]^2 \le E[X^2(t + \tau)]E[X^2(t)] = R_X(0)^2\).`) +
                  h.fix(R`The slide prints Markov's inequality beside property 4; Markov is what gives property 3. Property 4 comes from Cauchy–Schwarz (or from \(E[(X(t + \tau) \pm X(t))^2] \ge 0\)).`) +
                  R`<p>Shapes: a progressively decorrelating process (e.g. telegraph signal) has \(R_X\) decaying from its peak; a periodic process (e.g. sinusoid with random phase) has periodic \(R_X\); some have both parts.</p>` }
            ],
            remember: [R`\(R_X(0) = E X^2(t)\) = average power. ✍️`, R`\(R_X(\tau) = R_X(-\tau)\); \(|R_X(\tau)| \le R_X(0)\). ✍️`, R`\(P(|X(t + \tau) - X(t)| &gt; \varepsilon) \le 2(R_X(0) - R_X(\tau))/\varepsilon^2\).`, R`\(R_X(0) = R_X(d)\) ⇒ \(R_X\) periodic with period \(d\), \(X\) mean-square periodic.`, R`\(X = m + N\), \(R_N \to 0\) ⇒ \(R_X(\tau) \to m^2\).`],
            check: [
              Q(R`The average power of a WSS process is…`, R`\(R_X(0)\)`, [R`\(R_X(\infty)\)`, R`\(m_X^2\)`, R`\(C_X(\infty)\)`], R`\(E(X^2(t))\).`),
              TF(R`\(R_X(\tau) = 3e^{-|\tau|} + 5\) can't be a valid WSS autocorrelation because it doesn't go to 0.`, false, R`It tends to \(m^2 = 5\): a nonzero mean.`),
              Q(R`\(R_X(\tau) = 4 + 2e^{-|\tau|}\) (decaying noise part). \(|m_X| = ?\)`, "2", ["4", "6", "√6"], R`\(R_X(\infty) = m^2 = 4\).`),
              TF(R`\(R_X(\tau) = e^{-\tau}\) for all real \(\tau\) is a valid WSS autocorrelation.`, false, R`Not even, and exceeds \(R_X(0)\) for \(\tau &lt; 0\).`),
              Q(R`\(R_X(0) = R_X(5)\). Then \(X(t)\) is…`, "mean-square periodic with period 5", ["constant", "white noise", "Gaussian"], R`Property 5.`),
              Q(R`\(R_X(0) = 10\), \(R_X(\tau) = 9.5\). Bound on \(P(|X(t + \tau) - X(t)| &gt; 1)\)?`, "1", ["0.5", "0.25", "0.05"], R`\(2(10 - 9.5)/1 = 1\).`)
            ] }
        ],
        cards: [
          [R`Define a Gaussian random process`, R`\(X(t_1), \dots, X(t_k)\) jointly Gaussian for all \(k\) and \(t_i\).`],
          [R`Three facts about Gaussian RPs`, R`Fully specified by mean and covariance; linear operations keep them Gaussian; WSS ⇒ stationary.`],
          [R`Autocovariance and autocorrelation of an iid process`, R`\(C_X = \sigma^2\delta_{n_1n_2}\); \(R_X = \sigma^2\delta_{n_1n_2} + m^2\).`],
          [R`Define the sum process`, R`\(S_n = S_{n-1} + X_n\), \(S_0 = 0\), \(X_n\) iid.`],
          [R`Increments of the sum process`, R`Independent (non-overlapping) and stationary (distribution depends only on the length).`],
          [R`Mean, variance and autocovariance of the sum process`, R`\(nm\), \(n\sigma^2\), \(C_S(n, k) = \min(n, k)\sigma^2\).`],
          [R`Joint PMF of a sum process at \(n_1 &lt; \cdots &lt; n_j\)`, R`\(P(S_{n_1} = k_1)\prod_i P(S_{n_i - n_{i-1}} = k_i - k_{i-1})\).`],
          [R`Poisson process PMF`, R`\(P(N(t) = k) = \frac{(\lambda t)^k}{k!}e^{-\lambda t}\), \(k = 0, 1, \dots\)`],
          [R`How the Poisson process comes from Bernoulli trials`, R`Split \([0, t]\) into \(n\) intervals, ≤ 1 event each, independent; \(n \to \infty\), \(p \to 0\), \(np = \lambda t\).`],
          [R`Increments of the Poisson process`, R`Independent and stationary.`],
          [R`Autocovariance of the Poisson process`, R`\(C_N(t_1, t_2) = \lambda\min(t_1, t_2)\)`],
          [R`Inter-arrival times of a Poisson process`, R`iid exponential(λ): mean \(1/\lambda\), variance \(1/\lambda^2\); \(P(T &gt; t) = e^{-\lambda t}\).`],
          [R`Time of the n-th arrival`, R`Erlang: \(\frac{(\lambda y)^{n-1}}{(n-1)!}\lambda e^{-\lambda y}\), \(y \ge 0\).`],
          [R`Random arrivals property`, R`Given \(k\) arrivals in \([0, t]\), the arrival times are iid uniform on \([0, t]\).`],
          [R`WSS: average power`, R`\(R_X(0) = E(X^2(t))\)`],
          [R`WSS: symmetry and maximum of \(R_X\)`, R`\(R_X(\tau) = R_X(-\tau)\); \(|R_X(\tau)| \le R_X(0)\).`],
          [R`WSS: bound on change over \(\tau\)`, R`\(P(|X(t + \tau) - X(t)| &gt; \varepsilon) \le 2(R_X(0) - R_X(\tau))/\varepsilon^2\)`],
          [R`WSS: \(R_X(0) = R_X(d)\) means…`, R`\(R_X\) periodic with period \(d\); \(X\) mean-square periodic: \(E[(X(t + d) - X(t))^2] = 0\).`],
          [R`WSS: \(R_X(\tau)\) as \(\tau \to \infty\) for \(X = m + N\)`, R`\(\to m^2\) (if \(R_N(\tau) \to 0\)).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "walk", title: "Random walk and the Wiener process", goal: "Shrink the steps of a random walk to get Brownian motion.",
            pages: [
              { title: "One-dimensional random walk", words: R`<p>The random walk is a sum process whose steps are \(+1\) or \(-1\): think of a person who flips a coin before each step. After \(n\) steps the position is (number of up-steps) − (number of down-steps), so its distribution comes straight from the binomial. With \(p = 1/2\) the walker has no preferred direction, yet typically ends up about \(\sqrt n\) away from the start, because the variance grows like \(n\).</p>`, fig: { type: "plot", x: [0, 20], y: [-3, 5], xl: "n", yl: "Sₙ", fns: [{ f: walk, label: "Sₙ" }] },
                html: h.def("1-D random walk", R`\(D_n = +1\) with probability \(p\), \(-1\) with probability \(1 - p\); \(S_n = S_{n-1} + D_n\), \(S_0 = 0\).`) +
                  R`<p>With \(k\) up-steps and \(n - k\) down-steps, \(S_n = k - (n - k) = 2k - n\): \[P(S_n = 2k - n) = \binom nk p^k(1 - p)^{n-k}.\]</p>` },
              { title: "Wiener process as a limit", words: R`<p>The Wiener process is what a random walk looks like from far away: take steps more and more often (\(\delta \to 0\)) and make them smaller and smaller (\(h \to 0\)). The size must shrink like \(\sqrt\delta\). Shrink it faster and the walk freezes at 0 (variance → 0); shrink it slower and it explodes (variance → ∞). With \(h = \sqrt{\alpha\delta}\) the variance stays exactly \(\alpha t\).</p>
    <p>The result is <b>Brownian motion</b>, the jittery path of a pollen grain hit by water molecules. At each time the position is Gaussian (it is a sum of a huge number of tiny independent kicks, so the CLT applies), centered at 0, with spread \(\sqrt{\alpha t}\) that grows like the square root of time. Its future movement is independent of how it got where it is (independent increments).</p>
    <p>Its covariance \(\alpha\min(t_1, t_2)\) has the same form as the Poisson process because both are built by adding up independent increments. They are still very different: Poisson only jumps up by 1, Wiener moves continuously in both directions and takes any real value.</p>`, fig: { type: "flow", steps: ["steps \\(\\pm h\\) every \\(\\delta\\) s", "\\(X_\\delta(t) = hS_n\\), \\(n = t/\\delta\\)", "\\(h = \\sqrt{\\alpha\\delta}\\), \\(\\delta \\to 0\\)", "Wiener process"] },
                html: R`<p>\(D_i = \pm1\) with probability 0.5 each, occurring \(\delta\) seconds apart. \(X_\delta(t) = X_\delta(t - 1) + D_{[t/\delta]}h\), \(X_\delta(0) = 0\) (\(h\) = constant step size). So \(X_\delta(t) = h[D_1 + \cdots + D_{[t/\delta]}] = hS_n\), \(n = [t/\delta]\): \(h\) times a 1-D random walk.</p><p>\(E(X_\delta(t)) = hE(S_n) = 0\); \(\mathrm{Var}(X_\delta(t)) = h^2\mathrm{Var}(S_n) = h^2n\mathrm{Var}(D_n) = h^2n\), since \(\mathrm{Var}(D_n) = E(D_n^2) = 1\).</p>` +
                  h.def("Wiener process", R`Let \(\delta \to 0\) and \(h \to 0\) with \(h = \sqrt{\alpha\delta}\), \(\alpha\) a constant: \(X(t) = \lim X_\delta(t)\). Then \(E(X(t)) = 0\) and \(\mathrm{Var}(X(t)) = \alpha\delta\cdot\frac t\delta = \alpha t\). (\(\alpha = h^2/\delta\) maintains the proportionality between \(\mathrm{Var}X_\delta(t) = h^2n \approx h^2t/\delta\) and \(t\).)`) +
                  h.thm("Wiener process properties", R`<ul><li>Mean 0 for all \(t\); variance \(\alpha t\) increases.</li><li>As \(\delta \to 0\), \(X(t)\) is the sum of infinitely many iid RVs \(hD_i\) ⇒ (CLT) \(f_{X(t)}(x) = \dfrac{1}{\sqrt{2\pi\alpha t}}e^{-x^2/(2\alpha t)}\): a Gaussian RP.</li><li>Independent and stationary increments: \(f_{X(t_1)..X(t_k)}(x_1..x_k) = f_{X(t_1)}(x_1)f_{X(t_2 - t_1)}(x_2 - x_1)\cdots f_{X(t_k - t_{k-1})}(x_k - x_{k-1})\).</li><li>\(C_X(t_1, t_2) = \alpha\min(t_1, t_2)\): the same form as the Poisson process, but this process is very different.</li></ul>`) +
                  R`<p>The Wiener process models <b>Brownian motion</b>, the motion of a particle subject to random forces.</p>` },
              { title: "Generalized random walk", words: R`<p>If up-steps are more likely than down-steps, the walk <b>drifts</b>: the mean moves steadily in one direction while the random spread still grows like \(\sqrt t\).</p>`, fig: { type: "vs", items: [["Walk", R`\(E X_\delta = n(p - q)h\)<br>\(\mathrm{Var}\,X_\delta = 4npqh^2\)`], ["Limit (\\(h = \\sqrt{\\alpha\\delta}\\))", R`\(E X(t) = \sqrt{\alpha/\delta}\,(p - q)t\)<br>\(\mathrm{Var}\,X(t) = 4pq\alpha t\)`]] },
                html: R`<p>If \(P(D_i = 1) = p\), \(P(D_i = -1) = 1 - p = q \ne 0.5\): \(E(D) = p - q\), \(\mathrm{Var}(D) = 1 - (p - q)^2 = 4pq\). So \(E(X_\delta(t)) = n(p - q)h\), \(\mathrm{Var}(X_\delta(t)) = 4npqh^2\); with \(h = \sqrt{\alpha\delta}\), \(n = t/\delta\): \(E(X(t)) = \sqrt{\alpha/\delta}\,(p - q)t\), \(\mathrm{Var}(X(t)) = 4pq\alpha t\). (A drift, unless \(p = q\).)</p>` }
            ],
            remember: [R`Random walk: \(P(S_n = 2k - n) = \binom nk p^k(1 - p)^{n-k}\). ✍️`, R`Wiener: limit of \(hS_n\), \(h = \sqrt{\alpha\delta}\), \(\delta \to 0\). ✍️`, R`Wiener: mean 0, \(\mathrm{Var} = \alpha t\), Gaussian \(\frac{1}{\sqrt{2\pi\alpha t}}e^{-x^2/2\alpha t}\). ✍️`, R`Wiener: independent stationary increments, \(C_X = \alpha\min(t_1, t_2)\). ✍️`, R`Generalized walk: mean \(n(p - q)h\), variance \(4npqh^2\).`],
            check: [
              Q(R`Random walk with \(p = 1/2\), \(n = 4\). \(P(S_4 = 2) = ?\)`, "1/4", ["1/2", "3/8", "1/16"], R`\(2k - 4 = 2 \Rightarrow k = 3\): \(\binom43/16\).`),
              Q(R`Wiener process: \(\mathrm{Var}(X(t)) = \)…`, R`\(\alpha t\)`, [R`\(\alpha t^2\)`, R`\(\alpha\)`, R`\(\sqrt{\alpha t}\)`], R`Grows linearly in time.`),
              Q(R`Why is \(X(t)\) Gaussian for the Wiener process?`, R`it's a limit of a sum of many iid steps (CLT)`, [R`the steps \(D_i\) are Gaussian`, R`it's WSS`, R`it's a Poisson process`], R`Sum of infinitely many iid \(hD_i\).`),
              Q(R`Why must \(h = \sqrt{\alpha\delta}\) (and not, say, \(h = \delta\))?`, R`so that the variance \(h^2t/\delta\) stays \(\alpha t\), finite and nonzero`, [R`so that the mean stays 0`, R`so that steps stay ±1`, R`so that the process is WSS`], R`\(h = \delta\) would give variance → 0.`),
              TF(R`The Wiener process and the Poisson process have the same form of autocovariance.`, true, R`\(\alpha\min(t_1, t_2)\) vs \(\lambda\min(t_1, t_2)\), though very different processes.`),
              TF(R`The Wiener process is WSS.`, false, R`Its variance \(\alpha t\) grows.`)
            ] },

          { id: "telegraph", title: "Random telegraph signal and shot noise", goal: "Two processes built from a Poisson process.",
            pages: [
              { title: "Random telegraph signal", words: R`<p>The telegraph signal sits at \(+1\) or \(-1\) and flips sign at each event of a Poisson process. Because it starts at either value with probability 1/2 and every flip is equally likely to happen from either side, it has no preferred value: mean 0, power 1.</p>
    <p>The correlation \(e^{-2\alpha|\tau|}\) says: two samples close together are almost certainly equal (probably no flip in between), and samples far apart are nearly unrelated (many flips, equally likely even or odd). The faster the flipping rate \(\alpha\), the faster the memory fades. Because the correlation depends only on the gap, the telegraph signal is WSS, even though the Poisson process that drives it is not stationary.</p>`, fig: { type: "plot", x: [0, 9], y: [-1.5, 1.5], xl: "t", yl: "X(t)", fns: [{ f: tele, label: "±1" }] },
                html: h.def("Random telegraph signal", R`\(X(t) = \pm1\), switching polarity at each Poisson event (rate \(\alpha\)), with \(X(0) = \pm1\) with probability 1/2.`) +
                  R`<p>\(P(X(t) = 1) = P(X(t) = -1) = 0.5\), so \(m_X(t) = P(X(t) = 1) - P(X(t) = -1) = 0\) and \(\mathrm{Var}(X(t)) = E(X^2(t)) = 1\).</p>\[C_X(t_1, t_2) = E(X(t_1)X(t_2)) = e^{-2\alpha|t_2 - t_1|}.\]<p>More widely spread samples are less correlated (textbook Example 9.24). Note: this is <b>not</b> a Poisson process, but derived from one.</p>` +
                  h.why(R`(Standard teaching.) \(X(t_1)X(t_2) = +1\) if an even number of flips happened between them, \(-1\) if odd. With \(N\) ~ Poisson(\(\alpha\tau\)), \(\tau = |t_2 - t_1|\): \(E = P(\text{even}) - P(\text{odd}) = \sum_k(-1)^k\frac{(\alpha\tau)^k}{k!}e^{-\alpha\tau} = e^{-\alpha\tau}e^{-\alpha\tau} = e^{-2\alpha\tau}\).`) },
              { title: "Shot noise", words: R`<p>Picture electrons arriving at a detector at random (Poisson) times. Each one produces a small current pulse of shape \(h(t)\), and the output is all the pulses added up. On average \(\lambda\) pulses arrive per second and each contributes a total area \(k = \int h\), so after a while the average output settles at \(\lambda k\): rate × area of one pulse.</p>`, fig: { type: "plot", x: [0, 9], y: [0, 1.8], xl: "t", fns: [{ f: function (t) { var s = 0; [0.8, 2.1, 2.6, 5.4, 6.0].forEach(function (e) { if (t >= e) s += Math.exp(-2 * (t - e)); }); return s; }, label: "X(t) = Σ h(t − Sᵢ)" }] },
                html: h.def("Shot noise process", R`If \(S_i\) are the arrival times of a Poisson process with rate \(\lambda\), \[X(t) = \sum_{i=1}^{\infty}h(t - S_i),\] where \(h(t)\) is an impulse response. It is the filtered version of the impulse train \(Z(t) = \sum_i\delta(t - S_i)\): \(Z(t) \to [h] \to X(t)\).`) +
                  R`\[E(X(t)) = \lambda\int_0^t h(u)\,du \approx k\lambda \quad \text{if } t \text{ is large and } \int_0^\infty h(u)\,du = k &lt; \infty.\]<p>(Textbook Example 9.26.)</p>` +
                  h.fix(R`The slide's condition reads "\(\int_0^\infty h(u)du &lt; \alpha\)". It should be \(\int_0^\infty h(u)\,du = k &lt; \infty\): that \(k\) is the one in \(E X(t) \approx k\lambda\).`) }
            ],
            remember: [R`Telegraph: ±1, flips at Poisson(α) events; \(m_X = 0\), \(\mathrm{Var} = 1\), \(C_X = e^{-2\alpha|t_2 - t_1|}\). ✍️`, R`Telegraph is not a Poisson process (derived from one); it is WSS.`, R`Shot noise: \(X(t) = \sum h(t - S_i)\) = Poisson impulses through filter \(h\); \(E X(t) = \lambda\int_0^t h\).`],
            check: [
              Q(R`Random telegraph signal with rate \(\alpha\). \(C_X(t_1, t_2) = \)…`, R`\(e^{-2\alpha|t_2 - t_1|}\)`, [R`\(e^{-\alpha|t_2 - t_1|}\)`, R`\(\alpha\min(t_1, t_2)\)`, R`\(\cos\alpha(t_2 - t_1)\)`], R`Even minus odd flips.`),
              TF(R`The random telegraph signal is a Poisson process.`, false, R`Derived from one, but it takes values ±1.`),
              TF(R`The random telegraph signal is WSS.`, true, R`Mean 0 and \(C_X\) depends only on \(|t_2 - t_1|\).`),
              Q(R`Shot noise with rate \(\lambda\) and \(h(t) = e^{-t}\) (\(t \ge 0\)). \(E X(t)\) for large \(t\)?`, R`\(\lambda\)`, [R`\(\lambda t\)`, R`\(1\)`, R`\(\lambda e^{-t}\)`], R`\(\lambda\int_0^\infty e^{-u}du = \lambda\).`),
              Q(R`Shot noise is the output of filter \(h\) driven by…`, R`a train of impulses at Poisson arrival times`, [R`white Gaussian noise`, R`a random telegraph signal`, R`a Wiener process`], R`\(Z(t) = \sum\delta(t - S_i)\).`)
            ] }
        ],
        cards: [
          [R`1-D random walk distribution`, R`\(P(S_n = 2k - n) = \binom nk p^k(1 - p)^{n-k}\)`],
          [R`Wiener process construction`, R`\(X(t) = \lim hS_{[t/\delta]}\) with \(\delta \to 0\), \(h = \sqrt{\alpha\delta}\).`],
          [R`Wiener process mean and variance`, R`Mean 0; variance \(\alpha t\).`],
          [R`Wiener process first-order PDF`, R`\(\frac{1}{\sqrt{2\pi\alpha t}}e^{-x^2/(2\alpha t)}\)`],
          [R`Wiener process autocovariance`, R`\(C_X(t_1, t_2) = \alpha\min(t_1, t_2)\)`],
          [R`What the Wiener process models`, R`Brownian motion.`],
          [R`Generalized random walk mean and variance (\(p \ne q\))`, R`\(n(p - q)h\); \(4npqh^2\).`],
          [R`Random telegraph signal`, R`±1, flips at each Poisson(α) event, \(X(0) = \pm1\) equally likely; \(m = 0\), \(C_X = e^{-2\alpha|t_2 - t_1|}\).`],
          [R`Shot noise process`, R`\(X(t) = \sum_i h(t - S_i)\), \(S_i\) Poisson arrival times; \(E X(t) = \lambda\int_0^t h(u)du\).`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "cyclo", title: "Cyclostationary processes", goal: "Statistically periodic; a random shift makes it stationary.",
            pages: [
              { title: "Definition", words: R`<p>A cyclostationary process is not the same at every moment, but it repeats its statistics every \(T\) seconds: "statistically periodic". Examples: a digital communication signal with a symbol every \(T\) seconds, traffic on a road that follows a daily cycle, the load on a power grid over a week. Its mean and correlation are periodic functions of time rather than constants.</p>`, fig: { type: "plot", x: [0, 12], y: [-2, 2], xl: "t", fns: [{ f: function (t) { return Math.cos(Math.PI * t / 2) * (1 + 0.3 * Math.sin(3.7 * t)); }, label: "period T = 4" }] },
                html: h.def("Cyclostationary", R`If \(F_{\mathbf X(\mathbf t)}(\mathbf x) = F_{\mathbf X(\mathbf t + kT)}(\mathbf x)\) for all \(\mathbf t, \mathbf x\) (all orders) and \(k = 0, 1, 2, \dots\), \(X(t)\) is cyclostationary with period \(T\): the process is "statistically periodic".`) +
                  h.def("Wide-sense cyclostationary (WSCS)", R`Only the first and second order statistics are cyclostationary: \(m_X(t + kT) = m_X(t)\) and \(C_X(t_1 + kT, t_2 + kT) = C_X(t_1, t_2)\). I.e. \(C_X(t_1, t_2)\) and \(R_X(t_1, t_2)\) are periodic on lines parallel to the diagonal of the \(t_1\)-\(t_2\) plane.`) },
              { title: "Random shift → stationary", words: R`<p>If you don't know where you are in the cycle (the starting phase is uniform over one period), every point of the cycle is equally likely, and the statistics you see are the <b>averages over one period</b>. The result is a stationary process. This is how a receiver that doesn't know the transmitter's clock sees a digital signal.</p>`, fig: { type: "flow", steps: ["X(t) CS (WSCS)", "Θ ~ U(0, T)", "Y(t) = X(t + Θ)", "stationary (WSS)"] },
                html: h.thm("Random shift", R`If \(X(t)\) is CS (WSCS), then \(Y(t) = X(t + \Theta)\), \(\Theta \sim\) uniform\((0, T)\), is stationary (WSS), with \[E(Y(t)) = \frac1T\int_0^T m_X(t)\,dt, \qquad R_Y(\tau) = \frac1T\int_0^T R_X(t + \tau, t)\,dt.\]`) +
                  R`<p>Standard teaching example: \(X(t) = A\cos(\omega t)\), random amplitude only, is WSCS with \(T = 2\pi/\omega\); adding a uniform random phase gives the WSS random-phase sinusoid from Lecture 10.</p>` }
            ],
            remember: [R`Cyclostationary: all distributions invariant under shifts by multiples of \(T\). ✍️`, R`WSCS: \(m_X(t + kT) = m_X(t)\), \(C_X(t_1 + kT, t_2 + kT) = C_X(t_1, t_2)\). ✍️`, R`\(Y(t) = X(t + \Theta)\), \(\Theta \sim U(0, T)\): stationary (WSS); \(R_Y(\tau) = \frac1T\int_0^TR_X(t + \tau, t)dt\).`],
            check: [
              Q(R`A WSCS process satisfies…`, R`\(m_X(t + kT) = m_X(t)\) and \(C_X(t_1 + kT, t_2 + kT) = C_X(t_1, t_2)\)`, [R`\(m_X\) constant and \(C_X\) a function of \(t_2 - t_1\)`, R`\(R_X(0) = R_X(T)\)`, R`\(X(t + T) = X(t)\) for every realization`], R`Periodic in the statistics, not the samples.`),
              TF(R`Shifting a cyclostationary process by a uniform random delay on \((0, T)\) gives a stationary process.`, true, R`It averages over the period.`),
              Q(R`\(R_Y(\tau)\) for \(Y(t) = X(t + \Theta)\), \(\Theta \sim U(0, T)\):`, R`\(\frac1T\int_0^T R_X(t + \tau, t)\,dt\)`, [R`\(R_X(\tau, 0)\)`, R`\(\frac1T R_X(\tau, T)\)`, R`\(\int_0^\infty R_X(t + \tau, t)\,dt\)`], R`Average over one period.`),
              TF(R`Every WSS process is WSCS for any \(T\).`, true, R`Constant mean and shift-invariant covariance are periodic with any period.`)
            ] },

          { id: "poissonwork", title: "Worked: Poisson joint PMF and autocovariance", goal: "Use independent increments step by step.",
            pages: [
              { title: "Joint PMF", words: R`<p>The general recipe for any question about a Poisson process at several times: rewrite the event in terms of counts over <b>non-overlapping</b> windows ("\(i\) events in the first window, \(j - i\) in the next"), then multiply, because those counts are independent and each is Poisson with mean \(\lambda \times\) (window length).</p>`, fig: { type: "flow", steps: ["\\(N(t_1) = i\\)", "increment \\(N(t_2) - N(t_1) = j - i\\)", "independent", "multiply"] },
                html: R`<p>For \(t_1 &lt; t_2\): \[P(N(t_1) = i, N(t_2) = j) = P(N(t_1) = i)P(N(t_2) - N(t_1) = j - i) = P(N(t_1) = i)P(N(t_2 - t_1) = j - i)\] \[= \frac{(\lambda t_1)^i}{i!}e^{-\lambda t_1}\,\frac{(\lambda(t_2 - t_1))^{j-i}}{(j - i)!}e^{-\lambda(t_2 - t_1)}.\]</p>`,
                steps: [R`<b>Problem.</b> \(\lambda = 1\). \(P(N(1) = 1, N(3) = 2) = ?\)`, R`\(P(N(1) = 1) = e^{-1}\).`, R`Increment over length 2 equals 1: \(P(N(2) = 1) = 2e^{-2}\).`, R`Product: \(2e^{-3}\).`] },
              { title: "Autocovariance derivation", fig: { type: "html", html: R`<div class="formula">\[C_N(t_1, t_2) = \lambda\min(t_1, t_2)\]</div>` },
                html: R`<p>For \(t_1 &lt; t_2\):</p>\[\begin{aligned}C_N &= E[(N(t_1) - \lambda t_1)(N(t_2) - \lambda t_2)] \\ &= E[(N(t_1) - \lambda t_1)(N(t_2) - N(t_1) - \lambda(t_2 - t_1) + (N(t_1) - \lambda t_1))] \\ &= E[N(t_1) - \lambda t_1]\,E[N(t_2) - N(t_1) - \lambda(t_2 - t_1)] + \mathrm{Var}(N(t_1)) \\ &= 0 + \lambda t_1.\end{aligned}\]<p>(The factoring uses independent intervals; \(E(N(t_1)) = \lambda t_1\) makes the first factor 0.)</p>` }
            ],
            remember: [R`\(P(N(t_1) = i, N(t_2) = j) = P(N(t_1) = i)P(N(t_2 - t_1) = j - i)\).`, R`Autocovariance: add and subtract \(N(t_1)\), use independent increments.`],
            check: [
              Q(R`\(\lambda = 2\). \(P(N(1) = 0, N(2) = 0) = ?\)`, R`\(e^{-4}\)`, [R`\(e^{-2}\)`, R`\(e^{-6}\)`, R`\(e^{-1}\)`], R`No events in \([0, 2]\): \(e^{-2 \cdot 2}\).`),
              TF(R`\(P(N(t_1) = i, N(t_2) = j) = 0\) if \(j &lt; i\) and \(t_1 &lt; t_2\).`, true, R`Counts never decrease.`),
              Q(R`\(\lambda = 1\). \(P(N(2) = 2, N(5) = 2) = ?\)`, R`\(2e^{-2}\cdot e^{-3}\)`, [R`\(2e^{-2}\)`, R`\(e^{-5}\)`, R`\(\frac{25}{2}e^{-5}\)`], R`\(\frac{2^2}{2!}e^{-2}\) times no events in length 3.`)
            ] }
        ],
        cards: [
          [R`Define cyclostationary`, R`\(F_{\mathbf X(\mathbf t)}(\mathbf x) = F_{\mathbf X(\mathbf t + kT)}(\mathbf x)\) for all \(\mathbf t, \mathbf x\), \(k = 0, 1, 2, \dots\)`],
          [R`Define wide-sense cyclostationary`, R`\(m_X(t + kT) = m_X(t)\), \(C_X(t_1 + kT, t_2 + kT) = C_X(t_1, t_2)\).`],
          [R`Randomly shifted cyclostationary process`, R`\(Y(t) = X(t + \Theta)\), \(\Theta \sim U(0, T)\): stationary (WSS); \(E Y = \frac1T\int_0^Tm_X\), \(R_Y(\tau) = \frac1T\int_0^TR_X(t + \tau, t)dt\).`],
          [R`Poisson joint PMF \(P(N(t_1) = i, N(t_2) = j)\), \(t_1 &lt; t_2\)`, R`\(\frac{(\lambda t_1)^i}{i!}e^{-\lambda t_1}\frac{(\lambda(t_2 - t_1))^{j-i}}{(j-i)!}e^{-\lambda(t_2 - t_1)}\)`]
        ]
      }
    }
  });
})();
