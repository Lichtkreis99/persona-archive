/* 曼陀罗：同一份档案压平之后的六种画法，全部旋转对称，全部只由各轴分数决定。
   莲瓣 petal  ——叠晕花瓣（画法在 hyper.js 的 flower）。
   坛城 palace ——藏传坛城的平面：五册四轴测试是五重方城，四条轴正好是四座门；五轴的 CPTI 是外面一圈莲瓣；十五轴的 SBTI 是最外的火焰墙。
   投影 shadow ——高维体真正的影子：沿对称轴正投影（Petrie 投影），八角、十角、三十角。数学里画 E8 用的就是这种投影。
   弦振 string ——每册是一根首尾相接的弦，每条轴是一个泛音，分数是它的振幅；画的是一个周期里叠在一起的二十几张快照。
   种子 seed   ——向日葵的排法：第 n 粒转 137.5°、半径 √n，圈里会自己长出 21、34、55 条螺线。
   沙   sand   ——同一批沙粒：立着时是以你的分数为中心的星云，压平时落到驻波的节线上，像振动板上的沙图。
   每册占一层，层可以单独拨动；层的归属由 layerAt 给出。 */
(function () {
  'use strict';
  const { shell, petrie, flower, petalPath, ink, mix, BONE, GOLD } = window.Hyper, INK = [18, 17, 15], TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t, smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, rgb = (c) => `rgb(${c.map(Math.round).join(',')})`;
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const HALF = [0.18, 0.28, 0.385, 0.49, 0.6], RING0 = 0.855, RING1 = 0.925; // 坛城：五重方城的半边长，两道外圈的内沿与分界
  const outer = (H, B, form) => (form === 'palace' ? (B.k <= 4 ? HALF[B.flat] * Math.SQRT2 * 1.12 : B.k === 5 ? RING1 : 1) : shell(B.flat, H.n));
  const inner = (H, B) => (B.flat ? shell(B.flat - 1, H.n) : shell(0, H.n) * 0.3);
  const sheet = (half, dpr) => { half = Math.ceil(half); const cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(half * 2 * dpr); const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, half * dpr, half * dpr); c.lineJoin = c.lineCap = 'round'; return { cv, half, c }; };
  const own = (B, d, s) => !B.ghost && Math.sign(B.D[d]) === s;
  const disc = (c, R) => { const g = c.createRadialGradient(0, 0, R * 0.86, 0, 0, R * 1.05); g.addColorStop(0, 'rgba(14,13,11,1)'); g.addColorStop(0.55, 'rgba(14,13,11,.9)'); g.addColorStop(1, 'rgba(14,13,11,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 1.05, 0, 7); c.fill(); };
  /* 弦与沙共用的泛音：第 d 条轴是基频的 d+1 倍，分数越鲜明振幅越大，正负决定相位 */
  const tones = (B) => { const base = B.k > 5 ? 5 : B.k * 2, raw = B.D.map((x, d) => [(d + 1) * base, (0.18 + 0.82 * (B.ghost ? 0 : Math.abs(x))) / Math.sqrt(d + 1) * (x < 0 ? -1 : 1), d + 1]), sum = Math.max(...Array.from({ length: 720 }, (_, i) => Math.abs(raw.reduce((s, t) => s + t[1] * Math.cos(t[0] * i / 720 * TAU / (base || 1)), 0)))) || 1; return raw.map(([m, a, w]) => [m, a / sum, w]); };

  const paint = {
    shadow(H, B, S, dpr) {
      const R = S * shell(B.flat, H.n), u = S / 360, p = sheet(R * 1.08, dpr), { c } = p;
      const fr = Math.max(...B.V.map((v) => Math.hypot(...petrie(B, v)))), P = B.V.map((v) => petrie(B, v).map((x) => x / fr * R)), hue = mix(B.rgb, BONE, 0.22);
      const line = (i, j) => { c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); }, mine = ([i, j]) => (B.cube ? B.litSet.has(i) || B.litSet.has(j) : B.litSet.has(i) && B.litSet.has(j));
      c.lineWidth = 0.75 * u; c.strokeStyle = ink(mix(BONE, B.rgb, 0.4), B.ghost ? 0.12 : B.k === 4 ? 0.5 : B.cube ? 0.34 : 0.12); B.E.forEach((e) => { if (!mine(e)) line(e[0], e[1]); });
      if (!B.ghost) { for (const [w, a] of B.cube ? [[6, 0.2], [1.9, 1]] : [[0.9, 0.5]]) { c.lineWidth = w * u; c.strokeStyle = ink(hue, a); B.E.forEach((e) => { if (mine(e)) line(e[0], e[1]); }); } }
      P.forEach(([x, y], i) => { const lit = B.litSet.has(i); c.beginPath(); c.arc(x, y, (lit ? 3.4 : 1.9) * u, 0, 7); c.fillStyle = lit ? rgb(mix(hue, [255, 250, 238], 0.35)) : rgb(INK); c.fill(); c.lineWidth = 0.8 * u; c.strokeStyle = lit ? ink(hue, 1) : ink(BONE, B.ghost ? 0.25 : 0.6); c.stroke(); if (lit && B.cube) { c.beginPath(); c.arc(x, y, 7 * u, 0, 7); c.stroke(); } });
      return p;
    },
    string(H, B, S, dpr) {
      const R = S * shell(B.flat, H.n), r0 = S * inner(H, B), u = S / 360, p = sheet(R * 1.16, dpr), { c } = p;
      const n = B.ghost ? 3 : B.k > 5 ? 20 : 26, hue = mix(B.rgb, BONE, 0.2);
      for (let i = 0; i < n; i++) { const t = i / (n - 1), edge = Math.abs(t * 2 - 1); c.strokeStyle = ink(mix(BONE, hue, 0.35 + 0.65 * edge), B.ghost ? 0.25 : lerp(0.24, 0.7, Math.pow(edge, 3))); c.lineWidth = (edge > 0.99 ? 1.25 : 0.6) * u; trace(c, B, r0, R, t * Math.PI); c.stroke(); }
      return p;
    },
    seed(H, B, S, dpr) {
      const R = S * shell(B.flat, H.n), r0 = S * inner(H, B), u = S / 360, N = 1000, GA = Math.PI * (3 - Math.sqrt(5)), gap = S * Math.sqrt(Math.PI / N), p = sheet(R * 1.08, dpr), { c } = p; disc(c, R);
      const at = (n) => { const r = S * Math.sqrt((n + 0.5) / N), t = n * GA - Math.PI / 2; return [r * Math.cos(t), r * Math.sin(t), r, t]; }, inn = (n) => { const r = S * Math.sqrt((n + 0.5) / N); return n >= 0 && n < N && r > r0 && r <= R; };
      const a = Math.ceil(Math.pow(r0 / S, 2) * N) - 2, b = Math.ceil(Math.pow(R / S, 2) * N) + 2, F = b < 160 ? [13, 21] : b < 450 ? [21, 34] : [34, 55]; // 这一层里最显眼的两族螺线
      c.lineWidth = 0.6 * u; c.strokeStyle = ink(GOLD, B.ghost ? 0.1 : 0.3); for (let n = a; n < b; n++) for (const f of F) if (inn(n) && inn(n + f)) { const q = at(n), w = at(n + f); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(w[0], w[1]); c.stroke(); }
      for (let n = a; n < b; n++) {
        if (!inn(n)) continue; const [x, y, , t] = at(n), j = Math.floor(((((t + Math.PI / 2) % TAU) + TAU) % TAU) / (Math.PI / B.k) + 1e-6) % (B.k * 2), d = j % B.k, o = own(B, d, j < B.k ? 1 : -1), v = B.ghost ? 0 : Math.abs(B.D[d]), q = gap * (o ? 0.25 + 0.2 * v : 0.13);
        c.beginPath(); c.arc(x, y, q, 0, 7); if (B.ghost) { c.strokeStyle = ink(BONE, 0.3); c.stroke(); continue; }
        c.fillStyle = o ? rgb(mix(B.rgb, INK, 0.3 * (1 - v))) : ink(mix(BONE, B.rgb, 0.25), 0.5); c.fill(); if (o) { c.fillStyle = ink([255, 246, 226], 0.55 + 0.4 * v); c.beginPath(); c.arc(x - q * 0.25, y - q * 0.3, q * 0.3, 0, 7); c.fill(); }
      }
      return p;
    },
    palace(H, B, S, dpr) {
      const u = S / 360, G = B.ghost, hue = mix(B.rgb, BONE, 0.12), line = (a) => ink(G ? BONE : mix(GOLD, BONE, 0.3), G ? a * 0.45 : a);
      if (B.k > 4) { // 外圈：莲瓣墙与火焰墙
        const fire = B.k > 5, r0 = S * (fire ? RING1 : RING0), R = S * (fire ? 1 : RING1), p = sheet(R * 1.06, dpr), { c } = p; disc(c, R);
        if (!fire) for (let j = 0; j < 144; j++) { const t = (j + 0.5) * TAU / 144, q = j % 3 ? 0.5 : 0.28, g = c.createLinearGradient(S * 0.5 * Math.cos(t), S * 0.5 * Math.sin(t), r0 * Math.cos(t), r0 * Math.sin(t)); g.addColorStop(0, line(0)); g.addColorStop(1, line(j % 3 ? 0.2 : 0.5)); c.strokeStyle = g; c.lineWidth = 0.7 * u; c.beginPath(); c.moveTo(S * (1 - q) * 0.9 * Math.cos(t), S * (1 - q) * 0.9 * Math.sin(t)); c.lineTo((r0 - 5 * u) * Math.cos(t), (r0 - 5 * u) * Math.sin(t)); c.stroke(); }
        const per = fire ? 3 : 4, n = B.k * 2 * per, w = Math.PI * r0 / n;
        for (let j = 0; j < n; j++) {
          const q = Math.floor(j / per), d = q % B.k, o = own(B, d, q < B.k ? 1 : -1), v = G ? 0 : Math.abs(B.D[d]), t = (j + 0.5) * TAU / n - Math.PI / 2, tip = lerp(r0, R, o ? 0.72 + 0.28 * v : 0.6);
          if (fire) { const ca = Math.cos(t), sa = Math.sin(t), f = (r, s) => [ca * r - sa * s, sa * r + ca * s], L = tip - r0; c.beginPath(); c.moveTo(...f(r0, -w * 0.9)); c.bezierCurveTo(...f(r0 + L * 0.5, -w * 1.3), ...f(r0 + L * 0.6, w * 0.1), ...f(tip, w * 0.55)); c.bezierCurveTo(...f(r0 + L * 0.75, w * 1.1), ...f(r0 + L * 0.3, w * 1.2), ...f(r0, w * 0.9)); c.closePath(); } else petalPath(c, r0, tip, w * 0.86, t);
          c.fillStyle = rgb(G ? INK : o ? mix(hue, INK, 0.35 * (1 - v)) : mix(INK, B.rgb, 0.16)); c.fill(); c.strokeStyle = line(o ? 0.85 : 0.35); c.lineWidth = 0.7 * u; c.stroke();
        }
        for (const [r, w0] of [[r0, 1.1], [r0 - 3 * u, 0.6]]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.lineWidth = w0 * u; c.strokeStyle = line(0.85); c.stroke(); }
        return p;
      }
      const h = S * HALF[B.flat], band = h - (B.flat ? S * HALF[B.flat - 1] : h * 0.42), p = sheet(h * Math.SQRT2 * 1.12, dpr), { c } = p, g = h * 0.17, up = band * 0.42, sq = (q) => c.strokeRect(-q, -q, q * 2, q * 2);
      c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 14 * u * dpr; c.fillStyle = rgb(INK); c.fillRect(-h, -h, h * 2, h * 2); c.shadowBlur = 0;
      for (let d = 0; d < 4; d++) { // 一面墙是一条轴：左半负、右半正，你偏向的那半设色，越鲜明越长；中间是门
        const v = G ? 0 : Math.abs(B.D[d]); c.save(); c.rotate(d * Math.PI / 2);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(-h, -h); c.lineTo(h, -h); c.closePath(); c.fillStyle = rgb(G ? INK : mix(INK, B.rgb, d % 2 ? 0.1 : 0.2)); c.fill();
        for (const s of [-1, 1]) { const o = own(B, d, s), x0 = g * 1.25, x1 = h - 2.5 * u, y = -h + 2.5 * u, t = band * 0.3; c.fillStyle = rgb(G ? INK : mix(INK, B.rgb, 0.3)); c.fillRect(s > 0 ? x0 : -x1, y, x1 - x0, t); if (o) { const L = (x1 - x0) * (0.35 + 0.65 * v); [[1, hue], [0.62, mix(hue, BONE, 0.45)]].forEach(([k, tone]) => { c.fillStyle = rgb(tone); c.fillRect(s > 0 ? x0 : -x0 - L, y + t * (1 - k) / 2, L, t * k); }); } }
        c.strokeStyle = line(0.5); c.lineWidth = 0.6 * u; c.beginPath(); c.moveTo(-h + band * 0.5, -h + band * 0.5); c.lineTo(h - band * 0.5, -h + band * 0.5); c.stroke();
        for (let k = -5; k <= 5; k++) { c.fillStyle = line(0.6); c.beginPath(); c.arc(k * (h - band * 0.66) / 5.5, -h + band * 0.66, 1 * u, 0, 7); c.fill(); } // 墙根的联珠
        c.restore();
      }
      c.strokeStyle = line(0.95); c.lineWidth = 1.2 * u; sq(h); c.lineWidth = 0.6 * u; sq(h - 2.5 * u);
      for (let d = 0; d < 4; d++) { // 门楼：丁字形，三叠檐
        const v = G ? 0 : Math.abs(B.D[d]); c.save(); c.rotate(d * Math.PI / 2); c.beginPath(); [[-g, -h + band * 0.5], [-g, -h - up * 0.1], [-g * 1.55, -h - up * 0.1], [-g * 1.55, -h - up * 0.45], [-g * 1.05, -h - up * 0.45], [-g * 1.05, -h - up * 0.75], [-g * 0.5, -h - up * 0.75], [0, -h - up * 1.1]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        [[g * 0.5, -h - up * 0.75], [g * 1.05, -h - up * 0.75], [g * 1.05, -h - up * 0.45], [g * 1.55, -h - up * 0.45], [g * 1.55, -h - up * 0.1], [g, -h - up * 0.1], [g, -h + band * 0.5]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
        c.fillStyle = rgb(G ? INK : mix(INK, hue, 0.3 + 0.5 * v)); c.fill(); c.strokeStyle = line(0.95); c.lineWidth = 0.8 * u; c.stroke();
        c.fillStyle = rgb(INK); c.fillRect(-g * 0.5, -h + up * 0.15, g, band * 0.5 - up * 0.15); c.strokeRect(-g * 0.5, -h + up * 0.15, g, band * 0.5 - up * 0.15); c.restore();
      }
      if (!B.flat) for (let j = 0; j < 8; j++) { petalPath(c, h * 0.2, h * 0.56, h * 0.15, j * Math.PI / 4 - Math.PI / 2); c.fillStyle = rgb(G ? INK : mix(INK, B.rgb, j % 2 ? 0.4 : 0.75)); c.fill(); c.strokeStyle = line(0.8); c.lineWidth = 0.7 * u; c.stroke(); } // 中台八叶
      return p;
    },
  };
  /* 弦在某一刻的形状：t 走一圈 0..2π 是一个周期 */
  function trace(c, B, r0, R, t) {
    if (!B.tones) B.tones = tones(B); const T = B.tones, mid = (r0 + R) / 2, amp = (R - r0) / 2 * (B.flat ? 1.3 : 0.95), n = Math.max(240, Math.ceil(R * 3)), w = T.map(([, a, k]) => a * Math.cos(k * t));
    c.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n * TAU; let y = 0; for (let d = 0; d < T.length; d++) y += w[d] * Math.cos(T[d][0] * q); const r = mid + amp * y, x = q - Math.PI / 2; i ? c.lineTo(r * Math.cos(x), r * Math.sin(x)) : c.moveTo(r * Math.cos(x), r * Math.sin(x)); } c.closePath();
  }

  /* ---------- 沙与星云 ---------- */
  function grains(H) {
    if (H.grains) return H.grains; const N = innerWidth < 760 ? 9000 : 17000, area = H.bodies.map((B) => Math.max(0.05, shell(B.flat, H.n) ** 2 - inner(H, B) ** 2)), sum = area.reduce((a, b) => a + b, 0);
    const gauss = (R) => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(TAU * R());
    return (H.grains = H.bodies.map((B, bi) => {
      const R = rng(7001 + bi * 977), n = Math.round(N * area[bi] / sum * (B.ghost ? 0.35 : 1)), T = tones(B), r0 = inner(H, B), r1 = shell(B.flat, H.n), g = { B, n, v: [], r: new Float32Array(n), t: new Float32Array(n), z: new Float32Array(n), s: new Float32Array(n), hue: new Uint8Array(n) };
      const field = (q, t) => T.reduce((s, [m, a, w]) => s + a * Math.cos(m * t) * Math.cos(w * Math.PI * q), 0), near = B.cube && B.lit.length ? B.lit[0] : -1;
      for (let i = 0; i < n; i++) {
        let q = 0, t = 0; for (let k = 0; k < 90; k++) { q = R(); t = R() * TAU; const f = field(q, t) / (B.k > 5 ? 0.06 : 0.05); if (R() < Math.exp(-f * f)) break; } // 沙只停在不振动的地方
        g.r[i] = r0 + (r1 - r0) * (0.03 + 0.94 * q); g.t[i] = t; g.z[i] = R(); g.s[i] = 0.5 + 0.8 * Math.pow(R(), 3); g.hue[i] = B.ghost ? 0 : R() < 0.66 ? 1 : R() < 0.5 ? 2 : 0;
        let v; if (B.ghost || (B.cube && R() < 0.5)) { const e = B.E[Math.floor(R() * B.E.length)], u = R(); v = B.V[e[0]].map((x, d) => lerp(x, B.V[e[1]][d], u) + gauss(R) * 0.045); // 一半沿着棱，撑出形体
          if (near >= 0 && R() < 0.55) { const j = near ^ (1 << Math.floor(R() * B.k)), w = R() ** 1.6; v = B.V[near].map((x, d) => lerp(x, B.V[j][d], w) + gauss(R) * 0.03); } } else if (B.cube) { const sp = R() < 0.4 ? 0.14 : 0.36; v = B.you.map((x, d) => x + gauss(R) * sp * B.L[d]); } // 一半聚在你的分数周围
        else { v = new Array(B.k).fill(0); let tot = 0; const pick = []; for (let k = 0; k < 4; k++) { const j = B.lit.length ? B.lit[Math.floor(R() * B.lit.length)] : 0, w = -Math.log(R() + 1e-9); pick.push([j, w]); tot += w; } pick.forEach(([j, w]) => B.V[j].forEach((x, d) => { v[d] += x * w / tot; })); v = v.map((x) => x + gauss(R) * 0.05); }
        g.v.push(v);
      }
      return g;
    }));
  }
  function sand(c, H, cx, cy, S, o) {
    const e = o.e == null ? 1 : o.e, G = grains(H), alpha = o.alpha == null ? 1 : o.alpha, [gx, gy] = o.shift || [0, 0], step = S < 40 ? 13 : 1, k = o.lw || Math.max(0.8, S / 250);
    for (const g of G) {
      const { B } = g, dim = (o.dim ? o.dim(B) : 1) * alpha * (B.ghost ? 0.4 : 1), tw = B.tw || 0, z = 1 - B.flat / (H.n - 1), fx = cx + gx * z * S * 0.04, fy = cy + gy * z * S * 0.04, tones3 = [ink(BONE, 1), rgb(mix(B.rgb, BONE, 0.15)), ink(GOLD, 1)];
      // 高维旋转是线性的：先求各坐标轴转到哪里，粒子只做一次加权和
      let M = null; if (e < 0.999) { M = Array.from({ length: B.k }, (_, d) => H3.rot(H, B, d)); }
      const size = o.size ? o.size(B) : 0, A = H.yaw + H.gy, P = H.pitch + H.gp, cA = Math.cos(A), sA = Math.sin(A), cP = Math.cos(P), sP = Math.sin(P);
      for (let h = 0; h < 3; h++) { c.fillStyle = tones3[h]; for (let i = 0; i < g.n; i += step) {
        if (g.hue[i] !== h) continue; const p = smooth(e * 1.5 - g.z[i] * 0.5), t = g.t[i] + tw, r = g.r[i] * S; let x = fx + r * Math.cos(t), y = fy + r * Math.sin(t), a = 0.55 + 0.45 * g.z[i];
        if (p < 0.999) {
          const v = g.v[i]; let q0 = 0, q1 = 0, q2 = 0, q3 = 0; for (let d = 0; d < B.k; d++) { const m = M[d], w = v[d]; if (!w) continue; q0 += m[0] * w; q1 += m[1] * w; q2 += m[2] * w; q3 += m[3] * w; }
          const f4 = 2.5 / Math.max(0.6, 2.5 - q3 * 0.95); let X = q0 * f4, Y = q1 * f4, Z = q2 * f4; const X2 = X * cA + Z * sA, Z2 = -X * sA + Z * cA; X = X2; const Y2 = Y * cP - Z2 * sP; Z = Y * sP + Z2 * cP; Y = Y2; const f3 = 6 / Math.max(2, 6 + Z), dep = Math.max(0.12, Math.min(1.1, f4 * (1 - Z * 0.34)));
          x = lerp(o.ox + X * size * f3, x, p); y = lerp(o.oy + Y * size * f3, y, p); a = lerp((0.2 + 0.6 * g.z[i]) * dep, a, p);
        }
        c.globalAlpha = Math.min(1, a * dim); const s = g.s[i] * k * 1.35; c.fillRect(x - s / 2, y - s / 2, s, s);
      } }
    }
    c.globalAlpha = 1;
  }
  const H3 = { rot: (H, B, d) => { const v = new Array(B.k).fill(0); v[d] = 1; return window.Hyper.rotv(H, B, v).map((x) => x / B.rad); } };

  /* 画压平后的图案。o：form 哪一种；open 展开进度；shift 随指针错动，里层走得多；dim 各层明暗；t 时间（弦会动）；e 沙从星云落下的进度 */
  function bloom(c, H, cx, cy, S, o) {
    const form = o.form || 'petal', open = o.open == null ? 1 : o.open, al = o.alpha == null ? 1 : o.alpha, [gx, gy] = o.shift || [0, 0], dpr = o.dpr || 1;
    if (form === 'sand') sand(c, H, cx, cy, S, o);
    if (open <= 0.01 || al <= 0.01) return;
    if (form !== 'sand') H.bodies.slice().sort((x, y) => y.flat - x.flat).forEach((B) => {
      const p = smooth(open * 1.6 - 0.6 * B.flat / (H.n - 1)); if (p <= 0.005) return; B.art = B.art || {};
      const key = form + Math.round(S * dpr), f = form === 'petal' ? flower(H, B, S, dpr) : B.art[key] || (B.art[key] = paint[form](H, B, S, dpr));
      const z = 1 - B.flat / (H.n - 1), still = form === 'shadow', clear = still || form === 'string', s = still ? 1 : lerp(0.72, 1, p), dm = o.dim ? o.dim(B) : 1, mute = clear ? 0 : 1 - dm, depth = form === 'palace' ? 0.028 : 0.05;
      c.save(); c.globalAlpha = p * al * (clear ? dm : 1); c.translate(cx + gx * z * S * depth, cy + gy * z * S * depth); c.rotate((B.tw || 0) + (still ? 0 : (1 - p) * (B.flat % 2 ? -0.5 : 0.5))); c.scale(s, s); c.drawImage(f.cv, -f.half, -f.half, f.half * 2, f.half * 2);
      if (form === 'string' && !B.ghost && o.t != null) { c.globalAlpha = p * al * dm; c.strokeStyle = ink(mix(B.rgb, [255, 250, 238], 0.6), 1); c.lineWidth = Math.max(0.9, S / 260); trace(c, B, S * inner(H, B), S * shell(B.flat, H.n), o.t * 0.012 + B.flat * 0.7); c.stroke(); } // 正在振动的那一刻
      if (mute > 0.01) { c.globalAlpha = p * mute * al; c.fillStyle = rgb(INK); c.beginPath(); if (form === 'palace' && B.k <= 4) { const h = S * HALF[B.flat] * 1.01; c.rect(-h, -h, h * 2, h * 2); } else c.arc(0, 0, S * outer(H, B, form), 0, 7); c.fill(); }
      c.restore();
    });
    // 中心：七颗种子，一册一颗，没测的空着
    const r = S * shell(0, H.n) * 0.3 * (form === 'palace' ? 0.62 : 1), p = smooth(open * 2 - 0.4) * al, x = cx + gx * S * 0.05, y = cy + gy * S * 0.05; c.globalAlpha = p; c.lineWidth = Math.max(0.7, S / 420);
    if (form !== 'petal') { c.fillStyle = rgb(INK); c.beginPath(); c.arc(x, y, r * 0.98, 0, 7); c.fill(); c.strokeStyle = ink(GOLD, 0.8); c.stroke(); }
    H.bodies.forEach((B, i) => { const t = -Math.PI / 2 + i * TAU / H.n; c.beginPath(); c.arc(x + r * 0.58 * Math.cos(t), y + r * 0.58 * Math.sin(t), r * 0.15, 0, 7); if (B.ghost) { c.strokeStyle = ink(BONE, 0.5); c.stroke(); } else { c.fillStyle = rgb(B.rgb); c.fill(); } });
    c.fillStyle = ink(GOLD, 1); c.beginPath(); c.arc(x, y, r * 0.17, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  /* (x, y) 落在哪一层，以图案半径为 1 */
  function layerAt(H, form, x, y) {
    const r = Math.hypot(x, y); if (r < 0.06 || r > 1.02) return -1; const L = H.bodies.slice().sort((a, b) => a.flat - b.flat);
    const B = form === 'palace' ? L.find((b) => (b.k <= 4 ? Math.max(Math.abs(x), Math.abs(y)) <= HALF[b.flat] : b.k === 5 ? r > RING0 && r <= RING1 : r > RING1)) : L.find((b) => r <= shell(b.flat, H.n) * 0.97 || b.flat === H.n - 1); return B ? B.i : -1;
  }
  function full(c, H, cx, cy, size, o) { o = o || {}; window.Hyper.ring(c, H, cx, cy, size, 1, o); bloom(c, H, cx, cy, size / window.Hyper.RING, { form: o.form, open: 1 }); }
  window.Mandala = { forms: ['petal', 'palace', 'shadow', 'string', 'seed', 'sand'], bloom, layerAt, full };
})();
