/* ============================================================
   No.07 SBTI · 抽象人格 —— 主题「离谱检测报告」
   计分与原站一致（见 data.js 顶部说明）：
   - 15 维 × 2 题，维度总分 ≤3 L / =4 M / ≥5 H
   - 与 25 种模式比距离，相似度 < 60 兜底 HHHH；饮酒隐藏题触发 DRUNK
   - 题目每次随机打乱，爱好题随机插在其中（与原站相同），顺序存进进度里，中途离开再回来不会变
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('SBTI_DATA');
  const Q = D.questions;
  const DIMS = D.dims;
  const KEYS = DIMS.map((d) => d.key);
  const TYPES = D.types;
  const GATE = D.special[0], TRIGGER = D.special[1];
  const PROGRESS_KEY = 'pa.sbti.progress';
  const LV = { L: 1, M: 2, H: 3 };
  let fresh = false;   // 刚交卷：结果页先放离心机，回看/看朋友时不放
  let lastFill = 0;    // 试管上一次的液面，用于换题时从旧液面涨到新液面

  /* ---------- 计分（逐行对应原站 computeResult） ---------- */
  const toLevel = (s) => (s <= 3 ? 'L' : s === 4 ? 'M' : 'H');
  function evaluate(raw, drunk) {
    const levels = raw.map(toLevel);
    const user = levels.map((l) => LV[l]);
    const ranked = D.patterns.map(([code, pattern]) => {
      const v = pattern.replace(/-/g, '').split('').map((l) => LV[l]);
      let distance = 0, exact = 0;
      v.forEach((x, i) => { const d = Math.abs(user[i] - x); distance += d; if (!d) exact++; });
      return { code, distance, exact, similarity: Math.max(0, Math.round((1 - distance / 30) * 100)) };
    }).sort((a, b) => a.distance - b.distance || b.exact - a.exact || b.similarity - a.similarity);
    const best = ranked[0];
    let type = best.code, mode = 'normal';
    if (drunk) { type = 'DRUNK'; mode = 'drunk'; }
    else if (best.similarity < 60) { type = 'HHHH'; mode = 'fallback'; }
    return { type, mode, levels, ranked, best };
  }
  function rawFrom(answers) {
    const sum = {}; KEYS.forEach((k) => { sum[k] = 0; });
    Q.forEach((q) => { sum[q.dim] += Number(answers[q.id] || 0); });
    return KEYS.map((k) => sum[k]);
  }
  function badgeOf(ev) {
    if (ev.mode === 'drunk') return { kicker: PA.L("隐藏人格已激活", "Hidden type unlocked"), badge: PA.L("匹配度 100% · 酒精异常因子已接管", "100% match · Alcohol override"), sub: PA.L("乙醇亲和性过强，系统已直接跳过常规人格审判。", "Ethanol affinity off the charts. Standard personality judgment skipped.") };
    if (ev.mode === 'fallback') return { kicker: PA.L("系统强制兜底", "Fallback assigned"), badge: PA.L(`标准人格库最高匹配仅 ${ev.best.similarity}%`, `Best standard match: just ${ev.best.similarity}%`), sub: PA.L("标准人格库对你的脑回路集体罢工了，于是系统把你强制分配给了 HHHH。", "The entire personality database gave up on your brain, so the system assigned you HHHH.") };
    return { kicker: PA.L("你的主类型", "Your main type"), badge: PA.L(`匹配度 ${ev.best.similarity}% · 精准命中 ${ev.best.exact}/15 维`, `${ev.best.similarity}% match · ${ev.best.exact}/15 exact`), sub: PA.L("维度命中度较高，当前结果可视为你的第一人格画像", "A strong dimensional match: consider this your primary personality profile.") };
  }
  const img = (code) => PA.ctx.asset(`assets/img/sbti/${TYPES[code].img}.webp`);
  const reportNo = (owner, rec) => `SB-${rec.date.replace(/-/g, '').slice(2)}-${owner.id.slice(0, 4)}`;

  /* ---------- 小工具 ---------- */
  function shuffled(seedStr) {
    const rnd = PA.ctx.seeded(seedStr);
    const ids = Q.map((q) => q.id);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const at = Math.floor(rnd() * ids.length) + 1; // 与原站一样：爱好题插在第 1 题之后的任意位置
    ids.splice(at, 0, GATE.id);
    return ids;
  }
  const qById = (id) => (id === GATE.id ? GATE : id === TRIGGER.id ? TRIGGER : Q.find((q) => q.id === id));
  function visible(st) {
    const list = st.order.slice();
    if (st.answers[GATE.id] === 3) list.splice(list.indexOf(GATE.id) + 1, 0, TRIGGER.id);
    return list;
  }

  /* ---------- 页面：入口 ---------- */
  function atlasGrid(rec, ctx, mine = false) {
    const { esc } = ctx;
    return `<div class="sb-atlas">${Object.keys(TYPES).map((c) => `<button type="button" data-atlas-type="${esc(c)}" class="${rec && String(rec.type) === c ? 'cur' : ''}"><img src="${img(c)}" alt="" loading="lazy" decoding="async"><b class="mono">${esc(c)}</b><span>${esc(TYPES[c].cn)}</span>${mine && rec && String(rec.type) === c ? PA.L("<small class=\"sb-atlas-you\">你</small>", "<small class=\"sb-atlas-you\">You</small>") : ''}</button>`).join('')}</div>`;
  }

  function typeModal(c, ctx) {
    const { esc } = ctx, t = TYPES[c];
    if (!t) return;
    ctx.modal(`<div class="sb sb-atlas-modal"><img src="${img(c)}" alt="" loading="lazy" decoding="async"><div class="eyebrow">${esc(c)}</div><h4>${esc(t.cn)}</h4><blockquote>${esc(t.intro)}</blockquote><p>${esc(t.desc)}</p><button class="btn ghost small" data-close>${PA.L("关闭", "Close")}</button></div>`);
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-atlas-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.getAttribute('data-atlas-type'), ctx)));
  }

  function atlas(view, ctx) {
    const rec = ctx.db.me.results.sbti;

    view.innerHTML = `<section class="sb sb-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${PA.L("No.07 · SBTI · 抽象人格", "No.07 · SBTI · Absurdist Personality")}</div><h1>${PA.L("图鉴", "Field Guide")}</h1><p>${PA.L(`${Object.keys(TYPES).length} 种类型 · 点开任一类型查看详情`, `${Object.keys(TYPES).length} types · Select a type to explore`)}</p></header>
      ${atlasGrid(rec, ctx, true)}
      <div class="sb-atlas-actions"><a class="btn" href="#/v/sbti/${rec ? 'result' : ''}">${rec ? PA.L("查看我的结果", "My results") : PA.L("开始测试", "Start test")}</a><a class="sb-atlas-back" href="#/v/sbti">${PA.L("返回", "Back")}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    const { esc } = ctx;
    const me = ctx.db.me;
    const rec = me.results.sbti;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const done = prog && prog.answers ? Object.keys(prog.answers).length : 0;
    view.innerHTML = `
      <section class="sb sb-intro"><div class="wrap">
        <div class="sb-lab">
          <div class="sb-lab-h"><span>${PA.L("SBTI 抽象程度检测中心", "SBTI Absurdity Testing Lab")}</span><span class="mono">FORM SB-07</span></div>
          <h1 class="sb-logo">SBTI</h1>
          <p class="sb-lede">${PA.L("十五项指标，三十道送检题。<br>一份一本正经的化验单，鉴定你的互联网抽象程度。", "Fifteen indicators. Thirty questions.<br>A dead-serious lab report on your internet absurdity.")}</p>
          <table class="sb-mini">
            <tr><th>${PA.L("检测项目", "Test panel")}</th><td>${PA.L("15 项（自我 · 情感 · 态度 · 行动驱力 · 社交）", "15 indicators (Self · Emotions · Attitudes · Drive · Social life)")}</td></tr>
            <tr><th>${PA.L("参考结果", "Reference types")}</th><td>${PA.L("25 种常规人格 · 1 种兜底 · 1 种隐藏", "25 standard · 1 fallback · 1 hidden")}</td></tr>
            <tr><th>${PA.L("标本要求", "Sample requirements")}</th><td>${PA.L("凭第一反应作答，不必空腹", "Go with your first instinct. No fasting required.")}</td></tr>
          </table>
          ${me.name ? '' : PA.L("<input class=\"field\" id=\"sname\" maxlength=\"24\" placeholder=\"送检人姓名（写进档案卡）\" style=\"margin-top:18px\">", "<input class=\"field\" id=\"sname\" maxlength=\"24\" placeholder=\"Your name (for your file card)\" style=\"margin-top:18px\">")}
          <div class="btn-row" style="margin-top:20px">
            <button class="btn sb-go" id="go">${rec ? PA.L("重新送检", "Retest") : PA.L("开始送检", "Start test")}</button>
            <a class="sb-atlas-link" href="#/v/sbti/atlas">${PA.L("先逛逛图鉴 →", "Browse the Field Guide →")}</a>
            ${done ? `<button class="btn ghost" id="resume">${PA.L(`继续上次 · 已答 ${done} 题`, `Resume · ${done} answered`)}</button>` : ''}
            ${rec ? `<a class="btn ghost" href="#/v/sbti/result">${PA.L(`查看我的报告 · ${esc(rec.type)}`, `My report · ${esc(rec.type)}`)}</a>` : ''}
          </div>
          <p class="sb-warn">${PA.L("※ 本检测仅供娱乐，别拿它当诊断、面试、相亲、分手、招魂、算命或人生判决书。", "For fun only. Not for diagnoses, job interviews, matchmaking, breakups, seances, fortune-telling, or passing judgment on your life.")}</p>
        </div>
        <p class="sb-src">${PA.L("题库、人格文案与配图来自 SBTI 原版（作者 Q肉儿串），仅供自用。", "Questions, personality profiles, and illustrations from the original SBTI by Q Rouerchuan. For personal use only.")}</p>
      </div></section>`;
    const takeName = () => { const n = view.querySelector('#sname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { order: shuffled(me.id + Date.now()), answers: {}, step: 0 });
      location.hash = '#/v/sbti/quiz';
    });
    const r = view.querySelector('#resume');
    if (r) r.addEventListener('click', () => { takeName(); location.hash = '#/v/sbti/quiz'; });
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.order)) { location.hash = '#/v/sbti'; return; }
    const { esc } = ctx;
    let timer, shown = []; // shown：当前题按显示顺序排列的选项
    function draw() {
      const list = visible(st);
      if (st.step >= list.length) st.step = list.length - 1;
      const id = list[st.step], q = qById(id), sel = st.answers[id];
      const n = list.filter((x) => st.answers[x] != null).length;
      const dim = q.dim ? DIMS.find((d) => d.key === q.dim) : null;
      view.innerHTML = `
        <section class="sb sb-quiz"><div class="wrap">
          <div class="sb-qhead"><span class="mono">${PA.L("送检题 ", "Question ")}<b>${String(st.step + 1).padStart(2, '0')}</b> / ${list.length}</span><span class="sb-chip">${dim ? `${esc(dim.model)} · ${esc(dim.key)}` : PA.L("补充题", "Extra question")}</span></div>
          <div class="sb-tube"><i style="width:${lastFill}%"></i></div>
          <p class="sb-q${q.text.length > 80 ? ' long' : ''}">${esc(q.text)}</p>
          <div class="sb-sheet" data-answers data-noring>
            <div class="sb-sheet-h mono"><span>${PA.L("检测项 · 单选", "Select one answer")}</span><span>${PA.L(`${q.options.length} 项`, `${q.options.length} options`)}</span></div>
            ${(shown = ctx.optOrder(st, id, q.options.length, 'flip').map((k) => q.options[k])).map(([label, v], k) => `<button class="sb-opt${sel === v ? ' sel' : ''}" data-v="${v}"><span class="bx" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span><span class="mono">${'ABCD'[k]}</span><span class="lb">${esc(label)}</span><span class="tag mono" aria-hidden="true">${PA.L("已采样", "SAMPLED")}</span></button>`).join('')}
          </div>
          <div class="sb-qnav">
            <button class="btn ghost small" id="prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L("← 上一题", "← Previous")}</button>
            <span class="sb-hint">${PA.L("键盘 A–D 选择 · ← → 翻页", "A–D to choose · ← → to navigate")}</span>
            <button class="btn small" id="next" ${sel != null ? '' : 'disabled'}>${st.step === list.length - 1 ? PA.L("提交化验", "Submit sample") : PA.L("下一题 →", "Next →")}</button>
          </div>
        </div></section>`;
      const pct = (n / list.length) * 100, fill = view.querySelector('.sb-tube i');
      if (pct !== lastFill) { void fill.offsetWidth; fill.style.width = pct + '%'; } // 先按旧液面排版一次，再改宽度触发过渡
      lastFill = pct;
      view.querySelectorAll('.sb-opt').forEach((b) => b.addEventListener('click', (e) => pick(+b.dataset.v, e)));
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#next').addEventListener('click', next);
    }
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);
    function pick(v, e) {
      const id = visible(st)[st.step];
      const btn = view.querySelector(`.sb-opt[data-v="${v}"]`);
      if (btn && ctx.fx !== 'none') splash(btn, e, ctx.fx === 'rich');
      st.answers[id] = v;
      // 与原站一致：爱好题改成非「饮酒」时，清掉饮酒态度题的答案
      if (id === GATE.id && v !== 3) delete st.answers[TRIGGER.id];
      persist(); ctx.markPick(view, 'v', (x) => +x === v);
      clearTimeout(timer); timer = setTimeout(next, ctx.ADVANCE_MS);
    }
    function prev() { clearTimeout(timer); if (st.step > 0) { st.step--; persist(); draw(); } }
    function next() {
      clearTimeout(timer);
      const list = visible(st);
      if (st.answers[list[st.step]] == null) return;
      if (st.step < list.length - 1) { st.step++; persist(); draw(); window.scrollTo(0, 0); return; }
      const miss = list.findIndex((x) => st.answers[x] == null);
      if (miss >= 0) { st.step = miss; persist(); draw(); ctx.toast(PA.L(`第 ${miss + 1} 题还没答`, `Question ${miss + 1} is still unanswered`)); return; }
      submit();
    }
    function submit() {
      const raw = rawFrom(st.answers);
      const drunk = st.answers[TRIGGER.id] === 2;
      const ev = evaluate(raw, drunk);
      ctx.saveResult('sbti', { type: ev.type, raw, drunk, date: ctx.today() });
      ctx.kv.del(PROGRESS_KEY);
      document.removeEventListener('keydown', onKey);
      lastFill = 0;
      // 有动效时由结果页的离心机接替「化验中」；无动效（系统要求减少动态）保留原来的文字过程
      if (ctx.fx === 'none') analyzing(view, () => { location.hash = '#/v/sbti/result'; });
      else { fresh = true; location.hash = '#/v/sbti/result'; }
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      const q = qById(visible(st)[st.step]);
      const k = 'abcd'.indexOf(e.key.toLowerCase());
      if (k >= 0 && k < shown.length) pick(shown[k][1]);
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); });
    if (!Object.keys(st.answers).length) lastFill = 0;
    draw();
  }
  /* 选中时在点击处溅一滴试剂：挂在 body 上，换题重绘也不会打断 */
  function splash(btn, e, rich) {
    const r = btn.getBoundingClientRect();
    const x = e && e.clientX ? e.clientX : r.left + r.width / 2, y = e && e.clientY ? e.clientY : r.top + r.height / 2;
    const s = document.createElement('div');
    s.className = 'sb-splash' + (rich ? ' rich' : '');
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.innerHTML = '<i class="ring"></i>' + (rich ? Array.from({ length: 6 }, (_, k) => {
      const a = (k / 6) * Math.PI * 2 + Math.random() * .6, d = 26 + Math.random() * 22;
      return `<i class="drop" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px"></i>`;
    }).join('') : '');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 600);
  }
  function analyzing(view, done) {
    const lines = [PA.L("标本已签收", "Sample received"), PA.L("离心分离抽象成分…", "Separating absurdity..."), PA.L("比对 25 种标准人格…", "Checking 25 standard types..."), PA.L("检索隐藏人格库…", "Searching hidden types..."), PA.L("报告打印中", "Printing report")];
    view.innerHTML = `<section class="sb sb-analyze"><div class="wrap"><div class="sb-lab"><div class="sb-lab-h"><span>${PA.L("化验进行中", "Analysis in progress")}</span><span class="mono">PROCESSING</span></div><ol id="steps"></ol></div></div></section>`;
    const ol = view.querySelector('#steps');
    lines.forEach((t, i) => setTimeout(() => { const li = document.createElement('li'); li.textContent = t; ol.appendChild(li); }, i * 180));
    // 点一下即可跳过；done 只触发一次
    let fired = false; const go = () => { if (!fired) { fired = true; done(); } };
    view.addEventListener('pointerdown', go, { once: true });
    setTimeout(go, lines.length * 180 + 300);
  }

  /* ---------- 结果组件 ---------- */
  const ARROW = { L: '↓', M: '', H: '↑' };
  function tableHTML(levels, raw, esc, other) {
    let lastModel = '', k = 0;
    return `<table class="sb-table">
      <thead><tr><th>${PA.L("检测项目", "Test panel")}</th><th class="c">${other ? esc(other.names[0]) : PA.L("结果", "Result")}</th>${other ? `<th class="c">${esc(other.names[1])}</th>` : PA.L("<th class=\"c\">分值</th>", "<th class=\"c\">Score</th>")}<th class="ref">${other ? '' : PA.L("解读", "Reading")}</th></tr></thead>
      <tbody>${DIMS.map((d, i) => {
        const head = d.model !== lastModel ? `<tr class="grp" style="--i:${k++}"><td colspan="4">${esc(d.model)}</td></tr>` : '';
        lastModel = d.model;
        const l = levels[i];
        if (other) {
          const l2 = other.levels[i];
          return head + `<tr class="${l === l2 ? 'same' : ''}"><td><b class="mono">${esc(d.key)}</b> ${esc(d.name)}</td><td class="c lv lv-${l}">${l}${ARROW[l]}</td><td class="c lv lv-${l2}">${l2}${ARROW[l2]}</td><td class="ref">${l === l2 ? PA.L("一致", "Match") : ''}</td></tr>`;
        }
        return head + `<tr style="--i:${k++}"><td><b class="mono">${esc(d.key)}</b> ${esc(d.name)}</td><td class="c lv lv-${l}">${l}${ARROW[l]}</td><td class="c mono">${raw[i]}</td><td class="ref">${esc(d.expl[l])}</td></tr>`;
      }).join('')}</tbody></table>`;
  }
  function sameCount(a, b) { return a.filter((x, i) => x === b[i]).length; }

  /* ---------- 页面：检测报告 ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.sbti;
    if (!rec) { location.hash = '#/v/sbti'; return; }
    const ev = evaluate(rec.raw, rec.drunk);
    const t = TYPES[rec.type];
    const b = badgeOf(ev);
    const special = ev.mode !== 'normal';
    const others = fr
      ? [{ id: null, name: ctx.db.me.name || PA.L("我", "Me"), rec: ctx.db.me.results.sbti }].filter((x) => x.rec)
      : ctx.db.friends.filter((f) => f.results.sbti).map((f) => ({ id: f.id, name: f.name, rec: f.results.sbti }));

    view.innerHTML = `
      <section class="sb sb-result"><div class="wrap">
        <article class="sb-report">
          <header class="sb-report-h">
            <div><div class="eyebrow">SBTI · Abstract Personality Lab</div><h2>${PA.L("抽象程度检测报告", "Absurdity Report")}</h2></div>
            <div class="r mono">${PA.L("报告编号 ", "Report no. ")}${esc(reportNo(owner, rec))}<br>${esc(rec.date)}</div>
          </header>
          <div class="sb-meta">
            <div><span class="eyebrow">${PA.L("送检人", "Submitted by")}</span><b>${esc(owner.name || PA.L("无名氏", "Anonymous"))}</b></div>
            <div><span class="eyebrow">${PA.L("标本", "Sample")}</span><b>${PA.L("30 题问卷", "30-question survey")}${rec.drunk ? PA.L(" + 补充题", " + extra question") : ''}</b></div>
            <div><span class="eyebrow">${PA.L("检测方法", "Method")}</span><b>${PA.L("15 维 L/M/H 比对", "15-dimension L/M/H match")}</b></div>
          </div>
          <div class="sb-verdict">
            <div class="sb-poster"><img src="${img(rec.type)}" alt="${esc(rec.type)}（${esc(t.cn)}）"></div>
            <div class="sb-v">
              <span class="sb-chip ${special ? 'alert' : ''}">${esc(b.kicker)}</span>
              <div class="sb-code mono" data-text="${esc(rec.type)}">${esc(rec.type)}</div>
              <div class="sb-cn">${esc(t.cn)}</div>
              <div class="sb-badge">${esc(b.badge)}</div>
              <p class="sb-sub">${esc(b.sub)}</p>
              <blockquote class="sb-intro-q">「${esc(t.intro)}」</blockquote>
            </div>
          </div>
          <section class="sb-sec" data-rv><h4><span>01</span>${PA.L("检测结论", "Findings")}</h4><p class="sb-desc">${esc(t.desc)}</p>
            ${ev.mode === 'drunk' ? `<p class="sb-note">${PA.L(`被酒精接管前，你的常规人格是 <b>${esc(ev.best.code)}（${esc(TYPES[ev.best.code].cn)}）</b>，匹配度 ${ev.best.similarity}%。`, `Before the alcohol override, your standard type was <b>${esc(ev.best.code)} (${esc(TYPES[ev.best.code].cn)})</b>, with a ${ev.best.similarity}% match.`)}</p>` : ''}
          </section>
          <section class="sb-sec" data-rv><h4><span>02</span>${PA.L("十五项指标", "Fifteen indicators")}</h4>${tableHTML(ev.levels, rec.raw, esc)}
            <p class="sb-note">${PA.L("分值为两题之和（2–6）：≤3 记 L，4 记 M，≥5 记 H。", "Each score is the sum of two answers (2–6): ≤3 = L, 4 = M, ≥5 = H.")}</p></section>
          <section class="sb-sec" data-rv><h4><span>03</span>${PA.L("鉴别诊断", "Closest matches")}</h4>
            <div class="sb-rank">${ev.ranked.slice(0, 3).map((r, i) => `
              <div class="${i === 0 && ev.mode === 'normal' ? 'top' : ''}"><img src="${img(r.code)}" alt=""><span class="mono">${esc(r.code)}</span><b>${esc(TYPES[r.code].cn)}</b><span class="mono pct">${PA.L(`${r.similarity}% · 命中 ${r.exact}/15`, `${r.similarity}% · ${r.exact}/15 exact`)}</span></div>`).join('')}</div>
            <p class="sb-note">${PA.L("标准人格库中最接近的三种。", "The three closest standard types. ")}${ev.mode === 'fallback' ? PA.L("最高匹配不足 60%，所以兜底为 HHHH。", "The best match is below 60%, so HHHH is assigned as a fallback.") : ''}</p></section>
          ${others.length ? `<section class="sb-sec" data-rv><h4><span>04</span>${PA.L("档案里的同批标本", "Fellow samples")}</h4><div class="sb-fr">${others.map((o) => {
            const ev2 = evaluate(o.rec.raw, o.rec.drunk);
            const href = fr ? `#/friend/${encodeURIComponent(fr.id)}` : `#/friend/${encodeURIComponent(o.id)}`;
            return `<a href="${href}"><span>${esc(o.name)} <span class="sb-mute">· ${esc(o.rec.type)} ${esc(TYPES[o.rec.type].cn)}</span></span>${o.rec.type === rec.type ? PA.L("<span class=\"sb-chip\">同型</span>", "<span class=\"sb-chip\">Same type</span>") : ''}<span class="mono sb-mute">${PA.L(`同项 ${sameCount(ev.levels, ev2.levels)}/15`, `${sameCount(ev.levels, ev2.levels)}/15 match`)}</span></a>`;
          }).join('')}</div></section>` : ''}
        <section class="sb-atlas-section"><details class="pa-fold"><summary><h3>${PA.L("完整图鉴", "Full Field Guide")}</h3><small>${Object.keys(TYPES).length}</small></summary><p>${PA.L("点开任一类型查看详情", "Select a type to explore")}</p>${atlasGrid(rec, ctx)}</details></section>
          <footer class="sb-foot">${special ? PA.L("本测试仅供娱乐。隐藏人格和傻乐兜底都属于作者故意埋的损招，请勿把它当成医学、心理学、相学、命理学或灵异学依据。", "For fun only. The hidden type and Happy Fool fallback are the author's little pranks. They offer no insight into medicine, psychology, face reading, fate, or the supernatural.") : PA.L("本测试仅供娱乐，别拿它当诊断、面试、相亲、分手、招魂、算命或人生判决书。你可以笑，但别太当真。", "For fun only. Not for diagnoses, job interviews, matchmaking, breakups, seances, fortune-telling, or passing judgment on your life. Have a laugh; don't take it too seriously.")}</footer>
        </article>
        <div class="sb-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${PA.L("与我对照", "Compare with me")}</a><a class="btn ghost" href="#/friends">${PA.L("返回朋友档案", "Back to Friends")}</a>`
               : `<button class="btn" id="share">${PA.L("分享我的档案", "Share my file")}</button><a class="btn ghost" href="#/v/sbti">${PA.L("重新送检", "Retest")}</a><a class="btn ghost" href="#/me">${PA.L("查看档案卡", "View file card")}</a>`}
        </div>
        <p class="sb-src">${PA.L("题库、人格文案与配图来自 SBTI 原版（作者 Q肉儿串），仅供自用。", "Questions, personality profiles, and illustrations from the original SBTI by Q Rouerchuan. For personal use only.")}</p>
      </div></section>`;
    bindAtlas(view, ctx);
    const sh = view.querySelector('#share');
    if (sh) sh.addEventListener('click', ctx.openShare);
    const report = view.querySelector('.sb-report');
    if (fresh && !fr && ctx.fx !== 'none') { fresh = false; centrifuge(view, ctx, report, rec.type); }
    else { fresh = false; ctx.reveal(view); }
  }

  /* ---------- 离心机：刚交卷时的揭晓过场 ----------
     电脑端约 2.4 秒（转子带拖影、转速读数递减、结束时舱盖从中间收拢打开）；手机约 1.5 秒，只转不拖影。
     点任意处跳过。 */
  function centrifuge(view, ctx, report, code) {
    const rich = ctx.fx === 'rich';
    const D = rich ? 2400 : 1500;
    const steps = [PA.L("标本已签收", "Sample received"), PA.L("离心分离抽象成分…", "Separating absurdity..."), PA.L("比对 25 种标准人格…", "Checking 25 standard types..."), PA.L("检索隐藏人格库…", "Searching hidden types...")];
    const tubes = Array.from({ length: 8 }, (_, k) => `<g transform="rotate(${k * 45})"><rect x="-8" y="-80" width="16" height="46" rx="8" class="t"/><rect x="-6" y="-58" width="12" height="22" rx="6" class="${k === 0 ? 'me' : 'liq'}"/></g>`).join('');
    const ov = document.createElement('div');
    ov.className = 'sb-cf' + (rich ? ' rich' : '');
    ov.style.setProperty('--d', D + 'ms');
    ov.innerHTML = `<div class="box">
        <div class="hd mono"><span>CENTRIFUGE · SB-07</span><span>RCF ×${rich ? '12k' : '8k'}</span></div>
        <div class="rotor"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="92" class="rim"/><circle r="84" class="bowl"/>${tubes}<circle r="16" class="hub"/><circle r="5" class="pin"/></svg></div>
        <div class="rpm mono"><b>12000</b><span>RPM</span></div>
        <div class="st mono">${steps[0]}</div>
      </div><div class="skip mono">${PA.L("点击跳过", "Tap to skip")}</div>`;
    document.body.appendChild(ov);
    report.classList.add('pre');
    const rpm = ov.querySelector('.rpm b'), stl = ov.querySelector('.st');
    const t0 = performance.now();
    let raf, t, done = false;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / D);
      rpm.textContent = String(Math.round(12000 * Math.pow(1 - p, 1.7) / 10) * 10).padStart(5, '0');
      const k = Math.min(steps.length - 1, Math.floor(p * steps.length));
      if (stl.textContent !== steps[k] && p < 1) stl.textContent = steps[k];
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const open = () => {
      if (done || !ov.isConnected) return;
      done = true; clearTimeout(t); cancelAnimationFrame(raf);
      rpm.textContent = '00000';
      stl.textContent = PA.L(`分离完成 · ${code}`, `Separation complete · ${code}`);
      ov.classList.add('out');
      report.classList.remove('pre');
      report.classList.add('reveal');
      ctx.reveal(view);
      setTimeout(() => ov.remove(), rich ? 700 : 380);
    };
    t = setTimeout(open, D + (rich ? 250 : 120));
    ov.addEventListener('pointerdown', open);
    const prevLeave = view._cleanup;
    ctx.onLeave(() => { if (prevLeave) prevLeave(); clearTimeout(t); cancelAnimationFrame(raf); ov.remove(); });
  }

  /* ---------- 注册 ---------- */
  PA.register({
    id: 'sbti', no: '07', title: 'SBTI', sub: PA.L("抽象人格", "Absurdist Personality"),
    desc: PA.L("十五个维度、二十七种互联网人格，一份一本正经的离谱化验单。", "Fifteen dimensions, twenty-seven internet personalities. One absurdly straight-faced lab report."),
    meta: PA.L("30 题 · 27 种人格", "30 questions · 27 types"), color: '#3F7A1E', ready: true,
    stamp: (rec) => ({ name: TYPES[rec.type].cn, code: rec.type }),
    share: (rec) => ({ name: TYPES[rec.type].cn, code: rec.type, tag: PA.L("抽象程度检测报告", "Absurdity Report"), line: TYPES[rec.type].intro, img: `assets/img/sbti/${TYPES[rec.type].img}.webp` }), // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    // 档案码里只存各维两题之和（15 个 2–6 的数字）和是否触发饮酒；类型由它们重新算出并核对
    pack: (r) => [r.type, r.raw.join(''), r.drunk ? 1 : 0, r.date],
    dims: (r) => r.raw.map((x) => (x - 4) / 2), // 高维档案用：各轴 -1..1，0 为中档
    axes: () => DIMS.map((d) => ({ name: d.name, pos: PA.L('高', 'High'), neg: PA.L('低', 'Low') })),
    codes: () => Object.keys(TYPES),
    cells: () => Object.values(TYPES).map((t) => t.cn), // 式盘用：27 型
    cellFit: (d) => TYPES[evaluate(d.map((x) => 4 + Math.round(x * 2)), false).type].cn,
    unpack(a) {
      if (!Array.isArray(a) || !TYPES[a[0]] || !/^[2-6]{15}$/.test(a[1])) return null;
      const raw = a[1].split('').map(Number), drunk = a[2] === 1;
      if (evaluate(raw, drunk).type !== a[0]) return null;
      return { type: a[0], raw, drunk, date: /^\d{4}-\d{2}-\d{2}$/.test(a[3]) ? a[3] : '' };
    },
    compare(a, b, names) {
      const esc = PA.ctx.esc;
      const ea = evaluate(a.raw, a.drunk), eb = evaluate(b.raw, b.drunk);
      const n = sameCount(ea.levels, eb.levels);
      return `<div class="sb">
        <div class="sb-cmp">
          <div><img src="${img(a.type)}" alt=""><span class="eyebrow">${esc(names.me)}</span><b class="mono">${esc(a.type)}</b><span>${esc(TYPES[a.type].cn)}</span></div>
          <div class="mid"><b class="mono">${n}/15</b><span>${PA.L("指标一致", "Matching indicators")}</span>${a.type === b.type ? PA.L("<span class=\"sb-chip\">同型标本</span>", "<span class=\"sb-chip\">Same type</span>") : ''}</div>
          <div><img src="${img(b.type)}" alt=""><span class="eyebrow">${esc(names.them)}</span><b class="mono">${esc(b.type)}</b><span>${esc(TYPES[b.type].cn)}</span></div>
        </div>
        <div class="sb-report" style="padding:14px 16px">${tableHTML(ea.levels, null, esc, { levels: eb.levels, names: [names.me, names.them] })}</div>
      </div>`;
    }
  });
})();
