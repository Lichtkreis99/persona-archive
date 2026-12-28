/* ============================================================
   No.06 CPTI · 关系测试 25 型
   - 题库与计分与微信小程序「CPTI测试」一致（见 data.js，已用真实答卷核对）
   - 两人五维 → 25 种关系：档案馆自定规则（rule.js，非原版规则）
   - 「偷偷测 · 我眼中的 TA」：替别人答一遍，只存在本机 db.private.cpti，不进档案码
   ============================================================ */
(function () {
  'use strict';
  const D = PA.data('CPTI_DATA');
  const Q = D.questions;
  const RULE = window.CPTI_RULE;
  const K = RULE.KEYS;
  const REL = {};
  PA.data('CPTI_RELATIONS').forEach((r, i) => { REL[r.id] = Object.assign({ n: i + 1 }, r); });
  const DIM = {}; D.dims.forEach((d) => { DIM[d.key] = d.name; });
  const PROGRESS_KEY = 'pa.cpti.progress';
  const GMARK = { m: PA.L("男", "Male"), f: PA.L("女", "Female"), '': PA.L("未填", "Unspecified") };
  let fresh = false;   // 刚交卷：五维页/关系页播放一次完整揭晓，回看时不播

  /* 五维解读（档案馆自写，小程序个人页没有逐维文案） */
  const TRAIT = {
    D: [PA.L("随和", "Easygoing"), PA.L("主导", "Assertive"), [PA.L("更愿意配合别人的节奏，不爱抢方向盘。", "You prefer going at someone else's pace to taking the wheel."), PA.L("该拍板时拍板，也乐意跟着别人的安排走。", "You can make the call when needed, but you're happy to follow someone else's plan."), PA.L("习惯拿主意、定方向，事情交给你才放心。", "You're used to making the decisions. You feel better when you're in charge.")]],
    W: [PA.L("克制", "Reserved"), PA.L("温暖", "Warm"), [PA.L("情感表达偏克制，更习惯就事论事。", "You keep your feelings fairly private and prefer sticking to the facts."), PA.L("关心多落在行动上，不太黏人。", "You show you care through actions and give people room to breathe."), PA.L("记得朋友随口说过的小事，会主动问候。", "You remember the little things friends mention and reach out to check in.")]],
    R: [PA.L("感性", "Intuitive"), PA.L("理性", "Analytical"), [PA.L("相信直觉和感受，容易被打动。", "You trust your instincts and feelings, and things touch you deeply."), PA.L("理性和直觉轮流掌舵。", "Logic and intuition take turns at the wheel."), PA.L("先分析利弊再下判断，争执时也能稳住。", "You weigh the pros and cons before deciding and keep your cool in an argument.")]],
    S: [PA.L("内敛", "Introverted"), PA.L("外向", "Outgoing"), [PA.L("更喜欢一两个人深聊，社交之后要独处回血。", "You prefer deep conversations with one or two people and recharge alone afterward."), PA.L("热闹和独处都需要，看心情切换。", "You need both company and solitude. It depends on your mood."), PA.L("认识新朋友让你兴奋，圈子又广又杂。", "Meeting new people energizes you. Your circle is wide and varied.")]],
    X: [PA.L("守序", "Orderly"), PA.L("叛逆", "Rebellious"), [PA.L("规矩让你安心，做事先把流程弄清楚。", "Rules put you at ease. You like to understand the process before you start."), PA.L("大体守规矩，但不盲从。", "You generally follow the rules, but never blindly."), PA.L("规则只是参考，不合理就质疑或绕过去。", "Rules are guidelines. If they don't make sense, you question them or find a way around them.")]]
  };
  const band = (v) => (v >= 66 ? 2 : v <= 33 ? 0 : 1);
  const top2 = (s) => K.map((k, i) => ({ k, i, d: Math.abs(s[k] - 50) })).sort((a, b) => b.d - a.d || a.i - b.i).slice(0, 2);
  function traitName(s, sep = PA.L('·', ' · ')) { return top2(s).map((t) => TRAIT[t.k][s[t.k] >= 50 ? 1 : 0]).join(sep); }

  /* ---------- 计分 ---------- */
  const OPT_SCORE = [2, 1, 0]; // 认同 / 有时候 / 不认同
  function score(answers) {
    const sum = {}; K.forEach((k) => { sum[k] = 0; });
    Q.forEach((q, i) => { const v = OPT_SCORE[answers[i]]; sum[q.dim] += q.rev ? 2 - v : v; });
    const s = {}; K.forEach((k) => { s[k] = Math.floor(sum[k] / 12 * 100); });
    return s;
  }

  /* ---------- 本机私有：偷偷测 ---------- */
  function guesses(ctx) {
    const p = ctx.db.private;
    if (!Array.isArray(p.cpti)) p.cpti = [];
    return p.cpti;
  }
  const validS = (s) => s && K.every((k) => Number.isFinite(s[k]) && s[k] >= 0 && s[k] <= 100);
  const cleanG = (g) => (g === 'm' || g === 'f' ? g : '');
  function cleanGuess(x) {
    if (!x || typeof x.id !== 'string' || !validS(x.s)) return null;
    const s = {}; K.forEach((k) => { s[k] = Math.round(x.s[k]); });
    return { id: x.id.slice(0, 24), name: String(x.name || 'TA').slice(0, 24), fid: typeof x.fid === 'string' ? x.fid.slice(0, 24) : null, s, g: cleanG(x.g), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : '' };
  }

  /* ---------- 小组件 ---------- */
  function relOf(ctx, other) {
    const mine = ctx.db.me.results.cpti;
    if (!mine || !other) return null;
    return RULE.judge(mine.s, mine.g, other.s, other.g);
  }
  function barsHTML(a, b, esc, names) {
    return `<div class="cp-bars">${K.map((k, i) => `
      <div class="cp-bar" style="--i:${i}">
        <span class="k"><b>${k}</b>${esc(DIM[k])}</span>
        <span class="track"><i class="mid"></i>${b ? '' : `<i class="fill" style="width:${a[k]}%"></i>`}<i class="dot" style="left:${a[k]}%"></i>${b ? `<i class="dot b" style="left:${b[k]}%"></i>` : ''}</span>
        <span class="v mono">${b ? `${a[k]}<span class="sep">/</span>${b[k]}` : `<span class="cp-n" data-n="${a[k]}">${a[k]}</span>`}</span>
        ${b ? '' : `<span class="note">${esc(TRAIT[k][2][band(a[k])])}</span>`}
      </div>`).join('')}
      ${b && names ? `<div class="cp-legend"><span><i></i>${esc(names[0])}</span><span><i class="b"></i>${esc(names[1])}</span></div>` : ''}
    </div>`;
  }
  /* 五维雷达：a 实心紫，b 玫红描边（可选） */
  function radarHTML(a, b, cls = '') {
    const R = 92, pt = (k, v) => { const ang = (-90 + K.indexOf(k) * 72) * Math.PI / 180; return [Math.cos(ang) * R * v / 100, Math.sin(ang) * R * v / 100]; };
    const poly = (sc) => K.map((k) => pt(k, sc[k]).map((x) => x.toFixed(1)).join(',')).join(' ');
    const ring = (v) => `<polygon class="g" points="${K.map((k) => pt(k, v).map((x) => x.toFixed(1)).join(',')).join(' ')}"/>`;
    return `<svg class="cp-radar ${cls}" viewBox="-130 -122 260 244" aria-hidden="true">
      ${ring(100)}${ring(66)}${ring(33)}
      ${K.map((k) => { const [x, y] = pt(k, 100); return `<line class="ax" x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('')}
      <polygon class="pa" points="${poly(a)}"/>
      ${b ? `<polygon class="pb" points="${poly(b)}"/>` : ''}
      ${K.map((k, i) => { const [x, y] = pt(k, a[k]); return `<circle class="v" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" style="--i:${i}"/>`; }).join('')}
      ${K.map((k) => { const [x, y] = pt(k, 118); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}">${k}</text>`; }).join('')}
    </svg>`;
  }
  /* 答题进度：一串 30 颗珠子，认同实心 / 有时候半满 / 不认同空心 */
  // 作答绳：从左到右 不认同 / 有时候 / 认同（与其他几册「左否右是」一致），键盘 1–3 按位置走
  const ROPE = [2, 1, 0];
  const ROPE_AT = (k) => ((2 * ROPE.indexOf(k) + 1) / 6).toFixed(4); // 绳子从左端收紧到所选结的位置
  function beadsHTML(answers, step, just) {
    return `<div class="cp-beads">${Q.map((_, i) => {
      const a = answers[i];
      return `<i class="${a != null ? 'k' + a : ''}${i === step ? ' cur' : ''}${i === just ? ' just' : ''}"></i>`;
    }).join('')}</div>`;
  }
  // 已答部分的五维（未答的维度按 50 计），答题时电脑端用来画逐渐成形的五边形
  function partial(answers) {
    const sum = {}, cnt = {}; K.forEach((k) => { sum[k] = 0; cnt[k] = 0; });
    Q.forEach((q, i) => { if (answers[i] == null) return; const v = OPT_SCORE[answers[i]]; sum[q.dim] += q.rev ? 2 - v : v; cnt[q.dim]++; });
    const s = {}; K.forEach((k) => { s[k] = cnt[k] ? Math.round(sum[k] / (cnt[k] * 2) * 100) : 50; });
    return s;
  }
  /* 点选：两点从两侧靠拢、相碰后扩出一个环（挂在 body 上，换题重绘不打断） */
  function knot(btn, rich, rose) {
    const r = btn.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'cp-knot' + (rich ? ' rich' : '') + (rose ? ' rose' : '');
    el.style.cssText = `left:${r.left + Math.min(r.width / 2, 60)}px;top:${r.top + r.height / 2}px`;
    el.innerHTML = rich ? '<i class="l"></i><i class="r"></i><i class="o"></i>' : '<i class="o"></i>';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
  }
  /* 电脑端：关系卡随鼠标倾斜，表面反光跟着走 */
  function tiltCards(view, ctx) {
    if (ctx.fx !== 'rich') return;
    view.querySelectorAll('.cp-rel').forEach((c) => {
      c.classList.add('holo');
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }
  function countUp(el, to, dur, delay = 0) {
    el.textContent = '0';
    setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => {
        if (!el.isConnected) return;
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
  }

  // 图鉴插画：assets/img/cpti/<代号>.webp；缺图时自动隐藏，不留破图
  const illus = (id, cls) => `<img class="${cls}" src="${PA.ctx.asset(`assets/img/cpti/${id}.webp`)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
  function relCard(rel, esc, opts = {}) {
    const r = REL[rel.id];
    const missing = !r.desc;
    return `<div class="cp-rel${opts.small ? ' small' : ''}">
      <div class="cp-rel-top"><span class="mono">No.${String(r.n).padStart(2, '0')} / 25</span><span class="mono">${esc(rel.step)}</span></div>
      <div class="cp-rel-head">
        <div><div class="cp-rel-code mono">${esc(r.id)}</div><div class="cp-rel-name">${esc(r.name)}</div></div>
        ${illus(r.id, 'cp-rel-img')}
      </div>
      ${opts.small ? '' : `
        ${r.quote ? `<p class="cp-rel-quote">${PA.L('「', '“')}${esc(r.quote)}${PA.L('」', '”')}</p>` : ''}
        <p class="cp-rel-desc">${missing ? `<span class="cp-mute">${PA.L(`这一种的详情文案还没有收集到。`, `We haven't collected a description for this type yet.`)}</span>` : esc(r.desc)}</p>`}
      <div class="cp-rel-sim"><span>${PA.L(`五维相近度`, `Profile similarity`)}</span><b class="mono">${rel.sim}%</b></div>
    </div>`;
  }
  function whyHTML(rel, esc) {
    return `<div class="cp-why">
      <div class="cp-why-h"><span class="eyebrow">${PA.L(`判定依据`, `How we matched you`)}</span><span class="cp-badge">${PA.L(`非原版规则`, `Archive rules`)}</span></div>
      <p><b>${esc(rel.step)}</b>${PA.L('：', ': ')}${esc(rel.why)}</p>
      <details><summary>${PA.L(`查看全部 10 条规则`, `See all 10 rules`)}</summary>
        <ol>${RULE.RULES.map((r) => `<li class="${r[0] === rel.step ? 'on' : ''}"><b>${esc(r[0])}</b> · ${esc(r[1])} → ${esc(r[2])}</li>`).join('')}</ol>
        <p class="cp-mute">${PA.L(`小程序没有公开关系的算法，这套规则由档案馆按关系文案的含义自定，按顺序判定、命中即停，并用 3 组真实结果校准过（均吻合）。性别只决定同一种关系取哪个版本；任何一方没填性别时，只在 10 种不分性别的关系里取。`, `The original mini app hasn't published its matching algorithm. Persona Archive created these rules from the relationship descriptions and calibrated them against three real result pairs, matching all three. Rules are checked in order; the first match wins. Gender only selects the version of a relationship. If either person leaves it blank, only the 10 gender-neutral types are available.`)}</p>
      </details>
    </div>`;
  }
  const genderPick = (cur) => `<div class="cp-seg" role="group" aria-label="${PA.L(`性别`, `Gender`)}">${[['m', PA.L("男", "Male")], ['f', PA.L("女", "Female")], ['', PA.L("不填", "Skip")]].map(([v, t]) => `<button type="button" data-g="${v}" class="${cur === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  function bindGender(root, onPick) {
    root.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('on', x === b));
      onPick(b.dataset.g);
    }));
  }

  /* ---------- 页面：入口 ---------- */
  function atlasGrid(rec, got, can, ctx, mine = false, current = null) {
    const { esc } = ctx;
    return `<div class="cp-dex" data-rv>${PA.data('CPTI_RELATIONS').map((r, i) => {
          const who = got && got[r.id];
          const off = can && !can.has(r.id);
          return `<button type="button" data-relation="${esc(r.id)}" class="cp-card${!rec ? ' browse' : ''}${who ? ' got' : ''}${current === r.id ? ' cur' : ''}${off ? ' off' : ''}" style="--i:${i}" title="${esc(!rec ? r.name : who ? who.join(PA.L('、', ', ')) : off ? PA.L("你的性别组合下不会出现", "Unavailable for your gender pairing") : PA.L("还没收集到", "Not collected yet"))}">
            <span class="pic">${illus(r.id, '')}</span>
            <span class="mono n">${String(REL[r.id].n).padStart(2, '0')} · ${esc(r.id)}</span><b>${esc(r.name)}</b>
            <span class="w">${!rec ? '' : who ? esc(who.slice(0, 2).join(PA.L('、', ', ')) + (who.length > 2 ? `${PA.L(` 等 ${who.length} 人`, ` (${who.length} people in total)`)}` : '')) : off ? (rec.g ? (rec.g === 'm' ? PA.L("仅女生之间", "Between women only") : PA.L("仅男生之间", "Between men only")) : PA.L("填性别后解锁", "Add gender to unlock")) : PA.L("未收集", "Not collected")}</span>${mine && who ? `<small class="cp-atlas-you">${PA.L("你", "You")}</small>` : ''}</button>`;
        }).join('')}</div>`;
  }

  function collection(ctx, owner) {
    const rec = owner.results.cpti, got = {};
    if (!rec) return got;
    const people = [ctx.db.me, ...ctx.db.friends].filter((p) => p.id !== owner.id && p.results.cpti).map((p) => ({ name: p.name, rec: p.results.cpti }));
    if (owner === ctx.db.me) people.push(...guesses(ctx).map((p) => ({ name: p.name + PA.L("（偷偷测）", " (My take)"), rec: p })));
    people.forEach((p) => {
      const r = RULE.judge(rec.s, rec.g, p.rec.s, p.rec.g);
      (got[r.id] = got[r.id] || []).push(p.name);
    });
    return got;
  }

  function relationModal(id, ctx) {
    const { esc } = ctx, r = REL[id];
    if (!r) return;
    ctx.modal(`<div class="cp cp-atlas-modal">${illus(id, '')}<div class="eyebrow">${esc(String(r.n).padStart(2, '0'))} · ${esc(r.id)}</div><h4>${esc(r.name)}</h4><blockquote>${esc(r.quote)}</blockquote><p>${esc(r.desc)}</p><button class="btn ghost small" data-close>${PA.L(`关闭`, `Close`)}</button></div>`);
  }

  function bindAtlas(view, ctx) {
    view.querySelectorAll('[data-relation]').forEach((b) => b.addEventListener('click', () => relationModal(b.getAttribute('data-relation'), ctx)));
  }

  function atlas(view, ctx) {
    const rec = ctx.db.me.results.cpti;
    const got = collection(ctx, ctx.db.me);
    view.innerHTML = `<section class="cp cp-atlas-page"><div class="wrap">
      <header><div class="eyebrow">${PA.L(`No.06 · CPTI · 关系测试`, `No.06 · CPTI · Relationship Test`)}</div><h1>${PA.L(`图鉴`, `Field Guide`)}</h1><p>${PA.L(`${PA.data('CPTI_RELATIONS').length} 种关系 · 点开任一关系查看详情`, `${PA.data('CPTI_RELATIONS').length} relationships · Select one to explore`)}</p></header>
      ${atlasGrid(rec, got, rec ? RULE.reachable(rec.g) : null, ctx, true)}
      <div class="cp-atlas-actions"><a class="btn" href="#/v/cpti/${rec ? 'result' : ''}">${rec ? PA.L("查看我的结果", "My results") : PA.L("开始测试", "Start test")}</a><a class="cp-atlas-back" href="#/v/cpti">${PA.L(`返回`, `Back`)}</a></div>
    </div></section>`;
    bindAtlas(view, ctx);
    ctx.reveal(view);
  }

  function intro(view, ctx) {
    const { esc } = ctx;
    const me = ctx.db.me;
    const rec = me.results.cpti;
    const prog = ctx.kv.get(PROGRESS_KEY);
    const answered = prog && Array.isArray(prog.answers) ? prog.answers.filter((a) => a != null).length : 0;
    let g = rec ? rec.g : (prog && prog.who === 'me' ? prog.g : 'm');
    let tg = 'm';
    const gl = guesses(ctx);
    const friends = ctx.db.friends;

    view.innerHTML = `
      <section class="cp cp-intro"><div class="wrap">
        <div class="cp-hero">
          <div class="eyebrow">${PA.L(`No.06 · CPTI 关系测试 25 型`, `No.06 · CPTI · 25 Relationship Types`)}</div>
          <h1 class="cp-logo">CPTI</h1>
          <p class="cp-lede">${PA.L(`先用 30 道题画出你的五维，<br>再和档案里的每一位朋友，拼出 25 种关系中的一种。`, `Answer 30 questions to map your five dimensions.<br>Then compare with each friend in your archive to find your type out of 25 relationships.`)}</p>
          <svg class="cp-thread" viewBox="0 0 520 60" aria-hidden="true">
            <path pathLength="1" class="ln" d="M10 34 C 90 6, 150 58, 232 30 C 250 24, 262 22, 266 30 C 270 40, 252 44, 248 34 C 244 22, 268 16, 290 28 C 370 62, 430 8, 510 30"/>
            <path class="tw ln" pathLength="1" d="M10 37 C 90 9, 150 61, 232 33 M290 31 C 370 65, 430 11, 510 33"/>
            <circle cx="10" cy="34" r="6"/><circle cx="510" cy="30" r="6" class="b"/><circle cx="257" cy="31" r="3.2" class="kt"/>
          </svg>
          <div class="cp-dims">${D.dims.map((d) => `<span><b>${d.key}</b>${esc(d.name)}</span>`).join('')}</div>
        </div>

        <div class="cp-panel">
          <div class="cp-panel-h"><span class="eyebrow">${PA.L(`我的五维 · ME`, `MY FIVE DIMENSIONS`)}</span>${rec ? `<a class="linkbtn" href="#/v/cpti/result">${PA.L(`查看我的五维 →`, `My profile →`)}</a>` : ''}</div>
          ${me.name ? '' : `<input class="field" id="cname" maxlength="24" placeholder="${PA.L(`你的名字（写进档案卡）`, `Your name (for your file card)`)}" style="margin-bottom:12px">`}
          <div class="cp-row"><span class="cp-label">${PA.L(`性别`, `Gender`)}</span>${genderPick(g)}</div>
          <p class="cp-hint">${PA.L(`性别只用来决定关系的版本，例如同一种「手足」关系，男生之间是兄弟、女生之间是姐妹。可以不填。`, `Gender only selects the version of a relationship: for example, a sibling bond becomes Brothers for two men or Sisters for two women. You can leave it blank.`)}</p>
          <div class="btn-row">
            <button class="btn" id="go">${rec ? PA.L("重新测试", "Retake test") : PA.L("开始测试", "Start test")}</button>
            <a class="cp-atlas-link" href="#/v/cpti/atlas">${PA.L(`先逛逛图鉴 →`, `Browse the Field Guide →`)}</a>
            ${prog && prog.who === 'me' && answered && answered < Q.length ? `<button class="btn ghost" id="resume">${PA.L(`继续上次 · ${answered} / ${Q.length}`, `Continue · ${answered} / ${Q.length}`)}</button>` : ''}
          </div>
        </div>

        <div class="cp-panel">
          <div class="cp-panel-h"><span class="eyebrow">${PA.L(`偷偷测 · 我眼中的 TA`, `MY TAKE ON THEM`)}</span><span class="cp-badge soft">${PA.L(`只存在本机`, `This device only`)}</span></div>
          <p class="cp-hint" style="margin-top:0">${PA.L(`凭你对 TA 的了解，替 TA 答一遍 30 道题，看看在你眼里你们是什么关系。结果不会进你的档案码；如果 TA 也导入了真实结果，还能对照「你眼中的 TA」和「真实的 TA」差在哪里。`, `Answer the 30 questions as you think they would, and see what your relationship looks like through your eyes. This stays out of your archive code. If you also import their own results, you can compare your impression with their answers.`)}</p>
          ${gl.length ? `<div class="cp-glist">${gl.map((x) => {
            const r = relOf(ctx, x);
            return `<div class="cp-gitem"><a href="#/v/cpti/rel/g/${encodeURIComponent(x.id)}"><b>${esc(x.name)}</b><span class="cp-mute">${GMARK[x.g]} · ${esc(x.date)}</span>${r ? `<span class="cp-tag">${esc(REL[r.id].name)}</span>` : `<span class="cp-mute">${PA.L(`先完成自己的测试才能看关系`, `Take your own test first to see your relationship`)}</span>`}</a><button class="linkbtn" data-delg="${esc(x.id)}">${PA.L(`删除`, `Delete`)}</button></div>`;
          }).join('')}</div>` : ''}
          <div class="cp-gform">
            <div class="cp-row"><span class="cp-label">${PA.L(`替谁答`, `Answer for`)}</span>
              <select class="field" id="tfid">
                <option value="">${PA.L(`一个新的人（爱豆、Crush、角色…）`, `Someone new (a celebrity, crush, character...)`)}</option>
                ${friends.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}${PA.L(`（档案里的朋友）`, ` (Friend in your archive)`)}</option>`).join('')}
              </select>
            </div>
            <div class="cp-row" id="tname-row"><span class="cp-label">${PA.L(`称呼`, `Name`)}</span><input class="field" id="tname" maxlength="24" placeholder="${PA.L(`TA 的名字或代号`, `Their name or alias`)}"></div>
            <div class="cp-row"><span class="cp-label">${PA.L(`TA 的性别`, `Their gender`)}</span><span id="tg">${genderPick(tg)}</span></div>
            <div class="btn-row"><button class="btn ghost" id="gguess">${PA.L(`替 TA 答题`, `Answer for them`)}</button>
              ${prog && prog.who === 'guess' && answered && answered < Q.length ? `<button class="btn ghost" id="gresume">${PA.L(`继续替 ${esc(prog.name)} 答 · ${answered} / ${Q.length}`, `Continue for ${esc(prog.name)} · ${answered} / ${Q.length}`)}</button>` : ''}</div>
          </div>
        </div>
        <p class="cp-src">${PA.L(`题库与关系文案整理自微信小程序「CPTI测试」，仅供自用；关系判定为档案馆自定规则（非原版），五维解读为档案馆自写。`, `Questions and relationship descriptions adapted from the CPTI Test WeChat mini app, for personal use only. Matching rules and dimension descriptions are by Persona Archive; the rules are not the original algorithm.`)}</p>
      </div></section>`;

    bindGender(view.querySelector('.cp-panel'), (v) => { g = v; });
    bindGender(view.querySelector('#tg'), (v) => { tg = v; });
    const takeName = () => { const n = view.querySelector('#cname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#go').addEventListener('click', () => {
      takeName();
      ctx.kv.set(PROGRESS_KEY, { who: 'me', g, step: 0, answers: [] });
      location.hash = '#/v/cpti/quiz';
    });
    const rs = view.querySelector('#resume');
    if (rs) rs.addEventListener('click', () => { takeName(); const p = ctx.kv.get(PROGRESS_KEY); p.g = g; ctx.kv.set(PROGRESS_KEY, p); location.hash = '#/v/cpti/quiz'; });

    const sel = view.querySelector('#tfid'), nameRow = view.querySelector('#tname-row');
    sel.addEventListener('change', () => {
      nameRow.style.display = sel.value ? 'none' : '';
      // 朋友的真实结果里填过性别，就替你预选上
      const f = sel.value ? ctx.friend(sel.value) : null;
      const fg = f && f.results.cpti ? f.results.cpti.g : '';
      if (fg) { const b = view.querySelector(`#tg [data-g="${fg}"]`); if (b) b.click(); }
    });
    view.querySelector('#gguess').addEventListener('click', () => {
      const fid = sel.value || null;
      const f = fid ? ctx.friend(fid) : null;
      const name = f ? f.name : view.querySelector('#tname').value.trim().slice(0, 24);
      if (!name) { ctx.toast(PA.L("先写下 TA 的称呼", "Enter their name first.")); view.querySelector('#tname').focus(); return; }
      ctx.kv.set(PROGRESS_KEY, { who: 'guess', name, fid, g: tg, step: 0, answers: [] });
      location.hash = '#/v/cpti/quiz';
    });
    const gr = view.querySelector('#gresume');
    if (gr) gr.addEventListener('click', () => { location.hash = '#/v/cpti/quiz'; });
    view.querySelectorAll('[data-delg]').forEach((b) => b.addEventListener('click', () => {
      const x = gl.find((y) => y.id === b.dataset.delg);
      if (x && confirm(PA.L(`删除「我眼中的 ${x.name}」？`, `Delete your impression of ${x.name}?`))) {
        ctx.db.private.cpti = gl.filter((y) => y !== x); ctx.save(); intro(view, ctx);
      }
    }));
  }

  /* ---------- 页面：答题 ---------- */
  function quiz(view, ctx) {
    let st = ctx.kv.get(PROGRESS_KEY);
    if (!st || !Array.isArray(st.answers)) { location.hash = '#/v/cpti'; return; }
    const guess = st.who === 'guess';
    let timer, just = -1;
    const { esc } = ctx;

    function draw() {
      const i = st.step, q = Q[i], sel = st.answers[i];
      view.innerHTML = `
        <section class="cp cp-quiz${guess ? ' guess' : ''}"><div class="wrap">
          ${guess ? `<div class="cp-guessbar">${PA.L(`替 <b>${esc(st.name)}</b> 作答 · 凭你对 TA 的了解，题目里的「你」指 TA`, `Answering for <b>${esc(st.name)}</b> · Go by what you know of them. "You" in each question means them.`)}</div>` : ''}
          <div class="cp-qhead"><span class="mono"><b>${String(i + 1).padStart(2, '0')}</b> / ${Q.length}</span><span class="eyebrow">${q.dim} · ${esc(DIM[q.dim])}</span></div>
          ${beadsHTML(st.answers, i, just)}
          <div class="cp-letter">
          <div class="cp-letter-h"><span class="to">${PA.L(`致 <b>${guess ? esc(st.name) : '你'}</b>：`, `Dear <b>${guess ? esc(st.name) : 'You'}</b>,`)}</span></div>
          <div class="cp-qbody">
            <p class="cp-q">${esc(q.text)}</p>
            ${ctx.fx === 'rich' ? `<div class="cp-live" title="${PA.L(`已答部分的五维`, `Your profile based on answers so far`)}">${radarHTML(partial(st.answers))}<span class="mono">${guess ? PA.L("TA 的形状", "Their profile") : PA.L("你的形状", "Your profile")}</span></div>` : ''}
          </div>
          <div class="cp-rope${sel != null ? ' tied' : ''}" data-answers data-noring style="--fill:${sel != null ? ROPE_AT(sel) : 0}"><i class="cp-rope-line"></i><i class="cp-rope-fill"></i>${ROPE.map((k, p) => `<button class="cp-opt k${k}${sel === k ? ' sel' : ''}" data-k="${k}"><i class="kn"></i><span class="lb">${esc(D.options[k])}</span><span class="mono">${p + 1}</span></button>`).join('')}</div>
          </div>
          <div class="cp-qnav">
            <button class="btn ghost small" id="prev" ${i === 0 ? 'disabled' : ''}>${PA.L(`← 上一题`, `← Back`)}</button>
            <span class="cp-hint">${PA.L(`键盘 1–3 选择 · ← → 翻页`, `Keys 1–3 to choose · ← → to navigate`)}</span>
            <button class="btn small" id="next" ${sel != null ? '' : 'disabled'}>${i === Q.length - 1 ? PA.L("提交", "Submit") : PA.L("下一题 →", "Next →")}</button>
          </div>
        </div></section>`;
      just = -1;
      view.querySelectorAll('.cp-opt').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.k)));
      view.querySelector('#prev').addEventListener('click', prev);
      view.querySelector('#next').addEventListener('click', next);
    }
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);
    function pick(k) {
      st.answers[st.step] = k; persist(); ctx.markPick(view, 'k', (x) => +x === k);
      just = st.step;
      const rope = view.querySelector('.cp-rope');
      if (rope) { rope.classList.add('tied'); rope.style.setProperty('--fill', ROPE_AT(k)); }
      const kn = view.querySelector(`.cp-opt[data-k="${k}"] .kn`);
      if (kn && ctx.fx !== 'none') knot(kn, ctx.fx === 'rich', guess);
      clearTimeout(timer); timer = setTimeout(next, ctx.ADVANCE_MS);
    }
    function prev() { clearTimeout(timer); if (st.step > 0) { st.step--; persist(); draw(); } }
    function next() {
      clearTimeout(timer);
      if (st.answers[st.step] == null) return;
      if (st.step < Q.length - 1) { st.step++; persist(); draw(); window.scrollTo(0, 0); return; }
      const miss = Q.findIndex((_, j) => st.answers[j] == null);
      if (miss >= 0) { st.step = miss; persist(); draw(); ctx.toast(PA.L(`第 ${miss + 1} 题还没答`, `Question ${miss + 1} is still unanswered.`)); return; }
      submit();
    }
    function submit() {
      const s = score(st.answers);
      ctx.kv.del(PROGRESS_KEY);
      document.removeEventListener('keydown', onKey);
      fresh = ctx.fx !== 'none';
      if (guess) {
        const gl = guesses(ctx);
        const old = st.fid ? gl.find((x) => x.fid === st.fid) : null;
        const item = { id: old ? old.id : 'G' + Date.now().toString(36).toUpperCase(), name: st.name, fid: st.fid || null, s, g: cleanG(st.g), date: ctx.today() };
        if (old) Object.assign(old, item); else gl.unshift(item);
        ctx.save();
        location.hash = `#/v/cpti/rel/g/${encodeURIComponent(item.id)}`;
      } else {
        ctx.saveResult('cpti', { s, g: cleanG(st.g), date: ctx.today() });
        location.hash = '#/v/cpti/result';
      }
    }
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      const p = '123'.indexOf(e.key);
      if (p >= 0) pick(ROPE[p]);
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); });
    if (st.step >= Q.length) st.step = Q.length - 1;
    draw();
  }

  /* ---------- 页面：五维档案（我的 / 朋友的） ---------- */
  function result(view, ctx, fid) {
    const { esc } = ctx;
    const fr = fid ? ctx.friend(fid) : null;
    if (fid && !fr) { location.hash = '#/friends'; return; }
    const owner = fr || ctx.db.me;
    const rec = owner.results.cpti;
    if (!rec) { location.hash = '#/v/cpti'; return; }
    const name = owner.name || PA.L("无名氏", "Anonymous");
    const mine = ctx.db.me.results.cpti;
    const code = K.map((k) => `${k}${rec.s[k]}`).join(' ');

    let body = '';
    if (fr) {
      const r = relOf(ctx, rec);
      const gs = guesses(ctx).find((x) => x.fid === fr.id);
      body = r ? `
        <div class="section-h"><h3>${PA.L(`你们的关系`, `Your relationship`)}</h3><a class="linkbtn" href="#/v/cpti/rel/f/${encodeURIComponent(fr.id)}">${PA.L(`完整关系页 →`, `Full relationship →`)}</a></div>
        <a class="cp-rel-link" href="#/v/cpti/rel/f/${encodeURIComponent(fr.id)}">${relCard(r, esc, { small: true })}</a>
        ${gs ? `<p class="cp-hint">${PA.L(`你也替 ${esc(fr.name)} 偷偷测过一次，完整关系页里可以对照「你眼中的 TA」。`, `You also answered for ${esc(fr.name)}. Open the full relationship page to compare your impression with their answers.`)}</p>` : ''}`
        : `<p class="empty-note">${PA.L(`你还没有做 CPTI，<a href="#/v/cpti">先测出自己的五维</a>，才能看你们的关系。`, `<a href="#/v/cpti">Take CPTI to map your five dimensions</a> and see your relationship.`)}</p>`;
    } else {
      // 档案里能和我拼出关系的人：朋友的真实结果 + 我偷偷测的
      const people = ctx.db.friends.filter((f) => f.results.cpti).map((f) => ({ kind: 'f', id: f.id, name: f.name, rec: f.results.cpti }))
        .concat(guesses(ctx).map((x) => ({ kind: 'g', id: x.id, name: x.name, rec: x })));
      const got = {};
      people.forEach((p) => { p.rel = RULE.judge(rec.s, rec.g, p.rec.s, p.rec.g); (got[p.rel.id] = got[p.rel.id] || []).push(p.name + (p.kind === 'g' ? PA.L("（偷偷测）", " (My take)") : '')); });
      const can = RULE.reachable(rec.g);
      const nGot = Object.keys(got).length;
      body = `
        <div class="section-h"><h3>${PA.L(`我的关系`, `My relationships`)}</h3><span class="eyebrow">${PA.L(`${people.length} 人`, `${people.length} people`)}</span></div>
        ${people.length ? `<div class="cp-people" data-rv>${people.map((p) => `
          <a href="#/v/cpti/rel/${p.kind}/${encodeURIComponent(p.id)}"><span class="nm">${esc(p.name)}${p.kind === 'g' ? `<span class="cp-badge soft">${PA.L(`偷偷测`, `My take`)}</span>` : ''}</span><span class="cp-tag">${esc(REL[p.rel.id].name)}</span><span class="mono cp-mute">${p.rel.sim}%</span></a>`).join('')}</div>`
          : `<p class="empty-note">${PA.L(`档案里还没有做过 CPTI 的朋友。把档案码发给朋友，或者先「偷偷测」一位。`, `None of your friends in the archive have taken CPTI yet. Send them your archive code, or try answering for someone.`)}</p>`}
        <details class="pa-fold"><summary><h3>${PA.L(`关系图鉴`, `Relationship Field Guide`)}</h3><small>${PA.L(`已收集 ${nGot} / ${can.size}`, `Collected ${nGot} / ${can.size}`)}</small></summary>
        ${atlasGrid(rec, got, can, ctx)}
        <p class="cp-hint">${rec.g ? `${PA.L(`按档案馆的规则，${GMARK[rec.g]}生可能收集到其中 ${can.size} 种；灰掉的几种只出现在${rec.g === 'm' ? '两位女生' : '两位男生'}之间。`, `Under the Archive's rules, you can collect ${can.size} types with your gender selection. Grayed-out types only occur between ${rec.g === 'm' ? 'two women' : 'two men'}.`)}` : PA.L("你没有填性别，只能收集 10 种不分性别的关系。", "With no gender specified, you can collect the 10 gender-neutral relationships.")}</p></details>`;
    }

    view.innerHTML = `
      <section class="cp cp-result"><div class="wrap">
        <article class="cp-sheet">
          <header class="cp-sheet-h">
            <div><div class="eyebrow">CPTI · Five Dimensions</div><h2>${esc(name)}</h2></div>
            <div class="r mono">${esc(GMARK[rec.g || ''])} · ${esc(rec.date)}<br>${esc(code)}</div>
          </header>
          <div class="cp-trait"><span class="eyebrow">${PA.L(`最突出的两维`, `Standout traits`)}</span><b>${esc(traitName(rec.s))}</b></div>
          <div class="cp-sheet-b">${radarHTML(rec.s)}${barsHTML(rec.s, null, esc)}</div>
        </article>
        ${body}
        ${fr ? `<section class="cp-atlas-section"><details class="pa-fold"><summary><h3>${PA.L(`关系图鉴`, `Relationship Field Guide`)}</h3><small>25</small></summary><p>${PA.L(`点开任一关系查看详情`, `Select a relationship to explore`)}</p>${atlasGrid(rec, collection(ctx, owner), RULE.reachable(rec.g), ctx, false, relOf(ctx, rec)?.id)}</details></section>` : ''}
        <div class="cp-actions">
          ${fr ? `<a class="btn" href="#/friend/${encodeURIComponent(fr.id)}">${PA.L(`与我对照`, `Compare with me`)}</a><a class="btn ghost" href="#/friends">${PA.L(`返回朋友档案`, `Back to Friends`)}</a>`
               : `<button class="btn" id="share">${PA.L(`分享我的档案`, `Share my file`)}</button><a class="btn ghost" href="#/v/cpti">${PA.L(`偷偷测 / 重新测试`, `Answer for them / Retake`)}</a><a class="btn ghost" href="#/me">${PA.L(`查看档案卡`, `View file card`)}</a>`}
        </div>
        <p class="cp-src">${PA.L(`题库与关系文案整理自微信小程序「CPTI测试」，仅供自用；关系判定为档案馆自定规则（非原版）。`, `Questions and relationship descriptions adapted from the CPTI Test WeChat mini app, for personal use only. Matching uses Persona Archive's own rules, not the original algorithm.`)}</p>
      </div></section>`;
    bindAtlas(view, ctx);
    const sh = view.querySelector('#share');
    if (sh) sh.addEventListener('click', ctx.openShare);
    // 刚交卷：雷达从中心张开、顶点依次弹出、条形长出、数字滚动
    if (fresh && !fr) {
      view.querySelector('.cp-sheet').classList.add('fresh');
      view.querySelectorAll('.cp-sheet .cp-n').forEach((el) => countUp(el, +el.dataset.n, 900, 350));
    }
    fresh = false;
    tiltCards(view, ctx);
    ctx.reveal(view);
  }

  /* ---------- 页面：两人关系 ---------- */
  function relation(view, ctx, kind, id) {
    const { esc } = ctx;
    const isFresh = fresh; fresh = false;
    const mine = ctx.db.me.results.cpti;
    let other, name, guessOf = null, isGuess = kind === 'g';
    if (isGuess) {
      other = guesses(ctx).find((x) => x.id === id);
      if (!other) { location.hash = '#/v/cpti'; return; }
      name = other.name;
    } else {
      const f = ctx.friend(id);
      if (!f || !f.results.cpti) { location.hash = '#/friends'; return; }
      other = f.results.cpti; name = f.name;
      guessOf = guesses(ctx).find((x) => x.fid === f.id) || null;
    }
    const meName = ctx.db.me.name || PA.L("我", "Me");
    if (!mine) {
      view.innerHTML = `<section class="cp"><div class="wrap" style="padding:60px 20px">
        <p class="empty-note">${isGuess ? PA.L(`「我眼中的 ${esc(name)}」已经存好了。`, `Your impression of ${esc(name)} has been saved. `) : ''}${PA.L(`你还没有做 CPTI，先测出自己的五维，才能拼出你们的关系。`, `Take CPTI to map your five dimensions, then discover your relationship.`)}</p>
        <div class="btn-row"><a class="btn" href="#/v/cpti">${PA.L(`去测试`, `Take the test`)}</a></div></div></section>`;
      return;
    }
    const r = RULE.judge(mine.s, mine.g, other.s, other.g);

    let mirror = '';
    if (guessOf) {
      const rg = RULE.judge(mine.s, mine.g, guessOf.s, guessOf.g);
      const gap = K.map((k) => ({ k, d: other.s[k] - guessOf.s[k] }));
      const big = gap.filter((x) => Math.abs(x.d) >= 17).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
      mirror = `
        <div class="section-h" data-rv><h3>${PA.L(`我眼中的 TA × 真实的 TA`, `My impression × Their answers`)}</h3><span class="eyebrow">${PA.L(`只有你能看到`, `Only you can see this`)}</span></div>
        <div class="cp-mirror" data-rv>
          <p>${PA.L(`你在 ${esc(guessOf.date)} 替 ${esc(name)} 偷偷测过一次。在你眼里，你们是<b>「${esc(REL[rg.id].name)}」</b>；按 TA 的真实答案，你们是<b>「${esc(REL[r.id].name)}」</b>。`, `You answered for ${esc(name)} on ${esc(guessOf.date)}. In your eyes, you're <b>${esc(REL[rg.id].name)}</b>. Based on their own answers, you're <b>${esc(REL[r.id].name)}</b>. `)}${rg.id === r.id ? PA.L("你看得很准。", "You read them well.") : ''}</p>
          ${barsHTML(guessOf.s, other.s, esc, [PA.L("我眼中的 TA", "My take on them"), PA.L("真实的 TA", "Their own answers")])}
          <p class="cp-hint">${big.length ? PA.L(`差得最多的是：${big.map((x) => `${esc(DIM[x.k])}（TA 实际${x.d > 0 ? '高' : '低'} ${Math.abs(x.d)}）`).join('、')}。`, `Biggest gaps: ${big.map((x) => `${esc(DIM[x.k])} (their score is ${Math.abs(x.d)} points ${x.d > 0 ? 'higher' : 'lower'})`).join(', ')}.`) : PA.L("每一维都差不到 17 分，你相当了解 TA。", "Every dimension is less than 17 points off. You know them pretty well.")}</p>
        </div>`;
    }

    view.innerHTML = `
      <section class="cp cp-relpage"><div class="wrap">
        <div class="cp-pair${ctx.fx !== 'none' ? ' join' : ''}${isFresh ? ' long' : ''}">
          <div class="who"><span class="av">${esc(meName.slice(0, 1))}</span><b>${esc(meName)}</b><span class="cp-mute">${GMARK[mine.g || '']}</span></div>
          <div class="link"><i></i><span class="mono">${esc(r.id)}</span><i></i></div>
          <div class="who"><span class="av b">${esc(name.slice(0, 1))}</span><b>${esc(name)}</b><span class="cp-mute">${GMARK[other.g || '']}${isGuess ? PA.L(" · 偷偷测", " · My take") : ''}</span></div>
        </div>
        ${isGuess ? `<p class="cp-hint" style="text-align:center">${PA.L(`这是「我眼中的 TA」：五维由你替 TA 作答得出，只存在这台设备上。`, `This is your impression of them, based on the answers you gave on their behalf. It stays on this device.`)}</p>` : ''}
        ${relCard(r, esc)}
        ${whyHTML(r, esc)}
        <div class="section-h" data-rv><h3>${PA.L(`五维对照`, `Compare dimensions`)}</h3></div>
        <div class="cp-sheet cp-sheet-b" style="padding:18px 18px 8px" data-rv>${radarHTML(mine.s, other.s, 'two')}${barsHTML(mine.s, other.s, esc, [meName, isGuess ? PA.L(`我眼中的 ${name}`, `My impression of ${name}`) : name])}</div>
        ${mirror}
        <div class="cp-actions">
          ${isGuess ? `<a class="btn" href="#/v/cpti">${PA.L(`返回`, `Back`)}</a>` : `<a class="btn" href="#/v/cpti/result/${encodeURIComponent(id)}">${PA.L(`看 ${esc(name)} 的五维`, `View ${esc(name)}'s profile`)}</a><a class="btn ghost" href="#/friend/${encodeURIComponent(id)}">${PA.L(`全部对照`, `Full comparison`)}</a>`}
          <a class="btn ghost" href="#/v/cpti/result">${PA.L(`我的关系图鉴`, `My Relationship Field Guide`)}</a>
        </div>
      </div></section>`;
    tiltCards(view, ctx);
    ctx.reveal(view);
  }

  /* ---------- 注册 ---------- */
  PA.register({
    id: 'cpti', no: '06', title: 'CPTI', sub: PA.L("关系测试", "Relationship Test"),
    desc: PA.L("五个维度画出你，再和朋友对照出 25 种关系之一；也能偷偷替 TA 答。", "Discover your five dimensions, then compare with friends to find your relationship type out of 25. You can answer for someone else, too."),
    meta: PA.L("30 题 · 25 种关系", "30 questions · 25 relationships"), color: '#A8322B', ready: true,
    stamp: (rec) => ({ name: traitName(rec.s, PA.L('', ' · ')), code: top2(rec.s).map((t) => t.k + rec.s[t.k]).join(' ') }),
    share: (rec) => ({ name: traitName(rec.s), code: K.map((k) => k + rec.s[k]).join(' '), tag: PA.L("关系测试 · 五维", "Relationship Test · Five Dimensions"), line: top2(rec.s).map((t) => TRAIT[t.k][2][band(rec.s[t.k])]).join(PA.L('', ' ')) }), // 分享图用：结果名、代号、一句话、插画
    route(view, parts, ctx) {
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      if (parts[0] === 'rel' && (parts[1] === 'f' || parts[1] === 'g') && parts[2]) return relation(view, ctx, parts[1], parts[2]);
      return intro(view, ctx);
    },
    pack: (r) => [K.map((k) => r.s[k]), r.g || '', r.date],
    dims: (r) => K.map((k) => (r.s[k] - 50) / 50), // 高维档案用：各轴 -1..1
    axes: () => K.map((k) => ({ name: DIM[k], pos: TRAIT[k][1], neg: TRAIT[k][0] })),
    // 式盘用：最突出的两维，10 种搭配 × 各两端 = 40 格
    codes: () => K.flatMap((a, i) => K.slice(i + 1).flatMap((b) => [[0, 0], [0, 1], [1, 1], [1, 0]].map(([x, y]) => a + (x ? '+' : '−') + b + (y ? '+' : '−')))),
    cells: () => K.flatMap((a, i) => K.slice(i + 1).flatMap((b) => [[0, 0], [0, 1], [1, 1], [1, 0]].map(([x, y]) => [TRAIT[a][x], TRAIT[b][y]].join(PA.L('', ' · '))))),
    cellAt: (d) => { // 名称按突出程度排先后，格子按维度排，所以用两维的编号找格
      const [a, b] = top2(Object.fromEntries(K.map((k, i) => [k, 50 + d[i] * 50]))).map((t) => t.i).sort((x, y) => x - y);
      let n = 0; for (let i = 0; i < a; i++) n += 4 - i;
      return (n + b - a - 1) * 4 + [[0, 1], [3, 2]][d[a] >= 0 ? 1 : 0][d[b] >= 0 ? 1 : 0];
    },
    cellFit: (d) => traitName(Object.fromEntries(K.map((k, i) => [k, 50 + d[i] * 50])), PA.L('', ' · ')),
    unpack(a) {
      if (!Array.isArray(a) || !Array.isArray(a[0]) || a[0].length !== 5) return null;
      const s = {};
      for (let i = 0; i < 5; i++) { const v = Number(a[0][i]); if (!Number.isFinite(v) || v < 0 || v > 100) return null; s[K[i]] = Math.round(v); }
      return { s, g: cleanG(a[1]), date: /^\d{4}-\d{2}-\d{2}$/.test(a[2]) ? a[2] : '' };
    },
    privateClean(list) { return Array.isArray(list) ? list.map(cleanGuess).filter(Boolean).slice(0, 50) : null; },
    privateMerge(a, b) {
      const out = Array.isArray(a) ? a.slice() : [];
      (b || []).forEach((x) => { if (!out.some((y) => y.id === x.id)) out.push(x); });
      return out;
    },
    compare(a, b, names) {
      const esc = PA.ctx.esc;
      const r = RULE.judge(a.s, a.g, b.s, b.g);
      return `<div class="cp">
        <div class="cp-cmp">${relCard(r, esc, { small: true })}<div class="cp-cmp-why">${REL[r.id].quote ? `<p class="q">${PA.L('「', '“')}${esc(REL[r.id].quote)}${PA.L('」', '”')}</p>` : ''}<p><span class="cp-badge">${PA.L(`非原版规则`, `Archive rules`)}</span> ${esc(r.step)}${PA.L('：', ': ')}${esc(r.why)}</p></div></div>
        <div class="cp-sheet" style="padding:18px 18px 8px">${barsHTML(a.s, b.s, esc, [names.me, names.them])}</div>
      </div>`;
    }
  });
})();
