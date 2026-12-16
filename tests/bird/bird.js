/* 第十二册 · 观鸟手记。进度和档案都按原题号存答案，只有翻页使用随机题序。 */
(function () {
  'use strict';
  const D = PA.data('BIRD_DATA'), Q = D.questions, birds = D.personalities;
  const L = PA.L, esc = PA.ctx.esc, text = s => esc(L(s, s));
  const KEY = 'pa.bird.progress', nests = ['comic', 'minimal'];
  const dims = [L('合群度','Sociability'), L('好斗度','Aggression'), L('活力值','Energy'), L('好奇指数','Curiosity'), L('显眼包程度','Showmanship'), L('智慧度','Intelligence'), L('嗓门/存在感','Voice / presence')];
  const { abs, sqrt, min, max } = Math;
  let fresh = false;

  function evaluate(answers) {
    const scores = [0,0,0,0,0,0,0];
    for (let i = 0; i < Q.length; i++) {
      const row = Q[i].options[answers[i]].scores;
      for (let j = 0; j < 7; j++) scores[j] += row[j];
    }
    for (let j = 0; j < 7; j++) scores[j] = max(-1, min(1, scores[j]));
    // 对其余名次也沿用相同的破同分规则，最后按原表顺序排列。
    const ranking = birds.map((bird, index) => {
      let distance = 0, squares = 0;
      for (let i = 0; i < 7; i++) {
        const d = scores[i] - bird.attributes[i];
        distance += abs(d);
        squares += d * d;
      }
      return { bird, index, distance, euclidean: sqrt(squares) };
    }).sort((a,b) => a.distance - b.distance || a.euclidean - b.euclidean || a.index - b.index);
    return { scores, ranking, name: ranking[0].bird.name };
  }
  const pack = r => [1, r.answers, nests.indexOf(r.nest), r.date];
  function unpack(a) {
    if (!Array.isArray(a) || a.length !== 4 || a[0] !== 1 || typeof a[1] !== 'string' ||
        !/^[012]{14}$/.test(a[1]) || (a[2] !== 0 && a[2] !== 1) ||
        typeof a[3] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(a[3])) return null;
    const time = Date.parse(a[3] + 'T00:00:00Z');
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0,10) !== a[3]) return null;
    return { answers: a[1], nest: nests[a[2]], date: a[3] };
  }
  function newProgress(seed, nest = 'comic') {
    const order = Q.map((_,i) => i), random = PA.ctx.seeded(seed);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { version: 1, seed, nest, order, answers: Q.map(() => null), step: 0 };
  }
  function validProgress(s) {
    if (!s || s.version !== 1 || !nests.includes(s.nest) || typeof s.seed !== 'string' || !s.seed.length || s.seed.length > 200 ||
        !Number.isInteger(s.step) || s.step < 0 || s.step > Q.length ||
        !Array.isArray(s.answers) || s.answers.length !== Q.length || !Array.isArray(s.order) || s.order.length !== Q.length) return false;
    let gap = false;
    return newProgress(s.seed).order.every((id,i) => {
      if (s.order[i] !== id) return false;
      const answer = s.answers[id];
      if (answer === null) { gap = true; return i >= s.step; }
      return !gap && [0,1,2].includes(answer);
    });
  }
  const record = (s,date) => unpack(pack({ answers: s.answers.join(''), nest: s.nest, date }));
  D.engine = { evaluate, newProgress, validProgress, record };

  const path = (b,n) => 'assets/img/bird/' + n + '/' + b.image.slice(7,-4) + '.webp';
  const img = (b,n) => `<img src="${esc(PA.ctx.asset(path(b,n)))}" alt="${text(b.name)}" style="width:100%;aspect-ratio:1;object-fit:contain;display:block" onerror="this.hidden=true;this.style.display='none'">`;
  const shell = html => `<div class="bird wrap">${html}</div>`;
  const atlasLink = () => `<a href="#/v/bird/atlas">${L('翻翻鸟谱','Bird guide')}</a>`;
  const source = () => `<footer>${L('题目、判分、鸟类文案与插画来自','Questions, scoring, profiles and art from')} <a target="_blank" rel="noopener" href="https://octsanworld.com/">${L('测测你是什么鸟（octsanworld.com）','Which Bird Are You (octsanworld.com)')}</a>${L('，作者',' by')} <a href="https://mp.weixin.qq.com/s/LzJRAKPU88WFB6NUKH-z6Q" target="_blank" rel="noopener">${L('@什么禽况','@什么禽况')}</a>${L('（公众号）',' (WeChat)')}</footer>`;
  function switcher(n, cover = false) {
    const labels = cover ? [L('手绘自然鸟窝','Natural nest'), L('赛博鸟窝','Cyber nest')] : [L('手绘','Drawn'), L('赛博','Cyber')];
    return `<div class="bd-switch ${cover ? 'bd-nests' : ''}">${nests.map((v,i) =>
      `<button data-nest="${v}" aria-pressed="${n === v}">${cover ? `<img alt="" src="${esc(PA.ctx.asset('assets/img/bird/' + v + '-nest.webp'))}">` : ''}${labels[i]}</button>`).join('')}</div>`;
  }
  function bindNest(view, change) {
    const buttons = view.querySelectorAll('[data-nest]');
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      change(b.dataset.nest);
    }));
  }
  function intro(view,ctx) {
    const st = ctx.kv.get(KEY), resume = validProgress(st), me = ctx.db.me;
    let nest = resume ? st.nest : 'comic';
    view.innerHTML = shell(`<header class="bd-page bd-cover">
      <div><small>${L('野外记录 · 第 12 册','FIELD NOTES · VOL. 12')}</small>
      <h1>${L('测测你是什么鸟','Which Bird Are You')}</h1>
      <p>${L('鸟格形态测试 · 14 题 · 22 种鸟','14 questions · 22 birds')}</p></div>
      <h2>${L('选择你的鸟窝','Choose your nest')}</h2>${switcher(nest,true)}
      <p class="bd-note">${L('鸟窝不影响结果。赛博鸟窝为AI生成形象，自然鸟窝为人类手绘形象。','Your nest only changes the art. Cyber birds are AI-generated and natural birds are hand-drawn.')}</p>
      <label>${L('观察者签名','Observer')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row"><button class="btn" id="bd-start">${L('开始观鸟','Start')}</button>
      ${resume ? `<button class="btn ghost" id="bd-resume">${L('继续上次进度','Resume')}</button>` : ''}${atlasLink()}</div></header>
      <details class="bd-page"><summary>${L('关于这份测试','About this test')}</summary>
      <p>${L('原站每答一题只能回退一次。本册可连续回到上一题修改，续答时保留题序，判分规则与原站相同。','The original allows one undo per answer. Here you can go back freely and resume in the same order. Scoring is unchanged.')}</p></details>${source()}`);
    bindNest(view, n => { nest = n; });
    const input = view.querySelector('#sname'), start = view.querySelector('#bd-start');
    function begin(s) {
      if (!me.name && input && input.value.trim()) { me.name = input.value.trim().slice(0,24); ctx.save(); }
      s.nest = nest;
      ctx.kv.set(KEY,s);
      fresh = false;
      location.hash = '#/v/bird/quiz';
    }
    start.addEventListener('click', () => begin(newProgress(me.id + ':' + Date.now())));
    if (resume) view.querySelector('#bd-resume').addEventListener('click', () => begin(st));
    if (input) input.addEventListener('keydown', e => { if (!e.isComposing && e.key === 'Enter') start.click(); });
  }

  const pad = x => String(x).padStart(2,'0');
  function notes(s) {
    const r = PA.ctx.seeded(s.seed + ':' + s.step);
    const weather = [L('晴','Clear'),L('薄雾','Mist'),L('微风','Breeze'),L('多云','Cloudy')];
    return pad(5 + Math.floor(r()*14)) + ':' + pad(Math.floor(r()*60)) + ' · ' + weather[Math.floor(r()*4)];
  }
  function pencil(s) {
    const count = s.answers.filter(x => x !== null).length;
    return L('特征速记','Notes') + dims.map((_,i) => `<i class="${count >= 2*i+2 ? 'marked' : ''}"></i>`).join('');
  }
  function quiz(view,ctx) {
    const s = ctx.kv.get(KEY);
    if (!validProgress(s)) { location.hash = '#/v/bird'; return; }
    let timer, stopped = false;
    const save = () => ctx.kv.set(KEY,s);
    const answer = () => s.answers[s.order[s.step]];
    function move(step) {
      if (stopped || step < 0 || step > Q.length || (step > s.step && answer() === null)) return;
      clearTimeout(timer);
      s.step = step;
      save(); draw(); window.scrollTo(0,0);
    }
    function choose(n) {
      if (stopped || s.step === Q.length) return;
      clearTimeout(timer);
      s.answers[s.order[s.step]] = n;
      save();
      view.querySelectorAll('[data-answer]').forEach((b,i) => {
        b.setAttribute('aria-pressed', String(i === n));
        b.classList.toggle('picked', i === n);
      });
      view.querySelector('#bd-next').disabled = false;
      view.querySelector('.bd-pencil').innerHTML = pencil(s);
      timer = setTimeout(() => move(s.step + 1),ctx.ADVANCE_MS);
    }
    function key(e) {
      if (stopped || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.target?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (/^[123]$/.test(e.key)) { e.preventDefault(); choose(+e.key - 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(s.step + (e.key === 'ArrowLeft' ? -1 : 1)); }
    }
    function submit() {
      const rec = record(s,ctx.today());
      if (!rec || stopped) return;
      stopped = true;
      ctx.saveResult('bird',rec); ctx.kv.del(KEY);
      fresh = true; location.hash = '#/v/bird/result';
    }
    function draw() {
      const q = Q[s.order[s.step]];
      view.innerHTML = shell(`<article class="bd-page bd-observe" data-fx="${ctx.fx}">
        <aside class="bd-pencil">${pencil(s)}</aside>
        <small>${L('观察','Observation')} ${pad(Math.min(s.step+1,14))} / 14　 ·　 ${notes(s)}</small>
        <h1 tabindex="-1">${q ? text(q.title) : L('十四页观察记录已写完。','All fourteen pages are complete.')}</h1>
        ${q ? q.options.map((o,i) => `<button class="bd-option" data-answer="${i}" aria-pressed="${answer() === i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l6 9L25 -3" pathLength="1"/></svg><span>${text(o.text)}</span><kbd>${i+1}</kbd></button>`).join('') +
        `<p class="bd-note">${L('1–3 选择 · ← → 翻页','1–3 to choose · ← → to turn pages')}</p>` :
        `<button id="bd-submit" class="btn">${L('举起望远镜','Look through binoculars')}</button>`}
        <div class="btn-row"><button class="btn ghost" id="bd-prev" ${s.step ? '' : 'disabled'}>${L('上一题','Previous')}</button>
        ${q ? `<button class="btn ghost" id="bd-next" ${answer() === null ? 'disabled' : ''}>${L('下一题','Next')}</button>` : ''}
        <a href="#/v/bird">${L('暂存离开','Save and leave')}</a></div></article>`);
      view.querySelector('#bd-prev').addEventListener('click', () => move(s.step-1));
      if (q) {
        view.querySelectorAll('[data-answer]').forEach((b,i) => b.addEventListener('click', () => choose(i)));
        view.querySelector('#bd-next').addEventListener('click', () => move(s.step+1));
      } else view.querySelector('#bd-submit').addEventListener('click',submit);
      view.querySelector('h1').focus({ preventScroll:true });
    }
    document.addEventListener('keydown',key);
    ctx.onLeave(() => { stopped = true; clearTimeout(timer); document.removeEventListener('keydown',key); view.innerHTML = ''; });
    draw();
  }

  function prose(b) {
    const d = b.description, paragraphs = a => a.map(p => `<p>${text(p)}</p>`).join('');
    return `<h2>${L('画像解读','Portrait')}</h2>${paragraphs(d.profile)}
      <h2>${L('鸟谱','Field guide')}</h2><strong>${text(d.title)}</strong>${paragraphs(d.paragraphs)}
      <a target="_blank" rel="noopener" href="${esc(d.wiki)}">${L('维基百科','Wikipedia')} ↗</a>`;
  }
  // 朋友页没有本册主题。图例和刻度共用标记，上下错开以保留重合的点。
  function scales(rows,names) {
    const mark = (j,position='') => `<i style="display:inline-block;width:12px;height:12px;background:${j ? '#cf713d' : '#22887d'};border:1px solid var(--paper);border-radius:${j ? '1px' : '50%'};${position}"></i>`;
    return `<h2>${L('七项特征','Seven traits')}</h2><div style="display:flex;flex-wrap:wrap;gap:18px">${names.map((n,j) => `<span>${mark(j)} ${esc(n)}</span>`).join('')}</div>` +
      dims.map((d,i) => `<div style="margin:18px 0">${d}
        <small style="margin-left:12px">${rows.map((r,j) => mark(j) + ' ' + r[i]).join('　')}</small>
        <div style="position:relative;margin:16px 10px 0;border-top:1px solid var(--mute);display:flex;justify-content:space-between;font:12px var(--mono);padding-top:15px">
        ${['−1','−0.5','0','0.5','1'].map(x => `<span style="display:flex;width:0;justify-content:center;white-space:nowrap">${x}</span>`).join('')}
        ${rows.map((r,j) => mark(j,`position:absolute;left:${(r[i]+1)*50}%;top:${rows.length===1 ? -6 : j ? 0 : -12}px;transform:translateX(-50%)`)).join('')}</div></div>`).join('');
  }
  function atlas(view,ctx) {
    let nest = ctx.db.me.results.bird?.nest === 'minimal' ? 'minimal' : 'comic', close;
    view.innerHTML = shell(`<header class="bd-page"><small>${L('观鸟手记 · 22 种鸟','FIELD NOTES · 22 BIRDS')}</small>
      <h1>${L('鸟谱','Bird guide')}</h1>${switcher(nest)}<a href="#/v/bird">${L('返回扉页','Back to cover')}</a></header><div class="bd-grid"></div>${source()}`);
    function draw(n) {
      nest = n;
      view.querySelector('.bd-grid').innerHTML = birds.map(b => `<button class="bd-card" aria-haspopup="dialog">${img(b,n)}<strong>${text(b.name)}</strong><small>${text(b.title)}</small><span>${text(b.quote)}</span></button>`).join('');
      view.querySelectorAll('.bd-card').forEach((el,i) => el.addEventListener('click', () => {
        if (close) close();
        const b = birds[i];
        close = ctx.modal(`<div class="bd-detail"><h2>${text(b.name)} · ${text(b.title)}</h2>${img(b,n)}${prose(b)}${scales([b.attributes],[b.name])}<button class="btn" data-close>${L('合上鸟谱','Close')}</button></div>`);
      }));
    }
    bindNest(view,draw); draw(nest);
    ctx.onLeave(() => { if (close) close(); });
  }
  function reveal(view,ctx,b,n) {
    const media = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx.fx === 'none' || media.matches) return;
    const host = view.querySelector('#bd-reveal'), report = view.querySelector('#bd-report');
    report.hidden = true;
    host.innerHTML = `<div class="bd-watch ${ctx.fx}"><p role="status">${L('枝头有动静，正在对焦……','Movement on the branch. Focusing…')}</p>
      <div class="bd-lenses" aria-hidden="true"><div>${img(b,n)}</div></div>
      <button class="btn ghost" id="bd-skip">${L('跳过动效，查看结果','Skip to result')}</button></div>`;
    let done = false;
    const changed = e => { if (e.matches) open(); };
    function clean() {
      done = true; clearTimeout(timer);
      media.removeEventListener?.('change',changed);
      host.innerHTML = '';
    }
    function open() {
      if (done) return;
      clean(); report.hidden = false;
      report.querySelector('h1').focus({ preventScroll:true });
    }
    const timer = setTimeout(open,4000);
    view.querySelector('#bd-skip').addEventListener('click',open);
    media.addEventListener?.('change',changed);
    ctx.onLeave(clean);
  }
  function result(view,ctx,fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.bird;
    if (!rec || !unpack(pack(rec))) { location.hash = '#/v/bird'; return; }
    const { scores,ranking } = evaluate(rec.answers), b = ranking[0].bird;
    const tied = ranking.slice(0,4).some((x,i) => x.distance === ranking[i+1].distance);
    const animate = !friend && fresh;
    fresh = false;
    view.innerHTML = shell(`<div id="bd-reveal"></div><article id="bd-report">
      <header class="bd-page"><small>${L('鸟类图鉴插页','FIELD PLATE')}</small>
      <div class="bd-plate"><div id="bd-art">${img(b,rec.nest)}</div><div>
      <span class="bd-ring">№ 12–${rec.date.replaceAll('-','')}–${pad(ranking[0].index+1)}</span>
      <h1 tabindex="-1">${text(b.name)}</h1><b>${text(b.title)}</b>
      <blockquote>${L('“','“')}${text(b.quote)}${L('”','”')}</blockquote>
      <p>${esc(owner.name || L('无名氏','Anonymous'))} · ${esc(rec.date)}</p>${switcher(rec.nest)}</div></div></header>
      <section class="bd-page">${prose(b)}</section>
      <section class="bd-page">${scales([scores,b.attributes],[owner.name || L('观察者','Observer'),b.name])}
      <p class="bd-note">${L('原站不显示，按原站计分算出','Calculated using the original rules. Scores are hidden on the original site.')}</p></section>
      <section class="bd-page"><h2>${L('与你最像的几种鸟','Other close matches')}</h2>
      <div class="bd-near"></div>
      ${tied ? `<p class="bd-note">${L('曼哈顿距离并列时，欧氏距离较小的排在前面。若仍并列，按原站鸟谱顺序排列。','Manhattan ties are settled by Euclidean distance, then by the original list order.')}</p>` : ''}</section>
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` : `<button class="btn" id="bd-share">${L('分享结果图','Share result')}</button>`}
      <a href="#/me">${L('我的档案','My file')}</a><a href="#/v/bird">${L('重新观鸟','Start over')}</a>${atlasLink()}</div>${source()}</article>`);
    function near(n) {
      view.querySelector('.bd-near').innerHTML = ranking.slice(1,4).map(({bird,distance},i) =>
        `<div>${img(bird,n)}<b>${i+2}. ${text(bird.name)}</b><small>${L('距离','Distance')} ${distance}</small></div>`).join('');
    }
    near(rec.nest);
    bindNest(view,n => {
      view.querySelector('#bd-art').innerHTML = img(b,n);
      near(n);
      if (!friend) { rec.nest = n; ctx.save(); }
    });
    if (!friend) view.querySelector('#bd-share').addEventListener('click',ctx.openShare);
    if (animate) reveal(view,ctx,b,rec.nest);
  }
  const winner = rec => evaluate(rec.answers).ranking[0].bird;
  const stamp = b => ({ name: L(b.name,b.name), code: b.title.split('-')[0] });
  PA.register({
    id:'bird', no:'12', title:L('鸟','Bird'), sub:L('测测你是什么鸟','Which Bird Are You'),
    desc:L('选一个鸟窝，记下十四次观察，看看哪只鸟最像你。','Choose a nest and find your bird in fourteen observations.'),
    meta:L('14 题 · 22 种鸟','14 questions · 22 birds'), color:'#50697e', ready:true,
    route(view,parts,ctx) {
      const tasks = [], local = Object.create(ctx);
      local.onLeave = fn => tasks.push(fn);
      ctx.onLeave(() => {
        view.getAnimations?.({subtree:true}).forEach(a => a.cancel());
        tasks.forEach(fn => fn());
      });
      if (parts[0] === 'quiz') return quiz(view,local);
      if (parts[0] === 'result') return result(view,local,parts[1]);
      if (parts[0] === 'atlas') return atlas(view,local);
      intro(view,local);
    },
    pack, unpack,
    stamp(rec) { return stamp(winner(rec)); },
    share(rec) {
      const b = winner(rec);
      return { ...stamp(b), tag:L(b.title,b.title), line:L(b.quote,b.quote), img:path(b,rec.nest) };
    },
    compare(a,b,names) {
      const recs = [a,b], labels = [names.me,names.them], events = recs.map(r => evaluate(r.answers));
      const rows = events.map(e => e.scores), diffs = rows[0].map((x,i) => Math.abs(x-rows[1][i]));
      const list = v => dims.filter((_,i) => diffs[i] === v).join(L('、',', '));
      const min = list(Math.min(...diffs)), max = list(Math.max(...diffs));
      return `<div class="bird-compare" style="overflow-wrap:anywhere">${events[0].name === events[1].name ? `<h3>${L('同一种鸟','Same bird')}</h3>` : ''}
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;text-align:center">
        ${events.map((e,i) => `<div><div style="max-width:140px;margin:auto">${img(e.ranking[0].bird,recs[i].nest)}</div><b>${text(e.name)}</b><p>${esc(labels[i])}</p></div>`).join('')}</div>
        ${scales(rows,labels)}<p>${L('七项里你们最接近的是'+min+'，相差最远的是'+max+'。','Closest on '+min+'. Furthest apart on '+max+'.')}</p></div>`;
    }
  });
})();
