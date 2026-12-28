/* ============================================================
   No.05 PhiType · 哲学坐标 —— 主题「哲学坐标纸」
   计分与类型拼接逐段移植自原版 calculateResults / getTypeName / composeTypeData（规则见 data.js 顶部）。
   题目顺序与原版一样每次随机，顺序存进进度里；档案里按原题号存答案，和顺序无关。
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('PHITYPE_DATA');
  const Q = D.questions;
  const N = Q.length;
  const DIMS = D.dims;
  const T = D.threshold;
  const PROGRESS_KEY = 'pa.phitype.progress';
  let freshCard = false; // 刚做完：结果页播放「落卡、测量、盖章归档」
  const SRC = PA.L('题库与类型文案来自 PhiType 原版（neuroxyz.cn，XyZ），仅供自用。', 'Questions and type descriptions adapted from the original PhiType by XyZ (neuroxyz.cn). For personal use only.');

  /* ---------- 计分 ---------- */
  // ans：按原题号排列的 1–5
  function scoresOf(ans) {
    const raw = [0, 0, 0, 0];
    Q.forEach((q, i) => { const r = (ans[i] - 3) * 2; raw[q.dim] += q.fwd ? r : -r; });
    return raw.map((r) => Math.min(100, Math.max(-100, Math.round((r / 32) * 100))));
  }
  const clarityOf = (s) => s.map((x) => (x > T ? 'pos' : x < -T ? 'neg' : 'neutral'));
  const signCode = (s, i) => (s >= 0 ? DIMS[i].pos.code : DIMS[i].neg.code);
  const GRAD = [['#0044cb', '#7b4ed6'], ['#00dc84', '#3667c1'], ['#8500dd', '#e04090'], ['#1a2980', '#943096'], ['#a7b816', '#ff52d1'], ['#004e21', '#2a9af5']];

  function evaluate(ans) {
    const scores = scoresOf(ans);
    const cl = clarityOf(scores);
    const codes = scores.map(signCode);
    const display = cl.map((c, i) => (c === 'neutral' ? 'N' : codes[i])).join('');
    const clear = cl.filter((c) => c !== 'neutral').length;
    const neutralIdx = cl.map((c, i) => (c === 'neutral' ? i : -1)).filter((i) => i >= 0);
    let type;
    if (clear === 0) type = Object.assign({ base: null }, D.neutralType);
    else if (clear === 4) type = Object.assign({ base: codes.join('') }, D.types[codes.join('')]);
    else {
      const traits = [], schools = [], thinkers = [], advice = [], descParts = [];
      cl.forEach((c, i) => {
        if (c === 'neutral') { descParts.push(DIMS[i].neutral); return; }
        const p = DIMS[i][c];
        descParts.push(p.desc); traits.push(p.trait); schools.push(p.schools); thinkers.push(p.thinkers); advice.push(p.advice);
      });
      const common = { traits, schools: schools.join(PA.L('、', ', ')), thinkers: thinkers.join(PA.L('、', ', ')), advice };
      if (clear === 3) {
        // 一条轴落在中立区：不替用户选边，呈现为相邻两型之间；分数不为 0 时注明略偏哪边
        const ni = neutralIdx[0], s = scores[ni];
        const pair = ['pos', 'neg'].map((side) => codes.map((c, i) => (i === ni ? DIMS[i][side].code : c)).join(''));
        const [A, B] = pair.map((c) => D.types[c]);
        const leanSide = s > 0 ? 'pos' : s < 0 ? 'neg' : null;
        const leanType = leanSide === 'pos' ? A : leanSide === 'neg' ? B : null;
        const scoreTxt = `${s > 0 ? '+' : ''}${s}`;
        const leanTxt = leanType
          ? PA.L(`分数 ${scoreTxt}，只略偏「${DIMS[ni][leanSide].label}」一点，还在中立区内`, `your score is ${scoreTxt}, only a slight lean toward ${DIMS[ni][leanSide].label}, still inside the neutral zone`)
          : PA.L('分数正好是 0', 'your score is exactly 0');
        type = Object.assign({ base: null, pair, lean: leanSide ? (leanSide === 'pos' ? 0 : 1) : null }, common, {
          name: PA.L(`${A.name}与${B.name}之间`, `Between ${A.name} and ${B.name}`),
          desc: PA.L(
            `在${DIMS[ni].name}这条轴上，你没有明显倾向（${leanTxt}），所以落在「${A.name}」（${pair[0]}）与「${B.name}」（${pair[1]}）两型之间。${DIMS[ni].neutral}「${A.name}」：${A.desc}「${B.name}」：${B.desc}`,
            `On the ${DIMS[ni].name} axis you have no clear leaning (${leanTxt}), so you sit between ${A.name} (${pair[0]}) and ${B.name} (${pair[1]}). ${DIMS[ni].neutral} ${A.name}: ${A.desc} ${B.name}: ${B.desc}`),
          color: `linear-gradient(90deg, ${A.color} 0%, ${B.color} 100%)`
        });
      } else {
        // 原版：codes 字符哈希挑一组渐变色
        const hash = codes.reduce((h, c) => h * 31 + c.charCodeAt(0), 0);
        const gc = GRAD[Math.abs(hash) % GRAD.length];
        type = Object.assign({ base: null }, common, {
          name: clear === 1 ? DIMS[cl.findIndex((c) => c !== 'neutral')][cl.find((c) => c !== 'neutral')].full
                            : (PA.lang === 'en'
                              ? cl.map((c, i) => (c === 'neutral' ? '' : DIMS[i][c].full)).filter(Boolean).join(' / ')
                              : cl.map((c, i) => (c === 'neutral' ? '' : DIMS[i][c].label)).join('') + PA.L('者', '')),
          desc: descParts.join(PA.L('', ' ')),
          color: `linear-gradient(135deg, ${gc[0]} 0%, ${gc[1]} 100%)`
        });
      }
    }
    return { scores, cl, codes, display, clear, neutralIdx, type };
  }
  const evalRec = (rec) => evaluate(rec.ans.split('').map(Number));
  const labelsOf = (ev) => ev.cl.map((c, i) => (c === 'neutral' ? PA.L('中立', 'Neutral') : DIMS[i][c].label));

  /* ---------- 组件 ---------- */
  // 十六型「思想静物」插画（百科全书图版风，Codex image_gen 生成，见 素材/PhiType插画/）；有中立轴的组合没有专属插画
  const artSrc = (code) => (D.types[code] ? `assets/img/phitype/${code}.webp` : '');
  const art = (code, cls = 'ph-art') => (artSrc(code) ? `<img class="${cls}" src="${PA.ctx.asset(artSrc(code))}" alt="" loading="lazy" decoding="async">` : '');
  const codeHTML = (ev, esc) => `<span class="ph-code">${ev.display.split('').map((c) => `<i class="${c === 'N' ? 'n' : ''}">${esc(c)}</i>`).join('')}</span>`;
  // 刻度尺：原版方向，正极（M/R/D/O）在左，负极在右；中间 ±10 为中立带
  function rails(list, esc) {
    return `<div class="ph-rails">${DIMS.map((d, i) => {
      const dots = list.map((x, k) => {
        const s = x.scores[i], pct = (100 - s) / 2;
        return `<i class="ph-dot ${k ? 'b' : 'a'}${Math.abs(s) <= T ? ' n' : ''}" style="left:${pct}%"></i>` +
          (list.length === 1 ? `<span class="ph-val mono" style="left:${Math.max(6, Math.min(94, pct))}%">${s > 0 ? '+' : ''}${s}</span>` : '');
      }).join('');
      return `<div class="ph-rail">
        <span class="ph-pole l"><b class="mono">${d.pos.code}</b>${esc(d.pos.label)}</span>
        <div class="ph-track"><i class="ph-band" style="left:${50 - T / 2}%;width:${T}%"></i>${[0, 25, 50, 75, 100].map((t) => `<i class="ph-tick" style="left:${t}%"></i>`).join('')}${dots}</div>
        <span class="ph-pole r">${esc(d.neg.label)}<b class="mono">${d.neg.code}</b></span>
      </div>`;
    }).join('')}</div>`;
  }

  // 二维坐标平面：两张，每张两维；左/上是正极（与刻度尺同向），灰色十字带是 ±10 中立区
  function plane(xi, yi, pts, esc) {
    const S = 240, C = 120, K = 1.04;
    const X = (s) => C - s * K, Y = (s) => C - s * K;
    const band = T * K;
    const q = (dx, dy) => {
      const a = DIMS[xi][dx > 0 ? 'neg' : 'pos'], b = DIMS[yi][dy > 0 ? 'neg' : 'pos'];
      return `<text x="${C + dx * 62}" y="${C + dy * 62 + 4}" text-anchor="middle" class="q">${PA.lang === 'en' ? `<tspan x="${C + dx * 62}" dy="-7">${esc(a.label)}</tspan><tspan x="${C + dx * 62}" dy="14">${esc(b.label)}</tspan>` : `${esc(a.label)}·${esc(b.label)}`}</text>`;
    };
    const grid = Array.from({ length: 9 }, (_, k) => k * 30).map((v) => `<line x1="${v}" y1="0" x2="${v}" y2="${S}"/><line x1="0" y1="${v}" x2="${S}" y2="${v}"/>`).join('');
    const dot = (p, k) => {
      const x = X(p.scores[xi]), y = Y(p.scores[yi]);
      return k === 0
        ? `<g class="me" style="--x:${(x - C).toFixed(1)}px;--y:${(y - C).toFixed(1)}px"><line class="gx" x1="${x}" y1="${C}" x2="${x}" y2="${y}"/><line class="gy" x1="${C}" y1="${y}" x2="${x}" y2="${y}"/><circle cx="${x}" cy="${y}" r="6"/></g>`
        : `<g class="fr"><circle cx="${x}" cy="${y}" r="5"/><text x="${x + 8}" y="${y + 4}">${esc([...p.name][0] || '?')}</text><title>${esc(p.name)}</title></g>`;
    };
    return `<figure class="ph-plane" data-rv><svg viewBox="-34 -22 308 284" role="img" aria-label="${esc(DIMS[xi].name)} × ${esc(DIMS[yi].name)}">
      <g class="grid">${grid}</g>
      <rect class="band" x="${C - band}" y="0" width="${band * 2}" height="${S}"/><rect class="band" x="0" y="${C - band}" width="${S}" height="${band * 2}"/>
      <line class="ax" x1="0" y1="${C}" x2="${S}" y2="${C}"/><line class="ax" x1="${C}" y1="0" x2="${C}" y2="${S}"/>
      ${q(-1, -1)}${q(1, -1)}${q(-1, 1)}${q(1, 1)}
      <text class="pl" x="-6" y="${C + 4}" text-anchor="end">${esc(DIMS[xi].pos.code)}</text><text class="pl" x="${S + 6}" y="${C + 4}">${esc(DIMS[xi].neg.code)}</text>
      <text class="pl" x="${C}" y="-8" text-anchor="middle">${esc(DIMS[yi].pos.code)}</text><text class="pl" x="${C}" y="${S + 16}" text-anchor="middle">${esc(DIMS[yi].neg.code)}</text>
      ${pts.slice(1).map((p) => dot(p, 1)).join('')}${dot(pts[0], 0)}
    </svg><figcaption>${esc(DIMS[xi].name)} × ${esc(DIMS[yi].name)}</figcaption></figure>`;
  }
  // 电脑端：坐标纸上跟随鼠标的十字准线和读数；离开本册自动移除
  function ensureCross() {
    if (PA.ctx.fx !== 'rich' || document.querySelector('.ph-cross')) return;
    const el = document.createElement('div');
    el.className = 'ph-cross'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i class="h"></i><i class="v"></i><span class="mono"></span>';
    document.body.appendChild(el);
    const lab = el.querySelector('span');
    const move = (e) => {
      if (document.body.dataset.vol !== 'phitype' || PA.ctx.fx !== 'rich') { el.remove(); removeEventListener('pointermove', move); return; }
      el.style.setProperty('--cx', e.clientX + 'px'); el.style.setProperty('--cy', e.clientY + 'px'); el.classList.add('on');
      lab.textContent = `x ${((e.clientX - innerWidth / 2) / 12).toFixed(1)}  y ${((innerHeight / 2 - e.clientY) / 12).toFixed(1)}`;
    };
    addEventListener('pointermove', move);
  }

  /* ---------- 页面：入口 ---------- */
  function shuffled(seed) {
    const rnd = PA.ctx.seeded(seed), ids = Q.map((q) => q.id);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return ids;
  }
  function atlasGrid(ev, ctx, mine = false) {
    const { esc } = ctx;
    return `<div class="ph-atlas">${Object.keys(D.types).map((c) => `<button data-type="${esc(c)}" class="${c === ev.codes.join('') && ev.clear === 4 ? 'cur' : ((ev.type && ev.type.pair) || []).includes(c) ? 'near' : ''}"><i class="ph-strip" style="background:${D.types[c].color}"></i>${art(c, 'ph-atlas-art')}<b class="mono">${esc(c)}</b><span>${esc(D.types[c].name)}</span>${mine && c === ev.codes.join('') ? `<small class="ph-atlas-you">${ctx.L('你', 'You')}</small>` : ''}</button>`).join('')}</div>`;
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.getAttribute('data-type'), ctx)));
  }

  function atlas(view, ctx) {
    const rec = ctx.db.me.results.phitype;
    const ev = rec ? evalRec(rec) : { codes: [], clear: 0 };
    view.innerHTML = `<section class="ph ph-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${ctx.L("No.05 · PhiType · 哲学坐标", "No.05 · PhiType · Philosophical Coordinates")}</div><h1>${ctx.L("图鉴", "Field Guide")}</h1><p>${ctx.L(`${Object.keys(D.types).length} 种类型 · 点开任一类型查看详情`, `${Object.keys(D.types).length} types · Select a type to explore`)}</p></header>
      ${atlasGrid(ev, ctx, true)}
      <div class="ph-atlas-actions"><a class="btn" href="#/v/phitype/${rec ? 'result' : ''}">${rec ? ctx.L("查看我的结果", "My Results") : ctx.L("开始测试", "Start")}</a><a class="ph-atlas-back" href="#/v/phitype">${ctx.L("返回", "Back")}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    const { esc } = ctx;
    const me = ctx.db.me, rec = me.results.phitype;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const done = prog && prog.answers ? Object.keys(prog.answers).length : 0;
    view.innerHTML = `
      <section class="ph ph-intro"><div class="wrap">
        <div class="ph-sheet">
          <div class="ph-sheet-h mono"><span>SHEET No.05 · PHILOSOPHICAL COORDINATES</span><span>1 : 1</span></div>
          <h1 class="ph-title">PhiType</h1>
          <p class="ph-sub">${ctx.L("哲学坐标", "Philosophical Coordinates")}</p>
          <p class="ph-lede">${ctx.L("三十二个命题，在四条坐标轴上落下你的位置：<br>世界是物质还是理念，知识来自理性还是经验，选择是被决定还是自由，人类的前景是光明还是黯淡。", "Thirty-two statements place you on four philosophical axes:<br>matter or mind, reason or experience, determinism or free will, and hope or doubt about humanity’s future.")}</p>
          ${me.name ? '' : `<input class="field" id="pname" maxlength="24" placeholder="${ctx.L('署名（写进档案卡）', 'Name for your file card')}">`}
          <div class="btn-row">
            <button class="btn" id="go">${rec ? ctx.L("重新落点", "Retake") : ctx.L("开始落点", "Find My Coordinates")}</button>
            <a class="ph-atlas-link" href="#/v/phitype/atlas">${ctx.L("先逛逛图鉴 →", "Browse the Field Guide →")}</a>
            ${done ? `<button class="btn ghost" id="resume">${ctx.L(`继续上次 · 已答 ${done} 题`, `Resume · ${done} answered`)}</button>` : ''}
            ${rec ? `<a class="btn ghost" href="#/v/phitype/result">${ctx.L('查看我的坐标', 'My Coordinates')} · ${esc(evalRec(rec).type.name)}</a>` : ''}
          </div>
          ${rails([{ scores: [0, 0, 0, 0] }], esc).replace(/<span class="ph-val[^<]*<\/span>/g, '').replace(/<i class="ph-dot[^>]*><\/i>/g, '')}
          <p class="ph-note">${ctx.L(`每条轴中间的灰带是「中立区」（±${T}）。四轴都清晰时是 16 种类型之一；有轴落在中立区时，按清晰的轴另行组合，共 81 种结果。`, `The gray band on each axis is the neutral zone (±${T}). Four clear leanings place you in one of 16 types. Neutral axes allow other combinations, for 81 possible results in all.`)}</p>
        </div>
        <p class="ph-src">${SRC}</p>
      </div></section>`;
    const takeName = () => { const n = view.querySelector('#pname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { order: shuffled(me.id + Date.now()), answers: {}, step: 0 });
      location.hash = '#/v/phitype/quiz';
    });
    const r = view.querySelector('#resume');
    if (r) r.addEventListener('click', () => { takeName(); location.hash = '#/v/phitype/quiz'; });
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.order) || st.order.length !== N) { location.hash = '#/v/phitype'; return; }
    const { esc } = ctx;
    let timer;
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);
    // 已答部分的四轴读数（未答的题按 0 计）：每答一题，对应那条轴上的点挪一下
    const liveScores = () => {
      const raw = [0, 0, 0, 0];
      Q.forEach((q) => { const a = st.answers[q.id]; if (a == null) return; const r = (a - 3) * 2; raw[q.dim] += q.fwd ? r : -r; });
      return raw.map((r) => Math.min(100, Math.max(-100, Math.round((r / 32) * 100))));
    };
    const livePct = (s) => (100 - s) / 2;
    // 坐标漂移条：答题前不标出本题属于哪条轴，免得引导作答；落定后那条轴闪一下
    const liveHTML = () => `<div class="ph-live" aria-hidden="true"><span class="ph-live-h mono">${ctx.L("你的坐标 · 随答题漂移", "Your coordinates · shifting as you answer")}</span>${DIMS.map((d, i) => {
      const s = liveScores()[i];
      return `<div data-d="${i}"><b class="mono">${d.pos.code}</b><span class="tr"><i class="band"></i><i class="pt" style="left:${livePct(s)}%"></i></span><b class="mono">${d.neg.code}</b></div>`;
    }).join('')}</div>`;
    function draw() {
      const id = st.order[st.step], q = Q[id], sel = st.answers[id];
      const n = Object.keys(st.answers).length;
      const oldLive = view.querySelector('.ph-live');
      view.innerHTML = `
        <section class="ph ph-quiz"><div class="wrap">
          <div class="ph-qhead mono"><span>${ctx.L('命题', 'Statement')} ${String(st.step + 1).padStart(2, '0')} / ${N}</span><span>${n} / ${N}</span></div>
          <div class="ph-prog">${st.order.map((x, i) => `<i class="${st.answers[x] != null ? 'on' : ''}${i === st.step ? ' cur' : ''}"></i>`).join('')}</div>
          <p class="ph-q">${esc(q.text)}</p>
          <div data-answers class="ph-ruler${sel != null ? ' set' : ''}" id="ruler" style="--pos:${sel != null ? (sel - 1) * 25 : 50}%">
            <div class="ph-rtrack" id="rtrack">${[0, 1, 2, 3, 4].map((k) => `<i class="ph-notch${sel === k + 1 ? ' on' : ''}" style="left:${k * 25}%"></i>`).join('')}<i class="ph-cursor"><b class="mono" id="rlab">${sel != null ? esc(D.likert[sel - 1]) : ''}</b></i></div>
            <div class="ph-stops">${D.likert.map((l, k) => `<button class="${sel === k + 1 ? 'sel' : ''}" data-v="${k + 1}" style="--at:${k * 25}%"><span class="mono">${k + 1}</span>${PA.lang === 'en' ? l.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join('') : k !== 2 ? `<span class="w">${esc(l.slice(0, 2))}</span><span class="w">${esc(l.slice(2))}</span>` : esc(l)}</button>`).join('')}</div>
          </div>
          ${liveHTML()}
          <div class="ph-qnav">
            <button class="btn ghost small" id="prev" ${st.step === 0 ? 'disabled' : ''}>${ctx.L("← 上一题", "← Previous")}</button>
            <span class="ph-hint">${ctx.L("拖动或点刻度 · 键盘 1–5 · ← → 翻页", "Drag or tap the scale · Keys 1–5 · ← → to navigate")}</span>
            <button class="btn small" id="next" ${sel != null ? '' : 'disabled'}>${st.step === N - 1 ? ctx.L("生成坐标", "See Results") : ctx.L("下一题 →", "Next →")}</button>
          </div>
        </div></section>`;
      view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.v)));
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#next').addEventListener('click', next);
      // 换题时保留上一题的坐标漂移条，点的位移动画才能接着放完
      if (oldLive) view.querySelector('.ph-live').replaceWith(oldLive);
      // 拖动游标：按档位一格一格吸附（每跨一档刻度弹一下），松手即落定。
      // 原先游标连续滑动、松手才跳到档位，尺子画着 100 条细刻度却只有 5 档，手上没有「咔哒」感。
      const track = view.querySelector('#rtrack'), ruler = view.querySelector('#ruler'), rlab = view.querySelector('#rlab');
      const notches = [...track.querySelectorAll('.ph-notch')];
      const at = (e) => { const r = track.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 4); };
      let shown = -1;
      const show = (k, feel) => {
        ruler.style.setProperty('--pos', k * 25 + '%'); rlab.textContent = D.likert[k];
        if (feel && k !== shown && shown >= 0) {
          if (ctx.fx !== 'none' && notches[k].animate) notches[k].animate([{ scale: '1 1.7' }, { scale: '1 1' }], { duration: 180, easing: 'ease-out' });
          if (navigator.vibrate) navigator.vibrate(6);
        }
        shown = k;
      };
      const rest = () => { ruler.classList.remove('hover'); const v = st.answers[id]; if (v != null) show(v - 1); shown = -1; };
      // 电脑端悬停：游标以虚影停在鼠标所指的那一档
      track.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || ruler.classList.contains('drag')) return; ruler.classList.add('hover'); show(at(e), false); });
      track.addEventListener('pointerleave', () => { if (!ruler.classList.contains('drag')) rest(); });
      track.addEventListener('pointerdown', (e) => {
        e.preventDefault(); track.setPointerCapture(e.pointerId); ruler.classList.add('drag'); ruler.classList.remove('hover');
        shown = -1; show(at(e), false);
        const mv = (ev) => show(at(ev), true);
        const up = (ev) => {
          track.removeEventListener('pointermove', mv); track.removeEventListener('pointerup', up); track.removeEventListener('pointercancel', up);
          ruler.classList.remove('drag');
          if (ev.type === 'pointercancel') return rest();
          pick(at(ev) + 1);
        };
        track.addEventListener('pointermove', mv); track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
      });
    }
    function pick(v) {
      const id = st.order[st.step];
      st.answers[id] = v; persist(); ctx.markPick(view, 'v', (x) => +x === v);
      const ruler = view.querySelector('#ruler');
      if (ruler) {
        ruler.classList.add('set'); ruler.classList.remove('hover'); ruler.style.setProperty('--pos', (v - 1) * 25 + '%'); view.querySelector('#rlab').textContent = D.likert[v - 1];
        ruler.querySelectorAll('.ph-notch').forEach((n, k) => n.classList.toggle('on', k === v - 1));
        // 落定：游标往下一压再弹回，刻度根部留下一枚墨点
        const cur = ruler.querySelector('.ph-cursor');
        if (ctx.fx !== 'none' && cur.animate) cur.animate([{ translate: '0 -7px' }, { translate: '0 2px', offset: 0.55 }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.3,.7,.4,1)' });
      }
      // 坐标漂移条：这一题所在的轴上，点挪到新位置并闪一下
      const live = view.querySelector('.ph-live'), d = Q[id].dim;
      if (live) {
        const sc = liveScores();
        live.querySelectorAll('[data-d]').forEach((row, i) => { row.querySelector('.pt').style.left = livePct(sc[i]) + '%'; row.classList.remove('moved'); if (i === d) { void row.offsetWidth; row.classList.add('moved'); } });
      }
      clearTimeout(timer); timer = setTimeout(next, ctx.ADVANCE_MS);
    }
    function prev() { clearTimeout(timer); if (st.step > 0) { st.step--; persist(); draw(); } }
    function next() {
      clearTimeout(timer);
      if (st.answers[st.order[st.step]] == null) return;
      if (st.step < N - 1) { st.step++; persist(); draw(); window.scrollTo(0, 0); return; }
      const miss = st.order.findIndex((x) => st.answers[x] == null);
      if (miss >= 0) { st.step = miss; persist(); draw(); ctx.toast(ctx.L(`第 ${miss + 1} 题还没答`, `Statement ${miss + 1} is still unanswered`)); return; }
      const ans = Q.map((q) => st.answers[q.id]);
      ctx.saveResult('phitype', { code: evaluate(ans).display, ans: ans.join(''), date: ctx.today() });
      ctx.kv.del(PROGRESS_KEY);
      document.removeEventListener('keydown', onKey);
      freshCard = true;
      location.hash = '#/v/phitype/result';
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (/^[1-5]$/.test(e.key)) pick(Number(e.key));
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); });
    draw();
  }

  /* ---------- 弹层：16 型 ---------- */
  function typeModal(code, ctx) {
    const { esc } = ctx, t = code === 'NNNN' ? D.neutralType : D.types[code];
    ctx.modal(`<div class="ph ph-modal"><i class="ph-strip" style="background:${t.color}"></i>
      ${art(code, 'ph-modal-art')}<div class="eyebrow">${esc(code)}</div><h4>${esc(t.name)}</h4>
      <p>${esc(t.desc)}</p>
      <p class="ph-meta"><b>${ctx.L("流派", "Schools")}</b>${esc(t.schools)}</p><p class="ph-meta"><b>${ctx.L("思想家", "Thinkers")}</b>${esc(t.thinkers)}</p>
      <button class="btn ghost small" data-close>${ctx.L("关闭", "Close")}</button></div>`);
  }

  /* ---------- 页面：结果 ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.phitype;
    if (!rec) { location.hash = '#/v/phitype'; return; }
    const ev = evalRec(rec), t = ev.type;
    const others = fr
      ? [{ id: null, name: ctx.db.me.name || ctx.L("我", "Me"), rec: ctx.db.me.results.phitype }].filter((x) => x.rec)
      : ctx.db.friends.filter((f) => f.results.phitype).map((f) => ({ id: f.id, name: f.name, rec: f.results.phitype }));
    const list = (arr) => `<ul class="ph-list">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

    const fresh = freshCard && !fr; freshCard = false;
    const pts = [{ name: owner.name || ctx.L("我", "Me"), scores: ev.scores }].concat(others.map((o) => ({ name: o.name, scores: evalRec(o.rec).scores })));
    view.innerHTML = `
      <section class="ph ph-result${fresh ? ' fresh' : ''}"><div class="wrap">
        <article class="ph-card">
          <div class="ph-filed" aria-hidden="true"><b>${ctx.L("已归档", "FILED")}</b><span class="mono">FILED · ${esc(rec.date)}</span></div>
          <i class="ph-strip" style="background:${t.color}"></i>
          <div class="ph-card-h mono"><span>${ctx.L("PHITYPE · 索引卡", "PHITYPE · INDEX CARD")}</span><span>${esc(owner.name || ctx.L("无名", "Unnamed"))} · ${esc(rec.date)}</span></div>
          <div class="ph-id${ev.clear === 4 ? ' has-art' : ev.type.pair ? ' has-art twin' : ''}"><div>
          ${codeHTML(ev, esc)}
          <h1 class="ph-name">${esc(t.name)}</h1>
          <p class="ph-combo">${labelsOf(ev).map(esc).join(' · ')}</p>
          </div>${ev.clear === 4 ? art(ev.codes.join(''), 'ph-card-art') : ev.type.pair ? `<div class="ph-twin">${ev.type.pair.map((c, k) => `<figure class="${ev.type.lean === k ? 'lean' : ''}">${art(c, 'ph-card-art')}<figcaption class="mono">${esc(c)}</figcaption></figure>`).join('')}</div>` : ''}</div>
          <div class="ph-rails-wrap">${rails([ev], esc)}</div>
          <p class="ph-note">${ctx.L(`分数范围 ±100；正值靠左（${DIMS.map((d) => d.pos.label).join(' / ')}），负值靠右；落在灰带（±${T}）记为中立 N。`, `Scores range from −100 to +100. Positive scores lean left (${DIMS.map((d) => d.pos.label).join(' / ')}); negative scores lean right. Scores in the gray band (±${T}) are neutral, marked N.`)}</p>
        </article>

        <section class="ph-sec" data-rv><h3 class="ph-h"><span class="mono">§0</span>${ctx.L("坐标平面", "Coordinate Planes")}</h3>
          <div class="ph-planes">${plane(0, 1, pts, esc)}${plane(2, 3, pts, esc)}</div>
          <p class="ph-note">${ctx.L('每张平面放两维；左、上是正极，灰色十字带是中立区。', 'Each plane shows two axes. Positive scores go left and up; the gray cross marks the neutral zone. ')}${pts.length > 1 ? ctx.L("空心点是档案里的朋友（标名字首字）。", "Hollow dots show friends in your archive, labeled with their first initial.") : ctx.L("导入朋友的档案后，他们也会出现在这里。", "Import your friends’ files to see them here too.")}</p></section>

        <section class="ph-sec" data-rv><h3 class="ph-h"><span class="mono">§1</span>${ctx.L("类型描述", "Your Type")}</h3>
          ${(PA.lang === 'en' ? [t.desc] : t.desc.split('。').filter((x) => x.trim()).map((x) => x.trim() + '。')).map((x) => `<p class="ph-p">${esc(x)}</p>`).join('')}</section>

        ${t.traits.length ? `<section class="ph-sec ph-grid" data-rv>
          <div><h3 class="ph-h"><span class="mono">§2</span>${ctx.L("核心特征", "Core Traits")}</h3>${list(t.traits)}</div>
          <div><h3 class="ph-h"><span class="mono">§3</span>${ctx.L("建议", "Suggestions")}</h3>${list(t.advice)}</div></section>` : ''}

        <section class="ph-sec ph-grid" data-rv>
          <div><h3 class="ph-h"><span class="mono">§${t.traits.length ? 4 : 2}</span>${ctx.L("相关流派", "Related Schools")}</h3><p class="ph-p">${esc(t.schools)}</p></div>
          <div><h3 class="ph-h"><span class="mono">§${t.traits.length ? 5 : 3}</span>${ctx.L("代表思想家", "Key Thinkers")}</h3><p class="ph-p">${esc(t.thinkers)}</p></div></section>

        ${ev.neutralIdx.length ? `<section class="ph-sec" data-rv><h3 class="ph-h"><span class="mono">N</span>${ev.clear ? ctx.L("倾向性说明", "About Your Leanings") : ctx.L("全维度中立", "Neutral on All Four Axes")}</h3>
          <ul class="ph-list">${ev.neutralIdx.map((i) => `<li><b>${esc(DIMS[i].name)}</b>${ctx.L('：', ': ')}${esc(DIMS[i].neutral)}</li>`).join('')}</ul>
          ${ev.clear ? `<p class="ph-note">${ev.clear === 3 ? ctx.L(`中立的那条轴不替你选边：结果同时给出相邻的 ${esc(ev.type.pair.join(' 与 '))} 两型，核心特征、流派与思想家只取三条清晰的轴。`, `The neutral axis is not forced to one side: both neighbouring types, ${esc(ev.type.pair.join(' and '))}, are shown, and traits, schools and thinkers come from your three clear axes.`) : ctx.L("清晰的维度不足三个，类型由各维度的文案拼接而成（原版做法）。", "With fewer than three clear leanings, your type combines the descriptions of the individual axes, following the original method.")}</p>` : ''}</section>` : ''}

        <section class="ph-sec" data-rv><details class="pa-fold"><summary><h3><span class="mono">§</span>${ctx.L("十六种四维清晰类型", "16 Types with Four Clear Leanings")}</h3><small>16</small></summary>
          ${atlasGrid(ev, ctx)}
          <p class="ph-note">${ctx.L(`另有一种全维度中立的「${esc(D.neutralType.name)}」（NNNN）。`, `There is also a type that is neutral on every axis: ${esc(D.neutralType.name)} (NNNN). `)}${ev.clear < 4 && ev.clear >= 3 ? ctx.L("两个虚线框是你所在的两型。", "The two dashed outlines mark the types you sit between.") : ''}</p></details></section>

        ${others.length ? `<section class="ph-sec" data-rv><h3 class="ph-h"><span class="mono">§</span>${ctx.L("档案里的其他坐标", "Other Coordinates in Your Archive")}</h3><div class="ph-fr">${others.map((o) => {
          const e2 = evalRec(o.rec), same = ev.cl.filter((c, i) => c === e2.cl[i]).length;
          const href = fr ? `#/friend/${encodeURIComponent(fr.id)}` : `#/friend/${encodeURIComponent(o.id)}`;
          return `<a href="${href}"><span>${esc(o.name)} <span class="ph-mute">· ${esc(e2.display)} ${esc(e2.type.name)}</span></span><span class="mono ph-mute">${ctx.L('同位', 'Match')} ${same}/4</span></a>`;
        }).join('')}</div></section>` : ''}

        <div class="btn-row ph-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${ctx.L("与我对照", "Compare with Me")}</a><a class="btn ghost" href="#/friends">${ctx.L("返回朋友档案", "Back to Friends")}</a>`
               : `<button class="btn" id="share">${ctx.L("分享我的档案", "Share My File")}</button><a class="btn ghost" href="#/v/phitype">${ctx.L("重新落点", "Retake")}</a><a class="btn ghost" href="#/me">${ctx.L("查看档案卡", "View File Card")}</a>`}
        </div>
        <p class="ph-src">${SRC}</p>
      </div></section>`;
    view.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.dataset.type, ctx)));
    const s = view.querySelector('#share');
    if (s) s.addEventListener('click', ctx.openShare);
    ctx.reveal(view);
  }

  window.PHITYPE_EVAL = evaluate; // 供核对脚本使用

  /* ---------- 注册 ---------- */
  // 中文印章最多六字；英文保留完整单词，由本册 CSS 调整字号；一轴中立时印「两型之间」。
  const stampName = (ev) => {
    if (ev.type.pair) return PA.L('两型之间', 'Between Two Types');
    if (PA.lang === 'en') return ev.type.name;
    const s = ev.type.name;
    return [...s].length > 6 ? [...s].slice(0, 6).join('') : s;
  };
  PA.register({
    id: 'phitype', no: '05', title: 'PhiType', sub: PA.L('哲学坐标', 'Philosophical Coordinates'),
    desc: PA.L('唯物与理念、理性与经验、决定与自由、乐观与悲观，在四条坐标轴上落点。', 'Find your position on four axes: matter and mind, reason and experience, determinism and freedom, optimism and pessimism.'),
    meta: PA.L(`${N} 题 · 81 种组合`, `${N} questions · 81 combinations`), color: '#8A6428', ready: true,
    stamp: (rec) => ({ name: stampName(evalRec(rec)), code: rec.code }),
    share: (rec) => { const t = evalRec(rec).type; return { name: t.name, code: rec.code, tag: (t.thinkers || '').split(PA.L('、', ', ')).slice(0, 2).join(' · '), line: PA.lang === 'en' ? ((t.desc || '').match(/^.*?[.!?](?=\s|$)/) || [t.desc || ''])[0] : (t.desc || '').split('。')[0] + '。', img: evalRec(rec).clear === 4 ? artSrc(evalRec(rec).codes.join('')) : '' }; }, // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      ensureCross();
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    // 档案码：显示代号、32 位答卷（按原题号）、日期；代号由答卷重算并核对
    pack: (r) => [r.code, r.ans, r.date],
    dims: (r) => evalRec(r).scores.map((x) => x / 100), // 高维档案用：各轴 -1..1
    axes: () => DIMS.map((d) => ({ name: d.name, pos: d.pos.label, neg: d.neg.label })),
    corner: (sg) => { const code = sg.map((s, i) => signCode(s, i)).join(''); return { code, name: D.types[code].name }; },
    unpack(a) {
      if (!Array.isArray(a) || typeof a[1] !== 'string' || !new RegExp(`^[1-5]{${N}}$`).test(a[1])) return null;
      const rec = { code: a[0], ans: a[1], date: /^\d{4}-\d{2}-\d{2}$/.test(a[2]) ? a[2] : '' };
      return evalRec(rec).display === a[0] ? rec : null;
    },
    compare(ra, rb, names) {
      const ctx = PA.ctx, { esc } = ctx;
      const ea = evalRec(ra), eb = evalRec(rb);
      const same = ea.cl.filter((c, i) => c === eb.cl[i]).length;
      const dist = Math.round(ea.scores.reduce((s, x, i) => s + Math.abs(x - eb.scores[i]), 0) / 4);
      return `<div class="ph ph-cmp">
        <div class="ph-cmp-top">
          <div><span class="eyebrow">${esc(names.me)}</span>${codeHTML(ea, esc)}<span>${esc(ea.type.name)}</span></div>
          <div class="mid"><b class="mono">${same}/4</b><span>${ctx.L("维度同位", "Matching axes")}</span><span class="ph-mute">${ctx.L(`平均相距 ${dist}`, `Avg. distance ${dist}`)}</span></div>
          <div><span class="eyebrow">${esc(names.them)}</span>${codeHTML(eb, esc)}<span>${esc(eb.type.name)}</span></div>
        </div>
        <div class="legend"><span><i class="a"></i>${esc(names.me)}</span><span><i class="b"></i>${esc(names.them)}</span></div>
        ${rails([ea, eb], esc)}
        <table class="ph-cmp-t"><tbody>${DIMS.map((d, i) => `<tr><td>${esc(d.name)}</td><td class="mono">${ea.scores[i] > 0 ? '+' : ''}${ea.scores[i]}</td><td class="mono">${eb.scores[i] > 0 ? '+' : ''}${eb.scores[i]}</td><td>${ea.cl[i] === eb.cl[i] ? ctx.L("同位", "Match") : `<span class="ph-diff">${ctx.L('不同', 'Different')}</span>`}</td></tr>`).join('')}</tbody></table>
        <p class="ph-note">${ctx.L("「同位」指两人在这一维同属一极或同为中立；平均相距是四维分数差的平均（满分 200）。", "An axis matches when you lean toward the same pole or are both neutral. Average distance is the mean difference between your scores across all four axes (out of 200).")}</p>
      </div>`;
    }
  });
})();
