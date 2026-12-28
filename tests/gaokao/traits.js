/* 考场画像、外号和组合称号一览：课本后面的附录，领到过的盖个戳 */
(function () {
  'use strict';
  const {TAGS,NICKS,MIXES,nicks,mixes}=window.GAOKAO_RECORD, {pool}=window.GAOKAO_DATA;
  // 每种两句：一句是画像自己说的，一句是怎么领到的。顺序跟着档案码里的画像表走
  const TRAITS={
    template:['这段开头陪你写过十二篇作文了。','This opening has served you in a dozen essays.','作文后四段，有三段换个题目也能用','Three of the last four essay paragraphs would fit any topic'],
    bell:['监考老师说停笔，你说最后一个字。','“Pens down.” “Just one more word.”','作文没写完，铃先响了','The bell rang before you finished the essay'],
    circled:['卷子上写得清清楚楚，可惜机器不看卷子。','It is all there on the paper. The machine does not read the paper.','两题以上在卷子上圈了，没涂到答题卡','Circled two or more answers but never filled them in'],
    single:['题目写着多选，你很克制。','It said choose several. You showed restraint.','数学第 12 题只涂了一个','Filled in just one option for maths question 12'],
    prayers:['平时不烧香，今天烧了四炷。','Never lit incense before. Lit four sticks today.','祈请四次以上','Asked for help four times or more'],
    alone:['名人们等了三天，没一个被喊到。','The great minds waited three days. Nobody called.','六科都动了笔，一次也没祈请','Answered in all six subjects and never asked for help'],
    changed:['第一感觉是对的，第二感觉不同意。','Your first instinct was right. Your second disagreed.','两题以上先选对，又改错','Changed two or more right answers to wrong ones'],
    fast:['别人在读题，你在等下一题。','Others were reading the question. You were waiting for the next.','至少答了十二题，平均每题不到六秒','Answered at least twelve, averaging under six seconds each'],
    hard:['送分的不一定要，难的不能放过。','You can take or leave the easy marks. Never the hard ones.','比大小、正四棱锥、抽象函数，三道里对了两道','Got two of three right: number comparison, pyramid, abstract function'],
    easy:['老师说这题是送分的。没送到。','The teacher called it a free mark. Delivery failed.','英语 embark on 那题没答对','Missed the “embark on” question in English'],
    blank:['那张答题卡很干净，可以直接给下一位用。','That answer sheet is clean enough for the next candidate.','有一整科一题没答','Left a whole subject blank'],
    steady:['考完了，监考老师对你没有印象。','It is over, and the invigilator does not remember you.','上面十一种，一种也没沾上','None of the other eleven applied']
  };
  const {L}=PA;
  // 外号自己说的那一句
  const CALLS={
    yw:['年级印发的范文，你读着有点眼熟。','The model essay they handed out looks oddly familiar to you.'],
    sx:['过程就两个字，同桌看了一晚上。','Your proof is one word. Your deskmate studied it all night.'],
    yy:['大家懒得查单词，直接查你。','Nobody opens a dictionary. They open you.'],
    wl:['有你坐着，压得住。','It stays shut as long as you sit there.'],
    hx:['别人配平，你开炉。','Others balance equations. You light the furnace.'],
    sw:['豌豆数完了，你想再数一遍。','You finished counting the peas and would like to count again.'],
    ls:['问你哪一年，你先问要公历还是年号。','Asked what year, you ask which calendar.'],
    zz:['同学吵架，你讲了三点意见。','Two classmates argued. You offered three remarks.'],
    dl:['问你食堂怎么走，你从经纬度讲起。','Asked the way to the canteen, you began with the coordinates.'],
    ju:['分一出来，后排有人说：太巨了。','Scores came out. Someone at the back said: colossal.'],
    sheng:['大佬喊完喊巨佬，再往上，没词了。','They ran out of words above giant.'],
    qun:['这个班除了我，全是佬。','Everyone in this class is a genius. Except me.']
  };
  // 组合称号自己说的那一句
  const DUOS={
    main:['语数英三巨头，开会只来了一个人。','The three giants held a meeting. One person came.'],
    li:['作文第一个字，差点写成「解」。','You nearly opened the essay with “Solution:”.'],
    wen:['别人用掉一支笔，你用掉一盒笔芯。','Others finish a pen. You finish a box of refills.'],
    hun:['文科班说你学理，理科班说你学文。','Humanities says you do science. Science says humanities.'],
    liu:['雷达图摊开，正经六边形。','Open the radar chart: a proper hexagon.'],
    duan:['六科坐一桌，谁也没被冷落。','Six subjects at one table, and nobody feels left out.'],
    pian:['有一科在天上，有一科在地下室。','One subject in the sky, one in the basement.'],
    ywyy:['中文一遍，英文一遍，观众朋友们晚上好。','Once in Chinese, once in English: good evening, everyone.'],
    sxwl:['监考老师给你送了三回草稿纸。','The invigilator brought you scratch paper three times.'],
    sxyy:['出分当晚，中介加了你微信。','Scores came out. The study-abroad agent added you that night.'],
    hxsw:['实验室有点动静，大家先找你。','A noise from the lab, and everyone looks for you first.'],
    wlhx:['竞赛老师翻了三遍名单，怎么没你。','The olympiad coach checked the list three times. Why were you not on it?'],
    wldl:['你说下午有雨，全班带了伞。','You said rain this afternoon. The whole class brought umbrellas.'],
    ywls:['同学吵一架，你给写成了列传。','Two classmates argued. You wrote it up as a biography.'],
    ywzz:['校长刚讲第三点，你已经知道第四点。','The principal is on point three. You already know point four.'],
    lszz:['晚上七点，新闻联播，雷打不动。','Seven o’clock, evening news, every single day.'],
    lsdl:['扔到哪朝哪代，你都找得到路。','Drop you in any dynasty and you will find the way.'],
    dlsw:['春游走散了，就你吃饱了回来。','Lost on the school trip, you alone came back full.']
  };
  const MORE={ju:['三科以上考到九成','Three or more subjects at 90%'],sheng:['六科全部考到九成','All six subjects at 90%'],qun:['一科也没到九成，自己喊的','No subject at 90%. You call yourself this']};
  const SHAPE={hun:['三门选科都到九成，又不是物化生、史政地','All three electives at 90%, in a mixed combination'],liu:['六科都到八成','All six subjects at 80%'],
    duan:['六科得分率最多差两成','All six within 20 percentage points'],pian:['有一科到九成，有一科不到一半','One subject at 90%, another below half']};
  const how=id=>{ const need=MIXES.find(t=>t[0]===id)?.[3]?.map(k=>pool.find(x=>x.id===k)); if (need) return L(`${need.map(x=>x.name).join('、')}都到九成`,`${need.map(x=>x.en).join(', ')}: all at 90%`); if (SHAPE[id]) return L(...SHAPE[id]); const x=pool.find(x=>x.id===id); return x?L(`${x.name}考到 ${x.full*.9} 分`,`${x.en}: ${x.full*.9} or more`):L(...MORE[id]); };
  const called=id=>{ const t=[...NICKS,...MIXES].find(t=>t[0]===id); return {name:L(t[1],t[2]),say:L(...(CALLS[id] || DUOS[id])),how:how(id)}; };

  // 考务手册的画风，只有智学网的青和灰两种颜色。外号的图名带 nick-
  const art=(ctx,id,kind='trait')=>`<span class="pic" aria-hidden="true" style="background-image:url('${ctx.asset(`assets/img/gaokao/${kind}-${id}.webp`)}')"></span>`;

  // 三类各占一页，手机上两列小图；点开是大图，能左右滑着看完这一类
  function show(view,s,past,ctx,part) {
    const now=s?.seen?window.GAOKAO_SCORE.score(s).portraits.map(p=>p.id):[], old=past.map(r=>r.tag);
    const scores=s?.seen?window.GAOKAO_SCORE.score(s).subjects.map(x=>x.absent?null:x.scaled):null, duo=mixes(scores,s?.combo), duoWas=past.flatMap(r=>mixes(r.scores,r.combo));
    const call=nicks(scores,s?.combo), was=past.flatMap(r=>nicks(r.scores,r.combo));
    const parts=[
      {id:'',tab:L('考场画像','Exam profiles'),kind:'trait',tag:'li',now,old,ids:TAGS.map(t=>t[0]),
        intro:L('一次最多领三个。看的是你在考场上干了什么，总分高低不算。','Up to three per attempt. They come from what you did in the room, not your total.'),
        of:id=>{ const t=TAGS.find(t=>t[0]===id), [say,sayEn,how,howEn]=TRAITS[id]; return {name:L(t[1],t[2]),say:L(say,sayEn),how:L(how,howEn)}; }},
      {id:'calls',tab:L('同学怎么叫你','Nicknames'),kind:'nick',tag:'article',now:call,old:was,ids:NICKS.map(t=>t[0]),of:called,
        intro:L('只看分。九成是条线，过了线，外号就不归你管了。','These are about scores. Past 90%, your nickname is out of your hands.')},
      {id:'mixes',tab:L('几科凑一起','Combined'),kind:'nick',tag:'div',now:duo,old:duoWas,ids:MIXES.map(t=>t[0]),of:called,
        intro:L('一次最多领三个。有的看哪几科同时到九成，有的看六科长短。','Up to three per attempt. Some need several subjects at 90% together, some look at all six.')}
    ];
    const stamp=(p,id)=>p.now.includes(id)?`<i>${L('这次','This time')}</i>`:p.old.includes(id)?`<i class="was">${L('以前','Before')}</i>`:'';
    const text=(p,id)=>{ const c=p.of(id); return `${art(ctx,id,p.kind)}<h2>${c.name}${stamp(p,id)}</h2><p>${c.say}</p><small>${c.how}</small>`; };
    view.innerHTML=`<div class="gk desk"><section class="atlas"><header><small>${L('附录','Appendix')}</small><h1>${L('画像和外号','Profiles and nicknames')}</h1></header>
      <div class="parts" role="tablist">${parts.map((p,k)=>`<button role="tab" id="gk-tab${k}" aria-controls="gk-part${k}">${p.tab}<small>${L('领到','Earned')} ${p.ids.filter(id=>p.now.includes(id) || p.old.includes(id)).length}/${p.ids.length}</small></button>`).join('')}</div>
      ${parts.map((p,k)=>`<div role="tabpanel" id="gk-part${k}" aria-labelledby="gk-tab${k}"><p class="intro">${p.intro}<span class="tap">${L('点开看怎么领到的。',' Tap one to see how it is earned.')}</span></p>
        <${k?'div':'ol'} class="grid">${p.ids.map((id,n)=>`<${p.tag}>${text(p,id)}<button class="peek" data-n="${n}" aria-label="${L('看大图：','Enlarge: ')}${p.of(id).name}"></button></${p.tag}>`).join('')}</${k?'div':'ol'}></div>`).join('')}
      ${s?.seen?window.GAOKAO_RESULT.trail('',s):`<div class="actions"><a class="go" href="#/v/gaokao">${L('回封面','Back to cover')}</a></div>`}</section></div>`;
    window.scrollTo(0,0);
    if (!view.querySelector) return;
    const tabs=[...view.querySelectorAll('[role=tab]')], panels=[...view.querySelectorAll('[role=tabpanel]')], bar=view.querySelector('.parts');
    function pick(k) {
      // 标签已经吸顶，说明滑下去过，换类别时回到这一类的开头
      const stuck=bar.getBoundingClientRect().top<=parseFloat(getComputedStyle(bar).top)+1;
      tabs.forEach((b,n)=>{ b.setAttribute('aria-selected',n===k); b.tabIndex=n===k?0:-1; panels[n].hidden=n!==k; });
      if (stuck) panels[k].scrollIntoView();
      history.replaceState(history.state,'','#/v/gaokao/atlas'+(parts[k].id?'/'+parts[k].id:''));
    }
    tabs.forEach((b,k)=>{ b.onclick=()=>pick(k); });
    bar.onkeydown=e=>{
      const step={ArrowRight:1,ArrowLeft:-1}[e.key];
      if (!step) return;
      const k=(tabs.indexOf(document.activeElement)+step+3)%3;
      e.preventDefault(); pick(k); tabs[k].focus({preventScroll:true});
    };
    panels.forEach((el,k)=>{ el.onclick=e=>{ const b=e.target.closest('.peek'); if (b) album(parts[k],+b.dataset.n,b); }; });
    pick(Math.max(0,parts.findIndex(p=>p.id===part)));

    function album(p,n,from) {
      const box=document.createElement('dialog'), last=p.ids.length-1;
      box.className='gk album';
      box.setAttribute('aria-label',p.tab);
      box.innerHTML=`<button class="close" aria-label="${L('关闭','Close')}">×</button><div class="reel" tabindex="0" autofocus>${p.ids.map(id=>`<section>${text(p,id)}</section>`).join('')}</div>
        <nav><button class="prev" aria-label="${L('上一张','Previous')}">←</button><span role="status"></span><button class="next" aria-label="${L('下一张','Next')}">→</button></nav>`;
      view.append(box);
      box.showModal();
      const reel=box.querySelector('.reel'), prev=box.querySelector('.prev'), next=box.querySelector('.next'), quick=ctx.fx==='none' || matchMedia('(prefers-reduced-motion:reduce)').matches;
      const mark=()=>{ box.querySelector('nav span').textContent=`${n+1} / ${last+1}`; prev.disabled=!n; next.disabled=n===last; };
      const to=(k,still)=>{ n=Math.max(0,Math.min(last,k)); reel.scrollTo({left:n*reel.clientWidth,behavior:still || quick?'instant':'smooth'}); mark(); };
      to(n,true);
      let rest;
      // 手指滑的，停稳了再认是第几张
      reel.onscroll=()=>{ clearTimeout(rest); rest=setTimeout(()=>{ n=Math.round(reel.scrollLeft/reel.clientWidth); mark(); },90); };
      prev.onclick=()=>to(n-1);
      next.onclick=()=>to(n+1);
      box.onkeydown=e=>{ const step={ArrowRight:1,ArrowLeft:-1}[e.key]; if (step) { e.preventDefault(); to(n+step); } };
      box.onclick=e=>{ if (e.target===box || e.target.closest('.close')) box.close(); };
      box.onclose=()=>{ clearTimeout(rest); box.remove(); const b=panels[parts.indexOf(p)].querySelectorAll('.peek')[n] || from; b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest'}); };
    }
  }
  window.GAOKAO_TRAITS={TRAITS,CALLS,DUOS,art,called,show};
})();
