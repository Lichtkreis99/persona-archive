/* 第十册 · 展厅。计分与同分顺序忠实于原站，拼贴仅用于呈现选择。 */
(function () {
  'use strict';
  const D = PA.data('ISME_DATA'), Q = D.questions, M = D.movements, keys = Object.keys(M);
  const KEY = 'pa.isme.progress';
  let fresh = false;
  const L = (zh, en) => PA.L(zh, en), esc = x => PA.ctx.esc(x);
  // 原站题目和结果文案暂不翻译，仍经过统一语言接口。
  const text = s => esc(L(s, s));
  const title = k => text(M[k].name);
  const path = k => 'assets/img/isme/' + k + '.webp';
  const image = k => `<img src="${esc(PA.ctx.asset(path(k)))}" alt="${text(M[k].art)}" width="640" height="640" style="display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain">`;
  const shell = html => `<section class="isme"><div class="wrap">${html}</div></section>`;
  const atlasLink = () => `<a href="#/v/isme/atlas">${L('先逛逛八个流派 →', 'Explore the eight movements →')}</a>`;
  const source = () => `<p class="is-note">${L('题目、结果文案与配图来自 ISME（', 'Questions, results and artwork from ISME (')}<a href="https://isme-art-personality.netlify.app" target="_blank" rel="noopener noreferrer">isme-art-personality.netlify.app</a>${L('，小红书@戏姬しきコ）。', ', Xiaohongshu @戏姬しきコ).')}</p>`;
  const labels = () => [[L('秩序', 'Order'), L('直觉', 'Intuition')], [L('克制', 'Restraint'), L('强烈', 'Intensity')], [L('现实', 'Reality'), L('梦境', 'Dream')]];
  const pairs = Q.map(q => q.answers.map(a => a[1].map(k => keys.indexOf(k))));
  function validAnswers(s) { return typeof s === 'string' && s.length === 12 && /^[0-3]{12}$/.test(s); }
  function evaluate(answers) {
    const scores = [0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 12; i++) { const p = pairs[i][answers.charCodeAt(i) - 48]; scores[p[0]] += 2; scores[p[1]]++; }
    let id = 0;
    // 严格大于才替换，等价于原站稳定排序后取第一项。
    for (let i = 1; i < 8; i++) if (scores[i] > scores[id]) id = i;
    return { id, key: keys[id], scores };
  }
  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  }
  function pack(rec) { return [1, rec.answers, rec.date]; }
  function unpack(a) {
    if (!Array.isArray(a) || a.length !== 3 || a[0] !== 1 || !validAnswers(a[1]) || !validDate(a[2])) return null;
    return { answers: a[1], date: a[2] };
  }
  function newProgress(seed) { return { version: 1, seed, order: Q.map((_, i) => i), answers: Q.map(() => null), step: 0 }; }
  function validProgress(st) {
    return !!st && st.version === 1 && typeof st.seed === 'string' && st.seed.length > 0 && st.seed.length <= 200 &&
      Array.isArray(st.order) && st.order.length === 12 && Array.from(st.order).every((v, i) => v === i) &&
      Array.isArray(st.answers) && st.answers.length === 12 && Array.from(st.answers).every(a => a === null || (Number.isInteger(a) && a >= 0 && a <= 3)) &&
      Number.isInteger(st.step) && st.step >= 0 && st.step <= 12 && st.answers.slice(0, st.step).every(a => a !== null);
  }
  const encode = st => st.answers.map(a => a === null ? '-' : String(a)).join('');
  function record(st, date) { return unpack([1, encode(st), date]); }
  // 每个流派四种母题；笔序种子控制细节，重复出现时轮换母题。
  function mark(k, i, prefix, variant) {
    const rnd = PA.ctx.seeded('isme:mark:' + k + ':' + i), v = variant;
    const id = prefix + '-q' + i, n = i + Math.floor(rnd() * 3) / 4, ink = '#242b2a';
    const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
    const line = (d, color = ink, width = 1) => path(d, 'none', `stroke="${color}" stroke-width="${width}"`);
    const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
    const gradient = (a, b, radial = false) => `<defs><${radial ? 'radialGradient' : 'linearGradient'} id="${id}" ${radial ? 'cx="32%" cy="24%"' : 'x1="0" y1="0" x2="0.25" y2="1"'}><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></${radial ? 'radialGradient' : 'linearGradient'}></defs>`;
    switch (k) {
      case 'constructivism': {
        // 利西茨基的斜向力场、楔形与印刷字块。
        const forms = [
          circle(12, 0, 37, '#ece7d9') + path('M-65-36L49 7L-46 28Z', '#b63e2f') + line('M-56 39L52-37', ink, 10),
          path('M-60-30H46V30H-60Z', '#ded8c7') + line('M-43 34L22-34M-13 34L52-34', ink, 12) + path('M-52-30H-16V-8H-52Z', '#b63e2f'),
          circle(-12, 0, 34, ink) + path('M-58 28L57-28L40 31Z', '#b63e2f') + line('M-65-35H52', ink, 2),
          path('M-58-32H12V31H-58Z', ink) + path('M-32-37L62 21L-9 10Z', '#b63e2f') + line('M18 30L58-33', '#b63e2f', 5)
        ];
        return forms[v] + line(`M-68 ${43 + n}L64 ${-39 + n}`, ink, .7) + `<text x="${28 + n}" y="-17" fill="${ink}" font-family="sans-serif" font-size="17" font-weight="700">${v % 2 ? 'Я' : '→'}</text>`;
      }
      case 'bauhaus': {
        // 原色与几何形在共同基线上相接，黑色分隔线保持网格秩序。
        const forms = [
          circle(-28, 0, 30, '#c7a132') + path('M2-30H57V30H2Z', '#315c85') + path('M2-30L57 30H2Z', '#b74332'),
          path('M-58 30L-25-30L8 30Z', '#c7a132') + circle(28, 0, 29, '#b74332') + path('M-58-30H-37V30H-58Z', '#315c85'),
          path('M-58-30H2V30H-58Z', '#b74332') + circle(2, 0, 30, '#c7a132') + path('M2-30A30 30 0 0 1 2 30Z', '#315c85'),
          path('M-58-30H0V30H-58Z', '#315c85') + path('M4 30L31-30L58 30Z', '#b74332') + circle(-29, 0, 18, '#c7a132')
        ];
        return forms[v] + line('M-65 33H65M-62-36V36', ink, 3) + line(`M${64 + n}-30V30M-58-36H58`, ink, .7);
      }
      case 'surrealism': {
        // 低地平线和长投影连接悬浮物、软钟与眼睛。
        const forms = [
          path('M-8 17L66 34L26 35Z', '#494c50') + circle(-8, -9, 25, `url(#${id})`) + line('M-8 19V26', '#74654e', .7),
          path('M-33 10L63 35H13Z', '#494c50') + path('M-35-29C-5-40 31-23 23-5S34 29 15 34S4 4-13 8S-46-10-35-29Z', `url(#${id})`) + line('M-23-15L7-12L0 2M-26-22L-29-17M12-20L15-16', '#67553f', 2),
          path('M-52 2Q0-45 52 2Q0 37-52 2Z', '#eee2c9') + circle(0, 0, 19, `url(#${id})`) + circle(0, 0, 8, ink) + circle(-5, -6, 3, '#fff3d4') + line('M-52 2Q0-45 52 2', ink, 2),
          path('M-24-32H15V19H-24Z', '#a88e6a') + path('M-18-25H9V19H-18Z', ink) + path('M-24 19H15L65 36H12Z', '#494c50') + circle(35, -20, 13, `url(#${id})`)
        ];
        return gradient('#f5e6bf', '#547779', true) + line(`M-72 ${28 + n}H72`, '#a28f71', .8) + forms[v];
      }
      case 'expressionism': {
        // 表现主义：几道粗重的弧形笔触互相压盖（基希纳、马尔克式的互补色冲突），
        // 用虚线描边模拟干刷露底，末端圆头像蘸满颜料的刷尖。
        const pal = [['#a83f35', '#2f6f6b', '#e0b04a'], ['#2f4a86', '#d0873a', '#8e2f4f'], ['#7d3360', '#8fa548', '#e2c15a'], ['#2e6159', '#c9573a', '#33406f']][v];
        // 平头实色笔触、以直扫为主；每笔内部叠几道纸色细线当作刷毛露底，而不是虚线。
        const brush = (d, c, w, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt" opacity="${op}"/>`;
        const bristle = (d, w) => [-.3, .05, .32].map(o => `<path d="${d}" fill="none" stroke="#efe4cc" stroke-width="${(w * .07).toFixed(1)}" opacity=".45" transform="translate(0 ${(o * w).toFixed(1)})"/>`).join('');
        const lift = (rnd() - .5) * 12;
        const a = `M-60 ${22 + lift}Q-10 ${-6 + lift} 58 -26`, b = `M-52 -24Q0 -4 54 ${20 - lift}`;
        return brush(a, pal[0], 26, .92) + bristle(a, 26)
          + brush(b, pal[1], 14, .9) + bristle(b, 14)
          + brush('M-40 30L36 12', pal[2], 7, .95)
          + brush('M-26 28L-12 2M-2 30L10 6', ink, 2.6, .75);
      }
      case 'romanticism': {
        // 弗里德里希式远山与透纳式大气色域，不使用硬边图标。
        const palettes = [['#7c9199', '#e9c6a0'], ['#b68877', '#e8d7b4'], ['#687d8c', '#d2d3bb'], ['#939e9b', '#ead8b9']][v];
        const mountains = ['M-75 21L-47-4L-23 10L6-18L42 15L75 5V43H-75Z', 'M-75 14Q-39-13-7 12T75 8V43H-75Z', 'M-75 22L-30 3L-9-19L22 15L49-4L75 20V43H-75Z', 'M-75 21Q-13 35 17 10T75 19V43H-75Z'];
        return gradient(...palettes) + path('M-75-43H75V43H-75Z', `url(#${id})`) + circle(28 - n * 4, -19, 10 + v, '#f4e3bc', 'opacity=".65"') + path(mountains[v], '#596d73', 'opacity=".63"') + path('M-75 30Q-20 18 17 29T75 26V43H-75Z', '#3e5960', 'opacity=".55"') + line('M-68 33H-19M8 36H55M-29 39H16', '#e8d9b8', .6);
      }
      case 'dada': {
        // 撕边纸、铅字栏与套印不准的圆章。
        const paper = ['#d4c7a9', '#e8deca', '#c4bca7', '#dfcfad'][v];
        return path(`M-61-32L-39-36L-23-32L2-37L23-33L58-35L55-12L61 4L55 18L58 34L32 31L9 37L-14 32L-41 36L-59 30L-55 8Z`, paper) + line('M-49-24H-3M-49-19H-7M-49-14H-3M9 15H46M9 20H49M9 25H40M-47 27H-9', '#746e60', 1.4) + `<text x="-38" y="22" transform="rotate(${v * 8 - 13})" fill="${ink}" font-family="serif" font-weight="900" font-size="43">${['A?', 'R7', 'NO', 'Da'][v]}</text>` + circle(32, -12, 19, 'none', 'stroke="#a24f3b" stroke-width="2" opacity=".8"') + `<text x="18" y="-8" fill="#a24f3b" font-family="monospace" font-size="11">${1916 + i}</text>`;
      }
      case 'symbolism': {
        // 金箔渐变、藤蔓和羽眼形成象征主义的装饰性平面。
        const forms = [
          path('M0 33C-63 2-23-47 0-33C23-47 63 2 0 33Z', '#526b61') + path('M0 22C-32-1-21-26 0-22C21-26 32-1 0 22Z', `url(#${id})`) + circle(0, -4, 10, '#334c61') + circle(0, -4, 4, ink),
          path('M0 27C-43 20-40-10-13-9C-42-41-5-42 0-17C8-43 41-36 15-8C45-12 42 21 0 27Z', `url(#${id})`) + circle(0, 1, 9, '#79514c'),
          circle(0, -4, 29, 'none', `stroke="url(#${id})" stroke-width="7"`) + path('M0-32Q-30-4 0 24Q30-4 0-32Z', '#57685b') + circle(0, -4, 10, `url(#${id})`),
          path('M-27 28Q-54-13-24-33Q3-8-27 28M25 28Q-3-8 25-33Q55-13 25 28', '#546b65') + path('M-27 16Q-43-11-24-22Q-9-3-27 16M25 16Q9-3 25-22Q43-11 25 16', `url(#${id})`)
        ];
        return gradient('#e8d59b', '#9c763b') + line(`M-66 32C-60-36-23-24 0 36C26-23 60-36 66 32M-56 32Q0 ${50 + n} 56 32`, `url(#${id})`, 1.6) + forms[v];
      }
      default: {
        // 马丁的细线与贾德的重复色面，留白由纸本而非透明孔洞构成。
        const forms = [
          path('M-65-35H65V35H-65Z', '#d8d1bd') + line('M-51-21H51M-51-7H51M-51 7H51M-51 21H51', '#9a9687', .5),
          path('M-65-35H65V35H-65Z', '#e7e1d2') + path('M-44-22H-25V22H-44ZM-9-22H10V22H-9ZM26-22H45V22H26Z', '#8e9990'),
          path('M-65-35H65V35H-65Z', '#b2b7aa') + path('M-65 8H65V35H-65Z', '#d9d3c3') + line('M-52-23V24M-39-23V24M-26-23V24', '#e8e1d1', .6),
          path('M-65-35H65V35H-65Z', '#e2dac7') + path('M-19-24H19V24H-19Z', '#838c88') + line('M-52 29H52', '#7c8279', .6)
        ];
        return forms[v] + line(`M-57 ${-29 + n / 4}H57`, '#777e74', .4);
      }
    }
  }
  function collage(answers, active = -1) {
    const strokes = [...answers].map((a, i) => a === '-' ? null : Q[i].answers[Number(a)][1][0]);
    return canvas(strokes, active);
  }
  function canvas(strokes, active = -1) {
    // 内容命名空间隔离同页不同答卷；同内容的重复画幅引用完全相同的定义。
    const prefix = 'is-' + strokes.map(k => k ? keys.indexOf(k) : 'x').join('');
    // 横向不对称构图：三块底层、五处交叠、四笔收束，预留纸边与右侧呼吸空间。
    const layout = [[232, 114, 1.75, -5], [468, 122, 1.6, 3], [360, 124, 1.55, -12],
      [568, 111, 1.12, 5], [157, 145, .94, -9], [326, 90, 1.1, 8], [465, 153, .95, -6], [633, 139, .83, -8],
      [245, 163, .65, 12], [407, 69, .66, -4], [548, 174, .57, 7], [122, 84, .5, -12]];
    const counts = {}, offsets = {};
    const marks = strokes.map((k, i) => {
      if (!k) return '';
      const rnd = PA.ctx.seeded('isme:layout:' + i + ':' + k), [x, y, s, r] = layout[i];
      if (offsets[k] === undefined) offsets[k] = Math.floor(PA.ctx.seeded('isme:variant:' + k)() * 4);
      const variant = ((counts[k] || 0) + offsets[k]) % 4; counts[k] = (counts[k] || 0) + 1;
      // 几何流派保持轴向关系；其余只作微小倾斜，不再随机散放。
      const angle = k === 'bauhaus' || k === 'minimalism' ? 0 : r + (rnd() - .5) * 3;
      return `<g transform="translate(${x} ${y}) rotate(${angle.toFixed(2)}) scale(${s})"><g${active === i ? ' class="is-new-stroke"' : ''}>${mark(k, i, prefix, variant)}</g></g>`;
    }).join('');
    // 细密纸纤维在所有色层上轻压一次；无需滤镜，独立导出也保留材料感。
    return `<svg class="is-canvas" viewBox="0 0 800 240" role="img" aria-label="${esc(L('由选择组成的拼贴画', 'A collage of choices'))}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${prefix}-paper" x2="1" y2="1"><stop stop-color="#f1e9d8"/><stop offset=".55" stop-color="#e9dfca"/><stop offset="1" stop-color="#f3ecdc"/></linearGradient><pattern id="${prefix}-fiber" width="37" height="29" patternUnits="userSpaceOnUse"><path d="M2 5l7-1m12 13 9 1M9 25l4-2" stroke="#685940" stroke-width=".45" opacity=".16"/><path d="M4 12l13 1m11-9 5 1" stroke="#fff8e6" stroke-width=".7" opacity=".45"/></pattern></defs><path fill="url(#${prefix}-paper)" d="M0 0H800V240H0Z"/><path d="M19 18H781V222H19Z" fill="none" stroke="#a99b7f" stroke-width=".5" opacity=".3"/>${marks}<path fill="url(#${prefix}-fiber)" d="M0 0H800V240H0Z" pointer-events="none"/></svg>`;
  }
  D.engine = { evaluate, validAnswers, newProgress, validProgress, record, collage };
  // 分享图引文：从开头按句取，凑到 50 字左右为止（至少一句）
  function lead(body) { let out = ''; for (const t of body.split(/(?<=。)/)) { if (out && (out + t).length > 52) break; out += t; } return out; }
  function traits(k) { return `<div class="is-traits">${M[k].traits.map(t => `<span>${text(t)}</span>`).join('')}</div>`; }
  // 对照页无本册主题，光谱、图例、缩略图与分数条关键布局全部内联。
  function spectra(events, names) {
    const colors = events.length === 1 ? [M[events[0].key].color] : ['#397BA6', '#BE6940'];
    return `${names ? `<p style="display:flex;flex-wrap:wrap;gap:18px">${names.map((n, j) => `<span><i style="display:inline-block;width:10px;height:10px;background:${colors[j]};border-radius:${j ? '0' : '50%'}"></i> ${esc(n)}</span>`).join('')}</p>` : ''}${labels().map((l, i) => `<div style="display:grid;grid-template-columns:3.2em minmax(0,1fr) 3.2em;align-items:center;gap:10px;margin:14px 0;font-size:13px"><span>${l[0]}</span><div style="position:relative;height:${events.length > 1 ? 24 : 14}px;background:linear-gradient(var(--rule),var(--rule)) center/100% 1px no-repeat">${events.map((ev, j) => `<i title="${esc((names ? names[j] + ' · ' : '') + M[ev.key].axes[i])}" style="position:absolute;left:${M[ev.key].axes[i]}%;top:${events.length > 1 ? 1 + j * 12 : 2}px;transform:translateX(-50%);width:10px;height:10px;border-radius:${j ? '0' : '50%'};background:${colors[j]}"></i>`).join('')}</div><span style="text-align:right">${l[1]}</span></div>`).join('')}`;
  }
  function bars(events, names) {
    // 单人结果：流派名与分数同一行；条长以单个流派可能的最高分 20 为满
    if (events.length === 1) {
      const ev = events[0];
      return keys.map((k, i) => `<div style="padding:10px 0;border-bottom:1px solid var(--rule)"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:7px"><b>${title(k)}</b><span style="${ev.id === i ? 'font-weight:700' : 'color:var(--ink-2)'}">${ev.scores[i]}${ev.id === i ? ' · ' + L('命中流派', 'Your movement') : ''}</span></div><div style="height:8px;background:var(--rule-2)"><i style="display:block;height:100%;width:${ev.scores[i] / 20 * 100}%;background:${M[k].color};opacity:${ev.id === i ? 1 : .55}"></i></div></div>`).join('');
    }
    return keys.map((k, i) => `<div style="padding:12px 0;border-bottom:1px solid var(--rule)"><b>${title(k)}</b><div style="display:grid;grid-template-columns:repeat(${events.length},minmax(0,1fr));gap:16px">${events.map((ev, j) => `<div style="min-width:0;${ev.id === i ? 'font-weight:700;' : ''}"><p style="margin:6px 0;overflow-wrap:anywhere">${names ? esc(names[j]) + ' · ' : ''}${ev.scores[i]}${ev.id === i ? ' · ' + L('命中流派', 'Your movement') : ''}</p><div style="height:10px;background:var(--rule-2)"><i style="display:block;height:100%;width:${ev.scores[i] / 20 * 100}%;background:${M[k].color};opacity:${ev.id === i ? 1 : .55}"></i></div></div>`).join('')}</div></div>`).join('');
  }
  // 所有作品共用画框生成器，框型只由流派决定。
  function frame(k, caption = true) {
    return `<figure class="is-frame is-frame-${k}"><div class="is-mat">${image(k)}</div>${caption ? `<figcaption>${text(M[k].art)}</figcaption>` : ''}</figure>`;
  }
  function portrait(k, heading = 'h2') {
    return `<div class="is-portrait" style="--movement:${M[k].color}">${frame(k)}<div><p class="is-index">${L('图版', 'PLATE')} ${String(keys.indexOf(k) + 1).padStart(2, '0')} / 08</p><${heading} tabindex="-1">${title(k)}</${heading}><p class="is-english">${text(M[k].en)}</p></div></div>`;
  }
  function salon(interactive = false) {
    return `<div class="is-salon ${interactive ? 'is-atlas' : ''}">${keys.map((k, i) => `<${interactive ? 'button' : 'a'} class="is-hanging" ${interactive ? `data-movement="${k}"` : 'href="#/v/isme/atlas"'} aria-label="${title(k)} · ${text(M[k].art)}">${frame(k, false)}<span class="is-wall-label"><span class="is-index">${String(i + 1).padStart(2, '0')}</span><strong>${title(k)}</strong><span>${text(M[k].art)}</span></span></${interactive ? 'button' : 'a'}>`).join('')}</div>`;
  }
  function intro(view, ctx) {
    const st = ctx.kv.get(KEY), me = ctx.db.me;
    // 首屏是一张字体海报加入场登记台；沙龙挂墙与参展名单在下方，向下滚动即「走进展厅」。
    view.innerHTML = shell(`<header class="is-intro"><p class="eyebrow">${L('人格档案馆 / 第十号特展', 'PERSONALITY ARCHIVE / EXHIBITION NO. 10')}</p><h1>${L('ISME', 'ISME')}</h1><h2>${L('你的艺术主义人格 · 一场关于你的特展', 'Your art movement personality · An exhibition of you')}</h2><p class="is-intro-meta">${L('十二个展厅 / 八种流派 / 一件属于你的作品', 'TWELVE ROOMS / EIGHT MOVEMENTS / ONE WORK OF YOUR OWN')}</p><div class="is-desk">${me.name ? '' : `<label class="is-registration" for="sname"><span>${L('参观者登记', 'VISITOR REGISTRATION')}</span><input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('参观者登记（写进档案卡）', 'Your name (for your file card)')}"></label>`}<div class="btn-row"><button class="btn" id="is-start">${L('入场', 'Enter exhibition')} <span aria-hidden="true">↗</span></button>${validProgress(st) ? `<a class="btn ghost" id="is-resume" href="#/v/isme/quiz">${L('继续上次进度', 'Resume your visit')}</a>` : ''}</div><p class="is-atlas-link">${atlasLink()}</p></div></header>${salon()}<section class="is-admission"><p class="eyebrow">${L('参展流派', 'FEATURING')}</p><p class="is-roster">${keys.map(title).join(' · ')}</p><p class="is-note">${L('这不是一场艺术史考试。凭直觉走过十二个展厅，让每次选择在画布上留下一笔。', 'No art history knowledge needed. Walk through twelve rooms; let each choice leave a mark.')}</p>${source()}</section>`);
    const takeName = () => { const n = view.querySelector('#sname'); if (n && n.value.trim()) { me.name = n.value.trim().slice(0, 24); ctx.save(); } };
    view.querySelector('#is-start').addEventListener('click', () => {
      takeName(); ctx.kv.set(KEY, newProgress(String(me.id) + ':' + Date.now() + ':' + Math.random().toString(36).slice(2)));
      fresh = false; location.hash = '#/v/isme/quiz';
    });
    const resume = view.querySelector('#is-resume'); if (resume) resume.addEventListener('click', takeName);
  }
  function quiz(view, ctx) {
    const st = ctx.kv.get(KEY);
    if (!validProgress(st)) { location.hash = '#/v/isme'; return; }
    let timer = null, wallTimer = null, stopped = false, moving = false, direction = 1;
    const cancel = () => { clearTimeout(timer); timer = null; };
    const persist = () => ctx.kv.set(KEY, st);
    const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onKey = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable || moving || stopped) return;
      if (/^[1-4]$/.test(e.key) && st.step < 12) { e.preventDefault(); view.querySelectorAll('[data-answer]')[Number(e.key) - 1].click(); }
      if (e.key === 'ArrowLeft' && st.step > 0) { e.preventDefault(); move(st.step - 1); }
      if (e.key === 'ArrowRight' && st.step < 12 && st.answers[st.step] !== null) { e.preventDefault(); move(st.step + 1); }
    };
    document.addEventListener('keydown', onKey);
    ctx.onLeave(() => { stopped = true; cancel(); clearTimeout(wallTimer); document.removeEventListener('keydown', onKey); view.innerHTML = ''; });
    function move(step) {
      cancel(); if (stopped || moving) return;
      direction = step < st.step ? -1 : 1;
      const arrive = () => { st.step = step; persist(); draw(); };
      if (ctx.fx === 'none' || reduced()) { arrive(); return; }
      moving = true;
      const wall = view.querySelector('.is-room'); wall.style.setProperty('--direction', direction); wall.classList.add('is-departing');
      wallTimer = setTimeout(() => { if (stopped) return; arrive(); view.querySelector('.is-room').classList.add('is-arriving'); wallTimer = setTimeout(() => { view.querySelector('.is-room').classList.remove('is-arriving'); moving = false; }, 300); }, 300);
    }
    function draw() {
      const done = st.step === 12, q = Q[st.step];
      view.innerHTML = shell(`<div class="is-room" style="--direction:${direction}"><aside class="is-work"><div class="is-work-frame" id="is-canvas-host">${collage(encode(st))}</div><p class="is-note" id="is-stroke-count" role="status">${L(`进行中的作品 · 已落笔 ${st.answers.filter(a => a !== null).length} / 12`, `Work in progress · ${st.answers.filter(a => a !== null).length} / 12 strokes`)}</p></aside><div class="is-label is-question">${done ? `<h1 tabindex="-1">${L('十二笔已落定', 'Twelve strokes complete')}</h1><p>${L('让这幅画走进你的展厅。', 'Bring your collage into the gallery.')}</p>` : `<p class="is-room-number">${L('展厅', 'ROOM')} ${String(st.step + 1).padStart(2, '0')} / 12 <span>· ${text(q.code)} · ${text(q.chapter)}</span></p><h1 tabindex="-1">${text(q.text)}</h1><div class="is-options">${q.answers.map((a, i) => `<button class="is-option ${st.answers[st.step] === i ? 'sel' : ''}" data-answer="${i}" aria-pressed="${st.answers[st.step] === i}"><span>${L('ABCD'[i], 'ABCD'[i])}</span><span>${text(a[0])}</span></button>`).join('')}</div>`}<div class="btn-row">${done ? `<button class="btn" id="is-submit">${L('布展', 'Open exhibition')}</button>` : ''}<button class="btn ghost" id="is-prev" ${st.step === 0 ? 'disabled' : ''}>${L('← 上一展厅', '← Previous room')}</button>${!done ? `<button class="btn ghost" id="is-next" ${st.answers[st.step] === null ? 'disabled' : ''}>${L('下一展厅 →', 'Next room →')}</button>` : ''}<a href="#/v/isme">${L('暂存离开', 'Save & leave')}</a></div></div><div class="is-guide" aria-label="${L('十二展厅导览图', 'Guide to twelve rooms')}">${Q.map((_, i) => `<span class="${st.answers[i] !== null ? 'done' : ''} ${st.step === i ? 'current' : ''}" ${st.step === i ? 'aria-current="step"' : ''} title="${L('展厅', 'Room')} ${i + 1}"><i></i><small>${String(i + 1).padStart(2, '0')}</small></span>`).join('')}</div><p class="is-key-hint">${L('按 1–4 选择展签 · ← → 沿墙参观', 'Press 1–4 to select · ← → to move between rooms')}</p></div>`);
      view.querySelector('#is-prev').addEventListener('click', () => { if (st.step > 0) move(st.step - 1); });
      if (done) view.querySelector('#is-submit').addEventListener('click', () => {
        cancel(); const rec = record(st, ctx.today()); if (stopped || !rec) return;
        ctx.saveResult('isme', rec); ctx.kv.del(KEY); fresh = true; stopped = true; location.hash = '#/v/isme/result';
      });
      else {
        view.querySelectorAll('[data-answer]').forEach(b => b.addEventListener('click', () => {
          if (stopped || moving) return;
          cancel(); st.answers[st.step] = Number(b.dataset.answer); persist();
          ctx.markPick(view, 'answer', v => Number(v) === st.answers[st.step]);
          view.querySelectorAll('[data-answer]').forEach(x => x.setAttribute('aria-pressed', String(Number(x.dataset.answer) === st.answers[st.step])));
          view.querySelector('#is-next').disabled = false;
          view.querySelector('#is-canvas-host').innerHTML = collage(encode(st), st.step);
          view.querySelector('#is-stroke-count').textContent = L(`进行中的作品 · 已落笔 ${st.answers.filter(a => a !== null).length} / 12`, `Work in progress · ${st.answers.filter(a => a !== null).length} / 12 strokes`);
          timer = setTimeout(() => move(st.step + 1), ctx.ADVANCE_MS);
        }));
        view.querySelector('#is-next').addEventListener('click', () => { if (st.answers[st.step] !== null) move(st.step + 1); });
      }
      view.querySelector('h1').focus({ preventScroll: true });
    }
    draw();
  }
  function atlas(view, ctx) {
    view.innerHTML = shell(`<header class="is-atlas-head"><p class="eyebrow">${L('永久馆藏 / 八种看世界的方式', 'THE COLLECTION / EIGHT WAYS OF SEEING')}</p><h1>${L('流派陈列室', 'The movement gallery')}</h1><p class="is-note">${L('走近一幅作品，展开它的完整词条。', 'Approach a work to open its complete catalogue entry.')}</p></header>${salon(true)}<div class="btn-row"><a class="btn" href="#/v/isme">${L('回到入口', 'Back to entrance')}</a></div>${source()}`);
    let close = null;
    view.querySelectorAll('[data-movement]').forEach(b => b.addEventListener('click', () => {
      if (close) close(); const k = b.dataset.movement;
      close = ctx.modal(`<div class="isme is-modal-entry">${portrait(k)}<p class="is-body">${text(M[k].body)}</p>${traits(k)}${spectra([{ key: k }])}<button class="btn" data-close>${L('合上展签', 'Close')}</button></div>`);
    }));
    ctx.onLeave(() => { if (close) close(); }); ctx.reveal(view);
  }
  function reveal(view, ctx, rec, ev) {
    const host = view.querySelector('#is-reveal'), report = view.querySelector('#is-report');
    const ranked = keys.map((k, i) => ({ k, i })).sort((a, b) => ev.scores[a.i] - ev.scores[b.i]);
    host.innerHTML = `<div class="is-ceremony ${ctx.fx}">${collage(rec.answers)}<div class="is-small-labels">${ranked.map(({ k, i }, n) => `<div class="is-small-label" style="--delay:${200 + n * 180}ms;--movement:${M[k].color};--score:${ev.scores[i] / 20 * 100}%"><small>${title(k)} · ${ev.scores[i]}</small><div><i></i></div></div>`).join('')}</div><div class="is-spot"><div class="is-reveal-frame">${frame(ev.key, false)}</div><p class="is-art" aria-live="off"></p><h2 class="is-reveal-name">${title(ev.key)}</h2></div><button class="btn ghost" id="is-skip-fx">${L('跳过动效，查看结果', 'Skip to result')}</button></div>`;
    report.hidden = true; window.scrollTo(0, 0);
    const timers = [], later = (ms, fn) => timers.push(setTimeout(fn, ms));
    let done = false;
    const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const changed = e => { if (e.matches) open(); };
    function clean() { timers.forEach(clearTimeout); if (reduce && reduce.removeEventListener) reduce.removeEventListener('change', changed); }
    function open() {
      if (done) return; done = true; clean(); host.innerHTML = ''; report.hidden = false;
      ctx.reveal(report); report.querySelector('h1').focus({ preventScroll: true });
    }
    later(1850, () => host.querySelector('.is-spot').classList.add('lit'));
    later(2050, () => host.querySelector('.is-reveal-frame').classList.add('hung'));
    const art = [...L(M[ev.key].art, M[ev.key].art)];
    art.forEach((_, i) => later(2900 + i * 1050 / art.length, () => { host.querySelector('.is-art').textContent = art.slice(0, i + 1).join(''); }));
    later(4100, () => host.querySelector('.is-reveal-name').classList.add('shown'));
    later(5400, open);
    view.querySelector('#is-skip-fx').addEventListener('click', open);
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', changed);
    ctx.onLeave(() => { done = true; clean(); host.innerHTML = ''; });
    if (reduce && reduce.matches) open();
  }
  function catalogueIndex(ev) {
    return `<div class="is-catalogue-index">${keys.map((k, i) => `<div class="${ev.id === i ? 'is-hit' : ''}"><span class="is-index">${String(i + 1).padStart(2, '0')}</span><span>${title(k)}</span><i></i><b>${ev.scores[i]}</b><span class="is-index-bar" style="--score:${ev.scores[i] / 20 * 100}%;--movement:${M[k].color}"></span></div>`).join('')}</div>`;
  }
  function result(view, ctx, fid) {
    const friend = fid ? ctx.friend(fid) : null;
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const owner = friend || ctx.db.me, rec = owner.results.isme;
    if (!rec) { location.hash = '#/v/isme'; return; }
    const ev = evaluate(rec.answers), m = M[ev.key], animate = fresh && !friend; fresh = false;
    const tied = keys.filter((k, i) => i !== ev.id && ev.scores[i] === ev.scores[ev.id]);
    view.innerHTML = shell(`<div id="is-reveal"></div><div id="is-report"><header class="is-catalogue-head"><p class="eyebrow">${L('特展图录 / 私人藏本', 'EXHIBITION CATALOGUE / PERSONAL EDITION')}</p><p>${esc(owner.name || L('无名氏', 'Anonymous'))} · ${esc(rec.date)}</p></header><div class="is-spread"><section class="is-page is-plate"><p class="is-index">${L('图版', 'Pl.')} ${String(ev.id + 1).padStart(2, '0')}</p>${frame(ev.key)}<p class="is-note">${L('一件作品，一种看世界的方式。', 'One work. One way of seeing.')}</p></section><section class="is-page is-entry"><p class="eyebrow">${L('你的艺术主义人格', 'YOUR ART MOVEMENT')}</p><h1 tabindex="-1">${title(ev.key)}</h1><p class="is-english">${text(m.en)}</p><p class="is-body">${text(m.body)}</p><p class="is-index">${L('关键词', 'KEYWORDS')}</p>${traits(ev.key)}<div class="is-spectra">${spectra([ev])}</div></section></div><div class="is-spread"><section class="is-page"><p class="is-index">${L('索引 / 01—08', 'INDEX / 01—08')}</p><h2>${L('八种倾向', 'Eight inclinations')}</h2><p class="is-note">${L('原站不显示，按原站计分算出', 'Not shown on the original site; calculated with its scoring rules')}</p>${catalogueIndex(ev)}${tied.length ? `<p class="is-note">${esc(L(`与 ${tied.map(k => M[k].name).join('、')} 同分，按原站规则取 ${m.name}`, `Tied with ${tied.map(k => M[k].en).join(', ')}; original rules select ${m.en}`))}</p>` : ''}</section><section class="is-page is-personal"><p class="is-index">${L('特别收录 / 你的作品', 'SPECIAL PLATE / YOUR WORK')}</p><h2>${L('你的十二笔', 'Your twelve strokes')}</h2><div class="is-work-frame">${collage(rec.answers)}</div><p class="is-art-label">${L('《十二笔》', 'Twelve strokes')}<br>${esc(owner.name || L('无名氏', 'Anonymous'))} · ${esc(rec.date.slice(0, 4))} · ${L('综合材料 · 由 12 次选择构成', 'Mixed media · Composed of 12 choices')}</p><p class="is-note">${L('每一笔对应你所选答案的第一个流派。', 'Each stroke represents the first movement of your selected answer.')}</p></section></div><footer class="is-colophon"><p>${L('这是一份偏好型趣味测试，不代表专业心理评估。结果更像一面镜子，而不是一只标签盒。', 'This preference quiz is for fun, not a professional psychological assessment. A mirror, not a box of labels.')}</p><div class="btn-row">${friend ? `<a class="btn" href="#/friend/${encodeURIComponent(friend.id)}">${L('与我对照', 'Compare with me')}</a>` : `<button class="btn" id="is-share">${L('分享结果图', 'Share image')}</button><a class="btn ghost" href="#/me">${L('我的档案', 'My archive')}</a><a class="btn ghost" href="#/v/isme">${L('重新布展', 'Start again')}</a>`}${atlasLink()}</div>${source()}</footer></div>`);
    const share = view.querySelector('#is-share'); if (share) share.addEventListener('click', ctx.openShare);
    if (animate && ctx.fx !== 'none') reveal(view, ctx, rec, ev); else ctx.reveal(view);
  }
  PA.register({
    id: 'isme', no: '10', title: 'ISME', sub: L('艺术主义人格', 'Art Movement Personality'), color: '#2E2C29',
    desc: L('落下十二笔，在展厅遇见你的艺术倾向。', 'Twelve strokes reveal your art movement.'), meta: L('12 题 · 8 流派', '12 questions · 8 movements'), ready: true,
    route(view, parts, ctx) {
      if (parts[0] === 'quiz') return quiz(view, ctx);
      if (parts[0] === 'result') return result(view, ctx, parts[1]);
      if (parts[0] === 'atlas') return atlas(view, ctx);
      return intro(view, ctx);
    },
    stamp(rec) { const m = M[evaluate(rec.answers).key]; return { name: L(m.name, m.name), code: L(m.en, m.en) }; },
    share(rec) { const k = evaluate(rec.answers).key, m = M[k]; return { name: L(m.name, m.name), code: L(m.en, m.en), tag: L(m.traits.join(' · '), m.traits.join(' · ')), line: lead(m.body), img: path(k) }; },
    pack, unpack,
    compare(a, b, names) {
      const events = [evaluate(a.answers), evaluate(b.answers)], ns = [names.me, names.them];
      const gaps = labels().map((l, i) => ({ label: l.join('—'), gap: Math.abs(M[events[0].key].axes[i] - M[events[1].key].axes[i]) }));
      const min = Math.min(...gaps.map(g => g.gap)), max = Math.max(...gaps.map(g => g.gap));
      return `<div>${events[0].key === events[1].key ? `<h3 style="text-align:center">${L('同一流派', 'Same movement')}</h3>` : ''}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;text-align:center">${events.map((ev, j) => `<div style="min-width:0;overflow-wrap:anywhere"><div style="max-width:160px;margin:auto;padding:8px;border:1px solid var(--rule)">${image(ev.key)}</div><p>${esc(ns[j])}</p><b>${title(ev.key)}</b><p>${text(M[ev.key].en)}</p></div>`).join('')}</div>${spectra(events, ns)}<p>${esc(L(`三条光谱里你们最接近的是${gaps.filter(g => g.gap === min).map(g => g.label).join('、')}（相差 ${min}），相差最远的是${gaps.filter(g => g.gap === max).map(g => g.label).join('、')}（相差 ${max}）。`, `Closest: ${gaps.filter(g => g.gap === min).map(g => g.label).join(', ')} (${min}); furthest: ${gaps.filter(g => g.gap === max).map(g => g.label).join(', ')} (${max}).`))}</p><h3>${L('八种倾向的得分', 'Scores of eight movements')}</h3><p>${L('原站不显示，按原站计分算出', 'Calculated with original scoring rules; not shown on the original site')}</p>${bars(events, ns)}</div>`;
    }
  });
})();
