/* 第十九册 · 高考 */
(function () {
  'use strict';
  const {L} = PA, E = window.GAOKAO_EXAM;
  const {plan,pool,essayOf,prompt,year,area,PREVIEW,LOW,PRAY_COST} = window.GAOKAO_DATA;
  const ESSAY = window.GAOKAO_ESSAY, {STEPS,lay} = ESSAY;
  const {roster,hint,animate,fretter} = window.GAOKAO_PRAY;
  const KEY = 'pa.gaokao.progress', BELL = 'pa.gaokao.bell', FORM = 'pa.gaokao.form', PAST = 'pa.gaokao.past';
  // 草稿期间不上书架，也不给分享入口；上架时改成 false
  const DRAFT = false;
  const LAB = window.GAOKAO_LAB, F = window.GAOKAO_PAPERS, R = window.GAOKAO_RECORD;
  const name = x=>L(x.name,x.en);
  const time = m=>Math.floor(m/60)+':'+String(Math.floor(m%60)).padStart(2,'0');
  const date = x=>L(`${x.date[0]} 月 ${x.date[1]} 日`,`${['June','July'][x.date[0]-6]} ${x.date[1]}`);
  const range = x=>time(x.start)+'—'+time(x.end);
  const title = L('高考','Gaokao');
  const sub = L('福建 2022 到 2024 年 · 上海 2022、2023 年 · 选科自己定','Fujian 2022 to 2024 · Shanghai 2022 and 2023 · Pick your own subjects');
  const desc = L('六科，十八九道当年的原题，加一篇作文。','Six subjects, 18 or 19 original questions and one essay.');
  const letters = 'ABCD';
  let audio, spoken;
  function enableAudio() {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume().catch(()=>{});
    } catch {}
    // 苹果的浏览器要在点击里先出一次声，后面才肯念
    if (window.speechSynthesis && !spoken) {
      spoken = true;
      speechSynthesis.getVoices();
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  }
  // 考场广播：只用本机自带的中文语音，没有就只响铃
  function announce(text) {
    const voice = window.speechSynthesis?.getVoices().find(v=>v.localService && /^zh[-_](CN|Hans)/i.test(v.lang));
    if (!voice) return;
    const u = new SpeechSynthesisUtterance(text);
    Object.assign(u,{voice,lang:voice.lang,rate:.92,volume:1});
    speechSynthesis.speak(u);
  }
  // 叮咚叮咚，比考试铃低，也更响
  function chime() {
    [0,.42,1,1.42].forEach((at,i)=>{
      const t = audio.currentTime+at;
      for (const [k,level] of [[1,.22],[2,.07],[3,.03]]) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.frequency.value = (i%2?523.25:659.25)*k;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.linearRampToValueAtTime(level,t+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.95);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t+1);
      }
    });
  }
  function ring(kind) {
    if (!audio || audio.state!=='running') return;
    if (kind==='low') return chime();
    for (let i=0;i<(kind==='start'?6:16);i++) {
      const t = audio.currentTime+i*.083;
      for (const hz of [1130,1760,2980]) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.linearRampToValueAtTime(.045,t+.003);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.36);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t+.38);
      }
    }
  }

  function route(view,parts,ctx) {
    let s = ctx.kv.get(KEY), bell = ctx.kv.get(BELL)!==false, close, cleanup;
    let form = ctx.kv.get(FORM);
    if (!F.valid(form)) form = {...F.fresh(),name:[...(ctx.db.me.name || '')].slice(0,F.LIMIT).join('')};
    // 查过分就记进档案，之后改志愿跟着更新；重考没查分以前，旧成绩还在
    const file = ()=>{
      if (!s?.seen) return;
      const old = ctx.db.me.results.gaokao, r = R.record(s,ctx.today());
      if (old && old.scores.join()===r.scores.join() && old.combo===r.combo) r.date = old.date;
      if (JSON.stringify(old)!==JSON.stringify(r)) ctx.saveResult('gaokao',r);
    };
    const save = ()=>{ ctx.kv.set(KEY,s); file(); };
    const past = ()=>R.past(ctx.kv.get(PAST));
    const $ = sel=>view.querySelector(sel);
    let speak;
    const sound = kind=>{
      if (!bell) return;
      ring(kind);
      if (kind==='low') speak = setTimeout(()=>announce('距离考试结束还有十五分钟'),2100);
    };
    const stop = ()=>{
      close?.();
      cleanup?.();
      cleanup = close = null;
      clearTimeout(speak);
      if (window.speechSynthesis?.speaking) speechSynthesis.cancel();
      delete document.body.dataset.gk;
    };
    ctx.onLeave(stop);
    // more：另外几个可选的，每项是文字和点了做什么
    function confirm(message,label,ok,cancel=L('取消','Cancel'),more=[]) {
      close = ctx.modal(`<div class="gk"><p>${message}</p><div class="actions">
        <button data-close>${cancel}</button>${more.map(x=>`<button class="other">${x[0]}</button>`).join('')}<button class="primary">${label}</button></div></div>`,(m,hide)=>{
        m.querySelector('[data-close]').focus();
        m.querySelector('.primary').onclick = ()=>{ hide(); ok(); };
        m.querySelectorAll('.other').forEach((b,i)=>{ b.onclick = ()=>{ hide(); more[i][1](); }; });
      });
    }
    function page(html) {
      view.innerHTML = `<div class="gk desk"><section class="notice">${html}</section></div>`;
      window.scrollTo(0,0);
      if ($('.reset')) $('.reset').onclick = reset;
    }
    function reset() {
      confirm(
        s?.seen?L('重新开考会清空这次的作答，分数留在智学网的趋势图里。','Restarting erases your answers. The score stays in your Zhixue trend chart.')
          :L('重新开考会清空这次的作答。','Restarting will erase your answers.'),
        L('重新开考','Restart'),()=>restart());
    }
    // 重考从准考证开始，手续办过就不用再办。复读一年会带着年份来，平常重考还是同一份
    function restart(to=paper(s?.combo).key) {
      F.turn(form,to); ctx.kv.set(FORM,form);
      if (s?.seen) ctx.kv.set(PAST,[...past(),R.record(s,ctx.db.me.results.gaokao?.date || ctx.today())].map(R.pack).slice(-20));
      s = null; ctx.kv.set(KEY,null); location.hash = '#/v/gaokao/papers';
    }
    function enter() {
      if (parts[0]!=='exam') location.hash = '#/v/gaokao/exam';
      else show();
    }
    // 选好了科就只列六场；还没选，把九科的场次都列上
    function timetable() {
      if (s || F.full(form)) return plan(s?s.combo:F.combo(form)).map(x=>[x,name(x)]);
      return pool.filter(x=>x.id!=='ls').sort((a,b)=>a.date[1]-b.date[1] || a.start-b.start)
        .map((x,i)=>[x,x.id==='wl'?L('物理或历史','Physics or History'):name(x)+(i>3?L('（再选）',' (elective)'):'')]);
    }
    function cover() {
      // 考完了，场次表就换成分数
      const done=s?.seen && window.GAOKAO_SCORE.score(s);
      const table=done?`<table class="tally"><thead><tr><th>${L('日期','Date')}</th><th>${L('科目','Subject')}</th><th>${L('得分','Score')}</th></tr></thead>
        <tbody>${plan(s.combo).map((x,i)=>{ const r=done.subjects[i]; return `<tr><td>${date(x)}</td><td>${name(x)}</td><td>${r.absent?L('缺考','Absent'):`<b>${r.scaled}</b> / ${r.full}`}</td></tr>`; }).join('')}</tbody>
        <tfoot><tr><th colspan="2">${L('总分','Total')}${done.boost?L(`（横幅喊了 ${done.boost} 分）`,` (banner +${done.boost})`):''}</th><td><b>${done.total}</b> / ${area(s.combo).most}</td></tr></tfoot></table>`
        :`<table><thead><tr><th>${L('日期','Date')}</th><th>${L('科目','Subject')}</th><th>${L('起止时间','Time')}</th></tr></thead>
        <tbody>${timetable().map(([x,title])=>`<tr><td>${date(x)}</td><td>${title}</td><td>${range(x)}</td></tr>`).join('')}</tbody></table>`;
      page(`<h1>${title}</h1><h2>${sub}</h2>${done?`<p>${window.GAOKAO_RESULT.line(done.total,s.combo,done.core)}</p>`:`<p>${desc}<br>
        ${L('先办一分钟手续，再考六科。考场上的一分钟，在这里是一秒，全程约十分钟。','A minute of paperwork, then six exams. One exam minute takes one second here. Allow about ten minutes.')}
        ${L('','<br>The questions stay in Chinese because this is an original Chinese exam paper.')}</p>`}${table}
        <div class="actions">${s?.seen?'':`<button class="primary">${!s?(form.step==='choose'?L('去报名','Register'):form.step==='ticket'?L('看准考证','View admission ticket'):L('接着办手续','Continue registration')):s.stage==='end'?L('查成绩','Check scores'):L('继续考试','Resume')}</button>`}
        ${s?`<button class="reset">${L('重新开考','Restart')}</button>`:''}<a class="go" href="#/v/gaokao/atlas">${L('考场画像','Exam profiles')}</a></div>${s?.seen?window.GAOKAO_RESULT.trail('',s):''}`);
      if ($('.primary')) $('.primary').onclick = ()=>{ if (!s) { location.hash='#/v/gaokao/papers'; return; } if (bell) enableAudio(); enter(); };
    }
    function show() {
      stop();
      if (E.expire(s,Date.now())) { save(); sound('end'); }
      const subjects = plan(s.combo), x = subjects[s.i];
      if (s.stage==='exam') {
        document.body.dataset.gk = 'exam';
        cleanup = exam(view,s,x,save,sound,confirm,show,bell,ctx);
        return;
      }
      if (s.stage==='end') {
        cleanup = window.GAOKAO_RESULT.show(view,s,ctx,{save,form,again:past().length>0});
        return;
      }
      const paper = area(s.combo).id==='sh' ? '答题纸' : '答题卡';
      const msg = !s.i ? L('请核对准考证，关闭手机。','Check your admission ticket and switch off your phone.')
        : s.sub[s.i-1].early ? L(paper+'已收走。','Your answer sheet has been collected.')
        : L(`考试结束的铃声响了，${paper}已收走。`,'The bell rang. Your answer sheet has been collected.');
      page(`<small>${msg}</small><h1>${name(x)}</h1><h2>${date(x)}　${range(x)}</h2>
        <p>${x.qs.length} ${L('题','questions')}${x.essay?L('加作文',' and an essay'):''}</p>
        <div class="progress" aria-label="${s.i} / 6">${subjects.map((_,i)=>`<i class="${i<s.i?'filled':''}"></i>`).join('')}</div>
        <div class="actions"><button class="primary">${L('开始考试','Start exam')}</button><button class="bell"></button></div>`);
      const label = ()=>$('.bell').textContent = bell?L('铃声：开','Bell on'):L('铃声：关','Bell off');
      label();
      $('.bell').onclick = ()=>{ bell=!bell; if (bell) enableAudio(); ctx.kv.set(BELL,bell); label(); };
      $('.primary').onclick = ()=>{ if (bell) enableAudio(); E.start(s,Date.now()); save(); show(); };
    }
    if (!E.valid(s)) s = null;
    file();
    if (parts[0]==='atlas') window.GAOKAO_TRAITS.show(view,s,past(),ctx,parts[1]);
    else if (parts[0]==='apply' && s?.seen) {
      window.GAOKAO_ADMIT.show(view,s,ctx,{save,reset,restart,confirm,who:form.name});
    } else if (parts[0]==='zhixue' && s?.seen) {
      cleanup = window.GAOKAO_ZHIXUE.show(view,s,ctx,{reset,name,form,past:past(),date:ctx.db.me.results.gaokao?.date || ctx.today()});
    } else if (parts[0]==='papers' && !s) {
      F.show(view,form,ctx,{save:()=>ctx.kv.set(FORM,form),enter:()=>{ s=E.create(F.combo(form)); save(); enter(); }});
    } else if (parts[0]==='papers') {
      location.replace('#/v/gaokao');
    } else if (parts[0]==='result') {
      const friend=parts[1]?ctx.friend(parts[1]):null, r=(friend || ctx.db.me).results.gaokao;
      if (!r || (parts[1] && !friend)) { location.replace(parts[1]?'#/friends':'#/v/gaokao'); return; }
      // 成绩条给朋友看；自己看通知书或成绩单，重考期间才靠它留着上一次的成绩
      if (!friend && s?.seen) { location.replace(R.place(r)?'#/v/gaokao/apply':'#/v/gaokao/exam'); return; }
      const link=(to,text)=>`<a class="button" href="#/${to}">${text}</a>`;
      R.slip(view,r,friend?friend.name:form.name,ctx,friend?link('v/gaokao',L('我也去考','Take it myself'))+link(`friend/${encodeURIComponent(parts[1])}`,L('回朋友的档案','Back to their file')):
        link('v/gaokao',L('回封面','Back to cover'))+link('me',L('回我的档案','Back to my file'))
        +(DRAFT?'':`<button class="send">${L('分享','Share')}</button>`));
      if ($('.send')) $('.send').onclick=()=>ctx.openShare();
    } else if (parts[0]==='apply' || parts[0]==='zhixue') {
      location.replace(s?.stage==='end'?'#/v/gaokao/exam':'#/v/gaokao');
    } else if (parts[0]==='exam') {
      if (!s) { location.replace('#/v/gaokao/papers'); return; }
      show();
    } else {
      if (s && E.expire(s,Date.now())) { save(); sound('end'); }
      cover();
    }
  }

  const clock = `<svg class="clock" viewBox="-23 -23 46 46" role="img">
    <circle r="22" fill="none" stroke="currentColor"/>
    ${Array.from({length:60},(_,i)=>`<path transform="rotate(${6*i})" stroke="currentColor" d="M0 -21v${i%5?1:3}"/>`).join('')}
    <path d="M0 2V-12" stroke="currentColor" stroke-width="2.6"/>
    <path d="M0 2V-17" stroke="currentColor" stroke-width="1.5"/>
    <path d="M0 5V-20" stroke="var(--gk-red)"/><circle r="1.6" fill="currentColor"/></svg>`;
  function question(q,ctx,combo) {
    const head=(q.head || []).map(t=>`<h3>${t}</h3>`).join('');
    if (q.id==='essay') return `<section class="question writing" lang="zh-CN">${head}
      <details ${matchMedia('(max-width:760px)').matches?'':'open'}><summary>${essayOf(combo).no}. 阅读下面的材料，根据要求写作。</summary>${prompt(combo)}</details>
      <div class="work"><div><div class="caption"><span>${L('请在红色方格内作答','Write in the red grid')}</span><span class="count"></span></div>
      <div class="cells" aria-hidden="true"></div><div class="line800">▲ 800 ${L('字','characters')}</div></div>
      <div><nav class="steps" aria-label="${L('写作步骤','Essay steps')}"></nav><div class="opt"></div></div></div></section>`;
    let n=0;
    // 数字和单位、算式中间不断行
    const tie = t=>t.replace(/ (?=[≈−+=≤]|km\b|kg|mol|[msgJL](?=[ ，。/<]|$))/g,'\u00a0').replace(/([≈−+=≤]) /g,'$1\u00a0');
    const text = tie(q.q);
    const stem = q.type!=='blank'?text:text.replace(/(“?)_{8}([，”。]*)/g,(_,l,r)=>`<span class="nb">${l}<input aria-label="第 ${++n} 空" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${r}</span>`);
    const size = q.o && Math.max(...q.o.map(t=>[...t.replace(/<[^>]*>/g,'').replace(/&lt;/g,'<')].reduce((n,c)=>n+(c>'\u2fff'?1:.5),0)));
    // 自绘的示意图由可拖图代替，其余原卷图照放
    const lab=LAB.html(q.id,L), fig=!['pyramid','swap','trna'].includes(q.fig) && q.fig;
    return `<section class="question">${head}${q.material?`<div class="material">${q.material}</div>`:''}
      <div class="stem"><b class="number">${q.no}${q.no.endsWith('）')?'':'.'}</b>${stem}</div>
      ${fig?window.GAOKAO_FIGURE(fig,ctx):''}${lab?`<div class="figure">${lab}</div>`:''}
      ${q.o?`<div class="choices ${size<=5.5?'short':size<=12?'medium':''}">${q.o.map((t,i)=>`<button data-id="${q.id}" data-v="${i}"><span>${letters[i]}．</span><span>${tie(t)}</span></button>`).join('')}</div>`:''}
      <div class="prayer"><button hidden></button></div></section>`;
  }
  // 福建叫答题卡，上海叫答题纸
  function sheet(qs,sh) {
    return `<aside class="sheet${sh?' sh':''}"><strong>${L(sh?'答题纸':'答题卡','Answer sheet')}</strong>
      <small>${L('按住来回涂满才算','Hold and scribble to fill')}</small>
      <nav>${qs.map((q,i)=>`<button data-jump="${i}">${q.no}</button>`).join('')}</nav>
      ${qs.map((q,i)=>`<div class="line"><div class="tip" role="status"></div><button data-jump="${i}">${q.no}</button>
        ${q.o?q.o.map((_,j)=>`<button data-id="${q.id}" data-v="${j}" aria-label="${q.no} ${letters[j]}"><b>${letters[j]}<canvas aria-hidden="true"></canvas></b></button>`).join(''):'<span></span>'}</div>`).join('')}</aside>`;
  }

  function card(buttons,s,listen,commit) {
    let active, hold, hint, box;
    function stop() {
      clearTimeout(hold);
      active=null;
    }
    function hide() {
      clearTimeout(hint);
      if (box) box.textContent='';
    }
    function note(b,text) {
      hide();
      box=b.closest('.line').querySelector('.tip');
      box.style.setProperty('--cell',(b.offsetLeft+b.offsetWidth/2)+'px');
      box.textContent=text;
      hint=setTimeout(hide,2000);
    }
    listen(window,'blur',stop);
    for (const b of buttons) {
      const id=b.dataset.id, v=+b.dataset.v, canvas=b.querySelector('canvas');
      const ctx=canvas.getContext('2d'), h=Math.ceil(30*window.devicePixelRatio);
      canvas.width=2*h;
      canvas.height=h;
      ctx.scale(h,h);
      ctx.lineWidth=.54;
      ctx.lineCap='round';
      ctx.strokeStyle='#353331';
      const grid=new Uint8Array(72);
      function paint() {
        grid.fill(0);
        ctx.clearRect(0,0,2,1);
        if (b.getAttribute('aria-pressed')!=='true') return;
        ctx.globalCompositeOperation='source-over';
        ctx.fillStyle='#302e2c';
        ctx.fillRect(0,0,2,1);
        ctx.fillStyle='rgba(255,255,255,.13)';
        for (let i=0;i<240;i++) ctx.fillRect(Math.random()*2,Math.random(),.06,.02);
      }
      paint();
      function ready() {
        if (active || b.disabled || document.querySelector('.modal') || E.timing(s,Date.now()).phase!=='write') return false;
        hide();
        const old=s.ans[id];
        if (typeof old!=='number' || old===v) return true;
        note(b,L(`先擦掉 ${letters[old]}`,`Erase ${letters[old]} first`));
        return false;
      }
      function toggle() {
        stop();
        if (commit(id,v)) paint();
      }
      function stroke(e) {
        const {rect,prev,erase}=active;
        const x=Math.max(0,Math.min(2,2*(e.clientX-rect.left)/rect.width));
        const y=Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height));
        const p={x,y}, a=prev || p;
        if (prev && x===a.x && y===a.y) return;
        if (prev) active.moved=true;
        active.prev=p;
        ctx.globalCompositeOperation=erase?'destination-out':'source-over';
        ctx.beginPath();
        if (prev) {
          ctx.moveTo(a.x,a.y);
          ctx.lineTo(x,y);
          ctx.stroke();
        } else {
          ctx.arc(x,y,.27,0,2*Math.PI);
          ctx.fillStyle=ctx.strokeStyle;
          ctx.fill();
        }
        const result=E.sweep(grid,a,p,erase);
        grid.set(result.grid);
        if (result.full) toggle();
      }
      const filled=()=>b.getAttribute('aria-pressed')==='true';
      const owns=e=>active?.b===b && active.pointer===e.pointerId;
      b.onpointerdown=e=>{
        if (!e.isPrimary || e.button!==0 || !ready()) return;
        b.setPointerCapture(e.pointerId);
        active={b,pointer:e.pointerId,rect:canvas.getBoundingClientRect(),erase:filled()};
        stroke(e);
      };
      b.onpointermove=e=>{
        if (!owns(e)) return;
        if (!(e.buttons&1)) return stop();
        for (const p of e.getCoalescedEvents?.() || []) {
          stroke(p);
          if (!active) return;
        }
        stroke(e);
      };
      b.onpointerup=e=>{
        if (!owns(e)) return;
        stroke(e);
        if (active && !active.moved) note(b,L('按住来回涂满','Hold and scribble to fill'));
        stop();
      };
      b.onpointercancel=b.onlostpointercapture=e=>{ if (owns(e)) stop(); };
      let pressing=false;
      b.onkeydown=e=>{
        if (e.key!=='Enter' && e.key!==' ') return;
        e.preventDefault();
        pressing=true;
        if (e.repeat || !ready()) return;
        active={b,key:e.key};
        hold=setTimeout(toggle,filled()?400:800);
      };
      b.onkeyup=e=>{
        if (e.key!=='Enter' && e.key!==' ') return;
        e.preventDefault();
        pressing=false;
        if (active?.b===b && active.key===e.key) stop();
      };
      b.onblur=()=>{ pressing=false; if (active?.b===b && active.key) stop(); };
      // 原生按键已阻止默认激活，只接收辅助技术的独立点击。
      b.onclick=e=>{
        e.stopPropagation();
        if (!pressing && !e.detail && !e.pointerType && ready()) toggle();
      };
    }
    return ()=>{ stop(); hide(); };
  }

  function solution(q) {
    if (q.type==='blank') return q.a.join('，');
    if (q.type==='multi') return q.a.map(i=>letters[i]).join('、');
    return letters[q.a]+'．'+q.o[q.a];
  }
  function textbook(q,p,fresh) {
    const label={sx8:'球内正四棱锥的体积随侧棱长变化',dl7:'正午太阳高度随日期变化'}[q.id];
    return `<div class="textbook${fresh?' turn':''}" lang="zh-CN">
      <h3 tabindex="-1">人物介绍</h3>
      <div class="bio"><figure><div class="portrait">${p.name}</div><figcaption>${p.cap}</figcaption></figure>
      <div><strong>${p.name}</strong><div class="years">${p.years}</div>${p.intro}</div></div>
      <p class="hint">${q.hint || hint[q.id]}</p>
      ${label?`<svg viewBox="0 0 350 160" role="img" aria-label="${label}"></svg>`:''}
      <div class="reveal" role="status"></div></div>`;
  }
  function exam(view,s,x,save,sound,confirm,show,bell,ctx) {
    const qs=x.essay?[...x.qs,{id:'essay',no:essayOf(s.combo).no,head:essayOf(s.combo).head}]:x.qs;
    const national=['yw','sx','yy'].includes(x.id), sh=area(s.combo).id==='sh', {P}=ESSAY.of(s.combo), blank=x.qs.find(q=>q.type==='blank')?.id;
    view.innerHTML = `<div class="gk desk"><header class="top"><b>${name(x)}</b>
      <div>${clock} ${time(x.end)} ${L('收卷','finish')}</div><button class="primary">${L('交卷','Submit')}</button>
      <div class="broadcast" role="status"></div></header>
      <div class="room"><article lang="zh-CN">
      <h1>${national?year(s.combo)+' 年普通高等学校招生全国统一考试'+(sh?'　上海':''):sh?`${year(s.combo)} 年上海市普通高中学业水平等级性考试`:`福建省 ${year(s.combo)} 年普通高中学业水平选择性考试`}</h1>
      <h2>${[...(x.title || x.name)].join('　')}</h2>
      <p class="instructions">${sh?'考生注意：选择题用 2B 铅笔在答题纸上把选中的格子涂满。要改动，先用橡皮擦干净，再涂别的。在试卷上作答一律不算分。本卷从原卷中抽题，题号照原卷，得分按抽到的题折算。</p>':`注意事项：选出答案后，用铅笔把答题卡上对应题目的答案标号涂黑。如需改动，用橡皮擦干净后，再选涂其他答案标号。本卷从原卷中抽题，题号照原卷，得分按抽到的题折算。</p>`}
      ${qs.map(q=>question(q,ctx,s.combo)).join('')}<footer>第 1 页（共 1 页）</footer></article>${sheet(qs,sh)}</div></div>`;
    window.scrollTo(0,0);
    const $=sel=>view.querySelector(sel), all=sel=>[...view.querySelectorAll(sel)];
    const sections=all('.question'), rows=all('.line'), inputs=all('input'), buttons=all('[data-v]');
    const small=matchMedia('(max-width:760px)');
    const controller=new AbortController();
    const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
    let current=0, step=s.essay.indexOf(''), locked=true, lastMinute, previous;
    let last=Date.now(), saved=last, visible=!document.hidden, stopped=false;
    const persist=()=>{ save(); saved=Date.now(); };
    function dwell(now) {
      const until=s.t0+1000*(PREVIEW+x.end-x.start-s.pen);
      const ms=Math.max(0,Math.min(until,now)-last);
      if (visible && ms) {
        E.record(s,qs[current].id).ms+=ms;
        x.qs.forEach((q,i)=>{ if (onScreen(i)) { const a=E.record(s,q.id); a.see=(a.see || 0)+ms; } });
      }
      last=now;
    }
    // 题干和选项露出一大半，或者占了半屏，就算在看。
    function onScreen(i) {
      const a=sections[i].getBoundingClientRect().top, b=slots[i].getBoundingClientRect().top;
      const seen=Math.min(b,innerHeight)-Math.max(a,90);
      return seen>0 && seen>=Math.min(b-a,innerHeight-90)*.6;
    }
    const people=roster[x.id], slots=all('.prayer'), animations=[];
    const portraits=people.map(p=>{
      const img=new Image(148,188);
      img.alt=p.name;
      img.src=ctx.asset('assets/img/gaokao/'+p.id+'.webp');
      return img;
    });
    let paidUntil=0, wasLow=false;
    function openBook(q,i,fresh) {
      const slot=slots[i], {who,n}=s.pray[q.id];
      if (!slot.querySelector('.textbook')) {
        slot.innerHTML=textbook(q,people[who],fresh);
        const box=slot.querySelector('.portrait'), img=portraits[who].cloneNode();
        const insert=()=>box.replaceChildren(img);
        if (img.complete && img.naturalWidth) insert();
        else listen(img,'load',insert);
        const svg=slot.querySelector('svg');
        if (svg) animations.push(animate(svg,q.id));
        if (fresh) slot.querySelector('h3').focus({preventScroll:true});
      }
      slot.querySelector('.reveal').innerHTML=n===2?`<span>${solution(q)}</span>`:
        `<button>${L('再求一次，直接看答案（这题得分减半）','Ask again for the answer (half credit)')}</button>`;
      if (fresh) {
        slot.scrollIntoView({block:'nearest'});
        if (n===2) slot.querySelector('.reveal').scrollIntoView({block:'nearest'});
      }
    }
    function offers(now,left) {
      const person=people[E.nextWho(s)].name;
      x.qs.forEach((q,i)=>{
        if (s.pray[q.id]) return;
        const b=slots[i].firstElementChild;
        b.hidden=!E.waited(s,q.id);
        if (b.hidden) return;
        b.disabled=!E.canPray(s,q.id,now);
        const text=left<=PRAY_COST?L('来不及祈请了','Too late to ask'):
          (s.log[q.id].fret?L('坐不住了？','Restless? '):'')+L(`祈请${person}（用去五分钟）`,`Ask ${person} (five minutes)`);
        if (b.textContent!==text) b.textContent=text;
      });
    }
    x.qs.forEach((q,i)=>{
      if (s.pray[q.id]) openBook(q,i,false);
      slots[i].onclick=e=>{
        if (stopped || !e.target.closest('button')) return;
        const now=Date.now();
        dwell(now);
        if (!E.pray(s,q.id,now)) return tick();
        persist();
        const first=s.pray[q.id].n===1;
        if (first) paidUntil=now+2000;
        tick(first);
        if (!stopped) openBook(q,i,true);
      };
    });
    const mood=fretter();
    // 这题已经求过，就轮到屏幕上下一道没求过的。
    const upset=yes=>{
      const q=s.pray[qs[current].id]?x.qs.find((q,i)=>!s.pray[q.id] && onScreen(i)):qs[current];
      if (yes && q && E.fret(s,q.id,Date.now())) persist();
    };
    function refresh() {
      buttons.forEach(b=>{
        const a=(b.closest('.sheet')?s.ans:s.mark)[b.dataset.id], v=+b.dataset.v;
        b.setAttribute('aria-pressed',Array.isArray(a)?a.includes(v):a===v);
      });
      rows.forEach((row,i)=>{
        const q=qs[i], written=E.done(s,q);
        if (!q.o) row.querySelector('span').textContent=q.id==='essay'?s.essay.filter(Boolean).length+'／5':
          written?L('已写','Written'):L('未写','Blank');
      });
      all('[data-jump]').forEach(b=>{
        const q=qs[+b.dataset.jump];
        b.classList.toggle('filled',q.id==='essay'?s.essay.every(Boolean):E.done(s,q));
      });
      $('.sheet small').classList.toggle('first',!s.i && current===qs.findIndex(q=>q.o) && !E.done(s,qs[current]));
    }
    function read() {
      let i=0;
      const line=Math.max(95,Math.min(innerHeight*.35,150));
      sections.forEach((el,j)=>{ if (el.getBoundingClientRect().top<=line) i=j; });
      upset(mood.scroll(scrollY,Date.now()));
      if (current!==i) {
        dwell(Date.now());
        stopCard();
        current=i;
        refresh();
      }
      rows.forEach((el,j)=>el.classList.toggle('current',j===i));
      all('[data-jump]').forEach(b=>b.setAttribute('aria-current',+b.dataset.jump===i));
    }
    function jump(i) {
      if (!sections[i]) return;
      sections[i].scrollIntoView({block:'start'});
      read();
    }
    function choose(id,v) {
      const q=qs.find(q=>q.id===id);
      if (stopped || !(q.o?E.mark(s,id,v,Date.now()):E.answer(s,id,v,Date.now(),step))) return;
      persist();
      if (q.o) upset(mood.change(id,q.type==='multi',Date.now()));
      if (id==='essay') {
        const fresh=step;
        step=s.essay.indexOf('');
        paper(fresh);
        panel();
      }
      refresh();
    }
    function paper(fresh=-1) {
      const n=small.matches?18:20, box=$('.cells');
      box.style.setProperty('--n',n);
      box.innerHTML=P.map((o,i)=>{
        const a=s.essay[i]?lay(o[s.essay[i]].t,n,!i):[];
        while (a.length<(i?3:1)*n) a.push({c:''});
        return a.map((v,j)=>`<i class="${v.c && i===fresh?'w':''}${v.p?' two':''}${i===step?' now':''}"${v.c && i===fresh?` style="animation-delay:${j*22}ms"`:''}>${v.c}${v.p?`<u${'，。、'.includes(v.p)?'':' class="mid"'}>${v.p}</u>`:''}</i>`).join('');
      }).join('');
      $('.count').textContent=L('每段只誊开头　约 ','Excerpts only · ~')+s.essay.slice(1).filter(Boolean).length*205+L(' 字',' chars');
    }
    function panel() {
      $('.steps').innerHTML=STEPS.map((t,i)=>`<button data-step="${i}" class="${i===step?'on':s.essay[i]?'ok':''}"
        ${s.essay[i]||i===s.essay.indexOf('')?'':'disabled'} ${i===step?'aria-current="step"':''}>${L(t,['Title','Start','Example','Self','End'][i])}</button>`).join('');
      $('.opt').innerHTML=step<0?`<div class="complete">${L('写完了。上面五步都可以点回去改。','Done. Select any step above to revise it.')}
        <br><button class="primary" data-submit>${L('交卷','Submit')}</button></div>`:
        s.essayOrd[step].map((k,j)=>`<button data-pick="${k}" aria-pressed="${s.essay[step]===k}" ${locked?'disabled':''}>
          <b>${letters[j]}</b><span>${step?P[step][k].t:`《${P[0][k].t}》`}</span></button>`).join('');
    }
    // 诸葛亮像两旁的题诗，跟着填空一起变
    const verses=all('.verse'), inscribe=()=>verses.forEach((el,i)=>{ el.textContent=[...(s.ans[blank]?.[1-i] || '').replace(/[\s\p{P}]/gu,'')].slice(0,9).join(''); });
    inscribe();
    if (x.essay) {
      paper();
      panel();
      listen(small,'change',()=>paper());
      inputs.forEach((el,i)=>{
        el.value=s.ans[blank]?.[i] || '';
        let composing=false;
        function commit() {
          const pair=(s.ans[blank] || ['','']).slice();
          pair[i]=el.value;
          choose(blank,pair);
          inscribe();
        }
        // 输入法事件只能用 addEventListener 接，没有对应的 on 属性。
        el.addEventListener('compositionstart',()=>{ composing=true; });
        el.addEventListener('compositionend',()=>{ composing=false; commit(); });
        el.addEventListener('input',e=>{ if (!composing && !e.isComposing) commit(); });
        el.addEventListener('blur',()=>{ composing=false; commit(); });
      });
    }
    all('.lab').forEach(svg=>animations.push(LAB.mount(svg,()=>!stopped && E.timing(s,Date.now()).phase==='write',ctx.fx==='none')));
    refresh();
    const stopCard=card(all('.sheet [data-v]'),s,listen,(id,v)=>{
      if (stopped || !E.answer(s,id,v,Date.now())) return false;
      persist();
      refresh();
      return true;
    });
    $('.desk').onclick=e=>{
      const b=e.target.closest('button');
      if (!b && !e.target.closest('input,summary,.lab,.sheet')) upset(mood.tap(Date.now()));
      if (!b || b.disabled) return;
      const {id,v,jump:to,step:i,pick}=b.dataset;
      if (id && b.closest('.choices')) choose(id,+v);
      else if (to!==undefined) jump(+to);
      else if (i!==undefined) { step=+i; paper(); panel(); }
      else if (pick) choose('essay',pick);
      else if (b.hasAttribute('data-submit')) $('.top button').click();
    };
    listen(document,'keydown',e=>{
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,[contenteditable]') || document.querySelector('.modal')) return;
      const k=e.key.toUpperCase(), q=qs[current];
      const j=['1','2','3','4'].includes(k)?+k-1:letters.split('').indexOf(k);
      if (['ARROWUP','K','ARROWDOWN','J'].includes(k)) jump(current+(['J','ARROWDOWN'].includes(k)?1:-1));
      else if (j>=0 && !e.repeat && q.o) choose(q.id,j);
      else if (j>=0 && j<3 && !e.repeat && q.id==='essay' && step>=0) choose('essay',s.essayOrd[step][j]);
      else return;
      e.preventDefault();
    });
    function finish() {
      if (stopped) return;
      const now=Date.now();
      dwell(now);
      if (!E.submit(s,now)) return;
      stopped=true;
      persist();
      sound('end');
      show();
    }
    $('.top button').onclick=()=>{
      if (document.querySelector('.modal')) return;
      stopCard();
      const n=E.blankCount(s,s.i), m=E.loose(s,s.i);
      confirm((n?L(`还有 ${n} 题没涂。`,`${n} unanswered. `):'')+
        (m?L(`其中 ${m} 题圈了，没涂卡。`,`${m} circled but not filled. `):'')+L('交了就不能再改。','You cannot change your answers after submitting.'),
        L('交卷','Submit'),finish,L('再检查一下','Check again'));
    };
    // 倒数每秒都变，不让读屏软件一直念
    const count=document.createElement('b');
    count.setAttribute('aria-hidden','true');
    const face=$('.clock'), hands=[...face.querySelectorAll('path')].slice(-3), msg=$('.broadcast');
    function tick(paid=false) {
      if (stopped) return;
      const now=Date.now(), {phase,left,minute}=E.timing(s,now);
      if (phase==='over') return finish();
      const m=Math.floor(minute);
      if (lastMinute!==m) {
        // 保留整圈角度，跨过整点也顺时针拨针。
        [minute/2,m*6,(m-x.start+PREVIEW)*6].forEach((angle,i)=>{
          const hand=hands[i], from=hand.style.transform;
          hand.style.transform=`rotate(${angle}deg)`;
          if (paid && from && ctx.fx!=='none') hand.animate(
            [{transform:from},{transform:hand.style.transform}],{duration:600,easing:'ease-out'});
        });
        face.setAttribute('aria-label',time(m));
        lastMinute=m;
      }
      const preview=phase==='preview', low=!preview && left<=LOW;
      if (low && !wasLow) {
        paidUntil=0;
        if (previous!==undefined) { sound('low'); navigator.vibrate?.([180,120,180]); }
      }
      wasLow=low;
      const status=preview?'preview':now<paidUntil?'paid':low?'low':minute<x.start+2?'start':'';
      if (status!==previous) {
        if (previous==='preview' && !low) sound('start');
        msg.classList.toggle('low',low);
        msg.textContent=preview?L('提前五分钟发卷，铃响后才能作答','Read only. Wait for the bell to start.'):
          status==='paid'?L('祈请用去五分钟','Five exam minutes used for help'):
          low?L('距离考试结束还有十五分钟','Fifteen exam minutes remaining')+'　':
          status==='start'?L('开始作答','Begin writing'):'';
        if (status==='low') msg.append(count);
        locked=preview;
        $('.desk').classList.toggle('preview',preview);
        [...inputs,...buttons,$('.top button'),...all('[data-pick]')].forEach(b=>b.disabled=locked);
        previous=status;
      }
      if (low) {
        const t=L(`剩 ${Math.ceil(left)} 分`,`${Math.ceil(left)} left`);
        if (count.textContent!==t) count.textContent=t;
      }
      dwell(now);
      if (!preview) offers(now,left);
      if (visible && now-saved>=2000) persist();
    }
    function visibility() {
      const now=Date.now();
      dwell(now);
      visible=!document.hidden;
      if (!visible) { stopCard(); persist(); }
      tick();
    }
    // 刷新会丢失音频上下文，等第一次手势恢复。
    if (bell && !audio) {
      const wake=()=>{ if (!audio || audio.state==='suspended') enableAudio(); };
      listen(document,'pointerdown',wake);
      listen(document,'keydown',wake);
    }
    listen(window,'scroll',read);
    listen(document,'pointermove',e=>{
      if (e.pointerType==='mouse' && !e.buttons) upset(mood.move(e.clientX,e.clientY,Date.now()));
    });
    listen(window,'resize',read);
    listen(window,'pageshow',visibility);
    listen(document,'visibilitychange',visibility);
    read();
    const timer=setInterval(tick,100);
    queueMicrotask(tick);
    return ()=>{
      stopCard();
      clearInterval(timer);
      controller.abort();
      animations.forEach(stop=>stop());
      if (!stopped) { dwell(Date.now()); persist(); }
      stopped=true;
    };
  }
  PA.register({
    id:'gaokao', no:'19', title, sub:L('福建 2022 到 2024 · 上海 2022、2023','Fujian 2022–2024 · Shanghai 2022–2023'), desc, meta:L('六科 · 约十分钟','Six subjects · About ten minutes'),
    color:'#c8233b', ready:true, draft:DRAFT, route,
    pack:R.pack, unpack:R.unpack, stamp:R.stamp, share:R.share, compare:R.compare
  });
})();
