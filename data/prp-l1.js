/* PRP Lecture 1: Probability (Lecture1_Probability.pptx).
   Skipped as filler: what a model is, Ohm's law / e = mc², why models are useful, deterministic vs probabilistic models.
   T1: sample space and events, the axioms, consequences of the axioms, conditional probability, independence.
   T2: total probability and Bayes' rule, Bernoulli trials and the binomial law, multinomial law.
   T3: frequentist vs axiomatic, countable additivity (Axiom IIIa), inclusion–exclusion, independence of 3+ events.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  Course.lecture("prp", {
    id: "l1", n: 1, title: "Probability",
    blurb: "Sample spaces and events, the axioms and what follows from them, conditional probability, independence, Bayes' rule, the binomial and multinomial laws.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "space", title: "Experiments, outcomes, sample space, events", goal: "Say exactly what S, an outcome and an event are.",
            pages: [
              { title: "The four words everything is built on", fig: { type: "flow", steps: ["<b>Random experiment</b><br><small>an experiment with random results</small>", "<b>Outcome</b> ζ<br><small>one elementary (indivisible) result</small>", "<b>Sample space</b> S<br><small>the set of ALL possible outcomes</small>", "<b>Event</b> A ⊆ S<br><small>any subset of S</small>"] },
                html: R`<ul><li><b>Random experiment</b>: an experiment with random results.</li><li><b>Outcome</b>: an elementary (indivisible) result of a random experiment.</li><li><b>Sample space</b> \(S\): the space of all possible outcomes of the experiment.</li><li><b>Event</b>: a <b>subset</b> of \(S\). The <b>certain event</b> is \(S\) itself; the <b>null event</b> is \(\varnothing\) (written \(\Phi\) on the slides).</li></ul>
                <p>Sample spaces can be <b>finite or infinite</b>, and <b>countable or uncountable</b>.</p>` +
                  h.def("Event", R`An event is any subset \(A \subseteq S\). It "occurs" when the outcome \(\zeta\) of the experiment lies in \(A\).`) },
              { title: "Two quick sample spaces", fig: { type: "vs", items: [["Toss a coin twice", R`<p>\(S = \{HH, HT, TH, TT\}\): <b>finite and countable</b>.</p><p>Event "at least one head" \(= \{HH, HT, TH\}\).</p>`], ["Measure the room temperature", R`<p>\(S = [0°F, 100°F]\): <b>uncountable</b> (at infinite resolution).</p><p>Event "between 70°F and 75°F" \(= [70, 75]\).</p>`]] },
                html: R`<p>An outcome is one point of \(S\); an event is a set of points. "At least one head" is an event, not an outcome, because it contains three outcomes.</p>` +
                  h.trap(R`Countable ≠ finite. The positive integers are infinite but countable. An interval of real numbers is uncountable.`) }
            ],
            remember: [R`Outcome = one elementary result; sample space \(S\) = all outcomes; event = any subset of \(S\). ✍️`, R`Certain event = \(S\); null event = \(\varnothing\).`, R`Sample spaces can be finite/infinite and countable/uncountable.`],
            check: [
              Q(R`An event is…`, R`any subset of the sample space`, [R`a single outcome`, R`a number between 0 and 1`, R`the set of all outcomes`], R`Events are subsets of \(S\); a single outcome is an elementary result.`),
              TF(R`The sample space of "measure a temperature in [0°F, 100°F] with infinite resolution" is uncountable.`, true, R`An interval of reals is uncountable.`),
              TF(R`Every countable sample space is finite.`, false, R`\(\{1, 2, 3, \dots\}\) is countable and infinite.`),
              Q(R`For two coin tosses, "at least one head" is…`, R`the event \(\{HH, HT, TH\}\)`, [R`the outcome HH`, R`the sample space`, R`the null event`], R`It is a set of three outcomes.`)
            ] },

          { id: "axioms", title: "The axioms of probability", goal: "State Axioms I, II, III and IIIa exactly.",
            pages: [
              { title: "Probability is a mass of 1 spread over S", fig: { type: "venn", sets: ["A"], shade: ["A"], caption: "Total mass 1 sits on S. P(A) is the mass that sits on the subset A." },
                html: R`<p>The single most important picture: there is a <b>probability mass of 1</b>, <b>distributed over the set of all possibilities</b> \(S\). The probability of any subset of \(S\) is the mass supported by that subset.</p>` +
                  h.def("Axioms of probability", R`<p>A probability is a function \(P\) on events such that:</p>
                  <p><b>I.</b> \(0 \le P(A)\) for all \(A \subseteq S\).</p>
                  <p><b>II.</b> \(P(S) = 1\).</p>
                  <p><b>III.</b> If \(A, B \subseteq S\) and \(A \cap B = \varnothing\), then \(P(A \cup B) = P(A) + P(B)\).</p>
                  <p><b>IIIa</b> (needed for infinite sample spaces). If \(A_1, A_2, \dots \subseteq S\) with \(A_i \cap A_j = \varnothing\) for all \(i \ne j\), then \[P\Big(\bigcup_{k=1}^{\infty} A_k\Big) = \sum_{k=1}^{\infty} P(A_k).\]</p>`) +
                  R`<p>In words: probabilities are <b>non-negative</b>, <b>sum to 1</b> over \(S\), and probabilities of <b>mutually exclusive</b> (disjoint) events <b>add</b>.</p>` }
            ],
            remember: [R`I: \(P(A) \ge 0\). II: \(P(S) = 1\). III: \(A \cap B = \varnothing \Rightarrow P(A \cup B) = P(A) + P(B)\). ✍️`, R`IIIa: for pairwise disjoint \(A_1, A_2, \dots\): \(P(\bigcup_{k=1}^\infty A_k) = \sum_{k=1}^\infty P(A_k)\). ✍️`, R`Probability = the share of a unit mass that sits on the event.`],
            check: [
              Q(R`Which is Axiom III?`, R`If \(A \cap B = \varnothing\) then \(P(A \cup B) = P(A) + P(B)\)`, [R`\(P(A \cup B) = P(A) + P(B) - P(A \cap B)\)`, R`\(P(A \cap B) = P(A)P(B)\)`, R`\(P(A) \le 1\)`], R`The axiom only covers disjoint events. The general union formula is a consequence.`),
              TF(R`\(P(A) \le 1\) is one of the axioms of probability.`, false, R`It is a consequence of Axioms I–III, not an axiom.`),
              TF(R`Axiom IIIa requires the events \(A_1, A_2, \dots\) to be pairwise disjoint.`, true, R`\(A_i \cap A_j = \varnothing\) for all \(i \ne j\).`),
              Q(R`Axiom II says…`, R`\(P(S) = 1\)`, [R`\(P(\varnothing) = 0\)`, R`\(0 \le P(A) \le 1\)`, R`\(P(A') = 1 - P(A)\)`], R`The total mass is 1.`)
            ] },

          { id: "consequences", title: "What follows from the axioms", goal: "Derive the complement rule, P(∅) = 0, P(A) ≤ 1, monotonicity and the union rule.",
            pages: [
              { title: "Five consequences", fig: { type: "venn", sets: ["A", "B"], shade: ["A", "B"], caption: "P(A ∪ B): add P(A) and P(B), then subtract the overlap you counted twice." },
                html: R`<ol><li>\(P(A) \le 1\) for all \(A \subseteq S\).</li><li>\(P(A') = 1 - P(A)\), where \(A' = S - A\).</li><li>\(P(\varnothing) = 0\).</li><li>\(P(A \cup B) = P(A) + P(B) - P(A \cap B)\).</li><li>If \(A \subset B\) then \(P(A) \le P(B)\).</li></ol>` +
                  h.why(R`<p>Every one comes from splitting into <b>disjoint pieces</b> and using Axiom III.</p>
                  <p><b>Complement:</b> \(A\) and \(A'\) are disjoint and \(A \cup A' = S\), so \(P(A) + P(A') = P(S) = 1\).</p>
                  <p><b>\(P(A) \le 1\):</b> \(P(A) = 1 - P(A')\) and \(P(A') \ge 0\) by Axiom I.</p>
                  <p><b>\(P(\varnothing) = 0\):</b> \(\varnothing = S'\), so \(P(\varnothing) = 1 - P(S) = 0\).</p>
                  <p><b>Union:</b> \(A \cup B = A \cup (A' \cap B)\) (disjoint) and \(B = (A \cap B) \cup (A' \cap B)\) (disjoint). Subtract: \(P(A \cup B) = P(A) + P(B) - P(A \cap B)\).</p>
                  <p><b>Monotone:</b> if \(A \subset B\), \(B = A \cup (A' \cap B)\) (disjoint), so \(P(B) = P(A) + P(A' \cap B) \ge P(A)\).</p>`),
                steps: [R`<b>Problem.</b> \(P(A) = 0.5\), \(P(B) = 0.4\), \(P(A \cup B) = 0.7\). Find \(P(A \cap B)\) and \(P(A' \cap B')\).`, R`\(P(A \cap B) = P(A) + P(B) - P(A \cup B) = 0.5 + 0.4 - 0.7 = 0.2\).`, R`De Morgan: \(A' \cap B' = (A \cup B)'\), so \(P = 1 - 0.7 = 0.3\).`] }
            ],
            remember: [R`\(P(A') = 1 - P(A)\); \(P(\varnothing) = 0\); \(P(A) \le 1\).`, R`\(P(A \cup B) = P(A) + P(B) - P(A \cap B)\). ✍️`, R`\(A \subset B \Rightarrow P(A) \le P(B)\).`, R`Proof trick: cut the event into disjoint pieces, then use Axiom III.`],
            check: [
              Q(R`\(P(A) = 0.6\), \(P(B) = 0.5\), \(P(A \cap B) = 0.3\). \(P(A \cup B) = ?\)`, "0.8", ["1.1", "0.3", "0.9"], R`\(0.6 + 0.5 - 0.3\).`),
              Q(R`The complement rule \(P(A') = 1 - P(A)\) follows from…`, R`Axioms II and III, since \(A\) and \(A'\) are disjoint with union \(S\)`, [R`Axiom I alone`, R`the definition of independence`, R`Bayes' rule`], R`\(P(A) + P(A') = P(S) = 1\).`),
              TF(R`If \(A \subset B\) then \(P(A) \le P(B)\).`, true, R`\(B\) = \(A\) plus a disjoint piece of non-negative probability.`),
              TF(R`\(P(A \cup B) = P(A) + P(B)\) for any two events.`, false, R`Only when \(A \cap B = \varnothing\) (or \(P(A \cap B) = 0\)). In general subtract \(P(A \cap B)\).`),
              Q(R`Why is \(P(\varnothing) = 0\)?`, R`\(\varnothing = S'\), so \(P(\varnothing) = 1 - P(S) = 0\)`, [R`It is Axiom I`, R`Because \(\varnothing\) has no outcomes, by definition`, R`Because \(P(A) \le 1\)`], R`It's the complement rule applied to \(S\).`),
              Q(R`\(P(A \cup B) = 0.7\). \(P(A' \cap B') = ?\)`, "0.3", ["0.7", "0.49", "Can't tell without P(A ∩ B)"], R`De Morgan: \(A' \cap B' = (A \cup B)'\).`)
            ] },

          { id: "conditional", title: "Conditional probability", goal: "State the definition and use the multiplication rule.",
            pages: [
              { title: "What fraction of B is also A?", fig: { type: "venn", sets: ["A", "B"], shade: ["AB"], caption: "Given B, the world shrinks to B. P(A | B) = the shaded mass as a fraction of B's mass." },
                html: h.def("Conditional probability", R`\[P(A \mid B) = \frac{P(A \cap B)}{P(B)}, \qquad P(B) &gt; 0.\]`) +
                  R`<p>\(P(A \mid B)\) is the probability that \(A\) occurs given that \(B\) has occurred. Knowing \(B\) happened, \(B\) becomes the new sample space, so we ask what <b>fraction of the probability of \(B\)</b> also belongs to \(A\).</p><p>Rearranged, it gives the <b>multiplication rule</b>:</p>` + h.F(R`P(A \cap B) = P(A \mid B)\,P(B) = P(B \mid A)\,P(A)`) +
                  h.trap(R`\(P(A \mid B) \ne P(B \mid A)\) in general. They have the same numerator but different denominators.`),
                steps: [R`<b>Problem.</b> Roll a fair die. \(A\) = "roll is 2", \(B\) = "roll is even". Find \(P(A \mid B)\) and \(P(B \mid A)\).`, R`\(P(A \cap B) = P(\{2\}) = 1/6\); \(P(B) = 3/6\); \(P(A) = 1/6\).`, R`\(P(A \mid B) = (1/6)/(1/2) = 1/3\). \(P(B \mid A) = (1/6)/(1/6) = 1\).`] }
            ],
            remember: [R`\(P(A \mid B) = P(A \cap B)/P(B)\), needs \(P(B) &gt; 0\). ✍️`, R`Multiplication rule: \(P(A \cap B) = P(A \mid B)P(B)\).`, R`\(P(A \mid B)\) and \(P(B \mid A)\) are usually different.`],
            check: [
              Q(R`\(P(A \cap B) = 0.12\), \(P(B) = 0.4\). \(P(A \mid B) = ?\)`, "0.3", ["0.048", "0.12", "0.52"], R`\(0.12/0.4\).`),
              TF(R`\(P(A \mid B)\) is defined only when \(P(B) &gt; 0\).`, true, R`Otherwise you divide by zero.`),
              TF(R`\(P(A \mid B) = P(B \mid A)\) for all events \(A, B\).`, false, R`Same numerator, different denominators \(P(B)\) vs \(P(A)\).`),
              Q(R`\(P(A) = 0.5\), \(P(B \mid A) = 0.4\). \(P(A \cap B) = ?\)`, "0.2", ["0.9", "0.8", "0.1"], R`Multiplication rule: \(P(B \mid A)P(A)\).`)
            ] },

          { id: "independence", title: "Independent events", goal: "State independence and never confuse it with mutual exclusion.",
            pages: [
              { title: "Knowing B doesn't change A", fig: { type: "vs", items: [["Independent", R`<p>\(P(A \cap B) = P(A)P(B)\)</p><p>The overlap is <b>nonzero</b> (if both have positive probability).</p>`], ["Mutually exclusive", R`<p>\(A \cap B = \varnothing\), so \(P(A \cap B) = 0\)</p><p>If one happens, the other <b>cannot</b>: very dependent!</p>`]] },
                html: h.def("Independent events", R`\(A, B \subseteq S\) are independent if \(P(A \mid B) = P(A)\) and \(P(B \mid A) = P(B)\), which leads to \[P(A \cap B) = P(A)\,P(B).\] (The product form is the standard definition; it also works when a probability is 0.)`) +
                  R`<p>Picture: \(A \cap B\) takes up the same share of \(B\) as \(A\) takes of \(S\): \(\dfrac{P(A \cap B)}{P(B)} = \dfrac{P(A)}{P(S)} = \dfrac{P(A)}{1}\).</p>` +
                  h.trap(R`<b>Independence ≠ mutual exclusion.</b> If \(P(A), P(B) &gt; 0\), independent \(A, B\) are <b>not</b> mutually exclusive, because \(P(A \cap B) = P(A)P(B) &gt; 0\). And disjoint events with positive probabilities are dependent: knowing \(A\) happened tells you \(B\) didn't.`) }
            ],
            remember: [R`Independent: \(P(A \cap B) = P(A)P(B)\) (equivalently \(P(A \mid B) = P(A)\)). ✍️`, R`Independent with \(P(A), P(B) &gt; 0\) ⇒ NOT mutually exclusive.`, R`Mutually exclusive with positive probabilities ⇒ dependent.`],
            check: [
              TF(R`If \(P(A) &gt; 0\) and \(P(B) &gt; 0\) and \(A, B\) are independent, then \(A\) and \(B\) are mutually exclusive.`, false, R`\(P(A \cap B) = P(A)P(B) &gt; 0\), so they overlap.`),
              TF(R`Two mutually exclusive events with positive probabilities are dependent.`, true, R`\(P(A \cap B) = 0 \ne P(A)P(B)\).`),
              Q(R`\(A, B\) independent, \(P(A) = 0.3\), \(P(B) = 0.5\). \(P(A \cup B) = ?\)`, "0.65", ["0.8", "0.15", "0.5"], R`\(0.3 + 0.5 - 0.3 \cdot 0.5\).`),
              Q(R`Which is the definition of independence?`, R`\(P(A \cap B) = P(A)P(B)\)`, [R`\(A \cap B = \varnothing\)`, R`\(P(A \cup B) = P(A) + P(B)\)`, R`\(P(A \mid B) = P(B \mid A)\)`], R`Product rule; disjointness is a different idea.`),
              TF(R`If \(A\) and \(B\) are independent, then \(A\) and \(B'\) are also independent.`, true, R`\(P(A \cap B') = P(A) - P(A \cap B) = P(A)(1 - P(B)) = P(A)P(B')\).`)
            ] }
        ],
        cards: [
          [R`Define: outcome, sample space, event`, R`Outcome: an elementary (indivisible) result of a random experiment. Sample space \(S\): the set of all possible outcomes. Event: any subset of \(S\).`],
          [R`Certain event and null event`, R`Certain event = \(S\). Null event = \(\varnothing\).`],
          [R`State the axioms of probability (I, II, III)`, R`I: \(0 \le P(A)\ \forall A \subseteq S\). II: \(P(S) = 1\). III: if \(A \cap B = \varnothing\) then \(P(A \cup B) = P(A) + P(B)\).`],
          [R`State Axiom IIIa (countable additivity)`, R`If \(A_1, A_2, \dots \subseteq S\) with \(A_i \cap A_j = \varnothing\ \forall i \ne j\), then \(P(\bigcup_{k=1}^\infty A_k) = \sum_{k=1}^\infty P(A_k)\).`],
          [R`Complement rule (and why)`, R`\(P(A') = 1 - P(A)\). \(A, A'\) are disjoint with union \(S\): Axioms III and II.`],
          [R`\(P(\varnothing) = ?\) and why`, R`0, because \(\varnothing = S'\) and \(P(S) = 1\).`],
          [R`Probability of a union of two events`, R`\(P(A \cup B) = P(A) + P(B) - P(A \cap B)\)`],
          [R`Monotonicity`, R`If \(A \subset B\) then \(P(A) \le P(B)\).`],
          [R`Define conditional probability`, R`\(P(A \mid B) = \dfrac{P(A \cap B)}{P(B)}\), for \(P(B) &gt; 0\).`],
          [R`Multiplication rule`, R`\(P(A \cap B) = P(A \mid B)P(B) = P(B \mid A)P(A)\).`],
          [R`Define independence of two events`, R`\(P(A \cap B) = P(A)P(B)\), equivalently \(P(A \mid B) = P(A)\) and \(P(B \mid A) = P(B)\).`],
          [R`Independent vs mutually exclusive`, R`Different. If \(P(A), P(B) &gt; 0\), independent events are NOT mutually exclusive (their intersection has probability \(P(A)P(B) &gt; 0\)).`],
          [R`Countable vs finite sample space`, R`Countable can be infinite (e.g. \(\{1, 2, 3, \dots\}\)). An interval of reals is uncountable.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "bayes", title: "Total probability and Bayes' rule", goal: "State Bayes' rule with a partition and name each term.",
            pages: [
              { title: "Partitions", fig: { type: "tiles", items: [["B₁", "", ""], ["B₂", "", ""], ["B₃", "", ""], ["…", "", ""], ["Bₙ", "", ""]], caption: "A partition: pieces that don't overlap and together cover S." },
                html: h.def("Partition", R`\(B_1, \dots, B_n\) form a partition of \(S\) if \(S = \bigcup_{k=1}^{n} B_k\) and \(B_i \cap B_j = \varnothing\) for all \(i \ne j\).`) +
                  h.thm("Total probability", R`If \(\{B_k\}\) is a partition of \(S\) and \(A \subseteq S\): \[P(A) = \sum_{k=1}^{n} P(A \mid B_k)\,P(B_k).\]`) +
                  h.why(R`\(A = \bigcup_k (A \cap B_k)\) and the pieces are disjoint (because the \(B_k\) are), so Axiom III gives \(P(A) = \sum_k P(A \cap B_k)\); then use the multiplication rule on each piece.`) },
              { title: "Bayes' rule", fig: { type: "flow", steps: ["<b>Prior</b><br>P(B_j)", "<b>× Likelihood</b><br>P(A | B_j)", "<b>÷ Evidence</b><br>P(A)", "<b>= Posterior</b><br>P(B_j | A)"] },
                html: h.thm("Bayes' rule", R`If \(\{B_k\}_{k=1}^n\) is a partition of \(S\) and \(A \subseteq S\) with \(P(A) &gt; 0\): \[P(B_j \mid A) = \frac{P(A \cap B_j)}{P(A)} = \frac{P(A \mid B_j)\,P(B_j)}{\sum_{k=1}^{n} P(A \mid B_k)\,P(B_k)}.\]`) +
                  R`<p>The short form \(P(B_j \mid A) = \dfrac{P(A \mid B_j)P(B_j)}{P(A)}\) is widely used in estimation. Names: \(P(B_j \mid A)\) = <b>posterior</b>, \(P(A \mid B_j)\) = <b>likelihood</b>, \(P(B_j)\) = <b>prior</b>, \(P(A)\) = <b>evidence</b>.</p>` +
                  h.why(R`Definition of conditional probability on top, multiplication rule to rewrite the numerator, total probability to expand the denominator. Note the numerator term is one of the terms in the denominator sum, so the posterior is never more than 1.`),
                steps: [R`<b>Problem (slides).</b> A satellite classifies patches. Prior \(P(\text{Water}) = 0.75\); likelihood \(P(\text{Green} \mid \text{Water}) = 0.1\); evidence \(P(\text{Green}) = 0.2\). Find \(P(\text{Water} \mid \text{Green})\).`, R`\(P(\text{Water} \mid \text{Green}) = \dfrac{(0.1)(0.75)}{0.2} = \dfrac{0.075}{0.2} = 0.375\).`, R`Sanity check from the slides: given the first two numbers, \(P(\text{Green})\) can't be chosen freely. \(P(\text{Green}) \ge P(\text{Green} \cap \text{Water}) = 0.075\), so e.g. \(P(\text{Green}) = 0.05\) would be impossible.`] }
            ],
            remember: [R`Partition: disjoint pieces whose union is \(S\). ✍️`, R`Total probability: \(P(A) = \sum_k P(A \mid B_k)P(B_k)\). ✍️`, R`Bayes: \(P(B_j \mid A) = \dfrac{P(A \mid B_j)P(B_j)}{\sum_k P(A \mid B_k)P(B_k)}\). ✍️`, R`Posterior = likelihood × prior / evidence.`],
            check: [
              Q(R`In Bayes' rule, \(P(A \mid B_j)\) is called the…`, "likelihood", ["prior", "posterior", "evidence"], R`Prior \(P(B_j)\), posterior \(P(B_j \mid A)\), evidence \(P(A)\).`),
              Q(R`A test: \(P(+ \mid D) = 0.9\), \(P(+ \mid D') = 0.1\), \(P(D) = 0.1\). \(P(D \mid +) = ?\)`, "0.5", ["0.9", "0.09", "0.1"], R`\(\dfrac{0.9 \cdot 0.1}{0.9 \cdot 0.1 + 0.1 \cdot 0.9} = \dfrac{0.09}{0.18}\).`),
              TF(R`For a partition, the sets \(B_k\) must be pairwise disjoint and their union must be \(S\).`, true, R`Both conditions.`),
              Q(R`Same test as above. \(P(+) = ?\)`, "0.18", ["0.09", "1.0", "0.81"], R`Total probability: \(0.9(0.1) + 0.1(0.9)\).`),
              TF(R`The denominator of Bayes' rule is obtained from the theorem of total probability.`, true, R`\(P(A) = \sum_k P(A \mid B_k)P(B_k)\).`),
              Q(R`Prior \(P(B) = 0.5\), likelihood \(P(A \mid B) = 0.2\). Which evidence \(P(A)\) is impossible?`, "0.05", ["0.1", "0.5", "0.3"], R`\(P(A) \ge P(A \cap B) = 0.2 \times 0.5 = 0.1\).`)
            ] },

          { id: "binomial", title: "Bernoulli trials and the binomial law", goal: "State the binomial probability law and explain each factor.",
            pages: [
              { title: "One Bernoulli trial, then n of them", fig: { type: "plot", x: [-0.5, 5.5], y: [0, 0.36], fns: [{ f: function (k) { var c = [1, 5, 10, 10, 5, 1][k]; return c * Math.pow(0.5, 5); }, stem: true, from: 0, to: 5, label: "" }], xticks: [0, 1, 2, 3, 4, 5], yticks: [[0, "0"], [0.15625, "5/32"], [0.3125, "10/32"]], xl: "k", yl: "P₅(k), p = ½", caption: "Binomial law for n = 5, p = 0.5." },
                html: h.def("Bernoulli trial", R`A single trial of an experiment whose only outcomes are "success" and "failure" (or \(\{0, 1\}\)), with \(p = P(\text{success})\).`) +
                  h.thm("Binomial probability law", R`If \(p = P(\text{success})\), the probability of \(k\) successes in \(n\) <b>independent</b> Bernoulli trials is \[P_n(k) = \binom{n}{k} p^k (1 - p)^{n - k}, \qquad k = 0, 1, \dots, n.\]`) +
                  h.why(R`Any one specific sequence with \(k\) successes and \(n - k\) failures has probability \(p^k(1-p)^{n-k}\) (independence → multiply). There are \(\binom{n}{k}\) such sequences (ways to choose which \(k\) trials succeed), and they are disjoint, so add them up. <br>Example \(n = 3\): \(P[k=1] = P[\{TTH, THT, HTT\}] = 3p(1-p)^2\).`),
                steps: [R`<b>Problem (slides).</b> Fair coin, \(p = 0.5\). \(P(3 \text{ heads in 5 tosses})\)?`, R`\(P_5(3) = \binom{5}{3}(0.5)^3(0.5)^2 = \dfrac{5!}{3!\,2!}(0.125)(0.25)\).`, R`\(= 10 \times 0.03125 = 0.3125\).`] }
            ],
            remember: [R`Bernoulli trial: only success/failure, \(P(\text{success}) = p\). ✍️`, R`Binomial law: \(P_n(k) = \binom{n}{k}p^k(1-p)^{n-k}\), \(k = 0..n\), for \(n\) independent trials. ✍️`, R`\(\binom{n}{k}\) = ways to place \(k\) successes; \(p^k\) = their probability; \((1-p)^{n-k}\) = the failures.`],
            check: [
              Q(R`\(P(\text{exactly 2 heads in 4 fair tosses}) = ?\)`, R`\(6/16 = 3/8\)`, [R`\(1/2\)`, R`\(4/16\)`, R`\(1/16\)`], R`\(\binom42 (1/2)^4 = 6/16\).`),
              Q(R`In \(\binom{n}{k}p^k(1-p)^{n-k}\), the factor \(\binom{n}{k}\) counts…`, R`the number of ways to get \(k\) successes in \(n\) trials`, [R`the probability of \(k\) successes`, R`the number of failures`, R`the number of trials`], R`Which \(k\) of the \(n\) positions are successes.`),
              TF(R`The binomial law requires the \(n\) trials to be independent.`, true, R`Independence lets us multiply the per-trial probabilities.`),
              Q(R`\(n = 3\), success prob \(p\). \(P(\text{exactly 2 successes}) = ?\)`, R`\(3p^2(1-p)\)`, [R`\(p^2(1-p)\)`, R`\(3p(1-p)^2\)`, R`\(2p^2\)`], R`Sequences SSF, SFS, FSS.`),
              Q(R`\(P(\text{no success in } n \text{ trials}) = ?\)`, R`\((1-p)^n\)`, [R`\(1 - p^n\)`, R`\(np\)`, R`\(0\)`], R`\(k = 0\): \(\binom n0 = 1\).`)
            ] },

          { id: "multinomial", title: "The multinomial law", goal: "State it and see the binomial as the m = 2 case.",
            pages: [
              { title: "More than two outcomes per trial", fig: { type: "tiles", items: [["B₁", "P₁", "r₁ times"], ["B₂", "P₂", "r₂ times"], ["…", "", ""], ["B_m", "P_m", "r_m times"]], caption: "r₁ + r₂ + … + r_m = n" },
                html: h.thm("Multinomial probability law", R`If \(\{B_k\}_{k=1}^m\) is a partition of \(S\), \(P_k = P(B_k)\), and \(r_k\) = number of times \(B_k\) occurs in \(n\) independent trials (\(r_1 + \dots + r_m = n\)), then \[P(r_1, r_2, \dots, r_m) = \frac{n!}{r_1!\,r_2! \cdots r_m!}\,P_1^{r_1}P_2^{r_2}\cdots P_m^{r_m}.\]`) +
                  R`<p>The <b>binomial law is the \(m = 2\) case</b>: \(\frac{n!}{k!(n-k)!}p^k(1-p)^{n-k}\).</p>` +
                  h.why(R`Same logic as the binomial: one particular sequence has probability \(\prod P_k^{r_k}\); the multinomial coefficient \(\frac{n!}{r_1! \cdots r_m!}\) counts the arrangements of \(n\) items with \(r_1\) of type 1, \(r_2\) of type 2, and so on.`),
                steps: [R`<b>Problem (slides).</b> A fair die is rolled 20 times. P(2 ones, 5 twos, 6 threes, 2 fours, 0 fives, 5 sixes)?`, R`Check counts: \(2 + 5 + 6 + 2 + 0 + 5 = 20\) ✓.`, R`\(P = \dfrac{20!}{2!\,5!\,6!\,2!\,0!\,5!}\,(1/6)^{20}\) (all \(P_k = 1/6\), and \(0! = 1\)).`] }
            ],
            remember: [R`Multinomial: \(P(r_1..r_m) = \dfrac{n!}{r_1! \cdots r_m!}P_1^{r_1}\cdots P_m^{r_m}\), \(\sum r_k = n\). ✍️`, R`Binomial = multinomial with \(m = 2\).`],
            check: [
              Q(R`The binomial law is the multinomial law with…`, R`\(m = 2\)`, [R`\(m = 1\)`, R`\(n = 2\)`, R`\(r_k = 1\) for all \(k\)`], R`Two outcome types: success and failure.`),
              Q(R`3 rolls of a fair die. P(one 1, one 2, one 3)?`, R`\(3!/6^3 = 1/36\)`, [R`\(1/216\)`, R`\(3/216\)`, R`\(1/6\)`], R`\(\frac{3!}{1!1!1!0!0!0!}(1/6)^3 = 6/216\).`),
              TF(R`In the multinomial law the \(r_k\) must add up to \(n\).`, true, R`Every trial lands in exactly one \(B_k\).`),
              TF(R`The multinomial law needs the sets \(B_k\) to form a partition of \(S\).`, true, R`Each trial's outcome must fall in exactly one category.`)
            ] }
        ],
        cards: [
          [R`Define a partition of \(S\)`, R`\(B_1..B_n\) with \(S = \bigcup_k B_k\) and \(B_i \cap B_j = \varnothing\ \forall i \ne j\).`],
          [R`Theorem of total probability`, R`For a partition \(\{B_k\}\): \(P(A) = \sum_k P(A \mid B_k)P(B_k)\).`],
          [R`State Bayes' rule (partition form)`, R`\(P(B_j \mid A) = \dfrac{P(A \mid B_j)P(B_j)}{\sum_{k=1}^n P(A \mid B_k)P(B_k)}\)`],
          [R`Bayes: name the four terms`, R`\(P(B_j \mid A)\) posterior; \(P(A \mid B_j)\) likelihood; \(P(B_j)\) prior; \(P(A)\) evidence.`],
          [R`Why does the total-probability proof work?`, R`\(A = \bigcup_k (A \cap B_k)\), pieces disjoint because the \(B_k\) are; add (Axiom III), then multiplication rule.`],
          [R`Define a Bernoulli trial`, R`One trial whose only outcomes are success / failure (1/0), with \(P(\text{success}) = p\).`],
          [R`State the binomial probability law`, R`\(P_n(k) = \binom{n}{k}p^k(1-p)^{n-k}\), \(k = 0, 1, \dots, n\): probability of \(k\) successes in \(n\) independent Bernoulli trials.`],
          [R`Logic of the binomial law`, R`\(\binom nk\) = number of ways to get \(k\) successes in \(n\) attempts; \(p^k\) = prob of the \(k\) successes; \((1-p)^{n-k}\) = prob of the \(n - k\) failures.`],
          [R`State the multinomial probability law`, R`\(P(r_1, \dots, r_m) = \dfrac{n!}{r_1! \cdots r_m!}P_1^{r_1}\cdots P_m^{r_m}\), \(P_k = P(B_k)\), \(\{B_k\}\) a partition, \(\sum r_k = n\).`],
          [R`\(\binom{n}{k}\) formula`, R`\(\dfrac{n!}{k!\,(n-k)!}\)`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "interpret", title: "Two interpretations; why Axiom IIIa", goal: "Frequentist vs axiomatic, and why finite additivity isn't enough.",
            pages: [
              { title: "Frequentist vs axiomatic", fig: { type: "vs", items: [["Frequentist", R`<p>Probability = long-run relative frequency:</p>\[P_k = \lim_{n \to \infty} \frac{N_k(n)}{n}\]<p>\(N_k(n)\) = number of times outcome \(k\) occurs in \(n\) trials.</p>`], ["Axiomatic", R`<p>Probabilities are <b>numerical values</b> assigned to outcomes/events so that the <b>axioms</b> hold: non-negative, sum to 1 over \(S\), additive for mutually exclusive events.</p>`]] },
                html: R`<p>The axiomatic approach is what all the math in this course rests on. The frequentist limit is a <b>result</b> you'll prove later (the law of large numbers), not a definition you need.</p>` },
              { title: "Why IIIa is needed for infinite S", fig: { type: "flow", steps: ["Axiom III", "by induction: any <b>finite</b> union of disjoint sets", "gives only \\(\\lim_{n\\to\\infty} P(\\bigcup_{k=1}^n A_k)\\)", "which may not equal \\(P(\\bigcup_{k=1}^\\infty A_k)\\)"] },
                html: R`<p>Axiom III (applied repeatedly) only covers <b>finite</b> unions. For an infinite sequence of disjoint events it lets you evaluate \(\lim_{n \to \infty} P(\bigcup_{k=1}^{n} A_k)\), which may not equal \(P(\bigcup_{k=1}^{\infty} A_k)\). So for infinite sample spaces Axiom III is replaced by <b>IIIa</b> (countable additivity), which asserts the infinite sum directly.</p>` }
            ],
            remember: [R`Frequentist: \(P_k = \lim_{n\to\infty} N_k(n)/n\). Axiomatic: any assignment satisfying the axioms.`, R`Axiom III handles finite unions only; IIIa (countable additivity) is needed for infinite sample spaces.`],
            check: [
              Q(R`In the frequentist interpretation, \(P_k\) is…`, R`\(\lim_{n\to\infty} N_k(n)/n\)`, [R`\(N_k(n)/n\) for \(n = 100\)`, R`any number satisfying the axioms`, R`\(1/K\) for \(K\) outcomes`], R`Long-run relative frequency.`),
              TF(R`Axiom III, applied repeatedly, is enough to handle countably infinite unions of disjoint events.`, false, R`It only gives finite unions; IIIa is needed.`),
              TF(R`In the axiomatic approach, probabilities of mutually exclusive events are additive.`, true, R`That's Axiom III.`)
            ] },

          { id: "inclusion", title: "Inclusion–exclusion and independence of many events", goal: "Union of n events; what 'mutually independent' requires.",
            pages: [
              { title: "Union of n events", fig: { type: "venn", sets: ["A", "B", "C"], shade: ["A", "B", "C"], caption: "Add singles, subtract pairs, add triples, …" },
                html: h.F(R`P\Big(\bigcup_{k=1}^{n} A_k\Big) = \sum_{j} P(A_j) - \sum_{j &lt; k} P(A_j \cap A_k) + \sum_{j &lt; k &lt; l} P(A_j \cap A_k \cap A_l) - \cdots + (-1)^{n+1} P(A_1 \cap \dots \cap A_n)`) +
                  R`<p><b>Subtract even-numbered combinations, add odd-numbered ones.</b> For three events:</p>` +
                  h.F(R`P(A \cup B \cup C) = P(A) + P(B) + P(C) - P(AB) - P(AC) - P(BC) + P(ABC)`) +
                  h.why(R`Count how many times a point in exactly \(m\) of the sets is counted: \(\binom m1 - \binom m2 + \binom m3 - \dots = 1 - (1-1)^m = 1\). So every point of the union is counted exactly once.`) },
              { title: "Three or more independent events (standard teaching)", fig: { type: "tiles", items: [["pairs", "P(AB) = P(A)P(B), …", "all 3 pairs"], ["triple", "P(ABC) = P(A)P(B)P(C)", "also needed"]] },
                html: R`<p>Not on the slides, but standard: \(A, B, C\) are <b>mutually independent</b> if every pair factors <b>and</b> \(P(A \cap B \cap C) = P(A)P(B)P(C)\). In general, every sub-collection must factor. Pairwise independence alone is <b>not</b> enough.</p>
                <p>Example: toss two fair coins. \(A\) = first is H, \(B\) = second is H, \(C\) = both the same. Each pair is independent (all intersections have probability 1/4), but \(P(A \cap B \cap C) = 1/4 \ne 1/8\).</p>` }
            ],
            remember: [R`Inclusion–exclusion: add odd-sized intersections, subtract even-sized ones; last term \((-1)^{n+1}P(A_1 \cap \dots \cap A_n)\).`, R`Mutual independence: every sub-collection factors. Pairwise isn't enough (standard teaching).`],
            check: [
              Q(R`\(P(A) = P(B) = P(C) = 0.5\), every pairwise intersection 0.2, triple 0.1. \(P(A \cup B \cup C) = ?\)`, "1.0", ["1.5", "0.9", "0.8"], R`\(1.5 - 0.6 + 0.1\).`),
              TF(R`Pairwise independence of A, B, C implies \(P(A \cap B \cap C) = P(A)P(B)P(C)\).`, false, R`Two-coin counterexample: pairs factor, the triple doesn't.`),
              Q(R`In inclusion–exclusion for \(n\) events, the sign of the term with all \(n\) sets is…`, R`\((-1)^{n+1}\)`, [R`always \(+\)`, R`always \(-\)`, R`\((-1)^n\)`], R`Odd-numbered combinations are added.`)
            ] }
        ],
        cards: [
          [R`Frequentist definition of probability`, R`\(P_k = \lim_{n \to \infty} N_k(n)/n\), with \(N_k(n)\) = number of times outcome \(k\) occurs in \(n\) trials.`],
          [R`Axiomatic approach (three properties)`, R`Probabilities are numbers assigned to events so that: all are non-negative; they sum to 1 over \(S\); probabilities of mutually exclusive events add.`],
          [R`Why is Axiom IIIa needed?`, R`Axiom III only reaches finite unions: it gives \(\lim_n P(\bigcup_{k=1}^n A_k)\), which may not equal \(P(\bigcup_{k=1}^\infty A_k)\).`],
          [R`Inclusion–exclusion for 3 events`, R`\(P(A \cup B \cup C) = P(A)+P(B)+P(C) - P(AB)-P(AC)-P(BC) + P(ABC)\)`],
          [R`Mutual independence of \(A, B, C\)`, R`Each pair factors AND \(P(ABC) = P(A)P(B)P(C)\) (standard teaching).`]
        ]
      }
    }
  });
})();
