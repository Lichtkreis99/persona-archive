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

  // 两组剪样各有四种姿态，按冷暖、去留选取。末两项是留住小纸片的落针点。
  const angular = [
    ['M10 28 34 22 58 16 60 49 53 84 54 110 33 104 13 99 16 62Z',
     'M71 44 90 81 111 120 86 127 69 132 72 87Z'],
    ['M12 19 36 22 59 25 57 70 41 70 42 110 10 103 13 61Z',
     'M72 40 95 50 110 67 113 86 109 106 94 122 73 128 75 84Z',32,50],
    ['M12 110 22 65 34 14 48 52 62 100 37 105Z',
     'M70 52 109 43 107 69 111 117 87 124 72 126 73 93Z'],
    ['M59 16 57 58 61 113 38 107 20 94 10 74 9 54 17 36 36 22Z',
     'M69 58 92 50 111 42 103 82 96 128 82 96Z',32,65]
  ];
  const botanical = [
    ['M38 116Q35 91 19 83C2 73 8 56 21 66L30 76Q29 61 16 49C3 36 15 24 24 39L32 54C36 41 19 12 35 12Q47 11 42 49C57 15 70 34 53 54L41 71C66 47 67 70 51 84Q39 94 45 113Z',
     'M73 130Q67 105 74 81L81 98Q79 70 108 45Q114 72 95 89L109 82Q107 111 73 130Z'],
    ['M14 110C32 86 5 78 9 51L25 68C8 32 19 21 32 16L35 44Q39 19 56 11Q66 39 44 58L60 49Q60 78 32 89L21 113Z',
     'M86 132Q90 106 73 94C60 76 77 75 84 89C81 62 62 61 71 48Q84 39 91 77C105 28 120 54 104 74L96 92C116 67 119 92 103 102L93 111 92 130Z',31,56],
    ['M31 114Q45 79 30 65L10 81 20 56 5 48 23 43 12 18 32 34 41 9 44 37 62 24 51 48 64 58 44 61Q60 80 38 116Z',
     'M75 132Q80 114 70 98L89 106Q64 79 76 52L91 77Q91 57 111 37Q116 76 97 91L111 86Q104 112 75 132Z'],
    ['M12 107Q32 92 18 69C-2 42 17 37 26 54C17 16 31 7 36 27L39 49C60 1 72 27 52 50L43 62C70 39 64 71 44 79Q41 101 19 114Z',
     'M88 128Q72 109 81 88L66 91 78 77 67 60 84 66 86 39 94 62 111 49 103 72 115 83 97 84 107 101 91 92Q81 106 96 126Z',32,69]
  ];

  // 左下角的剪影，内部镂空和外沿用同一把剪刀。
  const corners = {
    '0000':'M8 138Q20 118 34 137L29 138Q21 129 14 139ZM12 126L10 121 14 120 16 124ZM26 124L28 119 32 121 30 126Z',
    '0001':'M10 130C9 117 29 116 30 128C31 143 11 143 10 130ZM14 128L18 127 18 131 15 132ZM22 127L26 126 26 130 23 131ZM19 125Q28 114 36 120L22 126Z',
    '0010':'M8 124L11 124 12 131 16 131 16 139 8 139ZM15 126L29 126 29 130 24 130 24 139 20 139 20 130 15 130ZM28 132L32 132 32 123 35 123 35 139 28 139Z',
    '0011':'M10 124L24 123 20 117 27 119 34 115 32 122 29 124 31 138 11 140ZM14 128L26 127 26 131 14 132Z',
    '0100':'M10 129L33 128 31 139 12 139ZM21 126C5 116 19 112 21 118C27 110 35 118 21 126Z',
    '0101':'M7 130L20 130Q14 147 7 130ZM22 130L35 129Q30 146 22 130ZM15 127C7 116 28 127 23 115C38 129 16 121 15 127Z',
    '0110':'M9 123L15 122 19 128 31 127 31 131 25 132 30 139 25 139 21 134 16 140 11 139 17 132ZM20 124L17 117 23 121 25 114 27 121 34 119 29 125Z',
    '0111':'M9 120L28 118 29 127 20 128 19 137 11 138ZM28 141C12 130 25 126 28 131C33 123 42 132 28 141Z',
    '1000':'M9 121L32 120 33 135 23 135 28 139 14 139 19 135 9 135ZM12 124L13 132Q20 120 28 132L29 124Z',
    '1001':'M9 121L29 117 33 138 13 141ZM23 121C11 125 17 139 28 133Q18 131 23 121Z',
    '1010':'M20 140L12 133 7 134 9 128Q8 116 20 123ZM23 123Q35 115 34 128L36 132 31 133 23 139Z',
    '1011':'M8 123L19 126 20 140 8 136ZM22 126L25 125 25 134 29 130 32 133 32 122 35 121 35 136 23 140ZM27 118L30 117 30 127 27 129Z',
    '1100':'M21 114L23 122 31 124 23 126 21 134 19 126 12 124 19 122ZM10 128L12 133 16 135 11 136 9 141 8 136 4 134 8 133ZM31 127L33 132 38 133 33 136 31 140 29 136 25 134 29 132Z',
    '1101':'M9 122L21 128 32 118ZM9 125L21 132 33 121 34 135 10 139Z',
    '1110':'M7 121L28 115 30 119 9 125ZM11 127L34 121Q30 128 36 132L13 140Q17 132 11 127ZM22 126L24 129 29 129 25 132 26 135 22 133 19 135 20 131 17 129 21 129Z',
    '1111':'M18 139C-1 127 13 120 18 127C24 118 35 129 18 139ZM29 127C17 121 28 111 34 118Q38 124 32 127L33 139 29 139Z'
  };

  function collage(t) {
    const [organic,warm,close,hold] = [...t.code].map(Number);
    const index = parseInt(t.code,2);
    const main = warm ? (hold ? '#e0708a' : '#d8483a') : '#1f3f8f';
    const accent = ['#e2a73b','#2f6b4f','#1d1a1a'][(index+close)%3];
    const [left,right,x,y] = (organic ? botanical : angular)[2*warm+hold];
    const shift = close ? 11 : 0;
    let seed = index+1;
    // 剪样只用绝对坐标对，连曲线控制点一起轻移，精度保留到 0.1。
    function cut(path,fill,dx=0,dy=0) {
      let i = 0;
      const d = path.replace(/-?\d+/g,n=>{
        seed = (Math.imul(seed,1664525)+1013904223)>>>0;
        return +n + (i++%2 ? dy : dx) + (seed%13-6)/10;
      });
      return `<path d="${d}" fill="#1d1a1a" opacity=".12" transform="translate(1 1.4)"/><path d="${d}" fill="${fill}"/>`;
    }
    const pair = cut(left,main,shift) + cut(right,accent,close ? -20 : 0);
    const scrap = hold ? cut('M-10 -4 5 -9 11 4 -6 7Z',accent,x+shift,y)
        + cut('M-3 0Q-2 -5 2 -2Q5 2 0 3L-2 2Z','#f4ecdf',x+shift,y)
      : cut('M103 22 119 8 126 18 114 26Z',accent);
    const icon = cut(corners[t.code],'#1d1a1a');
    const paper = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 120 150" role="img" aria-label="${esc(t.name+' · '+t.stamp)}" fill-rule="evenodd"`;
    const base = `<rect width="120" height="150" fill="#f4ecdf"/>${pair}`;
    // 分享图是一张 120×120 的方形卡：上部缩放放入竖幅剪纸，下方印出类型码。
    const standalone = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 120 120" role="img" aria-label="${esc(t.name+' · '+t.stamp)}" fill-rule="evenodd"><rect width="120" height="120" fill="#f4ecdf"/>`
      + `<svg x="28" y="5" width="64" height="80" viewBox="0 0 120 150" overflow="hidden">${base}${scrap}${icon}</svg>`
      + `<rect x="40" y="94.7" width="40" height=".6" fill="#963668"/>`
      + `<text x="60" y="109" font-family="ui-monospace,Menlo,monospace" font-weight="bold" font-size="11" letter-spacing="2" fill="#963668" text-anchor="middle">${t.code}</text></svg>`;
    return {standalone, page:`${paper} style="display:block;width:100%;height:auto;overflow:hidden">${base}${scrap}${icon}`};
  }
  const prints = new Map(types.map(t=>[t,collage(t)]));
  // 同一页可能同时出现图鉴、弹窗和两张相同的对照图。按位置隔离滤镜引用。
  function print(t,slot) {
    const id = 'lv-grain-'+slot+'-'+t.code;
    return prints.get(t).page+`<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="3"/></filter><rect width="120" height="150" opacity=".09" filter="url(#${id})"/></svg>`;
  }
  function share(rec) {
    const t = score(rec).type;
    return {name:t.name,code:t.code,tag:t.tag,line:t.description.match(/^.*?[。！？]/u)[0],
      img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(prints.get(t).standalone)};
  }

  let fresh = false;
  const shell = html => `<div class="lv-diary wrap">${html}</div>`;
  const atlasLink = () => `<a href="${home}/atlas">${L('翻翻剪贴本','Open Scrapbook')}</a>`;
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
      ${pair[0]===pair[1]?`<h3>${L('同一张剪贴画，档案卡上同一枚印章','Same collage, same stamp on your archive cards')}</h3>`:''}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center">
      ${pair.map((t,i)=>`<div style="padding:10px;border:1px dashed var(--rule);background:var(--card)">
        <div style="max-width:138px;margin:auto;background:#f4ecdf;outline:1px solid #f4ecdf">${print(t,i)}</div>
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
    return `<header class="lv-post"><div class="lv-imprint">${print(t,owner?'profile':'dialog')}</div><div>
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
    return `<button class="lv-ticket" data-love="${t.code}" aria-haspopup="dialog">${print(t,'ticket')}<b>${t.name}</b></button>`;
  }
  function notes(t,dialog=false) {
    const m = byCode.get(t.match.code);
    return `<p class="lv-letter">${esc(t.description)}</p>
      <h2>${L('你的长处','Your strengths')}</h2>
      <ul>${t.strengths.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <h2>${L('需要留意','Something to keep in mind')}</h2><p>${esc(t.watch)}</p>
      <h2>${L('最合拍','Top match')}</h2>
      <div class="lv-match">${dialog?`<div>${print(m,'match')}<b>${m.name}</b></div>`:ticket(m)}<p>${esc(t.match.reason)}</p></div>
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
      <h1>${L('剪贴本','Scrapbook')}</h1>
      <p>${L('行 ↓ 恋爱观 × 恋爱脑','Rows ↓ Outlook × Infatuation')}<br>${L('列 → 占有欲 × 执念','Columns → Possessiveness × Attachment')}</p>
      <p>${L('看剪纸也能读懂四项指数。直边代表务实，曲线代表浪漫。冷色是清醒，暖色是上头。两片纸留出空隙是松弛，叠在一起是独占。小纸片飘出页边是放得下，钉在原处是放不下。','Straight edges suggest a practical outlook, curves a romantic one. Cool paper means a clear head, warm paper a crush. Space between the pieces suggests ease, overlap suggests possessiveness. A drifting scrap means letting go, a pinned one means holding on.')}</p>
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
        <div class="lv-imprint">${print(r.type,'reveal')}</div>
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
