/* 高考册 · 志愿指南与录取通知书 */
(function () {
  'use strict';
  const node=typeof window==='undefined';
  const {schools,pick:open}=node?require('./schools.js'):window.GAOKAO_SCHOOLS;
  const {hui,ming}=node?require('./emblems.js'):window.GAOKAO_EMBLEMS;
  const {year,shift,plan,paper,PAPERS,peers,area}=node?require('./data.js'):window.GAOKAO_DATA;
  const PAGE=12;
  // 名单已从高到低排好。每所：校名、城市、投档线、0 本科 1 专科、1 福建。combo 是选科组合，不写就是物化地
  // 上海的专科只看语数外三门（core），别的都看总分
  const mine=(x,total,combo,core)=>x[3] && core!==undefined && area(combo).id==='sh'?core:total;
  const reach=(x,total,combo,core)=>x[2]<=mine(x,total,combo,core);
  const list=(total,home,combo,core)=>open(combo).filter(x=>reach(x,total,combo,core) && (!home || x[4]));
  const near=(total,home,combo,core)=>open(combo).filter(x=>!reach(x,total,combo,core) && (!home || x[4])).pop();
  // 按校名或城市找，不管够不够得着；几个词用空格隔开就要都对上
  const hunt=(text,home,combo)=>{ const w=text.split(/\s+/).filter(Boolean); return open(combo).filter(x=>(!home || x[4]) && w.every(k=>x[0].includes(k) || x[1].includes(k))); };
  // 38 所学校本科、专科都招，要连层次一起认
  const find=(pick,combo)=>Array.isArray(pick) && pick.length===2?open(combo).find(x=>x[0]===pick[0] && x[3]===pick[1]):undefined;
  const valid=(pick,total,combo,core)=>{ const x=find(pick,combo); return !!x && reach(x,total,combo,core); };
  const COLORS={
    北京大学:'#94070a',北京大学医学部:'#94070a',清华大学:'#660874',南京大学:'#6a005f',中国人民大学:'#ae0b2a',
    浙江大学:'#003f88',浙江大学医学院:'#003f88',复旦大学:'#0e419c',复旦大学医学院:'#0e419c',
    上海交通大学:'#a6192e',上海交通大学医学院:'#a6192e',中国科学技术大学:'#034ea2',厦门大学:'#0c3c8c'
  };
  const REST=['#8c1d24','#1f3f6e','#24523f','#5b2f1f'];
  // 分校和医学院用本校的校徽、校名字，后面补一行小字
  const PART=/^(北京大学|上海交通大学|复旦大学|浙江大学|山东大学|东北大学)(医学部|医学院|威海分校|秦皇岛分校)$/;
  const base=n=>(PART.exec(n) || [])[1] || n.replace(/（.*?）.*$/,'');
  const badge=n=>hui[n] || hui[base(n)];
  // 封面四种样式，按校名认类型
  const KINDS=[['book',/师范|外国语|语言|政法|公安|警|财|经济|贸|商|民族|传媒|艺术|美术|音乐|戏|社会科学|工商/],
    ['land',/农|林业|海洋|海事|水利|河海|地质|热带|旅游|生态/],
    ['tech',/理工|工业|科技|工程|电子|邮电|交通|航空|航天|矿业|石油|电力|建筑|信息|化工|技术|铁|机电|科学/]];
  const kind=n=>(KINDS.find(([,re])=>re.test(n)) || ['classic'])[0];
  const color=n=>COLORS[n] || badge(n)?.[1] || REST[[...n].reduce((sum,c)=>sum+c.codePointAt(0),0)%4];
  const REPEAT='人格档案馆复读班';
  const body=(again,combo)=>again?'你被录取到人格档案馆复读班。题目还在，时间重新算，不收学费。'
    :`经${area(combo).id==='sh'?'上海市':'福建省'}高等学校招生委员会批准，你被录取到我校学习。请按学校通知的时间，持本通知书来校报到。`;
  const word=n=>ming[base(n)];
  const month=combo=>`二〇二${'二三四'[year(combo)-2022]}年八月`;
  // 复读一年考哪一份卷子：to 是先摆出来的那一份，2022 考完接 2023，配不齐就先重考 2022；more 是另外能考的
  function repeat(combo) {
    const keep=['这次的作答会清空，分数留在智学网的趋势图里。','Your answers will be erased. The score stays in your Zhixue trend chart.'], now=paper(combo);
    const turn=(P,to=P.key)=>({to,go:P===now?[`重考 ${P.year} 年`,`Retake ${P.year}`]:[`考 ${P.year} 年`,`Take ${P.year}`]});
    // 福建考完接着考福建的，上海考完接着考上海的；换地方去报名表上换
    if (peers(now)!==PAPERS) {
      const list=peers(now).filter(P=>shift(combo,P.key)), at=list.indexOf(now), next=list[at+1] || now;
      return {...turn(next),more:list.filter(P=>P!==next).map(P=>turn(P)),ask:[(next===now?'再考一年，还是这份卷子。':'再考一年，考哪一年的卷子？')+keep[0],(next===now?'Another year, same paper. ':'Another year. Which paper this time? ')+keep[1]]};
    }
    const more=to=>PAPERS.filter(P=>P!==to && P!==now && shift(combo,P.key)).map(P=>turn(P)), [first,second]=PAPERS;
    if (now!==first) return {...turn(now,now.year<2024?now.year:now.key),more:more(now),ask:['再考一年，考哪一年的卷子？'+keep[0],'Another year. Which paper this time? '+keep[1]]};
    if (shift(combo,second.key)) return {...turn(second,second.year),more:more(second),ask:['后面几年的卷子都到了，换一套题再考？'+keep[0],'Newer papers are here. Try a new set of questions? '+keep[1]]};
    const lack=plan(combo).filter(x=>!second.pool.some(y=>y.id===x.id));
    return {...turn(first,first.year),more:more(first),ask:[`2023 年的${lack.map(x=>x.name).join('、')}卷还没到。换别的年份，还是把 2022 年的再做一遍？${keep[0]}`,`The 2023 ${lack.map(x=>x.en).join(' and ')} paper${lack.length>1?'s are':' is'} not in yet. Try another year, or take 2022 again? ${keep[1]}`]};
  }
  const api={list,near,reach,mine,hunt,find,valid,color,base,badge,word,kind,body,month,repeat,schools,open,REPEAT,PAGE};
  if (node) { module.exports=api; return; }

  const {L}=PA;
  const seal=`<svg class="gkseal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46.5" fill="none" stroke="currentColor" stroke-width="3"/>
    ${[...'人格档案馆'].map((c,i)=>`<text x="50" y="21" text-anchor="middle" transform="rotate(${i*42-84} 50 50)">${c}</text>`).join('')}
    <text class="mid" x="50" y="59" text-anchor="middle">录取</text>
    <path d="M27 72H73" stroke="currentColor" stroke-width="1.5"/></svg>`;

  function guide(view,s,ctx,total,o) {
    let page=0, home=false, key='';
    const {combo}=s, here=area(combo), sh=here.id==='sh', {core}=window.GAOKAO_SCORE.score(s);
    const top=x=>x[2]+(sh && x[2]===580?'+':'');
    view.innerHTML=`<div class="gk desk"><section class="guide">
      <h1>${L('志愿指南','School guide')}</h1>
      <p class="mine"><b>${total}</b> ${L('分','points')}　${L(sh?'全市排名':'全省排名','Rank')} <b>${window.GAOKAO_RESULT.rank(total,s.combo)}</b><br>${window.GAOKAO_RESULT.line(total,s.combo,core)}</p>
      <small>${sh?L(`投档线是 ${year(combo)} 年上海的，每校取最低的一个专业组，没有按选科筛。580 分以上官方不公布细线，写成 580+；北大、清华的线是网上整理的。专科只看语数外三门，满分 450。`,`Cutoffs are from Shanghai ${year(combo)}, each school’s lowest group, without checking subject requirements. Scores of 580 and above are published only as 580+. Junior colleges look at Chinese, Maths and English alone, out of 450.`):L((year(s.combo)>2022?`投档线是 2022 年福建${window.GAOKAO_RESULT.track(s.combo)}的，按各批次里的位置折成了 ${year(s.combo)} 年的分，`:`投档线是 2022 年福建${window.GAOKAO_RESULT.track(s.combo)}的，`)+`每校取${window.GAOKAO_RESULT.extra(s.combo)}能报的最低一条。`,
        `Cutoffs are from the 2022 Fujian ${window.GAOKAO_RESULT.track(s.combo)} track${year(s.combo)>2022?`, converted to ${year(s.combo)} scores by position within each batch`:''}. Each school shows its lowest line open to ${window.GAOKAO_RESULT.extra(s.combo).replace(', ',' and ')}.`)}</small>
      <div class="find"><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="${L('搜学校或城市','Search school or city')}" aria-label="${L('搜学校或城市','Search school or city')}">
        <label><input type="checkbox">${L(`只看${here.zh}`,`${here.en} only`)}</label></div>
      <div class="row head" aria-hidden="true"><span>${L('院校','School')}</span><span>${L('城市','City')}</span><span>${L('投档线','Cutoff')}</span><span>${L('你的分','You')}</span></div>
      <div class="rows"></div>
      <nav><button class="prev">${L('上一页','Previous')}</button><select aria-label="${L('翻到第几页','Go to page')}"></select><button class="next">${L('下一页','Next')}</button></nav>
      ${window.GAOKAO_RESULT.trail('apply',s)}</section></div>`;
    window.scrollTo(0,0);
    const $=sel=>view.querySelector('.guide '+sel), rows=$('.rows');
    const cells=(x,note)=>`<span class="name" lang="zh-CN">${crest(ctx,x[0]) || '<i class="hui none"></i>'}<span>${x[0]}${x[3]?`<i>${L('专科','Junior')}</i>`:''}</span></span><span lang="zh-CN">${x[1]}</span><span>${top(x)}</span><span>${note}</span>`;
    function draw() {
      // 搜的时候够不着的也列出来，好知道差多少
      const all=key?hunt(key,home,s.combo):list(total,home,s.combo,core), pages=Math.max(1,Math.ceil(all.length/PAGE)), out=key?null:near(total,home,s.combo,core);
      const part=k=>all.slice(k*PAGE,k*PAGE+PAGE), rowsNow=part(page), can=x=>reach(x,total,combo,core), gap=x=>Math.abs(x[2]-mine(x,total,combo,core)), shown=rowsNow.filter(can);
      const plus=x=>sh && x[3]?L('语数外','Core '):'';
      const far=x=>`<div class="row out">${cells(x,plus(x)+L(`还差 ${gap(x)} 分`,`${gap(x)} short`))}</div>`;
      rows.innerHTML=(!page && out?far(out):'')+
        rowsNow.map(x=>!can(x)?far(x):`<button class="row">${cells(x,!gap(x)?L('正好够到','Exact'):plus(x)+L(`高出 ${gap(x)} 分`,`+${gap(x)}`))}</button>`).join('')+
        (all.length?'':`<p role="status">${key?L(`没搜到。换个写法，或者它当年没在${here.zh}${sh?'招生':'招这个选科'}。`,`Nothing found. Try another spelling, or it did not take ${sh?'students':'your subjects'} in ${here.en} that year.`):L(sh?'市内没有够得着的学校，看看外地。':'省内没有够得着的学校，看看省外。',`No ${here.en} school is within reach. Try the full list.`)}</p>`);
      $('nav:not(.trail)').hidden=pages<2;
      $('select').innerHTML=Array.from({length:pages},(_,k)=>{ const p=part(k), hi=p[0]?.[2], lo=p.at(-1)?.[2]; return `<option value="${k}"${k===page?' selected':''}>${L(`第 ${k+1}／${pages} 页`,`Page ${k+1}/${pages}`)}　${hi===lo?hi:`${hi}–${lo}`}${L(' 分','')}</option>`; }).join('');
      $('.prev').disabled=!page;
      $('.next').disabled=page>=pages-1;
      rows.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
        const x=shown[i];
        o.confirm(`${L('就报这一所？','Apply to this school?')}<br><b lang="zh-CN">${x[0]}${x[3]?'（专科）':''}</b>`,L('就它了','Yes'),()=>{
          s.pick=[x[0],x[3]]; delete s.opened; o.save(); show(view,s,ctx,o);
        },L('再看看','Keep looking'));
      });
    }
    const turn=n=>{ page+=n; draw(); $('.find').scrollIntoView({block:'nearest'}); };
    $('.prev').onclick=()=>turn(-1);
    $('.next').onclick=()=>turn(1);
    $('select').onchange=e=>turn(e.target.value-page);
    $('[type=checkbox]').onchange=e=>{ home=e.target.checked; page=0; draw(); };
    const seek=e=>{ if (e.isComposing) return; const v=e.target.value.trim(); if (v!==key) { key=v; page=0; draw(); } };
    $('[type=search]').oninput=$('[type=search]').onsearch=seek;
    // 拼音选完字才算数
    $('[type=search]').addEventListener('compositionend',e=>setTimeout(()=>seek({target:e.target})));
    draw();
  }

  const ART={
    classic:`<svg class="art" viewBox="0 0 490 640" preserveAspectRatio="none" aria-hidden="true"><path d="M22 22H468V618H22Z"/></svg>
      ${[0,1,2,3].map(i=>`<svg class="art corner c${i}" viewBox="0 0 60 60" aria-hidden="true"><path d="M2 58V2H58M10 58V10H58M10 34H34V10M18 26H26V18H18Z"/></svg>`).join('')}`,
    tech:`<svg class="art" viewBox="0 0 490 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path opacity=".28" d="${Array.from({length:13},(_,i)=>`M${i*41} 0V640`).join('')}${Array.from({length:17},(_,i)=>`M0 ${i*41}H490`).join('')}"/>
      ${[70,128,190,256,330].map((r,i)=>`<circle cx="410" cy="533" r="${r}" ${i%2?'stroke-dasharray="3 7"':''}/>`).join('')}
      <path d="M410 180V640M60 533H490M176 299 490 613"/>
      ${[[410,277],[220,533],[274,397]].map(([x,y])=>`<circle class="dot" cx="${x}" cy="${y}" r="5"/>`).join('')}</svg>`,
    land:`<svg class="art fill" viewBox="0 0 490 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="392" cy="382" r="30" opacity=".85"/>
      <path opacity=".12" d="M0 452Q70 392 128 428T246 396Q316 344 372 408T490 388V640H0Z"/>
      <path opacity=".16" d="M0 512Q84 440 168 490T330 470Q408 430 490 482V640H0Z"/>
      <path opacity=".2" d="M0 566Q110 520 214 556T400 540Q450 528 490 548V640H0Z"/>
      <path class="wave" d="${[588,602,616].map(y=>`M0 ${y}${Array.from({length:7},(_,i)=>`q17.5 ${i%2?7:-7} 35 0t35 0`).join('')}`).join('')}"/></svg>`,
    book:`<svg class="art" viewBox="0 0 34 640" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0V640${[60,200,440,580].map(y=>`M0 ${y}H30`).join('')}"/></svg>`
  };
  // 校徽和校名字都是单色蒙版，颜色由样式给：封面烫金，内页用校色
  // 自定义属性里的相对地址会按样式文件的位置算，先换成绝对地址
  const mask=(ctx,dir,file)=>`--m:url('${new URL(ctx.asset(`assets/img/gaokao/${dir}/${file}.webp`),document.baseURI)}')`;
  const crest=(ctx,name)=>badge(name)?`<i class="hui" style="${mask(ctx,'hui',badge(name)[0])};--own:${color(name)}" aria-hidden="true"></i>`:'';
  function title(ctx,name) {
    const b=base(name), w=ming[b], rest=name.slice(b.length);
    return w?`<span class="ming" role="img" aria-label="${name}"><i style="${mask(ctx,'ming',w[0])};--r:${w[1]}"></i>${rest?`<small>${rest}</small>`:''}</span>`
      :`<span class="ming plain">${name}</span>`;
  }

  function letter(view,s,ctx,o) {
    const who=ctx.esc((o.who || '').trim()) || '考生';
    const again=!s.pick, name=again?REPEAT:s.pick[0], x=again?null:find(s.pick,s.combo), {total,core}=window.GAOKAO_SCORE.score(s);
    const k=again?'classic':kind(name);
    view.innerHTML=`<div class="gk desk admit" style="--school:${again?REST[2]:color(name)}"><div class="letter k-${k}">
      <div class="flap"><button class="front" aria-label="${L('翻开录取通知书','Open the admission letter')}">${ART[k]}
        <span class="who">${crest(ctx,name)}${title(ctx,name)}</span>
        <span class="big" lang="zh-CN">录取通知书</span><span class="year">${year(s.combo)}</span><span class="opens">${L('点一下翻开','Tap to open')}</span></button>
        <div class="back" aria-hidden="true">${crest(ctx,name)}<span>${name}</span>
          ${x?`<dl><div><dt>${L('城市','City')}</dt><dd>${x[1]}</dd></div><div><dt>${L('投档线','Cutoff')}</dt><dd>${x[2]}${x[2]===580 && area(s.combo).id==='sh'?'+':''}</dd></div><div><dt>${mine(x,total,s.combo,core)===total?L('你的分','You'):L('语数外','Core')}</dt><dd>${mine(x,total,s.combo,core)}</dd></div></dl>`:''}</div></div>
      <article tabindex="-1" lang="zh-CN">${crest(ctx,name)}<header>${title(ctx,name)}</header><h1>录取通知书</h1><p>${who}同学：</p><p class="body">${body(again,s.combo)}</p>
        <div class="sign">${name}<br>${month(s.combo)}${seal}</div>
        <small>人格档案馆模拟，不是真实的录取通知书</small></article></div>
      <div class="actions"><button class="keep">${L('存成图片','Save as image')}</button><button class="send">${L('分享','Share')}</button>${again?'':`<button class="refill">${L('重新填志愿','Choose again')}</button>`}
        <button class="repeat">${L('复读一年','Repeat the year')}</button></div>${window.GAOKAO_RESULT.trail('apply',s)}</div>`;
    window.scrollTo(0,0);
    const $=sel=>view.querySelector(sel), box=$('.letter'), paper=$('article'), front=$('.front');
    function open(still) {
      box.classList.toggle('still',still);
      box.classList.add('open');
      front.disabled=true;
      paper.inert=$('.actions').inert=false;
      $('.actions').classList.add('on');
    }
    paper.inert=$('.actions').inert=true;
    if (s.opened) open(true);
    front.onclick=()=>{
      open(ctx.fx==='none' || matchMedia('(prefers-reduced-motion:reduce)').matches);
      paper.focus({preventScroll:true});
      s.opened=true; o.save();
    };
    if (!again) $('.refill').onclick=()=>{ delete s.pick; delete s.opened; o.save(); show(view,s,ctx,o); };
    $('.keep').onclick=()=>window.GAOKAO_RECORD.save(s,(o.who || '').trim(),ctx);
    $('.send').onclick=()=>ctx.openShare({id:'gaokao'});
    $('.repeat').onclick=()=>{ const r=repeat(s.combo); o.confirm(L(...r.ask),L(...r.go),()=>o.restart(r.to),L('再等等','Not yet'),r.more.map(x=>[L(...x.go),()=>o.restart(x.to)])); };
  }

  function show(view,s,ctx,o) {
    const {total,core}=window.GAOKAO_SCORE.score(s);
    if (s.pick || !list(total,false,s.combo,core).length) letter(view,s,ctx,o);
    else guide(view,s,ctx,total,o);
  }
  window.GAOKAO_ADMIT={...api,crest,show};
})();
