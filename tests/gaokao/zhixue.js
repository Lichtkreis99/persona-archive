/* 高考册 · 智学网：历次总分、学科诊断、原卷批阅、考场画像 */
(function () {
  'use strict';
  const node=typeof window==='undefined';
  const {BANDS:FJ_BANDS,bands,band}=node?require('./result.js'):window.GAOKAO_RESULT;
  const {area}=node?require('./data.js'):window.GAOKAO_DATA;
  // 上海等级考直接按等级落在哪一段里取中间；A 到 E 一格占的比例见 result.js
  const STEPS=[[.95,1],[.85,.95],[.75,.85],[.65,.75],[.55,.65],[.45,.55],[.35,.45],[.25,.35],[.15,.25],[.05,.15],[0,.05]];
  // 单科没有全省的分数分布，按得分率折成 750 分再套总分的等级，只是示意
  const level=(got,full,combo)=>{
    if (area(combo).id!=='sh') return band(Math.round((got || 0)/full*750),combo);
    if (full!==70) return band(Math.round((got || 0)/full*660),combo);
    const at=got?(STEPS[(70-got)/3][0]+STEPS[(70-got)/3][1])/2:0, W=bands(combo);
    let low=0, i=0;
    while (i<4 && at>=low+W[i][1]-1e-9) low+=W[i++][1];
    return {grade:W[i][0],at,level:i+Math.min(1,Math.max(0,(at-low)/W[i][1]))};
  };
  // 雷达图上的「平时水平」：以往几次的平均得分率
  const usual=(past,fulls)=>past.length?fulls.map((full,i)=>past.reduce((n,r)=>n+(r.scores[i] || 0),0)/past.length/full):null;
  if (node) { module.exports={level,usual}; return; }

  const {L}=PA, {plan,essayOf,prompt,year,electives}=window.GAOKAO_DATA, {scaledIn,grade:letter}=window.GAOKAO_SCORE, BANDS=FJ_BANDS;
  const {roster}=window.GAOKAO_PRAY, {line,trail,owl,middle,order,track}=window.GAOKAO_RESULT, SHEET=window.GAOKAO_SHEET;
  const G=g=>L(`${g}等`,g), letters='ABCD';
  const person=(x,r)=>roster[x.id][r.pray.who];
  const REMARK={
    A:['全省前 15%。班主任会把你的名字念两遍。','Top 15%. Your teacher reads your name out twice.'],
    B:['过了全省一半的人。家长会可以坐第一排。','Ahead of half the province. Your parents can sit in the front row.'],
    C:['「这孩子聪明，就是不用功。」','“Bright kid, just doesn’t try.”'],
    D:['「进步空间很大。」班主任说得很慢。','“Plenty of room to improve,” says your teacher, slowly.'],
    E:['全省只有 2% 的人在这一格，也算稀有。','Only 2% of the province is in this band. That makes you rare.']
  };

  // 上海的比例不一样，话也跟着改
  const SH_REMARK={...REMARK,
    A:['全市前 15%。班主任会把你的名字念两遍。','Top 15% of the city. Your teacher reads your name out twice.'],
    B:['过了全市一半的人。家长会可以坐第一排。','Ahead of half the city. Your parents can sit in the front row.'],
    E:['全市只有 5% 的人在这一格，也算稀有。','Only 5% of the city is in this band. That makes you rare.']
  };

  // points：{label,date,level,grade}，最后一个是本次。尺寸照智学网量的，单位是 pt
  // 电脑上照网页版拉成一整行
  function trend(points,wide) {
    const W=wide?1000:354, gap=wide?205:63, X=i=>(wide?90:51)+i*gap, end=W-8, Y=v=>189-v*29.8, shown=points.slice(-5), last=shown.length-1;
    const grid=BANDS.map(([g],i)=>`<path d="M26 ${Y(i)}H${end}" class="rule"/><text x="43" y="${Y(i+.5)+11}" text-anchor="end" class="axis">${G(g)}</text>`).join('')+`<path d="M26 ${Y(5)}H${end}" class="rule"/>`;
    const path=shown.map((p,i)=>i?`C${X(i)-gap/2} ${Y(shown[i-1].level)} ${X(i)-gap/2} ${Y(p.level)} ${X(i)} ${Y(p.level)}`:`M${X(0)} ${Y(p.level)}`).join('');
    const dots=shown.map((p,i)=>{
      const x=X(i), y=Y(p.level), w=Math.max(41,p.label.length*8+12), fx=Math.min(x,W-2-w), top=Math.max(3,y-33);
      return `<path d="M${x} ${Y(5)}V${Y(0)}" class="post"/><text x="${x}" y="207" text-anchor="middle" class="day${i===last?' now':''}">${p.date.slice(5).replace('-','.')}</text>`+
        (i===last?`<path class="flag" d="M${x} ${top+25}V${top+3}Q${x} ${top} ${x+3} ${top}H${fx+w-3}Q${fx+w} ${top} ${fx+w} ${top+3}V${top+15}Q${fx+w} ${top+18} ${fx+w-3} ${top+18}H${x+7}Z"/>
          <text x="${fx+w/2}" y="${top+13.6}" text-anchor="middle" class="tag">${p.label}</text><circle cx="${x}" cy="${y}" r="4.6" class="here"/>`
          :`<circle cx="${x}" cy="${y}" r="2.9" class="dot"/><text x="${x}" y="${y-16}" text-anchor="middle" class="was">${p.label}</text>`);
    }).join('');
    return `<svg class="trend${wide?' wide':''}" viewBox="0 0 ${W} 214" role="img" aria-label="${shown.map(p=>`${p.date} ${p.label} ${G(p.grade)}`).join('，')}">
      <defs><linearGradient id="gk-fade" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0"><stop stop-color="#e3e4e8" stop-opacity="0"/><stop offset=".16" stop-color="#e3e4e8"/><stop offset=".85" stop-color="#e3e4e8"/><stop offset="1" stop-color="#e3e4e8" stop-opacity="0"/></linearGradient>
      <linearGradient id="gk-curve" gradientUnits="userSpaceOnUse" x1="${X(0)}" x2="${X(4)}" y1="0" y2="0"><stop stop-color="#4fbba6"/><stop offset=".55" stop-color="#5cc6d8"/><stop offset="1" stop-color="#6fdcae"/></linearGradient>
      <linearGradient id="gk-tag"><stop stop-color="#5bc4de"/><stop offset="1" stop-color="#5dcdb0"/></linearGradient></defs>${grid}<path d="${path}" class="curve"/>${dots}</svg>`;
  }
  // 智学网的雷达图：语数英在右半边，三门选科绕回来
  function radar(now,before,names,half,most) {
    const at=(i,k)=>{ const a=(i*60-90)*Math.PI/180; return [177+Math.cos(a)*k,127+Math.sin(a)*k]; };
    const ring=f=>names.map((_,i)=>at(i,95*Math.max(.03,typeof f==='number'?f:f[i])).map(n=>n.toFixed(1)).join()).join(' ');
    const line=(f,cls)=>`<polygon points="${ring(f)}" class="${cls}"/>${f.map((_,i)=>{ const [x,y]=at(i,95*Math.max(.03,f[i])); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.8" class="${cls} pt"/>`; }).join('')}`;
    return `<svg class="radar" viewBox="0 0 354 258" role="img" aria-label="${names.map((n,i)=>`${n} ${Math.round(now[i]*100)}%`).join('，')}">
      ${[1,2,3,4,5,6].map(k=>`<polygon points="${ring(k/6)}" class="rule"/>`).join('')}${names.map((_,i)=>`<path d="M177 127L${at(i,95).join(' ')}" class="rule"/>`).join('')}
      <polygon points="${ring(half/most)}" class="mid"/>${before?line(before,'usual'):''}${line(now,'mine')}
      ${names.map((n,i)=>{ const [x,y]=at(i,i%3?124:119); return `<text x="${x}" y="${y+5}" text-anchor="middle">${n}</text>`; }).join('')}</svg>`;
  }

  // 逐题回看：答题卡下面的题目列表，插图换成彩色的
  function detail(x,r,s,ctx) {
    const q=x.qs.find(q=>q.id===r.id);
    const mine=r.mineEn?L(r.mine,r.mineEn):r.mine==='未作答'?L('未作答','Unanswered'):`<span lang="zh-CN">${r.mine}</span>`;
    return `<div class="open"><div lang="zh-CN">${q.material?`<div class="material">${q.material}</div>`:''}${q.q}${window.GAOKAO_FIGURE(q.id==='dl2'?'beng':q.fig,ctx,'',true)}
      ${q.o?.map((t,i)=>`<div>${letters[i]}．${t}</div>`).join('') || ''}</div>
      <p>${L('你的答案','Your answer')}　${mine}<br>${L('正确答案','Correct answer')}　<span lang="zh-CN">${r.right}</span></p>
      ${r.pray?`<small>${L('祈请','Asked')} <span lang="zh-CN">${person(x,r).name}</span> ${r.pray.n===2?L('第 2 次 · 减半','2nd time · half credit'):L('第 1 次','1st time')}</small>`:''}</div>`;
  }
  const item=(x,r,s,ctx)=>`<details class="item"><summary><b>${r.no}</b><span lang="zh-CN">${r.t}</span>${SHEET.mark(r.got,r.full)}</summary>${detail(x,r,s,ctx)}</details>`;
  function paper(x,sub,s,ctx,form,again) {
    const plain=form.name.trim(), plainSchool=(form.school || '').trim(), rows=x.rows.filter(r=>r.id!=='base' && r.id!=='essay');
    const seat=String(form.seat).padStart(2,'0');
    return `<div class="scan"><div class="pages">${SHEET.front(x,sub,s,{plain,plainSchool,who:ctx.esc(plain),school:ctx.esc(plainSchool),seat:form.seat,year:year(s.combo),no:`${year(s.combo)-2000}0019${seat}`,klass:again?'高三复读班':'高三(19)班',pages:sub.essay?2:1})}
      ${sub.essay?SHEET.essay(s.essay,window.GAOKAO_ESSAY.of(s.combo),essayOf(s.combo).no,2,essayOf(s.combo).title,area(s.combo).id==='sh'):''}</div></div>
      <h2 class="each">${L('逐题回看','Question by question')}</h2>${rows.map(r=>item(sub,r,s,ctx)).join('')}
      ${sub.essay?`<details class="item"><summary><b>${essayOf(s.combo).no}</b><span>${L('作文题目','Essay prompt')}</span></summary><div class="open" lang="zh-CN">${prompt(s.combo)}</div></details>`:''}`;
  }

  function show(view,s,ctx,{reset,name,form,past,date}) {
    document.body.dataset.gk='zhixue';
    const {combo}=s, here=area(combo), sh=here.id==='sh', {most}=here, WIDE=bands(combo), subjects=plan(combo), ORDER=order(combo), MIDDLE=middle(combo);
    const result=window.GAOKAO_SCORE.score(s), by=id=>result.subjects.find(x=>x.id===id), sub=id=>subjects.find(x=>x.id===id);
    // 以往某一次里这一科的分；那次没选这科就是 undefined
    const once=(r,id)=>r.scores[plan(r.combo).findIndex(x=>x.id===id)], tabs=['all',...ORDER];
    const now=band(result.total,combo), total=n=>({label:String(n.total),date:n.date,...band(n.total,n.combo)});
    const history=[...past.map(total),{label:String(result.total),date,...now}];
    const card=(title,html,help='')=>`<section class="card2">${title?`<h2${help?' class="soft"':''}>${title}</h2>`:''}${help?`<details class="help"><summary>${L('说明','Notes')}<i aria-hidden="true">?</i></summary><p>${help}</p></details>`:''}${html}</section>`;
    const legend=`<p class="legend"><span class="mine">${L('本次水平','This time')}</span><span class="usual">${L('平时水平','Usual')}</span><span class="mid">${L(sh?'全市中等水平':'全省中等水平',sh?'City median':'Provincial median')}</span></p>`;
    // 智学网的色带能切班级、年级、联考。班里和年级里只有你一个人来考
    const SCOPES=[['class','班级','Class'],['grade','年级','Year'],['all','联考',sh?'City':'Province']], ALONE={
      class:['你们班就你一个人来考。第一名，也是倒数第一名。','You are the only one in your class who sat it. First place, and last place.'],
      grade:['年级里也只有你。年级段长想找人谈话，只能找你。','You are the whole year group. When the head of year needs a word with someone, it is you.']
    };
    let scope='all', tab='all';
    const belt=(b,words)=>{
      const top=scope!=='all', at=top?1:b.at;
      return `<div class="seg" role="group" aria-label="${L('比较范围','Compare with')}">${SCOPES.map(([id,zh,en])=>`<button data-s="${id}" aria-pressed="${id===scope}">${L(zh,en)}</button>`).join('')}</div>
        <div class="belt" role="img" aria-label="${top?G('A'):G(b.grade)}"><svg viewBox="0 0 14 17" style="left:${(at*100).toFixed(1)}%" aria-hidden="true"><path d="M0 0H1.6V1Q5 -.6 7.5 1T14 1V10Q10 11.6 7.5 10T1.6 10V17H0Z"/></svg><div>${WIDE.map(([g,w])=>`<i style="flex:${w}"><span>${g}${L(g==='E'?'<br>等':'等','')}</span></i>`).join('')}</div></div>
        <p class="words">${top?L(...ALONE[scope]):words}</p>`;
    };
    const RULE=sh?L(`等级照上海等级考的比例切：前 15% 是 A，往下依次 30%、30%、20%、5%，用 ${year(combo)} 年上海一分一段表算。每重考一次多一个点，最多显示最近五次。`,`Bands follow Shanghai’s grading: the top 15% get A, then 30%, 30%, 20% and 5%, using the ${year(combo)} score table. Each retake adds a dot, up to five.`):L(`等级照福建赋分的比例切：前 15% 是 A，往下依次 35%、35%、13%、2%，用 ${year(combo)} 年${track(combo)}一分一段表算。每重考一次多一个点，最多显示最近五次。`,`Bands follow Fujian’s scaling: the top 15% get A, then 35%, 35%, 13% and 2%, using the ${year(combo)} score table. Each retake adds a dot, up to five.`);
    const rule=(more='')=>`<details class="rules"><summary>${L('*参考教育部门等级划分规则呈现成绩（查看说明）','*Shown in grade bands under the official scaling rules (view notes)')}</summary><p>${RULE}${more}</p></details>`;
    const EXAM=sh?L(`${year(combo)}年普通高考（上海）`,`${year(combo)} Gaokao, Shanghai`):combo?.startsWith('ls')?L(`${year(combo)}年普通高考（福建 · 历史）`,`${year(combo)} Gaokao, Fujian History`):L(`${year(combo)}年普通高考（福建 · 物理）`,`${year(combo)} Gaokao, Fujian Physics`);
    const people=[], wide=matchMedia('(min-width:900px)');
    result.subjects.forEach((x,i)=>{ for (const r of x.rows) if (r.pray) people.push([person(subjects[i],r),subjects[i],r]); });

    // 外号：总称和组合称号配图，学科外号列一行；没有组合时前两科也配图
    const {art,called}=window.GAOKAO_TRAITS, SCORES=result.subjects.map(x=>x.absent?null:x.scaled), NICKS=window.GAOKAO_RECORD.nicks(SCORES,combo), MIXES=window.GAOKAO_RECORD.mixes(SCORES,combo);
    const nick=id=>{ const c=called(id); return `<div class="trait">${art(ctx,id,'nick')}<div><b>${c.name}</b><br>${c.say}</div></div>`; };
    const head=sub(NICKS[0])?(MIXES.length?0:2):1, big=[...NICKS.slice(0,head),...MIXES], rest=NICKS.slice(head);
    function all() {
      const fulls=ORDER.map(id=>sub(id).full), old=past.filter(r=>electives(r.combo)===electives(combo)).map(r=>({scores:ORDER.map(id=>once(r,id))}));
      return card('',`<p class="big"><b>${result.total}</b>/${most}</p>${belt(now,L(...(sh?SH_REMARK:REMARK)[now.grade]))}
          <p class="dim">${line(result.total,combo,result.core)}${result.boost?L(`。其中 ${result.boost} 分是横幅喊的`,`. The banner added ${result.boost}`):''}</p><h3>${EXAM}</h3>${trend(history,wide.matches)}${rule()}<p class="dim">${past.length?L(`第 ${past.length+1} 次。${result.total>past.at(-1).total?'涨了。':result.total<past.at(-1).total?'掉了。但这次的掉，和上次的涨，都是你。':'一分不差，稳得可怕。'}`,
          `Attempt ${past.length+1}. ${result.total>past.at(-1).total?'Up.':result.total<past.at(-1).total?'Down. Both the rise and the dip are you.':'Exactly the same. Frighteningly steady.'}`)
          :L('一个点连不成线。想看趋势，再考一次。','One dot is not a trend. Take it again to draw the line.')}</p>`)+
        card(L('发挥水平学科诊断','Subject diagnosis'),radar(ORDER.map(id=>(by(id).absent?0:by(id).scaled)/sub(id).full),usual(old,fulls),ORDER.map(id=>name(sub(id))),MIDDLE,most)+legend,
          L(`越靠外，得分率越高。灰线是${sh?'全市':'全省'}中位数 ${MIDDLE} 分折成的得分率，六科用同一个。同一套选科考过两次以上，才有平时水平。`,`Further out means a higher share of the marks. The grey line is the ${sh?'city':'provincial'} median, ${MIDDLE} of ${most}, for every subject. Usual level appears from your second attempt with the same subjects.`))+
        card(L('考场画像','Exam profile'),result.portraits.map(p=>`<div class="trait">${window.GAOKAO_TRAITS.art(ctx,p.id)}<div><b>${name(p)}</b><br>${L(p.text,p.enText)}</div></div>`).join('')+`<a class="all12" href="#/v/gaokao/atlas">${L('十二种都看看','See all twelve')}</a>`)+
        card(L('同学怎么叫你','What they call you'),big.map(nick).join('')+(rest.length?`<p class="also">${rest.map(id=>`<span>${name(sub(id))} <b>${called(id).name}</b></span>`).join('')}</p>`:'')+`<a class="all12" href="#/v/gaokao/atlas/calls">${L('都有什么叫法','See all nicknames')}</a>`)+
        (people.length?card(L('祈请名册','People you asked'),people.map(([p,x,r])=>`<div class="visitor"><img width="37" height="47" alt="" src="${ctx.asset('assets/img/gaokao/'+p.id+'.webp')}">
          <div><b lang="zh-CN">${p.name}</b>　${name(x)} · <span lang="zh-CN">${r.t}</span></div><span>${L(r.pray.n+' 次',r.pray.n===1?'Once':'Twice')}</span></div>`).join('')):'');
    }
    function one(id) {
      const x=by(id), u=sub(id), g=level(x.scaled,x.full,combo), scaled=scaledIn(id,combo);
      const line=[...past.filter(r=>once(r,id)!==undefined).map(r=>({label:once(r,id)===null?L('缺考','Absent'):String(once(r,id)),date:r.date,...level(once(r,id),x.full,r.combo)})),{label:x.absent?L('缺考','Absent'):String(x.scaled),date,...g}];
      return card('',`<p class="big"><b>${x.absent?L('缺考','Absent'):x.scaled}</b>${x.absent?'':`/${x.full}`}</p>${belt(g,scaled && !x.absent?sh?L(`卷面 ${x.raw} 分，等级 ${letter(x.scaled)}，计 ${x.scaled} 分。等级只是示意。`,`Raw ${x.raw}, grade ${letter(x.scaled)}, counted as ${x.scaled}. The grade is illustrative.`):L(`卷面 ${x.raw} 分，赋分后 ${x.scaled} 分。赋分只是示意。`,`Raw ${x.raw}, scaled ${x.scaled}. The scaling is illustrative.`):x.absent?L('没去，也就没有失误。','You did not go, so you made no mistakes.'):'')}
          <h3>${EXAM}</h3>${trend(line,wide.matches)}${rule(sh && scaled?L('等级考按等级取那一段的中间，只是示意。',' Level exams sit at the middle of their grade step.'):L(`单科没有${sh?'全市':'全省'}的分数分布，按得分率折算，只是示意。`,' Subject bands are estimated from your share of the marks.'))}`)+
        `<section class="card2 raw"><h2>${L('原卷批阅','Marked paper')}</h2><button class="enlarge">${L('看大图','Enlarge')}</button>${paper(x,u,s,ctx,form,past.length>0)}</section>`+(NICKS.includes(id)?card(L('同学怎么叫你','What they call you'),nick(id)):'');
    }
    // 错题本：网页版顶栏里的一项，六科丢过分的题排在一起
    function wrong() {
      const list=ORDER.map(id=>[sub(id),by(id).rows.filter(r=>r.id!=='base' && r.id!=='essay' && r.got<r.full)]).filter(a=>a[1].length);
      return card(L('错题本','Mistakes'),list.length?list.map(([x,rows])=>`<h3>${name(x)}</h3>${rows.map(r=>item(x,r,s,ctx)).join('')}`).join('')
        :`<p>${L('一道都没错。这本子白买了。','Not a single mistake. What a waste of a notebook.')}</p>`);
    }
    view.innerHTML=`<div class="gk zhixue"><div class="phone"><div class="webbar"><div><span class="logo">${owl}<span><b>智学网</b><small>让学习更简单</small></span></span>
      <nav aria-label="${L('智学网','Zhixue')}"><a href="#/v/gaokao">${L('首页','Home')}</a><button data-w="all">${L('成绩报告','Reports')}</button><button data-w="again">${L('练习中心','Practice')}</button><button data-w="wrong">${L('错题本','Mistakes')}</button></nav>
      <span class="user"><i aria-hidden="true">${ctx.esc([...(form.name.trim() || '考')][0])}</i>${ctx.esc(form.name.trim()) || L('考生','Candidate')}</span></div></div>
      <div class="examhead"><div><b>${EXAM}</b><small>${date}</small></div><button data-w="each"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 3 4V19Q8 18 12 21Q16 18 21 19V4Q16 3 12 6V21M6 8.500h3M6 12h3M15 12l2 2 4-4"/></svg>${L('解析','Review')}</button><button data-w="raw"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3H15L19 7V21H5ZM15 3V7H19M8 11H16M8 14.500H16M8 18H13"/></svg>${L('原卷','Paper')}</button></div><header><a href="#/v/gaokao/exam" aria-label="${L('返回成绩单','Back to score report')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12H3M11 4l-8 8 8 8"/></svg></a>
      <h1>${L('学情报告','Learning Report')}</h1><button class="more" aria-label="${L('再考一次','Take it again')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18"/></svg></button></header>
      <div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" data-t="${t}">${t==='all'?L('全科','All'):name(sub(t))}</button>`).join('')}</div>
      <main role="tabpanel" tabindex="-1"></main>
      <footer><button class="reset">${L('不服，再考一次','Take it again')}</button>${trail('zhixue',s)}
      <small>${L('人格档案馆仿制的页面，与智学网无关，分数也不是真的','A Persona Archive imitation, not affiliated with Zhixue. Scores are not real.')}</small></footer></div></div>`;
    const $=sel=>view.querySelector(sel), main=$('main');
    function pick(t) {
      tab=t;
      main.innerHTML=t==='all'?all():t==='wrong'?wrong():one(t);
      for (const b of view.querySelectorAll('.webbar [data-w]')) b.setAttribute('aria-pressed',b.dataset.w===(t==='wrong'?'wrong':'all'));
      for (const b of view.querySelectorAll('.tabs button')) {
        const on=b.dataset.t===t;
        b.setAttribute('aria-selected',on);
        b.tabIndex=on || (t==='wrong' && b.dataset.t==='all')?0:-1;
        if (on) { const w=b.parentNode; w.scrollLeft=b.offsetLeft-w.clientWidth/2+b.offsetWidth/2; }
      }
      window.scrollTo(0,0);
    }
    main.onclick=e=>{
      const s=e.target.closest('.seg button'), scan=e.target.closest('.scan,.enlarge') && main.querySelector('.pages');
      if (s) {
        const y=window.scrollY;
        scope=s.dataset.s;
        pick(tab);
        window.scrollTo(0,y);
        main.querySelector(`[data-s="${scope}"]`).focus({preventScroll:true});
      } else if (scan) enlarge(scan);
    };
    // 点开原卷：按大尺寸铺开，两个方向都能拖着看
    function enlarge(pages) {
      const box=document.createElement('dialog');
      box.className='gk zhixue viewer';
      box.innerHTML=`<button class="close" aria-label="${L('关闭','Close')}">×</button><div class="pages" tabindex="0" autofocus>${pages.innerHTML}</div>`;
      view.append(box);
      box.onclick=e=>{ if (e.target.closest('.close') || e.target===box) box.close(); };
      box.onclose=()=>{ box.remove(); main.querySelector('.enlarge')?.focus({preventScroll:true}); };
      box.showModal();
    }
    $('.tabs').onclick=e=>{ const b=e.target.closest('button'); if (b) pick(b.dataset.t); };
    // 和应用里一样，左右滑换科目。图表和答题卡都不横着滚，不会抢
    let from;
    main.addEventListener('touchstart',e=>{ const t=e.touches[0]; from=e.touches.length===1 && t.clientX>28 && t.clientX<innerWidth-28 && !e.target.closest('details[open] .open')?[t.clientX,t.clientY,Date.now()]:null; },{passive:true});
    main.addEventListener('touchend',e=>{
      if (!from || wide.matches || getSelection().toString()) return;
      const t=e.changedTouches[0], dx=t.clientX-from[0], dy=t.clientY-from[1], k=tabs.indexOf(tab)+(dx<0?1:-1);
      if (Date.now()-from[2]<600 && Math.abs(dx)>64 && Math.abs(dx)>Math.abs(dy)*2 && tab!=='wrong' && tabs[k]) pick(tabs[k]);
    },{passive:true});
    $('.tabs').onkeydown=e=>{
      const step={ArrowRight:1,ArrowLeft:-1}[e.key];
      if (!step) return;
      const bs=[...view.querySelectorAll('.tabs button')], b=bs[(bs.indexOf(document.activeElement)+step+bs.length)%bs.length];
      e.preventDefault();
      pick(b.dataset.t);
      b.focus({preventScroll:true});
    };
    for (const b of view.querySelectorAll('[data-w]')) b.onclick=()=>{
      const w=b.dataset.w;
      if (w==='again') return reset();
      if (w==='all' || w==='wrong') return pick(w);
      // 解析、原卷都在单科里，还在全科就先翻到语文
      if (!ORDER.includes(tab)) pick(ORDER[0]);
      main.querySelector(w==='raw'?'.raw':'.each').scrollIntoView({block:'start'});
    };
    const redraw=()=>pick(tab);
    wide.addEventListener('change',redraw);
    $('.reset').onclick=$('.more').onclick=reset;
    pick('all');
    return ()=>wide.removeEventListener('change',redraw);
  }
  window.GAOKAO_ZHIXUE={show,level,usual};
})();
