/* 高考册 · 考前手续：选科、分班、报名、准考证 */
(function () {
  'use strict';
  const node=typeof window==='undefined';
  const {roster}=node?require('./pray.js'):window.GAOKAO_PRAY;
  const {plan,pool,COMBOS,SH_COMBOS,PAPERS,SHANGHAI,ALL,peers,paper,shift,year,known}=node?require('./data.js'):window.GAOKAO_DATA;
  const FIRST=[['wl','物理','Physics'],['ls','历史','History']];
  const SECOND=[['hx','化学','Chemistry'],['sw','生物','Biology'],['zz','思想政治','Politics'],['dl','地理','Geography']];
  const STEPS=['choose','class','apply','ticket'];
  const LIMIT=12, SCHOOL=16;
  const fresh=()=>({v:1,step:'choose',first:'',second:[],name:'',school:'',seat:1+Math.floor(Math.random()*30)});
  const inside=(list,id)=>list.some(x=>x[0]===id);
  // 上海没有首选再选，六科里任选三科，记在 three 里；where 不写就是福建
  const SIX=[...FIRST,...SECOND], inSh=f=>f.where==='sh';
  const picked=f=>inSh(f)?f.three:[f.first,...f.second].filter(Boolean);
  const full=f=>inSh(f)?f.three.length===3:!!f.first && f.second.length===2;
  // 上海哪几科一份卷子都没有，选科那一页就先不让选
  const missing=SIX.map(x=>x[0]).filter(id=>!SHANGHAI.some(P=>P.pool.some(x=>x.id===id)));
  // 十二种组合都开了班
  const open=full;
  // 选科志愿表对应哪个组合；没填完按物化地算
  const base=f=>inSh(f)?SH_COMBOS.find(c=>full(f) && f.three.every(id=>c.match(/../g).includes(id))) || SH_COMBOS[0]:COMBOS.find(c=>full(f) && c.startsWith(f.first) && f.second.every(id=>c.slice(2).includes(id))) || COMBOS[0];
  // 这几科里，某份卷子还缺哪几科；不说就是 2023 年的
  const lack=(f,P=PAPERS[1])=>(inSh(f)?pool.filter(x=>['yw','sx','yy',...f.three].includes(x.id)):plan(base(f))).filter(x=>!P.pool.some(y=>y.id===x.id));
  // 报名表上考哪一份：2022、2023 记在 year 里，往后的卷子记在 paper 里。什么都不写就是 2022；换了选科配不齐，也退回 2022
  const combo=f=>inSh(f)?[f.paper,...SHANGHAI.map(P=>P.key)].map(key=>base(f)+key).find(known) || SH_COMBOS[0]+SHANGHAI[0].key
    :shift(base(f),f.paper || f.year || 2022) || base(f);
  // 改考另一份，to 写年份或卷子的 key
  function turn(f,to) {
    const P=(typeof to==='number'?PAPERS:ALL).find(P=>P.key===to || P.year===to);
    move(f,P.area==='sh'?'sh':'fj');
    delete f.paper; delete f.year;
    if (P.year<2024 && !inSh(f)) f.year=P.year; else f.paper=P.key;
    return f;
  }
  // 换省份，选好的科能带过去就带过去；带不过去的要回去重选
  function move(f,to) {
    if (to===(inSh(f)?'sh':'fj')) return f;
    const had=picked(f), first=had.filter(id=>inside(FIRST,id));
    delete f.paper; delete f.year;
    if (to==='sh') Object.assign(f,{where:'sh',three:had.filter(id=>!missing.includes(id)),paper:SHANGHAI[0].key,first:'',second:[]});
    else {
      delete f.where; delete f.three;
      Object.assign(f,first.length===1 && had.length===3?{first:first[0],second:had.filter(id=>id!==first[0])}:{first:'',second:[]});
    }
    return f;
  }
  function valid(f) {
    if (!f || typeof f!=='object' || f.v!==1 || !STEPS.includes(f.step) || typeof f.name!=='string' || [...f.name].length>LIMIT ||
        // 早先的报名表没有学校一栏
        ('school' in f && (typeof f.school!=='string' || [...f.school].length>SCHOOL)) ||
        ('where' in f && (f.where!=='sh' || !Array.isArray(f.three) || f.three.length>3 || new Set(f.three).size!==f.three.length ||
          !f.three.every(id=>inside(SIX,id) && !missing.includes(id)) || !SHANGHAI.some(P=>P.key===f.paper) || 'year' in f || f.first || f.second?.length)) ||
        ('year' in f && f.year!==2022 && f.year!==2023) || ('paper' in f && !(inSh(f)?SHANGHAI:PAPERS.filter(P=>P.year>2023)).some(P=>P.key===f.paper)) || !Number.isInteger(f.seat) || f.seat<1 || f.seat>30 || !(f.first==='' || inside(FIRST,f.first)) || !Array.isArray(f.second) ||
        f.second.length>2 || new Set(f.second).size!==f.second.length || !f.second.every(id=>inside(SECOND,id))) return false;
    return f.step==='choose' || full(f);
  }
  const pick=(list,id,most=2)=>list.includes(id)?list.filter(x=>x!==id):list.length<most?[...list,id]:list;
  // 同班同学就是祈请名册上的人，只来自己考的那六科，自己按座位号插在中间
  function classmates(f) {
    const all=(full(f)?plan(combo(f)).flatMap(x=>roster[x.id]):Object.values(roster).flat()).map(p=>p.name);
    all.splice(f.seat%(all.length+1),0,null);
    return all;
  }
  const api={fresh,valid,full,open,pick,classmates,combo,turn,move,lack,missing,FIRST,SECOND,STEPS,LIMIT,SCHOOL};
  if (node) { module.exports=api; return; }

  const {L}=PA;
  const label=(f,list=[...FIRST,...SECOND])=>list.filter(([id])=>picked(f).includes(id)).map(x=>L(x[1],x[2])).join(L('、',', '));
  const track=f=>f.first==='ls'?L('历史科目组','History'):L('物理科目组','Physics');
  const day=x=>L(`${x.date[0]} 月 ${x.date[1]} 日`,`${['May','June','July'][x.date[0]-5]} ${x.date[1]}`);
  const time=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');

  function show(view,f,ctx,{save,enter}) {
    const $=sel=>view.querySelector(sel), me=()=>ctx.esc(f.name.trim()) || L('考生','Candidate');
    const go=step=>{ f.step=step; save(); draw(); };
    function sheet(html,cls='') {
      const n=STEPS.indexOf(f.step);
      view.innerHTML=`<div class="gk desk"><section class="form ${cls}"><small class="nth">${L(`考前手续 ${n+1}／4`,`Before the exam ${n+1}/4`)}</small>${html}</section></div>`;
      window.scrollTo(0,0);
      $('h1').focus({preventScroll:true});
    }
    const nameRow=`<tr><th><label for="gk-name">${L('姓名','Name')}</label></th><td><input id="gk-name" type="text" autocomplete="off" spellcheck="false" placeholder="${L('可以不填','Optional')}">
      <small>${L('只存在这台设备上，会印在准考证、成绩单和通知书上。','Stays on this device. It appears on your ticket, score report and letter.')}</small></td></tr>`;
    const schoolRow=()=>`<tr><th><label for="gk-school">${L('毕业学校','School')}</label></th><td><input id="gk-school" type="text" autocomplete="off" spellcheck="false" placeholder="${L('可以不填','Optional')}">
      <small>${L(inSh(f)?'只存在这台设备上。上海的答题纸没有学校这一栏，空着也行。':'只存在这台设备上，会印在智学网的答题卡上。',inSh(f)?'Stays on this device. Shanghai answer sheets have no school field, so leave it blank if you like.':'Stays on this device. It appears on your Zhixue answer sheets.')}</small></td></tr>`;
    function bind(id,key,limit,then=()=>{}) {
      const el=$(id);
      let composing=false;
      el.value=f[key] || '';
      const read=()=>{ f[key]=[...el.value].slice(0,limit).join(''); if (el.value!==f[key]) el.value=f[key]; save(); then(); };
      el.addEventListener('compositionstart',()=>{ composing=true; });
      el.addEventListener('compositionend',()=>{ composing=false; read(); });
      el.addEventListener('input',e=>{ if (!composing && !e.isComposing) read(); });
      el.addEventListener('blur',()=>{ composing=false; read(); });
    }
    const choice=(type,[id,zh,en],name=type)=>`<label class="tick"><input type="${type}" name="${name}" value="${id}"><span>${L(zh,en)}</span></label>`;
    const place=`<tr><th>${L('省份','Province')}</th><td><div class="ticks">${choice('radio',['fj','福建','Fujian'],'where')}${choice('radio',['sh','上海','Shanghai'],'where')}</div></td></tr>`;

    function choose() {
      sheet(`<h1 tabindex="-1">${L('选科志愿表','Subject selection form')}</h1>
        <table><tbody>${nameRow}${place}
        ${inSh(f)?`<tr><th>${L('等级考科目','Electives')}<small>${L('六选三','Pick three')}</small></th><td><div class="ticks three">${SIX.map(x=>choice('checkbox',x)).join('')}</div>${missing.length?`<small>${L(`上海的${missing.map(id=>SIX.find(x=>x[0]===id)[1]).join('、')}卷没有公开，暂时选不了。`,`No ${missing.map(id=>SIX.find(x=>x[0]===id)[2]).join(' or ')} paper from Shanghai is public, so it cannot be picked yet.`)}</small>`:''}</td></tr>`:`<tr><th>${L('首选科目','First choice')}<small>${L('二选一','Pick one')}</small></th><td><div class="ticks">${FIRST.map(x=>choice('radio',x)).join('')}</div></td></tr>
        <tr><th>${L('再选科目','Electives')}<small>${L('四选二','Pick two')}</small></th><td><div class="ticks">${SECOND.map(x=>choice('checkbox',x)).join('')}</div></td></tr>`}
        <tr><th>${L('学生签名','Signature')}</th><td class="signed" aria-live="polite"></td></tr></tbody></table>
        <p>${L('语文、数学、外语是必考，不用选。学校说交了表就不能换。这里可以，准考证那页有得改。','Chinese, Maths and English are compulsory. Schools say your choice is final. Here you can change it on the ticket page.')}</p>
        <div class="actions"><button class="primary">${L('交表','Submit')}</button><span class="lack" role="status"></span></div>`);
      const boxes=[...view.querySelectorAll('.ticks input:not([name=where])')];
      for (const b of view.querySelectorAll('[name=where]')) {
        b.checked=b.value===(inSh(f)?'sh':'fj');
        b.onchange=()=>{ move(f,b.value); save(); draw(); $(`[name=where][value=${b.value}]`).focus({preventScroll:true}); };
      }
      function sync() {
        for (const b of boxes) {
          b.checked=picked(f).includes(b.value);
          b.disabled=b.type==='checkbox' && !b.checked && (inSh(f)?f.three.length===3 || missing.includes(b.value):f.second.length===2);
        }
        $('.signed').textContent=f.name.trim();
        $('.primary').disabled=!full(f);
        const need=inSh(f)?3-f.three.length:2-f.second.length;
        $('.lack').textContent=full(f)?'':L('还差','Still to pick: ')+[f.first || inSh(f)?'':L('首选科目','first choice'),need?L(inSh(f)?` ${need} 科`:`再选 ${need} 科`,`${need} elective${need>1?'s':''}`):''].filter(Boolean).join(L('、',', '));
      }
      for (const b of boxes) b.onchange=()=>{
        if (inSh(f)) f.three=pick(f.three,b.value,3);
        else if (b.type==='radio') f.first=b.value;
        else f.second=pick(f.second,b.value);
        save();
        sync();
      };
      bind('#gk-name','name',LIMIT,sync);
      sync();
      $('.primary').onclick=()=>go('class');
    }
    function classes() {
      sheet(`<h1 tabindex="-1">${L('高二年级分班名单','Year 11 class lists')}</h1>
        <h2>${L('高二（19）班','Class 19')}　${label(f)}</h2>
        <p>${L('找到自己的名字，点一下。','Find your name and tap it.')}</p>
        <ol class="names">${classmates(f).map((n,i)=>`<li><i>${String(i+1).padStart(2,'0')}</i>${n===null?`<button>${me()}</button>`:`<span lang="zh-CN">${n}</span>`}</li>`).join('')}</ol>`,'pinned');
      $('.names button').onclick=()=>go('apply');
    }
    function apply() {
      sheet(`<h1 tabindex="-1">${L('普通高考报名表','Gaokao registration form')}</h1>
        <table><tbody><tr><th><label for="gk-year">${L('年份','Year')}</label></th><td><select id="gk-year">${peers(paper(combo(f))).map(P=>{ const gone=lack(f,P); return `<option value="${P.key}" ${gone.length?'disabled':''}>${gone.length?L(`${P.year}（${gone.map(x=>x.name).join('、')}卷还没到）`,`${P.year} (no ${gone.map(x=>x.en).join(' or ')} paper yet)`):P.year}</option>`; }).join('')}</select></td></tr>
        <tr><th><label for="gk-where">${L('省份','Province')}</label></th><td><select id="gk-where"><option value="fj">${L('福建','Fujian')}</option><option value="sh">${L('上海','Shanghai')}</option>${[['北京','Beijing'],['江苏','Jiangsu'],['河南','Henan'],['广东','Guangdong']].map(x=>`<option disabled>${L(x[0]+'（还没设考点）',x[1]+' (no site yet)')}</option>`).join('')}</select></td></tr>
        ${nameRow}${schoolRow()}
        ${inSh(f)?'':`<tr><th>${L('科类','Track')}</th><td>${track(f)}</td></tr>`}
        <tr><th>${L('选考科目','Electives')}</th><td>${label(f,inSh(f)?SIX:SECOND)}</td></tr>
        <tr><th>${L('外语语种','Language')}</th><td>${L('英语，听力免考','English, no listening test')}</td></tr></tbody></table>
        <div class="actions"><button class="primary">${L('提交报名','Register')}</button></div>`);
      bind('#gk-name','name',LIMIT);
      bind('#gk-school','school',SCHOOL);
      $('#gk-year').value=paper(combo(f)).key;
      $('#gk-year').onchange=e=>{ turn(f,e.target.value); save(); };
      $('#gk-where').value=inSh(f)?'sh':'fj';
      // 换了省份，科目带不过去就回去重选
      $('#gk-where').onchange=e=>{ move(f,e.target.value); if (!full(f)) return go('choose'); save(); draw(); $('#gk-where').focus({preventScroll:true}); };
      $('.primary').onclick=()=>go('ticket');
    }
    function ticket() {
      sheet(`<h1 tabindex="-1">${L('准考证','Admission ticket')}</h1>
        <p class="exam">${inSh(f)?L(`${year(combo(f))} 年上海市普通高校招生考试（含学业水平等级性考试）`,`${year(combo(f))} Shanghai college entrance and level examinations`):L(`${year(combo(f))} 年普通高等学校招生全国统一考试（福建）`,`${year(combo(f))} National College Entrance Examination, Fujian`)}</p>
        <div class="permit"><dl><div><dt>${L('姓名','Name')}</dt><dd>${me()}</dd></div>${inSh(f)?'':`<div><dt>${L('科类','Track')}</dt><dd>${track(f)}</dd></div>`}
          <div><dt>${L('选考','Electives')}</dt><dd>${label(f,inSh(f)?SIX:SECOND)}</dd></div>
          <div><dt>${L('考点','Site')}</dt><dd>${L('人格档案馆','Persona Archive')}</dd></div>
          <div><dt>${L('考场','Room')}</dt><dd>${L('第 19 考场','19')}</dd></div><div><dt>${L('座位','Seat')}</dt><dd>${L(`${f.seat} 号`,f.seat)}</dd></div></dl>
          <svg class="photo" viewBox="0 0 84 112" role="img" aria-label="${L('照片','Photo')}"><path d="M42 24c12 0 18 8 18 20s-7 23-18 23-18-11-18-23 6-20 18-20ZM8 112c2-24 14-33 34-33s32 9 34 33"/><path d="M24 43c4-10 9-13 18-13s14 3 18 13"/></svg></div>
        <table><thead><tr><th>${L('日期','Date')}</th><th>${L('科目','Subject')}</th><th>${L('起止时间','Time')}</th></tr></thead>
        <tbody>${plan(combo(f)).map(x=>`<tr><td>${day(x)}</td><td>${L(x.name,x.en)}</td><td>${time(x.start)}—${time(x.end)}</td></tr>`).join('')}</tbody></table>
        <ol class="rules"><li>${L('考场上的一分钟，在这里是一秒。时间故意不够，写不完、靠猜都正常。','One exam minute takes one second here. Time is short on purpose, so guessing is normal.')}</li>
          <li>${L(`卷子上圈的不算分，${inSh(f)?'答题纸':'答题卡'}涂满才算。`,"Circles on the paper don't count. Fill the answer sheet.")}</li>
          <li>${L('一道题看久了，可以祈请本学科的名人。','If you are stuck on a question for a while, you can ask a famous name for help.')}</li></ol>
        <small>${L('人格档案馆模拟，不是真实的准考证','A Persona Archive simulation, not a real admission ticket')}</small>
        <div class="actions"><button class="primary">${L('进考场','Enter exam room')}</button><button class="again">${L('改年份、姓名和学校','Change year, name or school')}</button><button class="other">${L('重新选科','Change subjects')}</button></div>`,'pass');
      $('.primary').onclick=enter;
      $('.again').onclick=()=>go('apply');
      $('.other').onclick=()=>go('choose');
    }
    function draw() { ({choose,class:classes,apply,ticket})[f.step](); }
    draw();
  }
  window.GAOKAO_PAPERS={...api,show};
})();
