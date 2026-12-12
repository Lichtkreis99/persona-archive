/* 第八册 · 穿孔卡片。计分保留原站舍入、截断、字符串化和稳定排序的顺序。 */
(function () {
  'use strict';
  const D = PA.data('DICHOS_DATA');
  const Q = D.questions, KEYS = D.dims.map(d => d.key);
  const VERSIONS = ['simple', 'standard', 'all'], LENGTHS = [60, 120, 240];
  const VALUES = [1, 0.5, 0, -0.5, -1], PROGRESS_KEY = 'pa.dichos.progress';
  let freshCard = null;
  const esc = value => PA.ctx.esc(value);
  const note = () => `<small class="dc-note">${PA.L('非原站文案', 'Original archive text')}</small>`;
  const versionName = v => [PA.L('简单版 · 60 题', 'Simple · 60'), PA.L('标准版 · 120 题', 'Standard · 120'), PA.L('完整版 · 240 题', 'Full · 240')][VERSIONS.indexOf(v)];
  const typeName = code => PA.L(D.profiles[code].name, code);
  const poleName = pole => PA.L(pole.label, pole.icon.replace('.svg', ''));
  const source = () => `<p class="dc-source">${PA.L('题库、标准分、权重与二分法说明来自', 'Questions, scores and meanings from')} <a href="${D.source}" target="_blank" rel="noopener">15dichos</a> · ${PA.L('MIT 协议', 'MIT license')} · <button class="dc-link" data-license>${PA.L('查看授权', 'License')}</button></p>`;

  /* 抽题逐步对应原站 randomSelect；同一随机源继续用于原站的正向洗牌。 */
  function select(version, seed) {
    if (!VERSIONS.includes(version)) throw new Error('未知版本');
    const rnd = PA.ctx.seeded(seed), result = [];
    function randomSelect(arr, n) {
      let len = arr.length;
      const taken = new Array(len);
      while (n--) {
        const x = Math.floor(rnd() * len);
        result.push(arr[x in taken ? taken[x] : x]);
        taken[x] = --len in taken ? taken[len] : len;
      }
    }
    KEYS.forEach((key, i) => ['pq', 'nq'].forEach(side => {
      const arr = D.groups[key + '_' + side];
      if (version === 'all') result.push(...arr);
      else randomSelect(arr, (i < 4 ? 4 : i < 7 ? 2 : 1) * (version === 'standard' ? 2 : 1));
    }));
    for (let i = 1; i < result.length; i++) {
      const random = Math.floor(rnd() * (i + 1));
      [result[i], result[random]] = [result[random], result[i]];
    }
    return result;
  }
  function calcScore(score, maxv) {
    const num = Math.round(1000 * (maxv + score) / (2 * maxv) + Number.EPSILON) / 10;
    return [Math.trunc(num), Math.trunc((num - Math.trunc(num)) * 10)];
  }
  function scoresOf(order, answers, hits) {
    const raw = Object.fromEntries(KEYS.map(k => [k, 0]));
    const max = Object.fromEntries(KEYS.map(k => [k, 0]));
    order.forEach((id, i) => {
      const q = Q[id];
      raw[q.dim] += answers[i] * q.eff;
      // 原站返回重答会覆盖答案，却再次累计分母；次数只存在进度里。
      max[q.dim] += Math.abs(q.eff) * (hits ? hits[i] : 1);
    });
    return KEYS.map(k => {
      const bytes = new Uint8Array(calcScore(raw[k], max[k]));
      return (bytes[0] + bytes[1] / 10).toFixed(1);
    });
  }
  function evaluate(scores) {
    const final = scores.map(s => Number(s).toFixed(1));
    const ranking = D.types.map(t => {
      let dist = 0;
      KEYS.forEach((dim, i) => {
        if (t.scores[dim] > 50 && final[i] > t.scores[dim]) dist += 0;
        else if (t.scores[dim] < 50 && final[i] < t.scores[dim]) dist += 0;
        else dist += Math.pow(Math.abs(t.scores[dim] - final[i]), 2) * D.weight[dim];
      });
      return { name: t.name, dist };
    });
    // 每次从原始十六型顺序开始；同距离保留原版初始顺序，不能复用已排序的数组。
    ranking.sort((a, b) => a.dist - b.dist);
    let text = ranking[0].name;
    for (let i = 1; i < ranking.length; i++) {
      text += Math.abs(ranking[i - 1].dist - ranking[i].dist) < Number.EPSILON * 4 ? ' = ' : ' > ';
      text += ranking[i].name;
    }
    return { type: ranking[0].name, ranking, text };
  }
  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      Number.isFinite(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  }
  function pack(rec) {
    return [1, VERSIONS.indexOf(rec.version), rec.type, rec.scores.map(s => Math.round(Number(s) * 10)), rec.date];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a.length !== 5 || a[0] !== 1 || !Number.isInteger(a[1]) || a[1] < 0 || a[1] > 2 ||
        typeof a[2] !== 'string' || !Object.hasOwn(D.profiles, a[2]) || !Array.isArray(a[3]) || a[3].length !== 15 ||
        !Array.from(a[3]).every(s => Number.isInteger(s) && s >= 0 && s <= 1000) || !validDate(a[4])) return null;
    const scores = a[3].map(s => (s / 10).toFixed(1)), type = evaluate(scores).type;
    if (type !== a[2]) return null;
    return { version: VERSIONS[a[1]], scores, type, date: a[4] };
  }
  function newProgress(version, seed) {
    const order = select(version, seed);
    return { version, seed, order, answers: order.map(() => null), hits: order.map(() => 0), step: 0 };
  }
  function validProgress(st) {
    if (!st || !VERSIONS.includes(st.version) || typeof st.seed !== 'string' || !st.seed || st.seed.length > 200) return false;
    const n = LENGTHS[VERSIONS.indexOf(st.version)];
    if (!Array.isArray(st.order) || st.order.length !== n || !Array.isArray(st.answers) || st.answers.length !== n ||
        !Array.isArray(st.hits) || st.hits.length !== n || !Number.isInteger(st.step) || st.step < 0 || st.step >= n) return false;
    const expected = select(st.version, st.seed);
    return Array.from(st.order).every((id, i) => id === expected[i]) && Array.from(st.answers).every(a => a === null || VALUES.includes(a)) &&
      Array.from(st.hits).every((h, i) => Number.isSafeInteger(h) && h >= 0 && h <= 1000000 && (h === 0 || st.answers[i] !== null));
  }
  // 供无浏览器的核对脚本直接调用同一套生产函数。
  D.engine = { select, calcScore, scoresOf, evaluate, newProgress, validProgress };

  /* 卡片每列是一维，每个槽位对应一道抽中的题。位置表示答案，透明度表示强度。 */
  // live：答题中，高亮当前题所在的列，刚打下的孔带落孔动效
  function punchCard(st, live) {
    const cur = live && st ? Q[st.order[st.step]].dim : null;
    const cols = KEYS.map(key => st ? st.order.map((id, i) => ({ q: Q[id], a: st.answers[i], i })).filter(x => x.q.dim === key) : Array.from({ length: 8 }, () => ({ a: null })));
    const rows = Math.max(...cols.map(c => c.length));
    return `<div class="dc-card" aria-label="${esc(PA.L('十五列穿孔卡片', 'Fifteen-column punch card'))}"><div class="dc-card-head mono"><span>${PA.L('档案卡 08 / 十五二分法', 'CARD 08 / 15 DICHOTOMIES')}</span><span>${st ? st.answers.filter(a => a !== null).length + ' / ' + st.order.length : '15 × 16'}</span></div><div class="dc-columns" aria-hidden="true">${cols.map((col, i) => `<div class="dc-column${KEYS[i] === cur ? ' cur' : ''}"><b class="mono">${String(i + 1).padStart(2, '0')}</b>${Array.from({ length: rows }, (_, r) => {
      const a = col[r] ? col[r].a : null;
      return `<span class="dc-slot${r >= col.length ? ' void' : ''}">${a !== null ? `<i style="--hole-x:${14 + (1 - a) * 36}%;--hole-alpha:${0.4 + Math.abs(a) * 0.6}" class="${a === 0 ? 'neutral' : ''}${live && col[r].i === st.step ? ' new' : ''}"></i>` : ''}</span>`;
    }).join('')}</div>`).join('')}</div><small>${PA.L('左孔为是 · 右孔为否 · 空心孔为中立', 'Left: yes · Right: no · Hollow: neutral')}</small></div>`;
  }
  function rails(records, names) {
    // 对照嵌入外壳朋友页时没有本册主题，只补齐必要的条形布局。
    const shared = records.length > 1;
    const style = text => shared ? ` style="${text}"` : '';
    return `<div class="dc-rails${shared ? '' : ' single'}">${D.dims.map((d, i) => `<div class="dc-rail"${style('padding:14px 0;border-bottom:1px solid var(--rule)')}><div class="dc-poles"${style('display:flex;justify-content:space-between;align-items:center;gap:8px')}><span><img${style('width:30px;height:30px;vertical-align:middle;background:#eee7d7;border-radius:3px')} src="${esc(PA.ctx.asset('assets/img/dichos/' + d.pos.icon))}" alt="">${esc(poleName(d.pos))}</span><small class="mono">${String(i + 1).padStart(2, '0')}</small><span>${esc(poleName(d.neg))}<img${style('width:30px;height:30px;vertical-align:middle;background:#eee7d7;border-radius:3px')} src="${esc(PA.ctx.asset('assets/img/dichos/' + d.neg.icon))}" alt=""></span></div>${records.map((r, j) => `<div class="dc-meter-row"${style('display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px;font-size:12px')}>${shared ? `<span${style('flex:0 1 80px;overflow-wrap:anywhere')}>${esc(names[j])}</span>` : ''}<div class="dc-track ${j ? 'second' : ''}"${style('position:relative;flex:1;min-width:60px;height:10px;background:var(--rule-2)')}><i style="width:${Number(r.scores[i])}%;${shared ? `display:block;height:100%;background:${j ? 'var(--ink-2)' : 'var(--vol)'}` : ''}"></i><b${style('position:absolute;left:50%;top:-3px;height:16px;width:1px;background:var(--mute)')}></b></div><span class="mono">${esc(r.scores[i])}% / ${(100 - Number(r.scores[i])).toFixed(1)}%</span></div>`).join('')}</div>`).join('')}</div>`;
  }
  function profile(code) {
    const p = D.profiles[code];
    return `<div class="dc-profile"><p class="eyebrow mono">${esc(code)} · ${esc(PA.L(p.alias, code))}</p><h2>${esc(typeName(code))}</h2><p class="dc-lead">${esc(PA.L(p.intro, 'A Socionics type portrait.'))}</p><p>${esc(PA.L(p.desc, 'Chinese type description; translation pending.'))}</p>${note()}<h3>${PA.L('十五维倾向摘要', 'Fifteen tendencies')}</h3><p class="dc-note">${PA.L('按原站该型标准分概括，不是你的个人得分。', 'Based on the type reference scores, not your personal scores.')}</p><div class="dc-tags">${p.tendencies.map((t, i) => `<span>${i + 1} · ${esc(PA.L(t.label, poleName(t.score > 50 ? D.dims[i].pos : D.dims[i].neg)))}</span>`).join('')}</div></div>`;
  }
  function bindCommon(view, ctx) {
    view.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => {
      const close = ctx.modal(`${profile(b.dataset.type)}<button class="btn" data-close>${PA.L('合上图鉴', 'Close')}</button>`);
      const previous = view._cleanup;
      ctx.onLeave(() => { if (previous) previous(); close(); });
    }));
    view.querySelectorAll('[data-license]').forEach(b => b.addEventListener('click', () => {
      const close = ctx.modal(`<h2>${PA.L('原站授权', 'Original license')}</h2><pre class="dc-license">${esc(D.license)}</pre><button class="btn" data-close>${PA.L('关闭', 'Close')}</button>`);
      const previous = view._cleanup;
      ctx.onLeave(() => { if (previous) previous(); close(); });
    }));
  }
  const shell = html => `<section class="dc"><div class="wrap">${html}</div></section>`;
  function intro(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY), valid = validProgress(st), rec = ctx.db.me.results.dichos;
    view.innerHTML = shell(`<div class="dc-sheet"><p class="eyebrow">${PA.L('第八册 · 穿孔卡片', 'VOLUME 08 · PUNCH CARD')}</p><h1>${PA.L('15dichos', '15dichos')}</h1><p class="dc-sub">${PA.L('Socionics 十五二分法', 'Socionics · Fifteen Dichotomies')}</p>${punchCard(null)}<p class="dc-lead">${PA.L('把日常的选择打进十五列卡片，看看它会落入哪一个分拣格。', 'Punch your choices into fifteen columns and find your type.')}</p><p>${PA.L('Socionics 是承接荣格理论的人格学体系，与 MBTI 有相近的起点。这份测试使用四个荣格二分法和由其组合而来的十一个二分法，描绘十五维倾向，再与十六型的标准分比较。二分法语义主要来自 Talanov 的问卷聚类结果。', 'A Jungian system with fifteen dichotomies and sixteen reference types.')}</p><label for="dc-version">${PA.L('选择卡片容量', 'Choose a version')}</label><select class="field" id="dc-version">${VERSIONS.map(v => `<option value="${v}" ${v === 'standard' ? 'selected' : ''}>${versionName(v)}</option>`).join('')}</select><div class="btn-row"><button class="btn" id="dc-start">${PA.L('领取新卡片', 'Start a new card')}</button>${valid ? `<a class="btn ghost" href="#/v/dichos/quiz">${PA.L(`继续上次 · 已答 ${st.answers.filter(a => a !== null).length} 题`, 'Resume saved card')}</a>` : ''}${rec ? `<a class="btn ghost" href="#/v/dichos/result">${PA.L('我的结果', 'My result')}</a>` : ''}</div><a class="dc-link" href="#/v/dichos/atlas">${PA.L('先逛逛图鉴 →', 'Browse the atlas →')}</a><p class="dc-note">${PA.L('五档作答 · 自动保存在本机 · 可以返回上一题', 'Five choices · Saved locally · Go back anytime')}</p></div>${source()}`);
    view.querySelector('#dc-start').addEventListener('click', () => {
      const version = view.querySelector('#dc-version').value;
      const seed = String(ctx.db.me.id) + ':' + Date.now() + ':' + Math.random().toString(36).slice(2);
      ctx.kv.set(PROGRESS_KEY, newProgress(version, seed));
      freshCard = null;
      location.hash = '#/v/dichos/quiz';
    });
    bindCommon(view, ctx);
  }
  function quiz(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY);
    if (!validProgress(st)) { location.hash = '#/v/dichos'; return; }
    let timer = null, stopped = false;
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);
    const cancel = () => { clearTimeout(timer); timer = null; };
    ctx.onLeave(() => { stopped = true; cancel(); });
    function next() {
      cancel();
      if (stopped || st.answers[st.step] === null) return;
      st.hits[st.step]++;
      if (st.step < st.order.length - 1) { st.step++; persist(); draw(); return; }
      const missing = st.answers.findIndex((a, i) => a === null || st.hits[i] === 0);
      if (missing !== -1) { st.step = missing; persist(); draw(); return; }
      const scores = scoresOf(st.order, st.answers, st.hits);
      ctx.saveResult('dichos', { version: st.version, scores, type: evaluate(scores).type, date: ctx.today() });
      freshCard = st;
      ctx.kv.del(PROGRESS_KEY);
      stopped = true;
      location.hash = '#/v/dichos/result';
    }
    function draw() {
      const q = Q[st.order[st.step]], selected = st.answers[st.step];
      const labels = [PA.L('是', 'Yes'), PA.L('倾向于是', 'Mostly yes'), PA.L('中立／不确定／混合／看不懂', 'Neutral / unsure'), PA.L('倾向于否', 'Mostly no'), PA.L('否', 'No')];
      view.innerHTML = shell(`<div class="dc-qhead mono"><span>${versionName(st.version)}</span><span>${st.step + 1} / ${st.order.length}</span></div><progress class="dc-progress" aria-label="${esc(PA.L('答题进度', 'Progress'))}" value="${st.answers.filter(a => a !== null).length}" max="${st.order.length}"></progress><h1 class="dc-question" tabindex="-1">${esc(PA.L(q.question, 'Statement in Chinese: ' + q.question))}</h1><div class="dc-answers" data-answers>${VALUES.map((v, i) => `<button data-answer="${v}" aria-pressed="${selected === v}" class="${selected === v ? 'sel' : ''}"><span class="mono">${i + 1}</span>${labels[i]}</button>`).join('')}</div><div class="dc-qnav"><button class="btn ghost small" id="dc-prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L('← 上一题', '← Previous')}</button><a href="#/v/dichos">${PA.L('暂存离开', 'Save & leave')}</a><button class="btn small" id="dc-next" ${selected === null ? 'disabled' : ''}>${st.step === st.order.length - 1 ? PA.L('送入读卡机', 'Read card') : PA.L('下一题 →', 'Next →')}</button></div><div id="dc-live">${punchCard(st, true)}</div><p class="dc-note">${PA.L('沿用原站规则：返回重答会再次累计该维度的计分分母，结果可能更趋中立。', 'Original rule: resubmission increases the denominator and may move scores toward neutral.')}</p>`);
      view.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => {
        cancel();
        st.answers[st.step] = Number(b.dataset.answer);
        persist();
        ctx.markPick(view, 'answer', v => Number(v) === st.answers[st.step]);
        view.querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.answer) === st.answers[st.step])));
        view.querySelector('#dc-next').disabled = false;
        view.querySelector('#dc-live').innerHTML = punchCard(st, true);
        view.querySelector('progress').value = st.answers.filter(a => a !== null).length;
        timer = setTimeout(next, ctx.ADVANCE_MS);
      }));
      view.querySelector('#dc-prev').addEventListener('click', () => { cancel(); if (st.step) { st.step--; persist(); draw(); } });
      view.querySelector('#dc-next').addEventListener('click', next);
      view.querySelector('.dc-question').focus({ preventScroll: true });
    }
    draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<header><p class="eyebrow">${PA.L('第八册 · 图鉴', 'VOLUME 08 · ATLAS')}</p><h1>${PA.L('十六个分拣格', 'Sixteen types')}</h1><p>${PA.L('点开卡片阅读类型介绍。', 'Select a type to read its portrait.')}</p>${note()}</header><div class="dc-atlas">${D.types.map(t => `<button class="dc-type" data-type="${t.name}"><b class="mono">${t.name}</b><span>${esc(typeName(t.name))}</span><small>${esc(PA.L(D.profiles[t.name].alias, t.name))}</small></button>`).join('')}</div><h2>${PA.L('十五个二分法', 'Fifteen dichotomies')}</h2><p class="dc-note">${esc(PA.L(D.meaningSource, 'Original meanings: mainly Talanov, with Gulenko and Romanov.'))}</p><div class="dc-meanings">${D.dims.map((d, i) => `<details><summary>${i + 1} · ${esc(poleName(d.pos))} / ${esc(poleName(d.neg))}</summary><div class="dc-meaning-pair">${[d.pos, d.neg].map(p => `<article><img src="${esc(ctx.asset('assets/img/dichos/' + p.icon))}" alt=""><h3>${esc(poleName(p))}</h3><p>${esc(PA.L(p.desc, 'Original Chinese meaning: ' + p.desc))}</p></article>`).join('')}</div></details>`).join('')}</div><div class="btn-row"><a class="btn" href="#/v/dichos">${PA.L('领取卡片', 'Start')}</a>${ctx.db.me.results.dichos ? `<a class="btn ghost" href="#/v/dichos/result">${PA.L('我的结果', 'My result')}</a>` : ''}</div>${source()}`);
    bindCommon(view, ctx);
    ctx.reveal(view);
  }
  /* 读卡揭晓：卡片从机口被吞进去 → 十六格按距离从远到近逐格扫过 → 停在命中格。可跳过；动效分级 none 不放。 */
  function reveal(view, ctx, st, ev) {
    if (ctx.fx === 'none') return;
    const host = view.querySelector('#dc-reader-host'), report = view.querySelector('#dc-report');
    const rich = ctx.fx === 'rich';
    host.innerHTML = `<div class="dc-reader"><div class="dc-intake" aria-hidden="true"><div class="dc-feed">${punchCard(st)}</div></div><div class="dc-machine"><div class="dc-slot-mouth"></div><p class="mono dc-status" role="status">${PA.L('读卡中', 'Reading card')}</p><div class="dc-bins" aria-hidden="true">${D.types.map(t => `<span class="mono" data-bin="${t.name}">${t.name}</span>`).join('')}</div><button class="btn ghost small" id="dc-skip">${PA.L('跳过动效，查看结果', 'Skip to result')}</button></div></div>`;
    report.hidden = true;
    window.scrollTo(0, 0);
    const feed = host.querySelector('.dc-feed'), status = host.querySelector('.dc-status');
    const bin = name => host.querySelector(`[data-bin="${name}"]`);
    const timers = [], animations = [];
    const later = (ms, f) => timers.push(setTimeout(f, ms));
    let done = false;
    const open = () => {
      if (done) return;
      done = true; timers.forEach(clearTimeout); animations.forEach(a => a.cancel());
      host.innerHTML = ''; report.hidden = false;
      ctx.reveal(report);
      report.querySelector('h1').focus({ preventScroll: true });
    };
    const FEED = rich ? 1100 : 800;
    if (feed.animate) animations.push(feed.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(104%)' }], { duration: FEED, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }));
    else feed.style.transform = 'translateY(104%)';
    let t = FEED + 120;
    {
      // 从最远的一型扫到最近的一型，越接近越慢（只切样式类，轻量档也放）
      later(t, () => { status.textContent = PA.L('分拣中 · 比对十六型', 'Sorting · comparing 16 types'); });
      const order = ev.ranking.slice().reverse();
      order.forEach((r, k) => {
        later(t, () => { host.querySelectorAll('.dc-bins .scan').forEach(x => x.classList.remove('scan')); if (k < order.length - 1) bin(r.name).classList.add('scan'); });
        t += 45 + k * k * 1.1;
      });
    }
    later(t, () => {
      host.querySelectorAll('.dc-bins .scan').forEach(x => x.classList.remove('scan'));
      bin(ev.type).classList.add('hit');
      status.textContent = PA.L(`落入分拣格 · ${ev.type} ${D.profiles[ev.type].name}`, `Sorted · ${ev.type}`);
    });
    later(t + 1100, open);
    view.querySelector('#dc-skip').addEventListener('click', open);
    // 用户在读卡过程中打开系统减少动态效果时，立即呈现结果。
    const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const changed = e => { if (e.matches) open(); };
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', changed);
    ctx.onLeave(() => { timers.forEach(clearTimeout); animations.forEach(a => a.cancel()); if (reduce && reduce.removeEventListener) reduce.removeEventListener('change', changed); });
  }
  function result(view, ctx, fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.dichos;
    if (!rec) { location.hash = '#/v/dichos'; return; }
    const ev = evaluate(rec.scores), name = owner.name || PA.L('无名氏', 'Anonymous');
    const st = !friend ? freshCard : null; freshCard = null;
    view.innerHTML = shell(`<div id="dc-reader-host"></div><div id="dc-report"><header class="dc-sheet"><p class="eyebrow">${PA.L('读卡完成 · 第八册', 'CARD READ · VOLUME 08')}</p><p>${esc(name)} · ${esc(rec.date)} · ${versionName(rec.version)}</p><h1 tabindex="-1"><span class="mono">${ev.type}</span> ${esc(typeName(ev.type))}</h1><p>${esc(PA.L(D.profiles[ev.type].intro, 'Your closest reference type.'))}</p>${note()}</header><section data-rv><h2>${PA.L('十五维读数', 'Fifteen scores')}</h2><p class="dc-note">${PA.L('每行依次显示左极与右极占比，50.0% 为中立。', 'Each row shows left / right percentages. 50.0% is neutral.')}</p>${rails([rec], [name])}</section><section class="dc-sheet" data-rv><h2>${PA.L('分拣顺序', 'Type ranking')}</h2><p class="dc-ranking mono">${esc(ev.text)}</p><details><summary>${PA.L('查看各型加权距离', 'Weighted distances')}</summary><ol class="dc-distances">${ev.ranking.map(t => `<li><span class="mono">${t.name}</span><span>${esc(typeName(t.name))}</span><span class="mono">${t.dist.toFixed(2)}</span></li>`).join('')}</ol></details><p class="dc-note">${PA.L('距离越小越靠前；排序使用未四舍五入的距离，此处显示两位小数。', 'Lower distances rank first; displayed values are rounded only for reading.')}</p></section><section class="dc-sheet" data-rv>${profile(ev.type)}</section><div class="btn-row"><a class="btn" href="#/v/dichos/atlas">${PA.L('打开图鉴', 'Atlas')}</a>${friend ? `<a class="btn ghost" href="#/friend/${encodeURIComponent(friend.id)}">${PA.L('与我对照', 'Compare with me')}</a>` : `<button class="btn ghost" id="dc-share">${PA.L('分享结果图', 'Share image')}</button><a class="btn ghost" href="#/me">${PA.L('我的档案', 'My archive')}</a><a class="dc-link" href="#/v/dichos">${PA.L('重新测试', 'Retake')}</a>`}</div>${source()}</div>`);
    bindCommon(view, ctx);
    const share = view.querySelector('#dc-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (st && ctx.fx !== 'none') reveal(view, ctx, st, ev);
    else ctx.reveal(view);
  }
  PA.register({
    id: 'dichos', no: '08', title: '15dichos', sub: PA.L('Socionics 十五二分法', 'Socionics · Fifteen Dichotomies'),
    desc: PA.L('十五列穿孔卡片，记录你的倾向，读出十六型中的位置。', 'Fifteen columns, sixteen types. Punch a card of your tendencies.'),
    meta: PA.L('60–240 题 · 16 型', '60–240 Qs · 16 types'), color: '#2F6457', ready: true,
    route(view, parts, ctx) {
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    stamp(rec) { const code = evaluate(rec.scores).type; return { name: typeName(code), code }; },
    // 分享图用：结果名、代号、一句话（原站没有类型插画，色带上画封面纹样）
    share(rec) { const code = evaluate(rec.scores).type, p = D.profiles[code]; return { name: typeName(code), code: `${code} · ${PA.L(p.alias, code)}`, tag: `${versionName(rec.version)} · ${PA.L('Socionics 十五二分法', 'Socionics · 15 dichotomies')}`, line: PA.L(p.intro, '') }; },
    pack, unpack,
    compare(a, b, names) {
      const ta = evaluate(a.scores).type, tb = evaluate(b.scores).type, R = D.relations;
      const rc = R.table[R.order.indexOf(ta)][R.order.indexOf(tb)], relation = R.labels[rc];
      // 委托、监督有方向：直接写出谁是委托者 / 监督者；对称关系不写
      const who = { B: names.me, b: names.them, S: names.me, s: names.them }[rc];
      const dir = who == null ? '' : esc(/[Bb]/.test(rc) ? PA.L(`${who} 是委托者`, `${who} is the benefactor`) : PA.L(`${who} 是监督者`, `${who} is the supervisor`));
      return `<div class="dc dc-compare"><div class="dc-pair" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center"><div style="display:grid;gap:8px"><span>${esc(names.me)}</span><b class="mono">${ta}</b><span>${esc(typeName(ta))}</span></div><div style="display:grid;gap:8px"><span>${esc(names.them)}</span><b class="mono">${tb}</b><span>${esc(typeName(tb))}</span></div></div><div class="dc-relation" style="text-align:center;margin:24px 0"><h3>${esc(PA.L(...relation).replace(/[（(].*$/, ''))}</h3>${dir ? `<p>${dir}</p>` : ''}<small>${PA.L('非原站内容 · 标准互动关系', 'Additional content · Standard intertype relation')} · <a href="${R.source}" target="_blank" rel="noopener">${PA.L('关系表来源', 'Table source')}</a></small></div>${rails([a, b], [names.me, names.them])}</div>`;
    }
  });
})();
