/* 高维档案：把七册的结果放进同一个高维形体。
   轴数 ≤ 5 的册是超立方体：每条轴的两端是一对相反的倾向，所以四条轴的 2⁴ = 16 个顶点正好是那一册的 16 种类型，
   亮着的顶点就是你的结果，体内的白点是你的实际分数（越靠近顶点越典型）。
   SBTI 的十五轴是十五维正轴体：每条轴两端各一个顶点（高 / 低），你偏向哪端，哪端亮；中档的轴两端都不亮。
   每条轴方向上的棱长 = 你在这条轴上有多鲜明（不分正负）。
   七个体用同一套高维旋转，越靠外越滞后一点，所以层层相随而不打架；沿第四维透视到三维，再透视到屏幕。
   坍缩：每个体换成对称的正交投影（Petrie 投影，第 d 条轴映到角度 πd/k），归一化成同心层，叠成曼陀罗。
   坍缩态与旋转无关，只由分数决定。
   items：[{ id, title, color, k, dims: [-1..1, …] 或 null（没测，画成虚影） }]，按书架顺序。 */
(function () {
  'use strict';
  const rng = (str) => { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } let s = (h >>> 0) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const eye4 = (k) => Array.from({ length: 4 }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? 1 : 0)));
  function gs(rows) {
    for (let a = 0; a < rows.length; a++) {
      for (let b = 0; b < a; b++) { const d = rows[a].reduce((s, x, k) => s + x * rows[b][k], 0); rows[a] = rows[a].map((x, k) => x - d * rows[b][k]); }
      const n = Math.hypot(...rows[a]) || 1; rows[a] = rows[a].map((x) => x / n);
    }
    return rows;
  }
  const L0 = 0.62, L1 = 0.38; // 棱长 = L0 + L1·|分数|
  const lerp = (a, b, t) => a + (b - a) * t;

  function build(items) {
    const n = items.length, big = (x) => (x.k > 5 ? 1 : 0);
    const idx = items.map((_, i) => i);
    const inner = idx.slice().sort((a, b) => big(items[b]) - big(items[a]) || a - b); // 高维态：SBTI 最密，收在最里面当核
    const flat = idx.slice().sort((a, b) => items[a].k - items[b].k || a - b);        // 坍缩态：轴越多越靠外，最外圈是 SBTI 的三十角星
    const bodies = items.map((it, i) => {
      const ghost = !it.dims, k = it.k, cube = k <= 5;
      const D = Array.from({ length: k }, (_, d) => (ghost ? 0 : Math.max(-1, Math.min(1, Number(it.dims[d]) || 0))));
      const L = D.map((x) => L0 + L1 * (ghost ? 0.5 : Math.abs(x)));
      const sg = D.map((x) => (x >= 0 ? 1 : -1));
      const V = [], E = [], lit = []; // lit：属于你的顶点
      if (cube) {
        for (let m = 0; m < 1 << k; m++) V.push(L.map((l, d) => ((m >> d) & 1 ? l : -l)));
        for (let m = 0; m < 1 << k; m++) for (let d = 0; d < k; d++) if (!((m >> d) & 1)) E.push([m, m | (1 << d), d]);
        if (!ghost) lit.push(sg.reduce((m, s, d) => m | (s > 0 ? 1 << d : 0), 0));
      } else {
        L.forEach((l, d) => { for (const s of [1, -1]) { const p = Array(k).fill(0); p[d] = s * l * 1.5; V.push(p); } if (!ghost && D[d]) lit.push(d * 2 + (D[d] > 0 ? 0 : 1)); });
        for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) if ((a >> 1) !== (b >> 1)) E.push([a, b, -1]);
      }
      const litSet = new Set(lit);
      // 四维立方体的二维面，给主角铺一层很淡的玻璃
      const F = [];
      if (cube) for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) for (let m = 0; m < 1 << k; m++) if (!((m >> a) & 1) && !((m >> b) & 1)) F.push([m, m | (1 << a), m | (1 << a) | (1 << b), m | (1 << b)]);
      const R = rng('p4' + it.id);
      const P4 = cube ? eye4(k) : gs(Array.from({ length: 4 }, () => Array.from({ length: k }, () => R() * 2 - 1)));
      const h = parseInt(it.color.slice(1), 16);
      return { ...it, i, ghost, cube, D, L, sg, V, E, F, lit, litSet, P4, you: D.map((x, d) => x * L[d]),
        rad: cube ? Math.hypot(...L) * 0.88 : 1.05, rgb: [h >> 16, (h >> 8) & 255, h & 255], layer: inner.indexOf(i), flat: flat.indexOf(i), on: 0, pin: 0 };
    });
    return { bodies, n, a: 0.5, b: 0.35, yaw: 0.5, pitch: -0.3, gy: 0, gp: 0, t: 0 };
  }

  /* ---------- 投影 ---------- */
  function rotv(H, B, v) {
    const r = v.slice(), lag = B.layer * 0.045, a = H.a - lag, b = H.b - lag * 0.6;
    const tw = (i, j, t) => { const c = Math.cos(t), s = Math.sin(t), x = r[i], y = r[j]; r[i] = c * x - s * y; r[j] = s * x + c * y; };
    if (B.k === 5) { tw(4, 0, 0.6 + a * 0.5); tw(4, 1, 0.7); tw(4, 2, 0.5); }
    if (B.cube) { tw(0, 3, a); tw(1, 2, b); }
    const q = B.P4.map((row) => row.reduce((s, x, j) => s + x * r[j], 0));
    if (!B.cube) { const t = (i, j, w) => { const c = Math.cos(w), s = Math.sin(w), x = q[i], y = q[j]; q[i] = c * x - s * y; q[j] = s * x + c * y; }; t(0, 3, a); t(1, 2, b); }
    return q;
  }
  function proj3(H, B, v, cx, cy, size) {
    const q = rotv(H, B, v).map((x) => x / B.rad);
    const f4 = 2.5 / (2.5 - q[3] * 0.95); // 沿第四维透视：近的一胞大，远的一胞缩在里面
    let x = q[0] * f4, y = q[1] * f4, z = q[2] * f4;
    const A = H.yaw + H.gy, P = H.pitch + H.gp, cA = Math.cos(A), sA = Math.sin(A), cP = Math.cos(P), sP = Math.sin(P);
    [x, z] = [x * cA + z * sA, -x * sA + z * cA];
    [y, z] = [y * cP - z * sP, y * sP + z * cP];
    const f3 = 6 / (6 + z);
    return [cx + x * size * f3, cy + y * size * f3, Math.max(0.2, Math.min(1.25, f4 * (1 - z * 0.28)))]; // 第三个数：远近明暗
  }
  function petrie(B, v) {
    let x = 0, y = 0; const ph = -Math.PI / 2 + (B.k === 4 && B.flat % 2 ? Math.PI / 8 : 0); // 相邻两层错开半格
    v.forEach((a, d) => { if (!a) return; const u = Math.sign(a) * (0.84 + 0.16 * (B.L[d] - L0) / L1) * (B.cube ? Math.min(1, Math.abs(a) / B.L[d]) : 1); const t = Math.PI * d / B.k + ph; x += u * Math.cos(t); y += u * Math.sin(t); });
    return [x, y];
  }
  function projFlat(H, B, v, cx, cy, size) {
    if (!B.fr) B.fr = Math.max(...B.V.map((p) => Math.hypot(...petrie(B, p))));
    const [x, y] = petrie(B, v), r = size * (0.26 + 0.74 * Math.pow(B.flat / Math.max(1, H.n - 1), 0.85)) / B.fr;
    return [cx + x * r, cy + y * r, 1];
  }
  const col = (B, a) => `rgba(${B.rgb[0]},${B.rgb[1]},${B.rgb[2]},${a})`;

  /* 算出一个体在当前状态下的全部屏幕坐标 */
  function place(H, B, cx, cy, size, o) {
    const e = (o && o.e) || 0, fs = (o && o.flatSize) || size, fx = o && o.fx != null ? o.fx : cx, fy = o && o.fy != null ? o.fy : cy;
    const at = (v) => {
      const p = e < 1 ? proj3(H, B, v, cx, cy, size) : null; if (e <= 0) return p;
      const q = projFlat(H, B, v, fx, fy, fs); return p ? [lerp(p[0], q[0], e), lerp(p[1], q[1], e), lerp(p[2], 1, e)] : q;
    };
    const pts = B.V.map(at), you = B.ghost ? null : at(B.you);
    let mark = null; // 这一册在「星座连线」上的落点：立方体取亮顶点；正轴体取离中心最远的一个亮顶点
    if (B.cube && B.lit.length) mark = pts[B.lit[0]];
    else if (B.lit.length) mark = pts[B.lit.reduce((m, j) => (B.L[j >> 1] > B.L[m >> 1] ? j : m), B.lit[0])];
    return { pts, you, mark };
  }

  /* 画一个体。on：主角程度 0..1；e：坍缩进度；small：小窗 */
  function body(c, B, P, o) {
    const e = o.e || 0, a = o.alpha == null ? 1 : o.alpha, on = Math.max(o.on || 0, 0), lw = o.lw || 1, small = !!o.small, { pts } = P;
    const line = (i, j) => { c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[j][0], pts[j][1]); };
    const prev = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    if (B.ghost) {
      c.strokeStyle = `rgba(230,226,216,${(B.cube ? 0.16 : 0.03) * a})`; c.lineWidth = 0.6 * lw; if (B.cube) c.setLineDash([1.5 * lw, 5 * lw]);
      for (const [i, j] of B.E) { line(i, j); c.stroke(); }
      c.setLineDash([]); c.globalCompositeOperation = prev; return;
    }
    if (B.cube) {
      if (on > 0.02 && !small) { c.fillStyle = col(B, 0.016 * on * a * (1 - e)); for (const f of B.F) { c.beginPath(); f.forEach((j, n) => (n ? c.lineTo(pts[j][0], pts[j][1]) : c.moveTo(pts[j][0], pts[j][1]))); c.closePath(); c.fill(); } }
      const base = small ? 0.62 : lerp(lerp(0.27, 0.62, e), 0.8, on);
      for (const [i, j] of B.E) {
        const dep = (pts[i][2] + pts[j][2]) / 2, mine = B.litSet.has(i) || B.litSet.has(j); // 从亮顶点伸出的几条棱：改变一条轴就到达的邻居
        const al = base * Math.pow(dep, 1.5) * a * (mine ? 1.35 : 1);
        line(i, j);
        if (on > 0.05 && !small) { c.strokeStyle = col(B, al * 0.2 * on); c.lineWidth = 4.5 * dep * lw; c.stroke(); }
        c.strokeStyle = col(B, Math.min(1, al)); c.lineWidth = (small ? 0.8 : lerp(0.75, 1.15, on)) * (mine ? 1.35 : 1) * lw; c.stroke();
      }
      if (!small && on > 0.05) for (const p of pts) { c.fillStyle = col(B, 0.7 * on * a * Math.min(1, p[2])); c.beginPath(); c.arc(p[0], p[1], 1.8 * p[2] * lw, 0, 7); c.fill(); }
    } else {
      // 正轴体：你点亮的顶点两两相连，是属于你的那个「面」；其余的棱只在坍缩时当底纹
      const back = small ? 0.05 : lerp(0.018, 0.1, Math.max(e, on * 0.4)), mine = small ? 0.2 : lerp(lerp(0.08, 0.24, e), 0.3, on);
      for (const [i, j] of B.E) {
        const m = B.litSet.has(i) && B.litSet.has(j), al = (m ? mine : back) * a * Math.min(1.1, (pts[i][2] + pts[j][2]) / 2);
        if (al < 0.006) continue; line(i, j); c.strokeStyle = col(B, al); c.lineWidth = (m ? 0.8 : 0.5) * lw; c.stroke();
      }
      for (const j of B.lit) { const p = pts[j]; c.fillStyle = col(B, (small ? 0.9 : lerp(0.5, 1, Math.max(on, e))) * a); c.beginPath(); c.arc(p[0], p[1], (small ? 1.1 : lerp(1.3, 2.4, on)) * lw, 0, 7); c.fill(); }
    }
    // 亮顶点：光晕 + 亮核
    if (P.mark && (B.cube || small === false)) {
      const p = P.mark, r = (small ? 5 : lerp(8, 20, on)) * lw, g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      g.addColorStop(0, col(B, 0.95 * a)); g.addColorStop(0.25, col(B, 0.4 * a)); g.addColorStop(1, col(B, 0));
      c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill();
      c.fillStyle = `rgba(255,252,244,${0.95 * a})`; c.beginPath(); c.arc(p[0], p[1], (small ? 1.3 : lerp(1.7, 3.2, on)) * lw, 0, 7); c.fill();
    }
    // 体内白点：你的实际分数；细线连到所属顶点
    if (B.cube && P.you && on > 0.3 && !small && e < 0.5) {
      const k = (on - 0.3) / 0.7 * (1 - e * 2) * a, p = P.you;
      c.strokeStyle = `rgba(255,252,244,${0.45 * k})`; c.lineWidth = lw; c.setLineDash([2 * lw, 4 * lw]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(P.mark[0], P.mark[1]); c.stroke(); c.setLineDash([]);
      c.fillStyle = `rgba(255,252,244,${0.9 * k})`; c.beginPath(); c.arc(p[0], p[1], 2.6 * lw, 0, 7); c.fill();
      c.strokeStyle = `rgba(255,252,244,${0.5 * k})`; c.beginPath(); c.arc(p[0], p[1], 6.5 * lw, 0, 7); c.stroke();
    }
    c.globalCompositeOperation = prev;
  }

  /* 把各册的亮顶点按书架顺序连成一条「人格星座」 */
  function thread(c, marks, a, lw) {
    const m = marks.filter(Boolean); if (m.length < 2 || a <= 0.01) return;
    c.strokeStyle = `rgba(255,246,226,${a})`; c.lineWidth = lw || 1; c.lineJoin = 'round';
    c.beginPath(); m.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  }

  /* ---------- 曼陀罗外圈：各册扇区（弧长按轴数），扇区里每条短刻度是一条轴，越长越鲜明 ---------- */
  function ring(c, H, cx, cy, size, a, o) {
    if (a <= 0.01) return;
    o = o || {}; const lw = o.lw || 1, pt = (r, t) => [cx + size * r * Math.cos(t), cy + size * r * Math.sin(t)];
    c.strokeStyle = `rgba(232,228,218,${0.2 * a})`; c.lineWidth = 0.6 * lw;
    for (const r of [1.06, 1.22]) { c.beginPath(); c.arc(cx, cy, size * r, 0, 7); c.stroke(); }
    const tot = H.bodies.reduce((s, B) => s + B.k, 0); let t0 = -Math.PI / 2;
    H.bodies.forEach((B) => {
      const da = Math.PI * 2 * B.k / tot;
      c.strokeStyle = B.ghost ? `rgba(232,228,218,${0.3 * a})` : col(B, 0.9 * a); c.lineWidth = (B.ghost ? 1 : 2) * lw; if (B.ghost) c.setLineDash([2 * lw, 6 * lw]);
      c.beginPath(); c.arc(cx, cy, size * 1.22, t0 + 0.025, t0 + da - 0.025); c.stroke(); c.setLineDash([]);
      if (!B.ghost) for (let d = 0; d < B.k; d++) {
        const t = t0 + da * (d + 0.5) / B.k, len = 0.015 + 0.1 * Math.abs(B.D[d]);
        c.strokeStyle = col(B, 0.95 * a); c.lineWidth = 2.2 * lw; c.beginPath(); c.moveTo(...pt(1.075, t)); c.lineTo(...pt(1.075 + len, t)); c.stroke();
      }
      if (o.font) {
        const tm = t0 + da / 2;
        c.fillStyle = B.ghost ? `rgba(232,228,218,${0.4 * a})` : col(B, a); c.font = o.font; c.textBaseline = 'middle';
        c.textAlign = Math.abs(Math.cos(tm)) < 0.25 ? 'center' : Math.cos(tm) > 0 ? 'left' : 'right';
        c.fillText(B.title, ...pt(1.29, tm));
      }
      t0 += da;
    });
  }
  function mandala(c, H, cx, cy, size, o) {
    o = o || {};
    const P = H.bodies.map((B) => place(H, B, cx, cy, size, { e: 1 }));
    H.bodies.forEach((B, i) => body(c, B, P[i], { e: 1, lw: o.lw, small: false }));
    thread(c, P.map((p) => p.mark), 0.5, o.lw);
    ring(c, H, cx, cy, size, 1, o);
  }

  window.Hyper = { build, place, body, thread, ring, mandala };
})();
