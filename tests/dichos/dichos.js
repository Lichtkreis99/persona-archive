/* 第八册 · 穿孔卡片。计分保留原站舍入、截断、字符串化和稳定排序的顺序。 */
(function () {
  'use strict';
  const D = PA.data('DICHOS_DATA');
  const Q = D.questions, KEYS = D.dims.map(d => d.key);
  const VERSIONS = ['simple', 'standard', 'all'], LENGTHS = [60, 120, 240];
  const VALUES = [1, 0.5, 0, -0.5, -1], PROGRESS_KEY = 'pa.dichos.progress';
  let freshCard = null;
  const esc = value => PA.ctx.esc(value);
  const note = () => `<small class="dc-note">${PA.L('非原站文案', 'Original archive text')}</small>`;
  const versionName = v => [PA.L('简单版 · 60 题', 'Simple · 60'), PA.L('标准版 · 120 题', 'Standard · 120'), PA.L('完整版 · 240 题', 'Full · 240')][VERSIONS.indexOf(v)];
  const typeName = code => PA.L(D.profiles[code].name, code);
  const poleName = pole => PA.L(pole.label, pole.icon.replace('.svg', ''));
  // 外部图片有独立的颜色环境，对照页另垫浅色卡纸。
  function poleImage(pole, shared = false) {
    const src = PA.ctx.asset('assets/img/dichos/lab/' + pole.icon);
    const style = shared ? ' style="width:32px;height:32px;vertical-align:middle;background:#eee7d7;border-radius:3px"' : '';
    return `<img${style} src="${esc(src)}" alt="">`;
  }

  // 铭牌按原表前四维排列，从左到右、从上到下读取。
  function typePlate(type) {
    const poles = D.dims.slice(0, 4).map(d => type.scores[d.key] > 50 ? d.pos : d.neg);
    return `<span class="dc-plate" role="img" aria-label="${esc(poles.map(poleName).join(' / '))}">${poles.map(p => poleImage(p)).join('')}</span>`;
  }

  const source = () => `<p class="dc-source">${PA.L('题库、标准分、权重与二分法说明来自', 'Questions, scores and meanings from')} <a href="${D.source}" target="_blank" rel="noopener">15dichos</a> · ${PA.L('MIT 协议', 'MIT license')} · <button class="dc-link" data-license>${PA.L('查看授权', 'License')}</button></p>`;

  /* 抽题逐步对应原站 randomSelect；同一随机源继续用于原站的正向洗牌。 */
  function select(version, seed) {
    if (!VERSIONS.includes(version)) throw new Error('未知版本');
    const rnd = PA.ctx.seeded(seed), result = [];
    function randomSelect(arr, n) {
      let len = arr.length;
      const taken = new Array(len);
      while (n--) {
        const x = Math.floor(rnd() * len);
        result.push(arr[x in taken ? taken[x] : x]);
        taken[x] = --len in taken ? taken[len] : len;
      }
    }
    KEYS.forEach((key, i) => ['pq', 'nq'].forEach(side => {
      const arr = D.groups[key + '_' + side];
      if (version === 'all') result.push(...arr);
      else randomSelect(arr, (i < 4 ? 4 : i < 7 ? 2 : 1) * (version === 'standard' ? 2 : 1));
    }));
    for (let i = 1; i < result.length; i++) {
      const random = Math.floor(rnd() * (i + 1));
      [result[i], result[random]] = [result[random], result[i]];
    }
    return result;
  }
  function calcScore(score, maxv) {
    const num = Math.round(1000 * (maxv + score) / (2 * maxv) + Number.EPSILON) / 10;
    return [Math.trunc(num), Math.trunc((num - Math.trunc(num)) * 10)];
  }
  function scoresOf(order, answers, hits) {
    const raw = Object.fromEntries(KEYS.map(k => [k, 0]));
    const max = Object.fromEntries(KEYS.map(k => [k, 0]));
    order.forEach((id, i) => {
      const q = Q[id];
      raw[q.dim] += answers[i] * q.eff;
      // 原站返回重答会覆盖答案，却再次累计分母；次数只存在进度里。
      max[q.dim] += Math.abs(q.eff) * (hits ? hits[i] : 1);
    });
    return KEYS.map(k => {
      const bytes = new Uint8Array(calcScore(raw[k], max[k]));
      return (bytes[0] + bytes[1] / 10).toFixed(1);
    });
  }
  function evaluate(scores) {
    const final = scores.map(s => Number(s).toFixed(1));
    const ranking = D.types.map(t => {
      let dist = 0;
      KEYS.forEach((dim, i) => {
        if (t.scores[dim] > 50 && final[i] > t.scores[dim]) dist += 0;
        else if (t.scores[dim] < 50 && final[i] < t.scores[dim]) dist += 0;
        else dist += Math.pow(Math.abs(t.scores[dim] - final[i]), 2) * D.weight[dim];
      });
      return { name: t.name, dist };
    });
    // 每次从原始十六型顺序开始；同距离保留原版初始顺序，不能复用已排序的数组。
    ranking.sort((a, b) => a.dist - b.dist);
    let text = ranking[0].name;
    for (let i = 1; i < ranking.length; i++) {
      text += Math.abs(ranking[i - 1].dist - ranking[i].dist) < Number.EPSILON * 4 ? ' = ' : ' > ';
      text += ranking[i].name;
    }
    return { type: ranking[0].name, ranking, text };
  }
  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      Number.isFinite(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  }
  function pack(rec) {
    return [1, VERSIONS.indexOf(rec.version), rec.type, rec.scores.map(s => Math.round(Number(s) * 10)), rec.date];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a.length !== 5 || a[0] !== 1 || !Number.isInteger(a[1]) || a[1] < 0 || a[1] > 2 ||
        typeof a[2] !== 'string' || !Object.hasOwn(D.profiles, a[2]) || !Array.isArray(a[3]) || a[3].length !== 15 ||
        !Array.from(a[3]).every(s => Number.isInteger(s) && s >= 0 && s <= 1000) || !validDate(a[4])) return null;
    const scores = a[3].map(s => (s / 10).toFixed(1)), type = evaluate(scores).type;
    if (type !== a[2]) return null;
    return { version: VERSIONS[a[1]], scores, type, date: a[4] };
  }
  function newProgress(version, seed) {
    const order = select(version, seed);
    return { version, seed, order, answers: order.map(() => null), hits: order.map(() => 0), step: 0 };
  }
  function validProgress(st) {
    if (!st || !VERSIONS.includes(st.version) || typeof st.seed !== 'string' || !st.seed || st.seed.length > 200) return false;
    const n = LENGTHS[VERSIONS.indexOf(st.version)];
    if (!Array.isArray(st.order) || st.order.length !== n || !Array.isArray(st.answers) || st.answers.length !== n ||
        !Array.isArray(st.hits) || st.hits.length !== n || !Number.isInteger(st.step) || st.step < 0 || st.step >= n) return false;
    const expected = select(st.version, st.seed);
    return Array.from(st.order).every((id, i) => id === expected[i]) && Array.from(st.answers).every(a => a === null || VALUES.includes(a)) &&
      Array.from(st.hits).every((h, i) => Number.isSafeInteger(h) && h >= 0 && h <= 1000000 && (h === 0 || st.answers[i] !== null));
  }
  // 供无浏览器的核对脚本直接调用同一套生产函数。
  D.engine = { select, calcScore, scoresOf, evaluate, newProgress, validProgress };

  // 标准 Hollerith 字母数字码：区域孔 12、11、0 与数字孔组合。
  const HOLLERITH = {
    '0':[0], '1':[1], '2':[2], '3':[3], '4':[4], '5':[5], '6':[6], '7':[7], '8':[8], '9':[9],
    A:[12,1], B:[12,2], C:[12,3], D:[12,4], E:[12,5], F:[12,6], G:[12,7], H:[12,8], I:[12,9],
    J:[11,1], K:[11,2], L:[11,3], M:[11,4], N:[11,5], O:[11,6], P:[11,7], Q:[11,8], R:[11,9],
    S:[0,2], T:[0,3], U:[0,4], V:[0,5], W:[0,6], X:[0,7], Y:[0,8], Z:[0,9]
  };
  const motion = ctx => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : ctx.fx;
  let cardSerial = 0;
  // 非拉丁字符由字符码派生确定孔型，仅作装饰，不声称是 Hollerith 编码。
  function encoded(char) {
    if (!char || char === ' ') return [];
    return HOLLERITH[char.toUpperCase()] || [12, char.codePointAt(0) % 10, (char.codePointAt(0) >>> 4) % 10];
  }
  function punchCard(st, live, lettering = '15DICHOS', punched = false) {
    const cur = live && st ? Q[st.order[st.step]].dim : null;
    const cols = KEYS.map(key => st ? st.order.map((id, i) => ({ q: Q[id], a: st.answers[i], i })).filter(x => x.q.dim === key) : []);
    const rows = st ? Math.max(...cols.map(c => c.length)) : 12;
    const height = 94 + rows * 10, id = 'dc-mask-' + (++cardSerial);
    const letters = Array.from(lettering).slice(0, 15), rowCodes = [12,11,0,1,2,3,4,5,6,7,8,9];
    let holes = '', lines = st ? '' : rowCodes.map((code, r) => `<text x="10" y="${71 + r * 10}">${code}</text>`).join(''), chips = '';
    cols.forEach((col, c) => {
      const x = 28 + c * 40;
      lines += `<text x="${x + 17}" y="54" text-anchor="middle">${String(c + 1).padStart(2, '0')}</text>`;
      if (KEYS[c] === cur) lines += `<rect class="dc-current" x="${x}" y="60" width="35" height="${rows * 10 + 3}"/>`;
      for (let r = 0; r < rows; r++) {
        const y = 65 + r * 10, answer = col[r];
        lines += `<path d="M${x} ${y + 3}h34" class="dc-gridline"/>`;
        if (st ? answer && answer.a !== null : encoded(letters[c]).includes(rowCodes[r])) {
          const hx = st ? x + 2 + (1 - answer.a) * 11 : x + 11;
          holes += `<rect x="${hx}" y="${y}" width="10" height="6" fill="black"/>`;
          if (live && punched && answer.i === st.step) chips += `<rect class="dc-chip" x="${hx}" y="${y}" width="10" height="6"/>`;
        }
      }
    });
    const cardTitle = esc(st ? PA.L('15DICHOS / 答卷', '15DICHOS / ANSWERS') : letters.join(''));
    const legend = PA.L('08 · 十五列 / 左是 · 右否 · 中孔中立', '08 · FIFTEEN COLUMNS / YES ← NEUTRAL → NO');
    return `<div class="dc-card${live ? (punched ? ' dc-live-card dc-punched' : ' dc-live-card') : ''}" role="img" aria-label="${esc(st ? PA.L('十五列答卷穿孔卡，已答 ', 'Fifteen-column answer card, completed ') + st.answers.filter(a => a !== null).length + '/' + st.order.length : PA.L('Hollerith 穿孔卡：', 'Hollerith card: ') + lettering)}"><svg viewBox="0 0 650 ${height}" aria-hidden="true"><defs><mask id="${id}"><path d="M24 0H650V${height}H0V24Z" fill="white"/>${holes}</mask></defs><path class="dc-stock" d="M24 0H650V${height}H0V24Z" mask="url(#${id})"/><g class="dc-print" mask="url(#${id})"><text class="dc-decoded" x="28" y="31">${cardTitle}</text>${lines}<text x="28" y="${height - 10}">${legend}</text></g>${chips}</svg><span class="dc-caption" aria-hidden="true">${cardTitle}<br>${legend}</span></div>`;
  }
  // 每个数字独立滚动；未变化的百位与十位保持静止，避免整串读数跳动。
  function counter(current, total, previous) {
    const digits = String(current).padStart(3, '0');
    const before = String(previous || current).padStart(3, '0');
    return `<span class="dc-counter" aria-label="${esc(PA.L(`卡片 ${current} / ${total}`, `Card ${current} / ${total}`))}"><span aria-hidden="true">${PA.L('CARD', 'CARD')} <b class="dc-digits">${Array.from(digits, (digit, i) => `<span class="dc-digit"><span class="dc-drum${digit !== before[i] ? ' turning' : ''}"><i>${before[i]}</i><i>${digit}</i></span></span>`).join('')}</b> / ${String(total).padStart(3, '0')}</span></span>`;
  }
  const machineLabel = (n, zh, en) => `<div class="dc-machine-label"><span>${PA.L('机房 08', 'ROOM 08')} / ${n}</span><b><i class="dc-lamp"></i>${PA.L(zh, en)}</b></div>`;
  function rails(records, names) {
    // 对照嵌入外壳朋友页时没有本册主题，只补齐必要的条形布局。
    const shared = records.length > 1;
    const style = text => shared ? ` style="${text}"` : '';
    return `<div class="dc-rails${shared ? '' : ' single'}">${D.dims.map((d, i) => `<div class="dc-rail"${style('padding:14px 0;border-bottom:1px solid var(--rule)')}><div class="dc-poles"${style('display:flex;justify-content:space-between;align-items:center;gap:8px')}><span>${poleImage(d.pos, shared)}${esc(poleName(d.pos))}</span><small class="mono">${String(i + 1).padStart(2, '0')}</small><span>${esc(poleName(d.neg))}${poleImage(d.neg, shared)}</span></div>${records.map((r, j) => `<div class="dc-meter-row"${style('display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px;font-size:12px')}>${shared ? `<span${style('flex:0 1 80px;overflow-wrap:anywhere')}>${esc(names[j])}</span>` : ''}<div class="dc-track ${j ? 'second' : ''}"${style('position:relative;flex:1;min-width:60px;height:10px;background:var(--rule-2)')}><i style="width:${Number(r.scores[i])}%;${shared ? `display:block;height:100%;background:${j ? 'var(--ink-2)' : 'var(--vol)'}` : ''}"></i><b${style('position:absolute;left:50%;top:-3px;height:16px;width:1px;background:var(--mute)')}></b></div><span class="mono">${esc(r.scores[i])}% / ${(100 - Number(r.scores[i])).toFixed(1)}%</span></div>`).join('')}</div>`).join('')}</div>`;
  }
  function profile(code) {
    const p = D.profiles[code];
    return `<div class="dc-profile"><p class="eyebrow mono">${esc(code)} · ${esc(PA.L(p.alias, code))}</p><h2>${esc(typeName(code))}</h2><p class="dc-lead">${esc(PA.L(p.intro, 'A Socionics type portrait.'))}</p><p>${esc(PA.L(p.desc, 'Chinese type description; translation pending.'))}</p>${note()}<h3>${PA.L('十五维倾向摘要', 'Fifteen tendencies')}</h3><p class="dc-note">${PA.L('按原站该型标准分概括，不是你的个人得分。', 'Based on the type reference scores, not your personal scores.')}</p><div class="dc-tags">${p.tendencies.map((t, i) => `<span>${i + 1} · ${esc(PA.L(t.label, poleName(t.score > 50 ? D.dims[i].pos : D.dims[i].neg)))}</span>`).join('')}</div></div>`;
  }
  function bindCommon(view, ctx) {
    view.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => {
      const close = ctx.modal(`${profile(b.dataset.type)}<button class="btn" data-close>${PA.L('合上图鉴', 'Close')}</button>`);
      const previous = view._cleanup;
      ctx.onLeave(() => { if (previous) previous(); close(); });
    }));
    view.querySelectorAll('[data-license]').forEach(b => b.addEventListener('click', () => {
      const close = ctx.modal(`<h2>${PA.L('原站授权', 'Original license')}</h2><pre class="dc-license">${esc(D.license)}</pre><button class="btn" data-close>${PA.L('关闭', 'Close')}</button>`);
      const previous = view._cleanup;
      ctx.onLeave(() => { if (previous) previous(); close(); });
    }));
  }
  const shell = html => `<section class="dc"><div class="wrap">${html}</div></section>`;
  function intro(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY), valid = validProgress(st), rec = ctx.db.me.results.dichos;
    const me = ctx.db.me;
    view.innerHTML = shell(`<header class="dc-intro-head"><p class="eyebrow">${PA.L('人格档案馆 / 第八册 / 数据处理室', 'PERSONALITY ARCHIVE / VOLUME 08 / DATA PROCESSING')}</p><h1>${PA.L('性格，逐孔录入。', 'Character, punched in.')}</h1><p>${PA.L('十五种倾向。一张卡。十六个去处。', 'Fifteen tendencies. One card. Sixteen destinations.')}</p></header><div class="dc-console dc-entry">${machineLabel('01', '打孔机 · 等待操作员', 'KEYPUNCH · AWAITING OPERATOR')}<div class="dc-card-bed"><div class="dc-identity-title mono">${PA.L('解读行 / 15DICHOS', 'INTERPRETATION / 15DICHOS')}</div><div id="dc-identity">${punchCard(null, false, '15DICHOS')}</div><div class="dc-bed-rule"></div></div><div class="dc-entry-controls"><div><p class="dc-sub">${PA.L('Socionics 十五二分法', 'Socionics · Fifteen Dichotomies')}</p><p>${PA.L('把日常的选择打进十五列卡片，经过读取与分拣，印出属于你的性格作业单。', 'Punch everyday choices into fifteen columns. Read, sort, and print your personality report.')}</p>${me.name ? `<p class="mono">${PA.L('操作员', 'OPERATOR')} / ${esc(me.name)}</p>` : `<label for="sname">${PA.L('操作员姓名（写进档案卡）', 'Operator name (for your file card)')}</label><input class="field" id="sname" maxlength="24" autocomplete="name" placeholder="${PA.L('操作员姓名（写进档案卡）', 'Operator name (for your file card)')}">`}<p class="dc-note">${PA.L('字母与数字使用 Hollerith 编码；其他字符使用装饰孔型。姓名仅展示前十五个字符的孔位。', 'Letters and digits use Hollerith codes; other characters use decorative patterns. The card shows the first fifteen characters.')}</p></div><div><fieldset class="dc-decks"><legend>${PA.L('选择作业卡组', 'SELECT CARD DECK')}</legend>${VERSIONS.map((v, i) => `<label class="dc-deck" style="--depth:${3 + i * 4}px"><input type="radio" name="dc-version" value="${v}" ${v === 'standard' ? 'checked' : ''}><span><i class="dc-lamp"></i><b>${LENGTHS[i]}</b><small>${versionName(v)}</small></span></label>`).join('')}</fieldset><div class="btn-row"><button class="btn" id="dc-start">${PA.L('送入读卡机', 'Feed the reader')} →</button>${valid ? `<a class="btn ghost" id="dc-resume" href="#/v/dichos/quiz">${PA.L(`继续上次 · 已答 ${st.answers.filter(a => a !== null).length} 题`, 'Resume saved card')}</a>` : ''}${rec ? `<a class="btn ghost" href="#/v/dichos/result">${PA.L('我的结果', 'My result')}</a>` : ''}</div><a class="dc-link dc-browse" href="#/v/dichos/atlas">${PA.L('先逛逛图鉴 →', 'Browse the atlas →')}</a></div></div></div><div class="dc-process mono">${PA.L('01 打孔 → 02 读取 → 03 分拣 → 04 打印', '01 PUNCH → 02 READ → 03 SORT → 04 PRINT')}</div><p class="dc-context">${PA.L('Socionics 是承接荣格理论的人格学体系，与 MBTI 有相近的起点。这份测试使用四个荣格二分法和由其组合而来的十一个二分法，描绘十五维倾向，再与十六型的标准分比较。二分法语义主要来自 Talanov 的问卷聚类结果。', 'A Jungian system with fifteen dichotomies and sixteen reference types. Meanings are mainly based on Talanov’s questionnaire clusters.')}</p>${source()}`);
    const input = view.querySelector('#sname');
    const takeName = () => { const n = view.querySelector('#sname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    if (input) input.addEventListener('input', () => { view.querySelector('#dc-identity').innerHTML = punchCard(null, false, input.value.trim() || '15DICHOS'); });
    view.querySelector('#dc-start').addEventListener('click', () => {
      takeName();
      const version = view.querySelector('[name="dc-version"]:checked').value;
      const seed = String(ctx.db.me.id) + ':' + Date.now() + ':' + Math.random().toString(36).slice(2);
      ctx.kv.set(PROGRESS_KEY, newProgress(version, seed));
      freshCard = null;
      location.hash = '#/v/dichos/quiz';
    });
    const resume = view.querySelector('#dc-resume');
    if (resume) resume.addEventListener('click', takeName);
    bindCommon(view, ctx);
  }
  function quiz(view, ctx) {
    const st = ctx.kv.get(PROGRESS_KEY);
    if (!validProgress(st)) { location.hash = '#/v/dichos'; return; }
    let timer = null, stopped = false, previousCard = null;
    const fx = motion(ctx);
    const persist = () => ctx.kv.set(PROGRESS_KEY, st);
    const cancel = () => { clearTimeout(timer); timer = null; };
    const onKey = e => {
      if (stopped || e.repeat || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable || document.querySelector('.modal')) return;
      const i = Number(e.key) - 1;
      if (/^[1-5]$/.test(e.key)) { e.preventDefault(); view.querySelectorAll('[data-answer]')[i].click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); view.querySelector('#dc-prev').click(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); view.querySelector('#dc-next').click(); }
    };
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { stopped = true; cancel(); document.removeEventListener('keydown', onKey); if (view.getAnimations) view.getAnimations({ subtree: true }).forEach(a => a.cancel()); });
    function next() {
      cancel();
      if (stopped || st.answers[st.step] === null) return;
      st.hits[st.step]++;
      if (st.step < st.order.length - 1) { st.step++; persist(); draw(); return; }
      const missing = st.answers.findIndex((a, i) => a === null || st.hits[i] === 0);
      if (missing !== -1) { st.step = missing; persist(); draw(); return; }
      const scores = scoresOf(st.order, st.answers, st.hits);
      ctx.saveResult('dichos', { version: st.version, scores, type: evaluate(scores).type, date: ctx.today() });
      freshCard = st;
      ctx.kv.del(PROGRESS_KEY);
      stopped = true;
      location.hash = '#/v/dichos/result';
    }
    function draw() {
      const q = Q[st.order[st.step]], selected = st.answers[st.step];
      const labels = [PA.L('是', 'Yes'), PA.L('倾向于是', 'Mostly yes'), PA.L('中立…', 'Neutral…'), PA.L('倾向于否', 'Mostly no'), PA.L('否', 'No')];
      view.innerHTML = shell(`<div class="dc-console dc-quiz" data-motion="${fx}">${machineLabel('01', '打孔机 · 录入中', 'KEYPUNCH · RECORDING')}<div class="dc-qhead mono"><span>${versionName(st.version)}</span>${counter(st.step + 1, st.order.length, previousCard)}</div><progress class="dc-progress" aria-label="${esc(PA.L('答题进度', 'Progress'))}" value="${st.answers.filter(a => a !== null).length}" max="${st.order.length}"></progress><div id="dc-live" class="dc-card-bed">${punchCard(st, true)}</div><div class="dc-instruction"><p class="mono">${PA.L('操作指令单 / 判断以下陈述', 'INSTRUCTION / EVALUATE THIS STATEMENT')}</p><h1 class="dc-question" tabindex="-1">${esc(PA.L(q.question, 'Statement in Chinese: ' + q.question))}</h1></div><div class="dc-answers" data-answers>${VALUES.map((v, i) => `<button title="${esc(i === 2 ? PA.L('中立／不确定／混合／看不懂', 'Neutral / unsure / mixed / unclear') : labels[i])}" data-answer="${v}" aria-pressed="${selected === v}" class="${selected === v ? 'sel' : ''}"><span class="mono">${i + 1}</span>${labels[i]}</button>`).join('')}</div><div class="dc-qnav"><button class="btn ghost small" id="dc-prev" ${st.step === 0 ? 'disabled' : ''}>${PA.L('← 上一题', '← Previous')}</button><a href="#/v/dichos">${PA.L('暂存离开', 'Save & leave')}</a><button class="btn small" id="dc-next" ${selected === null ? 'disabled' : ''}>${st.step === st.order.length - 1 ? PA.L('送入读卡机', 'Read card') : PA.L('下一题 →', 'Next →')}</button></div><p class="dc-keyhint mono">${PA.L('1–5 打孔 · ← → 走卡 · 自动暂存', '1–5 PUNCH · ← → FEED · AUTOSAVED')}</p></div><p class="dc-note">${PA.L('沿用原站规则：返回重答会再次累计该维度的计分分母，结果可能更趋中立。', 'Original rule: resubmission increases the denominator and may move scores toward neutral.')}</p>`);
      previousCard = st.step + 1;
      view.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => {
        cancel();
        st.answers[st.step] = Number(b.dataset.answer);
        persist();
        ctx.markPick(view, 'answer', v => Number(v) === st.answers[st.step]);
        view.querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.answer) === st.answers[st.step])));
        view.querySelector('#dc-next').disabled = false;
        view.querySelector('#dc-live').innerHTML = punchCard(st, true, '15DICHOS', true);
        view.querySelector('progress').value = st.answers.filter(a => a !== null).length;
        timer = setTimeout(next, ctx.ADVANCE_MS);
      }));
      view.querySelector('#dc-prev').addEventListener('click', () => { cancel(); if (st.step) { st.step--; persist(); draw(); } });
      view.querySelector('#dc-next').addEventListener('click', next);
      view.querySelector('.dc-question').focus({ preventScroll: true });
    }
    draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<header><p class="eyebrow">${PA.L('第八册 · 图鉴', 'VOLUME 08 · ATLAS')}</p><h1>${PA.L('十六个分拣格', 'Sixteen types')}</h1><p>${PA.L('点开卡片阅读类型介绍。', 'Select a type to read its portrait.')}</p>${note()}</header><div class="dc-atlas">${D.types.map(t => `<button class="dc-type" data-type="${t.name}">${typePlate(t)}<b class="mono">${t.name}</b><span>${esc(typeName(t.name))}</span><small>${esc(PA.L(D.profiles[t.name].alias, t.name))}</small></button>`).join('')}</div><h2>${PA.L('操作手册 / 十五个二分法', 'OPERATOR MANUAL / Fifteen dichotomies')}</h2><p class="dc-note">${esc(PA.L(D.meaningSource, 'Original meanings: mainly Talanov, with Gulenko and Romanov.'))}</p><div class="dc-meanings">${D.dims.map((d, i) => `<details><summary>${i + 1} · ${esc(poleName(d.pos))} / ${esc(poleName(d.neg))}</summary><div class="dc-meaning-pair">${[d.pos, d.neg].map(p => `<article>${poleImage(p)}<h3>${esc(poleName(p))}</h3><p>${esc(PA.L(p.desc, 'Original Chinese meaning: ' + p.desc))}</p></article>`).join('')}</div></details>`).join('')}</div><div class="btn-row"><a class="btn" href="#/v/dichos">${PA.L('领取卡片', 'Start')}</a>${ctx.db.me.results.dichos ? `<a class="btn ghost" href="#/v/dichos/result">${PA.L('我的结果', 'My result')}</a>` : ''}</div>${source()}`);
    bindCommon(view, ctx);
    ctx.reveal(view);
  }
  /* 开机、读卡、分拣、打印共用一条时间线；退出或跳过时统一销毁。 */
  function reveal(view, ctx, st, ev) {
    if (motion(ctx) === 'none') return;
    const host = view.querySelector('#dc-reader-host'), report = view.querySelector('#dc-report');
    const rich = motion(ctx) === 'rich';
    host.innerHTML = `<div class="dc-reader dc-console">${machineLabel('02—04', '数据处理单元', 'DATA PROCESSING UNIT')}<div class="dc-boot"><div class="dc-lamps" aria-hidden="true">${Array.from({ length: 4 }, (_, i) => `<i class="dc-lamp" data-lamp="${i}"></i>`).join('')}</div><pre class="dc-console-log" aria-hidden="true"></pre></div><div class="dc-intake" aria-hidden="true"><div class="dc-feed">${punchCard(st)}</div><i class="dc-scanner"></i></div><div class="dc-slot-mouth"></div><p class="mono dc-status" role="status">${PA.L('开机自检 · 正在装入作业', 'SELF TEST · LOADING JOB')}</p><div class="dc-sorter" aria-hidden="true"><div class="dc-travel-card" hidden></div><div class="dc-bins">${D.types.map(t => `<span class="mono" data-bin="${t.name}"><i></i><b>${t.name}</b></span>`).join('')}</div></div><div class="dc-printer" hidden><div class="dc-slot-mouth"></div><div class="dc-print-preview">${[PA.L('SOCIONICS / 作业完成', 'SOCIONICS / JOB COMPLETE'), ev.type, typeName(ev.type), PA.L('十五维读数已打印', 'FIFTEEN SCORES PRINTED')].map(line => `<p>${esc(line)}</p>`).join('')}</div></div><button class="btn ghost small" id="dc-skip">${PA.L('跳过动效，查看结果', 'Skip to result')}</button></div>`;
    report.hidden = true;
    window.scrollTo(0, 0);
    const feed = host.querySelector('.dc-feed'), status = host.querySelector('.dc-status');
    const timers = [], animations = [];
    const later = (ms, f) => timers.push(setTimeout(f, ms));
    const animate = (el, frames, options) => { if (el.animate) animations.push(el.animate(frames, options)); };
    const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    let done = false;
    const cleanup = () => {
      timers.forEach(clearTimeout); animations.forEach(a => a.cancel());
      if (view.getAnimations) view.getAnimations({ subtree: true }).forEach(a => a.cancel());
      if (reduce && reduce.removeEventListener) reduce.removeEventListener('change', changed);
    };
    const open = () => {
      if (done) return;
      done = true; cleanup(); host.innerHTML = ''; report.hidden = false;
      report.querySelector('h1').focus({ preventScroll: true });
    };
    const changed = e => { if (e.matches) open(); };
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', changed);
    const operator = ctx.db.me.name || PA.L('无名氏', 'ANONYMOUS');
    const commands = [PA.L(`//DICHOS JOB 0812,'${operator}'`, `//DICHOS JOB 0812,'${operator}'`), PA.L('// EXEC PGM=SORT16', '// EXEC PGM=SORT16'), PA.L('READER 01 READY', 'READER 01 READY'), PA.L('SYSTEM READY / 开始读卡', 'SYSTEM READY / READING')];
    // 节奏：开机指令逐行可读，分拣在接近命中时明显放慢，打印留足时间，全程约 6.7 秒（可跳过）。
    commands.forEach((line, i) => later(120 + i * 300, () => {
      host.querySelector(`[data-lamp="${i}"]`).classList.add('on');
      host.querySelector('.dc-console-log').textContent += line + '\n';
    }));
    later(1350, () => {
      status.textContent = PA.L('读卡机 01 · 读取十五列', 'READER 01 · READING FIFTEEN COLUMNS');
      animate(feed, [{ transform: 'translateY(0)' }, { transform: 'translateY(110%)' }], { duration: 650, easing: 'steps(12)', fill: 'forwards' });
      animate(host.querySelector('.dc-scanner'), [{ left: '0%', opacity: 1 }, { left: '100%', opacity: 1 }], { duration: 550, easing: 'linear' });
    });
    let t = 2150;
    // 保留从最远到最近的反序扫描；靠近命中格时，机械节奏逐步放慢。
    const order = ev.ranking.slice().reverse();
    order.forEach((r, k) => {
      later(t, () => {
        status.textContent = PA.L('分拣机 · 比对 ', 'SORTER · COMPARING ') + r.name;
        host.querySelectorAll('.dc-bins .scan').forEach(x => x.classList.remove('scan'));
        const pocket = host.querySelector(`[data-bin="${r.name}"]`);
        pocket.classList.add('scan');
        const traveler = host.querySelector('.dc-travel-card');
        traveler.hidden = false;
        traveler.style.left = (pocket.offsetLeft + pocket.offsetWidth / 2) + 'px';
        traveler.style.top = (pocket.offsetTop - 16) + 'px';
        if (k === order.length - 1) {
          pocket.classList.add('hit');
          animate(traveler, [{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,48px)', opacity: 0 }], { duration: 400, easing: 'steps(6)', fill: 'forwards' });
          status.textContent = PA.L('命中口袋 · ', 'MATCHED POCKET · ') + ev.type;
        }
      });
      t += 55 + k * k * (rich ? 1.2 : .7);
    });
    later(t + 300, () => {
      host.querySelector('.dc-printer').hidden = false;
      animate(host.querySelector('.dc-print-preview'), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 760, easing: 'steps(4)', fill: 'both' });
      status.textContent = PA.L('行式打印机 · 正在输出作业单', 'LINE PRINTER · PRINTING REPORT');
      host.querySelectorAll('.dc-print-preview p').forEach((line, i) => {
        animate(line, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 140, delay: i * 190, easing: 'steps(2)', fill: 'both' });
      });
    });
    later(t + 2200, open);
    view.querySelector('#dc-skip').addEventListener('click', open);
    ctx.onLeave(() => { done = true; cleanup(); });
  }
  function result(view, ctx, fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.dichos;
    if (!rec) { location.hash = '#/v/dichos'; return; }
    const ev = evaluate(rec.scores), name = owner.name || PA.L('无名氏', 'Anonymous');
    const st = !friend ? freshCard : null; freshCard = null;
    view.innerHTML = shell(`<div id="dc-reader-host"></div><div id="dc-report"><article class="dc-paper"><div class="dc-job mono">${PA.L('SOCIONICS 15-DICHOTOMY RUN · JOB 0812', 'SOCIONICS 15-DICHOTOMY RUN · JOB 0812')}<br>${esc(rec.date)} · ${PA.L('OPERATOR', 'OPERATOR')} ${esc(name)}</div><header class="dc-sheet"><p class="eyebrow">${PA.L('读卡完成 · 第八册', 'CARD READ · VOLUME 08')}</p><p>${esc(name)} · ${esc(rec.date)} · ${versionName(rec.version)}</p><h1 tabindex="-1"><span class="mono">${ev.type}</span> ${esc(typeName(ev.type))}</h1><p>${esc(PA.L(D.profiles[ev.type].intro, 'Your closest reference type.'))}</p>${note()}</header><section><h2>${PA.L('十五维读数', 'Fifteen scores')}</h2><p class="dc-note">${PA.L('每行依次显示左极与右极占比，50.0% 为中立。', 'Each row shows left / right percentages. 50.0% is neutral.')}</p>${rails([rec], [name])}</section><section class="dc-sheet"><h2>${PA.L('分拣顺序', 'Type ranking')}</h2><p class="dc-ranking mono">${esc(ev.text)}</p><details><summary>${PA.L('查看各型加权距离', 'Weighted distances')}</summary><ol class="dc-distances">${ev.ranking.map(t => `<li><span class="mono">${t.name}</span><span>${esc(typeName(t.name))}</span><span class="mono">${t.dist.toFixed(2)}</span></li>`).join('')}</ol></details><p class="dc-note">${PA.L('距离越小越靠前；排序使用未四舍五入的距离，此处显示两位小数。', 'Lower distances rank first; displayed values are rounded only for reading.')}</p></section><section class="dc-sheet">${profile(ev.type)}</section><section class="dc-relations"><h2>${PA.L('关系索引', 'Intertype index')}</h2><p class="dc-note">${PA.L('非原站内容 · 标准互动关系，仅供对照。', 'Additional content · Standard intertype relations for reference.')}</p><div class="dc-relation-grid">${D.relations.order.map((code, i) => `<div><b>${code}</b><span>${esc(PA.L(...D.relations.labels[D.relations.table[D.relations.order.indexOf(ev.type)][i]]))}</span></div>`).join('')}</div></section><footer class="dc-output-deck"><p class="mono">${st ? PA.L('本次作业 / 已打孔卡组', 'THIS RUN / PUNCHED DECK') : PA.L('档案副本 / 类型索引卡', 'ARCHIVE COPY / TYPE INDEX CARD')}</p>${punchCard(st, false, ev.type)}<small>${st ? versionName(rec.version) : PA.L('档案只保存十五维读数，不保存逐题孔位。', 'Archived records store fifteen scores, not individual answer punches.')}</small></footer></article><div class="dc-output-controls"><div class="btn-row"><a class="btn" href="#/v/dichos/atlas">${PA.L('打开图鉴', 'Atlas')}</a>${friend ? `<a class="btn ghost" href="#/friend/${encodeURIComponent(friend.id)}">${PA.L('与我对照', 'Compare with me')}</a>` : `<button class="btn ghost" id="dc-share">${PA.L('分享结果图', 'Share image')}</button><a class="btn ghost" href="#/me">${PA.L('我的档案', 'My archive')}</a><a class="btn ghost" href="#/v/dichos">${PA.L('重新测试', 'Retake')}</a>`}</div>${source()}</div></div>`);
    bindCommon(view, ctx);
    const share = view.querySelector('#dc-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (st && motion(ctx) !== 'none') reveal(view, ctx, st, ev);
    else view.querySelector('#dc-report').querySelector('h1').focus({ preventScroll: true });
  }
  PA.register({
    id: 'dichos', no: '08', title: '15dichos', sub: PA.L('Socionics 十五二分法', 'Socionics · Fifteen Dichotomies'),
    desc: PA.L('十五列穿孔卡片，记录你的倾向，读出十六型中的位置。', 'Fifteen columns, sixteen types. Punch a card of your tendencies.'),
    meta: PA.L('60–240 题 · 16 型', '60–240 Qs · 16 types'), color: '#2F6457', ready: true,
    route(view, parts, ctx) {
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'atlas') return atlas(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      return intro(view, ctx);
    },
    stamp(rec) { const code = evaluate(rec.scores).type; return { name: typeName(code), code }; },
    // 分享图用：结果名、代号、一句话（原站没有类型插画，色带上画封面纹样）
    share(rec) { const code = evaluate(rec.scores).type, p = D.profiles[code]; return { name: typeName(code), code: `${code} · ${PA.L(p.alias, code)}`, tag: `${versionName(rec.version)} · ${PA.L('Socionics 十五二分法', 'Socionics · 15 dichotomies')}`, line: PA.L(p.intro, '') }; },
    pack, unpack,
    compare(a, b, names) {
      const ta = evaluate(a.scores).type, tb = evaluate(b.scores).type, R = D.relations;
      const rc = R.table[R.order.indexOf(ta)][R.order.indexOf(tb)], relation = R.labels[rc];
      // 委托、监督有方向：直接写出谁是委托者 / 监督者；对称关系不写
      const who = { B: names.me, b: names.them, S: names.me, s: names.them }[rc];
      const dir = who == null ? '' : esc(/[Bb]/.test(rc) ? PA.L(`${who} 是委托者`, `${who} is the benefactor`) : PA.L(`${who} 是监督者`, `${who} is the supervisor`));
      return `<div class="dc dc-compare"><div class="dc-pair" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center"><div style="display:grid;gap:8px"><span>${esc(names.me)}</span><b class="mono">${ta}</b><span>${esc(typeName(ta))}</span></div><div style="display:grid;gap:8px"><span>${esc(names.them)}</span><b class="mono">${tb}</b><span>${esc(typeName(tb))}</span></div></div><div class="dc-relation" style="text-align:center;margin:24px 0"><h3>${esc(PA.L(...relation).replace(/[（(].*$/, ''))}</h3>${dir ? `<p>${dir}</p>` : ''}<small>${PA.L('非原站内容 · 标准互动关系', 'Additional content · Standard intertype relation')} · <a href="${R.source}" target="_blank" rel="noopener">${PA.L('关系表来源', 'Table source')}</a></small></div>${rails([a, b], [names.me, names.them])}</div>`;
    }
  });
})();
