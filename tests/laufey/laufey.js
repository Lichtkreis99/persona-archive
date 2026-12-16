/* 第十四册 · 午夜唱片柜 */
(function () {
  'use strict';
  const D = PA.data('LAUFEY_DATA'), Q = D.questions, P = D.personas, U = D.ui;
  const L = PA.L, esc = PA.ctx.esc, ids = Object.keys(window.LAUFEY_DATA_EN.personas);
  const KEY = 'pa.laufey.progress', MAX_SKIPS = 3;
  const pad = n => String(n).padStart(2,'0');
  let fresh = false;

  function rank(scores, answers) {
    const order = ids.slice().sort((a,b) => scores[b]-scores[a]);
    const top = order[0], base = scores[top] || 1;
    // 唯一的判分展示差异：沿用原站的视觉下限范围，同一份答卷始终取相同的值。
    const random = PA.ctx.seeded(answers);
    const secondary = order.slice(1,4).filter(id => scores[id] > 0).map(trait => {
      let percentage = Math.round(scores[trait]/base*100);
      if (percentage >= 100) percentage = 99;
      if (percentage < 10) percentage = 10 + Math.floor(random()*6);
      return {trait,percentage};
    });
    return {top,order,secondary};
  }
  function evaluate(answers) {
    const scores = {};
    for (const id of ids) scores[id] = 0;
    for (let i=0; i<answers.length; i++) {
      if (answers[i] === 'x') continue;
      for (const id of Q[i].options[answers[i]].traits) scores[id]++;
    }
    return rank(scores,answers);
  }
  const left = answers => MAX_SKIPS - (answers.match(/x/g) || []).length;
  const prefix = a => typeof a === 'string' && /^[012x]{0,18}$/.test(a) && left(a)>=0;
  function valid(a,date) {
    if (!prefix(a) || a.length !== Q.length || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const time = Date.parse(date+'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === date;
  }
  function pack(r) {
    return r && typeof r === 'object' && !Array.isArray(r) && valid(r.answers,r.date) ? [1,r.answers,r.date] : null;
  }
  function unpack(a) {
    return Array.isArray(a) && a.length === 3 && a[0] === 1 && valid(a[1],a[2]) ? {answers:a[1],date:a[2]} : null;
  }
  function validProgress(s) {
    return s?.version === 1 && prefix(s.answers) && Number.isInteger(s.step) && s.step>=0 && s.step<=s.answers.length;
  }

  // 封套用独立的套色版画，不依赖外部图片、样式或共享的图形编号。
  const cream='#f9ebce', ink='#211d21', red='#a02f3e', gold='#e6ac50', jade='#316563', rose='#e4978b';
  const path = (d,c) => '<path d="'+d+'" fill="'+c+'"/>';
  const line = (d,c,w=3) => '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const star = (x,y,r,c=cream) => '<g transform="translate('+x+' '+y+') scale('+r/10+')">'+
    path('M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14',c)+'</g>';
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const art = {
    fromthestart: [jade, dot(112,134,91,gold)+path('M0 208L360 146V270H0',ink)+
      repeat(2,i=>'<g transform="translate('+(49+i*143)+' '+(132-i*38)+')">'+
        line('M79 9C139-4 108 49 75 37M30-8C70-27 9-41 56-62',cream,5)+
        path('M0 0H93Q90 62 47 62T0 0',i?rose:cream)+line('M-8 66H104',gold)+'</g>')+star(289,47,19)],
    valentine: [rose, repeat(6,i=>dot(50+i*49,145+75*Math.sin(i*2),19+i*3,i%2?cream:gold))+
      path('M67 82L286 104L265 236L55 206',cream)+line('M67 82L163 172L286 104',ink)+
      path('M167 196C56 112 149 96 167 141C198 95 267 137 167 196',red)+star(91,44,21)],
    falling: ['#303950',dot(256,80,54,rose)+repeat(4,i=>line('M0 '+(226+i*12)+'L360 '+(69+i*21),gold,2))+
      path('M101 127L360 42V118L101 177',jade)+repeat(5,i=>path('M'+(120+50*i)+' '+(130-16*i)+'l26-8v22l-26 7',cream))+
      star(56,188,30)+star(155,57,9)],
    promise: [red, path('M0 0H166L226 270H0',rose)+repeat(5,i=>line('M0 '+(69+i*9)+'C175 11 158 235 262 212S299 32 196 104S45 284 47 154S220 147 360 '+(172+i*9),i%2?ink:cream,4))+dot(177,134,14,gold)],
    goddess: [ink, dot(175,117,91,gold)+path('M66 270L159 32L202 44L273 270',cream)+
      path('M82 270L200 0L163 119L222 90L136 270',ink)+path('M195 230L257 138L286 209',red)+star(280,54,28)+star(57,169,17)],
    lovergirl: [gold, path('M0 0H360L0 270',rose)+line('M150 140L206 270',ink,6)+
      path('M188 236Q107 230 83 165Q165 167 188 236M192 241Q279 230 291 158Q208 168 192 241',jade)+
      dot(163,102,77,red)+line('M97 67Q135 195 223 73Q198 25 144 62T191 129Q225 95 163 87',cream,5)+star(281,70,23)],
    snowwhite: ['#86abae',path('M32 130Q180-38 328 130Q180 298 32 130',cream)+dot(180,130,72,jade)+dot(180,130,40,ink)+star(165,114,21)+
      path('M241 0L202 101L242 89L156 270L261 70L222 85',red)+star(67,49,11)+star(294,211,15)],
    cautionary: [ink, path('M125 270Q54 186 203 18Q174 107 254 166Q284 222 212 270',red)+
      path('M145 270Q103 218 185 144L214 270',gold)+path('M171 148Q34 177 47 53Q167 61 171 148Q230 13 310 57Q296 155 171 148',cream)+
      line('M178 169L159 92M167 122L193 84',ink,6)+dot(100,96,16,jade)+dot(258,93,22,jade)],
    silverlining: ['#414351',dot(184,141,100,rose)+path('M0 92L68 120V208L121 176L150 270H0M360 51L278 125V204L241 160L194 270H360',ink)+
      line('M0 92L68 120V208L121 176L150 270M360 51L278 125V204L241 160L194 270',cream,5)+star(152,118,28)+star(212,154,21)],
    dreamer: ['#203f52',dot(147,114,86,cream)+dot(182,85,80,'#203f52')+star(219,79,31,gold)+star(285,147,11)+star(45,76,15)+
      repeat(3,i=>path('M'+(i*78-34)+' '+(243-i*18)+'q12-43 50-39q38-78 93 0q41-6 55 39', [jade,rose,cream][i]))],
    iwait: [jade,dot(180,133,109,cream)+repeat(12,i=>'<g transform="rotate('+i*30+' 180 133)">'+line('M180 36V52',ink,4)+'</g>')+
      line('M171 58L180 133L135 96',red,8)+dot(180,133,9,ink)+repeat(6,i=>path('M'+(i%2?317:40)+' '+(30+Math.floor(i/2)*79)+'q-28 43-6 42t6-42',gold))],
    madwoman: [red, path('M0 0H76L159 133L87 270H0M360 0H300L221 182L300 270H360',ink)+
      repeat(5,i=>line('M'+(87+i*21)+' 0l111 270',gold,2))+
      line('M246 61C145-22 235 274 116 205M135 141L222 118',cream,10)+dot(243,59,16,cream)+dot(119,204,16,cream)+star(57,89,22)]
  };
  function sleeve(id) {
    const {title,album} = P[id], [ground,print] = art[id];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 360 360" role="img" aria-label="${esc(title)}" style="display:block;max-width:100%;height:auto">
      <rect width="360" height="360" fill="${ground}"/>${print}
      <rect y="270" width="360" height="90" fill="${cream}"/>
      <path d="M17 282H343" stroke="${red}"/>
      <text x="17" y="316" font-family="serif" font-size="29" fill="${ink}">${esc(title)}</text>
      <text x="18" y="342" font-family="monospace" font-size="13" fill="${red}">From: ${esc(album)}</text>
      <text x="342" y="260" text-anchor="end" font-family="monospace" font-size="12" fill="${cream}">LP · ${pad(ids.indexOf(id)+1)}</text>
    </svg>`;
  }
  D.engine = {evaluate,rank,sleeve,validProgress};
  const shell = html => `<div class="lf wrap">${html}</div>`;
  const atlasLink = () => `<a href="#/v/laufey/atlas">${L('翻翻唱片柜','Browse the records')}</a>`;
  const source = () => `<footer>${L('题目、判分与文案来自','Questions, scoring and text from ')}<a target="_blank" rel="noopener" href="https://laufeyti.pages.dev/">laufeyti.pages.dev</a>${L('（The Final Hour，作者 Melissa），非官方粉丝项目',' (The Final Hour by Melissa), NON-OFFICIAL FAN PROJECT')}</footer>`;
  const vinyl = '<i class="lf-disc" aria-hidden="true"></i>';
  const deck = `<div class="lf-deck" aria-hidden="true">${vinyl}<i class="lf-arm"></i></div>`;
  function intro(view,ctx) {
    const st = ctx.kv.get(KEY), resume = validProgress(st) && st.answers.length>0, me = ctx.db.me;
    view.innerHTML = shell(`<header class="lf-sheet lf-pair">
      <div class="lf-shelf" aria-hidden="true">${vinyl}<div class="lf-front"><small>THE FINAL HOUR　✦　33⅓</small>
        <svg viewBox="0 0 360 270">${art.madwoman[1]}</svg><strong>Laufey</strong></div></div>
      <div><small>№ 14　/　${L('午夜唱片柜','MIDNIGHT RECORDS')}</small>
      <h1>Laufey Type Indicator</h1><h2>${L('你是 Laufey 的哪个时代',U.title)}</h2>
      <p>${esc(U.desc)}</p><small>${L('非官方粉丝项目',U.badge)}</small>
      <label>${L('姓名签','Name')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row"><button class="btn" id="lf-start">${esc(U.startBtn)}</button>
      ${resume ? `<button class="btn ghost" id="lf-resume">${L('继续上次进度','Resume')}</button>` : ''}${atlasLink()}</div></div></header>
      <details><summary>${L('关于这份测试','About this test')}</summary>
      <p>${L('按原题序作答，最多跳过 3 题。并列时按原站时代顺序排列。判分展示与原站唯一的差异是，次要时代低于 10% 时，原站随机显示 10%–15%，这里按答卷固定在同一范围。','Original question order, up to three skips. Ties follow the original era order. The only scoring display change is that secondary matches below 10% get a repeatable 10–15% per answer sheet. The original picks that value at random.')}</p></details>${source()}`);
    const input = view.querySelector('#sname'), start = view.querySelector('#lf-start');
    function begin(s) {
      if (!me.name && input?.value.trim()) { me.name = input.value.trim().slice(0,24); ctx.save(); }
      ctx.kv.set(KEY,s);
      fresh = false;
      location.hash = '#/v/laufey/quiz';
    }
    start.addEventListener('click', () => begin({version:1,answers:'',step:0}));
    if (resume) view.querySelector('#lf-resume').addEventListener('click', () => begin(st));
    input?.addEventListener('keydown', e => { if (!e.isComposing && e.key === 'Enter') start.click(); });
  }

  function quiz(view,ctx) {
    const s = ctx.kv.get(KEY);
    if (!validProgress(s)) { location.hash = '#/v/laufey'; return; }
    let timer, stopped = false;
    const save = () => ctx.kv.set(KEY,s);
    function move(step) {
      if (stopped || step < 0 || step > s.answers.length) return;
      clearTimeout(timer);
      s.step = step;
      save(); draw(); window.scrollTo(0,0);
    }
    function skips() {
      const button = view.querySelector('#lf-pass'), n = left(s.answers), skipped = s.answers[s.step]==='x';
      button.disabled = !n && !skipped;
      button.setAttribute('aria-pressed',String(skipped));
      button.textContent = U.skipBtnText + L('（还剩 '+n+' 次）',' ('+n+' '+U.skipsLeft+')');
    }
    function choose(value) {
      if (stopped || !Q[s.step]) return;
      // 回看时仅替换当前题，前后所有题共用三次跳过机会。
      const next = s.answers.slice(0,s.step)+value+s.answers.slice(s.step+1);
      if (!prefix(next)) return;
      clearTimeout(timer);
      s.answers = next;
      save();
      view.querySelectorAll('[data-answer]').forEach((b,i) => b.setAttribute('aria-pressed',String(String(i)===value)));
      view.querySelector('#lf-next').disabled = false;
      skips();
      if (ctx.fx !== 'none') view.querySelector('.lf-deck').classList.add('lf-play');
      timer = setTimeout(() => move(s.step+1),ctx.ADVANCE_MS);
    }
    function key(e) {
      if (stopped || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.target?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (/^[123sS]$/.test(e.key)) { e.preventDefault(); choose(/s/i.test(e.key) ? 'x' : String(+e.key-1)); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(s.step + (e.key === 'ArrowLeft' ? -1 : 1)); }
    }
    function submit() {
      const rec = {answers:s.answers,date:ctx.today()};
      if (!pack(rec) || stopped) return;
      stopped = true;
      ctx.saveResult('laufey',rec); ctx.kv.del(KEY);
      fresh = true; location.hash = '#/v/laufey/result';
    }
    function draw() {
      const q = Q[s.step];
      view.innerHTML = shell(`<article class="lf-sheet lf-quiz">
        <header>${deck}<small>${esc(U.questionLabel)}　${pad(Math.min(s.step+1,Q.length))} / 18</small></header>
        <h1 tabindex="-1">${q ? esc(q.text) : L('十八题已录完。','All eighteen tracks recorded.')}</h1>
        ${q ? q.options.map((o,i) => `<button class="lf-option" data-answer="${i}" aria-pressed="${s.answers[s.step]===String(i)}"><kbd>${i+1}</kbd>${esc(o.text)}</button>`).join('') +
        `<button id="lf-pass"></button><p class="lf-note">${L('1–3 选择 · ← → 翻页 · S 跳过','1–3 to choose · ← → to turn pages · S to skip')}</p>` :
        `<button id="lf-submit" class="btn">${L('揭晓我的时代','Reveal my era')}</button>`}
        <div class="btn-row"><button class="btn ghost" id="lf-prev" ${s.step ? '' : 'disabled'}>${esc(U.backBtnText)}</button>
        ${q ? `<button class="btn ghost" id="lf-next" ${s.answers[s.step] ? '' : 'disabled'}>${L('下一题','Next')}</button>` : ''}
        <a href="#/v/laufey">${L('暂存离开','Save and leave')}</a></div></article>`);
      view.querySelector('#lf-prev').addEventListener('click', () => move(s.step-1));
      if (q) {
        skips();
        view.querySelectorAll('[data-answer]').forEach((b,i) => b.addEventListener('click', () => choose(String(i))));
        view.querySelector('#lf-pass').addEventListener('click', () => choose('x'));
        view.querySelector('#lf-next').addEventListener('click', () => move(s.step+1));
      } else view.querySelector('#lf-submit').addEventListener('click',submit);
      view.querySelector('h1').focus({preventScroll:true});
    }
    document.addEventListener('keydown',key);
    ctx.onLeave(() => { stopped = true; clearTimeout(timer); document.removeEventListener('keydown',key); view.innerHTML = ''; });
    draw();
  }

  function notes(id,owner='',bars='') {
    const p = P[id];
    return `<header class="lf-pair">${sleeve(id)}<div>
      <small>№ 14–${pad(ids.indexOf(id)+1)}　/　${L('唱片背面 · 曲目说明','LINER NOTES')}</small>
      <h1 tabindex="-1">${esc(p.title)}</h1><h2>${esc(p.subtitle)}</h2>
      <p>From: ${esc(p.album)}</p>${owner}</div></header>
      <p class="lf-desc">${esc(p.desc)}</p><small>KEYWORDS</small>
      <p class="lf-tags">${p.tags.map(t=>esc(t)).join('　✦　')}</p>${bars}
      <h2>${L('推荐曲目',U.playlistTitle)}</h2>
      ${p.playlist.map((song,i)=>`<div class="lf-track"><small>TRACK ${pad(i+1)}</small><b>${esc(song)}</b>
      <a target="_blank" rel="noopener noreferrer" href="https://open.spotify.com/search/${encodeURIComponent('Laufey '+song)}" aria-label="${L('在流媒体上搜索','Search on Spotify')} ${esc(song)}">Spotify ↗</a></div>`).join('')}`;
  }
  function atlas(view,ctx) {
    let close;
    view.innerHTML = shell(`<small>THE FINAL HOUR　/　12 LPs</small><h1>${L('唱片柜','Record cabinet')}</h1>
      <a href="#/v/laufey">${L('返回扉页','Back to cover')}</a>
      <div class="lf-grid">${ids.map(id=>`<button data-era="${id}" aria-haspopup="dialog">${sleeve(id)}
        <small class="lf-caption"><b>${esc(P[id].title)}</b><br>From: ${esc(P[id].album)}</small>
        <span>${esc(P[id].subtitle)}</span></button>`).join('')}</div>${source()}`);
    view.querySelectorAll('[data-era]').forEach((b,i)=>b.addEventListener('click',()=>{
      close?.();
      close = ctx.modal(`<div class="lf">${notes(ids[i])}<button class="btn" data-close>${L('合上唱片柜','Close')}</button></div>`);
    }));
    ctx.onLeave(()=>close?.());
  }
  function reveal(view,ctx,id) {
    const media = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx.fx === 'none' || media.matches) return;
    const host = view.querySelector('#lf-reveal'), report = view.querySelector('#lf-report');
    report.hidden = true;
    const stack = ids.filter(k=>k!==id).slice(0,ctx.fx==='lite'?5:10);
    host.innerHTML = `<div class="lf-show ${ctx.fx}">
      <div class="lf-stage" aria-hidden="true">${deck}
        <div class="lf-stack">${sleeve(id)}${stack.map((k,i)=>`<div style="translate:${(stack.length-i)*4/stack.length}% ${(stack.length-i)*8/stack.length}%;animation-delay:${i*1400/stack.length}ms;z-index:${stack.length-i}">${sleeve(k)}</div>`).join('')}</div>
      </div><h2 role="status">${esc(P[id].title)}</h2>
      <button class="btn ghost" id="lf-skip">${L('跳过动效，查看结果','Skip to result')}</button></div>`;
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
    view.querySelector('#lf-skip').addEventListener('click',open);
    media.addEventListener?.('change',changed);
    ctx.onLeave(clean);
  }
  function result(view,ctx,fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.laufey;
    if (!pack(rec)) { location.hash = '#/v/laufey'; return; }
    const {top,secondary} = evaluate(rec.answers), animate = !friend && fresh;
    fresh = false;
    const bars = `<h2>${L('次要时代',U.secondaryTitle)}</h2>` +
      secondary.map(({trait,percentage})=>`<div class="lf-match"><span>${esc(P[trait].title)}</span><b>${percentage}%</b>
        <div><i style="width:${percentage}%"></i></div></div>`).join('');
    const by = `<p>${esc(owner.name || L('无名氏','Anonymous'))} · ${esc(rec.date)}</p>`;
    view.innerHTML = shell(`<div id="lf-reveal"></div><article id="lf-report">
      <section class="lf-sheet">${notes(top,by,bars)}</section>
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` : `<button class="btn" id="lf-share">${L('分享结果图','Share result')}</button>`}
      <a href="#/me">${L('我的档案','My file')}</a><a href="#/v/laufey">${L('再听一次','Play again')}</a>${atlasLink()}</div>${source()}</article>`);
    if (!friend) view.querySelector('#lf-share').addEventListener('click',ctx.openShare);
    if (animate) reveal(view,ctx,top);
  }
  function compare(a,b,names) {
    const rows = [a,b].map(r=>evaluate(r.answers).order.slice(0,4));
    const common = rows[0].filter(id=>rows[1].includes(id));
    const title = id=>esc(P[id].title);
    return `<div class="laufey-compare" style="overflow-wrap:anywhere">
      <h3>${rows[0][0]===rows[1][0] ? L('同一张唱片','Same record') : L('两人的前四名','Top four eras')}</h3>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">
      ${rows.map((row,i)=>`<div><div style="max-width:210px;margin:auto">${sleeve(row[0])}</div>
      <p style="text-align:center">${esc(i?names.them:names.me)}</p>
      ${row.map((id,j)=>`<div style="padding:6px 0;border-top:1px solid var(--rule)">${pad(j+1)}　${title(id)}</div>`).join('')}</div>`).join('')}</div>
      <p>${L('前四名重叠时代','Shared top-four eras')}　${common.map(title).join(' · ') || L('无','None')}</p></div>`;
  }
  function stamp(id) {
    const title = window.LAUFEY_DATA_EN.personas[id].title;
    return {name:window.LAUFEY_DATA.personas[id].title, code:title.split(/\s+/).map(w=>w[0]).join('').toUpperCase()};
  }
  PA.register({
    id:'laufey', no:'14', title:'Laufey', sub:L('你是哪个时代','Which Era Are You'),
    desc:U.desc, meta:L('18 题 · 12 个时代','18 questions · 12 eras'), color:'#883742', ready:true,
    route(view,parts,ctx) {
      const tasks = [], local = Object.create(ctx);
      local.onLeave = fn=>tasks.push(fn);
      ctx.onLeave(()=>{
        view.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
        tasks.forEach(fn=>fn());
      });
      if (parts[0]==='quiz') return quiz(view,local);
      if (parts[0]==='result') return result(view,local,parts[1]);
      if (parts[0]==='atlas') return atlas(view,local);
      intro(view,local);
    },
    pack, unpack, compare,
    stamp(rec) { return stamp(evaluate(rec.answers).top); },
    share(rec) {
      const id = evaluate(rec.answers).top, p = P[id];
      const line = p.desc.match(/^.*?(?:[。！？!?]|\.(?=\s|$))[”’"」』]?/u)?.[0] || p.desc;
      return {...stamp(id),tag:p.subtitle,line,img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sleeve(id))};
    }
  });
})();
