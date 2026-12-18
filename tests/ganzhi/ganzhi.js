/* 第十八册 · 干支 */
(function () {
  'use strict';
  const D = window.GANZHI_DATA, S = window.GanzhiScore;
  const { L, ctx:{esc} } = PA;
  const home = '#/v/ganzhi', key = 'pa.ganzhi.progress';
  const title = L('干支','Ganzhi'), area = L('天干区','Heavenly Stems');
  const meta = L('18～19 题 · 十天干','18–19 questions · Ten Heavenly Stems');
  const perspective = ideal => ideal ? L('理想的我','Ideal self') : L('真实的我','Real self');
  const runner = L('次像','Second match');
  const palette = ['#3d7a57','#c0432f','#b4862d','#8c8f94','#1f3a5a'];
  const color = i => `var(--gz-${i},${palette[i]})`;
  const page = body => `<div class="wrap gz"><article class="gz-paper">
    <header class="gz-folio"><span>№ 18　${title}</span><span>${area}</span></header>${body}</article></div>`;

  // 每个内圈扇区正对一对天干。文字反向旋转，分享图脱离页面时使用浅色默认值。
  function dial(r) {
    const ink = 'var(--ink,#222d28)';
    function ring(keys,step,radius,size) {
      return keys.map((k,i)=>{
        const outer = step===36, angle = i*step+step/2;
        const index = outer ? Math.floor(i/2) : i;
        const tint = color(index);
        const onTint = index===2 || index===3 ? '#151813' : 'var(--gz-on,white)';
        const main = k===r?.day, second = k===r?.second;
        return `<g transform="rotate(${angle})">
          ${main || second ? `<path d="M-44.5 -136.95 A144 144 0 0 1 44.5 -136.95 L30.9 -95.11 A100 100 0 0 0 -30.9 -95.11Z" fill="${tint}" opacity="${main?1:.2}"/>` : ''}
          <path transform="rotate(${-step/2})" d="${outer?'M0 -144V-100':'M0 -96V-46'}" stroke="${ink}" opacity=".36"/>
          ${outer ? '' : `<path d="M-24 -89Q0 -95 24 -89" stroke="${tint}" stroke-width="4" fill="none"/>`}
          <text transform="translate(0 -${radius}) rotate(${-angle})" y=".34em" font-size="${size}"
            fill="${main ? onTint : ink}">${k}</text>
        </g>`;
      }).join('');
    }
    return `<svg class="gz-dial" xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="-160 -160 320 320"
      text-anchor="middle" font-family="var(--serif,serif)" aria-hidden="true">
      ${ring(S.stems,36,122,24)}${ring(S.elements,72,69,19)}
      <g fill="none" stroke="${ink}">
        ${[154,144,100,96,46,41].map(n=>`<circle r="${n}" opacity="${n===154 ? .85 : .45}"/>`).join('')}
        ${Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6})" d="M0 -153v${i%6?3:8}" opacity=".5"/>`).join('')}
        <rect x="-25" y="-25" width="50" height="50" opacity=".55"/>
      </g>
      <text fill="${ink}" font-size="${r?32:19}" y=".34em">${r?.day || '干支'}</text></svg>`;
  }

  function progress(s) {
    return s?.version===1 && typeof s.ideal==='boolean' && typeof s.seed==='string' && s.seed &&
      S.valid(s.answers) && Number.isInteger(s.step) && s.step>=0 && s.step<=s.answers.length;
  }
  function intro(view,ctx) {
    const s = ctx.kv.get(key), resume = progress(s);
    view.innerHTML = page(`<div class="gz-front">${dial()}
      <div><h1>${title}</h1><h2>${L('最像你的日干','Which Day Stem fits you?')}</h2>
      <small>${meta}</small>${L('','<p>Questions and results are in Chinese.</p>')}</div></div>
      <fieldset><legend>${L('视角','Perspective')}</legend>
        ${[false,true].map(ideal=>`<label><input type="radio" name="gz-mode" value="${+ideal}" ${ideal===(resume?s.ideal:false)?'checked':''}><span>${perspective(ideal)}</span></label>`).join('')}
      </fieldset>
      <div class="btn-row">
        ${resume?`<a class="btn" href="${home}/quiz">${L('继续','Resume')} · ${perspective(s.ideal)} · ${s.answers.length}</a>`:''}
        <button class="btn${resume?' ghost':''}" id="gz-start">${resume?L('重新开始','Restart'):L('开始测试','Start')}</button>
        ${ctx.db.me.results.ganzhi?`<a href="${home}/result">${L('回顾结果','View result')}</a>`:''}
      </div>
      <small>${L('意识流作答、日支、月令、时辰等区域之后开放','Free association, Day Branch, Month Order and Hour will open later.')}</small>`);
    view.querySelector('#gz-start').onclick = ()=>{
      const ideal = view.querySelector('input:checked').value==='1';
      ctx.kv.set(key,{version:1,ideal,seed:Math.random().toString(36),answers:'',step:0});
      location.hash = home+'/quiz';
    };
  }

  function quiz(view,ctx) {
    const s = ctx.kv.get(key);
    if (!progress(s)) { location.hash=home; return; }
    let timer;
    ctx.onLeave(()=>clearTimeout(timer));
    function move(step) {
      clearTimeout(timer);
      timer = null;
      s.step = step;
      ctx.kv.set(key,s);
      draw();
      window.scrollTo(0,0);
    }
    function choose(k) {
      if (timer) return;
      const i = s.step;
      // 改答只保留仍适用于新题序的答案。换行或改为 5+1 时重答阴阳段。
      const before = S.plan(s.answers);
      s.answers = s.answers.slice(0,i)+k+s.answers.slice(i+1);
      const after = S.plan(s.answers);
      if (before.slice(0,6).join('')!==after.slice(0,6).join('')) s.answers=s.answers.slice(0,12);
      if (after.length===6) s.answers=s.answers.slice(0,18);
      ctx.kv.set(key,s);
      ctx.markPick(view,'choice',x=>x===k);
      view.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===k)));
      timer = setTimeout(()=>move(i+1),ctx.ADVANCE_MS);
    }
    function submit() {
      if (!S.valid(s.answers,true)) return;
      ctx.saveResult('ganzhi',{answers:s.answers,ideal:s.ideal,date:ctx.today()});
      ctx.kv.del(key);
      location.hash=home+'/result';
    }
    function draw() {
      const questions = S.questions(D,s.answers,s.seed,ctx.optOrder);
      const i=s.step, q=questions[i], total=Math.max(18,questions.length);
      view.innerHTML = page(`<section class="gz-quiz">
        <div class="gz-count">${i<12?L('五行','Five Elements'):L('阴阳','Yin and Yang')}　${Math.min(i+1,total)} / ${total}</div>
        <progress value="${i}" max="${total}" aria-label="${L('进度','Progress')}"></progress>
        ${q && s.ideal?`<small>${L('以你理想中的样子作答','Answer as your ideal self')}</small>`:''}
        <h1 tabindex="-1">${q ? q.text : L('作答完毕','All questions answered')}</h1>
        ${q?`<div data-answers class="gz-options ${i>=12?'gz-two':''}">
          ${q.options.map((o,j)=>`<button data-choice="${o.key}" class="${s.answers[i]===o.key?'sel':''}" aria-pressed="${s.answers[i]===o.key}"><span>${'ABCDE'[j]}</span>${o.text}</button>`).join('')}
        </div>`:`<button class="btn" id="gz-submit">${L('查看日干','Reveal Day Stem')}</button>`}
        <div class="btn-row"><button class="btn ghost" id="gz-prev" ${i?'':'disabled'}>${L('上一题','Previous')}</button>
        ${q?`<button class="btn ghost" id="gz-next" ${i<s.answers.length?'':'disabled'}>${L('下一题','Next')}</button>`:''}
        <a href="${home}">${L('暂存离开','Save and leave')}</a></div></section>`);
      view.querySelector('#gz-prev').onclick=()=>move(i-1);
      if (q) {
        view.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(b.dataset.choice));
        view.querySelector('#gz-next').onclick=()=>move(i+1);
      } else view.querySelector('#gz-submit').onclick=submit;
      view.querySelector('h1').focus({preventScroll:true});
    }
    draw();
  }

  function read(rec) {
    if (typeof rec?.ideal!=='boolean' || typeof rec.date!=='string' || !/^(?!0000)\d{4}-\d\d-\d\d$/.test(rec.date)) return null;
    const d = new Date(rec.date);
    if (!Number.isFinite(+d) || d.toISOString().slice(0,10)!==rec.date) return null;
    return S.evaluate(rec.answers);
  }
  const pack = rec => read(rec) && [1,rec.ideal,rec.answers,rec.date];
  function unpack(a) {
    if (!Array.isArray(a) || a.length!==4 || a[0]!==1) return null;
    const rec = {ideal:a[1],answers:a[2],date:a[3]};
    return read(rec) && rec;
  }
  function stamp(rec) {
    const r=read(rec);
    return r ? {name:D.cards[r.day].name,code:perspective(rec.ideal)} : {name:'—',code:''};
  }
  function share(rec) {
    const r=read(rec);
    if (!r) return stamp(rec);
    const c=D.cards[r.day];
    return {...stamp(rec),tag:c.image+' · '+runner+' '+D.cards[r.second].name,line:c.line,
      img:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(dial(r))};
  }
  function bars(r) {
    return S.elements.map((e,i)=>`<div class="gz-bar"><span>${e}</span><div><i style="background:${color(i)};width:${100*r.votes[e]/12}%"></i></div>${r.votes[e]}/12</div>`).join('');
  }
  function compare(a,b,names) {
    const rows=[read(a),read(b)];
    if (!rows.every(Boolean)) return '';
    return `<div class="gz-compare">${rows.map((r,i)=>`<div><b>${esc(i?names.them:names.me)}</b>
      <div>${perspective((i?b:a).ideal)}</div>${dial(r)}
      <strong>${D.cards[r.day].name}</strong><p>${runner} · ${D.cards[r.second].name}</p>${bars(r)}</div>`).join('')}</div>`;
  }
  function result(view,ctx,fid) {
    const owner=fid?ctx.friend(fid):ctx.db.me, rec=owner?.results.ganzhi, r=read(rec);
    if (!r) { location.hash=home; return; }
    const c=D.cards[r.day], second=D.cards[r.second];
    const label=rec.ideal?L('你理想中的日干','Your ideal Day Stem'):L('你的日干','Your Day Stem');
    view.innerHTML=page(`<div class="gz-front">${dial(r)}
      <div><small>${esc(owner.name||L('无名氏','Anonymous'))} · ${rec.date}</small>
      <h1><span>${label}</span>${c.name}</h1><h2>${c.image}</h2><p>${c.line}</p></div></div>
      <section><h2>${L('五行能量','Five Elements')}</h2>${bars(r)}
      <p>${runner}　<b>${second.name}</b> · ${second.image}</p></section>
      <section><h2>${L('取象','Imagery')}</h2><p>${c.symbol}</p>
      <h2>${L('性格','Traits')}</h2>
      ${c.traits.map(t=>`<p><b>${t.slice(0,t.indexOf('：')+1)}</b>${t.slice(t.indexOf('：')+1)}</p>`).join('')}</section>
      <section><h2>${L('让你舒展的','What helps you thrive')}</h2><p>${c.ease}</p>
      <h2>${L('让你受困的','What holds you back')}</h2><p>${c.trap}</p>
      <h2>${L('同行对照','Same element')}</h2><p>${c.contrast}</p></section>
      <section class="gz-later">${L('调候','Seasonal balance')}　${L('做完月令区后显示你在哪个季节','Complete Month Order to see your season.')}</section>
      <div class="btn-row">${fid ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('好友对照','Compare')}</a>` :
        `<button class="btn" id="gz-share">${L('分享结果图','Share result')}</button>`}
      <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a></div>`);
    if (!fid) view.querySelector('#gz-share').onclick=()=>ctx.openShare();
  }

  PA.register({
    id:'ganzhi', no:'18', title, sub:area, meta, color:'#365e50', ready:true,
    desc:L('十天干里，哪一个日干最像你？','Which of the ten Heavenly Stems fits you best?'),
    pack, unpack, stamp, share, compare,
    route(view,parts,ctx) {
      if (parts[0]==='quiz') return quiz(view,ctx);
      if (parts[0]==='result') return result(view,ctx,parts[1]);
      intro(view,ctx);
    }
  });
})();
