/* DIP Lecture 2: Digital Image Fundamentals (lecture2B.pdf, Gonzalez & Woods ch. 2).
   T1: storage math, neighbors/adjacency/paths (homework classic), distance measures, linearity.
   T2: interpolation, averaging noise, affine transforms + mapping, regions/boundaries.
   T3: light words + image formation model, linear indexing, set ops, registration, transform kernels.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  // The textbook path problem: p bottom-left, q top-right.
  var PATH = [[3, 1, 2, "1 <small>q</small>"], [2, 2, 0, 2], [1, 2, 1, 1], ["1 <small>p</small>", 0, 1, 2]];
  function d4grid(kind) {
    var rows = [];
    for (var r = -3; r <= 3; r += 1) { var row = []; for (var c = -3; c <= 3; c += 1) { var d = kind === "D4" ? Math.abs(r) + Math.abs(c) : Math.max(Math.abs(r), Math.abs(c)); row.push(d <= 2 ? d : ""); } rows.push(row); }
    var hi = {}; rows.forEach(function (row, r) { row.forEach(function (v, c) { if (v === 0) hi[r + "," + c] = "a"; else if (v === 1) hi[r + "," + c] = "b"; else if (v === 2) hi[r + "," + c] = "c"; }); });
    return { rows: rows, hi: hi, small: true, label: kind + " ≤ 2 around the center" };
  }

  Course.lecture("dip", {
    id: "l2", n: 2, title: "Digital image fundamentals",
    blurb: "Bits and storage, pixel neighbors, adjacency and paths, distances, linear operators, interpolation, averaging, affine transforms.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "bits", title: "Gray levels, bits and storage", goal: "Compute how many bits an image takes, and know spatial vs intensity resolution.",
            pages: [
              { title: "k bits gives L = 2ᵏ gray levels", fig: { type: "img", panels: [["256 levels (k = 8)", []], ["16 levels (k = 4)", ["quant:16"]], ["4 levels (k = 2)", ["quant:4"]], ["2 levels (k = 1)", ["quant:2"]]], caption: "Fewer gray levels: smooth areas break into visible bands. That artifact is called false contouring." },
                html: R`<p>Computer hardware stores intensity in bits, so the number of gray levels is a power of 2:</p>` +
                  h.F(R`L = 2^k \qquad \text{intensities run } 0, 1, \dots, L-1`) +
                  R`<p>With \(k = 8\): \(L = 256\), values 0 (black) to 255 (white). The top value is always \(L-1\), not \(L\). You will see \(L-1\) inside almost every formula in Lecture 3.</p>` +
                  h.key(R`Too few gray levels cause <b>false contouring</b>: fake ridges in areas that should shade smoothly. That is an <b>intensity</b> (quantization) problem, not a spatial one.`) },
              { title: "Storage: b = M × N × k", fig: { type: "tiles", items: [["M", "rows"], ["N", "columns"], ["k", "bits per pixel"], ["b = MNk", "total bits"]] },
                html: R`<p>Every one of the \(M \times N\) pixels needs \(k\) bits, so the number of bits to store the image is</p>` + h.F(R`b = M \times N \times k`) +
                  R`<p>For a square image (\(M = N\)): \(b = N^2 k\). Divide by 8 for bytes.</p>`,
                steps: [
                  R`<b>Problem.</b> How many bytes does a \(1024 \times 1024\) image with 256 gray levels take?`,
                  R`256 levels means \(2^k = 256\), so \(k = 8\) bits per pixel.`,
                  R`\(b = 1024 \times 1024 \times 8 = 8{,}388{,}608\) bits.`,
                  R`Bytes: \(8{,}388{,}608 / 8 = 1{,}048{,}576\) bytes \(= 2^{20}\) bytes \(\approx 1\) MB.`
                ] },
              { title: "Homework twist: transmission time", fig: { type: "flow", steps: ["start bit", "8 data bits (one pixel)", "stop bit"], hi: 1, caption: "One 'packet' per pixel: 10 bits on the line for 8 bits of data." },
                html: R`<p>A common homework version: how long does it take to <b>send</b> the image? Count the bits that actually go on the line, then divide by the rate (baud = bits per second).</p>`,
                steps: [
                  R`<b>Problem.</b> A \(2048 \times 2048\) image with 256 levels is sent at 56K baud. Each pixel is sent as a packet with 1 start bit, 8 data bits and 1 stop bit. How long does it take?`,
                  R`Bits per pixel on the line: \(1 + 8 + 1 = 10\).`,
                  R`Total bits: \(2048^2 \times 10 = 4{,}194{,}304 \times 10 = 41{,}943{,}040\) bits.`,
                  R`Time \(= 41{,}943{,}040 / 56{,}000 \approx 749\) s \(\approx 12.5\) minutes.`,
                  R`<b>Pattern:</b> time = (number of pixels) × (bits sent per pixel) ÷ (bits per second).`
                ] },
              { title: "Spatial resolution vs intensity resolution", fig: { type: "img", panels: [["Original", []], ["Fewer pixels (spatial)", ["down:4"]], ["Fewer gray levels (intensity)", ["quant:4"]]] },
                html: R`<ul><li><b>Spatial resolution</b>: the smallest discernible <b>detail</b>. Measured in line pairs per unit distance or dots (pixels) per inch, <b>dpi</b>. Too low → blocky / checkerboard look.</li>
                <li><b>Intensity resolution</b>: the smallest discernible <b>change in intensity</b>. Stated as a number of bits: 8-bit, 12-bit, 16-bit. Too low → false contouring.</li></ul>` +
                  h.trap(R`"dpi measures intensity resolution" is <b>false</b>. dpi is spatial. Bits per pixel is intensity.`) }
            ],
            remember: [R`\(L = 2^k\), gray levels \(0 \dots L-1\). 📝`, R`\(b = M \times N \times k\) bits; ÷ 8 for bytes. 📝`, R`Transmission time = pixels × bits-per-pixel-on-the-line ÷ baud.`, R`Spatial resolution = detail (dpi, line pairs). Intensity resolution = gray-level change (bits). Too few levels → false contouring.`],
            check: [
              Q(R`How many bits does a \(512 \times 512\) image with 64 gray levels need?`, R`\(512 \times 512 \times 6 = 1{,}572{,}864\)`, [R`\(512 \times 512 \times 64 = 16{,}777{,}216\)`, R`\(512 \times 512 \times 8 = 2{,}097{,}152\)`, R`\(512 \times 512 = 262{,}144\)`], R`64 levels → \(k = 6\) bits per pixel, then \(b = MNk\).`),
              Q(R`An image uses 4096 gray levels. How many bits per pixel?`, "12", ["8", "16", "4096"], R`\(2^{12} = 4096\).`),
              TF(R`Reducing the number of gray levels can cause false contouring.`, true, "Too few intensity levels break smooth shading into visible bands."),
              TF(R`Spatial resolution can be stated in bits per pixel.`, false, "Spatial resolution is dpi or line pairs per unit distance; bits per pixel is intensity resolution."),
              Q(R`A \(1024 \times 1024\) 8-bit image is sent at 1 Mbit/s, with 2 overhead bits per pixel. About how long?`, R`\(\approx 10.5\) s`, [R`\(\approx 8.4\) s`, R`\(\approx 1.0\) s`, R`\(\approx 84\) s`], R`\(1{,}048{,}576 \times 10 = 10{,}485{,}760\) bits ÷ \(10^6\) bits/s ≈ 10.5 s.`)
            ] },

          { id: "neighbors", title: "Neighbors and adjacency (4, 8, m)", goal: "Name the neighbor sets and know exactly when two pixels are 4-, 8- or m-adjacent.",
            pages: [
              { title: "Three kinds of neighbors", fig: { type: "grids", items: [{ rows: [["", "N4", ""], ["N4", "p", "N4"], ["", "N4", ""]], hi: { "1,1": "a", "0,1": "b", "1,0": "b", "1,2": "b", "2,1": "b" }, label: "N₄(p): up, down, left, right" }, { rows: [["ND", "", "ND"], ["", "p", ""], ["ND", "", "ND"]], hi: { "1,1": "a", "0,0": "c", "0,2": "c", "2,0": "c", "2,2": "c" }, label: "N_D(p): the 4 diagonals" }, { rows: [["N8", "N8", "N8"], ["N8", "p", "N8"], ["N8", "N8", "N8"]], hi: { "1,1": "a", "0,0": "d", "0,1": "d", "0,2": "d", "1,0": "d", "1,2": "d", "2,0": "d", "2,1": "d", "2,2": "d" }, label: "N₈(p) = N₄ ∪ N_D" }] },
                html: R`<p>For a pixel \(p\) at \((x, y)\):</p>
                <ul><li>\(N_4(p)\): \((x\pm1, y)\) and \((x, y\pm1)\). The four that share an <b>edge</b>.</li>
                <li>\(N_D(p)\): \((x\pm1, y\pm1)\). The four <b>diagonal</b> ones that only share a corner.</li>
                <li>\(N_8(p) = N_4(p) \cup N_D(p)\): all eight around it.</li></ul>` },
              { title: "Adjacency needs neighbors AND values from V", fig: { type: "grid", rows: [[0, 1, 1], [0, 1, 0], [0, 0, 1]], hi: { "0,1": "b", "0,2": "b", "1,1": "b", "2,2": "b" }, caption: "V = {1}. Blue pixels have values in V." },
                html: R`<p><b>V</b> is the set of intensity values that count as "the same kind" (for a binary image, usually \(V = \{1\}\)). Two pixels \(p\) and \(q\) with values in \(V\) are:</p>
                <ul><li><b>4-adjacent</b> if \(q \in N_4(p)\);</li>
                <li><b>8-adjacent</b> if \(q \in N_8(p)\).</li></ul>
                <p>Both conditions are needed: being next to each other is not enough if one value is not in \(V\).</p>
                <p>In the picture, the center 1 and the bottom-right 1 are diagonal neighbors, so they are 8-adjacent but not 4-adjacent.</p>` },
              { title: "m-adjacency removes the double paths", fig: { type: "grids", items: [{ rows: [[0, 1, 1], [0, 1, 0], [0, 0, 1]], hi: { "0,1": "b", "0,2": "b", "1,1": "b", "2,2": "b" }, label: "8-adjacency: top-right 1 links to the center 1 two ways (directly on the diagonal, and through the top-middle 1)" }, { rows: [[0, 1, 1], [0, 1, 0], [0, 0, 1]], hi: { "0,1": "c", "0,2": "c", "1,1": "c", "2,2": "c" }, label: "m-adjacency: the diagonal link top-right ↔ center is dropped, because they share a 4-neighbor (top-middle) that is in V" }] },
                html: R`<p>8-adjacency can create <b>ambiguous</b> connections: two pixels joined both directly and through a third pixel. <b>m-adjacency</b> (mixed) fixes this. \(p\) and \(q\) with values in \(V\) are m-adjacent if</p>
                <ol><li>\(q \in N_4(p)\), <b>or</b></li><li>\(q \in N_D(p)\) <b>and</b> \(N_4(p) \cap N_4(q)\) contains <b>no</b> pixel with a value in \(V\).</li></ol>
                <p>In words: always take the edge neighbors; take a diagonal only if there is no way around through a shared edge neighbor.</p>` +
                  h.key(R`m-adjacency = 4-adjacency, plus diagonals only when the two pixels have no common 4-neighbor in V. It removes the ambiguity of 8-adjacency.`) }
            ],
            remember: [R`\(N_4\) = edge neighbors, \(N_D\) = diagonals, \(N_8 = N_4 \cup N_D\). 📝`, R`Adjacent = neighbors <b>and</b> both values in V.`, R`m-adjacent: \(q \in N_4(p)\), or \(q \in N_D(p)\) and \(N_4(p) \cap N_4(q)\) has no pixels with values in V. 📝`, R`m-adjacency exists to remove the multiple-path ambiguity of 8-adjacency.`],
            check: [
              Q(R`How many pixels are in \(N_D(p)\)?`, "4", ["8", "2", "9"], "The four diagonal neighbors."),
              TF(R`Two pixels that are diagonal neighbors with values in V are always m-adjacent.`, false, "Only if their shared 4-neighbors contain no pixel with a value in V."),
              Q(R`Why was m-adjacency introduced?`, "To remove the ambiguous multiple paths that 8-adjacency can create", ["To make paths longer", "To allow pixels with values outside V to connect", "Because 4-adjacency misses edge neighbors"], "8-adjacency can link two pixels more than one way; m-adjacency drops the redundant diagonal."),
              TF(R`If \(q \in N_4(p)\) and both values are in V, then p and q are 4-, 8- and m-adjacent.`, true, R`\(N_4 \subset N_8\), and condition (i) of m-adjacency is exactly \(q \in N_4(p)\).`)
            ] },

          { id: "paths", title: "Shortest 4-, 8- and m-paths", goal: "Solve the textbook path-length problem step by step.",
            pages: [
              { title: "What a path and its length are", fig: { type: "flow", steps: ["p = (x₀,y₀)", "(x₁,y₁)", "(x₂,y₂)", "…", "q = (xₙ,yₙ)"], caption: "Each pixel must be adjacent to the one before it. Length n = number of steps, not number of pixels." },
                html: R`<p>A <b>digital path</b> from \(p\) to \(q\) is a sequence of distinct pixels \((x_0,y_0), (x_1,y_1), \dots, (x_n,y_n)\) where each pixel is adjacent to the previous one.</p>
                <ul><li>The <b>length</b> is \(n\), the number of <b>moves</b>. A path through 5 pixels has length 4.</li>
                <li>If the first and last pixel are the same, the path is <b>closed</b>.</li>
                <li>You get 4-, 8- or m-paths depending on which adjacency you use.</li></ul>` +
                  h.trap(R`Length counts steps. Counting pixels gives an answer that is one too big, the most common lost point on this problem.`) },
              { title: "The classic problem, V = {0, 1}", fig: { type: "grid", rows: PATH, hi: { "3,0": "a", "0,3": "a", "3,1": "c", "2,2": "c", "1,2": "c", "0,1": "b", "2,0": "b", "2,3": "b", "3,2": "b" }, caption: "Values in V = {0, 1} are blue/green. p is bottom-left, q is top-right. Green = the shortest 8-path." },
                html: R`<p>Find the shortest 4-, 8- and m-path from \(p\) to \(q\) using only pixels whose values are in \(V\).</p>`,
                steps: [
                  R`<b>Mark the usable pixels.</b> Only 0s and 1s can be on the path. Every 2 and 3 is a wall.`,
                  R`<b>4-path:</b> look at \(q\)'s 4-neighbors: left of it is 2, below it is 2. Both are walls, so nothing can reach \(q\) by an edge step. <b>No 4-path exists.</b>`,
                  R`<b>8-path:</b> diagonal steps allowed. \(p \to\) right (0) \(\to\) diagonal up-right (1) \(\to\) up (0) \(\to\) diagonal up-right to \(q\). That is 4 moves. <b>Length 4</b> (you can't do it in 3: \(q\) is 3 columns and 3 rows away, and the straight diagonal hits a 2).`,
                  R`<b>m-path:</b> start like the 8-path: right to the 0. The next move in the 8-path was diagonal (up-right to the 1), but those two pixels share a 4-neighbor that is in V (the 1 to the right of the 0). m-adjacency forbids that diagonal, so take the two edge steps instead: right, then up.`,
                  R`Then up to the 0, then the last diagonal to \(q\). Is that diagonal allowed? The shared 4-neighbors are the 2 above and the 2 to the right, neither in V, so <b>yes</b>.`,
                  R`m-path: right, right, up, up, diagonal = <b>length 5</b>.`,
                  R`<b>Answer for V = {0,1}:</b> 4-path: none. 8-path: 4. m-path: 5.`
                ] },
              { title: "Same image, V = {1, 2}", fig: { type: "grid", rows: PATH, hi: { "3,0": "a", "0,3": "a", "2,0": "c", "1,0": "c", "1,1": "c", "0,1": "c", "0,2": "c", "0,0": "dim", "1,2": "dim", "3,1": "dim" }, caption: "Now 0 and 3 are walls. Green = the shortest 4-path (also the shortest m-path)." },
                html: R`<p>Changing V changes which pixels are walls, so redo it from scratch.</p>`,
                steps: [
                  R`Walls are now the 0s and the 3. Everything else (1s and 2s) is usable.`,
                  R`<b>4-path:</b> up, up, right, up, right, right: \(p \to\) 1 \(\to\) 2 \(\to\) 2 \(\to\) 1 \(\to\) 2 \(\to q\). <b>Length 6.</b> (No shorter edge-only route: the 0s block the middle.)`,
                  R`<b>8-path:</b> up, diagonal, diagonal, right: \(p \to\) 1 \(\to\) 2 (middle) \(\to\) 2 (top row) \(\to q\). <b>Length 4.</b>`,
                  R`<b>m-path:</b> every diagonal in that 8-path has a shared 4-neighbor in V (lots of 1s and 2s around), so each diagonal must be replaced by two edge steps. Best m-path = the 4-path. <b>Length 6.</b>`,
                  R`<b>Answer for V = {1,2}:</b> 4-path: 6. 8-path: 4. m-path: 6.`
                ] },
              { title: "A recipe that always works", fig: { type: "tiles", items: [["1", "Cross out walls", "values not in V"], ["2", "4-path", "edge steps only; if q is boxed in, none"], ["3", "8-path", "diagonals free"], ["4", "m-path", "diagonal only if both shared edge-neighbors are walls"]] },
                html: R`<p>Facts that help you check yourself:</p><ul><li>8-path length ≤ m-path length ≤ 4-path length (when they exist).</li><li>The 8-path can never be shorter than \(D_8(p,q) = \max(|\Delta x|, |\Delta y|)\), and a 4-path never shorter than \(D_4 = |\Delta x| + |\Delta y|\). Here \(D_8 = 3\), \(D_4 = 6\).</li><li>A 4-path or m-path may not exist even when an 8-path does.</li></ul>` }
            ],
            remember: [R`Path length = number of moves (pixels − 1). 📝`, R`Walls = values not in V. 4-path: edge moves only. 8-path: diagonals free. m-path: diagonal only if the two shared 4-neighbors are both walls. 📝`, R`\(\text{8-length} \le \text{m-length} \le \text{4-length}\); lower bounds are \(D_8\) and \(D_4\).`],
            check: [
              Q(R`A path visits 7 pixels (including p and q). Its length is…`, "6", ["7", "8", "14"], "Length counts the moves between pixels."),
              TF(R`If an 8-path exists between p and q, a 4-path must also exist.`, false, "Diagonal-only links can connect what edge steps cannot (as with V = {0,1} above)."),
              Q(R`Using the grid in this chunk with V = {0,1}, the shortest m-path has length…`, "5", ["4", "6", "No m-path exists"], "Right, right, up, up, then one allowed diagonal."),
              Q(R`p = (0,0) and q = (3,5). What is the smallest possible 8-path length (no walls)?`, "5", ["8", "3", "6"], R`\(D_8 = \max(3, 5) = 5\).`),
              TF(R`An m-path can be shorter than the shortest 8-path between the same two pixels.`, false, "m-paths are 8-paths with some diagonals removed, so they are never shorter.")
            ] },

          { id: "distance", title: "Distance measures: Euclidean, city-block, chessboard", goal: "Compute D_e, D₄ and D₈ and know their shapes.",
            pages: [
              { title: "Three distances", fig: { type: "grids", items: [d4grid("D4"), d4grid("D8")] },
                html: R`<p>For \(p = (x, y)\) and \(q = (s, t)\):</p>` +
                  h.F(R`D_e = \sqrt{(x-s)^2 + (y-t)^2} \qquad D_4 = |x-s| + |y-t| \qquad D_8 = \max(|x-s|, |y-t|)`) +
                  R`<ul><li>\(D_e\) Euclidean: the straight-line distance. Pixels within \(r\) form a <b>disk</b>.</li>
                  <li>\(D_4\) <b>city-block</b> (Manhattan): only horizontal/vertical moves. Pixels within \(r\) form a <b>diamond</b>. \(D_4 = 1\) are exactly the 4-neighbors.</li>
                  <li>\(D_8\) <b>chessboard</b>: the number of moves a <b>king</b> needs. Pixels within \(r\) form a <b>square</b>. \(D_8 = 1\) are exactly the 8-neighbors.</li></ul>`,
                steps: [R`<b>Problem.</b> \(p = (1, 1)\), \(q = (4, 5)\). Find all three distances.`, R`\(|\Delta x| = 3\), \(|\Delta y| = 4\).`, R`\(D_e = \sqrt{9 + 16} = 5\). \(D_4 = 3 + 4 = 7\). \(D_8 = \max(3, 4) = 4\).`, R`Always \(D_8 \le D_e \le D_4\). Use it to sanity-check.`] },
              { title: "What makes something a distance", fig: { type: "tiles", items: [["≥ 0", "D(p,q) ≥ 0", "= 0 only if p = q"], ["⇄", "D(p,q) = D(q,p)", "symmetric"], ["△", "D(p,z) ≤ D(p,q) + D(q,z)", "triangle inequality"]] },
                html: R`<p>A distance function (metric) must satisfy those three properties.</p>` +
                  h.key(R`\(D_4\) and \(D_8\) depend only on coordinates, not on pixel values. The <b>path lengths</b> from the last chunk depend on the values (V). With no walls, the shortest 4-path length equals \(D_4\) and the shortest 8-path length equals \(D_8\).`) }
            ],
            remember: [R`\(D_e = \sqrt{\Delta x^2 + \Delta y^2}\) (disk), \(D_4 = |\Delta x| + |\Delta y|\) (diamond, city block), \(D_8 = \max(|\Delta x|, |\Delta y|)\) (square, chessboard/king). 📝`, R`\(D_8 \le D_e \le D_4\).`, R`Metric: nonnegative (0 iff same point), symmetric, triangle inequality.`],
            check: [
              Q(R`\(p = (2, 7)\), \(q = (5, 3)\). \(D_4(p, q) = \)?`, "7", ["4", "5", "25"], R`\(|2-5| + |7-3| = 3 + 4 = 7\).`),
              Q(R`\(p = (2, 7)\), \(q = (5, 3)\). \(D_8(p, q) = \)?`, "4", ["7", "5", "3"], R`\(\max(3, 4) = 4\).`),
              Q(R`Pixels with \(D_4 \le r\) from a center form what shape?`, "A diamond", ["A square", "A disk", "A cross"], "City-block distance makes diamonds; chessboard makes squares."),
              TF(R`The pixels at \(D_8 = 1\) from p are exactly its 8-neighbors.`, true, R`\(\max(|\Delta x|,|\Delta y|) = 1\) is the 3×3 ring.`),
              TF(R`The D₄ distance between two pixels depends on the pixel values along the way.`, false, "D₄, D₈ and Dₑ use coordinates only. Path lengths depend on values.")
            ] },

          { id: "linear", title: "Linear vs nonlinear operators", goal: "Test an operator for linearity the way the slides (and homework) do.",
            pages: [
              { title: "Linear = additivity + homogeneity", fig: { type: "flow", steps: ["a₁f₁ + a₂f₂", "H[ · ]", "= a₁H[f₁] + a₂H[f₂] ?"], hi: 2 },
                html: R`<p>An operator \(H\) turns an input image into an output: \(H[f(x,y)] = g(x,y)\). It is <b>linear</b> if</p>` +
                  h.F(R`H[a_i f_i + a_j f_j] = a_i H[f_i] + a_j H[f_j]`) +
                  R`<p>for any images \(f_i, f_j\) and any constants \(a_i, a_j\). That one line holds two properties:</p><ul><li><b>Additivity</b>: operating on a sum = summing the outputs.</li><li><b>Homogeneity</b>: scaling the input scales the output by the same constant.</li></ul><p>Fail either one → <b>nonlinear</b>.</p>` },
              { title: "Sum is linear, max is not", fig: { type: "grids", items: [{ rows: [[0, 2], [2, 3]], label: "f₁" }, { rows: [[6, 5], [4, 7]], label: "f₂" }], caption: "Use a₁ = 1, a₂ = −1." },
                html: R`<p>To prove an operator is <b>nonlinear</b>, one counterexample is enough. The standard one:</p>`,
                steps: [
                  R`<b>Max operator</b>, left side: \(a_1 f_1 + a_2 f_2 = \begin{bmatrix} -6 & -3 \\ -2 & -4 \end{bmatrix}\), so \(\max = -2\).`,
                  R`Right side: \(a_1 \max(f_1) + a_2 \max(f_2) = (1)(3) + (-1)(7) = -4\).`,
                  R`\(-2 \ne -4\), so <b>max is nonlinear</b>.`,
                  R`<b>Sum operator</b>: \(\sum (a_1 f_1 + a_2 f_2) = -6 - 3 - 2 - 4 = -15\), and \(a_1 \sum f_1 + a_2 \sum f_2 = 7 - 22 = -15\). Equal, and this works for any inputs because summation distributes. <b>Sum is linear.</b>`
                ] },
              { title: "Know these by heart", fig: { type: "vs", items: [["Linear", R`<ul><li>sum, average</li><li>convolution / correlation with a fixed kernel (box, Gaussian, Laplacian, Sobel's two kernels each)</li><li>Fourier transform</li><li>image addition / subtraction</li></ul>`], ["Nonlinear", R`<ul><li>max, min, <b>median</b> (order statistics)</li><li>absolute value, gradient magnitude</li><li>log, gamma, thresholding, histogram equalization (any intensity mapping except plain scaling \(s = c\,r\); even \(s = r + b\) fails homogeneity)</li></ul>`]] },
                html: h.trap(R`"The median filter is linear" is <b>false</b>. Median is an order-statistic (ranking) filter, which is nonlinear. "Averaging is linear" is true.`) }
            ],
            remember: [R`Linear ⇔ \(H[a_1f_1 + a_2f_2] = a_1H[f_1] + a_2H[f_2]\) (additivity + homogeneity). 📝`, R`One counterexample proves nonlinear. Max with \(f_1 = [0\ 2; 2\ 3]\), \(f_2 = [6\ 5; 4\ 7]\), \(a = 1, -1\): \(-2 \ne -4\).`, R`Linear: sum, mean, convolution, Fourier transform. Nonlinear: max, min, median, abs, gradient magnitude, log/gamma, thresholding.`],
            check: [
              TF(R`The sum operator is linear.`, true, "Summation distributes over weighted sums."),
              TF(R`The max operator is linear.`, false, R`Counterexample: \(-2 \ne -4\).`),
              Q(R`Which two properties together make an operator linear?`, "Additivity and homogeneity", ["Symmetry and periodicity", "Additivity and commutativity", "Homogeneity and position invariance"], "Linear = additive + homogeneous."),
              Q(R`Which of these is nonlinear?`, "Median filter", ["3×3 box (average) filter", "Laplacian filter", "Fourier transform"], "Median ranks the values, which is nonlinear."),
              TF(R`To show an operator is nonlinear, you need to show it fails for every possible pair of images.`, false, "One counterexample is enough.")
            ] }
        ],
        cards: [
          [R`Number of gray levels for k bits`, R`\(L = 2^k\); values \(0 \dots L-1\).`],
          [R`Bits to store an \(M \times N\) image with k bits/pixel`, R`\(b = M \times N \times k\) (÷ 8 for bytes).`],
          [R`Bytes in a \(1024 \times 1024\), 256-level image`, R`\(1024^2 \times 8 / 8 = 1{,}048{,}576\) bytes (1 MB).`],
          [R`Transmission time of an image`, R`(pixels) × (bits sent per pixel, incl. start/stop) ÷ (bits per second).`],
          [R`Spatial resolution`, R`Smallest discernible detail; dpi or line pairs per unit distance.`],
          [R`Intensity resolution`, R`Smallest discernible change in intensity; stated in bits (8, 12, 16...).`],
          [R`False contouring`, R`Fake ridges/bands in smooth areas from too few gray levels (intensity quantization).`],
          [R`\(N_4(p)\) for \(p = (x,y)\)`, R`\((x\pm1, y), (x, y\pm1)\).`],
          [R`\(N_D(p)\)`, R`The 4 diagonal neighbors \((x\pm1, y\pm1)\).`],
          [R`\(N_8(p)\)`, R`\(N_4(p) \cup N_D(p)\).`],
          [R`4-adjacent`, R`Both values in V and \(q \in N_4(p)\).`],
          [R`m-adjacent (definition)`, R`Values in V and (i) \(q \in N_4(p)\), or (ii) \(q \in N_D(p)\) and \(N_4(p) \cap N_4(q)\) has no pixels with values in V.`],
          [R`Why m-adjacency?`, R`Removes the ambiguous multiple paths that 8-adjacency can create.`],
          [R`Length of a digital path`, R`Number of moves n (number of pixels − 1).`],
          [R`Closed path`, R`A path whose first and last pixels are the same.`],
          [R`Path problem grid (rows top→bottom): 3 1 2 1q / 2 2 0 2 / 1 2 1 1 / 1p 0 1 2. V = {0,1}: 4-, 8-, m-path?`, R`4: none. 8: 4. m: 5.`],
          [R`Same grid, V = {1,2}: 4-, 8-, m-path?`, R`4: 6. 8: 4. m: 6.`],
          [R`Ordering of path lengths`, R`8-path ≤ m-path ≤ 4-path.`],
          [R`Euclidean distance \(D_e\)`, R`\(\sqrt{(x-s)^2 + (y-t)^2}\). Within r: a disk.`],
          [R`City-block distance \(D_4\)`, R`\(|x-s| + |y-t|\). Within r: a diamond.`],
          [R`Chessboard distance \(D_8\)`, R`\(\max(|x-s|, |y-t|)\). Within r: a square. Moves of a king.`],
          [R`Three properties of a distance metric`, R`\(D \ge 0\) (= 0 iff p = q); symmetric; triangle inequality.`],
          [R`Linear operator definition`, R`\(H[a_if_i + a_jf_j] = a_iH[f_i] + a_jH[f_j]\) (additivity + homogeneity).`],
          [R`Is max linear? Counterexample?`, R`No. \(f_1 = [0\ 2;2\ 3]\), \(f_2 = [6\ 5;4\ 7]\), \(a_1=1, a_2=-1\): max of combo = −2, combo of maxes = −4.`],
          [R`Is the median filter linear?`, R`No, it is an order-statistic (nonlinear) filter.`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "interp", title: "Interpolation: nearest, bilinear, bicubic", goal: "Know how many neighbors each uses and compute a bilinear value.",
            pages: [
              { title: "Using known pixels to guess new ones", fig: { type: "img", panels: [["Original", []], ["Shrunk 4×, zoomed back with nearest neighbor", ["down:4"]], ["Same, smoothed (what bilinear/bicubic look like)", ["down:4", "box:3"]]] },
                html: R`<p><b>Interpolation</b> = using known data to estimate values at unknown locations. It is what happens in <b>zooming, shrinking, rotating and geometric correction</b>. Also called <b>resampling</b>.</p>
                <table><tr><th>Method</th><th>Neighbors used</th><th>Result</th></tr>
                <tr><td>Nearest neighbor</td><td>1</td><td>fastest, blocky / jagged edges</td></tr>
                <tr><td>Bilinear</td><td>4</td><td>smoother</td></tr>
                <tr><td>Bicubic</td><td>16</td><td>best detail, slowest; the standard in commercial software</td></tr></table>` +
                  h.F(R`\text{bilinear: } v(x,y) = ax + by + cxy + d \qquad \text{bicubic: } v(x,y) = \sum_{i=0}^{3}\sum_{j=0}^{3} a_{ij}x^i y^j`) +
                  R`<p>Bilinear has 4 unknown coefficients → needs 4 neighbors. Bicubic has 16 → needs 16 neighbors.</p>` },
              { title: "Worked: a bilinear value", fig: { type: "grid", rows: [["f(0,0) = 10", "f(0,1) = 30"], ["f(1,0) = 20", "f(1,1) = 60"]], caption: "Find the value at (x, y) = (0.3, 0.6), inside this square of 4 pixels." },
                html: R`<p>Easiest way: interpolate along one direction, then the other.</p>`,
                steps: [
                  R`<b>Nearest neighbor first:</b> round to (0, 1) → value <b>30</b>.`,
                  R`<b>Bilinear, step 1</b> (along x at y = 0): \(10 + 0.3(20 - 10) = 13\).`,
                  R`Along x at y = 1: \(30 + 0.3(60 - 30) = 39\).`,
                  R`<b>Step 2</b> (along y between them): \(13 + 0.6(39 - 13) = 13 + 15.6 = \mathbf{28.6}\).`,
                  R`Same thing with the formula: \(d = 10\), \(a = 20-10 = 10\), \(b = 30-10 = 20\), \(c = 60-20-30+10 = 20\): \(v = 10(0.3) + 20(0.6) + 20(0.18) + 10 = 28.6\). ✓`
                ] }
            ],
            remember: [R`Interpolation = estimate unknown values from known ones (zoom, shrink, rotate, geometric correction).`, R`Nearest: 1 neighbor. Bilinear: 4 (\(ax + by + cxy + d\)). Bicubic: 16 (\(\sum a_{ij}x^iy^j\)). 📝`, R`Bilinear by hand: interpolate along x twice, then along y once.`],
            check: [
              Q(R`How many nearest neighbors does bicubic interpolation use?`, "16", ["4", "8", "9"], "16 coefficients aᵢⱼ, i, j = 0…3."),
              Q(R`f(0,0)=0, f(1,0)=100, f(0,1)=0, f(1,1)=100. Bilinear value at (0.25, 0.5)?`, "25", ["50", "0", "12.5"], "It only changes along x: 0 + 0.25·100 = 25."),
              TF(R`Nearest-neighbor interpolation tends to produce jagged (blocky) edges.`, true, "It copies one pixel, so zoomed images look blocky."),
              TF(R`Bilinear interpolation uses the 8 nearest neighbors.`, false, "Bilinear uses 4.")
            ] },

          { id: "average", title: "Averaging noisy images", goal: "Know why averaging K images reduces noise, and by how much.",
            pages: [
              { title: "Noise averages out, the image doesn't", fig: { type: "img", panels: [["One noisy image", ["gn:0.25"]], ["Average of many (noise σ shrinks by √K)", ["gn:0.06"]], ["True image", []]] },
                html: R`<p>Each image is \(g_i(x,y) = f(x,y) + \eta_i(x,y)\), where the noise is <b>uncorrelated</b> and has <b>zero mean</b>. Average \(K\) of them:</p>` +
                  h.F(R`\bar g(x,y) = \frac{1}{K}\sum_{i=1}^{K} g_i(x,y) \qquad E\{\bar g\} = f \qquad \sigma^2_{\bar g} = \frac{1}{K}\sigma^2_\eta \qquad \sigma_{\bar g} = \frac{\sigma_\eta}{\sqrt K}`) +
                  R`<p>The expected value is the true image (zero-mean noise averages to 0), and the noise <b>variance</b> drops by a factor of \(K\). Used in astronomy, where single low-light images are too noisy.</p>`,
                steps: [R`<b>Problem.</b> How many images must you average to cut the noise <b>standard deviation</b> to 1/4?`, R`\(\sigma_{\bar g} = \sigma_\eta / \sqrt{K}\), so we need \(\sqrt{K} = 4\).`, R`\(K = 16\). (To cut the <b>variance</b> to 1/4 you would only need \(K = 4\). Read which one they ask for.)`] },
              { title: "Subtraction and multiplication", fig: { type: "flow", steps: ["live image f (after contrast dye)", "−", "mask h (before dye)", "=", "g: only the vessels"], hi: 4 },
                html: R`<p>Arithmetic between images is done <b>element by element</b> (array operations): \(s = f + g\), \(d = f - g\), \(p = f \times g\), \(v = f \div g\).</p><ul>
                <li><b>Subtraction</b> shows differences. Mask-mode radiography / digital subtraction angiography: \(g = f - h\) leaves only what changed (the contrast dye in the arteries).</li>
                <li><b>Multiplication</b> by a 0/1 mask keeps a <b>region of interest</b> (ROI) and blacks out the rest.</li></ul>` +
                  h.key(R`Array product (Matlab <code>.*</code>) multiplies matching pixels. Matrix product (<code>*</code>) follows linear algebra rules. Image arithmetic always means the <b>array</b> product.`) }
            ],
            remember: [R`Averaging K images with zero-mean uncorrelated noise: \(E\{\bar g\} = f\), \(\sigma^2_{\bar g} = \sigma^2_\eta / K\), \(\sigma_{\bar g} = \sigma_\eta/\sqrt K\). 📝`, R`Subtraction = change detection (angiography). Multiplication by a mask = ROI.`, R`Image arithmetic is elementwise (array), not matrix multiplication.`],
            check: [
              Q(R`Averaging K = 25 noisy images reduces the noise standard deviation by a factor of…`, "5", ["25", "625", "√5"], R`\(\sigma\) drops by \(\sqrt{K} = 5\); variance drops by 25.`),
              TF(R`For image averaging to reduce noise, the noise should be uncorrelated with zero mean.`, true, "Those are the assumptions in the derivation."),
              TF(R`The product of two images in image arithmetic means the matrix product.`, false, "Image arithmetic is elementwise (array) multiplication."),
              Q(R`Digital subtraction angiography uses which operation?`, "Image subtraction", ["Image multiplication", "Image averaging", "Histogram equalization"], "Live image minus mask image leaves the contrast-filled vessels.")
            ] },

          { id: "affine", title: "Affine transforms and mapping", goal: "Use the affine matrices and know forward vs inverse mapping.",
            pages: [
              { title: "One 3×3 matrix for every simple move", fig: { type: "html", html: R`<table class="fg-grid small"><tr><th>Transform</th><th>Matrix A</th><th>Equations</th></tr>
                <tr><td>Identity</td><td>\(\begin{bmatrix}1&0&0\\0&1&0\\0&0&1\end{bmatrix}\)</td><td>\(x'=x,\ y'=y\)</td></tr>
                <tr><td>Scaling / reflection</td><td>\(\begin{bmatrix}c_x&0&0\\0&c_y&0\\0&0&1\end{bmatrix}\)</td><td>\(x'=c_xx,\ y'=c_yy\) (reflection: one factor −1)</td></tr>
                <tr><td>Rotation</td><td>\(\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}\)</td><td>\(x'=x\cos\theta-y\sin\theta\)<br>\(y'=x\sin\theta+y\cos\theta\)</td></tr>
                <tr><td>Translation</td><td>\(\begin{bmatrix}1&0&t_x\\0&1&t_y\\0&0&1\end{bmatrix}\)</td><td>\(x'=x+t_x,\ y'=y+t_y\)</td></tr>
                <tr><td>Shear (vertical)</td><td>\(\begin{bmatrix}1&s_v&0\\0&1&0\\0&0&1\end{bmatrix}\)</td><td>\(x'=x+s_vy,\ y'=y\)</td></tr>
                <tr><td>Shear (horizontal)</td><td>\(\begin{bmatrix}1&0&0\\s_h&1&0\\0&0&1\end{bmatrix}\)</td><td>\(x'=x,\ y'=s_hx+y\)</td></tr></table>` },
                html: R`<p>An <b>affine</b> transform maps \([x'\ y'\ 1]^T = A\,[x\ y\ 1]^T\). It preserves points, straight lines, planes, and <b>ratios of distances</b> along a line (parallel lines stay parallel).</p>
                <p><b>Why 3×3 and the extra 1?</b> Translation \(x' = x + t_x\) is not a matrix multiplication in 2-D. Adding a third coordinate (<b>homogeneous coordinates</b>) turns it into one, so every move, translation included, is a single matrix.</p>
                <p><b>Why matrices at all?</b> A sequence of moves is one product: \(x' = R(H(Sx)) = (RHS)x = Mx\).</p>` +
                  h.aside(R`This exact table is on the slide. The slide's older version writes it with row vectors, \([x\ y\ 1] = [v\ w\ 1]\,T\), which puts \(t_x, t_y\) in the <b>bottom row</b> and transposes the rest. Same math.`) },
              { title: "Worked: apply and combine", fig: { type: "flow", steps: ["(1, 1)", "scale ×2", "(2, 2)", "translate (+3, +1)", "(5, 3)"], hi: 4 },
                html: R`<p>Order matters: the matrix closest to the point acts first.</p>`,
                steps: [
                  R`<b>Problem 1.</b> Rotate the point (2, 0) by \(\theta = 90^\circ\). \(x' = 2\cos 90^\circ - 0 = 0\), \(y' = 2\sin 90^\circ + 0 = 2\). Result <b>(0, 2)</b>.`,
                  R`<b>Problem 2.</b> Scale by 2, then translate by (3, 1). Combined \(M = T\,S = \begin{bmatrix}1&0&3\\0&1&1\\0&0&1\end{bmatrix}\begin{bmatrix}2&0&0\\0&2&0\\0&0&1\end{bmatrix} = \begin{bmatrix}2&0&3\\0&2&1\\0&0&1\end{bmatrix}\).`,
                  R`Apply to (1, 1): \(x' = 2 + 3 = 5\), \(y' = 2 + 1 = 3\). Result <b>(5, 3)</b>.`,
                  R`Reverse the order (translate first, then scale): \((1+3, 1+1) = (4, 2)\), then ×2 = <b>(8, 4)</b>. Different, because matrix multiplication is not commutative.`
                ] },
              { title: "Forward vs inverse mapping", fig: { type: "vs", items: [["Forward mapping", R`<p>\((x, y) = T\{(v, w)\}\): push each <b>input</b> pixel to where it lands.</p><p>Problem: some output pixels get <b>no</b> input (gaps/holes), some get <b>several</b> (overlaps).</p>`], ["Inverse mapping", R`<p>\((v, w) = T^{-1}\{(x, y)\}\): for each <b>output</b> pixel, ask where it came from, and <b>interpolate</b> the input there.</p><p>No gaps. <b>More efficient</b>; what software (Matlab) uses.</p>`]] },
                html: R`<p>A geometric (rubber-sheet) transformation has two parts: (1) the spatial <b>transformation of coordinates</b>, and (2) <b>intensity interpolation</b> to assign values to the transformed pixels (nearest, bilinear or bicubic from the previous chunk).</p>` +
                  h.trap(R`"Forward mapping is preferred because it avoids holes" is <b>false</b>. Forward mapping causes holes and overlaps; inverse mapping avoids them.`) }
            ],
            remember: [R`Affine: preserves lines, parallelism and distance ratios. Rotation: \(x' = x\cos\theta - y\sin\theta\), \(y' = x\sin\theta + y\cos\theta\). 📝`, R`Homogeneous coordinates (3×3) make translation a matrix multiply. Compose by multiplying; order matters.`, R`Forward mapping → gaps and overlaps. Inverse mapping → no gaps, more efficient, needs interpolation.`],
            check: [
              Q(R`Rotate (0, 3) by 90° about the origin.`, "(−3, 0)", ["(3, 0)", "(0, −3)", "(−3, 3)"], R`\(x' = 0 - 3\sin 90^\circ = -3\), \(y' = 0 + 3\cos 90^\circ = 0\).`),
              Q(R`Why do affine transforms use 3×3 matrices with homogeneous coordinates?`, "So translation can be written as a matrix multiplication", ["So rotation becomes linear", "To make the image 3-D", "To store the intensity in the third coordinate"], "Translation alone is not linear in 2-D; the extra coordinate fixes that."),
              TF(R`Inverse mapping avoids the gaps (holes) that forward mapping can leave in the output.`, true, "Every output pixel looks up where it came from."),
              TF(R`An affine transform keeps parallel lines parallel.`, true, "Affine maps preserve collinearity and parallelism."),
              Q(R`Scale by 3, then translate by (1, 2). Where does (2, 1) go?`, "(7, 5)", ["(9, 9)", "(5, 3)", "(6, 3)"], R`Scale: (6, 3). Translate: (7, 5).`)
            ] },

          { id: "regions", title: "Connectivity, regions and boundaries", goal: "Get the definitions word-perfect for true/false.",
            pages: [
              { title: "From adjacency to regions", fig: { type: "grids", items: [{ rows: [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]], hi: { "0,0": "b", "0,1": "b", "1,0": "b", "1,1": "b", "2,2": "c", "2,3": "c", "3,2": "c", "3,3": "c" }, label: "Two blocks of 1s touching only at a corner" }] },
                html: R`<p>Let \(S\) be a subset of pixels.</p><ul>
                <li>\(p\) and \(q\) are <b>connected in S</b> if there is a path between them made <b>entirely of pixels in S</b>.</li>
                <li>All pixels in S connected to \(p\) form a <b>connected component</b>.</li>
                <li>If S has only one connected component, S is a <b>connected set</b>.</li>
                <li>A <b>region</b> R is a connected set.</li>
                <li>Two regions are <b>adjacent</b> if their union is a connected set; otherwise they are <b>disjoint</b>.</li></ul>
                <p>In the picture, the two blocks are adjacent under 8-adjacency (the corner touch counts) but <b>disjoint</b> under 4-adjacency. You must say which adjacency you are using.</p>` },
              { title: "Boundary, foreground, background", fig: { type: "grid", rows: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 1, 1, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0]], hi: { "1,1": "a", "1,2": "a", "1,3": "a", "2,1": "a", "2,3": "a", "3,1": "a", "3,2": "a", "3,3": "a", "2,2": "c" }, caption: "Orange = boundary of the region of 1s: pixels in R with at least one neighbor not in R. Green = interior." },
                html: R`<ul><li>The <b>boundary</b> (border, inner border) of R = the pixels <b>in R</b> that have one or more neighbors <b>not in R</b>.</li>
                <li>If R is the whole image, its boundary is the first and last rows and columns.</li>
                <li>With K disjoint regions \(R_k\), their union \(R_u\) is the <b>foreground</b> and its complement \((R_u)^c\) is the <b>background</b>.</li></ul>` +
                  h.aside(R`The textbook figure shows that a corner pixel can be on the boundary only if 8-adjacency is used between the region and the background, and that the inner boundary of a region may not form a closed path while its outer boundary does.`) }
            ],
            remember: [R`Connected in S: a path entirely inside S. Connected component: everything in S connected to p. Connected set: one component. Region: a connected set.`, R`Adjacent regions: union is connected. Otherwise disjoint. Depends on the adjacency type.`, R`Boundary of R: pixels of R with at least one neighbor outside R. Foreground = union of the regions; background = its complement.`],
            check: [
              TF(R`A region is defined as a connected set of pixels.`, true, "That is the definition."),
              TF(R`Two regions are adjacent if their union forms a connected set.`, true, "Otherwise they are disjoint."),
              Q(R`The boundary of a region R is…`, "The pixels in R that have at least one neighbor not in R", ["The pixels outside R that touch R", "All pixels with value 0", "The first and last rows only"], "The inner border, made of pixels that belong to R."),
              TF(R`Whether two regions are adjacent can depend on whether 4- or 8-adjacency is used.`, true, "A corner touch connects them under 8-adjacency but not 4-adjacency.")
            ] }
        ],
        cards: [
          [R`Interpolation`, R`Using known data to estimate values at unknown locations (zoom, shrink, rotate, geometric correction). Also called resampling.`],
          [R`Neighbors used: nearest / bilinear / bicubic`, R`1 / 4 / 16.`],
          [R`Bilinear interpolation equation`, R`\(v(x,y) = ax + by + cxy + d\)`],
          [R`Bicubic interpolation equation`, R`\(v(x,y) = \sum_{i=0}^{3}\sum_{j=0}^{3} a_{ij}x^iy^j\)`],
          [R`Bilinear: f(0,0)=10, f(1,0)=20, f(0,1)=30, f(1,1)=60. Value at (0.3, 0.6)?`, R`28.6 (13 and 39 along x, then 13 + 0.6·26).`],
          [R`Averaging K noisy images: mean and variance`, R`\(E\{\bar g\} = f\); \(\sigma^2_{\bar g} = \sigma^2_\eta / K\); \(\sigma_{\bar g} = \sigma_\eta/\sqrt{K}\).`],
          [R`Assumptions for averaging to reduce noise`, R`Noise uncorrelated (pixel to pixel and image to image) with zero mean.`],
          [R`Images needed to halve the noise standard deviation`, R`K = 4.`],
          [R`Mask-mode radiography`, R`\(g = f - h\): live image minus mask image shows only the change (contrast dye).`],
          [R`Array product vs matrix product`, R`Array: element by element (Matlab <code>.*</code>), used for images. Matrix: linear algebra rules.`],
          [R`What an affine transform preserves`, R`Points, straight lines, planes, parallelism, ratios of distances.`],
          [R`Rotation equations (by θ)`, R`\(x' = x\cos\theta - y\sin\theta\), \(y' = x\sin\theta + y\cos\theta\).`],
          [R`Why homogeneous coordinates?`, R`Translation is not a linear map in 2-D; with [x y 1] it becomes a matrix multiplication, so all moves compose by multiplying matrices.`],
          [R`Translation matrix`, R`\(\begin{bmatrix}1&0&t_x\\0&1&t_y\\0&0&1\end{bmatrix}\)`],
          [R`Vertical shear equations`, R`\(x' = x + s_v y\), \(y' = y\).`],
          [R`Forward mapping problem`, R`Gaps (output pixels with no input) and overlaps.`],
          [R`Inverse mapping`, R`\((v,w) = T^{-1}(x,y)\): each output pixel looks up its source and interpolates. No gaps; more efficient.`],
          [R`Two parts of a geometric (rubber-sheet) transformation`, R`Spatial transformation of coordinates + intensity interpolation.`],
          [R`Connected component`, R`All pixels in S connected (by a path inside S) to a given pixel p.`],
          [R`Region`, R`A connected set.`],
          [R`Adjacent vs disjoint regions`, R`Adjacent: their union is a connected set. Otherwise disjoint.`],
          [R`Boundary of region R`, R`Pixels in R with one or more neighbors not in R.`],
          [R`Foreground / background`, R`Foreground = union of the K disjoint regions; background = its complement.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "light", title: "Light words and the image formation model", goal: "Radiance vs luminance vs brightness, and f = i · r.",
            pages: [
              { title: "Radiance, luminance, brightness", fig: { type: "tiles", items: [["W", "Radiance", "total energy from the source"], ["lm", "Luminance", "energy an observer perceives"], ["?", "Brightness", "subjective; impossible to measure"]] },
                html: R`<ul><li><b>Monochromatic</b> (achromatic) light has only one attribute, <b>intensity</b>, from black through grays to white. Monochrome images = <b>gray-scale</b> images.</li>
                <li>Chromatic (color) light: about 0.43 to 0.79 µm. Described by:</li></ul>
                <table><tr><td><b>Radiance</b></td><td>total amount of energy that flows from the source (watts)</td></tr>
                <tr><td><b>Luminance</b></td><td>amount of energy an observer <b>perceives</b> (lumens). An infrared source can have high radiance but near-zero luminance.</td></tr>
                <tr><td><b>Brightness</b></td><td><b>subjective</b> descriptor of light perception; practically impossible to measure</td></tr></table>
                <p>Color we see = the light an object <b>reflects</b> (green objects reflect mostly 500–570 nm).</p>` },
              { title: "f(x, y) = i(x, y) · r(x, y)", fig: { type: "flow", steps: ["illumination i(x,y)<br><small>0 &lt; i &lt; ∞, from the source</small>", "×", "reflectance r(x,y)<br><small>0 &lt; r &lt; 1, from the object</small>", "=", "image f(x,y)"], hi: 4 },
                html: R`<p>The <b>image formation model</b> says the light reaching the camera is the product of how much light falls on the scene and how much the object reflects:</p>` +
                  h.F(R`f(x,y) = i(x,y)\,r(x,y), \qquad 0 < i(x,y) < \infty, \qquad 0 < r(x,y) < 1`) +
                  R`<p>r = 0 is total absorption, r = 1 total reflectance. Typical reflectances: black velvet 0.01, stainless steel 0.65, flat white paint 0.80, silver-plated metal 0.90, snow 0.93. Typical illumination: sunny day 90,000 lm/m², cloudy day &lt;10,000, office 1000, full moon 0.1.</p>` +
                  h.key(R`This product is why <b>homomorphic filtering</b> (Lecture 4) takes a log first: \(\ln f = \ln i + \ln r\) turns the product into a sum.`) },
              { title: "How images are acquired (one line each)", fig: { type: "tiles", items: [["•", "Single sensor", "moves in x and y (or film on a rotating drum)"], ["▬", "Sensor strip", "one line at a time (flatbed scanners); a ring of sensors for CT"], ["▦", "Sensor array", "whole image at once (CCD/CMOS cameras)"]] },
                html: R`<p>Process: an <b>illumination</b> source sends energy to the scene, the energy reflected (or transmitted) is collected by the imaging system, focused on an image plane, then <b>sampled and quantized</b> into the digital image.</p>` }
            ],
            remember: [R`Radiance = total energy (W). Luminance = perceived energy (lm). Brightness = subjective, can't be measured.`, R`\(f = i \cdot r\), \(0 < i < \infty\), \(0 < r < 1\). 📝`, R`Monochrome = only intensity = gray-scale.`],
            check: [
              Q(R`Which quantity is subjective and essentially impossible to measure?`, "Brightness", ["Radiance", "Luminance", "Reflectance"], "Brightness is a perception."),
              Q(R`In \(f = i \cdot r\), the range of reflectance r is…`, R`\(0 < r < 1\)`, [R`\(0 < r < \infty\)`, R`\(0 \le r \le 255\)`, R`\(-1 < r < 1\)`], "Between total absorption and total reflectance."),
              TF(R`Luminance measures the total energy a source emits, whether or not we can see it.`, false, "That's radiance. Luminance is the energy an observer perceives."),
              TF(R`Snow has a higher reflectance than black velvet.`, true, "Snow ≈ 0.93, black velvet ≈ 0.01.")
            ] },

          { id: "misc", title: "Indexing, set operations, registration, transforms", goal: "Small topics that can each be one true/false.",
            pages: [
              { title: "Linear indexing", fig: { type: "grid", rows: [["α=0", "α=3", "α=6"], ["α=1", "α=4", "α=7"], ["α=2", "α=5", "α=8"]], hi: { "1,2": "a" }, caption: "M = 3 rows. Columns are scanned top to bottom, left to right." },
                html: R`<p>Images can be indexed by \((x, y)\) or by one number \(\alpha\) that scans down the columns:</p>` +
                  h.F(R`\alpha = My + x \qquad x = \alpha \bmod M \qquad y = (\alpha - x)/M`) +
                  R`<p>Example: \(M = 3\), pixel \((x, y) = (1, 2)\): \(\alpha = 3 \cdot 2 + 1 = 7\). Back: \(7 \bmod 3 = 1\), \((7-1)/3 = 2\). ✓</p><p>Coordinates in the book (and C) start at 0; <b>Matlab starts at 1</b>, so the center of an \(M \times N\) image in Matlab is \((\lfloor M/2 \rfloor + 1, \lfloor N/2 \rfloor + 1)\).</p>` },
              { title: "Set and logical operations on gray images", fig: { type: "img", panels: [["A", []], ["Complement Aᶜ (negative)", ["neg"]]] },
                html: R`<p>Treat a gray image as a set of triplets \((x, y, z)\) with \(z = f(x, y)\).</p><ul>
                <li><b>Complement</b>: \(A^c = \{(x, y, K - z)\}\) with \(K = 2^k - 1\). That is the image <b>negative</b>.</li>
                <li><b>Union</b> of two gray images: \(A \cup B = \{\max(a, b)\}\), pixel by pixel. (Intersection would be min.)</li>
                <li>Set difference is <b>not</b> commutative: \(A - B = A \cap B^c \ne B - A\).</li></ul>` },
              { title: "Image registration with tie points", fig: { type: "flow", steps: ["input image (distorted)", "≥ 4 tie points", "solve 8 coefficients", "transform + interpolate", "registered image"] },
                html: R`<p>In <b>registration</b> you have the input and the reference image but <b>don't know</b> the transformation. You estimate it from <b>tie points</b> (control points) whose locations are known in both images. Bilinear model:</p>` +
                  h.F(R`x = c_1v + c_2w + c_3vw + c_4 \qquad y = c_5v + c_6w + c_7vw + c_8`) +
                  R`<p>8 unknown coefficients, and each tie point gives 2 equations, so you need <b>4 tie points</b>.</p>` },
              { title: "Single-pixel, neighborhood, and transform-domain operations", fig: { type: "flow", steps: ["f(x,y)", "forward transform (kernel r)", "T(u,v)", "operation R", "inverse transform (kernel s)", "g(x,y)"], hi: 3 },
                html: R`<ul><li><b>Single-pixel</b> operation: \(s = T(z)\), the new value depends only on the old value at that pixel (Lecture 3 intensity transforms).</li>
                <li><b>Neighborhood</b> operation: the new value depends on the pixels in a neighborhood \(S_{xy}\) (e.g. a 41×41 average to blur into blobs).</li>
                <li><b>Transform domain</b>: \(T(u,v) = \sum_x\sum_y f(x,y)\,r(x,y,u,v)\), operate, then invert with kernel \(s(x,y,u,v)\). The DFT (Lecture 4) is the main example.</li></ul>
                <p>A kernel is <b>separable</b> if \(r(x,y,u,v) = r_1(x,u)\,r_2(y,v)\), and <b>symmetric</b> if \(r_1 = r_2\). The Fourier kernel \(e^{-j2\pi(ux/M + vy/N)}\) is both.</p>` }
            ],
            remember: [R`\(\alpha = My + x\); \(x = \alpha \bmod M\); \(y = (\alpha - x)/M\).`, R`Gray complement: \(K - z\), \(K = 2^k - 1\) (negative). Gray union: max. Set difference isn't commutative.`, R`Bilinear registration: 8 coefficients → 4 tie points.`, R`Forward kernel r, inverse kernel s; Fourier kernel is separable and symmetric.`],
            check: [
              Q(R`M = 4 rows. Linear index of pixel (x, y) = (2, 3)?`, "14", ["11", "9", "13"], R`\(\alpha = 4 \cdot 3 + 2 = 14\).`),
              Q(R`How many tie points does the bilinear registration model need?`, "4", ["2", "8", "3"], "8 coefficients, 2 equations per point."),
              TF(R`The union of two gray-scale images is their pixel-by-pixel maximum.`, true, R`\(A \cup B = \{\max(a, b)\}\).`),
              TF(R`The gray-scale complement of an 8-bit image is \(255 - z\).`, true, R`\(K = 2^8 - 1 = 255\).`)
            ] }
        ],
        cards: [
          [R`Radiance / luminance / brightness`, R`Radiance: total energy (W). Luminance: perceived energy (lm). Brightness: subjective, practically unmeasurable.`],
          [R`Image formation model`, R`\(f(x,y) = i(x,y)\,r(x,y)\), \(0 < i < \infty\), \(0 < r < 1\).`],
          [R`Monochromatic light`, R`Void of color; intensity is its only attribute; gives gray-scale images.`],
          [R`Linear index α of (x, y) with M rows`, R`\(\alpha = My + x\); back: \(x = \alpha \bmod M\), \(y = (\alpha - x)/M\).`],
          [R`Gray-scale complement`, R`\((x, y, K - z)\) with \(K = 2^k - 1\): the negative.`],
          [R`Union of two gray-scale images`, R`Pixelwise maximum.`],
          [R`Image registration`, R`Estimate an unknown transformation from tie (control) points known in both images, then apply it.`],
          [R`Tie points needed for bilinear registration`, R`4 (8 coefficients, 2 equations per point).`],
          [R`Separable / symmetric transform kernel`, R`Separable: \(r(x,y,u,v) = r_1(x,u)r_2(y,v)\). Symmetric: \(r_1 = r_2\).`]
        ]
      }
    }
  });
})();
