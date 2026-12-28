/* ============================================================
   人格档案馆 · 外壳逻辑
   - 存储：localStorage（只在本机）
   - 路由：hash（file:// 下也能用）
   - 分享：把档案压成一段「档案码」，可放进链接 #import=…
   - 各册通过 PA.register(volume) 接入
   ============================================================ */
(function () {
  'use strict';

  const KEY = 'pa.v1';

  /* ---------- 语言：中文 / English ----------
     存在 localStorage 的 pa.lang；没选过就按浏览器语言（中文浏览器默认中文，其余英文）。
     切换语言直接重载页面：各册在加载时就取定了数据与文案，重载最省事也最不容易漏。
     - L(中文, English)：界面文案二选一；英文缺省时回落中文
     - data('X_DATA')：英文模式下取 window.X_DATA_EN（结构与中文版一致，只换字），没有就用中文版 */
  const LANG_KEY = 'pa.lang';
  const LANG = (() => {
    try { const s = localStorage.getItem(LANG_KEY); if (s === 'zh' || s === 'en') return s; } catch (e) {}
    return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
  })();
  const L = (zh, en) => (LANG === 'en' && en != null ? en : zh);
  const data = (name) => (LANG === 'en' && window[name + '_EN']) || window[name];
  function setLang(l) { try { localStorage.setItem(LANG_KEY, l); } catch (e) {} location.reload(); }
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = LANG;
  const CODE_PREFIX = 'PA1.';

  /* ---------- 小工具 ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const displayName = (name) => name === '无名氏' || !name ? L('无名氏', 'Anonymous') : name;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const rid = () => Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase();
  // 字符串 → 稳定的伪随机数生成器（条形码等需要「每人固定」的随机）
  function seeded(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  /* 选项显示顺序：返回按显示顺序排列的原始下标，答案始终按原始下标存，计分与旧结果不受影响。
     每份答卷一个随机种子（存在进度 st.seed 里），回退、刷新续答时顺序不变；重新开始就换一套。
     mode 'shuffle' 完全打乱；'flip' 只随机正序或倒序（用于由轻到重分级的选项）。 */
  function optOrder(st, qi, n, mode) {
    const idx = Array.from({ length: n }, (_, i) => i);
    if (!st.seed) st.seed = rid();
    const r = seeded(st.seed + ':' + qi);
    if (mode === 'flip') return r() < 0.5 ? idx : idx.reverse();
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }

  /* ---------- 存储 ---------- */
  // private：只留在本机的各册数据（例如 CPTI 的「偷偷测」），不进档案码，只随备份走
  function blank() { return { me: { id: rid(), name: '', created: today(), results: {} }, friends: [], private: {} }; }
  let db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { db = blank(); }
    if (!db.me) db = blank();
    db.me.results = db.me.results || {};
    db.friends = db.friends || [];
    db.private = db.private && typeof db.private === 'object' ? db.private : {};
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast(L("本机存储不可用，档案无法保存", "Local storage is unavailable. Your file could not be saved.")); } }
  const kv = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 忽略 */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* 忽略 */ } }
  };

  /* ---------- 分享码 ---------- */
  function b64urlEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function makeCode(only) {
    const r = {};
    for (const v of volumes) if (v.ready && db.me.results[v.id] && (!only || v.id === only)) r[v.id] = v.pack(db.me.results[v.id]);
    return CODE_PREFIX + b64urlEncode(JSON.stringify({ v: 1, i: db.me.id, n: db.me.name || '无名氏', r }));
  }
  function parseCode(text) {
    const m = String(text).match(/PA1\.[A-Za-z0-9_-]+/);
    if (!m) throw new Error(L("没有找到档案码（应以 PA1. 开头）", "No archive code found. It should start with PA1."));
    let o;
    try { o = JSON.parse(b64urlDecode(m[0].slice(CODE_PREFIX.length))); } catch (e) { throw new Error(L("档案码不完整或已损坏", "This archive code is incomplete or damaged.")); }
    if (!o || o.v !== 1 || typeof o.i !== 'string') throw new Error(L("档案码版本不认识", "This archive code version is not supported."));
    const results = {};
    for (const v of volumes) {
      if (v.ready && o.r && o.r[v.id] != null) {
        try { const rec = v.unpack(o.r[v.id]); if (rec) results[v.id] = rec; } catch (e) { /* 单册损坏就跳过 */ }
      }
    }
    return { id: String(o.i).slice(0, 24), name: String(o.n || '无名氏').slice(0, 24), results };
  }
  function shareLink(code) {
    if (/^https?:$/.test(location.protocol)) return location.origin + location.pathname + '#import=' + code;
    return null;
  }
  /* 邀请对照链接：朋友打开先看到你的结果，测完同一册后自动提示去看对照。
     only 给定时只带这一册的结果（链接与二维码更短），并把朋友直接引到这一册。 */
  function inviteLink(only) {
    if (!/^https?:$/.test(location.protocol)) return null;
    return location.origin + location.pathname + '#invite=' + makeCode(only) + (only ? '&v=' + only : '');
  }
  const INVITE_KEY = 'pa.invite'; // 待完成的邀请：{ fid, v }
  function importCode(text) {
    const f = parseCode(text);
    if (f.id === db.me.id) throw new Error(L("这是你自己的档案码", "This is your own archive code."));
    const old = db.friends.find((x) => x.id === f.id);
    if (old) { old.name = f.name; old.results = f.results; old.updated = today(); }
    else db.friends.unshift({ id: f.id, name: f.name, results: f.results, imported: today() });
    save();
    return { friend: old || db.friends[0], updated: !!old };
  }

  /* ---------- 卷册注册 ---------- */
  const volumes = [];
  // 草稿册能凭地址打开，但不上书架、不进档案、不计总数，做完去掉 draft 即入册。
  const drafts = [];
  function register(v) { if (v.draft) { drafts.push(v); return; } volumes.push(v); volumes.sort((a, b) => a.no.localeCompare(b.no)); }
  // volumes 只注册数据册。展示册共用来源记录，绝不写回 results。
  const displayBooks = () => volumes.flatMap(v => v.books || [v]);
  const ordinaryBooks = () => volumes.filter(v => !v.books);
  const displayBook = id => displayBooks().find(b => b.id === id);
  function record(b, results = db.me.results) {
    const rec = results[b.dataId || b.id];
    return rec && (!b.done || b.done(rec)) ? rec : null;
  }
  const stampedBooks = results => displayBooks().filter(b => record(b, results));
  const firstTake = b => L('先做' + b.title, 'First take ' + b.title);
  const vol = (id) => volumes.find((v) => v.id === id) || drafts.find((v) => v.id === id);

  /* ---------- 提示 ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast(L("已复制", "Copied")); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(L("已复制", "Copied")); } catch (e2) { toast(L("复制失败，请手动选中复制", "Could not copy. Please select the text and copy it manually.")); }
      ta.remove();
    }
  }
  function modal(html, onMount) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
    const close = () => { m.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(m);
    if (onMount) onMount(m, close);
    return close;
  }

  /* ---------- 印章 ---------- */
  function stampHTML(v, rec, opts = {}) {
    const href = opts.href ? ` href="${opts.href}"` : '';
    const tag = opts.href ? 'a' : 'div';
    const size = opts.small ? ' small' : '';
    if (!rec) return `<div class="stamp empty${size}"><span class="s-vol">No.${v.no}</span><span class="s-name">${esc(v.title)}</span><span class="s-code">${v.ready ? L("未测", "Not taken") : L("筹备中", "Coming soon")}</span></div>`;
    const s = v.stamp(rec);
    const gz = v.dataId === 'ganzhi' && vol('ganzhi');
    const name = gz ? gz.colored(s.name) : esc(s.name);
    const r = (seeded(v.id + s.name)() * 14 - 9).toFixed(1);
    return `<${tag} class="stamp${size}"${href} ${gz ? 'data-gz-stamp ' : ''}style="--c:${v.color};--r:${r}deg" title="${esc(v.title)} · ${esc(s.name)}"><span class="s-vol${v.title.length >= 8 ? ' long' : ''}"><span class="s-no">No.${v.no} </span>${esc(v.title)}</span><span class="s-name${[...s.name].length >= 6 ? ' long xl' : [...s.name].length >= 5 ? ' long' : ''}">${name}</span><span class="s-code">${esc(s.code)}</span></${tag}>`;
  }

  /* ---------- 顶栏 ---------- */
  function setBar(active, crumb) {
    $('#crumb').textContent = crumb || 'PERSONA ARCHIVE';
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === active));
  }

  /* ---------- 封面纹样：每册一个标志元素，白线画在主题色上 ----------
     画布 120×160；书脊、封面、档案卡空位共用同一份图形。 */
  const COVER = {
    ppti: '<rect x="12" y="56" width="96" height="48" rx="3"/><circle cx="60" cy="80" r="17"/><circle cx="60" cy="80" r="5.5" class="f"/><circle cx="33" cy="72" r="7"/><circle cx="33" cy="72" r="2.2" class="f"/><circle cx="87" cy="90" r="8"/><circle cx="87" cy="90" r="2.6" class="f"/><path d="M20 24h80M20 32h52M20 132h80M20 140h36"/>',
    lsti: '<path d="M34 -4v168M86 -4v168"/>' + Array.from({ length: 10 }, (_, i) => `<rect x="24" y="${i * 17 + 2}" width="6" height="9" rx="1" class="f"/><rect x="90" y="${i * 17 + 2}" width="6" height="9" rx="1" class="f"/>`).join('') + '<rect x="42" y="8" width="36" height="40"/><rect x="42" y="60" width="36" height="40"/><rect x="42" y="112" width="36" height="40"/><circle cx="60" cy="80" r="9"/>',
    soulmap: '<path d="M22 118L44 86L62 98L80 52L100 40" class="t"/><path d="M44 86L36 44" class="t"/>' + [[22, 118, 3], [44, 86, 4], [62, 98, 2.6], [80, 52, 4.5], [100, 40, 3], [36, 44, 2.6], [92, 128, 1.6], [16, 64, 1.4], [70, 20, 1.6], [104, 92, 1.3], [50, 140, 1.4], [26, 22, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="f"/>`).join(''),
    aiti: '<circle cx="60" cy="80" r="16"/><circle cx="60" cy="80" r="32"/><circle cx="60" cy="80" r="48"/><path d="M60 26v108M6 80h108" class="t"/><path d="M60 80L60 32A48 48 0 0 1 101 56Z" class="f w"/><circle cx="84" cy="62" r="3.5" class="f"/><circle cx="40" cy="98" r="2.5" class="f"/>',
    phitype: '<path d="M10 80h100"/>' + Array.from({ length: 21 }, (_, i) => `<path d="M${10 + i * 5} 80v${i % 5 ? -5 : -11}"/>`).join('') + '<path d="M60 22v116" class="t"/><circle cx="78" cy="58" r="10"/><path d="M78 42v32M62 58h32" class="t"/><circle cx="78" cy="58" r="2.6" class="f"/>',
    cpti: '<path d="M8 40C40 40 30 120 60 120S82 40 112 40" class="t"/>' + [[16, 40, 1], [30, 46, 0], [40, 66, 2], [46, 90, 1], [54, 112, 0], [66, 116, 1], [74, 98, 2], [80, 74, 0], [88, 52, 1], [102, 41, 0]].map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="5.5" class="${k === 0 ? 'f' : k === 1 ? 'h' : ''}"/>`).join(''),
    sbti: '<path d="M44 18h32M48 18v100a12 12 0 0 0 24 0V18"/><path d="M48 76h24v42a12 12 0 0 1-24 0Z" class="f w"/><path d="M76 40h8M76 56h5M76 72h8M76 88h5M76 104h8"/><circle cx="56" cy="64" r="2.4"/><circle cx="63" cy="52" r="1.8"/><circle cx="58" cy="40" r="1.4"/>',
    // 霍格沃茨：一顶分院帽，帽檐下三颗星
    // ISME：画框里一幅小小的构成——圆、楔形、细线与方块
    isme: '<rect x="22" y="28" width="76" height="100"/><rect x="28" y="34" width="64" height="88" class="t"/><circle cx="72" cy="58" r="12"/><path d="M36 108 70 74 74 92Z" class="f"/><path d="M36 64h22M36 70h14" class="t"/><rect x="62" y="102" width="12" height="12" class="t"/><path d="M48 140h24" class="t"/>',
    rbti: '<path d="M60 18 98 33v37c0 31-17 53-38 70C39 123 22 101 22 70V33Z"/><path d="M60 30v94M34 59h52M40 89h40" class="t"/><circle cx="60" cy="72" r="10" class="f"/>',
    bird: '<path d="M12 108Q44 117 105 102M51 111l5-13m14 11-2-12M13 120l20-42Q56 74 61 50a18 18 0 0 1 36 4l13 6-15 3Q84 108 48 97Z"/><circle cx="85" cy="49" r="3" class="f"/><path d="M33 87Q78 48 74 74Q68 92 33 87ZM84 106l16-17" class="t"/>',
    acgti: '<path d="M17 29h86v102H17ZM17 52h86M17 110h86M32 36h12m32 0h12"/><circle cx="60" cy="36" r="3" class="f"/><path class="t" d="M32 52v58m56-58v58M17 66h15m-15 15h15m-15 15h15m56-30h15M88 81h15M88 96h15M24 120h72"/><path d="M60 59Q63 78 80 81Q63 84 60 103Q57 84 40 81Q57 78 60 59Z" class="f"/>',
    city: '<g transform="rotate(-12 60 80)"><rect x="10" y="46" width="100" height="68"/><path d="M56 54v52M64 85h38M64 94h38M64 103h24" class="t"/><path d="M84 53h18v23H84Z" stroke-dasharray="3 2"/><circle cx="33" cy="80" r="18"/><circle cx="33" cy="80" r="14" class="t"/><path d="M21 84l9-10 5 6 4-4 6 8ZM45 74q8-5 16 0t16 0M45 79q8-5 16 0t16 0"/></g>',
    ganzhi: '<g transform="translate(60 80)"><circle r="53"/><circle r="49" class="t"/><circle r="31"/><circle r="13"/><circle r="4" class="f"/>' +
      Array.from({ length: 10 }, (_, i) => `<g transform="rotate(${i * 36})"><path class="t" d="M0 -49V-${i % 2 ? 31 : 13}"/><circle cx="12" cy="-38" r="2" class="f"/></g>`).join('') + '</g>',
    dongwusu: '<circle cx="60" cy="80" r="52" class="t"/><path d="M17 43L49 61H71L103 43L90 82L96 89L60 121L24 89L30 82Z"/><path class="f" d="M34 76L53 82L46 85ZM86 76L67 82L74 85ZM54 101H66L60 108Z"/><path class="t" d="M30 82L45 91L60 108L75 91L90 82"/>',
    love: '<g transform="rotate(-9 60 80)"><rect x="22" y="28" width="79" height="105" rx="6"/><path d="M34 28v105M16 45h12m-12 17h12m-12 17h12m-12 17h12m-12 17h12"/><path class="f" d="M67 93C24 63 58 51 67 66C78 51 109 64 67 93Z"/><path d="M51 108h32M75 41V22a5 5 0 0 1 10 0v23a3 3 0 0 1-6 0V32"/></g>',
    laufey: '<circle cx="55" cy="79" r="44"/><circle cx="55" cy="79" r="15"/><circle cx="55" cy="79" r="4" class="f"/><path class="t" d="M21 79a34 34 0 0 1 34-34M28 79a27 27 0 0 1 27-27M89 79a34 34 0 0 1-34 34M82 79a27 27 0 0 1-27 27"/><path d="M104 38v39l-25 23-5-5 12-10M75 18q1 14 13 15-12 1-13 15-1-14-13-15 12-1 13-15Z" class="f"/>',
    hogwarts: '<path d="M22 118c10-6 24-9 38-9s28 3 38 9c-8 7-22 11-38 11s-30-4-38-11Z"/><path d="M38 110c4-22 8-40 16-56 4-9 10-18 22-24-6 8-8 16-6 26 3 14 8 30 12 54" /><path d="M48 92c6 3 14 3 22-1M46 100c8 2 18 2 28-1" class="t"/><path d="M56 70c3 2 7 2 10 0" class="t"/>' + [[30, 40, 2.2], [92, 52, 1.8], [100, 30, 1.4], [20, 68, 1.4], [84, 140, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="f"/>`).join(''),
    // 高考：一只封了口的试卷袋，封条骑缝，正面留着填写栏
    gaokao: '<path d="M22 34h76v100H22Z"/><path d="M22 34l10-14h56l10 14"/><path d="M22 46h76" class="t"/><rect x="52" y="14" width="16" height="44" class="f w"/><path d="M52 14h16v44H52Z"/><path d="M57 24h6M57 31h6M57 38h6M57 45h6" class="t"/><path d="M34 74h52M34 88h52M34 102h30" class="t"/><circle cx="80" cy="114" r="11"/><circle cx="80" cy="114" r="4" class="f"/>',
    // 15dichos：一张 15 列的穿孔卡片，每列打了一个孔
    dichos: '<path d="M20 20h68l12 12v108H20Z"/><path d="M26 40h68" class="t"/>' + [3, 1, 4, 1, 5, 2, 6, 5, 3, 5, 0, 2, 4, 6, 1].map((r, i) => `<rect x="${26.4 + i * 4.5}" y="${48 + r * 13}" width="2.6" height="7" rx="0.6" class="f"/>`).join('') + Array.from({ length: 15 }, (_, i) => `<path d="M${27.7 + i * 4.5} 136v-4" class="t"/>`).join('')
  };
  function motif(id) {
    if (COVER[id]) return COVER[id];
    const b = displayBook(id);
    if (b?.dataId !== 'ganzhi') return '';
    const cells = Array.from({length: 8}, (_, i) =>
      `<rect x="${29 + i % 4 * 16}" y="${121 + Math.floor(i / 4) * 16}" width="13" height="13" class="${b.cells.includes(i) ? 'f' : 't'}"/>`);
    return `<g transform="translate(9 -10) scale(.85)">${COVER.ganzhi}</g>${cells.join('')}${b.zone === 'geju' ? '<circle cx="60" cy="135" r="10" class="f"/>' : ''}`;
  }
  const coverSVG = (id, cls = '') => `<svg class="cv ${cls}" viewBox="0 0 120 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${motif(id)}</svg>`;
  const BOOK_H = [338, 320, 350, 328, 344, 324, 334, 342, 330, 346];

  /* ---------- 页面：书架 ---------- */
  const SHELF_BY_ID = {
    ppti: 'A', lsti: 'A', soulmap: 'A', sbti: 'A', dichos: 'A',
    aiti: 'B', phitype: 'B', city: 'B', gaokao: 'B',
    cpti: 'C', love: 'C',
    hogwarts: 'D', isme: 'D', rbti: 'D', acgti: 'D', laufey: 'D',
    bird: 'E', dongwusu: 'E'
  };
  const SHELF_NAMES = {
    A: L('心性 · 人格', 'Mind & Type'),
    G: L('干支 · 八字', 'Stems & Branches'),
    B: L('观念 · 世界', 'Ideas & World'),
    C: L('关系 · 情感', 'Love & Ties'),
    D: L('文艺 · 作品', 'Arts & Fiction'),
    E: L('自然 · 动物', 'Nature & Animals'),
    F: L('新到 · 待分类', 'New Arrivals')
  };

  function shelves(list) {
    const groups = Object.keys(SHELF_NAMES).map(code => ({ code, books: [] }));
    for (const v of list.flatMap(x => x.books || [x])) {
      const group = groups.find(g => g.code === (v.dataId === 'ganzhi' ? 'G' : SHELF_BY_ID[v.id])) || groups[groups.length - 1];
      group.books.push(v);
    }
    for (const group of groups) group.books.sort((a, b) => a.no.localeCompare(b.no, 'en', { numeric: true }));
    return groups.filter(g => g.books.length);
  }

  function shelfBook(v) {
    const rec = record(v), need = v.missing?.(db.me.results[v.dataId]);
    const el = v.ready ? 'a' : 'div';
    const status = need ? firstTake(need) : !v.ready ? L('筹备中', 'Coming soon') : rec
      ? L('已盖章', 'Stamped') + ' · ' + esc(v.stamp(rec).name) : L('未测', 'Not taken');
    const displayStatus = rec && v.dataId === 'ganzhi' && !need ? vol('ganzhi').colored(status) : status;
    return `<${el} class="book${need ? ' locked' : ''}${v.ready ? '' : ' soon'}${rec ? ' done' : ''}" ${v.ready ? `href="#/v/${v.id}"` : ''} aria-label="No.${v.no} ${esc(v.title)} · ${esc(v.sub)} · ${status}" data-book="${v.id}" style="--bg:${v.color};--h:${BOOK_H[displayBooks().indexOf(v) % BOOK_H.length]}px">
      <span class="spine" aria-hidden="true">
        <span class="sp-no mono">${v.no}</span>
        <b class="sp-tt">${esc(v.title)}</b>
        <i class="sp-sub">${esc(v.sub)}</i>
        ${need ? `<small class="sp-need">${firstTake(need)}</small>` : coverSVG(v.id, 'sp-art')}
        ${rec ? `<span class="sp-seal">${L('印', '✓')}</span>` : ''}
      </span>
      <span class="face">
        ${coverSVG(v.id, 'fc-art')}
        ${rec ? stampHTML(v, rec, { small: true }) : ''}
        <span class="fc-t">
          <span class="fc-no mono">No.${v.no}</span>
          <b class="fc-tt">${esc(v.title)}</b>
          <i class="fc-sub">${esc(v.sub)}</i>
          <span class="fc-desc">${esc(v.desc)}</span>
          <span class="fc-meta mono"><span>${esc(v.meta)}</span><span class="fc-st">${displayStatus}</span></span>
        </span>
      </span>
    </${el}>`;
  }

  function fitSpine(row) {
    const css = getComputedStyle(row);
    const count = row.childElementCount - 1;
    const available = row.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const width = (available - parseFloat(css.getPropertyValue('--face'))) / Math.max(1, count);
    row.style.setProperty('--spine', Math.max(44, Math.min(70, Math.floor(width - parseFloat(css.columnGap)))) + 'px');
    shelfFade(row);
  }

  function shelfFade(row) {
    row.classList.toggle('has-more', row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
  }

  function openBook(book, reveal) {
    const row = book.parentElement;
    const previous = $('.open', row);
    if (previous !== book) {
      if (previous) previous.classList.remove('open');
      book.classList.add('open');
    }
    if (reveal) {
      // 只挪本层，避免聚焦时把页面拉到另一层。
      const left = book.offsetLeft - row.scrollLeft;
      const right = left + book.offsetWidth - row.clientWidth;
      if (left < 4) row.scrollLeft += left - 4;
      else if (right > -4) row.scrollLeft += right + 4;
    }
    shelfFade(row);
  }

  function bindShelfRow(row) {
    const books = [...row.children];
    row.addEventListener('scroll', () => shelfFade(row), { passive: true });
    for (const book of books) {
      let tapToOpen = false;
      book.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && !row.closest('.drawing')) openBook(book, false);
      });
      // 在触屏的默认 focus 之前记下本次点的是书脊还是封面，滑动不展开。
      book.addEventListener('pointerdown', e => {
        tapToOpen = e.pointerType !== 'mouse' && !book.classList.contains('open');
      });
      book.addEventListener('focus', () => openBook(book, true));
      book.addEventListener('click', e => {
        if (tapToOpen && e.detail) {
          e.preventDefault();
          openBook(book, true);
        }
        tapToOpen = false;
      });
    }
    fitSpine(row);
    openBook(books.find(b => !b.matches('.done, .soon')) || books[0], true);
  }

  /* ---------- 开屏题词（素材/开屏题词与暗色补齐设计稿.md 第一节） ----------
     信件格式：左上抬头，右下落款，中间留白给读者自己填。
     只在本机第一次打开首页时自动出现一次；深链接、分享链接进来的不出。书架上的题记可以重放。 */
  const OPENING_KEY = 'pa.opening';
  const BOOT_HASH = typeof location === 'undefined' ? '' : location.hash;
  let seenThisVisit = false;
  function openingSeen() { if (seenThisVisit) return true; try { return localStorage.getItem(OPENING_KEY) === '1'; } catch (e) { return false; } }
  function playOpening(remember) {
    if (typeof document === 'undefined' || !document.body || !document.createElement) return null;
    if (document.querySelector?.('.opening')) return null;
    const still = fxQuery.none.matches;
    const head = L('致一生爱做题的人，', 'To the lifelong test-takers,');
    const chars = LANG === 'en' ? head.split(/(?<= )/) : [...head];
    const el = document.createElement('div');
    el.className = 'opening' + (still ? ' still' : '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', L('扉页题词', 'Epigraph'));
    el.tabIndex = -1;
    el.innerHTML = `<div class="opening-letter">
        <p class="opening-head" aria-label="${esc(head)}">${chars.map((ch, i) => `<span style="--i:${i}" aria-hidden="true">${esc(ch)}</span>`).join('')}</p>
        <div class="opening-sign">
          <p>${L('做被标签定义的自己。', 'Be the self your labels describe.')}</p>
          <p class="opening-by"><span>${L('人格档案馆', 'Persona Archive')}</span><span class="opening-seal" aria-hidden="true"><i>档</i><i>人</i><i>案</i><i>格</i></span></p>
        </div>
      </div>
      <p class="opening-hint">${L('点任意处进入', 'Tap anywhere to enter')}</p>`;
    const root = document.documentElement, overflow = root.style.overflow;
    let done = false, timer = 0;
    const events = ['click', 'pointerdown', 'wheel', 'touchstart'];
    function close() {
      if (done) return; done = true;
      if (remember) {
        seenThisVisit = true;
        try { localStorage.setItem(OPENING_KEY, '1'); } catch (e) {}
      }
      clearTimeout(timer);
      events.forEach(t => el.removeEventListener(t, close));
      document.removeEventListener('keydown', close, true);
      el.classList.add('leaving');
      setTimeout(() => {
        el.remove(); root.style.overflow = overflow;
        document.querySelector('#view h1')?.focus?.({ preventScroll: true });
      }, 620);
    }
    events.forEach(t => el.addEventListener(t, close, { passive: true }));
    document.addEventListener('keydown', close, true);
    root.style.overflow = 'hidden';
    document.body.appendChild(el);
    el.focus?.({ preventScroll: true });
    timer = setTimeout(close, 3200);
    return { el, close };
  }

  function pageShelf(view) {
    setBar('shelf');
    const groups = shelves(volumes);
    const done = stampedBooks().length;
    const latest = displayBooks().filter(v => v.ready).reduce((a,b) => !a || parseInt(b.no,10) > parseInt(a.no,10) ? b : a, null);
    const pad = n => String(n).padStart(2, '0');
    const all = L('全部', 'All');
    const states = { all, new: L('未测', 'Untaken'), done: L('已盖章', 'Stamped') };
    const storageKey = 'pa.shelf';
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(storageKey)); } catch (e) {}
    const filters = {
      category: groups.some(g => g.code === saved?.category) ? saved.category : 'all',
      state: Object.keys(states).includes(saved?.state) ? saved.state : 'all'
    };
    view.innerHTML = `
      <section class="wrap hero">
        <div>
          <h1 tabindex="-1">${L('人格档案馆', 'Persona Archive')}</h1>
          <button type="button" class="epigraph" aria-label="${L('重放扉页题词', 'Replay the epigraph')}">${L('致一生爱做题的人，做被标签定义的自己。', 'To the lifelong test-takers, be the self your labels describe.')}</button>
          <p>${L('做完一册，盖一枚印章。把档案分享给朋友，对照着看。', 'Collect a stamp for each test. Share your file and compare with friends.')}</p>
          <div class="stats">
            <span><b>${pad(displayBooks().length)}</b>${L('册', 'Volumes')}</span>
            <span><b>${pad(done)}</b>${L('已盖章', 'Stamped')}</span>
            <span><b>${pad(db.friends.length)}</b>${L('朋友', 'Friends')}</span>
          </div>
        </div>
        ${latest ? `<a class="arrival" style="--bg:${latest.color}" href="#/v/${latest.id}">
          ${coverSVG(latest.id, 'arrival-art')}
          <span><span class="arrival-tag">${L('新上架', 'New')} <span class="mono">No.${latest.no}</span></span>
            <b>${esc(latest.title)}</b>${esc(latest.sub)}</span>
        </a>` : ''}
      </section>
      <section class="wrap shelf">
        <div class="shelf-tools">
          <div role="group" aria-label="${L('类别', 'Category')}" data-filter="category">
            <button type="button" value="all">${all}</button>
            ${groups.map(({ code }) => `<button type="button" value="${code}" aria-label="${code} · ${SHELF_NAMES[code]}" title="${SHELF_NAMES[code]}">${code}</button>`).join('')}
          </div>
          <div role="group" aria-label="${L('状态', 'Status')}" data-filter="state">
            ${Object.entries(states).map(([key, label]) => `<button type="button" value="${key}">${label}</button>`).join('')}
          </div>
          <button type="button" class="shelf-pick">${L('随手抽一本', 'Pick a book')}</button>
        </div>
        <div class="shelves"></div>
        <p class="shelf-empty" role="status">${L('没有符合条件的书，换个筛选试试。', 'No books match. Try a different filter.')}</p>
      </section>
      <footer class="wrap site-foot"><a href="#/about">${L('关于与致谢', 'About & Credits')}</a><button type="button" class="theme-sw">${themeLabel()}</button><span>${L('非商业 · 仅供朋友间娱乐', 'Non-commercial · Just for fun among friends')}</span></footer>`;
    $('.theme-sw', view).addEventListener('click', (e) => { nextTheme(); e.target.textContent = themeLabel(); });
    $('.epigraph', view)?.addEventListener('click', () => playOpening(false));
    if (['', '#', '#/'].includes(BOOT_HASH) && !openingSeen()) playOpening(true);

    const container = $('.shelves', view);
    const pick = $('.shelf-pick', view);
    const buttons = [...view.querySelectorAll('[data-filter] button')];
    const observer = new ResizeObserver(entries => entries.forEach(entry => fitSpine(entry.target)));
    view._cleanup = () => observer.disconnect();
    function showResults() {
      observer.disconnect();
      container.classList.remove('drawing');
      for (const button of buttons) {
        button.setAttribute('aria-pressed', filters[button.parentElement.dataset.filter] === button.value);
      }
      container.innerHTML = groups.map(({ code, books }) => {
        if (filters.category !== 'all' && filters.category !== code) return '';
        const shown = books.filter(v => filters.state === 'all' ||
          (v.ready && !!record(v) === (filters.state === 'done')));
        if (!shown.length) return '';
        return `<section class="shelf-row">
          <h2 class="shelf-label"><span class="mono">${code}</span>${SHELF_NAMES[code]}
            <small>${pad(shown.length)} ${L('册', shown.length === 1 ? 'vol.' : 'vols.')}</small></h2>
          <div class="books">${shown.map(shelfBook).join('')}</div>
        </section>`;
      }).join('');
      $('.shelf-empty', view).hidden = !!container.childElementCount;
      pick.disabled = !$('.book:not(.soon)', container);
      container.querySelectorAll('.books').forEach(row => {
        bindShelfRow(row);
        observer.observe(row);
      });
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      filters[button.parentElement.dataset.filter] = button.value;
      try { sessionStorage.setItem(storageKey, JSON.stringify(filters)); } catch (e) {}
      showResults();
    }));

    // 页面滚到抽中的层时，静止的鼠标也可能触发 pointerenter。
    container.addEventListener('pointermove', e => {
      if (container.classList.contains('drawing') && (e.movementX || e.movementY)) {
        container.classList.remove('drawing');
        const book = e.target.closest('.book');
        if (book && e.pointerType === 'mouse') openBook(book, false);
      }
    });
    let lastPick;
    pick.addEventListener('click', () => {
      const books = [...container.querySelectorAll('.book:not(.soon)')];
      const others = books.filter(b => b.dataset.book !== lastPick);
      const pool = others.length ? others : books;
      const untaken = pool.filter(b => !b.classList.contains('done'));
      const choices = untaken.length ? untaken : pool;
      const book = choices[Math.floor(Math.random() * choices.length)];
      lastPick = book.dataset.book;
      container.classList.add('drawing');
      openBook(book, true);
      book.focus({ preventScroll: true });
      book.closest('.shelf-row').scrollIntoView({ block: 'center' });
      book.classList.remove('picked');
      void book.offsetWidth;
      book.classList.add('picked');
    });
    showResults();
  }

  /* ---------- 页面：我的档案 ---------- */
  function keyMeta() {
    const k = kv.get(KEY_SAVED), n = stampedBooks().length;
    if (!k) return n ? L(' · 恢复图：还没存过', ' · Archive key: never saved') : '';
    return L(` · 恢复图：${k.date}（${k.n} 枚）`, ` · Archive key: ${k.date} (${k.n})`) + (k.n < n ? L('，有新印章，建议重新保存', ' — new stamps since, save again') : '');
  }
  const pillarLabels = L(['年柱','月柱','日柱','时柱'], ['Year','Month','Day','Hour']);
  const pillarRows = L(['天干','地支'], ['Stem','Branch']);
  function pillarGrid() {
    const data = vol('ganzhi'), rec = db.me.results.ganzhi;
    if (!data?.books) return [];
    const result = data.summary(rec);
    return Array.from({length: 9}, (_, i) => {
      const b = data.books.find(x => i === 8 ? x.zone === 'geju' : x.cells.includes(i));
      const need = b.missing(rec);
      const value = i === 8 ? result?.names.geju : result?.cells[i];
      return { b, value, text: value || (need ? firstTake(need) : b.no + L(' 去盖章', ' Start')) };
    });
  }
  function pillarHTML(fresh, step) {
    const grid = pillarGrid();
    if (!grid.length) return '';
    const cell = ({b, value, text}, i) => {
      const k = fresh.indexOf(b.id);
      return `<a class="pillar-cell${value ? ' got' : ''}${k >= 0 ? ' slam' : ''}${i === 8 ? ' pattern' : ''}"
        style="--bg:${i===8?'var(--vol)':vol('ganzhi').charColor(value)||'var(--mute)'};--d:${250 + k * step}ms" href="#/v/${b.id}${value ? '/result' : ''}" title="${b.title}">
        ${i === 8 ? b.title + ' · ' : ''}${esc(text)}</a>`;
    };
    return `<section class="pillar-block"><h3>${SHELF_NAMES.G}</h3>
      <div class="pillar-grid"><span></span>${pillarLabels.map(t => `<span>${t}</span>`).join('')}
        ${grid.map((x,i) => (i === 0 || i === 4 ? `<span>${pillarRows[i/4]}</span>` : '') + cell(x,i)).join('')}
      </div></section>`;
  }
  function pageMe(view) {
    setBar('me', L("MY FILE · 我的档案", "MY FILE"));
    const stamped = stampedBooks().map(v => v.id), n = stamped.length;
    const ordinary = ordinaryBooks();
    // 落章按展示册计，三干共享一个延时。
    const seen = kv.get('pa.seenStamps') || [];
    const fresh = stamped.filter((id) => !seen.includes(id));
    const all = n === displayBooks().length;
    const sealFresh = all && !kv.get('pa.sealSeen');
    const step = 380;
    view.innerHTML = `
      <section class="wrap page-title">
        <div class="eyebrow">My File</div>
        <h2>${L("我的档案卡", "My File Card")}</h2>
        <p>${L("每做完一册测试，这里就多一枚印章。档案只存在这台设备的浏览器里。", "Each test you finish adds a stamp here. Your file is stored only in this browser on this device.")}</p>
      </section>
      <section class="wrap">
        <div class="card idcard${all ? ' gold' : ''}">
          <div class="idcard-head"><span class="eyebrow">${L("Persona Archive · 档案卡", "Persona Archive · File Card")}</span><span class="mono" style="font-size:12px">PA-${esc(db.me.id)}</span></div>
          <div class="idcard-body">
            <div><label class="eyebrow" for="me-name">${L("姓名 / Name", "Name")}</label><input id="me-name" class="name-input" maxlength="24" placeholder="${L("写下你的名字", "Enter your name")}" value="${esc(db.me.name)}"></div>
            <div><span class="eyebrow">${L("建档 / Since", "Since")}</span><div class="v mono" style="font-size:16px">${esc(db.me.created)}</div></div>
            <div><span class="eyebrow">${L("印章 / Stamps", "Stamps")}</span><div class="v">${n} <span style="color:var(--mute);font-size:14px">/ ${displayBooks().length}</span></div></div>
          </div>
          <div class="passport" style="--cols:${ordinary.length <= 8 ? ordinary.length : Math.ceil(ordinary.length / Math.ceil(ordinary.length / 8))}">
            ${all ? `<div class="seal${sealFresh ? ' slam' : ''}" style="--d:${fresh.length * step + 300}ms" aria-label="${L("全册集齐", "All volumes complete")}">
              <svg viewBox="-80 -80 160 160" aria-hidden="true"><defs><path id="seal-arc" d="M-58 0a58 58 0 1 1 116 0a58 58 0 1 1 -116 0"/></defs>
                <circle r="74" class="o"/><circle r="66" class="i"/><circle r="40" class="i"/>
                <text><textPath href="#seal-arc" startOffset="0" textLength="358" lengthAdjust="spacing">${L("人格档案馆 · 全册集齐 · ARCHIVE COMPLETE ·", "PERSONA ARCHIVE · ALL VOLUMES · ARCHIVE COMPLETE ·")}</textPath></text>
                <text class="c" y="9"${LANG === 'en' ? ' style="font-size:21px"' : ''}>${L("集齐", "FILED")}</text></svg></div>` : ''}
            ${ordinary.map((v) => {
              const rec = db.me.results[v.id];
              const k = fresh.indexOf(v.id);
              return `<div class="pp-slot${rec ? ' got' : ''}${k >= 0 ? ' slam' : ''}" style="--bg:${v.color};--d:${Math.max(0, k) * step + 250}ms">
                <div class="pp-well">${coverSVG(v.id, 'pp-ghost')}${rec ? stampHTML(v, rec, { href: `#/v/${v.id}/result` }) : `<span class="pp-empty"><span class="mono">No.${v.no}</span><b>${esc(v.title)}</b></span>`}</div>
                <span class="cap">${rec ? (rec.date ? `<span class="y">${esc(rec.date.slice(0, 5))}</span>${esc(rec.date.slice(5))}` : '—') : v.ready ? `<a href="#/v/${v.id}">${L("去盖章 →", "Earn a stamp →")}</a>` : '—'}</span></div>`;
            }).join('')}
          </div>
          ${pillarHTML(fresh, step)}
          <div class="idcard-foot">
            <span class="eyebrow">${L("把邀请链接发给朋友，对方测完即可对照", "Send friends an invite link — once they take the test, you can compare.")}</span>
            <span class="btn-row"><button class="btn small" id="share-btn">${L("邀请朋友对照", "Invite a Friend")}</button></span>
          </div>
        </div>
        <div class="section-h"><h3>${L("防丢与换设备", "Keep It Safe")}</h3><span class="eyebrow">Backup</span></div>
        <p class="backup-lead">${L("档案只存在这台设备的浏览器里，清理浏览器数据、换手机或换浏览器就找不到了。先存一份，需要时再找回。", "Your archive lives only in this browser. Clearing data, or switching phones or browsers, loses it. Save a copy now; restore it when you need to.")}</p>
        <div class="backup2">
          <div class="bk-col">
            <span class="eyebrow">${L("存一份", "Save")}</span>
            <button class="btn small" id="bk-key">${L("存一张恢复图", "Save a Restore Image")}</button>
            <p>${L("存进相册，以后用相机或微信扫码就能找回你的印章。只给自己用，不必发给朋友。", "Keep it in your photos. Scan it later to get your stamps back. It’s for you, not for friends.")}</p>
            <button class="linkish" id="bk-export">${L("导出完整备份文件（连朋友档案一起）", "Export a full backup file (friends included)")}</button>
            <p class="backup-meta mono">${L('最近备份：', 'Last backup: ')}${esc(kv.get('pa.lastBackup') || L("从未", "Never"))}${keyMeta()}</p>
          </div>
          <div class="bk-col">
            <span class="eyebrow">${L("找回", "Restore")}</span>
            <button class="btn small ghost" id="bk-import">${L("恢复档案…", "Restore…")}</button>
            <p>${L("从相册选恢复图，或用备份文件、恢复链接。", "From a restore image in your photos, a backup file, or a restore link.")}</p>
          </div>
        </div>
        <p class="backup-tip">${L("iPhone 可以在 Safari 里点「分享 → 添加到主屏幕」：从主屏幕打开不受 Safari 自动清理的影响，但数据和 Safari 分开，第一次打开时用「恢复档案」选恢复图即可。", "On iPhone, tap Share → Add to Home Screen in Safari. The Home Screen version isn’t affected by Safari’s automatic clean-up, but its data is separate — the first time, use Restore and pick your restore image.")}</p>
      </section>`;
    kv.set('pa.seenStamps', stamped);
    if (all) kv.set('pa.sealSeen', 1);
    $('#me-name').addEventListener('change', (e) => { db.me.name = e.target.value.trim().slice(0, 24); save(); toast(L("已保存", "Saved")); });
    $('#share-btn').addEventListener('click', openShare);
    $('#bk-key').addEventListener('click', openArchiveKey);
    $('#bk-export').addEventListener('click', exportBackup);
    const desktop = matchMedia('(pointer: fine)').matches;
    let closeRestore;
    const showRestore = file => { closeRestore = openRestore(desktop, file); };
    $('#bk-import').addEventListener('click', () => showRestore());
    const removeDrop = desktop && bindArchiveDrop(showRestore);
    view._cleanup = () => {
      if (removeDrop) removeDrop();
      if (closeRestore) closeRestore();
    };
  }

  /* ---------- 备份：导出 / 恢复 ---------- */
  const BACKUP_TAG = 'persona-archive-backup';
  function exportBackup() {
    const data = { app: BACKUP_TAG, v: 1, exported: new Date().toISOString(), db };
    const text = JSON.stringify(data, null, 1);
    const fname = `${L('人格档案', 'Persona-Archive')}-${(db.me.name || L('无名氏', 'Anonymous')).replace(/[\\/:*?"<>|]/g, '')}-${today()}.json`;
    let downloaded = false;
    try {
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = fname;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      downloaded = true;
    } catch (e) { /* 部分内置浏览器不支持下载，退回到复制文本 */ }
    kv.set('pa.lastBackup', today());
    modal(`
      <div class="eyebrow">${L("Backup · 导出备份", "Export Backup")}</div>
      <h4>${downloaded ? L("备份文件已开始下载", "Your backup is downloading") : L("请复制备份内容", "Copy your backup below")}</h4>
      <p>${downloaded ? L(`文件名：${esc(fname)}。如果没有看到下载（例如在微信里打开时），可以复制下面的全部文本，存进备忘录或发给自己。`, `File: ${esc(fname)}. If the download does not appear (for example, in WeChat), copy all the text below and save it in a note or send it to yourself.`) : L("当前浏览器不支持下载文件。请复制下面的全部文本，存进备忘录或发给自己；恢复时粘贴回来即可。", "This browser does not support downloads. Copy all the text below and save it in a note or send it to yourself. Paste it back here to restore your file.")}</p>
      <textarea class="field" readonly id="bk-text" style="min-height:140px">${esc(text)}</textarea>
      <div class="btn-row" style="margin-top:10px"><button class="btn small" id="bk-copy">${L("复制全部文本", "Copy All Text")}</button><button class="btn small ghost" data-close>${L("关闭", "Close")}</button></div>
    `, (m) => { $('#bk-copy', m).addEventListener('click', () => copy($('#bk-text', m).value)); });
  }

  // 把备份里的数据逐条过一遍各册的 pack/unpack，丢掉不认识或损坏的部分
  function cleanResults(results) {
    const out = {};
    for (const v of volumes) {
      if (!v.ready || !results || !results[v.id]) continue;
      try {
        const raw = results[v.id], r = v.unpack(v.pack(raw));
        if (!r) continue;
        // 只采纳校验后的字段，同时保留原备份中干支各区的写入顺序。
        out[v.id] = v.id === 'ganzhi'
          ? Object.fromEntries([...new Set([...Object.keys(raw), ...Object.keys(r)])]
            .filter(k => Object.hasOwn(r, k)).map(k => [k, r[k]]))
          : r;
      } catch (e) { /* 跳过 */ }
    }
    return out;
  }
  function parseBackup(text) {
    let o;
    try { o = JSON.parse(String(text).trim()); } catch (e) { throw new Error(L("不是有效的备份内容（应为导出的 .json 文件）", "Invalid backup. Please use an exported .json file.")); }
    if (!o || o.app !== BACKUP_TAG || o.v !== 1 || !o.db || !o.db.me) throw new Error(L("这不是人格档案馆的备份文件", "This is not a Persona Archive backup."));
    const me = o.db.me;
    const clean = {
      me: { id: String(me.id || rid()).slice(0, 24), name: String(me.name || '').slice(0, 24), created: /^\d{4}-\d{2}-\d{2}$/.test(me.created) ? me.created : today(), results: cleanResults(me.results) },
      friends: (Array.isArray(o.db.friends) ? o.db.friends : []).filter((f) => f && typeof f.id === 'string').map((f) => ({
        id: f.id.slice(0, 24), name: String(f.name || '无名氏').slice(0, 24), results: cleanResults(f.results),
        imported: /^\d{4}-\d{2}-\d{2}$/.test(f.imported) ? f.imported : today(), updated: /^\d{4}-\d{2}-\d{2}$/.test(f.updated) ? f.updated : undefined
      })),
      private: {}
    };
    // 各册的本机私有数据：交给该册自己的 privateClean 过滤，没有提供的册直接丢弃
    for (const v of volumes) {
      const raw = o.db.private && o.db.private[v.id];
      if (raw != null && v.ready && typeof v.privateClean === 'function') {
        try { const c = v.privateClean(raw); if (c != null) clean.private[v.id] = c; } catch (e) { /* 跳过 */ }
      }
    }
    return { data: clean, exported: String(o.exported || '').slice(0, 10) };
  }
  const newer = (a, b) => (!a ? b : !b ? a : (b.date || '') > (a.date || '') ? b : a);
  function mergeBackup(b) {
    let added = 0, updated = 0;
    // 当前档案还没有任何结果（多半是换了新设备）：沿用备份里的档案编号，朋友那边才不会多出一个「新的你」
    if (!Object.keys(db.me.results).length) { db.me.id = b.me.id; db.me.created = b.me.created; }
    if (!db.me.name && b.me.name) db.me.name = b.me.name;
    for (const k in b.me.results) db.me.results[k] = newer(db.me.results[k], b.me.results[k]);
    for (const f of b.friends) {
      if (f.id === db.me.id) continue;
      const old = db.friends.find((x) => x.id === f.id);
      if (!old) { db.friends.push(f); added++; continue; }
      for (const k in f.results) old.results[k] = newer(old.results[k], f.results[k]);
      updated++;
    }
    for (const k in b.private) {
      const v = vol(k);
      db.private[k] = v && typeof v.privateMerge === 'function' ? v.privateMerge(db.private[k], b.private[k]) : (db.private[k] || b.private[k]);
    }
    save();
    return { added, updated };
  }
  function bindArchiveDrop(showRestore) {
    const overlay = document.createElement('div');
    overlay.className = 'rs-overlay';
    overlay.innerHTML = `<div class="card">${L("松开以恢复档案", "Drop to restore your archive")}</div>`;
    let depth = 0;
    const reset = () => { depth = 0; overlay.remove(); };
    const drag = e => {
      const dt = e.dataTransfer;
      if (!dt || (!dt.types.includes('Files') && !dt.files.length)) return;
      e.preventDefault();
      if (e.type === 'drop') {
        reset();
        if (!$('.modal') && dt.files[0]) showRestore(dt.files[0]);
        return;
      }
      if (e.type === 'dragenter') depth++;
      if (!$('.modal') && !overlay.isConnected) document.body.appendChild(overlay);
    };
    // 跨子元素时会先 enter 再 leave，最后一次离开才撤掉遮罩。
    const leave = () => { if (--depth <= 0) reset(); };
    const handlers = { dragenter: drag, dragover: drag, dragleave: leave, drop: drag, dragend: reset, blur: reset };
    for (const [type, fn] of Object.entries(handlers)) window.addEventListener(type, fn);
    return () => {
      reset();
      for (const [type, fn] of Object.entries(handlers)) window.removeEventListener(type, fn);
    };
  }

  function openRestore(desktop, initialFile) {
    const prompt = L("把恢复图或备份文件拖到这里", "Drag a restore image or backup file here");
    const dropHTML = desktop ? `
      <button type="button" class="rs-drop" id="rs-drop">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 26H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h19a3 3 0 0 1 3 3v5M3 22l8-8 7 7 4-4"/>
          <circle cx="19" cy="11" r="2"/><path d="M28 18v13m-6-6 6 6 6-6"/>
        </svg>
        <strong>${prompt}</strong>
        <small>${L("也可以点击选择 · 支持 PNG / JPG 恢复图和 .json 备份文件", "Or click to choose · PNG / JPG restore images and .json backups")}</small>
      </button>
      <input type="file" id="rs-pick" accept="image/*,.json,application/json" hidden>` : '';
    return modal(`
      <div class="eyebrow">${L("Restore · 恢复档案", "Restore")}</div>
      ${dropHTML}
      <h4>${L("用恢复图", "From a restore image")}</h4>
      <p>${L("选相册里存的恢复图，图只在本机识别，不上传。", "Pick the restore image from your photos. It’s read on this device and never uploaded.")}</p>
      <div class="btn-row"><button class="btn small" id="rs-photo">${L("从相册选恢复图", "Choose Restore Image")}</button><input type="file" accept="image/*" id="rs-pic" hidden></div>
      <h4 style="margin-top:22px">${L("用备份文件或恢复链接", "From a backup file or restore link")}</h4>
      <p>${L("「合并」会保留现有档案，补上备份里缺的结果和朋友（同一册取日期较新的那份）；「覆盖」会用备份整体替换当前档案。", "Merge keeps your existing archive and adds results and friends from the backup, keeping the newer result for each volume. Replace overwrites your entire archive with the backup.")}</p>
      <input type="file" accept=".json,application/json" id="rs-file" class="field" style="padding:9px">
      <textarea class="field" id="rs-text" style="margin-top:10px" placeholder="${L("或把备份文本、恢复链接粘贴到这里", "Or paste backup text or a restore link here")}"></textarea>
      <p class="backup-meta mono" id="rs-info" style="margin:8px 0 0">&nbsp;</p>
      <div class="btn-row" style="margin-top:10px"><button class="btn small" id="rs-merge" disabled>${L("合并", "Merge")}</button><button class="btn small ghost" id="rs-replace" disabled>${L("覆盖", "Replace")}</button><button class="btn small ghost" data-close>${L("取消", "Cancel")}</button></div>
    `, (m, close) => {
      let parsed = null;
      const info = $('#rs-info', m);
      const check = (text) => {
        parsed = null;
        try {
          if (/PA1\./.test(text) && !/^\s*\{/.test(text)) {
            // 恢复图里的恢复链接 / 档案码：只有自己的结果，没有朋友
            const f = parseCode(text);
            parsed = { data: { me: { id: f.id, name: f.name === '无名氏' ? '' : f.name, created: today(), results: f.results }, friends: [], private: {} }, exported: '' };
            info.textContent = L(`识别成功：恢复链接 · ${displayName(f.name)} · ${stampedBooks(f.results).length} 枚印章（不含朋友）`, `Found an archive key link: ${displayName(f.name)} · Stamps: ${stampedBooks(f.results).length} (no friends)`);
            $('#rs-merge', m).disabled = $('#rs-replace', m).disabled = false;
            return;
          }
          parsed = parseBackup(text);
          const n = stampedBooks(parsed.data.me.results).length;
          info.textContent = L(`识别成功：${displayName(parsed.data.me.name)} · ${n} 枚印章 · ${parsed.data.friends.length} 位朋友 · 导出于 ${parsed.exported || L("未知", "Unknown")}`, `Backup found: ${displayName(parsed.data.me.name)} · Stamps: ${n} · Friends: ${parsed.data.friends.length} · Exported: ${parsed.exported || L("未知", "Unknown")}`);
        } catch (e) { info.textContent = text.trim() ? e.message : ' '; }
        $('#rs-merge', m).disabled = $('#rs-replace', m).disabled = !parsed;
      };
      // 恢复图（或朋友发来的分享图）：读出里面的二维码，走和扫码一样的入口
      $('#rs-photo', m).addEventListener('click', () => $('#rs-pic', m).click());
      let revision = 0;
      const readImage = async (f, id) => {
        info.textContent = L("正在识别图里的二维码…", "Reading the QR code…");
        let s2 = null; try { s2 = await QRRead.fromFile(f); } catch (err) { /* 不是能打开的图片 */ }
        if (!m.isConnected || id !== revision) return;
        const hit = s2 && s2.match(/#(?:restore|import|invite)=.+$/);
        if (hit) { close(); location.hash = hit[0]; } else info.textContent = s2 ? L("这个二维码里没有档案", "This QR code doesn’t contain an archive.") : L("没认出二维码，请选存下来的原图", "No QR code found. Choose the original saved picture.");
      };
      const readBackup = async (f, id) => {
        if (f.size > 2 * 1024 * 1024) { info.textContent = L("文件太大，不像是档案备份", "This file is too large to be an archive backup."); return; }
        let text;
        try { text = await f.text(); }
        catch (err) {
          if (id === revision) info.textContent = L("无法读取备份文件", "Could not read the backup file.");
          return;
        }
        if (!m.isConnected || id !== revision) return;
        $('#rs-text', m).value = '';
        check(text);
      };
      // 新选择或粘贴优先，避免较慢的读取覆盖后来的结果。
      const readFile = (file, reader) => {
        if (!file) return;
        if (!reader) {
          if (/\.json$/i.test(file.name)) reader = readBackup;
          else if (file.type.startsWith('image/') || /\.(png|jpe?g)$/i.test(file.name)) reader = readImage;
          else return toast(L("只认恢复图（图片）或备份文件（.json）", "Choose a restore image or a backup file (.json)."));
        }
        parsed = null;
        info.textContent = '';
        $('#rs-merge', m).disabled = $('#rs-replace', m).disabled = true;
        reader(file, ++revision);
      };
      $('#rs-pic', m).addEventListener('change', e => {
        readFile(e.target.files[0], readImage);
        e.target.value = '';
      });
      $('#rs-file', m).addEventListener('change', e => readFile(e.target.files[0], readBackup));
      $('#rs-text', m).addEventListener('input', e => { revision++; check(e.target.value); });
      if (desktop) {
        const zone = $('#rs-drop', m);
        const label = $('strong', zone);
        const highlight = active => {
          zone.classList.toggle('is-dragging', active);
          label.textContent = active ? L("松开就开始恢复", "Drop to start restoring") : prompt;
        };
        $('#rs-pick', m).addEventListener('change', e => {
          readFile(e.target.files[0]);
          e.target.value = '';
        });
        zone.addEventListener('click', () => $('#rs-pick', m).click());
        const over = e => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          if (!zone.classList.contains('is-dragging')) highlight(true);
        };
        zone.addEventListener('dragenter', over);
        zone.addEventListener('dragover', over);
        zone.addEventListener('dragleave', () => highlight(false));
        zone.addEventListener('drop', e => {
          e.preventDefault();
          highlight(false);
          if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
        });
        if (initialFile) readFile(initialFile);
      }
      $('#rs-merge', m).addEventListener('click', () => {
        const r = mergeBackup(parsed.data); close(); toast(L(`已合并：新增 ${r.added} 位朋友，更新 ${r.updated} 位`, `Merged. Friends added: ${r.added}; updated: ${r.updated}.`)); render();
      });
      $('#rs-replace', m).addEventListener('click', () => {
        if (!confirm(L("用备份覆盖当前档案？当前这台设备上的档案会被替换，且无法撤销（建议先导出一份）。", "Replace your current file with this backup? This will overwrite the archive on this device and cannot be undone. Export a backup first if you want to keep it."))) return;
        db = parsed.data; save(); close(); toast(L("已从备份恢复", "Backup restored")); render();
      });
    });
  }

  /* ---------- 分享图：canvas 画 1080×1440 竖图 ----------
     两种：某一册的结果图（主题色色带 + 插画或纹样 + 结果 + 一句话），以及档案卡图（每册一格）。
     底部带指向网站首页的二维码（本地文件打开时没有网址，就不画）。 */
  // 分享图与页面用同一套字体栈（取 base.css 的变量，英文模式下自动换成西文优先的那套）
  const cssFont = (name, fb) => (getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb);
  const F_SERIF = cssFont('--serif', 'serif');
  const F_SANS = cssFont('--sans', 'sans-serif');
  const F_MONO = cssFont('--mono', 'monospace');
  const SW = 1080, SH = 1440, PAPER = '#F3F0E8', INK = '#1C1B19', MUTE = '#6F6A60', RULE = '#D3CCBC';
  const plain = (t) => String(t || '').replace(/\s*<br\s*\/?>\s*/gi, L('', ' ')).replace(/<[^>]+>/g, '').replace(/^[“"「『]+|[”"」』]+$/g, '').trim();
  const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  function coverImg(id, color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 120 160"><style>*{fill:none;stroke:${color};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.f{fill:${color};stroke:none}.h{fill:${color};fill-opacity:.4}.t{stroke-width:1;opacity:.7}.w{opacity:.3}</style>${motif(id)}</svg>`;
    return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  }
  // 中文按字折行（没有空格），英文按词折行；超出行数时末行以省略号收尾
  function wrapText(c, text, maxW, maxLines) {
    const lines = []; let cur = '';
    const tokens = LANG === 'en' ? String(text).split(/(?<=\s)/) : [...String(text)];
    const units = tokens.flatMap((token) => c.measureText(token).width > maxW ? [...token] : [token]);
    for (const unit of units) {
      if (cur && c.measureText(cur + unit).width > maxW) {
        lines.push(cur.trimEnd()); cur = '';
        if (lines.length === maxLines) {
          let last = lines[maxLines - 1];
          while (last && c.measureText(last + '…').width > maxW) last = last.slice(0, -1);
          lines[maxLines - 1] = last + '…';
          return lines;
        }
      }
      cur += unit;
    }
    if (cur) lines.push(cur.trimEnd());
    return lines;
  }

  function fitFont(c, text, maxW, size, family, weight = '400', min = 20) {
    let s = size;
    c.font = `${weight} ${s}px ${family}`;
    while (c.measureText(text).width > maxW && s > min) {
      s = Math.max(min, s - 2);
      c.font = `${weight} ${s}px ${family}`;
    }
    const width = c.measureText(text).width;
    if (width > maxW) {
      s *= maxW / width;
      c.font = `${weight} ${s}px ${family}`;
    }
    return s;
  }
  function spaced(c, text, x, y, gap, align = 'left') {
    // 画带字间距的短标签（canvas 的 letterSpacing 并非处处支持）
    const ws = [...text].map((ch) => c.measureText(ch).width);
    const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
    const prev = c.textAlign; c.textAlign = 'left';
    [...text].forEach((ch, i) => { c.fillText(ch, cx, y); cx += ws[i] + gap; });
    c.textAlign = prev;
  }
  function drawStamp(c, x, y, R, color, bg, top, name, code, rot) {
    c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180);
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();
    c.strokeStyle = color; c.lineWidth = R * .045; c.beginPath(); c.arc(0, 0, R - c.lineWidth / 2, 0, Math.PI * 2); c.stroke();
    c.lineWidth = R * .014; c.beginPath(); c.arc(0, 0, R * .86, 0, Math.PI * 2); c.stroke();
    c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
    fitFont(c, top, R * 1.2, Math.round(R * .16), F_MONO, '500', 10); c.fillText(top, 0, -R * .47);
    fitFont(c, name, R * 1.5, Math.round(R * .36), F_SERIF, '700', 12); c.fillText(name, 0, R * .02);
    fitFont(c, code, R * 1.25, Math.round(R * .14), F_MONO, '500', 10); c.fillText(code, 0, R * .47);
    c.restore();
  }
  const siteURL = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : null);
  // 邀请链接带着结果数据，比较长：用 L 级纠错（容量最大）；图是屏幕上看的，不怕污损
  function drawQR(c, url, x, y, size) {
    if (!url || typeof qrcode !== 'function') return false;
    const q = qrcode(0, 'L'); q.addData(url); q.make();
    const n = q.getModuleCount(), quiet = 2, cell = size / (n + quiet * 2);
    c.fillStyle = '#fff'; c.fillRect(x, y, size, size);
    c.fillStyle = INK;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
      if (q.isDark(r, k)) c.fillRect(Math.floor(x + (k + quiet) * cell), Math.floor(y + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
    }
    return true;
  }
  // 底栏：左侧（可选印章）+ 站名，右侧二维码
  function drawFooter(c, opts) {
    c.strokeStyle = RULE; c.lineWidth = 2; c.beginPath(); c.moveTo(72, 1206); c.lineTo(SW - 72, 1206); c.stroke();
    let tx = 72;
    if (opts.stamp) { const s = opts.stamp; drawStamp(c, 160, 1322, 84, s.color, PAPER, s.top, s.name, s.code, s.rot); tx = 278; }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let qr = opts.url || siteURL();
    if (opts.url && typeof qrcode === 'function') { const q = qrcode(0, 'L'); q.addData(opts.url); q.make(); if (q.getModuleCount() > 57) qr = siteURL(); }
    const textW = (qr ? SW - 246 : SW - 72) - tx;
    c.fillStyle = INK; fitFont(c, L('人格档案馆', 'Persona Archive'), textW, 42, F_SERIF, '600'); c.fillText(L("人格档案馆", "Persona Archive"), tx, 1300);
    c.fillStyle = MUTE; c.font = `500 22px ${F_MONO}`; spaced(c, 'PERSONA ARCHIVE', tx, 1340, 4);
    fitFont(c, opts.note, textW, 24, F_SANS); c.fillText(opts.note, tx, 1384);
    if (drawQR(c, qr, SW - 72 - 164, 1224, 164)) {
      c.fillStyle = MUTE; c.font = `400 22px ${F_SANS}`; c.textAlign = 'center'; c.fillText(qr === opts.url ? L("扫码和我对照", "Scan to compare") : L("扫码来测", "Scan to try"), SW - 72 - 82, 1414);
    }
  }
  async function shareVolImage(v, rec, owner) {
    const d = v.share ? v.share(rec) : v.stamp(rec);
    await (document.fonts && document.fonts.ready);
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
    const c = cv.getContext('2d');
    c.fillStyle = PAPER; c.fillRect(0, 0, SW, SH);
    // 色带
    const BAND = 600;
    c.fillStyle = v.color; c.fillRect(0, 0, SW, BAND);
    const [motif, pic] = await Promise.all([coverImg(v.id, v.id === 'ganzhi' ? '#E8C98F' : '#ffffff'), d.img ? loadImg(ctx.asset(d.img)) : null]);
    if (motif) {
      c.save(); c.beginPath(); c.rect(0, 0, SW, BAND); c.clip();
      if (pic) { c.globalAlpha = .28; c.drawImage(motif, 40, 270, 270, 360); }
      else { c.globalAlpha = .6; c.drawImage(motif, 590, 40, 420, 560); }
      c.restore();
    }
    c.fillStyle = 'rgba(255,255,255,.92)'; c.font = `500 24px ${F_MONO}`; c.textBaseline = 'alphabetic';
    spaced(c, `PERSONA ARCHIVE · No.${v.no}`, 72, 100, 3);
    c.fillStyle = '#fff'; fitFont(c, v.title, 460, 68, F_SERIF, '600'); c.fillText(v.title, 72, 190);
    c.font = `400 ${LANG === 'en' ? 28 : 34}px ${F_SERIF}`;
    wrapText(c, v.sub, 460, LANG === 'en' ? 3 : 1).forEach((line, i) => c.fillText(line, 72, 242 + i * 36));
    // 插画：白边相纸，压住色带下沿
    if (pic) {
      const fx = 600, fy = 104, fw = 408, fh = 520, pad = 18;
      c.save(); c.translate(fx + fw / 2, fy + fh / 2); c.rotate(2 * Math.PI / 180); c.translate(-fw / 2, -fh / 2);
      c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
      c.fillStyle = '#fff'; c.fillRect(0, 0, fw, fh); c.shadowColor = 'transparent';
      const iw = fw - pad * 2, ih = fh - pad * 2 - 46;
      c.fillStyle = '#EFECE4'; c.fillRect(pad, pad, iw, ih);
      const k = Math.min(iw / pic.width, ih / pic.height);
      const dw = pic.width * k, dh = pic.height * k;
      c.drawImage(pic, pad + (iw - dw) / 2, pad + (ih - dh) / 2, dw, dh);
      c.fillStyle = MUTE; fitFont(c, `No.${v.no} · ${v.title}`, iw, 20, F_MONO, '500'); c.textAlign = 'left'; c.fillText(`No.${v.no} · ${v.title}`, pad, fh - 22);
      c.restore();
    }
    // 结果
    c.textAlign = 'left'; c.fillStyle = MUTE; c.font = `500 26px ${F_MONO}`;
    const resultLabel = L(`${displayName(owner.name)} 的测试结果`, `${displayName(owner.name)} · Test results`);
    fitFont(c, resultLabel, SW - 144 - 2 * [...resultLabel].length, 26, F_MONO, '500');
    spaced(c, resultLabel, 72, 712, 2);
    c.fillStyle = INK; const ns = fitFont(c, d.name, SW - 144, 124, F_SERIF, '700', 56); c.fillText(d.name, 66, 712 + 26 + ns);
    let y = 712 + 26 + ns + 64;
    c.fillStyle = v.color; fitFont(c, d.code || '', SW - 144, 34, F_MONO, '600'); c.fillText(d.code || '', 72, y);
    if (d.tag) { y += 52; c.fillStyle = '#47433C'; c.font = `400 30px ${F_SANS}`; c.fillText(wrapText(c, d.tag, SW - 144, 1)[0], 72, y); }
    const line = plain(d.line);
    if (line) {
      y += 40;
      c.fillStyle = INK; c.font = `400 ${LANG === 'en' ? 34 : 40}px ${F_SERIF}`;
      const lineH = LANG === 'en' ? 48 : 62;
      const maxLines = Math.max(1, Math.min(LANG === 'en' ? 4 : 3, Math.floor((1170 - y) / lineH)));
      const ls = wrapText(c, line, SW - 144 - 32, maxLines);
      ls.forEach((l, i) => c.fillText(l, 104, y + 44 + i * lineH));
      c.fillStyle = v.color; c.fillRect(72, y + 6, 6, ls.length * lineH - 6); // 竖条高度跟实际行数走
    }
    const st = v.stamp(rec);
    drawFooter(c, { stamp: { color: v.color, top: `No.${v.no} ${v.title}`, name: st.name, code: st.code, rot: -8 }, url: owner === db.me ? inviteLink(v.id) : null, note: L(`测于 ${rec.date || today()} · 第 ${Number(v.no)} 册，共 ${displayBooks().length} 册`, `Taken ${rec.date || today()} · Volume ${Number(v.no)} of ${displayBooks().length}`) });
    return cv;
  }
  function drawPillars(c) {
    const grid = pillarGrid();
    if (!grid.length) return;
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = INK; c.font = `600 24px ${F_SERIF}`;
    c.fillText(SHELF_NAMES.G, 185, 870);
    const col = i => 390 + i % 4 * 169;
    pillarLabels.forEach((label,i) => c.fillText(label, col(i), 870));
    pillarRows.forEach((label,i) => c.fillText(label, 185, 927 + i * 70));
    const styles = getComputedStyle(document.documentElement);
    const dark = document.documentElement.dataset.theme === 'dark';
    grid.forEach(({b,value,text},i) => {
      const x = i === 8 ? SW / 2 : col(i), y = i === 8 ? 1066 : 927 + Math.floor(i / 4) * 70;
      const w = i === 8 ? 350 : value ? 58 : 156;
      c.lineWidth = value ? 4 : 2;
      if (value) {
        c.fillStyle = dark ? '#1C1B19' : '#FFFFFF';
        c.fillRect?.(x-w/2,y-29,w,58);
      }
      const seal = i === 8 ? (dark ? '#E8C98F' : '#866A33') : vol('ganzhi').charColor(value, styles);
      c.strokeStyle = c.fillStyle = value ? seal : MUTE;
      c.strokeRect(x-w/2,y-29,w,58);
      if (value) c.strokeRect(x-w/2+5,y-24,w-10,48);
      const label = (i === 8 ? b.title + ' · ' : '') + text;
      fitFont(c,label,w-16,value ? 34 : 19,F_SERIF,'600');
      c.fillText(label,x,y,w-16);
    });
    c.restore();
  }
  async function shareCardImage(o = {}) { // o.key：恢复图，下面换成大号恢复二维码，色带换成金褐色以便和分享图分开
    await (document.fonts && document.fonts.ready);
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = o.key ? 1700 : SH;
    const c = cv.getContext('2d');
    const n = stampedBooks().length, all = n === displayBooks().length;
    c.fillStyle = PAPER; c.fillRect(0, 0, SW, cv.height);
    const BAND = 380;
    c.fillStyle = o.key ? '#4a3a22' : INK; c.fillRect(0, 0, SW, BAND);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = all ? '#E2C88A' : 'rgba(255,255,255,.8)'; c.font = `500 24px ${F_MONO}`;
    const cardLabel = o.key ? L('RESTORE IMAGE · 恢复图', 'PERSONA ARCHIVE · RESTORE IMAGE') : L('PERSONA ARCHIVE · 档案卡', 'PERSONA ARCHIVE · FILE CARD');
    fitFont(c, cardLabel, 570 - 3 * [...cardLabel].length, 24, F_MONO, '500');
    spaced(c, cardLabel, 72, 100, 3);
    fitFont(c, `PA-${db.me.id}`, 330 - 3 * [...`PA-${db.me.id}`].length, 24, F_MONO, '500');
    spaced(c, `PA-${db.me.id}`, SW - 72, 100, 3, 'right');
    c.fillStyle = '#fff'; fitFont(c, db.me.name || L('无名氏', 'Anonymous'), all ? SW - 390 : SW - 144, 96, F_SERIF, '600'); c.fillText(db.me.name || L('无名氏', 'Anonymous'), 68, 236);
    c.fillStyle = 'rgba(255,255,255,.86)'; c.font = `400 ${LANG === 'en' && all ? 23 : 30}px ${F_SANS}`; c.fillText(L(`建档 ${db.me.created} · 印章 ${n} / ${displayBooks().length}`, `Since ${db.me.created} · Stamps ${n} / ${displayBooks().length}`), 72, 300);
    // 每册一格：七册以内照旧排成上 4 下 3；更多时每行 5 或 6 格，印章跟着缩小，最后一行居中
    const ordinary = ordinaryBooks();
    const motifs = await Promise.all(ordinary.map((v) => (db.me.results[v.id] ? null : coverImg(v.id, v.color))));
    const N = ordinary.length, per = N <= 8 ? 4 : N <= 15 ? 5 : 6, rows = Math.ceil(N / per), gx = N <= 8 ? 252 : (SW - 120) / per, gy = Math.min(276, 435 / rows), R = Math.min(104, gx * 0.4, gy * 0.33), k = R / 104;
    ordinary.forEach((v, i) => {
      const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, N - row * per);
      const x = SW / 2 + (col - (inRow - 1) / 2) * gx, y = 393 + (row + .5) * gy;
      const rec = db.me.results[v.id];
      if (rec) {
        const st = v.stamp(rec);
        drawStamp(c, x, y, R, v.color, PAPER, `No.${v.no} ${v.title}`, st.name, st.code, seeded(v.id + st.name)() * 14 - 9);
        c.fillStyle = MUTE; c.font = `500 ${Math.round(22 * Math.max(k, 0.8))}px ${F_MONO}`; c.textAlign = 'center'; c.fillText(rec.date || '', x, y + R + 44 * k);
      } else {
        c.save(); c.setLineDash([8, 8]); c.strokeStyle = v.color; c.globalAlpha = .5; c.lineWidth = 2.5;
        c.beginPath(); c.arc(x, y, R - 4, 0, Math.PI * 2); c.stroke(); c.restore();
        if (motifs[i]) { c.save(); c.globalAlpha = .18; c.drawImage(motifs[i], x - 60 * k, y - 80 * k, 120 * k, 160 * k); c.restore(); }
        c.fillStyle = '#47433C'; c.textAlign = 'center'; c.font = `500 ${Math.round(18 * Math.max(k, 0.8))}px ${F_MONO}`; c.fillText(`No.${v.no}`, x, y - 14 * k);
        fitFont(c, v.title, R * 1.5, 30 * k, F_SERIF, '600'); c.fillText(v.title, x, y + 26 * k);
        c.fillStyle = MUTE; c.font = `400 ${Math.round(22 * Math.max(k, 0.8))}px ${F_SANS}`; c.fillText(L("未测", "Not taken"), x, y + R + 44 * k);
      }
    });
    c.textAlign = 'center'; c.fillStyle = '#47433C'; c.font = `400 32px ${F_SERIF}`;
    drawPillars(c);
    if (!o.key) c.fillText(all ? L("全册集齐。一张完整的档案卡。", "Every volume. One complete file card.") : L("几册不同脾气的测试，归进同一张档案卡。", "Different tests. One file card."), SW / 2, 1160);
    // 集齐：金边 + 骑缝章跨在色带下沿
    if (all) {
      c.strokeStyle = '#C9A75E'; c.lineWidth = 6; c.strokeRect(22, 22, SW - 44, SH - 44);
      c.lineWidth = 2; c.strokeRect(36, 36, SW - 72, SH - 72);
      c.save(); c.translate(SW - 190, BAND - 60); c.rotate(-14 * Math.PI / 180);
      c.globalAlpha = .95; c.strokeStyle = '#B08A3E'; c.fillStyle = '#B08A3E';
      c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 108, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 94, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 58, 0, Math.PI * 2); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      fitFont(c, L("集齐", "FILED"), 100, 40, F_SERIF, "700"); c.fillText(L("集齐", "FILED"), 0, 0);
      c.font = `600 ${LANG === 'en' ? 13 : 17}px ${F_SERIF}`; const ring = L('人格档案馆 · 全册集齐 · ARCHIVE COMPLETE · ', 'PERSONA ARCHIVE · ALL VOLUMES · COMPLETE · ');
      const chars = [...ring], step = Math.PI * 2 / chars.length;
      chars.forEach((ch, k) => { c.save(); c.rotate(k * step); c.translate(0, -76); c.fillText(ch, 0, 0); c.restore(); });
      c.restore();
    }
    if (o.key) { // 恢复图的下半：说明在左，大号二维码在右
      const q = qrFor(o.url), n = q.getModuleCount(), cell = Math.max(3, Math.floor(400 / (n + 8))), qs = cell * (n + 8), qx = SW - 72 - qs, qy = cv.height - 72 - qs, lw = qx - 72 - 40;
      c.strokeStyle = RULE; c.lineWidth = 2; c.beginPath(); c.moveTo(72, 1150); c.lineTo(SW - 72, 1150); c.stroke();
      c.textAlign = 'left'; c.fillStyle = INK; fitFont(c, L('这是你的恢复图', 'Your restore image'), lw, 46, F_SERIF, '600'); c.fillText(L('这是你的恢复图', 'Your restore image'), 72, qy + 52);
      c.fillStyle = '#47433C'; c.font = `400 27px ${F_SANS}`; wrapText(c, L('换手机、换浏览器或数据被清理后，用相机或微信扫右边的码，就能找回这些印章。', 'If you switch phones or browsers, or your data is cleared, scan the code with your camera to get these stamps back.'), lw, 5).forEach((ln, i) => c.fillText(ln, 72, qy + 112 + i * 40));
      c.fillStyle = MUTE; c.font = `400 22px ${F_SANS}`; c.fillText(L(`只给自己存 · 不含朋友列表 · ${today()}`, `Keep it for yourself · Friends not included · ${today()}`), 72, qy + qs - 4);
      c.fillStyle = '#ffffff'; c.fillRect(qx, qy, qs, qs); c.fillStyle = '#171410';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(qx + (k + 4) * cell, qy + (r + 4) * cell, cell, cell);
      return cv; }
    drawFooter(c, { url: inviteLink(), note: L("人格测试合集 · 做完一册，盖一枚印章", "A shelf of personality tests. A stamp for every one.") });
    return cv;
  }
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);

  function openShare(opts = {}) {
    if (!db.me.name) { toast(L("先在档案卡上写下名字", "Add your name to your file card first.")); const i = $('#me-name'); if (i) i.focus(); else location.hash = '#/me'; return; }
    if (!volumes.some((v) => db.me.results[v.id])) { toast(L("还没有任何印章，先做一册测试吧", "No stamps yet. Take a test first.")); return; }
    const code = makeCode();
    const link = shareLink(code);
    // 在某一册自己的结果页点开时，默认给这一册的结果图；别的页面可以用 id 指定
    const curId = opts.id || displayBook(location.hash.split('/')[2])?.dataId || (location.hash.match(/^#\/v\/([a-z]+)\/(?:[a-z]+\/)?result\/?$/) || [])[1];
    const curV = curId ? volumes.find((v) => v.id === curId && db.me.results[v.id]) : null;
    const inv = inviteLink(curV ? curV.id : null);
    const curName = curV ? curV.stamp(db.me.results[curV.id]).name : '';
    const inviteMsg = opts.back
      ? L(`${opts.back}，我也测完了，点开就能看我们俩的对照：`, `${opts.back}, I’ve taken it too — open this to see how we compare:`)
      : curV
      ? L(`我在人格档案馆测了 ${curV.title}，结果是「${curName}」。你也来测测，测完能直接看我们俩的对照：`, `I took ${curV.title} on Persona Archive and got “${curName}”. Take it too — when you’re done we can compare side by side:`)
      : L('我在人格档案馆盖了几枚人格印章。你也来测测，测完能直接看我们俩的对照：', 'I’ve collected a few personality stamps on Persona Archive. Take a test too — when you’re done we can compare side by side:');
    const inviteText = inv ? inviteMsg + '\n' + inv : '';
    modal(`
      <div class="eyebrow">${L("Share · 分享", "Share")}</div>
      <div class="sh-tabs" role="tablist">
        ${curV ? `<button data-t="vol" class="on">${esc(curV.title)} ${L('结果图', 'Result Image')}</button>` : ''}
        <button data-t="card" class="${curV ? '' : 'on'}">${L("档案卡图", "File Card Image")}</button>
        <button data-t="code">${link ? L("邀请链接", "Invite Link") : L("档案码", "Archive Code")}</button>
      </div>
      <div class="sh-pane" data-p="img">
        <div class="sh-img"><span class="sh-load mono">${L("生成中…", "Generating…")}</span></div>
        <p class="sh-hint">${isWeChat ? L("长按上面的图片，选「保存图片」或直接发送给朋友。", "Press and hold the image above to save it or send it to a friend. ") : L("图片 1080×1440，适合发朋友圈或聊天。", "A 1080×1440 image, ready to share in a post or chat. ")}${siteURL() ? '' : L("当前是本地文件，没有网址，所以图上不带二维码。", "This page is a local file, so the image has no QR code.")}</p>
        <div class="btn-row">
          ${isWeChat ? '' : `<button class="btn small" id="sh-save">${L("保存图片", "Save Image")}</button>`}
          <button class="btn small ghost" id="sh-native" hidden>${L("分享到…", "Share…")}</button>
          <button class="btn small ghost" data-close>${L("关闭", "Close")}</button>
        </div>
      </div>
      <div class="sh-pane" data-p="code" hidden>
        ${link ? `<p>${L("把这个链接发给朋友：对方打开会先看到你的结果，测完同一册就能直接看你们俩的对照。", "Send this link to a friend. They’ll see your results first, and once they take the same test they can jump straight to your side-by-side comparison.")}</p>
        <textarea class="field" readonly id="sh-link">${esc(inviteText)}</textarea>
        <div class="btn-row" style="margin:10px 0 18px"><button class="btn small" id="sh-link-share" hidden>${L("发给朋友…", "Send to a Friend…")}</button><button class="btn small" data-copy="sh-link">${L("复制邀请", "Copy Invite")}</button><button class="btn small ghost" data-close>${L("关闭", "Close")}</button></div>
        <details class="sh-more"><summary>${L("档案码（备用）", "Archive code (backup)")}</summary><p class="sh-hint">${L("链接打不开时，让朋友把这段码粘贴到「朋友」页。", "If the link won’t open, your friend can paste this code on the Friends page.")}</p><textarea class="field" readonly id="sh-code">${esc(code)}</textarea><div class="btn-row" style="margin-top:10px"><button class="btn small ghost" data-copy="sh-code">${L("复制档案码", "Copy Archive Code")}</button></div></details>`
        : `<p>${L("当前是本地文件，没有可以直接打开的网址，所以请把下面这段档案码发给朋友，让对方粘贴到「朋友」页导入。", "This page is a local file with no shareable URL. Send the archive code below to a friend and ask them to paste it into the Friends page.")}</p>
        <textarea class="field" readonly id="sh-code">${esc(code)}</textarea>
        <div class="btn-row" style="margin-top:10px"><button class="btn small" data-copy="sh-code">${L("复制档案码", "Copy Archive Code")}</button><button class="btn small ghost" data-close>${L("关闭", "Close")}</button></div>`}
      </div>
    `, (m) => {
      m.querySelector('.card').classList.add('sh-card');
      m.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copy($('#' + b.dataset.copy, m).value)));
      // 手机浏览器支持系统分享面板时，直接把邀请文字和链接交给它（可选微信等）
      const ls = $('#sh-link-share', m);
      if (ls && navigator.share) {
        ls.hidden = false;
        ls.addEventListener('click', async () => { try { await navigator.share({ title: L('人格档案馆', 'Persona Archive'), text: inviteMsg, url: inv }); } catch (e) { /* 用户取消 */ } });
      }
      const cache = {}; let curBlob = null, curName = '', urls = [];
      const box = $('.sh-img', m), save = $('#sh-save', m), nat = $('#sh-native', m);
      async function show(t) {
        m.querySelectorAll('.sh-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
        $('[data-p="img"]', m).hidden = t === 'code';
        $('[data-p="code"]', m).hidden = t !== 'code';
        if (t === 'code') return;
        box.innerHTML = `<span class="sh-load mono">${L("生成中…", "Generating…")}</span>`;
        if (!cache[t]) {
          const cv = t === 'vol' ? await shareVolImage(curV, db.me.results[curV.id], db.me) : await shareCardImage();
          const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
          const url = URL.createObjectURL(blob); urls.push(url);
          cache[t] = { blob, url, name: `${L('人格档案', 'Persona-Archive')}-${db.me.name}-${t === 'vol' ? curV.title : L("档案卡", "File Card")}.png`.replace(/[\\/:*?"<>|]/g, '') };
        }
        if (!m.isConnected) return;
        ({ blob: curBlob, name: curName } = cache[t]);
        box.innerHTML = `<img src="${cache[t].url}" alt="${L("分享图预览", "Share image preview")}">`;
        // 支持系统分享面板（多数手机浏览器）时，多给一个「分享到…」
        try { nat.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([curBlob], curName, { type: 'image/png' })] })); } catch (e) { nat.hidden = true; }
      }
      if (save) save.addEventListener('click', () => {
        if (!curBlob) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(curBlob); a.download = curName;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast(L("图片已开始下载；如果没有反应，可以长按或右键图片另存", "Your image is downloading. If nothing happens, press and hold or right-click the image to save it."));
      });
      nat.addEventListener('click', async () => {
        try { await navigator.share({ files: [new File([curBlob], curName, { type: 'image/png' })], title: L("人格档案馆", "Persona Archive") }); } catch (e) { /* 用户取消 */ }
      });
      m.querySelectorAll('.sh-tabs button').forEach((b) => b.addEventListener('click', () => show(b.dataset.t)));
      // 弹窗关闭时释放预览图
      const mo = new MutationObserver(() => { if (!m.isConnected) { urls.forEach((u) => URL.revokeObjectURL(u)); mo.disconnect(); } });
      mo.observe(document.body, { childList: true });
      show(inv && !isWeChat ? 'code' : curV ? 'vol' : 'card');
    });
  }

  /* ---------- 恢复图：档案卡的样子 + 下方的大号恢复二维码 ----------
     二维码里是 #restore= 链接，带着自己的全部结果（不含朋友）。任何手机相机或微信扫一下，就能在新设备、新浏览器上收回印章。
     原来叫「档案图」，上半是高维档案压平的曼陀罗；测试多了会太密，改成档案卡。 */
  const KEY_SAVED = 'pa.keySaved'; // { n: 生成时的印章数, date }
  const restoreLink = () => (siteURL() ? siteURL() + '#restore=' + makeCode() : null);
  function qrFor(text) {
    // 优先 M 级纠错（照片、屏幕反光时更稳）；太密时退到 L 级
    let q;
    for (const ec of ['M', 'L']) { q = qrcode(0, ec); q.addData(text); q.make(); if (q.getModuleCount() <= 89) break; }
    return q;
  }
  const archiveKeyImage = (link) => shareCardImage({ key: true, url: link });
  function openArchiveKey() {
    const done = stampedBooks();
    if (!done.length) { toast(L("还没有任何印章，先做一册测试吧", "No stamps yet. Take a test first.")); return; }
    const link = restoreLink();
    // 手机上「存到相册」走系统分享面板（iPhone 选「存储图像」，安卓选相册或保存到设备）；
    // 直接下载在 iPhone 上只会进「文件」App。微信内置浏览器两样都不支持，只能长按图片。
    const touch = matchMedia('(pointer: coarse)').matches;
    if (!link || typeof qrcode !== 'function') { toast(L("本地文件没有网址，生成不了可扫码的恢复图；请用备份文件", "This local copy has no web address, so it can’t make a scannable key. Use a backup file instead.")); return; }
    modal(`
      <div class="eyebrow">${L("Restore Image · 恢复图", "Restore Image")}</div>
      <h4>${L("把这张图存进相册", "Save this image to your photos")}</h4>
      <div class="sh-img"><span class="sh-load mono">${L("生成中…", "Generating…")}</span></div>
      <p class="sh-hint">${L(`档案只存在这个浏览器里。换手机、换浏览器，或档案被浏览器清理后，用相机或微信扫图下方的码，就能找回这 ${done.length} 枚印章。朋友列表不在图里，需要的话再导出一份备份文件。`, `Your archive lives only in this browser. If you switch phones or browsers, or the browser clears its data, scan the code in the corner with your camera to get ${done.length === 1 ? 'your stamp' : `these ${done.length} stamps`} back. Friends aren’t included; export a backup file if you need them too.`)}${isWeChat ? L("长按图片，选「保存图片」。", " Press and hold the image to save it.") : ''}</p>
      <div class="btn-row">
        <button class="btn small" id="ak-photo" hidden>${L("存到相册", "Save to Photos")}</button>
        ${isWeChat ? '' : `<button class="btn small${touch ? ' ghost' : ''}" id="ak-save">${touch ? L("存为文件", "Save as File") : L("保存图片", "Save Image")}</button>`}
        <button class="btn small ghost" id="ak-native" hidden>${L("分享到…", "Share…")}</button>
        <button class="btn small ghost" data-close>${L("关闭", "Close")}</button>
      </div>
      <p class="sh-hint" id="ak-tip">${isWeChat ? L("长按上方图片，选「保存图片」，就存进相册了。", "Press and hold the image above, then choose Save Image.") : ''}</p>
      <details class="sh-more"><summary>${L("恢复链接（备用）", "Restore link (backup)")}</summary><p class="sh-hint">${L("扫不了码时，在新设备上打开这个链接也能恢复；从主屏幕打开的网站，可以把它粘贴到「我的档案 → 恢复档案」。", "If scanning doesn’t work, open this link on the new device. For the Home Screen version, paste it into My File → Restore.")}</p>
        <textarea class="field" readonly id="ak-link">${esc(link)}</textarea>
        <div class="btn-row" style="margin-top:10px"><button class="btn small ghost" id="ak-copy">${L("复制链接", "Copy Link")}</button></div></details>
    `, async (m) => {
      m.querySelector('.card').classList.add('sh-card');
      $('#ak-copy', m).addEventListener('click', () => copy($('#ak-link', m).value));
      const cv = await archiveKeyImage(link);
      const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
      const url = URL.createObjectURL(blob);
      const fname = `${L('人格档案恢复图', 'Persona-Archive-Restore')}-${(db.me.name || L('无名氏', 'Anonymous')).replace(/[\\/:*?"<>|]/g, '')}-${today()}.png`;
      if (!m.isConnected) { URL.revokeObjectURL(url); return; }
      $('.sh-img', m).innerHTML = `<img src="${url}" alt="${L("恢复图", "Restore image")}">`;
      kv.set(KEY_SAVED, { n: done.length, date: today() });
      const save = $('#ak-save', m), nat = $('#ak-native', m);
      if (save) save.addEventListener('click', () => {
        const a = document.createElement('a'); a.href = url; a.download = fname;
        document.body.appendChild(a); a.click(); a.remove();
        toast(L("图片已开始下载；如果没有反应，可以长按或右键图片另存", "Your image is downloading. If nothing happens, press and hold or right-click the image to save it."));
      });
      const file = new File([blob], fname, { type: 'image/png' });
      let canFiles = false;
      try { canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canFiles = false; }
      const shareFile = async () => { try { await navigator.share({ files: [file], title: L("人格档案馆", "Persona Archive") }); } catch (e) { /* 用户取消 */ } };
      const photo = $('#ak-photo', m), tip = $('#ak-tip', m);
      if (touch && canFiles && !isWeChat) {
        photo.hidden = false;
        photo.addEventListener('click', shareFile);
        tip.textContent = L("点「存到相册」后，在弹出的菜单里选「存储图像」（iPhone）或相册、保存到设备（安卓）。「存为文件」会存进「文件」或下载文件夹。", "Tap Save to Photos, then choose Save Image (iPhone) or your gallery / Save to device (Android). Save as File puts it in Files or Downloads.");
      } else if (touch && !isWeChat) {
        tip.textContent = L("长按上方图片，选「存储图像」或「保存图片」，就存进相册了；「存为文件」会存进「文件」或下载文件夹。", "Press and hold the image above, then choose Save Image to put it in your photos. Save as File puts it in Files or Downloads.");
      }
      tip.hidden = !tip.textContent;
      nat.hidden = touch || !canFiles;
      nat.addEventListener('click', shareFile);
      const mo = new MutationObserver(() => { if (!m.isConnected) { URL.revokeObjectURL(url); mo.disconnect(); } });
      mo.observe(document.body, { childList: true });
    });
  }
  // 扫恢复图打开的 #restore= 链接：把图里的结果收回本机档案
  function restoreSelf(code) {
    const f = parseCode(code);
    const n = stampedBooks(f.results).length;
    if (!n) throw new Error(L("这张恢复图里没有可恢复的结果", "This archive key has no results to restore."));
    const mine = stampedBooks().length;
    if (mine && f.id !== db.me.id && !confirm(L(`这台设备上已经有一份档案（${mine} 枚印章）。把恢复图里的 ${n} 枚印章合并进来吗？同一册保留日期较新的那份。`, `This device already has an archive with ${mine} stamps. Merge the ${n} stamps from this key into it? For each volume, the newer result is kept.`))) return null;
    mergeBackup({ me: { id: f.id, name: f.name === '无名氏' ? '' : f.name, created: today(), results: f.results }, friends: [], private: {} });
    return n;
  }
  // 做完第一册后提醒一次：存恢复图
  function keyNudge() {
    if (!kv.get('pa.keyNudge') || $('#key-nudge')) return;
    kv.del('pa.keyNudge');
    const el = document.createElement('div');
    el.id = 'key-nudge'; el.className = 'key-nudge card';
    el.innerHTML = `<p>${L("档案只存在这个浏览器里，清理数据或换设备就没了。存一张恢复图到相册，以后扫码就能找回。", "Your archive lives only in this browser and disappears if data is cleared or you switch devices. Save an archive key image to your photos and scan it later to get everything back.")}</p>
      <div class="btn-row"><button class="btn small" id="kn-go">${L("存一张恢复图", "Save a Restore Image")}</button><button class="btn small ghost" id="kn-no">${L("以后再说", "Later")}</button></div>`;
    document.body.appendChild(el);
    $('#kn-go', el).addEventListener('click', () => { el.remove(); openArchiveKey(); });
    $('#kn-no', el).addEventListener('click', () => el.remove());
  }

  /* ---------- 页面：朋友 ---------- */
  function pageFriends(view, prefill) {
    setBar('friends', L("FRIENDS · 朋友档案", "FRIENDS"));
    view.innerHTML = `
      <section class="wrap page-title">
        <div class="eyebrow">Friends</div>
        <h2>${L("朋友档案", "Friend Files")}</h2>
        <p>${L("把朋友发来的档案码或链接粘贴到下面。同一个人再次导入会覆盖成最新结果。", "Paste a friend’s archive code or link below. Importing the same friend again replaces their saved results with the latest ones.")}</p>
      </section>
      <section class="wrap">
        <div class="card" style="padding:18px">
          <label class="eyebrow" for="imp">${L("导入档案码 / Import", "Import Archive Code")}</label>
          <textarea id="imp" class="field" style="margin-top:8px" placeholder="${L("PA1.xxxxxx 或包含 #import= 的链接", "PA1.xxxxxx or a link containing #import=")}">${esc(prefill || '')}</textarea>
          <div class="btn-row" style="margin-top:10px"><button class="btn small" id="imp-btn">${L("导入", "Import")}</button></div>
        </div>
        <div class="section-h"><h3>${L("已收录", "Saved Files")}</h3><span class="eyebrow">${db.friends.length} ${L('份', 'files')}</span></div>
        ${db.friends.length ? `<div class="friends">${db.friends.map((f) => `
          <div class="card friend">
            <div class="fh"><b>${esc(displayName(f.name))}</b><span class="mono" style="font-size:11px;color:var(--mute)">${esc(f.updated || f.imported)}</span></div>
            <div class="fs">${stampedBooks(f.results).map((v) => stampHTML(v, record(v, f.results), { small: true, href: `#/v/${v.id}/result/${encodeURIComponent(f.id)}` })).join('') || `<span class="empty-note">${L("这份档案里还没有印章", "No stamps in this file yet.")}</span>`}</div>
            <div class="ff"><a class="btn small ghost" href="#/friend/${encodeURIComponent(f.id)}">${L("与我对照", "Compare with Me")}</a><button class="linkbtn" data-del="${esc(f.id)}">${L("移出档案", "Remove File")}</button></div>
          </div>`).join('')}</div>` : `<p class="empty-note" style="margin-bottom:80px">${L("还没有朋友的档案。先把你的档案码发给朋友，请他们做完测试后回传。", "No friend files yet. Send friends your archive code and ask them to share theirs after taking the tests.")}</p>`}
      </section>`;
    $('#imp-btn').addEventListener('click', () => {
      try {
        const r = importCode($('#imp').value);
        toast(r.updated ? L(`已更新 ${displayName(r.friend.name)} 的档案`, `Updated ${displayName(r.friend.name)}’s file`) : L(`已收录 ${displayName(r.friend.name)}`, `Added ${displayName(r.friend.name)}`));
        render();
      } catch (e) { toast(e.message); }
    });
    view.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const f = db.friends.find((x) => x.id === b.dataset.del);
      if (f && confirm(L(`把 ${displayName(f.name)} 的档案移出？（之后可以用档案码重新导入）`, `Remove ${displayName(f.name)}’s file? You can import it again with their archive code.`))) {
        db.friends = db.friends.filter((x) => x !== f); save(); render();
      }
    }));
  }

  /* ---------- 页面：与某位朋友对照 ---------- */
  function comparePillars(f, me) {
    const data = vol('ganzhi');
    if (!data?.books) return '';
    const side = (b, owner, suffix) => {
      const rec = record(b, owner.results);
      if (rec) return `<div>${stampHTML(b, rec, {small:true, href:`#/v/${b.id}/result${suffix}`})}</div>`;
      return suffix ? '<span>—</span>' : `<a href="#/v/${b.id}">${L('去做','Start')} →</a>`;
    };
    return `<div class="section-h"><h3>No.18 ${data.title}</h3></div>
      <div class="pillar-compare"><span></span><b>${esc(me)}</b><b>${esc(displayName(f.name))}</b>
      ${data.books.map(b => `<span>${b.no}<br>${b.title}</span>${side(b,db.me,'')}${side(b,f,'/'+encodeURIComponent(f.id))}`).join('')}</div>`;
  }
  const cmpOpen = {}; // 每位朋友打开着哪几册，看完整结果再回来时保持原样
  let cameFrom = '', lastBook = '';
  function pageFriend(view, fid) {
    const f = db.friends.find((x) => x.id === fid);
    if (!f) { location.hash = '#/friends'; return; }
    setBar('friends', L("COMPARE · 对照", "COMPARE"));
    const me = db.me.name || L("我", "You");
    const both = stampedBooks().filter(v => v.ready && record(v, f.results));
    // 十几册全摊开在手机上有十九屏，先只列两人的结果，点开再看细节；从哪一册过来就先打开哪一册。
    const pairs = both.filter((v) => !v.dataId);
    const left = ordinaryBooks().filter((v) => v.ready && !both.includes(v));
    const lackMe = left.filter((v) => !db.me.results[v.id]), lackThem = left.filter((v) => db.me.results[v.id]);
    const invited = kv.get(INVITE_KEY);
    const from = cameFrom || (invited && invited.fid === f.id ? invited.v : '');
    const opened = cmpOpen[fid] || (cmpOpen[fid] = new Set());
    if (from) opened.add(from);
    view.innerHTML = `
      <section class="wrap page-title">
        <div class="eyebrow">${L("Compare · 对照", "Compare")}</div>
        <h2>${esc(me)} × ${esc(displayName(f.name))}</h2>
        <p>${both.length ? L(`你们共同做过 ${both.length} 册测试。`, `Tests you have both taken: ${both.length}.`) : L("你们还没有共同做过的测试。", "You have no tests in common yet.")}</p>
        ${volumes.some((v) => db.me.results[v.id]) ? `<div class="btn-row" style="margin-top:14px"><button class="btn small" id="send-back">${L(`把我的结果发给 ${esc(displayName(f.name))}`, `Send my results to ${esc(displayName(f.name))}`)}</button></div><p class="sh-hint" style="margin-top:6px">${L('对方打开后，在 TA 那边也能看到这份对照。', 'Once they open it, they’ll see this comparison on their side too.')}</p>` : ''}
      </section>
      <section class="wrap" style="margin-bottom:80px">
        ${pairs.length > 1 ? `<div class="cmp-tools"><span class="eyebrow">${L('点开一册看对照', 'Open a volume to compare')}</span><button type="button" class="linkbtn" id="cmp-all"></button></div>` : ''}
        ${pairs.map((v) => { const a = v.stamp(db.me.results[v.id]).name, b = v.stamp(f.results[v.id]).name; return `<details class="cmp-fold" data-cmp="${v.id}" style="--vol:${v.color}"${opened.has(v.id) || pairs.length === 1 ? ' open' : ''}>
          <summary><span class="mono">${v.no}</span><b>${esc(v.title)}</b><span class="two${a === b ? ' same' : ''}"><i>${esc(a)}</i><i>${esc(b)}</i></span></summary>
          <div class="cmp-body"><p class="cmp-full"><a class="linkbtn" href="#/v/${v.id}/result/${encodeURIComponent(f.id)}">${L(`看 ${esc(displayName(f.name))} 的完整结果`, `View ${esc(displayName(f.name))}’s full results`)} →</a></p>
          ${v.compare(db.me.results[v.id], f.results[v.id], { me, them: displayName(f.name) })}</div></details>`; }).join('')}
        ${comparePillars(f, me)}
        ${left.length ? `<div class="cmp-left">
          ${lackMe.length ? `<p><b>${L('你还没做', 'You haven’t taken')}</b>${lackMe.map((v) => `<a href="#/v/${v.id}">${esc(v.title)} →</a>`).join('')}</p>` : ''}
          ${lackThem.length ? `<p><b>${L(`${esc(displayName(f.name))} 还没做`, `${esc(displayName(f.name))} hasn’t taken`)}</b>${lackThem.map((v) => `<span>${esc(v.title)}</span>`).join('')}</p>` : ''}
        </div>` : ''}
      </section>`;
    const sb = $('#send-back'); if (sb) sb.addEventListener('click', () => openShare({ back: displayName(f.name) }));
    const folds = [...view.querySelectorAll('[data-cmp]')], all = $('#cmp-all');
    const label = () => { if (all) all.textContent = folds.every((d) => d.open) ? L('全部收起', 'Collapse all') : L('全部展开', 'Expand all'); };
    folds.forEach((d) => d.addEventListener('toggle', () => { opened[d.open ? 'add' : 'delete'](d.dataset.cmp); label(); }));
    if (all) all.addEventListener('click', () => { const open = !folds.every((d) => d.open); folds.forEach((d) => { d.open = open; }); });
    label();
    const target = from && folds.length > 1 && folds.find((d) => d.dataset.cmp === from);
    if (target) setTimeout(() => { if (target.isConnected) target.scrollIntoView(); }); // 换页后会先回到页顶，等它回完再定位
    const inv = kv.get(INVITE_KEY); if (inv && inv.fid === f.id) kv.del(INVITE_KEY);
  }

  /* ---------- 页面：关于与致谢 ----------
     各册题库、类型文案与部分插画取自原作者的网站或小程序，这里逐一注明出处并致谢。 */
  const CREDITS = [
    ['ppti', L('who-ology（@who-ology）', 'who-ology (@who-ology)'), 'https://who-ology.buzz', L('题库、人格文案与插画', 'Questions, type write-ups and illustrations')],
    ['lsti', L('who-ology（@who-ology）', 'who-ology (@who-ology)'), 'https://who-ology.buzz/lsti', L('题库、角色文案与插画', 'Questions, character write-ups and illustrations')],
    ['soulmap', L('灵魂地图原作者', 'Original Soul Map author'), 'https://wxydayie8888.github.io/soul-map', L('题库、计分与原型文案；插画为本站据原型重绘', 'Questions, scoring and archetype write-ups; illustrations redrawn for this site')],
    ['aiti', L('林亦LYi', 'Lin Yi (LYi)'), 'https://aiti.lyihub.com', L('题库、计分与类型文案、插画', 'Questions, scoring, type write-ups and illustrations')],
    ['phitype', 'XyZ', 'https://neuroxyz.cn/tests/phitype.html', L('题库、计分与类型文案；插画为本站新绘', 'Questions, scoring and type write-ups; illustrations drawn for this site')],
    ['cpti', L('微信小程序「CPTI测试」', 'The “CPTI Test” WeChat mini program'), '', L('题库与关系文案、插画；两人关系的判定规则为本站自拟', 'Questions, relationship write-ups and illustrations; the pairing rules are this site’s own')],
    ['sbti', L('Q肉儿串', 'Q Rou’er Chuan'), 'https://cssbti.cn', L('题库、计分与人格文案；插画据原版高清重绘', 'Questions, scoring and type write-ups; illustrations redrawn in high resolution from the originals')],
    ['dichos', '15dichos', 'https://15dichos.github.io', L('题库、计分、类型标准分与二分法说明、图标（MIT 协议）；类型中文名、介绍与关系表为本站补写', 'Questions, scoring, type reference scores, dichotomy notes and icons (MIT); type names, write-ups and the relation table are this site’s own')],
    ['hogwarts', 'wizard-tool.com', 'https://wizard-tool.com/tests/hogwarts-sorting.html', L('题库、判分、四院判词与院徽；原题来自 wizardmore 的 Extended Sorting Hat Quiz，译文来自 Pottermore 中文；四院介绍为本站补写', 'Questions, scoring, house verdicts and crests; the quiz is wizardmore’s Extended Sorting Hat Quiz in the Pottermore Chinese translation; house write-ups are this site’s own')],
    ['isme', L('戏姬しきコ（小红书）', 'Shikiko (Xiaohongshu)'), 'https://isme-art-personality.netlify.app', L('题库、计分、流派文案、光谱与配图（作品图版权归各自作者与收藏机构）', 'Questions, scoring, movement write-ups, spectra and artwork images (artworks belong to their artists and collections)')],
    ['rbti', L('wandering reader（小红书）', 'wandering reader (Xiaohongshu)'), 'https://www.rbti.com.cn', L('题库、计分、人物代码与人物文案；原站标注 50 位，实际资料列表为 47 位', 'Questions, scoring, character codes and write-ups; the original advertises 50 characters but lists 47')],
    ['bird', L('@什么禽况（公众号）', '@什么禽况 (WeChat)'), 'https://octsanworld.com/', L('测测你是什么鸟的题目、判分、鸟类文案与插画', 'Which Bird Are You questions, scoring, profiles and illustrations')],
    ['acgti', 'tianxingleo/ACGTI · Apache-2.0', 'https://github.com/tianxingleo/ACGTI', L('修改自原项目，非官方。原站角色立绘与插图为 AI 生成或自绘的同人衍生创作。', 'Unofficial adaptation of the original project. Character illustrations are AI-generated or hand-drawn fan art.')],
    ['city', L('人格档案馆','Persona Archive'), '', L('本馆原创，结果只供自我观察与聊天。','An archive original for self-reflection and conversation only.')],
    ['ganzhi', L('人格档案馆','Persona Archive'), '', L('天干区的取象、性格与喜忌据传统命理说法整理改写，只取性格面，不作命运断语。','Heavenly Stem imagery, traits and affinities are adapted from traditional Chinese metaphysics, kept to personality only, with no predictions.')],
    ['gaokao', L('人格档案馆','Persona Archive'), '', L('题目是 2022 年高考原题：语数英用新高考 I 卷，选考科目用福建卷。投档线与一分一段表取自福建省教育考试院公布的数据。校徽、校名书法归各高校所有；《杜甫像》为蒋兆和所作，祖冲之像取自 1955 年邮票，《荀子像》与书影取自人教版语文必修三，权利归原作者与出版者。学情报告仿照智学网的样子重画，与智学网无关，猫头鹰图标归智学网所有。都只作非商用的模拟，权利人如有异议即移除。','Questions come from the 2022 Gaokao papers. Admission lines and score distribution follow figures published by the Fujian exam authority. Emblems and name calligraphy belong to the universities. The Du Fu portrait is by Jiang Zhaohe, the Zu Chongzhi portrait is from a 1955 stamp, and the Xunzi pictures are from a People’s Education Press textbook. The learning report is redrawn after Zhixue, with no affiliation; the owl icon belongs to Zhixue. All appear only in this non-commercial simulation, and we will remove them on request.')],
    ['dongwusu', '茉灵智库', 'https://jasnode.github.io/Animal-sculpture/', L('放映厅的题目与判分来自动物塑测试旧版（茉灵智库，题目来源 @珊瑚鲤鱼），原站标注公益、禁止商用；本馆非官方移植，非商业', 'Cinema questions and scoring from the original Animal Sculpture quiz by 茉灵智库, questions by @珊瑚鲤鱼. The original is for public benefit and prohibits commercial use. Unofficial, noncommercial adaptation.')],
    ['love', L('人格档案馆','Persona Archive'), '', L('本馆原创，结果只供自我观察与聊天。','An archive original for self-reflection and conversation only.')],
    ['laufey', 'Melissa · The Final Hour', 'https://laufeyti.pages.dev/', L('非官方粉丝项目。题目、判分与文案来自原站。判分展示唯一差异在于次要时代低于 10% 时，原站随机显示 10%–15%，本册按答卷固定在同一范围。', 'Non-official fan project. Questions, scoring and text by Melissa. The only scoring display change is that secondary matches below 10% use a repeatable 10–15% per answer sheet instead of a random 10–15%.')]
  ];
  function pageAbout(view) {
    setBar('', L('ABOUT · 关于与致谢', 'ABOUT'));
    view.innerHTML = `
      <section class="wrap page-title about">
        <div class="eyebrow">${L('About · 关于', 'About')}</div>
        <h2>${L('关于与致谢', 'About & Credits')}</h2>
        <p>${L('人格档案馆把几套网上流行的人格测试收进同一个档案，方便和朋友对照着玩。不商用、不收集数据：所有结果只存在你自己的设备上，分享时才打包进链接。', 'Persona Archive gathers a few popular online personality tests into one file so friends can compare results for fun. It is non-commercial and collects no data: every result stays on your own device and is only packed into a link when you choose to share it.')}</p>
        <p>${L('各册的题目、计分、文案与插画属于原作者，在此致谢。原作者如不希望内容出现在这里，请<a href="https://github.com/Lichtkreis99/persona-archive/issues" target="_blank" rel="noopener">在这里留言</a>，会尽快撤下。', 'The questions, scoring, write-ups and illustrations of each volume belong to their original creators — thank you. If you are one of them and would rather your work not appear here, please <a href="https://github.com/Lichtkreis99/persona-archive/issues" target="_blank" rel="noopener">leave a note here</a> and it will be taken down promptly.')}</p>
      </section>
      <section class="wrap about-list" style="margin-bottom:80px">
        ${CREDITS.map(([id, who, url, what]) => { const v = vol(id); return v ? `<div class="about-row" style="--vol:${v.color}"><span class="mono">No.${v.no}</span><b>${esc(v.title)}</b><span>${esc(who)}${url ? ` · <a href="${url}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\//, ''))}</a>` : ''}</span><i>${esc(what)}</i></div>` : ''; }).join('')}
        <p class="mute" style="margin-top:28px;font-size:13px">${L('字体：思源宋体（Noto Serif SC）、Source Serif 4，均以 SIL Open Font License 1.1 授权（<a href="assets/fonts/OFL.txt" target="_blank" rel="noopener">许可证</a>）。设备自带更合适的字体时优先用自带的。', 'Fonts: Noto Serif SC and Source Serif 4, both under the SIL Open Font License 1.1 (<a href="assets/fonts/OFL.txt" target="_blank" rel="noopener">licence</a>). Fonts already on your device are used first when available.')}</p>
      </section>`;
  }

  /* ---------- 页面：朋友发来的邀请 ---------- */
  function pageInvite(view, fid, vid) {
    const f = db.friends.find((x) => x.id === fid);
    if (!f) { location.hash = '#/friends'; return; }
    const who = esc(displayName(f.name));
    const theirs = stampedBooks(f.results).filter(v => v.ready);
    const requested = theirs.filter(b => b.id === vid || b.dataId === vid);
    const options = requested.length ? requested : theirs;
    const v = options.find(b => !record(b)) || options[0];
    if (!v) { location.hash = '#/friend/' + encodeURIComponent(fid); return; }
    const mine = !!record(v);
    if (!mine) kv.set(INVITE_KEY, { fid, v: v.id });
    setBar('friends', L('INVITATION · 邀请', 'INVITATION'));
    const s = v.stamp(record(v, f.results));
    const featured = v.dataId ? theirs.filter(b => b.dataId === v.dataId) : [v];
    const others = theirs.filter(b => !featured.includes(b));
    const smallStamp = b => stampHTML(b, record(b, f.results), {
      small: true, href: record(b) ? `#/friend/${encodeURIComponent(fid)}` : `#/v/${b.id}`
    });
    view.innerHTML = `
      <section class="wrap page-title invite" style="--vol:${v.color}">
        <div class="eyebrow">${L('Invitation · 邀请', 'Invitation')}</div>
        <h2>${L(`${who} 邀你来对照`, `${who} wants to compare with you`)}</h2>
        <p>${L(`TA 在 No.${v.no} ${esc(v.title)} 里测出了「${esc(s.name)}」。你也测一测，看看你们俩合不合。`, `They took No.${v.no} ${esc(v.title)} and got “${esc(s.name)}”. Take it too and see how you two line up.`)}</p>
        <div class="invite-stamp fs">${v.dataId ? featured.map(smallStamp).join('') : stampHTML(v, record(v, f.results))}</div>
        <div class="btn-row invite-cta">
          ${mine ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('看我们俩的对照 →', 'See Our Comparison →')}</a>`
                 : `<a class="btn" href="#/v/${v.id}">${L(`我也测一下 · ${esc(v.title)}`, `Take ${esc(v.title)} Too`)}</a>`}
        </div>
        ${others.length ? `<div class="section-h" style="margin-top:44px"><h3>${L(`${who} 的其他印章`, `${who}’s other stamps`)}</h3></div>
        <div class="fs">${others.map(smallStamp).join('')}</div>` : ''}
        <p class="empty-note" style="margin-top:36px">${L('已把 TA 的档案收进你的「朋友」页；结果只存在你这台设备上。', 'Their file is now saved on your Friends page. Results are stored only on this device.')}</p>
      </section>`;
  }

  /* 测完被邀请的那一册后，在自己的结果页底部提示去看对照 */
  function inviteBar(parts) {
    const old = $('#invite-bar'); if (old) old.remove();
    const inv = kv.get(INVITE_KEY);
    if (!inv || parts[0] !== 'v' || (parts[1] !== inv.v && parts[1] !== displayBook(inv.v)?.dataId) || parts[2] !== 'result' || parts[3]) return;
    const f = db.friends.find((x) => x.id === inv.fid);
    const b = displayBook(inv.v) || vol(inv.v);
    if (!f || !b || !record(b) || !record(b, f.results)) return;
    const a = document.createElement('a');
    a.id = 'invite-bar'; a.className = 'invite-bar'; a.href = '#/friend/' + encodeURIComponent(f.id);
    a.innerHTML = `<span>${L(`和 ${esc(displayName(f.name))} 的对照出来了`, `Your comparison with ${esc(displayName(f.name))} is ready`)}</span><b>${L('去看 →', 'View →')}</b>`;
    a.addEventListener('click', () => kv.del(INVITE_KEY));
    document.body.appendChild(a);
  }

  /* ---------- 路由 ---------- */
  function render() {
    const view = $('#view');
    const h = location.hash;
    if (h.startsWith('#invite=')) {
      const [code, q] = h.slice(8).split('&');
      const vid = (q || '').startsWith('v=') ? q.slice(2) : '';
      try {
        const r = importCode(code);
        history.replaceState(null, '', location.pathname + location.search + `#/invite/${encodeURIComponent(r.friend.id)}${vid ? '/' + vid : ''}`);
      } catch (e) {
        toast(e.message);
        history.replaceState(null, '', location.pathname + location.search + '#/');
      }
      return render();
    }
    if (h.startsWith('#restore=')) {
      const code = h.slice(9);
      history.replaceState(null, '', location.pathname + location.search + '#/me');
      try { const n = restoreSelf(code); if (n) toast(L(`已从恢复图恢复 ${n} 枚印章`, `Restored ${n} stamps from your archive key`)); } catch (e) { toast(e.message); }
      return render();
    }
    if (h.startsWith('#import=')) {
      const code = h.slice(8);
      history.replaceState(null, '', location.pathname + location.search + '#/friends');
      return finish(() => pageFriends(view, code));
    }
    const parts = h.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (parts[0] === 'wheel' || parts[0] === 'hyper') { history.replaceState(null, '', location.pathname + location.search + '#/me'); return render(); }
    cameFrom = parts[0] === 'friend' ? lastBook : '';
    lastBook = parts[0] === 'v' ? parts[1] : '';
    finish(() => {
      if (parts[0] === 'me') return pageMe(view);
      if (parts[0] === 'friends') return pageFriends(view);
      if (parts[0] === 'friend' && parts[1]) return pageFriend(view, parts[1]);
      if (parts[0] === 'invite' && parts[1]) return pageInvite(view, parts[1], parts[2]);
      if (parts[0] === 'about') return pageAbout(view);
      const v = displayBook(parts[1]) || vol(parts[1]);
      if (parts[0] === 'v' && v?.ready) {
        document.body.dataset.vol = v.dataId || v.id;
        setBar('', `No.${v.no} · ${v.title}`);
        return v.route(view, parts.slice(2), ctx);
      }
      return pageShelf(view);
    });
    inviteBar(parts);
    if (parts[0] === 'v' && ((parts[2] === 'result' && !parts[3]) || (parts[3] === 'result' && !parts[4]))) setTimeout(() => { if (location.hash === h) keyNudge(); }, 2600);
  }
  function finish(fn) {
    const view = $('#view');
    if (typeof view._cleanup === 'function') { view._cleanup(); view._cleanup = null; }
    delete document.body.dataset.vol; delete document.body.dataset.tone;
    fn();
    view.classList.remove('page-enter'); void view.offsetWidth; view.classList.add('page-enter');
    tintBar();
    window.scrollTo(0, 0);
  }

  /* ---------- 夜间模式 ----------
     pa.theme：'light' / 'dark'，没有就跟随系统；写在 <html data-theme>，只影响共用页面（见 base.css）。 */
  // 开屏和动效分级共用媒体查询，精简 DOM 环境可能没有 matchMedia。
  const mediaQuery = query => typeof matchMedia === 'function' ? matchMedia(query) : { matches: false };
  const THEME_KEY = 'pa.theme', sysDark = mediaQuery('(prefers-color-scheme: dark)');
  const themePref = () => { try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : 'auto'; } catch (e) { return 'auto'; } };
  const themeLabel = () => ({ auto: L('外观：跟随系统', 'Theme: System'), light: L('外观：浅色', 'Theme: Light'), dark: L('外观：深色', 'Theme: Dark') })[themePref()];
  function applyTheme() { const p = themePref(); document.documentElement.dataset.theme = p === 'auto' ? (sysDark.matches ? 'dark' : 'light') : p; tintBar(); }
  function nextTheme() { // 跟随系统 → 与系统相反的一种 → 另一种 → 跟随系统；第一下就能看到变化
    const p = themePref(), flip = sysDark.matches ? 'light' : 'dark', same = sysDark.matches ? 'dark' : 'light', to = p === 'auto' ? flip : p === flip ? same : 'auto';
    try { if (to === 'auto') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, to); } catch (e) { /* 存不了就只在这次生效 */ }
    applyTheme();
  }
  function flipTheme() { const to = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; try { if (to === (sysDark.matches ? 'dark' : 'light')) localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, to); } catch (e) { /* 存不了就只在这次生效 */ } applyTheme(); document.querySelectorAll('.theme-sw').forEach((x) => { x.textContent = themeLabel(); }); }
  // 手机浏览器地址栏的颜色跟着页面走
  function tintBar() { const m = $('meta[name="theme-color"]'), b = document.body.dataset; if (m) m.content = !b.vol && (b.tone === 'dark' || document.documentElement.dataset.theme === 'dark') ? '#12110f' : '#F3F0E8'; }
  if (sysDark.addEventListener) sysDark.addEventListener('change', applyTheme);

  /* ---------- 动效分级 ----------
     rich：大屏 + 鼠标（电脑），各册的完整效果；lite：手机/平板，只留每册一两个记忆点；
     none：系统开了「减少动态效果」。写在 <html data-fx>，CSS 与各册脚本都按它分支。 */
  const fxQuery = {
    rich: mediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)'),
    none: mediaQuery('(prefers-reduced-motion: reduce)')
  };
  const fxLevel = () => (fxQuery.none.matches ? 'none' : fxQuery.rich.matches ? 'rich' : 'lite');
  const applyFx = () => { document.documentElement.dataset.fx = fxLevel(); };
  applyFx();
  Object.values(fxQuery).forEach((q) => q.addEventListener && q.addEventListener('change', applyFx));
  // 滚动显现：给 [data-rv] 加 .in。只在 rich 下隐藏初始状态（见 base.css），其余档位直接可见
  function reveal(root) {
    const els = [...root.querySelectorAll('[data-rv]')];
    if (fxLevel() !== 'rich' || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((e) => io.observe(e));
  }

  /* 各册可用的接口 */
  const ctx = {
    get fx() { return fxLevel(); },
    reveal,
    get db() { return db; },
    save, kv, esc, seeded, optOrder, today, toast, copy, modal, openShare, stampHTML,
    lang: LANG, L, data,
    // 离线单文件版会把图片内嵌进 window.PA_ASSETS；托管版直接用相对路径
    asset(p) { return (window.PA_ASSETS && window.PA_ASSETS[p]) || p; },
    setTone(t) { if (t) document.body.dataset.tone = t; else delete document.body.dataset.tone; },
    onLeave(fn) { $('#view')._cleanup = fn; },
    friend(id) { return db.friends.find((x) => x.id === id); },
    saveResult(volId, rec) {
      const first = !Object.keys(db.me.results).length;
      db.me.results[volId] = rec; save();
      if (first && !kv.get(KEY_SAVED)) kv.set('pa.keyNudge', 1);
      // 请浏览器把本站数据标为「持久」，减少被自动清理的可能（不支持或被拒绝时静默）
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* 忽略 */ }
    },
    // 答题时点选后原地标记选中，不重建整页，好让按下的反馈立刻出现；随后各册 300ms 换题。
    // 120ms 时选中态与各册的点选动效还没看清就翻走了，300ms 正好放完一次确认。
    ADVANCE_MS: 300,
    markPick(view, attr, isSel) {
      const els = [...view.querySelectorAll(`[data-${attr}]`)];
      const on = els.filter((b) => isSel(b.dataset[attr]));
      els.forEach((b) => {
        const was = b.classList.contains('sel'), now = on.includes(b);
        b.classList.toggle('sel', now);
        // 新选中的（或单选时再点一次同一项）给一次确认：轻按回弹，卡片类再加一圈外扩描边。
        // 用 Web Animations 叠加，不覆盖各册已有的 CSS 动画与 transform。
        if (now && (!was || on.length === 1) && ctx.fx !== 'none' && b.animate) {
          b.animate([{ scale: 1 }, { scale: 0.965, offset: 0.35 }, { scale: 1 }], { duration: 280, easing: 'cubic-bezier(.3,.7,.4,1)' });
          if (b.offsetWidth > 120 && !b.closest('[data-noring]')) b.animate([{ outline: '2px solid currentColor', outlineOffset: '0px' }, { outline: '2px solid transparent', outlineOffset: '9px' }], { duration: 380, easing: 'ease-out' });
        }
      });
      const nx = view.querySelector('#next'); if (nx) nx.disabled = false;
    }
  };

  window.PA = { register, ctx, volumes, lang: LANG, L, data };

  if (LANG === 'en') {
    document.title = 'Persona Archive';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = 'Explore different sides of your personality, collect stamps on one file card, and share and compare results with friends.';
    const brand = document.querySelector('.brand b');
    if (brand) brand.textContent = L('人格档案馆', 'Persona Archive');
    const labels = { shelf: L('书架', 'Shelf'), me: L('我的档案', 'My File'), friends: L('朋友', 'Friends') };
    document.querySelectorAll('.nav a[data-nav]').forEach((a) => { a.textContent = labels[a.dataset.nav] || a.textContent; });
  }

  /* 顶栏的语言切换：显示「另一种语言」的名字 */
  (() => {
    const nav = document.querySelector('.nav'); if (!nav) return;
    const a = document.createElement('a');
    a.href = '#'; a.className = 'lang-sw'; a.lang = LANG === 'en' ? 'zh-CN' : 'en';
    a.textContent = L('EN', '中文');
    a.setAttribute('aria-label', L('Switch to English', 'Switch to Chinese'));
    a.addEventListener('click', (e) => { e.preventDefault(); setLang(LANG === 'en' ? 'zh' : 'en'); });
    nav.appendChild(a);
    // 昼夜切换：点一下换到另一面；换回和系统相同的一面时就重新跟随系统。页脚那个还能指定「始终浅色／深色」
    const b = document.createElement('button'); b.type = 'button'; b.className = 'day-sw';
    b.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10 2.8a7.2 7.2 0 0 1 0 14.4z" fill="currentColor"/></svg>';
    b.setAttribute('aria-label', L('切换浅色与深色', 'Switch light and dark')); b.title = L('切换浅色与深色', 'Switch light and dark');
    b.addEventListener('click', flipTheme); nav.appendChild(b);
  })();

  /* ---------- 答题区不在屏内时的「去作答 ↓」提示 ----------
     各册把作答区标上 data-answers；题干长到把它挤出首屏时（手机上的 LSTI、PPTI 常见），
     底部浮出一个小按钮，点一下滚到作答区。作答区进屏或已被滚过就收起。 */
  function answerHint() {
    const main = document.getElementById('view');
    const pill = document.createElement('button');
    pill.type = 'button'; pill.className = 'pa-gohint'; pill.textContent = L("去作答 ↓", "Answer below ↓"); pill.setAttribute('aria-hidden', 'true'); pill.tabIndex = -1;
    document.body.appendChild(pill);
    let target = null, raf = 0;
    const check = () => {
      raf = 0;
      const ok = target && target.isConnected && !target.matches('.wait');
      const r = ok && target.getBoundingClientRect();
      // 作答区上沿在视口底部 85% 以下才提示（只露一条边也算没看到）
      pill.classList.toggle('on', !!ok && r.top > innerHeight * 0.85);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    const bind = () => { target = main.querySelector('[data-answers]'); queue(); };
    new MutationObserver(bind).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
    pill.addEventListener('click', () => { if (target) target.scrollIntoView({ behavior: ctx.fx === 'none' ? 'auto' : 'smooth', block: 'center' }); });
  }

  /* ---------- 启动 ---------- */
  load();
  document.addEventListener('DOMContentLoaded', answerHint);
  window.addEventListener('hashchange', render);
  document.addEventListener('DOMContentLoaded', render);
})();
