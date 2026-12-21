/* 第十八册 · 干支 */
(function () {
  'use strict';
  const D = window.GANZHI_DATA, S = window.GanzhiScore;
  const { L, ctx:{esc} } = PA;
  const home = '#/v/ganzhi', key = 'pa.ganzhi.progress';
  const title = L('干支','Ganzhi'), area = L('天干区','Heavenly Stems');
  const zKey='pa.ganzhi.zhi.progress', zArea=L('日支区','Day Branch');
  const lKey='pa.ganzhi.ling.progress', lArea=L('月令区','Month Order');
  const hKey='pa.ganzhi.shi.progress', hArea=L('时辰区','Hour');
  const nKey='pa.ganzhi.nian.progress', gKey='pa.ganzhi.gan3.progress';
  const sections=['zhi','ling','shi','nian','gan3'];
  const meta = L('天干 18～19 题＋日支 10～14 题＋月令 12～15 题＋时辰 12～14 题＋生肖 11～13 题＋三干 15～18 题','Stems 18–19 + Branches 10–14 + Month Order 12–15 + Hour 12–14 + Zodiac 11–13 + Three Stems 15–18 questions');
  const perspective = ideal => ideal ? L('理想的我','Ideal self') : L('真实的我','Real self');
  const runner = L('次像','Second match');
  let landing=null;
  const palette = ['#3E7A55','#A6352D','#7A6A55','#8F6A1C','#3F63B8'];
  const color = i => `var(--gz-${i},${palette[i]})`;
  const elements = ['甲乙寅卯','丙丁巳午','戊己辰戌丑未','庚辛申酉','壬癸亥子'];
  // HTML/SVG 由 CSS 跟随主题。canvas 绘制时传入根元素的计算样式。
  function charColor(ch, styles) {
    const i=elements.findIndex(group=>ch?.length===1 && group.includes(ch));
    if (i<0) return null;
    return styles ? styles.getPropertyValue(`--gz-${i}`).trim() || palette[i] : color(i);
  }
  function colored(text) {
    return [...text].map(ch=>{
      const tint=charColor(ch);
      return tint ? `<span class="gz-char" style="color:${tint}">${ch}</span>` : esc(ch);
    }).join('');
  }
  function subheading(text) {
    return `<h2 class="gz-sub" aria-label="${esc(text)}">${colored(text)}</h2>`;
  }
  const page = (body,heading=area) => `<div class="wrap gz"><article class="gz-paper">
    <header class="gz-folio"><span>№ 18　${title}</span><span>${heading}</span></header>${body}</article></div>`;

  // 子置于十二点，顺时针读支序，六对恰好隔盘相望。连线沿两圈之间的留白走短弧。
  function dial(r) {
    const z=r?.zhi, ink='var(--ink,#1F1D1A)', accent='var(--vol,#866A33)';
    const branches=[...'子丑寅卯辰巳午未申酉戌亥'];
    const point=(angle,radius)=>[Math.sin(angle*Math.PI/180)*radius,-Math.cos(angle*Math.PI/180)*radius]
      .map(x=>x.toFixed(2)).join(' ');
    function link() {
      if (!z) return '';
      const a=S.stems.indexOf(r.day)*36+18, b=branches.indexOf(z.branch)*30;
      const sweep=(b-a+360)%360<=180?1:0;
      const pattern={'比劫':'none','印':'9 6','食伤':'1 6','财':'12 5 2 5','官杀':'none'}[z.family];
      const radii=z.family==='官杀'?[151,157]:[154];
      return radii.map(d=>`<path d="M${point(a,143)} L${point(a,d)} A${d} ${d} 0 0 ${sweep} ${point(b,d)} L${point(b,165)}"
        fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${pattern}"/>`).join('');
    }
    function ring(keys,step,radius,size) {
      const branch=step===30, element=step===72;
      return keys.map((k,i)=>{
        const angle=i*step+(branch?0:step/2);
        const tint=element?color(i):charColor(k);
        const onTint='var(--gz-on,#FFFFFF)';
        const main=k===(branch?z?.branch:r?.day), second=k===(branch?z?.second:r?.second);
        const [inner,outer]=branch?[164,208]:element?[46,96]:[100,144];
        const arc=d=>`${point(-step/2,d)} A${d} ${d} 0 0 1 ${point(step/2,d)}`;
        return `<g transform="rotate(${angle})">
          ${main || second ? `<path d="M${arc(main?radius:outer-2)}" stroke="${tint}" stroke-width="${main?outer-inner:3}" fill="none"/>` : ''}
          <path transform="rotate(${-step/2})" d="M0 -${outer}V-${inner}" stroke="${ink}" opacity=".36"/>
          ${element ? `<path d="M-24 -89Q0 -95 24 -89" stroke="${tint}" stroke-width="4" fill="none"/>` : ''}
          <text transform="translate(0 -${radius}) rotate(${-angle})" y=".34em" font-size="${size}"
            fill="${main ? onTint : tint}">${k}</text>
        </g>`;
      }).join('');
    }
    return `<svg class="gz-dial" xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="-224 -224 448 448"
      text-anchor="middle" font-family="var(--serif,serif)" aria-hidden="true">
      ${ring(branches,30,186,26)}${ring(S.stems,36,122,26)}${ring(S.elements,72,69,21)}
      <g fill="none" stroke="${ink}">
        ${[218,208,164,144,100,96,46,41].map(n=>`<circle r="${n}" opacity="${n===218 ? .85 : .45}"/>`).join('')}
        ${Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6})" d="M0 -217v${i%5?3:8}" opacity=".5"/>`).join('')}
        <rect x="-25" y="-25" width="50" height="50" opacity=".55"/>
      </g>${link()}
      <text fill="${charColor(r?.day)||ink}" font-size="${r?32:19}" y=".34em">${r?.day || '干支'}</text></svg>`;
  }

  function progress(s) {
    return s?.version===1 && typeof s.ideal==='boolean' && typeof s.seed==='string' && s.seed &&
      S.valid(s.answers) && Number.isInteger(s.step) && s.step>=0 && s.step<=s.answers.length;
  }
  const books=[
    ['gan',L('日干','Day Stem'),L('外面的你','Your outward self'),[],[2],L('从十天干里找到最像你的那一个。','Find your match among the ten stems.')],
    ['zhi',L('日支','Day Branch'),L('关起门以后的你','Behind closed doors'),['gan'],[6],L('看看你在熟悉的人面前如何相处。','Explore how you relate to those closest to you.')],
    ['ling',L('月令','Month Order'),L('外面的舞台','Your stage'),['gan'],[5],L('找到让你舒展的季节和位置。','Discover where and when you thrive.')],
    ['shi',L('时辰','Hour'),L('归宿','Where you settle'),[],[7],L('一天十二个时辰，你想在哪一刻停下？','Which of the twelve hours feels like home?')],
    ['nian',L('生肖','Zodiac'),L('来处','Your roots'),[],[4],L('从生肖看你身上改不掉的习惯。','Trace lasting habits through the zodiac.')],
    ['gan3',L('三干','Three Stems'),L('外面看得见的你','How others see you'),['gan','zhi','ling','shi','nian'],[0,1,3],L('从年、月、时三个角度看别人眼中的你。','See yourself through three different lenses.')],
    ['geju',L('格局','Pattern'),L('合起来的你','The whole picture'),['gan',...sections],[],L('前六册答完后，四柱自动合成你的格局。','Complete six books to reveal your pattern automatically.')]
  ].map(([zone,title,sub,needs,cells,desc],i)=>({
    id:'ganzhi-'+zone,no:'18-'+(i+1),dataId:'ganzhi',zone,title,sub,needs,cells,desc,ready:true,
    color:['#1C1B19','#201F1C','#191816','#1E1D1B','#1A1917','#1F1E1C','#161616'][i],
    meta:['18–19','10–14','12–15','12–14','11–13','15–18',L('自动推算','Auto')][i]+(i===6?'':L(' 题',' Q')),
    done:rec=>!!summary(rec)?.names[zone],
    missing:rec=>needs.map(book).find(b=>!b.done(rec)),
    stamp:rec=>({name:summary(rec)?.names[zone] || '—',code:perspective(rec?.ideal)}),
    route(view,parts,ctx) {
      if (parts[0]==='result') return result(view,ctx,parts[1],zone);
      intro(view,ctx,this);
    }
  }));
  function book(zone) { return books.find(b=>b.zone===zone); }
  function takeLabel(b,rec) {
    const need=b.missing(rec);
    return need?L('先做'+need.title,'First take '+need.title):L('去做','Take test');
  }
  function status(b,rec) {
    return b.done(rec)?L('已盖章','Stamped')+' · '+colored(b.stamp(rec).name):takeLabel(b,rec);
  }
  function start(ctx,id,ideal) {
    const rec=ctx.db.me.results.ganzhi, {store,score}=sectionInfo(id);
    const state={version:score?.currentVersion??1,ideal,seed:Math.random().toString(36),answers:'',step:0};
    if (id!=='gan') {
      state.base=rec?.answers;
      state.date=rec?.date;
      for (const k of sections.slice(0,sections.indexOf(id))) state[k]=rec?.[k];
      if (state.shi) state.shiVersion=rec.shiVersion??1;
    }
    ctx.kv.set(store,state);
    location.hash=home+'/'+(id==='gan'?'quiz':id);
  }
  function intro(view,ctx,b) {
    const rec=ctx.db.me.results.ganzhi, id=b?.zone || 'gan', need=b?.missing(rec);
    const auto=id==='geju', done=b?.done(rec), started=!b && books[0].done(rec), choose=!need && (!rec || id==='gan');
    const s=id==='gan'?ctx.kv.get(key):!auto && sectionProgress(ctx,rec,id);
    const resume=id==='gan'?progress(s):!!s;
    const list=books.map(x=>`<a class="gz-book${x.missing(rec)?' locked':''}" href="#/v/${x.id}"><b>${x.no}　${x.title}</b><span>${x.sub}</span><small>${status(x,rec)} →</small></a>`).join('');
    view.innerHTML=page(`<div class="gz-front">${dial()}
      <div><h1>${b?.title || title}</h1><h2>${b?.sub || L('干支 · 八字','Stems & Branches')}</h2>
      <p>${b?.desc || L('从外面的你到关起门以后的你，七册合在一起，读懂你的四柱。','Explore seven aspects of yourself through the Four Pillars.')}</p>
      ${b?`<small>${b.meta} · ${status(b,rec)}</small>`:''}${L('','<p>Questions and results are in Chinese.</p>')}</div></div>
      ${b?'':list+(rec?`<a class="btn" href="${home}/result">${L('看完整结果','Full results')}</a>`:'')}
      ${choose?`<fieldset><legend>${b?'':L('日干 · ','Day Stem · ')}${L('视角','Perspective')}</legend>
        ${[false,true].map(ideal=>`<label><input type="radio" name="gz-mode" value="${+ideal}" ${ideal===(resume?s.ideal:rec?.ideal??false)?'checked':''}><span>${perspective(ideal)}</span></label>`).join('')}
      </fieldset>`:''}
      <div class="btn-row">
        ${done?`<a class="btn" href="#/v/${b.id}/result">${L('看结果','View result')}</a>`:''}
        ${need?`<a class="btn" href="#/v/${need.id}">${status(b,rec)} →</a>`:auto?
          `<a class="btn ghost" href="${home}-gan3">${L('重做三干','Retake Three Stems')}</a>`:`
          ${resume?`<a class="btn" href="${home}/${id==='gan'?'quiz':id}">${L('继续','Resume')} · ${s.answers.length}</a>`:''}
          <button class="btn${resume||done||started?' ghost':''}" id="gz-start">${started?L('重做日干','Retake Day Stem'):!b?L('从日干开始','Start with Day Stem'):done?L('重做','Retake'):resume?L('重新开始','Restart'):L('开始','Start')}</button>`}
        ${b?`<a href="${home}">${L('干支七册','All seven books')}</a>`:''}</div>`,b?b.no:title);
    if (!need && !auto) view.querySelector('#gz-start').onclick=()=>start(ctx,id,choose?view.querySelector('input:checked').value==='1':rec.ideal);
  }

  function sectionInfo(section) {
    if (section==='gan3') return {store:gKey,score:window.Gan3Score,data:window.GANZHI_GAN3_DATA,heading:L('三干区','Three Stems')};
    if (section==='nian') return {store:nKey,score:window.NianScore,data:window.GANZHI_NIAN_DATA,heading:L('生肖区','Zodiac')};
    if (section==='shi') return {store:hKey,score:window.ShiScore,data:window.GANZHI_SHI_DATA,heading:hArea};
    if (section==='ling') return {store:lKey,score:window.LingScore,data:window.GANZHI_LING_DATA,heading:lArea};
    if (section==='zhi') return {store:zKey,score:window.ZhiScore,data:window.GANZHI_ZHI_DATA,heading:zArea};
    return {store:key,heading:area};
  }
  function sectionProgress(ctx,rec,section='zhi') {
    const {store,score}=sectionInfo(section), s=ctx.kv.get(store);
    if (!s || book(section).missing(rec) || (rec && !read(rec))) return null;
    const day=S.evaluate(rec?.answers)?.day ?? null;
    const previous=sections.slice(0,sections.indexOf(section));
    if (previous.some(k=>s[k]!==rec?.[k])) return null;
    if (s.shi && s.shiVersion!==(rec.shiVersion??1)) return null;
    return s.version===(score.currentVersion??1) && s.base===rec?.answers && s.date===rec?.date &&
      typeof s.ideal==='boolean' && (!rec || s.ideal===rec.ideal) &&
      typeof s.seed==='string' && s.seed && score.valid(day,s.answers,false,s.version) &&
      Number.isInteger(s.step) && s.step>=0 && s.step<=s.answers.length ? s : null;
  }

  function quiz(view,ctx,section) {
    const rec=ctx.db.me.results.ganzhi, ling=section==='ling', shi=section==='shi';
    const staged=shi || section==='nian' || section==='gan3';
    const {store,score,data,heading}=sectionInfo(section);
    const s=section?sectionProgress(ctx,rec,section):ctx.kv.get(key);
    if (section ? !s : !progress(s)) { location.hash=home; return; }
    const day=section?S.evaluate(rec?.answers)?.day??null:null;
    let timer;
    ctx.onLeave(()=>clearTimeout(timer));
    function move(step) {
      clearTimeout(timer);
      timer = null;
      s.step = step;
      ctx.kv.set(store,s);
      draw();
      window.scrollTo(0,0);
    }
    function choose(k) {
      if (timer) return;
      const i = s.step;
      if (section) s.answers=score.choose(day,s.answers,i,k,s.version);
      else {
        // 改答只保留仍适用于新题序的答案。换行或改为 5+1 时重答阴阳段。
        const before = S.plan(s.answers);
        s.answers = s.answers.slice(0,i)+k+s.answers.slice(i+1);
        const after = S.plan(s.answers);
        if (before.slice(0,6).join('')!==after.slice(0,6).join('')) s.answers=s.answers.slice(0,12);
        if (after.length===6) s.answers=s.answers.slice(0,18);
      }
      ctx.kv.set(store,s);
      ctx.markPick(view,'choice',x=>x===k);
      view.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===k)));
      timer = setTimeout(()=>move(i+1),ctx.ADVANCE_MS);
    }
    function submit() {
      if (section) {
        if (!score.valid(day,s.answers,true,s.version) || ctx.db.me.results.ganzhi!==rec) return;
        const next={...(rec || {ideal:s.ideal,answers:null,date:ctx.today()}),[section]:s.answers};
        if (shi && s.version===2) next.shiVersion=s.version;
        saveSections(ctx,next);
      } else {
        if (!S.valid(s.answers,true)) return;
        const next={answers:s.answers,ideal:s.ideal,date:ctx.today()};
        // 换日干时日支的题池、月令的季节题可能不再适用。先保留独立答卷，补齐前区后恢复。
        if (rec && read(rec)) {
          const day=S.evaluate(s.answers).day;
          if (rec.zhi && rec.ideal===s.ideal && window.ZhiScore.valid(day,rec.zhi,true)) next.zhi=rec.zhi;
          if (rec.ling && rec.ideal===s.ideal && window.LingScore.valid(day,rec.ling,true)) next.ling=rec.ling;
          for (const k of ['shi','shiVersion','nian','gan3']) if (rec[k]!==undefined) next[k]=rec[k];
        }
        saveSections(ctx,next);
        ctx.kv.del(key);
      }
      for (const k of sections.slice(section?sections.indexOf(section):0)) ctx.kv.del(sectionInfo(k).store);
      landing=section || 'gan';
      location.hash=home+'-'+landing+'/result';
    }
    function draw() {
      const questions=section?score.questions(data,day,s.answers,s.seed,ctx.optOrder,s.version)
        :S.questions(D,s.answers,s.seed,ctx.optOrder);
      const split=ling?8:section==='zhi'?score.plan(day,s.answers).n:12;
      const i=s.step, q=questions[i], total=staged?questions.length:Math.max(split+(section?4:6),questions.length);
      const stage=ling || staged?(q || questions[i-1]).stage
        :section?(i<split?'三类':'对照'):(i<12?L('五行','Five Elements'):L('阴阳','Yin and Yang'));
      const reveal=section==='gan3'?L('查看三干','Reveal Three Stems'):section==='nian'?L('查看生肖','Reveal Zodiac'):shi?L('查看时辰','Reveal Hour'):
        ling?L('查看月令','Reveal Month Order'):section?L('查看日柱','Reveal Day Pillar'):L('查看日干','Reveal Day Stem');
      view.innerHTML = page(`<section class="gz-quiz">
        <div class="gz-count">${stage}　${Math.min(i+1,total)} / ${total}</div>
        <progress value="${i}" max="${total}" aria-label="${L('进度','Progress')}"></progress>
        ${q && s.ideal?`<small>${L('以你理想中的样子作答','Answer as your ideal self')}</small>`:''}
        <h1 tabindex="-1">${q ? q.text : L('作答完毕','All questions answered')}</h1>
        ${q?`<div data-answers class="gz-options ${!staged && i>=split?'gz-two':''}">
          ${q.options.map((o,j)=>`<button data-choice="${o.key}" class="${s.answers[i]===o.key?'sel':''}" aria-pressed="${s.answers[i]===o.key}"><span>${'ABCDE'[j]}</span>${o.text}</button>`).join('')}
        </div>`:`<button class="btn" id="gz-submit">${reveal}</button>`}
        <div class="btn-row"><button class="btn ghost" id="gz-prev" ${i?'':'disabled'}>${L('上一题','Previous')}</button>
        ${q?`<button class="btn ghost" id="gz-next" ${i<s.answers.length?'':'disabled'}>${L('下一题','Next')}</button>`:''}
        <a href="${section && rec?home+'/result':home+'-'+(section||'gan')}">${L('暂存离开','Save and leave')}</a></div></section>`,heading);
      view.querySelector('#gz-prev').onclick=()=>move(i-1);
      if (q) {
        view.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(b.dataset.choice));
        view.querySelector('#gz-next').onclick=()=>move(i+1);
      } else view.querySelector('#gz-submit').onclick=submit;
      view.querySelector('h1').focus({preventScroll:true});
    }
    draw();
  }

  // 非顺序作答时用 v6 原槽位的 null 表示缺项。能写成旧的连续答卷时仍按旧版打包。
  function saveSections(ctx,next) {
    if (!next.shi) delete next.shi;
    if (!next.nian) delete next.nian;
    if (!next.nian && ((next.shi && !(next.zhi && next.ling)) || (next.ling && !next.zhi))) next.nian=null;
    if (next.nian!==undefined && !next.shi) next.shi=null;
    ctx.saveResult('ganzhi',next);
  }
  function read(rec) {
    if (typeof rec?.ideal!=='boolean' || typeof rec.date!=='string' || !/^(?!0000)\d{4}-\d\d-\d\d$/.test(rec.date)) return null;
    const d = new Date(rec.date);
    if (!Number.isFinite(+d) || d.toISOString().slice(0,10)!==rec.date) return null;
    if (rec.shiVersion!==undefined && (!rec.shi || ![1,2].includes(rec.shiVersion))) return null;
    const r=rec.answers===null?{day:null}:S.evaluate(rec.answers);
    if (!r || (!r.day && (rec.zhi!=null || rec.ling!=null || (!rec.shi && !rec.nian)))) return null;
    if (rec.nian===undefined && ((rec.shi!==undefined && !rec.ling) || (rec.ling!==undefined && !rec.zhi))) return null;
    if (rec.nian===null && (!rec.ling && !rec.shi || rec.ling && rec.zhi)) return null;
    if (rec.nian!==undefined && rec.shi===undefined) return null;
    const zhi=rec.zhi==null ? undefined : window.ZhiScore.evaluate(window.GANZHI_ZHI_DATA,r.day,rec.zhi);
    const ling=rec.ling==null ? undefined : window.LingScore.evaluate(window.GANZHI_LING_DATA,r.day,rec.ling);
    const shi=rec.shi==null ? undefined : window.ShiScore.evaluate(window.GANZHI_SHI_DATA,r.day,rec.shi,rec.shiVersion??1);
    const nian=rec.nian==null ? undefined : window.NianScore.evaluate(window.GANZHI_NIAN_DATA,r.day,rec.nian);
    for (const [k,value] of Object.entries({zhi,ling,shi,nian})) if (rec[k]!=null && !value) return null;
    if (rec.gan3!==undefined && (!r.day || !nian || !shi || !window.Gan3Score.valid(r.day,rec.gan3,true))) return null;
    if (!rec.gan3 || !zhi || !ling) return {...r,zhi,ling,shi,nian};
    const gan3=window.Gan3Score.evaluate(window.GANZHI_GAN3_DATA,r.day,rec.gan3,[nian.branch,ling.month,shi.branch],ling.stem);
    const {stem,god,pillar}=gan3[2];
    return {...r,zhi,ling,nian,gan3,shi:{...shi,stem,god,name:pillar.name}};
  }
  function pack(rec) {
    if (!read(rec)) return null;
    const base=[rec.ideal,rec.answers,rec.date,rec.zhi??null];
    if (rec.nian!==undefined) return [6,...base,rec.ling??null,rec.shi,rec.shi?(rec.shiVersion??1):null,rec.nian,rec.gan3??null];
    if (rec.shiVersion===2) return [5,...base,rec.ling,rec.shi,rec.shiVersion];
    if (rec.shi!==undefined) return [4,...base,rec.ling,rec.shi];
    return rec.ling===undefined?[2,...base]:[3,...base,rec.ling];
  }
  function unpack(a) {
    if (!Array.isArray(a)) return null;
    const version=a[0];
    if (version===6) {
      if (a.length!==10 || (a[6]===null?a[7]!==null:![1,2].includes(a[7])) ||
          [2,4,5,6,8,9].some(i=>a[i]!==null && typeof a[i]!=='string')) return null;
      const rec={ideal:a[1],answers:a[2],date:a[3],shi:a[6],nian:a[8]};
      if (a[4]!==null) rec.zhi=a[4];
      if (a[5]!==null) rec.ling=a[5];
      if (a[7]===2) rec.shiVersion=2;
      if (a[9]!==null) rec.gan3=a[9];
      return read(rec) && rec;
    }
    if (![1,2,3,4,5].includes(version) || a.length!==version+3) return null;
    if (version>=2 && typeof a[4]!=='string' && !(version===2 && a[4]===null)) return null;
    if (version>=3 && typeof a[5]!=='string') return null;
    if (version>=4 && typeof a[6]!=='string') return null;
    if (version===5 && a[7]!==2) return null;
    const rec = {ideal:a[1],answers:a[2],date:a[3]};
    if (version>=2 && a[4]!==null) rec.zhi=a[4];
    if (version>=3) rec.ling=a[5];
    if (version>=4) rec.shi=a[6];
    if (version===5) rec.shiVersion=a[7];
    return read(rec) && rec;
  }
  function pattern(r) {
    const {gan3:g,ling:l,zhi:z,nian:n,shi:h}=r;
    return g && window.GejuScore.evaluate(window.GANZHI_GEJU_DATA,{
      d:r.day,gs:l.stem,ling:l.month,zhi:z.branch,nb:n.branch,sb:h.branch,
      ng:g[0].stem,yg:g[1].stem,sg:g[2].stem
    });
  }
  // 交卷、导入都替换整条记录，七册共享同一次推算。
  const summaries=new WeakMap();
  function summary(rec) {
    if (!rec) return;
    if (summaries.has(rec)) return summaries.get(rec);
    const r=read(rec);
    if (!r) return;
    const stems=r.gan3?.map(x=>x.stem) || [];
    const names={gan:D.cards[r.day]?.name,zhi:r.zhi?.branch,ling:r.ling?.name,
      shi:r.shi && r.shi.branch+'时',nian:r.nian?.animal,gan3:stems.join(' · '),geju:pattern(r)?.title};
    const value={names,cells:[stems[0],stems[1],r.day,stems[2],r.nian?.branch,r.ling?.month,r.zhi?.branch,r.shi?.branch]};
    summaries.set(rec,value);
    return value;
  }
  const suffix=r=>r.ling?' · '+r.ling.name+(r.shi?' · '+r.shi.name+'时':''):'';
  function stamp(rec) {
    const r=read(rec);
    if (r && !r.day) return {name:Object.values(summary(rec).names).filter(Boolean).join(' · '),code:perspective(rec.ideal)};
    return r ? {name:(r.zhi?.name || D.cards[r.day].name)+suffix(r),code:perspective(rec.ideal)} : {name:'—',code:''};
  }
  function share(rec) {
    const r=read(rec);
    if (!r?.day) return {...stamp(rec),tag:title,line:perspective(rec.ideal)};
    const c=D.cards[r.day];
    return {...stamp(rec),tag:(r.ling?suffix(r).slice(3)+' · ':'')+(r.zhi?r.zhi.nayin+' · '+r.zhi.relation.name+' · ':'')+c.image+' · '+runner+' '+D.cards[r.second].name,line:c.line,
      img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(dial(r))};
  }
  function bars(r) {
    return S.elements.map((e,i)=>`<div class="gz-bar"><span>${e}</span><div><i style="background:${color(i)};width:${100*r.votes[e]/12}%"></i></div>${r.votes[e]}/12</div>`).join('');
  }
  function compareName(r) {
    const text=r.zhi?r.zhi.name+' · '+r.zhi.nayin+suffix(r):D.cards[r.day].name;
    return `<strong aria-label="${esc(text)}">${colored(text)}</strong>`;
  }
  function compare(a,b,names) {
    const rows=[read(a),read(b)];
    if (!rows.every(Boolean)) return '';
    if (rows.some(r=>!r.day)) return books.map(x=>`<p>${x.title}　${colored(x.stamp(a).name)} / ${colored(x.stamp(b).name)}</p>`).join('');
    return `<div class="gz-compare">${rows.map((r,i)=>`<div><b>${esc(i?names.them:names.me)}</b>
      <div>${perspective((i?b:a).ideal)}</div>${dial(r)}
      ${compareName(r)}
      ${r.zhi?`<p>${r.zhi.relation.name}</p>`:''}<p>${runner} · ${colored(D.cards[r.second].name)}</p>${bars(r)}</div>`).join('')}</div>`;
  }
  function cover(z,compact=false) {
    const data=window.GANZHI_ZHI_DATA, caption=[z.name,z.nayin,z.image].join(' · ');
    return `<section class="gz-cover"><h2>合音</h2>
      <img loading="lazy" src="${PA.ctx.asset('assets/img/ganzhi/nayin/'+z.file+'.webp')}" width="640" height="640" alt="${caption}">
      <h2 class="gz-sub">${colored(z.name)} · ${z.nayin} · ${z.image}</h2>${compact?'':`<small>${data.caption}</small>`}
      <h2>为什么是它</h2><p>${data.why[z.nayin].text.replace(/（[^）]*）/g,'')}</p>
      ${compact?'':`<h2>这一柱的样子</h2><p>${z.line}</p>`}</section>`;
  }
  function calendar(stem,withNote=true) {
    const d=window.GANZHI_GAN3_DATA, c=d.calendar[stem];
    return `<h2>十月历里的你</h2><p><b>${colored(stem)}（${c.date}）</b>：${c.line}</p>${withNote?`<small>${d.calendarNote}</small>`:''}`;
  }
  function changes(branch) {
    const d=window.GANZHI_GAN3_DATA;
    return `<h2>阴阳消长</h2><p class="gz-ref">${d.changes[branch]}</p><small>${d.changeNote}</small>`;
  }
  function energy(votes,total,label=k=>k,note='') {
    return Object.entries(votes).map(([k,v],i)=>
      `<div class="gz-bar gz-hour-bar"><span>${label(k)}</span><div><i style="background:${color(i)};width:${100*v/total}%"></i></div>${v}/${total}</div>`).join('')+
      (note?`<p>${note}</p>`:'');
  }
  function yearCard(n,z,h,g,ideal) {
    const c=n.card, year=g?.[0].pillar;
    const sound=!year?'':year.name===z.name?'<p>你的年柱和日柱是同一柱：你出发时的样子，就是现在的你。</p>'
      :year.name===h.name?'<p>你的年柱和时柱是同一柱：从哪里出发，最后回到哪里。</p>':cover(year,true);
    return `<section><h2 class="gz-part">年支 · 来处</h2><small>${perspective(ideal)}</small>
      <h2 class="gz-verdict">${year?year.nayin+'命的':''}${n.animal}</h2>
      ${subheading('年支 · '+n.branch+'　'+n.group+'局 · '+c.position)}
      <p><b>出发点</b>　${c.start}</p><h2>身上改不掉的</h2>${c.traits.map(t=>`<p>${t}</p>`).join('')}
      <h2>同伴</h2><p>${window.GANZHI_NIAN_DATA.peers[n.group+'局']}</p>${changes(n.branch)}
      ${year?`${subheading('年柱 · '+year.name)}${sound}`:''}
      <p><b>${runner}</b>　${n.match}</p>
      <h2>三合能量</h2>${energy(n.four.votes,n.n,k=>k+'局',n.groupNote)}
      <h2>生肖能量</h2>${energy(n.three.votes,n.m,k=>k,n.animalNote)}
      <small>这是测出来的生肖，和你实际属什么无关。</small></section>`;
  }
  function threeCard(g,ideal) {
    const d=window.GANZHI_GAN3_DATA;
    return `<section><h2 class="gz-part">三干 · 外面看得见的你</h2><small>${perspective(ideal)}</small>
      <p>${d.intro}</p></section>${g.map((p,i)=>`<section>
      ${subheading('年月时'[i]+'干 · '+p.stem+'　'+p.god)}
      <p><b>${['你的底色','你怎么想问题','最后别人看到的你'][i]}</b>　${p.line}</p>
      ${calendar(p.stem,i===0)}
      <p><b>${p.root}</b>　${d.roots[p.root]}</p>
      ${p.through?'<p>格神透出：你擅长的，正是你脑子里先转的。</p>':''}
      <h2>五类能量</h2>${energy(p.votes,p.n,k=>p.labels[k],p.note)}</section>`).join('')}`;
  }
  function branchCard(z) {
    const c=z.card, data=window.GANZHI_ZHI_DATA;
    const bar=(label,value,total,tint,text)=>`<div class="gz-bar"><span>${label}</span>
      <div><i style="background:${tint};width:${100*value/total}%"></i></div>${text}</div>`;
    return `<section><h2 class="gz-part">日支 · 关起门以后的你</h2>
      <h2 class="gz-verdict">${colored(z.branch)} · ${c.image}</h2>
      <h2>三类能量</h2>
      ${window.ZhiScore.types.map((k,i)=>bar(k,z.votes[k],z.n,color(i),z.votes[k]+'/'+z.n)).join('')}
      <p><b>${runner}</b>　<span class="gz-ref">${z.match}</span></p>
      <h2>时令</h2><p>${c.season}</p><h2>状态／性情</h2><p>${c.state}</p>
      <h2>取象</h2><p>${c.symbol}</p><h2>私下的你</h2>
      ${c.traits.map(t=>`<p>${t}</p>`).join('')}
      <h2>同类对照</h2><p>${c.contrast}</p>${changes(z.branch)}</section>
      <details class="gz-hidden"><summary>拆开看</summary>
      ${z.layers.map(({stem,percent,text},i)=>bar('本中余'[i]+'气',percent,100,charColor(stem),percent+'%')+
        `<p><b>${colored(stem)} ${percent}%</b>${text}</p>`).join('')}
      <h2>心里藏着的十神</h2>
      ${z.layers.map(({god},i)=>`<p><b>${'主次微'[i]} · ${god}</b>　${data.gods[god][i]}</p>`).join('')}
      </details>
      <section><h2>自坐十神与内外关系</h2>
      <p><b>${z.god}</b>　${data.gods[z.god][0]}</p>
      <p><b>${z.relation.name}</b>${z.relation.line}</p></section>`;
  }

  function climateText(l,short=false) {
    return Object.entries(l.climate).slice(0,short?2:4)
      .map(([label,text])=>`<p><b>${label}</b>　${text}${label==='你需要的'?'可以来自身边，也可以是你自己的另一面。':''}</p>`).join('');
  }
  function monthCard(l) {
    const image=window.GANZHI_ZHI_DATA.cards[l.month].image;
    return `<section><h2 class="gz-part">月令 · 外面的舞台</h2>
      <h2 class="gz-verdict">${l.name}</h2>
      <p class="gz-lead gz-ref">你的月令是${l.month}，${image}。你是${l.name}：${l.card.一句话}</p>
      ${['你擅长的','适合的位置','容易卡住的','同类对照'].map(k=>`<h2>${k}</h2><p>${l.card[k]}</p>`).join('')}
      <p><b>${runner}</b>　${l.match}</p>
      <h2>五类能量</h2>
      ${window.LingScore.types.map((k,i)=>`<div class="gz-bar gz-family"><span>${k}</span>
        <div><i style="background:${color(i)};width:${100*l.votes[k]/8}%"></i></div>${l.votes[k]}/8</div>`).join('')}
      <h2>调候</h2>${climateText(l)}${l.note?`<p class="gz-ref">${l.note}</p>`:''}</section>`;
  }

  function hourCard(h,z,ideal,pillar,measured) {
    const data=window.GANZHI_SHI_DATA, c=h.card;
    const note=window.ShiScore.momentNote(h.three);
    const sound=h.name && h.name===z?.name?`<p>${data.same}</p>`
      :pillar?.nayin?cover(pillar,true):'';
    return `<section><h2 class="gz-part">时辰 · 归宿</h2><small>${perspective(ideal)}</small>
      <h2 class="gz-verdict">${h.title}</h2>${subheading(h.branch+' · '+c.name+'　'+c.time)}
      ${['景象','状态','你想抵达的'].map(k=>`<p><b>${k}</b>　${c[k]}</p>`).join('')}
      <h2>同刻对照</h2><p>${data.contrast[h.moment]}</p>
      ${changes(h.branch)}
      ${subheading('时柱 · '+(h.name || L('做完日干后显示','Complete Day Stem to reveal')))}${measured || !h.name?'':`<h2>最后别人看到的你</h2>
      <p><b>${h.god}</b>　${data.gods[h.god]}</p><small>${data.note}</small>`}
      ${sound}
      ${h.lu?`<h2>归禄</h2><p>${data.luNote}</p><p>${h.lu}</p>`:''}
      <p><b>${runner}</b>　<span class="gz-ref">${h.match}</span></p>
      <h2>四时能量</h2>${energy(h.four.votes,h.n)}
      <h2>三刻能量</h2>${energy(h.three.votes,h.m)}
      ${note?`<p>${note}</p>`:''}</section>`;
  }

  function gejuCard(j,r,ideal) {
    const data=window.GANZHI_GEJU_DATA;
    const labels=['年干','月干','时干','年支','月令','日支','时支'];
    const branches=[r.nian.branch,r.ling.month,r.zhi.branch,r.shi.branch];
    return `<section><h2 class="gz-part">格局 · 合起来的你</h2><small>${perspective(ideal)}</small>
      <h2 class="gz-verdict">${colored(j.title)}</h2>
      ${j.special?`<h2 class="gz-sub">${j.main}</h2>`:''}
      <p class="gz-lead">${j.sentence}</p>
      ${j.special?`<p>${data.special[j.name]}</p>`:''}
      ${Object.entries(j.card).map(([k,v])=>`<h2>${k}</h2><p>${v}</p>`).join('')}
      <h2 class="gz-sub">${j.subTitle}</h2><p>${j.subLine}</p>
      <p>${j.visibility}</p>${j.clarity.map(line=>`<p>${line}</p>`).join('')}
      ${j.kuigang?`<h2>魁罡</h2><p>${data.special.魁罡}</p>`:''}
      <table class="gz-positions"><tbody>
        ${j.positions.map((p,i)=>`<tr style="--stem:${charColor(p.stem)}${i<3?'':';--branch:'+charColor(branches[i-3])}"><th scope="row">${labels[i]}</th><td>${i<3?'':branches[i-3]}${p.stem}</td><td>${p.god}</td></tr>`).join('')}
      </tbody></table>
      <p>全盘印比 ${j.yb}/8（${j.strength}）</p>
      <small>天干区本五行 ${j.element} ${r.votes[j.element]}/12</small></section>`;
  }

  const cardHint=L('点盘面上任一字，看它从哪来','Select a character to see where it comes from');
  const friendPath=fid=>fid?'/'+encodeURIComponent(fid):'';
  function overview(rec,r,hour,j,fid) {
    const {day,zhi:z,ling:l,shi:h,nian:n,gan3:g}=r;
    const c=D.cards[day], cards=new Map();
    function card(zone,heading,body,god='',image='') {
      const b=book(zone), label=b.no+' '+b.title;
      return `${image}<h3>${heading}</h3><p>${body}</p>${god?`<p class="gz-god">${god}</p>`:''}
        <a href="#/v/${b.id}/result${friendPath(fid)}">${L('看 '+label+'完整结果 →','View full '+label+' result →')}</a>`;
    }
    function summaryCard(zone,value,body,god) {
      const b=book(zone);
      return card(zone,[b.title,value,b.sub].join(' · '),body,god);
    }
    const mainGod=i=>j && L('本气十神：','Main qi: ')+j.positions[i+3].god;
    const branchCards=[
      n && summaryCard('nian',n.branch,n.animal+L(' · 出发点：',' · Starting point: ')+n.card.start,mainGod(0)),
      l && summaryCard('ling',l.month,l.name+' · '+l.card.一句话,mainGod(1)),
      z && summaryCard('zhi',z.branch,z.card.image+' · '+z.relation.name,
        L('自坐十神：','Seated god: ')+z.god+' · '+window.GANZHI_ZHI_DATA.gods[z.god][0]),
      h && summaryCard('shi',h.branch,h.title,mainGod(3))
    ];
    const names=L(['年柱','月柱','日柱','时柱'],['Year','Month','Day','Hour']);
    const rows=L(['天干','地支','十神','纳音'],['Stem','Branch','Ten Gods','Nayin']);
    function column(key,i) {
      const name=names[i], branchZone=['nian','ling','zhi','shi'][i];
      const p=[g?.[0],g?.[1],null,g?.[2]][i], inferred=i===3 && !g && !!h?.stem;
      const stemZone=i===2?'gan':inferred?'shi':'gan3';
      const stem=i===2?day:inferred?h.stem:p?.stem;
      const branch=[n?.branch,l?.month,z?.branch,h?.branch][i];
      const god=i===2?day && L('日主','Day Master'):p?.god || (inferred && h.god);
      const sound=i===2?z:i===3?hour:p?.pillar;
      let stemCard;
      if (i===2 && day) {
        stemCard=summaryCard('gan',day,c.image+' · '+c.line,L('日主：其他七个字都按和你的关系起名','Day Master: the other seven characters are named by their relationship to you'));
      } else if (p || inferred) {
        const label=L(['年干','月干','','时干'],['Year Stem','Month Stem','','Hour Stem'])[i];
        const sub=L(['你的底色','你怎么想问题','','最后别人看到的你'],['Your foundation','How you think','','How others see you in the end'])[i];
        stemCard=card(stemZone,[label,stem,sub].join(' · '),p?p.line:window.GANZHI_SHI_DATA.note.split('（')[0],god);
      }
      const soundCard=sound && card(i===1?'gan3':branchZone,[name,sound.name,sound.nayin].join(' · '),
        sound.nayin+' · '+sound.image,'',`<img width="80" height="80" alt="${sound.nayin}" src="${PA.ctx.asset('assets/img/ganzhi/nayin/'+sound.file+'.webp')}">`);
      function cell(row,zone,value,content) {
        const b=book(zone), label=name+' '+rows[row];
        if (!value) {
          const text=takeLabel(b,rec);
          return `<a href="#/v/${b.id}" aria-label="${label}，${b.title}，${text}">${text}</a>`;
        }
        const id=key+'-'+['stem','branch','god','nayin'][row];
        cards.set(id,content);
        const mark=row===0 && inferred?L('推','Est.'):'';
        const text=row<2?`<strong style="color:${charColor(value)}">${value}</strong>`:value;
        return `<button type="button" data-zone="${zone}" data-cell="${id}" aria-pressed="false" aria-label="${label} ${value} ${mark}，${b.title}${L('册：',': ')}${b.sub}"${mark?' class="gz-inferred"':''}>${text}${mark?`<small>${mark}</small>`:''}</button>`;
      }
      return `<div class="gz-col" role="group" aria-label="${name}"><span>${name}</span>
        ${cell(0,stemZone,stem,stemCard)}${cell(1,branchZone,branch,branchCards[i])}
        ${cell(2,stemZone,god,stemCard)}${cell(3,branch && !stem?stemZone:branchZone,sound?.nayin,soundCard)}</div>`;
    }
    if (j) cards.set('geju',summaryCard('geju',j.title,j.sentence));
    const html=`${g?'<p>八字是一幅画。日干是画中央的你；其余七个字是你身边的季节、天气和风景——它们也是从你的答案里测出来的，是你习惯待在、也会自己营造的环境。</p>':''}
      <div class="gz-overview gz-pillars">
        <div><span></span>${rows.map(row=>`<span>${row}</span>`).join('')}</div>
        ${['year','month','day','hour'].map(column).join('')}</div>
      ${j?`<button type="button" id="gz-geju-link">格局：${colored(j.title)}</button>`:''}
      ${g?'<small>这副八字是测出来的，不一定对得上真实历法里的某一天。</small>':''}
      <div id="gz-card" aria-live="polite">${cardHint}</div>`;
    function bind(view) {
      const panel=view.querySelector?.('#gz-card');
      let active;
      function wire(button,id) {
        if (!button || !panel) return;
        button.setAttribute?.('aria-pressed','false');
        button.onclick=()=>{
          active?.setAttribute?.('aria-pressed','false');
          active=active===button?null:button;
          active?.setAttribute?.('aria-pressed','true');
          panel.innerHTML=active?cards.get(id):cardHint;
        };
      }
      view.querySelectorAll?.('[data-zone]').forEach(b=>wire(b,b.dataset.cell));
      if (j) wire(view.querySelector?.('#gz-geju-link'),'geju');
    }
    return {html,bind};
  }

  function scrollZone(view,id) {
    const zone=view.querySelector?.('#gz-zone-'+id);
    if (!zone?.scrollIntoView) return;
    const height=view.ownerDocument?.querySelector('.bar')?.getBoundingClientRect().height;
    if (height) zone.style.setProperty('--gz-bar-height',height+'px');
    zone.scrollIntoView({block:'start'});
  }

  function result(view,ctx,fid,target) {
    const owner=fid?ctx.friend(fid):ctx.db.me, rec=owner?.results.ganzhi, r=read(rec);
    if (!r) { location.hash=home; return; }
    const c=D.cards[r.day], second=D.cards[r.second];
    const z=r.zhi, l=r.ling, resume=!fid && sectionProgress(ctx,rec);
    const h=r.shi, pillar=r.gan3?.[2].pillar || (h?.stem && window.ZhiScore.pillar(window.GANZHI_ZHI_DATA,h.stem,h.branch));
    const resumeLing=!fid && sectionProgress(ctx,rec,'ling');
    const resumeShi=!fid && sectionProgress(ctx,rec,'shi');
    const n=r.nian, g=r.gan3;
    const j=pattern(r);
    const resumeNian=!fid && sectionProgress(ctx,rec,'nian');
    const resumeGan3=!fid && n && sectionProgress(ctx,rec,'gan3');
    const label=!c?title:z?(rec.ideal?L('你理想中的日柱','Your ideal Day Pillar'):L('你的日柱','Your Day Pillar'))
      :rec.ideal?L('你理想中的日干','Your ideal Day Stem'):L('你的日干','Your Day Stem');
    const action=(id,retake,again,next)=>fid?'':`<button class="btn${retake?' ghost':''}" id="gz-${id}">${retake?again:next}</button>`;
    const nButton=action('nian',n&&!resumeNian,L('重答生肖区','Retake Zodiac'),L('继续答生肖区','Continue to Zodiac'));
    const gButton=action('gan3',g&&!resumeGan3,L('重答三干区','Retake Three Stems'),L('继续答三干区','Continue to Three Stems'));
    const zButton=action('zhi',z&&!resume,L('重答日支区','Retake Day Branch'),L('继续答日支区','Continue to Day Branch'));
    const lButton=action('ling',l&&!resumeLing,L('重答月令区','Retake Month Order'),L('继续答月令区','Continue to Month Order'));
    const hButton=action('shi',h&&!resumeShi,L('重答时辰区','Retake Hour'),L('继续答时辰区','Continue to Hour'));
    const bodies={
      gan:()=>`
      <section><h2 class="gz-part">${L('日干 · 外面的你','Day Stem · Your outward self')}</h2>
        <h2 class="gz-verdict">${colored(c.name)} · ${c.image}</h2>${z||target?`<p>${c.line}</p>`:''}${calendar(r.day)}</section>
      <section><h2>${L('五行能量','Five Elements')}</h2>${bars(r)}
      <p>${runner}　<b>${colored(second.name)}</b> · ${second.image}</p></section>
      <section><h2>${L('取象','Imagery')}</h2><p>${c.symbol}</p>
      <h2>${L('性格','Traits')}</h2>
      ${c.traits.map(t=>`<p><b>${t.slice(0,t.indexOf('：')+1)}</b>${t.slice(t.indexOf('：')+1)}</p>`).join('')}</section>
      <section><h2>${L('让你舒展的','What helps you thrive')}</h2><p>${c.ease}</p>
      <h2>${L('让你受困的','What holds you back')}</h2><p>${c.trap}</p>
      <h2>${L('同行对照','Same element')}</h2><p>${c.contrast}</p></section>
      ${l?`<section><h2>${L('调候','Seasonal balance')}</h2>${climateText(l,true)}</section>`:''}`,
      zhi:()=>branchCard(z), ling:()=>monthCard(l), shi:()=>hourCard(h,z,rec.ideal,pillar,g),
      nian:()=>yearCard(n,z,h,g,rec.ideal), gan3:()=>threeCard(g,rec.ideal), geju:()=>gejuCard(j,r,rec.ideal)
    };
    const buttons={
      gan:action('gan',!progress(ctx.kv.get(key)),L('重答日干区','Retake Day Stem'),L('继续答日干区','Continue to Day Stem'))+(z?'':zButton),
      zhi:zButton+(l?'':lButton), ling:lButton+(h?'':hButton), shi:hButton+(n?'':nButton),
      nian:nButton+(g || !z || !l || !h?'':gButton), gan3:gButton,
      geju:action('gan3',true,L('重做三干','Retake Three Stems'))
    };
    const row=id=>fid?'':`<div class="btn-row">${buttons[id]}</div>`;
    if (target) {
      const b=book(target);
      if (!b.done(rec)) { location.hash=fid?home+'/result'+friendPath(fid):home+'-'+target; return; }
      const mode=['gan','zhi','ling'].includes(target)?`<small>${perspective(rec.ideal)}</small>`:'';
      view.innerHTML=`<div class="gz-zone" id="gz-zone-${target}">${page(`<div class="gz-result">
        <h1><span>${b.title} · ${b.sub}</span>${colored(b.stamp(rec).name)}</h1>${mode}
        <a href="${home}/result${friendPath(fid)}">${L('看干支总览 →','View Ganzhi overview →')}</a>
        ${target==='zhi'?cover(z):''}${bodies[target]()}${row(target)}</div>`,b.no)}</div>`;
    } else {
      const board=overview(rec,r,pillar,j,fid);
      const zone=id=>`<div class="gz-zone" id="gz-zone-${id}">${bodies[id]()}${row(id)}</div>`;
      view.innerHTML=page(`<div class="gz-result"><div class="gz-front">${dial(r)}
      <div><small>${esc(owner.name||L('无名氏','Anonymous'))} · ${rec.date}</small>
      <h1><span>${label}</span>${colored(z?z.name:c?.name || [h && h.branch+'时',n?.animal].filter(Boolean).join(' · '))}</h1>
      ${z?`<p>${z.relation.name}</p>`:!c?'':`<h2>${c.image}</h2><p>${c.line}</p>`}</div></div>
      ${board.html}
      ${z?cover(z):''}
      ${c?`<div class="gz-zone" id="gz-zone-gan">${bodies.gan()}
      ${!z&&!fid?`<section><h2>日支区 · 关起门以后的你</h2>
        <p>日柱＝日干＋日支</p>${zButton}</section>`:''}
      </div>`:`<a class="btn" href="${home}-gan">${L('做完日干后显示','Complete Day Stem to reveal')}</a>`}
      ${z?zone('zhi'):''}${l?zone('ling'):''}${h?zone('shi'):''}${n?zone('nian'):''}${g?zone('gan3'):''}
      ${j?`<div class="gz-zone" id="gz-zone-geju">${bodies.geju()}</div>`:
        '<section><small>做完三干区后显示</small></section>'}
      ${l?'':`<section class="gz-later">${L('调候','Seasonal balance')}　${L('做完月令区后显示你在哪个季节','Complete Month Order to see your season.')}</section>`}
      <div class="btn-row">${fid ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('好友对照','Compare')}</a>` :
        `<button class="btn" id="gz-share">${L('分享结果图','Share result')}</button>`}
      <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a></div></div>`,z?L('日柱','Day Pillar'):area);
      board.bind(view);
    }
    // 只标出原句中明确指代地支的位置，避开“身子”“未来”等普通用字。
    view.querySelectorAll('.gz-ref').forEach(node=>{
      const match=node.textContent?.match(/^(.*?(?:月令是|也有一点|于))([^，：（」]+)(.*)$/);
      if (match) node.innerHTML=esc(match[1])+colored(match[2])+esc(match[3]);
    });
    const focus=target || (!fid && landing), fresh=!fid && focus===landing;
    landing=null;
    if (focus) {
      const part=view.querySelector?.('#gz-zone-'+focus+' .gz-part');
      if (fresh) part?.insertAdjacentHTML?.('beforeend',`<span class="gz-fresh">${L('刚答完','Just completed')}</span>`);
      // 等 app.js 的 finish 同步回顶后再定位。
      const timer=setTimeout(()=>scrollZone(view,focus),0);
      ctx.onLeave(()=>clearTimeout(timer));
    }
    if (!fid) {
      if (!target) view.querySelector('#gz-share').onclick=()=>ctx.openShare();
      if (target==='gan') view.querySelector('#gz-gan').onclick=()=>{
        if (progress(ctx.kv.get(key))) location.hash=home+'/quiz';
        else start(ctx,'gan',rec.ideal);
      };
      sections.forEach(id=>{
        const button=view.querySelector('#gz-'+id);
        if (!button || book(id).missing(rec)) return;
        button.onclick=()=>{
          if (sectionProgress(ctx,rec,id)) location.hash=home+'/'+id;
          else start(ctx,id,rec.ideal);
        };
      });
    }
  }

  PA.register({
    id:'ganzhi', no:'18', title, sub:L('天干区 · 日支区 · 月令区 · 时辰区 · 生肖区 · 三干区','Heavenly Stems · Day Branches · Month Order · Hour · Zodiac · Three Stems'), meta, color:'#1C1B19', ready:true,
    desc:L('十天干里，哪一个日干最像你？','Which of the ten Heavenly Stems fits you best?'),
    books, summary, charColor, colored, pack, unpack, stamp, share, compare,
    route(view,parts,ctx) {
      if (sections.includes(parts[0])) return quiz(view,ctx,parts[0]);
      if (parts[0]==='quiz') return quiz(view,ctx);
      if (parts[0]==='result') return result(view,ctx,parts[1]);
      intro(view,ctx);
    }
  });
})();
