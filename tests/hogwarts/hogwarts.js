/* 第九册 · 分院之书。原版计分保留字符串舍入与稳定排序；只将并列随机源改为可复现种子。 */
(function () {
  'use strict';
  const D = PA.data('HOGWARTS_DATA'), Q = D.questions, H = D.houses;
  const KEY = 'pa.hogwarts.progress';
  let fresh = false;
  const esc = x => PA.ctx.esc(x);
  const name = i => PA.L(H[i].name, H[i].en);
  const imagePath = i => 'assets/img/hogwarts/' + (i == null ? 'Hogwartscrest' : H[i].img) + '.webp';
  const crest = i => `<img class="hw-crest" src="${esc(PA.ctx.asset(imagePath(i)))}" alt="${esc(i == null ? PA.L('霍格沃茨校徽', 'Hogwarts crest') : name(i))}">`;
  const palette = ['#7a1f1a', '#c99a2e', '#22365e', '#2f5a3c'];
  // 院色本身偏深，稀释后在米色纸上发灰；旗面淡彩另用一组更亮、更饱和的水彩色。
  const washes = ['#b8402f', '#dcae3a', '#3f6fb8', '#3f8a5a'];
  const houseStyle = i => `--house:${palette[i]};--wash:${washes[i]};--metal:#a9864a`;
  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roman = n => { let out = ''; [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, r]) => { while (n >= v) { out += r; n -= v; } }); return out; };
  // 全册共用三档排线与小图版；每次路由只放一份定义，形状自身裁切填充。
  const definitions = () => `<svg class="hw-defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
    <pattern id="hw-hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 6L6 0M5 7L7 5" fill="none" stroke="currentColor" stroke-width=".8"/></pattern>
    <pattern id="hw-dense" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 3L3 0M2 4L4 2" fill="none" stroke="currentColor" stroke-width=".8"/></pattern>
    <pattern id="hw-cross" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M0 4L4 0" fill="none" stroke="currentColor" stroke-width=".8"/></pattern>
    <symbol id="hw-wax" viewBox="0 0 24 90"><path fill="var(--paper)" d="M6 32Q12 29 18 32L18 82Q12 85 6 82Z"/><path fill="url(#hw-hatch)" d="M13 34L18 32V82L13 83Z"/><path d="M6 32Q12 36 18 32M6 35C8 34 7 47 10 46S11 37 13 38S14 53 16 51S17 38 18 38M12 32L11 27M8 67L8 78"/></symbol>
    <symbol id="hw-flame" viewBox="0 0 24 90"><path fill="var(--paper)" d="M12 7C14 14 19 18 15 24C10 29 5 22 9 16Z"/><path d="M12 20L12 24M4 13L2 10M20 13L22 10M3 21H0M21 21H24M12 3V0"/></symbol>
    <symbol id="hw-flourish" viewBox="0 0 160 30"><path d="M12 16H57M103 16H148M80 24C67 13 59 9 53 14S59 26 64 19C55 20 47 9 37 12M80 24C93 13 101 9 107 14S101 26 96 19C105 20 113 9 123 12M80 24C68 12 74 5 80 3C86 5 92 12 80 24ZM80 7V22"/><path fill="url(#hw-hatch)" d="M80 23Q63 7 58 8Q62 20 80 23ZM80 23Q97 7 102 8Q98 20 80 23Z"/></symbol>
    <symbol id="hw-frame" viewBox="0 0 600 800"><path d="M2 2H598V798H2ZM7 7H593V793H7"/><path fill="url(#hw-hatch)" d="M12 12H36L12 36ZM588 12H564L588 36ZM12 788H36L12 764ZM588 788H564L588 764Z"/></symbol>
    <symbol id="hw-hand" viewBox="0 0 40 24"><path fill="var(--paper)" d="M2 9L10 8L16 4L32 4Q38 5 32 7L23 8L28 10L28 17L21 20L11 17H2ZM10 8V17M16 9L23 8M18 11L26 12M18 14L26 15M3 11V15"/><path fill="url(#hw-hatch)" d="M2 13H10V17H2Z"/></symbol>
  </defs></svg>`;
  const flourish = () => `<svg class="hw-flourish hw-engraving" viewBox="0 0 160 30" aria-hidden="true"><use href="#hw-flourish"/></svg>`;
  const frame = () => `<svg class="hw-frame hw-engraving" viewBox="0 0 600 800" preserveAspectRatio="none" aria-hidden="true"><use href="#hw-frame"/></svg>`;
  // 帽尖折返，眉眼与开口都由布褶构成；帽檐下缘与补丁用密排线压暗。
  // 分院帽：生成的铜版线刻图，存为透明墨层，用作遮罩，以便随浅色/深色主题取墨色。
  // 选项线刻小插图：只给选项是具体事物的 16 道题配图（第 13、19 题是排序与行为，不配）。
  const ART = new Set([0, 1, 2, 7, 8, 9, 10, 11, 15, 16, 17, 22, 24, 25, 26, 27]);
  // 用普通 <img>：遮罩图按 CORS 方式取，和预取的普通请求不共用缓存，翻页时会先空白。
  const artSrc = (qi, i) => PA.ctx.asset(`assets/img/hogwarts/opt/q${String(qi + 1).padStart(2, '0')}-${qi === 24 ? String(i).padStart(2, '0') : i}.webp`);
  const shortText = t => /[\u4e00-\u9fff]/.test(t) ? t.length <= 12 : t.length <= 26;
  const hat = () => `<img class="hw-hat" src="${esc(PA.ctx.asset('assets/img/hogwarts/hat.webp'))}" alt="" decoding="async" draggable="false">`;
  const candle = (lit = false, skipped = false) => `<svg class="hw-candle-art hw-engraving" viewBox="0 0 24 90" aria-hidden="true"><use href="#hw-wax"/>${lit ? '<use href="#hw-flame"/>' : ''}${skipped ? '<path d="M3 65L21 49"/>' : ''}</svg>`;
  const flag = () => `<svg class="hw-flag-art hw-engraving" viewBox="0 0 200 420" preserveAspectRatio="none" aria-hidden="true">
    <path fill="var(--paper)" d="M15 16Q96 20 185 16L181 406L100 365L19 406Z"/>
    <path class="hw-wash" d="M23 23L178 25L174 390L102 355L25 391L28 294L21 221L26 133Z"/>
    <path class="hw-wash hw-wash-edge" d="M28 25L47 24L44 375L25 391ZM155 24L178 25L174 390L157 381Z"/>
    <path fill="url(#hw-hatch)" d="M15 16L31 18L34 391L19 406ZM164 18L185 16L181 406L169 397Z"/>
    <path fill="url(#hw-dense)" d="M15 16L21 17L25 400L19 406ZM179 17L185 16L181 406L176 402Z"/>
    <path d="M6 12H194M6 9V15M194 9V15M23 29L27 389L100 352L173 389L177 29M32 33Q100 36 168 33M38 31V44M161 31V44M44 354V370M157 354V370"/>
    <path stroke="var(--metal)" d="M36 47H164M37 338L100 330L163 338"/>
  </svg>`;
  const background = () => `<div class="hw-far" aria-hidden="true">${Array.from({ length: 10 }, () => candle(true)).join('')}</div>`;
  const shell = (html, house) => `<section class="hw" ${house == null ? '' : `data-house-theme="${house}" style="${houseStyle(house)}"`}>${definitions()}<div class="wrap">${background()}${html}</div></section>`;
  function glasses(ev, animated) {
    return `<div class="hw-glasses ${animated ? 'pouring' : 'still'}">${H.map((h, i) => {
      const level = 184 - Number(ev.scores[i]) * .63;
      return `<div class="hw-hourglass" style="${houseStyle(i)}"><div class="hw-glass"><svg class="hw-glass-art hw-engraving" viewBox="0 0 120 220" aria-hidden="true">
        <path fill="url(#hw-hatch)" d="M12 18H20V202H12ZM100 18H108V202H100Z"/>
        <path fill="var(--paper)" d="M27 29C27 70 42 91 56 105V115C42 129 27 150 27 191H93C93 150 78 129 64 115V105C78 91 93 70 93 29Z"/>
        <path class="hw-sand hw-wash" d="M29 189Q30 ${level + 9} 60 ${level}Q90 ${level + 9} 91 189Z"/>
        <path class="hw-sand" fill="url(#hw-dense)" d="M29 189Q30 ${level + 9} 60 ${level}Q90 ${level + 9} 91 189Z"/>
        <path d="M34 35Q35 75 58 99M86 35Q85 75 66 96M36 175Q38 145 54 130M84 175Q82 145 68 130M23 25H97M23 195H97"/>
        <path fill="url(#hw-cross)" d="M8 13H112V20H8ZM8 200H112V207H8Z"/>
      </svg>${animated ? `<canvas class="hw-gems" data-gems="${i}" width="120" height="220" aria-hidden="true"></canvas>` : ''}</div><b>${esc(name(i))}</b><p class="mono">${ev.scores[i]}%</p></div>`;
    }).join('')}</div>`;
  }
  // 粒子只用于揭晓：沙漏落满即停，纸屑最多十二片；离页仍可统一清除。
  function particles(canvas, mode, color, fill) {
    if (!canvas || typeof canvas.getContext !== 'function' || typeof requestAnimationFrame !== 'function') return () => {};
    const g = canvas.getContext('2d'); if (!g) return () => {};
    const w = canvas.width, h = canvas.height, start = performance.now();
    const ink = typeof getComputedStyle === 'function' ? getComputedStyle(canvas).color : '#1c1916';
    let frame = 0, dead = false;
    const stop = () => { dead = true; cancelAnimationFrame(frame); g.clearRect(0, 0, w, h); };
    const draw = now => {
      if (dead) return;
      const t = (now - start) / 1000, duration = mode === 'gems' ? 1.4 : 2.2;
      if (t >= duration) { stop(); return; }
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < (mode === 'gems' ? 20 : 12); i++) {
        const x = mode === 'gems' ? w / 2 + Math.sin(i * 7.3) * 3 : w * (.12 + i * .067) + Math.sin(t + i) * 12;
        const y = mode === 'gems' ? Math.min(110 + ((t * 85 + i * 19) % 80), 184 - fill * .63) : 25 + i % 4 * 35 + t * (40 + i * 3);
        g.globalAlpha = Math.min(1, (duration - t) * 2) * .7; g.fillStyle = i % 3 ? ink : color; g.strokeStyle = ink; g.lineWidth = .8;
        g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 2, y); g.lineTo(x, y + 3); g.lineTo(x - 2, y); g.closePath();
        if (mode === 'gems') g.fill(); else { g.stroke(); g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x + 1, y + 1); g.stroke(); }
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return stop;
  }
  const source = () => `<p class="hw-note">${PA.L('题目与算法来自 wizard-tool.com 的中文版，基于 wizardmore 的 Extended Sorting Hat Quiz，译文来自 Pottermore 中文。', 'Questions and scoring: wizard-tool.com Chinese edition, based on wizardmore’s Extended Sorting Hat Quiz; translation: Pottermore Chinese.')}</p>`;
  const count = answers => [...answers].filter(a => a !== '-').length;
  function validAnswers(s, minimum) {
    return typeof s === 'string' && s.length === 28 && /^[0-9a-e-]{28}$/.test(s) &&
      [...s].every((c, i) => c === '-' || parseInt(c, 36) < Q[i].o.length) && count(s) >= minimum;
  }
  function scoresOf(answers) {
    const scores = [0, 0, 0, 0];
    [...answers].forEach((a, i) => { if (a !== '-') Q[i].o[parseInt(a, 36)].p.forEach((v, j) => { scores[j] += v; }); });
    const total = scores.reduce((a, b) => a + b, 0);
    return scores.map(x => (x / total * 100).toFixed(1));
  }
  function evaluate(answers, tie) {
    const scores = scoresOf(answers);
    const ranking = scores.map((points, id) => ({ id, points })).sort((a, b) => b.points - a.points);
    const gap = parseFloat(ranking[0].points) - parseFloat(ranking[1].points);
    const allEqual = parseFloat(ranking[0].points) - parseFloat(ranking[3].points) === 0;
    const tied = gap === 0, sure = gap > 12;
    // 非全等时即使有三个学院并列，原版也只在前两个学院中选择。
    const index = tied ? (allEqual ? Math.floor(tie * 4) : Math.round(tie)) : 0;
    const id = ranking[index].id;
    return { scores, ranking, gap, tied, allEqual, id, house: H[id].name, sure, say: (sure ? '你属于' : '你或许属于') + H[id].name };
  }
  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + 'T00:00:00Z')) &&
      new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  }
  function pack(rec) { return [1, rec.answers, rec.tie === null ? -1 : Math.round(rec.tie * 1e6), rec.date]; }
  function unpack(a) {
    if (!Array.isArray(a) || a.length !== 4 || a[0] !== 1 || !validAnswers(a[1], 20) ||
        !Number.isInteger(a[2]) || a[2] < -1 || a[2] >= 1000000 || !validDate(a[3])) return null;
    const tie = a[2] === -1 ? null : a[2] / 1e6;
    // 并列必须携带随机数，否则无法还原当时的分院；非并列允许携带未使用的随机数。
    if (evaluate(a[1], 0).tied && tie === null) return null;
    return { answers: a[1], tie, date: a[3] };
  }
  function newProgress(seed) {
    return { version: 1, seed, order: Q.map((_, i) => i), answers: Q.map(() => null), skipped: Q.map(() => false), step: 0 };
  }
  function validProgress(st) {
    return !!st && st.version === 1 && typeof st.seed === 'string' && st.seed.length > 0 && st.seed.length <= 200 &&
      Array.isArray(st.order) && st.order.length === 28 && Array.from(st.order).every((v, i) => v === i) &&
      Array.isArray(st.answers) && st.answers.length === 28 && Array.from(st.answers).every((a, i) => a === null || (Number.isInteger(a) && a >= 0 && a < Q[i].o.length)) &&
      Array.isArray(st.skipped) && st.skipped.length === 28 && Array.from(st.skipped).every((v, i) => typeof v === 'boolean' && (!v || st.answers[i] === null)) &&
      Number.isInteger(st.step) && st.step >= 0 && st.step <= 28;
  }
  const encode = st => st.answers.map(a => a === null ? '-' : a.toString(36)).join('');
  function record(st, date) {
    const answers = encode(st);
    // 向下量化至六位小数，避免四舍五入得到 1，使全等时越过四院数组边界。
    const tie = evaluate(answers, 0).tied ? Math.floor(PA.ctx.seeded(st.seed + ':tie')() * 1e6) / 1e6 : null;
    return { answers, tie, date };
  }
  D.engine = { scoresOf, evaluate, newProgress, validProgress, record, validAnswers };
  function candles(st) {
    return `<header class="hw-sky"><div class="hw-candles" aria-hidden="true">${st.answers.map((a, i) => `<span class="hw-candle ${a !== null ? 'lit' : st.skipped[i] ? 'skipped' : ''} ${st.step === i ? 'current' : ''}">${candle(a !== null, st.skipped[i])}${st.step === i ? `<small>${i + 1}</small>` : ''}</span>`).join('')}</div><p role="status">${PA.L(`已答 ${st.answers.filter(a => a !== null).length} / 28 · 至少 20`, `Answered ${st.answers.filter(a => a !== null).length} / 28 · Minimum 20`)}</p></header>`;
  }
  const description = i => PA.L(H[i].desp, [
    'Courage, daring and generosity set Gryffindor apart.',
    'Hufflepuff values loyalty, honesty and patient hard work.',
    'The wise and learned find kindred minds in Ravenclaw.',
    'Slytherin offers friendship, alongside a determination to achieve one’s ends.'
  ][i]);
  const wording = ev => PA.L((ev.sure ? '你属于' : '你或许属于') + H[ev.id].name, (ev.sure ? 'You belong in ' : 'Perhaps you belong in ') + H[ev.id].en);
  // 简略模式：结果页顶部已有徽章和原站判词，下方只留介绍。
  function portrait(i, brief) {
    return `<article class="hw-portrait">${brief ? `<h2>${PA.L('关于', 'About ')}${esc(name(i))}</h2>` : `${crest(i)}<h2>${esc(name(i))}</h2><p>${esc(description(i))}</p>`}<small>${PA.L('非原站文案', 'Archive-written introduction')}</small><p>${esc(PA.L(H[i].intro, ['Founded by Godric Gryffindor. Scarlet and gold; lion; fire. Courage, daring and chivalry.', 'Founded by Helga Hufflepuff. Yellow and black; badger; earth. Loyalty, fairness and patience.', 'Founded by Rowena Ravenclaw. Blue and bronze; eagle; air. Wisdom, curiosity and originality.', 'Founded by Salazar Slytherin. Green and silver; serpent; water. Ambition, resourcefulness and determination.'][i]))}</p></article>`;
  }
  function bars(events, names) {
    // 朋友对照页没有本册主题，关键布局内联，避免依赖 body 的本册选择器。
    if (events.length === 1) {
      const ev = events[0];
      return H.map((h, i) => `<div class="hw-score" style="padding:12px 0;border-bottom:1px solid var(--rule)"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:8px"><b>${esc(name(i))}</b><span style="${ev.id === i ? 'font-weight:700' : 'color:var(--ink-2)'}">${ev.scores[i]}%${ev.id === i ? ' · ' + esc(PA.L('第一名', 'First')) : ''}</span></div><div style="height:10px;background:var(--rule-2);border-radius:8px;overflow:hidden"><i style="display:block;height:100%;width:${ev.scores[i]}%;background:${h.color}"></i></div></div>`).join('');
    }
    return H.map((h, i) => `<div class="hw-score" style="padding:14px 0;border-bottom:1px solid var(--rule)"><b>${esc(name(i))}</b><div style="display:grid;grid-template-columns:repeat(${events.length},minmax(0,1fr));gap:18px">${events.map((ev, j) => `<div style="min-width:0;${ev.id === i ? 'font-weight:700;' : ''}"><p style="overflow-wrap:anywhere;margin:6px 0 8px">${names ? esc(names[j]) + ' · ' : ''}${ev.scores[i]}% ${ev.id === i ? esc(PA.L('第一名', 'First')) : ''}</p><div style="height:10px;background:var(--rule-2);border-radius:8px;overflow:hidden"><i style="display:block;height:100%;width:${ev.scores[i]}%;background:${h.color}"></i></div></div>`).join('')}</div></div>`).join('');
  }
  function intro(view, ctx) {
    const st = ctx.kv.get(KEY), rec = ctx.db.me.results.hogwarts;
    view.innerHTML = shell(`<div class="hw-frontispiece">${frame()}<header class="hw-sky hw-entry"><p class="eyebrow">${PA.L('第 IX 册 · 人格档案馆', 'VOLUME IX · PERSONALITY ARCHIVE')}</p><div class="hw-bookplate">${hat()}${H.map((h, i) => `<a class="hw-corner corner-${i}" href="#/v/hogwarts/atlas" aria-label="${esc(name(i))}">${crest(i)}</a>`).join('')}</div>${flourish()}<h1>${PA.L('霍格沃茨分院仪式', 'The Hogwarts Sorting Ceremony')}</h1><p class="hw-subtitle">${PA.L('分院之书 · 在四种品格之间，读见自己', 'THE BOOK OF SORTING · READ YOURSELF IN FOUR HOUSES')}</p></header><div class="hw-register"><h2>${PA.L('请坐，分院帽在等你。', 'Take a seat. The Sorting Hat awaits.')}</h2><p class="hw-dropcap">${PA.L('循着自己的直觉作答，看看四个学院的特质如何在你身上相遇。共 28 题，可以跳过，至少完成 20 题后戴上分院帽；结果仅供参考。', 'Follow your instincts through 28 questions. You may skip questions; answer at least 20 to be sorted. Results are for reference.')}</p>${ctx.db.me.name ? '' : `<label class="hw-name"><span>${PA.L('入学者签名（写进档案卡）', 'Student signature (for your file card)')}</span><input id="sname" maxlength="24" autocomplete="given-name" placeholder="${PA.L('请在此签名', 'Sign here')}"></label>`}<button class="btn hw-start" id="hw-start">${PA.L('开始分院', 'Begin sorting')}</button><div class="hw-resume">${validProgress(st) ? `<a id="hw-resume" href="#/v/hogwarts/quiz">${PA.L('继续上次进度', 'Resume')}</a>` : ''}${rec ? `<a href="#/v/hogwarts/result">${PA.L('我的结果', 'My result')}</a>` : ''}</div><a class="hw-explore" href="#/v/hogwarts/atlas">${PA.L('先逛逛四学院 →', 'Explore the four houses first →')}</a></div></div>${source()}`);
    // 扉页先把第一题的插图取回来，开始作答时不留空白。
    if (typeof Image === 'function') Q[0].o.forEach((_, k) => { new Image().src = artSrc(0, k); });
    const takeName = () => { const n = view.querySelector('#sname'); if (n && n.value.trim()) { ctx.db.me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#hw-start').addEventListener('click', () => {
      takeName(); ctx.kv.set(KEY, newProgress(String(ctx.db.me.id) + ':' + Date.now() + ':' + Math.random().toString(36).slice(2)));
      fresh = false; location.hash = '#/v/hogwarts/quiz';
    });
    const resume = view.querySelector('#hw-resume'); if (resume) resume.addEventListener('click', takeName);
    const input = view.querySelector('#sname'); if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') view.querySelector('#hw-start').click(); });
  }

  function quiz(view, ctx) {
    const st = ctx.kv.get(KEY);
    if (!validProgress(st)) { location.hash = '#/v/hogwarts'; return; }
    let timer = null, turnTimer = null, stopped = false, turning = false;
    const cancel = () => { clearTimeout(timer); timer = null; };
    const persist = () => ctx.kv.set(KEY, st);
    ctx.onLeave(() => { stopped = true; cancel(); clearTimeout(turnTimer); document.removeEventListener('keydown', onKey); });
    function move(step) {
      cancel(); if (stopped || turning) return;
      const finish = () => { turning = false; if (stopped) return; st.step = step; persist(); draw(); window.scrollTo(0, 0); };
      if (ctx.fx === 'none' || reduced()) { finish(); return; }
      turning = true; view.querySelector('.hw-paper').classList.add('rolling');
      turnTimer = setTimeout(finish, 180);
    }
    function onKey(e) {
      if (e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || stopped || turning) return;
      if (e.key === 'ArrowLeft' && st.step > 0) { e.preventDefault(); move(st.step - 1); }
      if (e.key === 'ArrowRight' && st.step < 28 && st.answers[st.step] !== null) { e.preventDefault(); move(st.step + 1); }
      if (st.step >= 28) return;
      // 十至十五号可用零键及 Shift + 一至五；原生 Tab 与回车始终可用。
      const n = e.code && /^Digit[0-9]$/.test(e.code) ? Number(e.code.slice(5)) : /^[0-9]$/.test(e.key) ? Number(e.key) : -1;
      const pick = e.shiftKey && n >= 1 && n <= 5 ? n + 9 : n === 0 ? 9 : n - 1;
      if (n >= 0 && pick >= 0 && pick < Q[st.step].o.length) { e.preventDefault(); view.querySelectorAll('[data-answer]')[pick].click(); }
    }
    document.addEventListener('keydown', onKey);
    function submit() {
      cancel(); if (stopped || count(encode(st)) < 20) return;
      ctx.saveResult('hogwarts', record(st, ctx.today())); ctx.kv.del(KEY);
      fresh = true; stopped = true; location.hash = '#/v/hogwarts/result';
    }
    function draw() {
      const n = count(encode(st));
      if (st.step === 28) {
        view.innerHTML = shell(`<div id="hw-ceiling">${candles(st)}</div><div class="hw-paper"><h1 tabindex="-1">${PA.L('分院帽准备好了', 'The Sorting Hat is ready')}</h1><p>${n >= 20 ? PA.L('你的选择已经留在烛光里。', 'Your choices are recorded in candlelight.') : PA.L(`还差 ${20 - n} 题，请先补答。`, `Answer ${20 - n} more questions.`)}</p><div class="btn-row">${n >= 20 ? `<button class="btn" id="hw-submit">${PA.L('戴上分院帽', 'Wear the Sorting Hat')}</button>` : ''}${n < 28 ? `<button class="btn ghost" id="hw-missing">${PA.L('回到第一道未答题', 'First unanswered question')}</button>` : ''}<button class="btn ghost" id="hw-prev">${PA.L('上一题', 'Previous')}</button><a href="#/v/hogwarts">${PA.L('暂存离开', 'Save & leave')}</a></div></div>`);
        if (n >= 20) view.querySelector('#hw-submit').addEventListener('click', submit);
        if (n < 28) view.querySelector('#hw-missing').addEventListener('click', () => move(st.answers.indexOf(null)));
        view.querySelector('#hw-prev').addEventListener('click', () => move(27));
      } else {
        const q = Q[st.step], selected = st.answers[st.step], art = ART.has(st.step);
        const layout = art ? (q.o.every(o => shortText(PA.L(o.t, o.t))) ? ` has-art cards${q.o.length === 2 ? ' two' : ''}` : ' has-art rows') : '';
        const option = (o, i) => `<button class="hw-option ${selected === i ? 'sel' : ''}" data-answer="${i}" aria-pressed="${selected === i}"><svg class="hw-pointer hw-engraving" viewBox="0 0 40 24" aria-hidden="true"><use href="#hw-hand"/></svg><span class="mono">${roman(i + 1).toLowerCase()}</span>${art ? `<i class="hw-art" aria-hidden="true"><img src="${esc(artSrc(st.step, i))}" alt="" decoding="async" draggable="false"></i>` : ''}<span>${esc(PA.L(o.t, o.t))}</span><svg class="hw-ink" viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 4Q98 1 152 4T298 3M5 7Q158 4 293 6"/></svg></button>`;
        const options = q.o.length === 15 ? [PA.L('猫', 'Cats'), PA.L('猫头鹰', 'Owls'), PA.L('蟾蜍', 'Toads')].map((group, g) => `<fieldset class="hw-pets"><legend>${group} <small>${PA.L('本站分组', 'Archive grouping')}</small></legend><div class="hw-options pet-grid${layout}">${q.o.slice(g * 5, g * 5 + 5).map((o, j) => option(o, g * 5 + j)).join('')}</div></fieldset>`).join('') : `<div class="hw-options${layout}">${q.o.map(option).join('')}</div>`;
        view.innerHTML = shell(`<div id="hw-ceiling">${candles(st)}</div><div class="hw-paper hw-question-scroll"><div class="hw-hat-seat">${hat()}</div><p class="eyebrow">${PA.L(`问 ${roman(st.step + 1)}`, `QUESTION ${roman(st.step + 1)}`)}</p><h1 class="hw-question" tabindex="-1">${esc(PA.L(q.q, q.q))}</h1>${options}<p class="hw-keyhint">${PA.L('数字键选择 · ← → 翻页' + (q.o.length === 15 ? ' · 0 选 10，Shift + 1–5 选 11–15' : ''), 'Number keys to choose · ← → to turn' + (q.o.length === 15 ? ' · 0 for 10, Shift + 1–5 for 11–15' : ''))}</p><div class="hw-nav"><button class="btn ghost small" id="hw-prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L('上一题', 'Previous')}</button><button class="btn ghost small" id="hw-skip">${PA.L('跳过此题', 'Skip question')}</button><button class="btn small" id="hw-next" ${selected === null ? 'disabled' : ''}>${PA.L('下一题', 'Next')}</button><a href="#/v/hogwarts">${PA.L('暂存离开', 'Save & leave')}</a></div></div>`);
        // 预取下一题的插图，翻页时不留空白。
        if (ART.has(st.step + 1) && typeof Image === 'function') Q[st.step + 1].o.forEach((_, i) => { new Image().src = artSrc(st.step + 1, i); });
        // 点头结束后释放状态，允许同一题改选时再次反馈。
        view.querySelector('.hw-hat-seat').addEventListener('animationend', () => view.querySelector('.hw-hat-seat').classList.remove('nodding'));
        view.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => {
          if (stopped || turning) return;
          view.querySelector('.hw-hat-seat').classList.add('nodding');
          cancel(); st.answers[st.step] = Number(b.dataset.answer); st.skipped[st.step] = false; persist();
          ctx.markPick(view, 'answer', v => Number(v) === st.answers[st.step]);
          view.querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.answer) === st.answers[st.step])));
          view.querySelector('#hw-next').disabled = false;
          view.querySelector('#hw-ceiling').innerHTML = candles(st);
          timer = setTimeout(() => move(st.step + 1), ctx.ADVANCE_MS);
        }));
        view.querySelectorAll('[data-answer]').forEach((b, i) => {
          const tilt = () => view.querySelector('.hw-hat-seat').style.setProperty('--tilt', `${(i / Math.max(1, q.o.length - 1) - .5) * 13}deg`);
          const rest = () => view.querySelector('.hw-hat-seat').style.setProperty('--tilt', '0deg');
          b.addEventListener('pointerenter', tilt); b.addEventListener('focus', tilt);
          b.addEventListener('pointerleave', rest); b.addEventListener('blur', rest);
        });
        view.querySelector('#hw-prev').addEventListener('click', () => { if (st.step > 0) move(st.step - 1); });
        view.querySelector('#hw-next').addEventListener('click', () => { if (st.answers[st.step] !== null) move(st.step + 1); });
        view.querySelector('#hw-skip').addEventListener('click', () => { if (turning || stopped) return; st.answers[st.step] = null; st.skipped[st.step] = true; persist(); move(st.step + 1); });
      }
      view.querySelector('h1').focus({ preventScroll: true });
    }
    draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<header class="hw-sky"><h1>${PA.L('逛逛四学院', 'The four houses')}</h1><p>${PA.L('四面长旗，四种归属。点开院徽，读一读旗帜背后的故事。', 'Four banners, four ways to belong. Open a crest to read its story.')}</p></header><div class="hw-atlas">${H.map((h, i) => `<button class="hw-house hw-flag" data-house="${i}" style="${houseStyle(i)}">${flag()}${crest(i)}<span class="hw-house-no">${PA.L('学院', 'HOUSE')} ${['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][i]}</span><h2>${esc(name(i))}</h2><p>${esc(description(i))}</p></button>`).join('')}</div><div class="btn-row"><a class="btn" href="#/v/hogwarts">${PA.L('去分院', 'Go to sorting')}</a></div>${source()}`);
    let close = null;
    view.querySelectorAll('[data-house]').forEach(b => b.addEventListener('click', () => {
      if (close) close();
      close = ctx.modal(`<div class="hw-modal" style="${houseStyle(Number(b.dataset.house))}">${portrait(Number(b.dataset.house))}<button class="btn" data-close>${PA.L('合上图鉴', 'Close')}</button></div>`);
    }));
    ctx.onLeave(() => { if (close) close(); }); ctx.reveal(view);
  }
  function reveal(view, ctx, ev) {
    if (ctx.fx === 'none' || reduced()) { ctx.reveal(view); return; }
    const host = view.querySelector('#hw-reveal'), report = view.querySelector('#hw-report'), rich = ctx.fx === 'rich';
    host.innerHTML = `<div class="hw-ceremony ${rich ? 'rich' : 'lite'}"><p class="eyebrow">${PA.L('请安静，分院帽正在思考', 'Silence, the Sorting Hat is thinking')}</p>${glasses(ev, true)}${hat()}<p class="hw-speech" role="status" aria-live="off"></p><div class="hw-reveal-flags" aria-hidden="true">${H.map((h, i) => `<div class="hw-flag ${i === ev.id ? 'chosen' : ''}" style="${houseStyle(i)}">${flag()}${crest(i)}<b>${esc(name(i))}</b></div>`).join('')}</div><canvas class="hw-burst" width="800" height="500" aria-hidden="true"></canvas><button class="btn ghost" id="hw-skip-fx">${PA.L('跳过动效，查看结果', 'Skip to result')}</button></div>`;
    report.hidden = true;
    window.scrollTo(0, 0);
    const stops = [...host.querySelectorAll('[data-gems]')].map(c => particles(c, 'gems', palette[Number(c.dataset.gems)], Number(ev.scores[Number(c.dataset.gems)])));
    const timers = [], later = (ms, fn) => timers.push(setTimeout(fn, ms));
    let done = false;
    const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const changed = e => { if (e.matches) open(); };
    function clean() { timers.forEach(clearTimeout); stops.forEach(stop => stop()); if (reduce && reduce.removeEventListener) reduce.removeEventListener('change', changed); }
    function open() {
      if (done) return; done = true; clean(); host.innerHTML = ''; report.hidden = false;
      ctx.reveal(report); report.querySelector('h1').focus({ preventScroll: true });
    }
    const speech = PA.L('嗯……难办，非常难办……', 'Hmm… difficult. Very difficult…') + (ev.tied ? PA.L('两个学院都在等你……', 'Two houses await you…') : '') +
      PA.L(ev.sure ? `你属于${H[ev.id].name}！` : `也许……你属于${H[ev.id].name}。`, ev.sure ? `You belong in ${H[ev.id].en}!` : `Perhaps… ${H[ev.id].en}.`);
    [...speech].forEach((_, i) => later(1500 + i * (2900 / speech.length), () => { host.querySelector('.hw-speech').textContent = [...speech].slice(0, i + 1).join(''); }));
    // 节奏：台词先念到一半，长旗落下；念出学院名的同时那面旗展开，再停一拍进结果页。
    later(3400, () => {
      host.querySelector('.hw-ceremony').classList.add('banner-stage');
      host.querySelector('.hw-reveal-flags').classList.add('descend');
    });
    later(4600, () => { host.querySelector('.hw-reveal-flags').classList.add('chosen-open'); stops.push(particles(host.querySelector('.hw-burst'), 'burst', palette[ev.id], 0)); });
    later(7000, open);
    view.querySelector('#hw-skip-fx').addEventListener('click', open);
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', changed);
    ctx.onLeave(() => { done = true; clean(); host.innerHTML = ''; });
    if (reduce && reduce.matches) open();
  }
  function result(view, ctx, fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.hogwarts;
    if (!rec) { location.hash = '#/v/hogwarts'; return; }
    const ev = evaluate(rec.answers, rec.tie), animate = !friend && fresh; fresh = false;
    view.innerHTML = shell(`<div id="hw-reveal"></div><div id="hw-report"><header class="hw-sky hw-result-flag hw-flag" style="${houseStyle(ev.id)}">${flag()}${crest(ev.id)}<p>${esc(owner.name || PA.L('无名氏', 'Anonymous'))} · ${esc(rec.date)}</p><h1 tabindex="-1">${esc(name(ev.id))}</h1><h2>${esc(wording(ev))}</h2><p>${esc(description(ev.id))}</p></header><section class="hw-paper"><h2>${PA.L('四院占比', 'House percentages')}</h2>${glasses(ev, false)}<p class="hw-note">${PA.L('JK·罗琳曾说过，一个巫师可能具有多个学院的特质', 'J. K. Rowling has said a wizard may have traits from more than one house.')}</p></section><section class="hw-paper">${portrait(ev.id, true)}</section><div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(friend.id)}">${PA.L('与我对照', 'Compare with me')}</a>` : `<button class="btn" id="hw-share">${PA.L('分享结果图', 'Share image')}</button><a class="btn ghost" href="#/me">${PA.L('我的档案', 'My archive')}</a><a class="btn ghost" href="#/v/hogwarts">${PA.L('重新分院', 'Sort again')}</a>`}<a href="#/v/hogwarts/atlas">${PA.L('逛逛四学院', 'Explore the houses')}</a></div>${source()}</div>`, ev.id);
    const share = view.querySelector('#hw-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (animate && ctx.fx !== 'none') reveal(view, ctx, ev); else ctx.reveal(view);
  }
  PA.register({
    id: 'hogwarts', no: '09', title: PA.L('霍格沃茨', 'Hogwarts'), sub: PA.L('分院测试', 'Sorting Quiz'), color: '#a9864a',
    desc: PA.L('点亮礼堂的烛火，听分院帽说出你的学院。', 'Light the candles and let the Sorting Hat find your house.'),
    meta: PA.L('28 题 · 4 学院', '28 questions · 4 houses'), ready: true,
    route(view, parts, ctx) {
      // 外壳只有一个清理槽；在册内聚合，避免动画覆盖键盘或弹窗的清理。
      // 继承外壳的动态特效 getter，窗口与系统偏好变化后仍读取当前档位。
      const cleanups = [], local = Object.assign(Object.create(ctx), { onLeave: fn => cleanups.push(fn) });
      ctx.onLeave(() => {
        cleanups.forEach(fn => fn());
        if (typeof view.getAnimations === 'function') view.getAnimations({ subtree: true }).forEach(a => a.cancel());
      });
      if (parts[0] === 'quiz') return quiz(view, local);
      if (parts[0] === 'atlas') return atlas(view, local);
      if (parts[0] === 'result') return result(view, local, parts[1]);
      return intro(view, local);
    },
    stamp(rec) { const ev = evaluate(rec.answers, rec.tie); return { name: name(ev.id), code: ev.scores[ev.id] + '%' }; },
    share(rec) { const ev = evaluate(rec.answers, rec.tie); return { name: name(ev.id), code: H[ev.id].en + PA.L(ev.sure ? ' · 你属于这里' : ' · 你或许属于这里', ev.sure ? ' · you belong here' : ' · perhaps here'), tag: ev.ranking.map(r => PA.L(H[r.id].name, H[r.id].en[0]) + ' ' + ev.scores[r.id] + '%').join(PA.L('·', ' · ')), line: description(ev.id), img: imagePath(ev.id) }; },
    pack, unpack,
    compare(a, b, names) {
      const ea = evaluate(a.answers, a.tie), eb = evaluate(b.answers, b.tie);
      return `<div><h3 style="text-align:center">${ea.id === eb.id ? PA.L('同一学院', 'Same house') : esc(name(ea.id) + ' · ' + name(eb.id))}</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;text-align:center">${[ea, eb].map((ev, i) => `<div style="overflow-wrap:anywhere"><p>${esc(i ? names.them : names.me)}</p><b>${esc(name(ev.id))}</b></div>`).join('')}</div>${bars([ea, eb], [names.me, names.them])}</div>`;
    }
  });
})();
