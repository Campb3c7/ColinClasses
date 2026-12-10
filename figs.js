/* Figure kit for Learn pages. Every page has `fig: { type, ... }`.
   Fig.render(spec) returns HTML; Fig.bind(rootEl) wires up anything interactive (sliders, calculators, canvases).
   Types (see each function for options):
     grid     table of numbers/text with highlighted cells        plot     curves on axes (fns are JS functions)
     bars     histogram bars                                       flow     boxes joined by arrows
     tiles    a row of labeled cards                               vs       two or three side-by-side boxes
     img      synthetic test image run through image operations (canvas), e.g. ops "sp:0.1", "median:3"
     gamma    slider: power-law curve + image                      alias    slider: sampling rate vs spectrum copies
     lpf      slider: ideal/Butterworth/Gaussian filter profiles + filtered image
     histeq   calculator: histogram equalization table             nbhd     calculator: every spatial noise filter on a 3x3
     dft      calculator: N-point DFT                              conv     calculator: linear vs circular convolution
     venn     Venn diagram (2-3 sets, shaded regions)             chain    Markov chain state diagram
     multi    { figs: [spec, spec] } stacked                       html     { html } anything else */
(function () {
  "use strict";
  var uid = 0;
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(v, d) { if (typeof v !== "number") return v; if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)); return v.toFixed(d == null ? 2 : d).replace(/0+$/, "").replace(/\.$/, ""); }
  var COLORS = ["#7fa8ff", "#ffa76b", "#4cd6a0", "#c3a6ff", "#f3cb5c", "#ff7fa8"];

  /* ---------------- static figures ---------------- */
  // grid: { rows: [[..]], hi: { "r,c": "a"|"b"|"c"|"dim" }, rowLabels, colLabels, caption, small }
  function grid(s) {
    var hi = s.hi || {};
    var h = '<table class="fg-grid' + (s.small ? " small" : "") + '">';
    if (s.colLabels) h += "<tr>" + (s.rowLabels ? "<th></th>" : "") + s.colLabels.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr>";
    s.rows.forEach(function (row, r) {
      h += "<tr>" + (s.rowLabels ? "<th>" + s.rowLabels[r] + "</th>" : "") + row.map(function (v, c) {
        var k = hi[r + "," + c];
        return '<td class="' + (k ? "hi-" + k : "") + '">' + (typeof v === "number" ? fmt(v) : v) + "</td>";
      }).join("") + "</tr>";
    });
    return h + "</table>";
  }
  function grids(s) { return '<div class="fg-grids">' + s.items.map(function (g) { return '<div class="fg-gridbox">' + grid(g) + (g.label ? '<div class="fg-lbl">' + g.label + "</div>" : "") + "</div>"; }).join(s.op ? '<div class="fg-op">' + s.op + "</div>" : "") + "</div>"; }

  // plot: { x:[a,b], y:[a,b], fns:[{ f, label, color, dash, from, to }], pts:[[x,y,label]], vlines:[[x,label]], hlines, xl, yl, xticks, yticks, w, h, area }
  function plot(s) {
    var W = s.w || 520, H = s.h || 250, ml = 44, mr = 16, mt = 14, mb = 34;
    var x0 = s.x[0], x1 = s.x[1], y0 = s.y[0], y1 = s.y[1];
    function X(v) { return ml + (v - x0) / (x1 - x0) * (W - ml - mr); }
    function Y(v) { return H - mb - (v - y0) / (y1 - y0) * (H - mt - mb); }
    var g = '<svg class="fg-plot" viewBox="0 0 ' + W + " " + H + '" role="img">';
    g += '<rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" class="fg-pbg"/>';
    (s.xticks || [x0, x1]).forEach(function (t) { var lab = Array.isArray(t) ? t[1] : fmt(t); t = Array.isArray(t) ? t[0] : t; g += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + (H - mb) + '" y2="' + (H - mb + 4) + '" class="fg-ax"/><text x="' + X(t) + '" y="' + (H - mb + 16) + '" class="fg-tick" text-anchor="middle">' + lab + "</text>"; });
    (s.yticks || [y0, y1]).forEach(function (t) { var lab = Array.isArray(t) ? t[1] : fmt(t); t = Array.isArray(t) ? t[0] : t; g += '<line x1="' + (ml - 4) + '" x2="' + ml + '" y1="' + Y(t) + '" y2="' + Y(t) + '" class="fg-ax"/><text x="' + (ml - 7) + '" y="' + (Y(t) + 4) + '" class="fg-tick" text-anchor="end">' + lab + "</text>"; });
    g += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" class="fg-ax"/><line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" class="fg-ax"/>';
    if (y0 < 0 && y1 > 0) g += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" class="fg-zero"/>';
    if (x0 < 0 && x1 > 0) g += '<line x1="' + X(0) + '" x2="' + X(0) + '" y1="' + mt + '" y2="' + (H - mb) + '" class="fg-zero"/>';
    (s.vlines || []).forEach(function (v) { g += '<line x1="' + X(v[0]) + '" x2="' + X(v[0]) + '" y1="' + mt + '" y2="' + (H - mb) + '" class="fg-vl"/>' + (v[1] ? '<text x="' + (X(v[0]) + 4) + '" y="' + (mt + 12) + '" class="fg-note">' + v[1] + "</text>" : ""); });
    (s.hlines || []).forEach(function (v) { g += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v[0]) + '" y2="' + Y(v[0]) + '" class="fg-vl"/>' + (v[1] ? '<text x="' + (W - mr - 4) + '" y="' + (Y(v[0]) - 4) + '" class="fg-note" text-anchor="end">' + v[1] + "</text>" : ""); });
    (s.fns || []).forEach(function (fn, i) {
      var col = fn.color || COLORS[i % COLORS.length], a = fn.from == null ? x0 : fn.from, b = fn.to == null ? x1 : fn.to, n = fn.n || 240, d = "", pen = false, last = null;
      for (var k = 0; k <= n; k += 1) {
        var x = a + (b - a) * k / n, y = fn.f(x);
        if (!isFinite(y)) { pen = false; continue; }
        var yc = Math.max(y0 - (y1 - y0) * 0.02, Math.min(y1 + (y1 - y0) * 0.02, y));
        d += (pen ? "L" : "M") + X(x).toFixed(1) + " " + Y(yc).toFixed(1) + " "; pen = true; last = [x, yc];
      }
      if (fn.area) g += '<path d="' + d + "L" + X(b) + " " + Y(Math.max(y0, 0)) + " L" + X(a) + " " + Y(Math.max(y0, 0)) + ' Z" fill="' + col + '" opacity="0.13"/>';
      if (!fn.noline) g += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (fn.width || 2.4) + '"' + (fn.dash ? ' stroke-dasharray="6 5"' : "") + "/>";
      if (fn.stem) for (var q = Math.ceil(a); q <= b; q += 1) { var yy = fn.f(q); g += '<line x1="' + X(q) + '" x2="' + X(q) + '" y1="' + Y(0) + '" y2="' + Y(yy) + '" stroke="' + col + '" stroke-width="2"/><circle cx="' + X(q) + '" cy="' + Y(yy) + '" r="3.5" fill="' + col + '"/>'; }
      if (fn.label && last) { var lx = fn.lx != null ? fn.lx : last[0], ly = fn.lx != null ? fn.f(fn.lx) : last[1]; g += '<text x="' + Math.min(W - mr - 2, X(lx) + 4) + '" y="' + (Y(ly) - 6) + '" class="fg-flab" fill="' + col + '" text-anchor="' + (X(lx) > W - 90 ? "end" : "start") + '">' + fn.label + "</text>"; }
    });
    (s.pts || []).forEach(function (p) { g += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="' + (p[4] || 4) + '" class="fg-pt"' + (p[3] ? ' style="fill:' + p[3] + '"' : "") + '/>' + (p[2] ? '<text x="' + (X(p[0]) + 6) + '" y="' + (Y(p[1]) - 6) + '" class="fg-note">' + p[2] + "</text>" : ""); });
    if (s.xl) g += '<text x="' + (W - mr) + '" y="' + (H - 4) + '" class="fg-axl" text-anchor="end">' + s.xl + "</text>";
    if (s.yl) g += '<text x="' + (ml + 4) + '" y="' + (mt + 12) + '" class="fg-axl">' + s.yl + "</text>";
    return g + "</svg>";
  }

  // bars: { vals, labels, color, max, yl, xl, vals2 (second series, drawn as outline), legend: [a, b] }
  function bars(s) {
    var W = s.w || 520, H = s.h || 220, ml = 40, mb = 40, mt = 14, n = s.vals.length;
    var mx = s.max || Math.max.apply(null, s.vals.concat(s.vals2 || [])) * 1.1;
    var bw = (W - ml - 10) / n;
    var g = '<svg class="fg-plot" viewBox="0 0 ' + W + " " + H + '">';
    s.vals.forEach(function (v, i) {
      var h = (H - mb - mt) * v / mx;
      g += '<rect x="' + (ml + i * bw + bw * 0.15) + '" y="' + (H - mb - h) + '" width="' + (bw * 0.7) + '" height="' + h + '" fill="' + (s.color || COLORS[0]) + '" rx="2"/>';
      g += '<text x="' + (ml + i * bw + bw / 2) + '" y="' + (H - mb - h - 4) + '" class="fg-tick" text-anchor="middle">' + fmt(v) + "</text>";
      g += '<text x="' + (ml + i * bw + bw / 2) + '" y="' + (H - mb + 15) + '" class="fg-tick" text-anchor="middle">' + (s.labels ? s.labels[i] : i) + "</text>";
    });
    (s.vals2 || []).forEach(function (v, i) {
      var h = (H - mb - mt) * v / mx;
      g += '<rect x="' + (ml + i * bw + bw * 0.08) + '" y="' + (H - mb - h) + '" width="' + (bw * 0.84) + '" height="' + h + '" fill="none" stroke="' + COLORS[1] + '" stroke-width="2" stroke-dasharray="4 3" rx="2"/>';
    });
    g += '<line x1="' + ml + '" x2="' + (W - 6) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" class="fg-ax"/>';
    if (s.xl) g += '<text x="' + (W - 6) + '" y="' + (H - 4) + '" class="fg-axl" text-anchor="end">' + s.xl + "</text>";
    if (s.yl) g += '<text x="4" y="' + (mt + 4) + '" class="fg-axl">' + s.yl + "</text>";
    g += "</svg>";
    if (s.legend) g += '<div class="fg-legend"><span><i style="background:' + (s.color || COLORS[0]) + '"></i>' + s.legend[0] + "</span>" + (s.legend[1] ? '<span><i class="dash"></i>' + s.legend[1] + "</span>" : "") + "</div>";
    return g;
  }

  function flow(s) {
    return '<div class="fg-flow">' + s.steps.map(function (st, i) {
      return '<div class="fg-step' + (s.hi === i || (s.hi && s.hi.indexOf && s.hi.indexOf(i) >= 0) ? " hi" : "") + '">' + st + "</div>";
    }).join('<div class="fg-arrow">' + (s.arrow || "→") + "</div>") + "</div>";
  }
  function tiles(s) { return '<div class="fg-tiles">' + s.items.map(function (t) { return '<div class="fg-tile">' + (t[0] ? '<div class="fg-tile-big">' + t[0] + "</div>" : "") + "<strong>" + t[1] + "</strong>" + (t[2] ? "<small>" + t[2] + "</small>" : "") + "</div>"; }).join("") + "</div>"; }
  // bin: binary pixel pictures for morphology. { items: [{ rows: ["..##.", ...], label, origin: [r, c] }], op, cell }
  //   chars: "." background, "#" foreground, "+" added by the operation, "x" removed by it, "*" highlighted foreground,
  //          "0" must-be-background (hit-or-miss), "?" don't care
  function binOne(g, cell) {
    var cs = g.cell || cell || 22, o = g.origin;
    var h = '<div class="fg-bin" style="grid-template-columns:repeat(' + g.rows[0].length + "," + cs + 'px)">';
    g.rows.forEach(function (row, r) { row.split("").forEach(function (ch, c) {
      var k = { ".": "b0", "#": "b1", "+": "badd", x: "bdel", "*": "bhi", "0": "bneg", "?": "bdc" }[ch] || "b0";
      h += '<i class="' + k + (o && o[0] === r && o[1] === c ? " borg" : "") + '" style="height:' + cs + 'px"></i>';
    }); });
    return h + "</div>";
  }
  function bin(s) { return '<div class="fg-grids">' + s.items.map(function (g) { return '<div class="fg-gridbox">' + binOne(g, s.cell) + (g.label ? '<div class="fg-lbl">' + g.label + "</div>" : "") + "</div>"; }).join(s.op ? '<div class="fg-op">' + s.op + "</div>" : "") + "</div>"; }
  // swatch: color chips. { items: [[css color, title, sub], ...] }
  function swatch(s) { return '<div class="fg-swatches">' + s.items.map(function (t) { return '<div class="fg-sw"><i style="background:' + t[0] + '"></i><b>' + t[1] + "</b>" + (t[2] ? "<small>" + t[2] + "</small>" : "") + "</div>"; }).join("") + "</div>"; }

  function vs(s) { return '<div class="fg-vs">' + s.items.map(function (t, i) { return '<div class="fg-vsbox c' + i + '"><h4>' + t[0] + "</h4>" + t[1] + "</div>"; }).join("") + "</div>"; }

  /* ---------------- synthetic image + operations ---------------- */
  var N = 128, baseCache = {};
  function base(name) {
    if (baseCache[name]) return baseCache[name];
    var c = document.createElement("canvas"); c.width = N; c.height = N;
    var x = c.getContext("2d"), a = new Float32Array(N * N), i;
    if (name === "ramp") { for (i = 0; i < N * N; i += 1) a[i] = (i % N) / (N - 1); baseCache[name] = a; return a; }
    if (name === "stripes") { for (i = 0; i < N * N; i += 1) { var px = i % N, py = Math.floor(i / N); a[i] = 0.5 + 0.45 * Math.sin(2 * Math.PI * (px * 0.11 + py * 0.06)); } baseCache[name] = a; return a; }
    var gr = x.createLinearGradient(0, 0, N, N); gr.addColorStop(0, "#5a5a5a"); gr.addColorStop(1, "#2e2e2e");
    x.fillStyle = gr; x.fillRect(0, 0, N, N);
    x.fillStyle = "#e8e8e8"; x.fillRect(14, 16, 44, 44);
    x.fillStyle = "#111"; x.beginPath(); x.arc(92, 38, 22, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#b0b0b0"; x.beginPath(); x.moveTo(20, 112); x.lineTo(56, 70); x.lineTo(70, 112); x.closePath(); x.fill();
    x.strokeStyle = "#d8d8d8"; x.lineWidth = 1; for (i = 0; i < 6; i += 1) { x.beginPath(); x.moveTo(80 + i * 7, 72); x.lineTo(80 + i * 7, 118); x.stroke(); }
    x.fillStyle = "#f2f2f2"; x.font = "bold 22px sans-serif"; x.fillText("DIP", 30, 50 + 0); x.fillStyle = "#222"; x.fillText("DIP", 22, 46);
    var d = x.getImageData(0, 0, N, N).data;
    for (i = 0; i < N * N; i += 1) a[i] = d[i * 4] / 255;
    if (name === "dark") for (i = 0; i < N * N; i += 1) a[i] = Math.pow(a[i], 2.6) * 0.55;
    if (name === "low") for (i = 0; i < N * N; i += 1) a[i] = 0.42 + a[i] * 0.22;
    baseCache[name] = a; return a;
  }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function at(a, x, y) { x = x < 0 ? -x : x >= N ? 2 * N - x - 2 : x; y = y < 0 ? -y : y >= N ? 2 * N - y - 2 : y; return a[y * N + x]; }
  function neigh(a, k, fn) { var o = new Float32Array(N * N), r = (k - 1) / 2, w = []; for (var y = 0; y < N; y += 1) for (var x = 0; x < N; x += 1) { w.length = 0; for (var t = -r; t <= r; t += 1) for (var s = -r; s <= r; s += 1) w.push(at(a, x + s, y + t)); o[y * N + x] = fn(w); } return o; }
  function kern(a, K) { var r = (K.length - 1) / 2, o = new Float32Array(N * N); for (var y = 0; y < N; y += 1) for (var x = 0; x < N; x += 1) { var v = 0; for (var t = -r; t <= r; t += 1) for (var s = -r; s <= r; s += 1) v += K[t + r][s + r] * at(a, x + s, y + t); o[y * N + x] = v; } return o; }
  function clamp(a) { for (var i = 0; i < a.length; i += 1) a[i] = Math.max(0, Math.min(1, a[i])); return a; }
  function stretch(a) { var lo = Infinity, hi = -Infinity, i; for (i = 0; i < a.length; i += 1) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } var o = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) o[i] = hi > lo ? (a[i] - lo) / (hi - lo) : 0; return o; }
  // FFT (radix 2, in place) on rows then columns
  function fft1(re, im, inv) {
    var n = re.length, i, j = 0, k;
    for (i = 1; i < n; i += 1) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { k = re[i]; re[i] = re[j]; re[j] = k; k = im[i]; im[i] = im[j]; im[j] = k; } }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) { var cr = 1, ci = 0; for (j = 0; j < len / 2; j += 1) { var ar = re[i + j], ai = im[i + j], br = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, bi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr; re[i + j] = ar + br; im[i + j] = ai + bi; re[i + j + len / 2] = ar - br; im[i + j + len / 2] = ai - bi; var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
    if (inv) for (i = 0; i < n; i += 1) { re[i] /= n; im[i] /= n; }
  }
  function fft2(re, im, inv) {
    var r = new Float64Array(N), m = new Float64Array(N), x, y;
    for (y = 0; y < N; y += 1) { for (x = 0; x < N; x += 1) { r[x] = re[y * N + x]; m[x] = im[y * N + x]; } fft1(r, m, inv); for (x = 0; x < N; x += 1) { re[y * N + x] = r[x]; im[y * N + x] = m[x]; } }
    for (x = 0; x < N; x += 1) { for (y = 0; y < N; y += 1) { r[y] = re[y * N + x]; m[y] = im[y * N + x]; } fft1(r, m, inv); for (y = 0; y < N; y += 1) { re[y * N + x] = r[y]; im[y * N + x] = m[y]; } }
  }
  function centered(a) { var re = new Float64Array(N * N), im = new Float64Array(N * N); for (var y = 0; y < N; y += 1) for (var x = 0; x < N; x += 1) re[y * N + x] = a[y * N + x] * ((x + y) % 2 ? -1 : 1); fft2(re, im, false); return { re: re, im: im }; }
  function back(F) { fft2(F.re, F.im, true); var o = new Float32Array(N * N); for (var y = 0; y < N; y += 1) for (var x = 0; x < N; x += 1) o[y * N + x] = F.re[y * N + x] * ((x + y) % 2 ? -1 : 1); return o; }
  function D(u, v) { return Math.sqrt((u - N / 2) * (u - N / 2) + (v - N / 2) * (v - N / 2)); }
  function freqFilter(a, Hf) { var F = centered(a); for (var v = 0; v < N; v += 1) for (var u = 0; u < N; u += 1) { var h = Hf(u, v); F.re[v * N + u] *= h; F.im[v * N + u] *= h; } return back(F); }
  var LP = {
    ilpf: function (d, D0) { return d <= D0 ? 1 : 0; },
    blpf: function (d, D0, n) { return 1 / (1 + Math.pow(d / D0, 2 * n)); },
    glpf: function (d, D0) { return Math.exp(-d * d / (2 * D0 * D0)); }
  };
  function op(a, o, ctx) {
    var p = o.split(":"), name = p[0], v = parseFloat(p[1]), w = parseFloat(p[2]), i, out;
    switch (name) {
      case "neg": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = 1 - a[i]; return out;
      case "gamma": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.pow(a[i], v); return out;
      case "log": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.log(1 + 255 * a[i]) / Math.log(256); return out;
      case "thresh": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = a[i] >= v ? 1 : 0; return out;
      case "stretch": return stretch(a);
      case "quant": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.min(v - 1, Math.floor(a[i] * v)) / (v - 1); return out;
      case "bit": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = (Math.round(a[i] * 255) >> (v - 1)) & 1; return out;
      case "eq": { var hist = new Float64Array(256), cdf = 0, map = []; for (i = 0; i < a.length; i += 1) hist[Math.round(a[i] * 255)] += 1; for (i = 0; i < 256; i += 1) { cdf += hist[i] / a.length; map[i] = Math.round(255 * cdf) / 255; } out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = map[Math.round(a[i] * 255)]; return out; }
      case "down": { var f = v; out = new Float32Array(a.length); for (var y = 0; y < N; y += 1) for (var x = 0; x < N; x += 1) out[y * N + x] = a[Math.floor(y / f) * f * N + Math.floor(x / f) * f]; return out; }
      case "box": return neigh(a, v, function (w2) { var s = 0; for (var k = 0; k < w2.length; k += 1) s += w2[k]; return s / w2.length; });
      case "median": return neigh(a, v, function (w2) { w2.sort(); return w2[(w2.length - 1) / 2]; });
      case "max": return neigh(a, v || 3, function (w2) { return Math.max.apply(null, w2); });
      case "min": return neigh(a, v || 3, function (w2) { return Math.min.apply(null, w2); });
      case "geo": return neigh(a, v || 3, function (w2) { var s = 0; for (var k = 0; k < w2.length; k += 1) s += Math.log(Math.max(w2[k], 1e-3)); return Math.exp(s / w2.length); });
      case "chm": return neigh(a, 3, function (w2) { var s1 = 0, s0 = 0; for (var k = 0; k < w2.length; k += 1) { var g = Math.max(w2[k], 1e-3); s1 += Math.pow(g, v + 1); s0 += Math.pow(g, v); } return s1 / s0; });
      case "gauss": { var r = Math.ceil(2.5 * v), K = [], s = 0, t, q; for (t = -r; t <= r; t += 1) { K.push([]); for (q = -r; q <= r; q += 1) { var e = Math.exp(-(q * q + t * t) / (2 * v * v)); K[t + r].push(e); s += e; } } K = K.map(function (row) { return row.map(function (e2) { return e2 / s; }); }); return kern(a, K); }
      case "open": return neigh(neigh(a, v || 3, function (w2) { return Math.min.apply(null, w2); }), v || 3, function (w2) { return Math.max.apply(null, w2); });
      case "close": return neigh(neigh(a, v || 3, function (w2) { return Math.max.apply(null, w2); }), v || 3, function (w2) { return Math.min.apply(null, w2); });
      case "boundary": { var er = neigh(a, v || 3, function (w2) { return Math.min.apply(null, w2); }); out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.max(0, a[i] - er[i]); return out; }
      case "grad": { var g1 = kern(a, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]), g2 = kern(a, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]); out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.hypot(g1[i], g2[i]); return v ? (function () { var mx = 0; for (i = 0; i < out.length; i += 1) mx = Math.max(mx, out[i]); for (i = 0; i < out.length; i += 1) out[i] = out[i] >= v * mx ? 1 : 0; return out; })() : stretch(out); }
      case "sobelx": return stretch(kern(a, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]).map(Math.abs));
      case "sobely": return stretch(kern(a, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]).map(Math.abs));
      case "logzc": { var sm = op(a, "gauss:" + (v || 2)), L = kern(sm, [[1, 1, 1], [1, -8, 1], [1, 1, 1]]), mxl = 0, th = parseFloat(p[2]) || 0; for (i = 0; i < L.length; i += 1) mxl = Math.max(mxl, Math.abs(L[i])); out = new Float32Array(a.length);
        for (var yy = 1; yy < N - 1; yy += 1) for (var xx = 1; xx < N - 1; xx += 1) { var c0 = yy * N + xx, pairs = [[-1, 1], [-N, N], [-N - 1, N + 1], [-N + 1, N - 1]]; for (var q2 = 0; q2 < 4; q2 += 1) { var l1 = L[c0 + pairs[q2][0]], l2 = L[c0 + pairs[q2][1]]; if (l1 * l2 < 0 && Math.abs(l1 - l2) > th * mxl) { out[c0] = 1; break; } } } return out; }
      case "otsu": { var hs = new Float64Array(256), tot = a.length, mg = 0, best = 0, kb = 0, P1 = 0, m = 0; for (i = 0; i < tot; i += 1) hs[Math.round(a[i] * 255)] += 1; for (i = 0; i < 256; i += 1) { hs[i] /= tot; mg += i * hs[i]; }
        for (i = 0; i < 255; i += 1) { P1 += hs[i]; m += i * hs[i]; if (P1 > 0 && P1 < 1) { var sb = Math.pow(mg * P1 - m, 2) / (P1 * (1 - P1)); if (sb > best) { best = sb; kb = i; } } } out = new Float32Array(tot); for (i = 0; i < tot; i += 1) out[i] = Math.round(a[i] * 255) > kb ? 1 : 0; return out; }
      case "dctkeep": { var B = 8, K2 = v, C = [], u2, x2; for (u2 = 0; u2 < B; u2 += 1) { C.push([]); for (x2 = 0; x2 < B; x2 += 1) C[u2].push((u2 === 0 ? Math.sqrt(1 / B) : Math.sqrt(2 / B)) * Math.cos((2 * x2 + 1) * u2 * Math.PI / (2 * B))); }
        out = new Float32Array(a.length);
        for (var by = 0; by < N; by += B) for (var bx = 0; bx < N; bx += B) { var T = [], uu, vv, s1, t1, k1;
          for (uu = 0; uu < B; uu += 1) { T.push([]); for (vv = 0; vv < B; vv += 1) { var sum = 0; if (uu < K2 && vv < K2) for (s1 = 0; s1 < B; s1 += 1) for (t1 = 0; t1 < B; t1 += 1) sum += C[uu][s1] * C[vv][t1] * a[(by + s1) * N + bx + t1]; T[uu].push(sum); } }
          for (s1 = 0; s1 < B; s1 += 1) for (t1 = 0; t1 < B; t1 += 1) { var r2 = 0; for (uu = 0; uu < K2; uu += 1) for (k1 = 0; k1 < K2; k1 += 1) r2 += C[uu][s1] * C[k1][t1] * T[uu][k1]; out[(by + s1) * N + bx + t1] = r2; } }
        return clamp(out); }
      case "lapimg": return stretch(kern(a, [[0, 1, 0], [1, -4, 1], [0, 1, 0]]));
      case "sharpen": return clamp(kern(a, [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]));
      case "sobel": { var gx = kern(a, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]), gy = kern(a, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]); out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.abs(gx[i]) + Math.abs(gy[i]); return clamp(out); }
      case "unsharp": { var bl = op(a, "box:5"); out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = a[i] + v * (a[i] - bl[i]); return clamp(out); }
      case "sp": out = Float32Array.from(a); seed = 11; for (i = 0; i < a.length; i += 1) { var u = rnd(); if (u < v / 2) out[i] = 0; else if (u < v) out[i] = 1; } return out;
      case "salt": out = Float32Array.from(a); seed = 13; for (i = 0; i < a.length; i += 1) if (rnd() < v) out[i] = 1; return out;
      case "pepper": out = Float32Array.from(a); seed = 17; for (i = 0; i < a.length; i += 1) if (rnd() < v) out[i] = 0; return out;
      case "gn": out = new Float32Array(a.length); seed = 5; for (i = 0; i < a.length; i += 1) out[i] = a[i] + v * gauss(); return clamp(out);
      case "sine": out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = a[i] + v * Math.sin(2 * Math.PI * (w * (i % N) + (parseFloat(p[3]) || 0) * Math.floor(i / N)) / N); return out;
      case "spec": { var F = centered(a); out = new Float32Array(a.length); for (i = 0; i < a.length; i += 1) out[i] = Math.log(1 + Math.hypot(F.re[i], F.im[i])); return stretch(out); }
      case "phaseonly": { var F2 = centered(a); for (i = 0; i < a.length; i += 1) { var m = Math.hypot(F2.re[i], F2.im[i]) || 1; F2.re[i] /= m; F2.im[i] /= m; } return stretch(back(F2)); }
      case "magonly": { var F3 = centered(a); for (i = 0; i < a.length; i += 1) { F3.re[i] = Math.hypot(F3.re[i], F3.im[i]); F3.im[i] = 0; } out = back(F3); for (i = 0; i < a.length; i += 1) out[i] = Math.log(1 + Math.abs(out[i])); return stretch(out); }
      case "ilpf": case "blpf": case "glpf": return clamp(freqFilter(a, function (u, vv) { return LP[name](D(u, vv), v, w || 2); }));
      case "ihpf": case "bhpf": case "ghpf": { var nm = name.replace("h", "l"); out = freqFilter(a, function (u, vv) { return 1 - LP[nm](D(u, vv), v, w || 2); }); return stretch(out); }
      case "notch": { // reject the two strongest off-center spikes (and their mirror) found automatically
        var F4 = centered(a), best = [], k2;
        for (k2 = 0; k2 < a.length; k2 += 1) { var uu = k2 % N, vv2 = Math.floor(k2 / N); if (D(uu, vv2) > 6) best.push([Math.hypot(F4.re[k2], F4.im[k2]), uu, vv2]); }
        best.sort(function (A, B) { return B[0] - A[0]; }); best = best.slice(0, 2);
        out = freqFilter(a, function (u, vv) { var h = 1; best.forEach(function (b) { var d1 = Math.hypot(u - b[1], vv - b[2]); h *= 1 / (1 + Math.pow((v || 3) / Math.max(d1, 1e-6), 8)); }); return h; });
        return clamp(out);
      }
      case "motion": { ctx.H = function (u, vv) { var uu = (u - N / 2) / N * v, vvv = (vv - N / 2) / N * (w || 0), s = Math.PI * (uu * 1 + vvv * 1) * 1; var sinc = Math.abs(s) < 1e-9 ? 1 : Math.sin(s) / s; return { re: sinc * Math.cos(-s), im: sinc * Math.sin(-s) }; }; return applyH(a, ctx.H, "mul"); }
      case "inverse": return clamp(applyH(a, ctx.H, "div", 0, v || 0));
      case "wiener": return clamp(applyH(a, ctx.H, "wiener", v));
      default: return a;
    }
  }
  function applyH(a, Hf, mode, K, cut) {
    var F = centered(a);
    for (var vv = 0; vv < N; vv += 1) for (var u = 0; u < N; u += 1) {
      var i = vv * N + u, h = Hf(u, vv), fr = F.re[i], fi = F.im[i], m2 = h.re * h.re + h.im * h.im, r, im;
      if (mode === "mul") { r = fr * h.re - fi * h.im; im = fr * h.im + fi * h.re; }
      else if (mode === "div") { if (cut && D(u, vv) > cut) { r = 0; im = 0; } else { var dd = Math.max(m2, 1e-12); r = (fr * h.re + fi * h.im) / dd; im = (fi * h.re - fr * h.im) / dd; } }
      else { var c = 1 / (m2 + K); r = (fr * h.re + fi * h.im) * c; im = (fi * h.re - fr * h.im) * c; }
      F.re[i] = r; F.im[i] = im;
    }
    return back(F);
  }
  function runOps(src, ops) { var a = base(src || "shapes"), ctx = {}; (ops || []).forEach(function (o) { a = op(a, o, ctx); }); return a; }
  function paint(canvas, a) {
    var c = canvas.getContext("2d"), im = c.createImageData(N, N);
    for (var i = 0; i < N * N; i += 1) { var g = Math.round(Math.max(0, Math.min(1, a[i])) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = g; im.data[i * 4 + 3] = 255; }
    c.putImageData(im, 0, 0);
  }
  // img: { src: "shapes"|"dark"|"low"|"ramp"|"stripes", panels: [[label, [ops]], ...] }
  function img(s) {
    return '<div class="fg-imgs">' + s.panels.map(function (p) {
      return '<figure class="fg-img"><canvas width="' + N + '" height="' + N + '" data-img="' + esc(JSON.stringify({ src: p[2] || s.src, ops: p[1] })) + '"></canvas><figcaption>' + p[0] + "</figcaption></figure>";
    }).join("") + "</div>";
  }

  /* ---------------- interactive figures ---------------- */
  function slider(id, label, min, max, step, val) { return '<label class="fg-slider">' + label + ' <input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><b id="' + id + '-v"></b></label>'; }
  function gammaFig() {
    var id = "fg" + (uid += 1);
    return '<div class="fg-inter" data-inter="gamma" data-id="' + id + '"><div class="fg-row"><div id="' + id + '-plot" class="fg-grow"></div><figure class="fg-img"><canvas width="128" height="128" id="' + id + '-c"></canvas><figcaption>s = r<sup>γ</sup> applied</figcaption></figure></div>' +
      slider(id + "-g", "γ =", -1.2, 1.2, 0.02, -0.4) + "</div>";
  }
  function bindGamma(box) {
    var id = box.dataset.id, inp = document.getElementById(id + "-g");
    function draw() {
      var g = Math.pow(10, parseFloat(inp.value)); document.getElementById(id + "-g-v").textContent = fmt(g, 2) + (g < 1 ? "  (brightens dark parts)" : g > 1 ? "  (darkens, spreads bright parts)" : "  (no change)");
      document.getElementById(id + "-plot").innerHTML = plot({ x: [0, 1], y: [0, 1], xl: "input r", yl: "output s", xticks: [[0, "0"], [1, "L−1"]], yticks: [[0, "0"], [1, "L−1"]], fns: [{ f: function (r) { return r; }, color: "#6a7385", dash: true }, { f: function (r) { return Math.pow(r, g); }, label: "γ = " + fmt(g, 2) }] });
      paint(document.getElementById(id + "-c"), runOps("shapes", ["gamma:" + g]));
    }
    inp.addEventListener("input", draw); draw();
  }
  function aliasFig() {
    var id = "fg" + (uid += 1);
    return '<div class="fg-inter" data-inter="alias" data-id="' + id + '"><div id="' + id + '-plot"></div>' + slider(id + "-f", "Sampling rate 1/ΔT =", 1, 3.5, 0.05, 2.6) + '<p class="fg-status" id="' + id + '-s"></p></div>';
  }
  function bindAlias(box) {
    var id = box.dataset.id, inp = document.getElementById(id + "-f");
    function tri(m) { return Math.max(0, 1 - Math.abs(m)); }
    function draw() {
      var fs = parseFloat(inp.value); document.getElementById(id + "-f-v").textContent = fmt(fs, 2) + " × μmax";
      var fns = []; for (var k = -3; k <= 3; k += 1) (function (k2) { fns.push({ f: function (m) { return tri(m - k2 * fs); }, color: k2 === 0 ? "#7fa8ff" : "#6d84b8", area: true, width: k2 === 0 ? 2.6 : 1.6 }); })(k);
      fns.push({ f: function (m) { var s = 0; for (var k = -4; k <= 4; k += 1) s += tri(m - k * fs); return s; }, color: "#ffa76b", dash: true, width: 1.6 });
      document.getElementById(id + "-plot").innerHTML = plot({ x: [-5, 5], y: [0, 1.6], xl: "frequency μ", yticks: [0], xticks: [[-1, "−μmax"], [1, "μmax"], [fs, "1/ΔT"]], fns: fns });
      var st = document.getElementById(id + "-s");
      st.className = "fg-status " + (fs > 2.02 ? "ok" : fs >= 1.98 ? "mid" : "bad");
      st.innerHTML = fs > 2.02 ? "<b>Over-sampling</b> (1/ΔT &gt; 2μmax): copies don't touch, so a lowpass filter can lift out one clean copy → perfect recovery." : fs >= 1.98 ? "<b>Critical sampling</b> (1/ΔT = 2μmax): copies just touch. The theorem asks for a rate that <em>exceeds</em> 2μmax." : "<b>Under-sampling</b> (1/ΔT &lt; 2μmax): copies overlap (orange dashed sum). The overlap can't be undone → <b>aliasing</b>.";
    }
    inp.addEventListener("input", draw); draw();
  }
  function lpfFig(s) {
    var id = "fg" + (uid += 1);
    return '<div class="fg-inter" data-inter="lpf" data-id="' + id + '" data-hp="' + (s.hp ? 1 : 0) + '"><div class="fg-row"><div id="' + id + '-plot" class="fg-grow"></div></div>' +
      '<div class="fg-imgs" id="' + id + '-imgs"></div>' + slider(id + "-d", "Cutoff D₀ =", 4, 40, 1, s.d0 || 12) + slider(id + "-n", "Butterworth order n =", 1, 10, 1, 2) +
      '<label class="fg-check"><input type="checkbox" id="' + id + '-hp"' + (s.hp ? " checked" : "") + '> Highpass (H<sub>HP</sub> = 1 − H<sub>LP</sub>)</label></div>';
  }
  function bindLpf(box) {
    var id = box.dataset.id, dIn = document.getElementById(id + "-d"), nIn = document.getElementById(id + "-n"), hp = document.getElementById(id + "-hp"), timer;
    function draw() {
      var D0 = parseFloat(dIn.value), n = parseFloat(nIn.value), H = hp.checked;
      document.getElementById(id + "-d-v").textContent = D0; document.getElementById(id + "-n-v").textContent = n;
      function h(f) { return function (d) { var v = f(d, D0, n); return H ? 1 - v : v; }; }
      document.getElementById(id + "-plot").innerHTML = plot({ x: [0, 64], y: [0, 1.05], xl: "D(u,v): distance from center", yl: "H", xticks: [0, [D0, "D₀"], 64], yticks: [0, 0.5, 1], fns: [{ f: h(LP.ilpf), label: "Ideal", n: 640 }, { f: h(LP.blpf), label: "Butterworth n=" + n, lx: D0 * 1.6 }, { f: h(LP.glpf), label: "Gaussian", lx: D0 * 2.3 }] });
      clearTimeout(timer);
      timer = setTimeout(function () {
        var pre = H ? "h" : "l", el = document.getElementById(id + "-imgs");
        el.innerHTML = img({ src: "shapes", panels: [["Original", []], ["Ideal", ["i" + pre + "pf:" + D0]], ["Butterworth", ["b" + pre + "pf:" + D0 + ":" + n]], ["Gaussian", ["g" + pre + "pf:" + D0]]] });
        bindImgs(el);
      }, 120);
    }
    [dIn, nIn, hp].forEach(function (x) { x.addEventListener("input", draw); }); draw();
  }

  function numInputs(id, vals, w) { return vals.map(function (v, i) { return '<input class="fg-num" style="width:' + (w || 58) + 'px" type="number" id="' + id + "-" + i + '" value="' + v + '">'; }).join(""); }
  function readNums(id, n) { var o = []; for (var i = 0; i < n; i += 1) o.push(parseFloat(document.getElementById(id + "-" + i).value) || 0); return o; }

  // histeq calculator: { counts: [8 numbers] }
  function histeqFig(s) {
    var id = "fg" + (uid += 1), c = s.counts || [790, 1023, 850, 656, 329, 245, 122, 81];
    return '<div class="fg-inter fg-calc" data-inter="histeq" data-id="' + id + '" data-n="' + c.length + '"><p class="fg-calc-h">Try it: type pixel counts n<sub>k</sub> for r<sub>k</sub> = 0…' + (c.length - 1) + ' (L = ' + c.length + ')</p><div class="fg-nums">' + numInputs(id, c) + '</div><div id="' + id + '-out"></div></div>';
  }
  function bindHisteq(box) {
    var id = box.dataset.id, n = +box.dataset.n;
    function draw() {
      var c = readNums(id, n), MN = c.reduce(function (a, b) { return a + b; }, 0) || 1, cum = 0, rows = [], outHist = {};
      c.forEach(function (nk, k) { var p = nk / MN; cum += p; var s = (n - 1) * cum, r = Math.round(s); outHist[r] = (outHist[r] || 0) + nk; rows.push([k, nk, p.toFixed(3), cum.toFixed(3), s.toFixed(2), "<b>" + r + "</b>"]); });
      var ps = []; for (var k = 0; k < n; k += 1) ps.push(((outHist[k] || 0) / MN));
      document.getElementById(id + "-out").innerHTML = '<p class="fg-calc-sub">MN = ' + MN + "</p>" + grid({ colLabels: ["r<sub>k</sub>", "n<sub>k</sub>", "p<sub>r</sub>(r<sub>k</sub>) = n<sub>k</sub>/MN", "running sum", "s = (L−1)·sum", "round"], rows: rows, small: true }) +
        '<p class="fg-calc-sub">Output histogram p<sub>s</sub>(s<sub>k</sub>) (add up the p<sub>r</sub> of every r that landed on the same s):</p>' + bars({ vals: ps.map(function (v) { return +v.toFixed(3); }), labels: ps.map(function (v, i) { return i; }), h: 170 });
    }
    box.querySelectorAll("input").forEach(function (x) { x.addEventListener("input", draw); }); draw();
  }
  // nbhd calculator: { vals: [9], Q, d }
  function nbhdFig(s) {
    var id = "fg" + (uid += 1), v = s.vals || [10, 12, 11, 255, 13, 12, 0, 11, 14];
    return '<div class="fg-inter fg-calc" data-inter="nbhd" data-id="' + id + '"><p class="fg-calc-h">Try it: a 3×3 neighborhood g(s,t). The center is the pixel being replaced.</p><div class="fg-n3">' + numInputs(id, v, 60) + '</div>' +
      '<div class="fg-nums small">Q = <input class="fg-num" type="number" step="0.5" id="' + id + '-q" value="' + (s.Q == null ? 1.5 : s.Q) + '"> d = <input class="fg-num" type="number" step="2" min="0" max="8" id="' + id + '-d" value="' + (s.d == null ? 2 : s.d) + '"></div><div id="' + id + '-out"></div></div>';
  }
  function bindNbhd(box) {
    var id = box.dataset.id;
    function draw() {
      var g = readNums(id, 9), Q = parseFloat(document.getElementById(id + "-q").value) || 0, d = parseInt(document.getElementById(id + "-d").value, 10) || 0, mn = 9;
      var srt = g.slice().sort(function (a, b) { return a - b; }), sum = g.reduce(function (a, b) { return a + b; }, 0);
      var prod = g.some(function (x) { return x <= 0; }) ? 0 : Math.exp(g.reduce(function (a, b) { return a + Math.log(b); }, 0) / mn);
      var harm = g.some(function (x) { return x === 0; }) ? 0 : mn / g.reduce(function (a, b) { return a + 1 / b; }, 0);
      var den = g.reduce(function (a, b) { return a + Math.pow(b, Q); }, 0), chm = den ? g.reduce(function (a, b) { return a + Math.pow(b, Q + 1); }, 0) / den : NaN;
      d = Math.max(0, Math.min(8, d - (d % 2))); var trim = srt.slice(d / 2, 9 - d / 2), at2 = trim.reduce(function (a, b) { return a + b; }, 0) / trim.length;
      var rows = [
        ["Arithmetic mean", "sum / mn = " + fmt(sum) + " / 9", fmt(sum / 9)],
        ["Geometric mean", "(product)<sup>1/9</sup>" + (prod === 0 ? " (a 0 in the window makes it 0)" : ""), fmt(prod)],
        ["Harmonic mean", "9 / Σ(1/g)" + (harm === 0 && g.indexOf(0) >= 0 ? " (1/0 → treated as 0 output)" : ""), fmt(harm)],
        ["Contraharmonic, Q = " + fmt(Q), "Σg<sup>Q+1</sup> / Σg<sup>Q</sup>", isFinite(chm) ? fmt(chm) : "undefined (0<sup>Q</sup> with Q&lt;0)"],
        ["Median", "sorted: " + srt.join(", ") + " → 5th", fmt(srt[4])],
        ["Max", "brightest", fmt(srt[8])], ["Min", "darkest", fmt(srt[0])],
        ["Midpoint", "(max + min) / 2", fmt((srt[0] + srt[8]) / 2)],
        ["Alpha-trimmed, d = " + d, "drop " + d / 2 + " low + " + d / 2 + " high, average the other " + (9 - d), fmt(at2)]
      ];
      document.getElementById(id + "-out").innerHTML = grid({ colLabels: ["Filter", "How", "Output"], rows: rows, small: true });
    }
    box.querySelectorAll("input").forEach(function (x) { x.addEventListener("input", draw); }); draw();
  }
  // dft calculator: { vals: [..] }
  function dftFig(s) {
    var id = "fg" + (uid += 1), v = s.vals || [1, 2, 4, 4];
    return '<div class="fg-inter fg-calc" data-inter="dft" data-id="' + id + '" data-n="' + v.length + '"><p class="fg-calc-h">Try it: f(x) for x = 0…' + (v.length - 1) + '</p><div class="fg-nums">' + numInputs(id, v) + '</div><div id="' + id + '-out"></div></div>';
  }
  function cfmt(re, im) { re = Math.abs(re) < 1e-9 ? 0 : re; im = Math.abs(im) < 1e-9 ? 0 : im; if (!im) return fmt(re, 3); if (!re) return (im < 0 ? "−" : "") + "j" + fmt(Math.abs(im), 3); return fmt(re, 3) + (im < 0 ? " − j" : " + j") + fmt(Math.abs(im), 3); }
  function bindDft(box) {
    var id = box.dataset.id, n = +box.dataset.n;
    function draw() {
      var f = readNums(id, n), rows = [];
      for (var u = 0; u < n; u += 1) { var re = 0, im = 0, terms = []; for (var x = 0; x < n; x += 1) { var a = -2 * Math.PI * u * x / n; re += f[x] * Math.cos(a); im += f[x] * Math.sin(a); var e = { re: Math.cos(a), im: Math.sin(a) }; terms.push(fmt(f[x]) + "·(" + cfmt(e.re, e.im) + ")"); } rows.push([u, terms.join(" + "), "<b>" + cfmt(re, im) + "</b>", fmt(Math.hypot(re, im), 3)]); }
      document.getElementById(id + "-out").innerHTML = grid({ colLabels: ["u", "Σ f(x)·e<sup>−j2πux/" + n + "</sup>", "F(u)", "|F(u)|"], rows: rows, small: true }) + '<p class="fg-calc-sub">Check: F(0) = sum of f = ' + fmt(f.reduce(function (a, b) { return a + b; }, 0)) + " (the dc term).</p>";
    }
    box.querySelectorAll("input").forEach(function (x) { x.addEventListener("input", draw); }); draw();
  }
  // conv calculator: { x: [..], h: [..] }
  function convFig(s) {
    var id = "fg" + (uid += 1), x = s.x || [1, 2, -1, 5], h = s.h || [1, 3, 4, 0];
    return '<div class="fg-inter fg-calc" data-inter="conv" data-id="' + id + '" data-nx="' + x.length + '" data-nh="' + h.length + '"><p class="fg-calc-h">Try it: x and h</p><div class="fg-nums">x: ' + numInputs(id + "x", x, 52) + '</div><div class="fg-nums">h: ' + numInputs(id + "h", h, 52) + '</div><div id="' + id + '-out"></div></div>';
  }
  function bindConv(box) {
    var id = box.dataset.id, nx = +box.dataset.nx, nh = +box.dataset.nh;
    function draw() {
      var x = readNums(id + "x", nx), h = readNums(id + "h", nh), L = nx + nh - 1, lin = [], N2 = Math.max(nx, nh), circ = [], i, k;
      for (i = 0; i < L; i += 1) { var s = 0; for (k = 0; k < nx; k += 1) if (i - k >= 0 && i - k < nh) s += x[k] * h[i - k]; lin.push(s); }
      for (i = 0; i < N2; i += 1) { var c = 0; for (k = 0; k < N2; k += 1) { var hk = ((i - k) % N2 + N2) % N2; c += (x[k] || 0) * (h[hk] || 0); } circ.push(c); }
      var wrap = []; for (i = 0; i < N2; i += 1) { var parts = []; for (var j = i; j < L; j += N2) parts.push(fmt(lin[j])); wrap.push(parts.join(" + ")); }
      document.getElementById(id + "-out").innerHTML = grid({ rowLabels: ["Linear x∗h (length " + L + ")", "Circular, N = " + N2 + " (no padding)", "= linear folded back every " + N2], rows: [lin.map(fmt), circ.map(fmt).concat(lin.slice(N2).map(function () { return "—"; })), wrap.concat(lin.slice(N2).map(function () { return "—"; }))], small: true }) +
        '<p class="fg-calc-sub">Pad both to P ≥ ' + nx + " + " + nh + " − 1 = " + L + " and the DFT route gives the linear answer.</p>";
    }
    box.querySelectorAll("input").forEach(function (x) { x.addEventListener("input", draw); }); draw();
  }

  /* ---------------- PRP figures ---------------- */
  // venn: { sets: ["A","B"] (2 or 3), shade: ["A","B","AB","ABC","A-B","S"], disjoint: bool, labels: {region: text} }
  //   shade keys: a set name = whole set; concatenated names = intersection; "A-B" = A minus B; "S" = the background
  function venn(s) {
    uid += 1; var id = "vn" + uid, n = s.sets.length, W = 300, H = 210;
    var C = n === 1 ? [[150, 105]] : n === 2 ? (s.disjoint ? [[95, 105], [205, 105]] : [[120, 105], [180, 105]]) : [[125, 85], [175, 85], [150, 130]];
    var r = n === 1 ? 70 : n === 2 ? (s.disjoint ? 55 : 62) : 55;
    var g = '<svg class="fg-plot fg-venn" viewBox="0 0 ' + W + " " + H + '"><defs>';
    C.forEach(function (c, i) { g += '<clipPath id="' + id + "c" + i + '"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '"/></clipPath>'; });
    g += "</defs>";
    var sh = s.shade || [], col = "rgba(127,168,255,.55)";
    if (sh.indexOf("S") >= 0) {
      g += '<mask id="' + id + 'm"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="white"/>' + C.map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" fill="black"/>'; }).join("") + "</mask>";
      g += '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="12" fill="' + col + '" mask="url(#' + id + 'm)"/>';
    }
    sh.forEach(function (k) {
      if (k === "S") return;
      var minus = k.split("-"), inter = minus[0].split(""), idx = inter.map(function (x) { return s.sets.indexOf(x); });
      var shape = '<circle cx="' + C[idx[0]][0] + '" cy="' + C[idx[0]][1] + '" r="' + r + '" fill="' + col + '"';
      var open = "", close = "";
      for (var j = 1; j < idx.length; j += 1) { open += '<g clip-path="url(#' + id + "c" + idx[j] + ')">'; close += "</g>"; }
      if (minus[1]) {
        var mid = id + "x" + k.replace(/\W/g, "");
        g += '<mask id="' + mid + '"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="white"/>' + minus[1].split("").map(function (x) { var c = C[s.sets.indexOf(x)]; return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" fill="black"/>'; }).join("") + "</mask>";
        shape += ' mask="url(#' + mid + ')"';
      }
      g += open + shape + "/>" + close;
    });
    g += '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="12" fill="none" class="fg-ax"/><text x="' + (W - 20) + '" y="28" class="fg-axl" text-anchor="end">S</text>';
    C.forEach(function (c, i) {
      g += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" fill="none" stroke="' + COLORS[i] + '" stroke-width="2.2"/>';
      var dx = n === 1 ? 0 : n === 2 ? (i === 0 ? -r * 0.55 : r * 0.55) : [-r * 0.5, r * 0.5, 0][i], dy = n <= 2 ? 0 : [-r * 0.35, -r * 0.35, r * 0.5][i];
      if (s.disjoint) dx = 0;
      g += '<text x="' + (c[0] + dx) + '" y="' + (c[1] + dy + 5) + '" class="fg-flab" fill="' + COLORS[i] + '" text-anchor="middle">' + s.sets[i] + "</text>";
    });
    return g + "</svg>";
  }
  // chain: Markov chain state diagram. { states: ["0","1","2"], edges: [[from, to, label]], layout: "line"|"circle", hi: [state indexes] }
  function chain(s) {
    uid += 1; var id = "mc" + uid, n = s.states.length, line = s.layout !== "circle";
    var W = line ? Math.max(320, 120 * n + 40) : 360, H = line ? 190 : 330, R = 22, P = [];
    for (var i = 0; i < n; i += 1) {
      if (line) P.push([60 + i * (W - 120) / Math.max(1, n - 1), 105]);
      else { var a = -Math.PI / 2 + 2 * Math.PI * i / n; P.push([W / 2 + 115 * Math.cos(a), H / 2 + 10 + 115 * Math.sin(a)]); }
    }
    var g = '<svg class="fg-plot fg-chain" viewBox="0 0 ' + W + " " + H + '"><defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#c9ceda"/></marker></defs>';
    (s.edges || []).forEach(function (e) {
      var a = P[e[0]], b = P[e[1]], lab = e[2], tx, ty, d;
      if (e[0] === e[1]) {
        var ox = 0, oy = -1;
        if (!line) { ox = (a[0] - W / 2) / 115; oy = (a[1] - H / 2 - 10) / 115; }
        var px = -oy, py = ox, k = 0.42;
        var s1 = [a[0] + R * (ox * Math.cos(k) + px * Math.sin(k)), a[1] + R * (oy * Math.cos(k) + py * Math.sin(k))];
        var s2 = [a[0] + R * (ox * Math.cos(k) - px * Math.sin(k)), a[1] + R * (oy * Math.cos(k) - py * Math.sin(k))];
        d = "M" + s1[0] + " " + s1[1] + " C" + (a[0] + ox * 62 + px * 26) + " " + (a[1] + oy * 62 + py * 26) + " " + (a[0] + ox * 62 - px * 26) + " " + (a[1] + oy * 62 - py * 26) + " " + s2[0] + " " + s2[1];
        tx = a[0] + ox * 66; ty = a[1] + oy * 66 + 4;
      } else {
        var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, bend = e[3] == null ? (line && Math.abs(e[1] - e[0]) > 1 ? 0.5 : 0.22) : e[3];
        var nxp = -uy, nyp = ux, mx = (a[0] + b[0]) / 2 + nxp * L * bend, my = (a[1] + b[1]) / 2 + nyp * L * bend;
        var sa = [a[0] + ux * R * 0.8 + nxp * R * 0.6, a[1] + uy * R * 0.8 + nyp * R * 0.6], sb = [b[0] - ux * R * 0.8 + nxp * R * 0.6, b[1] - uy * R * 0.8 + nyp * R * 0.6];
        d = "M" + sa[0] + " " + sa[1] + " Q" + mx + " " + my + " " + sb[0] + " " + sb[1];
        tx = (a[0] + b[0]) / 2 + nxp * L * bend * 0.62; ty = (a[1] + b[1]) / 2 + nyp * L * bend * 0.62 + 4;
      }
      g += '<path d="' + d + '" fill="none" stroke="#8f98a9" stroke-width="1.8" marker-end="url(#' + id + 'a)"/>';
      if (lab != null && lab !== "") g += '<text x="' + tx + '" y="' + ty + '" class="fg-note fg-chainlab" text-anchor="middle">' + lab + "</text>";
    });
    P.forEach(function (p, i) {
      var hi = s.hi && s.hi.indexOf(i) >= 0;
      g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + R + '" fill="' + (hi ? "rgba(255,167,107,.25)" : "#1d222c") + '" stroke="' + (hi ? COLORS[1] : COLORS[0]) + '" stroke-width="2.2"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" class="fg-flab" fill="#eceef3" text-anchor="middle">' + s.states[i] + "</text>";
    });
    return g + "</svg>";
  }

  /* ---------------- public ---------------- */
  var TYPES = { grid: grid, grids: grids, bin: bin, swatch: swatch, plot: plot, bars: bars, flow: flow, tiles: tiles, vs: vs, img: img, gamma: gammaFig, alias: aliasFig, lpf: lpfFig, histeq: histeqFig, nbhd: nbhdFig, dft: dftFig, conv: convFig, venn: venn, chain: chain,
    html: function (s) { return s.html; }, multi: function (s) { return s.row ? '<div class="fg-row2">' + s.figs.map(render).join("") + "</div>" : s.figs.map(render).join(""); } };
  function render(s) {
    if (!s) return "";
    var f = TYPES[s.type];
    if (!f) return '<p class="fg-missing">Missing figure type: ' + esc(s.type) + "</p>";
    return '<div class="fig">' + f(s) + (s.caption ? '<p class="fig-cap">' + s.caption + "</p>" : "") + "</div>";
  }
  function bindImgs(root) {
    root.querySelectorAll("canvas[data-img]").forEach(function (cv) {
      var spec = JSON.parse(cv.dataset.img); cv.removeAttribute("data-img");
      setTimeout(function () { paint(cv, runOps(spec.src, spec.ops)); }, 0);
    });
  }
  var BIND = { gamma: bindGamma, alias: bindAlias, lpf: bindLpf, histeq: bindHisteq, nbhd: bindNbhd, dft: bindDft, conv: bindConv };
  function bind(root) {
    bindImgs(root);
    root.querySelectorAll("[data-inter]").forEach(function (box) { var f = BIND[box.dataset.inter]; if (f && !box.dataset.bound) { box.dataset.bound = 1; f(box); } });
  }
  window.Fig = { render: render, bind: bind, types: Object.keys(TYPES), _ops: { runOps: runOps } };
})();
