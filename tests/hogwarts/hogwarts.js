/* 第九册 · 礼堂。原版计分保留字符串舍入与稳定排序；只将并列随机源改为可复现种子。 */
(function () {
  'use strict';
  const D = PA.data('HOGWARTS_DATA'), Q = D.questions, H = D.houses;
  const KEY = 'pa.hogwarts.progress';
  let fresh = false;
  const esc = x => PA.ctx.esc(x);
  const name = i => PA.L(H[i].name, H[i].en);
  const imagePath = i => 'assets/img/hogwarts/' + (i == null ? 'Hogwartscrest' : H[i].img) + '.webp';
  const crest = i => `<img class="hw-crest" src="${esc(PA.ctx.asset(imagePath(i)))}" alt="${esc(i == null ? PA.L('霍格沃茨校徽', 'Hogwarts crest') : name(i))}">`;
  const shell = html => `<section class="hw"><div class="wrap">${html}</div></section>`;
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
    return `<header class="hw-sky"><p class="eyebrow">${PA.L('施了魔法的天花板', 'The enchanted ceiling')}</p><div class="hw-candles" aria-hidden="true">${st.answers.map((a, i) => `<span class="hw-candle ${a !== null ? 'lit' : st.skipped[i] ? 'skipped' : ''} ${st.step === i ? 'current' : ''}" style="--delay:${-(i % 7) * .53}s;--y:${Math.round(Math.sin(i * 1.7) * 9 + Math.cos(i * .6) * 5)}px"><i></i><small>${i + 1}</small></span>`).join('')}</div><p role="status">${PA.L(`已答 ${st.answers.filter(a => a !== null).length} / 28 · 至少 20`, `Answered ${st.answers.filter(a => a !== null).length} / 28 · Minimum 20`)}</p></header>`;
  }
  const description = i => PA.L(H[i].desp, [
    'Courage, daring and generosity set Gryffindor apart.',
    'Hufflepuff values loyalty, honesty and patient hard work.',
    'The wise and learned find kindred minds in Ravenclaw.',
    'Slytherin offers friendship, alongside a determination to achieve one’s ends.'
  ][i]);
  const wording = ev => PA.L((ev.sure ? '你属于' : '你或许属于') + H[ev.id].name, (ev.sure ? 'You belong in ' : 'Perhaps you belong in ') + H[ev.id].en);
  // brief：结果页顶部已有徽章和原站判词，下方卡片只留介绍，不再重复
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
    view.innerHTML = shell(`<header class="hw-sky">${crest(null)}<p class="eyebrow">${PA.L('第九册 · 礼堂', 'VOLUME 09 · GREAT HALL')}</p><h1>${PA.L('霍格沃茨', 'Hogwarts')}</h1><p>${PA.L('分院测试', 'Sorting Quiz')}</p></header><div class="hw-paper"><h2>${PA.L('请坐，分院帽在等你。', 'Take a seat. The Sorting Hat awaits.')}</h2><p>${PA.L('循着自己的直觉作答，看看四个学院的特质如何在你身上相遇。共 28 题，可以跳过，至少完成 20 题后戴上分院帽；结果仅供参考。', 'Follow your instincts through 28 questions. You may skip questions; answer at least 20 to be sorted. Results are for reference.')}</p>${source()}<div class="btn-row"><button class="btn" id="hw-start">${PA.L('开始分院', 'Start sorting')}</button>${validProgress(st) ? `<a class="btn ghost" href="#/v/hogwarts/quiz">${PA.L('继续上次进度', 'Resume')}</a>` : ''}${rec ? `<a class="btn ghost" href="#/v/hogwarts/result">${PA.L('我的结果', 'My result')}</a>` : ''}</div><a href="#/v/hogwarts/atlas">${PA.L('逛逛四学院 →', 'Explore the four houses →')}</a></div>`);
    view.querySelector('#hw-start').addEventListener('click', () => {
      ctx.kv.set(KEY, newProgress(String(ctx.db.me.id) + ':' + Date.now() + ':' + Math.random().toString(36).slice(2)));
      fresh = false; location.hash = '#/v/hogwarts/quiz';
    });
  }
  function quiz(view, ctx) {
    const st = ctx.kv.get(KEY);
    if (!validProgress(st)) { location.hash = '#/v/hogwarts'; return; }
    let timer = null, stopped = false;
    const cancel = () => { clearTimeout(timer); timer = null; };
    const persist = () => ctx.kv.set(KEY, st);
    ctx.onLeave(() => { stopped = true; cancel(); });
    function move(step) { cancel(); if (stopped) return; st.step = step; persist(); draw(); }
    function submit() {
      cancel(); if (stopped || count(encode(st)) < 20) return;
      ctx.saveResult('hogwarts', record(st, ctx.today())); ctx.kv.del(KEY);
      fresh = true; stopped = true; location.hash = '#/v/hogwarts/result';
    }
    function draw() {
      const n = count(encode(st));
      if (st.step === 28) {
        view.innerHTML = shell(`${candles(st)}<div class="hw-paper"><h1 tabindex="-1">${PA.L('分院帽准备好了', 'The Sorting Hat is ready')}</h1><p>${n >= 20 ? PA.L('你的选择已经留在烛光里。', 'Your choices are recorded in candlelight.') : PA.L(`还差 ${20 - n} 题，请先补答。`, `Answer ${20 - n} more questions.`)}</p><div class="btn-row">${n >= 20 ? `<button class="btn" id="hw-submit">${PA.L('戴上分院帽', 'Wear the Sorting Hat')}</button>` : ''}${n < 28 ? `<button class="btn ghost" id="hw-missing">${PA.L('回到第一道未答题', 'First unanswered question')}</button>` : ''}<button class="btn ghost" id="hw-prev">${PA.L('上一题', 'Previous')}</button><a href="#/v/hogwarts">${PA.L('暂存离开', 'Save & leave')}</a></div></div>`);
        if (n >= 20) view.querySelector('#hw-submit').addEventListener('click', submit);
        if (n < 28) view.querySelector('#hw-missing').addEventListener('click', () => move(st.answers.indexOf(null)));
        view.querySelector('#hw-prev').addEventListener('click', () => move(27));
      } else {
        const q = Q[st.step], selected = st.answers[st.step];
        const option = (o, i) => `<button class="hw-option ${selected === i ? 'sel' : ''}" data-answer="${i}" aria-pressed="${selected === i}"><span class="mono">${i + 1}</span>${esc(PA.L(o.t, o.t))}</button>`;
        const options = q.o.length === 15 ? [PA.L('猫', 'Cats'), PA.L('猫头鹰', 'Owls'), PA.L('蟾蜍', 'Toads')].map((group, g) => `<fieldset class="hw-pets"><legend>${group} <small>${PA.L('本站分组', 'Archive grouping')}</small></legend><div class="hw-options pet-grid">${q.o.slice(g * 5, g * 5 + 5).map((o, j) => option(o, g * 5 + j)).join('')}</div></fieldset>`).join('') : `<div class="hw-options">${q.o.map(option).join('')}</div>`;
        view.innerHTML = shell(`<div id="hw-ceiling">${candles(st)}</div><div class="hw-paper"><p class="mono">${st.step + 1} / 28</p><h1 class="hw-question" tabindex="-1">${esc(PA.L(q.q, q.q))}</h1>${options}<div class="hw-nav"><button class="btn ghost small" id="hw-prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L('上一题', 'Previous')}</button><button class="btn ghost small" id="hw-skip">${PA.L('跳过此题', 'Skip question')}</button><button class="btn small" id="hw-next" ${selected === null ? 'disabled' : ''}>${PA.L('下一题', 'Next')}</button><a href="#/v/hogwarts">${PA.L('暂存离开', 'Save & leave')}</a></div></div>`);
        view.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => {
          if (stopped) return;
          cancel(); st.answers[st.step] = Number(b.dataset.answer); st.skipped[st.step] = false; persist();
          ctx.markPick(view, 'answer', v => Number(v) === st.answers[st.step]);
          view.querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.answer) === st.answers[st.step])));
          view.querySelector('#hw-next').disabled = false;
          view.querySelector('#hw-ceiling').innerHTML = candles(st);
          timer = setTimeout(() => move(st.step + 1), ctx.ADVANCE_MS);
        }));
        view.querySelector('#hw-prev').addEventListener('click', () => { if (st.step > 0) move(st.step - 1); });
        view.querySelector('#hw-next').addEventListener('click', () => { if (st.answers[st.step] !== null) move(st.step + 1); });
        view.querySelector('#hw-skip').addEventListener('click', () => { st.answers[st.step] = null; st.skipped[st.step] = true; move(st.step + 1); });
      }
      view.querySelector('h1').focus({ preventScroll: true });
    }
    draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<header class="hw-sky"><h1>${PA.L('逛逛四学院', 'The four houses')}</h1><p>${PA.L('点开卡片，看一看长幡背后的故事。', 'Open a card to read more.')}</p></header><div class="hw-atlas">${H.map((h, i) => `<button class="hw-paper hw-house" data-house="${i}" style="--house:${h.color}">${portrait(i)}</button>`).join('')}</div><div class="btn-row"><a class="btn" href="#/v/hogwarts">${PA.L('去分院', 'Go to sorting')}</a></div>${source()}`);
    let close = null;
    view.querySelectorAll('[data-house]').forEach(b => b.addEventListener('click', () => {
      if (close) close();
      close = ctx.modal(`${portrait(Number(b.dataset.house))}<button class="btn" data-close>${PA.L('合上图鉴', 'Close')}</button>`);
    }));
    ctx.onLeave(() => { if (close) close(); }); ctx.reveal(view);
  }
  function reveal(view, ctx, ev) {
    if (ctx.fx === 'none') return;
    const host = view.querySelector('#hw-reveal'), report = view.querySelector('#hw-report'), rich = ctx.fx === 'rich';
    host.innerHTML = `<div class="hw-ceremony ${rich ? 'rich' : 'lite'}"><div class="hw-glasses" aria-hidden="true">${H.map((h, i) => `<div style="--house:${h.color};--fill:${ev.scores[i]}%"><div class="hw-glass"><div class="hw-gems">${Array.from({ length: rich ? 9 : 3 }, (_, j) => `<i style="--x:${35 + j % 4 * 10}%;--wait:${j * .12}s"></i>`).join('')}</div><div class="hw-sand"></div></div><small>${esc(name(i))}</small><p>${ev.scores[i]}%</p></div>`).join('')}</div><div class="hw-hat" aria-hidden="true">✦</div><p class="hw-speech" role="status" aria-live="off"></p><div class="hw-banner" style="--house:${H[ev.id].color}" aria-hidden="true">${crest(ev.id)}<b>${esc(name(ev.id))}</b></div><button class="btn ghost" id="hw-skip-fx">${PA.L('跳过动效，查看结果', 'Skip to result')}</button></div>`;
    report.hidden = true;
    window.scrollTo(0, 0);
    const timers = [], later = (ms, fn) => timers.push(setTimeout(fn, ms));
    let done = false;
    const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const changed = e => { if (e.matches) open(); };
    function clean() { timers.forEach(clearTimeout); if (reduce && reduce.removeEventListener) reduce.removeEventListener('change', changed); }
    function open() {
      if (done) return; done = true; clean(); host.innerHTML = ''; report.hidden = false;
      ctx.reveal(report); report.querySelector('h1').focus({ preventScroll: true });
    }
    const speech = PA.L('嗯……难办，非常难办……', 'Hmm… difficult. Very difficult…') + (ev.tied ? PA.L('两个学院都在等你……', 'Two houses await you…') : '') +
      PA.L(ev.sure ? `你属于${H[ev.id].name}！` : `也许……你属于${H[ev.id].name}。`, ev.sure ? `You belong in ${H[ev.id].en}!` : `Perhaps… ${H[ev.id].en}.`);
    [...speech].forEach((_, i) => later(1250 + i * (1700 / speech.length), () => { host.querySelector('.hw-speech').textContent = [...speech].slice(0, i + 1).join(''); }));
    later(3000, () => host.querySelector('.hw-banner').classList.add('unfurled'));
    later(4200, open);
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
    view.innerHTML = shell(`<div id="hw-reveal"></div><div id="hw-report"><header class="hw-sky" style="--house:${H[ev.id].color}">${crest(ev.id)}<p>${esc(owner.name || PA.L('无名氏', 'Anonymous'))} · ${esc(rec.date)}</p><h1 tabindex="-1">${esc(name(ev.id))}</h1><h2>${esc(wording(ev))}</h2><p>${esc(description(ev.id))}</p></header><section class="hw-paper"><h2>${PA.L('四院占比', 'House percentages')}</h2>${bars([ev])}<p class="hw-note">${PA.L('JK·罗琳曾说过，一个巫师可能具有多个学院的特质', 'J. K. Rowling has said a wizard may have traits from more than one house.')}</p></section><section class="hw-paper">${portrait(ev.id, true)}</section><div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(friend.id)}">${PA.L('与我对照', 'Compare with me')}</a>` : `<button class="btn" id="hw-share">${PA.L('分享结果图', 'Share image')}</button><a class="btn ghost" href="#/me">${PA.L('我的档案', 'My archive')}</a><a class="btn ghost" href="#/v/hogwarts">${PA.L('重新分院', 'Sort again')}</a>`}<a href="#/v/hogwarts/atlas">${PA.L('逛逛四学院', 'Explore the houses')}</a></div>${source()}</div>`);
    const share = view.querySelector('#hw-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (animate && ctx.fx !== 'none') reveal(view, ctx, ev); else ctx.reveal(view);
  }
  PA.register({
    id: 'hogwarts', no: '09', title: '霍格沃茨', sub: PA.L('分院测试', 'Sorting Quiz'), color: '#4A3B6B',
    desc: PA.L('点亮礼堂的烛火，听分院帽说出你的学院。', 'Light the candles and let the Sorting Hat find your house.'),
    meta: PA.L('28 题 · 4 学院', '28 questions · 4 houses'), ready: true,
    route(view, parts, ctx) {
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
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
