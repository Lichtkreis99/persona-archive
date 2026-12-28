/* ============================================================
   No.02 LSTI · 灵魂试镜
   计分规则与 who-ology.buzz/lsti 原站一致：
   - 30 幕，每个选项给四个维度中的两个 ±1；四维各自求和后 ÷15 ×100，四舍五入，夹在 ±100
       t 剧本张力：越轨(+) / 循迹(-)    c 镜头语言：介入(+) / 抽离(-)
       b 角色羁绊：共生(+) / 孤岛(-)    p 主角人设：守序(+) / 权变(-)
   - 隐藏角色（49–56）：某两维同时到达 ±95 以上时触发；原站在多个候选里随机挑，
     这里改为按答卷固定挑选，保证同一份答卷每次结果一样
   - 其余按四维正负（0 算正）得到 16 种人格切片之一，再按最大偏离度分梯队：
       ≥86 第三梯队（极端偏执型），≥66 第二梯队（核心显著型），其余第一梯队（日常温和型）
   - 修正：原站 31–33 号角色代号写作「沅渡者」，判定表里是「泅渡者」，导致 -+-+ 组合
     永远落到 1 号角色；数据里已统一为「泅渡者」
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('LSTI_DATA');
  const RAW = window.LSTI_DATA.characters;
  const Q = D.questions;
  const C = D.characters;
  const DIMS = [
    { k: 't', name: PA.L("剧本张力", "Script Tension"), en: 'TENSION', pos: PA.L("越轨", "Defiance"), neg: PA.L("循迹", "Conformity"), ask: PA.L("你是渴望重写规则，还是在框架内寻找出路？", "Do you want to rewrite the rules, or find a way within them?"), desc: 'tension_desc' },
    { k: 'c', name: PA.L("镜头语言", "Camera Perspective"), en: 'CAMERA', pos: PA.L("介入", "Engagement"), neg: PA.L("抽离", "Detachment"), ask: PA.L("视角是主观的介入，还是客观的凝视？", "Do you step into the frame, or watch from a distance?"), desc: 'camera_desc' },
    { k: 'b', name: PA.L("角色羁绊", "Character Bonds"), en: 'BOND', pos: PA.L("共生", "Connection"), neg: PA.L("孤岛", "Solitude"), ask: PA.L("羁绊是灵魂的锚点，还是沉重的枷锁？", "Are your bonds an anchor for your soul, or a weight holding you down?"), desc: 'bond_desc' },
    { k: 'p', name: PA.L("主角人设", "Character Persona"), en: 'PERSONA', pos: PA.L("守序", "Principle"), neg: PA.L("权变", "Pragmatism"), ask: PA.L("当剥离社会身份，真正的你是谁？", "Strip away your social roles. Who are you really?"), desc: 'persona_desc' }
  ];
  const ARCH = {
    '++++': '执炬人', '+++-': '破局者', '++-+': '异乡人', '++--': '颠覆者',
    '+-++': '凿壁人', '+-+-': '伪装者', '+--+': '游离者', '+---': '裁决者',
    '-+++': '守誓人', '-++-': '执棋者', '-+-+': '泅渡者', '-+--': '求生者',
    '--++': '拾忆人', '--+-': '迷航者', '---+': '守夜人', '----': '观测者'
  };
  const displayId = (value) => {
    const labels = {
      "执炬人": PA.L("执炬人", "The Torchbearer"),
      "破局者": PA.L("破局者", "The Game Changer"),
      "异乡人": PA.L("异乡人", "The Outsider"),
      "颠覆者": PA.L("颠覆者", "The Subverter"),
      "凿壁人": PA.L("凿壁人", "The Tunneler"),
      "伪装者": PA.L("伪装者", "The Pretender"),
      "游离者": PA.L("游离者", "The Drifter"),
      "裁决者": PA.L("裁决者", "The Arbiter"),
      "守誓人": PA.L("守誓人", "The Oathkeeper"),
      "执棋者": PA.L("执棋者", "The Chessmaster"),
      "泅渡者": PA.L("泅渡者", "The River Crosser"),
      "求生者": PA.L("求生者", "The Survivor"),
      "拾忆人": PA.L("拾忆人", "The Memory Keeper"),
      "守夜人": PA.L("守夜人", "The Night Watcher"),
      "迷航者": PA.L("迷航者", "The Lost Voyager"),
      "观测者": PA.L("观测者", "The Observer"),
      "深渊狂徒": PA.L("深渊狂徒", "The Abyssal Madman"),
      "荒诞弄臣": PA.L("荒诞弄臣", "The Absurd Jester"),
      "孤绝判官": PA.L("孤绝判官", "The Solitary Judge"),
      "高维牧者": PA.L("高维牧者", "The Higher Shepherd"),
      "画地囚徒": PA.L("画地囚徒", "The Self-Made Prisoner"),
      "绝缘隐者": PA.L("绝缘隐者", "The Untouchable Hermit"),
      "泣血暴君": PA.L("泣血暴君", "The Bleeding Tyrant"),
      "零度救主": PA.L("零度救主", "The Zero-Degree Savior"),
      "第一梯队：日常温和型": PA.L("第一梯队：日常温和型", "Tier 1: Everyday Balance"),
      "第二梯队：核心显著型": PA.L("第二梯队：核心显著型", "Tier 2: Defining Traits"),
      "第三梯队：极端偏执型": PA.L("第三梯队：极端偏执型", "Tier 3: Extreme Conviction"),
      "SSR隐藏": PA.L("SSR隐藏", "SSR Hidden"),
      "隐藏角色": PA.L("隐藏角色", "Hidden Role"),
      "反乌托邦剧本": PA.L("反乌托邦剧本", "Dystopia"),
      "黑色寓言剧本": PA.L("黑色寓言剧本", "Dark Fable"),
      "宿命史诗剧本": PA.L("宿命史诗剧本", "Epic of Fate"),
      "余烬独白剧本": PA.L("余烬独白剧本", "Ember Monologue"),
      "深渊奇点剧本": PA.L("深渊奇点剧本", "Abyssal Singularity")
    };
    return labels[value] || value;
  };
  const workTitle = (value) => PA.L(`《${value}》`, `"${value}"`);
  const PROGRESS_KEY = 'pa.lsti.progress';
  let freshRole = false; // 刚杀青：结果页先放片头字幕，再揭晓海报；之后再打开直接看海报
  const KEYS = ['A', 'B', 'C', 'D'];
  const isSSR = (id) => id >= 49;

  /* ---------- 计分 ---------- */
  function score(answers) {
    const tot = { t: 0, c: 0, b: 0, p: 0 };
    Q.forEach((q, i) => {
      const o = q.options[answers[i]];
      if (o) for (const k in o[2]) tot[k] += o[2][k];
    });
    const p = {};
    for (const k in tot) p[k] = Math.max(-100, Math.min(100, Math.round(tot[k] / 15 * 100)));
    return p;
  }
  function pickCharacter(p, seedStr) {
    const ssr = [];
    if (p.p <= -95 && p.t >= 95) ssr.push(49);
    if (p.p <= -95 && p.c >= 95) ssr.push(50);
    if (p.p >= 95 && p.b <= -95) ssr.push(51, 54);
    if (p.p >= 95 && p.c <= -95) ssr.push(52);
    if (p.b <= -95 && p.c <= -95) ssr.push(53);
    if (p.b >= 95 && p.p <= -95) ssr.push(55, 56);
    if (ssr.length) return ssr[Math.floor(PA.ctx.seeded(seedStr)() * ssr.length)];
    const combo = ['t', 'c', 'b', 'p'].map((k) => (p[k] >= 0 ? '+' : '-')).join('');
    const arch = ARCH[combo];
    const maxAbs = Math.max(...['t', 'c', 'b', 'p'].map((k) => Math.abs(p[k])));
    const tier = maxAbs >= 86 ? '第三梯队' : maxAbs >= 66 ? '第二梯队' : '第一梯队';
    const pool = Object.keys(C).map(Number).filter((id) => id <= 48 && RAW[id].archetype === arch);
    return pool.find((id) => RAW[id].tier.startsWith(tier)) || pool[0] || 1;
  }

  /* ---------- 小工具 ---------- */
  const brk = (esc, s) => esc(s).replace(/&lt;br\s*\/?&gt;/gi, '<br>');
  const flat = (esc, s) => esc(String(s || '').replace(/\s*<br\s*\/?>\s*/gi, PA.lang === 'en' ? ' ' : '')); // 中文直接拼接，英文要补一个空格，否则两个词会粘在一起
  const tcOf = (ctx, seed) => {
    const r = ctx.seeded(seed);
    const two = (n) => String(Math.floor(r() * n)).padStart(2, '0');
    return `${two(24)}:${two(60)}:${two(60)}:${two(24)}`;
  };
  function similarity(a, b) {
    const d = ['t', 'c', 'b', 'p'].reduce((s, k) => s + Math.abs(a[k] - b[k]), 0) / 4;
    return Math.round((1 - d / 200) * 100);
  }
  function relation(a, b) {
    const ca = RAW[a.id], cb = RAW[b.id];
    if (a.id === b.id) return ['same', PA.L("同一角色", "Same Role")];
    if (ca.archetype === cb.archetype) return ['same', PA.L("同一人格切片", "Same Archetype")];
    if (['t', 'c', 'b', 'p'].every((k) => (a.p[k] >= 0) !== (b.p[k] >= 0))) return ['', PA.L("对手戏", "Scene Partners")];
    if (ca.faction === cb.faction) return ['', PA.L("同一剧本", "Same Script")];
    return ['', PA.L("跨组客串", "Crossover Cameo")];
  }

  /* ---------- 页面：入口 ---------- */
  function atlasGrid(rec, ctx, mine = false) {
    const { esc } = ctx;
    return `<div class="ls-atlas">${Object.keys(C).map((c) => `<button type="button" data-atlas-type="${esc(c)}" class="${rec && String(rec.id) === c ? 'cur' : ''}"><img src="${ctx.asset(`assets/img/lsti/${c}.webp`)}" alt="" loading="lazy" decoding="async"><b class="mono">${esc(c)}</b><span>${esc(C[c].name)}</span>${mine && rec && String(rec.id) === c ? `<small class="ls-atlas-you">${ctx.L("你", "You")}</small>` : ''}</button>`).join('')}</div>`;
  }

  function typeModal(c, ctx) {
    const { esc } = ctx, t = C[c];
    if (!t) return;
    ctx.modal(`<div class="ls ls-atlas-modal"><img src="${ctx.asset(`assets/img/lsti/${c}.webp`)}" alt="" loading="lazy" decoding="async"><div class="eyebrow">${esc(c)}</div><h4>${esc(t.name)}</h4><p>${esc(displayId(t.archetype))} · ${esc(workTitle(t.source))}</p><blockquote>${flat(esc, t.slogan)}</blockquote><button class="btn ghost small" data-close>${ctx.L("关闭", "Close")}</button></div>`);
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-atlas-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.getAttribute('data-atlas-type'), ctx)));
  }

  function atlas(view, ctx) {
    ctx.setTone('dark');
    const rec = ctx.db.me.results.lsti;

    view.innerHTML = `<section class="ls ls-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${ctx.L("No.02 · LSTI · 灵魂试镜", "No.02 · LSTI · Soul Audition")}</div><h1>${ctx.L("图鉴", "Field Guide")}</h1><p>${Object.keys(C).length}${ctx.L(" 个角色 · 点开任一角色查看详情", " characters · Select a character for details")}</p></header>
      ${atlasGrid(rec, ctx, true)}
      <div class="ls-atlas-actions"><a class="btn" href="#/v/lsti/${rec ? 'result' : ''}">${rec ? PA.L("查看我的结果", "View My Result") : PA.L("开始测试", "Start Test")}</a><a class="ls-atlas-back" href="#/v/lsti">${ctx.L("返回", "Back")}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    const { esc } = ctx;
    const me = ctx.db.me;
    const rec = me.results.lsti;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const answered = prog ? prog.answers.filter((a) => a != null).length : 0;
    const films = new Set();
    D.questions.forEach((q) => (q.fusion.match(/《[^》]+》|"[^"]+"/g) || []).forEach((f) => films.add(f)));
    const arches = new Set(Object.values(C).map((c) => c.archetype));

    view.innerHTML = `
      <section class="ls ls-intro">
        <div class="ls-grain"></div>
        <div class="wrap">
          <div class="ls-hud"><span class="ls-rec"><i></i>REC</span><span id="clock">00:00:00:00</span></div>
          <h1 class="ls-logo"><span>L</span><span>S</span><span>T</span><span>I</span></h1>
          <div class="ls-sub">${ctx.L("— 灵魂试镜 —", "— Soul Audition —")}</div>
          <p class="ls-tagline">${ctx.L("摄影机一直开着<br>而你还在扮演别人", "The camera never stops rolling.<br>Why are you still playing someone else?")}</p>
          <div class="ls-start">
            ${me.name ? '' : `<input class="field ls-name" id="aname" maxlength="24" placeholder="${ctx.L("演员姓名（写进档案卡）", "Actor name (for your file card)")}">`}
            <button class="ls-cta" id="go">${ctx.L("开始试镜", "Start Audition")}</button>
            <a class="ls-atlas-link" href="#/v/lsti/atlas">${ctx.L("先逛逛图鉴 →", "Explore the Field Guide →")}</a>
            ${answered && answered < Q.length ? `<button class="ls-cta minor" id="resume">${ctx.L(`继续上次 · 第 ${String(answered + 1).padStart(2, '0')} 幕`, `Resume · Scene ${String(answered + 1).padStart(2, '0')}`)}</button>` : ''}
            ${rec ? `<a class="ls-cta minor" href="#/v/lsti/result">${ctx.L("回顾角色 · ", "Revisit Role · ")}${esc(C[rec.id].name)}</a>` : ''}
          </div>
          <div class="ls-stats ls-stats-after">
            <div><b>${Q.length}</b><span>${ctx.L("幕荒诞分镜", "surreal scenes")}</span></div>
            <div><b>${films.size}</b><span>${ctx.L("部影像切片", "screen stories")}</span></div>
            <div><b>${Object.keys(C).length}</b><span>${ctx.L("个角色", "characters")}</span></div>
            <div><b>${arches.size}</b><span>${ctx.L("种人格切片", "archetypes")}</span></div>
          </div>
        </div>
      </section>`;

    const clock = view.querySelector('#clock');
    const t0 = Date.now();
    const tick = setInterval(() => {
      const ms = Date.now() - t0, s = Math.floor(ms / 1000);
      const p2 = (n) => String(n).padStart(2, '0');
      clock.textContent = `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}:${p2(Math.floor(ms / 1000 * 24) % 24)}`;
    }, 84); // 隔一帧更新一次时间码：仍在跳帧，重排减半
    ctx.onLeave(() => clearInterval(tick));

    const takeName = () => { const n = view.querySelector('#aname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { step: 0, answers: [], act: -1 });
      location.hash = '#/v/lsti/quiz';
    });
    const r = view.querySelector('#resume');
    if (r) r.addEventListener('click', () => { takeName(); location.hash = '#/v/lsti/quiz'; });
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    const { esc } = ctx;
    let st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.answers)) st = { step: 0, answers: [], act: -1 };
    if (st.step >= Q.length) st.step = Q.length - 1;
    let typer = null, advTimer = null, stageShown = 0, overlay = null, shown = [0, 1, 2, 3]; // shown：当前题按显示顺序排列的原始下标
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);

    function draw() {
      clearInterval(typer); clearTimeout(advTimer);
      const i = st.step, q = Q[i], sel = st.answers[i];
      const ord = ctx.optOrder(st, i, q.options.length, 'shuffle'); shown = ord;
      const actStart = Object.keys(D.acts).map(Number).filter((k) => k <= i).pop();
      const act = D.acts[actStart];
      const seen = sel != null; // 回到答过的题：场景直接全部显示
      stageShown = seen ? 3 : 0;
      view.innerHTML = `
        <section class="ls ls-quiz"><div class="wrap">
          <div class="ls-hud"><span>SCENE <b style="color:var(--ink);font-weight:400">${String(i + 1).padStart(2, '0')}</b> / ${Q.length}</span><span>CHAPTER ${act.num} · ${esc(act.title)}</span></div>
          <div class="ls-film" aria-hidden="true">${Q.map((_, k) => `<i class="${k === i ? 'now' : st.answers[k] != null ? 'done' : ''}${!seen && k === i - 1 ? ' just' : ''}"></i>`).join('')}</div>
          <div class="ls-screen">
          ${seen ? '' : `<div class="ls-clap" aria-hidden="true"><div class="arm"></div><div class="slate"><span>SCENE <b>${String(i + 1).padStart(2, '0')}</b></span><span>TAKE <b>1</b></span><span class="ttl">${esc(act.title)}</span></div></div>`}
          <h2 class="ls-qtitle">${esc(q.title)}</h2>
          <div class="ls-fusion">${ctx.L("融合切片 · ", "Scene Mashup · ")}<b>${esc(q.fusion)}</b></div>
          <div class="ls-prompter" id="pr">${q.stages.map((s, k) => `<div class="ls-stage" data-s="${k}" ${seen ? '' : 'hidden'}><span class="tag"># ${esc(s[0])}</span><p>${seen ? esc(s[1]) : ''}</p></div>`).join('')}
            <div class="ls-tap" id="tap" ${seen ? 'hidden' : ''}>${ctx.L("[ 点击直接看完 ]", "[ Tap to reveal the scene ]")}</div>
          </div>
          </div>
          <div class="ls-ask" id="ask" ${seen ? '' : 'hidden'}>${ctx.L("[ 你的第一反应是 ]", "[ Your first instinct ]")}</div>
          <div data-answers class="ls-opts ${seen ? 'show' : 'wait'}" id="opts">${ord.map((k, pos) => { const o = q.options[k]; return `<button class="ls-opt${sel === k ? ' sel' : ''}" data-k="${k}" style="--i:${pos}"><span class="k">${KEYS[pos]}</span><span><span class="act">${ctx.L("【", "[")}${esc(o[0])}${ctx.L("】", "]")}</span><span class="th">${esc(o[1])}</span></span></button>`; }).join('')}</div>
          <div class="ls-qnav">
            <button class="btn ghost small" id="prev" ${i === 0 ? 'disabled' : ''}>${ctx.L("← 重拟上一幕", "← Revisit Scene")}</button>
            <span class="hint">${ctx.L("空格推进剧情 · A–D 作答 · ← 返回", "Space: advance · A–D: answer · ←: back")}</span>
            ${sel != null ? `<button class="btn small" id="next">${i === Q.length - 1 ? PA.L("杀青", "That’s a Wrap") : PA.L("下一幕 →", "Next Scene →")}</button>` : '<span></span>'}
          </div>
        </div></section>`;
      view.querySelector('#pr').addEventListener('click', advance);
      view.querySelectorAll('.ls-opt').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.k)));
      view.querySelector('#prev').addEventListener('click', prev);
      const nx = view.querySelector('#next'); if (nx) nx.addEventListener('click', next);
      if (!seen) {
        if (actStart === i && st.act !== i) showAct(act, () => { st.act = i; persist(); advance(); });
        else advance();
      }
    }
    // 逐段打出场景，三段自动接续；打字中点一下就全部显示
    function advance() {
      if (overlay) return;
      clearTimeout(advTimer); // 段间自动接续的计时，手动推进时取消，避免重复推进
      const stages = view.querySelectorAll('.ls-stage');
      const typing = view.querySelector('.ls-stage.typing');
      if (typing) { revealAll(); return; }
      if (stageShown >= 3) return;
      const el = stages[stageShown], text = Q[st.step].stages[stageShown][1];
      stageShown++;
      el.hidden = false; el.classList.add('typing');
      const p = el.querySelector('p'); let n = 0;
      typer = setInterval(() => {
        n += 3; p.textContent = text.slice(0, n);
        if (n >= text.length) finishTyping(el);
      }, 16);
    }
    // 打字中点一下：剩下的分镜一次全部显示
    function revealAll() {
      clearInterval(typer); clearTimeout(advTimer);
      view.querySelectorAll('.ls-stage').forEach((el, k) => { el.hidden = false; el.classList.remove('typing'); el.querySelector('p').textContent = Q[st.step].stages[k][1]; });
      stageShown = 3;
      finishTyping(view.querySelectorAll('.ls-stage')[2]);
    }
    function finishTyping(el) {
      clearInterval(typer);
      el.querySelector('p').textContent = Q[st.step].stages[+el.dataset.s][1];
      el.classList.remove('typing');
      if (stageShown < 3) { clearTimeout(advTimer); advTimer = setTimeout(advance, 160); return; }
      view.querySelector('#tap').hidden = true;
      view.querySelector('#ask').hidden = false;
      const o = view.querySelector('#opts'); o.classList.remove('wait');
      requestAnimationFrame(() => o.classList.add('show'));
    }
    function showAct(act, done) {
      overlay = document.createElement('div');
      overlay.className = 'ls-act';
      overlay.innerHTML = `<div class="ch">CHAPTER</div><div class="no">${act.num}</div><h2>${esc(act.title)}</h2><p>${esc(act.subtitle)}</p><div class="ls-tap">${ctx.L("[ 点击屏幕开启这一幕 ]", "[ Tap to begin this chapter ]")}</div>`;
      document.body.appendChild(overlay);
      const close = () => { if (!overlay) return; overlay.remove(); overlay = null; done(); };
      overlay.addEventListener('click', close);
      overlay._close = close;
    }
    function pick(k) {
      if (stageShown < 3 || overlay) return;
      st.answers[st.step] = k; persist();
      PA.ctx.markPick(view, 'k', (x) => +x === k);
      clearTimeout(advTimer); advTimer = setTimeout(next, PA.ctx.ADVANCE_MS);
    }
    function prev() { if (overlay) return; if (st.step > 0) { st.step--; persist(); draw(); window.scrollTo(0, 0); } }
    function next() {
      clearTimeout(advTimer);
      if (st.answers[st.step] == null) return;
      if (st.step < Q.length - 1) { st.step++; persist(); draw(); window.scrollTo(0, 0); }
      else submit();
    }
    function submit() {
      const p = score(st.answers);
      const id = pickCharacter(p, st.answers.join(''));
      ctx.saveResult('lsti', { id, p, date: ctx.today() });
      ctx.kv.del(PROGRESS_KEY);
      cleanup(); freshRole = true;
      analyzing(view, ctx, () => { location.hash = '#/v/lsti/result'; });
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (overlay && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); overlay._close(); return; }
      const k = 'abcd'.indexOf(e.key.toLowerCase());
      if (k >= 0 && k < shown.length) pick(shown[k]);
      else if (e.key === ' ') { e.preventDefault(); advance(); }
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    function cleanup() {
      clearInterval(typer); clearTimeout(advTimer);
      document.removeEventListener('keydown', onKey);
      if (overlay) { overlay.remove(); overlay = null; }
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(cleanup);
    draw();
  }

  function analyzing(view, ctx, done) {
    view.innerHTML = '<section class="ls ls-analyze"><div class="term" id="term"></div></section>';
    const lines = [PA.L("> 收工，正在冲洗底片...", "> That’s a wrap. Developing the film..."), PA.L("> 比对 56 个角色的定妆照...", "> Comparing 56 character portraits..."), PA.L("> 检索被剪掉的隐藏角色...", "> Searching for hidden roles on the cutting-room floor..."), PA.L("> 选角完成，正在打印角色档案", "> Casting complete. Printing your character file.")];
    const term = view.querySelector('#term');
    lines.forEach((ln, i) => setTimeout(() => { const d = document.createElement('div'); d.textContent = ln; term.appendChild(d); }, i * 200));
    // 点一下即可跳过；done 只触发一次
    let fired = false; const go = () => { if (!fired) { fired = true; done(); } };
    view.addEventListener('pointerdown', go, { once: true });
    setTimeout(go, lines.length * 200 + 300);
  }

  /* ---------- 结果组件 ---------- */
  function dimsHTML(a, b, ch) {
    return `<div class="ls-dims">${DIMS.map((d) => {
      const v = a[d.k], pos = 50 + v / 2;
      const crit = !b && Math.abs(v) >= 95;
      const fill = b ? '' : `<span class="fill" style="left:${Math.min(50, pos)}%;width:${Math.abs(pos - 50)}%"></span>`;
      const dotB = b ? `<span class="dot b" style="left:${50 + b[d.k] / 2}%"></span>` : '';
      const desc = ch && ch[d.desc];
      return `<div class="ls-dim${crit ? ' crit' : ''}">
        <button type="button" ${desc ? '' : 'disabled'}>
          <span class="nm">${d.name}</span>
          <span class="val">${b ? `${Math.abs(v)}% / ${Math.abs(b[d.k])}%` : `${Math.abs(v)}% ${v >= 0 ? d.pos : d.neg}`}</span>
          <span class="ls-rail"><span class="pl${v < 0 ? ' on' : ''}">${d.neg}</span><span class="ls-track">${fill}<span class="dot" style="left:${pos}%"></span>${dotB}</span><span class="pl r${v >= 0 ? ' on' : ''}">${d.pos}</span></span>
        </button>
        ${desc ? `<div class="more"><span class="q">${d.ask}</span>${PA.ctx.esc(desc)}</div>` : ''}
      </div>`;
    }).join('')}</div>`;
  }
  const fold = (esc, title, body) => `<details class="ls-fold"><summary>${title}</summary><div>${esc(body || PA.L("暂无记录", "No entry yet"))}</div></details>`;

  /* ---------- 页面：角色档案 ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.lsti;
    if (!rec) { location.hash = '#/v/lsti'; return; }
    const ch = C[rec.id];
    const src = D.sources[rec.id] || { title: workTitle(ch.source), movie_bg: '', char_trajectory: '' };
    const name = owner.name || PA.L("无名演员", "Unnamed Actor");
    const tc = tcOf(ctx, owner.id + rec.id + rec.date);
    const combo = ['t', 'c', 'b', 'p'].map((k) => (rec.p[k] >= 0 ? '+' : '−')).join('');
    const mac = String(ch.macguffin || '').split(/<br\s*\/?>/i);
    const others = fr
      ? [{ id: null, name: ctx.db.me.name || PA.L("我", "Me"), rec: ctx.db.me.results.lsti }].filter((x) => x.rec)
      : ctx.db.friends.filter((f) => f.results.lsti).map((f) => ({ id: f.id, name: f.name, rec: f.results.lsti }));
    const vo = String(ch.vo || '');

    view.innerHTML = `
      <section class="ls ls-result"><div class="wrap">
        <div class="ls-slate">
          <div class="ls-slate-top"></div>
          <div class="ls-slate-grid">
            <div><span class="eyebrow">${ctx.L("演员", "Actor")}</span><div class="v">${esc(name)}</div></div>
            <div><span class="eyebrow">${ctx.L("试镜日期", "Audition Date")}</span><div class="v mono">${esc(rec.date)}</div></div>
            <div><span class="eyebrow">${ctx.L("时间码", "Timecode")}</span><div class="v mono">${tc}</div></div>
            <div><span class="eyebrow">${ctx.L("四维方位", "Axis Profile")}</span><div class="v mono">${combo}</div></div>
          </div>
        </div>

        <div class="ls-hero">
          <div class="ls-billtop mono">${ctx.L("WHO-OLOGY PICTURES 出品 · 一部《灵魂试镜》作品", "WHO-OLOGY PICTURES presents · A Soul Audition production")}</div>
          <div class="ls-photo" id="photo"><img src="${ctx.asset(`assets/img/lsti/${rec.id}.webp`)}" alt="${esc(ch.name)}"><span class="tc">[TC ${tc}]</span><span class="cap">ID-${String(rec.id).padStart(2, '0')}</span></div>
          <div class="ls-id">
            <span class="eyebrow">${isSSR(rec.id) ? PA.L("HIDDEN ROLE · 隐藏角色", "HIDDEN ROLE") : PA.L("YOUR ROLE · 你的灵魂角色", "YOUR SOUL ROLE")}</span>
            <div class="ls-code${isSSR(rec.id) ? ' ssr' : ''}">${esc(displayId(ch.archetype))}</div>
            <div class="ls-who">${esc(ch.name)}<small>${esc(workTitle(ch.source))}</small></div>
            <p class="ls-slogan">${flat(esc, ch.slogan)}</p>
            <div class="ls-tags"><span class="ls-tag red">${esc(displayId(ch.faction))}</span><span class="ls-tag">${esc(displayId(ch.tier))}</span></div>
            <div class="ls-phil">${ctx.L("哲学基调 · ", "Philosophical Tone · ")}${esc(ch.philosophy)}</div>
          </div>
          <div class="ls-billing"><span>${ctx.L("主演 ", "Starring ")}<b>${esc(name)}</b></span><span>${ctx.L("饰 ", "as ")}<b>${esc(ch.name)}</b></span><span>${ctx.L("原著", "Based on ")}${esc(workTitle(ch.source))}</span><span>${esc(displayId(ch.faction))}</span><span class="mono">TC ${tc}</span></div>
        </div>

        <section class="ls-sec" data-rv><h4><span class="n">01</span>${ctx.L("剧本设定", "Script Setup")}<span class="en">SCRIPT SETUP</span></h4>
          <p><b style="color:var(--ink);font-weight:400">${esc(displayId(ch.faction))}</b> ${ctx.L("——", "—")} ${esc(D.camps[rec.id] || '')}</p>
        </section>

        <section class="ls-sec" data-rv><h4><span class="n">02</span>${ctx.L("四大核心维度", "Four Core Axes")}<span class="en">FOUR AXES</span></h4>
          <p class="ls-lead">${ctx.L("点开每一维，看这个角色在这一维上的样子。", "Open an axis to see how it shapes this character.")}</p>
          ${dimsHTML(rec.p, null, ch)}
        </section>

        <section class="ls-sec ls-locked" data-rv id="sec-vo"><h4><span class="n">03</span>${ctx.L("画外音", "Voice-over")}<span class="en">VOICE OVER</span></h4>
          <button class="ls-lock" data-open="sec-vo"><span class="ls-can" aria-hidden="true"><i></i></span><span class="lbl"><b class="mono">REEL 03</b>${ctx.L("现实镜像中的你", "Your reflection in everyday life")}</span><span class="go mono">${ctx.L("开封 →", "Open →")}</span></button>
          <div class="ls-body"><div class="ls-vo"><span class="cap" id="vo-cap">${esc(vo.charAt(0))}</span><span class="rest" id="vo-rest"></span></div><div class="ls-vo-hint" id="vo-hint">${ctx.L("点亮首字，听画外音", "Tap the first letter to start the voice-over")}</div></div>
        </section>

        <section class="ls-sec ls-locked" data-rv id="sec-neg"><h4><span class="n">04</span>${ctx.L("精神底片", "The Soul on Film")}<span class="en">SPIRIT NEGATIVE</span></h4>
          <button class="ls-lock" data-open="sec-neg"><span class="ls-can" aria-hidden="true"><i></i></span><span class="lbl"><b class="mono">REEL 04</b>${ctx.L("潜意识运行法则与哲学溯源", "The workings of your subconscious and their philosophical roots")}</span><span class="go mono">${ctx.L("开封 →", "Open →")}</span></button>
          <div class="ls-body"><div class="ls-neg">
            ${[['A', ch.philA_key], ['B', ch.philB_key]].map(([x, key]) => `<div><h5>${esc(key)}</h5>
              ${fold(esc, PA.L("思想底色", "Intellectual Roots"), ch[`phil${x}_bg`])}${fold(esc, PA.L("银幕显影", "On Screen"), ch[`phil${x}_sc`])}${fold(esc, PA.L("灵魂侧写", "Soul Profile"), ch[`phil${x}_so`])}</div>`).join('')}
          </div></div>
        </section>

        <section class="ls-sec ls-locked" data-rv id="sec-dc"><h4><span class="n">05</span>${ctx.L("导演剪辑室", "Director’s Cut")}<span class="en">DIRECTOR'S CUT</span></h4>
          <button class="ls-lock" data-open="sec-dc"><span class="ls-can" aria-hidden="true"><i></i></span><span class="lbl"><b class="mono">REEL 05</b>${ctx.L("隐秘恐惧、宿命偏转与灵魂片单", "Hidden fears, alternate endings, and films for your soul")}</span><span class="go mono">${ctx.L("开封 →", "Open →")}</span></button>
          <div class="ls-body"><div class="ls-dc">
            <div class="ls-card"><div class="t">${ctx.L("灵魂麦高芬", "Your Soul’s MacGuffin")}</div><div class="s">${ctx.L("麦高芬是电影术语，指推动人物行动的隐秘恐惧或虚幻渴望", "A MacGuffin drives the plot; here, it is the hidden fear or elusive desire that drives you.")}</div><div class="b"><strong>${esc(mac[0])}</strong>${esc(mac.slice(1).join(''))}</div></div>
            <div class="ls-card"><div class="t">${ctx.L("被剪掉的结局", "The Deleted Ending")}</div><div class="s">${ctx.L("另一种可能的人生", "A life that might have been")}</div><div class="b">${esc(ch.directors_cut)}</div></div>
            <div class="ls-card"><div class="t">${ctx.L("专属放映室", "Your Private Screening")}</div><div class="s">${ctx.L("剧本溯源", "Behind the Script")}</div>
              <div class="b"><strong>${flat(esc, src.title).replace(/——/, ' —— ')}</strong></div>
              ${fold(esc, PA.L("影片背景", "Setting"), src.movie_bg)}${fold(esc, PA.L("主角轨迹", "Character Arc"), src.char_trajectory)}
              <div class="s" style="margin-top:14px">${ctx.L("平行剧目", "Parallel Stories")}</div>
              <div class="ls-films">${ch.movies.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
            </div>
          </div></div>
        </section>

        ${others.length ? `<section class="ls-sec" data-rv><h4><span class="n">06</span>${ctx.L("同组演员", "Your Castmates")}<span class="en">CAST</span></h4><div class="ls-fr">${others.map((o) => {
          const [cls, label] = relation(rec, o.rec);
          const href = fr ? `#/friend/${encodeURIComponent(fr.id)}` : `#/friend/${encodeURIComponent(o.id)}`;
          return `<a href="${href}"><span class="nm">${esc(o.name)}<small>${esc(displayId(C[o.rec.id].archetype))} · ${esc(C[o.rec.id].name)}</small></span><span class="ls-rel ${cls}">${label}</span><span class="mono" style="font-size:11px;color:var(--mute)">${ctx.L("相似 ", "Match ")}${similarity(rec.p, o.rec.p)}%</span></a>`;
        }).join('')}</div></section>` : ''}

        <section class="ls-atlas-section"><details class="pa-fold"><summary><h3>${ctx.L("完整图鉴", "Complete Field Guide")}</h3><small>${Object.keys(C).length}</small></summary><p>${ctx.L("点开任一角色查看详情", "Select a character for details")}</p>${atlasGrid(rec, ctx)}</details></section>
        <div class="ls-cut"><b>[ CUT. ]</b><p>${ctx.L("剧本推演结束。<br>这只是一场试镜，<br>但在现实里，你得继续演好你自己。", "The scene is over.<br>This was only an audition.<br>Out there, the role of you is still yours to play.")}</p></div>
        <div class="ls-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${ctx.L("与我对照", "Compare with Me")}</a><a class="btn ghost" href="#/friends">${ctx.L("返回朋友档案", "Back to Friend’s File")}</a>`
               : `<button class="btn" id="share">${ctx.L("分享我的档案", "Share My File")}</button><a class="btn ghost" href="#/v/lsti">${ctx.L("重新试镜", "Audition Again")}</a><a class="btn ghost" href="#/me">${ctx.L("查看档案卡", "View File Card")}</a>`}
        </div>
        <p class="ls-src">${ctx.L("题目、角色文案与剧照取自 who-ology.buzz/lsti（@who-ology），仅供自用", "Questions, character text, and stills from who-ology.buzz/lsti (@who-ology). For personal use only.")}</p>
      </div></section>`;

    bindAtlas(view, ctx);
    view.querySelectorAll('.ls-dim > button').forEach((b) => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));
    view.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => view.querySelector('#' + b.dataset.open).classList.add('open')));
    // 画外音：点首字开始打字，再点一下直接打完
    const cap = view.querySelector('#vo-cap'), rest = view.querySelector('#vo-rest'), hint = view.querySelector('#vo-hint');
    let voTimer = null;
    cap.addEventListener('click', () => {
      const full = vo.slice(1);
      if (voTimer) { clearInterval(voTimer); voTimer = null; rest.textContent = full; rest.classList.remove('typing'); return; }
      if (cap.classList.contains('on')) return;
      cap.classList.add('on'); hint.textContent = PA.L("再点一次首字可直接显示全文", "Tap the first letter again to reveal the full text"); rest.classList.add('typing');
      let n = 0;
      voTimer = setInterval(() => {
        n += 1; rest.textContent = full.slice(0, n);
        if (n >= full.length) { clearInterval(voTimer); voTimer = null; rest.classList.remove('typing'); hint.textContent = ''; }
      }, 30);
    });
    ctx.onLeave(() => clearInterval(voTimer));
    const sh = view.querySelector('#share');
    if (sh) sh.addEventListener('click', ctx.openShare);

    // 电脑端：剧照随鼠标轻微视差，前景字幕反向移动
    const photo = view.querySelector('#photo');
    if (ctx.fx === 'rich') {
      photo.addEventListener('pointermove', (e) => {
        const r = photo.getBoundingClientRect();
        photo.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        photo.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      photo.addEventListener('pointerleave', () => { photo.style.setProperty('--px', 0); photo.style.setProperty('--py', 0); });
    }
    ctx.reveal(view);

    // 刚杀青：片头字幕 → 光圈打开揭晓海报。点一下跳过
    const play = freshRole && !fr && ctx.fx !== 'none';
    freshRole = false;
    if (play) credits(view, ctx, [
      ['ls-c1', PA.L("一部由", "A film starring")],
      ['ls-c2', name],
      ['ls-c1', PA.L("主演的作品", "in the leading role")],
      ['ls-c3', isSSR(rec.id) ? PA.L("隐藏角色 · 现已解锁", "HIDDEN ROLE · UNLOCKED") : PA.L("本片饰演", "CAST AS")],
      ['ls-c4', displayId(ch.archetype)],
      ['ls-c5', `${ch.name}  ·  ${workTitle(ch.source)}`]
    ]);
  }

  // 片头字幕：黑场里逐行亮起，最后光圈打开
  function credits(view, ctx, lines) {
    const rich = ctx.fx === 'rich';
    const list = rich ? lines : lines.slice(3); // 手机只留「饰演 / 角色 / 出处」
    const step = rich ? 380 : 300, hold = rich ? 900 : 650;
    const ov = document.createElement('div');
    ov.className = 'ls-credits' + (rich ? ' rich' : '');
    ov.innerHTML = `<div class="in">${list.map(([c, t], k) => `<div class="${c}" style="animation-delay:${k * step}ms">${ctx.esc(t)}</div>`).join('')}</div><div class="skip mono">${ctx.L("点击跳过", "Tap to skip")}</div>`;
    document.body.appendChild(ov);
    view.querySelector('.ls-result').classList.add('pre');
    let t;
    const open = () => {
      clearTimeout(t);
      if (!ov.isConnected) return;
      ov.classList.add('out');
      view.querySelector('.ls-result').classList.remove('pre');
      view.querySelector('.ls-result').classList.add('reveal');
      setTimeout(() => ov.remove(), rich ? 900 : 450);
    };
    t = setTimeout(open, list.length * step + hold);
    ov.addEventListener('click', open);
    const prevLeave = view._cleanup; // 串接结果页已有的清理（画外音计时）
    ctx.onLeave(() => { if (prevLeave) prevLeave(); clearTimeout(t); ov.remove(); });
  }

  /* ---------- 注册 ---------- */
  PA.register({
    id: 'lsti', no: '02', title: 'LSTI', sub: 'Soul Audition',
    desc: PA.L("三十幕荒诞分镜，在 56 个被遗弃的角色里，找到你的真实剧本。", "Thirty surreal scenes. Fifty-six forgotten characters. Find the script that is truly yours."),
    meta: PA.L("30 幕 · 约 12 分钟", "30 scenes · About 12 min"), color: '#B3342A', ready: true,
    stamp: (rec) => ({ name: displayId(C[rec.id].archetype), code: C[rec.id].name.length > 6 ? `ID-${String(rec.id).padStart(2, '0')}` : C[rec.id].name }),
    share: (rec) => ({ name: displayId(C[rec.id].archetype), code: PA.L(`饰 ${C[rec.id].name}`, `as ${C[rec.id].name}`), tag: workTitle(C[rec.id].source), line: C[rec.id].slogan, img: `assets/img/lsti/${rec.id}.webp` }), // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      ctx.setTone('dark');
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    pack: (r) => [r.id, [r.p.t, r.p.c, r.p.b, r.p.p], r.date],
    dims: (r) => [r.p.t, r.p.c, r.p.b, r.p.p].map((x) => x / 100), // 高维档案用：各轴 -1..1
    axes: () => DIMS.map((d) => ({ name: d.name, pos: d.pos, neg: d.neg })), // 56 个角色不与顶点一一对应，故没有 corner
    // 式盘用：十六原型按格雷码绕圈，后接八位隐藏角色；cellFit 给示例档案按倾向找原型
    cells: () => [...Wheel.gray(4).map((g) => displayId(ARCH[g.map((x) => (x > 0 ? '+' : '-')).join('')])), ...Object.values(C).slice(48).map((x) => displayId(x.archetype))],
    cellFit: (d) => displayId(ARCH[d.map((x) => (x >= 0 ? '+' : '-')).join('')]),
    unpack(a) {
      if (!Array.isArray(a) || !C[a[0]] || !Array.isArray(a[1]) || a[1].length !== 4) return null;
      const n = (x) => Math.max(-100, Math.min(100, Math.round(Number(x) || 0)));
      return { id: Number(a[0]), p: { t: n(a[1][0]), c: n(a[1][1]), b: n(a[1][2]), p: n(a[1][3]) }, date: /^\d{4}-\d{2}-\d{2}$/.test(a[2]) ? a[2] : '' };
    },
    compare(a, b, names) {
      const ctx = PA.ctx;
      const esc = PA.ctx.esc;
      const ca = C[a.id], cb = C[b.id];
      const [, label] = relation(a, b);
      return `<div class="ls ls-cmp">
        <div class="ls-cmp-head">
          <div class="who"><div class="t">${esc(names.me)}</div><div class="n">${esc(displayId(ca.archetype))}</div><div style="font-size:12px;color:var(--mute)">${esc(ca.name)} ·${esc(workTitle(ca.source))}</div></div>
          <div class="vs"><b>${similarity(a.p, b.p)}%</b><span>${ctx.L("剧本相似度", "Script Similarity")}</span><div style="margin-top:6px"><span class="ls-rel">${label}</span></div></div>
          <div class="who b"><div class="t">${esc(names.them)}</div><div class="n">${esc(displayId(cb.archetype))}</div><div style="font-size:12px;color:var(--mute)">${esc(cb.name)} ·${esc(workTitle(cb.source))}</div></div>
        </div>
        <div class="ls-legend"><span><i></i>${esc(names.me)}</span><span><i class="b"></i>${esc(names.them)}</span></div>
        ${dimsHTML(a.p, b.p, null)}
      </div>`;
    }
  });
})();
