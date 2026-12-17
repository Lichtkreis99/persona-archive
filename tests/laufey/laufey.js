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

  // 地址来自素材/Laufey封面/封面说明.json。单文件版不需要读取外部清单。
  const records = {
    'Bewitched': {
      apple: 'https://music.apple.com/us/album/bewitched/1690607869',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/1f/de/6c/1fde6cb4-9703-c214-cdc6-8ecf7d0f0aa0/197189040030.jpg/600x600bb.jpg',
      no:'01', paper:'#dcab8e', ink:'#3a1102',
      print:`
        <path fill="#9b5431" d="M0 50H360V231H0Z"/>
        <path fill="#3a1102" d="M20 50H23V231H20ZM38 50H46V231H38ZM64 50H82V231H64ZM101 50H136V231H101ZM156 50H215V231H156ZM235 50H340V231H235Z"/>
        <path fill="#c9ccd2" d="M230 61L248 119L309 119L260 155L279 213L230 177L181 213L200 155L151 119L212 119Z"/>
        <text x="15" y="299" font-size="70" letter-spacing="-4">Bewitched</text>`
    },
    'Everything I Know About Love': {
      apple: 'https://music.apple.com/us/album/everything-i-know-about-love/1641539616',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/a4/e7/5e/a4e75e8c-2875-4576-12d8-ac8d2f865815/5056167175841_1.jpg/600x600bb.jpg',
      no:'02', paper:'#f2f0ea', ink:'#243425',
      print:`
        <text x="17" y="91" font-size="56" letter-spacing="-3">Everything</text>
        <text x="20" y="127" font-size="30" font-weight="400" letter-spacing="2">I Know About</text>
        <text x="14" y="202" font-size="97" letter-spacing="-6">Love</text>
        <path fill="#525f34" d="M0 273Q94 157 218 263L360 233V313H0Z"/>
        <path d="M0 301C153 313 190 185 360 184V313H0Z"/>
        <path fill="#f2f0ea" d="M262 178H276Q272 276 332 295Q240 325 133 294Q251 265 262 178Z"/>
        <path fill="#525f34" d="M269 209Q262 263 211 289Q267 269 269 209Z"/>`
    },
    'A Matter of Time': {
      apple: 'https://music.apple.com/us/album/a-matter-of-time/1812589421',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/de/5b/8e/de5b8ece-134b-1dcb-e785-52005810f134/199350548420.jpg/600x600bb.jpg',
      no:'03', paper:'#333339', ink:'#bdc9cb',
      print:`
        <circle cx="248" cy="12" r="159" fill="#40556a"/>
        <circle cx="248" cy="12" r="151" fill="none" stroke="#99adb5"/>
        <g font-size="36" font-weight="400" text-anchor="middle">
          <text x="123" y="25">9</text><text x="140" y="87">8</text>
          <text x="185" y="133">7</text><text x="248" y="150">6</text><text x="311" y="133">5</text>
        </g>
        <path stroke="#bdc9cb" stroke-width="6" fill="none" d="M172 43L248 12L301 94"/>
        <path stroke="#bdc9cb" d="M258 0L113 166"/>
        <circle cx="248" cy="12" r="9"/>
        <text x="20" y="201" font-size="25" letter-spacing="4" font-weight="400">A MATTER OF</text>
        <text x="14" y="304" font-size="135" letter-spacing="-7">TIME</text>`
    },
    'A Matter of Time: The Final Hour': {
      apple: 'https://music.apple.com/us/album/a-matter-of-time-the-final-hour/1890301251',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ef/14/a0/ef14a03b-47a9-4bf0-f7c8-907b33ca430d/820200874818.jpg/600x600bb.jpg',
      no:'04', paper:'#927d5d', ink:'#1e1209',
      print:`
        <text x="20" y="70" font-size="20" font-weight="400" letter-spacing="1">A Matter of Time:</text>
        <text x="18" y="102" font-size="30">THE</text>
        <g font-size="68" letter-spacing="-4">
          <text x="15" y="158">FINAL</text><text x="15" y="213">HOUR</text>
        </g>
        <path fill="#5d6b3a" d="M206 313V119C206 15 360 15 360 119V313Z"/>
        <path d="M247 313V127C247 75 319 75 319 127V313Z"/>
        <circle cx="58" cy="271" r="42" fill="#5d6b3a"/>
        <circle cx="141" cy="285" r="28"/>
        <path transform="translate(248 72) skewX(-19)" fill="none" stroke="#1e1209" stroke-width="5" d="M0 0V241M33 0V241M0 16H33M0 44H33M0 72H33M0 100H33M0 128H33M0 156H33M0 184H33M0 212H33"/>`
    }
  };
  records['Bewitched: The Goddess Edition'] = records.Bewitched;

  // 分享画布、揭晓和离线页只使用自包含的 SVG。曲名留在无障碍标签里。
  function sleeve(id) {
    const {title,album} = P[id], {no,paper,ink,print} = records[album];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 360 360" role="img" aria-label="${esc(title)} · From: ${esc(album)} · 致敬封面 · 非官方" style="display:block;max-width:100%;height:auto">
      <rect width="360" height="360" fill="${paper}"/>
      <g font-family="Helvetica, Arial, sans-serif" fill="${ink}" font-weight="700">
        <text x="20" y="31" font-size="15" letter-spacing="2">LAUFEY</text>${print}
        <path d="M20 321H340" stroke="${ink}"/>
        <text x="20" y="346" font-weight="400" font-size="17">致敬封面 · 非官方</text>
        <text x="340" y="346" text-anchor="end" font-size="17">LP ${no}</text>
      </g>
    </svg>`;
  }
  function cover(id,small=false) {
    if (location.protocol==='file:') return sleeve(id);
    const album = P[id].album, {art} = records[album], size = small ? 300 : 600;
    return `<img data-cover="${id}" src="${small ? art.replace('600x600bb','300x300bb') : art}"
      width="${size}" height="${size}" loading="lazy" decoding="async" referrerpolicy="no-referrer"
      alt="${L('专辑《'+esc(album)+'》封面','Album cover for '+esc(album))}">`;
  }
  function listen(id) {
    const album = P[id].album;
    return `<a class="lf-listen" href="${records[album].apple}" target="_blank" rel="noopener">${L('在 Apple Music 听《'+esc(album)+'》','Listen to '+esc(album)+' on Apple Music')}</a>`;
  }
  function bindCovers(root) {
    root.querySelectorAll('[data-cover]').forEach(img=>{
      const fallback = () => { img.outerHTML = sleeve(img.dataset.cover); };
      img.addEventListener('error',fallback,{once:true});
      if (img.complete && !img.naturalWidth) fallback();
    });
  }
  D.engine = {evaluate,rank,sleeve,validProgress};
  const shell = html => `<div class="lf wrap">${html}</div>`;
  const atlasLink = () => `<a href="#/v/laufey/atlas">${L('翻翻唱片柜','Browse the records')}</a>`;
  const source = () => `<footer>${L('题目、判分与文案来自','Questions, scoring and text from ')}<a target="_blank" rel="noopener" href="https://laufeyti.pages.dev/">laufeyti.pages.dev</a>${L('（The Final Hour，作者 Melissa），非官方粉丝项目',' (The Final Hour by Melissa), NON-OFFICIAL FAN PROJECT')}<br>${L('专辑封面由 Apple Music 提供，版权归原权利人','Album covers provided by Apple Music. Copyright belongs to the respective rights holders.')}</footer>`;
  const vinyl = '<i class="lf-disc" aria-hidden="true"></i>';
  const deck = `<div class="lf-deck" aria-hidden="true">${vinyl}<i class="lf-arm"></i></div>`;
  function intro(view,ctx) {
    const st = ctx.kv.get(KEY), resume = validProgress(st) && st.answers.length>0, me = ctx.db.me;
    view.innerHTML = shell(`<header class="lf-sheet lf-pair">
      <div class="lf-shelf" aria-hidden="true">${vinyl}<div class="lf-front">${sleeve('madwoman')}</div>
        <small>THE FINAL HOUR　✦　33⅓</small></div>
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
    return `<header class="lf-pair"><div class="lf-album">${cover(id)}${listen(id)}</div><div>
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
      <div class="lf-grid">${ids.map(id=>`<div class="lf-record">
        ${cover(id,true)}${listen(id)}
        <button data-era="${id}" aria-haspopup="dialog"><b>${esc(P[id].title)}</b>
        <small>From: ${esc(P[id].album)}</small>
        <span>${esc(P[id].subtitle)}</span></button></div>`).join('')}</div>${source()}`);
    bindCovers(view);
    view.querySelectorAll('[data-era]').forEach((b,i)=>b.addEventListener('click',()=>{
      close?.();
      close = ctx.modal(`<div class="lf">${notes(ids[i])}<button class="btn" data-close>${L('合上唱片柜','Close')}</button></div>`,bindCovers);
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
      secondary.map(({trait,percentage})=>`<div class="lf-match">
        ${cover(trait,true)}<div class="lf-meter"><span>${esc(P[trait].title)}</span><b>${percentage}%</b>
        <div><i style="width:${percentage}%"></i></div></div>${listen(trait)}</div>`).join('');
    const by = `<p>${esc(owner.name || L('无名氏','Anonymous'))} · ${esc(rec.date)}</p>`;
    view.innerHTML = shell(`<div id="lf-reveal"></div><article id="lf-report">
      <section class="lf-sheet">${notes(top,by,bars)}</section>
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` : `<button class="btn" id="lf-share">${L('分享结果图','Share result')}</button>`}
      <a href="#/me">${L('我的档案','My file')}</a><a href="#/v/laufey">${L('再听一次','Play again')}</a>${atlasLink()}</div>${source()}</article>`);
    bindCovers(view);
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
