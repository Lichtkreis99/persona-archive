/* ============================================================
   No.04 AITI · 科技未来观 —— 主题「未来观测站」
   计分规则见 data.js 顶部：原站在服务器上算分，这里由原站附带的 9 个大模型样本反推，全部吻合。
   不做：类型占比（需要原站服务器统计）、分享海报、答题计时与上报。
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('AITI_DATA');
  const Q = D.questions;
  const N = Q.length;
  const DIMS = D.dims;
  const TYPES = D.types;
  const PROGRESS_KEY = 'pa.aiti.progress';
  let fresh = false;    // 刚交卷：结果页先放雷达锁定过场，回看/看朋友时不放
  let justIdx = -1;     // 刚答完的题号，波形上那一根尖峰从零长出来
  const SRC = PA.L("题库、类型文案、插画与大模型样本来自 AITI 原站（aiti.lyihub.com，林亦LYi），仅供自用。", "Questions, type descriptions, illustrations, and model responses come from the original AITI site (aiti.lyihub.com, by LYi). For personal use only.");

  /* ---------- 计分 ---------- */
  // answers：长度 20 的数组，值 −3…+3
  function evaluate(answers) {
    const axes = DIMS.map((d) => {
      const qs = Q.map((q, i) => [q, i]).filter(([q]) => q.axis === d.id);
      const raw = -qs.reduce((s, [q, i]) => s + answers[i] * q.weight, 0);
      const score = Math.round((raw / (qs.length * 3)) * 100);
      const primaryPercent = Math.round(50 - score / 2);
      const pole = score > 0 ? 'secondary' : 'primary';
      return { id: d.id, raw, score, primaryPercent, secondaryPercent: 100 - primaryPercent, pole, code: d.code[pole], label: d.labels[pole] };
    });
    return { axes, code: axes.map((a) => a.code).join('') };
  }
  // 原站前端 qx()：每维相似度 = round(100 − |分差| / 2)，取平均
  const MODELS = D.models.map((m) => {
    const ans = Q.map((q) => { const a = m.answers.find((x) => x[0] === q.id); return a ? a[1] : 0; });
    return Object.assign({}, m, { ev: evaluate(ans) });
  });
  function matchModels(ev, n = 3) {
    return MODELS.map((m) => {
      const per = ev.axes.map((a, i) => Math.max(0, Math.min(100, Math.round(100 - Math.abs(a.score - m.ev.axes[i].score) / 2))));
      return { m, per, sim: Math.round(per.reduce((s, x) => s + x, 0) / per.length) };
    }).sort((a, b) => b.sim - a.sim).slice(0, n);
  }

  /* 记录：ans 为 20 位数字串（答案 +3 后的 0–6），open 为选填题答案 */
  const decode = (s) => s.split('').map((c) => Number(c) - 3);
  const evalRec = (rec) => evaluate(decode(rec.ans));
  const img = (code) => PA.ctx.asset(`assets/img/aiti/${code}.webp`);
  const codeHTML = (code, esc) => `<span class="ai-code">${code.split('').map((c, i) => `<i style="--dc:${DIMS[i].color}">${esc(c)}</i>`).join('')}</span>`;

  /* ---------- 四维倾向条 ---------- */
  function bar(d, a, b, names) {
    const pct = (x) => x.primaryPercent; // 条从左（主极）往右（次极）
    const mk = (x, cls) => `<i class="ai-mark ${cls}" style="left:${100 - pct(x)}%"></i>`;
    const n = (v) => `<span class="ai-n" data-n="${v}">${v}</span>`;
    const tie = !b && a.score === 0; // 打平时两边都不高亮，代号仍按原站规则取主极
    return `<div class="ai-bar" style="--dc:${d.color}">
      <div class="ai-bar-h"><span class="${!b && !tie && a.pole === 'primary' ? 'on' : ''}"><b class="mono">${d.code.primary}</b> ${d.labels.primary} ${b ? '' : n(a.primaryPercent) + '%'}</span>
        <span class="ai-bar-n">${d.name}</span>
        <span class="${!b && a.pole === 'secondary' ? 'on' : ''}">${b ? '' : n(a.secondaryPercent) + '% '}${d.labels.secondary} <b class="mono">${d.code.secondary}</b></span></div>
      <div class="ai-track">${b ? '' : `<i class="ai-fill ${a.pole === 'primary' ? 'p' : 's'}" style="${a.pole === 'primary' ? `right:50%;width:${a.primaryPercent - 50}%` : `left:50%;width:${a.secondaryPercent - 50}%`}"></i>`}<i class="ai-mid"></i>${mk(a, 'a')}${b ? mk(b, 'b') : ''}</div>
      ${names ? '' : `<p class="ai-bar-d">${tie ? PA.L(`两边势均力敌，按原站规则记为「${d.labels.primary}」（${d.code.primary}）。`, `Evenly split; scored as ${d.labels.primary} (${d.code.primary}) by the original rule. `) : ''}${a.pole === 'primary' ? d.poles.primary : d.poles.secondary}</p>`}
    </div>`;
  }

  /* ---------- 答题进度：示波器波形 ----------
     每答一题多一根尖峰：同意朝上、不同意朝下，高度 = 程度，颜色 = 该题所属维度。 */
  function waveHTML(answers, step) {
    const W = 10, H = 44, mid = H / 2;
    const bars = answers.map((v, i) => {
      const x = i * W + 3;
      if (v == null) return `<rect x="${x + 1.5}" y="${mid - .5}" width="1" height="1" class="dot"/>`;
      const h = Math.max(2, (Math.abs(v) / 3) * (mid - 4));
      return `<rect x="${x}" y="${v >= 0 ? mid - h : mid}" width="4" height="${h}" rx="1" fill="${DIMS.find((d) => d.id === Q[i].axis).color}" class="${v >= 0 ? 'up' : 'dn'}${i === justIdx ? ' just' : ''}"/>`;
    }).join('');
    const cx = Math.min(step, answers.length - 1) * W + 5;
    return `<div class="ai-wave"><svg viewBox="0 0 ${answers.length * W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${answers.length * W}" y1="${mid}" y2="${mid}" class="base"/>${bars}${step < answers.length ? `<rect x="${cx - 5}" y="0" width="${W}" height="${H}" class="cur"/>` : ''}</svg></div>`;
  }
  /* 点选时从圆点扩散的信号环（挂在 body 上，换题重绘不会打断） */
  function ping(btn, color, rich) {
    const r = btn.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'ai-ping';
    el.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--pc:${color}`;
    el.innerHTML = rich ? '<i></i><i></i><i></i>' : '<i></i>';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  /* ---------- 页面：入口 ---------- */
  function atlasGrid(ev, ctx, mine = false) {
    const { esc } = ctx;
    return `<div class="ai-atlas">${Object.keys(TYPES).map((c) => `<button data-type="${esc(c)}" class="${c === ev.code ? 'cur' : ''}"><img src="${img(c)}" alt="" loading="lazy" decoding="async"><b class="mono">${esc(c)}</b><span>${esc(TYPES[c].name)}</span>${mine && c === ev.code ? `<small class="ai-atlas-you">${ctx.L('你', 'You')}</small>` : ''}</button>`).join('')}</div>`;
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.getAttribute('data-type'), ctx)));
  }

  function atlas(view, ctx) {
    const rec = ctx.db.me.results.aiti;
    const ev = rec ? evalRec(rec) : { code: '' };
    view.innerHTML = `<section class="ai ai-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${PA.L("No.04 · AITI · 科技未来观", "No.04 \u00b7 AITI \u00b7 Visions of the Tech Future")}</div><h1>${PA.L("图鉴", "Field Guide")}</h1><p>${ctx.L(`${Object.keys(TYPES).length} 种类型 · 点开任一类型查看详情`, `${Object.keys(TYPES).length} types · Select one to explore`)}</p></header>
      ${atlasGrid(ev, ctx, true)}
      <div class="ai-atlas-actions"><a class="btn" href="#/v/aiti/${rec ? 'result' : ''}">${rec ? PA.L("查看我的结果", "My Results") : PA.L("开始测试", "Start Test")}</a><a class="ai-atlas-back" href="#/v/aiti">${PA.L("返回", "Back")}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    const { esc } = ctx;
    const me = ctx.db.me, rec = me.results.aiti;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const done = prog && Array.isArray(prog.answers) ? prog.answers.filter((x) => x != null).length : 0;
    view.innerHTML = `
      <section class="ai ai-intro"><div class="wrap">
        <div class="ai-obs">
          <div class="ai-obs-h"><span class="mono">AITI · FUTURE OUTLOOK STATION</span><span class="mono">No.04</span></div>
          <h1 class="ai-title">AITI</h1>
          <p class="ai-sub">${PA.L("科技未来观测试", "Visions of the Tech Future")}</p>
          <p class="ai-lede">${PA.L("AI 有自我意识吗？AGI 会到来吗？<br>二十个判断，测出你站在硅基降临派和碳基捍卫者之间的哪个刻度。", "Is AI self-aware? Will AGI arrive?<br>Twenty questions to place you between Silicon Believer and Humanity's Defender.")}</p>
          ${me.name ? '' : `<input class="field" id="aname" maxlength="24" placeholder="${ctx.L('观测员代号（写进档案卡）', 'Observer alias (for your file card)')}">`}
          <div class="btn-row">
            <button class="btn" id="go">${rec ? PA.L("重新观测", "Observe Again") : PA.L("开始观测", "Start Observing")}</button>
            <a class="ai-atlas-link" href="#/v/aiti/atlas">${PA.L("先逛逛图鉴 →", "Browse the Field Guide \u2192")}</a>
            ${done ? `<button class="btn ghost" id="resume">${ctx.L(`继续上次 · 已答 ${done} 题`, `Resume · ${done} answered`)}</button>` : ''}
            ${rec ? `<a class="btn ghost" href="#/v/aiti/result">${ctx.L('查看我的报告', 'My Report')} · ${esc(TYPES[rec.code].name)}</a>` : ''}
          </div>
          <div class="ai-dims ai-dims-after">${DIMS.map((d) => `<div style="--dc:${d.color}"><b class="mono">${d.code.primary}·${d.code.secondary}</b><span>${esc(d.name)}</span><em>${esc(d.subtitle)}</em></div>`).join('')}</div>
          <p class="ai-note">${ctx.L(`${N} 题七级量表，外加 1 道选填题，约 3 分钟。`, `${N} questions on a seven-point scale, plus one optional question. About 3 minutes.`)}</p>
        </div>
        <p class="ai-src">${SRC}</p>
      </div></section>`;
    const takeName = () => { const n = view.querySelector('#aname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { answers: new Array(N).fill(null), step: 0, open: '' });
      location.hash = '#/v/aiti/quiz';
    });
    const r = view.querySelector('#resume');
    if (r) r.addEventListener('click', () => { takeName(); location.hash = '#/v/aiti/quiz'; });
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.answers) || st.answers.length !== N) { location.hash = '#/v/aiti'; return; }
    const { esc } = ctx;
    let timer;
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);

    function draw() {
      if (st.step >= N) return drawOpen();
      const q = Q[st.step], d = DIMS.find((x) => x.id === q.axis), sel = st.answers[st.step];
      const n = st.answers.filter((x) => x != null).length;
      view.innerHTML = `
        <section class="ai ai-quiz" style="--dc:${d.color}"><div class="wrap">
          <div class="ai-qhead"><span class="mono">${String(st.step + 1).padStart(2, '0')} / ${N}</span><span class="ai-stage">${esc(q.stage)}</span></div>
          ${waveHTML(st.answers, st.step)}
          <span class="ai-tone">${esc(q.tone)}</span>
          <p class="ai-q">${esc(q.text)}</p>
          <div class="ai-scale" data-answers>
            <span class="ai-sl">${PA.L("不同意", "Disagree")}</span>
            <div class="ai-dots">${D.scale.map(([v, label]) => `<button class="ai-dot${sel === v ? ' sel' : ''}${v < 0 ? ' neg' : v > 0 ? ' pos' : ''}" data-v="${v}" title="${esc(label)}" aria-label="${esc(label)}"><i></i></button>`).join('')}</div>
            <span class="ai-sl">${PA.L("同意", "Agree")}</span>
          </div>
          <p class="ai-sel">${sel != null ? esc(D.scale.find((s) => s[0] === sel)[1]) : '&nbsp;'}</p>
          <div class="ai-qnav">
            <button class="btn ghost small" id="prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L("← 上一题", "\u2190 Previous")}</button>
            <span class="ai-hint">${PA.L("键盘 1–7 选择 · ← → 翻页", "Keys 1\u20137 to choose \u00b7 \u2190 \u2192 to navigate")}</span>
            <button class="btn small" id="next" ${sel != null ? '' : 'disabled'}>${PA.L("下一题 →", "Next \u2192")}</button>
          </div>
        </div></section>`;
      justIdx = -1;
      view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.v)));
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#next').addEventListener('click', next);
    }
    function drawOpen() {
      view.innerHTML = `
        <section class="ai ai-quiz ai-openq"><div class="wrap">
          <div class="ai-qhead"><span class="mono">${PA.L("选填", "Optional")}</span><span class="ai-stage">${PA.L("最后一题", "Final Question")}</span></div>
          ${waveHTML(st.answers, N)}
          <p class="ai-q">${esc(D.open.text)}</p>
          <input class="field" id="open" maxlength="${D.open.max}" placeholder="${esc(D.open.placeholder)}" value="${esc(st.open || '')}">
          <p class="ai-count"><span id="cnt">${[...(st.open || '')].length}</span> / ${D.open.max}</p>
          <div class="ai-qnav">
            <button class="btn ghost small" id="prev">${PA.L("← 上一题", "\u2190 Previous")}</button>
            <button class="btn" id="submit">${PA.L("生成报告", "Get Report")}</button>
          </div>
        </div></section>`;
      const inp = view.querySelector('#open');
      inp.addEventListener('input', () => {
        const chars = [...inp.value];
        if (chars.length > D.open.max) inp.value = chars.slice(0, D.open.max).join('');
        st.open = inp.value; persist(); view.querySelector('#cnt').textContent = [...inp.value].length;
      });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#submit').addEventListener('click', submit);
      inp.focus();
    }
    function pick(v) {
      st.answers[st.step] = v; persist(); ctx.markPick(view, 'v', (x) => +x === v);
      justIdx = st.step;
      const btn = view.querySelector(`.ai-dot[data-v="${v}"]`);
      if (btn && ctx.fx !== 'none') ping(btn, v < 0 ? 'var(--ink-2)' : DIMS.find((d) => d.id === Q[st.step].axis).color, ctx.fx === 'rich');
      const lab = view.querySelector('.ai-sel'); if (lab) lab.textContent = D.scale.find((s) => s[0] === v)[1];
      clearTimeout(timer); timer = setTimeout(next, ctx.ADVANCE_MS);
    }
    function prev() { clearTimeout(timer); if (st.step > 0) { st.step--; persist(); draw(); } }
    function next() {
      clearTimeout(timer);
      if (st.step >= N || st.answers[st.step] == null) return;
      st.step++; persist(); draw(); window.scrollTo(0, 0);
    }
    function submit() {
      const miss = st.answers.findIndex((x) => x == null);
      if (miss >= 0) { st.step = miss; persist(); draw(); ctx.toast(ctx.L(`第 ${miss + 1} 题还没答`, `Question ${miss + 1} is still unanswered`)); return; }
      const ev = evaluate(st.answers);
      ctx.saveResult('aiti', { code: ev.code, ans: st.answers.map((v) => v + 3).join(''), open: (st.open || '').trim().slice(0, 40), date: ctx.today() });
      ctx.kv.del(PROGRESS_KEY);
      document.removeEventListener('keydown', onKey);
      fresh = ctx.fx !== 'none';
      location.hash = '#/v/aiti/result';
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (st.step >= N) return;
      if (/^[1-7]$/.test(e.key)) pick(Number(e.key) - 4);
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); });
    draw();
  }

  /* ---------- 弹层：类型详情 / 模型作答 ---------- */
  function typeModal(code, ctx) {
    const { esc } = ctx, t = TYPES[code];
    ctx.modal(`<div class="ai ai-modal">
      <div class="ai-stage-c sm"><img src="${img(code)}" alt="" loading="lazy" decoding="async"></div>
      ${codeHTML(code, esc)}<h4>${esc(t.name)}</h4>
      <p class="ai-poles">${esc(t.poles)}</p>
      <p class="ai-quote">${ctx.L('「', '&ldquo;')}${esc(t.quote)}${ctx.L('」', '&rdquo;')}</p>
      <p>${esc(t.desc)}</p>
      <button class="btn ghost small" data-close>${PA.L("关闭", "Close")}</button></div>`);
  }
  function modelModal(id, ctx) {
    const { esc } = ctx, m = MODELS.find((x) => x.id === id);
    ctx.modal(`<div class="ai ai-modal ai-mm">
      <div class="eyebrow">${esc(m.id)}</div><h4>${esc(m.name)} · ${esc(TYPES[m.type].name)}</h4>
      ${codeHTML(m.type, esc)}
      <div class="ai-bars small">${DIMS.map((d, i) => bar(d, m.ev.axes[i], null, true)).join('')}</div>
      <p><b>${PA.L("关键技术：", "Key technology: ")}</b>${esc(m.open)} <span class="ai-mute">${esc(m.openReason)}</span></p>
      <ol class="ai-reasons">${Q.map((q) => { const a = m.answers.find((x) => x[0] === q.id); return `<li><span>${esc(q.text)}</span><b>${esc(D.scale.find((s) => s[0] === a[1])[1])}</b><em>${esc(a[2])}</em></li>`; }).join('')}</ol>
      <button class="btn ghost small" data-close>${PA.L("关闭", "Close")}</button></div>`);
  }

  /* ---------- 页面：报告 ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.aiti;
    if (!rec) { location.hash = '#/v/aiti'; return; }
    const ev = evalRec(rec), t = TYPES[ev.code];
    const top = matchModels(ev);
    const others = fr
      ? [{ id: null, name: ctx.db.me.name || PA.L("我", "Me"), rec: ctx.db.me.results.aiti }].filter((x) => x.rec)
      : ctx.db.friends.filter((f) => f.results.aiti).map((f) => ({ id: f.id, name: f.name, rec: f.results.aiti }));

    view.innerHTML = `
      <section class="ai ai-result"><div class="wrap">
        <header class="ai-hero">
          <div class="ai-stage-w"><div class="ai-stage-c"><img src="${img(ev.code)}" alt="${esc(t.name)}"></div>
            <svg class="ai-ring" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96" class="o"/><circle r="89" class="t"/><path d="M0 -100 L4 -92 L-4 -92Z"/></svg></div>
          <div class="ai-hero-t">
            <div class="eyebrow">${ctx.L(`${esc(owner.name || PA.L("观测员", "Observer"))} 的科技未来观类型`, `Tech outlook for ${esc(owner.name || PA.L("观测员", "Observer"))}`)} · ${esc(rec.date)}</div>
            ${codeHTML(ev.code, esc)}
            <h1 class="ai-name">${esc(t.name)}</h1>
            <p class="ai-poles">${esc(t.poles)}</p>
            <p class="ai-quote">${ctx.L('「', '&ldquo;')}${esc(t.quote)}${ctx.L('」', '&rdquo;')}</p>
          </div>
        </header>

        <section class="ai-sec" data-rv><h3 class="ai-h"><span class="mono">01</span>${PA.L("四维倾向", "Four Dimensions")}</h3>
          <div class="ai-bars">${DIMS.map((d, i) => bar(d, ev.axes[i])).join('')}</div></section>

        <section class="ai-sec" data-rv><h3 class="ai-h"><span class="mono">02</span>${PA.L("类型特征", "Your Type")}</h3>
          <p class="ai-p">${esc(t.desc)}</p>
          <div class="ai-sections">${t.sections.map((s) => `<div><h5>${esc(s.title)}</h5><p>${esc(s.body)}</p></div>`).join('')}</div></section>

        ${rec.open ? `<section class="ai-sec" data-rv><h3 class="ai-h"><span class="mono">03</span>${PA.L("押注的关键技术", "Your Technology Bet")}</h3>
          <p class="ai-bet">${esc(rec.open)}</p><p class="ai-note">${esc(D.open.text)}</p></section>` : ''}

        <section class="ai-sec" data-rv><h3 class="ai-h"><span class="mono">${rec.open ? '04' : '03'}</span>${PA.L("最像你的大模型", "Your Closest AI Matches")}</h3>
          <div class="ai-models">${top.map((x, k) => `<button data-model="${esc(x.m.id)}" class="${k === 0 ? 'top' : ''}">
            <b class="ai-sim mono"><span class="ai-n" data-n="${x.sim}">${x.sim}</span>%</b><span class="ai-mname">${esc(x.m.name)}</span>${codeHTML(x.m.type, esc)}<span class="ai-mute">${esc(TYPES[x.m.type].name)}</span>
            <span class="ai-per">${DIMS.map((d, i) => `<i style="--dc:${d.color};--w:${x.per[i]}%" title="${esc(d.name)} ${x.per[i]}%"></i>`).join('')}</span></button>`).join('')}</div>
          <p class="ai-note">${PA.L("原站请 9 个大模型各自作答了同一套题。相似度按四维分数差计算（原站算法）；点开可以看它每题的选择和理由。", "The original site asked nine AI models to take this same test. Similarity uses its algorithm to compare scores across four dimensions. Select a model to see every answer and its reasoning.")}</p></section>

        <section class="ai-sec" data-rv><details class="pa-fold"><summary><h3><span class="mono">${rec.open ? '05' : '04'}</span>${PA.L("十六类型图鉴", "Field Guide: 16 Types")}</h3><small>16</small></summary>
          ${atlasGrid(ev, ctx)}
          <p class="ai-note">${PA.L("四个字母依次是：I 直觉 / L 逻辑，A 加速 / D 减速，R 重建 / E 改善，T 工具 / P 伙伴。", "The four letters stand for: I Intuition / L Logic, A Accelerate / D Decelerate, R Rebuild / E Enhance, T Tool / P Partner.")}</p></details></section>

        ${others.length ? `<section class="ai-sec"><h3 class="ai-h"><span class="mono">··</span>${PA.L("档案里的其他观测员", "Other Observers in Your Archive")}</h3><div class="ai-fr">${others.map((o) => {
          const e2 = evalRec(o.rec), same = ev.axes.filter((a, i) => a.code === e2.axes[i].code).length;
          const href = fr ? `#/friend/${encodeURIComponent(fr.id)}` : `#/friend/${encodeURIComponent(o.id)}`;
          return `<a href="${href}"><span>${esc(o.name)} <span class="ai-mute">· ${esc(e2.code)} ${esc(TYPES[e2.code].name)}</span></span><span class="mono ai-mute">${ctx.L(`同向 ${same}/4`, `${same}/4 aligned`)}</span></a>`;
        }).join('')}</div></section>` : ''}

        <div class="btn-row ai-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${PA.L("与我对照", "Compare with Me")}</a><a class="btn ghost" href="#/friends">${PA.L("返回朋友档案", "Back to Friends")}</a>`
               : `<button class="btn" id="share">${PA.L("分享我的档案", "Share My File")}</button><a class="btn ghost" href="#/v/aiti">${PA.L("重新观测", "Observe Again")}</a><a class="btn ghost" href="#/me">${PA.L("查看档案卡", "View File Card")}</a>`}
        </div>
        <p class="ai-src">${SRC} ${ctx.L('计分规则由原站的大模型样本反推，结果与原站一致。', "Scoring was inferred from the original site's model responses and reproduces its results.")}</p>
      </div></section>`;
    view.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.dataset.type, ctx)));
    view.querySelectorAll('[data-model]').forEach((b) => b.addEventListener('click', () => modelModal(b.dataset.model, ctx)));
    const s = view.querySelector('#share');
    if (s) s.addEventListener('click', ctx.openShare);
    const root = view.querySelector('.ai-result');
    if (fresh && !fr) { fresh = false; hud(view, ctx, root, ev); }
    else { fresh = false; ctx.reveal(view); }
  }

  /* ---------- 揭晓：雷达锁定过场 + 报告逐项读数 ----------
     电脑端约 1.9 秒：雷达扫过、四维各亮一个光点、锁定代号，随后插画被扫描线扫出、名字解码、数字滚动；
     手机约 1.1 秒，只留雷达与读数。点任意处跳过。 */
  function hud(view, ctx, root, ev) {
    const rich = ctx.fx === 'rich';
    const D = rich ? 1900 : 1100;
    const blips = ev.axes.map((a, i) => {
      const ang = (i * 90 + 45) * Math.PI / 180, r = 22 + Math.abs(a.score) / 100 * 22;
      return `<i style="left:${50 + Math.sin(ang) * r}%;top:${50 - Math.cos(ang) * r}%;--bc:${DIMS[i].color};animation-delay:${Math.round(((i * 90 + 45) / 360) * (rich ? 900 : 600))}ms"></i>`;
    }).join('');
    const lines = rich ? [PA.L("接收 20 组判断", "Receiving 20 responses"), PA.L("四轴定位中…", "Mapping four dimensions..."), PA.L("比对 16 种未来观 · 9 个大模型", "Matching 16 outlooks and 9 AI models")] : [PA.L("四轴定位中…", "Mapping four dimensions...")];
    const ov = document.createElement('div');
    ov.className = 'ai-hud' + (rich ? ' rich' : '');
    ov.style.setProperty('--sw', (rich ? 900 : 600) + 'ms');
    ov.innerHTML = `<div class="radar"><span class="sweep"></span>${blips}</div>
      <div class="log mono">${lines.map((l, k) => `<div style="animation-delay:${k * 300}ms">${ctx.esc(l)}</div>`).join('')}<div class="lock" style="animation-delay:${D - 450}ms">${ctx.L('锁定', 'Locked')} · ${ev.code}</div></div>
      <div class="skip mono">${PA.L("点击跳过", "Tap to Skip")}</div>`;
    document.body.appendChild(ov);
    root.classList.add('pre');
    let t;
    const open = () => {
      clearTimeout(t);
      if (!ov.isConnected || ov.classList.contains('out')) return;
      ov.classList.add('out');
      root.classList.remove('pre');
      root.classList.add('boot');
      ctx.reveal(view);
      if (rich) scramble(root.querySelector('.ai-name'));
      whenIn(root.querySelectorAll('.ai-sec'), (sec) => sec.querySelectorAll('.ai-n').forEach((el) => countUp(el, +el.dataset.n, 900)));
      setTimeout(() => ov.remove(), rich ? 650 : 350);
    };
    t = setTimeout(open, D);
    ov.addEventListener('pointerdown', open);
    const prevLeave = view._cleanup;
    ctx.onLeave(() => { if (prevLeave) prevLeave(); clearTimeout(t); ov.remove(); });
  }
  // 区块进入视口（电脑端由 reveal 加 .in）后再执行一次；其他档位立即执行
  function whenIn(els, fn) {
    els.forEach((el) => {
      if (!('IntersectionObserver' in window)) return fn(el);
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); fn(el); } }, { threshold: .15 });
      io.observe(el);
    });
  }
  function countUp(el, to, dur) {
    const t0 = performance.now();
    const step = (now) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  // 名字解码：乱码逐字落定为真实名字
  function scramble(el) {
    if (!el) return;
    const final = [...el.textContent], G = '01<>/\\#*+=▒░▓∆∑';
    const t0 = performance.now(), dur = 750;
    const step = (now) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur), done = Math.floor(p * final.length);
      el.textContent = final.map((c, i) => (i < done ? c : G[Math.floor(Math.random() * G.length)])).join('');
      if (p < 1) requestAnimationFrame(step); else el.textContent = final.join('');
    };
    requestAnimationFrame(step);
  }

  window.AITI_EVAL = evaluate; // 供核对脚本使用

  /* ---------- 注册 ---------- */
  PA.register({
    id: 'aiti', no: '04', title: 'AITI', sub: PA.L("科技未来观", "Visions of the Tech Future"),
    desc: PA.L("硅基降临派还是碳基捍卫者？二十个判断，测出你的 AI 立场。", "Silicon Believer or Humanity's Defender? Twenty questions to find your stance on AI."),
    meta: PA.L(`${N} 题 · 16 种类型`, `${N} questions · 16 types`), color: '#1D4E89', ready: true,
    stamp: (rec) => ({ name: TYPES[rec.code].name, code: rec.code }),
    share: (rec) => ({ name: TYPES[rec.code].name, code: rec.code, tag: TYPES[rec.code].poles, line: TYPES[rec.code].quote, img: `assets/img/aiti/${rec.code}.webp` }), // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    // 档案码：类型代号、20 位答卷、选填答案、日期；类型由答卷重算并核对
    pack: (r) => [r.code, r.ans, r.open || '', r.date],
    // 高维档案用：各轴 -1..1，正分为 primary（原站 0 分也记 primary）
    dims: (r) => evalRec(r).axes.map((a) => -a.score / 100),
    axes: () => DIMS.map((d) => ({ name: d.name, pos: d.labels.primary, neg: d.labels.secondary })),
    corner: (sg) => { const code = DIMS.map((d, i) => d.code[sg[i] >= 0 ? 'primary' : 'secondary']).join(''); return { code, name: TYPES[code].name }; },
    unpack(a) {
      if (!Array.isArray(a) || !TYPES[a[0]] || typeof a[1] !== 'string' || !new RegExp(`^[0-6]{${N}}$`).test(a[1])) return null;
      const rec = { code: a[0], ans: a[1], open: typeof a[2] === 'string' ? [...a[2]].slice(0, 40).join('') : '', date: /^\d{4}-\d{2}-\d{2}$/.test(a[3]) ? a[3] : '' };
      return evalRec(rec).code === a[0] ? rec : null;
    },
    compare(ra, rb, names) {
      const esc = PA.ctx.esc;
      const ea = evalRec(ra), eb = evalRec(rb);
      const same = ea.axes.filter((x, i) => x.code === eb.axes[i].code).length;
      const sim = Math.round(ea.axes.reduce((s, x, i) => s + Math.max(0, 100 - Math.abs(x.score - eb.axes[i].score) / 2), 0) / 4);
      return `<div class="ai ai-cmp">
        <div class="ai-cmp-top">
          <div><span class="ai-stage-c xs"><img src="${img(ea.code)}" alt=""></span><span class="eyebrow">${esc(names.me)}</span>${codeHTML(ea.code, esc)}<span>${esc(TYPES[ea.code].name)}</span></div>
          <div class="mid"><b class="mono">${sim}%</b><span>${PA.L("四维相似", "Similarity")}</span><span class="ai-mute">${PA.L(`${same}/4 同向`, `${same}/4 aligned`)}</span></div>
          <div><span class="ai-stage-c xs"><img src="${img(eb.code)}" alt=""></span><span class="eyebrow">${esc(names.them)}</span>${codeHTML(eb.code, esc)}<span>${esc(TYPES[eb.code].name)}</span></div>
        </div>
        <div class="legend"><span><i class="a"></i>${esc(names.me)}</span><span><i class="b"></i>${esc(names.them)}</span></div>
        <div class="ai-bars">${DIMS.map((d, i) => bar(d, ea.axes[i], eb.axes[i], true)).join('')}</div>
        ${ra.open || rb.open ? `<div class="ai-cmp-open"><div><span class="eyebrow">${PA.L(`${esc(names.me)} 押注`, `${esc(names.me)} bets on`)}</span><b>${esc(ra.open || '—')}</b></div><div><span class="eyebrow">${PA.L(`${esc(names.them)} 押注`, `${esc(names.them)} bets on`)}</span><b>${esc(rb.open || '—')}</b></div></div>` : ''}
        <p class="ai-note">${PA.L("相似度沿用原站「最像你的大模型」的算法：每维 100 − 分差 / 2，取平均。", "Similarity uses the original site's AI matching algorithm: average 100 minus half the score difference across the four dimensions.")}</p>
      </div>`;
    }
  });
})();
