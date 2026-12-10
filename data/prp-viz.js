/* Picture helpers for the PRP "See it" visuals (Lectures 11–15). Deterministic (seeded) so pictures never change.
   PV.rng(seed), PV.gauss(r), PV.ar(seed, n, a, sd, mean) smooth noise path f(t) on [0, n], PV.walk(seed, n, h, p),
   PV.steps(times, start, jumps) right-continuous step f(t), PV.scatter(seed, rho, n, color) points,
   PV.poisson(mu, kmax) PMF list, PV.pmfs(P, p0, n) state PMFs p(0..n), PV.ctmc(seed, rates, start, tEnd) path. */
(function () {
  "use strict";
  var PV = window.PV = {};
  PV.rng = function (seed) { var s = (seed * 2654435761) >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  PV.gauss = function (r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function lin(vals, dt) { return function (t) { var x = t / dt, i = Math.floor(x); if (i < 0) return vals[0]; if (i >= vals.length - 1) return vals[vals.length - 1]; var f = x - i; return vals[i] * (1 - f) + vals[i + 1] * f; }; }
  PV.ar = function (seed, n, a, sd, mean, trend) {
    var r = PV.rng(seed), v = [], x = 0, k, N = Math.round(n * 10);
    for (k = 0; k <= N; k += 1) { x = a * x + Math.sqrt(1 - a * a) * PV.gauss(r); v.push((mean || 0) + (trend ? trend(k / 10) : 0) + sd * x); }
    return lin(v, 0.1);
  };
  PV.walk = function (seed, n, h, p) {
    var r = PV.rng(seed), v = [0], s = 0;
    for (var k = 0; k < n; k += 1) { s += (r() < (p == null ? 0.5 : p) ? 1 : -1) * h; v.push(s); }
    return lin(v, 1);
  };
  PV.steps = function (times, start, jumps) {
    return function (t) { var y = start; for (var i = 0; i < times.length; i += 1) { if (times[i] <= t) y += jumps ? jumps[i] : 1; } return y; };
  };
  PV.scatter = function (seed, rho, n, color) {
    var r = PV.rng(seed), out = [];
    for (var k = 0; k < n; k += 1) { var a = PV.gauss(r), b = PV.gauss(r); out.push([a, rho * a + Math.sqrt(1 - rho * rho) * b, "", color, 3]); }
    return out;
  };
  PV.poisson = function (mu, kmax) { var out = [], p = Math.exp(-mu); for (var k = 0; k <= kmax; k += 1) { out.push(+p.toFixed(4)); p = p * mu / (k + 1); } return out; };
  PV.pmfs = function (P, p0, n) {
    var out = [p0.slice()], p = p0.slice();
    for (var k = 0; k < n; k += 1) { var q = P[0].map(function () { return 0; }); for (var i = 0; i < p.length; i += 1) for (var j = 0; j < q.length; j += 1) q[j] += p[i] * P[i][j]; p = q; out.push(q.map(function (x) { return +x.toFixed(4); })); }
    return out;
  };
  /* continuous-time chain path: rates[i] = [[j, rate], ...]; returns { f, times, states } */
  PV.ctmc = function (seed, rates, start, tEnd) {
    var r = PV.rng(seed), t = 0, s = start, times = [], states = [start];
    while (t < tEnd) {
      var out = rates[s], nu = out.reduce(function (a, e) { return a + e[1]; }, 0);
      t += -Math.log(r() || 1e-9) / nu; if (t >= tEnd) break;
      var u = r() * nu, acc = 0, nxt = out[0][0];
      for (var k = 0; k < out.length; k += 1) { acc += out[k][1]; if (u <= acc) { nxt = out[k][0]; break; } }
      times.push(t); s = nxt; states.push(s);
    }
    return { times: times, states: states, f: function (x) { var y = states[0]; for (var i = 0; i < times.length; i += 1) if (times[i] <= x) y = states[i + 1]; return y; } };
  };
})();
(function () {
  var PV = window.PV;
  /* discrete-time chain path: P matrix, start state, n steps → { f (step function of n), states } */
  PV.dtmc = function (seed, P, start, n) {
    var r = PV.rng(seed), s = start, st = [s];
    for (var k = 0; k < n; k += 1) { var u = r(), acc = 0, row = P[s]; for (var j = 0; j < row.length; j += 1) { acc += row[j]; if (u <= acc) { s = j; break; } } st.push(s); }
    return { states: st, f: function (t) { return st[Math.max(0, Math.min(st.length - 1, Math.floor(t)))]; } };
  };
  PV.matpow = function (P, n) { var M = P.map(function (r, i) { return r.map(function (_, j) { return i === j ? 1 : 0; }); }); for (var k = 0; k < n; k += 1) M = M.map(function (row) { return P[0].map(function (_, j) { return row.reduce(function (a, x, i) { return a + x * P[i][j]; }, 0); }); }); return M; };
  PV.fmt = function (M, d) { return M.map(function (r) { return r.map(function (x) { return +x.toFixed(d == null ? 3 : d); }); }); };
})();
