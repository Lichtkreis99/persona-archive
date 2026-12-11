/* 式盘：同一份档案的另一种摆法。七册各是一圈字环，环上排着这一册的全部结果，盖了朱印的那一格是你。
   三种状态：
   散开——字立起来，七圈各朝一个方向大角度倾斜，像浑天仪那样合成一个球，不时换个姿态；
   定盘——由内向外逐圈放平、转正，七格对成一条线，落进一道金色的窥衡里；
   聚焦——点中的那一圈转到眼前，正对你的是选中的那一格，其余隐入暗处。
   四轴的册按格雷码排：相邻两格只差一条轴。字下的小图是四条轴的正负，画成爻的样子：整条为正，断开为负。
   「字环立起、往复于平面与立体、点字聚焦」的形式参考了 zaoxu001/celestial-wheel（MIT，「周天」）；这里用二维画布重写，没有引用它的代码。
   圈上默认写代号（INFJ、SOLO 这类），聚焦的一圈和窥衡里写全名；names 为真时整盘都写全名。
   rings：[{ id, title, cells: [名称…], codes: [代号…] 或 null, signs: [[±1…] 或 null…], at: 你的格号或 -1 }]，按书架顺序。 */
(function () {
  'use strict';
  const TAU = Math.PI * 2, FS = 60, D = 2.3, BONE = [232, 224, 206], GOLD = [206, 168, 104];
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x)), rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

  /* 四条轴的 16 种正负组合，按格雷码绕一圈 */
  const gray = (k) => Array.from({ length: 1 << k }, (_, i) => { const g = i ^ (i >> 1); return Array.from({ length: k }, (_, d) => ((g >> d) & 1 ? 1 : -1)); });

  /* 散开时每圈的倾角：法向按黄金角铺满半个球面，七圈就不会挤在同一个平面附近 */
  const TILT = [1.18, 0.5, 1.32, 0.86, 1.08, 0.28, 0.68];
  function build(rings) {
    const n = rings.length, order = rings.map((_, i) => i).sort((a, b) => rings[a].cells.length - rings[b].cells.length || a - b), R = rng(20261210);
    const list = rings.map((r, i) => {
      const f = order.indexOf(i);
      return { ...r, i, f, n: r.cells.length, r: lerp(0.36, 0.95, f / (n - 1)), R: lerp(0.56, 0.98, Math.pow(f / (n - 1), 0.9)), ang: f * 1.9, speed: (f % 2 ? -1 : 1) * lerp(0.0032, 0.0012, f / n),
        ax: f * 2.4, tl: TILT[f % 7], axT: 0, tlT: 0, next: 200 + R() * 500, on: 0, pin: 0, tw: 0, twV: 0 };
    });
    list.forEach((r) => { r.axT = r.ax; r.tlT = r.tl; });
    const dust = Array.from({ length: 520 }, () => { const q = 0.25 + R() * 1.9, t = R() * TAU; return [q * Math.cos(t), (R() - 0.5) * 1.5, q * Math.sin(t), R()]; });
    return { rings: list, order, n, t: 0, dust, R, focus: 0, spin: 0 };
  }
  /* 名称与爻象各画一张贴图；字体到齐后会再画一次 */
  function texture(S, font) {
    const m = document.createElement('canvas').getContext('2d'); m.font = `400 ${FS}px ${font}`;
    const sheet = (n, w, h, fn) => { const cols = Math.max(1, Math.min(n, Math.floor(2400 / w))), cv = document.createElement('canvas'); cv.width = cols * w; cv.height = Math.ceil(n / cols) * h; const c = cv.getContext('2d'); c.fillStyle = rgba(BONE, 1); c.font = m.font; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < n; i++) { c.save(); c.translate((i % cols + 0.5) * w, (Math.floor(i / cols) + 0.5) * h); fn(c, i); c.restore(); } return { cv, cols, w, h }; };
    const face = (r, cells) => { // 一套字：cells 为全名或代号
      const t = {};
      t.lab = cells.map((s) => { // 英文长名折成两行
        const w = s.split(/\s+/); if (s.length < 11 || w.length < 2) return [s];
        let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const x = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (x < d) { d = x; best = i; } }
        return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
      });
      t.w = t.lab.map((ls) => Math.ceil(Math.max(...ls.map((x) => m.measureText(x).width))) + 10);
      t.q = t.w.slice().sort((a, b) => a - b)[Math.floor(r.n * 0.75)]; // 一圈里大多数名称同一字号，特别长的才缩小
      t.rows = Math.max(...t.lab.map((l) => l.length));
      const paint = (c, i) => t.lab[i].forEach((x, j, l) => c.fillText(x, 0, (j - (l.length - 1) / 2) * FS * 1.12));
      t.tex = sheet(r.n, Math.max(...t.w), Math.ceil(t.rows * FS * 1.12 + 12), paint);
      if (r.at >= 0) { const cv = document.createElement('canvas'), pad = 36; cv.width = t.w[r.at] + pad * 2; cv.height = t.tex.h + pad * 2; const c = cv.getContext('2d'); c.font = m.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(cv.width / 2, cv.height / 2); c.fillStyle = '#ffe6b4'; c.shadowColor = 'rgba(255,176,84,.95)'; c.shadowBlur = 26; paint(c, r.at); c.shadowBlur = 9; paint(c, r.at); t.me = { cv, cols: 1, w: cv.width, h: cv.height }; } // 你的那一格：自己发光的一份
      return t;
    };
    for (const r of S.rings) {
      r.name = face(r, r.cells); r.code = r.codes ? face(r, r.codes) : r.name;
      r.sig = r.signs ? sheet(r.n, 64, 64, (c, i) => { const s = r.signs[i]; if (!s) return; const g = 56 / s.length, h = g * 0.46; s.forEach((v, d) => { const y = 28 - (d + 0.5) * g - h / 2; if (v > 0) c.fillRect(-28, y, 56, h); else if (v < 0) { c.fillRect(-28, y, 23, h); c.fillRect(5, y, 23, h); } else { c.globalAlpha = 0.4; c.fillRect(-3, y, 6, h); c.globalAlpha = 1; } }); }) : null;
    }
    S.font = font;
  }

  /* 推进一步：各圈自转，不时换一个倾角 */
  function step(S, dt, o) {
    S.t += dt * o.v;
    for (const r of S.rings) {
      r.ang += r.speed * dt * o.v * (1 - r.pin);
      if (o.v > 0.5 && (r.next -= dt) < 0) { r.next = 380 + S.R() * 720; r.axT = r.ax + (S.R() - 0.5) * 2.2; r.tlT = clamp(TILT[r.f % 7] + (S.R() - 0.5) * 0.7, 0.2, 1.4); }
      const k = 1 - Math.pow(0.985, dt); r.ax += (r.axT - r.ax) * k; r.tl += (r.tlT - r.tl) * k;
      if (!o.grab || o.grab.ring !== r.i) { r.twV = (r.twV - r.tw * 0.02 * dt) * Math.pow(0.86, dt); r.tw += r.twV * dt; if (Math.abs(r.tw) < 1e-4) r.tw = 0; } // 拨开的圈松手弹回
    }
  }
  const mul = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* 一圈的标架：U、V 张成环面，N 是字立起来的方向。lv 放平，pin 聚焦 */
  function frame3(r, H, lv, pin) {
    const free = (1 - lv) * (1 - pin), tl = r.tl * free, ca = Math.cos(r.ax), sa = Math.sin(r.ax), ct = Math.cos(tl), st = Math.sin(tl);
    const tilt = (v) => { const d = v[0] * ca + v[1] * sa; return [v[0] * ct + ca * d * (1 - ct) + sa * v[2] * st, v[1] * ct + sa * d * (1 - ct) - ca * v[2] * st, v[2] * ct + (ca * v[1] - sa * v[0]) * st]; };
    // 左右拖：绕盘自己的轴转，像转台；上下拖：改俯仰，限在字能看清的范围；指针靠近时再微微偏一点
    const A = lerp(lerp((1.08 - (H.pitch + 0.3)), 1.18, pin), 0, lv) - H.gp * 0.35, cA = Math.cos(A), sA = Math.sin(A), lay = (v) => [v[0], v[1] * cA - v[2] * sA, v[1] * sA + v[2] * cA];
    const T = wrap(H.yaw) * free, cT = Math.cos(T), sT = Math.sin(T), turn = (v) => [v[0] * cT - v[1] * sT, v[0] * sT + v[1] * cT, v[2]];
    const Y = H.gy * lerp(0.45, 0.2, pin), cY = Math.cos(Y), sY = Math.sin(Y), view = (v) => [v[0] * cY + v[2] * sY, v[1], -v[0] * sY + v[2] * cY];
    const U = view(lay(turn(tilt([1, 0, 0])))), V = view(lay(turn(tilt([0, 1, 0])))); return [U, V, mul(U, V)];
  }

  /* 画一帧到 c（透明底）。o：{ cx, cy, R, e 定盘进度, dpr, hover, dim } ；返回可点的格子 */
  function draw(c, S, H, o) {
    const { cx, e, dpr } = o, hits = [], seals = [], foc = Math.max(...S.rings.map((r) => r.pin)) * (1 - e), anyOn = Math.max(...S.rings.map((r) => r.on)) * (1 - foc);
    const R = o.R * lerp(lerp(1.06, o.zoom || 1.3, foc), 0.95, e), cy = o.cy - o.R * 0.12 * foc, Dz = lerp(D, 3.2, e);
    const proj = (p) => { const f = Dz / Math.max(0.5, Dz - p[2]); return [cx + p[0] * R * f, cy + p[1] * R * f, p[2]]; };
    // 远处的尘与几道大圆
    const cY = Math.cos(-H.yaw * 0.6 + S.t * 0.0004), sY = Math.sin(-H.yaw * 0.6 + S.t * 0.0004), P0 = (H.pitch + H.gp) * 0.6 + 0.5, cP = Math.cos(P0), sP = Math.sin(P0), world = (v) => { const x = v[0] * cY + v[2] * sY, z = -v[0] * sY + v[2] * cY; return [x, v[1] * cP - z * sP, v[1] * sP + z * cP]; };
    for (const d of S.dust) { const p = proj(world(d)), a = smooth((p[2] + 1.6) / 2.6) * (0.16 + 0.6 * d[3] * d[3]) * (1 - 0.55 * e); if (p[2] > 1.9) continue; const s = (0.5 + 1.1 * d[3] * d[3]) * lerp(0.7, 1.3, (p[2] + 1.5) / 3); c.fillStyle = rgba(BONE, a); c.fillRect(p[0], p[1], s, s); }
    if (e < 0.98) for (const [q, a, b] of [[1.22, 0.5, 0.2], [1.4, -0.9, 0.5], [1.62, 1.25, -0.4], [1.85, -0.3, 1.1]]) { c.strokeStyle = rgba(BONE, 0.11 * (1 - e) * (1 - 0.5 * foc)); c.lineWidth = 0.7; c.beginPath(); for (let k = 0; k <= 96; k++) { const t = k / 96 * TAU, x = q * Math.cos(t), z = q * Math.sin(t), y = x * Math.sin(b) + z * Math.sin(a), p = proj(world([x * Math.cos(b), y, z * Math.cos(a)])); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }

    // 一层极淡的经纬，把七圈兜成一个球
    if (e < 0.98) { const g = (pts) => { for (let k = 1; k < pts.length; k++) { const p = pts[k - 1], q = pts[k], z = (p[2] + q[2]) / 2; c.strokeStyle = rgba(GOLD, lerp(0.03, 0.15, smooth((z + 1) / 2)) * (1 - e) * (1 - 0.8 * foc)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }; c.lineWidth = 0.6;
      for (let m = 0; m < 6; m++) { const t = m * Math.PI / 6, pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60 * TAU; pts.push(proj(world([Math.cos(u) * Math.cos(t), Math.sin(u), Math.cos(u) * Math.sin(t)]))); } g(pts); }
      for (const y of [-0.5, 0, 0.5]) { const q = Math.sqrt(1 - y * y), pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60 * TAU; pts.push(proj(world([q * Math.cos(u), y, q * Math.sin(u)]))); } g(pts); } }

    const jobs = S.rings.map((r) => {
      const es = smooth(e * 1.75 - r.f * 0.125), pin = r.pin * (1 - es), st = TAU / r.n;
      const top = -Math.PI / 2 - Math.max(0, r.at) * st, front = Math.PI / 2 - (S.focus + S.spin) * st; // 定盘时你的格在正上方；聚焦时选中的格在正前方
      let ang = r.ang + wrap(top - r.ang) * es + r.tw; if (pin > 0.001) ang += wrap(front - ang) * smooth(pin);
      const [U, V, N] = frame3(r, H, es, pin), rr = lerp(lerp(r.R, r.r, es), 0.95, pin), w = lerp(0.1, lerp(0.1, 0.17, clamp(r.n / 30, 0.5, 1)), pin);
      const at = (q, t) => { const x = q * Math.cos(t), y = q * Math.sin(t); return [U[0] * x + V[0] * y, U[1] * x + V[1] * y, U[2] * x + V[2] * y]; };
      const vis = lerp(1, 0.07, clamp(foc - r.pin, 0, 1)) * lerp(1, 0.55, clamp(anyOn - r.on, 0, 1));
      return { r, es, st, ang, rr, w, at, N, vis, pin, hot: Math.max(r.on, r.pin), stand: (1 - es) * (1 - smooth((Math.abs(N[2]) - 0.42) / 0.36)) }; // 侧看时字立着，俯看时字躺平，总是朝着你
    });
    const line = (J, q, al, lw, near) => { const M = 80; for (let k = 0; k < M; k++) { const a = J.at(q, k / M * TAU), b = J.at(q, (k + 1) / M * TAU), z = (a[2] + b[2]) / 2; if ((z >= 0) !== near) continue; const p = proj(a), p2 = proj(b); c.strokeStyle = rgba(BONE, al * J.shade(z)); c.lineWidth = lw * lerp(0.7, 1.5, smooth((z + 1) / 2)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p2[0], p2[1]); c.stroke(); } };
    for (const near of [false, true]) for (const J of jobs) {
      const { r, es, st, ang, rr, w, at, N, vis, hot, stand, pin } = J, F = o.names || pin > 0.5 ? r.name : r.code, ghost = r.at < 0 ? 0.6 : 1;
      J.shade = (z) => lerp(lerp(0.1, 1, smooth((z + 0.75) / 1.5)), 0.9, es) * vis * ghost;
      line(J, rr - w * 0.56 * es, 0.34 + 0.2 * hot, 0.8, near);
      if (r.f === S.n - 1 || pin > 0.02) { // 最外一圈和聚焦的那圈带度数
        const a0 = r.f === S.n - 1 ? 1 - foc * (r.pin ? 0 : 1) : pin; c.lineWidth = 0.7;
        for (let k = 0; k < 180; k++) { const t = ang + k / 180 * TAU, p = at(rr + w * 0.6, t); if ((p[2] >= 0) !== near) continue; const q = proj(p), q2 = proj(at(rr + w * (k % 15 ? (k % 5 ? 0.7 : 0.78) : 0.95), t)); c.strokeStyle = rgba(BONE, 0.5 * J.shade(p[2]) * a0); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q2[0], q2[1]); c.stroke(); }
      }
      const fs = w * (F.rows > 1 ? 0.33 : r.sig ? 0.5 : 0.6), img = (t, k, s, p, a, b, g, d) => { c.setTransform(a * s * dpr, b * s * dpr, g * s * dpr, d * s * dpr, p[0] * dpr, p[1] * dpr); c.drawImage(t.cv, (k % t.cols) * t.w, Math.floor(k / t.cols) * t.h, t.w, t.h, -t.w / 2, -t.h / 2, t.w, t.h); c.setTransform(dpr, 0, 0, dpr, 0, 0); };
      for (let k = 0; k < r.n; k++) {
        const t = ang + k * st, base = at(rr, t); if ((base[2] >= 0) !== near) continue;
        const rad = at(1, t), tan = at(1, t + Math.PI / 2), out = lerp(-clamp(base[2] * 5, -1, 1), 1, es), up = [0, 1, 2].map((i) => lerp(rad[i] * out, N[i], Math.max(stand, 0.02))), ul = Math.hypot(...up) || 1; up.forEach((x, i) => { up[i] = x / ul; });
        const lift = (h) => base.map((v, i) => v + up[i] * h), put = (h) => { // 在离环线 h 处，字向右、字向下各走一小步落在哪里
          const O = lift(h), p = proj(O), px = proj(O.map((v, i) => v + tan[i] * 0.02)), py = proj(O.map((v, i) => v - up[i] * 0.02));
          let a = (px[0] - p[0]) / 0.02, b = (px[1] - p[1]) / 0.02; const g = (py[0] - p[0]) / 0.02, d = (py[1] - p[1]) / 0.02; if (a * d - b * g < 0) { a = -a; b = -b; } return [p, a, b, g, d]; };
        const s = Math.min(fs / FS, rr * st * 0.92 / Math.max(F.q, F.w[k])), hT = (r.sig ? 0.62 : 0.45) * w * lerp(1, 0.35, es), T = put(hT), p = T[0], me = k === r.at, hv = o.hover && o.hover.ring === r.i && o.hover.cell === k, cur = pin > 0.5 && k === ((Math.round(S.focus + S.spin) % r.n) + r.n) % r.n;
        if (p[2] > -0.25 || es > 0.5) hits.push([p[0], p[1], r.i, k, p[2]]);
        c.globalAlpha = Math.min(1, J.shade(p[2]) * (hv || cur ? 1.5 : 0.95));
        if (me) { seals[r.i] = p; c.globalAlpha = Math.max(c.globalAlpha, 0.55 * vis) * (1 - smooth(es * 4 - 3)); img(F.me, 0, s * lerp(1.22, 1, Math.max(es, pin)), ...T); } else img(F.tex, k, s, ...T);
        if (r.sig && r.signs[k]) { c.globalAlpha *= 0.8; img(r.sig, k, Math.min(w * 0.36, rr * st * 0.5) / 64, ...put(w * lerp(0.2, -0.28, es))); }
        if (hv || cur) { c.globalAlpha = 1; c.strokeStyle = rgba(GOLD, 0.95); c.lineWidth = 1.4; const h2 = F.w[k] * s * 0.5, A = proj(lift(-w * 0.06).map((v, i) => v - tan[i] * h2)), B = proj(lift(-w * 0.06).map((v, i) => v + tan[i] * h2)); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
        c.globalAlpha = 1;
      }
    }
    // 金线按书架顺序连起七枚印；定盘后收成一条
    const m = seals.filter(Boolean);
    if (m.length > 1 && foc < 0.95) { const v = (1 - foc) * (1 - smooth(e * 2 - 1)); c.lineJoin = 'round'; for (const [al, lw] of [[0.1, 5], [0.6, 1]]) { c.strokeStyle = rgba(GOLD, al * v); c.lineWidth = lw; c.beginPath(); m.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } }
    return hits;
  }
  /* 定盘后的窥衡：浑仪上用来对准的那根细尺。两道金线从盘心伸到外缘，中间透一层光，七册的全名各落在自己那一圈上。
     拨动某一圈时，那一行换成此刻转到尺下的类型，颜色退回骨白 */
  function rule(c, S, o) {
    const R = o.R * 0.95, es = (r) => smooth(o.e * 1.75 - r.f * 0.125), all = Math.min(...S.rings.map(es)), v = smooth(all * 2 - 0.9); if (o.e < 0.3) return;
    const h = R * 0.098, fs = Math.max(10, Math.min(h * 0.5, 17)), x = o.cx; c.font = `400 ${fs}px ${S.font}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const W = Math.min(R * (R < 260 ? 0.42 : 0.31), Math.max(R * 0.19, ...S.rings.filter((r) => r.at >= 0).map((r) => c.measureText(r.cells[r.at]).width + fs * 1.9))), top = o.cy - R * 1.03, bot = o.cy - R * 0.29;
    const bar = (w, stops) => { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); stops.forEach(([t, s]) => g.addColorStop(t, s)); c.fillStyle = g; c.fillRect(x - w / 2, top, w, bot - top); };
    if (v > 0.01) {
      c.globalAlpha = v; bar(W * 1.36, [[0, 'rgba(18,17,15,0)'], [0.13, 'rgba(18,17,15,.96)'], [0.87, 'rgba(18,17,15,.96)'], [1, 'rgba(18,17,15,0)']]); // 先把尺下的邻字压暗
      bar(W, [[0, rgba(GOLD, 0.02)], [0.5, rgba(GOLD, 0.17)], [1, rgba(GOLD, 0.02)]]);
      for (const s of [-1, 1]) { const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, rgba(GOLD, 0.95)); g.addColorStop(1, rgba(GOLD, 0.25)); c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.moveTo(x + s * W / 2, top); c.lineTo(x + s * W / 2, bot); c.stroke(); }
      c.fillStyle = rgba(GOLD, 1); c.beginPath(); c.moveTo(x, top + 1); c.lineTo(x - 4.5, top - 8); c.lineTo(x + 4.5, top - 8); c.closePath(); c.fill(); // 尺端的指针
    }
    for (const r of S.rings) {
      const a = smooth(es(r) * 4 - 3), k = (((Math.max(0, r.at) - Math.round(r.tw / (TAU / r.n))) % r.n) + r.n) % r.n, own = r.at >= 0 && k === r.at, y = o.cy - r.r * R; if (a < 0.01 || (r.at < 0 && Math.abs(r.tw) < 0.02)) continue;
      c.globalAlpha = a; const s = r.cells[k], w = c.measureText(s).width, f = w > W - 12 ? fs * (W - 12) / w : fs; c.font = `400 ${f}px ${S.font}`;
      if (own) { c.shadowColor = 'rgba(255,176,84,.75)'; c.shadowBlur = 12; } c.fillStyle = own ? '#ffe9c0' : rgba(BONE, 0.85); c.fillText(s, x, y + fs * 0.04); c.shadowBlur = 0; c.shadowColor = 'transparent'; c.font = `400 ${fs}px ${S.font}`;
    }
    c.globalAlpha = 1;
  }
  /* 小窗：一圈刻度，印在你的格上 */
  function icon(c, r, x, y, rad, a) {
    c.globalAlpha = a * (r.at < 0 ? 0.45 : 0.85); c.strokeStyle = rgba(BONE, 1); c.lineWidth = 0.7;
    for (const q of [1, 0.74]) { c.beginPath(); c.arc(x, y, rad * q, 0, 7); c.stroke(); }
    c.beginPath(); for (let k = 0; k < r.n; k++) { const t = r.ang + (k + 0.5) * TAU / r.n; c.moveTo(x + rad * 0.74 * Math.cos(t), y + rad * 0.74 * Math.sin(t)); c.lineTo(x + rad * Math.cos(t), y + rad * Math.sin(t)); } c.globalAlpha *= 0.6; c.stroke();
    if (r.at >= 0) { const t = r.ang + r.at * TAU / r.n, h = Math.max(0.28, Math.PI / r.n); c.globalAlpha = a; c.strokeStyle = '#ffd792'; c.lineWidth = rad * 0.26; c.beginPath(); c.arc(x, y, rad * 0.87, t - h, t + h); c.stroke(); }
    c.globalAlpha = 1;
  }
  /* 辉光：把这一层缩小两次再放大叠回去 */
  function bloom(c, layer, tmp, W, H, a) {
    const [t1, t2] = tmp, w1 = Math.ceil(W / 4), h1 = Math.ceil(H / 4), w2 = Math.ceil(W / 12), h2 = Math.ceil(H / 12);
    for (const [t, w, h] of [[t1, w1, h1], [t2, w2, h2]]) { if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } t.getContext('2d').clearRect(0, 0, w, h); }
    t1.getContext('2d').drawImage(layer, 0, 0, w1, h1); t2.getContext('2d').drawImage(t1, 0, 0, w2, h2);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.55; c.drawImage(t1, 0, 0, W, H); c.globalAlpha = a; c.drawImage(t2, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  window.Wheel = { build, texture, step, draw, rule, icon, bloom, gray };
})();
