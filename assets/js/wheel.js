/* 式盘：同一份档案的另一种摆法。七册各是一圈盘，盘上排着这一册的全部结果，盖了印的那一格是你。
   平时七圈各自倾斜、各自转动；按住时由内向外逐圈放平、转正，七枚印对成一条线，叫「定盘」。
   四轴的册按格雷码排：相邻两格只差一条轴，所以邻格就是「只改一条轴」会变成的类型。
   形式参考了 zaoxu001/celestial-wheel（MIT，「周天」）的多重字环，这里用二维画布重写，没有引用它的代码。
   rings：[{ id, title, color, cells: [名称…], at: 你的格号或 -1 }]，按书架顺序。 */
(function () {
  'use strict';
  const BONE = '#d8ceb8', INK = '#12110f', TAU = Math.PI * 2, FS = 44; // FS：字格贴图的字号
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`, GOLD = [206, 168, 104], BONE3 = [216, 206, 184];

  /* 四条轴的 16 种正负组合，按格雷码绕一圈 */
  const gray = (k) => Array.from({ length: 1 << k }, (_, i) => { const g = i ^ (i >> 1); return Array.from({ length: k }, (_, d) => ((g >> d) & 1 ? 1 : -1)); });

  function build(rings) {
    const n = rings.length, order = rings.map((_, i) => i).sort((a, b) => rings[a].cells.length - rings[b].cells.length || a - b);
    const list = rings.map((r, i) => {
      const f = order.indexOf(i), h = parseInt(r.color.slice(1), 16), w = 0.088;
      return { ...r, i, f, n: r.cells.length, r: lerp(0.3, 0.955, n > 1 ? f / (n - 1) : 1), w, rgb: [h >> 16, (h >> 8) & 255, h & 255],
        ang: f * 1.9, speed: (f % 2 ? -1 : 1) * lerp(0.0026, 0.0011, f / n), ax: f * TAU * 3 / 7 + 0.5, tilt: [0.75, 0.4, 0.85, 0.55, 0.7, 0.3, 0.6][f % 7], on: 0, pin: 0 };
    });
    return { rings: list, order, n, t: 0, tex: null };
  }
  /* 把每格的名称画成贴图；字体到齐后会再画一次 */
  function texture(S, font) {
    const m = document.createElement('canvas').getContext('2d'); m.font = `400 ${FS}px ${font}`;
    for (const r of S.rings) {
      r.lab = r.cells.map((s) => { // 英文长名折成两行
        const w = s.split(/\s+/); if (s.length < 11 || w.length < 2) return [s];
        let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const x = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (x < d) { d = x; best = i; } }
        return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
      });
      r.tw = r.lab.map((ls) => Math.ceil(Math.max(...ls.map((x) => m.measureText(x).width))) + 8);
      r.cw = Math.max(...r.tw); r.ch = Math.max(...r.lab.map((l) => l.length)) * FS * 1.12 + 10;
      const cols = Math.ceil(Math.sqrt(r.n * r.ch / r.cw)) || 1, cv = document.createElement('canvas'); r.cols = cols;
      cv.width = cols * r.cw; cv.height = Math.ceil(r.n / cols) * r.ch;
      const c = cv.getContext('2d'); c.font = m.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = BONE;
      r.lab.forEach((ls, i) => ls.forEach((x, j) => c.fillText(x, (i % cols + 0.5) * r.cw, (Math.floor(i / cols) + 0.5) * r.ch + (j - (ls.length - 1) / 2) * FS * 1.12)));
      r.tex = cv; r.q = r.tw.slice().sort((a, b) => a - b)[Math.floor(r.n * 0.75)]; // 一圈里大多数名称用同一个字号，只有特别长的才缩小
    }
    S.font = font;
  }

  /* 一圈盘的两个基向量（盘面的 x、y 方向在空间里的指向）。lv：放平的程度 */
  function basis(S, r, H, lv, calm) {
    const t = S.t, a = r.ax + (calm ? 0 : Math.sin(t * 0.0021 + r.f) * 0.35), tl = (r.tilt + (calm ? 0 : Math.sin(t * 0.0033 + r.f * 1.7) * 0.16)) * (1 - lv);
    // 绕盘面内的轴 (cos a, sin a, 0) 倾斜 tl
    const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tl), st = Math.sin(tl), rot = (v) => { const d = v[0] * ca + v[1] * sa; return [v[0] * ct + ca * d * (1 - ct) + sa * v[2] * st, v[1] * ct + sa * d * (1 - ct) - ca * v[2] * st, v[2] * ct + (ca * v[1] - sa * v[0]) * st]; };
    // 再随整体视角转动
    const Y = (H.yaw + H.gy) * (1 - lv) + H.gy * 0.35 * lv, P = (H.pitch + H.gp - 0.4) * (1 - lv) + H.gp * 0.35 * lv, cY = Math.cos(Y), sY = Math.sin(Y), cP = Math.cos(P), sP = Math.sin(P);
    const world = (v) => { const x = v[0] * cY + v[2] * sY, z = -v[0] * sY + v[2] * cY; return [x, v[1] * cP - z * sP, v[1] * sP + z * cP]; };
    return [world(rot([1, 0, 0])), world(rot([0, 1, 0]))];
  }

  /* 画一帧。o：{ cx, cy, R, e 定盘进度, dpr, hover: {ring, cell}, calm, text 定盘字号 }；返回每格的屏幕位置，供指针命中 */
  function draw(c, S, H, o) {
    const { cx, cy, R, e, dpr } = o, D = lerp(2.15, 2.9, e), hits = [], seals = [], anyPin = Math.max(...S.rings.map((r) => r.pin)), anyOn = Math.max(...S.rings.map((r) => r.on));
    const proj = (p) => { const f = D / (D - p[2]); return [cx + p[0] * R * f, cy + p[1] * R * f, p[2]]; };
    const jobs = S.rings.map((r) => {
      const es = smooth(e * 1.75 - r.f * 0.125), lv = Math.max(es, r.pin * 0.9), step = TAU / r.n; // 定盘：由内向外逐圈落位
      const want = -Math.PI / 2 - Math.max(0, r.at) * step, ang = r.ang + wrap(want - r.ang) * Math.max(es, r.pin);
      const rr = lerp(r.r, 0.86, r.pin * (1 - e)), w = r.w * lerp(1, 1.5, r.pin * (1 - e)), [U, V] = basis(S, r, H, lv, o.calm);
      const at = (q, t) => { const x = q * Math.cos(t), y = q * Math.sin(t); return [U[0] * x + V[0] * y, U[1] * x + V[1] * y, U[2] * x + V[2] * y]; };
      const vis = lerp(1, 0.13, clamp(anyPin - r.pin, 0, 1) * (1 - e)) * lerp(1, 0.5, clamp(anyOn - r.on, 0, 1) * (1 - e) * (1 - anyPin));
      return { r, es, step, ang, rr, w, at, vis, hot: Math.max(r.on, r.pin) * (1 - e) };
    });
    // 先画远半边，再画近半边，环与环才有前后
    for (const near of [false, true]) for (const J of jobs) {
      const { r, es, step, ang, rr, w, at, vis, hot } = J, ghost = r.at < 0 ? 0.45 : 1, N = 72;
      const shade = (z) => lerp(lerp(0.16, 1, smooth((z + 0.8) / 1.5)), 0.92, es) * vis * ghost;
      const side = (z) => (z >= 0) === near;
      c.lineCap = 'butt';
      for (const [q, al] of [[rr - w / 2, 0.42], [rr + w / 2, 0.42]]) for (let k = 0; k < N; k++) {
        const a = at(q, k / N * TAU), b = at(q, (k + 1) / N * TAU), z = (a[2] + b[2]) / 2; if (!side(z)) continue;
        const p = proj(a), p2 = proj(b); c.strokeStyle = rgba(hot > 0.3 ? r.rgb : GOLD, al * shade(z) * lerp(1, 1.7, hot)); c.lineWidth = lerp(0.6, 1.2, smooth((z + 1) / 2)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p2[0], p2[1]); c.stroke();
      }
      c.strokeStyle = rgba(BONE3, 0.3 * vis * ghost); c.lineWidth = 0.6; c.beginPath(); // 格与格之间的短刻度
      for (let k = 0; k < r.n; k++) { const t = ang + (k + 0.5) * step, a = at(rr - w / 2, t), b = at(rr - w * 0.36, t), d = at(rr + w / 2, t), g = at(rr + w * 0.36, t); if (!side(a[2])) continue; for (const [x, y] of [[a, b], [d, g]]) { const p = proj(x), q = proj(y); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } }
      c.stroke();
      for (let k = 0; k < r.n; k++) {
        const t = ang + k * step, P = at(rr, t); if (!side(P[2])) continue;
        const me = k === r.at, hv = o.hover && o.hover.ring === r.i && o.hover.cell === k, p = proj(P);
        const fs = Math.min(w * (r.ch > FS * 1.6 ? 0.34 : 0.5), rr * step * 0.9 / (Math.max(r.q, r.tw[k]) / FS)), s = fs / FS; // 贴图一像素对应的盘面长度
        const px = proj(at(rr, t).map((v, i) => v + (at(1, t + Math.PI / 2)[i]) * s * 40)), py = proj(at(rr - s * 40, t)); // 字向右、字向下各走 40 像素落在哪里
        let a = (px[0] - p[0]) / 40, b = (px[1] - p[1]) / 40; const g = (py[0] - p[0]) / 40, d = (py[1] - p[1]) / 40;
        if (a * d - b * g < 0) { a = -a; b = -b; } // 转到背面时不让字反着
        if (P[2] > -0.5 || e > 0.5) hits.push([p[0], p[1], r.i, k]);
        if (me) {
          const hw = Math.max(r.tw[k] * s * 0.62, w * 0.5) / rr, q = []; // 印：一块矿物色的扇形
          for (let i = 0; i <= 4; i++) q.push(proj(at(rr + w * 0.42, t - hw + hw * i / 2))); for (let i = 4; i >= 0; i--) q.push(proj(at(rr - w * 0.42, t - hw + hw * i / 2)));
          c.globalAlpha = lerp(0.5, 1, smooth((P[2] + 0.9) / 1.5)) * lerp(1, vis, 0.75) * (1 - smooth(es * 4 - 3)); c.fillStyle = rgba(r.rgb, 1);
          c.beginPath(); q.forEach((x, i) => (i ? c.lineTo(x[0], x[1]) : c.moveTo(x[0], x[1]))); c.closePath(); c.fill();
          c.save(); c.transform(a, b, g, d, p[0], p[1]); c.font = `400 ${FS}px ${S.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; r.lab[k].forEach((x, j, l) => c.fillText(x, 0, (j - (l.length - 1) / 2) * FS * 1.12)); c.restore();
          seals[r.i] = [p[0], p[1], P[2]];
        } else {
          c.globalAlpha = Math.min(1, (hv ? 1 : lerp(0.78, 0.95, hot)) * shade(P[2]) * (hv ? 1.6 : 1));
          c.setTransform(a * dpr, b * dpr, g * dpr, d * dpr, p[0] * dpr, p[1] * dpr);
          c.drawImage(r.tex, (k % r.cols) * r.cw, Math.floor(k / r.cols) * r.ch, r.cw, r.ch, -r.cw / 2, -r.ch / 2, r.cw, r.ch);
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        c.globalAlpha = 1;
      }
    }
    // 金线把七枚印按书架顺序连起来；定盘后收成一条竖线
    const m = seals.filter(Boolean); S.seals = seals;
    if (m.length > 1 && anyPin < 0.95) { c.strokeStyle = rgba(GOLD, lerp(0.55, 0.9, e) * (1 - anyPin * (1 - e))); c.lineWidth = 1; c.lineJoin = 'round'; c.beginPath(); m.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); }
    // 定盘后在正上方开一道窗：各圈的印正着写出来
    for (const { r, es, rr, w } of jobs) {
      const a = smooth(es * 4 - 3); if (r.at < 0 || a < 0.01) continue;
      const y = cy - rr * R, h = w * R * 0.94, fs = Math.min(h * 0.56, 17); c.font = `400 ${fs}px ${S.font}`; const tw = c.measureText(r.cells[r.at]).width + fs * 1.5;
      c.globalAlpha = a; c.fillStyle = INK; c.fillRect(cx - tw / 2 - 5, y - h / 2 - 1, tw + 10, h + 2); c.fillStyle = rgba(r.rgb, 1); c.fillRect(cx - tw / 2, y - h / 2 + 1, tw, h - 2);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.cells[r.at], cx, y + fs * 0.04); c.globalAlpha = 1;
    }
    return hits;
  }
  /* 小窗：一圈刻度，印在你的格上 */
  function icon(c, r, x, y, rad, a) {
    c.globalAlpha = a * (r.at < 0 ? 0.5 : 1); c.strokeStyle = BONE; c.lineWidth = 0.7;
    for (const q of [1, 0.72]) { c.beginPath(); c.arc(x, y, rad * q, 0, 7); c.stroke(); }
    c.beginPath(); for (let k = 0; k < r.n; k++) { const t = r.ang + (k + 0.5) * TAU / r.n; c.moveTo(x + rad * 0.72 * Math.cos(t), y + rad * 0.72 * Math.sin(t)); c.lineTo(x + rad * Math.cos(t), y + rad * Math.sin(t)); } c.globalAlpha *= 0.6; c.stroke();
    if (r.at >= 0) { const t = r.ang + r.at * TAU / r.n, h = Math.max(0.5, 1.4 / r.n * Math.PI) * 0.5; c.globalAlpha = a; c.strokeStyle = rgba(r.rgb, 1); c.lineWidth = rad * 0.34; c.beginPath(); c.arc(x, y, rad * 0.86, t - h, t + h); c.stroke(); }
    c.globalAlpha = 1;
  }
  window.Wheel = { icon, build, texture, draw, gray };
})();
