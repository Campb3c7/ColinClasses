/* DIP Lecture 9: Image compression (lecture9.pdf, G&W ch. 8).
   T1: lossless vs lossy, compression ratio and relative redundancy, the three redundancies,
       information and entropy (with the 4×8 example), Huffman coding.
   T2: coding redundancy (fixed vs variable length), run-length coding, the compression model + fidelity
       criteria, transform coding and the DCT, JPEG.
   T3: second-order entropy, psychovisual quantization, JPEG modes and coding systems.
   Slide fix: the JPEG YUV formula on the slide has V = ... − 0.813·B; the standard coefficient is −0.0813.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function lg(p) { return Math.log(p) / Math.LN2; }
  function ent(ps) { return -ps.reduce(function (s, p) { return s + (p > 0 ? p * lg(p) : 0); }, 0); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  var HUF = [0.4, 0.3, 0.1, 0.1, 0.06, 0.04], HUFL = [1, 2, 3, 4, 5, 5];
  var HUFH = ent(HUF), HUFLAVG = HUF.reduce(function (s, p, i) { return s + p * HUFL[i]; }, 0);
  var CR = [0.19, 0.25, 0.21, 0.16, 0.08, 0.06, 0.03, 0.02], CRL2 = [2, 2, 2, 3, 4, 5, 6, 6];
  var CRL = CR.reduce(function (s, p, i) { return s + p * CRL2[i]; }, 0);
  var ZZ = (function () { var g = [], i, j, k = 0; for (i = 0; i < 8; i += 1) g.push([0, 0, 0, 0, 0, 0, 0, 0]); for (var s = 0; s < 15; s += 1) { var cells = []; for (i = 0; i < 8; i += 1) { j = s - i; if (j >= 0 && j < 8) cells.push([i, j]); } if (s % 2 === 0) cells.reverse(); cells.forEach(function (c) { g[c[0]][c[1]] = k; k += 1; }); } return g; })();

  Course.lecture("dip", {
    id: "l9", n: 9, title: "Image compression",
    blurb: "Compression ratio and redundancy, entropy, Huffman and run-length coding, fidelity criteria, transform coding with the DCT, and JPEG.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "basics", title: "Lossless vs lossy, ratio, the three redundancies", goal: "Compute C_R and R_D, and name the three kinds of redundancy.",
            pages: [
              { title: "Goal and the trade-off", fig: { type: "vs", items: [["Lossless", R`<p>Information preserving: the original is recovered <b>exactly</b>.</p><p><b>Low</b> compression ratios.</p>`], ["Lossy", R`<p>Some information is <b>lost</b> (can't be undone).</p><p><b>High</b> compression ratios.</p>`]] },
                html: R`<p>The goal of image compression is to <b>reduce the amount of data</b> needed to represent a digital image, by removing <b>redundancy</b>. The trade-off: <b>information loss vs compression ratio</b>.</p>` +
                  h.F(R`C_R = \frac{n_1}{n_2} \qquad R_D = 1 - \frac{1}{C_R}`) +
                  R`<p>\(n_1\), \(n_2\) = the number of information-carrying units (bits) in the original and compressed data sets. \(R_D\) = the <b>relative data redundancy</b> of the first data set.</p>`,
                steps: [R`\(C_R = 10\) (10:1): \(R_D = 1 - 1/10 = 0.9\). <b>90%</b> of the original data is redundant.`, R`\(n_2 = n_1\): \(C_R = 1\), \(R_D = 0\) (no redundancy).`, R`\(n_2 \ll n_1\): \(C_R \to \infty\), \(R_D \to 1\) (highly redundant).`] },
              { title: "Three kinds of redundancy", fig: { type: "tiles", items: [["01", "Coding", "inefficient code words (e.g. fixed 8 bits for every level)"], ["▦▦", "Interpixel", "neighbors are correlated, so pixels are predictable (spatial and temporal)"], ["👁", "Psychovisual", "information the eye doesn't notice"]] },
                html: R`<ul><li><b>Coding redundancy</b>: from inefficient codes. A <b>code</b> is a list of symbols; a <b>code word</b> is a sequence of symbols representing a piece of information (e.g. a gray level); <b>code word length</b> = number of symbols in it (fixed or variable).</li><li><b>Interpixel redundancy</b>: a pixel value can be reasonably <b>predicted from its neighbors</b>. Spatial (within an image) and temporal (between video frames).</li><li><b>Psychovisual redundancy</b>: the eye is more sensitive to low frequencies than high; data that is perceptually insignificant can be discarded.</li></ul><p>Compression removes one or more of these.</p>` +
                  h.note(R`\(C_R = n_1/n_2\), \(R_D = 1 - 1/C_R\). Redundancies: coding, interpixel, psychovisual.`) }
            ],
            remember: [R`Lossless: exact, low ratio. Lossy: information lost, high ratio.`, R`\(C_R = n_1/n_2\); \(R_D = 1 - 1/C_R\). 10:1 → 90% redundant. 📝`, R`Coding (inefficient codes), interpixel (correlated neighbors), psychovisual (what the eye ignores).`],
            check: [
              Q(R`An image of 1,000,000 bits compresses to 250,000 bits. \(C_R\) = ?`, "4", ["0.25", "750,000", "0.75"], R`\(n_1/n_2\).`),
              Q(R`Same image. Relative data redundancy \(R_D\) = ?`, "0.75", ["0.25", "4", "0.8"], R`\(1 - 1/4\).`),
              TF(R`Lossless compression generally achieves higher compression ratios than lossy compression.`, false, "Lossy gets the high ratios by throwing information away."),
              Q(R`Which redundancy comes from pixels being predictable from their neighbors?`, "Interpixel", ["Coding", "Psychovisual", "Spectral"], "Neighboring pixels are correlated."),
              Q(R`Discarding detail the eye can't see removes which redundancy?`, "Psychovisual", ["Coding", "Interpixel", "Temporal"], "Perceptually insignificant data."),
              TF(R`If \(C_R = 1\), the relative redundancy is 0.`, true, R`\(1 - 1/1 = 0\).`)
            ] },

          { id: "entropy", title: "Information and entropy", goal: "Compute H in bits/pixel and the redundancy L_avg − H.",
            pages: [
              { title: "Information is surprise", fig: { type: "plot", x: [0.01, 1], y: [0, 7], xl: "P(E)", yl: "I(E) bits", fns: [{ f: function (p) { return -lg(p); }, label: "−log₂ P", lx: 0.12 }], pts: [[0.5, 1, "P = ½ → 1 bit"], [0.125, 3, "⅛ → 3 bits"]] },
                html: R`<p><b>Data</b> and <b>information</b> are not the same: data is the means by which information is conveyed, and the same information can be carried by different amounts of data. Information is tied to <b>uncertainty</b>. A random event \(E\) with probability \(P(E)\) carries</p>` +
                  h.F(R`I(E) = \log\frac{1}{P(E)} = -\log P(E) \qquad (\text{bits when the log is base 2})`) +
                  R`<p>A certain event (\(P = 1\)) carries 0 information. For a pixel with gray level \(r_k\), assuming statistically independent pixels, \(I(r_k) = -\log P(r_k)\).</p>` },
              { title: "Entropy = average information", fig: { type: "grid", rows: [[21, 21, 21, 95, 169, 243, 243, 243], [21, 21, 21, 95, 169, 243, 243, 243], [21, 21, 21, 95, 169, 243, 243, 243], [21, 21, 21, 95, 169, 243, 243, 243]], small: true, caption: "The slides' 4×8, 8-bit image." },
                html: h.F(R`H = \sum_{k=0}^{L-1} I(r_k)P(r_k) = -\sum_{k=0}^{L-1} P(r_k)\log_2 P(r_k) \quad \text{bits/pixel}`) +
                  R`<p>\(H\) is the <b>average information per pixel</b>: the minimum average number of bits per pixel any code can achieve (for independent pixels). Redundancy = average code length minus entropy:</p>` +
                  h.F(R`R = L_{avg} - H, \qquad L_{avg} = \sum_k l(r_k)P(r_k)`),
                steps: [R`Counts: 21 → 12, 95 → 4, 169 → 4, 243 → 12 (32 pixels). Probabilities 3/8, 1/8, 1/8, 3/8.`, R`\(H = -[2 \cdot \tfrac38\log_2\tfrac38 + 2 \cdot \tfrac18\log_2\tfrac18] = 2 \cdot 0.375 \cdot 1.415 + 2 \cdot 0.125 \cdot 3\).`, R`\(= 1.061 + 0.75 = ` + r2(ent([3 / 8, 1 / 8, 1 / 8, 3 / 8])) + R`\) bits/pixel.`, R`It's stored with 8 bits/pixel, so \(R = 8 - 1.81 = 6.19\) bits/pixel of coding redundancy.`] },
              { title: "Estimating H is not easy", fig: { type: "tiles", items: [["1.81", "1st-order estimate", "single-pixel histogram"], ["1.25", "2nd-order estimate", "pairs of pixels, per pixel"], ["gap", "interpixel redundancy", "a transform/mapping can remove it"]] },
                html: R`<p>The histogram-based value is only a <b>first-order</b> estimate. A <b>second-order</b> estimate uses the relative frequencies of pixel <b>blocks</b> (pairs): for this image the pairs (21,21) and (243,243) appear 8 times each and (21,95), (95,169), (169,243), (243,21) 4 times each (32 pairs, wrapping each row into the next), giving 2.5 bits/pair = <b>1.25 bits/pixel</b>.</p>` +
                  h.key(R`A difference between first-order and higher-order entropy estimates shows <b>interpixel redundancy</b>: you need a transformation (e.g. differences, run lengths) to exploit it.`) }
            ],
            remember: [R`\(I(E) = -\log_2 P(E)\) bits. Certain event = 0 information. 📝`, R`\(H = -\sum P(r_k)\log_2 P(r_k)\) bits/pixel; \(R = L_{avg} - H\). 📝`, R`Slide example: H = 1.81, R = 8 − 1.81 = 6.19 bits/pixel. 2nd-order estimate lower → interpixel redundancy.`],
            check: [
              Q(R`An event has probability 1/16. Its information content is…`, "4 bits", ["16 bits", "0.0625 bits", "2 bits"], R`\(-\log_2(1/16) = 4\).`),
              Q(R`Four gray levels, each with probability 1/4. Entropy?`, "2 bits/pixel", ["4 bits/pixel", "1 bit/pixel", "0.25 bits/pixel"], R`\(-4 \cdot \frac14 \log_2 \frac14 = 2\).`),
              Q(R`Probabilities 1/2, 1/4, 1/4. Entropy?`, "1.5 bits/pixel", ["1 bit/pixel", "2 bits/pixel", "1.58 bits/pixel"], R`\(\frac12 \cdot 1 + \frac14 \cdot 2 + \frac14 \cdot 2\).`),
              TF(R`An image whose pixels all have the same value has entropy 0.`, true, "P = 1, log 1 = 0: no uncertainty."),
              TF(R`Data and information are synonymous: more data always means more information.`, false, "The same information can be represented with different amounts of data."),
              Q(R`An 8-bit image has entropy 3 bits/pixel. Its coding redundancy R = L_avg − H is…`, "5 bits/pixel", ["3 bits/pixel", "11 bits/pixel", "2.67"], "8 − 3.")
            ] },

          { id: "huffman", title: "Huffman coding", goal: "Build a Huffman code by source reductions and compute L_avg.",
            pages: [
              { title: "What Huffman coding is", fig: { type: "tiles", items: [["var", "variable length", "short codes for likely symbols"], ["1:1", "one-to-one", "each symbol ↔ one code word"], ["opt", "optimal", "minimum L_avg for symbol-by-symbol coding"]] },
                html: R`<ul><li>A <b>variable-length</b> coding technique (removes <b>coding redundancy</b>).</li><li>Source symbols (pixel values) are encoded <b>one at a time</b>, with a <b>one-to-one</b> correspondence between symbols and code words.</li><li><b>Optimal</b>: minimizes the average code word length per source symbol.</li><li>Needs <b>prior information</b>: the symbol <b>probabilities</b> (the histogram).</li><li>It's a <b>prefix code</b> (no code word is the start of another), so it decodes uniquely, left to right.</li></ul>` },
              { title: "The algorithm: reduce, then assign", fig: { type: "grid", small: true, colLabels: ["Symbol", "P", "Red. 1", "Red. 2", "Red. 3", "Red. 4", "Code"], rows: [["a₂", "0.4", "0.4", "0.4", "0.4", "0.6 (0)", "1"], ["a₆", "0.3", "0.3", "0.3", "0.3 (00)", "0.4 (1)", "00"], ["a₁", "0.1", "0.1", "0.2 (010)", "0.3 (01)", "", "011"], ["a₄", "0.1", "0.1 (0100)", "0.1 (011)", "", "", "0100"], ["a₃", "0.06", "0.1 (0101)", "", "", "", "01010"], ["a₅", "0.04", "", "", "", "", "01011"]], hi: { "4,4": "a", "5,4": "a" } },
                html: R`<ol><li><b>Source reduction</b>: sort the probabilities; add the <b>two smallest</b> into one compound symbol; re-sort; repeat until 2 symbols remain.</li><li><b>Code assignment</b>: give the last two symbols 0 and 1; work <b>backwards</b>: each compound symbol's code is split by appending 0 and 1 for the two symbols it was made from.</li></ol>`,
                steps: [R`Reductions: 0.04 + 0.06 = 0.1 → 0.1 + 0.1 = 0.2 → 0.1 + 0.2 = 0.3 → 0.3 + 0.3 = 0.6 → left with 0.6 and 0.4.`, R`Assign: 0.6 → 0, 0.4 (a₂) → <b>1</b>.`, R`0.6 came from 0.3 (a₆) and 0.3 (compound): a₆ → <b>00</b>, compound → 01.`, R`01 came from 0.1 (a₁) and 0.2: a₁ → <b>011</b>, 0.2 → 010. 010 came from 0.1 (a₄) and 0.1: a₄ → <b>0100</b>, compound → 0101 → a₃ <b>01010</b>, a₅ <b>01011</b>.`, R`\(L_{avg} = 0.4(1) + 0.3(2) + 0.1(3) + 0.1(4) + 0.06(5) + 0.04(5) = ` + r2(HUFLAVG) + R`\) bits/symbol. Entropy \(H = ` + r2(HUFH) + R`\), so the code is \(` + r2(HUFH) + "/" + r2(HUFLAVG) + " = " + r3(HUFH / HUFLAVG) + R`\) efficient. A fixed code for 6 symbols needs 3 bits.`] },
              { title: "Practice: four symbols", fig: { type: "grid", colLabels: ["Symbol", "P", "Code", "Length"], rows: [["A", "0.4", "?", "?"], ["B", "0.3", "?", "?"], ["C", "0.2", "?", "?"], ["D", "0.1", "?", "?"]] },
                html: R`<p>Try it before reading the steps.</p>`,
                steps: [R`Reduce: 0.1 + 0.2 = 0.3 → {0.4, 0.3, 0.3}. Then 0.3 + 0.3 = 0.6 → {0.6, 0.4}.`, R`Assign: 0.6 → 0, A (0.4) → 1. 0.6 splits into B → 00 and (C, D) → 01. (C, D) splits into C → 010 and D → 011.`, R`\(L_{avg} = 0.4 + 0.6 + 0.6 + 0.3 = 1.9\) bits/symbol vs 2 bits fixed: \(C_R = 2/1.9 \approx 1.05\).`, R`\(H = ` + r2(ent([0.4, 0.3, 0.2, 0.1])) + R`\) bits. Ties can change the exact code words, but never \(L_{avg}\). Codes: A 1, B 00, C 010, D 011.`] }
            ],
            remember: [R`Huffman: variable length, one symbol at a time, one-to-one, optimal, prefix code; needs the probabilities. 📝`, R`Reduce: merge the two smallest until two are left. Assign: 0/1 backwards. 📝`, R`Slide example: codes 1, 00, 011, 0100, 01010, 01011; \(L_{avg}\) = 2.2 bits (H ≈ 2.14).`],
            check: [
              Q(R`Huffman coding removes mainly which redundancy?`, "Coding redundancy", ["Interpixel redundancy", "Psychovisual redundancy", "Temporal redundancy"], "It replaces fixed-length codes with shorter average-length codes."),
              Q(R`What prior information does Huffman coding need?`, "The symbol probabilities", ["The image size only", "The DCT coefficients", "The neighbors of each pixel"], "The histogram drives the source reductions."),
              Q(R`Probabilities 0.5, 0.25, 0.125, 0.125. Huffman \(L_{avg}\)?`, "1.75 bits", ["2 bits", "1.5 bits", "2.25 bits"], "Lengths 1, 2, 3, 3: 0.5 + 0.5 + 0.375 + 0.375."),
              TF(R`In a Huffman code, the most probable symbol gets the longest code word.`, false, "It gets the shortest."),
              TF(R`Huffman source reduction repeatedly combines the two lowest-probability symbols.`, true, "Then re-sorts."),
              TF(R`A Huffman code is a prefix code, so it can be decoded without separators between code words.`, true, "No code word is the beginning of another.")
            ] }
        ],
        cards: [
          [R`Compression ratio and relative redundancy`, R`\(C_R = n_1/n_2\); \(R_D = 1 - 1/C_R\)`],
          [R`Lossless vs lossy`, R`Lossless: exact, low ratio. Lossy: information lost, high ratio.`],
          [R`Three types of redundancy`, R`Coding, interpixel (spatial/temporal), psychovisual.`],
          [R`Information of an event`, R`\(I(E) = -\log_2 P(E)\) bits.`],
          [R`Entropy of an image`, R`\(H = -\sum_k P(r_k)\log_2 P(r_k)\) bits/pixel.`],
          [R`Coding redundancy in bits/pixel`, R`\(R = L_{avg} - H\)`],
          [R`Average code length`, R`\(L_{avg} = \sum_k l(r_k)P(r_k)\)`],
          [R`Huffman source reduction`, R`Merge the two lowest probabilities, re-sort, repeat until 2 remain.`],
          [R`Huffman code assignment`, R`Last two get 0 and 1; split compounds backwards by appending 0/1.`],
          [R`Huffman properties`, R`Variable length, symbol by symbol, one-to-one, optimal, prefix code; needs probabilities.`],
          [R`Slide Huffman example L_avg`, R`2.2 bits/symbol (probabilities 0.4, 0.3, 0.1, 0.1, 0.06, 0.04).`],
          [R`What does a gap between 1st- and 2nd-order entropy estimates mean?`, R`Interpixel redundancy is present.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "codered", title: "Coding redundancy: fixed vs variable length", goal: "Compute L_avg, C_R and R_D for two codes.",
            pages: [
              { title: "The classic 8-level example", fig: { type: "grid", small: true, colLabels: ["r_k", "p(r_k)", "Code 1", "l₁", "Code 2", "l₂"], rows: [["0", "0.19", "000", 3, "11", 2], ["1/7", "0.25", "001", 3, "01", 2], ["2/7", "0.21", "010", 3, "10", 2], ["3/7", "0.16", "011", 3, "001", 3], ["4/7", "0.08", "100", 3, "0001", 4], ["5/7", "0.06", "101", 3, "00001", 5], ["6/7", "0.03", "110", 3, "000001", 6], ["1", "0.02", "111", 3, "000000", 6]] },
                html: R`<p>Code 1 is the natural 3-bit binary code: \(L_{avg} = 3\) bits. Code 2 (variable length, G&W's table) gives shorter words to likely levels.</p>`,
                steps: [R`\(L_{avg,2} = 0.19(2) + 0.25(2) + 0.21(2) + 0.16(3) + 0.08(4) + 0.06(5) + 0.03(6) + 0.02(6)\).`, R`\(= 0.38 + 0.5 + 0.42 + 0.48 + 0.32 + 0.3 + 0.18 + 0.12 = ` + r2(CRL) + R`\) bits/pixel.`, R`\(C_R = 3/` + r2(CRL) + " \\approx " + r2(3 / CRL) + R`\). \(R_D = 1 - 1/` + r2(3 / CRL) + " \\approx " + r3(1 - CRL / 3) + R`\): about 10% of code 1's data is redundant.`] },
              { title: "Why fixed codes are redundant", fig: { type: "bars", vals: CR, labels: ["0", "1/7", "2/7", "3/7", "4/7", "5/7", "6/7", "1"], caption: "When levels aren't equally likely, equal-length code words waste bits." },
                html: R`<p>Coding redundancy appears whenever the code words don't match the probabilities: a natural binary code gives every level the same length even though some are far more common. (ASCII text is the everyday example: every letter takes 8 bits.)</p>` +
                  h.trap(R`A fixed-length code has <b>no</b> coding redundancy only when all levels are equally likely (and their number is a power of 2).`) }
            ],
            remember: [R`Fixed-length codes waste bits when probabilities differ. Variable length: short words for likely levels.`, R`Classic example: \(L_{avg}\) 3 → 2.7 bits, \(C_R \approx 1.11\), \(R_D \approx 0.099\).`],
            check: [
              Q(R`A 2-level image with p = 0.9 and 0.1 uses 1 bit/pixel. Can a symbol-by-symbol code do better than 1 bit/pixel?`, "No: each pixel still needs at least a 1-bit code word", ["Yes: Huffman gives 0.47 bits", "Yes: 0.1 bits", "Yes: 0.9 bits"], "With only two symbols, each code word is at least 1 bit; you'd need to code blocks or runs to approach H ≈ 0.47."),
              TF(R`If all 256 gray levels of an 8-bit image are equally likely, the natural 8-bit code has no coding redundancy.`, true, "H = 8 bits = L_avg."),
              Q(R`Fixed 3-bit code; variable code gives \(L_{avg}\) = 2. \(C_R\) = ?`, "1.5", ["0.67", "6", "1"], "3/2."),
              TF(R`Coding redundancy comes from correlation between neighboring pixels.`, false, "That's interpixel redundancy. Coding redundancy comes from inefficient code words.")
            ] },

          { id: "rle", title: "Run-length coding", goal: "Encode a row as (symbol, count) pairs.",
            pages: [
              { title: "Runs instead of pixels", fig: { type: "grid", rows: [[1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1]], hi: { "0,0": "b", "0,1": "b", "0,2": "b", "0,3": "b", "0,4": "b", "0,5": "c", "0,6": "c", "0,7": "c", "0,8": "c", "0,9": "c", "0,10": "c", "0,11": "a" }, caption: "→ (1, 5) (0, 6) (1, 1)" },
                html: R`<p><b>Run-length coding</b> (RLC) addresses <b>interpixel</b> redundancy: a repeating string of the same symbol (a <b>run</b>) is replaced by a pair (symbol, count).</p><ul><li>1 1 1 1 1 0 0 0 0 0 0 1 → (1, 5) (0, 6) (1, 1)</li><li>a a a b b b b b b c c → (a, 3) (b, 6) (c, 2)</li></ul><p>Each pair can be stored in two bytes (if symbol and count are 0–255), or the pairs can themselves be Huffman or arithmetic coded as new symbols. Used in fax (G3) and inside JPEG.</p>`,
                steps: [R`<b>Problem.</b> Run-length code: 7 7 7 7 2 2 9 9 9 9 9 9.`, R`(7, 4) (2, 2) (9, 6).`, R`12 bytes → 3 pairs = 6 bytes: \(C_R = 2\).`] }
            ],
            remember: [R`RLC: runs → (symbol, count). Removes interpixel redundancy. 📝`, R`Pairs stored in 2 bytes or Huffman/arithmetic coded. Used in fax and JPEG.`],
            check: [
              Q(R`Run-length code of 0 0 0 0 1 1 1 0 0?`, "(0, 4) (1, 3) (0, 2)", ["(4, 0) (3, 1) (2, 0)", "(0, 4) (1, 3) (0, 4)", "(0, 6) (1, 3)"], "Each run in order."),
              Q(R`Run-length coding mainly removes which redundancy?`, "Interpixel", ["Coding", "Psychovisual", "None: it is lossy"], "Neighboring equal pixels."),
              TF(R`Run-length coding always reduces the size of the data.`, false, "With no runs (every pixel different) the pairs make the data bigger."),
              TF(R`Run-length coding is lossless.`, true, "The runs give back the exact sequence.")
            ] },

          { id: "fidelity", title: "The compression model and fidelity criteria", goal: "Compute e_rms and SNR_ms for a small image.",
            pages: [
              { title: "Encoder: mapper, quantizer, symbol coder", fig: { type: "flow", steps: ["f(x,y)", "mapper<br><small>reduces interpixel redundancy</small>", "quantizer<br><small>reduces psychovisual; irreversible</small>", "symbol coder<br><small>reduces coding redundancy</small>", "compressed data"], hi: [2] },
                html: R`<p>The decoder runs symbol decoder → inverse mapper. There is <b>no inverse quantizer</b>: <b>quantization is irreversible</b> in general, so it must be left out for lossless compression.</p>` },
              { title: "How close is the result? Objective criteria", fig: { type: "grids", items: [{ rows: [[10, 20], [30, 40]], label: "f" }, { rows: [[12, 18], [30, 44]], label: "f̂" }] },
                html: h.F(R`e_{rms} = \left[\frac{1}{MN}\sum_{x=0}^{M-1}\sum_{y=0}^{N-1}\big[\hat f(x,y) - f(x,y)\big]^2\right]^{1/2}`) +
                  h.F(R`SNR_{ms} = \frac{\sum\sum \hat f(x,y)^2}{\sum\sum \big[\hat f(x,y) - f(x,y)\big]^2}`) +
                  R`<p><b>Subjective</b> criteria instead ask human viewers to rate quality (excellent, fine, passable, marginal, inferior, unusable). The slides' example: three images with RMSE 5.17, 15.67 and 14.17; the one with the larger error (15.67) can look <b>better</b> than the one with 14.17. Objective numbers don't always match perception.</p>`,
                steps: [R`Errors \(\hat f - f\): 2, −2, 0, 4. Squares: 4, 4, 0, 16; sum = 24.`, R`\(e_{rms} = \sqrt{24/4} = \sqrt 6 \approx 2.45\).`, R`\(\sum \hat f^2 = 144 + 324 + 900 + 1936 = 3304\). \(SNR_{ms} = 3304/24 \approx 137.7\).`] }
            ],
            remember: [R`Encoder: mapper (interpixel) → quantizer (psychovisual, irreversible) → symbol coder (coding). 📝`, R`\(e_{rms} = \sqrt{\frac{1}{MN}\sum(\hat f - f)^2}\); \(SNR_{ms} = \sum \hat f^2 / \sum (\hat f - f)^2\). 📝`, R`Objective vs subjective: lower RMSE doesn't always look better.`],
            check: [
              Q(R`Which encoder stage is irreversible?`, "The quantizer", ["The mapper", "The symbol coder", "None of them"], "It throws information away; there is no inverse quantizer."),
              Q(R`f = [0, 0, 0, 0], f̂ = [1, 1, 1, 1]. \(e_{rms}\) = ?`, "1", ["4", "0.25", "2"], "√(4/4)."),
              TF(R`An image with a lower RMS error always looks better to a human viewer.`, false, "The slides' example shows a higher-RMSE image looking better: objective ≠ subjective."),
              Q(R`The mapper in the compression model mainly reduces…`, "interpixel redundancy", ["coding redundancy", "psychovisual redundancy", "noise"], "E.g. run lengths, differences, transforms."),
              TF(R`For lossless compression the quantizer must be omitted.`, true, "It's the only irreversible stage.")
            ] },

          { id: "transform", title: "Transform coding and the DCT", goal: "Why the DCT, and what block size and truncation do.",
            pages: [
              { title: "Compact the energy, drop the rest", fig: { type: "flow", steps: ["split into n×n subimages", "forward transform (DCT)", "keep K ≪ N coefficients / quantize", "symbol encode"], hi: [2] },
                html: R`<p>Lossy <b>transform coding</b> moves the image into another domain where it's less correlated (reducing interpixel redundancy). The transform magnitudes <b>decrease as u, v increase</b>, so most coefficients are small and can be coarsely quantized or dropped (keep \(K \ll N\)) with little error. Possible transforms: <b>DFT, DCT, KLT</b> (Karhunen-Loève), <b>PCA</b>, WHT (Walsh-Hadamard). <b>JPEG uses the DCT.</b></p>` },
              { title: "Why the DCT", fig: { type: "tiles", items: [["2.32", "DFT", "RMS error, 50% truncated"], ["1.78", "WHT", ""], ["1.13", "DCT", "most compact"]] },
                html: R`<p>The DCT has better <b>spectral compactness</b> ("energy compaction"): more of its energy is packed into a few low-frequency coefficients than with the DFT. Truncating 50% of the coefficients of 8×8 subimages gave RMS errors of 2.32 (DFT), 1.78 (WHT) and <b>1.13 (DCT)</b>. Its basis functions are cosines of increasing frequency (horizontal frequency v, vertical u).</p>` +
                  h.aside(R`(Standard teaching) The DFT treats each block as periodic, so its edges create artificial jumps and extra high frequencies; the DCT's implied symmetric extension avoids those jumps. The DCT is also real-valued.`) },
              { title: "Block size and truncation", fig: { type: "img", src: "shapes", panels: [["Original", []], ["8×8 DCT, keep 4×4 (25%)", ["dctkeep:4"]], ["8×8 DCT, keep 2×2 (6%)", ["dctkeep:2"]]] },
                html: R`<p>Reconstructions with 75% of the coefficients truncated: the error <b>drops as the subimage size grows</b> from 2×2 to 4×4 to 8×8 (more correlation to exploit), though gains level off and computation rises. 8×8 gives 64 coefficients per subimage and is the JPEG choice. Drop too many and you see <b>blocking artifacts</b>.</p>` +
                  h.note(R`Transform coding: DFT/DCT/KLT/PCA. DCT = best energy compaction (RMS 1.13 vs DFT 2.32 at 50%). Bigger subimages → lower error. JPEG: 8×8 DCT.`) }
            ],
            remember: [R`Transform coding reduces interpixel redundancy; coefficients shrink with frequency, so drop/quantize most of them.`, R`DCT has the best energy compaction (RMS 1.13 vs WHT 1.78 vs DFT 2.32). JPEG uses the DCT. 📝`, R`Error falls as subimage size grows (2×2 → 8×8); 8×8 = 64 coefficients.`],
            check: [
              Q(R`Why is the DCT preferred over the DFT for compression?`, "Better energy compaction: more energy in fewer coefficients", ["It is lossless", "It has complex coefficients", "It needs no blocks"], "Spectral compactness."),
              TF(R`In the slides' comparison with 50% of coefficients truncated, the DFT gave the smallest RMS error.`, false, "The DCT did (1.13 vs 2.32 for the DFT)."),
              Q(R`An 8×8 subimage produces how many DCT coefficients?`, "64", ["8", "16", "128"], "One per basis image."),
              TF(R`With the same fraction of coefficients kept, larger subimages (up to 8×8) gave lower reconstruction error.`, true, "More correlation is captured."),
              Q(R`Which of these is NOT listed as a transform for transform coding?`, "Sobel transform", ["DCT", "KLT", "PCA"], "The others are all listed.")
            ] },

          { id: "jpeg", title: "JPEG step by step", goal: "List the five steps and what each one does.",
            pages: [
              { title: "The pipeline", fig: { type: "flow", steps: ["RGB → YUV (optional)", "8×8 blocks, shift −128", "DCT", "quantize (÷ table, round)", "zigzag → RLE → Huffman"], hi: [3] },
                html: R`<ol><li>(Optional) convert RGB to <b>YUV</b>: luminance Y + chrominance U, V. The eye is less sensitive to chrominance, so U and V can be <b>downsampled</b> (4:1:1 = 4 Y samples for 1 U and 1 V in each block of four pixels).</li><li>Divide into <b>8×8 blocks</b> (pad the edges if needed; padding is discarded after). Shift values by <b>subtracting 128</b>.</li><li><b>DCT</b> each block: an 8×8 matrix of frequency coefficients.</li><li><b>Quantize</b>: divide each coefficient by an integer (1–255) from a <b>quantization table</b> and round. The table travels with the file.</li><li>Read the coefficients in <b>zigzag</b> order, then <b>run-length</b> encode and <b>Huffman</b> code.</li></ol>` +
                  h.F(R`Y = 0.299R + 0.587G + 0.114B`) +
                  R`<p>(U, V are similar weighted sums plus 128. The slide's V formula has a typo: the blue coefficient is −0.0813, not −0.813.)</p>` },
              { title: "Where the loss happens", fig: { type: "grid", small: true, colLabels: ["coefficient", "÷ table", "rounded", "decoded"], rows: [[236, 16, 15, 240], [-30, 11, -3, -33], [7, 24, 0, 0], [3, 99, 0, 0]] },
                html: R`<p>The DCT itself is <b>lossless</b> (the inverse DCT gives the data back, up to floating-point rounding). The loss is in <b>quantization</b>: dividing by bigger numbers for high frequencies (where the eye is less sensitive) and rounding makes most high-frequency coefficients <b>0</b>.</p>`,
                steps: [R`236/16 = 14.75 → 15; decoded 15 · 16 = 240 (error 4).`, R`7/24 = 0.29 → <b>0</b>: that detail is gone.`, R`Lots of zeros at high frequencies is exactly what makes the next step (zigzag + run-length) so effective.`] },
              { title: "Zigzag order", fig: { type: "grid", small: true, rows: ZZ, hi: { "0,0": "a", "0,1": "b", "1,0": "b", "2,0": "b", "1,1": "b", "0,2": "b" } },
                html: R`<p>Reading the 8×8 block in zigzag order (DC at top-left first) puts the coefficients in order of <b>increasing frequency</b>. High-frequency coefficients are the ones most likely to be 0 after quantization, so they bunch into one long run at the end, which run-length coding then squeezes. Typical quality-preserving ratios are <b>15:1 or better</b>.</p>` +
                  h.note(R`JPEG: (YUV) → 8×8, −128 → DCT → quantize (lossy) → zigzag → RLE → Huffman. Y = 0.299R + 0.587G + 0.114B.`) }
            ],
            remember: [R`JPEG: optional RGB→YUV (+ chroma downsampling 4:1:1), 8×8 blocks, −128, DCT, quantize, zigzag, RLE, Huffman. 📝`, R`DCT is lossless; quantization is where information is lost. Table carried with the file.`, R`Zigzag = increasing frequency → long zero runs. JPEG is built on Huffman, RLE and the DCT.`],
            check: [
              Q(R`Which JPEG step loses information?`, "Quantization", ["The DCT", "Zigzag ordering", "Huffman coding"], "Dividing and rounding can't be undone."),
              Q(R`JPEG divides the image into blocks of size…`, "8×8", ["16×16 only", "4×4", "64×64"], "64 coefficients per block."),
              TF(R`The zigzag scan orders the DCT coefficients by increasing frequency.`, true, "So the zeros at high frequencies form long runs."),
              TF(R`Converting to YUV is required for JPEG compression.`, false, "Optional, but it improves the compression rate."),
              Q(R`Before the DCT, JPEG shifts pixel values by…`, "subtracting 128", ["adding 128", "dividing by 255", "multiplying by 2"], "Centers 0–255 around 0."),
              Q(R`In 4:1:1 chroma subsampling, each block of four pixels keeps…`, "4 Y samples and 1 each of U and V", ["1 Y and 4 each of U and V", "4 of each", "2 Y, 1 U, 1 V"], "The eye is less sensitive to chrominance.")
            ] }
        ],
        cards: [
          [R`Classic fixed vs variable code example`, R`L_avg 3 → 2.7 bits, C_R ≈ 1.11, R_D ≈ 0.099.`],
          [R`Run-length coding`, R`Replace runs with (symbol, count). Removes interpixel redundancy. Lossless.`],
          [R`Compression model (encoder)`, R`Mapper (interpixel) → quantizer (psychovisual, irreversible) → symbol coder (coding).`],
          [R`RMS error`, R`\(e_{rms} = \sqrt{\frac{1}{MN}\sum\sum(\hat f - f)^2}\)`],
          [R`Mean-square SNR`, R`\(SNR_{ms} = \sum\sum \hat f^2 / \sum\sum(\hat f - f)^2\)`],
          [R`Objective vs subjective fidelity`, R`Objective: math (RMSE, SNR). Subjective: human ratings. They can disagree.`],
          [R`Transforms used in transform coding`, R`DFT, DCT, KLT, PCA (and WHT). JPEG uses the DCT.`],
          [R`Why DCT over DFT?`, R`Better energy compaction (spectral compactness): RMS 1.13 vs 2.32 at 50% truncation.`],
          [R`JPEG steps`, R`(RGB→YUV) → 8×8 blocks, −128 → DCT → quantize → zigzag → RLE → Huffman.`],
          [R`Where is JPEG lossy?`, R`Quantization (divide by table entry, round). The DCT is lossless.`],
          [R`Why zigzag?`, R`Orders coefficients by increasing frequency so zeros form long runs for RLE.`],
          [R`Y (luminance) formula`, R`\(Y = 0.299R + 0.587G + 0.114B\)`],
          [R`4:1:1 subsampling`, R`Per 4 pixels: 4 Y samples, 1 U, 1 V.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "details", title: "Psychovisual quantization and JPEG modes", goal: "IGS-style noise before quantizing, and the four JPEG modes.",
            pages: [
              { title: "Quantizing with a little noise", fig: { type: "img", src: "ramp", panels: [["256 levels", []], ["16 levels: false contours", ["quant:16"]], ["16 levels + small noise first", ["gn:0.02", "quant:16"]]] },
                html: R`<p>Dropping from 256 to 16 gray levels halves the bits (8 → 4: \(C_R = 2{:}1\)) but creates visible <b>false contours</b> in smooth areas. Adding a small <b>pseudo-random number</b> to each pixel before quantizing breaks up the contours (the eye averages the noise). Same 2:1 ratio, better-looking result. This exploits <b>psychovisual</b> redundancy.</p>` },
              { title: "JPEG coding systems and modes", fig: { type: "vs", items: [["Three coding systems", R`<ol><li><b>Lossy baseline</b> (enough for most uses)</li><li><b>Extended</b>: more compression, higher precision, or progressive reconstruction</li><li><b>Lossless independent</b> system for reversible compression</li></ol>`], ["Four modes", R`<ul><li><b>Sequential</b> (default): one scan, left-to-right, top-to-bottom</li><li><b>Progressive</b>: coarse image first, refined in later scans</li><li><b>Hierarchical</b>: several resolutions</li><li><b>Lossless</b></li></ul>`]] },
                html: R`<p>JPEG = Joint Photographic Experts Group. Used on 24-bit color photos; works well on photographic images; lossy but gives excellent quality at high compression rates, and the fidelity/compression trade-off is adjustable.</p>` }
            ],
            remember: [R`256 → 16 levels = 2:1 with false contours; small noise before quantizing hides them (psychovisual).`, R`JPEG: baseline (lossy), extended, lossless systems. Modes: sequential (default), progressive, hierarchical, lossless.`],
            check: [
              Q(R`The default JPEG mode is…`, "sequential", ["progressive", "hierarchical", "lossless"], "One scan, left to right, top to bottom."),
              Q(R`Reducing an 8-bit image to 16 levels gives what compression ratio?`, "2:1", ["16:1", "4:1", "8:1"], "8 bits → 4 bits."),
              TF(R`Adding a small pseudo-random number to each pixel before coarse quantization can reduce false contouring.`, true, "The eye averages the noise; contours break up."),
              TF(R`JPEG has no lossless option.`, false, "It has a lossless independent coding system / lossless mode.")
            ] }
        ],
        cards: [
          [R`Four JPEG modes`, R`Sequential (default), progressive, hierarchical, lossless.`],
          [R`Three JPEG coding systems`, R`Lossy baseline, extended, lossless independent.`],
          [R`Noise before quantizing (16 levels)`, R`Breaks up false contours; same 2:1 ratio; psychovisual trick.`]
        ]
      }
    }
  });
})();
