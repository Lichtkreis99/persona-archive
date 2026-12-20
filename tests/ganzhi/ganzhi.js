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
  const palette = ['#3d7a57','#c0432f','#b4862d','#8c8f94','#1f3a5a'];
  const color = i => `var(--gz-${i},${palette[i]})`;
  const page = (body,heading=area) => `<div class="wrap gz"><article class="gz-paper">
    <header class="gz-folio"><span>№ 18　${title}</span><span>${heading}</span></header>${body}</article></div>`;

  // 子置于十二点，顺时针读支序，六对恰好隔盘相望。连线沿两圈之间的留白走短弧。
  function dial(r) {
    const z=r?.zhi, ink='var(--ink,#222d28)', accent='var(--vol,#315c4d)';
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
        const index=element?i:Math.floor(i/2);
        const tint=branch?accent:color(index);
        const onTint=!branch && (index===2 || index===3)?'#151813':'var(--gz-on,white)';
        const main=k===(branch?z?.branch:r?.day), second=k===(branch?z?.second:r?.second);
        const [inner,outer]=branch?[164,208]:element?[46,96]:[100,144];
        const arc=d=>`${point(-step/2,d)} A${d} ${d} 0 0 1 ${point(step/2,d)}`;
        return `<g transform="rotate(${angle})">
          ${main || second ? `<path d="M${arc(radius)}" stroke="${tint}" stroke-width="${outer-inner}" fill="none" opacity="${main?1:.2}"/>` : ''}
          <path transform="rotate(${-step/2})" d="M0 -${outer}V-${inner}" stroke="${ink}" opacity=".36"/>
          ${element ? `<path d="M-24 -89Q0 -95 24 -89" stroke="${tint}" stroke-width="4" fill="none"/>` : ''}
          <text transform="translate(0 -${radius}) rotate(${-angle})" y=".34em" font-size="${size}"
            fill="${main ? onTint : ink}">${k}</text>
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
      <small>${L('意识流作答之后开放','Free association will open later.')}</small>`);
    view.querySelector('#gz-start').onclick = ()=>{
      const ideal = view.querySelector('input:checked').value==='1';
      ctx.kv.set(key,{version:1,ideal,seed:Math.random().toString(36),answers:'',step:0});
      location.hash = home+'/quiz';
    };
  }

  function sectionInfo(section) {
    if (section==='gan3') return {store:gKey,score:window.Gan3Score,data:window.GANZHI_GAN3_DATA,heading:'三干区'};
    if (section==='nian') return {store:nKey,score:window.NianScore,data:window.GANZHI_NIAN_DATA,heading:'生肖区'};
    if (section==='shi') return {store:hKey,score:window.ShiScore,data:window.GANZHI_SHI_DATA,heading:hArea};
    if (section==='ling') return {store:lKey,score:window.LingScore,data:window.GANZHI_LING_DATA,heading:lArea};
    if (section==='zhi') return {store:zKey,score:window.ZhiScore,data:window.GANZHI_ZHI_DATA,heading:zArea};
    return {store:key,heading:area};
  }
  function sectionProgress(ctx,rec,section='zhi') {
    const {store,score}=sectionInfo(section), s=ctx.kv.get(store);
    const day=S.evaluate(rec?.answers)?.day;
    if (!day || !s) return null;
    const previous=sections.slice(0,sections.indexOf(section));
    if (previous.length && (!read(rec) || previous.some(k=>!rec[k] || s[k]!==rec[k]))) return null;
    if (previous.includes('shi') && s.shiVersion!==(rec.shiVersion??1)) return null;
    return s.version===(score.currentVersion??1) && s.base===rec.answers && s.date===rec.date && s.ideal===rec.ideal &&
      typeof s.seed==='string' && s.seed && score.valid(day,s.answers,false,s.version) &&
      Number.isInteger(s.step) && s.step>=0 && s.step<=s.answers.length ? s : null;
  }

  function quiz(view,ctx,section) {
    const rec=ctx.db.me.results.ganzhi, ling=section==='ling', shi=section==='shi';
    const staged=shi || section==='nian' || section==='gan3';
    const {store,score,data,heading}=sectionInfo(section);
    const s=section?sectionProgress(ctx,rec,section):ctx.kv.get(key);
    if (section ? !s : !progress(s)) { location.hash=home; return; }
    const day=section?S.evaluate(rec.answers).day:null;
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
        const next={...rec,[section]:s.answers};
        if (shi && s.version===2) next.shiVersion=s.version;
        ctx.saveResult('ganzhi',next);
      } else {
        if (!S.valid(s.answers,true)) return;
        const next={answers:s.answers,ideal:s.ideal,date:ctx.today()};
        // 换日干时日支的题池、月令的季节题可能不再适用。先保留独立答卷，补齐前区后恢复。
        if (rec?.nian && rec.ideal===s.ideal && read(rec)) {
          const day=S.evaluate(s.answers).day;
          if (window.ZhiScore.valid(day,rec.zhi,true)) next.zhi=rec.zhi;
          if (window.LingScore.valid(day,rec.ling,true)) next.ling=rec.ling;
          for (const k of ['shi','shiVersion','nian','gan3']) if (rec[k]!==undefined) next[k]=rec[k];
        }
        ctx.saveResult('ganzhi',next);
        ctx.kv.del(key);
      }
      for (const k of sections.slice(section?sections.indexOf(section):0)) ctx.kv.del(sectionInfo(k).store);
      landing=section || null;
      location.hash=home+'/result';
    }
    function draw() {
      const questions=section?score.questions(data,day,s.answers,s.seed,ctx.optOrder,s.version)
        :S.questions(D,s.answers,s.seed,ctx.optOrder);
      const split=ling?8:section==='zhi'?score.plan(day,s.answers).n:12;
      const i=s.step, q=questions[i], total=staged?questions.length:Math.max(split+(section?4:6),questions.length);
      const stage=ling || staged?(q || questions[i-1]).stage
        :section?(i<split?'三类':'对照'):(i<12?L('五行','Five Elements'):L('阴阳','Yin and Yang'));
      const reveal=section==='gan3'?'查看三干':section==='nian'?'查看生肖':shi?L('查看时辰','Reveal Hour'):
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
        <a href="${section?home+'/result':home}">${L('暂存离开','Save and leave')}</a></div></section>`,heading);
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
    if (rec.shiVersion!==undefined && (rec.shi===undefined || ![1,2].includes(rec.shiVersion))) return null;
    const r=S.evaluate(rec.answers);
    if (!r || (rec.gan3!==undefined && rec.nian===undefined)) return null;
    if (rec.nian!==undefined) {
      if (!window.ShiScore.valid(r.day,rec.shi,true,rec.shiVersion??1) ||
          !window.NianScore.valid(r.day,rec.nian,true) ||
          (rec.gan3!==undefined && !window.Gan3Score.valid(r.day,rec.gan3,true))) return null;
      if (rec.ling!==undefined && !window.LingScore.valid(r.day,rec.ling,true)) return null;
    } else if (rec.shi!==undefined && rec.ling===undefined) return null;
    if (rec.zhi===undefined) return rec.ling===undefined || rec.nian!==undefined?r:null;
    const zhi=window.ZhiScore.evaluate(window.GANZHI_ZHI_DATA,r.day,rec.zhi);
    if (!zhi || rec.ling===undefined) return zhi?{...r,zhi}:null;
    const ling=window.LingScore.evaluate(window.GANZHI_LING_DATA,r.day,rec.ling);
    if (!ling || rec.shi===undefined) return ling?{...r,zhi,ling}:null;
    const shi=window.ShiScore.evaluate(window.GANZHI_SHI_DATA,r.day,rec.shi,rec.shiVersion??1);
    if (!shi || rec.nian===undefined) return shi?{...r,zhi,ling,shi}:null;
    const nian=window.NianScore.evaluate(window.GANZHI_NIAN_DATA,r.day,rec.nian);
    if (rec.gan3===undefined) return {...r,zhi,ling,shi,nian};
    const gan3=window.Gan3Score.evaluate(window.GANZHI_GAN3_DATA,r.day,rec.gan3,[nian.branch,ling.month,shi.branch],ling.stem);
    const {stem,god,pillar}=gan3[2];
    return {...r,zhi,ling,nian,gan3,shi:{...shi,stem,god,name:pillar.name}};
  }
  function pack(rec) {
    if (!read(rec)) return null;
    const base=[rec.ideal,rec.answers,rec.date,rec.zhi??null];
    if (rec.nian!==undefined) return [6,...base,rec.ling??null,rec.shi,rec.shiVersion??1,rec.nian,rec.gan3??null];
    if (rec.shiVersion===2) return [5,...base,rec.ling,rec.shi,rec.shiVersion];
    if (rec.shi!==undefined) return [4,...base,rec.ling,rec.shi];
    return rec.ling===undefined?[2,...base]:[3,...base,rec.ling];
  }
  function unpack(a) {
    if (!Array.isArray(a)) return null;
    const version=a[0];
    if (version===6) {
      if (a.length!==10 || ![1,2].includes(a[7]) || typeof a[6]!=='string' || typeof a[8]!=='string' ||
          [4,5,9].some(i=>a[i]!==null && typeof a[i]!=='string')) return null;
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
  const suffix=r=>r.ling?' · '+r.ling.name+(r.shi?' · '+r.shi.name+'时':''):'';
  function stamp(rec) {
    const r=read(rec);
    return r ? {name:(r.zhi?.name || D.cards[r.day].name)+suffix(r),code:perspective(rec.ideal)} : {name:'—',code:''};
  }
  function share(rec) {
    const r=read(rec);
    if (!r) return stamp(rec);
    const c=D.cards[r.day];
    return {...stamp(rec),tag:(r.ling?suffix(r).slice(3)+' · ':'')+(r.zhi?r.zhi.nayin+' · '+r.zhi.relation.name+' · ':'')+c.image+' · '+runner+' '+D.cards[r.second].name,line:c.line,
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
      <strong>${r.zhi?r.zhi.name+' · '+r.zhi.nayin+suffix(r):D.cards[r.day].name}</strong>
      ${r.zhi?`<p>${r.zhi.relation.name}</p>`:''}<p>${runner} · ${D.cards[r.second].name}</p>${bars(r)}</div>`).join('')}</div>`;
  }
  function cover(z,compact=false) {
    const data=window.GANZHI_ZHI_DATA, caption=[z.name,z.nayin,z.image].join(' · ');
    return `<section class="gz-cover"><h2>合音</h2>
      <img loading="lazy" src="${PA.ctx.asset('assets/img/ganzhi/nayin/'+z.file+'.webp')}" width="640" height="640" alt="${caption}">
      <h2 class="gz-sub">${caption}</h2>${compact?'':`<small>${data.caption}</small>`}
      <h2>为什么是它</h2><p>${data.why[z.nayin].text.replace(/（[^）]*）/g,'')}</p>
      ${compact?'':`<h2>这一柱的样子</h2><p>${z.line}</p>`}</section>`;
  }
  function calendar(stem,withNote=true) {
    const d=window.GANZHI_GAN3_DATA, c=d.calendar[stem];
    return `<h2>十月历里的你</h2><p><b>${stem}（${c.date}）</b>：${c.line}</p>${withNote?`<small>${d.calendarNote}</small>`:''}`;
  }
  function changes(branch) {
    const d=window.GANZHI_GAN3_DATA;
    return `<h2>阴阳消长</h2><p>${d.changes[branch]}</p><small>${d.changeNote}</small>`;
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
      <h2 class="gz-sub">年支 · ${n.branch}　${n.group}局 · ${c.position}</h2>
      <p><b>出发点</b>　${c.start}</p><h2>身上改不掉的</h2>${c.traits.map(t=>`<p>${t}</p>`).join('')}
      <h2>同伴</h2><p>${window.GANZHI_NIAN_DATA.peers[n.group+'局']}</p>${changes(n.branch)}
      ${year?`<h2 class="gz-sub">年柱 · ${year.name}</h2>${sound}`:''}
      <p><b>${runner}</b>　${n.match}</p>
      <h2>三合能量</h2>${energy(n.four.votes,n.n,k=>k+'局',n.groupNote)}
      <h2>生肖能量</h2>${energy(n.three.votes,n.m,k=>k,n.animalNote)}
      <small>这是测出来的生肖，和你实际属什么无关。</small></section>`;
  }
  function threeCard(g,ideal) {
    const d=window.GANZHI_GAN3_DATA;
    return `<section><h2 class="gz-part">三干 · 外面看得见的你</h2><small>${perspective(ideal)}</small>
      <p>${d.intro}</p></section>${g.map((p,i)=>`<section>
      <h2 class="gz-sub">${'年月时'[i]}干 · ${p.stem}　${p.god}</h2>
      <p><b>${['你的底色','你怎么想问题','最后别人看到的你'][i]}</b>　${p.line}</p>
      ${calendar(p.stem,i===0)}
      <p><b>${p.root}</b>　${d.roots[p.root]}</p>
      ${p.through?'<p>格神透出：你擅长的，正是你脑子里先转的。</p>':''}
      <h2>五类能量</h2>${energy(p.votes,p.n,k=>p.labels[k],p.note)}</section>`).join('')}`;
  }
  function pillars(g,z) {
    const columns=[g[0],g[1],{stem:z.name[0],branch:z.branch,god:'日主',pillar:z},g[2]];
    return `<p>八字是一幅画。日干是画中央的你；其余七个字是你身边的季节、天气和风景——它们也是从你的答案里测出来的，是你习惯待在、也会自己营造的环境。</p>
      <div class="gz-overview gz-pillars">
      <div><span></span><span>天干</span><span>地支</span><span>十神</span><span>纳音</span></div>
      ${columns.map((p,i)=>`<button type="button" data-zone="${['nian','ling','gan','shi'][i]}">
        <span>${'年月日时'[i]}柱</span><strong>${p.stem}</strong><strong>${p.branch}</strong>
        <span>${p.god}</span><span>${p.pillar.nayin}</span></button>`).join('')}</div>
      <small>这副八字是测出来的，不一定对得上真实历法里的某一天。</small>`;
  }
  function branchCard(z) {
    const c=z.card, data=window.GANZHI_ZHI_DATA;
    const bar=(label,value,total,tint,text)=>`<div class="gz-bar"><span>${label}</span>
      <div><i style="background:${tint};width:${100*value/total}%"></i></div>${text}</div>`;
    return `<section><h2 class="gz-part">日支 · 关起门以后的你</h2>
      <h2 class="gz-verdict">${z.branch} · ${c.image}</h2>
      <h2>三类能量</h2>
      ${window.ZhiScore.types.map((k,i)=>bar(k,z.votes[k],z.n,color(i),z.votes[k]+'/'+z.n)).join('')}
      <p><b>${runner}</b>　${z.match}</p>
      <h2>时令</h2><p>${c.season}</p><h2>状态／性情</h2><p>${c.state}</p>
      <h2>取象</h2><p>${c.symbol}</p><h2>私下的你</h2>
      ${c.traits.map(t=>`<p>${t}</p>`).join('')}
      <h2>同类对照</h2><p>${c.contrast}</p>${changes(z.branch)}</section>
      <details class="gz-hidden"><summary>拆开看</summary>
      ${z.layers.map(({stem,percent,text},i)=>bar('本中余'[i]+'气',percent,100,color(Math.floor(S.stems.indexOf(stem)/2)),percent+'%')+
        `<p><b>${stem} ${percent}%</b>${text}</p>`).join('')}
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
      <p class="gz-lead">你的月令是${l.month}，${image}。你是${l.name}：${l.card.一句话}</p>
      ${['你擅长的','适合的位置','容易卡住的','同类对照'].map(k=>`<h2>${k}</h2><p>${l.card[k]}</p>`).join('')}
      <p><b>${runner}</b>　${l.match}</p>
      <h2>五类能量</h2>
      ${window.LingScore.types.map((k,i)=>`<div class="gz-bar gz-family"><span>${k}</span>
        <div><i style="background:${color(i)};width:${100*l.votes[k]/8}%"></i></div>${l.votes[k]}/8</div>`).join('')}
      <h2>调候</h2>${climateText(l)}${l.note?`<p>${l.note}</p>`:''}</section>`;
  }

  function hourCard(h,z,ideal,pillar,measured) {
    const data=window.GANZHI_SHI_DATA, c=h.card;
    const note=window.ShiScore.momentNote(h.three);
    const sound=h.name===z.name?`<p>${data.same}</p>`
      :pillar?.nayin?cover(pillar,true):'';
    return `<section><h2 class="gz-part">时辰 · 归宿</h2><small>${perspective(ideal)}</small>
      <h2 class="gz-verdict">${h.title}</h2><h2 class="gz-sub">${h.branch} · ${c.name}　${c.time}</h2>
      ${['景象','状态','你想抵达的'].map(k=>`<p><b>${k}</b>　${c[k]}</p>`).join('')}
      <h2>同刻对照</h2><p>${data.contrast[h.moment]}</p>
      ${changes(h.branch)}
      <h2 class="gz-sub">时柱 · ${h.name}</h2>${measured?'':`<h2>最后别人看到的你</h2>
      <p><b>${h.god}</b>　${data.gods[h.god]}</p><small>${data.note}</small>`}
      ${sound}
      ${h.lu?`<h2>归禄</h2><p>${data.luNote}</p><p>${h.lu}</p>`:''}
      <p><b>${runner}</b>　${h.match}</p>
      <h2>四时能量</h2>${energy(h.four.votes,h.n)}
      <h2>三刻能量</h2>${energy(h.three.votes,h.m)}
      ${note?`<p>${note}</p>`:''}</section>`;
  }

  function gejuCard(j,r,ideal) {
    const data=window.GANZHI_GEJU_DATA;
    const labels=['年干','月干','时干','年支','月令','日支','时支'];
    const branches=[r.nian.branch,r.ling.month,r.zhi.branch,r.shi.branch];
    return `<section><h2 class="gz-part">格局 · 合起来的你</h2><small>${perspective(ideal)}</small>
      <h2 class="gz-verdict">${j.title}</h2>
      ${j.special?`<h2 class="gz-sub">${j.main}</h2>`:''}
      <p class="gz-lead">${j.sentence}</p>
      ${j.special?`<p>${data.special[j.name]}</p>`:''}
      ${Object.entries(j.card).map(([k,v])=>`<h2>${k}</h2><p>${v}</p>`).join('')}
      <h2 class="gz-sub">${j.subTitle}</h2><p>${j.subLine}</p>
      <p>${j.visibility}</p>${j.clarity.map(line=>`<p>${line}</p>`).join('')}
      ${j.kuigang?`<h2>魁罡</h2><p>${data.special.魁罡}</p>`:''}
      <table class="gz-positions"><tbody>
        ${j.positions.map((p,i)=>`<tr><th scope="row">${labels[i]}</th><td>${i<3?'':branches[i-3]}${p.stem}</td><td>${p.god}</td></tr>`).join('')}
      </tbody></table>
      <p>全盘印比 ${j.yb}/8（${j.strength}）</p>
      <small>天干区本五行 ${j.element} ${r.votes[j.element]}/12</small></section>`;
  }

  function overview(c,z,l,h,pillar,n) {
    function cell(id,label,value,note) {
      if (!value) return `<div><small>${label}</small><strong>${L('未答','Unanswered')}</strong></div>`;
      return `<button type="button" data-zone="${id}"><small>${label}</small>
        <strong>${value}</strong><small>${note}</small></button>`;
    }
    return `<div class="gz-overview">
      ${cell('gan',L('日干','Day Stem'),c.name,c.image)}
      ${cell('zhi',L('日支','Day Branch'),z?.branch,z?.card.image)}
      ${cell('ling',L('月令','Month Order'),l?.name,l && L('月令 '+l.month,'Month '+l.month))}
      ${cell('shi',L('时辰','Hour'),h && L(h.branch+'时',h.branch+' hour'),[h?.name,pillar?.nayin].filter(Boolean).join(' · '))}
      ${cell('nian',L('生肖','Zodiac'),n?.animal,n && '年支 '+n.branch)}
    </div>`;
  }

  function scrollZone(view,id) {
    const zone=view.querySelector?.('#gz-zone-'+id);
    if (!zone?.scrollIntoView) return;
    const height=view.ownerDocument?.querySelector('.bar')?.getBoundingClientRect().height;
    if (height) zone.style.setProperty('--gz-bar-height',height+'px');
    zone.scrollIntoView({block:'start'});
  }

  function result(view,ctx,fid) {
    const owner=fid?ctx.friend(fid):ctx.db.me, rec=owner?.results.ganzhi, r=read(rec);
    if (!r) { location.hash=home; return; }
    const c=D.cards[r.day], second=D.cards[r.second];
    const z=r.zhi, l=r.ling, resume=!fid && sectionProgress(ctx,rec);
    const h=r.shi, pillar=r.gan3?.[2].pillar || (h && window.ZhiScore.pillar(window.GANZHI_ZHI_DATA,h.stem,h.branch));
    const resumeLing=!fid && z && sectionProgress(ctx,rec,'ling');
    const resumeShi=!fid && l && sectionProgress(ctx,rec,'shi');
    const n=r.nian, g=r.gan3;
    const j=g && window.GejuScore.evaluate(window.GANZHI_GEJU_DATA,{
      d:r.day,gs:l.stem,ling:l.month,zhi:z.branch,nb:n.branch,sb:h.branch,
      ng:g[0].stem,yg:g[1].stem,sg:g[2].stem
    });
    const resumeNian=!fid && h && sectionProgress(ctx,rec,'nian');
    const resumeGan3=!fid && n && sectionProgress(ctx,rec,'gan3');
    const label=z?(rec.ideal?L('你理想中的日柱','Your ideal Day Pillar'):L('你的日柱','Your Day Pillar'))
      :rec.ideal?L('你理想中的日干','Your ideal Day Stem'):L('你的日干','Your Day Stem');
    const action=(id,retake,again,next)=>fid?'':`<button class="btn${retake?' ghost':''}" id="gz-${id}">${retake?again:next}</button>`;
    const nButton=action('nian',n&&!resumeNian,'重答生肖区','继续答生肖区');
    const gButton=action('gan3',g&&!resumeGan3,'重答三干区','继续答三干区');
    const zButton=action('zhi',z&&!resume,'重答日支区','继续答日支区');
    const lButton=action('ling',l&&!resumeLing,L('重答月令区','Retake Month Order'),L('继续答月令区','Continue to Month Order'));
    const hButton=action('shi',h&&!resumeShi,L('重答时辰区','Retake Hour'),L('继续答时辰区','Continue to Hour'));
    view.innerHTML=page(`<div class="gz-result"><div class="gz-front">${dial(r)}
      <div><small>${esc(owner.name||L('无名氏','Anonymous'))} · ${rec.date}</small>
      <h1><span>${label}</span>${z?z.name:c.name}</h1>
      ${z?`<p>${z.relation.name}</p>`:`<h2>${c.image}</h2><p>${c.line}</p>`}</div></div>
      ${g?pillars(g,z):overview(c,z,l,h,pillar,n)}
      ${j?`<button type="button" id="gz-geju-link">格局：${j.title}</button>`:''}
      ${z?cover(z):''}
      <div class="gz-zone" id="gz-zone-gan">
      <section><h2 class="gz-part">${L('日干 · 外面的你','Day Stem · Your outward self')}</h2>
        <h2 class="gz-verdict">${c.name} · ${c.image}</h2>${z?`<p>${c.line}</p>`:''}${calendar(r.day)}</section>
      <section><h2>${L('五行能量','Five Elements')}</h2>${bars(r)}
      <p>${runner}　<b>${second.name}</b> · ${second.image}</p></section>
      <section><h2>${L('取象','Imagery')}</h2><p>${c.symbol}</p>
      <h2>${L('性格','Traits')}</h2>
      ${c.traits.map(t=>`<p><b>${t.slice(0,t.indexOf('：')+1)}</b>${t.slice(t.indexOf('：')+1)}</p>`).join('')}</section>
      <section><h2>${L('让你舒展的','What helps you thrive')}</h2><p>${c.ease}</p>
      <h2>${L('让你受困的','What holds you back')}</h2><p>${c.trap}</p>
      <h2>${L('同行对照','Same element')}</h2><p>${c.contrast}</p></section>
      ${l?`<section><h2>${L('调候','Seasonal balance')}</h2>${climateText(l,true)}</section>`:''}
      ${!z&&!fid?`<section><h2>日支区 · 关起门以后的你</h2>
        <p>日柱＝日干＋日支</p>${zButton}</section>`:''}
      </div>
      ${z?`<div class="gz-zone" id="gz-zone-zhi">${branchCard(z)}
        ${fid?'':`<div class="btn-row">${zButton}${l?'':lButton}</div>`}</div>`:''}
      ${l?`<div class="gz-zone" id="gz-zone-ling">${monthCard(l)}
        ${fid?'':`<div class="btn-row">${lButton}${h?'':hButton}</div>`}</div>`:''}
      ${h?`<div class="gz-zone" id="gz-zone-shi">${hourCard(h,z,rec.ideal,pillar,g)}
        ${fid?'':`<div class="btn-row">${hButton}${n?'':nButton}</div>`}</div>`:''}
      ${n?`<div class="gz-zone" id="gz-zone-nian">${yearCard(n,z,h,g,rec.ideal)}
        ${fid?'':`<div class="btn-row">${nButton}${g?'':gButton}</div>`}</div>`:''}
      ${g?`<div class="gz-zone" id="gz-zone-gan3">${threeCard(g,rec.ideal)}
        ${fid?'':`<div class="btn-row">${gButton}</div>`}</div>`:''}
      ${j?`<div class="gz-zone" id="gz-zone-geju">${gejuCard(j,r,rec.ideal)}</div>`:
        '<section><small>做完三干区后显示</small></section>'}
      ${l?'':`<section class="gz-later">${L('调候','Seasonal balance')}　${L('做完月令区后显示你在哪个季节','Complete Month Order to see your season.')}</section>`}
      <div class="btn-row">${fid ? `<a class="btn" href="#/friend/${encodeURIComponent(fid)}">${L('好友对照','Compare')}</a>` :
        `<button class="btn" id="gz-share">${L('分享结果图','Share result')}</button>`}
      <a href="#/me">${L('我的档案','My file')}</a><a href="${home}">${L('重新测试','Retake')}</a></div></div>`,z?L('日柱','Day Pillar'):area);
    const gejuLink=j && view.querySelector('#gz-geju-link');
    if (gejuLink) gejuLink.onclick=()=>scrollZone(view,'geju');
    const focus=landing;
    landing=null;
    view.querySelectorAll('[data-zone]').forEach(button=>{
      button.onclick=()=>scrollZone(view,button.dataset.zone);
    });
    if (!fid) {
      if (focus) {
        const part=view.querySelector?.('#gz-zone-'+focus+' .gz-part');
        part?.insertAdjacentHTML?.('beforeend',`<span class="gz-fresh">${L('刚答完','Just completed')}</span>`);
        // 等 app.js 的 finish 同步回顶后再定位。
        const timer=setTimeout(()=>scrollZone(view,focus),0);
        ctx.onLeave(()=>clearTimeout(timer));
      }
      view.querySelector('#gz-share').onclick=()=>ctx.openShare();
      const resumes=[resume,resumeLing,resumeShi,resumeNian,resumeGan3];
      sections.forEach((id,i)=>{
        if (i && !r[sections[i-1]]) return;
        view.querySelector('#gz-'+id).onclick=()=>{
          if (!resumes[i]) {
            const {store,score}=sectionInfo(id);
            const state={version:score.currentVersion??1,base:rec.answers,date:rec.date,ideal:rec.ideal,
              seed:Math.random().toString(36),answers:'',step:0};
            for (const k of sections.slice(0,i)) state[k]=rec[k];
            if (state.shi) state.shiVersion=rec.shiVersion??1;
            ctx.kv.set(store,state);
          }
          location.hash=home+'/'+id;
        };
      });
    }
  }

  PA.register({
    id:'ganzhi', no:'18', title, sub:L('天干区 · 日支区 · 月令区 · 时辰区 · 生肖区 · 三干区','Heavenly Stems · Day Branches · Month Order · Hour · Zodiac · Three Stems'), meta, color:'#365e50', ready:true,
    desc:L('十天干里，哪一个日干最像你？','Which of the ten Heavenly Stems fits you best?'),
    pack, unpack, stamp, share, compare,
    route(view,parts,ctx) {
      if (sections.includes(parts[0])) return quiz(view,ctx,parts[0]);
      if (parts[0]==='quiz') return quiz(view,ctx);
      if (parts[0]==='result') return result(view,ctx,parts[1]);
      intro(view,ctx);
    }
  });
})();
