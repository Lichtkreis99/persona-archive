/* 第十一册 · 红楼一梦。资料保持原文，所有结果只由答卷推导。 */
(function () {
  'use strict';
  const D = PA.data('RBTI_DATA'), Q = D.questions, C = D.characters, DIM = D.dimensions, M = D.misc;
  const codes = ['A', 'A2', 'B', 'C2', 'C'], KEY = 'pa.rbti.progress';
  const L = (a, b) => PA.L(a, b), esc = x => PA.ctx.esc(x), text = s => esc(L(s, s));
  const levelsOf = c => c.code.map(x => codes.indexOf(x));
  const distance = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);
  const characterLevels = C.map(levelsOf);
  let fresh = false;
  function mapScoreToLevel(s) { return s >= 26 ? 0 : s >= 21 ? 1 : s >= 16 ? 2 : s >= 11 ? 3 : 4; }
  function findMatch(levels) {
    if (levels.every(x => x === 2)) return C.find(c => c.id === 'caoxueqin');
    let best = 0, min = Infinity;
    C.forEach((c, i) => { const d = distance(levels, characterLevels[i]); if (d < min) { min = d; best = i; } });
    return C[best];
  }
  function evaluate(answers) {
    const scores = [0, 0, 0, 0];
    for (let i = 0; i < 24; i++) scores[Math.floor(i / 6)] += 5 - Number(answers[i]);
    const levels = scores.map(mapScoreToLevel);
    return { scores, levels, id: findMatch(levels).id };
  }
  const validAnswers = s => typeof s === 'string' && s.length === 24 && /^[0-4]{24}$/.test(s);
  function validDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s; }
  const pack = r => [1, r.answers, r.date];
  function unpack(a) { return Array.isArray(a) && a.length === 3 && a[0] === 1 && validAnswers(a[1]) && validDate(a[2]) ? { answers: a[1], date: a[2] } : null; }
  function newProgress(seed) { return { version: 1, seed, order: Q.map((_, i) => i), answers: Q.map(() => null), step: 0 }; }
  function validProgress(s) {
    if (!s || s.version !== 1 || typeof s.seed !== 'string' || !s.seed.length || s.seed.length > 200 || !Array.isArray(s.order) || s.order.length !== 24 || !Array.from(s.order).every((x, i) => x === i) || !Array.isArray(s.answers) || s.answers.length !== 24 || !Array.from(s.answers).every(x => x === null || Number.isInteger(x) && x >= 0 && x <= 4) || !Number.isInteger(s.step) || s.step < 0 || s.step > 24) return false;
    return s.answers.slice(0, s.step).every(x => x !== null) && s.answers.slice(s.step + 1).every(x => x === null);
  }
  const record = (s, date) => unpack([1, s.answers.map(x => x === null ? '-' : x).join(''), date]);
  D.engine = { evaluate, mapScoreToLevel, findMatch, validAnswers, newProgress, validProgress, record };
  const character = ev => C.find(c => c.id === ev.id);
  const path = c => 'assets/img/rbti/' + c.id + '.webp';
  const quote = c => c.description.split('\n')[0].replace(/^[“”"「」『』]|[“”"「」『』]$/g, '');
  const verdict = ev => ev.levels.every(x => x === 2) ? M.result_verdict_balanced : ev.levels.map((x, i) => DIM[i].labels[x]).join(' · ');
  const code = ev => ev.levels.map(x => codes[x]).join(' · ');
  // 对照页可独立加载，印章保留基础内联样式。四字方印自右向左读。
  function seal(name) {
    const letters = [...name];
    const square = letters.length === 4 && L(true, false);
    const content = square ? letters.map(ch => `<span>${esc(ch)}</span>`).join('') : text(name);
    return `<span class="rb-seal${square ? ' rb-square' : ''}" style="display:inline-grid;place-items:center;min-width:3.4em;min-height:3.4em;border:3px double currentColor;color:var(--vol,#b23a2b);font-family:var(--rb-kai,var(--serif));font-weight:700;line-height:1.2;padding:.25em;text-align:center">${content}</span>`;
  }
  const numerals = ['一', '二', '三', '四', '五', '六'];
  const chapterNo = i => L('第' + numerals[i] + '回', 'Chapter ' + (i + 1));
  const spine = label => `<div class="rb-spine" aria-hidden="true">${L('红楼梦', 'Red Chamber')} · ${text(label)}</div>`;
  // 占位章在图片底下；加载失败移除图片，图鉴及无主题的对照页也不会出现破图。
  function image(c) { return `<span class="rb-image" style="position:relative;display:grid;place-items:center;aspect-ratio:3/4;width:100%;overflow:hidden">${seal(c.name)}<img src="${esc(PA.ctx.asset(path(c)))}" alt="${text(c.name)}" loading="lazy" onload="this.previousElementSibling&&this.previousElementSibling.remove()" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"></span>`; }
  const shell = html => `<section class="rb"><div class="wrap">${html}</div></section>`;
  const atlasLink = () => `<a href="#/v/rbti/atlas">${L('逛逛金陵群芳', 'Explore the characters')}</a>`;
  const source = () => `<footer class="rb-note">${L('题目、算法与人物文案来自', 'Questions, algorithm and character texts from')} <a href="https://www.rbti.com.cn" target="_blank" rel="noopener noreferrer">${L('红楼一梦（rbti.com.cn）', 'Red Chamber Dream (rbti.com.cn)')}</a>${L('，作者 wandering reader（小红书 @wandering reader）。原站标注 50 位，实际人物列表为 47 位。', ', by wandering reader (Xiaohongshu @wandering reader). The original advertises 50 characters; its list contains 47.')}</footer>`;
  const body = c => `<div class="rb-prose">${text(c.description)}</div>`;
  function scales(events, names, details) {
    const colors = ['var(--vol,#b23a2b)', 'var(--rb-blue,#3d5a6c)'];
    return (names ? `<p style="display:flex;gap:20px;flex-wrap:wrap">${names.map((n, j) => `<span><i style="display:inline-block;width:10px;height:10px;background:${colors[j]};border-radius:${j ? '0' : '50%'}"></i> ${esc(n)}</span>`).join('')}</p>` : '') + DIM.map((d, i) => `<section style="margin:24px 0"><h3>${text(d.name.split('/').join(' ←→ '))}</h3><div style="position:relative;display:flex;justify-content:space-between;margin:18px 12px 8px;border-top:1px solid var(--rule,#a8874a);padding-top:25px;font:12px var(--mono)">${codes.map(c => `<span style="width:0;display:flex;justify-content:center">${L(c, c)}</span>`).join('')}${events.map((ev, j) => `<i aria-label="${esc((names ? names[j] + '：' : '') + L(d.labels[ev.levels[i]], d.labels[ev.levels[i]]))}" style="position:absolute;left:${ev.levels[i] * 25}%;top:${-6 + j * 13}px;transform:translateX(-50%);width:11px;height:11px;border:1px solid var(--paper,#fff);border-radius:${j ? '0' : '50%'};background:${colors[j]}"></i>`).join('')}</div>${details ? `<b>${text(d.labels[events[0].levels[i]])}</b><p>${text(d.descriptions[events[0].levels[i]])}</p>${events[0].scores ? `<small>${events[0].scores[i]} / 30 · ${L('原站不显示分数，按原站计分算出', 'Scores calculated using the original rules; not shown on the original site')}</small>` : ''}` : ''}</section>`).join('');
  }
  // 同码组沿用原站列表顺序，只在展示时补充其余人物。
  function codeGroup(c) {
    const key = c.code.join();
    return C.filter(x => x.code.join() === key);
  }
  function duplicateNote(c) {
    const others = codeGroup(c).filter(x => x.id !== c.id);
    if (!others.length) return '';
    const names = others.map(x => `<button type="button" data-character="${esc(x.id)}" aria-haspopup="dialog">${text(x.name)}</button>`).join(L('、', ', '));
    return `<p class="rb-same-code">${L('与你四维代码完全相同的还有：', 'Others with your four-dimensional code: ')}${names}${L('。原站按列表顺序只给出一位，她们的小传同样适合你。', '. The original shows only the first match. These profiles fit you too.')}</p>`;
  }
  function atlasNote(c, detail = false) {
    const [first, ...others] = codeGroup(c);
    if (!others.length) return '';
    if (first.id === c.id) {
      if (!detail) return '';
      const names = others.map(x => text(x.name)).join(L('、', ', '));
      return `<p class="rb-note">${L('与' + names + '同码，原站按列表顺序取第一位。', 'Same code as ' + names + '. The original shows the first match.')}</p>`;
    }
    const name = text(first.name);
    return `<em>${L('与' + name + '同码，测出' + name + '时会一并列出', 'Shares a code with ' + name + ' and appears alongside them in results.')}</em>`;
  }
  function bindProfiles(view, ctx) {
    let close = null;
    view.querySelectorAll('[data-character]').forEach(b => b.addEventListener('click', () => {
      if (close) close();
      const c = C.find(x => x.id === b.dataset.character);
      close = ctx.modal(`<div class="rb-modal"><h2>${text(c.name)}</h2>${image(c)}${atlasNote(c, true)}${body(c)}${scales([{ levels: levelsOf(c) }], null, true)}<button class="btn" data-close>${L('合上图鉴', 'Close')}</button></div>`);
    }));
    ctx.onLeave(() => { if (close) close(); });
  }
  function intro(view, ctx) {
    const st = ctx.kv.get(KEY);
    const about = Object.entries(M).filter(([k]) => k.startsWith('deep_') && !['deep_page_title', 'deep_back_button'].includes(k)).map(([k, v]) => /title$/.test(k) ? `<h3>${text(v)}</h3>` : `<p>${text(v)}</p>`).join('');
    view.innerHTML = shell(`<header class="rb-cover rb-paper">
      <div class="rb-title">
        <h1>${L('红楼一梦', 'A Red Chamber Dream')}</h1>
        <svg class="rb-bookplate" viewBox="0 0 38 38" role="img" aria-label="${L('石头记', 'The Story of the Stone')}">
          <path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"
            d="M1.6 1.8L12 1.4 21 1.8 36.3 1.5 36 13 36.6 23 36.2 36.1 24 36.5 16 36.1 1.5 36.4 1.8 25 1.4 18Z"/>
          <text x="26.5" y="16.5">石<tspan x="26.5" y="32" opacity=".86">头</tspan></text>
          <text x="11.5" y="18" transform="scale(1 1.45)" opacity=".94">记</text>
        </svg>
        <small>${L('人格档案馆藏 · 第十一册', 'Personality Archives · Vol. XI')}</small>
      </div>
      <div class="rb-entry"><h2>${L('五分钟测试你的红楼人格', 'Find your Red Chamber personality in five minutes')}</h2>${[1, 2, 3].map(i => `<p>${text(M['index_intro_line' + i])}</p>`).join('')}<p class="rb-meta">${L('24 道题｜47 位人物', '24 questions | 47 characters')}</p>${ctx.db.me.name ? '' : `<label for="sname">${L('卷主人签名', 'Your signature')}<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('请在此落款', 'Sign here')}"></label>`}<div class="btn-row"><button class="btn" id="rb-start">${L('开卷', 'Open the book')}</button>${validProgress(st) ? `<a id="rb-resume" href="#/v/rbti/quiz">${L('继续上次进度', 'Resume')}</a>` : ''}</div>${atlasLink()}</div></header><details class="rb-paper"><summary>${L('关于这份测试', 'About this test')}</summary>${about}</details>${source()}`);
    const takeName = () => { const n = view.querySelector('#sname'); if (!ctx.db.me.name && n && n.value.trim()) { ctx.db.me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#rb-start').addEventListener('click', () => { takeName(); ctx.kv.set(KEY, newProgress(String(ctx.db.me.id) + ':' + Date.now())); fresh = false; location.hash = '#/v/rbti/quiz'; });
    const resume = view.querySelector('#rb-resume'); if (resume) resume.addEventListener('click', takeName);
    const input = view.querySelector('#sname'); if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') view.querySelector('#rb-start').click(); });
  }
  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapter = i => chapterNo(i) + ' · ' + DIM[i].quizName.replace('/', L('／', '/'));
  function progress(st) {
    return `<div class="rb-progress" aria-label="${L('答题进度', 'Progress')}">${DIM.map((d, j) => {
      const circles = Array.from({ length: 6 }, (_, k) => {
        const i = j * 6 + k, done = st.answers[i] !== null;
        return `<i class="${done ? 'done' : ''}" ${st.step === i ? 'aria-current="step"' : ''} aria-label="${L('第' + (i + 1) + '题', 'Question ' + (i + 1))}"></i>`;
      }).join('');
      return `<div class="rb-act${Math.floor(st.step / 6) === j ? ' current' : ''}"><small>${text(d.quizName.replace('/', L('／', '/')))}</small><div>${circles}</div></div>`;
    }).join('')}</div>`;
  }
  function option(o, i, selected) {
    return `<button class="rb-option${selected ? ' sel' : ''}" data-answer="${i}" aria-pressed="${selected}">
      <span class="rb-number">${L(numerals[i], String(i + 1))}
        <svg viewBox="0 0 36 36" aria-hidden="true"><path d="M25 4C14 0 3 8 3 19S14 35 24 31S36 14 29 7Q25 3 17 5"/></svg>
      </span>
      <span class="rb-answer">${text(o)}</span><i class="rb-pick" aria-hidden="true">${L('已定', '✓')}</i>
    </button>`;
  }
  function quiz(view, ctx) {
    const st = ctx.kv.get(KEY); if (!validProgress(st)) { location.hash = '#/v/rbti'; return; }
    let timer = null, stopped = false, interlude = false;
    const cancel = () => { clearTimeout(timer); timer = null; };
    const persist = () => ctx.kv.set(KEY, st);
    function move(step) { cancel(); if (stopped || interlude || step < 0 || step > 24 || step > st.step && st.answers[st.step] === null) return; st.step = step; persist(); draw(); window.scrollTo(0, 0); }
    function choose(n) {
      if (stopped || interlude || st.step >= 24) return;
      cancel(); st.answers[st.step] = n; persist();
      view.querySelectorAll('[data-answer]').forEach((b, i) => { b.classList.toggle('sel', i === n); b.classList.toggle('rb-mark', i === n); b.setAttribute('aria-pressed', String(i === n)); });
      view.querySelector('#rb-next').disabled = false;
      view.querySelector('#rb-progress').innerHTML = progress(st);
      // 留出 400ms 显示朱圈，手动翻页仍可随时打断。
      const delay = ctx.fx === 'none' || reduced() ? ctx.ADVANCE_MS : Math.max(450, ctx.ADVANCE_MS);
      timer = setTimeout(() => move(st.step + 1), delay);
    }
    function onKey(e) {
      if (stopped || interlude || e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (/^[1-5]$/.test(e.key)) { e.preventDefault(); choose(Number(e.key) - 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(st.step - 1); }
      if (e.key === 'ArrowRight' && st.step < 24 && st.answers[st.step] !== null) { e.preventDefault(); move(st.step + 1); }
    }
    function submit() { const rec = record(st, ctx.today()); if (stopped || !rec) return; cancel(); ctx.saveResult('rbti', rec); ctx.kv.del(KEY); fresh = true; stopped = true; location.hash = '#/v/rbti/result'; }
    function drawQuestion() {
      interlude = false;
      const finish = st.step === 24, q = Q[st.step];
      const act = finish ? L('终回', 'Final') : chapterNo(Math.floor(st.step / 6));
      const leaf = finish ? L('合卷', 'End') : L('第' + numerals[st.step % 6] + '笺', 'Leaf ' + (st.step % 6 + 1));
      view.innerHTML = shell(`<div id="rb-progress">${progress(st)}</div>
        <div class="rb-paper rb-bound rb-question" data-fx="${ctx.fx}">
          ${spine(act)}
          <header class="rb-heading">
            <div><span class="rb-meta">${finish ? 24 : st.step + 1} / 24</span>
              <h1 tabindex="-1">${finish ? L('二十四笺，已成一卷。', 'Twenty-four choices, one story.') : text(q.q)}</h1>
            </div>
            <span class="rb-leaf">${act} · ${leaf}</span>
          </header>
          ${finish ? `<button class="btn" id="rb-submit">${L('合卷', 'Reveal my character')}</button>` :
            `<div class="rb-options">${q.options.map((o, i) => option(o, i, st.answers[st.step] === i)).join('')}</div>
             <p class="rb-note">${L('1–5 选择 · ← → 翻页', '1–5 to choose · ← → to turn pages')}</p>`}
          <div class="btn-row">
            <button class="btn ghost" id="rb-prev" ${st.step === 0 ? 'disabled' : ''}>${L('上一题', 'Previous')}</button>
            ${finish ? '' : `<button class="btn ghost" id="rb-next" ${st.answers[st.step] === null ? 'disabled' : ''}>${L('下一题', 'Next')}</button>`}
            <a href="#/v/rbti">${L('暂存离开', 'Save and leave')}</a>
          </div>
        </div>`);
      view.querySelector('#rb-prev').addEventListener('click', () => move(st.step - 1));
      if (finish) view.querySelector('#rb-submit').addEventListener('click', submit);
      else { view.querySelectorAll('[data-answer]').forEach((b, i) => b.addEventListener('click', () => choose(i))); view.querySelector('#rb-next').addEventListener('click', () => { if (st.answers[st.step] !== null) move(st.step + 1); }); }
      view.querySelector('h1').focus({ preventScroll: true });
    }
    function draw() {
      if (st.step < 24 && st.step % 6 === 0 && st.answers[st.step] === null && ctx.fx === 'rich' && !reduced()) {
        interlude = true;
        view.innerHTML = shell(`<div class="rb-paper rb-bound rb-chapter">${spine(chapterNo(st.step / 6))}<h1>${chapter(st.step / 6)}</h1><button class="btn ghost" id="rb-skip-chapter">${L('跳过回目', 'Skip chapter title')}</button></div>`);
        const open = () => { cancel(); if (!stopped) drawQuestion(); };
        view.querySelector('#rb-skip-chapter').addEventListener('click', open); timer = setTimeout(open, ctx.ADVANCE_MS);
      } else drawQuestion();
    }
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { stopped = true; cancel(); document.removeEventListener('keydown', onKey); view.innerHTML = ''; }); draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<section class="rb-paper rb-bound rb-register">${spine(L('群芳谱', 'Register'))}<header class="rb-atlas-heading"><p>${L('金陵群芳 · 绣像本', 'The illustrated register')}</p><h1>${L('千红一窟，万艳同杯', 'Many lives, one dream')}</h1><a href="#/v/rbti">${L('返回扉页', 'Back to the cover')}</a></header><div class="rb-atlas">${C.map(c => `<button class="rb-card" data-character="${c.id}">${image(c)}<strong>${text(c.name)}</strong><small class="mono">${text(c.code.join(' · '))}</small><span>${text(quote(c))}</span>${atlasNote(c)}</button>`).join('')}</div></section>${source()}`);
    bindProfiles(view, ctx);
  }
  function reveal(view, ctx, ev) {
    if (ctx.fx === 'none' || reduced()) return;
    const c = character(ev), host = view.querySelector('#rb-reveal'), report = view.querySelector('#rb-report');
    report.hidden = true;
    host.innerHTML = `<div class="rb-ceremony ${ctx.fx}" role="status" aria-label="${L('正在揭晓人物', 'Revealing your character')}"><p>${L('太虚幻境 · 翻检命册', 'The register of dreams')}</p><div class="rb-lots"><div class="rb-holder">${L('签', 'Lots')}</div>${ev.levels.map((x, i) => `<span class="rb-lot" style="--i:${i}">${text(DIM[i].labels[x])}</span>`).join('')}</div><div class="rb-cabinet"><div class="rb-reveal-page">${image(c)}<p class="rb-verse"></p><h2>${text(c.name)}</h2><div class="rb-final-seal">${seal(c.name)}</div></div><i class="rb-door left"></i><i class="rb-door right"></i></div><button class="btn ghost" id="rb-skip-fx">${L('跳过动效，查看结果', 'Skip to result')}</button></div>`;
    const timers = new Set(); let done = false;
    const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); if (!done) fn(); }, ms); timers.add(id); };
    const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const changed = e => { if (e.matches) open(); };
    function clean() { timers.forEach(clearTimeout); timers.clear(); if (media && media.removeEventListener) media.removeEventListener('change', changed); }
    function open() { if (done) return; done = true; clean(); host.innerHTML = ''; report.hidden = false; report.querySelector('h1').focus({ preventScroll: true }); }
    later(1500, () => host.querySelector('.rb-ceremony').classList.add('open'));
    const line = [...L(quote(c), quote(c))];
    line.forEach((_, i) => later(2500 + i * 1500 / Math.max(1, line.length), () => { host.querySelector('.rb-verse').textContent = line.slice(0, i + 1).join(''); }));
    later(4100, () => host.querySelector('.rb-ceremony').classList.add('named'));
    later(5000, open); view.querySelector('#rb-skip-fx').addEventListener('click', open);
    if (media && media.addEventListener) media.addEventListener('change', changed);
    ctx.onLeave(() => { done = true; clean(); host.innerHTML = ''; });
  }
  function result(view, ctx, fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.rbti;
    if (!rec || !unpack(pack(rec))) { location.hash = '#/v/rbti'; return; }
    const ev = evaluate(rec.answers), c = character(ev), animate = !friend && fresh; fresh = false;
    const near = C.map((x, i) => ({ c: x, i, d: distance(ev.levels, characterLevels[i]) })).filter(x => x.c.id !== c.id).sort((a, b) => a.d - b.d || a.i - b.i).slice(0, 3);
    view.innerHTML = shell(`<div id="rb-reveal"></div><article id="rb-report"><header class="rb-paper rb-bound">${spine(L('命册', 'Fate'))}<div class="rb-portrait">${image(c)}
      <div class="rb-inscription"><div class="rb-name"><h1 tabindex="-1">${text(c.name)}</h1>${seal(c.name)}</div>
        <p aria-label="${L('判词', 'Verse')}">${text(quote(c))}</p></div></div>${duplicateNote(c)}<p>${esc(owner.name || L('无名氏', 'Anonymous'))} · ${esc(rec.date)}</p><h2>${text(verdict(ev))}</h2><small class="mono">${text(code(ev))}</small></header><section class="rb-paper"><h2>${L('壹 · 人物小传', 'I · Your character')}</h2>${body(c)}</section><section class="rb-paper"><h2>${L('贰 · 四维', 'II · Four dimensions')}</h2>${scales([ev], null, true)}</section><section class="rb-paper"><h2>${L('叁 · 与你最近的几位', 'III · Nearby characters')}</h2><div class="rb-near">${near.map(x => `<a class="rb-card" href="#/v/rbti/atlas">${image(x.c)}<strong>${text(x.c.name)}</strong><small>${L('距离', 'Distance')} ${x.d}</small></a>`).join('')}</div></section><p class="rb-note">${L('趣味测试，仅供娱乐，不代表专业心理评估。', 'For entertainment only; not a professional psychological assessment.')}</p><div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(friend.id)}">${L('与我对照', 'Compare with me')}</a>` : `<button class="btn" id="rb-share">${L('分享结果图', 'Share result image')}</button><a class="btn ghost" href="#/me">${L('我的档案', 'My archive')}</a><a href="#/v/rbti">${L('重新开卷', 'Start again')}</a>`}${atlasLink()}</div>${source()}</article>`);
    bindProfiles(view, ctx);
    const share = view.querySelector('#rb-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (animate) reveal(view, ctx, ev);
  }
  PA.register({
    id: 'rbti', no: '11', title: L('RBTI', 'RBTI'), sub: L('红楼人格', 'Red Chamber Personality'), color: '#b0362a', desc: L('翻开太虚册页，在金陵群芳中读见自己。', 'Open the register of dreams and find yourself.'), meta: L('24 题 · 47 人', '24 questions · 47 characters'), ready: true,
    route(view, parts, ctx) {
      const cleanups = [], local = Object.assign(Object.create(ctx), { onLeave: fn => cleanups.push(fn) });
      ctx.onLeave(() => { if (typeof view.getAnimations === 'function') view.getAnimations({ subtree: true }).forEach(a => a.cancel()); cleanups.forEach(fn => fn()); });
      if (parts[0] === 'quiz') return quiz(view, local);
      if (parts[0] === 'result') return result(view, local, parts[1]);
      if (parts[0] === 'atlas') return atlas(view, local);
      return intro(view, local);
    },
    stamp(rec) { const ev = evaluate(rec.answers); return { name: L(character(ev).name, character(ev).name), code: ev.levels.map(x => codes[x]).join('·') }; },
    share(rec) { const ev = evaluate(rec.answers), c = character(ev); return { name: L(c.name, c.name), code: code(ev), tag: L(verdict(ev), verdict(ev)), line: L(quote(c), quote(c)), img: path(c) }; },
    pack, unpack,
    compare(a, b, names) {
      const events = [evaluate(a.answers), evaluate(b.answers)], chars = events.map(character), diffs = events[0].levels.map((x, i) => Math.abs(x - events[1].levels[i]));
      const dims = value => DIM.filter((_, i) => diffs[i] === value).map(d => d.name).join('、');
      return `<div class="rbti-compare"><h3 style="text-align:center">${chars[0].id === chars[1].id ? L('同是' + chars[0].name, 'Both ' + chars[0].name) : text(chars[0].name + ' · ' + chars[1].name)}</h3><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;text-align:center">${chars.map((c, i) => `<div style="min-width:0;overflow-wrap:anywhere"><div style="max-width:130px;margin:auto">${image(c)}</div><b>${text(c.name)}</b><p>${esc(i ? names.them : names.me)}</p></div>`).join('')}</div>${scales(events, [names.me, names.them], false)}<p>${text(L('四维里你们最接近的是' + dims(Math.min(...diffs)) + '，相差最远的是' + dims(Math.max(...diffs)) + '。', 'Closest dimensions: ' + dims(Math.min(...diffs)) + '; furthest: ' + dims(Math.max(...diffs)) + '.'))}</p></div>`;
    }
  });
})();
