/* DIP Lecture 6: Morphological image processing (lecture6D-1.pdf, G&W ch. 9).
   T1: sets/reflection/translation/SE, erosion, dilation, opening and closing.
   T2: duality + properties, hit-or-miss, boundary extraction, hole filling + connected components.
   T3: convex hull, thinning, thickening.
   Slide fixes: the fingerprint and "fingers" slides call erosion-then-dilation a "closing" and
   dilation-then-erosion an "opening". By the slides' own definitions it is the other way round
   (A∘B = (A⊖B)⊕B is the opening).
   Every binary picture below is computed by the helpers, so the answers always match the figures.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;

  /* ---- tiny binary morphology kit (rows of "#"/".") ---- */
  function M(rows) { return rows.map(function (r) { return r.split("").map(function (c) { return c === "#" ? 1 : 0; }); }); }
  function at(A, r, c, out) { return r < 0 || c < 0 || r >= A.length || c >= A[0].length ? out : A[r][c]; }
  function se(rows, o) { var l = []; rows.forEach(function (row, r) { row.split("").forEach(function (ch, c) { if (ch === "#") l.push([r - o[0], c - o[1]]); }); }); return l; }
  function erode(A, B, out) { out = out || 0; return A.map(function (row, r) { return row.map(function (_, c) { return B.every(function (b) { return at(A, r + b[0], c + b[1], out) === 1; }) ? 1 : 0; }); }); }
  function dilate(A, B) { return A.map(function (row, r) { return row.map(function (_, c) { return B.some(function (b) { return at(A, r - b[0], c - b[1], 0) === 1; }) ? 1 : 0; }); }); }
  function comp(A) { return A.map(function (row) { return row.map(function (v) { return 1 - v; }); }); }
  function and(A, B) { return A.map(function (row, r) { return row.map(function (v, c) { return v && B[r][c] ? 1 : 0; }); }); }
  function or(A, B) { return A.map(function (row, r) { return row.map(function (v, c) { return v || B[r][c] ? 1 : 0; }); }); }
  function minus(A, B) { return A.map(function (row, r) { return row.map(function (v, c) { return v && !B[r][c] ? 1 : 0; }); }); }
  function same(A, B) { return A.every(function (row, r) { return row.every(function (v, c) { return v === B[r][c]; }); }); }
  function count(A) { return A.reduce(function (s, row) { return s + row.reduce(function (a, b) { return a + b; }, 0); }, 0); }
  function show(A) { return A.map(function (r) { return r.map(function (v) { return v ? "#" : "."; }).join(""); }); }
  function diff(A, B) { return A.map(function (row, r) { return row.map(function (v, c) { var w = B[r][c]; return v && w ? "#" : w ? "+" : v ? "x" : "."; }).join(""); }); }
  function mark(A, cells) { var s = show(A).map(function (r) { return r.split(""); }); cells.forEach(function (p) { s[p[0]][p[1]] = "*"; }); return s.map(function (r) { return r.join(""); }); }

  var B3 = se(["###", "###", "###"], [1, 1]), CROSS = se([".#.", "###", ".#."], [1, 1]);
  var SQ = { rows: ["###", "###", "###"], origin: [1, 1], label: "B: 3×3 square, origin at center" };
  var CR = { rows: [".#.", "###", ".#."], origin: [1, 1], label: "B: cross (4-neighbors)" };

  // Erosion / dilation example: a block with a 2-pixel-wide leg.
  var L = M([".........", "..#####..", "..#####..", "..#####..", "..##.....", "..##.....", "..##.....", "........."]);
  var Le = erode(L, B3), Ld = dilate(L, B3);
  // Opening: two blocks joined by a 1-pixel bridge, plus a 1-pixel spur.
  var O = M(["..............", ".####...####..", ".####...#####.", ".###########..", ".####...####..", ".............."]);
  var Oe = erode(O, B3), Oo = dilate(Oe, B3);
  // Closing: a hole and a 1-pixel-wide gulf.
  var C = M(["..........", ".########.", ".##.#####.", ".######.#.", ".######.#.", ".######.#.", ".######.#.", ".........."]);
  var Cd = dilate(C, B3), Cc = erode(Cd, B3);
  // Boundary extraction on the L shape.
  var Lb = minus(L, Le);
  var Big = M(["...........", ".#########.", ".#########.", ".#########.", ".#########.", ".#########.", ".#########.", "..........."]);
  var B5 = se(["#####", "#####", "#####", "#####", "#####"], [2, 2]), BigB5 = minus(Big, erode(Big, B5));
  // Hole filling: 8-connected ring, seed in the middle, cross SE.
  var RING = M([".........", "...###...", "..#...#..", ".#.....#.", ".#.....#.", "..#...#..", "...###...", "........."]);
  var fillSteps = (function () { var X = RING.map(function (r) { return r.map(function () { return 0; }); }); X[3][4] = 1; var steps = [X], Ac = comp(RING); for (var k = 0; k < 20; k += 1) { var N = and(dilate(X, CROSS), Ac); if (same(N, X)) break; steps.push(N); X = N; } return steps; })();
  var filled = or(RING, fillSteps[fillSteps.length - 1]);
  // Connected components: two objects, seed in the left one, 3x3 SE (8-connectivity).
  var CC = M(["...........", ".##....#...", ".###...##..", "..#.....#..", "..##...##..", "...#.......", "..........."]);
  var ccSteps = (function () { var X = CC.map(function (r) { return r.map(function () { return 0; }); }); X[1][1] = 1; var steps = [X]; for (var k = 0; k < 20; k += 1) { var N = and(dilate(X, B3), CC); if (same(N, X)) break; steps.push(N); X = N; } return steps; })();
  // Hit-or-miss: find isolated single pixels. B1 = the center, B2 = its 8 neighbors.
  var HM = M(["..........", ".#....###.", "......###.", "...#......", "........#.", ".##.......", ".........."]);
  var HB1 = se(["...", ".#.", "..."], [1, 1]), HB2 = se(["###", "#.#", "###"], [1, 1]);
  var HMa = erode(HM, HB1), HMb = erode(comp(HM), HB2, 1), HMr = and(HMa, HMb);
  var hmHits = []; HMr.forEach(function (row, r) { row.forEach(function (v, c) { if (v) hmHits.push([r, c]); }); });
  // Duality check on the L shape (B symmetric, so B̂ = B).
  var dualOK = same(comp(Le), dilate(comp(L), B3));

  Course.lecture("dip", {
    id: "l6", n: 6, title: "Morphological image processing",
    blurb: "Binary images as sets: erosion, dilation, opening, closing, hit-or-miss, boundaries, hole filling, connected components, convex hull, thinning.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "basics", title: "Sets, reflection, translation, structuring elements", goal: "Speak the language: A, B, B̂, (B)z, and what an SE is.",
            pages: [
              { title: "Morphology = shape processing with sets", fig: { type: "bin", items: [{ rows: show(L), label: "A: the object (white = 1 = foreground)" }, SQ] },
                html: R`<p><b>Morphological image processing</b> is a set of <b>nonlinear</b> operations used to extract image components that describe <b>region shape</b>: boundaries, skeletons, the convex hull.</p>
                <p>A binary image is treated as a <b>set</b>: \(A\) = the coordinates \((x, y)\) of its foreground (1) pixels, a subset of \(\mathbb{Z}^2\). Everything is then set operations: union, intersection, complement \(A^c\), difference \(A - B = A \cap B^c\).</p>` +
                  h.key(R`Morphology is <b>nonlinear</b>. A filter that is a weighted sum is linear; erosion (a min) and dilation (a max) are not.`) },
              { title: "Reflection and translation", fig: { type: "bin", items: [{ rows: ["#..", "##.", "..."], origin: [1, 1], label: "B (origin = orange dot)" }, { rows: ["...", ".##", "..#"], origin: [1, 1], label: "B̂: every point flipped through the origin" }] },
                html: R`<p>Two operations set theory normally doesn't use, but morphology needs:</p>` +
                  h.F(R`\hat B = \{\, w \mid w = -b,\ b \in B \,\} \qquad (B)_z = \{\, c \mid c = b + z,\ b \in B \,\}`) +
                  R`<ul><li><b>Reflection</b> \(\hat B\): flip every point of \(B\) through the origin (rotate 180°).</li><li><b>Translation</b> \((B)_z\): shift every point of \(B\) by \(z = (z_1, z_2)\).</li></ul><p>If \(B\) is <b>symmetric</b> about its origin (a square, a disk, a cross), \(\hat B = B\). That's the usual case, and it makes erosion/dilation easy to do by hand.</p>` },
              { title: "The structuring element", fig: { type: "bin", items: [SQ, CR, { rows: ["#####"], origin: [0, 2], label: "1×5 line" }] },
                html: R`<p>A <b>structuring element</b> (SE) is a small set (a small binary image) used to <b>probe</b> the image for properties of interest. It slides around like a moving window. It has an <b>origin</b> (usually its center), and the result is written at the origin's location.</p>
                <p>Its shape decides what the operation "sees": a square treats all 8 neighbors alike, a cross only the 4-neighbors, a line only one direction.</p>
                <p>To process near the border, the image is padded so the <b>whole SE fits</b> when its origin is on the border of A (background padding, value 0).</p>` +
                  h.note(R`\(\hat B = \{-b\}\), \((B)_z = \{b + z\}\). Symmetric SE: \(\hat B = B\).`) }
            ],
            remember: [R`Morphology: nonlinear, set-based shape processing (boundaries, skeletons, convex hull).`, R`Reflection \(\hat B = \{-b\}\) (rotate 180°); translation \((B)_z = \{b + z\}\). 📝`, R`Structuring element = small probe set with an origin; symmetric SE ⇒ \(\hat B = B\).`],
            check: [
              TF(R`Morphological operations such as erosion and dilation are linear filters.`, false, "They are min/max (set) operations, which are nonlinear."),
              Q(R`The reflection \(\hat B\) of a structuring element is…`, R`\(\{w \mid w = -b,\ b \in B\}\)`, [R`\(\{c \mid c = b + z,\ b \in B\}\)`, R`\(B^c\), its complement`, R`\(B\) shifted by one pixel`], "Reflection flips every point through the origin."),
              TF(R`For a 3×3 square structuring element centered on its origin, \(\hat B = B\).`, true, "It is symmetric about the origin."),
              Q(R`\((B)_z\) means…`, R`\(B\) translated so its origin moves to \(z\)`, [R`\(B\) reflected about \(z\)`, R`\(B\) eroded by \(z\)`, R`the complement of \(B\) at \(z\)`], R`\((B)_z = \{b + z\}\).`)
            ] },

          { id: "erosion", title: "Erosion", goal: "Erode a small binary picture by hand: keep z only if B fits.",
            pages: [
              { title: "Definition: where does B fit?", fig: { type: "bin", items: [{ rows: show(L), label: "A" }, { rows: diff(L, Le), label: "A ⊖ B (red = removed)" }], op: "→" },
                html: h.F(R`A \ominus B = \{\, z \mid (B)_z \subseteq A \,\} = \{\, z \mid (B)_z \cap A^c = \varnothing \,\}`) +
                  R`<p>Put the origin of \(B\) on each pixel \(z\). If <b>all</b> of \(B\) lands on foreground, \(z\) stays 1. If any part of \(B\) touches background, \(z\) becomes 0. With a 0/1 image and a flat SE, that is a <b>minimum</b> over the SE window.</p>
                  <p>Effect: objects <b>shrink</b>; parts thinner than the SE <b>disappear</b>; small white specks vanish. Above, the 2-pixel-wide leg can't hold a 3×3 square anywhere, so it is gone; only the middle row of the block survives.</p>` +
                  h.key(R`Erosion = "does B <b>fit</b> inside A?" Shrinks, thins, removes small objects and bridges.`) },
              { title: "Worked: erode by a 3×3 square", fig: { type: "bin", items: [{ rows: mark(L, [[2, 3], [2, 4], [5, 3]]), label: "A (gold = three test positions)" }, SQ], op: "⊖" },
                html: R`<p>A is a 5×3 block (rows 1–3, columns 2–6) with a 2-wide leg (rows 4–6, columns 2–3). Erode with the 3×3 square.</p>`,
                steps: [R`<b>Rule:</b> \(z\) survives only if its whole 3×3 neighborhood is 1.`, R`<b>Pixel (2, 3)</b> (middle row of the block): rows 1–3 × columns 2–4 are all 1. <b>Stays.</b> Same for (2, 4) and (2, 5).`, R`<b>Pixel (1, 3)</b> (top row): its neighborhood includes row 0, which is background. <b>Removed.</b> Every edge pixel of the block goes the same way.`, R`<b>Pixel (5, 3)</b> (in the leg): its neighborhood includes column 4, which is background in rows 4–6. <b>Removed.</b> The leg is only 2 wide, so no 3×3 fits anywhere in it.`, R`<b>Result:</b> ` + count(Le) + R` pixels: (2, 3), (2, 4), (2, 5). Area went from ` + count(L) + " to " + count(Le) + "."] },
              { title: "Erosion with a long thin SE", fig: { type: "img", src: "shapes", panels: [["A: thresholded test image", ["thresh:0.6"]], ["A ⊖ 3×3", ["thresh:0.6", "min:3"]], ["A ⊖ 7×7", ["thresh:0.6", "min:7"]]] },
                html: R`<p>The slides' example: if the SE is as <b>tall</b> as a rectangle A, eroding gives a single horizontal line (the only vertical position where B fits is the middle). In general erosion keeps the positions where the SE fits, so the <b>size and shape of B</b> decide what survives: a bigger SE erases more.</p>` +
                  h.trap(R`"Erosion makes objects larger" is <b>false</b>. Erosion shrinks (when the origin is inside B); dilation grows.`) }
            ],
            remember: [R`\(A \ominus B = \{z \mid (B)_z \subseteq A\}\) = where B fits. 📝`, R`Same as \(\{z \mid (B)_z \cap A^c = \varnothing\}\).`, R`Binary + flat SE: erosion = min over the window. Shrinks; removes parts thinner than B.`],
            check: [
              Q(R`\(A \ominus B\) is the set of all \(z\) such that…`, R`\((B)_z \subseteq A\)`, [R`\((\hat B)_z \cap A \ne \varnothing\)`, R`\((B)_z \cap A \ne \varnothing\)`, R`\((B)_z \supseteq A\)`], "Erosion: B translated to z fits inside A."),
              TF(R`Eroding with a 3×3 square removes every part of an object that is less than 3 pixels thick.`, true, "No 3×3 square fits in a 2-pixel-wide part."),
              Q(R`A solid 6×6 square is eroded by a 3×3 square SE (origin at center). Result?`, "A 4×4 square", ["A 3×3 square", "An 8×8 square", "A 6×6 square"], "One pixel is peeled off every side: 6 − 2 = 4."),
              Q(R`On a binary image with a flat 3×3 SE, erosion is the same as a 3×3…`, "minimum filter", ["maximum filter", "median filter", "mean filter"], "The output is 1 only if every pixel in the window is 1."),
              TF(R`Erosion can be written \(A \ominus B = \{z \mid (B)_z \cap A \ne \varnothing\}\).`, false, R`That's "touches A", which is dilation-like. Erosion is \(\{z \mid (B)_z \cap A^c = \varnothing\}\): never touching the background.`),
              Q(R`A 1-pixel-wide line is eroded by a 3×3 square. What remains?`, "Nothing", ["The same line", "A 3-pixel-wide line", "Only the two end points"], "The square never fits inside a 1-pixel-wide line.")
            ] },

          { id: "dilation", title: "Dilation", goal: "Dilate by hand: keep z if the reflected B hits A at all.",
            pages: [
              { title: "Definition: where does B̂ touch A?", fig: { type: "bin", items: [{ rows: show(L), label: "A" }, { rows: diff(L, Ld), label: "A ⊕ B (green = added)" }], op: "→" },
                html: h.F(R`A \oplus B = \{\, z \mid (\hat B)_z \cap A \ne \varnothing \,\} = \{\, z \mid [(\hat B)_z \cap A] \subseteq A \,\}`) +
                  R`<p>Reflect \(B\), put its origin on \(z\). If it overlaps A by <b>at least one</b> pixel, \(z\) becomes 1. Binary + flat SE: a <b>maximum</b> over the window. With a symmetric SE you can skip the reflection.</p>
                  <p>Effect: objects <b>grow</b>; small gaps and holes fill; <b>broken pieces join</b> (the slides' example: text with broken characters gets its gaps bridged). A small square SE grows A by <b>half the SE width</b> on every side.</p>` +
                  h.key(R`Dilation = "does B̂ <b>hit</b> A?" Grows, bridges gaps. Erosion = fit, dilation = hit.`) },
              { title: "Worked: dilate by a 3×3 square", fig: { type: "bin", items: [{ rows: diff(L, Ld), label: "A ⊕ 3×3 (green = added)" }] },
                html: R`<p>Same A as before (block + leg), 3×3 square SE (symmetric, so \(\hat B = B\)).</p>`,
                steps: [R`<b>Rule:</b> \(z\) becomes 1 if <b>any</b> pixel in its 3×3 neighborhood is 1.`, R`Every background pixel touching A (including diagonally) becomes 1, so A grows by one pixel on <b>every</b> side, corners included.`, R`The notch to the right of the leg (rows 4–6, columns 4+) gets a 1-pixel strip added along the leg and below the block.`, R`<b>Area:</b> ` + count(L) + " → " + count(Ld) + R` pixels. A 3×3 SE adds a 1-pixel ring = half of its width (3 − 1)/2.`] },
              { title: "Properties to know", fig: { type: "vs", items: [["Erosion ⊖", R`<p>Fit. Min. Shrinks.</p><p><b>Not</b> commutative: \(A \ominus B \ne B \ominus A\).</p>`], ["Dilation ⊕", R`<p>Hit. Max. Grows.</p><p><b>Commutative</b>: \(A \oplus B = B \oplus A\). Associative.</p>`]] },
                html: R`<p>Dilation is a lot like convolution: flip B (reflection) and slide it. That's why the definition uses \(\hat B\). Erosion doesn't flip.</p>` +
                  h.trap(R`Erosion and dilation are <b>not inverses</b>. Eroding then dilating does not give A back (that's an <b>opening</b>, next chunk): whatever vanished during erosion is gone for good.`) +
                  h.note(R`\(A \ominus B = \{z \mid (B)_z \subseteq A\}\) (fit) and \(A \oplus B = \{z \mid (\hat B)_z \cap A \ne \varnothing\}\) (hit).`) }
            ],
            remember: [R`\(A \oplus B = \{z \mid (\hat B)_z \cap A \ne \varnothing\}\) = where the reflected B hits A. 📝`, R`Binary + flat SE: dilation = max over the window. Grows by half the SE width; joins broken pieces.`, R`Dilation is commutative; erosion is not. They are not inverses of each other.`],
            check: [
              Q(R`\(A \oplus B\) is the set of all \(z\) such that…`, R`\((\hat B)_z \cap A \ne \varnothing\)`, [R`\((B)_z \subseteq A\)`, R`\((\hat B)_z \cap A = \varnothing\)`, R`\((B)_z \subseteq A^c\)`], "Dilation: the reflected, translated B overlaps A by at least one pixel."),
              Q(R`A solid 4×4 square is dilated by a 3×3 square SE. Result?`, "A 6×6 square", ["A 5×5 square", "A 4×4 square", "A 7×7 square"], "One pixel is added on each side: 4 + 2 = 6."),
              TF(R`Dilation can join the broken strokes of characters in a poorly scanned text image.`, true, "It bridges gaps smaller than the SE."),
              TF(R`Erosion is commutative: \(A \ominus B = B \ominus A\).`, false, "Dilation is commutative (like convolution); erosion is not."),
              TF(R`Eroding an image and then dilating it with the same SE always gives back the original image.`, false, "Anything erased by the erosion can't come back. Erosion then dilation is an opening."),
              Q(R`Dilation with a flat SE on a binary image is the same as a…`, "maximum filter", ["minimum filter", "median filter", "Laplacian"], "The output is 1 if any pixel in the window is 1.")
            ] },

          { id: "openclose", title: "Opening and closing", goal: "Know which order is which, what each removes, and do one by hand.",
            pages: [
              { title: "Opening: erode, then dilate", fig: { type: "bin", items: [{ rows: show(O), label: "A" }, { rows: diff(O, Oe), label: "A ⊖ B" }, { rows: diff(O, Oo), label: "A ∘ B = (A ⊖ B) ⊕ B" }], op: "→" },
                html: h.F(R`A \circ B = (A \ominus B) \oplus B = \bigcup \{\, (B)_z \mid (B)_z \subseteq A \,\}`) +
                  R`<p>The opening is the <b>union of every translate of B that fits inside A</b>. Picture sliding B around inside A and painting wherever it can go: whatever B can't reach is cut off.</p>
                  <p>Opening <b>smooths the contour</b>, <b>breaks narrow isthmuses</b> (thin bridges), <b>eliminates thin protrusions</b>, and removes sharp (convex) corners. Above, the 1-pixel bridge and the 1-pixel spur are gone; the two blocks come back exactly.</p>` },
              { title: "Closing: dilate, then erode", fig: { type: "bin", items: [{ rows: show(C), label: "A (a hole + a thin gulf)" }, { rows: diff(C, Cd), label: "A ⊕ B" }, { rows: diff(C, Cc), label: "A • B = (A ⊕ B) ⊖ B" }], op: "→" },
                html: h.F(R`A \bullet B = (A \oplus B) \ominus B`) +
                  R`<p>Closing also smooths contours, but from the outside: it <b>fuses narrow breaks</b> and <b>long thin gulfs</b>, <b>eliminates small holes</b>, and fills gaps in the contour. Geometric picture with a round SE: <b>roll the ball on the outside</b> of A; everything the ball can't get into becomes part of A•B.</p>
                  <p>(The opening, by the same picture, rolls the ball on the <b>inside</b>.)</p>` +
                  h.note(R`Opening \(A \circ B = (A \ominus B) \oplus B\): removes thin bits <b>of the object</b>. Closing \(A \bullet B = (A \oplus B) \ominus B\): fills thin gaps <b>in the object</b>.`) },
              { title: "Worked: which one cleans which noise?", fig: { type: "img", src: "shapes", panels: [["Binary A + specks + pinholes", ["thresh:0.6", "sp:0.04"]], ["Opening 3×3", ["thresh:0.6", "sp:0.04", "open:3"]], ["Then closing 3×3", ["thresh:0.6", "sp:0.04", "open:3", "close:3"]]] },
                html: R`<p>The slides' fingerprint example: ridges with white specks in the background and black gaps inside the ridges.</p>`,
                steps: [R`<b>White specks on the black background</b> are small objects. An erosion deletes them (B can't fit); the following dilation restores the size of the real ridges. Erode then dilate = <b>opening</b>.`, R`<b>Black gaps inside the ridges</b> are small holes. A dilation fills them; the following erosion restores the ridge thickness. Dilate then erode = <b>closing</b>.`, R`So "opening followed by closing" is a standard morphological noise filter for binary images.`, R`<b>Watch out:</b> the slides label these two steps the other way round ("completing a closing" after erode-then-dilate). Go by the definition: erosion first = opening.`] }
            ],
            remember: [R`Opening \(A \circ B = (A \ominus B) \oplus B\) = union of translates of B that fit in A. Removes thin protrusions, breaks isthmuses, smooths from inside. 📝`, R`Closing \(A \bullet B = (A \oplus B) \ominus B\). Fills small holes, fuses narrow breaks and thin gulfs; "roll the ball outside". 📝`, R`Open then close = binary noise cleanup (specks, then pinholes). Slides mislabel the order in the fingerprint example.`],
            check: [
              Q(R`The opening \(A \circ B\) is…`, R`\((A \ominus B) \oplus B\)`, [R`\((A \oplus B) \ominus B\)`, R`\(A - (A \ominus B)\)`, R`\((A \ominus B) \cap (A^c \ominus B)\)`], "Opening = erosion first, then dilation."),
              Q(R`Which operation fills small holes and fuses narrow breaks in an object?`, "Closing", ["Opening", "Erosion", "Boundary extraction"], "Dilation fills, the erosion restores size."),
              TF(R`An opening can break a narrow isthmus (thin bridge) joining two parts of an object.`, true, "The erosion removes the bridge and the dilation can't restore it."),
              TF(R`Closing is erosion followed by dilation.`, false, R`That's opening. Closing is \(A \bullet B = (A \oplus B) \ominus B\): dilation first.`),
              Q(R`An object has thin protrusions (spurs) you want to remove without changing its size much. Use…`, "Opening", ["Closing", "Dilation", "Hole filling"], "Opening removes everything the SE can't fit into, then restores the rest."),
              Q(R`The opening of A by B can be described as…`, R`the union of all translates of B that fit inside A`, [R`the set of points where B̂ touches A`, R`everything the ball can't reach from outside`, R`A minus its erosion`], "That's the geometric view of opening."),
              TF(R`"Rolling the ball" around the outside of A describes the opening A ∘ B.`, false, "Outside = closing. The opening rolls the ball inside A.")
            ] }
        ],
        cards: [
          [R`What is morphological image processing?`, R`Nonlinear, set-based operations that extract shape components: boundaries, skeletons, convex hull.`],
          [R`Reflection \(\hat B\)`, R`\(\{w \mid w = -b,\ b \in B\}\): B rotated 180° about its origin.`],
          [R`Translation \((B)_z\)`, R`\(\{c \mid c = b + z,\ b \in B\}\)`],
          [R`Structuring element`, R`A small set (with an origin) used to probe the image for properties of interest.`],
          [R`Erosion \(A \ominus B\)`, R`\(\{z \mid (B)_z \subseteq A\}\) = \(\{z \mid (B)_z \cap A^c = \varnothing\}\). Where B fits. Shrinks.`],
          [R`Dilation \(A \oplus B\)`, R`\(\{z \mid (\hat B)_z \cap A \ne \varnothing\}\). Where reflected B hits A. Grows.`],
          [R`Erosion / dilation as filters (binary, flat SE)`, R`Erosion = min filter. Dilation = max filter.`],
          [R`n×n square eroded by 3×3 square`, R`(n − 2)×(n − 2). Dilated: (n + 2)×(n + 2).`],
          [R`Opening \(A \circ B\)`, R`\((A \ominus B) \oplus B\) = union of translates of B that fit in A.`],
          [R`Closing \(A \bullet B\)`, R`\((A \oplus B) \ominus B\)`],
          [R`What does opening do?`, R`Smooths contour, breaks narrow isthmuses, removes thin protrusions and sharp corners.`],
          [R`What does closing do?`, R`Fuses narrow breaks and long thin gulfs, removes small holes, fills contour gaps.`],
          [R`Which is commutative: erosion or dilation?`, R`Dilation. Erosion is not.`],
          [R`Binary noise cleanup: white specks + black pinholes`, R`Opening (removes specks), then closing (fills pinholes).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "duality", title: "Duality and the properties of opening and closing", goal: "Write the duality pairs and the three properties of each.",
            pages: [
              { title: "Erosion and dilation are duals", fig: { type: "bin", items: [{ rows: show(comp(Le)), label: "(A ⊖ B)ᶜ" }, { rows: show(dilate(comp(L), B3)), label: "Aᶜ ⊕ B̂" }], op: "=" },
                html: h.F(R`(A \ominus B)^c = A^c \oplus \hat B \qquad\qquad (A \oplus B)^c = A^c \ominus \hat B`) +
                  R`<p>"Dual with respect to <b>complementation and reflection</b>": eroding the object is the same as dilating the background (with the reflected SE), and vice versa. Shrinking the white = growing the black.</p>` +
                  (dualOK ? R`<p>The two pictures above are computed separately from the L-shaped A of Tier 1 (3×3 square, so \(\hat B = B\)): they match pixel for pixel.</p>` : "") },
              { title: "Proof of the first one (understand it)", fig: { type: "flow", steps: ["(A ⊖ B)ᶜ", "{z | (B)z ⊆ A}ᶜ", "{z | (B)z ∩ Aᶜ = ∅}ᶜ", "{z | (B)z ∩ Aᶜ ≠ ∅}", "Aᶜ ⊕ B̂"] },
                html: R`<p>Start from the "doesn't touch the background" form of erosion, complement it (= flip "= ∅" to "≠ ∅"), and recognize dilation. Dilation of a set X by S is \(\{z \mid (\hat S)_z \cap X \ne \varnothing\}\); here \(X = A^c\) and \(\hat S = B\), so \(S = \hat B\).</p>` },
              { title: "Opening and closing: duality + three properties", fig: { type: "vs", items: [["Opening A ∘ B", R`<ol><li>\(A \circ B \subseteq A\)</li><li>\(C \subseteq D \Rightarrow C \circ B \subseteq D \circ B\)</li><li>\((A \circ B) \circ B = A \circ B\)</li></ol>`], ["Closing A • B", R`<ol><li>\(A \subseteq A \bullet B\)</li><li>\(C \subseteq D \Rightarrow C \bullet B \subseteq D \bullet B\)</li><li>\((A \bullet B) \bullet B = A \bullet B\)</li></ol>`]] },
                html: h.F(R`(A \bullet B)^c = A^c \circ \hat B \qquad\qquad (A \circ B)^c = A^c \bullet \hat B`) +
                  R`<p>In words: opening is <b>anti-extensive</b> (result inside A), closing is <b>extensive</b> (result contains A), both are <b>increasing</b> (monotone), and both are <b>idempotent</b>: doing it a second time with the same B changes nothing.</p>` +
                  h.trap(R`Erosion and dilation are <b>not</b> idempotent (erode twice = erode more). Opening and closing <b>are</b>.`) +
                  h.note(R`\((A \ominus B)^c = A^c \oplus \hat B\); \((A \bullet B)^c = A^c \circ \hat B\). Opening ⊆ A ⊆ closing; both idempotent.`) }
            ],
            remember: [R`\((A \ominus B)^c = A^c \oplus \hat B\), \((A \oplus B)^c = A^c \ominus \hat B\). 📝`, R`\((A \bullet B)^c = A^c \circ \hat B\), \((A \circ B)^c = A^c \bullet \hat B\).`, R`\(A \circ B \subseteq A \subseteq A \bullet B\); both increasing; both idempotent.`],
            check: [
              Q(R`\((A \ominus B)^c\) equals…`, R`\(A^c \oplus \hat B\)`, [R`\(A^c \ominus \hat B\)`, R`\(A \oplus B^c\)`, R`\(A^c \ominus B\)`], "Erosion of A = dilation of the background by the reflected SE."),
              TF(R`\((A \circ B) \circ B = A \circ B\).`, true, "Opening is idempotent."),
              TF(R`The opening of A is always a subset of A.`, true, "Opening is anti-extensive."),
              TF(R`The closing of A is always a subset of A.`, false, R`It's the other way: \(A \subseteq A \bullet B\).`),
              TF(R`Eroding twice with the same SE gives the same result as eroding once.`, false, "Erosion keeps shrinking; it's opening and closing that are idempotent."),
              Q(R`If \(C \subseteq D\), then…`, R`\(C \circ B \subseteq D \circ B\)`, [R`\(D \circ B \subseteq C \circ B\)`, R`\(C \circ B = D \circ B\)`, R`\(C \bullet B \supseteq D \bullet B\)`], "Opening and closing are increasing.")
            ] },

          { id: "hitmiss", title: "Hit-or-miss transform", goal: "Find a shape with a pair of SEs: B1 fits the object, B2 fits the background.",
            pages: [
              { title: "Two probes: one inside, one outside", fig: { type: "bin", items: [{ rows: [".#."], origin: [0, 1], label: "D (the shape we want)" }, { rows: ["###", "#.#", "###"], origin: [1, 1], label: "W − D (local background)" }] },
                html: R`<p>To find where a shape \(D\) occurs, enclose it in a slightly bigger window \(W\). Then \(W - D\) is its <b>local background</b>. A match needs \(D\) to fit the <b>object</b> and \(W - D\) to fit the <b>background</b> at the same spot:</p>` +
                  h.F(R`A \circledast B = (A \ominus D) \cap \big[A^c \ominus (W - D)\big] \qquad\text{or with } B = (B_1, B_2):\ A \circledast B = (A \ominus B_1) \cap (A^c \ominus B_2)`) +
                  R`<p>\(B_1\) probes the inside of objects, \(B_2\) the outside. It needs a <b>matched pair</b> of SEs. The background part is what makes it detect the shape <b>exactly</b>: a bigger object that contains D would pass the first test but fail the second.</p>` },
              { title: "Worked: find isolated single pixels", fig: { type: "bin", items: [{ rows: show(HM), label: "A" }, { rows: mark(HM, hmHits), label: "A ⊛ B (gold = matches)" }], op: "→" },
                html: R`<p>\(B_1\) = just the center pixel, \(B_2\) = its 8 neighbors (outside the image counts as background).</p>`,
                steps: [R`\(A \ominus B_1\) with a 1-pixel SE is just \(A\): every foreground pixel passes.`, R`\(A^c \ominus B_2\): keep the positions whose <b>8 neighbors are all background</b>.`, R`Intersect: a foreground pixel whose 8 neighbors are all background, i.e. an <b>isolated point</b>. Here there are ` + hmHits.length + R` of them: ` + hmHits.map(function (p) { return "(" + p[0] + ", " + p[1] + ")"; }).join(", ") + ".", R`The 2×3 block and the 2-pixel piece fail: their pixels pass the first test but have foreground neighbors, so they fail the second.`] },
              { title: "The slides' \"find the D\" example", fig: { type: "flow", steps: ["A ⊖ D<br><small>D's center survives; C (bigger) leaves some points</small>", "Aᶜ ⊖ (W − D)<br><small>background fits around D (E is smaller: also fits)</small>", "intersection<br><small>only D's location</small>"], hi: [2] },
                html: R`<p>Three shapes C (bigger), D, E (smaller). Eroding A by D leaves D's single point and a small area of C; E is gone (smaller than D). Eroding \(A^c\) by \(W - D\) keeps D's center (and other places). Only D's location is in both: <b>D is located</b>.</p>` +
                  h.note(R`\(A \circledast B = (A \ominus B_1) \cap (A^c \ominus B_2)\); \(B_1\) = object (D), \(B_2\) = local background (W − D).`) }
            ],
            remember: [R`Hit-or-miss: \(A \circledast B = (A \ominus B_1) \cap (A^c \ominus B_2)\), \(B_1 = D\), \(B_2 = W - D\). 📝`, R`Needs a matched pair of SEs: one probes the object, one the background.`, R`It finds the exact shape: larger shapes fail the background test, smaller ones fail the object test.`],
            check: [
              Q(R`The hit-or-miss transform \(A \circledast B\) with \(B = (B_1, B_2)\) is…`, R`\((A \ominus B_1) \cap (A^c \ominus B_2)\)`, [R`\((A \oplus B_1) \cap (A^c \oplus B_2)\)`, R`\((A \ominus B_1) \cup (A \ominus B_2)\)`, R`\(A - (A \ominus B)\)`], "Erode the object by B1 and the background by B2, then intersect."),
              TF(R`The hit-or-miss transform uses a pair of structuring elements: one probes the objects, the other the background.`, true, "B1 inside, B2 outside."),
              Q(R`In hit-or-miss shape detection, W − D is…`, "the local background around D", ["the shape itself", "the complement of the whole image", "D dilated by W"], "W is a window slightly bigger than D."),
              TF(R`Using only \(A \ominus D\) (no background test) would also flag positions inside shapes larger than D.`, true, "Bigger shapes contain D, so D fits in them; the background SE rules them out."),
              Q(R`To find foreground pixels with no foreground 8-neighbors, \(B_2\) should be…`, "the 8 neighbors of the center", ["the center pixel only", "a 3×3 square including the center", "a 1×3 horizontal line"], "B2 must fit in the background around the point.")
            ] },

          { id: "boundary", title: "Boundary extraction", goal: "β(A) = A − (A ⊖ B), and how thick the boundary is.",
            pages: [
              { title: "Boundary = A minus its erosion", fig: { type: "bin", items: [{ rows: show(L), label: "A" }, { rows: show(Le), label: "A ⊖ B (interior)" }, { rows: show(Lb), label: "β(A) = A − (A ⊖ B)" }], op: "→" },
                html: h.F(R`\beta(A) = A - (A \ominus B)`) +
                  R`<p>The erosion is the <b>interior</b> of A; subtracting it leaves the <b>boundary</b>. With a 3×3 square of 1s the boundary is <b>1 pixel thick</b>: exactly the pixels of A that have at least one background pixel among their 8 neighbors.</p>` },
              { title: "How thick? (the slide question)", fig: { type: "bin", cell: 16, items: [{ rows: show(BigB5), label: "β(A) with a 5×5 SE: 2 pixels thick" }] },
                html: R`<p>The slide asks: a 3×3 SE gives a <b>?</b>-pixel boundary; a 5×5 gives <b>??</b></p>`,
                steps: [R`A 3×3 square erodes <b>1</b> pixel off every side (half-width \((3-1)/2 = 1\)). So the boundary is <b>1 pixel</b> thick.`, R`A 5×5 square erodes <b>2</b> pixels off every side (half-width \((5-1)/2 = 2\)). So the boundary is <b>2 pixels</b> thick.`, R`In general an \(n \times n\) SE gives a boundary \((n-1)/2\) pixels thick.`] },
              { title: "Count it", fig: { type: "bin", items: [{ rows: diff(L, Le).map(function (r) { return r.replace(/x/g, "*"); }), label: "gold = boundary, white = interior" }] },
                html: R`<p>Our L shape has ` + count(L) + R` pixels and its erosion has ` + count(Le) + R`, so the boundary has \(` + count(L) + " - " + count(Le) + " = " + count(Lb) + R`\) pixels. On the gray-scale test image the same idea (image minus its 3×3 min filter) draws the outlines of every object.</p>` +
                  h.note(R`\(\beta(A) = A - (A \ominus B)\). 3×3 → 1-pixel boundary, 5×5 → 2-pixel.`) }
            ],
            remember: [R`\(\beta(A) = A - (A \ominus B)\): the erosion is the interior; the difference is the boundary. 📝`, R`3×3 SE → 1-pixel-thick boundary; 5×5 → 2 pixels; n×n → (n−1)/2.`],
            check: [
              Q(R`The boundary of A is extracted by…`, R`\(A - (A \ominus B)\)`, [R`\((A \oplus B) - A\) only`, R`\(A \cap (A \ominus B)\)`, R`\(A \ominus B\)`], "Subtract the interior (erosion) from A."),
              Q(R`Boundary extraction with a 5×5 square SE gives a boundary how thick?`, "2 pixels", ["1 pixel", "5 pixels", "3 pixels"], "The 5×5 erosion peels 2 pixels off each side."),
              Q(R`A solid 7×7 square. How many pixels are in β(A) with a 3×3 square SE?`, "24", ["25", "49", "28"], "49 − 25 (the 5×5 interior) = 24."),
              TF(R`In \(\beta(A) = A - (A \ominus B)\), a 5×5 SE gives a thinner boundary than a 3×3 SE.`, false, "Thicker: 2 pixels instead of 1, because the 5×5 erosion peels off more.")
            ] },

          { id: "fillcc", title: "Hole filling and connected components", goal: "Run the conditional-dilation iterations: Xk = (Xk−1 ⊕ B) ∩ Aᶜ or ∩ A.",
            pages: [
              { title: "Hole filling", fig: { type: "bin", items: [{ rows: mark(RING, [[3, 4]]), label: "A (boundary) + seed (gold)" }, { rows: show(fillSteps[fillSteps.length - 1]), label: "X_k at convergence" }, { rows: show(filled), label: "A ∪ X_k" }], op: "→" },
                html: R`<p>A <b>hole</b> = a background region surrounded by a connected border of foreground pixels. Given one point inside each hole:</p><ol><li>\(X_0\) = all 0s except a 1 at the seed point.</li><li>Repeat until \(X_k = X_{k-1}\):</li></ol>` +
                  h.F(R`X_k = (X_{k-1} \oplus B) \cap A^c, \qquad k = 1, 2, 3, \dots`) +
                  R`<p>Answer: \(X_k \cup A\). The dilation grows the seed; intersecting with \(A^c\) stops it at the boundary. That's a <b>conditional dilation</b>. B is the <b>cross</b> (4-neighbors), so it can't leak through the diagonal steps of an 8-connected boundary.</p>` },
              { title: "Worked: count the iterations", fig: { type: "bin", items: fillSteps.slice(1, fillSteps.length - 1).map(function (X, i) { return { rows: show(X), label: "X" + (i + 1) }; }).concat([{ rows: show(fillSteps[fillSteps.length - 1]), label: "X" + (fillSteps.length - 1) + " (stops)" }]) },
                html: R`<p>Seed at (3, 4), cross SE, boundary = the ring.</p>`,
                steps: [R`\(X_1 = (X_0 \oplus B) \cap A^c\): the seed plus its 4 neighbors (all inside the hole): ` + count(fillSteps[1]) + " pixels.", R`Each step adds one more "diamond" layer, cut off wherever the ring is.`, R`It stops at \(X_{` + (fillSteps.length - 1) + R`}\) (the next step changes nothing): ` + count(fillSteps[fillSteps.length - 1]) + R` hole pixels.`, R`Filled region \(A \cup X_k\): ` + count(RING) + " + " + count(fillSteps[fillSteps.length - 1]) + " = " + count(filled) + R` pixels.`] },
              { title: "Extracting a connected component", fig: { type: "bin", items: [{ rows: mark(CC, [[1, 1]]), label: "A + seed in the left object" }, { rows: show(ccSteps[ccSteps.length - 1]), label: "X_k: just that component" }], op: "→" },
                html: h.F(R`X_k = (X_{k-1} \oplus B) \cap A, \qquad \text{until } X_k = X_{k-1}`) +
                  R`<p>Same idea, but intersect with \(A\) (not \(A^c\)): the seed grows only through foreground, so it collects exactly the pixels <b>connected</b> to it. With a 3×3 square B that means <b>8-connected</b>. Here it took ` + (ccSteps.length - 1) + R` iterations and found ` + count(ccSteps[ccSteps.length - 1]) + R` pixels; the right-hand object is never reached. Central to automated inspection (e.g. finding particles in a thresholded X-ray of food).</p>` +
                  h.note(R`Hole filling: \(X_k = (X_{k-1} \oplus B) \cap A^c\), answer \(X_k \cup A\). Connected component: \(X_k = (X_{k-1} \oplus B) \cap A\). Stop when \(X_k = X_{k-1}\).`) }
            ],
            remember: [R`Hole filling: \(X_0\) = seed, \(X_k = (X_{k-1} \oplus B) \cap A^c\), result \(X_k \cup A\). Cross SE. 📝`, R`Connected component: \(X_k = (X_{k-1} \oplus B) \cap A\) (3×3 square → 8-connectivity). 📝`, R`Both are conditional dilations; stop when \(X_k = X_{k-1}\). Each needs a starting point.`],
            check: [
              Q(R`Hole filling iterates…`, R`\(X_k = (X_{k-1} \oplus B) \cap A^c\)`, [R`\(X_k = (X_{k-1} \oplus B) \cap A\)`, R`\(X_k = (X_{k-1} \ominus B) \cup A\)`, R`\(X_k = X_{k-1} - (X_{k-1} \ominus B)\)`], "Grow the seed, but only through background (Aᶜ)."),
              Q(R`Extracting a connected component iterates…`, R`\(X_k = (X_{k-1} \oplus B) \cap A\)`, [R`\(X_k = (X_{k-1} \oplus B) \cap A^c\)`, R`\(X_k = (X_{k-1} \ominus B) \cap A\)`, R`\(X_k = (A \ominus B) \cup X_{k-1}\)`], "Grow the seed only through foreground."),
              TF(R`A dilation followed by intersection with a mask (A or Aᶜ) is called a conditional dilation.`, true, "The mask stops the growth."),
              TF(R`The hole-filling algorithm needs a starting point inside each hole.`, true, "X0 starts with a 1 at a point in each hole."),
              Q(R`Using a 3×3 square SE in connected-component extraction finds components that are…`, "8-connected", ["4-connected", "m-connected", "convex"], "The square reaches all 8 neighbors."),
              Q(R`When does the hole-filling iteration stop?`, R`When \(X_k = X_{k-1}\)`, [R`After exactly 3 iterations`, R`When \(X_k = A\)`, R`When \(X_k\) is empty`], "Nothing changes any more.")
            ] }
        ],
        cards: [
          [R`Duality of erosion and dilation`, R`\((A \ominus B)^c = A^c \oplus \hat B\); \((A \oplus B)^c = A^c \ominus \hat B\)`],
          [R`Duality of opening and closing`, R`\((A \bullet B)^c = A^c \circ \hat B\); \((A \circ B)^c = A^c \bullet \hat B\)`],
          [R`Three properties of opening`, R`\(A \circ B \subseteq A\); \(C \subseteq D \Rightarrow C \circ B \subseteq D \circ B\); \((A \circ B) \circ B = A \circ B\)`],
          [R`Three properties of closing`, R`\(A \subseteq A \bullet B\); \(C \subseteq D \Rightarrow C \bullet B \subseteq D \bullet B\); \((A \bullet B) \bullet B = A \bullet B\)`],
          [R`Which are idempotent: erosion, dilation, opening, closing?`, R`Opening and closing only.`],
          [R`Hit-or-miss transform`, R`\(A \circledast B = (A \ominus B_1) \cap (A^c \ominus B_2)\); B1 = D (object), B2 = W − D (local background).`],
          [R`Why does hit-or-miss need B2?`, R`So larger shapes that contain D are rejected: D must also have background around it.`],
          [R`Boundary extraction`, R`\(\beta(A) = A - (A \ominus B)\)`],
          [R`Boundary thickness with 3×3 and 5×5 SEs`, R`1 pixel and 2 pixels.`],
          [R`Hole filling iteration`, R`\(X_0\) = seed; \(X_k = (X_{k-1} \oplus B) \cap A^c\) until no change; answer \(X_k \cup A\).`],
          [R`Connected component iteration`, R`\(X_k = (X_{k-1} \oplus B) \cap A\) until \(X_k = X_{k-1}\).`],
          [R`Conditional dilation`, R`A dilation followed by intersection with a mask, so growth stops at the mask's edge.`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "hull", title: "Convex hull", goal: "Definition, and the iterated hit-or-miss recipe.",
            pages: [
              { title: "Convex set, convex hull", fig: { type: "bin", items: [{ rows: [".........", ".###.###.", ".###.###.", ".#######.", ".#######.", "........."], label: "A (not convex: a notch)" }, { rows: [".........", ".###+###.", ".###+###.", ".#######.", ".#######.", "........."], label: "C(A): the notch is filled" }], op: "→" },
                html: R`<p>A set is <b>convex</b> if the straight segment joining <b>any two points</b> of it lies entirely inside it. The <b>convex hull</b> \(H\) of a set \(S\) is the <b>smallest convex set containing S</b>. \(H - S\) is the <b>convex deficiency</b>.</p>` },
              { title: "The algorithm: four SEs, repeated hit-or-miss", fig: { type: "bin", items: [{ rows: ["#??", "#??", "#??"], origin: [1, 1], label: "B¹" }, { rows: ["###", "???", "???"], origin: [1, 1], label: "B²" }, { rows: ["??#", "??#", "??#"], origin: [1, 1], label: "B³" }, { rows: ["???", "???", "###"], origin: [1, 1], label: "B⁴" }] },
                html: R`<p>Each \(B^i\) has three 1s along one side; hatched = don't care. For each \(i\), start with \(X_0^i = A\) and repeat until it stops changing:</p>` +
                  h.F(R`X_k^i = (X_{k-1} \circledast B^i) \cup A, \qquad D^i = X_k^i \text{ at convergence}, \qquad C(A) = \bigcup_{i=1}^{4} D^i`) +
                  R`<p>\(B^1\) finds every background-or-not location with three 1s on its left and adds it: the object is filled in from that side. Doing all four directions and taking the union gives the hull.</p>` +
                  h.trap(R`The result can grow <b>beyond</b> the true convex hull (the slides note the object grew considerably and "violates the definition"). The fix: limit growth so the result doesn't extend past the <b>bounding box</b> (the smallest rectangle around the original object).`) }
            ],
            remember: [R`Convex: the segment between any two points stays inside. Convex hull = smallest convex set containing S. 📝`, R`\(X_k^i = (X_{k-1} \circledast B^i) \cup A\) for 4 SEs; \(C(A) = \bigcup D^i\).`, R`Can overshoot: limit growth to the bounding box.`],
            check: [
              Q(R`The convex hull of a set S is…`, "the smallest convex set containing S", ["the largest convex set inside S", "the boundary of S", "S minus its erosion"], "Definition."),
              TF(R`The convex hull of S is the largest convex set contained in S.`, false, "Smallest convex set containing S."),
              Q(R`The morphological convex hull algorithm repeatedly applies…`, "hit-or-miss with four structuring elements", ["erosion with a disk", "opening and closing", "thinning with eight SEs"], R`\(X_k^i = (X_{k-1} \circledast B^i) \cup A\).`),
              TF(R`The basic morphological convex-hull algorithm can make the object grow beyond its true convex hull; limiting growth to the bounding box fixes this.`, true, "The slides point out the violation.")
            ] },

          { id: "thinthick", title: "Thinning and thickening", goal: "A ⊗ B = A − (A ⊛ B) and A ⊙ B = A ∪ (A ⊛ B).",
            pages: [
              { title: "Thinning: the SE \"eats\" matching pixels", fig: { type: "bin", items: [{ rows: ["000", "?#?", "###"], origin: [1, 1], label: "B¹ (blue ring = must be 0)" }, { rows: ["?00", "##0", "?#?"], origin: [1, 1], label: "B² (B¹ rotated 45°)" }] },
                html: h.F(R`A \otimes B = A - (A \circledast B) = A \cap (A \circledast B)^c`) +
                  R`<p>Wherever the hit-or-miss SE matches, <b>remove</b> that pixel. To thin symmetrically, use a <b>sequence</b> of SEs, each a rotated version of the previous one (8 rotations in G&W):</p>` +
                  h.F(R`\{B\} = \{B^1, B^2, \dots, B^n\}, \qquad A \otimes \{B\} = ((\dots((A \otimes B^1) \otimes B^2) \dots) \otimes B^n)`) +
                  R`<p>Repeat the whole pass until nothing changes. Thinning (based on 8-connectivity) reduces objects to their <b>basic structure</b>, about one pixel thick. It's the counterpart of the convex hull, which built objects up.</p>` },
              { title: "Thickening: the dual", fig: { type: "flow", steps: ["A", "complement: Aᶜ", "thin Aᶜ", "complement the result", "remove disconnected points"], hi: [4] },
                html: h.F(R`A \odot B = A \cup (A \circledast B), \qquad A \odot \{B\} = ((\dots((A \odot B^1) \odot B^2) \dots) \odot B^n)`) +
                  R`<p>Thickening <b>adds</b> pixels wherever the SE matches (SEs have 0s and 1s swapped compared to thinning). In practice it's done the other way: <b>thin the background</b> and complement the result. This can leave stray disconnected points, which are then removed.</p>` +
                  h.note(R`Thinning \(A \otimes B = A - (A \circledast B)\). Thickening \(A \odot B = A \cup (A \circledast B)\); in practice thin \(A^c\), complement, clean up.`) }
            ],
            remember: [R`Thinning \(A \otimes B = A - (A \circledast B) = A \cap (A \circledast B)^c\). 📝`, R`Use a sequence of rotated SEs, repeat until no change.`, R`Thickening \(A \odot B = A \cup (A \circledast B)\); in practice: thin the background, complement, remove disconnected points.`],
            check: [
              Q(R`Thinning of A by B is defined as…`, R`\(A - (A \circledast B)\)`, [R`\(A \cup (A \circledast B)\)`, R`\(A - (A \ominus B)\)`, R`\((A \ominus B) \oplus B\)`], "Remove the pixels where the hit-or-miss matches."),
              Q(R`Thickening of A by B is defined as…`, R`\(A \cup (A \circledast B)\)`, [R`\(A - (A \circledast B)\)`, R`\((A \oplus B) \ominus B\)`, R`\(A \oplus B\)`], "Add the pixels where the hit-or-miss matches."),
              TF(R`Thickening is usually done by thinning the background and complementing the result.`, true, "Then disconnected points are removed."),
              TF(R`Thinning adds a pixel wherever the hit-or-miss structuring element matches.`, false, R`Thinning removes it: \(A - (A \circledast B)\). Thickening adds.`)
            ] }
        ],
        cards: [
          [R`Convex set`, R`The straight segment joining any two of its points lies entirely inside it.`],
          [R`Convex hull`, R`The smallest convex set containing S.`],
          [R`Convex hull algorithm`, R`\(X_k^i = (X_{k-1} \circledast B^i) \cup A\), 4 SEs, until convergence; \(C(A) = \bigcup D^i\). Limit to bounding box.`],
          [R`Thinning`, R`\(A \otimes B = A - (A \circledast B)\), with a sequence of rotated SEs.`],
          [R`Thickening`, R`\(A \odot B = A \cup (A \circledast B)\). Usually: thin Aᶜ, complement, remove disconnected points.`]
        ]
      }
    }
  });
})();
