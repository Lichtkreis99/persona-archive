/* 第十册 · 展厅。计分与同分顺序忠实于原站，拼贴仅用于呈现选择。 */
(function () {
  'use strict';
  const D = PA.data('ISME_DATA'), Q = D.questions, M = D.movements, keys = Object.keys(M);
  const KEY = 'pa.isme.progress';
  let fresh = false;
  const L = (zh, en) => PA.L(zh, en), esc = x => PA.ctx.esc(x);
  // 原站题目和结果文案暂不翻译，仍经过统一语言接口。
  const text = s => esc(L(s, s));
  const title = k => text(M[k].name);
  const path = k => 'assets/img/isme/' + k + '.webp';
  const image = k => `<img src="${esc(PA.ctx.asset(path(k)))}" alt="${text(M[k].art)}" width="640" height="640" style="display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain">`;
  const shell = html => `<section class="isme"><div class="wrap">${html}</div></section>`;
  const atlasLink = () => `<a href="#/v/isme/atlas">${L('逛逛八个流派', 'Explore eight movements')}</a>`;
  const source = () => `<p class="is-note">${L('题目、结果文案与配图来自 ISME（', 'Questions, results and artwork from ISME (')}<a href="https://isme-art-personality.netlify.app" target="_blank" rel="noopener noreferrer">isme-art-personality.netlify.app</a>${L('，小红书@戏姬しきコ）。', ', Xiaohongshu @戏姬しきコ).')}</p>`;
  const labels = () => [[L('秩序', 'Order'), L('直觉', 'Intuition')], [L('克制', 'Restraint'), L('强烈', 'Intensity')], [L('现实', 'Reality'), L('梦境', 'Dream')]];
  const pairs = Q.map(q => q.answers.map(a => a[1].map(k => keys.indexOf(k))));
  function validAnswers(s) { return typeof s === 'string' && s.length === 12 && /^[0-3]{12}$/.test(s); }
  function evaluate(answers) {
    const scores = [0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 12; i++) { const p = pairs[i][answers.charCodeAt(i) - 48]; scores[p[0]] += 2; scores[p[1]]++; }
    let id = 0;
    // 严格大于才替换，等价于原站稳定排序后取第一项。
    for (let i = 1; i < 8; i++) if (scores[i] > scores[id]) id = i;
    return { id, key: keys[id], scores };
  }
  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  }
  function pack(rec) { return [1, rec.answers, rec.date]; }
  function unpack(a) {
    if (!Array.isArray(a) || a.length !== 3 || a[0] !== 1 || !validAnswers(a[1]) || !validDate(a[2])) return null;
    return { answers: a[1], date: a[2] };
  }
  function newProgress(seed) { return { version: 1, seed, order: Q.map((_, i) => i), answers: Q.map(() => null), step: 0 }; }
  function validProgress(st) {
    return !!st && st.version === 1 && typeof st.seed === 'string' && st.seed.length > 0 && st.seed.length <= 200 &&
      Array.isArray(st.order) && st.order.length === 12 && Array.from(st.order).every((v, i) => v === i) &&
      Array.isArray(st.answers) && st.answers.length === 12 && Array.from(st.answers).every(a => a === null || (Number.isInteger(a) && a >= 0 && a <= 3)) &&
      Number.isInteger(st.step) && st.step >= 0 && st.step <= 12 && st.answers.slice(0, st.step).every(a => a !== null);
  }
  const encode = st => st.answers.map(a => a === null ? '-' : String(a)).join('');
  function record(st, date) { return unpack([1, encode(st), date]); }
  // 图形由内联矢量绘制；渐变编号按笔序隔离，不依赖外部图片。
  function mark(k, i) {
    const c = M[k].color, id = 'is-gradient-' + i;
    switch (k) {
      case 'constructivism': return `<path fill="${c}" d="M-48 -24 L49 0 L-48 24Z"/><path stroke="#292925" stroke-width="6" d="M-24 30L26-30"/>`;
      case 'surrealism': return `<defs><radialGradient id="${id}" cx="30%" cy="25%"><stop stop-color="#f5eddc"/><stop offset="1" stop-color="${c}"/></radialGradient></defs><path fill="#4c514d" opacity=".25" d="M-7 12L65 32L18 29Z"/><circle r="24" fill="url(#${id})"/>`;
      case 'expressionism': return `<path d="M-45 19L-29-24L-10 14L6-29L23 22L42-14" fill="none" stroke="${c}" stroke-width="13"/><path d="M-42 28L35-25" stroke="#d7a232" stroke-width="4"/>`;
      case 'romanticism': return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="#dce4e1" stop-opacity=".25"/></linearGradient></defs><path fill="url(#${id})" d="M-55 27L-30-10L-12 2L8-32L30 1L53 27Z"/>`;
      case 'bauhaus': return '<circle cx="-24" cy="-7" r="20" fill="#d5ad36"/><path fill="#b43f35" d="M5-26L36 24H-17Z"/><path fill="#356288" d="M19-8H45V20H19Z"/>';
      case 'dada': return `<path fill="#d7c9b0" d="M-40-26L-21-22L-8-28L10-21L38-25L32-8L40 9L32 27L10 22L-7 29L-22 23L-41 27L-35 6Z"/><text x="-18" y="17" fill="${c}" font-family="serif" font-size="52" transform="rotate(-17)">7</text>`;
      case 'symbolism': return `<path fill="${c}" d="M15-28A30 30 0 1 0 15 28A26 26 0 0 1 15-28Z"/><circle cx="28" cy="-16" r="5" fill="${c}"/><circle r="37" fill="none" stroke="${c}" stroke-width="1"/>`;
      default: return `<path fill="${c}" d="M-36-14H36V14H-36Z"/><path stroke="#363834" d="M-48 25H48"/>`;
    }
  }
  function collage(answers, active = -1) {
    const strokes = [...answers].map((a, i) => a === '-' ? null : Q[i].answers[Number(a)][1][0]);
    return canvas(strokes, active);
  }
  function canvas(strokes, active = -1) {
    return `<svg class="is-canvas" viewBox="0 0 800 240" role="img" aria-label="${esc(L('由选择组成的拼贴画', 'A collage of choices'))}" xmlns="http://www.w3.org/2000/svg">${strokes.map((k, i) => {
      if (!k) return '';
      const rnd = PA.ctx.seeded('isme:' + i), x = 95 + i % 4 * 203 + (rnd() - .5) * 80, y = 54 + Math.floor(i / 4) * 68 + (rnd() - .5) * 22, r = (rnd() - .5) * 30, s = .82 + rnd() * .3;
      return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})"><g${active === i ? ' class="is-new-stroke"' : ''}>${mark(k, i)}</g></g>`;
    }).join('')}</svg>`;
  }
  D.engine = { evaluate, validAnswers, newProgress, validProgress, record, collage };
  // 分享图引文：从开头按句取，凑到 50 字左右为止（至少一句）
  function lead(body) { let out = ''; for (const t of body.split(/(?<=。)/)) { if (out && (out + t).length > 52) break; out += t; } return out; }
  function traits(k) { return `<div class="is-traits">${M[k].traits.map(t => `<span>${text(t)}</span>`).join('')}</div>`; }
  // 对照页无本册主题，光谱、图例、缩略图与分数条关键布局全部内联。
  function spectra(events, names) {
    const colors = events.length === 1 ? [M[events[0].key].color] : ['#397BA6', '#BE6940'];
    return `${names ? `<p style="display:flex;flex-wrap:wrap;gap:18px">${names.map((n, j) => `<span><i style="display:inline-block;width:10px;height:10px;background:${colors[j]};border-radius:${j ? '0' : '50%'}"></i> ${esc(n)}</span>`).join('')}</p>` : ''}${labels().map((l, i) => `<div style="display:grid;grid-template-columns:3.2em minmax(0,1fr) 3.2em;align-items:center;gap:10px;margin:14px 0;font-size:13px"><span>${l[0]}</span><div style="position:relative;height:${events.length > 1 ? 24 : 14}px;background:linear-gradient(var(--rule),var(--rule)) center/100% 1px no-repeat">${events.map((ev, j) => `<i title="${esc((names ? names[j] + ' · ' : '') + M[ev.key].axes[i])}" style="position:absolute;left:${M[ev.key].axes[i]}%;top:${events.length > 1 ? 1 + j * 12 : 2}px;transform:translateX(-50%);width:10px;height:10px;border-radius:${j ? '0' : '50%'};background:${colors[j]}"></i>`).join('')}</div><span style="text-align:right">${l[1]}</span></div>`).join('')}`;
  }
  function bars(events, names) {
    // 单人结果：流派名与分数同一行；条长以单个流派可能的最高分 20 为满
    if (events.length === 1) {
      const ev = events[0];
      return keys.map((k, i) => `<div style="padding:10px 0;border-bottom:1px solid var(--rule)"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:7px"><b>${title(k)}</b><span style="${ev.id === i ? 'font-weight:700' : 'color:var(--ink-2)'}">${ev.scores[i]}${ev.id === i ? ' · ' + L('命中流派', 'Your movement') : ''}</span></div><div style="height:8px;background:var(--rule-2)"><i style="display:block;height:100%;width:${ev.scores[i] / 20 * 100}%;background:${M[k].color};opacity:${ev.id === i ? 1 : .55}"></i></div></div>`).join('');
    }
    return keys.map((k, i) => `<div style="padding:12px 0;border-bottom:1px solid var(--rule)"><b>${title(k)}</b><div style="display:grid;grid-template-columns:repeat(${events.length},minmax(0,1fr));gap:16px">${events.map((ev, j) => `<div style="min-width:0;${ev.id === i ? 'font-weight:700;' : ''}"><p style="margin:6px 0;overflow-wrap:anywhere">${names ? esc(names[j]) + ' · ' : ''}${ev.scores[i]}${ev.id === i ? ' · ' + L('命中流派', 'Your movement') : ''}</p><div style="height:10px;background:var(--rule-2)"><i style="display:block;height:100%;width:${ev.scores[i] / 20 * 100}%;background:${M[k].color};opacity:${ev.id === i ? 1 : .55}"></i></div></div>`).join('')}</div></div>`).join('');
  }
  function portrait(k, heading = 'h2') {
    return `<div class="is-portrait" style="--movement:${M[k].color}"><figure class="is-frame">${image(k)}<figcaption>${text(M[k].art)}</figcaption></figure><div><p class="is-index">${String(keys.indexOf(k) + 1).padStart(2, '0')} / 08</p><${heading} tabindex="-1">${title(k)}</${heading}><p class="is-english">${text(M[k].en)}</p></div></div>`;
  }
  function intro(view, ctx) {
    const st = ctx.kv.get(KEY);
    view.innerHTML = shell(`<header class="is-intro"><p class="eyebrow">${L('第十册 · 展厅', 'VOLUME 10 · GALLERY')}</p><h1>${L('ISME', 'ISME')}</h1><h2>${L('艺术主义人格', 'Art Movement Personality')}</h2>${canvas(keys)}<p>${L('这不是一场艺术史考试。凭直觉完成 12 个选择，看看你处理生活、关系与创造的方式，与哪一种艺术倾向相遇。', 'No art history knowledge needed. Make 12 intuitive choices to discover your art movement.')}</p><div class="btn-row"><button class="btn" id="is-start">${L('开始', 'Start')}</button>${validProgress(st) ? `<a class="btn ghost" href="#/v/isme/quiz">${L('继续上次进度', 'Resume')}</a>` : ''}${atlasLink()}</div>${source()}</header>`);
    view.querySelector('#is-start').addEventListener('click', () => {
      ctx.kv.set(KEY, newProgress(String(ctx.db.me.id) + ':' + Date.now() + ':' + Math.random().toString(36).slice(2)));
      fresh = false; location.hash = '#/v/isme/quiz';
    });
  }
  function quiz(view, ctx) {
    const st = ctx.kv.get(KEY);
    if (!validProgress(st)) { location.hash = '#/v/isme'; return; }
    let timer = null, stopped = false;
    const cancel = () => { clearTimeout(timer); timer = null; };
    const persist = () => ctx.kv.set(KEY, st);
    ctx.onLeave(() => { stopped = true; cancel(); });
    function move(step) { cancel(); if (stopped) return; st.step = step; persist(); draw(); }
    function draw() {
      const done = st.step === 12, q = Q[st.step];
      view.innerHTML = shell(`<div id="is-canvas-host">${collage(encode(st))}</div><p class="is-note" role="status">${L(`已落笔 ${st.answers.filter(a => a !== null).length} / 12`, `${st.answers.filter(a => a !== null).length} / 12 strokes`)}</p><div class="is-label">${done ? `<h1 tabindex="-1">${L('十二笔已落定', 'Twelve strokes complete')}</h1><p>${L('让这幅画走进你的展厅。', 'Bring your collage into the gallery.')}</p>` : `<p class="is-index">${String(st.step + 1).padStart(2, '0')} / 12</p><p class="is-note">${text(q.code)} · ${text(q.chapter)}</p><h1 tabindex="-1">${text(q.text)}</h1><div class="is-options">${q.answers.map((a, i) => `<button class="is-option ${st.answers[st.step] === i ? 'sel' : ''}" data-answer="${i}" aria-pressed="${st.answers[st.step] === i}"><span>${L('ABCD'[i], 'ABCD'[i])}</span><span>${text(a[0])}</span></button>`).join('')}</div>`}<div class="btn-row">${done ? `<button class="btn" id="is-submit">${L('布展', 'Open exhibition')}</button>` : ''}<button class="btn ghost" id="is-prev" ${st.step === 0 ? 'disabled' : ''}>${L('上一题', 'Previous')}</button>${!done ? `<button class="btn ghost" id="is-next" ${st.answers[st.step] === null ? 'disabled' : ''}>${L('下一题', 'Next')}</button>` : ''}<a href="#/v/isme">${L('暂存离开', 'Save & leave')}</a></div></div>`);
      view.querySelector('#is-prev').addEventListener('click', () => { if (st.step > 0) move(st.step - 1); });
      if (done) view.querySelector('#is-submit').addEventListener('click', () => {
        cancel(); const rec = record(st, ctx.today()); if (stopped || !rec) return;
        ctx.saveResult('isme', rec); ctx.kv.del(KEY); fresh = true; stopped = true; location.hash = '#/v/isme/result';
      });
      else {
        view.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => {
          if (stopped) return;
          cancel(); st.answers[st.step] = Number(b.dataset.answer); persist();
          ctx.markPick(view, 'answer', v => Number(v) === st.answers[st.step]);
          view.querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.answer) === st.answers[st.step])));
          view.querySelector('#is-next').disabled = false;
          view.querySelector('#is-canvas-host').innerHTML = collage(encode(st), st.step);
          timer = setTimeout(() => move(st.step + 1), ctx.ADVANCE_MS);
        }));
        view.querySelector('#is-next').addEventListener('click', () => { if (st.answers[st.step] !== null) move(st.step + 1); });
      }
      view.querySelector('h1').focus({ preventScroll: true });
    }
    draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<h1>${L('逛逛八个流派', 'Eight art movements')}</h1><p>${L('轻触作品卡，读一读展签。', 'Open an artwork to read its label.')}</p><div class="is-atlas">${keys.map(k => `<button class="is-card" data-movement="${k}">${portrait(k)}${traits(k)}</button>`).join('')}</div><div class="btn-row"><a class="btn" href="#/v/isme">${L('回到入口', 'Back to entrance')}</a></div>${source()}`);
    let close = null;
    view.querySelectorAll('[data-movement]').forEach(b => b.addEventListener('click', () => {
      if (close) close(); const k = b.dataset.movement;
      close = ctx.modal(`<div class="isme">${portrait(k)}<p class="is-body">${text(M[k].body)}</p>${traits(k)}${spectra([{ key: k }])}<button class="btn" data-close>${L('合上展签', 'Close')}</button></div>`);
    }));
    ctx.onLeave(() => { if (close) close(); }); ctx.reveal(view);
  }
  function reveal(view, ctx, rec, ev) {
    const host = view.querySelector('#is-reveal'), report = view.querySelector('#is-report');
    const ranked = keys.map((k, i) => ({ k, i })).sort((a, b) => ev.scores[a.i] - ev.scores[b.i]);
    host.innerHTML = `<div class="is-ceremony ${ctx.fx}">${collage(rec.answers)}<div class="is-small-labels">${ranked.map(({ k, i }, n) => `<div class="is-small-label" style="--delay:${200 + n * 180}ms;--movement:${M[k].color};--score:${ev.scores[i] / 20 * 100}%"><small>${title(k)} · ${ev.scores[i]}</small><div><i></i></div></div>`).join('')}</div><div class="is-spot"><figure class="is-reveal-frame">${image(ev.key)}</figure><p class="is-art" aria-live="off"></p><h2 class="is-reveal-name">${title(ev.key)}</h2></div><button class="btn ghost" id="is-skip-fx">${L('跳过动效，查看结果', 'Skip to result')}</button></div>`;
    report.hidden = true; window.scrollTo(0, 0);
    const timers = [], later = (ms, fn) => timers.push(setTimeout(fn, ms));
    let done = false;
    const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const changed = e => { if (e.matches) open(); };
    function clean() { timers.forEach(clearTimeout); if (reduce && reduce.removeEventListener) reduce.removeEventListener('change', changed); }
    function open() {
      if (done) return; done = true; clean(); host.innerHTML = ''; report.hidden = false;
      ctx.reveal(report); report.querySelector('h1').focus({ preventScroll: true });
    }
    later(1850, () => host.querySelector('.is-spot').classList.add('lit'));
    later(2150, () => host.querySelector('.is-reveal-frame').classList.add('hung'));
    const art = [...L(M[ev.key].art, M[ev.key].art)];
    art.forEach((_, i) => later(2300 + i * 1050 / art.length, () => { host.querySelector('.is-art').textContent = art.slice(0, i + 1).join(''); }));
    later(3450, () => host.querySelector('.is-reveal-name').classList.add('shown'));
    later(4200, open);
    view.querySelector('#is-skip-fx').addEventListener('click', open);
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', changed);
    ctx.onLeave(() => { done = true; clean(); host.innerHTML = ''; });
    if (reduce && reduce.matches) open();
  }
  function result(view, ctx, fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.isme;
    if (!rec) { location.hash = '#/v/isme'; return; }
    const ev = evaluate(rec.answers), m = M[ev.key], animate = fresh && !friend; fresh = false;
    const tied = keys.filter((k, i) => i !== ev.id && ev.scores[i] === ev.scores[ev.id]);
    view.innerHTML = shell(`<div id="is-reveal"></div><div id="is-report"><header class="is-label">${portrait(ev.key, 'h1')}<p>${esc(owner.name || L('无名氏', 'Anonymous'))} · ${esc(rec.date)}</p></header><section class="is-label"><p class="is-body">${text(m.body)}</p>${traits(ev.key)}${spectra([ev])}</section><section class="is-label"><h2>${L('八种倾向的得分', 'Scores of eight movements')}</h2><p class="is-note">${L('原站不显示，按原站计分算出', 'Not shown on the original site; calculated with its scoring rules')}</p>${bars([ev])}${tied.length ? `<p>${esc(L(`与 ${tied.map(k => M[k].name).join('、')} 同分，按原站规则取 ${m.name}`, `Tied with ${tied.map(k => M[k].en).join(', ')}; original rules select ${m.en}`))}</p>` : ''}</section><section class="is-label"><h2>${L('你的十二笔', 'Your twelve strokes')}</h2>${collage(rec.answers)}<p class="is-note">${L('由你的 12 个选择拼成，每一笔对应你所选答案的第一个流派。', 'Made from your 12 choices. Each stroke represents the first movement of your selected answer.')}</p></section><p>${L('这是一份偏好型趣味测试，不代表专业心理评估。结果更像一面镜子，而不是一只标签盒。', 'This preference quiz is for fun, not a professional psychological assessment. A mirror, not a box of labels.')}</p><div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(friend.id)}">${L('与我对照', 'Compare with me')}</a>` : `<button class="btn" id="is-share">${L('分享结果图', 'Share image')}</button><a class="btn ghost" href="#/me">${L('我的档案', 'My archive')}</a><a class="btn ghost" href="#/v/isme">${L('重新布展', 'Start again')}</a>`}${atlasLink()}</div>${source()}</div>`);
    const share = view.querySelector('#is-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (animate && ctx.fx !== 'none') reveal(view, ctx, rec, ev); else ctx.reveal(view);
  }
  PA.register({
    id: 'isme', no: '10', title: 'ISME', sub: L('艺术主义人格', 'Art Movement Personality'), color: '#2E2C29',
    desc: L('落下十二笔，在展厅遇见你的艺术倾向。', 'Twelve strokes reveal your art movement.'), meta: L('12 题 · 8 流派', '12 questions · 8 movements'), ready: true,
    route(view, parts, ctx) {
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      if (parts[0] === 'atlas') return atlas(view, ctx);
      return intro(view, ctx);
    },
    stamp(rec) { const m = M[evaluate(rec.answers).key]; return { name: L(m.name, m.name), code: L(m.en, m.en) }; },
    share(rec) { const k = evaluate(rec.answers).key, m = M[k]; return { name: L(m.name, m.name), code: L(m.en, m.en), tag: L(m.traits.join(' · '), m.traits.join(' · ')), line: lead(m.body), img: path(k) }; },
    pack, unpack,
    compare(a, b, names) {
      const events = [evaluate(a.answers), evaluate(b.answers)], ns = [names.me, names.them];
      const gaps = labels().map((l, i) => ({ label: l.join('—'), gap: Math.abs(M[events[0].key].axes[i] - M[events[1].key].axes[i]) }));
      const min = Math.min(...gaps.map(g => g.gap)), max = Math.max(...gaps.map(g => g.gap));
      return `<div>${events[0].key === events[1].key ? `<h3 style="text-align:center">${L('同一流派', 'Same movement')}</h3>` : ''}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;text-align:center">${events.map((ev, j) => `<div style="min-width:0;overflow-wrap:anywhere"><div style="max-width:160px;margin:auto;padding:8px;border:1px solid var(--rule)">${image(ev.key)}</div><p>${esc(ns[j])}</p><b>${title(ev.key)}</b><p>${text(M[ev.key].en)}</p></div>`).join('')}</div>${spectra(events, ns)}<p>${esc(L(`三条光谱里你们最接近的是${gaps.filter(g => g.gap === min).map(g => g.label).join('、')}（相差 ${min}），相差最远的是${gaps.filter(g => g.gap === max).map(g => g.label).join('、')}（相差 ${max}）。`, `Closest: ${gaps.filter(g => g.gap === min).map(g => g.label).join(', ')} (${min}); furthest: ${gaps.filter(g => g.gap === max).map(g => g.label).join(', ')} (${max}).`))}</p><h3>${L('八种倾向的得分', 'Scores of eight movements')}</h3><p>${L('原站不显示，按原站计分算出', 'Calculated with original scoring rules; not shown on the original site')}</p>${bars(events, ns)}</div>`;
    }
  });
})();
