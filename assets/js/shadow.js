/* 投影：立体由 hyper.js 绘制，平面是高维体的 Petrie 投影。
   拖动在高维里转动形体，影子随之变形；松手后回到对称。 */
(function () {
  'use strict';
  const { shell, petrie, ink, mix, BONE, GOLD } = window.Hyper, INK = [18, 17, 15], TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t, smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, rgb = (c) => `rgb(${c.map(Math.round).join(',')})`, wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  /* 立体态选中一册，其余退暗；平面态只是压暗一些 */
  const dimmer = (H) => { const pin = Math.max(...H.bodies.map((B) => B.pin)), on = Math.max(...H.bodies.map((B) => B.on)); return (B) => (1 - 0.86 * Math.max(0, pin - B.pin)) * (1 - 0.36 * Math.max(0, on - B.on) * (1 - pin)); };

  /* 七颗种子，一册一颗，没测的空着。平面态是图案的中心；立体态各有安放 */
  function core(c, H, p, r, h, v, al, spin) {
    if (al < 0.01) return; const o = p(0, 0, h), k = p.S * r, f = 1 - v.s; c.globalAlpha = al * f; c.lineWidth = Math.max(0.7, v.u);
    if (f > 0.01) { c.fillStyle = rgb(INK); c.beginPath(); c.arc(o[0], o[1], k * 0.98, 0, 7); c.fill(); c.strokeStyle = ink(GOLD, 0.8); c.stroke(); }
    c.globalAlpha = al; H.bodies.forEach((B, i) => { const t = -Math.PI / 2 + i * TAU / H.n + (spin || 0) * v.s, q = p(r * 0.58 * Math.cos(t), r * 0.58 * Math.sin(t), h); c.beginPath(); c.arc(q[0], q[1], k * 0.15, 0, 7); if (B.ghost) { c.strokeStyle = ink(BONE, 0.5); c.stroke(); } else { c.fillStyle = rgb(B.rgb); c.fill(); } });
    c.fillStyle = ink(GOLD, 1); c.beginPath(); c.arc(o[0], o[1], k * 0.17, 0, 7); c.fill(); c.globalAlpha = 1;
  }

  /* ========== 投影 ========== */
  function shadow(c, H, v) {
    const { e, lw, t } = v, HY = window.Hyper, anyPin = Math.max(...H.bodies.map((B) => B.pin)), rest = 1 - Math.max(...H.bodies.map((B) => B.on)), on = (B) => B.on * (1 - e), dm = dimmer(H);
    const radOf = (B) => v.R * lerp(0.3 + 0.7 * B.layer / (H.n - 1), 1, Math.max(B.pin, B.on * 0.62)), order = H.bodies.slice().sort((x, y) => y.flat - x.flat), open = v.alpha * smooth((e - 0.45) / 0.55);
    const P = e < 0.9 ? H.bodies.map((B) => HY.place(H, B, v.ox, v.oy, radOf(B), { e, flatSize: v.flatS, fx: v.cx, fy: v.cy })) : [];
    if (e < 0.9) { const dim = (B) => lerp(1, 0.22, Math.max(0, anyPin - B.pin) * (1 - e)) * v.alpha, draw = (B) => HY.body(c, B, P[B.i], { e, lw, rest, t, hush: 1 - anyPin, on: on(B), alpha: dim(B) }), lead = order.find((B) => B.i === v.lead); order.forEach((B) => { if (B !== lead) draw(B); }); if (lead) draw(lead); }
    if (open < 0.01) return P;
    const tw = H.turn4 || { a: 0, b: 0, i: -1 }, u = v.u, S = v.flatS;
    order.forEach((B) => {
      const w = B.i === tw.i ? 1 : 0.3, R = S * shell(B.flat, H.n), still = Math.abs(tw.a) + Math.abs(tw.b) < 1e-4, sc = v.small ? 1.6 : 1; if (!B.fr) B.fr = Math.max(...B.V.map((x) => Math.hypot(...petrie(B, x))));
      const ca = Math.cos(tw.a * w), sa = Math.sin(tw.a * w), cb = Math.cos(tw.b * w), sb = Math.sin(tw.b * w);
      const Q = B.V.map((x) => { if (!still) { x = x.slice(); for (let d = 0; d < B.k; d++) { const j = (d + 1) % B.k, C = d % 2 ? cb : ca, N = d % 2 ? sb : sa, m = x[d], n = x[j]; x[d] = C * m - N * n; x[j] = N * m + C * n; } } if (!still && !B.cube) { const k = x.map((m, d) => Math.abs(m) / (1.5 * B.L[d])); let X = 0, Y = 0; x.forEach((m, d) => { const t = Math.PI * d / B.k - Math.PI / 2, f = Math.sign(m) * Math.min(1, k[d]); X += f * Math.cos(t); Y += f * Math.sin(t); }); return [v.cx + X / B.fr * R, v.cy + Y / B.fr * R]; } const q = petrie(B, x); return [v.cx + q[0] / B.fr * R, v.cy + q[1] / B.fr * R]; });
      const hue = mix(B.rgb, BONE, 0.22), mine = ([i, j]) => (B.cube ? B.litSet.has(i) || B.litSet.has(j) : B.litSet.has(i) && B.litSet.has(j)), group = (f) => { c.beginPath(); B.E.forEach((E) => { if (f(E)) { c.moveTo(Q[E[0]][0], Q[E[0]][1]); c.lineTo(Q[E[1]][0], Q[E[1]][1]); } }); c.stroke(); };
      c.globalAlpha = open * lerp(0.35, 1, dm(B)); c.lineWidth = 0.75 * u * sc; c.strokeStyle = ink(mix(BONE, B.rgb, 0.4), B.ghost ? 0.12 : B.k === 4 ? 0.5 : B.cube ? 0.34 : 0.12 * sc); group((E) => !mine(E));
      if (!B.ghost) for (const [w0, a] of B.cube ? [[6, 0.2], [1.9, 1]] : [[0.9, 0.5]]) { c.lineWidth = w0 * u * sc; c.strokeStyle = ink(hue, a); group(mine); }
      Q.forEach(([x, y], i) => { const lit = B.litSet.has(i); c.beginPath(); c.arc(x, y, (lit ? 3.4 : 1.9) * u, 0, 7); c.fillStyle = lit ? rgb(mix(hue, [255, 250, 238], 0.35)) : rgb(INK); c.fill(); c.lineWidth = 0.8 * u; c.strokeStyle = lit ? ink(hue, 1) : ink(BONE, B.ghost ? 0.25 : 0.6); c.stroke(); if (lit && B.cube) { c.beginPath(); c.arc(x, y, 7 * u, 0, 7); c.stroke(); } });
      if (e >= 0.9) P[B.i] = { pts: Q, mark: B.lit.length ? Q[B.lit[0]] : null };
    });
    core(c, H, flatCam(v), shell(0, H.n) * 0.3, 0, { ...v, s: 0 }, open); return P;
  }
  const flatCam = (v) => { const p = (x, y) => [v.cx + x * v.flatS, v.cy + y * v.flatS, 0]; p.S = v.flatS; return p; };

  /* 画一帧，返回各册的顶点与亮点位置 */
  function draw(c, H, v) {
    v = { alpha: 1, lw: 1, R: v.flatS, ox: v.cx, oy: v.cy, t: null, lead: -1, ...v }; v.s = 1 - v.e; v.u = Math.max(0.3, v.flatS / 360);
    c.save(); c.lineJoin = c.lineCap = 'round'; const P = shadow(c, H, v); c.restore(); return P;
  }
  /* 平面态抓住一层，拖动后松手复原 */
  function grab(H, i, x, y) {
    H.hold = { i, x, y }; H.turn4 = { a: 0, b: 0, i, ...(H.turn4 && H.turn4.i === i ? H.turn4 : {}) }; return H.bodies[i];
  }
  function drag(H, x, y) {
    const h = H.hold; if (!h) return; H.turn4.a += (x - h.x) * 1.1; H.turn4.b += (y - h.y) * 1.1; h.x = x; h.y = y;
  }
  function release(H) { H.hold = null; }
  function step(H, dt) {
    if (H.turn4 && !H.hold) { const k = Math.pow(0.94, dt); H.turn4.a = wrap(H.turn4.a) * k; H.turn4.b = wrap(H.turn4.b) * k; if (Math.abs(H.turn4.a) + Math.abs(H.turn4.b) < 1e-4) H.turn4.a = H.turn4.b = 0; }
  }
  /* 坐标以平面半径为 1，返回指下的一层 */
  function layerAt(H, x, y) {
    const r = Math.hypot(x, y); if (r < 0.06 || r > 1.02) return -1;
    const B = H.bodies.slice().sort((a, b) => a.flat - b.flat).find((b) => r <= shell(b.flat, H.n) * 0.97 || b.flat === H.n - 1); return B ? B.i : -1;
  }
  const flat = (c, H, cx, cy, S, small) => draw(c, H, { cx, cy, flatS: S, e: 1, small });
  function full(c, H, cx, cy, size, o) { window.Hyper.ring(c, H, cx, cy, size, 1, o || {}); flat(c, H, cx, cy, size / window.Hyper.RING); }
  window.Shadow = { draw, flat, full, layerAt, grab, drag, release, step };
})();
