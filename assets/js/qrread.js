/* 从图片里认二维码：只为读回本站自己生成的图（档案图、分享图），所以只支持 L / M 两级纠错、字节模式。
   步骤：二值化 → 找三个回字形定位角 → 按仿射关系逐格取样 → 去掩码、拆交织、里德-所罗门纠错 → 读出文本。认不出返回 null。 */
(function () {
  'use strict';
  const EC = { L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28].concat(Array(14).fill(30)), M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26].concat(Array(19).fill(28)) };
  const NB = { L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25], M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49] };
  const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0), inv = (a) => EXP[255 - LOG[a]];

  /* 纠正一个数据块，错太多时返回 null */
  function correct(m, ec) {
    const n = m.length, syn = Array.from({ length: ec }, (_, i) => m.reduce((s, v) => mul(s, EXP[i]) ^ v, 0)); if (syn.every((x) => !x)) return m;
    let C = [1], B = [1], L = 0, k = 1, b = 1; // Berlekamp–Massey
    for (let i = 0; i < ec; i++) { let d = syn[i]; for (let j = 1; j <= L; j++) d ^= mul(C[j] || 0, syn[i - j]); if (!d) { k++; continue; } const T = C.slice(), f = mul(d, inv(b)); for (let j = 0; j < B.length; j++) C[j + k] = (C[j + k] || 0) ^ mul(f, B[j]); for (let j = 0; j < C.length; j++) C[j] = C[j] || 0; if (2 * L <= i) { L = i + 1 - L; B = T; b = d; k = 1; } else k++; }
    const at = (p, x) => p.reduceRight((s, v) => mul(s, x) ^ v, 0), om = Array.from({ length: ec }, (_, i) => { let s = 0; for (let j = 0; j <= i; j++) s ^= mul(C[j] || 0, syn[i - j]); return s; }), dC = C.map((v, i) => (i % 2 ? v : 0)).slice(1), out = m.slice(); let found = 0;
    for (let i = 0; i < n; i++) { const xi = EXP[(255 - i) % 255]; if (at(C, xi)) continue; found++; const d = at(dC, xi); if (!d) return null; out[n - 1 - i] ^= mul(mul(at(om, xi), inv(d)), EXP[i]); }
    return found === L ? out : null;
  }
  const MASK = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => (r * c) % 2 + (r * c) % 3, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2];
  function format(v) { let d = v << 10; for (let i = 14; i >= 10; i--) if ((d >> i) & 1) d ^= 0x537 << (i - 10); return ((v << 10) | d) ^ 0x5412; }
  const aligns = (ver) => { if (ver < 2) return []; const n = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (let p = ver * 4 + 10; r.length < n; p -= step) r.splice(1, 0, p); return r; };
  function parse(g) { // g[行][列]，真为深色
    const n = g.length, ver = (n - 17) / 4, bits = []; for (let i = 0; i < 6; i++) bits.push(g[i][8]); bits.push(g[7][8], g[8][8], g[8][7]); for (let i = 9; i < 15; i++) bits.push(g[8][14 - i]);
    const raw = bits.reduce((s, b, i) => s | (b ? 1 << i : 0), 0); let best = -1, m = 4; for (let v = 0; v < 32; v++) { let x = format(v) ^ raw, d = 0; while (x) { d += x & 1; x >>= 1; } if (d < m) { m = d; best = v; } }
    const lv = { 1: 'L', 0: 'M' }[best >> 3]; if (best < 0 || !lv) return null; const mask = MASK[best & 7], al = aligns(ver);
    const fixed = (r, c) => (r < 9 && (c < 9 || c >= n - 8)) || (r >= n - 8 && c < 9) || r === 6 || c === 6 || (ver >= 7 && ((r < 6 && c >= n - 11) || (c < 6 && r >= n - 11))) || al.some((a) => al.some((b) => !((a === 6 && b === 6) || (a === 6 && b === n - 7) || (a === n - 7 && b === 6)) && Math.abs(r - a) < 3 && Math.abs(c - b) < 3));
    const cw = []; let cur = 0, k = 0, up = true; for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const x of [c, c - 1]) { if (fixed(r, x)) continue; cur = (cur << 1) | ((g[r][x] ? 1 : 0) ^ (mask(r, x) === 0 ? 1 : 0)); if (++k === 8) { cw.push(cur); cur = k = 0; } } } up = !up; }
    const ec = EC[lv][ver - 1], nb = NB[lv][ver - 1], tot = cw.length, short = nb - tot % nb, len = Math.floor(tot / nb), B = Array.from({ length: nb }, () => []); let p = 0;
    for (let i = 0; i <= len - ec; i++) for (let j = 0; j < nb; j++) if (i < len - ec || j >= short) B[j].push(cw[p++]); for (let i = 0; i < ec; i++) for (let j = 0; j < nb; j++) B[j].push(cw[p++]);
    const data = []; for (const b of B) { const x = correct(b, ec); if (!x) return null; data.push(...x.slice(0, x.length - ec)); }
    let q = 0; const take = (w) => { let v = 0; while (w--) { v = (v << 1) | ((data[q >> 3] >> (7 - (q & 7))) & 1); q++; } return v; }; if (take(4) !== 4) return null; const L = take(ver < 10 ? 8 : 16); if (L > data.length) return null; return new TextDecoder().decode(Uint8Array.from({ length: L }, () => take(8)));
  }
  function finders(dark, w, h) { // 横扫找 1:1:3:1:1，再竖着、横着各核对一次
    const out = [], ok = (r) => { const t = r[0] + r[1] + r[2] + r[3] + r[4], u = t / 7; return t >= 7 && Math.abs(r[0] - u) < u * 0.6 && Math.abs(r[1] - u) < u * 0.6 && Math.abs(r[2] - 3 * u) < u * 1.5 && Math.abs(r[3] - u) < u * 0.6 && Math.abs(r[4] - u) < u * 0.6; };
    const cross = (x, y, dx, dy) => { const at = (i) => { const X = x + dx * i, Y = y + dy * i; return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : dark[Y * w + X]; }, r = [0, 0, 0, 0, 0]; let i = 0, j = 1; while (at(i) === 1) { r[2]++; i--; } while (at(i) === 0) { r[1]++; i--; } while (at(i) === 1) { r[0]++; i--; } while (at(j) === 1) { r[2]++; j++; } const end = j; while (at(j) === 0) { r[3]++; j++; } while (at(j) === 1) { r[4]++; j++; } return ok(r) ? [end - r[2] / 2 - 0.5, (r[0] + r[1] + r[2] + r[3] + r[4]) / 7] : null; };
    for (let y = 0; y < h; y++) { const run = [0, 0, 0, 0, 0]; let c = 0; for (let x = 0; x <= w; x++) { const v = x < w ? dark[y * w + x] : -1; if (v === c) { run[4]++; continue; } if (c === 1 && ok(run)) { const mx = Math.floor(x - run[4] - run[3] - run[2] / 2), V = cross(mx, y, 0, 1); if (V) { const yy = y + V[0], Hh = cross(mx, Math.round(yy), 1, 0); if (Hh) { const xx = mx + Hh[0], u = (V[1] + Hh[1]) / 2, e = out.find((o) => Math.hypot(o.x - xx, o.y - yy) < u * 2); if (e) { e.x = (e.x * e.n + xx) / (e.n + 1); e.y = (e.y * e.n + yy) / (e.n + 1); e.u = (e.u * e.n + u) / (e.n + 1); e.n++; } else out.push({ x: xx, y: yy, u, n: 1 }); } } } run.shift(); run.push(1); c = v; } }
    return out.sort((a, b) => b.n - a.n).slice(0, 12);
  }
  function decode(im) {
    const { width: w, height: h, data: d } = im, lum = new Uint8Array(w * h); for (let i = 0; i < lum.length; i++) lum[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 151 + d[i * 4 + 2] * 28) >> 8;
    for (const th of [120, 90, 150, 180, 60]) {
      const dark = lum.map((v) => (v < th ? 1 : 0)), F = finders(dark, w, h), tri = [];
      for (const A of F) for (const B of F) for (const C of F) { if (A === B || B === C || A === C) continue; const bx = B.x - A.x, by = B.y - A.y, cx = C.x - A.x, cy = C.y - A.y, b = Math.hypot(bx, by), c = Math.hypot(cx, cy); if (bx * cy - by * cx <= 0 || Math.abs(b - c) > 0.12 * b || Math.abs(bx * cx + by * cy) > 0.15 * b * c || Math.max(A.u, B.u, C.u) > 1.4 * Math.min(A.u, B.u, C.u)) continue; tri.push([Math.abs(b - c) / b + Math.abs(bx * cx + by * cy) / (b * c), A, B, C, (b + c) / 2 / ((A.u + B.u + C.u) / 3)]); }
      for (const [, A, B, C, span] of tri.sort((a, b) => a[0] - b[0]).slice(0, 6)) { const v0 = Math.round((span + 7 - 17) / 4); for (const ver of [v0, v0 + 1, v0 - 1, v0 + 2, v0 - 2]) { if (ver < 1 || ver > 40) continue; const n = ver * 4 + 17, k = n - 7, g = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => { const s = (c - 3) / k, t = (r - 3) / k, x = Math.round(A.x + (B.x - A.x) * s + (C.x - A.x) * t), y = Math.round(A.y + (B.y - A.y) * s + (C.y - A.y) * t); return x >= 0 && y >= 0 && x < w && y < h && dark[y * w + x] === 1; })); try { const s = parse(g); if (s) return s; } catch (e) { /* 换下一种猜测 */ } } }
    }
    return null;
  }
  /* 读一个图片文件：先按原尺寸（至多 2200 像素）认，不行再缩小试 */
  async function fromFile(file) {
    const url = URL.createObjectURL(file); try {
      const img = new Image(); img.src = url; await img.decode();
      for (const side of [2200, 1400, 900]) { const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k); const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, cv.width, cv.height); const s = decode(c.getImageData(0, 0, cv.width, cv.height)); if (s) return s; if (k === 1 && side > 900 && Math.max(cv.width, cv.height) <= 900) break; }
      return null;
    } finally { URL.revokeObjectURL(url); }
  }
  window.QRRead = { decode, fromFile };
})();
