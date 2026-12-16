/* 第十六册 · 交换日记 */
(function () {
  'use strict';
  const { questions: Q, types, dims } = window.LOVE_DATA;
  const { L, ctx: { esc } } = PA;
  const KEY = 'pa.love.progress', home = '#/v/love';
  const lead = L('喜欢上一个人以后，你会先查好末班车，还是给回家的那条路起个只有两个人懂的名字？下面有 24 个小场景，每次挑最像你的一项。单身、没谈过恋爱都可以，遇到没经历过的事，想象一下就好。四个指数各说一件小事，高低都不分好坏，合拍搭档也只供朋友间聊天。', 'When you fall for someone, do you check the last train or give the walk home a secret name? Pick what feels most like you in 24 little scenes. Single or new to dating? Imagine how you would respond. The four indices have no better or worse end. Matches are just for conversation.');
  const pad = n => String(n).padStart(2,'0');
  const prefix = a => typeof a === 'string' && /^[0-3]{0,24}$/.test(a);
  function valid(a,date) {
    if (!prefix(a) || a.length !== Q.length || typeof date !== 'string' ||
        !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const time = Date.parse(date+'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === date;
  }
  function pack(r) {
    return r && typeof r === 'object' && !Array.isArray(r) && valid(r.answers,r.date) ? [1,r.answers,r.date] : null;
  }
  function unpack(a) {
    return Array.isArray(a) && a.length === 3 && a[0] === 1 && valid(a[1],a[2]) ? {answers:a[1],date:a[2]} : null;
  }
  function progress(s) {
    return s?.version === 1 && prefix(s.answers) && Number.isInteger(s.step) && s.step >= 0 && s.step <= s.answers.length;
  }
  const score = rec => window.LoveScore.evaluate(rec.answers);
  const byCode = new Map(types.map(t=>[t.code,t]));
  function stamp(rec) {
    const {name,code} = score(rec).type;
    return {name,code};
  }

  // 图心的线刻与实印分开，复印一层略有偏移的浅色线，模拟印泥不匀。
  const motifs = {
    '0000':['M10 73Q50 25 90 73H75Q50 46 25 73ZM15 68V57M85 68V57M50 53V44',
      'M16 40q5-13 12-6q4 5-7 11ZM12 44l5 5q-10 6-5-5ZM31 27q9-12 13-4q2 6-10 10ZM26 30l4 6q-10 4-4-6ZM84 40q-5-13-12-6q-4 5 7 11ZM88 44l-5 5q10 6 5-5ZM69 27q-9-12-13-4q-2 6 10 10ZM74 30l-4 6q10 4 4-6Z'],
    '0001':['M48 20a28 28 0 1 0 .1 0ZM48 28a20 20 0 1 0 .1 0M40 43Q66 9 88 26Q84 47 57 54M81 29l-4 4M40 43Q2 19 14 57',
      'M36 43a4 4 0 1 0 8 0a4 4 0 1 0-8 0M52 54a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
    '0010':['M15 31V73M15 58H31V73M85 31V73M85 58H69V73M32 73V43H68V73M46 41L44 31H56L54 41',
      'M25 42H75V49H25ZM11 52H31V59H11ZM69 52H89V59H69Z'],
    '0011':['M71 30H18V75H80V42M18 42H76M31 22V34M48 22V34M68 28Q57 8 54 20Q54 28 68 28Q81 6 86 21Q85 31 68 28L59 38M68 28L84 41',
      'M28 50h10v7H28ZM45 50h10v7H45ZM62 50h9v7h-9ZM28 62h10v7H28ZM45 62h10v7H45Z'],
    '0100':['M18 50H82L78 74H22ZM14 50V43H86V50M48 37C18 18 42 8 50 21C62 6 81 20 48 37ZM30 36L27 30M70 36L74 28',
      'M40 50H60V62H40Z'],
    '0101':['M12 48H47Q30 84 12 48ZM53 48H88Q70 84 53 48ZM27 40C13 19 83 48 69 22C63 12 36 17 51 27',
      'M21 65H38V71H21ZM62 65H79V71H62Z'],
    '0110':['M26 30L42 55L65 75M33 75L60 51M22 30H56L64 43H30ZM43 19L37 12M57 18V10M71 23L80 15',
      'M34 48H76V56H34Z'],
    '0111':['M23 23H78V45M55 74H23V23M33 40H65M33 51H49M33 61H46',
      'M37 17H62V28H37ZM70 76C36 53 61 43 70 56C82 40 102 55 70 76Z'],
    '1000':['M20 20H80V70H20ZM21 56H79M50 71V78M36 78H64M50 33V27M30 43L25 38M70 43L75 38',
      'M33 56A17 17 0 0 1 67 56Z'],
    '1001':['M24 15H76V77H24ZM30 22H70V63H30ZM45 70H55',
      'M50 27A15 15 0 0 0 50 57ZM60 32L62 38L67 40L62 42L60 48L58 42L53 40L58 38Z'],
    '1010':['M47 72L26 53L13 54L18 43C7 17 36 12 47 29ZM53 29C66 10 92 20 82 43L87 54L74 53L53 72Z',
      'M24 34H40V40H24ZM60 34H76V40H60ZM60 45H68V50H60Z'],
    '1011':['M50 35Q32 24 12 30V67Q32 61 50 74Q68 61 88 67V30L79 29M50 35V74M59 16H76V55L68 48L59 55ZM64 26Q68 18 72 26Q72 29 68 31V33M68 39V40M23 42L39 46M23 52L39 56',
      'M11 70Q32 64 50 75Q68 64 89 70V75Q66 71 50 80Q34 71 11 75Z'],
    '1100':['M50 12V19M50 34V45M34 26H41M59 26H66M39 15L44 20M56 32L62 38M39 38L44 33M56 20L61 15M13 36L20 42M32 36L26 42M14 54L20 48M32 54L26 48M68 36L74 42M86 36L80 42M68 54L74 48M86 54L80 48',
      'M46 26L50 21L54 26L50 31ZM19 45L23 40L27 45L23 50ZM73 45L77 40L81 45L77 50Z','M14 66C36 38 63 94 87 61'],
    '1101':['M34 20H84V52H34ZM34 21L59 40L84 21M15 74C18 46 46 74 47 53M30 78C31 65 61 87 63 53M13 65L33 73M25 56L41 76M43 58L54 72',
      'M53 37H65L59 45Z'],
    '1110':['M18 55L12 31L70 16L74 32M24 37H85V47Q75 53 85 59V71H24V59Q34 53 24 47ZM68 39V43M68 50V57M68 64V68',
      'M48 40L52 49L62 50L54 57L57 66L48 61L39 66L42 57L34 50L44 49ZM38 21L41 26L48 26L43 31L44 35H32L33 31L28 28L35 26Z'],
    '1111':['M68 16A18 18 0 1 0 68 52A18 18 0 1 0 68 16ZM68 53V75M56 75H80M60 34H76',
      'M28 56C-6 34 19 22 28 36C40 20 60 36 28 56Z','M13 65Q29 84 49 62L59 55']
  };
  function seal(t) {
    const [line,solid,dash] = motifs[t.code];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 120 120" role="img" aria-label="${esc(t.name+' · '+t.stamp)}" color="#963668" style="display:block;max-width:100%;height:auto">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
      <rect x="5" y="5" width="110" height="110" rx="32" stroke-dasharray="82 5 38 1 14 2"/>
      <rect x="10" y="10" width="100" height="100" rx="27" stroke-width="1.5"/>
      <g transform="translate(10 5)"><path d="${line}"/><path d="${line}" transform="translate(1.3 1)" opacity=".26" stroke-dasharray="12 3 6 2"/>
      <path d="${solid}" fill="currentColor" stroke="none"/>${dash?`<path d="${dash}" stroke-dasharray="3 7"/>`:''}</g>
      <path d="M25 95H31M89 95H95"/></g>
      <text x="60" y="101" font-family="var(--mono,monospace)" font-weight="bold" font-size="18" letter-spacing="2" fill="currentColor" text-anchor="middle">${t.code}</text></svg>`;
  }
  const prints = new Map(types.map(t=>[t,seal(t)]));
  const print = t=>prints.get(t);
  function share(rec) {
    const t = score(rec).type;
    return {name:t.name,code:t.code,tag:t.tag,line:t.description.match(/^.*?[。！？]/u)[0],
      img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(print(t))};
  }

  let fresh = false;
  const shell = html => `<div class="lv-diary wrap">${html}</div>`;
  const atlasLink = () => `<a href="${home}/atlas">${L('翻翻印章本','Browse stamps')}</a>`;
  const heading = `<small>№ 16　/　${L('双人手账 · 交换日记','Shared diary')}</small>`;
  function intro(view,ctx) {
    const st = ctx.kv.get(KEY), resume = progress(st) && st.answers.length, me = ctx.db.me;
    view.innerHTML = shell(`<article class="lv-card">
      <header class="lv-front"><div>${heading}<h1>${L('恋爱档案','Love File')}</h1>
      <h2>${L('你的恋爱人格','Your Love Persona')}</h2></div><span class="lv-note">${L('单身也能答','Singles welcome')}</span></header>
      <p class="lv-letter">${lead}</p>
      <small>${L('本馆原创 · 24 题 · 16 种恋爱人格','Archive original · 24 questions · 16 love personas')}</small>
      <label>${L('姓名签','Name')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row"><button class="btn" id="lv-start">${L('开始测试','Start')}</button>
      ${resume ? `<button class="btn ghost" id="lv-resume">${L('继续上次进度','Resume')}</button>` : ''}${atlasLink()}</div></article>`);
    const input = view.querySelector('#sname'), start = view.querySelector('#lv-start');
    function begin(s) {
      if (!me.name && input?.value.trim()) { me.name = input.value.trim().slice(0,24); ctx.save(); }
      ctx.kv.set(KEY,s);
      fresh = false;
      location.hash = home+'/quiz';
    }
    start.addEventListener('click', () => begin({version:1,answers:'',step:0}));
    if (resume) view.querySelector('#lv-resume').addEventListener('click', () => begin(st));
    input?.addEventListener('keydown', e => { if (!e.isComposing && e.key === 'Enter') start.click(); });
  }

  function quiz(view,ctx) {
    const s = ctx.kv.get(KEY);
    if (!progress(s)) { location.hash = home; return; }
    let timer, stopped = false;
    function move(step) {
      if (stopped || step < 0 || step > s.answers.length) return;
      clearTimeout(timer);
      s.step = step;
      ctx.kv.set(KEY,s);
      draw();
      window.scrollTo(0,0);
    }
    function choose(i) {
      if (stopped || !Q[s.step]) return;
      clearTimeout(timer);
      s.answers = s.answers.slice(0,s.step)+i+s.answers.slice(s.step+1);
      ctx.kv.set(KEY,s);
      view.querySelectorAll('[data-answer]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      view.querySelector('#lv-next').disabled = false;
      timer = setTimeout(()=>move(s.step+1),ctx.ADVANCE_MS);
    }
    function key(e) {
      if (stopped || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
          e.target?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (/^[1-4]$/.test(e.key)) { e.preventDefault(); choose(+e.key-1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); move(s.step + (e.key === 'ArrowLeft' ? -1 : 1));
      }
    }
    function submit() {
      const rec = {answers:s.answers,date:ctx.today()};
      if (stopped || !pack(rec)) return;
      stopped = true;
      ctx.saveResult('love',rec);
      ctx.kv.del(KEY);
      fresh = true;
      location.hash = home+'/result';
    }
    function draw() {
      const q = Q[s.step], n = pad(Math.min(s.step+1,Q.length));
      view.innerHTML = shell(`<article class="lv-card lv-quiz">
        <header>${heading}<small>${L('第 '+n+' / 24 页','Page '+n+' / 24')}</small></header>
        <h1 tabindex="-1">${q ? esc(q.text) : L('交换日记写完啦。','Your diary is complete.')}</h1>
        ${q ? q.options.map((o,i) => `<button class="lv-option" data-answer="${i}" aria-pressed="${s.answers[s.step]===String(i)}"><kbd>${i+1}</kbd>${esc(o.text)}</button>`).join('') +
        `<small class="lv-hint">${L('1–4 选择 · ← → 翻页','1–4 to choose · ← → to turn pages')}</small>` :
        `<button id="lv-submit" class="btn">${L('揭晓我的恋爱人格','Reveal my love persona')}</button>`}
        <div class="btn-row"><button class="btn ghost" id="lv-prev" ${s.step ? '' : 'disabled'}>${L('上一题','Previous')}</button>
        ${q ? `<button class="btn ghost" id="lv-next" ${s.step<s.answers.length ? '' : 'disabled'}>${L('下一题','Next')}</button>` : ''}
        <a href="${home}">${L('暂存离开','Save and leave')}</a></div></article>`);
      view.querySelector('#lv-prev').addEventListener('click',()=>move(s.step-1));
      if (q) {
        view.querySelectorAll('[data-answer]').forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
        view.querySelector('#lv-next').addEventListener('click',()=>move(s.step+1));
      } else view.querySelector('#lv-submit').addEventListener('click',submit);
      view.querySelector('h1').focus({preventScroll:true});
    }
    document.addEventListener('keydown',key);
    ctx.onLeave(()=>{
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('keydown',key);
    });
    draw();
  }

  // 朋友页没有本册样式。两个标记上下错开，即使数值重合也能分辨。
  function compare(a,b,names) {
    const rows = [score(a),score(b)], pair = rows.map(r=>r.type);
    const labels = [names.me,names.them].map(x=>esc(x));
    const gaps = dims.map((_,i)=>Math.abs(rows[0].indices[i]-rows[1].indices[i]));
    const list = n=>dims.filter((_,i)=>gaps[i]===n).map(d=>d.name).join(L('、',', '));
    return `<div style="overflow-wrap:anywhere">
      ${pair[0]===pair[1]?`<h3>${L('同一枚印章','The same stamp')}</h3>`:''}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center">
      ${pair.map((t,i)=>`<div style="padding:10px;border:1px dashed var(--rule);background:var(--card)">
        <div style="max-width:138px;margin:auto;background:#fff7e6">${print(t)}</div>
        <b>${t.name}</b><div>${i?'◆':'●'} ${labels[i]}</div>
        ${t.match.code===pair[1-i].code?`<small>${labels[i]}，${L('TA 正是你的最合拍','they are your top match')}</small>`:''}</div>`).join('')}</div>
      <p>${L('最接近','Closest')} · ${list(Math.min(...gaps))}<br>${L('相差最远','Furthest apart')} · ${list(Math.max(...gaps))}</p>
      ${dims.map((d,i)=>`<div style="margin:18px 0;font-size:14px">
        <div style="display:flex;justify-content:space-between"><span>${d.negative}</span><b>${d.name}</b><span>${d.positive}</span></div>
        <div style="position:relative;margin:0 8px;height:36px;background:linear-gradient(var(--rule),var(--rule)) center/100% 1px no-repeat">
        ${rows.map((r,j)=>`<i style="position:absolute;left:${r.indices[i]}%;top:${j?21:4}px;width:11px;height:11px;transform:translateX(-50%) rotate(45deg);background:${j?'var(--mute)':'var(--ink)'};border-radius:${j?0:50}%"></i>`).join('')}</div>
        <div style="text-align:center;font:12px var(--mono)">● ${rows[0].indices[i]}　◆ ${rows[1].indices[i]}</div>
      </div>`).join('')}</div>`;
  }

  function profile(t,owner,rec) {
    return `<header class="lv-post"><div class="lv-imprint">${print(t)}</div><div>
      <small>№ 16　/　${t.code}</small><h1 tabindex="-1">${t.name}<span>${esc(t.en)}</span></h1>
      <h2>${esc(t.tag)}</h2>
      ${owner?`<div class="lv-by">${esc(owner.name||L('无名氏','Anonymous'))} · ${rec.date}</div>`:''}</div></header>`;
  }
  function scales(indices) {
    return dims.map((d,i)=>{
      const x = indices[i];
      return `<section class="lv-scale"><div><b>${d.name}　${x}</b>
        <div class="lv-track"><i style="width:${x}%"></i></div>
        <small>0 ${d.negative}</small><small>${d.positive} 100</small></div>
        <p>${esc(d.readings[Math.min(3,Math.floor(x/25))])}</p></section>`;
    }).join('');
  }
  function ticket(t) {
    return `<button class="lv-ticket" data-love="${t.code}" aria-haspopup="dialog">${print(t)}<b>${t.name}</b></button>`;
  }
  function notes(t,dialog=false) {
    const m = byCode.get(t.match.code);
    return `<p class="lv-letter">${esc(t.description)}</p>
      <h2>${L('你的长处','Your strengths')}</h2>
      <ul>${t.strengths.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <h2>${L('需要留意','Something to keep in mind')}</h2><p>${esc(t.watch)}</p>
      <h2>${L('最合拍','Top match')}</h2>
      <div class="lv-match">${dialog?`<div>${print(m)}<b>${m.name}</b></div>`:ticket(m)}<p>${esc(t.match.reason)}</p></div>
      <h2>${L('和你谈恋爱的人会说','What your partner might say')}</h2>
      <blockquote>${esc(t.quote)}</blockquote>`;
  }
  function bindTickets(view,ctx) {
    let close;
    view.querySelectorAll('[data-love]').forEach(b=>b.addEventListener('click',()=>{
      close?.();
      const t = byCode.get(b.dataset.love);
      close = ctx.modal(`<article class="lv-diary">${profile(t)}${notes(t,true)}
        <button class="btn" data-close>${L('合上档案','Close')}</button></article>`,
        m=>m.querySelector('h1').focus({preventScroll:true}));
    }));
    ctx.onLeave(()=>close?.());
  }
  function atlas(view,ctx) {
    const bits = ['00','01','10','11'];
    const label = bits=>[...bits].map(b=>b==='1'?L('高','H'):L('低','L')).join(' · ');
    view.innerHTML = shell(`<article class="lv-card lv-album">${heading}
      <h1>${L('印章本','Stamp album')}</h1>
      <p>${L('行 ↓ 恋爱观 × 恋爱脑','Rows ↓ Outlook × Infatuation')}<br>${L('列 → 占有欲 × 执念','Columns → Possessiveness × Attachment')}</p>
      <div class="lv-grid"><span></span>${bits.map(c=>`<small>${label(c)}</small>`).join('')}
      ${bits.map(r=>`<small>${label(r)}</small>`+bits.map(c=>ticket(byCode.get(r+c))).join('')).join('')}</div>
      <a href="${home}">${L('返回扉页','Back to cover')}</a></article>`);
    bindTickets(view,ctx);
  }

  function reveal(view,ctx,r) {
    const media = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx.fx==='none' || media.matches) return;
    const host = view.querySelector('#lv-reveal'), report = view.querySelector('#lv-report');
    report.hidden = true;
    const count = ctx.fx==='lite' ? 4 : 8;
    host.innerHTML = `<div class="lv-show ${ctx.fx}">${heading}
      <div class="lv-book" aria-hidden="true">
        <div class="lv-imprint">${print(r.type)}</div>
        ${dims.map((d,i)=>`<div class="lv-track"><i style="width:${r.indices[i]}%;animation-delay:${2300+i*300}ms"></i></div>`).join('')}
        ${Array.from({length:count},(_,i)=>`<div class="lv-leaf" style="animation-delay:${1500*i/count}ms;z-index:${count-i}"><small>№ ${pad(24*i/count+1)}</small></div>`).join('')}
      </div><h2 role="status">${r.type.name}</h2>
      <button class="btn ghost" id="lv-skip">${L('跳过动效，查看结果','Skip to result')}</button></div>`;
    let done = false;
    const changed = e=>{ if (e.matches) open(); };
    function clean() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      media.removeEventListener?.('change',changed);
      host.innerHTML = '';
    }
    function open() {
      if (done) return;
      clean();
      report.hidden = false;
      report.querySelector('h1').focus({preventScroll:true});
    }
    const timer = setTimeout(open,4000);
    view.querySelector('#lv-skip').addEventListener('click',open);
    media.addEventListener?.('change',changed);
    ctx.onLeave(clean);
  }
  function result(view,ctx,fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.love;
    if (!pack(rec)) { location.hash = home; return; }
    const r = score(rec), c = r.type, animate = fresh && !friend;
    fresh = false;
    view.innerHTML = shell(`<div id="lv-reveal"></div><article id="lv-report" class="lv-card">
      ${profile(c,owner,rec)}${scales(r.indices)}${notes(c)}
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` :
        `<button class="btn" id="lv-share">${L('分享结果图','Share result')}</button>`}
        <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a>${atlasLink()}</div>
      </article>`);
    bindTickets(view,ctx);
    if (!friend) view.querySelector('#lv-share').addEventListener('click',ctx.openShare);
    if (animate) reveal(view,ctx,r);
  }

  PA.register({
    id:'love', no:'16', title:'恋爱档案', sub:L('你的恋爱人格','Your Love Persona'),
    desc:lead.match(/^.*?[？?]/)[0], meta:L('24 题 · 16 种恋爱人格','24 questions · 16 love personas'),
    color:'#993c79', ready:true, pack, unpack, stamp, share, compare,
    route(view,parts,ctx) {
      // 外壳只有一个清理槽，弹窗与揭晓可以同时注册清理。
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
    }
  });
})();
