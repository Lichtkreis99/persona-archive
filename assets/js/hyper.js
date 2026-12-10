/* 高维档案：把七册的结果放进同一个高维形体。
   轴数 ≤ 5 的册是超立方体：每条轴的两端是一对相反的倾向，所以四条轴的 2⁴ = 16 个顶点正好是那一册的 16 种类型，
   亮着的顶点就是你的结果，体内的白点是你的实际分数（越靠近顶点越典型）。
   SBTI 的十五轴是十五维正轴体：每条轴两端各一个顶点（高 / 低），你偏向哪端，哪端亮；中档的轴两端都不亮。
   每条轴方向上的棱长 = 你在这条轴上有多鲜明（不分正负）。
   七个体用同一套高维旋转，越靠外越滞后一点，所以层层相随而不打架；沿第四维透视到三维，再透视到屏幕。
   压平：每个体换成对称的正交投影（Petrie 投影，第 d 条轴映到角度 πd/k），归一化成同心层，再沿每条轴开出花瓣，叠成曼陀罗。
   平面态与旋转无关，只由分数决定。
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
  const lerp = (a, b, t) => a + (b - a) * t, smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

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
  const shell = (f, n) => 0.26 + 0.74 * Math.pow(f / Math.max(1, n - 1), 0.85); // 坍缩后第 f 层的半径
  function projFlat(H, B, v, cx, cy, size) {
    if (!B.fr) B.fr = Math.max(...B.V.map((p) => Math.hypot(...petrie(B, p))));
    const [x, y] = petrie(B, v), r = size * shell(B.flat, H.n) / B.fr;
    return [cx + x * r, cy + y * r, 1];
  }
  const col = (B, a) => `rgba(${B.rgb[0]},${B.rgb[1]},${B.rgb[2]},${a})`;
  const BONE = [216, 206, 184], GOLD = [206, 168, 104];
  const ink = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => a.map((x, i) => Math.round(lerp(x, b[i], t)));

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

  /* 画风：被刮擦过的古天文图版。墨底做旧；线一律骨白与古金，颜色只给台前那一册；不发光，用线的粗细、疏密分远近。 */

  /* 属于你的顶点：和别的顶点同样是小圆，只是填实、上色，外面多一圈细线 */
  function dot(c, B, x, y, r, a, halo) {
    c.fillStyle = col(B, a); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (halo > 0.02) { c.strokeStyle = col(B, 0.9 * a * halo); c.lineWidth = Math.max(0.8, r * 0.22); c.beginPath(); c.arc(x, y, r * 2, 0, 7); c.stroke(); }
  }

  /* 画一个体。on：台前程度 0..1；e：坍缩进度；small：小窗 */
  function body(c, B, P, o) {
    const e = o.e || 0, a = (o.alpha == null ? 1 : o.alpha) * (o.small ? 1 : 1 - smooth((e - 0.45) / 0.4)), on = Math.max(o.on || 0, 0), lw = o.lw || 1, small = !!o.small, rest = o.rest || 0, { pts } = P; // rest：此刻没有主角的程度，大家一样亮
    const seg = (p, q) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); };
    if (a < 0.004) return;
    c.lineCap = 'round';
    if (B.ghost) {
      c.strokeStyle = ink(BONE, (B.cube ? 0.2 : 0.04) * a); c.lineWidth = 0.6 * lw; if (B.cube) c.setLineDash([1.5 * lw, 5 * lw]);
      for (const [i, j] of B.E) { seg(pts[i], pts[j]); c.stroke(); }
      c.setLineDash([]); return;
    }
    if (B.cube) {
      const w = B.k - 1; // 最后一条轴：沿它把面织成密线，内外两层之间像拉开的经线
      if (!small && on > 0.03 && e < 0.9) {
        const n = B.k === 5 ? 9 : 20;
        B.F.forEach((f, fi) => {
          if (!((f[0] ^ f[3]) >> w & 1)) return; // 只织含最后一条轴的面：f0→f1 是另一条轴，f0→f3 是最后一条轴
          const [p0, p1, p2, p3] = f.map((j) => pts[j]);
          for (let t = 1; t < n; t++) {
            const u = t / n, h = Math.abs(Math.sin((fi * 13.7 + t) * 78.233) * 43758.5453) % 1; // 每根线浓淡不一，像手刻
            const A = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u)], Z = [lerp(p3[0], p2[0], u), lerp(p3[1], p2[1], u)], dA = lerp(p0[2], p1[2], u), dZ = lerp(p3[2], p2[2], u);
            const al = (0.16 + 0.5 * h * h) * on * a * (1 - e), g = c.createLinearGradient(A[0], A[1], Z[0], Z[1]);
            const tone = h > 0.86 ? GOLD : B.rgb; g.addColorStop(0, ink(tone, al * dA * dA)); g.addColorStop(1, ink(tone, al * dZ * dZ));
            c.strokeStyle = g; c.lineWidth = (0.5 + 0.5 * h) * lw; seg(A, Z); c.stroke();
          }
        });
      }
      const tone = mix(mix(BONE, B.rgb, 0.18 + 0.1 * e + 0.3 * rest * (1 - e)), mix(GOLD, BONE, 0.45), on * (1 - e)), base = small ? 0.62 : lerp(lerp(lerp(0.2, 0.5, rest), 0.72, e), 0.95, on);
      for (const [i, j] of B.E) {
        const dep = (pts[i][2] + pts[j][2]) / 2, mine = B.litSet.has(i) || B.litSet.has(j); // 从「你」伸出的几条棱：改变一条轴就到达的邻居
        c.strokeStyle = ink(tone, Math.min(1, base * Math.pow(dep, 1.6) * a * (mine ? 1.3 : 1)));
        c.lineWidth = (small ? 0.75 : lerp(0.6, 0.55 + 0.95 * dep, on)) * (mine && !small ? 1.25 : 1) * lw; seg(pts[i], pts[j]); c.stroke();
      }
      if (!small && on > 0.05) pts.forEach((p, i) => { if (B.litSet.has(i)) return; c.fillStyle = '#12110f'; c.strokeStyle = ink(GOLD, on * a * (1 - e) * Math.min(1, p[2])); c.lineWidth = 0.9 * lw; c.beginPath(); c.arc(p[0], p[1], 2.5 * p[2] * lw, 0, 7); c.globalAlpha = on * (1 - e); c.fill(); c.globalAlpha = 1; c.stroke(); });
    } else {
      // 正轴体：你点亮的顶点两两相连，是属于你的那个「面」；其余的棱只在坍缩时当底纹
      const back = small ? 0.05 : lerp(0.02, 0.11, Math.max(e, on * 0.3)), mine = small ? 0.22 : lerp(lerp(lerp(0.08, 0.2, rest), 0.26, e), 0.4, on);
      for (const [i, j] of B.E) {
        const m = B.litSet.has(i) && B.litSet.has(j), dep = (pts[i][2] + pts[j][2]) / 2, al = (m ? mine : back) * a * Math.min(1.1, dep * dep);
        if (al < 0.006) continue; seg(pts[i], pts[j]); c.strokeStyle = m ? ink(mix(BONE, B.rgb, small ? 0.3 : 0.35 + 0.6 * Math.max(on, e)), al) : ink(BONE, al); c.lineWidth = (m ? 0.75 : 0.5) * lw; c.stroke();
      }
      if (!small) for (const j of B.lit) dot(c, B, pts[j][0], pts[j][1], lerp(1.5, 2.6, Math.max(on, e * 0.5)) * lw * Math.min(1.2, pts[j][2]), lerp(0.75, 1, on) * a, 0);
    }
    if (P.mark && (B.cube || !small)) dot(c, B, P.mark[0], P.mark[1], (small ? 2.2 : lerp(lerp(2.8, 3.6, e), B.cube ? 4.4 : 3.6, on)) * lw, a, small ? 0 : on * (1 - e) * (B.cube ? 1 : 0));
    // 体内白点：你的实际分数；细线连到所属顶点
    if (B.cube && P.you && on > 0.3 && !small && e < 0.5) {
      const k = (on - 0.3) / 0.7 * (1 - e * 2) * a, p = P.you;
      c.strokeStyle = ink([255, 250, 238], 0.6 * k); c.lineWidth = 0.9 * lw; c.setLineDash([1.5 * lw, 4 * lw]); seg(p, P.mark); c.stroke(); c.setLineDash([]);
      c.fillStyle = ink([255, 250, 238], k); c.beginPath(); c.arc(p[0], p[1], 3 * lw, 0, 7); c.fill();
    }
  }

  /* 把各册属于你的顶点按书架顺序连成一条金线 */
  function thread(c, marks, a, lw) {
    const m = marks.filter(Boolean); if (m.length < 2 || a <= 0.01) return;
    c.strokeStyle = ink(GOLD, a); c.lineWidth = lw || 1; c.lineJoin = 'round';
    c.beginPath(); m.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  }

  /* 沿圆弧排字；下半圈翻过来，保证不倒着读 */
  function arcText(c, text, cx, cy, r, mid, gap) {
    const ch = [...text], w = ch.map((x) => c.measureText(x).width + (gap || 0)), tot = w.reduce((x, y) => x + y, 0), flip = Math.sin(mid) > 0.05, s = flip ? -1 : 1;
    let u = -tot / 2; c.textAlign = 'center'; c.textBaseline = 'middle';
    ch.forEach((x, i) => { const t = mid + s * (u + w[i] / 2) / r; c.save(); c.translate(cx + r * Math.cos(t), cy + r * Math.sin(t)); c.rotate(t + (flip ? -Math.PI / 2 : Math.PI / 2)); c.fillText(x, 0, 0); c.restore(); u += w[i]; });
  }

  /* ---------- 外圈：像浑仪的刻度环。各册一段弧（弧长按轴数），弧内每条短刻度是一条轴，越长越鲜明 ----------
     size 为外圈半径；a 为坍缩后的完整程度，平时也留一圈淡的，兼作拖动范围 */
  const RING = 1.25; // 外圈半径 ÷ 曼陀罗半径
  function ring(c, H, cx, cy, size, a, o) {
    o = o || {}; const lw = o.lw || 1, S = size / RING, v = lerp(0.42, 1, Math.max(0, a)), pt = (r, t) => [cx + S * r * Math.cos(t), cy + S * r * Math.sin(t)];
    const circ = (r, al, w) => { c.strokeStyle = ink(GOLD, al * v); c.lineWidth = w * lw; c.beginPath(); c.arc(cx, cy, S * r, 0, 7); c.stroke(); };
    circ(1.05, 0.4, 0.6); circ(1.19, 0.4, 0.6); circ(1.238, 0.55, 0.6); circ(1.25, 0.9, 1.1);
    for (let k = 0; k < 360; k += 2) { const t = k * Math.PI / 180; c.strokeStyle = ink(BONE, (k % 10 ? 0.22 : 0.5) * v); c.lineWidth = 0.6 * lw; c.beginPath(); c.moveTo(...pt(1.05, t)); c.lineTo(...pt(k % 10 ? 1.042 : 1.03, t)); c.stroke(); }
    const tot = H.bodies.reduce((s, B) => s + B.k, 0); let t0 = -Math.PI / 2;
    H.bodies.forEach((B) => {
      const da = Math.PI * 2 * B.k / tot, g = 0.012;
      c.lineCap = 'butt';
      if (!B.ghost) { const k = Math.max(0, a, B.on); c.strokeStyle = ink(mix(mix(BONE, [18, 17, 15], 0.72), B.rgb, k), 0.95); c.lineWidth = S * lerp(0.008, 0.016, k); c.beginPath(); c.arc(cx, cy, S * 1.214, t0 + g, t0 + da - g); c.stroke(); }
      c.strokeStyle = ink(GOLD, 0.6 * v); c.lineWidth = 0.7 * lw; c.beginPath(); c.moveTo(...pt(1.05, t0)); c.lineTo(...pt(1.25, t0)); c.stroke();
      if (!B.ghost) for (let d = 0; d < B.k; d++) {
        const t = t0 + da * (d + 0.5) / B.k, len = 0.008 + 0.115 * Math.abs(B.D[d]);
        c.strokeStyle = ink(BONE, 0.9 * v); c.lineWidth = 1.5 * lw; c.beginPath(); c.moveTo(...pt(1.06, t)); c.lineTo(...pt(1.06 + len, t)); c.stroke();
        c.fillStyle = ink(BONE, 0.9 * v); c.beginPath(); c.arc(...pt(1.06 + len, t), 1.7 * lw, 0, 7); c.fill();
      }
      if (o.font && a > 0.02) { c.fillStyle = ink(B.ghost ? mix(BONE, [18, 17, 15], 0.5) : BONE, a); c.font = o.font; arcText(c, B.title, cx, cy, size + (o.gap || 12), t0 + da / 2, o.track || 1); }
      t0 += da;
    });
  }
  /* 式盘外的一圈度数刻度 */
  function bezel(c, cx, cy, Q, v) {
    for (const [r, al, w] of [[1, 0.9, 1], [0.988, 0.5, 0.6]]) { c.strokeStyle = ink(GOLD, al * v); c.lineWidth = w; c.beginPath(); c.arc(cx, cy, Q * r, 0, 7); c.stroke(); }
    for (let k = 0; k < 360; k += 3) { const t = k * Math.PI / 180, r = k % 15 ? 0.972 : 0.958; c.strokeStyle = ink(BONE, (k % 15 ? 0.3 : 0.65) * v); c.lineWidth = 0.7; c.beginPath(); c.moveTo(cx + Q * 0.988 * Math.cos(t), cy + Q * 0.988 * Math.sin(t)); c.lineTo(cx + Q * r * Math.cos(t), cy + Q * r * Math.sin(t)); c.stroke(); }
  }
  /* ---------- 曼陀罗：七层叠晕花瓣 ----------
     一册一层，轴越多越靠外。每条轴两瓣，分居圆心两侧：你偏向的那一瓣设色、伸长，另一瓣留墨；分数越鲜明，瓣越长。
     叠晕是彩画里由浅到深一圈圈退晕的画法。每层画成一张贴图，之后只需旋转、错动、明暗。 */
  const INK = [18, 17, 15], rgb = (c) => `rgb(${c.map(Math.round).join(',')})`;
  function petalPath(c, r0, r1, w, t) { // 如意尖的瓣：r0 根，r1 尖，w 半宽，t 朝向
    const ca = Math.cos(t), sa = Math.sin(t), L = r1 - r0, p = (r, s) => [ca * r - sa * s, sa * r + ca * s];
    c.beginPath(); c.moveTo(...p(r0, -w * 0.34));
    c.bezierCurveTo(...p(r0 + L * 0.2, -w * 1.18), ...p(r0 + L * 0.66, -w * 1.22), ...p(r0 + L * 0.86, -w * 0.34)); c.quadraticCurveTo(...p(r0 + L * 0.93, -w * 0.1), ...p(r1, 0));
    c.quadraticCurveTo(...p(r0 + L * 0.93, w * 0.1), ...p(r0 + L * 0.86, w * 0.34)); c.bezierCurveTo(...p(r0 + L * 0.66, w * 1.22), ...p(r0 + L * 0.2, w * 1.18), ...p(r0, w * 0.34)); c.closePath();
  }
  function flower(H, B, S, dpr) {
    const key = Math.round(S * dpr); if (B.fl && B.fl.key === key) return B.fl;
    const R = S * shell(B.flat, H.n), r0 = B.flat ? S * shell(B.flat - 1, H.n) * 0.8 : R * 0.3, half = Math.ceil(R * 1.1), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(half * 2 * dpr);
    const c = cv.getContext('2d'), n = B.k * 2, u = S / 360, ph = -Math.PI / 2 + (B.flat % 2 ? Math.PI / n : 0), w = Math.min(Math.PI * (r0 + R) / 2 / n, (R - r0) * 0.62); c.setTransform(dpr, 0, 0, dpr, half * dpr, half * dpr); c.lineJoin = 'round';
    // 花瓣投在下面一层上的暗影，分出前后
    const sh = c.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 1.1); sh.addColorStop(0, 'rgba(8,7,6,.85)'); sh.addColorStop(0.45, 'rgba(8,7,6,.5)'); sh.addColorStop(1, 'rgba(8,7,6,0)'); c.fillStyle = sh; c.beginPath(); c.arc(0, 0, R * 1.1, 0, 7); c.fill();
    const G = B.ghost, deep = mix(INK, B.rgb, 0.2), steps = (own) => (G ? [] : own ? [[1, mix(B.rgb, BONE, 0.62)], [0.9, mix(B.rgb, BONE, 0.2)], [0.74, B.rgb], [0.54, mix(B.rgb, INK, 0.42)], [0.32, mix(B.rgb, INK, 0.74)]] : [[1, mix(INK, B.rgb, 0.46)], [0.9, mix(INK, B.rgb, 0.22)], [0.6, mix(INK, B.rgb, 0.1)]]);
    const petal = (t, len, own, k) => {
      const tip = r0 + (R - r0) * len;
      if (G) { petalPath(c, r0, tip, w * k, t); c.fillStyle = rgb(INK); c.fill(); c.strokeStyle = ink(BONE, 0.55); c.lineWidth = 0.8 * u; c.setLineDash([2 * u, 4 * u]); c.stroke(); c.setLineDash([]); return; }
      for (const [s, tone] of steps(own)) { petalPath(c, r0, r0 + (tip - r0) * (0.12 + 0.88 * s), w * k * s, t); c.fillStyle = rgb(tone); c.fill(); }
      petalPath(c, r0, tip, w * k, t); c.strokeStyle = own ? ink(mix(GOLD, BONE, 0.35), 0.95) : ink(BONE, 0.32); c.lineWidth = (own ? 1.15 : 0.7) * u; c.stroke();
      if (own) { c.strokeStyle = ink(GOLD, 0.8); c.lineWidth = 0.9 * u; c.beginPath(); c.moveTo(Math.cos(t) * r0, Math.sin(t) * r0); c.lineTo(Math.cos(t) * lerp(r0, tip, 0.62), Math.sin(t) * lerp(r0, tip, 0.62)); c.stroke(); }
    };
    for (let j = 0; j < n; j++) { const t = ph + (j + 0.5) * Math.PI * 2 / n; petalPath(c, r0, r0 + (R - r0) * 0.86, w * 0.9, t); c.fillStyle = rgb(G ? INK : deep); c.fill(); c.strokeStyle = ink(G ? BONE : mix(B.rgb, BONE, 0.3), G ? 0.24 : 0.5); c.lineWidth = 0.7 * u; c.stroke(); } // 后排衬瓣
    const front = []; for (let d = 0; d < B.k; d++) for (const s of [1, -1]) { const own = !G && Math.sign(B.D[d]) === s; front.push([ph + Math.PI * d / B.k + (s > 0 ? 0 : Math.PI), own ? 0.86 + 0.14 * Math.abs(B.D[d]) : 0.84, own]); }
    front.sort((a, b) => a[2] - b[2]).forEach(([t, len, own]) => petal(t, len, own, 0.96));
    // 花心压一圈联珠，盖住瓣根
    c.fillStyle = rgb(INK); c.beginPath(); c.arc(0, 0, r0 * 1.04, 0, 7); c.fill(); c.strokeStyle = ink(GOLD, G ? 0.3 : 0.85); c.lineWidth = 1 * u; c.stroke();
    const m = Math.max(16, Math.round(r0 * 2 * Math.PI / (9 * u) / n) * n); c.fillStyle = ink(BONE, G ? 0.25 : 0.75); for (let j = 0; j < m; j++) { const t = j * Math.PI * 2 / m; c.beginPath(); c.arc(r0 * 0.965 * Math.cos(t), r0 * 0.965 * Math.sin(t), 1.5 * u, 0, 7); c.fill(); }
    return (B.fl = { key, cv, half });
  }
  /* o：open 花开的进度 0..1；lead 指着哪一层；shift 随指针错动，里层走得多，像叠起来的剪纸 */
  function bloom(c, H, cx, cy, S, o) {
    const open = o.open == null ? 1 : o.open, [gx, gy] = o.shift || [0, 0]; if (open <= 0.01) return;
    H.bodies.slice().sort((x, y) => y.flat - x.flat).forEach((B) => {
      const f = flower(H, B, S, o.dpr || 1), p = smooth(open * 1.6 - 0.6 * B.flat / (H.n - 1)); if (p <= 0.005) return;
      const z = 1 - B.flat / (H.n - 1), s = lerp(0.72, 1, p), dim = o.dim ? o.dim(B) : 1, mute = 1 - dim;
      c.save(); c.globalAlpha = p; c.translate(cx + gx * z * S * 0.05, cy + gy * z * S * 0.05); c.rotate((B.tw || 0) + (1 - p) * (B.flat % 2 ? -0.5 : 0.5)); c.scale(s, s); c.drawImage(f.cv, -f.half, -f.half, f.half * 2, f.half * 2);
      if (mute > 0.01) { c.globalAlpha = p * mute; c.fillStyle = rgb(INK); c.beginPath(); c.arc(0, 0, S * shell(B.flat, H.n), 0, 7); c.fill(); }
      c.restore();
    });
    // 花心：七颗莲子，一册一颗，没测的空着
    const r = S * shell(0, H.n) * 0.3, p = smooth(open * 2 - 0.4), x = cx + gx * S * 0.05, y = cy + gy * S * 0.05; c.globalAlpha = p; c.lineWidth = Math.max(0.7, S / 420);
    H.bodies.forEach((B, i) => { const t = -Math.PI / 2 + i * Math.PI * 2 / H.n; c.beginPath(); c.arc(x + r * 0.58 * Math.cos(t), y + r * 0.58 * Math.sin(t), r * 0.15, 0, 7); if (B.ghost) { c.strokeStyle = ink(BONE, 0.5); c.stroke(); } else { c.fillStyle = col(B, 1); c.fill(); } });
    c.fillStyle = ink(GOLD, 1); c.beginPath(); c.arc(x, y, r * 0.17, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  /* 离圆心 r 处是哪一层（r 以曼陀罗半径为 1） */
  const layerAt = (H, r) => { if (r < shell(0, H.n) * 0.3 || r > 1.02) return -1; const B = H.bodies.slice().sort((a, b) => a.flat - b.flat).find((b) => r <= shell(b.flat, H.n) * 0.97 || b.flat === H.n - 1); return B ? B.i : -1; };
  function mandala(c, H, cx, cy, size, o) {
    o = o || {}; ring(c, H, cx, cy, size, 1, o); bloom(c, H, cx, cy, size / RING, { open: 1 });
  }

  /* ---------- 墨底：做旧的颗粒、刮痕与金粉，生成一次当贴图用 ---------- */
  function ground(w, h, seed, dust) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), R = rng(seed || 'ground');
    const N = 64, grid = Array.from({ length: N * N }, () => R()), G = (x, y) => grid[((y % N + N) % N) * N + ((x % N + N) % N)];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v); return lerp(lerp(G(i, j), G(i + 1, j), f), lerp(G(i, j + 1), G(i + 1, j + 1), f), g); };
    const im = c.createImageData(w, h), d = im.data, sc = 900 / Math.max(w, h);
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
      const X = x * sc, Y = y * sc, big = noise(X / 210, Y / 210) * 0.6 + noise(X / 74 + 9, Y / 74) * 0.28 + noise(X / 23, Y / 23 + 5) * 0.12;
      const scr = noise(X / 60 + Y / 90, (Y - X * 0.35) / 1.6), m = Math.max(0, big - 0.5) * 2.1, gr = (R() - 0.5) * (5 + 13 * m); // 斜向刮擦纹只在亮斑里显出来
      const b = 12 + m * 24 + m * (scr - 0.5) * 6 + gr;
      d[p] = b * 1.07 + 2; d[p + 1] = b * 1.01 + 1; d[p + 2] = b * 0.92 + 1; d[p + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    const k = Math.max(w, h) / 900;
    for (let i = 0; i < (dust == null ? 420 : dust); i++) { // 金粉：沿一条斜带撒得密些
      const t = R(), band = R() < 0.6, x = band ? t * w : R() * w, y = band ? h * (0.78 - 0.55 * t) + (R() + R() + R() - 1.5) * h * 0.24 : R() * h, s = R();
      c.fillStyle = ink(s > 0.8 ? BONE : GOLD, 0.15 + 0.5 * R() * R()); c.beginPath(); c.arc(x, y, (0.35 + 0.95 * s * s * s) * k, 0, 7); c.fill();
    }
    return cv;
  }

  window.Hyper = { build, place, body, bloom, layerAt, thread, ring, bezel, mandala, ground, BONE, GOLD, RING };
})();
