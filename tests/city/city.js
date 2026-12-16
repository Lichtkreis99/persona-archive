/* 第十五册 · 城市邮局 */
(function () {
  'use strict';
  const { questions: Q, cities, dims } = window.CITY_DATA;
  const { L, ctx: { esc } } = PA;
  const KEY = 'pa.city.progress', home = '#/v/city';
  const lead = '从等车时的十五分钟，到朋友来吃饭前的四小时，你会怎样用掉这些时间？选最像你平常做法的一项。每座城市借一幅生活场景讲一种性格，结果只供自我观察和朋友间聊天。';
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
  const score = rec => window.CityScore.evaluate(rec.answers);
  const first = rec => score(rec).ranking[0].city;
  function stamp(rec) {
    const c = first(rec);
    return {name:c.name,code:c.en};
  }

  // 图心以一百见方的局部坐标绘制。各城按定稿中的邮戳场景刻线。
  const circle = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const icons = {
    北京: ['M15 66V35H73V75M9 35L23 22H64L80 35ZM31 55V43H58V72M60 18L87 29L96 26M76 24L81 12M13 85H81M24 71L36 54L50 71H24M50 71L60 49H67M31 54H41',circle(24,71,11)+circle(60,71,11)],
    上海: ['M23 84V42H83V84M17 42V31H88V42M42 84V57H69V84M55 57V84M48 36L55 29L62 36L55 43ZM7 23L23 28L19 9L34 24L45 14L41 40L30 48L19 61L20 46L4 39L15 36Z'],
    广州: ['M10 55Q50 34 90 55V74Q50 96 10 74ZM10 55Q50 80 90 55M11 68Q50 88 89 68M17 57Q24 35 35 58ZM40 58Q50 31 60 58ZM65 58Q73 35 83 56ZM31 39Q19 27 33 18M71 38Q84 29 75 20M50 33C30 34 32 19 43 20C36 5 54 3 55 17C67 5 75 24 61 26Q71 42 50 33L47 41'],
    深圳: ['M6 62H55V23L71 14V63H78V35H89V65M62 31V52M28 64Q92 69 36 92M8 70Q64 74 25 86M10 33Q24 24 30 39Q33 24 45 24'],
    成都: ['M10 25L19 79M15 34H33V58M22 35V56M14 58H46V65H16M41 66L46 82M18 45H32M50 58Q71 49 92 58Q71 68 50 58ZM71 64V82M60 83H82M59 41Q71 66 83 41ZM57 41Q71 25 85 41M68 32H74'],
    重庆: ['M4 66H96M9 66Q37 23 67 66M18 57V75M37 45V66M56 54V76M12 82Q25 76 38 82T66 82M44 41H55V32H67V23H79M55 22L67 14L79 22ZM67 39L80 30L93 39ZM68 66V56H78V48H88V39'],
    西安: ['M10 76V46H20V54H31V46H42V54H57V46H69V54H80V46H90V76H68V69A18 18 0 0 0 32 69V76ZM29 46V30H71V46M20 30Q38 27 50 10Q62 27 80 30ZM40 33V43M60 33V43M38 75A12 12 0 0 1 62 75Z'],
    杭州: ['M4 60Q50 14 96 60H73A23 19 0 0 0 27 60ZM27 65A23 17 0 0 0 73 65M8 66H91M28 73H58M20 1Q7 20 17 37M30 0Q15 16 26 29M40 1Q25 8 36 19M50 32V22M27 39L24 31M75 40L79 32'],
    长沙: ['M49 13Q60 1 73 9Q64 21 49 13ZM24 86L60 41M28 66L39 50L55 61L43 76ZM44 44L56 30L71 40L60 55ZM27 41V24L42 20V35',circle(50,53,39)+circle(23,42,4)+circle(38,36,4)],
    武汉: ['M9 65H57M17 65V52H49V65M9 52Q23 50 33 39Q43 50 57 52ZM20 44V34H46V44M14 34Q25 31 33 18Q41 31 52 34ZM33 18V10M58 62H97L89 70H66ZM74 61V39L90 55H74M10 74Q20 70 30 74T50 74M17 81Q27 77 37 81T57 81T77 81M38 88Q48 84 58 88T78 88'],
    哈尔滨: ['M49 6V48M31 16L67 38M31 38L67 16M42 10L49 16L56 10M32 24L40 22L39 14M59 13L58 22L67 23M31 31L40 32L39 41M58 41L58 32L67 31M42 45L49 38L56 45M32 54L49 44L66 54ZM37 54L41 68H57L61 54M49 68V85M39 85H59M22 70L25 75M29 79L32 84M74 68L71 73M68 80L65 85'],
    青岛: ['M8 63V46H49V64M3 46L27 25L54 46ZM16 44L29 31L39 44M19 62V53H30V62M56 57L104 49L96 59L65 65ZM76 52L69 10L97 46ZM58 53L66 26L71 51ZM6 70Q15 61 24 70T42 70T60 70T78 70T96 70M18 80Q27 71 36 80T54 80T72 80'],
    厦门: ['M-6 44Q31 54 52 12M17 44L13 28M31 38Q51 56 56 30ZM33 29L16 21L31 12L37 25L46 9L55 23L37 29L40 42ZM12 45L4 28L21 34ZM8 62H92M84 67L25 76L62 77L38 87M71 32Q78 25 85 32'],
    苏州: ['M25 25Q50 -9 75 25Q109 50 75 75Q50 109 25 75Q-9 50 25 25ZM25 69L35 51L30 39L50 29L55 42L47 51L58 69ZM62 69L65 26M71 63L77 38M64 37L56 26M64 47L75 33M73 55L83 47',circle(42,41,4)],
    大理: ['M1 58L24 31L39 49L59 19L95 58ZM15 42L24 46L29 38M48 36L59 42L67 30M10 68Q29 62 48 68T90 68M18 78Q36 72 54 78T81 78M39 23Q31 23 35 16Q38 11 45 14Q52 -1 64 12Q85 9 77 23Z'],
    拉萨: ['M4 50L24 24L49 49L75 21L96 49M4 58L30 43L46 55L70 38L96 55M50 67Q34 57 14 60L22 81Q38 79 50 87Q64 79 79 81L87 60Q67 57 50 67V87M26 73L33 66L42 74M58 73L75 68',circle(50,23,12)]
  };
  // 每个字沿圆弧旋转，避免同一页多枚邮戳共用路径编号。
  function arc(text,top) {
    const step = top ? 22 : 12;
    return Array.from(text,(ch,i) => {
      const angle = (i-(text.length-1)/2)*step*(top?1:-1);
      return `<text x="100" y="${top?32:181}" transform="rotate(${angle} 100 100)">${esc(ch)}</text>`;
    }).join('');
  }
  function seal(c) {
    const [path,extra=''] = icons[c.name];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 200 200" role="img" aria-label="${esc(c.name+' · '+c.stamp)}" color="#403783" style="display:block;max-width:100%;height:auto">
      <g fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      ${circle(100,100,96)}<g stroke-width="1.6">${circle(100,100,90)}${circle(100,100,62)}</g>
      <path d="M37 60Q14 91 33 132M163 60Q186 91 167 132" stroke-dasharray="1 7"/>
      <g transform="translate(50 50)"><path d="${path}"/>${extra}</g></g>
      <g fill="currentColor" font-weight="bold" text-anchor="middle"><g font-family="var(--serif,serif)" font-size="21">${arc(c.name,true)}</g>
      <g font-family="var(--mono,monospace)" font-size="18">${arc(c.en,false)}</g></g></svg>`;
  }
  const prints = new Map(cities.map(c=>[c,seal(c)]));
  const print = c => prints.get(c);
  function share(rec) {
    const c = first(rec);
    return {name:c.name,code:c.en,tag:c.tag,line:c.description.match(/^.*?[。！？]/u)[0],
      img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(print(c))};
  }

  let fresh = false;
  const shell = html => `<div class="ct wrap">${html}</div>`;
  const atlasLink = () => `<a href="${home}/atlas">${L('翻翻邮票册','Browse stamps')}</a>`;
  const heading = `<small>№ 15　/　${L('城市邮局','City Post')}</small>`;
  function intro(view,ctx) {
    const st = ctx.kv.get(KEY), resume = progress(st) && st.answers.length, me = ctx.db.me;
    view.innerHTML = shell(`<article class="ct-card">
      <header class="ct-front"><div>${heading}<h1>城市人格</h1>
      <h2>${L('你是哪座城','Which City Are You')}</h2></div><i class="ct-blank" aria-hidden="true"></i></header>
      <p class="ct-letter">${lead}</p>
      <small>${L('本馆原创 · 24 题 · 16 座城市','Archive original · 24 questions · 16 cities')}</small>
      <label>${L('姓名签','Name')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row"><button class="btn" id="ct-start">${L('开始测试','Start')}</button>
      ${resume ? `<button class="btn ghost" id="ct-resume">${L('继续上次进度','Resume')}</button>` : ''}${atlasLink()}</div></article>`);
    const input = view.querySelector('#sname'), start = view.querySelector('#ct-start');
    function begin(s) {
      if (!me.name && input?.value.trim()) { me.name = input.value.trim().slice(0,24); ctx.save(); }
      ctx.kv.set(KEY,s);
      fresh = false;
      location.hash = home+'/quiz';
    }
    start.addEventListener('click', () => begin({version:1,answers:'',step:0}));
    if (resume) view.querySelector('#ct-resume').addEventListener('click', () => begin(st));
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
      view.querySelector('#ct-next').disabled = false;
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
      ctx.saveResult('city',rec);
      ctx.kv.del(KEY);
      fresh = true;
      location.hash = home+'/result';
    }
    function draw() {
      const q = Q[s.step], n = pad(Math.min(s.step+1,Q.length));
      view.innerHTML = shell(`<article class="ct-card ct-quiz">
        <header>${heading}<small>${L('第 '+n+' / 24 封','Letter '+n+' / 24')}</small></header>
        <h1 tabindex="-1">${q ? esc(q.text) : L('24 封明信片已写好。','All 24 postcards are ready.')}</h1>
        ${q ? q.options.map((o,i) => `<button class="ct-option" data-answer="${i}" aria-pressed="${s.answers[s.step]===String(i)}"><kbd>${i+1}</kbd>${esc(o.text)}</button>`).join('') +
        `<small class="ct-hint">${L('1–4 选择 · ← → 翻页','1–4 to choose · ← → to turn pages')}</small>` :
        `<button id="ct-submit" class="btn">${L('揭晓我的城市','Reveal my city')}</button>`}
        <div class="btn-row"><button class="btn ghost" id="ct-prev" ${s.step ? '' : 'disabled'}>${L('上一题','Previous')}</button>
        ${q ? `<button class="btn ghost" id="ct-next" ${s.step<s.answers.length ? '' : 'disabled'}>${L('下一题','Next')}</button>` : ''}
        <a href="${home}">${L('暂存离开','Save and leave')}</a></div></article>`);
      view.querySelector('#ct-prev').addEventListener('click',()=>move(s.step-1));
      if (q) {
        view.querySelectorAll('[data-answer]').forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
        view.querySelector('#ct-next').addEventListener('click',()=>move(s.step+1));
      } else view.querySelector('#ct-submit').addEventListener('click',submit);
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

  // 这里只比较城市原型。以百分位整数求平方距离，最近与最远同距时均优先原表前项。
  function square(a,b) {
    return a.coords.reduce((s,x,i)=>s+Math.round((x-b.coords[i])*100)**2,0);
  }
  function related(c) {
    const others = cities.filter(x=>x!==c).map(city=>({city,d:square(c,city)}));
    const far = others.reduce((a,b)=>a.d>=b.d?a:b);
    others.sort((a,b)=>a.d-b.d);
    return [others[0].city,others[1].city,far.city];
  }

  // 对照页没有本册主题，图例与位置随刻度一起输出。两排标记在同一刻度上下分开。
  function scales(rows,labels) {
    const shape = ['●','◆'];
    return `<div style="font-size:14px;line-height:1.6">${labels.map((n,i)=>`<span style="display:inline-block;margin-right:16px;max-width:100%">${shape[i]} ${esc(n)}</span>`).join('')}
      ${dims.map((d,i)=>`<div style="margin:18px 0">
        <div style="display:flex;justify-content:space-between"><span>${d.negative}</span><b>${d.name}</b><span>${d.positive}</span></div>
        <div style="position:relative;margin:0 8px;height:36px;background:repeating-linear-gradient(90deg,var(--rule) 0 1px,transparent 1px 6.25%) center/100% 7px no-repeat,linear-gradient(var(--rule),var(--rule)) center/100% 1px no-repeat">
        ${rows.map((r,j)=>`<i title="${esc(labels[j])} · ${r[i]}" style="position:absolute;left:${(r[i]+1)*50}%;top:${j?21:4}px;width:11px;height:11px;transform:translateX(-50%) rotate(45deg);background:${j?'var(--mute)':'var(--ink)'};border-radius:${j?0:50}%"></i>`).join('')}</div>
        <div style="text-align:center;font:12px var(--mono)">${rows.map((r,j)=>shape[j]+' '+r[i]).join('　')}</div>
      </div>`).join('')}</div>`;
  }
  function compare(a,b,names) {
    const rows = [score(a),score(b)], pair = rows.map(r=>r.ranking[0].city);
    const labels = [names.me,names.them];
    const similarity = Math.round(100*(1-Math.sqrt(square(...pair))/100/(2*Math.sqrt(dims.length))));
    const gaps = dims.map((_,i)=>Math.abs(rows[0].scores[i]-rows[1].scores[i]));
    const list = n => dims.filter((_,i)=>gaps[i]===n).map(d=>d.name).join(L('、',', '));
    return `<div style="overflow-wrap:anywhere">
      ${pair[0]===pair[1]?`<h3>${L('寄自同一座城','Sent from the same city')}</h3>`:''}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center">
      ${pair.map((c,i)=>`<div style="padding:10px;border:1px solid var(--rule);border-top:5px double var(--rule);background:var(--card)">
        <div style="max-width:144px;margin:auto;background:#fff7e6">${print(c)}</div>
        <b>${c.name}</b><div style="border-top:1px dashed var(--rule)">${esc(labels[i])}</div></div>`).join('')}</div>
      <p>${L('城市相似度','City similarity')} ${similarity}%</p>
      <p>${L('最接近','Closest')} · ${list(Math.min(...gaps))}<br>${L('相差最远','Furthest apart')} · ${list(Math.max(...gaps))}</p>
      ${scales(rows.map(r=>r.scores),labels)}</div>`;
  }

  function postcard(c,owner,rec,r) {
    return `<header class="ct-post">
      <div class="ct-imprint">${print(c)}</div><div>
      <small>${r?L('寄自 '+c.name+' 的明信片','Postcard from '+esc(c.en)):L('城市档案','City file')}</small>
      <h1 tabindex="-1">${c.name} <span>${esc(c.en)}</span></h1>
      <h2>${esc(c.tag)}</h2>
      ${r ? `<p>${L('匹配度','Match')} <b>${r.match}%</b><br><small>${L('几何接近程度，不是概率','Geometric proximity, not probability')}</small></p>
      <div class="ct-by">${esc(owner.name||L('无名氏','Anonymous'))} · ${rec.date}</div>`:''}</div></header>`;
  }
  function notes(c,scores) {
    return `<p class="ct-letter">${esc(c.description)}</p>
      <h2>${L('这座城的日常','Daily life')}</h2>
      <ul>${c.daily.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <h2>${L('和你相处的人会说','What friends would say')}</h2>
      <blockquote>“${esc(c.quote)}”</blockquote>
      <h2>${L('六维刻度','Six dimensions')}</h2>
      ${scores?scales([scores,c.coords],[L('答卷','Answers'),c.name]):scales([c.coords],[c.name])}`;
  }
  function ticket(c,full=false) {
    return `<button class="ct-ticket" data-city="${cities.indexOf(c)}" aria-haspopup="dialog">
      ${print(c)}<b>${c.name}</b>${full?`<span>${esc(c.tag)}</span>`:''}</button>`;
  }
  function bindTickets(view,ctx) {
    let close;
    view.querySelectorAll('[data-city]').forEach(b=>b.addEventListener('click',()=>{
      close?.();
      const c = cities[b.dataset.city], [x,y,z] = related(c);
      close = ctx.modal(`<article class="ct">${postcard(c)}${notes(c)}
        <p>${L('相近城市','Closest cities')}　${x.name}、${y.name}</p>
        <p>${L('反差城市','Most different city')}　${z.name}</p>
        <button class="btn" data-close>${L('合上档案','Close')}</button></article>`,
        m=>m.querySelector('h1').focus({preventScroll:true}));
    }));
    ctx.onLeave(()=>close?.());
  }
  function atlas(view,ctx) {
    view.innerHTML = shell(`${heading}<h1>${L('邮票册','Stamp album')}</h1>
      <a href="${home}">${L('返回扉页','Back to cover')}</a>
      <div class="ct-grid">${cities.map(c=>ticket(c,true)).join('')}</div>`);
    bindTickets(view,ctx);
  }

  function reveal(view,ctx,c) {
    const media = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx.fx==='none' || media.matches) return;
    const host = view.querySelector('#ct-reveal'), report = view.querySelector('#ct-report');
    report.hidden = true;
    const count = ctx.fx==='lite' ? 5 : 10;
    host.innerHTML = `<div class="ct-show ${ctx.fx}">
      ${heading}
      <div class="ct-slot" aria-hidden="true"><div class="ct-strip" style="--count:${count}">
        ${Array.from({length:count},(_,i)=>`<div><i class="ct-blank"></i><small>№ 15 / ${pad(i+1)}</small></div>`).join('')}
        <div><div class="ct-landing">${print(c)}</div></div>
      </div></div>
      <h2 role="status">${c.name}</h2>
      <button class="btn ghost" id="ct-skip">${L('跳过动效，查看结果','Skip to result')}</button></div>`;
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
    view.querySelector('#ct-skip').addEventListener('click',open);
    media.addEventListener?.('change',changed);
    ctx.onLeave(clean);
  }
  function result(view,ctx,fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.city;
    if (!pack(rec)) { location.hash = home; return; }
    const r = score(rec), c = r.ranking[0].city, animate = fresh && !friend;
    fresh = false;
    view.innerHTML = shell(`<div id="ct-reveal"></div><article id="ct-report" class="ct-card">
      ${postcard(c,owner,rec,r)}${notes(c,r.scores)}
      <h2>${L('也像你的城市','Other close matches')}</h2>
      <div class="ct-pair">${ticket(r.ranking[1].city)}${ticket(r.ranking[2].city)}</div>
      <h2>${L('反差城市','Most different city')}</h2>
      <div class="ct-pair">${ticket(r.ranking[r.ranking.length-1].city)}</div>
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` :
        `<button class="btn" id="ct-share">${L('分享结果图','Share result')}</button>`}
        <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a>${atlasLink()}</div>
      </article>`);
    bindTickets(view,ctx);
    if (!friend) view.querySelector('#ct-share').addEventListener('click',ctx.openShare);
    if (animate) reveal(view,ctx,c);
  }

  PA.register({
    id:'city', no:'15', title:'城市人格', sub:L('你是哪座城','Which City Are You'),
    desc:lead.split('？')[0]+'？', meta:L('24 题 · 16 座城市','24 questions · 16 cities'),
    color:'#403783', ready:true, pack, unpack, stamp, share, compare,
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
