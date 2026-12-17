/* 第十七册 · 野外档案。共用本册的答题、存档与路由。 */
(function () {
  'use strict';
  const data = window.WILD_DATA, score = window.WildScore;
  if (!data || !score) return;
  const { dims, species } = data, { L, ctx:{esc} } = PA;
  const cover = '#/v/dongwusu', home = cover+'/wild';
  const title = L('野外档案','Field Notes');
  const subtitle = L('原创 · 24 题 · 16 种动物 · PanTHERIA 野外数据','Original · 24 questions · 16 animals · PanTHERIA field data');
  const heading = `<small>№ 17 / 02　${title}</small>`;
  const chapter = `<a class="dw-chapter" href="${home}">
    <small>02 <span aria-hidden="true">→</span></small><h2>${title}</h2><span>${subtitle}</span></a>`;
  const questions = data.questions.map(q=>({question:q.text,options:q.options.map(o=>o.text)}));
  const prefix = a=>typeof a==='string' && /^[0-3]{0,24}$/.test(a);
  const atlasLink = `<a href="${home}/atlas">${L('物种图鉴','Species atlas')}</a>`;
  const resultLink = fid=>`<a href="${home}/result${fid?'/'+encodeURIComponent(fid):''}">${L('查看野外档案','View field notes')}</a>`;
  const footer = `<footer class="wf-source"><a href="https://doi.org/10.1890/08-1494.1">${L('数据：PanTHERIA（Jones et al. 2009, Ecology 90:2648）','Data: PanTHERIA (Jones et al. 2009, Ecology 90:2648)')}</a>
    <div>${L('人类选项只是类比，不代表动物真实行为','Human choices are analogies and do not describe actual animal behaviour.')}</div></footer>`;
  const shell = html=>`<div class="dw wf wrap">${html}${footer}</div>`;
  const imagePath = s=>'assets/img/wild/'+s.scientific.toLowerCase().replaceAll(' ','_')+'.webp';
  const name = s=>L(s.name,s.en);
  function sketch(s) {
    const path = imagePath(s);
    return `<img class="wf-sketch" src="${esc(PA.ctx.asset?.(path)||path)}" alt="${name(s)}" width="768" height="512">`;
  }
  function intro(me,resume,w) {
    return shell(`<article class="dw-card">
      <a href="${cover}">${L('← 动物塑','← Back to volume')}</a>
      <header class="wf-specimen"><div><small>№ 17 / 02</small><h1>${title}</h1>
      <b>${subtitle}</b></div>${sketch(species[13])}</header>
      <p>${L('如果把一天画在地图上，你几点出门？会有几个脚印跟着你？你走得最远的那回，是为了看海，还是为了一碗面？挑出最像自己的 24 个日常片段，看看在野外，谁和你走出了相似的路线。','Questions and notes are in Chinese.')}</p>
      <label>${L('姓名签','Name')} ${me.name ? `<b>${esc(me.name)}</b>` : `<input class="field" id="sname" maxlength="24" autocomplete="given-name" placeholder="${L('在此签名','Sign here')}">`}</label>
      <div class="btn-row"><button class="btn" id="dw-start">${L('开始测试','Start')}</button>
      ${resume ? `<button class="btn ghost" id="dw-resume">${L('继续上次进度','Resume')} · ${resume}/24</button>` : ''}
      ${w ? resultLink() : ''}${atlasLink}</div></article>`);
  }

  const axes = [
    ['Timing','Active at night','Active by day','Activity cycle','category'],
    ['Company','Solo','In a group','Social group','individuals'],
    ['Range','Close to home','Far and wide','Home range','km²'],
    ['Diet','A few foods','Wide variety','Diet breadth','categories'],
    ['Habitat','One setting','Many settings','Habitat breadth','strata'],
    ['Density','Quiet','Busy','Population density','individuals/km²']
  ];
  function measurement(s,i) {
    const fallback = i===1 && s.raw[1]===null;
    const value = s.raw[fallback ? 6 : i];
    const label = fallback ? L('共处群体规模','Population group') :
      L(['活动周期','社会群体规模','家域','食物','栖息层','种群密度'][i],axes[i][3]);
    const unit = L(['号','只','平方千米','类','层','只/平方千米'][i],axes[i][4]);
    const cycle = i===0 ? L(['','纯夜行','晨昏、混合或全天不定','纯昼行'][value],
      ['','nocturnal','twilight, mixed or variable','diurnal'][value]) : '';
    return L('野外实测：','Field data: ')+label+' '+(value===null ? L('无记录','No record') :
      value+L('（'+unit+'）',' ('+unit+')')+cycle);
  }
  function scales(s,scores,who) {
    const pos = n=>((n+1)*50).toFixed(3)+'%';
    return `<section class="wf-scales"><h2>${L('六维记录','Six dimensions')}</h2>
      ${scores ? `<div class="wf-key"><b>● ${who}</b>　<span>◆ ${name(s)}</span></div>` : ''}
      ${dims.map((d,i)=>{
        const [axis,left,right] = axes[i];
        return `<div class="wf-axis">
          <div><span>${L(d.negative,left)}</span><b>${L(d.name,axis)}</b><span>${L(d.positive,right)}</span></div>
          <div class="wf-ruler" role="img" aria-label="${scores ? who+' '+scores[i]+' / ' : ''}${name(s)} ${s.coords[i]}">
            ${scores ? `<i style="left:${pos(scores[i])}"></i>` : ''}<em style="left:${pos(s.coords[i])}"></em></div>
          <small>${measurement(s,i)}</small></div>`;
      }).join('')}</section>`;
  }
  function profile(s,r,by,who) {
    return `<header class="wf-specimen">${sketch(s)}<div>
      <small>№ ${String(species.indexOf(s)+1).padStart(2,'0')} / 16</small>
      <h1 tabindex="-1">${s.name}</h1><strong>${s.en}</strong><i lang="la">${s.scientific}</i>
      ${r ? `<b class="wf-mark">${L('匹配度','Match')} ${r.match}%</b>` : ''}</div></header>
      ${by || ''}<h2>${s.tag}</h2><p>${s.description}</p><blockquote>${s.quote}</blockquote>
      ${scales(s,r?.scores,who)}
      <ul>${s.fieldNotes.map(t=>`<li>${t}</li>`).join('')}</ul>`;
  }
  function card(i,label='') {
    const s = species[i];
    return `<button class="wf-card" data-species="${i}" aria-haspopup="dialog">
      <small>${label || '№ '+String(i+1).padStart(2,'0')}</small>${sketch(s)}
      <b>${name(s)}</b><i lang="la">${s.scientific}</i></button>`;
  }
  function bind(view,ctx) {
    let close;
    view.querySelectorAll('[data-species]').forEach(b=>b.addEventListener('click',()=>{
      close?.();
      close = ctx.modal(`<article class="dw wf">${profile(species[b.dataset.species])}
        <button class="btn" data-close>${L('关闭','Close')}</button>${footer}</article>`,
        m=>m.querySelector('h1').focus({preventScroll:true}));
    }));
    ctx.onLeave(()=>close?.());
  }
  function atlas(view,ctx) {
    view.innerHTML = shell(`<article class="dw-card">${heading}<h1>${L('物种图鉴','Species atlas')}</h1>
      <a href="${home}">${L('← 返回野外档案','← Field Notes')}</a>
      <div class="wf-grid">${species.map((s,i)=>card(i)).join('')}</div></article>`);
    bind(view,ctx);
  }
  function reveal(view,ctx,s) {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (ctx.fx==='none' || media?.matches) return;
    const report = view.querySelector('#wf-report'), host = view.querySelector('#wf-reveal');
    report.hidden = true;
    host.innerHTML = `<div class="dw-card wf-opening">${heading}${sketch(s)}
      <button class="btn ghost" id="wf-skip">${L('跳过动效，查看结果','Skip to result')}</button></div>`;
    const timer = setTimeout(open,ctx.fx==='lite' ? 850 : 2000);
    function clean() {
      clearTimeout(timer);
      media?.removeEventListener?.('change',open);
      host.innerHTML = '';
    }
    function open() {
      clean();
      report.hidden = false;
      view.querySelector('h1').focus({preventScroll:true});
    }
    view.querySelector('#wf-skip').addEventListener('click',open);
    media?.addEventListener?.('change',open);
    ctx.onLeave(clean);
  }
  const evaluate = w=>score.evaluate(w.answers);
  function result(view,ctx,fid,read,animate) {
    const friend = fid && ctx.friend(fid);
    if (fid && !friend) { location.hash = '#/friends'; return; }
    const me = ctx.db.me, owner = friend || me, rec = read(owner.results.dongwusu);
    if (!rec?.w) { location.hash = home; return; }
    const r = evaluate(rec.w), s = r.top3[0].species;
    const invite = !friend && ctx.kv.get('pa.invite');
    const peer = friend || (invite?.v==='dongwusu' && ctx.friend(invite.fid));
    const both = peer && read(me.results.dongwusu)?.w && read(peer.results.dongwusu)?.w;
    const person = esc(owner.name || L('无名氏','Anonymous'));
    view.innerHTML = shell(`<div id="wf-reveal"></div><article class="dw-card" id="wf-report">
      ${heading}${profile(s,r,`<small>${person} · ${rec.w.date}</small>`,friend ? person : L('你','You'))}
      <h2>${L('前三名与反差物种','Top three and contrast')}</h2>
      <div class="wf-grid">${[...r.top3,r.contrast].map((x,i)=>card(x.index,
        (i===3 ? L('反差物种','Contrast') : '0'+(i+1))+' · '+x.match+'%')).join('')}</div>
      <div class="btn-row">
        ${both ? `<a class="btn" href="#/friend/${encodeURIComponent(fid || invite.fid)}">${L('查看对照','Compare')}</a>` : ''}
        ${friend ? '' : `<button class="btn" id="wf-share">${L('分享结果图','Share result')}</button>`}
        ${rec.c ? `<a href="${cover}/cinema/result${fid?'/'+encodeURIComponent(fid):''}">${L('查看放映厅结果','View cinema result')}</a>` : ''}
        <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a>${atlasLink}
      </div></article>`);
    bind(view,ctx);
    if (!friend) view.querySelector('#wf-share').addEventListener('click',()=>ctx.openShare());
    if (animate) reveal(view,ctx,s);
  }
  function mark(s) {
    return {name:name(s),code:'W'+String(species.indexOf(s)+1).padStart(2,'0')};
  }
  function share(w) {
    const r = evaluate(w), s = r.top3[0].species;
    return {...mark(s),tag:s.tag,line:s.quote,img:imagePath(s)};
  }
  function compare(a,b,names) {
    const rows = [evaluate(a),evaluate(b)];
    const common = rows[0].top3.filter(x=>rows[1].top3.some(y=>y.index===x.index));
    return `<section class="wf-compare"><h3>${title} · ${L('前三名','Top three')}</h3>
      <div>${rows.map((r,i)=>`<div>${sketch(r.top3[0].species)}
        <b>${esc(i?names.them:names.me)}</b>
        ${r.top3.map(x=>`<div>${name(x.species)} · ${x.match}%</div>`).join('')}</div>`).join('')}</div>
      <p>${L('重叠','In common')} · ${common.map(x=>name(x.species)).join(' / ') || L('无','None')}</p></section>`;
  }
  window.DONGWUSU_WILD = {home,key:'pa.dongwusu.wild.progress',heading,chapter,questions,prefix,
    shell,intro,result,resultLink,atlas,stamp:w=>mark(evaluate(w).top3[0].species),share,compare};
})();
