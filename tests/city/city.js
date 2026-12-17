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
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 200 200" role="img" aria-label="${esc(c.name+' · '+c.stamp)}" color="${c.palette.primary}" style="display:block;max-width:100%;height:auto">
      <g fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      ${circle(100,100,96)}<g stroke-width="1.6">${circle(100,100,90)}${circle(100,100,62)}</g>
      <path d="M37 60Q14 91 33 132M163 60Q186 91 167 132" stroke-dasharray="1 7"/>
      <g transform="translate(50 50)"><path d="${path}"/>${extra}</g></g>
      <g fill="currentColor" font-weight="bold" text-anchor="middle"><g font-family="var(--serif,serif)" font-size="21">${arc(c.name,true)}</g>
      <g font-family="var(--mono,monospace)" font-size="18">${arc(c.en,false)}</g></g></svg>`;
  }
  const prints = new Map(cities.map(c=>[c,seal(c)]));
  const print = c => prints.get(c);
  const ink = '#2b3550', paper = '#faf6ed';
  const creditURL = 'https://www.openstreetmap.org/copyright';
  const credit = `<a class="ct-credit" href="${creditURL}" target="_blank" rel="noopener">${L('街道数据 © OpenStreetMap 贡献者，ODbL 1.0','© OpenStreetMap contributors, ODbL')}</a>`;
  const received = L('TA 寄来一张明信片','A postcard for you');
  const signature = () => PA.ctx.db.me.name?.trim() || L('无名氏','Anonymous');
  const street = c => window.CITY_STREETS?.[c.name];
  const hand = 'LXGW WenKai, Kaiti SC, STKaiti, KaiTi, DFKai-SB, serif';

  // 保留完整的正方形街区，左侧留出版铭和街区名，不遮住路网。
  function map(c) {
    const {roads,water,green} = street(c), colors = c.palette;
    return `<path fill="${colors.ground}" d="M0 0H1000V1000H0Z"/>
      <path fill="${colors.green}" fill-rule="evenodd" d="${green}"/>
      <path fill="${colors.water}" fill-rule="evenodd" d="${water}"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="${colors.tertiary}" stroke-width="1.8" d="${roads[2]}"/>
        <path stroke="${colors.secondary}" stroke-width="3.5" d="${roads[1]}"/>
        <path stroke="${colors.primary}" stroke-width="6.8" d="${roads[0]}"/>
      </g>`;
  }
  function thumbnail(c) {
    return street(c) ? `<svg viewBox="0 0 1000 1000" aria-hidden="true" style="display:block;width:100%">${map(c)}</svg>` : print(c);
  }
  function front(c) {
    if (!street(c)) return print(c);
    const label = street(c).label;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="1000" viewBox="0 0 1480 1000" role="img" aria-label="${esc(c.name+' · '+label)}" fill="${c.palette.primary}" font-family="serif">
      <path fill="${c.palette.ground}" d="M0 0H1480V1000H0Z"/>
      <g transform="translate(528 46) scale(.908)">${map(c)}</g>
      <path fill="none" stroke="${c.palette.primary}" stroke-width="4" d="M528 46H1436V954H528ZM56 46H474M56 954H474"/>
      <g text-anchor="middle" transform="translate(265 0)">
        <text y="135" fill="${c.palette.primary}" font-family="monospace" font-size="54">№ 15 / ${pad(cities.indexOf(c)+1)}</text>
        <text y="316" font-size="58" letter-spacing="6">${L('寄 自 ·','From')}</text>
        <text y="482" font-size="136" font-weight="bold">${c.name}</text>
        <text y="574" font-size="76" font-style="italic">${esc(c.en)}</text>
        <g transform="translate(0 734)" stroke="${c.palette.primary}" stroke-width="3" fill="none">
          ${circle(0,0,50)}<path d="M-110 0H110M0-76L18 0L0 76L-18 0Z"/><path fill="${c.palette.primary}" d="M0-76L18 0H-18Z"/>
        </g>
        <text y="910" font-size="54" fill="${c.palette.primary}">${label}</text>
      </g></svg>`;
  }

  // 销戳仿中国邮政日戳：单圈外环（带几处断墨）、上弧省市名、中间日期横格、下弧局名。
  // 压在邮票左下角，墨色半透明，和纸面叠在一起。
  const province = { 北京:'北京', 上海:'上海', 广州:'广东', 深圳:'广东', 成都:'四川', 重庆:'重庆', 西安:'陕西', 杭州:'浙江',
    长沙:'湖南', 武汉:'湖北', 哈尔滨:'黑龙江', 青岛:'山东', 厦门:'福建', 苏州:'江苏', 大理:'云南', 拉萨:'西藏' };
  function rim(r,seed) {
    // 外环分成若干段，段间留 2–5° 的断墨；同一座城每次一样。
    let h = 0; for (const ch of seed) h = (h*31 + ch.codePointAt(0)) >>> 0;
    const rnd = () => (h = (h*1103515245 + 12345) >>> 0) / 4294967296;
    const pt = a => `${(r*Math.sin(a*Math.PI/180)).toFixed(1)} ${(-r*Math.cos(a*Math.PI/180)).toFixed(1)}`;
    let d = '', a = rnd()*40;
    const end = a + 360;
    while (a < end - 4) {
      const b = Math.min(end - 3, a + 38 + rnd()*70);
      d += `M${pt(a)}A${r} ${r} 0 0 1 ${pt(b)}`;
      a = b + 2 + rnd()*3;
    }
    return d;
  }
  function curve(text,r,top,size,step) {
    const chars = Array.from(text);
    return chars.map((ch,i) => {
      const angle = ((i-(chars.length-1)/2)*step*(top?1:-1)).toFixed(1);
      return `<text y="${top ? -r : r+size*.8}" font-size="${size}" transform="rotate(${angle})">${esc(ch)}</text>`;
    }).join('');
  }
  function postmark(c,date) {
    const zh = L('zh','en') === 'zh';
    const place = zh ? (province[c.name] === c.name ? c.name : province[c.name]+'·'+c.name) : c.en.toUpperCase();
    const office = zh ? '人格档案馆' : 'PERSONA ARCHIVE';
    const day = String(date).replace(/-/g,'.');
    return `<g transform="translate(262 146) rotate(-9)" fill="${c.palette.mark}" stroke="${c.palette.mark}" opacity=".78" font-family="'PA Noto Serif SC','Songti SC',serif" text-anchor="middle">
        <path fill="none" stroke-width="3.2" stroke-linecap="round" d="${rim(78,c.name)}"/>
        <path fill="none" stroke-width="1.4" d="M-72-15H72M-72 15H72"/>
        <g stroke="none">${curve(place,52,true,zh?18:15,zh?19:12)}${curve(office,54,false,zh?13:10,zh?15:8)}
          <text y="7.5" font-size="20" letter-spacing=".5" font-family="'PA Source Serif',Georgia,serif">${esc(day)}</text></g>
      </g>`;
  }
  const asset = path => PA.ctx.asset?.(path) || window.PA_ASSETS?.[path] || path;
  const stampURL = (c,small=false) => asset('assets/img/city/stamps/'+c.slug+(small?'-s':'')+'.webp');
  const stampCache = new Map();
  async function prefetchStamp(c) {
    if (stampCache.has(c.slug)) return;
    try {
      let uri = stampURL(c,true);
      if (!uri.startsWith('data:')) {
        if (!window.fetch) return;
        const response = await window.fetch(uri);
        if (!response.ok) return;
        const bytes = new Uint8Array(await response.arrayBuffer());
        uri = 'data:image/webp;base64,'+btoa(String.fromCharCode(...bytes));
      }
      if (/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(uri)) stampCache.set(c.slug,uri);
    } catch {
      // 无网时分享仍可同步生成空票框，下次打开结果页再试。
    }
  }

  function postage(c,date,sharing=false) {
    const src = sharing ? stampCache.get(c.slug) : stampURL(c);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="234" viewBox="0 0 460 234" role="img" aria-label="${esc(c.name+' · '+date)}">
      <g transform="translate(284 12) rotate(4 80 100)">
        <path fill="#fffefa" stroke="${paper}" stroke-dasharray="1 13" stroke-linecap="round" stroke-width="10" d="M0 0H160V200H0Z"/>
        ${src?`<image href="${esc(src)}" x="10" y="10" width="140" height="175"/>`:''}
        <g fill="${c.palette.mark}" stroke="#fffefa" stroke-width="3" paint-order="stroke" font-family="serif" font-size="19" font-weight="bold">
          <text x="15" y="187">${c.name}</text><text x="143" y="33" text-anchor="end">15</text>
        </g>
      </g>
      ${postmark(c,date)}
    </svg>`;
  }
  function verse(c) {
    const {zh,en,by,title,tr,author,work} = c.poem;
    return L({text:zh,credit:'—— '+by+(title?'《'+title+'》':'')+(tr?' · '+tr:''),lang:'zh'},
      {text:en,credit:'—— '+author+(work?', '+work:''),lang:'en'});
  }
  function back(c,rec) {
    const {text,credit,lang} = verse(c);
    const columns = lang==='zh' && text.length===12 ? ' ct-short' : '';
    return `<span class="ct-message" lang="${lang}"><span class="ct-poem${columns}">${esc(text)}</span><span class="ct-author">${esc(credit)}</span></span>
      <span class="ct-address">${postage(c,rec.date)}<span>${esc(signature())}</span><span></span><span></span></span>`;
  }
  function card(c,rec,ctx) {
    const faces = `<span class="ct-face ct-obverse" id="ct-obverse">${front(c)}</span><span class="ct-face ct-reverse" id="ct-reverse">${back(c,rec)}</span>`;
    if (ctx.fx==='none' || (typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches))
      return `<div class="ct-stack">${faces}</div>`;
    return `<div class="ct-flip"><button type="button" id="ct-turn" aria-pressed="false" aria-label="${L('翻转明信片','Flip postcard')}" aria-describedby="ct-obverse">
      ${faces}</button><span aria-hidden="true">↻　${L('点按明信片翻面','Tap the postcard to turn it over')}</span></div>`;
  }

  function shareImage(c,rec) {
    if (!street(c)) return print(c);
    // img 中不能依赖页面样式或 HTML 换行。两张 148:100 纸面之间留一道间隙。
    // 每行 14 字；行首若是标点（避头），把它挂到上一行末尾。
    const {text,credit:by,lang} = verse(c);
    function wrapWords(s,limit) {
      const rows = [''];
      for (const word of s.split(' ')) {
        const last = rows.length-1;
        if (rows[last].length+word.length+1>limit) rows.push(word);
        else rows[last] += (rows[last]?' ':'')+word;
      }
      return rows;
    }
    const lines = lang==='en' ? wrapWords(text,25) : [];
    if (lang==='zh') for (const ch of text) {
      const last = lines[lines.length-1];
      if (last && [...last].length < 14) lines[lines.length-1] += ch;
      else if (last && /[，。、；：！？”’）》」』…—]/u.test(ch)) lines[lines.length-1] += ch;
      else lines.push(ch);
    }
    const credits = lang==='en' ? wrapWords(by,32) : [by];
    const y = 510-(lines.length-1)*36-credits.length*24;
    const name = signature().replace(/[^\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'�');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="2024" viewBox="0 0 1480 2024">
      ${front(c)}
      <g transform="translate(0 1024)" fill="${ink}" font-family="${hand}">
        <path fill="${paper}" d="M0 0H1480V1000H0Z"/>
        <path stroke="#998e7b" stroke-width="3" d="M740 74V918M816 568H1400M816 698H1400M816 828H1400"/>
        <g transform="translate(790 65) scale(1.34)">${postage(c,rec.date,true)}</g>
        <g font-size="${lang==='zh'?40:37}">${lines.map((s,i)=>`<text x="66" y="${y+i*72}">${esc(s)}</text>`).join('')}</g>
        <g font-size="30" text-anchor="end">${credits.map((s,i)=>`<text x="674" y="${y+lines.length*72+36+i*46}">${esc(s)}</text>`).join('')}</g>
        <text x="830" y="543" font-size="${Math.min(54,Math.floor(560/[...name].length))}">${esc(name)}</text>
        <text x="1400" y="952" text-anchor="end" font-family="sans-serif" font-size="26" fill="${c.palette.primary}">© OpenStreetMap contributors, ODbL · openstreetmap.org/copyright</text>
      </g></svg>`;
  }
  function share(rec) {
    const c = first(rec);
    return {name:c.name,code:c.en,tag:c.tag,line:c.description.match(/^.*?[。！？]/u)[0],
      img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(shareImage(c,rec))};
  }

  let fresh = false;
  function shell(html,c) {
    const attrs = c ? `class="ct wrap ct-result" style="--city:${c.palette.primary}"` : 'class="ct wrap"';
    return `<div ${attrs}>${html}<footer>${credit}</footer></div>`;
  }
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
      <h3>${received}</h3><div class="ct-preview">${front(pair[1])}</div>${credit}
      ${pair[0]===pair[1]?`<h3>${L('寄自同一座城','Sent from the same city')}</h3>`:''}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center">
      ${pair.map((c,i)=>`<div style="padding:10px;border:1px solid var(--rule);border-top:5px double var(--rule);background:var(--card)">
        <div style="max-width:144px;margin:auto;background:#fff7e6">${thumbnail(c)}</div>
        <b>${c.name}</b><div style="border-top:1px dashed var(--rule)">${esc(labels[i])}</div></div>`).join('')}</div>
      <p>${L('城市相似度','City similarity')} ${similarity}%</p>
      <p>${L('最接近','Closest')} · ${list(Math.min(...gaps))}<br>${L('相差最远','Furthest apart')} · ${list(Math.max(...gaps))}</p>
      ${scales(rows.map(r=>r.scores),labels)}</div>`;
  }

  function cityHeader(c,owner,rec,r) {
    return `<header class="ct-post">
      ${r?'':`<div class="ct-preview">${front(c)}</div>`}<div>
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
  function ticket(c,full=false,current=false) {
    const face = full ? `<span class="ct-stamp">
      <img loading="lazy" src="${esc(stampURL(c))}" width="360" height="450" alt="">
      <span aria-hidden="true">${c.name}</span><span aria-hidden="true">15</span>
      ${current?`<span class="ct-current" aria-label="${L('当前结果','Your result')}">${print(c)}</span>`:''}
      </span>` : `<span class="ct-mini">${thumbnail(c)}</span>`;
    return `<button class="ct-ticket" data-city="${cities.indexOf(c)}" aria-haspopup="dialog" style="--stamp:${c.palette.mark}">
      ${face}<b>${c.name}</b>${full?`<span>${esc(c.tag)}</span>`:''}</button>`;
  }
  function bindTickets(view,ctx) {
    let close;
    view.querySelectorAll('[data-city]').forEach(b=>b.addEventListener('click',()=>{
      close?.();
      const c = cities[b.dataset.city], [x,y,z] = related(c);
      close = ctx.modal(`<article class="ct">${cityHeader(c)}${credit}${notes(c)}
        <p>${L('相近城市','Closest cities')}　${x.name}、${y.name}</p>
        <p>${L('反差城市','Most different city')}　${z.name}</p>
        <button class="btn" data-close>${L('合上档案','Close')}</button></article>`,
        m=>m.querySelector('h1').focus({preventScroll:true}));
    }));
    ctx.onLeave(()=>close?.());
  }
  function atlas(view,ctx) {
    const rec = ctx.db.me.results.city;
    const current = pack(rec) && first(rec);
    view.innerHTML = shell(`${heading}<h1>${L('邮票册','Stamp album')}</h1>
      <a href="${home}">${L('返回扉页','Back to cover')}</a>
      <div class="ct-grid">${cities.map(c=>ticket(c,true,c===current)).join('')}</div>`);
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
      (report.querySelector('#ct-turn') || report.querySelector('h1')).focus({preventScroll:true});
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
    prefetchStamp(c);
    view.innerHTML = shell(`<div id="ct-reveal"></div><div id="ct-report">
      ${friend?`<h2>${received}</h2>`:''}
      ${card(c,rec,ctx)}
      <article class="ct-card">
      ${cityHeader(c,owner,rec,r)}${notes(c,r.scores)}
      <h2>${L('也像你的城市','Other close matches')}</h2>
      <div class="ct-pair">${ticket(r.ranking[1].city)}${ticket(r.ranking[2].city)}</div>
      <h2>${L('反差城市','Most different city')}</h2>
      <div class="ct-pair">${ticket(r.ranking[r.ranking.length-1].city)}</div>
      <div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('与我对照','Compare with me')}</a>` :
        `<button class="btn" id="ct-share">${L('分享结果图','Share result')}</button>`}
        <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a>${atlasLink()}</div>
      </article></div>`,c);
    const turn = view.querySelector('#ct-turn');
    let flipped = false;
    turn?.addEventListener('click',()=>{
      flipped = !flipped;
      turn.setAttribute('aria-pressed',String(flipped));
      turn.setAttribute('aria-describedby',flipped?'ct-reverse':'ct-obverse');
    });
    bindTickets(view,ctx);
    if (!friend) view.querySelector('#ct-share').addEventListener('click',ctx.openShare);
    if (animate) reveal(view,ctx,c);
  }

  // 关于和邀请页由外壳同步绘制。只补充第十五册的署名与来信，
  // 沿用外壳已选定的邀请对象、测试入口和对照链接。
  function decorateShell() {
    if (location.hash === '#/about') {
      const row = Array.from(document.querySelectorAll('#view .about-row'))
        .find(el=>el.querySelector('.mono')?.textContent==='No.15');
      if (row && !row.querySelector('.ct-credit'))
        row.querySelector('i').insertAdjacentHTML('beforeend',' '+credit);
    }
    if (!location.hash.startsWith('#/invite/')) return;
    const invite = document.querySelector('#view .invite');
    const slot = invite?.querySelector('.invite-stamp');
    if (slot?.querySelector('.s-no')?.textContent.trim()!=='No.15') return;
    const c = cities.find(city=>city.name===slot.querySelector('.s-name')?.textContent);
    if (!c) return;
    invite.querySelector('h2').textContent = received;
    slot.innerHTML = `<div class="ct-preview">${front(c)}</div>${credit}`;
    slot.className = 'ct-incoming';
    invite.querySelector('h2').after(slot);
  }
  window.addEventListener?.('hashchange',decorateShell);
  window.addEventListener?.('DOMContentLoaded',decorateShell,{once:true});

  PA.register({
    id:'city', no:'15', title:'城市人格', sub:L('你是哪座城','Which City Are You'),
    desc:lead.split('？')[0]+'？', meta:L('24 题 · 16 座城市','24 questions · 16 cities'),
    color:'#2b3550', ready:true, pack, unpack, stamp, share, compare,
    route(view,parts,ctx) {
      // 外壳只有一个清理槽，弹窗与揭晓可以同时注册清理。
      const tasks = [], local = Object.create(ctx);
      const wash = asset('assets/img/city/wash.webp');
      if (wash.startsWith('data:')) {
        document.body.style.setProperty('--ct-wash',`url("${wash}")`);
        tasks.push(()=>document.body.style.removeProperty('--ct-wash'));
      }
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
