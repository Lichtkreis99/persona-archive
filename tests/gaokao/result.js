/* 高考册 · 考试院查分页、红横幅、排名与等级 */
(function () {
  'use strict';
  const {people,cut:CUT}=typeof window==='undefined'?require('./schools.js'):window.GAOKAO_SCHOOLS;
  const {area}=typeof window==='undefined'?require('./data.js'):window.GAOKAO_DATA, shanghai=combo=>area(combo).id==='sh';
  // combo 是选科组合，不写就是物化地；历史组有自己的一分一段表
  const history=combo=>!!combo && combo.startsWith('ls');
  function rank(n,combo) {
    const {top,counts,most,low}=people(combo);
    return n>=top?most:n<low?'':Math.max(most,counts[top-1-n]+1);
  }
  // 等级按福建赋分的比例切：A 前 15%，B 35%，C 35%，D 13%，E 2%。at 是从最低分往上数的位置，0 到 1
  const BANDS=[['E',.02],['D',.13],['C',.35],['B',.35],['A',.15]];
  // 上海等级考分十一级：A 档合起来 15%，B、C 两档各 30%，D 档 20%，E 5%
  const SH_BANDS=[['E',.05],['D',.2],['C',.3],['B',.3],['A',.15]], bands=combo=>shanghai(combo)?SH_BANDS:BANDS;
  function band(n,combo) {
    const r=rank(n,combo), at=r===''?0:1-r/people(combo).counts.at(-1), BANDS=bands(combo);
    let low=0, i=0;
    while (i<4 && at>=low+BANDS[i][1]-1e-9) low+=BANDS[i++][1];
    // level：等级图上的高度，每一等占一格
    return {grade:BANDS[i][0],at,level:i+Math.min(1,Math.max(0,(at-low)/BANDS[i][1]))};
  }
  const middle=combo=>{ let n=people(combo).low; while (rank(n,combo)>people(combo).counts.at(-1)/2) n++; return n; };
  const MIDDLE=middle();
  if (typeof window==='undefined') { module.exports={rank,band,BANDS,bands,MIDDLE,middle,CUT}; return; }
  const {L}=PA, {plan,year,electives}=window.GAOKAO_DATA, {grade}=window.GAOKAO_SCORE;
  // core 是语数外三门的分，只有上海要看
  function line(n,combo,core) {
    const cut=CUT(combo);
    if (shanghai(combo)) return n>=cut?L(`上海本科线 ${cut} 分，`,`Shanghai undergraduate cutoff: ${cut}. `)+(n===cut?L('正好够到','You met it exactly.'):L(`高出 ${n-cut} 分`,`You are ${n-cut} above it.`))
      :L(`离上海本科线 ${cut} 分还差 ${cut-n} 分。专科只看语数外，你三门 ${core} 分`,`You are ${cut-n} short of the Shanghai undergraduate cutoff of ${cut}. Junior colleges look only at Chinese, Maths and English: you have ${core}.`);
    if (n>=cut) return L(`${history(combo)?'历史':'物理'}类本科线 ${cut} 分，`,`${history(combo)?'History':'Physics'} track undergraduate cutoff: ${cut}. `)+
      (n===cut?L('正好够到','You met it exactly.'):L(`高出 ${n-cut} 分`,`You are ${n-cut} above it.`));
    if (n>=220) return L(`专科线 220 分，高出 ${n-220} 分`,`Junior college cutoff: 220. You are ${n-220} above it.`);
    return L(`离专科线 220 分还差 ${220-n} 分。这次先当作热身。`,
      `You are ${220-n} short of the junior college cutoff of 220. Think of this as a warm-up.`);
  }
  const seal=`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">
    <g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="47" stroke-width="3"/>
    <circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="22"/>
    <path d="M37 42h10l4 4h12v14H37zM40 50h20M40 54h20" stroke-width="2"/></g>
    ${[...'人格档案馆'].map((c,i)=>`<text x="50" y="24" text-anchor="middle" transform="rotate(${i*36-72} 50 50)">${c}</text>`).join('')}
    <path d="M25 71Q50 94 75 71" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
  // 智学网的猫头鹰，照应用图标描的，去掉了下面的「学生」
  const owl=`<svg class="owl" viewBox="0 0 990 990" aria-hidden="true"><g transform="translate(4 115)"><path fill="#54bcac" d="M492 245C440 205 370 180 300 180C240 180 190 200 143 228Q150 262 168 288C128 325 105 380 105 435C105 560 205 656 330 656C370 656 405 645 437 625C450 645 470 660 492 667C514 660 534 645 547 625C579 645 614 656 654 656C779 656 879 560 879 435C879 380 856 325 816 288Q834 262 841 228C794 200 744 180 684 180C614 180 544 205 492 245ZM485 190C481 150 446 124 424 124C396 124 394 160 420 168C446 174 472 166 485 190ZM502 188C506 130 552 94 587 94C628 94 632 152 598 159C568 164 526 158 502 188Z"/><circle cx="342" cy="438" r="163" fill="#fff"/><circle cx="642" cy="438" r="163" fill="#fff"/><circle cx="358" cy="439" r="36" fill="#464646"/><circle cx="624" cy="439" r="36" fill="#464646"/></g></svg>`;
  // 考试院那页的底纹：圆章是正的，字斜着压在右下，铺得很密
  const watermark=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="150" height="128">
    <g opacity=".11"><g transform="translate(10 6) scale(.7)">${seal}</g>
    <text transform="translate(8 122) rotate(-27)" font-family="sans-serif" font-weight="bold" font-size="16" letter-spacing="1.5">人格档案馆模拟</text></g></svg>`);
  // 官网成绩单按语数外、首选、再选排，考试是首选科目先考，外语在后
  const order=combo=>{ if (shanghai(combo)) return ['yw','sx','yy',...electives(combo).match(/../g)]; const [a,b,c,d,...rest]=plan(combo).map(x=>x.id); return [a,b,d,c,...rest]; };
  const SHORT={yw:'Chn',sx:'Math',yy:'Eng',wl:'Phys',ls:'Hist',hx:'Chem',dl:'Geog',zz:'Pol',sw:'Bio'};
  // 科类和再选科目怎么写，各页共用
  const track=combo=>shanghai(combo)?L('不分科类','No tracks'):history(combo)?L('历史科目组','History'):L('物理科目组','Physics');
  const full=x=>x.id==='zz'?x.title:x.name;
  const extra=combo=>(shanghai(combo)?order(combo).slice(3).map(id=>plan(combo).find(x=>x.id===id)):plan(combo).slice(4)).map(x=>L(full(x),x.en)).join(L('、',', '));
  // 上海的查分页：考试院那一页是蓝字白底的小表，三门统考和等级考分两张查，没有总分、排名和防伪码。
  // 抬头换成馆名，方章也是馆里自己的字。总分和位次是馆里算了添在最下面的
  const ticket=(form,Y)=>`${Y-2000}0019${String(form.seat).padStart(2,'0')}`;
  const brand=`<p class="brand"><img src="assets/img/icon.svg" alt="" width="52" height="52"><span>${'人格档案馆'}<small>PERSONALITY ARCHIVES</small></span></p>`;
  const chop=`<svg class="chop" viewBox="0 0 76 116" aria-hidden="true"><rect x="2" y="2" width="72" height="112" rx="9"/>${['人格档案馆','模拟查分用','不是真的章'].map((t,i)=>[...t].map((c,k)=>`<text x="${61-i*23}" y="${24+k*21}" text-anchor="middle">${c}</text>`).join('')).join('')}</svg>`;
  const unified=Y=>L(`${Y}年上海市普通高校招生<wbr>统一文化考试成绩查询`,`${Y} Shanghai Gaokao Results`);
  function shTranscript(results,total,form,who,combo) {
    const Y=year(combo), list=order(combo).map(id=>results.find(x=>x.id===id)), {counts,top,low}=people(combo);
    const boost=total-results.reduce((n,x)=>n+x.scaled,0), {most}=area(combo), NOTE=L('成绩说明','Score notes');
    const score=(x,lv)=>`<span class="score" hidden>${x.absent?L('缺考','Abs'):`<b>${x.scaled}</b>${lv?`<i class="lv">${grade(x.scaled)}</i>`:''}`}</span>`;
    const table=cells=>`<table class="slip"><thead><tr>${cells.map(c=>`<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody><tr>${cells.map(c=>`<td>${c[1]}</td>`).join('')}</tr></tbody></table>`;
    const id=`<p class="id"><span>${L('姓名：','Name: ')}${who}</span><span>${L('准考证号：','Exam No.: ')}${ticket(form,Y)}</span></p>`;
    return `${brand}<section><h1>${unified(Y)}</h1>${id}
      ${table([...list.slice(0,3).map(x=>[x.id==='yy'?L(`外语<small>(${Y===2022?7:6}月)</small>`,'Eng'):L(x.name,SHORT[x.id]),score(x)]),[L('附加分','Bonus'),`<span class="bonus">${boost}</span>`]])}
      <div class="foot"><p>${L('注：考生成绩以收到的成绩通知单为准。这一张收不到。','Note: the mailed score notice prevails. This one never comes.')}</p>${chop}</div></section>
      <section><h1>${L(`${Y}年上海市普通高中学业水平<wbr>等级性考试成绩查询`,`${Y} Shanghai Level Examination Results`)}</h1>
      ${table(list.slice(3).map(x=>[L(x.name,SHORT[x.id]),score(x,true)]))}</section>
      <p class="sums"><span>${L('总分','Total')}<b class="sum" hidden>0</b></span><span>${L('位次','Rank')}<b class="rank" hidden>${rank(total,combo)}</b></span></p>
      <div class="verify"><a href="#gk-notes">${L(`点击此处查看《${NOTE}》`,`View the ${NOTE}`)}</a></div>
      <p class="leave"><a class="exit" href="#/v/gaokao">${L('退出','Exit')}</a></p>
      <fieldset id="gk-notes" tabindex="-1"><legend>${NOTE}${L('如下：',':')}</legend>
        <p>1. ${L(`满分 ${most} 分：语文、数学、外语各 150 分，三门等级考各 70 分。等级考按名次分成十一级，A+ 是 70 分，每低一级少 3 分，E 是 40 分。这里没有全市的卷面分布，等级是照卷面分估的，只是示意。`,`The maximum is ${most}: 150 each for Chinese, Maths and English, 70 for each of three electives. Electives are graded in eleven steps from A+ (70) down to E (40), three points apart. Grades here are estimated from raw marks and are illustrative.`)}</p>
        <p>2. ${L(`附加分是横幅喊出来的。真的查分页上没有总分和位次，是馆里替你加的，位次照 ${Y} 年上海的一分一段表排，含同分。`,`Bonus points come from the banner. The real page shows neither total nor rank; the archive added both, with rank read from the ${Y} Shanghai score table.`)}</p>
        <p>3. ${L(`${top} 分及以上共 ${counts[0]} 人，不再往下分，位次都写 ${counts[0]}；${low} 分以下没有公布，位次空着。`,`All ${counts[0]} candidates at ${top} or above show ${counts[0]}. Nothing is published below ${low}.`)}</p>
        <p>4. ${L('本页是模拟查询，不是真实成绩。','This page is a simulation, not a real score report.')}</p>
      </fieldset><div class="archive">${L('人格档案馆','Personality Archives')}</div>`;
  }
  function transcript(results,total,form,who,combo) {
    if (shanghai(combo)) return shTranscript(results,total,form,who,combo);
    const Y=year(combo), NOTE=L(`${Y}年普通高校招生考生成绩、排名公布说明`,`${Y} Score and Ranking Notes`);
    const list=order(combo).map(id=>results.find(x=>x.id===id));
    const seat=String(form.seat).padStart(2,'0');
    const cells=[[L('姓名','Name'),who],[L('考生号','Candidate No.'),`<u>${Y-2000}3500000000${seat}</u>`],[L('准考证号','Exam No.'),`${Y-2000}00019${seat}`],
      ...list.map(x=>[L(x.id==='yy'?'外语':x.name,SHORT[x.id]),`<span class="score" hidden>${x.absent?L('缺考','Abs'):`<b>${x.scaled}</b>`}</span>`]),
      [L('总分','Total'),'<b class="sum" hidden>0</b>'],[L('排名','Rank'),`<b class="rank" hidden>${rank(total,combo)}</b>`],[L('排名2','Rank 2'),'']];
    return `<h1>${seal}<span>${L(`${Y}年福建省普通高校招生考生成绩单`,`${Y} Fujian Gaokao Score Report`)}</span></h1>
      <table class="transcript"><thead><tr>${cells.map(c=>`<th scope="col">${c[0]}</th>`).join('')}</tr></thead>
      <tbody><tr>${cells.map(c=>`<td>${c[1]}</td>`).join('')}</tr></tbody></table>
      <div class="verify"><span>${L('防伪码：','Verification code: ')}MoNiChaXun%2BBuShiZhenDe%3D</span>
        <a href="#gk-notes">${L('点击此处查看','View the ')}${L(`《${NOTE}》`,NOTE)}</a></div>
      <p class="leave"><a class="exit" href="#/v/gaokao">${L('退出','Exit')}</a></p>
      <fieldset id="gk-notes" tabindex="-1"><legend>${NOTE}${L('如下：',':')}</legend>
        <p>1. ${L(`成绩公布内容包括：单科成绩、总分、排名及排名2。其中，${plan(combo).slice(4).map(full).join('、')}2门选考科目成绩为经赋分转换后的成绩，赋分只是示意。`,`Published results include subject scores, total, rank and rank 2. ${plan(combo).slice(4).map(x=>x.en).join(' and ')} show scaled scores. The scaling here is illustrative.`)}</p>
        <p>2. ${L(`排名、排名2均为文考总分加上横幅加分后的分数排名。其中，排名表示该考生在${history(combo)?'历史':'物理'}科目组中的位次，按 ${Y} 年的一分一段表排；排名2表示艺术类、体育类考生的成绩排名，普通类考生无此项排名（排名2显示为空）。`,`Ranks use the total plus any banner points. Rank is the position in the ${Y} Fujian ${history(combo)?'History':'Physics'} track. Rank 2 is for arts and sports candidates and stays blank for everyone else.`)}</p>
        <p>3. ${L(`${history(combo)?'历史':'物理'}科目组中成绩排名前50名（含50名）的考生，排名均显示为50；200分以下的考生不公布排名信息（排名显示为空）。`,'The top 50 all show 50. No rank is published below 200 points.')}</p>
        <p>4. ${L('本页是模拟查询，不是真实成绩。真的那张，你查过一次就忘不掉了。','This is a simulation, not a real score report.')}</p>
      </fieldset><div class="archive">${L('人格档案馆','Personality Archives')}</div>`;
  }

  // 复读过一次才挂出来的横幅：点一下加一分，前进多少名是一分一段表里的真数
  function banner(s,result,{save},paint) {
    const box=document.createElement('div');
    box.className='rally';
    box.innerHTML=`<button class="cloth"><span>${L('东亚小伙能量巨大','East Asian lads, boundless power')}</span> <span>${L('提高一分干掉千人','One more point crushes a thousand')}</span></button>
      <p role="status"></p><button class="undo" hidden>${L('撕了横幅，凭本事','Tear it down and keep my own score')}</button>`;
    const cloth=box.querySelector('.cloth'), say=box.querySelector('p'), undo=box.querySelector('.undo'), bare=result.total-result.boost, {most}=area(s.combo);
    function draw(from) {
      const n=result.total, all=n-bare, at=v=>rank(v,s.combo), jump=(a,b)=>at(a) && at(b)?at(a)-at(b):0;
      cloth.disabled=n>=most;
      undo.hidden=!all;
      say.textContent=!all?L('不服？点横幅。','Not satisfied? Tap the banner.')
        :n>=most?L(`${most} 分，满了。前面已经没有人可以干掉。`,`${most}. Full marks. Nobody left to crush.`)
        :from===undefined?L(`横幅已经喊了 ${all} 分。`,`The banner has added ${all} points so far.`)
        :at(from)===people(s.combo).most?L(`前 ${people(s.combo).most} 名不分先后，喊了也看不出来。`,`The top ${people(s.combo).most} share a rank. Shouting changes nothing you can see.`)
        :!jump(from,n)?L('加一分。一分一段表还没排到这里，先别急着干掉谁。','Plus one. The published table does not reach this low yet.')
        :L(`加一分，干掉 ${jump(from,n)} 人。累计 ${all} 分。`,`Plus one. ${jump(from,n)} people crushed. ${all} points so far.`);
      paint(n);
    }
    function push() {
      if (result.total>=most) return;
      s.boost=(s.boost || 0)+1;
      result.total++;
      // 从复读班喊上来的，重新去填志愿
      if (!s.pick) delete s.opened;
      save();
      draw(result.total-1);
    }
    // 按住不放就一直加
    let timer;
    const halt=()=>{ clearTimeout(timer); timer=0; };
    const hold=()=>{ push(); timer=setTimeout(hold,70); };
    cloth.onpointerdown=e=>{ if (e.button) return; halt(); timer=setTimeout(hold,450); };
    for (const type of ['pointerup','pointerleave','pointercancel']) cloth.addEventListener(type,halt);
    cloth.oncontextmenu=e=>e.preventDefault();
    cloth.onclick=push;
    undo.onclick=()=>{
      delete s.boost; delete s.pick; delete s.opened;
      result.total=bare;
      save();
      draw();
      cloth.focus({preventScroll:true});
    };
    draw();
    return {box,halt};
  }

  // 考完以后的四处，每一页底下都是同一排，顺序不变；志愿没填、通知书没拆，就把那一格涂红
  function trail(here,s) {
    const {total,core}=window.GAOKAO_SCORE.score(s), letter=s.pick || !window.GAOKAO_ADMIT.list(total,false,s.combo,core).length;
    const stops=[['exam','v/gaokao/exam',L('成绩单','Scores')],['zhixue','v/gaokao/zhixue',L('智学网','Zhixue')],
      ['apply','v/gaokao/apply',letter?L('通知书','Letter'):L('填志愿','Apply')],['me','me',L('我的档案','My file')]];
    return `<nav class="trail" aria-label="${L('考完以后','After the exam')}">${stops.map(([id,to,text])=>`<a href="#/${to}"${id===here?' aria-current="page"':id==='apply' && !s.opened?' class="next"':''}>${text}</a>`).join('')}</nav>`;
  }

  function show(view,s,ctx,o) {
    const {save,form,again}=o, who=ctx.esc(form.name.trim()) || L('考生','Candidate');
    document.body.dataset.gk='lookup';
    // 2023 年起上海在「随申办」里查分，顶上多一条金色标题栏，填写栏拉成整行
    const sh=shanghai(s.combo), app=sh && year(s.combo)>=2023;
    view.innerHTML=`<div class="gk lookup${sh?' sh':''}${app?' app':''}">${app?`<p class="bar"><a href="#/v/gaokao" aria-label="${L('返回','Back')}">‹</a><span>${L('高考成绩查询','Gaokao Results')}</span></p>`:''}<div class="register"></div></div>`;
    if (!sh) view.firstElementChild.style.backgroundImage=`url("data:image/svg+xml,${watermark}")`;
    view.firstElementChild.style.setProperty('--seal',`url("data:image/svg+xml,${encodeURIComponent(seal)}")`);
    window.scrollTo(0,0);
    const $=sel=>view.querySelector(sel), box=$('.register');
    let frame, flag;
    function stop() {
      cancelAnimationFrame(frame);
      flag?.halt();
    }
    function query() {
      const result=window.GAOKAO_SCORE.score(s);
      box.innerHTML=`<div class="waiting" role="status">${L('查询人数较多，请稍候……','Many people are checking results. Please wait…')}</div>
        <button class="skip">${L('直接看成绩单','Show all scores')}</button><div class="report" hidden>${transcript(result.subjects,result.total,form,who,s.combo)}
        <div class="after" hidden>${trail('exam',s)}</div></div>`;
      const wait=$('.waiting'), sheet=$('.report'), skip=$('.skip'), number=$('.sum');
      const scores=[...sheet.querySelectorAll('.score')];
      $('.verify a').onclick=e=>{
        e.preventDefault();
        $('#gk-notes').focus({preventScroll:true});
        $('#gk-notes').scrollIntoView({block:'start'});
      };
      function finish() {
        stop();
        wait.hidden=skip.hidden=true;
        sheet.hidden=number.hidden=$('.rank').hidden=$('.after').hidden=false;
        number.textContent=result.total;
        for (const cell of scores) cell.hidden=false;
        if (again) {
          flag=banner(s,result,o,n=>{ number.textContent=n; $('.rank').textContent=rank(n,s.combo); if ($('.bonus')) $('.bonus').textContent=result.boost=s.boost || 0; });
          sheet.prepend(flag.box);
        } else if (!sheet.querySelector('.rolled')) {
          // 头一次出分，横幅还卷着
          const roll=document.createElement('p');
          roll.className='rolled';
          roll.innerHTML=`<i aria-hidden="true"></i>${L('这儿卷着一条横幅。再考一次才挂。','A banner is rolled up here. It drops on your second attempt.')}`;
          sheet.prepend(roll);
        }
        if (!s.seen) { s.seen=true; save(); }
      }
      const start=performance.now();
      let shown=0;
      function tick(now) {
        const t=now-start-2400, elapsed=t-scores.length*800;
        if (elapsed>=900 || ctx.fx==='none') return finish();
        if (t>=0 && !shown) {
          wait.hidden=true;
          sheet.hidden=false;
        }
        while (shown<scores.length && t>=shown*800) scores[shown++].hidden=false;
        if (elapsed>=0) {
          number.hidden=false;
          number.textContent=Math.floor(result.total*elapsed/900);
        }
        frame=requestAnimationFrame(tick);
      }
      if (s.seen || ctx.fx==='none') return finish();
      skip.focus({preventScroll:true});
      skip.onclick=finish;
      frame=requestAnimationFrame(tick);
    }
    if (s.seen) query();
    else if (sh) {
      const Y=year(s.combo), row=(label,value,tip='',more='')=>`<div><dt>${label}</dt><dd><span class="field">${value}</span>${more}${tip?`<small>* ${tip}</small>`:''}</dd></div>`;
      box.innerHTML=`${brand}<h1>${unified(Y)}</h1><dl class="login">
        ${row(L('准考证号：','Exam No.:'),ticket(form,Y),L('馆里发给你的','Issued by the archive'))}
        ${row(L('密码：','Password:'),'<span aria-hidden="true">••••••</span>',L('馆里替你填好了','Filled in for you'))}
        ${row(L('验证码：','Code:'),'GK60',L('不区分大小写','Not case-sensitive'),'<i class="captcha" aria-hidden="true"><b>G</b><b>K</b><b>6</b><b>0</b></i>')}</dl>
        <button class="primary">${L('查询','Check results')}</button><p class="warn">${L('注：模拟查询，不是真实系统。','Note: simulation only. This is not an official service.')}</p>`;
      if (app) $('.login').after($('.warn'));
      $('.primary').onclick=query;
    } else {
      box.innerHTML=`<h1>${L(`福建省 ${year(s.combo)} 年普通高考成绩查询`,`Fujian ${year(s.combo)} Gaokao Results`)}</h1>
        ${L('模拟查询，不是真实系统','Simulation only. This is not an official service.')}
        <table><tbody><tr><th>${L('姓名','Name')}</th><td>${who}</td></tr>
        <tr><th>${L('科类','Track')}</th><td>${track(s.combo)}</td></tr>
        <tr><th>${L('选考','Electives')}</th><td>${extra(s.combo)}</td></tr></tbody></table>
        <button class="primary">${L('查询','Check results')}</button>`;
      $('.primary').onclick=query;
    }
    return stop;
  }
  window.GAOKAO_RESULT={show,trail,owl,rank,band,BANDS,bands,MIDDLE,middle,line,order,track,extra};
})();
