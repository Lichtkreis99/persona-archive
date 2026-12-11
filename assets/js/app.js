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
  function register(v) { volumes.push(v); volumes.sort((a, b) => a.no.localeCompare(b.no)); }
  const vol = (id) => volumes.find((v) => v.id === id);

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
    const r = (seeded(v.id + s.name)() * 14 - 9).toFixed(1);
    return `<${tag} class="stamp${size}"${href} style="--c:${v.color};--r:${r}deg" title="${esc(v.title)} · ${esc(s.name)}"><span class="s-vol"><span class="s-no">No.${v.no} </span>${esc(v.title)}</span><span class="s-name${[...s.name].length >= 6 ? ' long xl' : [...s.name].length >= 5 ? ' long' : ''}">${esc(s.name)}</span><span class="s-code">${esc(s.code)}</span></${tag}>`;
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
    sbti: '<path d="M44 18h32M48 18v100a12 12 0 0 0 24 0V18"/><path d="M48 76h24v42a12 12 0 0 1-24 0Z" class="f w"/><path d="M76 40h8M76 56h5M76 72h8M76 88h5M76 104h8"/><circle cx="56" cy="64" r="2.4"/><circle cx="63" cy="52" r="1.8"/><circle cx="58" cy="40" r="1.4"/>'
  };
  const coverSVG = (id, cls = '') => `<svg class="cv ${cls}" viewBox="0 0 120 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${COVER[id] || ''}</svg>`;
  const BOOK_H = [338, 320, 350, 328, 344, 324, 334];

  /* ---------- 页面：书架 ----------
     电脑端（rich）：七本书立排在一条书架上，鼠标移到哪本，哪本抽出并翻开封面；
     其他档位：两列封面卡。 */
  function pageShelf(view) {
    setBar('shelf');
    const done = volumes.filter((v) => db.me.results[v.id]).length;
    const ready = volumes.filter((v) => v.ready).length;
    view.innerHTML = `
      <section class="wrap hero">
        <div class="eyebrow">Persona Archive · Vol. I–${String(volumes.length).padStart(2, '0')}</div>
        <h1>${L("人格档案馆", "Persona Archive")}</h1>
        <p>${L("几册不同脾气的测试，归进同一张档案卡。做完一册，盖一枚印章；把链接发给朋友，测完就能对照着看。", "Different tests, different sides of you—all on one file card. Finish a volume, earn a stamp, then send a friend the link and compare once they’ve taken it.")}</p>
        <div class="stats">
          <div><b>${String(volumes.length).padStart(2, '0')}</b><span>VOLUMES</span></div>
          <div><b>${String(done).padStart(2, '0')}</b><span>STAMPED</span></div>
          <div><b>${String(db.friends.length).padStart(2, '0')}</b><span>FRIENDS</span></div>
        </div>
      </section>
      <section class="wrap">
        <div class="shelf">
          <div class="shelf-head"><span class="eyebrow">${L("目录 · Contents", "Contents")}</span><span class="eyebrow">${ready} / ${volumes.length} ${L("可读", "available")}</span></div>
          <div class="books">${volumes.map((v, i) => {
            const rec = db.me.results[v.id];
            const el = v.ready ? 'a' : 'div';
            const status = !v.ready ? L("筹备中", "Coming soon") : rec ? L(`已盖章 · ${esc(v.stamp(rec).name)}`, `Stamped · ${esc(v.stamp(rec).name)}`) : L("未测", "Not taken");
            return `<${el} class="book${v.ready ? '' : ' soon'}${rec ? ' done' : ''}" ${v.ready ? `href="#/v/${v.id}"` : ''} data-book="${v.id}" style="--bg:${v.color};--h:${BOOK_H[i % BOOK_H.length]}px">
              <span class="spine" aria-hidden="true">
                <span class="sp-no mono">${v.no}</span>
                <b class="sp-tt">${esc(v.title)}</b>
                <i class="sp-sub">${esc(v.sub)}</i>
                ${coverSVG(v.id, 'sp-art')}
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
                  <span class="fc-meta mono">${esc(v.meta)}<span class="fc-st">${status}</span></span>
                </span>
              </span>
            </${el}>`;
          }).join('')}</div>
          <div class="board" aria-hidden="true"></div>
        </div>
      </section>
      <footer class="wrap site-foot"><a href="#/about">${L('关于与致谢', 'About & Credits')}</a><button type="button" class="theme-sw">${themeLabel()}</button><span>${L('非商业 · 仅供朋友间娱乐', 'Non-commercial · Just for fun among friends')}</span></footer>`;
    $('.theme-sw', view).addEventListener('click', (e) => { nextTheme(); e.target.textContent = themeLabel(); });
    // 电脑端书架：同一时刻翻开一本；默认翻开第一本还没盖章的
    const books = [...view.querySelectorAll('.book')];
    // 卡片布局（两列 / 三列）里最后一本落单时横跨整行；两种列数都按 7 本算
    const cols = matchMedia('(min-width: 700px)').matches ? 3 : 2;
    if (books.length % cols === 1) books[books.length - 1].classList.add('last-solo');
    const open = (b) => books.forEach((x) => x.classList.toggle('open', x === b));
    open(books.find((b) => !b.classList.contains('done') && !b.classList.contains('soon')) || books[0]);
    books.forEach((b) => { b.addEventListener('pointerenter', () => open(b)); b.addEventListener('focus', () => open(b)); });
  }

  /* ---------- 页面：我的档案 ---------- */
  function keyMeta() {
    const k = kv.get(KEY_SAVED), n = volumes.filter((v) => db.me.results[v.id]).length;
    if (!k) return n ? L(' · 档案图：还没存过', ' · Archive key: never saved') : '';
    return L(` · 档案图：${k.date}（${k.n} 枚）`, ` · Archive key: ${k.date} (${k.n})`) + (k.n < n ? L('，有新印章，建议重新保存', ' — new stamps since, save again') : '');
  }
  function pageMe(view) {
    setBar('me', L("MY FILE · 我的档案", "MY FILE"));
    const n = volumes.filter((v) => db.me.results[v.id]).length;
    // 落章：上次打开档案卡之后新盖的章，这次落下一次；集齐七枚时最后再盖骑缝章
    const stamped = volumes.filter((v) => db.me.results[v.id]).map((v) => v.id);
    const seen = kv.get('pa.seenStamps') || [];
    const fresh = stamped.filter((id) => !seen.includes(id));
    const all = n === volumes.length;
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
            <div><span class="eyebrow">${L("印章 / Stamps", "Stamps")}</span><div class="v">${n} <span style="color:var(--mute);font-size:14px">/ ${volumes.length}</span></div></div>
          </div>
          <div class="passport">
            ${all ? `<div class="seal${sealFresh ? ' slam' : ''}" style="--d:${fresh.length * step + 300}ms" aria-label="${L("七册集齐", "All seven volumes complete")}">
              <svg viewBox="-80 -80 160 160" aria-hidden="true"><defs><path id="seal-arc" d="M-58 0a58 58 0 1 1 116 0a58 58 0 1 1 -116 0"/></defs>
                <circle r="74" class="o"/><circle r="66" class="i"/><circle r="40" class="i"/>
                <text><textPath href="#seal-arc" startOffset="0" textLength="358" lengthAdjust="spacing">${L("人格档案馆 · 七册集齐 · ARCHIVE COMPLETE ·", "PERSONA ARCHIVE · ALL SEVEN · ARCHIVE COMPLETE ·")}</textPath></text>
                <text class="c" y="9"${LANG === 'en' ? ' style="font-size:21px"' : ''}>${L("集齐", "FILED")}</text></svg></div>` : ''}
            ${volumes.map((v) => {
              const rec = db.me.results[v.id];
              const k = fresh.indexOf(v.id);
              return `<div class="pp-slot${rec ? ' got' : ''}${k >= 0 ? ' slam' : ''}" style="--bg:${v.color};--d:${Math.max(0, k) * step + 250}ms">
                <div class="pp-well">${coverSVG(v.id, 'pp-ghost')}${rec ? stampHTML(v, rec, { href: `#/v/${v.id}/result` }) : `<span class="pp-empty"><span class="mono">No.${v.no}</span><b>${esc(v.title)}</b></span>`}</div>
                <span class="cap">${rec ? (rec.date ? `<span class="y">${esc(rec.date.slice(0, 5))}</span>${esc(rec.date.slice(5))}` : '—') : v.ready ? `<a href="#/v/${v.id}">${L("去盖章 →", "Earn a stamp →")}</a>` : '—'}</span></div>`;
            }).join('')}
          </div>
          <div class="idcard-foot">
            <span class="eyebrow">${L("把邀请链接发给朋友，对方测完即可对照", "Send friends an invite link — once they take the test, you can compare.")}</span>
            <span class="btn-row"><a class="btn small ghost" href="#/hyper">${L("高维档案", "Hyperdimensional File")}</a><button class="btn small" id="share-btn">${L("分享我的档案", "Share My File")}</button></span>
          </div>
        </div>
        <div class="section-h"><h3>${L("备份与恢复", "Backup & Restore")}</h3><span class="eyebrow">Backup</span></div>
        <div class="backup">
          <p>${L("档案只存在这台设备的浏览器里，清理浏览器数据就会丢失。导出的备份文件包含你的全部结果和收录的朋友档案，换设备或换浏览器时导入即可。", "Your archive is stored only in this browser on this device. Clearing browser data will erase it. A backup includes all your results and saved friend files. Import it to move to another device or browser.")}</p>
          <div class="btn-row">
            <button class="btn small" id="bk-key">${L("保存档案图", "Save Archive Key")}</button>
            <button class="btn small ghost" id="bk-export">${L("导出备份文件", "Export Backup")}</button>
            <button class="btn small ghost" id="bk-photo">${L("从相册的档案图恢复", "Restore From Picture")}</button><input type="file" accept="image/*" id="bk-pic" hidden>
            <button class="btn small ghost" id="bk-import">${L("从备份恢复…", "Restore Backup…")}</button>
          </div>
          <p class="backup-meta mono">${L('最近备份：', 'Last backup: ')}${esc(kv.get('pa.lastBackup') || L("从未", "Never"))}${keyMeta()}</p>
          <p class="backup-tip">${L("档案图存的是你自己的全部印章，扫码即可恢复；备份文件还包含朋友档案。iPhone 可以在 Safari 里点「分享 → 添加到主屏幕」：从主屏幕打开不受 Safari 自动清理的影响，但数据和 Safari 分开，第一次打开时用「从备份恢复」粘贴档案图里的恢复链接即可。", "The archive key holds all your own stamps and restores them with a scan; a backup file also includes friends. On iPhone, tap Share → Add to Home Screen in Safari. The Home Screen version isn’t affected by Safari’s automatic clean-up, but its data is separate: the first time, paste the key’s restore link into Restore Backup.")}</p>
        </div>
      </section>`;
    kv.set('pa.seenStamps', stamped);
    if (all) kv.set('pa.sealSeen', 1);
    $('#me-name').addEventListener('change', (e) => { db.me.name = e.target.value.trim().slice(0, 24); save(); toast(L("已保存", "Saved")); });
    $('#share-btn').addEventListener('click', openShare);
    $('#bk-key').addEventListener('click', openArchiveKey);
    $('#bk-export').addEventListener('click', exportBackup);
    $('#bk-import').addEventListener('click', openRestore);
    // 选一张存过的档案图（或朋友发来的分享图），读出里面的二维码，走和扫码一样的入口；图只在本机识别，不上传
    $('#bk-photo').addEventListener('click', () => $('#bk-pic').click());
    $('#bk-pic').addEventListener('change', async (e) => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast(L("正在识别图里的二维码…", "Reading the QR code…"));
      let s = null; try { s = await QRRead.fromFile(f); } catch (err) { /* 不是能打开的图片 */ }
      const m = s && s.match(/#(?:restore|import|invite)=.+$/);
      if (m) location.hash = m[0]; else toast(s ? L("这个二维码里没有档案", "This QR code doesn’t contain an archive.") : L("没认出二维码，请选存下来的原图", "No QR code found. Choose the original saved picture."));
    });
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
      try { const r = v.unpack(v.pack(results[v.id])); if (r) out[v.id] = r; } catch (e) { /* 跳过 */ }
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
  function openRestore() {
    modal(`
      <div class="eyebrow">${L("Restore · 从备份恢复", "Restore Backup")}</div>
      <h4>${L("选择备份文件，或粘贴备份文本", "Choose a backup file or paste its contents")}</h4>
      <p>${L("「合并」会保留现有档案，补上备份里缺的结果和朋友（同一册取日期较新的那份）；「覆盖」会用备份整体替换当前档案。", "Merge keeps your existing archive and adds results and friends from the backup, keeping the newer result for each volume. Replace overwrites your entire archive with the backup.")}</p>
      <input type="file" accept=".json,application/json" id="rs-file" class="field" style="padding:9px">
      <textarea class="field" id="rs-text" style="margin-top:10px" placeholder="${L("或把备份文本粘贴到这里", "Or paste your backup text here")}"></textarea>
      <p class="backup-meta mono" id="rs-info" style="margin:8px 0 0">&nbsp;</p>
      <div class="btn-row" style="margin-top:10px"><button class="btn small" id="rs-merge" disabled>${L("合并", "Merge")}</button><button class="btn small ghost" id="rs-replace" disabled>${L("覆盖", "Replace")}</button><button class="btn small ghost" data-close>${L("取消", "Cancel")}</button></div>
    `, (m, close) => {
      let parsed = null;
      const info = $('#rs-info', m);
      const check = (text) => {
        parsed = null;
        try {
          if (/PA1\./.test(text) && !/^\s*\{/.test(text)) {
            // 档案图里的恢复链接 / 档案码：只有自己的结果，没有朋友
            const f = parseCode(text);
            parsed = { data: { me: { id: f.id, name: f.name === '无名氏' ? '' : f.name, created: today(), results: f.results }, friends: [], private: {} }, exported: '' };
            info.textContent = L(`识别成功：档案图恢复链接 · ${displayName(f.name)} · ${Object.keys(f.results).length} 枚印章（不含朋友）`, `Found an archive key link: ${displayName(f.name)} · Stamps: ${Object.keys(f.results).length} (no friends)`);
            $('#rs-merge', m).disabled = $('#rs-replace', m).disabled = false;
            return;
          }
          parsed = parseBackup(text);
          const n = Object.keys(parsed.data.me.results).length;
          info.textContent = L(`识别成功：${displayName(parsed.data.me.name)} · ${n} 枚印章 · ${parsed.data.friends.length} 位朋友 · 导出于 ${parsed.exported || L("未知", "Unknown")}`, `Backup found: ${displayName(parsed.data.me.name)} · Stamps: ${n} · Friends: ${parsed.data.friends.length} · Exported: ${parsed.exported || L("未知", "Unknown")}`);
        } catch (e) { info.textContent = text.trim() ? e.message : ' '; }
        $('#rs-merge', m).disabled = $('#rs-replace', m).disabled = !parsed;
      };
      $('#rs-text', m).addEventListener('input', (e) => check(e.target.value));
      $('#rs-file', m).addEventListener('change', (e) => {
        const f = e.target.files[0]; if (!f) return;
        if (f.size > 2 * 1024 * 1024) { info.textContent = L("文件太大，不像是档案备份", "This file is too large to be an archive backup."); return; }
        f.text().then((t) => { $('#rs-text', m).value = ''; check(t); });
      });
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
     两种：某一册的结果图（主题色色带 + 插画或纹样 + 结果 + 一句话），以及七格档案卡图。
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
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 120 160"><style>*{fill:none;stroke:${color};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.f{fill:${color};stroke:none}.h{fill:${color};fill-opacity:.4}.t{stroke-width:1;opacity:.7}.w{opacity:.3}</style>${COVER[id] || ''}</svg>`;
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
    const [motif, pic] = await Promise.all([coverImg(v.id, '#ffffff'), d.img ? loadImg(ctx.asset(d.img)) : null]);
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
    drawFooter(c, { stamp: { color: v.color, top: `No.${v.no} ${v.title}`, name: st.name, code: st.code, rot: -8 }, url: owner === db.me ? inviteLink(v.id) : null, note: L(`测于 ${rec.date || today()} · 七册人格测试之一`, `Taken ${rec.date || today()} · One of seven tests`) });
    return cv;
  }
  async function shareCardImage() {
    await (document.fonts && document.fonts.ready);
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
    const c = cv.getContext('2d');
    const n = volumes.filter((v) => db.me.results[v.id]).length, all = n === volumes.length;
    c.fillStyle = PAPER; c.fillRect(0, 0, SW, SH);
    const BAND = 380;
    c.fillStyle = INK; c.fillRect(0, 0, SW, BAND);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = all ? '#E2C88A' : 'rgba(255,255,255,.8)'; c.font = `500 24px ${F_MONO}`;
    const cardLabel = L('PERSONA ARCHIVE · 档案卡', 'PERSONA ARCHIVE · FILE CARD');
    fitFont(c, cardLabel, 570 - 3 * [...cardLabel].length, 24, F_MONO, '500');
    spaced(c, cardLabel, 72, 100, 3);
    fitFont(c, `PA-${db.me.id}`, 330 - 3 * [...`PA-${db.me.id}`].length, 24, F_MONO, '500');
    spaced(c, `PA-${db.me.id}`, SW - 72, 100, 3, 'right');
    c.fillStyle = '#fff'; fitFont(c, db.me.name || L('无名氏', 'Anonymous'), all ? SW - 390 : SW - 144, 96, F_SERIF, '600'); c.fillText(db.me.name || L('无名氏', 'Anonymous'), 68, 236);
    c.fillStyle = 'rgba(255,255,255,.86)'; c.font = `400 ${LANG === 'en' && all ? 23 : 30}px ${F_SANS}`; c.fillText(L(`建档 ${db.me.created} · 印章 ${n} / ${volumes.length}`, `Since ${db.me.created} · Stamps ${n} / ${volumes.length}`), 72, 300);
    // 七格：上排 4、下排 3
    const motifs = await Promise.all(volumes.map((v) => (db.me.results[v.id] ? null : coverImg(v.id, v.color))));
    const R = 104;
    volumes.forEach((v, i) => {
      const row = i < 4 ? 0 : 1, col = row ? i - 4 : i;
      const x = row ? 288 + col * 252 : 162 + col * 252, y = row ? 836 : 560;
      const rec = db.me.results[v.id];
      if (rec) {
        const st = v.stamp(rec);
        drawStamp(c, x, y, R, v.color, PAPER, `No.${v.no} ${v.title}`, st.name, st.code, seeded(v.id + st.name)() * 14 - 9);
        c.fillStyle = MUTE; c.font = `500 22px ${F_MONO}`; c.textAlign = 'center'; c.fillText(rec.date || '', x, y + R + 44);
      } else {
        c.save(); c.setLineDash([8, 8]); c.strokeStyle = v.color; c.globalAlpha = .5; c.lineWidth = 2.5;
        c.beginPath(); c.arc(x, y, R - 4, 0, Math.PI * 2); c.stroke(); c.restore();
        if (motifs[i]) { c.save(); c.globalAlpha = .18; c.drawImage(motifs[i], x - 60, y - 80, 120, 160); c.restore(); }
        c.fillStyle = '#47433C'; c.textAlign = 'center'; c.font = `500 18px ${F_MONO}`; c.fillText(`No.${v.no}`, x, y - 14);
        fitFont(c, v.title, R * 1.5, 30, F_SERIF, '600'); c.fillText(v.title, x, y + 26);
        c.fillStyle = MUTE; c.font = `400 22px ${F_SANS}`; c.fillText(L("未测", "Not taken"), x, y + R + 44);
      }
    });
    c.textAlign = 'center'; c.fillStyle = '#47433C'; c.font = `400 32px ${F_SERIF}`;
    c.fillText(all ? L("七册集齐。一张完整的档案卡。", "Seven volumes. One complete file card.") : L("几册不同脾气的测试，归进同一张档案卡。", "Different tests. One file card."), SW / 2, 1122);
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
      c.font = `600 ${LANG === 'en' ? 13 : 17}px ${F_SERIF}`; const ring = L('人格档案馆 · 七册集齐 · ARCHIVE COMPLETE · ', 'PERSONA ARCHIVE · ALL SEVEN · COMPLETE · ');
      const chars = [...ring], step = Math.PI * 2 / chars.length;
      chars.forEach((ch, k) => { c.save(); c.rotate(k * step); c.translate(0, -76); c.fillText(ch, 0, 0); c.restore(); });
      c.restore();
    }
    drawFooter(c, { url: inviteLink(), note: L("七册人格测试 · 做完一册，盖一枚印章", "Seven volumes. A stamp for every test.") });
    return cv;
  }
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);

  function openShare(opts = {}) {
    if (!db.me.name) { toast(L("先在档案卡上写下名字", "Add your name to your file card first.")); const i = $('#me-name'); if (i) i.focus(); else location.hash = '#/me'; return; }
    if (!volumes.some((v) => db.me.results[v.id])) { toast(L("还没有任何印章，先做一册测试吧", "No stamps yet. Take a test first.")); return; }
    const code = makeCode();
    const link = shareLink(code);
    // 在某一册自己的结果页点开时，默认给这一册的结果图
    const curId = (location.hash.match(/^#\/v\/([a-z]+)\/result\/?$/) || [])[1];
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

  /* ---------- 档案图：高维档案压平成的曼陀罗 + 右下角的恢复二维码 ----------
     二维码里是 #restore= 链接，带着自己的全部结果（不含朋友）。任何手机相机或微信扫一下，
     就能在新设备、新浏览器上收回印章。上方的曼陀罗就是「高维档案」页压平后看到的那一幅（见 hyper.js），只由各轴分数决定。 */
  const KEY_SAVED = 'pa.keySaved'; // { n: 生成时的印章数, date }
  const restoreLink = () => (siteURL() ? siteURL() + '#restore=' + makeCode() : null);
  function qrFor(text) {
    // 优先 M 级纠错（照片、屏幕反光时更稳）；太密时退到 L 级
    let q;
    for (const ec of ['M', 'L']) { q = qrcode(0, ec); q.addData(text); q.make(); if (q.getModuleCount() <= 89) break; }
    return q;
  }
  async function archiveKeyImage(link) {
    await (document.fonts && document.fonts.ready);
    const W = 1080, Hh = 1700, cx = W / 2, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    const c = cv.getContext('2d'), bone = '#d8ceb8', gold = '#cea868', dim = '#9a917e', items = hyperItems(db.me.results);
    c.drawImage(Hyper.ground(W, Hh, 'key' + db.me.id, 700), 0, 0);
    Mandala.full(c, Hyper.build(items), cx, 560, 452, { form: plateForm(), lw: 1.7, font: `400 25px ${F_SERIF}`, gap: 26, track: 4 });
    // 下半：左边题名与七册结果，右下角二维码
    const done = items.filter((x) => x.dims), name = db.me.name || L('无名氏', 'Anonymous'), q = qrFor(link), n = q.getModuleCount(), cell = Math.max(3, Math.floor(430 / (n + 8))), X = 88, qs = cell * (n + 8), qx = W - X - qs, qy = Hh - 96 - qs, lw = qx - X - 48;
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fffaee';
    const tt = L(`${name}的档案`, `${name}’s Archive`); fitFont(c, tt, W - X * 2, 62, F_SERIF, '400'); c.fillText(tt, X, 1140);
    c.strokeStyle = gold; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X, 1174); c.lineTo(W - X, 1174); c.stroke();
    items.forEach((x, i) => {
      const y = qy + 20 + i * 43;
      if (x.dims) { c.fillStyle = x.color; c.beginPath(); c.arc(X + 8, y - 8, 8, 0, 7); c.fill(); } else { c.strokeStyle = dim; c.lineWidth = 1.2; c.beginPath(); c.arc(X + 8, y - 8, 7, 0, 7); c.stroke(); }
      c.fillStyle = dim; fitFont(c, x.title, 116, 23, F_SERIF, '400', 15); c.fillText(x.title, X + 32, y);
      c.fillStyle = x.dims ? bone : dim; const t = x.dims ? x.stamp : L('未测', 'Not taken'); fitFont(c, t, lw - 156, 27, F_SERIF, '400', 15); c.fillText(t, X + 156, y);
    });
    c.fillStyle = '#b3a992'; c.font = `400 24px ${F_SERIF}`;
    wrapText(c, L('用相机或微信扫码，换设备也能找回', 'Scan with a phone camera to restore your stamps on any device'), lw, 2).forEach((ln, i, all) => c.fillText(ln, X, qy + qs - 4 - (all.length - 1 - i) * 30));
    c.fillStyle = dim; c.font = `400 20px ${F_SERIF}`; c.fillText(L(`不含朋友列表　${today()}`, `Friends not included. ${today()}`), X, Hh - 46);
    // 二维码：深字浅底，每格整数像素、四边留四格静区，扫码才稳
    c.fillStyle = '#efe7d6'; c.fillRect(qx, qy, qs, qs); c.fillStyle = '#171410';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(qx + (k + 4) * cell, qy + (r + 4) * cell, cell, cell);
    return cv;
  }
  function openArchiveKey() {
    const done = volumes.filter((v) => db.me.results[v.id]);
    if (!done.length) { toast(L("还没有任何印章，先做一册测试吧", "No stamps yet. Take a test first.")); return; }
    const link = restoreLink();
    if (!link || typeof qrcode !== 'function') { toast(L("本地文件没有网址，生成不了可扫码的档案图；请用备份文件", "This local copy has no web address, so it can’t make a scannable key. Use a backup file instead.")); return; }
    modal(`
      <div class="eyebrow">${L("Archive Key · 档案图", "Archive Key")}</div>
      <h4>${L("把这张图存进相册", "Save this image to your photos")}</h4>
      <div class="sh-img"><span class="sh-load mono">${L("生成中…", "Generating…")}</span></div>
      <p class="sh-hint">${L(`档案只存在这个浏览器里。换手机、换浏览器，或档案被浏览器清理后，用相机或微信扫右下角的码，就能找回这 ${done.length} 枚印章。朋友列表不在图里，需要的话再导出一份备份文件。`, `Your archive lives only in this browser. If you switch phones or browsers, or the browser clears its data, scan the code in the corner with your camera to get ${done.length === 1 ? 'your stamp' : `these ${done.length} stamps`} back. Friends aren’t included; export a backup file if you need them too.`)}${isWeChat ? L("长按图片，选「保存图片」。", " Press and hold the image to save it.") : ''}</p>
      <div class="btn-row">
        ${isWeChat ? '' : `<button class="btn small" id="ak-save">${L("保存图片", "Save Image")}</button>`}
        <button class="btn small ghost" id="ak-native" hidden>${L("分享到…", "Share…")}</button>
        <button class="btn small ghost" data-close>${L("关闭", "Close")}</button>
      </div>
      <details class="sh-more"><summary>${L("恢复链接（备用）", "Restore link (backup)")}</summary><p class="sh-hint">${L("扫不了码时，在新设备上打开这个链接也能恢复；从主屏幕打开的网站，可以把它粘贴到「我的档案 → 从备份恢复」。", "If scanning doesn’t work, open this link on the new device. For the Home Screen version, paste it into My File → Restore Backup.")}</p>
        <textarea class="field" readonly id="ak-link">${esc(link)}</textarea>
        <div class="btn-row" style="margin-top:10px"><button class="btn small ghost" id="ak-copy">${L("复制链接", "Copy Link")}</button></div></details>
    `, async (m) => {
      m.querySelector('.card').classList.add('sh-card');
      $('#ak-copy', m).addEventListener('click', () => copy($('#ak-link', m).value));
      const cv = await archiveKeyImage(link);
      const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
      const url = URL.createObjectURL(blob);
      const fname = `${L('人格档案图', 'Persona-Archive-Key')}-${(db.me.name || L('无名氏', 'Anonymous')).replace(/[\\/:*?"<>|]/g, '')}-${today()}.png`;
      if (!m.isConnected) { URL.revokeObjectURL(url); return; }
      $('.sh-img', m).innerHTML = `<img src="${url}" alt="${L("档案图", "Archive key")}">`;
      kv.set(KEY_SAVED, { n: done.length, date: today() });
      const save = $('#ak-save', m), nat = $('#ak-native', m);
      if (save) save.addEventListener('click', () => {
        const a = document.createElement('a'); a.href = url; a.download = fname;
        document.body.appendChild(a); a.click(); a.remove();
        toast(L("图片已开始下载；如果没有反应，可以长按或右键图片另存", "Your image is downloading. If nothing happens, press and hold or right-click the image to save it."));
      });
      const file = new File([blob], fname, { type: 'image/png' });
      try { nat.hidden = !(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { nat.hidden = true; }
      nat.addEventListener('click', async () => { try { await navigator.share({ files: [file], title: L("人格档案馆", "Persona Archive") }); } catch (e) { /* 用户取消 */ } });
      const mo = new MutationObserver(() => { if (!m.isConnected) { URL.revokeObjectURL(url); mo.disconnect(); } });
      mo.observe(document.body, { childList: true });
    });
  }
  // 扫档案图打开的 #restore= 链接：把图里的结果收回本机档案
  function restoreSelf(code) {
    const f = parseCode(code);
    const n = Object.keys(f.results).length;
    if (!n) throw new Error(L("这张档案图里没有可恢复的结果", "This archive key has no results to restore."));
    const mine = Object.keys(db.me.results).length;
    if (mine && f.id !== db.me.id && !confirm(L(`这台设备上已经有一份档案（${mine} 枚印章）。把档案图里的 ${n} 枚印章合并进来吗？同一册保留日期较新的那份。`, `This device already has an archive with ${mine} stamps. Merge the ${n} stamps from this key into it? For each volume, the newer result is kept.`))) return null;
    mergeBackup({ me: { id: f.id, name: f.name === '无名氏' ? '' : f.name, created: today(), results: f.results }, friends: [], private: {} });
    return n;
  }
  // 做完第一册后提醒一次：存档案图
  function keyNudge() {
    if (!kv.get('pa.keyNudge') || $('#key-nudge')) return;
    kv.del('pa.keyNudge');
    const el = document.createElement('div');
    el.id = 'key-nudge'; el.className = 'key-nudge card';
    el.innerHTML = `<p>${L("档案只存在这个浏览器里，清理数据或换设备就没了。存一张档案图到相册，以后扫码就能找回。", "Your archive lives only in this browser and disappears if data is cleared or you switch devices. Save an archive key image to your photos and scan it later to get everything back.")}</p>
      <div class="btn-row"><button class="btn small" id="kn-go">${L("保存档案图", "Save Archive Key")}</button><button class="btn small ghost" id="kn-no">${L("以后再说", "Later")}</button></div>`;
    document.body.appendChild(el);
    $('#kn-go', el).addEventListener('click', () => { el.remove(); openArchiveKey(); });
    $('#kn-no', el).addEventListener('click', () => el.remove());
  }

  /* ---------- 页面：高维档案 ----------
     七册结果放进同一个高维形体（见 hyper.js）。底部七个小窗是同一形体只看某一册的子空间，点一个就把它请到台前，
     旁边列出各轴分数和「这个顶点是哪一型」。鼠标靠近，形体会凑过来看你；拖动可转到任何一面；
     点一下压平成曼陀罗，再点一下立起来。#/hyper/demo 用示例分数。 */
  // 墨底专用的七种矿物颜料：各册封面主色有三个红、两个蓝，叠在一起分不清
  const HY_PIGMENT = { ppti: ['#d94f33', L("朱砂", "Cinnabar")], lsti: ['#e2d8c4', L("蛤粉", "Shell White")], soulmap: ['#42a796', L("石绿", "Malachite")], aiti: ['#4a86cf', L("石青", "Azurite")], phitype: ['#e39a34', L("雄黄", "Realgar")], cpti: ['#b36aa6', L("紫矿", "Lac Purple")], sbti: ['#93b04a', L("草绿", "Sap Green")] };
  const HY_NUM = L("一二三四五六七", "1234567");
  const HY_INK = '#12110f';
  // 曼陀罗的几种画法（见 mandala.js），选过的记在本机，档案图也用这一种
  const FORMS = { petal: [L("莲瓣", "Petals"), L("一册一层花瓣，每条轴两瓣，你偏向的那瓣着色，越鲜明越长。", "Each volume is a layer of petals, two per axis. The one you lean toward is coloured, and longer when you lean harder.")],
    palace: [L("坛城", "Palace"), L("五重方城，四条轴是四座门；外面是莲瓣墙和火焰墙。", "Five nested palaces whose four gates are the four axes, ringed by lotus and flame.")],
    shadow: [L("投影", "Shadow"), L("高维体沿对称轴投下的影子，一条线也没有增减。", "The true shadow each solid casts along its axis of symmetry.")],
    string: [L("弦振", "Strings"), L("一册是一根闭合的弦，一条轴是一个泛音，分数是振幅。", "Each volume is a closed string, each axis an overtone, each score its amplitude.")],
    seed: [L("种子", "Seeds"), L("向日葵的排法：每粒转 137.5°，螺线自己长出来。", "Sunflower packing: every seed turns 137.5° and the spirals grow on their own.")],
    sand: [L("沙", "Sand"), L("立着是星云，压平时沙粒落到驻波不动的地方。", "Standing, it is a nebula. Flattened, the grains settle where the standing wave is still.")] };
  const PLATE_KEY = 'pa.plate', plateForm = () => { let f = ''; try { f = localStorage.getItem(PLATE_KEY); } catch (e) { /* 存不了就用默认 */ } return FORMS[f] ? f : 'petal'; };
  function hyperItems(results, demo) {
    const r = seeded('hyper-demo');
    return volumes.filter((v) => v.ready && v.dims).map((v) => {
      const rec = results[v.id], axes = v.axes();
      let dims = null, name = '';
      if (demo) dims = axes.map(() => { const x = r() * 2 - 1; return Math.round(Math.sign(x) * Math.pow(Math.abs(x), 0.7) * 100) / 100; });
      else try { if (rec) { dims = v.dims(rec); name = v.stamp(rec).name; } } catch (e) { dims = null; }
      if (demo) {
        if (axes.length > 5) dims = dims.map((x) => (Math.abs(x) < 0.4 ? 0 : x));
        name = v.corner ? v.corner(dims).name : v.cellFit(dims);
      }
      return { id: v.id, title: v.title, color: (HY_PIGMENT[v.id] || [v.color])[0], pigment: (HY_PIGMENT[v.id] || [])[1] || '', k: axes.length, axes, dims, stamp: name, corner: v.corner, codes: v.codes, cells: v.cells, cellAt: v.cellAt };
    });
  }
  // 式盘的一圈：这一册的全部结果，加上你在哪一格
  function wheelRing(x) {
    const cells = x.cells ? x.cells() : Wheel.gray(x.k).map((g) => x.corner(g).name);
    let at = -1;
    if (x.dims) {
      at = cells.indexOf(x.stamp);
      if (at < 0 && x.cellAt) { at = x.cellAt(x.dims); cells[at] = x.stamp; }
      if (at < 0 && x.corner) at = cells.indexOf(x.corner(x.dims.map((d) => (d >= 0 ? 1 : -1))).name); // 「两型之间」落在略偏的那一型
    }
    const codes = x.codes ? x.codes() : x.corner ? Wheel.gray(x.k).map((g) => x.corner(g).code) : null; // 没有代号的册（LSTI）照写名称
    return { id: x.id, title: x.title, color: x.color, cells, codes, at, signs: x.cells ? null : Wheel.gray(x.k) };
  }
  /* mode：'hyper' 高维体；'wheel' 式盘。两种摆法共用同一份数据、同一套手势和侧栏，只有画法不同 */
  function pageHyper(view, demo, mode) {
    const wheel = mode === 'wheel';
    setBar('me', wheel ? L("WHEEL FILE · 式盘", "WHEEL FILE") : L("HYPER FILE · 高维档案", "HYPERDIMENSIONAL FILE"));
    document.body.dataset.tone = 'dark';
    const items = hyperItems(db.me.results, demo), H = Hyper.build(items), S = wheel ? Wheel.build(items.map(wheelRing)) : null;
    const total = items.reduce((s, x) => s + x.k, 0), got = items.filter((x) => x.dims).length;
    const still = fxLevel() === 'none', touch = matchMedia('(pointer: coarse)').matches;
    const kn = (k) => (k > 5 ? L("十五维正轴体", `${k}-orthoplex`) : L(`${k === 5 ? '五' : '四'}维立方体`, `${k}-cube`));
    const who = db.me.name || L('无名氏', 'Anonymous');
    view.innerHTML = `
      <section class="hyper">
        <canvas class="hy-cv" tabindex="0" role="img" aria-label="${wheel ? L("式盘：拖动旋转，点空处定盘或散开，点一格细看。键盘：方向键旋转，空格切换，Esc 返回", "Wheel: drag to rotate, click empty space to align or scatter, click a cell for detail. Keyboard: arrows rotate, Space switches, Esc goes back") : L("高维档案：靠近会转向你，拖动旋转，点一下在立体与曼陀罗之间切换。键盘：方向键旋转，空格切换", "Hyperdimensional file: it turns toward you, drag to rotate, click to switch between solid and mandala. Keyboard: arrows rotate, Space switches")}"></canvas>
        <div class="hy-hit"></div>
        <div class="hy-cap"><h2>${esc(wheel ? (demo ? L("式盘 · 示例", "Wheel File, a sample") : L(`${who}的式盘`, `${who}’s Wheel File`)) : demo ? L("高维档案 · 示例", "Hyperdimensional File, a sample") : L(`${who}的高维档案`, `${who}’s Hyperdimensional File`))}</h2><div class="hy-row"><nav class="hy-tabs" aria-label="${L("换一种看法", "Switch view")}"><a href="#/hyper${demo ? '/demo' : ''}"${wheel ? '' : ' aria-current="page"'}>${L("高维体", "Hypersolid")}</a><a href="#/wheel${demo ? '/demo' : ''}"${wheel ? ' aria-current="page"' : ''}>${L("式盘", "Wheel")}</a></nav><div class="hy-seg" role="group" aria-label="${L("立体或平面", "Solid or flat")}"><button type="button" data-flat="0" aria-pressed="true">${wheel ? L("散开", "Scattered") : L("立体", "Solid")}</button><button type="button" data-flat="1" aria-pressed="false">${wheel ? L("定盘", "Aligned") : L("曼陀罗", "Mandala")}</button></div></div><p class="hy-state"></p>${wheel ? `<button type="button" class="hy-names"></button>` : ''}</div>
        <div class="hy-strip">${items.map((x, i) => `<button type="button" data-b="${i}" style="--c:${x.color}" aria-pressed="false"><span>${esc(x.title)}</span></button>`).join('')}</div>
        ${wheel ? '' : `<div class="hy-forms" role="group" aria-label="${L("曼陀罗的画法", "Mandala style")}">${Mandala.forms.map((f) => `<button type="button" data-form="${f}" aria-pressed="${f === plateForm()}"><canvas width="88" height="88" aria-hidden="true"></canvas><span>${FORMS[f][0]}</span></button>`).join('')}</div>`}
        <aside class="hy-panel" hidden></aside>
        ${got ? '' : `<p class="hy-empty">${wheel ? L("还没有任何结果，七圈盘上都没有落印。做完一册，就盖一枚。", "No results yet, so none of the seven rings is stamped. Finish a volume to stamp one.") : L("还没有任何结果，现在看到的是七个虚影。做完一册，它就有了形状。", "No results yet — these are seven ghosts. Finish a volume and it takes shape.")} <a href="#/${wheel ? 'wheel' : 'hyper'}/demo">${L("先看示例 →", "See a sample →")}</a></p>`}
      </section>
      <section class="wrap hy-legend">
        <h3>${L("怎么读", "How to read it")}</h3>
        ${wheel ? `<dl>
          <div><dt>${L("圈", "Rings")}</dt><dd>${L("一圈是一册，圈上排着这一册的全部结果。格数越多越靠外。", "Each ring is one volume and carries every result that volume can give. Rings with more cells sit further out.")}</dd></div>
          <div><dt>${L("你", "You")}</dt><dd>${L("发光的那一格是你的结果。七格用金线按书架顺序连起来。", "The glowing cell is your result. A gold line links all seven in shelf order.")}</dd></div>
          <div><dt>${L("邻格", "Neighbours")}</dt><dd>${L("四轴的册，相邻两格只差一条轴。往旁边走一格，就是只改一处会变成的类型。字下四道短线是四条轴，整条为正，断开为负。", "On four-axis volumes, neighbouring cells differ by a single axis: one step sideways is who you’d be if one thing changed. The four strokes under a name are its axes: solid for the positive end, broken for the negative.")}</dd></div>
          <div><dt>${L("定盘", "Aligning")}</dt><dd>${L("点一下空处，七圈由内向外逐一放平、转正，七个结果落进一道金色的窥衡，也就是浑天仪上用来对准的尺。拨动任一圈，尺下会换成转到的那一格，松手弹回。", "Click empty space and the rings level out from the centre until your seven results line up under one gold rule, the sighting bar of an armillary sphere. Turn any ring and the rule shows the cell you land on; let go and it springs back.")}</dd></div>
        </dl>
        <p>${L(`七圈共 ${S.rings.reduce((n, x) => n + x.n, 0)} 格，是七册所有可能的结果。每一圈都能独立转动，所以全部盘面合起来是一个七维的环面，你的档案是上面的一个点。LSTI 前十六格是常规原型，后八格是隐藏角色；CPTI 取最突出的两维，共四十种搭配；SBTI 按原站顺序排。`, `The seven rings hold ${S.rings.reduce((n, x) => n + x.n, 0)} cells: every result the seven volumes can give. Each ring turns on its own, so all possible positions together form a seven-dimensional torus, and your file is one point on it. On LSTI, sixteen regular archetypes are followed by eight hidden ones; CPTI pairs your two strongest traits, forty combinations in all; SBTI keeps its original order.`)}</p>` : `<dl>
          <div><dt>${L("顶点", "Corners")}</dt><dd>${L("四条轴、每条两端，正好 16 个顶点，也就是 16 种类型。填实的那个是你的类型。", "Four axes with two ends each make exactly 16 corners: the 16 types. The filled one is yours.")}</dd></div>
          <div><dt>${L("棱", "Edges")}</dt><dd>${L("沿一条棱走到邻居，就是只改变一条轴。某条轴上你越鲜明，这个方向的棱越长。", "Moving along an edge changes a single axis. The stronger you lean on an axis, the longer its edges.")}</dd></div>
          <div><dt>${L("白点", "White dot")}</dt><dd>${L("你的实际分数。越靠近你的顶点越典型，越靠近中心越摇摆。", "Your actual scores. Nearer your corner means more typical; nearer the centre, more undecided.")}</dd></div>
          <div><dt>${L("曼陀罗", "Mandala")}</dt><dd>${L("点空处把立体压平。七册各占一层，都绕着同一个中心旋转对称。底部可以换六种画法，分数不变，只是看法不同。", "Click empty space to flatten the solid. Each volume takes one layer around a shared centre. Six styles sit at the bottom: same scores, different ways of seeing.")}</dd></div>
          <div><dt>${L("金线", "Gold line")}</dt><dd>${L("把七册里属于你的顶点连起来，每个人的折线都不一样。点其中一个顶点，就单独看那一册。", "It links your corners across all seven volumes. Everyone’s path is different. Click a corner to look at that volume alone.")}</dd></div>
        </dl>
        <p>${L(`LSTI 有 56 个角色，CPTI 看五维组合，它们的顶点只表示倾向，不对应单一类型。SBTI 有十五条轴，每条轴高、低两端各一个顶点，你偏向哪端，哪端就亮。七个体住在互相垂直的子空间里，合起来是同一个 ${total} 维的形体；压平时，每个体投影到对称平面上，叠成曼陀罗；外圈每条刻度是一条轴，越长越鲜明。`, `LSTI has 56 characters and CPTI reads a mix of five traits, so their corners show leanings rather than single types. SBTI has fifteen axes, each with a high and a low corner; the end you lean toward lights up. The seven solids sit in mutually perpendicular subspaces and form one ${total}-dimensional shape. Flattened, each solid projects onto a symmetric plane and the seven stack into a mandala; each tick on the rim is an axis, longer when you lean harder.`)}</p>`}
        <div class="btn-row">${demo ? `<a class="btn small" href="#/${wheel ? 'wheel' : 'hyper'}">${L("看我自己的", "See Mine")}</a>` : `<button class="btn small" id="hy-key">${L("保存档案图", "Save Archive Key")}</button><a class="btn small ghost" href="#/${wheel ? 'wheel' : 'hyper'}/demo">${L("看示例", "See a Sample")}</a>`}</div>
      </section>`;
    const cv = $('.hy-cv', view), hit = $('.hy-hit', view), box = $('.hyper', view), cap = $('.hy-cap', view), c = cv.getContext('2d'), stateEl = $('.hy-state', view), panel = $('.hy-panel', view), strip = [...view.querySelectorAll('.hy-strip button')];
    const stripEl = $('.hy-strip', view), key = $('#hy-key', view); if (key) key.addEventListener('click', openArchiveKey);
    const serif = F_SERIF;
    let W = 0, Hh = 0, raf = 0, cells = [], col = 0, flat = 0, peek = false, pin = -1, hover = -1; // flat：点一下切换的立体（0）或平面（1）；peek：按住时临时看另一面
    const segs = [...view.querySelectorAll('.hy-seg button')], setFlat = (v) => { flat = v; box.classList.toggle('flat', !!v); segs.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.flat === v)); };
    segs.forEach((b) => b.addEventListener('click', () => setFlat(+b.dataset.flat)));
    // 曼陀罗的画法：底部六个缩样，换的时候旧的淡出、新的从中心展开
    let form = plateForm(), was = '', turn = 1, names = false; const forms = [...view.querySelectorAll('.hy-forms button')], formsEl = $('.hy-forms', view);
    forms.forEach((b) => { const k = $('canvas', b).getContext('2d'); Mandala.bloom(k, H, 44, 44, 38, { form: b.dataset.form, lw: 1 }); b.addEventListener('click', () => { if (b.dataset.form === form) return; was = form; form = b.dataset.form; turn = 0; try { localStorage.setItem(PLATE_KEY, form); } catch (e) { /* 只是记不住 */ } forms.forEach((x) => x.setAttribute('aria-pressed', x === b)); }); });
    const nameBtn = $('.hy-names', view), nameText = () => { nameBtn.textContent = names ? L("圈上写全名，改成代号", "Rings show names. Use codes") : L("圈上写代号，改成全名", "Rings show codes. Use names"); }; if (nameBtn) { nameText(); nameBtn.addEventListener('click', () => { names = !names; nameText(); }); }
    const layer = document.createElement('canvas'), tmp = [document.createElement('canvas'), document.createElement('canvas')]; let focusTo = 0;
    const ptr = { x: 0, y: 0, in: false }, gaze = { x: 0, y: 0, vx: 0, vy: 0, att: 0 }, spinV = { x: 0, y: 0 };
    let press = null;
    const gr = Hyper.ground(760, 760, 'plate'); // 做旧墨底，生成一次
    const order = H.bodies.slice().sort((x, y) => y.flat - x.flat).map((B) => B.i);
    const geo = { cx: 0, cy: 0, Q: 100 };
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1), rc = cv.getBoundingClientRect();
      W = rc.width; Hh = rc.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); layer.width = cv.width; layer.height = cv.height; layer.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = strip.map((b) => { const r = b.getBoundingClientRect(); return { x: r.left - rc.left + r.width / 2, y: r.top - rc.top + r.height / 2 - 9, r: Math.min(r.width / 2, r.height / 2 - 9) * 0.5 }; });
      // 触屏上刻度环就是拖动范围：环内转形体，环外照常滚动页面；鼠标不会和滚动冲突，整块画布都能拖
      const narrow = W < 760, side = pin >= 0 && !narrow ? 340 : 0, sh = narrow ? 96 : 128, top = narrow ? cap.offsetTop + cap.offsetHeight : 0;
      geo.cx = (W - side) / 2; geo.Q = Math.max(60, Math.min((W - side) / 2 - 24, (Hh - sh - top) / 2 - 32)); geo.cy = top + (Hh - sh - top) / 2;
      Object.assign(hit.style, !touch ? { left: 0, top: 0, width: '100%', height: Hh + 'px', borderRadius: 0 } : { left: geo.cx - geo.Q + 'px', top: geo.cy - geo.Q + 'px', width: geo.Q * 2 + 'px', height: geo.Q * 2 + 'px' });
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);

    /* 把一册请到台前：右侧列出它的结果、最近的邻居与各轴分数 */
    function setPin(i) {
      pin = pin === i ? -1 : i; if (wheel && pin >= 0) { setFlat(0); S.spin = 0; S.focus = focusTo = Math.max(0, S.rings[pin].at); } strip.forEach((b, j) => b.setAttribute('aria-pressed', j === pin));
      panel.hidden = pin < 0; box.classList.toggle('pinned', pin >= 0); size();
      if (pin < 0) return;
      const x = items[pin], B = H.bodies[pin];
      let note = '';
      if (x.dims && x.corner) {
        const w = x.dims.reduce((m, v, d) => (Math.abs(v) < Math.abs(x.dims[m]) ? d : m), 0), me = x.corner(B.sg), nb = x.corner(B.sg.map((s, d) => (d === w ? -s : s)));
        note = L(`16 个顶点是 16 种类型，填实的是「${me.name}」。你在「${x.axes[w].name}」上最摇摆，沿这条棱走一步就是「${nb.name}」。`, `The 16 corners are the 16 types; the filled one is “${me.name}”. You’re least decided on ${x.axes[w].name}: one step along that edge is “${nb.name}”.`);
      } else if (x.dims && x.k > 5) {
        const hi = x.dims.filter((v) => v > 0).length, lo = x.dims.filter((v) => v < 0).length;
        note = L(`十五条轴、三十个顶点：你点亮了 ${hi} 个「高」、${lo} 个「低」，另有 ${x.k - hi - lo} 条在中间，两端都不亮。`, `Fifteen axes, thirty corners: you lit ${hi} high and ${lo} low. ${x.k - hi - lo} sit in the middle, so neither end lights.`);
      } else if (x.dims) note = L(`${1 << x.k} 个顶点是 ${1 << x.k} 种倾向组合，你落在「${x.axes.map((a, d) => (x.dims[d] >= 0 ? a.pos : a.neg)).join(' · ')}」。`, `The ${1 << x.k} corners are ${1 << x.k} combinations of leanings; yours is ${x.axes.map((a, d) => (x.dims[d] >= 0 ? a.pos : a.neg)).join(' · ')}.`);
      if (wheel && x.dims) {
        const r = S.rings[pin], nb = r.at < 0 ? [] : [r.cells[(r.at + r.n - 1) % r.n], r.cells[(r.at + 1) % r.n]];
        note = x.corner ? L(`这一圈是 ${r.n} 种类型，你的印盖在「${r.cells[r.at]}」。左右两格是「${nb[0]}」和「${nb[1]}」，各只差一条轴。`, `This ring holds ${r.n} types; your stamp is on “${r.cells[r.at]}”. Its neighbours, “${nb[0]}” and “${nb[1]}”, each differ by one axis.`) : L(`这一圈有 ${r.n} 格，是这一册的全部结果，你的印盖在「${r.cells[r.at]}」。`, `This ring holds all ${r.n} results in the volume; your stamp is on “${r.cells[r.at]}”.`);
      }
      panel.style.setProperty('--c', x.color); panel.classList.toggle('many', x.k > 5);
      panel.innerHTML = `<button type="button" class="hy-x" aria-label="${L("收起", "Close")}">×</button>
        <span class="hy-no">${L(`图版${HY_NUM[pin]}　${esc(x.title)}`, `Plate ${HY_NUM[pin]}, ${esc(x.title)}`)}</span><h4>${x.dims ? esc(x.stamp) : L("还没测", "Not taken yet")}</h4>
        ${x.dims ? `<p>${esc(note)}</p><ul>${x.axes.map((a, d) => { const v = x.dims[d]; return `<li><b>${esc(a.name)}</b><span class="n${v < 0 ? ' on' : ''}">${esc(a.neg)}</span><i><u style="left:${Math.min(50, 50 + v * 50)}%;width:${Math.abs(v) * 50}%"></u><s style="left:${50 + v * 50}%"></s></i><span class="p${v > 0 || (v === 0 && x.k <= 5) ? ' on' : ''}">${esc(a.pos)}</span></li>`; }).join('')}</ul><p class="hy-pig"><i></i>${wheel ? L(`${x.pigment}落印，一圈 ${S.rings[pin].n} 格`, `${x.pigment} stamp, ${S.rings[pin].n} cells`) : L(`${x.pigment}设色，${kn(x.k)}`, `${x.pigment} on ink, ${kn(x.k)}`)}</p>${demo ? '' : `<a class="hy-go" href="#/v/${x.id}/result">${L("看完整结果 →", "Full result →")}</a>`}`
          : `<p>${L("做完这一册，虚影就会变成实体，属于你的顶点会亮起来。", "Finish this volume and the ghost turns solid, with your corner lit.")}</p><a class="hy-go" href="#/v/${x.id}">${L("去测 →", "Take it →")}</a>`}`;
      $('.hy-x', panel).addEventListener('click', () => setPin(pin));
    }
    strip.forEach((b, i) => {
      b.addEventListener('click', () => setPin(i));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = i; });
      b.addEventListener('pointerleave', () => { hover = -1; });
    });

    /* 手势只有一条规则，两种摆法、两种形态都一样：
       滑过＝看（注视、显出名字），拖动＝转（立体转整体；平面拨动指下那一圈，松手弹回），
       点空处＝立体与平面互换，点到一个结果（式盘的字、高维体的亮点）＝请到眼前细看，按住＝临时看另一面，松手回来 */
    const at = (e) => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
    const slop = (e) => (e.pointerType === 'mouse' ? 6 : 10);
    const angle = () => Math.atan2(ptr.y - geo.cy, ptr.x - geo.cx);
    function grabAt() { // 按下时抓住了什么：平面态是指下那一圈，式盘聚焦时是眼前那一圈，其余是整体
      const r = Math.hypot(ptr.x - geo.cx, ptr.y - geo.cy) / geo.Q;
      if (wheel && pin >= 0 && col < 0.5) return { spin: true };
      if (col < 0.9) return null;
      if (!wheel) { const k = Hyper.RING / geo.Q, i = Mandala.layerAt(H, form, (ptr.x - geo.cx) * k, (ptr.y - geo.cy) * k); return i < 0 ? null : { ring: i, o: H.bodies[i], a: angle() }; }
      let best = null, m = 0.09; for (const x of S.rings) { const d = Math.abs(x.r * 0.95 * 0.95 - r); if (d < m) { m = d; best = x; } } return best && { ring: best.i, o: best, a: angle() };
    }
    hit.addEventListener('pointerdown', (e) => {
      if (e.button) return; at(e); cv.focus({ preventScroll: true }); try { hit.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件没有指针可捕获 */ } spinV.x = spinV.y = 0;
      press = { x: e.clientX, y: e.clientY, mode: '', grab: grabAt(), timer: setTimeout(() => { if (press && !press.mode) { press.mode = 'hold'; peek = true; } }, 320) };
    });
    box.addEventListener('pointermove', (e) => { at(e); ptr.in = e.pointerType === 'mouse'; });
    box.addEventListener('pointerleave', () => { ptr.in = false; });
    hit.addEventListener('pointermove', (e) => {
      if (!press || press.mode === 'hold') return;
      const dx = e.clientX - press.x, dy = e.clientY - press.y;
      if (!press.mode) { if (Math.hypot(dx, dy) < slop(e)) return; press.mode = 'drag'; clearTimeout(press.timer); hit.classList.add('drag'); }
      press.x = e.clientX; press.y = e.clientY;
      if (press.grab && press.grab.spin) { S.spin -= dx / (geo.Q * 0.42); return; }
      if (press.grab) { at(e); const t = angle(), d = t - press.grab.a; press.grab.o.tw = (press.grab.o.tw || 0) + Math.atan2(Math.sin(d), Math.cos(d)); press.grab.a = t; return; }
      if (flat && col > 0.5) return;
      if (e.shiftKey) { H.a += dx * 0.008; H.b += dy * 0.008; return; }
      spinV.x = -dx * 0.007; spinV.y = dy * 0.007; H.yaw += spinV.x; H.pitch += spinV.y; H.a += dx * 0.002; press.at = performance.now();
    });
    let cellHits = [], cellHover = null, spotHover = null, lastP = null; // 指针下的那一格（式盘）或那一个顶点（高维体）
    const cellUnder = (rad) => { let best = null, m = rad; for (const q of cellHits) { if (pin >= 0 && col < 0.5 && q[2] !== pin) continue; const d = Math.hypot(q[0] - ptr.x, q[1] - ptr.y) - q[4] * 4; if (d < m) { m = d; best = { ring: q[2], cell: q[3], x: q[0], y: q[1] }; } } return best; };
    const markUnder = (rad) => { let best = -1, m = rad; (lastP || []).forEach((p, i) => { if (!p.mark) return; const q = Math.hypot(p.mark[0] - ptr.x, p.mark[1] - ptr.y); if (q < m) { m = q; best = i; } }); return best; };
    function tap() {
      if (wheel && col < 0.5) {
        const q = cellUnder(touch ? 26 : 20);
        if (q) { if (q.ring !== pin) setPin(q.ring); focusTo = q.cell; return; }
        if (pin >= 0) { setPin(pin); return; } // 聚焦时点空处先退回全盘
      }
      if (!wheel && col < 0.5) { // 高维体：点亮着的顶点看这一册的特写，再点空处退回
        const q = markUnder(touch ? 30 : 24); if (q >= 0 && q !== pin) { setPin(q); return; }
        if (pin >= 0) { setPin(pin); return; }
      }
      setFlat(1 - flat);
    }
    const release = (e) => {
      if (!press) return; clearTimeout(press.timer); const p = press; press = null; peek = false; hit.classList.remove('drag');
      if (!p.mode && e.type === 'pointerup') tap();
      if (p.grab && p.grab.spin) { focusTo = Math.round(S.focus + S.spin); S.focus += S.spin; S.spin = 0; }
      if (p.mode === 'drag' && performance.now() - p.at > 60) spinV.x = spinV.y = 0;
    };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) hit.addEventListener(t, release);
    cv.addEventListener('click', (e) => { if (touch) { at(e); tap(); } }); // 触屏点在环外也算点一下
    hit.addEventListener('contextmenu', (e) => e.preventDefault());
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (pin >= 0) setPin(pin); else setFlat(0); } });
    cv.addEventListener('keydown', (e) => {
      const m = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
      if (m && wheel && pin >= 0 && m[0]) { focusTo += m[0] > 0 ? -1 : 1; e.preventDefault(); } else if (m) { H.yaw += m[0]; H.pitch += m[1]; e.preventDefault(); } else if (e.key === ' ' || e.key === 'Enter') { if (pin >= 0) setPin(pin); if (!e.repeat) setFlat(1 - flat); e.preventDefault(); }
    });

    let last = performance.now();
    // 标签朝外摆，放不下才换边；和已有标签相撞的次要标签不画
    let boxes = [];
    function label(text, p, a, main, off) {
      const fs = (main ? 19 : 13) * (W < 760 && main ? 0.9 : 1), d = off || 12; c.font = `400 ${fs}px ${serif}`;
      const w = c.measureText(text).width, box = (rt) => [rt ? p[0] + d : p[0] - d - w, p[1] - fs * 0.7, w, fs * 1.4], fits = (q) => q[0] > 6 && q[0] + q[2] < W - 6, hits = (q) => boxes.some((t) => q[0] < t[0] + t[2] && q[0] + q[2] > t[0] && q[1] < t[1] + t[3] && q[1] + q[3] > t[1]);
      const out = p[0] >= geo.cx, rt = [out, !out].find((x) => fits(box(x)) && !hits(box(x)));
      if (rt == null && !main) return;
      const right = rt == null ? out : rt, x = p[0] + (right ? d : -d); boxes.push(box(right));
      c.textAlign = right ? 'left' : 'right'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = `rgba(18,17,15,${0.85 * a})`; c.lineJoin = 'round';
      c.strokeText(text, x, p[1]); c.fillStyle = main ? `rgba(255,250,238,${a})` : `rgba(${Hyper.BONE},${0.92 * a})`; c.fillText(text, x, p[1]);
    }
    function frame(now) {
      const dt = Math.min(3, ((now || last) - last) / 16.7) || 1, target = peek ? 1 - flat : flat; last = now || last; H.t += dt;
      col += (target - col) * (1 - Math.pow(wheel ? 0.955 : target ? 0.94 : 0.92, dt)); if (Math.abs(target - col) < 0.0015 || still) col = target;
      const e = col * col * (3 - 2 * col), { cx, cy, Q } = geo, R = Q * 0.66, flatR = Q / Hyper.RING;
      // 注视：离得越近越专注，自转放慢，朝指针偏转并微微凑过去（弹簧跟随）
      const dx = (ptr.x - cx) / R, dy = (ptr.y - cy) / R, d = Math.hypot(dx, dy) || 1, near = ptr.in && !still && !press && d < 2.1 ? Math.min(1, (2.1 - d) / 0.7) : 0;
      gaze.att += (near - gaze.att) * 0.06 * dt;
      const gx = near ? dx / Math.max(1, d / 1.1) : 0, gy = near ? dy / Math.max(1, d / 1.1) : 0;
      gaze.vx = (gaze.vx + (gx * near - gaze.x) * 0.028 * dt) * Math.pow(0.84, dt); gaze.vy = (gaze.vy + (gy * near - gaze.y) * 0.028 * dt) * Math.pow(0.84, dt);
      gaze.x += gaze.vx * dt; gaze.y += gaze.vy * dt; H.gy = -gaze.x * 0.75; H.gp = gaze.y * 0.6;
      const ox = cx + gaze.x * R * 0.09, oy = cy + gaze.y * R * 0.09;
      if (!still) { const v = (1 - 0.8 * gaze.att) * (1 - e) * (press ? 0.15 : 1) * dt; H.a += 0.0046 * v; H.b += 0.0029 * v; H.yaw += 0.0016 * v; }
      if (!press) { H.yaw += spinV.x * dt; H.pitch += spinV.y * dt; spinV.x *= Math.pow(0.95, dt); spinV.y *= Math.pow(0.95, dt); }
      // 主角：选中的，或小窗上悬停的；都没有就没有主角，七册一样亮
      cellHover = wheel && ptr.in && !press && e < 0.5 ? cellUnder(20) : null;
      let under = -1; // 高维体：平面态看指下是哪一层；立体态看靠近哪个亮顶点，抓住后要走开一段才放手，免得来回跳
      const pr = Math.hypot(ptr.x - cx, ptr.y - cy) / Q;
      if (ptr.in && !press && e > 0.8) { if (wheel) { let m = 0.07; for (const r of S.rings) { const q = Math.abs(r.r * 0.9 - pr); if (q < m) { m = q; under = r.i; } } } else under = Mandala.layerAt(H, form, (ptr.x - cx) / flatR, (ptr.y - cy) / flatR); }
      else if (!wheel && ptr.in && !press && pin < 0 && e < 0.2 && lastP) {
        if (spotHover && Math.hypot(ptr.x - spotHover.x, ptr.y - spotHover.y) > 30) spotHover = null;
        if (!spotHover) { let m = 20; lastP.forEach((p, i) => { if (!p.mark) return; const q = Math.hypot(p.mark[0] - ptr.x, p.mark[1] - ptr.y); if (q < m) { m = q; spotHover = { i, x: ptr.x, y: ptr.y }; } }); }
        if (spotHover) under = spotHover.i;
      } else spotHover = null;
      const lead = pin >= 0 ? pin : hover >= 0 ? hover : cellHover ? cellHover.ring : press && press.grab && press.grab.ring != null ? press.grab.ring : under;
      if (!wheel) H.bodies.forEach((B) => { if (press && press.grab && press.grab.o === B) return; B.twV = ((B.twV || 0) - (B.tw || 0) * 0.02 * dt) * Math.pow(0.86, dt); B.tw = (B.tw || 0) + B.twV * dt; if (Math.abs(B.tw) < 1e-4) B.tw = 0; });
      H.bodies.forEach((B, i) => { const k = still ? 1 : 1 - Math.pow(0.92, dt); B.on += ((i === lead ? 1 : 0) - B.on) * k; B.pin += ((i === pin ? 1 : 0) - B.pin) * k; });
      const anyPin = Math.max(...H.bodies.map((B) => B.pin)), rest = 1 - Math.max(...H.bodies.map((B) => B.on));

      const gs = Math.max(W, Hh) * 1.06, px = gaze.x * 6, py = gaze.y * 6; // 墨底跟着注视轻轻错动，拉开前后
      c.fillStyle = HY_INK; c.fillRect(0, 0, W, Hh); c.drawImage(gr, (W - gs) / 2 - px, (Hh - gs) / 2 - py, gs, gs);
      const fade = c.createLinearGradient(0, Hh - 90, 0, Hh); fade.addColorStop(0, 'rgba(18,17,15,0)'); fade.addColorStop(1, HY_INK); c.fillStyle = fade; c.fillRect(0, Hh - 90, W, 90);
      if (wheel) {
        H.pitch = Math.max(-0.75, Math.min(0.75, H.pitch));
        S.rings.forEach((r, i) => { r.on = H.bodies[i].on; r.pin = H.bodies[i].pin; });
        if (pin >= 0 && !press) { const n = S.rings[pin].n, d = focusTo - S.focus; S.focus += (d - Math.round(d / n) * n) * (still ? 1 : 1 - Math.pow(0.88, dt)); }
        Wheel.step(S, dt, { v: still ? 0 : (1 - e) * (1 - 0.75 * gaze.att) * (press ? 0.15 : 1), grab: press && press.grab });
        Hyper.bezel(c, cx, cy, Q, lerp2(0.22, 1, e) * (1 - 0.6 * anyPin));
        const lc = layer.getContext('2d'); lc.clearRect(0, 0, W, Hh);
        cellHits = Wheel.draw(lc, S, H, { cx: lerp2(ox, cx, e), cy: lerp2(oy, cy, e), R: Q, e, dpr: cv.width / W, hover: cellHover, names, zoom: W < 760 ? 1.85 : 1.3 });
        // 聚焦时，这一册的高维体悬在圈心
        H.bodies.forEach((B) => { if (B.pin > 0.02) Hyper.body(lc, B, Hyper.place(H, B, ox, oy - Q * 0.27, Q * 0.29), { on: 0.8 * B.pin, alpha: B.pin * (1 - e), lw: 0.9 }); });
        c.drawImage(layer, 0, 0, W, Hh); Wheel.bloom(c, layer, tmp, W, Hh, lerp2(0.5, 0.28, e));
        Wheel.rule(c, S, { cx, cy, R: Q, e });
        if (e > 0.8 && under >= 0 && !press) { boxes = []; label(S.rings[under].title, [ptr.x, ptr.y - 4], 1, true, 16); }
        if (cellHover && cellHover.ring !== pin) { boxes = []; const r = S.rings[cellHover.ring]; label(`${r.title}${L('：', ': ')}${r.cells[cellHover.cell]}`, [cellHover.x, cellHover.y - 34], 1, true, 8); }
        if (e > 0.6) {
          const nm = demo ? L("示例", "Sample") : who; let fs = Q * 0.085; c.font = `400 ${fs}px ${serif}`; fs = Math.max(9, Math.min(fs, fs * Q * 0.3 / c.measureText(nm).width)); c.font = `400 ${fs}px ${serif}`;
          c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(255,250,238,${(e - 0.6) / 0.4})`; c.fillText(nm, cx, cy);
        }
      } else {
      Hyper.ring(c, H, cx, cy, Q, e, { font: `400 ${W < 760 ? 12 : 15}px ${serif}`, gap: W < 760 ? 11 : 15, track: 2 });
      const radOf = (B) => R * lerp2(0.3 + 0.7 * B.layer / (H.n - 1), 1, Math.max(B.pin, B.on * 0.62));
      const P = H.bodies.map((B) => Hyper.place(H, B, ox, oy, radOf(B), { e, flatSize: flatR, fx: cx, fy: cy })); lastP = P;
      const lw = Math.max(0.72, Math.min(1, Q / 250)), dim = (B) => lerp2(1, 0.22, Math.max(0, anyPin - B.pin) * (1 - e)), on = (B) => B.on * (1 - e);
      const open = Math.max(0, Math.min(1, (e - 0.45) / 0.55)), anyOn = 1 - rest, sandy = form === 'sand' ? turn : was === 'sand' ? 1 - turn : 0, T = still ? null : H.t;
      turn = still ? 1 : Math.min(1, turn + dt / 42);
      order.forEach((i) => { if (i !== lead || e > 0.25) Hyper.body(c, H.bodies[i], P[i], { e, lw, rest, t: T, hush: 1 - anyPin, on: on(H.bodies[i]), alpha: dim(H.bodies[i]) * (1 - 0.6 * sandy * rest) }); }); // 坍缩时从外层画到内层
      if (lead >= 0 && e <= 0.25) Hyper.body(c, H.bodies[lead], P[lead], { e, lw, t: T, hush: 1 - anyPin, on: on(H.bodies[lead]) });
      const plate = { dpr: cv.width / W, shift: [gaze.x, gaze.y], t: T, e, ox, oy, size: radOf, lw, dim: (B) => 1 - 0.62 * Math.max(0, anyOn - B.on) };
      if (turn < 1 && was) Mandala.bloom(c, H, cx, cy, flatR, { ...plate, form: was, open, alpha: 1 - turn });
      Mandala.bloom(c, H, cx, cy, flatR, { ...plate, form, open: open * turn, alpha: form === 'sand' ? turn : 1 });
      Hyper.thread(c, P.map((p) => p.mark), lerp2(0.9, 0.45, anyOn) * (1 - anyPin) * Math.max(0, 1 - e * 1.8), lw, T);
      // 没有主角时，每个亮点旁写册名，提醒它可以点；换边时先淡出再淡入，不跳
      { boxes = P.map((p) => (p.mark ? [p.mark[0] - 7, p.mark[1] - 7, 14, 14] : [0, 0, 0, 0])); const sz = W < 760 ? 12 : 13; H.bodies.forEach((B, i) => { const m = P[i].mark; if (!m) return; c.font = `400 ${sz}px ${serif}`; const w = c.measureText(items[i].title).width, side = m[0] >= geo.cx ? 1 : -1; if (!B.side || B.lb < 0.03) B.side = side; const q = [B.side > 0 ? m[0] + 13 : m[0] - 13 - w, m[1] - sz * 0.7, w, sz * 1.4], hit = B.side !== side || boxes.some((t) => q[0] < t[0] + t[2] && q[0] + q[2] > t[0] && q[1] < t[1] + t[3] && q[1] + q[3] > t[1]); B.lb = (B.lb || 0) + ((hit ? 0 : 1) - (B.lb || 0)) * (1 - Math.pow(0.9, dt)); if (!hit) boxes.push(q); const al = B.lb * rest * Math.max(0, 1 - e * 3) * 0.85; if (al < 0.02) return; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = `rgba(18,17,15,${0.8 * al})`; c.strokeText(items[i].title, q[0], m[1]); c.fillStyle = `rgba(${Hyper.BONE},${al})`; c.fillText(items[i].title, q[0], m[1]); }); }
      if (e > 0.8 && lead >= 0 && ptr.in && under === lead) { boxes = []; label(`${items[lead].title}${L('：', ': ')}${items[lead].dims ? items[lead].stamp : L('还没测', 'Not taken yet')}`, [ptr.x, ptr.y - 4], 1, true, 18); }
      // 台前这一册的文字：属于你的顶点写类型名；选中时把只差一条轴的邻居也标出来
      if (lead >= 0 && e < 0.4 && items[lead].dims && P[lead].mark) {
        const B = H.bodies[lead], x = items[lead], a = B.on * (1 - e / 0.4);
        boxes = B.cube ? [[P[lead].mark[0] - 12, P[lead].mark[1] - 12, 24, 24]] : []; // 顶点本身也占位
        if (B.cube) { const m = boxes; boxes = []; label(x.stamp, P[lead].mark, a, true, 18); boxes.push(...m); }
        else B.lit.slice().sort((m, n) => B.L[n >> 1] - B.L[m >> 1]).slice(0, B.pin > 0.3 ? 5 : 1).forEach((j) => { // 正轴体的顶点各是一条轴的一端，最鲜明的几个写上轴名
          const ax = x.axes[j >> 1]; label(`${ax.name}，${j % 2 ? ax.neg : ax.pos}`, P[lead].pts[j], a);
        });
        if (x.corner && B.pin > 0.3) for (let q = 0; q < B.k; q++) label(x.corner(B.sg.map((s, j) => (j === q ? -s : s))).name, P[lead].pts[B.lit[0] ^ (1 << q)], a * B.pin);
      }
      }
      // 底部小窗：同一形体，只看一册的子空间
      if (e < 0.5) H.bodies.forEach((B, i) => { const q = cells[i]; if (q && wheel) Wheel.icon(c, S.rings[i], q.x, q.y, q.r * 1.15, (1 - smooth01(e * 2)) * (i === lead ? 1 : 0.7)); else if (q) Hyper.body(c, B, Hyper.place(H, B, q.x, q.y, q.r), { small: true, alpha: (1 - smooth01(e * 2)) * (i === lead ? 1 : 0.7) }); });
      stripEl.style.opacity = 1 - smooth01(e * 2); stripEl.style.visibility = e > 0.5 ? 'hidden' : ''; if (formsEl) { formsEl.style.opacity = smooth01(e * 2 - 1); formsEl.style.visibility = e > 0.5 ? 'visible' : 'hidden'; }
      hit.style.cursor = !press && ((wheel && cellHover) || (!wheel && e < 0.5 && ptr.in && markUnder(24) >= 0)) ? 'pointer' : '';
      const go = touch ? L("点一下", "Tap") : L("点一下", "Click"), tip = wheel
        ? (pin >= 0 && e < 0.5 ? L("左右拖动转圈，点空处退回全盘", "Drag sideways to turn the ring. Tap empty space to go back.")
          : e > 0.5 ? L(`拨动任一圈看看别的可能，松手弹回。${go}散开`, `Turn any ring to try another result; it springs back. ${go} to scatter.`)
          : L(`拖动旋转，点一格细看，点空处定盘`, `Drag to rotate. ${go} a cell for detail, or empty space to align.`))
        : e > 0.5 ? `${FORMS[form][1]}${L(`拨动任一层，松手弹回。`, ` Turn any layer; it springs back.`)}`
          : pin >= 0 ? L("拖动换角度，点空处退回全貌", "Drag to change the angle. Tap empty space to go back.") : L(`拖动旋转。${go}亮着的点，看那一册；${go}空处，压成曼陀罗`, `Drag to rotate. ${go} a glowing dot to see that volume, or empty space to flatten into a mandala.`);
      if (stateEl.textContent !== tip) stateEl.textContent = tip;
      raf = requestAnimationFrame(frame);
    }
    if (wheel) { Wheel.texture(S, serif); if (document.fonts && document.fonts.load) { const all = S.rings.map((r) => r.cells.join('')).join(''); Promise.all([document.fonts.load(`400 44px ${serif}`, all), document.fonts.ready]).then(() => Wheel.texture(S, serif)).catch(() => {}); } }
    raf = requestAnimationFrame(frame);
    view._cleanup = () => { cancelAnimationFrame(raf); ro.disconnect(); if (press) clearTimeout(press.timer); };
  }
  const lerp2 = (a, b, t) => a + (b - a) * t, smooth01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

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
            <div class="fs">${volumes.filter((v) => f.results[v.id]).map((v) => stampHTML(v, f.results[v.id], { small: true, href: `#/v/${v.id}/result/${encodeURIComponent(f.id)}` })).join('') || `<span class="empty-note">${L("这份档案里还没有印章", "No stamps in this file yet.")}</span>`}</div>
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
  function pageFriend(view, fid) {
    const f = db.friends.find((x) => x.id === fid);
    if (!f) { location.hash = '#/friends'; return; }
    setBar('friends', L("COMPARE · 对照", "COMPARE"));
    const me = db.me.name || L("我", "You");
    const both = volumes.filter((v) => v.ready && db.me.results[v.id] && f.results[v.id]);
    view.innerHTML = `
      <section class="wrap page-title">
        <div class="eyebrow">${L("Compare · 对照", "Compare")}</div>
        <h2>${esc(me)} × ${esc(displayName(f.name))}</h2>
        <p>${both.length ? L(`你们共同做过 ${both.length} 册测试。`, `Tests you have both taken: ${both.length}.`) : L("你们还没有共同做过的测试。", "You have no tests in common yet.")}</p>
        ${volumes.some((v) => db.me.results[v.id]) ? `<div class="btn-row" style="margin-top:14px"><button class="btn small" id="send-back">${L(`把我的结果发给 ${esc(displayName(f.name))}`, `Send my results to ${esc(displayName(f.name))}`)}</button></div><p class="sh-hint" style="margin-top:6px">${L('对方打开后，在 TA 那边也能看到这份对照。', 'Once they open it, they’ll see this comparison on their side too.')}</p>` : ''}
      </section>
      <section class="wrap" style="margin-bottom:80px">
        ${both.map((v) => `<div class="section-h" style="--vol:${v.color}"><h3>No.${v.no} ${esc(v.title)} <span style="font-size:14px;color:var(--mute)">${esc(v.sub)}</span></h3><a class="linkbtn" href="#/v/${v.id}/result/${encodeURIComponent(f.id)}">${L(`看 ${esc(displayName(f.name))} 的完整结果`, `View ${esc(displayName(f.name))}’s full results`)}</a></div>
          <div style="--vol:${v.color}">${v.compare(db.me.results[v.id], f.results[v.id], { me, them: displayName(f.name) })}</div>`).join('')}
        ${volumes.filter((v) => v.ready && !both.includes(v)).map((v) => `<p class="empty-note">No.${v.no} ${esc(v.title)}${L('：', ': ')}${db.me.results[v.id] ? L(`${esc(displayName(f.name))} 还没做`, `${esc(displayName(f.name))} has not taken this test yet`) : L(`你还没做，<a href="#/v/${v.id}">去测试 →</a>`, `You have not taken this test yet. <a href="#/v/${v.id}">Take the test →</a>`)}</p>`).join('')}
      </section>`;
    const sb = $('#send-back'); if (sb) sb.addEventListener('click', () => openShare({ back: displayName(f.name) }));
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
    ['sbti', L('Q肉儿串', 'Q Rou’er Chuan'), 'https://cssbti.cn', L('题库、计分与人格文案；插画据原版高清重绘', 'Questions, scoring and type write-ups; illustrations redrawn in high resolution from the originals')]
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
    const theirs = volumes.filter((v) => v.ready && f.results[v.id]);
    const v = vol(vid) && f.results[vid] ? vol(vid) : theirs.find((x) => !db.me.results[x.id]) || theirs[0];
    if (!v) { location.hash = '#/friend/' + encodeURIComponent(fid); return; }
    const mine = !!db.me.results[v.id];
    if (!mine) kv.set(INVITE_KEY, { fid, v: v.id });
    setBar('friends', L('INVITATION · 邀请', 'INVITATION'));
    const s = v.stamp(f.results[v.id]);
    view.innerHTML = `
      <section class="wrap page-title invite" style="--vol:${v.color}">
        <div class="eyebrow">${L('Invitation · 邀请', 'Invitation')}</div>
        <h2>${L(`${who} 邀你来对照`, `${who} wants to compare with you`)}</h2>
        <p>${L(`TA 在 No.${v.no} ${esc(v.title)} 里测出了「${esc(s.name)}」。你也测一测，看看你们俩合不合。`, `They took No.${v.no} ${esc(v.title)} and got “${esc(s.name)}”. Take it too and see how you two line up.`)}</p>
        <div class="invite-stamp">${stampHTML(v, f.results[v.id])}</div>
        <div class="btn-row invite-cta">
          ${mine ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('看我们俩的对照 →', 'See Our Comparison →')}</a>`
                 : `<a class="btn" href="#/v/${v.id}">${L(`我也测一下 · ${esc(v.title)}`, `Take ${esc(v.title)} Too`)}</a>`}
        </div>
        ${theirs.length > 1 ? `<div class="section-h" style="margin-top:44px"><h3>${L(`${who} 的其他印章`, `${who}’s other stamps`)}</h3></div>
        <div class="fs">${theirs.filter((x) => x !== v).map((x) => stampHTML(x, f.results[x.id], { small: true, href: db.me.results[x.id] ? `#/friend/${encodeURIComponent(fid)}` : `#/v/${x.id}` })).join('')}</div>` : ''}
        <p class="empty-note" style="margin-top:36px">${L('已把 TA 的档案收进你的「朋友」页；结果只存在你这台设备上。', 'Their file is now saved on your Friends page. Results are stored only on this device.')}</p>
      </section>`;
  }

  /* 测完被邀请的那一册后，在自己的结果页底部提示去看对照 */
  function inviteBar(parts) {
    const old = $('#invite-bar'); if (old) old.remove();
    const inv = kv.get(INVITE_KEY);
    if (!inv || parts[0] !== 'v' || parts[1] !== inv.v || parts[2] !== 'result' || parts[3]) return;
    const f = db.friends.find((x) => x.id === inv.fid);
    if (!f || !db.me.results[inv.v] || !f.results[inv.v]) return;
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
      try { const n = restoreSelf(code); if (n) toast(L(`已从档案图恢复 ${n} 枚印章`, `Restored ${n} stamps from your archive key`)); } catch (e) { toast(e.message); }
      return render();
    }
    if (h.startsWith('#import=')) {
      const code = h.slice(8);
      history.replaceState(null, '', location.pathname + location.search + '#/friends');
      return finish(() => pageFriends(view, code));
    }
    const parts = h.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    finish(() => {
      if (parts[0] === 'me') return pageMe(view);
      if (parts[0] === 'friends') return pageFriends(view);
      if (parts[0] === 'friend' && parts[1]) return pageFriend(view, parts[1]);
      if (parts[0] === 'invite' && parts[1]) return pageInvite(view, parts[1], parts[2]);
      if (parts[0] === 'about') return pageAbout(view);
      if (parts[0] === 'hyper' || parts[0] === 'wheel') return pageHyper(view, parts[1] === 'demo', parts[0]);
      if (parts[0] === 'v' && vol(parts[1]) && vol(parts[1]).ready) {
        const v = vol(parts[1]);
        document.body.dataset.vol = v.id;
        setBar('', `No.${v.no} · ${v.title}`);
        return v.route(view, parts.slice(2), ctx);
      }
      return pageShelf(view);
    });
    inviteBar(parts);
    if (parts[0] === 'v' && parts[2] === 'result' && !parts[3]) setTimeout(() => { if (location.hash === h) keyNudge(); }, 2600);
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
  const THEME_KEY = 'pa.theme', sysDark = matchMedia('(prefers-color-scheme: dark)');
  const themePref = () => { try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : 'auto'; } catch (e) { return 'auto'; } };
  const themeLabel = () => ({ auto: L('外观：跟随系统', 'Theme: System'), light: L('外观：浅色', 'Theme: Light'), dark: L('外观：深色', 'Theme: Dark') })[themePref()];
  function applyTheme() { const p = themePref(); document.documentElement.dataset.theme = p === 'auto' ? (sysDark.matches ? 'dark' : 'light') : p; tintBar(); }
  function nextTheme() { // 跟随系统 → 与系统相反的一种 → 另一种 → 跟随系统；第一下就能看到变化
    const p = themePref(), flip = sysDark.matches ? 'light' : 'dark', same = sysDark.matches ? 'dark' : 'light', to = p === 'auto' ? flip : p === flip ? same : 'auto';
    try { if (to === 'auto') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, to); } catch (e) { /* 存不了就只在这次生效 */ }
    applyTheme();
  }
  // 手机浏览器地址栏的颜色跟着页面走
  function tintBar() { const m = $('meta[name="theme-color"]'), b = document.body.dataset; if (m) m.content = !b.vol && (b.tone === 'dark' || document.documentElement.dataset.theme === 'dark') ? '#12110f' : '#F3F0E8'; }
  if (sysDark.addEventListener) sysDark.addEventListener('change', applyTheme);

  /* ---------- 动效分级 ----------
     rich：大屏 + 鼠标（电脑），各册的完整效果；lite：手机/平板，只留每册一两个记忆点；
     none：系统开了「减少动态效果」。写在 <html data-fx>，CSS 与各册脚本都按它分支。 */
  const fxQuery = {
    rich: matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)'),
    none: matchMedia('(prefers-reduced-motion: reduce)')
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
