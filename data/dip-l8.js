/* DIP Lecture 8: Color image processing (lecture8-2025.pdf, G&W ch. 6).
   T1: color fundamentals (cones, hue/saturation/brightness), RGB and CMY/CMYK, RGB → HSI.
   T2: HSI → RGB, trichromatic coefficients, color transformations (intensity scaling in RGB/CMY/HSI).
   T3: color slicing (cube and sphere), color smoothing.
   Chunk ids and question order are progress keys: only append. */
(function () {
  "use strict";
  var Q = Course.Q, TF = Course.TF, R = String.raw, h = Course.h;
  function deg(v) { return v * 180 / Math.PI; }
  function hsi(r, g, b) {
    var I = (r + g + b) / 3, S = r + g + b === 0 ? 0 : 1 - 3 * Math.min(r, g, b) / (r + g + b);
    var num = 0.5 * ((r - g) + (r - b)), den = Math.sqrt((r - g) * (r - g) + (r - b) * (g - b));
    var th = den === 0 ? NaN : deg(Math.acos(Math.max(-1, Math.min(1, num / den))));
    return { H: b <= g ? th : 360 - th, S: S, I: I, th: th, num: num, den: den };
  }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function rgbCss(r, g, b) { return "rgb(" + Math.round(r * 255) + "," + Math.round(g * 255) + "," + Math.round(b * 255) + ")"; }
  var EX = hsi(0.6, 0.4, 0.2), EX2 = hsi(0.2, 0.3, 0.7);

  Course.lecture("dip", {
    id: "l8", n: 8, title: "Color image processing",
    blurb: "Hue, saturation and brightness; RGB, CMY/CMYK and HSI models with conversions; trichromatic coefficients; color transformations, slicing and smoothing.",
    tiers: {
      /* =============================== TIER 1 =============================== */
      t1: {
        chunks: [
          { id: "basics", title: "Color fundamentals", goal: "Cones, and the exact meaning of hue, saturation and brightness.",
            pages: [
              { title: "Why color helps, and how the eye sees it", fig: { type: "tiles", items: [["65%", "red-sensitive cones", ""], ["33%", "green-sensitive cones", ""], ["2%", "blue-sensitive cones", "but the most sensitive"]] },
                html: R`<p>The human visual system can tell apart <b>hundreds of thousands</b> of color shades and intensities, but only about <b>100 shades of gray</b>. That's why color is such a powerful descriptor.</p>
                <p>The eye has <b>6 to 7 million cones</b> in three sensing categories, roughly <b>red, green and blue</b>: about 65% red, 33% green and 2% blue (the blue cones are the most sensitive). Visible light runs from about <b>400 nm (violet) to 700 nm (red)</b>. Because of the three cone types, colors are seen as combinations of the <b>primaries</b> R, G, B.</p>` },
              { title: "Hue, saturation, brightness", fig: { type: "swatch", items: [[rgbCss(0.9, 0.1, 0.1), "Pure red", "hue red, fully saturated"], [rgbCss(0.9, 0.6, 0.6), "Pink", "same hue, less saturated (white added)"], [rgbCss(0.45, 0.05, 0.05), "Dark red", "same hue, lower intensity"], [rgbCss(0.5, 0.5, 0.5), "Gray", "no hue, zero saturation"]] },
                html: R`<p>Three quantities describe any color:</p><ul><li><b>Hue</b>: the <b>dominant wavelength</b> in a mixture of light waves; the dominant color as perceived by an observer (red, orange, yellow...).</li><li><b>Saturation</b>: the <b>relative purity</b>, i.e. the amount of <b>white light</b> mixed with the hue. Pure spectrum colors are fully saturated; pink (red + white) is less saturated.</li><li><b>Brightness</b>: the <b>achromatic</b> notion of intensity.</li></ul><p>Hue and saturation together are called <b>chromaticity</b>.</p>` +
                  h.trap(R`<b>Intensity</b> is physical (determined by the energy). <b>Brightness</b> (luminance as perceived) is psychological. Saturation is about white light, not about how dark a color is.`) }
            ],
            remember: [R`Eye: hundreds of thousands of colors vs ~100 grays. 6–7 million cones: ~65% R, 33% G, 2% B (blue most sensitive). Visible ≈ 400–700 nm.`, R`Hue = dominant wavelength. Saturation = purity (amount of white mixed in). Brightness = achromatic intensity. 📝`, R`Intensity is physical; brightness is psychological.`],
            check: [
              Q(R`Saturation measures…`, "the purity of a color: how much white light is mixed with the hue", ["the dominant wavelength", "the total energy of the light", "how dark the color is"], "Pink is a less saturated red."),
              Q(R`Hue is determined by…`, "the dominant wavelength", ["the amount of white light", "the energy of the light", "the number of cones"], "Hue = which color."),
              TF(R`The human eye can distinguish many more shades of gray than shades of color.`, false, "It's the opposite: about 100 grays vs hundreds of thousands of colors."),
              TF(R`About 65% of the cones are sensitive to red light and only about 2% to blue.`, true, "65% red, 33% green, 2% blue."),
              TF(R`Brightness is a physical quantity that can be measured directly from the light's energy.`, false, "Intensity is physical. Brightness is perceptual (psychological)."),
              Q(R`Visible light spans roughly…`, "400 nm to 700 nm", ["100 nm to 400 nm", "700 nm to 1000 nm", "4 nm to 7 nm"], "Violet to red.")
            ] },

          { id: "models", title: "RGB, CMY and CMYK", goal: "Count RGB colors, convert RGB ↔ CMY, and say why K exists.",
            pages: [
              { title: "RGB: the color cube", fig: { type: "swatch", items: [["rgb(0,0,0)", "Black", "(0, 0, 0)"], ["rgb(255,0,0)", "Red", "(1, 0, 0)"], ["rgb(0,255,0)", "Green", "(0, 1, 0)"], ["rgb(0,0,255)", "Blue", "(0, 0, 1)"], ["rgb(0,255,255)", "Cyan", "(0, 1, 1)"], ["rgb(255,0,255)", "Magenta", "(1, 0, 1)"], ["rgb(255,255,0)", "Yellow", "(1, 1, 0)"], ["rgb(255,255,255)", "White", "(1, 1, 1)"]] },
                html: R`<p>RGB is <b>additive</b> (light): each color is a point in a unit cube with axes R, G, B. Black at the origin, white at (1, 1, 1), and the <b>gray scale runs along the diagonal</b> from black to white (equal R, G, B). The secondary colors cyan, magenta and yellow sit at the other corners.</p>
                <p><b>Pixel depth</b> = bits per pixel. With 8 bits per channel, a <b>24-bit</b> RGB image (full color) has \((2^8)^3 = 16{,}777{,}216\) colors.</p>`,
                steps: [R`<b>Problem.</b> How many colors with 4 bits per channel?`, R`Per channel: \(2^4 = 16\) levels. Three channels: \(16^3 = 4096\) colors (12-bit color).`] },
              { title: "CMY and CMYK", fig: { type: "vs", items: [["CMY (pigments)", R`<p>Subtractive: a cyan surface absorbs red and reflects G and B. Used for <b>printing</b>.</p>`], ["Why add K", R`<p>Equal C, M, Y should give black, but in practice they make a <b>muddy</b> black. A fourth ink, <b>black (K)</b>, gives true black: CMYK.</p>`]] },
                html: h.F(R`\begin{bmatrix} C \\ M \\ Y \end{bmatrix} = \begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} - \begin{bmatrix} R \\ G \\ B \end{bmatrix} \qquad (\text{values normalized to } [0, 1])`),
                steps: [R`<b>Problem.</b> RGB = (1, 0.5, 0) (orange). CMY?`, R`\(C = 1 - 1 = 0\), \(M = 1 - 0.5 = 0.5\), \(Y = 1 - 0 = 1\).`, R`Check: pure cyan surface (1, 0, 0) in CMY → RGB = (0, 1, 1). Cyan reflects no red. ✓`] }
            ],
            remember: [R`RGB: additive unit cube; gray scale on the black–white diagonal. 24-bit → \(2^{24} = 16{,}777{,}216\) colors. 📝`, R`\([C, M, Y] = [1, 1, 1] - [R, G, B]\) (normalized). Subtractive, for printing. 📝`, R`K is added because C + M + Y gives a muddy black.`],
            check: [
              Q(R`How many colors can a 24-bit RGB image show?`, "16,777,216", ["16,777,215", "65,536", "256"], R`\((2^8)^3 = 2^{24}\).`),
              Q(R`Normalized RGB = (0.2, 0.7, 1). CMY = ?`, "(0.8, 0.3, 0)", ["(0.2, 0.7, 1)", "(0.8, 0.7, 0)", "(1, 0.3, 0.8)"], R`Subtract each from 1.`),
              TF(R`In the RGB cube, the gray levels lie along the line from black (0,0,0) to white (1,1,1).`, true, "Equal R, G, B."),
              TF(R`Black (K) is added to CMY because equal amounts of cyan, magenta and yellow produce a pure, deep black in practice.`, false, "They produce a muddy black, which is why K is added."),
              Q(R`An RGB image with 6 bits per channel has how many possible colors?`, R`\(2^{18} = 262{,}144\)`, [R`\(2^{6} = 64\)`, R`\(3 \cdot 2^6 = 192\)`, R`\(2^{24}\)`], R`\((2^6)^3\).`)
            ] },

          { id: "hsi", title: "RGB to HSI", goal: "Convert an RGB triple to H, S, I by hand.",
            pages: [
              { title: "Why HSI", fig: { type: "tiles", items: [["H", "hue", "an angle, 0°–360°"], ["S", "saturation", "0 (gray) to 1 (pure)"], ["I", "intensity", "average of R, G, B"]] },
                html: R`<p>RGB is great for hardware but not how people describe color. <b>HSI</b> separates the <b>intensity</b> from the color-carrying information (hue and saturation), so gray-scale algorithms can run on \(I\) alone without disturbing the colors.</p>` +
                  h.F(R`I = \tfrac{1}{3}(R + G + B) \qquad S = 1 - \frac{3}{R + G + B}\min(R, G, B)`) +
                  h.F(R`H = \begin{cases} \theta & B \le G \\ 360° - \theta & B > G \end{cases} \qquad \theta = \cos^{-1}\left\{ \frac{\tfrac{1}{2}[(R - G) + (R - B)]}{[(R - G)^2 + (R - B)(G - B)]^{1/2}} \right\}`) +
                  h.note(R`RGB → HSI: \(I\) = mean; \(S = 1 - 3\min/(R+G+B)\); \(H = \theta\) if \(B \le G\), else \(360° - \theta\).`) },
              { title: "Worked: (R, G, B) = (0.6, 0.4, 0.2)", fig: { type: "swatch", items: [[rgbCss(0.6, 0.4, 0.2), "(0.6, 0.4, 0.2)", "a brown-orange"]] },
                html: R`<p>Values are normalized to [0, 1].</p>`,
                steps: [R`<b>I</b> = (0.6 + 0.4 + 0.2)/3 = <b>` + r3(EX.I) + R`</b>.`, R`<b>S</b> = 1 − 3·0.2/1.2 = 1 − 0.5 = <b>` + r3(EX.S) + R`</b>.`, R`Numerator: ½[(0.6 − 0.4) + (0.6 − 0.2)] = ½(0.2 + 0.4) = ` + r3(EX.num) + R`.`, R`Denominator: \(\sqrt{0.2^2 + (0.4)(0.2)} = \sqrt{0.04 + 0.08} = \sqrt{0.12} \approx ` + r3(EX.den) + R`\).`, R`\(\theta = \cos^{-1}(` + r3(EX.num) + "/" + r3(EX.den) + R`) = \cos^{-1}(0.866) = ` + Math.round(EX.th) + R`°\). \(B = 0.2 \le G = 0.4\), so <b>H = ` + Math.round(EX.H) + R`°</b> (between red at 0° and yellow at 60°).`] },
              { title: "Check yourself: pure primaries and grays", fig: { type: "grid", colLabels: ["Color", "RGB", "θ", "H", "S", "I"], rows: [["red", "(1, 0, 0)", "0°", "0°", "1", "1/3"], ["green", "(0, 1, 0)", "120°", "120°", "1", "1/3"], ["blue", "(0, 0, 1)", "120°", "240°", "1", "1/3"], ["gray", "(0.5, 0.5, 0.5)", "undefined", "undefined", "0", "0.5"]] },
                html: R`<p>For blue: numerator ½[(0 − 0) + (0 − 1)] = −0.5, denominator \(\sqrt{0 + (−1)(−1)} = 1\), \(\theta = \cos^{-1}(−0.5) = 120°\). \(B &gt; G\), so \(H = 360° − 120° = 240°\).</p><p>For any gray, \(R = G = B\): \(S = 0\) and the denominator is 0, so <b>hue is undefined</b> (no color to name). Hue in degrees: red 0°, green 120°, blue 240°.</p>` }
            ],
            remember: [R`\(I = (R + G + B)/3\); \(S = 1 - 3\min(R,G,B)/(R+G+B)\). 📝`, R`\(\theta = \cos^{-1}\frac{\frac12[(R-G)+(R-B)]}{\sqrt{(R-G)^2 + (R-B)(G-B)}}\); \(H = \theta\) if \(B \le G\), else \(360° - \theta\). 📝`, R`Red 0°, green 120°, blue 240°. Grays: S = 0, H undefined.`],
            check: [
              Q(R`RGB = (0.3, 0.3, 0.6). Intensity I = ?`, "0.4", ["0.6", "0.3", "1.2"], "(0.3 + 0.3 + 0.6)/3."),
              Q(R`RGB = (0.3, 0.3, 0.6). Saturation S = ?`, "0.25", ["0.5", "0.75", "0"], "1 − 3·0.3/1.2 = 1 − 0.75."),
              Q(R`If B > G, the hue is…`, R`\(360° - \theta\)`, [R`\(\theta\)`, R`\(\theta - 120°\)`, R`\(180° - \theta\)`], "The cos⁻¹ only gives 0°–180°; this picks the other half."),
              TF(R`A pixel with R = G = B has saturation 0.`, true, "min = mean, so S = 1 − 1 = 0."),
              Q(R`Pure blue (0, 0, 1) has hue…`, "240°", ["120°", "0°", "180°"], "θ = 120°, B > G, so 360° − 120°."),
              TF(R`HSI is useful because it decouples intensity from the color information (hue and saturation).`, true, "So you can process I like a gray image.")
            ] }
        ],
        cards: [
          [R`Hue`, R`Dominant wavelength; the dominant color perceived.`],
          [R`Saturation`, R`Relative purity: the amount of white light mixed with the hue.`],
          [R`Brightness`, R`Achromatic notion of intensity (perceptual).`],
          [R`Cone percentages`, R`~65% red, 33% green, 2% blue (blue cones most sensitive). 6–7 million cones.`],
          [R`Colors vs grays the eye can tell apart`, R`Hundreds of thousands of colors; about 100 grays.`],
          [R`Number of colors in 24-bit RGB`, R`\((2^8)^3 = 16{,}777{,}216\)`],
          [R`RGB → CMY`, R`\([C, M, Y] = 1 - [R, G, B]\)`],
          [R`Why CMYK?`, R`Equal C, M, Y give a muddy black; K gives true black.`],
          [R`RGB → I and S`, R`\(I = (R+G+B)/3\); \(S = 1 - \frac{3}{R+G+B}\min(R,G,B)\)`],
          [R`RGB → H`, R`\(\theta = \cos^{-1}\frac{\frac12[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}}\); \(H = \theta\) if \(B \le G\), else \(360° - \theta\).`],
          [R`Hue of red, green, blue`, R`0°, 120°, 240°.`],
          [R`Where are the grays in the RGB cube?`, R`On the diagonal from black (0,0,0) to white (1,1,1).`]
        ]
      },

      /* =============================== TIER 2 =============================== */
      t2: {
        chunks: [
          { id: "hsi2rgb", title: "HSI to RGB", goal: "Pick the sector, then apply the three formulas.",
            pages: [
              { title: "Three sectors", fig: { type: "vs", items: [["RG: 0° ≤ H < 120°", R`<p>\(B = I(1 - S)\)<br>\(R = I\left[1 + \frac{S\cos H}{\cos(60° - H)}\right]\)<br>\(G = 3I - (R + B)\)</p>`], ["GB: 120° ≤ H < 240°", R`<p>\(H \leftarrow H - 120°\)<br>\(R = I(1 - S)\)<br>\(G = I\left[1 + \frac{S\cos H}{\cos(60° - H)}\right]\)<br>\(B = 3I - (R + G)\)</p>`], ["BR: 240° ≤ H ≤ 360°", R`<p>\(H \leftarrow H - 240°\)<br>\(G = I(1 - S)\)<br>\(B = I\left[1 + \frac{S\cos H}{\cos(60° - H)}\right]\)<br>\(R = 3I - (G + B)\)</p>`]] },
                html: R`<p>Pattern: in each sector, the color that is <b>absent</b> from that sector gets \(I(1 - S)\), the <b>first</b> color of the sector gets the cosine formula, and the remaining one is whatever makes the sum \(3I\).</p>` +
                  h.note(R`HSI → RGB: subtract 0°, 120° or 240° from H; "missing" color = \(I(1-S)\); first color = \(I[1 + S\cos H / \cos(60° - H)]\); last = \(3I -\) the other two.`) },
              { title: "Worked: back from H = 30°, S = 0.5, I = 0.4", fig: { type: "swatch", items: [[rgbCss(0.6, 0.4, 0.2), "should come back to", "(0.6, 0.4, 0.2)"]] },
                html: R`<p>The answer from Tier 1. Round trip:</p>`,
                steps: [R`\(H = 30°\): <b>RG sector</b>, no shift.`, R`\(B = I(1 - S) = 0.4 \cdot 0.5 = 0.2\).`, R`\(R = 0.4\left[1 + \frac{0.5\cos 30°}{\cos 30°}\right] = 0.4 \cdot 1.5 = 0.6\).`, R`\(G = 3I - (R + B) = 1.2 - 0.8 = 0.4\). Back to (0.6, 0.4, 0.2). ✓`] },
              { title: "Worked: a GB-sector color", fig: { type: "swatch", items: [[rgbCss(0.2, 0.3, 0.7), "(0.2, 0.3, 0.7)", "H ≈ " + Math.round(EX2.H) + "°, S ≈ " + r3(EX2.S) + ", I = " + r3(EX2.I)]] },
                html: R`<p>RGB = (0.2, 0.3, 0.7) converts to \(H \approx ` + Math.round(EX2.H * 10) / 10 + R`°\), \(S = 1 - 0.6/1.2 = 0.5\), \(I = 0.4\). Go back:</p>`,
                steps: [R`\(H \approx ` + Math.round(EX2.H * 10) / 10 + R`°\) is in [120°, 240°): <b>GB sector</b>, \(H' = H - 120° \approx ` + Math.round((EX2.H - 120) * 10) / 10 + R`°\).`, R`\(R = I(1 - S) = 0.4 \cdot 0.5 = 0.2\). ✓`, R`\(G = 0.4\left[1 + \frac{0.5\cos H'}{\cos(60° - H')}\right] \approx ` + r3(0.4 * (1 + 0.5 * Math.cos((EX2.H - 120) * Math.PI / 180) / Math.cos((60 - (EX2.H - 120)) * Math.PI / 180))) + R`\). ✓`, R`\(B = 3I - (R + G) = 1.2 - 0.5 = 0.7\). ✓`] }
            ],
            remember: [R`Sectors: RG [0°, 120°), GB [120°, 240°) (subtract 120°), BR [240°, 360°] (subtract 240°). 📝`, R`Missing color = \(I(1 - S)\); first color = \(I[1 + \frac{S\cos H}{\cos(60° - H)}]\); last = \(3I\) − the other two. 📝`],
            check: [
              Q(R`H = 200°. Which sector, and what H goes into the formulas?`, "GB sector, H = 80°", ["RG sector, H = 200°", "BR sector, H = −40°", "GB sector, H = 200°"], "120° ≤ 200° < 240°, subtract 120°."),
              Q(R`In the RG sector, B equals…`, R`\(I(1 - S)\)`, [R`\(3I - (R + G)\)`, R`\(I[1 + S\cos H / \cos(60° - H)]\)`, R`\(I \cdot S\)`], "Blue is the color missing from the RG sector."),
              Q(R`H = 0°, S = 1, I = 1/3. R = ?`, "1", ["1/3", "2/3", "0"], R`\(R = \frac13[1 + \cos 0 / \cos 60°] = \frac13 \cdot 3 = 1\). (Pure red.)`),
              TF(R`In the BR sector, the green component is \(I(1 - S)\).`, true, "Green is the color missing from that sector."),
              TF(R`In every sector, the three components always add up to 3I.`, true, R`That's how the last component is found, and it's just \(I = (R + G + B)/3\).`)
            ] },

          { id: "tristim", title: "Trichromatic coefficients", goal: "Compute x, y, z from tristimulus values.",
            pages: [
              { title: "Tristimulus values", fig: { type: "tiles", items: [["X", "amount of red", ""], ["Y", "amount of green", ""], ["Z", "amount of blue", ""]] },
                html: R`<p>The amounts of red, green and blue needed to form a color are its <b>tristimulus values</b>, denoted \(X, Y, Z\). A color is specified by its <b>trichromatic coefficients</b>:</p>` +
                  h.F(R`x = \frac{X}{X + Y + Z} \qquad y = \frac{Y}{X + Y + Z} \qquad z = \frac{Z}{X + Y + Z} \qquad x + y + z = 1`) +
                  R`<p>Because they sum to 1, two of them (x and y) are enough; that's what the CIE <b>chromaticity diagram</b> plots, with \(z = 1 - x - y\).</p>`,
                steps: [R`<b>Problem.</b> \(X = 30\), \(Y = 50\), \(Z = 20\). Trichromatic coefficients?`, R`Sum = 100.`, R`\(x = 0.3\), \(y = 0.5\), \(z = 0.2\). Check: 0.3 + 0.5 + 0.2 = 1. ✓`] }
            ],
            remember: [R`\(x = X/(X+Y+Z)\), etc.; \(x + y + z = 1\). X, Y, Z = amounts of red, green, blue (tristimulus values). 📝`],
            check: [
              Q(R`X = 2, Y = 5, Z = 3. The trichromatic coefficient y = ?`, "0.5", ["0.2", "0.3", "5"], "5 / (2 + 5 + 3)."),
              TF(R`The three trichromatic coefficients always sum to 1.`, true, "By construction."),
              Q(R`x = 0.25 and y = 0.45. z = ?`, "0.3", ["0.7", "0.2", "1"], "1 − 0.25 − 0.45."),
              TF(R`The trichromatic coefficients x, y, z must be stated as absolute amounts of light, not as fractions.`, false, "They're fractions of the total X + Y + Z.")
            ] },

          { id: "transforms", title: "Full-color processing and color transformations", goal: "Write the intensity-scaling transform in RGB, CMY and HSI.",
            pages: [
              { title: "A pixel is a vector", fig: { type: "flow", steps: ["c(x,y) = [R, G, B]ᵀ", "T applied per component, or to the vector", "g(x,y) = T[f(x,y)]"] },
                html: h.F(R`\mathbf{c}(x,y) = \begin{bmatrix} c_R(x,y) \\ c_G(x,y) \\ c_B(x,y) \end{bmatrix} = \begin{bmatrix} R(x,y) \\ G(x,y) \\ B(x,y) \end{bmatrix}`) +
                  R`<p>Full-color processing either works on each component image separately, or on the color vectors directly. For per-pixel processing the two give the same answer when the operation is applied the same way to every component (and is linear, for neighborhood work).</p>` +
                  h.F(R`g(x,y) = T[f(x,y)] \qquad s_i = T_i(r_1, r_2, \dots, r_n), \quad i = 1, \dots, n`) +
                  R`<p>\(r_i\) and \(s_i\) are the color components of \(f\) and \(g\); \(n\) = 3 for RGB, CMY, HSI (4 for CMYK).</p>` },
              { title: "Example: reduce intensity, g = k f", fig: { type: "swatch", items: [[rgbCss(0.6, 0.4, 0.2), "f", "(0.6, 0.4, 0.2)"], [rgbCss(0.42, 0.28, 0.14), "g = 0.7 f", "(0.42, 0.28, 0.14)"]] },
                html: R`<p>Scaling the intensity by \(0 &lt; k &lt; 1\) looks different in each model:</p>` +
                  R`<table><tr><th>Model</th><th>Transform</th><th>Components touched</th></tr>
                  <tr><td>RGB</td><td>\(s_i = k r_i\), \(i = 1, 2, 3\)</td><td>all three</td></tr>
                  <tr><td>CMY</td><td>\(s_i = k r_i + (1 - k)\), \(i = 1, 2, 3\)</td><td>all three</td></tr>
                  <tr><td>HSI</td><td>\(s_3 = k r_3\) (only I)</td><td>one</td></tr></table>` +
                  R`<p>All three give the same result; HSI is simplest because only one component changes.</p>`,
                steps: [R`<b>Problem.</b> k = 0.7, pixel RGB (0.6, 0.4, 0.2). Same thing in CMY?`, R`CMY of the pixel: (0.4, 0.6, 0.8).`, R`\(s_i = 0.7 r_i + 0.3\): (0.58, 0.72, 0.86).`, R`Back to RGB: 1 − (0.58, 0.72, 0.86) = (0.42, 0.28, 0.14) = 0.7·(0.6, 0.4, 0.2). ✓`] }
            ],
            remember: [R`Color pixel = vector \(\mathbf{c} = [R, G, B]^T\); \(s_i = T_i(r_1, \dots, r_n)\).`, R`Intensity scaling by k: RGB \(s_i = k r_i\); CMY \(s_i = k r_i + (1 - k)\); HSI \(s_3 = k r_3\) only. 📝`],
            check: [
              Q(R`To reduce intensity by k in HSI, you change…`, "only the I component: s₃ = k r₃", ["all three components: sᵢ = k rᵢ", "H and S only", "sᵢ = k rᵢ + (1 − k)"], "H and S carry the color, untouched."),
              Q(R`Intensity scaling by k in CMY is…`, R`\(s_i = k r_i + (1 - k)\)`, [R`\(s_i = k r_i\)`, R`\(s_i = r_i / k\)`, R`\(s_3 = k r_3\)`], "Because CMY = 1 − RGB."),
              TF(R`In RGB, scaling intensity by k multiplies all three components by k.`, true, R`\(s_i = k r_i\).`),
              TF(R`Reducing intensity in HSI requires changing the hue.`, false, "Only I changes.")
            ] }
        ],
        cards: [
          [R`HSI → RGB, RG sector (0° ≤ H < 120°)`, R`\(B = I(1-S)\); \(R = I[1 + \frac{S\cos H}{\cos(60°-H)}]\); \(G = 3I - (R+B)\)`],
          [R`HSI → RGB, GB sector`, R`\(H \leftarrow H - 120°\); \(R = I(1-S)\); \(G = I[1 + \frac{S\cos H}{\cos(60°-H)}]\); \(B = 3I - (R+G)\)`],
          [R`HSI → RGB, BR sector`, R`\(H \leftarrow H - 240°\); \(G = I(1-S)\); \(B = I[1 + \frac{S\cos H}{\cos(60°-H)}]\); \(R = 3I - (G+B)\)`],
          [R`Trichromatic coefficients`, R`\(x = \frac{X}{X+Y+Z}\), \(y = \frac{Y}{X+Y+Z}\), \(z = \frac{Z}{X+Y+Z}\); sum = 1.`],
          [R`Intensity scaling by k in RGB, CMY, HSI`, R`\(s_i = k r_i\); \(s_i = k r_i + (1-k)\); \(s_3 = k r_3\).`],
          [R`Color transformation general form`, R`\(s_i = T_i(r_1, \dots, r_n)\)`]
        ]
      },

      /* =============================== TIER 3 =============================== */
      t3: {
        chunks: [
          { id: "slicing", title: "Color slicing and color smoothing", goal: "Apply the cube and sphere slicing rules; average color vectors.",
            pages: [
              { title: "Color slicing", fig: { type: "swatch", items: [[rgbCss(0.7, 0.2, 0.2), "prototype a", "(0.7, 0.2, 0.2)"], [rgbCss(0.75, 0.25, 0.15), "kept", "(0.75, 0.25, 0.15)"], [rgbCss(0.5, 0.5, 0.5), "→ 0.5 gray", "(0.75, 0.35, 0.2) was outside"]] },
                html: R`<p>Highlight a range of colors: keep pixels whose color is close to a prototype \(\mathbf{a} = (a_1, \dots, a_n)\), and map all others to a neutral color (0.5, mid-gray).</p>` +
                  h.F(R`\text{Cube of width } W: \ s_i = \begin{cases} 0.5 & \text{if } |r_j - a_j| > W/2 \text{ for any } j \\ r_i & \text{otherwise}\end{cases}`) +
                  h.F(R`\text{Sphere of radius } R_0: \ s_i = \begin{cases} 0.5 & \text{if } \sum_{j=1}^{n}(r_j - a_j)^2 > R_0^2 \\ r_i & \text{otherwise}\end{cases}`),
                steps: [R`<b>Problem.</b> \(\mathbf a = (0.7, 0.2, 0.2)\), cube \(W = 0.2\) (half-width 0.1).`, R`Pixel (0.75, 0.25, 0.15): differences 0.05, 0.05, 0.05, all ≤ 0.1 → <b>kept</b>.`, R`Pixel (0.75, 0.35, 0.2): green differs by 0.15 &gt; 0.1 → <b>set to (0.5, 0.5, 0.5)</b>.`, R`Sphere \(R_0 = 0.1\) for the first pixel: \(3 \cdot 0.05^2 = 0.0075 \le 0.01\) → kept.`] },
              { title: "Color smoothing", fig: { type: "flow", steps: ["neighborhood S_xy (K pixels)", "average R, G, B separately", "c̄(x,y)"] },
                html: h.F(R`\bar{\mathbf{c}}(x,y) = \frac{1}{K}\sum_{(s,t) \in S_{xy}} \mathbf{c}(s,t) = \begin{bmatrix} \frac1K \sum R(s,t) \\ \frac1K \sum G(s,t) \\ \frac1K \sum B(s,t) \end{bmatrix}`) +
                  R`<p>Averaging color vectors = smoothing each component image separately with the same mask (averaging is linear). In HSI you can smooth only the intensity, which keeps hue and saturation; the result is similar but not identical.</p>`,
                steps: [R`<b>Problem.</b> Average the 4 pixels (1, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1).`, R`R: (1 + 1 + 0 + 0)/4 = 0.5. G: 0.25. B: 0.25.`, R`\(\bar{\mathbf c} = (0.5, 0.25, 0.25)\), a dull red.`] }
            ],
            remember: [R`Slicing (cube): outside if \(|r_j - a_j| &gt; W/2\) for any j → 0.5. Sphere: \(\sum (r_j - a_j)^2 &gt; R_0^2\) → 0.5. 📝`, R`Color smoothing: average each component separately; same as averaging the color vectors.`],
            check: [
              Q(R`Cube slicing with prototype (0.5, 0.5, 0.5), W = 0.4. Pixel (0.6, 0.8, 0.5)?`, "Set to 0.5 (green differs by 0.3 > 0.2)", ["Kept", "Set to 0", "Set to 1"], "Any one component outside the half-width is enough."),
              Q(R`Sphere slicing with R₀ = 0.2 and prototype (0.5, 0.5, 0.5). Pixel (0.6, 0.6, 0.6)?`, "Kept (distance² = 0.03 ≤ 0.04)", ["Set to 0.5 (distance² = 0.03 > 0.04)", "Set to 0.5 (any component differs)", "Kept only if W/2 ≥ 0.1"], "3 · 0.1² = 0.03."),
              TF(R`Averaging RGB color vectors over a neighborhood is the same as averaging each of the R, G, B component images separately.`, true, "Averaging is linear and per-component."),
              TF(R`In cube color slicing, a pixel is kept only if all of its components differ from the prototype by more than W/2.`, false, "It's kept if all differences are within W/2; one difference beyond W/2 sends it to 0.5.")
            ] }
        ],
        cards: [
          [R`Color slicing, cube`, R`\(s_i = 0.5\) if \(|r_j - a_j| > W/2\) for any j, else \(r_i\).`],
          [R`Color slicing, sphere`, R`\(s_i = 0.5\) if \(\sum (r_j - a_j)^2 > R_0^2\), else \(r_i\).`],
          [R`Color smoothing`, R`\(\bar{\mathbf c} = \frac1K \sum \mathbf c(s,t)\): average R, G, B separately.`]
        ]
      }
    }
  });
})();
