/* ============================================================
   No.01 PPTI · 人类精神图鉴
   计分规则与 who-ology.buzz 原站一致：
   - 每题选项给 E/I、S/N、T/F、J/P 加分，四个维度各取高者（相等取前者）
   - 隐藏结局（按顺序判定）：
       黑洞 BLACKHOLE  四个维度全部打平
       主宰 LORD       T > 10 且 F = 0 且 J > 8
       蟑螂 XIAOQIANG  J、I、N、S 都 > 10（多选才可能）
       狂徒 CHAOS      多选模式下「同题选了对立两极」累计 ≥ 25 次
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('PPTI_DATA');
  const Q = D.questions;
  const P = D.personas;
  const ORDER = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P'];
  const AXES = [
    { a: 'E', b: 'I', name: PA.L("精神状态", "Mental State"), la: PA.L("外放", "Outward"), lb: PA.L("内守", "Inward") },
    { a: 'S', b: 'N', name: PA.L("世俗感知", "Perception"), la: PA.L("具象", "Concrete"), lb: PA.L("抽象", "Abstract") },
    { a: 'T', b: 'F', name: PA.L("价值审判", "Judgment"), la: PA.L("理性", "Reason"), lb: PA.L("感性", "Feeling") },
    { a: 'J', b: 'P', name: PA.L("存在法则", "Way of Being"), la: PA.L("秩序", "Order"), lb: PA.L("漂流", "Drift") }
  ];
  const DIM_NAME = { E_I: PA.L("精神状态", "Mental State"), S_N: PA.L("世俗感知", "Perception"), T_F: PA.L("价值审判", "Judgment"), J_P: PA.L("存在法则", "Way of Being") };
  const PROGRESS_KEY = 'pa.ppti.progress';
  let freshReport = false; // 刚交卷：结果页播放「打印诊断书」，之后再打开只淡入

  /* 原站「病灶偏移」文案：按比例分六档 */
  const ANALYSIS = [
    [PA.L("你的精神极度外放，呈现出一种近乎狂躁的吞噬欲，试图将所有外部客体卷入你的引力场。", "Your psyche radiates outward with an almost manic hunger, trying to drag every external object into its gravitational field."), PA.L("你有着强烈的向外扩张倾向，习惯通过干预和征服外部世界来确认自身的存在感。", "You have a powerful urge to expand outward, affirming your existence by meddling in and conquering the world around you."), PA.L("你倾向于向外汲取能量，虽然这有时会演变为一种轻度的自我扩张。", "You tend to draw energy from the outside world, though this can tip into a mild inflation of the self."), PA.L("你倾向于向内构筑防线，这是一种对外界过度侵扰的轻度病理性自保。", "You tend to build defenses within: a mildly pathological way of protecting yourself from an intrusive world."), PA.L("你构筑了坚固的心理壁垒，习惯在深度内耗中完成自我审查，排斥无意义的社交刮擦。", "You have built formidable mental walls. You conduct your self-examinations through exhausting inner conflict and reject pointless social friction."), PA.L("你切断了所有与外界的能量交互，处于一种病理性的精神休眠，对人类有着生理性的厌倦。", "You have severed every exchange of energy with the outside world, entering a pathological mental hibernation. Humanity makes you physically tired.")],
    [PA.L("你被死死钉在物理现实的十字架上，拒绝相信任何抽象的许诺，是绝对的经验主义暴徒。", "You are nailed to the cross of physical reality. You refuse every abstract promise: an uncompromising thug of empiricism."), PA.L("你有着强烈的现实掌控欲，只相信可被测量与兑现的物质，对虚无缥缈的宏大叙事嗤之以鼻。", "You crave control over reality, trusting only what can be measured and delivered. Grand narratives built on thin air earn nothing but your scorn."), PA.L("你受困于具象的物质与感官，在坚实的物理现实中寻找着安全感。", "You are trapped in the tangible world of matter and sensation, seeking safety in solid physical reality."), PA.L("你时常悬浮于抽象与思辨之中，比起眼前的苟且，你更在意那些看不见的意义碎片。", "You often float among abstractions and speculation. The unseen fragments of meaning matter more to you than the daily grind."), PA.L("你患有严重的现实脱离症，在形而上的废墟里搭建着只属于你自己的巴别塔。", "You suffer from a severe detachment from reality, building your own Tower of Babel in the ruins of metaphysics."), PA.L("你彻底剥离了肉身的重力，悬浮于极度抽象的虚无之中，对现实的庸常有着近乎生理性的排斥。", "You have shed the gravity of the flesh and drift through a void of pure abstraction. The banality of reality provokes an almost physical revulsion.")],
    [PA.L("你切除了名为共情的冗余器官，化身为一台绝对理性的暴君机器，用冰冷的手术刀解剖一切温情。", "You have removed the redundant organ called empathy and become a machine of absolute rational tyranny, dissecting every tender feeling with a cold scalpel."), PA.L("你将逻辑奉为圭臬，习惯用冰冷的利弊分析来防御情感的渗透，对情绪勒索绝对免疫。", "Logic is your gospel. Cold cost-benefit analysis keeps feelings at bay, leaving you utterly immune to emotional blackmail."), PA.L("你崇尚解剖逻辑，试图用理性切割掉日常生活中那些粘稠的情绪。", "You worship the logic of dissection, trying to cut the sticky emotions out of daily life with reason."), PA.L("你沉溺于混沌的感性共鸣，灵魂的边界偶尔会被他人的痛苦渗透。", "You lose yourself in the murky resonance of emotion. Sometimes the pain of others seeps through the boundaries of your soul."), PA.L("你患有严重的共情泛滥，极易将他人的苦难吸收为自身的伤口，在情感的泥沼中反复献祭。", "You suffer from a severe overflow of empathy, readily absorbing the suffering of others as your own wounds and sacrificing yourself again and again in the emotional mire."), PA.L("你深陷于绝对的感性黑洞，灵魂的边界极度脆弱，甚至会因为一滴他人的眼泪而引发自身的精神海啸。", "You are trapped in a black hole of pure feeling. The boundaries of your soul are so fragile that a single tear from someone else can trigger a psychic tsunami.")],
    [PA.L("你是强迫症晚期的秩序狂徒，容不下生命中哪怕一毫米的偏差，试图用钢铁般的计划锁死不可知的命运。", "You are a terminally compulsive zealot for order, unable to tolerate a millimeter of deviation. You try to pin an unknowable fate beneath ironclad plans."), PA.L("你患有严重的控制癖，必须将一切变量关进名为“计划”的牢笼才能获得喘息。", "Your need for control is so severe that you can only breathe once every variable is locked inside a cage called a plan."), PA.L("你迷恋规则与掌控，试图在草台班子般的世界里建立微观的个人秩序。", "You are in love with rules and control, trying to establish a tiny pocket of personal order in a world that is clearly winging it."), PA.L("你随波于无序的熵增与漂流，在失控的边缘试探着生存的随机性。", "You drift with the rising tide of entropy, testing the randomness of survival at the edge of losing control."), PA.L("你是一个彻底的解构主义者，厌恶一切框架与DDL，在无目的的漫游中消耗着生命。", "You are a thoroughgoing deconstructionist who loathes every framework and deadline, spending your life in aimless wandering."), PA.L("你彻底放弃了对方向盘的争夺，以一种近乎赴死的姿态跃入随机性的洪流，在绝对的失控中品尝自由。", "You have abandoned the fight for the steering wheel and thrown yourself into the current of chance with an almost suicidal resolve, tasting freedom in total loss of control.")]
  ];
  const tier = (r) => (r >= 0.9 ? 0 : r >= 0.75 ? 1 : r > 0.5 ? 2 : r >= 0.25 ? 3 : r > 0.1 ? 4 : 5);
  const ratio = (s, ax) => { const t = s[ax.a] + s[ax.b]; return t ? s[ax.a] / t : 0.5; };

  /* 红笔圈注：一笔没闭合的椭圆，选中时描出来 */
  const PEN = '<svg class="pen" viewBox="0 0 44 30" aria-hidden="true"><path pathLength="1" d="M30 5 C 18 1, 4 6, 4 15 C 4 25, 22 28, 34 23 C 44 18, 41 6, 26 4"/></svg>';
  // 监护仪心电线：240 宽一段，含两次心跳，平移循环
  const MON_PATH = (() => {
    let d = 'M0 18';
    [0, 120].forEach((x) => { d += ` L${x + 30} 18 Q${x + 36} 14 ${x + 42} 18 L${x + 54} 18 L${x + 58} 21 L${x + 63} 4 L${x + 68} 26 L${x + 72} 18 L${x + 84} 18 Q${x + 94} 12 ${x + 104} 18 L${x + 120} 18`; });
    return d;
  })();

  /* ---------- 计分 ---------- */
  function score(answers, mode) {
    const s = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    let contra = 0;
    Q.forEach((q, i) => {
      const dims = new Set();
      (answers[i] || []).forEach((oi) => {
        const sc = q.options[oi][1];
        for (const k in sc) { s[k] += sc[k]; dims.add(k); }
      });
      if (mode === 'multi') for (const ax of AXES) if (dims.has(ax.a) && dims.has(ax.b)) contra++;
    });
    let t = (s.E >= s.I ? 'E' : 'I') + (s.S >= s.N ? 'S' : 'N') + (s.T >= s.F ? 'T' : 'F') + (s.J >= s.P ? 'J' : 'P');
    if (s.E === s.I && s.S === s.N && s.T === s.F && s.J === s.P) t = 'BLACKHOLE';
    else if (s.T > 10 && s.F === 0 && s.J > 8) t = 'LORD';
    else if (s.J > 10 && s.I > 10 && s.N > 10 && s.S > 10) t = 'XIAOQIANG';
    else if (mode === 'multi' && contra >= 25) t = 'CHAOS';
    if (!P[t]) t = 'ESTJ';
    return { type: t, scores: s, contra };
  }

  /* ---------- 页面：入口 ---------- */
  function atlasGrid(rec, ctx, mine = false) {
    const { esc } = ctx;
    return `<div class="pp-atlas">${Object.keys(P).map((c) => `<button type="button" data-atlas-type="${esc(c)}" class="${rec && String(rec.type) === c ? 'cur' : ''}"><img src="${ctx.asset(`assets/img/ppti/${c}.webp`)}" alt="" loading="lazy" decoding="async"><b class="mono">${esc(c)}</b><span>${esc(P[c].name)}</span>${mine && rec && String(rec.type) === c ? `<small class="pp-atlas-you">${PA.L("你", "You")}</small>` : ''}</button>`).join('')}</div>`;
  }

  function typeModal(c, ctx) {
    const { esc } = ctx, t = P[c];
    if (!t) return;
    ctx.modal(`<div class="pp pp-atlas-modal"><img src="${ctx.asset(`assets/img/ppti/${c}.webp`)}" alt="" loading="lazy" decoding="async"><div class="eyebrow">${esc(c)}</div><h4>${esc(t.name)}</h4><blockquote>${esc(t.declaration).replace(/&lt;br&gt;/gi, '<br>')}</blockquote><p>${esc(t.pathology)}</p><button class="btn ghost small" data-close>${PA.L("关闭", "Close")}</button></div>`);
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-atlas-type]').forEach((b) => b.addEventListener('click', () => typeModal(b.getAttribute('data-atlas-type'), ctx)));
  }

  function atlas(view, ctx) {
    ctx.setTone('dark');
    const rec = ctx.db.me.results.ppti;

    view.innerHTML = `<section class="pp pp-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${PA.L("No.01 · PPTI · 人类精神图鉴", "No.01 · PPTI · A Field Guide to the Human Psyche")}</div><h1>${PA.L("图鉴", "Field Guide")}</h1><p>${Object.keys(P).length} ${PA.L("种类型 · 点开任一类型查看详情", "types · Select any type to explore")}</p></header>
      ${atlasGrid(rec, ctx, true)}
      <div class="pp-atlas-actions"><a class="btn" href="#/v/ppti/${rec ? 'result' : ''}">${rec ? PA.L("查看我的结果", "My Results") : PA.L("开始测试", "Take the Test")}</a><a class="pp-atlas-back" href="#/v/ppti">${PA.L("返回", "Back")}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    ctx.setTone('dark');
    const { esc } = ctx;
    const me = ctx.db.me;
    const rec = me.results.ppti;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const answered = prog ? prog.answers.filter((a) => a && a.length).length : 0;
    let mode = (prog && prog.mode) || 'single';
    const tips = { single: PA.L("每题只选最接近你的一项，凭第一反应作答。", "Choose the one answer that fits you best. Trust your first instinct."), multi: PA.L("可以多选。若同一题里反复横跳在两极之间，可能会触发隐藏结局。", "Choose as many as you like. Keep picking opposite extremes and you might unlock a hidden outcome.") };

    view.innerHTML = `
      <section class="pp pp-intro">
        <div class="pp-grain"></div>
        <div class="wrap" style="position:relative">
          <div class="pp-term" id="term"></div>
          <div class="pp-body" id="body">
            <h1 class="pp-logo">PPTI</h1>
            <div class="pp-subtitle">${PA.L("— 人类精神图鉴 —", "— A Field Guide to the Human Psyche —")}</div>
            <p class="pp-slogan">${PA.L("在必须假装正常的时代，<br>承认自己有病，是一场最伟大的反叛", "In an age that demands you act normal,<br>owning your madness is the ultimate rebellion.")}</p>
            <div class="pp-start">
              <span class="eyebrow">${PA.L("答题模式 · MODE_SELECT", "ANSWER MODE · MODE_SELECT")}</span>
              <div class="pp-mode" role="group"><button data-m="single">${PA.L("直觉单选", "Single Choice")}</button><button data-m="multi">${PA.L("纠结多选", "Multiple Choice")}</button></div>
              <div class="pp-mode-tip" id="tip"></div>
              ${me.name ? '' : `<input class="field pp-name" id="pname" maxlength="24" placeholder="${PA.L("病患姓名（写进档案卡）", "Patient name (for your file card)")}">`}
              <button class="pp-bracket pp-go" id="go">${PA.L("开始诊断", "Begin Diagnosis")}</button>
            <a class="pp-atlas-link" href="#/v/ppti/atlas">${PA.L("先逛逛图鉴 →", "Explore the Field Guide →")}</a>
              ${answered && answered < Q.length ? `<button class="pp-bracket minor" id="resume">[ ${PA.L("继续上次", "Resume")} · ${String(answered).padStart(2, '0')} / ${Q.length} ]</button>` : ''}
              ${rec ? `<a class="pp-bracket minor" href="#/v/ppti/result" style="text-decoration:none">[ ${PA.L("查阅我的病历", "My Case File")} · ${esc(P[rec.type].name)} ]</a>` : ''}
            </div>
            <div class="pp-panel">
              <h5>POSSIBLE PSYCHO TEST IDENTIFICATION</h5>
              <p><q>${PA.L("你没有疯，是这个世界病了。", "You are not mad. The world is sick.")}</q></p>
              <p>${PA.L("这里不测职业潜力，也不评性格优劣。三十道病理切片，背后各站着一位哲人的幽灵，确诊你在这荒谬世间为了自保而长出的「獠牙」与「病灶」。", "No career predictions. No personality grades. Thirty psychological specimens, each haunted by a philosopher, reveal the fangs and fractures you developed to survive this absurd world.")}</p>
              <p>${PA.L("请诚实面对你的焦虑、虚无与狂躁。现在，请坐下，接受这份迟到的确诊。", "Be honest about your anxiety, emptiness, and mania. Take a seat. Your diagnosis is long overdue.")}</p>
            </div>
          </div>
        </div>
      </section>`;

    const setMode = (m) => {
      mode = m;
      view.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
      view.querySelector('#tip').textContent = tips[m];
    };
    setMode(mode);
    view.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.m)));

    const takeName = () => { const n = view.querySelector('#pname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { mode, step: 0, answers: [] });
      location.hash = '#/v/ppti/quiz';
    });
    const r = view.querySelector('#resume');
    if (r) r.addEventListener('click', () => { takeName(); location.hash = '#/v/ppti/quiz'; });

    // 终端打字：点一下任意处可跳过
    const lines = [PA.L("> 初始化接口...", "> Initializing interface..."), PA.L("> 正在提取灵魂切片...", "> Extracting soul samples..."), PA.L("> 精神防御壁垒已识别", "> Psychological defenses identified"), PA.L("> 档案馆 No.01 · 病历科已接入", "> Archive No.01 · Clinical records connected")];
    const term = view.querySelector('#term'), body = view.querySelector('#body');
    let skip = false, alive = true;
    const reveal = () => { skip = true; body.classList.add('on'); };
    view.addEventListener('pointerdown', reveal, { once: true });
    ctx.onLeave(() => { alive = false; });
    (async () => {
      for (const ln of lines) {
        const d = document.createElement('div'); d.className = 'cur'; term.appendChild(d);
        for (let i = 1; i <= ln.length; i++) {
          if (!alive) return;
          d.textContent = ln.slice(0, i);
          if (!skip) await new Promise((r2) => setTimeout(r2, 14));
        }
        d.className = '';
        if (!skip) await new Promise((r2) => setTimeout(r2, 90));
      }
      if (alive) { term.lastChild.className = 'cur'; reveal(); }
    })();
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    let st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.answers)) st = { mode: 'single', step: 0, answers: [] };
    const multi = st.mode === 'multi';
    const keys = ['A', 'B', 'C', 'D'];
    let timer, dir = 1, shown = [0, 1, 2, 3]; // shown：当前题按显示顺序排列的原始下标
    // 电脑端：鼠标是一圈显微镜视野，视野外压暗（纯装饰，不拦截点击）
    let lens = null;
    const onMove = (e) => { lens.style.setProperty('--mx', e.clientX + 'px'); lens.style.setProperty('--my', e.clientY + 'px'); lens.classList.add('on'); };
    if (ctx.fx === 'rich') {
      lens = document.createElement('div');
      lens.className = 'pp-lens';
      lens.innerHTML = '<i class="ring"></i><span class="mag mono">OBJ ×400</span>';
      document.body.appendChild(lens);
      document.addEventListener('pointermove', onMove);
    }

    // 监护仪：一条持续走动的心电线；每作答一次，跳出一个大波，心率读数跟着变
    const monHTML = () => `<span class="pp-mon" aria-hidden="true"><svg viewBox="0 0 240 30" preserveAspectRatio="none"><g class="run"><path d="${MON_PATH}"/><path d="${MON_PATH}" transform="translate(240 0)"/></g></svg><i class="hr mono">HR <b>72</b></i></span>`;
    function draw() {
      const oldMon = view.querySelector('.pp-mon');
      const i = st.step, q = Q[i], sel = st.answers[i] || [];
      const ord = ctx.optOrder(st, i, q.options.length, 'flip'); shown = ord;
      view.innerHTML = `
        <section class="pp pp-quiz"><div class="wrap">
          <div class="pp-qhead">
            <span class="n"><b>${String(i + 1).padStart(2, '0')}</b>/ ${Q.length} · ${PA.L("病理切片", "Specimen")}</span>
            ${monHTML()}
            <span class="eyebrow">[ ${DIM_NAME[q.dim]} ] · ${multi ? PA.L("纠结多选", "Multiple Choice") : PA.L("直觉单选", "Single Choice")}</span>
          </div>
          <div class="pp-rack" aria-hidden="true">${Q.map((_, k) => `<i class="${k === i ? 'now' : (st.answers[k] && st.answers[k].length) ? 'done' : ''}"><b></b></i>`).join('')}</div>
          <div class="pp-slide${dir < 0 ? ' back' : ''}">
          <div class="pp-lbl"><span>SLIDE ${String(i + 1).padStart(2, '0')}</span><span>×${[40, 100, 400][i % 3]} · H&amp;E</span><span class="pt">${ctx.esc(ctx.db.me.name || PA.L("无名氏", "Anonymous"))}</span></div>
          <div class="pp-glass">
          <p class="pp-q">${ctx.esc(q.text)}</p>
          <div class="pp-opts" data-answers data-noring>${ord.map((k, pos) => { const o = q.options[k]; return `<button class="pp-opt${sel.includes(k) ? ' sel' : ''}" data-k="${k}"><span class="k">${multi ? '<span class="box"></span>' : ''}<span class="kl">${keys[pos]}${PEN}</span></span><span class="tx">${ctx.esc(o[0])}</span><span class="pos mono" aria-hidden="true">${PA.L("已标注", "MARKED")}</span></button>`; }).join('')}</div>
          </div>
          </div>
          <div class="pp-qnav">
            <button class="btn ghost small" id="prev" ${i === 0 ? 'disabled' : ''}>${PA.L("← 上一题", "← Back")}</button>
            <span class="pp-hint">${PA.L("键盘 A–D 选择 · ← → 翻页", "A–D to select · ← → to navigate")}</span>
            <button class="btn small" id="next" ${sel.length ? '' : 'disabled'}>${i === Q.length - 1 ? PA.L("提交诊断", "Get Diagnosis") : PA.L("下一题 →", "Next →")}</button>
          </div>
        </div></section>`;
      if (oldMon) view.querySelector('.pp-mon').replaceWith(oldMon); // 换题时保留监护仪，心电线不重新起跑
      view.querySelectorAll('.pp-opt').forEach((b) => b.addEventListener('click', (e) => pick(+b.dataset.k, e)));
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#next').addEventListener('click', next);
    }
    function persist() { ctx.kv.set(PROGRESS_KEY, st); }
    function pick(k, e) {
      const i = st.step; let sel = st.answers[i] || [];
      if (multi) sel = sel.includes(k) ? sel.filter((x) => x !== k) : sel.concat(k).sort();
      else sel = [k];
      st.answers[i] = sel; persist();
      // 染色从点击处晕开（键盘作答时从选项左侧晕开）
      const btn = view.querySelector(`.pp-opt[data-k="${k}"]`);
      if (btn) { const r = btn.getBoundingClientRect(); btn.style.setProperty('--sx', (e && e.clientX ? e.clientX - r.left : 24) + 'px'); btn.style.setProperty('--sy', (e && e.clientY ? e.clientY - r.top : r.height / 2) + 'px'); }
      PA.ctx.markPick(view, 'k', (x) => sel.includes(+x));
      const mon = view.querySelector('.pp-mon');
      if (mon && sel.includes(k)) {
        mon.classList.remove('beat'); void mon.offsetWidth; mon.classList.add('beat');
        const n = st.answers.filter((a) => a && a.length).length;
        mon.querySelector('b').textContent = 68 + ((n * 13 + k * 7) % 29); // 装饰读数：随作答跳动
      }
      if (!sel.length) view.querySelector('#next').disabled = true;
      if (!multi) { clearTimeout(timer); timer = setTimeout(next, PA.ctx.ADVANCE_MS); }
    }
    function prev() { clearTimeout(timer); if (st.step > 0) { dir = -1; st.step--; persist(); draw(); window.scrollTo(0, 0); } }
    function next() {
      clearTimeout(timer);
      if (!(st.answers[st.step] || []).length) return;
      if (st.step < Q.length - 1) { dir = 1; st.step++; persist(); draw(); window.scrollTo(0, 0); }
      else submit();
    }
    function submit() {
      const r = score(st.answers, st.mode);
      const rec = { type: r.type, scores: r.scores, mode: st.mode, date: ctx.today() };
      ctx.saveResult('ppti', rec);
      ctx.kv.del(PROGRESS_KEY);
      document.removeEventListener('keydown', onKey);
      dropLens(); freshReport = true;
      analyzing(view, ctx, () => { location.hash = '#/v/ppti/result'; });
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      const k = 'abcd'.indexOf(e.key.toLowerCase());
      if (k >= 0 && k < shown.length) pick(shown[k]);
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight' || (e.key === 'Enter' && multi)) next();
    }
    document.addEventListener('keydown', onKey);
    const dropLens = () => { if (lens) { lens.remove(); lens = null; document.removeEventListener('pointermove', onMove); } };
    ctx.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); dropLens(); });
    if (st.step >= Q.length) st.step = Q.length - 1;
    draw();
  }

  function analyzing(view, ctx, done) {
    ctx.setTone('dark');
    view.innerHTML = '<section class="pp pp-analyze"><div class="pp-term" id="term"></div></section>';
    const lines = [PA.L("> 正在比对 16 位先哲的灵魂切片...", "> Comparing soul samples from 16 philosophers..."), PA.L("> 计算病灶偏移量...", "> Calculating deviations..."), PA.L("> 检索隐藏病例库...", "> Searching hidden case files..."), PA.L("> 确诊完成，正在打印诊断书", "> Diagnosis complete. Printing report")];
    const term = view.querySelector('#term');
    lines.forEach((ln, i) => setTimeout(() => { const d = document.createElement('div'); d.textContent = ln; term.appendChild(d); }, i * 200));
    // 点一下即可跳过；done 只触发一次
    let fired = false; const go = () => { if (!fired) { fired = true; done(); } };
    view.addEventListener('pointerdown', go, { once: true });
    setTimeout(go, lines.length * 200 + 300);
  }

  /* ---------- 结果组件 ---------- */
  function axesHTML(a, b) {
    return `<div class="pp-axes">${AXES.map((ax) => {
      const ra = ratio(a, ax);
      const pa = (1 - ra) * 100; // 左端是 a 极（E/S/T/J）
      const fillL = Math.min(pa, 50), fillW = Math.abs(pa - 50);
      const dotB = b ? `<span class="dot b" style="left:${(1 - ratio(b, ax)) * 100}%"></span>` : '';
      const tie = !b && ra === 0.5, winA = ra >= 0.5 && !tie; // 打平时两边都不高亮，计分仍按原站规则归左极
      return `<div class="pp-axis">
        <span class="p${winA ? ' win' : ''}"><b>${ax.a}</b>${ax.la}</span>
        <span class="pp-track">${b ? '' : `<span class="fill" style="left:${fillL}%;width:${fillW}%"></span>`}<span class="dot" style="left:${pa}%"></span>${dotB}</span>
        <span class="p rt${winA || tie ? '' : ' win'}"><b>${ax.b}</b>${ax.lb}</span>
        <span class="pp-axis-cap">${ax.name}${b ? '' : ` · ${Math.round(ra * 100)} : ${Math.round((1 - ra) * 100)}`}${tie ? PA.L(` · 势均力敌，按原站规则记为 ${ax.a}`, ` · Evenly split; scored as ${ax.a} by the original rule`) : ''}</span>
      </div>`;
    }).join('')}</div>`;
  }
  // 心电图：四段波形，每段 QRS 波的高低与方向 = 该维偏向哪一极、偏多少
  function ecgHTML(sc) {
    const W = 640, H = 150, mid = 78, seg = W / 4;
    let d = `M0 ${mid}`;
    const labels = [];
    AXES.forEach((ax, i) => {
      const x = i * seg, lean = (ratio(sc, ax) - 0.5) * 2; // −1…1，正为左极（E/S/T/J）
      const amp = 10 + Math.abs(lean) * 52, up = lean >= 0 ? -1 : 1;
      d += ` L${x + 26} ${mid} Q${x + 34} ${mid - 9} ${x + 42} ${mid} L${x + 58} ${mid}` +   // P 波
           ` L${x + 63} ${mid - up * 8} L${x + 70} ${mid + up * amp} L${x + 78} ${mid - up * amp * 0.32} L${x + 84} ${mid}` + // QRS
           ` L${x + 98} ${mid} Q${x + 112} ${mid - 14} ${x + 126} ${mid} L${x + seg} ${mid}`; // T 波
      const win = lean >= 0 ? ax.a : ax.b;
      labels.push(`<text x="${x + 72}" y="${H - 6}" text-anchor="middle">${ax.name} · ${win} ${Math.round(Math.max(ratio(sc, ax), 1 - ratio(sc, ax)) * 100)}%</text>`);
    });
    const grid = Array.from({ length: 33 }, (_, k) => `<line x1="${k * 20}" y1="0" x2="${k * 20}" y2="${H - 22}" class="${k % 5 ? '' : 'mj'}"/>`).join('') +
                 Array.from({ length: 7 }, (_, k) => `<line x1="0" y1="${k * 20 + 8}" x2="${W}" y2="${k * 20 + 8}" class="${(k + 1) % 5 ? '' : 'mj'}"/>`).join('');
    return `<figure class="pp-ecg" data-rv><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${PA.L("四维病灶心电图", "Four-axis psychological ECG")}">
      <g class="grid">${grid}</g><path class="trace" pathLength="1" d="${d}"/><circle class="blip" r="3.5" cx="${W - 2}" cy="${mid}"/>
      <g class="lab">${labels.join('')}</g></svg><figcaption>${PA.L("LEAD · PPTI — 波峰朝上偏左极（E/S/T/J），朝下偏右极；越高越偏", "LEAD · PPTI — Upward peaks favor E/S/T/J; downward peaks favor their opposites. Taller peaks mean stronger leanings.")}</figcaption></figure>`;
  }
  const mateHTML = (str, esc) => {
    const m = String(str || '').replace(/<br>/gi, '').match(/^(.*?)\s*\((.*?)\)\s*$/);
    return m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(str);
  };
  function relation(pa, pb, ta, tb) {
    if (ta === tb) return ['same', PA.L("同源病例", "Same Diagnosis")];
    if (pa.partnerMate && pa.partnerMate.includes(pb.name)) return ['mate', PA.L("灵魂病友", "Kindred Patient")];
    if (pa.partnerEnemy && pa.partnerEnemy.includes(pb.name)) return ['foe', PA.L("天生宿敌", "Born Nemesis")];
    if (pb.partnerMate && pb.partnerMate.includes(pa.name)) return ['mate', PA.L("对方视你为病友", "Their Kindred Patient")];
    if (pb.partnerEnemy && pb.partnerEnemy.includes(pa.name)) return ['foe', PA.L("对方视你为宿敌", "Their Nemesis")];
    return ['', PA.L("陌生病友", "Fellow Patient")];
  }
  function similarity(a, b) {
    const d = AXES.reduce((acc, ax) => acc + Math.abs(ratio(a, ax) - ratio(b, ax)), 0) / AXES.length;
    return Math.round((1 - d) * 100);
  }

  /* ---------- 页面：诊断书 ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.ppti;
    if (!rec) { location.hash = '#/v/ppti'; return; }
    const p = P[rec.type];
    const name = owner.name || PA.L("无名氏", "Anonymous");
    const rnd = ctx.seeded(owner.id + rec.type + rec.date);
    const bars = Array.from({ length: 64 }, () => `<i style="width:${1 + Math.floor(rnd() * 3)}px;margin-right:${Math.floor(rnd() * 3)}px"></i>`).join('');
    const caseNo = `${p.code.replace('No.', '')}-${owner.id.slice(0, 4)}`;
    const rar = p.rarity;
    const rarDesc = rar < 1 ? PA.L("危险：极强精神污染性", "Dangerous: highly contagious to the psyche") : rar <= 5 ? PA.L("罕见：极少数人携带", "Rare: very few carriers") : PA.L("易感：常态化蔓延", "Widespread: transmission is routine");
    const analysis = AXES.map((ax, i) => `<p>${esc(ANALYSIS[i][tier(ratio(rec.scores, ax))])}</p>`).join('');

    // 档案里同做过 PPTI 的人
    const others = fr
      ? [{ id: null, name: ctx.db.me.name || PA.L("我", "Me"), rec: ctx.db.me.results.ppti }].filter((x) => x.rec)
      : ctx.db.friends.filter((f) => f.results.ppti).map((f) => ({ id: f.id, name: f.name, rec: f.results.ppti }));

    const print = freshReport && !fr && ctx.fx !== 'none';
    freshReport = false;
    view.innerHTML = `
      <section class="pp pp-report${print ? ' printing' : ''}"><div class="wrap">
        ${print ? '<div class="pp-printer" aria-hidden="true"><span class="mono">PPTI-CLINIC · PRINTING DIAGNOSIS</span><i class="slot"><b></b></i></div>' : ''}
        <div class="pp-feed">
        <article class="pp-sheet">
          <header class="pp-sheet-top">
            <div><div class="eyebrow">PPTI · Psychiatric Clinic</div><h3>${PA.L("精神诊断书", "Psychiatric Report")}</h3></div>
            <div class="r">${PA.L("病历号", "Case No.")} <b>${esc(caseNo)}</b><br>${esc(p.code)} / 16</div>
          </header>
          <div class="pp-pt">
            <div><span class="eyebrow">${PA.L("病患", "Patient")}</span><div class="v">${esc(name)}</div></div>
            <div><span class="eyebrow">${PA.L("确诊日期", "Diagnosis Date")}</span><div class="v mono" style="font-size:14px">${esc(rec.date)}</div></div>
            <div><span class="eyebrow">${PA.L("问诊方式", "Answer Mode")}</span><div class="v">${rec.mode === 'multi' ? PA.L("纠结多选", "Multiple Choice") : PA.L("直觉单选", "Single Choice")}</div></div>
            <div><span class="eyebrow">${PA.L("病型代号", "Type Code")}</span><div class="v mono" style="font-size:14px">${esc(rec.type)}</div></div>
          </div>
          <div class="pp-main">
            <div class="pp-portrait"><div class="pp-scan"><img src="${ctx.asset(`assets/img/ppti/${rec.type}.webp`)}" alt="${esc(p.archetype)}"><i class="line"></i></div><div class="pp-barcode">${bars}</div></div>
            <div class="pp-diag">
              <div class="pp-seal">${PA.L("确诊", "CONFIRMED")}<small>PPTI</small></div>
              <div class="label">${PA.L("DIAGNOSIS · 确诊为", "DIAGNOSIS")}</div>
              <div class="name">${esc(p.name)}</div>
              <div class="en">${esc(p.englishName)}</div>
              <div class="anc">${PA.L("灵魂先祖", "Spiritual Ancestor")}<b>${esc(p.archetype)}</b></div>
              <blockquote class="pp-decl">${esc(p.declaration).replace(/&lt;br&gt;/gi, '<br>')}</blockquote>
            </div>
          </div>
          <section class="pp-sec" data-rv><h4><span>01</span>${PA.L("病理分析", "Pathology")}</h4><div>${esc(p.pathology)}</div></section>
          <section class="pp-sec" data-rv><h4><span>02</span>${PA.L("病源追溯", "Origins")}</h4><div>${esc(p.origin)}</div></section>
          <section class="pp-sec" data-rv><h4><span>03</span>${PA.L("病灶偏移", "Deviations")}</h4><div>${ecgHTML(rec.scores)}${axesHTML(rec.scores)}<div class="pp-analysis">${analysis}</div></div></section>
          <section class="pp-sec" data-rv><h4><span>04</span>${PA.L("医嘱", "Prescription")}</h4><div><p class="rx" style="margin:0">${esc(p.prescription)}</p></div></section>
          <section class="pp-sec" data-rv><h4><span>05</span>${PA.L("病友关系", "Patient Relations")}</h4><div>
            <div class="pp-mates">
              <div class="pp-mate"><div class="t">${PA.L("灵魂病友 · MATE", "KINDRED PATIENT · MATE")}</div><div class="n">${mateHTML(p.partnerMate, esc)}</div></div>
              <div class="pp-mate"><div class="t">${PA.L("天生宿敌 · ENEMY", "BORN NEMESIS · ENEMY")}</div><div class="n">${mateHTML(p.partnerEnemy, esc)}</div></div>
            </div>
            <div class="pp-rarity" style="margin-top:16px"><span class="eyebrow">${PA.L("稀有度", "Rarity")}</span><span class="mono">${rar}%</span><span class="bar"><i style="width:${Math.min(100, rar * 4)}%"></i></span></div>
            <div style="font-size:12px;color:var(--mute);margin-top:2px">${rarDesc}${PA.L("（原站设定值，非统计数据）", " (Assigned by the original site; not statistical data)")}</div>
          </div></section>
          ${others.length ? `<section class="pp-sec" data-rv><h4><span>06</span>${PA.L("档案里的病友", "Fellow Patients")}</h4><div><div class="pp-fr">${others.map((o) => {
            const op = P[o.rec.type];
            const [cls, label] = relation(p, op, rec.type, o.rec.type);
            const href = fr ? `#/friend/${encodeURIComponent(fr.id)}` : `#/friend/${encodeURIComponent(o.id)}`;
            return `<a href="${href}"><span class="nm">${esc(o.name)} <span class="ty" style="color:var(--mute)">· ${esc(op.name)}</span></span><span class="tag ${cls}">${label}</span><span class="mono" style="font-size:11px;color:var(--mute)">${PA.L("相似", "Similarity")} ${similarity(rec.scores, o.rec.scores)}%</span></a>`;
          }).join('')}</div></div></section>` : ''}
        </article>
        </div>
        <section class="pp-atlas-section"><details class="pa-fold"><summary><h3>${PA.L("完整图鉴", "Full Field Guide")}</h3><small>${Object.keys(P).length}</small></summary><p>${PA.L("点开任一类型查看详情", "Select any type to explore")}</p>${atlasGrid(rec, ctx)}</details></section>
        <div class="pp-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${PA.L("与我对照", "Compare with Me")}</a><a class="btn ghost" href="#/friends">${PA.L("返回朋友档案", "Back to Friends")}</a>`
               : `<button class="btn" id="share">${PA.L("分享我的档案", "Share My File")}</button><a class="btn ghost" href="#/v/ppti">${PA.L("重新诊断", "Retake Test")}</a><a class="btn ghost" href="#/me">${PA.L("查看档案卡", "View File Card")}</a>`}
        </div>
        <p class="pp-src">${PA.L("题库、人格与配图取自 who-ology.buzz（@who-ology），仅供自用", "Questions, types, and illustrations from who-ology.buzz (@who-ology). For personal use only.")}</p>
      </div></section>`;
    bindAtlas(view, ctx);
    const sh = view.querySelector('#share');
    if (sh) sh.addEventListener('click', ctx.openShare);
    if (print) {
      // 打印约 1.7s 后盖章；落章瞬间纸面一震。点一下可以直接看完
      const sec = view.querySelector('.pp-report');
      const done = () => sec.classList.add('printed');
      const t = setTimeout(done, ctx.fx === 'rich' ? 2600 : 1700);
      sec.addEventListener('pointerdown', () => { clearTimeout(t); sec.classList.add('skip'); done(); }, { once: true });
      ctx.onLeave(() => clearTimeout(t));
    }
    ctx.reveal(view);
  }

  /* ---------- 注册 ---------- */
  PA.register({
    id: 'ppti', no: '01', title: 'PPTI', sub: PA.L("人类精神图鉴", "A Field Guide to the Human Psyche"),
    desc: PA.L("三十道病理切片，确诊你为了自保而长出的獠牙与病灶。", "Thirty psychological specimens reveal the fangs and fractures you developed to survive."),
    meta: PA.L("30 题 · 约 8 分钟", "30 questions · About 8 min"), color: '#A3261D', ready: true,
    stamp: (rec) => ({ name: P[rec.type].name, code: rec.type.length > 4 ? P[rec.type].englishName : rec.type }),
    share: (rec) => ({ name: P[rec.type].name, code: rec.type.length > 4 ? P[rec.type].englishName : rec.type, tag: `${PA.L("先祖 ·", "Ancestor ·")} ${P[rec.type].archetype}`, line: P[rec.type].declaration, img: `assets/img/ppti/${rec.type}.webp` }), // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    pack: (r) => [r.type, ORDER.map((k) => r.scores[k] || 0), r.mode === 'multi' ? 1 : 0, r.date],
    // 高维档案用：dims 各轴 -1..1；axes 为各轴两端（pos 对应正分，0 分算 pos）；corner 给出某个顶点（各轴正负）是哪一型
    dims: (r) => AXES.map((ax) => ratio(r.scores, ax) * 2 - 1),
    axes: () => AXES.map((ax) => ({ name: ax.name, pos: ax.la, neg: ax.lb })),
    corner: (sg) => { const code = AXES.map((ax, i) => (sg[i] >= 0 ? ax.a : ax.b)).join(''); return { code, name: P[code] ? P[code].name : code }; },
    unpack(a) {
      if (!Array.isArray(a) || !P[a[0]] || !Array.isArray(a[1]) || a[1].length !== 8) return null;
      const scores = {}; ORDER.forEach((k, i) => { scores[k] = Math.max(0, Math.min(200, Number(a[1][i]) || 0)); });
      return { type: a[0], scores, mode: a[2] ? 'multi' : 'single', date: /^\d{4}-\d{2}-\d{2}$/.test(a[3]) ? a[3] : '' };
    },
    compare(a, b, names) {
      const esc = PA.ctx.esc;
      const pa = P[a.type], pb = P[b.type];
      const [cls, label] = relation(pa, pb, a.type, b.type);
      return `<div class="pp">
        <div class="pp-cmp-head">
          <div class="who"><div class="t">${esc(names.me)}</div><div class="n">${esc(pa.name)}</div><div class="mono" style="font-size:11px;color:var(--mute)">${esc(a.type)} · ${esc(pa.archetype)}</div></div>
          <div class="vs"><b>${similarity(a.scores, b.scores)}%</b><span>${PA.L("病灶相似度", "Diagnostic Similarity")}</span><div style="margin-top:6px"><span class="tag ${cls}">${label}</span></div></div>
          <div class="who b"><div class="t">${esc(names.them)}</div><div class="n">${esc(pb.name)}</div><div class="mono" style="font-size:11px;color:var(--mute)">${esc(b.type)} · ${esc(pb.archetype)}</div></div>
        </div>
        <div class="legend"><span><i></i>${esc(names.me)}</span><span><i class="b"></i>${esc(names.them)}</span></div>
        <div class="card" style="padding:18px 16px 6px">${axesHTML(a.scores, b.scores)}</div>
      </div>`;
    }
  });
})();
