/* 第十七册 · 动物塑 */
(function () {
  'use strict';
  const D = window.DONGWUSU_DATA;
  const {quizData:Q, scoreMap, dimensionKeys, maxPerDim, animalArchetypes:animals} = D;
  const { L, ctx: { esc } } = PA;
  const KEY = 'pa.dongwusu.progress', cover = '#/v/dongwusu', home = cover+'/cinema';
  const W = window.DONGWUSU_WILD;
  const ids = Object.keys(animals);
  const pad = n => String(n).padStart(2,'0');
  const prefix = a => typeof a === 'string' && /^[A-D]{0,60}$/.test(a);
  function validDate(date) {
    if (typeof date !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const time = Date.parse(date+'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === date;
  }
  function slot(m,answers,date) {
    const ok = m==='c' ? prefix(answers) && answers.length===Q.length :
      m==='w' && W && W.prefix(answers) && answers.length===W.questions.length;
    return ok && validDate(date) ? {m,answers,date} : null;
  }
  // 两槽各自带日期，外壳只读顶层最新日期。旧档只有 answers 和 date。
  function record(c,w) {
    if (!c && !w) return null;
    return {date:!w || c?.date>w.date ? c.date : w.date,c,w};
  }
  function readSlot(x,m) {
    return x?.m===m && !Array.isArray(x) ? slot(m,x.answers,x.date) : null;
  }
  function read(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
    if (!('c' in r || 'w' in r || 'm' in r)) return record(slot('c',r.answers,r.date),null);
    const c = readSlot(r.c,'c'), w = readSlot(r.w,'w');
    if ((!c && r.c!==null) || (!w && r.w!==null)) return null;
    const rec = record(c,w);
    return rec?.date===r.date ? rec : null;
  }
  const cinema = r=>read(r)?.c;
  function pack(r) {
    const rec = read(r);
    const encode = x=>x && [x.m,x.answers,x.date];
    return rec && [2,encode(rec.c),encode(rec.w)];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a.length!==3) return null;
    if (a[0]===1) return record(slot('c',a[1],a[2]),null);
    if (a[0]!==2) return null;
    const decode = (x,m)=>Array.isArray(x) && x.length===3 && x[0]===m && slot(m,x[1],x[2]);
    const c = decode(a[1],'c'), w = decode(a[2],'w');
    if ((!c && a[1]!==null) || (!w && a[2]!==null)) return null;
    return record(c||null,w||null);
  }
  function progress(s,mode) {
    return s?.version === 1 && (mode ? mode.prefix : prefix)(s.answers) &&
      Number.isInteger(s.step) && s.step >= 0 && s.step <= s.answers.length;
  }
  // 结果页分享跟随当前玩法。档案卡默认显示较新的一枚，同日优先野外。
  function useWild(rec) {
    if (!rec?.w || !rec.c) return !!rec?.w;
    if (location.hash===home+'/result' || location.hash===cover+'/result') return false;
    return location.hash===W.home+'/result' || rec.date===rec.w.date;
  }
  function initScores() {
    return dimensionKeys.map(()=>0);
  }
  function l2Normalize(vec) {
    const norm = Math.sqrt(vec.reduce((sum,x)=>sum+x**2,0)) || 1;
    return vec.map(x=>x/norm);
  }
  // 原型固定，预先按原站维度顺序归一化。
  const vectors = ids.map(name=>l2Normalize(dimensionKeys.map(k=>animals[name].vector[k])));
  function showResult(answers) {
    const scores = initScores();
    for (let i=0; i<answers.length && i<Q.length; i++) {
      const row = scoreMap[i]?.[answers[i]];
      if (!row) continue;
      for (let j=0; j<scores.length; j++) scores[j] += row[dimensionKeys[j]] || 0;
    }
    const userN = l2Normalize(scores.map((v,j)=>v/(maxPerDim[dimensionKeys[j]]||1)));
    const top = [];
    ids.forEach((name,i)=>{
      const dot = vectors[i].reduce((sum,x,j)=>sum+userN[j]*x,0);
      // 严格大于才插到前面，并列保持原表次序。
      let pos = 0;
      while (pos<top.length && !(dot>top[pos].dot)) pos++;
      if (pos<3) {
        top.splice(pos,0,{name,dot});
        if (top.length>3) top.pop();
      }
    });
    return top;
  }

  // 海报分色、剪影与留白细节，画面局部坐标为一百见方。
  const art = {
    狗:['c45836','M19 48L8 62Q3 14 33 23Q55 13 69 37L94 44L85 62L64 66L73 91H20L30 59Z','M24 28Q45 21 32 57Q15 70 24 28M54 38h6v5h-6Z'],
    猫:['397570','M17 11L39 29H61L83 11L80 57Q78 69 65 74L77 92H23L35 74Q20 68 20 57Z','M26 44L44 50Q32 59 26 44M74 44L56 50Q68 59 74 44M46 59H54L50 64Z'],
    狼:['536083','M9 90L25 61L11 66L30 43L20 12L47 28L68 6L65 32L93 47L77 62L58 59L76 93L52 79L48 94Z','M48 34L64 40L56 43ZM35 53L54 66L46 82Z'],
    狐:['d57132','M7 10L41 31H59L93 10L79 48L93 55L50 91L7 55L21 48Z','M13 54L39 55L50 82L61 55L87 54L50 85ZM26 42L43 48L37 50ZM74 42L57 48L63 50Z'],
    狮:['a13e30','M50 4L82 15L96 48L80 80L50 98L20 80L4 48L18 15Z','M24 26L37 32H63L76 26L70 60L50 82L30 60ZM31 42L46 46L42 50ZM69 42L54 46L58 50ZM42 57H58L50 66Z'],
    熊:['925042','M18 37C-2 17 26 3 35 23Q50 17 65 23C74 3 102 17 82 37Q106 90 50 90Q-6 90 18 37','M30 46h6v6h-6ZM64 46h6v6h-6ZM31 71Q50 34 69 71Q50 92 31 71M42 63H58L50 71Z'],
    兔:['a8536d','M36 50C-9 4 25-23 47 44H55C66-20 99 0 66 50Q100 91 50 92Q0 91 36 50','M29 13L44 45L39 43ZM76 12L59 44L64 43ZM35 65h5v6h-5ZM60 65h5v6h-5ZM46 75h8l-4 4Z'],
    仓鼠:['bb753a','M17 47C-4 17 25 7 34 28Q50 21 66 28C75 7 104 17 83 47C134 103-34 103 17 47','M18 61Q41 55 46 79Q20 81 18 61M82 61Q59 55 54 79Q80 81 82 61M30 44h7v7h-7ZM63 44h7v7h-7ZM45 55H55L50 60Z'],
    天鹅:['58778b','M5 46Q30 64 54 57Q74 56 70 42C51 3 88 1 89 21L99 28L81 25C58 13 96 53 89 69Q80 94 28 82Z','M17 56Q48 74 64 62Q46 82 17 56'],
    鹿:['55754e','M36 53L12 39L20 56L36 62L44 89H56L64 62L80 56L88 39L64 53L70 37L91 24L94 7L86 21L74 28L78 3L69 23L61 12L66 32L57 47H43L34 32L39 12L31 23L22 3L26 28L14 21L6 7L9 24L30 37Z','M38 60L47 65L43 68ZM62 60L53 65L57 68ZM45 81H55L50 86Z'],
    鹰:['a34c29','M4 88L25 39Q41 4 73 32Q97 32 95 60L84 51L66 58L78 83L50 71L54 91L29 78Z','M41 32L71 38L58 46ZM69 41Q87 33 92 51L84 46L67 51Z'],
    乌鸦:['66527a','M8 95L26 43Q38 7 69 30L98 48L68 46L60 66L68 85L38 75Z','M52 32h6v5h-6ZM19 80L41 49L32 71Z'],
    水豚:['9e653f','M9 80L20 34Q13 11 33 26Q47 15 59 30L81 35L94 58Q98 74 78 75H61L64 86Z','M46 40L59 42Q52 47 46 40M75 48L86 47L90 57L79 54ZM66 65H89L74 68Z'],
    鲸:['285c79','M3 47Q47 21 65 57Q81 65 83 39Q64 37 67 18L85 30L99 13Q102 34 89 39Q84 98 18 80Q3 76 3 47','M9 66Q30 78 55 67Q32 84 9 66M40 54h5v5h-5ZM21 32L9 14L21 19L28 5L31 22L42 14L31 32Z'],
    鹦鹉:['b23832','M9 97L25 35C29 3 76 3 77 30Q100 42 79 65L75 49L58 45L62 70L42 91L45 73Z','M40 32Q45 10 69 27L55 47ZM49 29h7v7h-7ZM22 76L34 42L43 55Z'],
    章鱼:['71457b','M29 49C4-5 96-5 71 49Q77 68 98 53Q91 78 67 62Q75 84 95 77Q75 98 58 65L64 93L50 72L36 93L42 65Q25 98 5 77Q25 84 33 62Q9 78 2 53Q23 68 29 49','M32 39L45 46Q33 53 32 39M68 39L55 46Q67 53 68 39'],
    鲨鱼:['396274','M2 57L35 39L36 13L56 38L79 49L98 22L91 53L98 74L79 61L57 68L45 88L42 69L15 66L28 60Z','M18 52h5v4h-5ZM32 48L36 61V46ZM39 46L43 60V44Z'],
    海豚:['23827f','M1 57L14 48Q24 26 51 30L70 15L66 35Q89 46 86 76L99 89L82 84L68 93L79 75Q67 51 47 54L34 72L35 55Z','M21 45h5v5h-5ZM50 38Q73 35 81 60Q66 42 50 38'],
    浣熊:['626682','M14 42L10 15L37 27H63L90 15L86 42L97 62L50 91L3 62Z','M10 60L33 35L50 49L67 35L90 60L50 81ZM19 56L37 45L46 59L31 65ZM81 56L63 45L54 59L69 65ZM44 70H56L50 76Z'],
    猫鼬:['aa6630','M32 94L39 53Q19 40 27 30Q31 26 36 30Q49 8 68 28L77 39L92 43L79 54L61 57L73 94Z','M47 36Q59 23 68 39L56 46ZM55 35h5v5h-5ZM45 55L56 60L63 89H49Z']
  };
  function poster(name) {
    const [color,shape,detail] = art[name];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 150 200" role="img" aria-label="${name}" style="display:block;width:100%;height:auto">
      <rect width="150" height="200" fill="#${color}"/>
      <path fill="#171526" opacity=".3" d="M0 0L75 94L150 0V200H0Z"/>
      <rect x="6" y="6" width="138" height="188" fill="none" stroke="#ffe6aa"/>
      <circle cx="75" cy="69" r="52" fill="#ffe6aa"/>
      <g transform="translate(25 19)"><path fill="#171526" d="${shape}"/><path fill="#ffe6aa" fill-rule="evenodd" d="${detail}"/></g>
      <g fill="#fff3cf" text-anchor="middle"><text x="75" y="158" font-family="serif" font-size="31" font-weight="bold">${name}</text>
      <text x="75" y="181" font-family="monospace" font-size="13" letter-spacing="2">${animals[name].code.toUpperCase()}</text></g></svg>`;
  }
  // 场景按文件名列出，第一幕供海报墙和小票使用。章的文件名与动物名相同。
  const redraw = (zh,en)=>L('画面据'+zh+'重绘','Redrawn from '+en);
  const films = {
    狗:{scenes:['狗'],brand:'京东',credit:redraw('德鲁比系列动画','the Droopy cartoons')},
    猫:{scenes:['猫-就这','猫-急了'],brand:'猫眼电影',credit:redraw('《猫和老鼠》','Tom and Jerry')},
    狼:{scenes:['狼'],brand:'七匹狼',credit:redraw('《喜羊羊与灰太狼》','Pleasant Goat and Big Big Wolf')},
    狐:{scenes:['狐'],brand:'火狐浏览器',credit:redraw('绘本《阿狸·尾巴》封面','the cover of the picture book Ali’s Tail')},
    狮:{scenes:['狮'],brand:'标致',credit:redraw('《雄狮少年》(2021) 海报','the I Am What I Am (2021) poster')},
    熊:{scenes:['熊'],brand:'百度',credit:redraw('《熊出没》','Boonie Bears')},
    兔:{scenes:['兔'],brand:'大白兔',credit:redraw('《疯狂动物城》','Zootopia')},
    仓鼠:{scenes:['仓鼠'],brand:'三只松鼠',credit:redraw('《冰河世纪》(2002) 预告海报','the Ice Age (2002) teaser poster')},
    天鹅:{scenes:['天鹅'],brand:'施华洛世奇',credit:redraw('芭蕾舞剧《天鹅湖》','the ballet Swan Lake')},
    鹿:{scenes:['鹿'],brand:'瑞幸咖啡',credit:redraw('《九色鹿》(1981)','A Deer of Nine Colors (1981)')},
    鹰:{scenes:['鹰'],brand:'神盾局',credit:redraw('《智取威虎山》(2014)','The Taking of Tiger Mountain (2014)')},
    乌鸦:{scenes:['乌鸦'],brand:'金沙太阳神鸟',credit:redraw('《火影忍者》','Naruto')},
    水豚:{scenes:['水豚'],brand:null,credit:L('写实速写','Realistic sketch')},
    鲸:{scenes:['鲸'],brand:'DeepSeek',credit:redraw('《阿凡达：水之道》(2022)','Avatar: The Way of Water (2022)')},
    鹦鹉:{scenes:['鹦鹉'],brand:'有道翻译官',credit:redraw('《宝可梦》聒噪鸟','Chatot from Pokémon')},
    章鱼:{scenes:['章鱼'],brand:'九头蛇',credit:L('原创构图，取自克拉肯传说','Original composition inspired by the legend of the Kraken')},
    鲨鱼:{scenes:['鲨鱼'],brand:'斗鱼',credit:redraw('《巨齿鲨》(2018) 海报','the poster for The Meg (2018)')},
    海豚:{scenes:['海豚'],brand:'携程',credit:redraw('游戏《我的世界》','the game Minecraft')},
    浣熊:{scenes:['浣熊'],brand:'商汤小浣熊',credit:L('原创场景，角色出自漫威','Original scene featuring a Marvel character')},
    猫鼬:{scenes:['猫鼬'],brand:null,credit:L('写实速写','Realistic sketch')}
  };
  function ticketNumber(answers) {
    let n = 0;
    for (const c of answers) n = (Math.imul(n,31)+c.charCodeAt(0))>>>0;
    return n;
  }
  const assetUrl = path=>esc(PA.ctx.asset?.(path) || path);
  function print(name,number=0) {
    const {scenes,credit} = films[name];
    const scene = scenes.length && scenes[number % scenes.length];
    const url = animals[name].poster || (scene && `assets/img/cinema/scene/${scene}.webp`);
    return url ? `<img src="${assetUrl(url)}" class="dw-scene" loading="lazy" width="600" height="800" alt="${esc(name+' · '+credit)}">` : poster(name);
  }
  function collab(name) {
    const {brand} = films[name];
    if (!brand) return '';
    const label = L('本场联名','Featuring')+' · '+brand;
    return `<div class="dw-collab" role="img" aria-label="${label}">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="dw-arc" d="M60 102a42 42 0 1 1 0-84a42 42 0 1 1 0 84"/></defs>
        <g fill="none" stroke="currentColor">
          <circle cx="60" cy="60" r="57" stroke-width="2.5" stroke-dasharray="81 1 39 2 152 1 83"/>
          <circle cx="60" cy="60" r="54.5" opacity=".65"/>
          <circle cx="60" cy="60" r="37" stroke-width="1.5"/>
        </g>
        <text fill="currentColor" text-anchor="middle" font-size="13" font-weight="bold" letter-spacing="2"><textPath href="#dw-arc" startOffset="50%">${label}</textPath></text>
        <path fill="currentColor" d="M60 100l5 6-5 6-5-6zM40 101l10 3-10-1zM80 101l-10 3 10-1z"/>
      </svg>
      <img src="${assetUrl('assets/img/cinema/stamp/'+name+'.webp')}" alt="">
    </div>`;
  }
  function ticketHead(winner,owner,rec) {
    const c = winner.name, number = ticketNumber(rec.answers);
    const seat = String.fromCharCode(65+(number>>>8)%12)+pad(1+(number>>>16)%24);
    return `<header class="dw-result">
      <div class="dw-print">${print(c,number)}${collab(c)}</div>
      <div class="dw-face">
        ${heading}
        <h1 tabindex="-1">${c}</h1>
        <b>${L('相似度','Similarity')} · ${Math.round(winner.dot*100)}%</b>
        <div class="dw-admit">${esc(owner.name||L('无名氏','Anonymous'))}<time>${rec.date}</time></div>
        <div class="dw-seat">${L('座位','Seat')} ${seat}</div>
        <small class="dw-credit">${esc(films[c].credit)}</small>
      </div>
    </header>`;
  }
  function stamp(rec) {
    const r = read(rec);
    if (useWild(r)) return W.stamp(r.w);
    const c = r?.c;
    if (!c) return {name:'—',code:''};
    const [{name}] = showResult(c.answers);
    return {name,code:animals[name].code};
  }
  function share(rec) {
    const r = read(rec);
    if (useWild(r)) return W.share(r.w);
    const {name,code} = stamp(rec);
    if (!animals[name]) return {name,code};
    const [tag,line] = animals[name].desc.match(/[^。！？]+[。！？]/g);
    return {name,code,tag,line,img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(poster(name))};
  }
  D.engine = {showResult,poster,films};
  let fresh = false;
  const shell = html => `<div class="dw wrap">${html}</div>`;
  const atlasLink = () => `<a href="${home}/atlas">${L('看看海报墙','Poster wall')}</a>`;
  const heading = `<small>№ 17　/　${L('午夜放映厅','Midnight Cinema')}</small>`;
  function titlePage(view) {
    view.innerHTML = shell(`<article class="dw-card dw-title">
      <small>№ 17</small><h1>动物塑</h1>
      <p>${L('从银幕到野外，看看哪种动物最像你。','From the screen to the wild, discover which animal resembles you.')}</p>
      <div class="dw-chapters">
        <a class="dw-chapter" href="${home}">
          <small>01 <span aria-hidden="true">→</span></small><h2>${L('放映厅','Cinema')}</h2>
          <span>${L('60 题 · 20 种动物 · 旧版移植','60 questions · 20 animals · Adaptation')}</span>
        </a>
        ${W ? W.chapter : `<div class="dw-chapter" role="link" aria-disabled="true">
          <small>02</small><h2>${L('野外档案','Field Notes')}</h2>
          <span>${L('原创 · 野外数据 · 筹备中','Original · Field data · Coming soon')}</span>
        </div>`}
      </div></article>`);
  }
  function intro(view,ctx,mode) {
    const key = mode?.key || KEY, path = mode?.home || home;
    const st = ctx.kv.get(key), resume = progress(st,mode) && st.answers.length, me = ctx.db.me;
    if (mode) view.innerHTML = mode.intro(me,resume,read(me.results.dongwusu)?.w);
    else view.innerHTML = shell(`<article class="dw-card">
      <a href="${cover}">${L("← 动物塑","← Back to volume")}</a>
      <header class="dw-front"><div>${heading}<h1>动物塑</h1>
      <h2>${L('你的动物塑形象','Which Animal Are You')}</h2></div>
      <div class="dw-stub">★<strong>60</strong>${L('题','Q')}<i></i>№ 017</div></header>
      <p>${L('凭票入场。每场从四张座位票中选一张，看看最后亮起的是哪张动物海报。','Choose one of four tickets per scene to reveal your animal poster. Questions and descriptions are in Chinese.')}</p>
      <label>${L('姓名签','Name')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row"><button class="btn" id="dw-start">${L('开始测试','Start')}</button>
      ${resume ? `<button class="btn ghost" id="dw-resume">${L('继续上次进度','Resume')}</button>` : ''}${atlasLink()}</div><small><a href="https://jasnode.github.io/Animal-sculpture/">${L("动物塑测试旧版","Original quiz")}</a> · 茉灵智库 · ${L("题目来源","Questions by")} @珊瑚鲤鱼 · ${L('公益，禁止商用','Public benefit only, no commercial use')}</small></article>`);
    const input = view.querySelector('#sname'), start = view.querySelector('#dw-start');
    function begin(s) {
      if (!me.name && input?.value.trim()) { me.name = input.value.trim().slice(0,24); ctx.save(); }
      ctx.kv.set(key,s);
      fresh = false;
      location.hash = path+'/quiz';
    }
    start.addEventListener('click', () => begin({version:1,answers:'',step:0}));
    if (resume) view.querySelector('#dw-resume').addEventListener('click', () => begin(st));
    input?.addEventListener('keydown', e => { if (!e.isComposing && e.key === 'Enter') start.click(); });
  }

  function quiz(view,ctx,mode) {
    const keyId = mode?.key || KEY, path = mode?.home || home;
    const questions = mode?.questions || Q, wrap = mode?.shell || shell;
    const s = ctx.kv.get(keyId);
    if (!progress(s,mode)) { location.hash = path; return; }
    let timer, stopped = false;
    function move(step) {
      if (stopped || step < 0 || step > s.answers.length) return;
      clearTimeout(timer);
      s.step = step;
      ctx.kv.set(keyId,s);
      draw();
      window.scrollTo(0,0);
    }
    function choose(i) {
      if (stopped || !questions[s.step]) return;
      clearTimeout(timer);
      s.answers = s.answers.slice(0,s.step)+i+s.answers.slice(s.step+1);
      ctx.kv.set(keyId,s);
      view.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(i===b.dataset.answer)));
      view.querySelector('#dw-next').disabled = false;
      timer = setTimeout(()=>move(s.step+1),ctx.ADVANCE_MS);
    }
    function key(e) {
      if (stopped || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
          e.target?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (/^[1-4a-d]$/i.test(e.key)) { e.preventDefault(); const i = 'ABCD'.indexOf('ABCD'[+e.key-1] || e.key.toUpperCase()); choose(mode ? String(i) : 'ABCD'[i]); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); move(s.step + (e.key === 'ArrowLeft' ? -1 : 1));
      }
    }
    function submit() {
      const current = slot(mode?'w':'c',s.answers,ctx.today());
      if (stopped || !current) return;
      const old = read(ctx.db.me.results.dongwusu);
      const rec = mode ? record(old?.c || null,current) : record(current,old?.w || null);
      stopped = true;
      ctx.saveResult('dongwusu',rec);
      ctx.kv.del(keyId);
      fresh = current.m;
      location.hash = path+'/result';
    }
    function draw() {
      const q = questions[s.step], n = pad(Math.min(s.step+1,questions.length));
      view.innerHTML = wrap(`<article class="dw-card dw-quiz">
        <header>${mode?.heading || heading}<small>${mode ? L('第 '+n+' / 24 题','Question '+n+' / 24') : L('第 '+n+' / 60 场','Scene '+n+' / 60')}</small></header><progress max="${questions.length}" value="${s.step}" aria-label="${L('进度','Progress')}"></progress>
        <h1 tabindex="-1">${q ? esc(q.question) : mode ? L('24 题已完成。','All 24 questions are complete.') : L('60 场已放映完毕。','All 60 scenes are complete.')}</h1>
        ${q ? Object.entries(q.options).map(([i,o]) => `<button class="dw-option" data-answer="${i}" aria-pressed="${s.answers[s.step]===i}"><kbd>${mode ? 'ABCD'[i] : i}</kbd>${esc(o)}</button>`).join('') +
        `<small class="dw-hint">${L('1–4 / A–D 选择 · ← → 翻页','1–4 / A–D to choose · ← → to turn pages')}</small>` :
        `<button id="dw-submit" class="btn">${mode ? L('揭晓野外档案','Reveal field notes') : L('揭晓我的海报','Reveal my poster')}</button>`}
        <div class="btn-row"><button class="btn ghost" id="dw-prev" ${s.step ? '' : 'disabled'}>${L('上一题','Previous')}</button>
        ${q ? `<button class="btn ghost" id="dw-next" ${s.step<s.answers.length ? '' : 'disabled'}>${L('下一题','Next')}</button>` : ''}
        <a href="${path}">${L('暂存离开','Save and leave')}</a></div></article>`);
      view.querySelector('#dw-prev').addEventListener('click',()=>move(s.step-1));
      if (q) {
        view.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.answer)));
        view.querySelector('#dw-next').addEventListener('click',()=>move(s.step+1));
      } else view.querySelector('#dw-submit').addEventListener('click',submit);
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

  const note = `<small style="font-size:13px">${L('原站只给出第一名，以下为按同一算法排出的其余名次','The original shows only the winner. Other places follow the same scoring method.')}</small>`;
  function compare(a,b,names) {
    const left = read(a), right = read(b);
    if (!left || !right) return '';
    const wild = left.w && right.w ? W.compare(left.w,right.w,names) : '';
    if (!left.c || !right.c) return wild || L('还没有共同完成的玩法。','No shared quiz yet.');
    const pair = [left.c,right.c];
    const rows = pair.map(r=>showResult(r.answers).map(x=>x.name));
    const common = rows[0].filter(n=>rows[1].includes(n));
    return wild + `<div style="overflow-wrap:anywhere;text-align:center">
      ${rows[0][0]===rows[1][0]?`<h3>${L('同一部片','Same film')}</h3>`:''}
      ${note}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0">
      ${rows.map((r,i)=>`<div><div style="max-width:160px;margin:auto">${print(r[0])}</div>
        <b>${esc(i?names.them:names.me)}</b><div>${L('前三名','Top three')}</div>${r.join(' · ')}</div>`).join('')}</div>
      ${L('重叠','In common')} · ${common.join('、')||L('无','None')}</div>`;
  }
  function ticket(name) {
    return `<button class="dw-frame" aria-haspopup="dialog" data-animal="${name}">${print(name)}<b>${name}</b></button>`;
  }
  function bindTickets(view,ctx) {
    let close;
    view.querySelectorAll('[data-animal]').forEach(b=>b.addEventListener('click',()=>{
      close?.();
      const n = b.dataset.animal;
      close = ctx.modal(`<article class="dw"><div class="dw-print">${print(n)}</div>
        <h1 tabindex="-1">${n}</h1><p>${esc(animals[n].desc)}</p>
        <button class="btn" data-close>${L('关闭','Close')}</button></article>`,
        m=>m.querySelector('h1').focus({preventScroll:true}));
    }));
    ctx.onLeave(()=>close?.());
  }
  function atlas(view,ctx) {
    view.innerHTML = shell(`${heading}<h1>${L('海报墙','Poster wall')}</h1>
      <a href="${home}">${L('返回扉页','Back to cover')}</a>
      <div class="dw-grid">${ids.map(ticket).join('')}</div>`);
    bindTickets(view,ctx);
  }
  function reveal(view,ctx,c,answers) {
    const media = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx.fx==='none' || media.matches) return;
    const host = view.querySelector('#dw-reveal'), report = view.querySelector('#dw-report');
    report.hidden = true;
    const frames = ids.filter(n=>n!==c).slice(0,ctx.fx==='lite'?4:9);
    host.innerHTML = `<div class="dw-show">
      <div class="dw-slot" aria-hidden="true"><div class="dw-strip" style="--count:${frames.length}">
        ${frames.map(n=>poster(n)).join('')}${print(c,ticketNumber(answers))}</div></div>
      <button class="btn ghost" id="dw-skip">${L('跳过动效，查看结果','Skip to result')}</button></div>`;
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
    view.querySelector('#dw-skip').addEventListener('click',open);
    media.addEventListener?.('change',changed);
    ctx.onLeave(clean);
  }
  function result(view,ctx,fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = cinema(owner.results.dongwusu);
    if (!rec) { location.hash = home; return; }
    const [winner,second,third] = showResult(rec.answers), c = winner.name, animate = fresh==='c' && !friend;
    // 外壳的邀请提示只识别 /result。子路径在报告中提供同一入口。
    const invite = !friend && ctx.kv.get('pa.invite');
    const peer = friend || (invite?.v==='dongwusu' && ctx.friend(invite.fid));
    const canCompare = peer && cinema(ctx.db.me.results.dongwusu) && cinema(peer.results.dongwusu);
    const compareLink = canCompare ? `<a class="btn" href="#/friend/${encodeURIComponent(fid || invite.fid)}">${friend ? L('与我对照','Compare with me') : L('去看对照','View comparison')}</a>` : '';
    fresh = false;
    view.innerHTML = shell(`<div id="dw-reveal"></div><article id="dw-report" class="dw-card">
      ${ticketHead(winner,owner,rec)}
      <p>${esc(animals[c].desc)}</p><h2>${L('也有几分像','Other close matches')}</h2>
      ${note}<div class="dw-pair">${ticket(second.name)}${ticket(third.name)}</div>
      <div class="btn-row">${compareLink}${read(owner.results.dongwusu)?.w ? W.resultLink(fid) : ''}${friend ? '' :
        `<button class="btn" id="dw-share">${L('分享结果图','Share result')}</button>`}
        <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a>${atlasLink()}</div>
      </article>
      <footer class="dw-disclaimer">${L('联名章为本馆的致敬玩法，标志归各自权利人所有，非官方合作；场景为据原作重绘的钢笔速写。',
        'The stamps are a tribute from the archive. Logos belong to their respective owners. There is no official partnership. The scenes are pen sketches redrawn from the original works.')}</footer>`);
    bindTickets(view,ctx);
    if (!friend) view.querySelector('#dw-share').addEventListener('click',()=>{
      // 外壳同步按旧路径识别单册分享。临时替换当前项，不触发 hashchange 或新增历史。
      if (!ctx.db.me.name) return ctx.openShare();
      const hash = location.hash;
      history.replaceState(history.state,'',cover+'/result');
      try { ctx.openShare(); }
      finally { if (location.hash===cover+'/result') history.replaceState(history.state,'',hash); }
    });
    if (animate) reveal(view,ctx,c,rec.answers);
  }

  PA.register({
    id:'dongwusu', no:'17', title:'动物塑', sub:L('你的动物塑形象','Which Animal Are You'),
    desc:L('午夜场开映，哪一种动物会登上你的海报？','Which animal will star in your midnight screening?'),
    meta:L('60 题 · 20 种动物','60 questions · 20 animals'),
    color:'#164bc2', ready:true, pack, unpack, stamp, share, compare,
    route(view,parts,ctx) {
      // 外壳只有一个清理槽，弹窗与揭晓可以同时注册清理。
      const tasks = [], local = Object.create(ctx);
      local.onLeave = fn=>tasks.push(fn);
      ctx.onLeave(()=>{
        view.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
        tasks.forEach(fn=>fn());
      });
      if (['quiz','result','atlas'].includes(parts[0])) {
        const owner = parts[2] ? ctx.friend(parts[2]) : ctx.db.me;
        const rec = parts[0]==='result' && read(owner?.results.dongwusu);
        const wild = rec && rec.w && rec.date===rec.w.date;
        history.replaceState(history.state,'',(wild ? W.home : home)+'/'+parts.map(encodeURIComponent).join('/'));
        parts = [wild ? 'wild' : 'cinema',...parts];
      }
      if (parts[0]==='wild' && W) {
        if (parts[1]==='quiz') return quiz(view,local,W);
        if (parts[1]==='atlas') return W.atlas(view,local);
        if (parts[1]==='result') {
          const animate = fresh==='w' && !parts[2];
          fresh = false;
          return W.result(view,local,parts[2],read,animate);
        }
        return intro(view,local,W);
      }
      if (parts[0]!=='cinema') return titlePage(view);
      if (parts[1]==='quiz') return quiz(view,local);
      if (parts[1]==='result') return result(view,local,parts[2]);
      if (parts[1]==='atlas') return atlas(view,local);
      intro(view,local);
    }
  });
})();
