/* ============================================================
   No.03 灵魂地图 —— 主题「星图」
   计分逐行移植自原版 computeScores（规则写在 data.js 顶部）。
   与原版的不同：
   - 契合度分数在原版区间内按两人答卷算出固定值（原版每次随机）
   - 不做分享卡、朋友圈文案、短视频脚本、PDF、上报统计、背景音乐与 three.js 星空
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('SOULMAP_DATA');
  const Q = D.questions;
  const N = Q.length;
  const AXES = ['S', 'M', 'W', 'A'];
  const AXIS_INFO = {
    S: { name: PA.L("自我 / 秩序", "Self / Order"), pos: PA.L("独立自主", "Autonomy"), neg: PA.L("结构秩序", "Order") },
    M: { name: PA.L("德性 / 理性", "Virtue / Reason"), pos: PA.L("德性直觉", "Virtue"), neg: PA.L("理性原则", "Reason") },
    W: { name: PA.L("超越 / 此世", "Beyond / Here"), pos: PA.L("超越信仰", "Transcendence"), neg: PA.L("此世当下", "Here and now") },
    A: { name: PA.L("关系 / 独立", "Ties / Independence"), pos: PA.L("关系织网", "Connection"), neg: PA.L("独立独行", "Independence") }
  };
  const TIER = { legendary: PA.L("传说级", "Legendary"), rare: PA.L("稀有", "Rare"), uncommon: PA.L("不常见", "Uncommon"), common: PA.L("常见", "Common") };
  const PROGRESS_KEY = 'pa.soulmap.progress';
  let freshMap = false; // 刚完成：结果页按顺序显影一次
  const SRC = PA.L("题库、原型文案与图形来自「灵魂地图」原版（wxydayie8888.github.io/soul-map），仅供自用。", "Questions, archetype descriptions, and graphics adapted from the original Soul Atlas (wxydayie8888.github.io/soul-map). For personal use only.");

  /* ---------- 计分（对应原版 computeAnswerVal / computeScores / getCode） ---------- */
  const valOf = (q, ans) => (q.type === 'scale' ? ans - 4 : ans - (q.choices.length - 1) / 2);
  function evaluate(answers, hes) {
    const raw = { S: 0, M: 0, W: 0, A: 0 }, max = { S: 0, M: 0, W: 0, A: 0 };
    let iRaw = 0, iMax = 0;
    Q.forEach((q, i) => {
      const v = valOf(q, answers[i]);
      Object.entries(q.weights).forEach(([ax, w]) => {
        if (ax === 'I') { iRaw += v * w; iMax += Math.abs(w) * 3; }
        else { raw[ax] += v * w; max[ax] += Math.abs(w) * 3; }
      });
    });
    const scores = {};
    AXES.forEach((ax) => { scores[ax] = Math.round((raw[ax] / (max[ax] || 1)) * 100); });
    const hesCount = hes.filter(Boolean).length;
    const iNorm = (iRaw / (iMax || 1)) * 50 + 50;
    const balance = 100 - Math.max(...AXES.map((ax) => Math.abs(scores[ax])));
    let iScore = Math.round(iNorm * 0.4 + balance * 0.3 + Math.min(hesCount * 8, 40) * 0.75);
    iScore = Math.max(0, Math.min(100, iScore));
    const intensities = {};
    AXES.forEach((ax) => {
      const abs = Math.abs(scores[ax]);
      const lv = abs < 15 ? 0 : abs < 35 ? 1 : abs < 60 ? 2 : 3;
      intensities[ax] = D.intensity[ax + (scores[ax] >= 0 ? '_plus' : '_minus')][lv];
    });
    const code = AXES.map((ax) => ax + (scores[ax] >= 0 ? '+' : '-')).join('');
    const shadows = AXES.map((ax) => ({ code: code.replace(new RegExp(ax + '[+-]'), (m) => ax + (m[1] === '+' ? '-' : '+')), strength: Math.abs(scores[ax]) }))
      .sort((a, b) => a.strength - b.strength).slice(0, 2).map((s) => s.code);
    return { scores, iScore, hesCount, intensities, code, shadows };
  }
  const arch = (code) => D.archetypes.find((a) => a.code === code || a.displayCode === code) || D.archetypes[0];
  const integrationText = (s) => D.integration.find(([min]) => s >= min)[1];
  // 十六原型插画：蓝晒星图风格，Codex image_gen 成套生成（提示词见 素材/灵魂地图插画/提示词模板.md）
  const artSrc = (a) => `assets/img/soulmap/${a.displayCode}.webp`;
  const icon = (a) => `<img class="sm-art" src="${PA.ctx.asset(artSrc(a))}" alt="" decoding="async">`;

  /* 记录格式：ans 为 36 位数字串（量表 1–7，选择 0–3），hes 为 36 位 0/1 串 */
  const decode = (rec) => ({ answers: rec.ans.split('').map(Number), hes: rec.hes.split('').map((c) => c === '1') });
  const evalRec = (rec) => { const { answers, hes } = decode(rec); return evaluate(answers, hes); };

  /* ---------- 契合度（原版 computeCompat 的分类；分数改为固定值） ---------- */
  function compat(ra, rb) {
    const ca = evalRec(ra).code, cb = evalRec(rb).code;
    const diffs = AXES.filter((ax) => ca[ca.indexOf(ax) + 1] !== cb[cb.indexOf(ax) + 1]).length;
    const type = ['mirror', 'neighbor', 'dialogue', 'challenge', 'attract'][diffs];
    const span = { mirror: [96, 0], neighbor: [80, 8], dialogue: [64, 10], challenge: [48, 11], attract: [86, 9] }[type];
    const rnd = PA.ctx.seeded([ra.ans + ra.hes, rb.ans + rb.hes].sort().join('|'));
    const score = span[0] + (span[1] ? Math.floor(rnd() * span[1]) : 0);
    const pool = D.compat[type];
    return { type, diffs, score, name: D.relTypes[type].name, desc: pool[Math.floor(rnd() * pool.length)] };
  }

  /* ---------- 星图：四轴各占一条直径，分数决定星点离圆心多远 ---------- */
  function chart(sets, opt = {}) {
    const R = 120, C = 150;
    // 四条直径相隔 45°，正端依次在上、右上、右、右下（屏幕坐标，0° 指向右），负端在对侧
    const ang = { S: -90, M: -45, W: 0, A: 45 };
    // 半径按分数开平方：多数人的分数在 ±30 以内，线性刻度会把星座挤在圆心
    const rad = (s) => Math.sqrt(Math.min(Math.abs(s), 100) / 100) * R;
    const pt = (ax, s) => {
      const r = rad(s), a = ((ang[ax] + (s < 0 ? 180 : 0)) * Math.PI) / 180;
      return [C + r * Math.cos(a), C + r * Math.sin(a)];
    };
    const lab = (ax, sgn) => {
      const a = ((ang[ax] + (sgn < 0 ? 180 : 0)) * Math.PI) / 180;
      const x = C + (R + 14) * Math.cos(a), y = C + (R + 14) * Math.sin(a);
      const vert = Math.abs(Math.cos(a)) < 0.2;
      const anchor = vert ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
      const dy = vert ? (Math.sin(a) < 0 ? -2 : 13) : Math.sin(a) < -0.2 ? 0 : Math.sin(a) > 0.2 ? 10 : 5;
      return `<text x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}"><tspan class="k">${ax}${sgn > 0 ? '+' : '−'}</tspan> ${AXIS_INFO[ax][sgn > 0 ? 'pos' : 'neg']}</text>`;
    };
    const rings = [10, 25, 50, 100].map((v) => `<circle cx="${C}" cy="${C}" r="${rad(v).toFixed(1)}" class="sm-ring${v === 100 ? ' o' : ''}"/>` +
      `<text x="${C + 3}" y="${(C - rad(v) + 11).toFixed(1)}" class="tick">${v}</text>`).join('');
    let deg = '';
    for (let d = 0; d < 360; d += 5) { const a = (d * Math.PI) / 180, r1 = R + (d % 45 ? 4 : 8); deg += `<line x1="${(C + R * Math.cos(a)).toFixed(1)}" y1="${(C + R * Math.sin(a)).toFixed(1)}" x2="${(C + r1 * Math.cos(a)).toFixed(1)}" y2="${(C + r1 * Math.sin(a)).toFixed(1)}"/>`; }
    const spokes = `<g class="sm-deg">${deg}</g>` + AXES.map((ax) => { const [x1, y1] = pt(ax, 100), [x2, y2] = pt(ax, -100); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="sm-spoke"/>`; }).join('');
    // 四个星点按角度排序，连成闭合星座
    const shape = (sc, cls) => {
      const pts = AXES.map((ax) => [...pt(ax, sc[ax] || 0.0001), ax]).map(([x, y, ax]) => [x, y, Math.atan2(y - C, x - C), ax]).sort((a, b) => a[2] - b[2]);
      // 结果页的星点带 data-ax，可点亮；--dx/--dy 是它到圆心的位移，展开动画从圆心飞出
      return `<polygon pathLength="1" points="${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" class="sm-shape ${cls}"/>` +
        pts.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" class="sm-star ${cls}"${opt.anim ? ` data-ax="${p[3]}" style="--dx:${(C - p[0]).toFixed(1)}px;--dy:${(C - p[1]).toFixed(1)}px"` : ''}/>` +
          (opt.anim ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="16" class="sm-hit" data-ax="${p[3]}"/>` : '')).join('');
    };
    return `<svg class="sm-chart${opt.small ? ' small' : ''}${opt.anim ? ' anim' : ''}" viewBox="-78 -8 456 316" role="img" aria-label="${PA.L('四轴星图', 'Four-axis star chart')}"${opt.anim ? ' data-rv' : ''}>
      ${rings}${spokes}${AXES.map((ax) => lab(ax, 1) + lab(ax, -1)).join('')}
      ${sets.map((s, i) => shape(s, i ? 'b' : 'a')).join('')}
      <circle cx="${C}" cy="${C}" r="2" class="sm-core"/></svg>`;
  }

  /* ---------- 星盘环：入口、结果标题、计算页共用的一枚星盘（纯线描） ----------
     外圈 72 格刻度（每 5°，每 30° 加长），中圈写四轴八极的代号，内圈两道虚线与十字准线。 */
  function astro(cls) {
    const C = 200, pt = (deg, r) => { const a = ((deg - 90) * Math.PI) / 180; return [(C + r * Math.cos(a)).toFixed(1), (C + r * Math.sin(a)).toFixed(1)]; };
    let tk = '';
    for (let d = 0; d < 360; d += 5) { const [x0, y0] = pt(d, 186), [x1, y1] = pt(d, d % 30 ? 180 : 172); tk += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"${d % 30 ? '' : ' class="mj"'}/>`; }
    // 四轴各一条直径（与结果页星图同向：S 在上，依次顺时针 45°）
    const poles = [['S+', 0], ['M+', 45], ['W+', 90], ['A+', 135], ['S−', 180], ['M−', 225], ['W−', 270], ['A−', 315]];
    const lab = poles.map(([t, d]) => { const [x, y] = pt(d, 156); return `<text x="${x}" y="${y}" dy=".35em">${t}</text>`; }).join('');
    const dia = [0, 45, 90, 135].map((d) => { const [x0, y0] = pt(d, 140), [x1, y1] = pt(d + 180, 140); return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`; }).join('');
    return `<svg class="sm-astro ${cls || ''}" viewBox="0 0 400 400" aria-hidden="true">
      <g class="spin"><circle cx="200" cy="200" r="190" class="o"/><circle cx="200" cy="200" r="168" class="o2"/><g class="tk">${tk}</g><g class="lb">${lab}</g></g>
      <circle cx="200" cy="200" r="140" class="o3"/><circle cx="200" cy="200" r="96" class="o4"/><g class="dia">${dia}</g></svg>`;
  }

  /* ---------- 星盘刻度弧：七档量表排在一段星盘的刻度弧上 ----------
     圆心在画面下方（360, 430），半径 400；七颗星从 −48° 到 +48° 每 16° 一颗。
     选中后一根照准线（星盘上的「照准规」）从圆心方向转到那颗星。 */
  const ARC = (() => {
    const W = 720, H = 236, CX = 360, CY = 430, R = 400;
    const ang = (v) => -48 + (v - 1) * 16;
    const xy = (deg, r) => { const a = (deg * Math.PI) / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
    const arcPath = (r, a0, a1) => { const [x0, y0] = xy(a0, r), [x1, y1] = xy(a1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    let ticks = '';
    for (let d = -56; d <= 56; d += 2) {
      const major = d % 8 === 0, [x0, y0] = xy(d, 364), [x1, y1] = xy(d, major ? 382 : 372);
      ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" class="${major ? 'mj' : ''}"/>`;
    }
    const [lx0, ly0] = xy(0, 300), [lx1, ly1] = xy(0, 412);
    const svg = `<svg class="sm-arc" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <path d="${arcPath(R, -58, 58)}" class="o"/><path d="${arcPath(364, -58, 58)}" class="i"/><path d="${arcPath(340, -30, 30)}" class="ii"/>
      <g class="tk">${ticks}</g>
      <line x1="${lx0}" y1="${ly0}" x2="${lx1}" y2="${ly1}" class="ali g"/><line x1="${lx0}" y1="${ly0}" x2="${lx1}" y2="${ly1}" class="ali s"/>
      <circle cx="${CX}" cy="${(CY - 340).toFixed(1)}" r="2" class="mid"/></svg>`;
    // 星的位置换算成容器的百分比（按钮绝对定位在上面）
    const at = (v) => { const [x, y] = xy(ang(v), R); return [((x / W) * 100).toFixed(2), ((y / H) * 100).toFixed(2)]; };
    return { svg, at, ang };
  })();

  /* ---------- 电脑端星空：canvas 一层会闪烁、随鼠标视差的星，偶尔划过流星；离开本册自动销毁 ---------- */
  function ensureSky() {
    if (PA.ctx.fx !== 'rich' || document.querySelector('.sm-sky')) return;
    const cv = document.createElement('canvas');
    cv.className = 'sm-sky'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    const g = cv.getContext('2d'), rnd = PA.ctx.seeded('soulmap-sky');
    let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, last = 0, meteor = null, nextMeteor = performance.now() + 4000;
    const stars = Array.from({ length: 230 }, () => ({ x: rnd(), y: rnd(), z: 0.2 + rnd() * 0.8, r: rnd() < 0.07 ? 1.5 : 0.5 + rnd() * 0.7, ph: rnd() * 6.28, gold: rnd() < 0.12 }));
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onMove = (e) => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; };
    // 离开本册：切页时立即移除（动画帧在后台会被节流，不能只靠逐帧检查）
    const onHash = () => setTimeout(() => { if (document.body.dataset.vol !== 'soulmap') destroy(); }, 0);
    const destroy = () => { cancelAnimationFrame(raf); cv.remove(); removeEventListener('resize', size); removeEventListener('pointermove', onMove); removeEventListener('hashchange', onHash); };
    function frame(t) {
      if (document.body.dataset.vol !== 'soulmap' || PA.ctx.fx !== 'rich') return destroy();
      if (document.hidden) { raf = requestAnimationFrame(frame); return; }
      // 星光闪烁周期以秒计，30 帧足够；隔帧跳过，主线程占用减半
      if (t - last < 30) { raf = requestAnimationFrame(frame); return; }
      last = t;
      tx += (mx - tx) * 0.08; ty += (my - ty) * 0.08;
      g.clearRect(0, 0, W, H);
      const sy = scrollY * 0.05;
      for (const s of stars) {
        const x = ((s.x * W - tx * 46 * s.z) % W + W) % W, y = ((s.y * H - ty * 30 * s.z - sy * s.z) % H + H) % H;
        const a = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t / 1100 * (0.6 + s.z) + s.ph));
        // 固定两种颜色、用 globalAlpha 调明暗，免得每颗星每帧拼一个颜色字符串；小星画成方点
        g.globalAlpha = s.gold ? a : a * 0.85; g.fillStyle = s.gold ? '#cfe0f5' : '#eef0ea';
        if (s.r < 1.2) g.fillRect(x - s.r, y - s.r, s.r * 2, s.r * 2);
        else { g.beginPath(); g.arc(x, y, s.r, 0, 6.283); g.fill(); }
      }
      g.globalAlpha = 1;
      if (!meteor && t > nextMeteor) meteor = { x: W * (0.2 + rnd() * 0.7), y: H * rnd() * 0.4, t0: t };
      if (meteor) {
        const k = (t - meteor.t0) / 900;
        if (k >= 1) { meteor = null; nextMeteor = t + 6000 + rnd() * 6000; } else {
          const hx = meteor.x - k * 260, hy = meteor.y + k * 130;
          const gr = g.createLinearGradient(hx, hy, hx + 90, hy - 45);
          gr.addColorStop(0, `rgba(238,240,234,${0.8 * (1 - k)})`); gr.addColorStop(1, 'rgba(238,240,234,0)');
          g.strokeStyle = gr; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 90, hy - 45); g.stroke();
        }
      }
      raf = requestAnimationFrame(frame);
    }
    size();
    addEventListener('resize', size); addEventListener('pointermove', onMove); addEventListener('hashchange', onHash);
    raf = requestAnimationFrame(frame);
  }
  // 点选时在选项处迸出一圈星光（放在 body 上，换题重建页面也不受影响）
  function burst(el) {
    if (!el || PA.ctx.fx === 'none') return;
    const r = (el.querySelector('i') || el).getBoundingClientRect();
    const b = document.createElement('div');
    b.className = 'sm-burst';
    b.style.left = r.left + r.width / 2 + 'px'; b.style.top = r.top + r.height / 2 + 'px';
    b.innerHTML = '<i class="ring"></i>' + Array.from({ length: 8 }, (_, k) => `<i class="p" style="--a:${k * 45}deg"></i>`).join('');
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 700);
  }
  // 走完一维：用这一维的答案画一个星座，答得越坚定（离中间越远）星越亮
  function constellation(dimIdx, answers) {
    const ids = Q.map((q, i) => (q.d === dimIdx ? i : -1)).filter((i) => i >= 0);
    const rnd = PA.ctx.seeded('sm-const-' + dimIdx);
    const pts = ids.map((i, k) => {
      const a = (k / ids.length) * 6.283 + rnd() * 0.5, rr = 34 + rnd() * 50;
      const v = answers[i] == null ? 0 : Math.abs(valOf(Q[i], answers[i]));
      return [160 + Math.cos(a) * rr * 1.5, 70 + Math.sin(a) * rr * 0.62, 1.4 + v * 0.9];
    }).sort((p, q) => p[0] - q[0]);
    const path = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    return `<svg class="sm-const" viewBox="0 0 320 140" aria-hidden="true"><path pathLength="1" d="${path}"/>${pts.map((p, k) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${p[2].toFixed(1)}" style="--k:${k}"/>`).join('')}</svg>`;
  }

  /* ---------- 页面：入口 ---------- */
  function atlasGrid(a, sh, ctx, mine = false) {
    const { esc } = ctx;
    return `<div class="sm-atlas">${D.archetypes.map((x) => `<button class="${x.code === a.code ? 'cur' : ''}${sh.some((s) => s.code === x.code) ? ' shadow' : ''}" data-arch="${esc(x.code)}"><span class="ic">${icon(x)}</span><b class="mono">${esc(x.displayCode)}</b><span>${esc(x.poeticName)}</span>${mine && x.code === a.code ? `<small class="sm-atlas-you">${ctx.L('你', 'You')}</small>` : ''}</button>`).join('')}</div>`;
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-arch]').forEach((b) => b.addEventListener('click', () => archModal(b.getAttribute('data-arch'), ctx)));
  }

  function atlas(view, ctx) {
    const rec = ctx.db.me.results.soulmap;
    const ev = rec ? evalRec(rec) : null;
    const a = ev ? arch(ev.code) : { code: '' }, sh = ev ? ev.shadows.map(arch) : [];
    view.innerHTML = `<section class="sm sm-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${PA.L("No.03 · 灵魂地图 · 星图", "No.03 \u00b7 Soul Atlas \u00b7 Star Chart")}</div><h1>${PA.L("图鉴", "Field Guide")}</h1><p>${ctx.L(`${D.archetypes.length} 种原型 · 点开任一原型查看详情`, `${D.archetypes.length} archetypes · Select one to explore`)}</p></header>
      ${atlasGrid(a, sh, ctx, true)}
      <div class="sm-atlas-actions"><a class="btn" href="#/v/soulmap/${rec ? 'result' : ''}">${rec ? PA.L("查看我的结果", "My results") : PA.L("开始测试", "Start test")}</a><a class="sm-atlas-back" href="#/v/soulmap">${PA.L("返回", "Back")}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    const { esc } = ctx;
    const me = ctx.db.me, rec = me.results.soulmap;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const done = prog && Array.isArray(prog.answers) ? prog.answers.filter((x) => x != null).length : 0;
    view.innerHTML = `
      <section class="sm sm-intro"><div class="wrap">
        <div class="sm-intro-hero">${astro('hero')}
          <div class="eyebrow">Philosophical Soul Cartography</div>
          <h1 class="sm-title">${PA.L("灵魂地图", "Soul Atlas")}</h1>
        </div>
        <p class="sm-lede">${PA.L("在被算法定义之前，先认识自己。", "Know yourself before an algorithm defines you.")}<br>${ctx.L(`${N} 道题，从东西方哲学的源头出发，画出你灵魂的经纬度。`, `${N} questions drawing on Eastern and Western philosophy to map the coordinates of your soul.`)}</p>
        ${me.name ? '' : `<input class="field" id="sname" maxlength="24" placeholder="${ctx.L('旅人之名（写进档案卡）', 'Your name (for your file card)')}">`}
        <div class="btn-row">
          <button class="btn sm-go" id="go">${rec ? PA.L("重新启程", "Start again") : PA.L("开始绘制", "Draw my map")}</button>
            <a class="sm-atlas-link" href="#/v/soulmap/atlas">${PA.L("先逛逛图鉴 →", "Explore the Field Guide \u2192")}</a>
          ${done ? `<button class="btn ghost" id="resume">${ctx.L(`继续上次 · 已答 ${done} 题`, `Resume · ${done} answered`)}</button>` : ''}
          ${rec ? `<a class="btn ghost" href="#/v/soulmap/result">${PA.L("查看我的地图 · ", "My map \u00b7 ")}${esc(arch(rec.code).poeticName)}</a>` : ''}
        </div>
        <div class="sm-stats"><div><b>${N}</b><span>${PA.L("道题", "Questions")}</span></div><div><b>16</b><span>${PA.L("种原型", "Archetypes")}</span></div><div><b>4+1</b><span>${PA.L("条轴", "Axes")}</span></div></div>
        <ul class="sm-axes-list">${AXES.map((ax) => `<li><b>${ax}</b><span>${AXIS_INFO[ax].neg}</span><i></i><span>${AXIS_INFO[ax].pos}</span></li>`).join('')}
          <li><b>I</b><span>${PA.L("整合度：你容纳矛盾的程度", "Integration: how you hold contradictions")}</span></li></ul>
        <p class="sm-note">${PA.L("遇到拿不准的题，可以点「我在这里犹豫了」，它会计入第五轴整合度。", "Unsure about an answer? Select \"I hesitated here.\" It counts toward integration, the fifth axis.")}</p>
        <p class="sm-src">${SRC}</p>
      </div></section>`;
    const takeName = () => { const n = view.querySelector('#sname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { answers: new Array(N).fill(null), hes: new Array(N).fill(false), step: 0 });
      location.hash = '#/v/soulmap/quiz';
    });
    const r = view.querySelector('#resume');
    if (r) r.addEventListener('click', () => { takeName(); location.hash = '#/v/soulmap/quiz'; });
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.answers) || st.answers.length !== N) { location.hash = '#/v/soulmap'; return; }
    const { esc } = ctx;
    let timer, shown = []; // shown：单选题按显示顺序排列的原始下标
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);

    function draw() {
      if (st.interlude != null) return drawInterlude();
      const q = Q[st.step], dim = D.dims[q.d], sel = st.answers[st.step];
      const n = st.answers.filter((x) => x != null).length;
      const answer = q.type === 'scale'
        ? `<div class="sm-scale" data-answers data-noring${sel != null ? ` style="--a:${ARC.ang(sel)}deg"` : ''}>${ARC.svg}
            ${[1, 2, 3, 4, 5, 6, 7].map((v) => { const [x, y] = ARC.at(v); return `<button class="sm-dot d${Math.abs(v - 4)}${sel === v ? ' sel' : ''}" data-v="${v}" style="left:${x}%;top:${y}%" aria-label="${v}${ctx.L('：', ': ')}${v < 4 ? esc(q.labels[0]) : v > 4 ? esc(q.labels[1]) : PA.L("居中", "Neutral")}"><i></i><span class="mono">${v}</span></button>`; }).join('')}
            <div class="sm-scale-l"><span>${esc(q.labels[0])}</span><span>${esc(q.labels[1])}</span></div></div>`
        : `<div class="sm-opts" data-answers data-noring>${(shown = ctx.optOrder(st, st.step, q.choices.length, 'flip')).map((k, pos) => { const c = q.choices[k]; return `<button class="sm-opt${sel === k ? ' sel' : ''}" data-v="${k}"><span class="mono">${['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][pos]}</span><span>${esc(c)}</span><i class="tw" aria-hidden="true"></i></button>`; }).join('')}</div>`;
      view.innerHTML = `
        <section class="sm sm-quiz"><div class="wrap">
          <div class="sm-qhead"><span class="mono">${String(st.step + 1).padStart(2, '0')} / ${N}</span><span class="sm-dim">${esc(dim.id)} · ${esc(dim.name)}</span></div>
          <div class="sm-track" aria-hidden="true">${Q.map((_, i) => `<i class="${st.answers[i] != null ? 'on' : ''}${i === st.step ? ' cur' : ''}${i > 0 && Q[i].d !== Q[i - 1].d ? ' gap' : ''}${i > 0 && Q[i].d === Q[i - 1].d && st.answers[i] != null && st.answers[i - 1] != null ? ' link' : ''}"></i>`).join('')}</div>
          <div class="sm-stage">
            <p class="sm-q">${esc(q.text)}</p>
            <p class="sm-intent">${esc(q.intent)}</p>
            ${answer}
            <button class="sm-hes${st.hes[st.step] ? ' on' : ''}" id="hes">${st.hes[st.step] ? PA.L("✓ 已标记犹豫", "\u2713 Hesitation marked") : PA.L("我在这里犹豫了", "I hesitated here")}</button>
          </div>
          <div class="sm-qnav">
            <button class="btn ghost small" id="prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L("← 上一题", "\u2190 Previous")}</button>
            <span class="sm-hint">${ctx.L('键盘', 'Keys')} ${q.type === 'scale' ? '1–7' : 'A–D'} ${ctx.L('选择 · ← → 翻页', 'to select · ← → to navigate')}</span>
            <button class="btn small" id="next" ${sel != null ? '' : 'disabled'}>${st.step === N - 1 ? PA.L("完成 →", "Finish \u2192") : PA.L("下一题 →", "Next \u2192")}</button>
          </div>
          <p class="sm-mute-s">${PA.L("已答 ", "Answered: ")}${n} / ${N}</p>
        </div></section>`;
      view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.v)));
      const scl = view.querySelector('.sm-scale');
      if (scl) {
        if (sel != null) scl.classList.add('set');
        scl.querySelectorAll('.sm-dot').forEach((b) => b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { scl.style.setProperty('--h', ARC.ang(+b.dataset.v) + 'deg'); scl.classList.add('hov'); } }));
        scl.addEventListener('pointerleave', () => scl.classList.remove('hov'));
      }
      view.querySelector('#hes').addEventListener('click', () => { st.hes[st.step] = !st.hes[st.step]; persist(); draw(); });
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#next').addEventListener('click', next);
    }
    function drawInterlude() {
      const dim = D.dims[st.interlude], it = dim.interlude;
      view.innerHTML = `
        <section class="sm sm-inter"><div class="wrap">
          <div class="sm-inter-card">
            ${constellation(st.interlude, st.answers)}
            <div class="sm-inter-icon">${esc(it.icon)}</div>
            <div class="eyebrow">${esc(dim.id)} · ${esc(dim.name)} · ${ctx.L("完成", "Complete")}</div>
            <h2>${esc(it.title)}</h2>
            <p>${esc(it.text)}</p>
            <blockquote>${ctx.L('「', '“')}${esc(it.quote)}${ctx.L('」', '”')}<cite>${esc(it.author)}</cite></blockquote>
            <button class="btn sm-go" id="cont">${PA.L("继续 →", "Continue \u2192")}</button>
          </div>
        </div></section>`;
      view.querySelector('#cont').addEventListener('click', leaveInterlude);
    }
    function leaveInterlude() { st.interlude = null; persist(); draw(); window.scrollTo(0, 0); }
    function pick(v) {
      st.answers[st.step] = v; persist(); ctx.markPick(view, 'v', (x) => +x === v);
      const sc = view.querySelector('.sm-scale');
      if (sc) { sc.style.setProperty('--a', ARC.ang(v) + 'deg'); sc.classList.add('set'); }
      burst(view.querySelector(`[data-v="${v}"]`));
      clearTimeout(timer); timer = setTimeout(next, ctx.ADVANCE_MS);
    }
    function prev() { clearTimeout(timer); if (st.step > 0) { st.step--; persist(); draw(); } }
    function next() {
      clearTimeout(timer);
      if (st.answers[st.step] == null) return;
      if (st.step < N - 1) {
        const cur = Q[st.step].d;
        st.step++;
        const ms = D.milestones[st.step]; // 原版在第 10/20/30 题后提示进度
        if (ms) ctx.toast(`${ms.pct} · ${ms.text}`);
        if (Q[st.step].d !== cur) st.interlude = cur; // 与原版一样：跨维度时展示刚走完那一维的引语
        persist(); draw(); window.scrollTo(0, 0); return;
      }
      const miss = st.answers.findIndex((x) => x == null);
      if (miss >= 0) { st.step = miss; persist(); draw(); ctx.toast(ctx.L(`第 ${miss + 1} 题还没答`, `Question ${miss + 1} is unanswered`)); return; }
      submit();
    }
    function submit() {
      const ev = evaluate(st.answers, st.hes);
      ctx.saveResult('soulmap', { code: arch(ev.code).displayCode, ans: st.answers.join(''), hes: st.hes.map((h) => (h ? 1 : 0)).join(''), date: ctx.today() });
      ctx.kv.del(PROGRESS_KEY);
      document.removeEventListener('keydown', onKey);
      freshMap = true;
      charting(view, () => { location.hash = '#/v/soulmap/result'; });
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (st.interlude != null) { if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); leaveInterlude(); } return; }
      const q = Q[st.step];
      if (q.type === 'scale' && /^[1-7]$/.test(e.key)) pick(+e.key);
      else if (q.type === 'choice' && 'abcd'.indexOf(e.key.toLowerCase()) >= 0 && e.key.length === 1) { const k = 'abcd'.indexOf(e.key.toLowerCase()); if (k < shown.length) pick(shown[k]); }
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); });
    draw();
  }
  function charting(view, done) {
    const lines = [PA.L("读取 S 轴 · 自我定位", "Reading S \u00b7 Sense of self"), PA.L("读取 M 轴 · 道德根基", "Reading M \u00b7 Moral foundations"), PA.L("读取 W 轴 · 世界观取向", "Reading W \u00b7 Worldview"), PA.L("读取 A 轴 · 行动取向", "Reading A \u00b7 Approach to action"), PA.L("整合 I 轴 · 整合度", "Combining I \u00b7 Integration"), PA.L("匹配原型", "Finding your archetype"), PA.L("绘制地图", "Drawing your map")];
    view.innerHTML = `<section class="sm sm-calc"><div class="wrap">${astro('calc')}<div class="eyebrow">Charting</div><ol id="steps"></ol></div></section>`;
    const ol = view.querySelector('#steps');
    lines.forEach((t, i) => setTimeout(() => { const li = document.createElement('li'); li.textContent = t; ol.appendChild(li); }, i * 140));
    // 点一下即可跳过；done 只触发一次
    let fired = false; const go = () => { if (!fired) { fired = true; done(); } };
    view.addEventListener('pointerdown', go, { once: true });
    setTimeout(go, lines.length * 140 + 300);
  }

  /* ---------- 结果组件 ---------- */
  const sign = (n) => (n >= 0 ? '+' : '−') + Math.abs(n);
  function fold(title, body, open) {
    return `<details class="sm-fold"${open ? ' open' : ''}><summary><span>${title}</span><i></i></summary><div class="sm-fold-b">${body}</div></details>`;
  }
  function archModal(code, ctx) {
    const { esc } = ctx, a = arch(code);
    ctx.modal(`<div class="sm sm-modal">
      <div class="sm-micon">${icon(a)}</div>
      <div class="eyebrow">${esc(a.displayCode)} · ${esc(a.code)}</div>
      <h4>${esc(a.poeticName)}</h4>
      <div class="sm-tag">${esc(a.identityTag)} · ${TIER[a.tier]} ${a.rarity}%</div>
      <p class="sm-slogan">“${esc(a.slogan)}”</p>
      <p>${esc(a.philosophy)}</p>
      <p class="sm-phil">${PA.L("哲学谱系：", "Philosophical lineage: ")}${esc(a.phil)}</p>
      <button class="btn ghost small" data-close>${PA.L("关闭", "Close")}</button></div>`);
  }

  /* ---------- 页面：结果 ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.soulmap;
    if (!rec) { location.hash = '#/v/soulmap'; return; }
    const ev = evalRec(rec);
    const a = arch(ev.code);
    const sh = ev.shadows.map(arch);
    const others = fr
      ? [{ id: null, name: ctx.db.me.name || PA.L("我", "Me"), rec: ctx.db.me.results.soulmap }].filter((x) => x.rec)
      : ctx.db.friends.filter((f) => f.results.soulmap).map((f) => ({ id: f.id, name: f.name, rec: f.results.soulmap }));

    const fresh = freshMap && !fr; freshMap = false;
    view.innerHTML = `
      <section class="sm sm-result${fresh ? ' fresh' : ''}"><div class="wrap">
        <header class="sm-hero">
          <p class="sm-rare">${ctx.L(`你是这个世界上 <b>${a.rarity}%</b> 的${esc(a.poeticName)}`, `${esc(a.poeticName)} · One of the <b>${a.rarity}%</b>`)}</p>
          <div class="sm-icon">${astro('mini')}${icon(a)}</div>
          <div class="sm-code mono">${esc(a.displayCode)}</div>
          <div class="sm-legacy mono">${esc(a.code)}</div>
          <h1 class="sm-name">${esc(a.poeticName)}</h1>
          <div class="sm-tag">${esc(a.identityTag)} · <span class="sm-tier ${a.tier}">${TIER[a.tier]} ${a.rarity}%</span></div>
          ${a.mantra ? `<div class="sm-mantra">${ctx.L('「 ', '“')}${esc(a.mantra)}${ctx.L(' 」', '”')}</div>` : ''}
          <p class="sm-slogan">“${esc(a.slogan)}”</p>
          <div class="sm-owner">${PA.L("旅人 · ", "Traveler \u00b7 ")}${esc(owner.name || PA.L("无名", "Unnamed"))} <span class="sm-mute">· ${esc(rec.date)}</span></div>
          <p class="sm-ethic">${PA.L("这不是你的人生标签，只是一次哲学对话。稀有度为原版标注。", "A philosophical conversation, not a label for life. Rarity figures come from the original.")}</p>
        </header>

        <section class="sm-block" data-rv>
          <h3 class="sm-h">${PA.L("四轴星图", "Four-axis star chart")}</h3>
          <p class="sm-note sm-chart-hint">${PA.L("点亮星图上的星，看这一轴的解读。", "Select a star to explore that axis.")}</p>
          <div class="sm-chartwrap"><div class="sm-tilt">${chart([ev.scores], { anim: true })}<div class="sm-tip" hidden></div></div>
            <div class="sm-int">${AXES.map((ax) => `<div data-ax="${ax}"><b class="mono">${ax}</b><span>${esc(AXIS_INFO[ax].name)}</span><em>${esc(ev.intensities[ax])}</em><span class="mono">${sign(ev.scores[ax])}</span></div>`).join('')}
${AXES.filter((ax) => ev.scores[ax] === 0).map((ax) => `<p class="sm-note sm-tie">${PA.L(`${ax} ${esc(AXIS_INFO[ax].name)}：得分正好是 0，两边势均力敌，按原站规则记为 ${ax}+。`, `${ax} ${esc(AXIS_INFO[ax].name)}: your score is exactly 0, evenly split; scored as ${ax}+ by the original rule.`)}</p>`).join('')}
              <div class="i"><b class="mono">I</b><span>${PA.L("整合度", "Integration")}</span><em>${ev.iScore}</em><span class="mono sm-mute">${PA.L("犹豫 ", "Hesitations: ")}${ev.hesCount}</span></div></div>
          </div>
        </section>

        <section class="sm-block" data-rv>
          <h3 class="sm-h">${PA.L("哲学特征", "Your philosophy")}</h3>
          <p class="sm-p">${esc(a.philosophy)}</p>
          <p class="sm-phil">${PA.L("哲学谱系：", "Philosophical lineage: ")}${esc(a.phil)}</p>
        </section>

        <div class="sm-folds">
          ${a.microfiction ? fold(ctx.L(`${esc(a.poeticName)}的一天`, `A day as ${esc(a.poeticName)}`), `<p class="sm-story">${esc(a.microfiction)}</p>`) : ''}
          ${fold(PA.L("典型人物", "Kindred figures"), `<div class="sm-figs">${a.figures.map((f) => `<div><b>${esc(f.n)}</b><span>${esc(f.d)}</span></div>`).join('')}</div>`)}
          ${a.depthStory ? fold(PA.L("一个值得深读的故事", "A story worth dwelling on"), `<p class="sm-story">${esc(a.depthStory)}</p>`) : ''}
          ${a.opponent ? fold(ctx.L(`与${esc(a.opponent.n)}对话`, `In conversation with ${esc(a.opponent.n)}`), `<p class="sm-challenge">${esc(a.opponent.challenge)}</p><p class="sm-story">${esc(a.opponent.dialogue)}</p>`) : ''}
          ${fold(PA.L("你的阴影原型", "Your shadow archetypes"), `<p class="sm-p sm-mute">${PA.L("这是你内在「未活出」的两个可能性。它们是你的补角，也是你可以向之学习的镜子。", "These are two possibilities within you that you have yet to live out. They complement you and offer reflections you can learn from.")}</p>
            <div class="sm-shadows">${sh.map((s, i) => `<button data-arch="${esc(s.code)}"><span class="eyebrow">Shadow ${i + 1}</span><b>${esc(s.poeticName)}</b><span>${esc(s.displayCode)} · ${esc(s.identityTag)}</span></button>`).join('')}</div>`)}
          ${fold(PA.L("内在张力", "Inner tensions"), `<p class="sm-p">${esc(a.tension)}</p>`)}
          ${a.reversal ? fold(PA.L("反向冥想", "Try the opposite"), `<p class="sm-story">${esc(a.reversal)}</p>`) : ''}
          ${fold(ctx.L(`箴言精选（${a.quotes.length} 句）`, `Selected wisdom (${a.quotes.length})`), `<div class="sm-quotes">${a.quotes.map((q) => `<blockquote>${PA.lang !== 'en' && q.qEn ? `<span class="en">${esc(q.qEn)}</span>` : ''}${ctx.L('「', '“')}${esc(q.q)}${ctx.L('」', '”')}<cite>—— ${esc(q.a)}</cite></blockquote>`).join('')}</div>`)}
          ${a.books && a.books.length ? fold(PA.L("推荐阅读", "Further reading"), `<div class="sm-books">${a.books.map((b) => `<div><b>${esc(b.title)}</b><span class="sm-mute">${esc(b.author)}</span><span>${esc(b.why)}</span></div>`).join('')}</div>`) : ''}
          ${fold(PA.L("你的下一步实践", "Your next steps"), `<ol class="sm-prac">${a.practices.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>`)}
          ${fold(`${ctx.L('整合度 · I 轴', 'Integration · I axis')} <span class="mono sm-gold">${ev.iScore}</span>`, `<p class="sm-p">${esc(integrationText(ev.iScore))}</p>
            <p class="sm-note">${PA.L("整合度由三部分合成：两道整合题、四轴是否温和、标记犹豫的题数。", "Integration combines two dedicated questions, balance across the four axes, and the number of answers marked with hesitation.")}</p>`)}
        </div>

        <section class="sm-block" data-rv>
          <details class="pa-fold"><summary><h3>${PA.L("十六原型全图", "All sixteen archetypes")}</h3><small>16</small></summary>
          ${atlasGrid(a, sh, ctx)}
          <p class="sm-note">${PA.L("金框是你，虚线是你的阴影原型。代号四个字母依次是：F 自主 / O 秩序，V 德性 / R 理性，S 超越 / E 此世，W 关系 / I 独立。", "The gold border marks you; dashed borders mark your shadows. The four code letters stand for: F autonomy / O order, V virtue / R reason, S transcendence / E this world, W connection / I independence.")}</p>
          </details>
        </section>

        ${others.length ? `<section class="sm-block" data-rv><h3 class="sm-h">${PA.L("档案里的同行旅人", "Fellow travelers in your archive")}</h3><div class="sm-fr">${others.map((o) => {
          const c = compat(rec, o.rec), oa = arch(evalRec(o.rec).code);
          const href = fr ? `#/friend/${encodeURIComponent(fr.id)}` : `#/friend/${encodeURIComponent(o.id)}`;
          return `<a href="${href}"><span>${esc(o.name)} <span class="sm-mute">· ${esc(oa.displayCode)} ${esc(oa.poeticName)}</span></span><span class="sm-mute">${esc(c.name)}</span><b class="mono">${c.score}%</b></a>`;
        }).join('')}</div></section>` : ''}

        <div class="btn-row sm-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${PA.L("与我对照", "Compare with me")}</a><a class="btn ghost" href="#/friends">${PA.L("返回朋友档案", "Back to Friends")}</a>`
               : `<button class="btn" id="share">${PA.L("分享我的档案", "Share my file")}</button><a class="btn ghost" href="#/v/soulmap">${PA.L("重新启程", "Start again")}</a><a class="btn ghost" href="#/me">${PA.L("查看档案卡", "View file card")}</a>`}
        </div>
        <p class="sm-src">${SRC}</p>
      </div></section>`;
    view.querySelectorAll('[data-arch]').forEach((b) => b.addEventListener('click', () => archModal(b.dataset.arch, ctx)));
    const s = view.querySelector('#share');
    if (s) s.addEventListener('click', ctx.openShare);

    // 点亮星点：星图上的星与右侧读数互相高亮，并弹出这一轴的解读
    const wrap = view.querySelector('.sm-chartwrap'), tip = view.querySelector('.sm-tip'), tilt = view.querySelector('.sm-tilt');
    let lit = null;
    const light = (ax) => {
      lit = ax;
      wrap.querySelectorAll('[data-ax]').forEach((el) => el.classList.toggle('lit', el.dataset.ax === ax));
      if (!ax) { tip.hidden = true; return; }
      const sc = ev.scores[ax], star = wrap.querySelector(`.sm-star[data-ax="${ax}"]`);
      tip.innerHTML = `<b class="mono">${ax}${sc >= 0 ? '+' : '−'}</b> ${esc(AXIS_INFO[ax][sc >= 0 ? 'pos' : 'neg'])}<span class="mono">${sign(sc)}</span><em>${esc(ev.intensities[ax])}</em><small>${esc(AXIS_INFO[ax].name)} · ${PA.L("离圆心越远越鲜明", "Further from the center means a stronger leaning")}</small>`;
      tip.hidden = false;
      const tr = tilt.getBoundingClientRect(), sr = star.getBoundingClientRect();
      const x = sr.left + sr.width / 2 - tr.left, y = sr.top - tr.top;
      tip.style.left = Math.max(8, Math.min(tr.width - 200, x - 96)) + 'px';
      tip.style.top = Math.max(0, y - tip.offsetHeight - 10) + 'px';
    };
    wrap.querySelectorAll('[data-ax]').forEach((el) => {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') light(el.dataset.ax); });
      el.addEventListener('click', (e) => { e.stopPropagation(); light(lit === el.dataset.ax ? null : el.dataset.ax); });
    });
    wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') light(null); });
    // 电脑端：星图随鼠标轻微倾斜
    if (ctx.fx === 'rich') {
      tilt.addEventListener('pointermove', (e) => {
        const r = tilt.getBoundingClientRect();
        tilt.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2) + 'deg');
        tilt.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2) + 'deg');
      });
      tilt.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
    }
    ctx.reveal(view);
  }

  window.SOULMAP_EVAL = evaluate; // 供核对脚本使用

  /* ---------- 注册 ---------- */
  const okRec = (r) => r && typeof r.ans === 'string' && typeof r.hes === 'string';
  PA.register({
    id: 'soulmap', no: '03', title: PA.L("灵魂地图", "Soul Atlas"), sub: PA.L("星图", "Star Chart"),
    desc: PA.L("三十六道题，从东西方哲学的源头画出你灵魂的经纬度。", "Thirty-six questions drawing on Eastern and Western philosophy to map the coordinates of your soul."),
    meta: PA.L(`${N} 题 · 16 原型`, `${N} questions · 16 archetypes`), color: '#173A66', ready: true,
    stamp: (rec) => ({ name: arch(rec.code).poeticName, code: rec.code }),
    share: (rec) => ({ name: arch(rec.code).poeticName, code: rec.code, tag: `${arch(rec.code).mantra} · ${arch(rec.code).phil}`, line: arch(rec.code).slogan, img: artSrc(arch(rec.code)) }), // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      ensureSky();
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    // 档案码存原始答卷（36 位数字）和犹豫标记（36 位 0/1 压成 36 进制）；代号由答卷重新算出并核对
    pack: (r) => [r.code, r.ans, parseInt(r.hes, 2).toString(36), r.date],
    dims: (r) => { const s = evalRec(r).scores; return AXES.map((ax) => s[ax] / 100); }, // 高维档案用：各轴 -1..1
    axes: () => AXES.map((ax) => ({ name: AXIS_INFO[ax].name, pos: AXIS_INFO[ax].pos, neg: AXIS_INFO[ax].neg })),
    codes: () => Wheel.gray(4).map((g) => arch(AXES.slice(0, 4).map((ax, i) => ax + (g[i] >= 0 ? '+' : '-')).join('')).displayCode),
    corner: (sg) => { const code = AXES.map((ax, i) => ax + (sg[i] >= 0 ? '+' : '-')).join(''); return { code, name: arch(code).poeticName }; },
    unpack(a) {
      if (!Array.isArray(a) || typeof a[1] !== 'string' || a[1].length !== N || typeof a[2] !== 'string' || !/^[0-9a-z]{1,8}$/.test(a[2])) return null;
      const answers = a[1].split('').map(Number);
      if (Q.some((q, i) => (q.type === 'scale' ? !(answers[i] >= 1 && answers[i] <= 7) : !(answers[i] >= 0 && answers[i] < q.choices.length)))) return null;
      const n = parseInt(a[2], 36);
      if (!(n >= 0 && n < 2 ** N)) return null;
      const rec = { code: '', ans: a[1], hes: n.toString(2).padStart(N, '0'), date: /^\d{4}-\d{2}-\d{2}$/.test(a[3]) ? a[3] : '' };
      rec.code = arch(evalRec(rec).code).displayCode;
      if (rec.code !== a[0]) return null;
      return rec;
    },
    compare(ra, rb, names) {
      const esc = PA.ctx.esc;
      if (!okRec(ra) || !okRec(rb)) return '';
      const ea = evalRec(ra), eb = evalRec(rb), a = arch(ea.code), b = arch(eb.code), c = compat(ra, rb);
      return `<div class="sm sm-cmp">
        <div class="sm-cmp-top">
          <div><span class="ic">${icon(a)}</span><span class="eyebrow">${esc(names.me)}</span><b class="mono">${esc(a.displayCode)}</b><span>${esc(a.poeticName)}</span></div>
          <div class="mid"><b class="mono">${c.score}%</b><span>${esc(c.name)}</span><span class="sm-mute">${PA.L(`${c.diffs} 轴不同`, `${c.diffs} axes differ`)}</span></div>
          <div><span class="ic">${icon(b)}</span><span class="eyebrow">${esc(names.them)}</span><b class="mono">${esc(b.displayCode)}</b><span>${esc(b.poeticName)}</span></div>
        </div>
        <div class="sm-cmp-chart">${chart([ea.scores, eb.scores], { small: true })}
          <div class="legend"><span><i class="a"></i>${esc(names.me)}</span><span><i class="b"></i>${esc(names.them)}</span></div></div>
        <table class="sm-cmp-t"><tbody>${AXES.map((ax) => `<tr><td><b class="mono">${ax}</b> ${esc(AXIS_INFO[ax].name)}</td><td class="mono">${sign(ea.scores[ax])}</td><td class="mono">${sign(eb.scores[ax])}</td><td>${(ea.scores[ax] >= 0) === (eb.scores[ax] >= 0) ? PA.L("同向", "Aligned") : `<span class="sm-diff">${PA.L("相反", "Opposed")}</span>`}</td></tr>`).join('')}
          <tr><td><b class="mono">I</b> ${PA.L("整合度", "Integration")}</td><td class="mono">${ea.iScore}</td><td class="mono">${eb.iScore}</td><td></td></tr></tbody></table>
        <p class="sm-cmp-desc">${esc(c.desc)}</p>
        <p class="sm-note">${PA.L("关系类型按原版判定；契合度原版在区间内随机，这里按两人答卷固定为一个值。", "Relationship types follow the original. Compatibility scores, originally randomized within a range, are fixed here based on both sets of answers.")}</p>
      </div>`;
    }
  });
})();
