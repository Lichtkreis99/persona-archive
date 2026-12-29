/* 高考册 · 考前手续：选科、分班、报名、准考证 */
(function () {
  'use strict';
  const node=typeof window==='undefined';
  const {roster}=node?require('./pray.js'):window.GAOKAO_PRAY;
  const {plan,COMBOS,PAPERS,paper,shift,year}=node?require('./data.js'):window.GAOKAO_DATA;
  const FIRST=[['wl','物理','Physics'],['ls','历史','History']];
  const SECOND=[['hx','化学','Chemistry'],['sw','生物','Biology'],['zz','思想政治','Politics'],['dl','地理','Geography']];
  const STEPS=['choose','class','apply','ticket'];
  const LIMIT=12, SCHOOL=16;
  const fresh=()=>({v:1,step:'choose',first:'',second:[],name:'',school:'',seat:1+Math.floor(Math.random()*30)});
  const inside=(list,id)=>list.some(x=>x[0]===id);
  const full=f=>!!f.first && f.second.length===2;
  // 十二种组合都开了班
  const open=full;
  // 选科志愿表对应哪个组合；没填完按物化地算
  const base=f=>COMBOS.find(c=>full(f) && c.startsWith(f.first) && f.second.every(id=>c.slice(2).includes(id))) || COMBOS[0];
  // 这几科里，某份卷子还缺哪几科；不说就是 2023 年的
  const lack=(f,P=PAPERS[1])=>plan(base(f)).filter(x=>!P.pool.some(y=>y.id===x.id));
  // 报名表上考哪一份：2022、2023 记在 year 里，往后的卷子记在 paper 里。什么都不写就是 2022；换了选科配不齐，也退回 2022
  const combo=f=>shift(base(f),f.paper || f.year || 2022) || base(f);
  // 改考另一份，to 写年份或卷子的 key
  function turn(f,to) {
    const P=PAPERS.find(P=>P.key===to || P.year===to);
    delete f.paper;
    if (P.year<2024) f.year=P.year; else f.paper=P.key;
    return f;
  }
  function valid(f) {
    if (!f || typeof f!=='object' || f.v!==1 || !STEPS.includes(f.step) || typeof f.name!=='string' || [...f.name].length>LIMIT ||
        // 早先的报名表没有学校一栏
        ('school' in f && (typeof f.school!=='string' || [...f.school].length>SCHOOL)) ||
        ('year' in f && f.year!==2022 && f.year!==2023) || ('paper' in f && !PAPERS.some(P=>P.key===f.paper && P.year>2023)) || !Number.isInteger(f.seat) || f.seat<1 || f.seat>30 || !(f.first==='' || inside(FIRST,f.first)) || !Array.isArray(f.second) ||
        f.second.length>2 || new Set(f.second).size!==f.second.length || !f.second.every(id=>inside(SECOND,id))) return false;
    return f.step==='choose' || full(f);
  }
  const pick=(list,id)=>list.includes(id)?list.filter(x=>x!==id):list.length<2?[...list,id]:list;
  // 同班同学就是祈请名册上的人，只来自己考的那六科，自己按座位号插在中间
  function classmates(f) {
    const all=(full(f)?plan(combo(f)).flatMap(x=>roster[x.id]):Object.values(roster).flat()).map(p=>p.name);
    all.splice(f.seat%(all.length+1),0,null);
    return all;
  }
  const api={fresh,valid,full,open,pick,classmates,combo,turn,lack,FIRST,SECOND,STEPS,LIMIT,SCHOOL};
  if (node) { module.exports=api; return; }

  const {L}=PA;
  const label=(f,list=[...FIRST,...SECOND])=>list.filter(([id])=>id===f.first || f.second.includes(id)).map(x=>L(x[1],x[2])).join(L('、',', '));
  const track=f=>f.first==='ls'?L('历史科目组','History'):L('物理科目组','Physics');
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
    const schoolRow=`<tr><th><label for="gk-school">${L('毕业学校','School')}</label></th><td><input id="gk-school" type="text" autocomplete="off" spellcheck="false" placeholder="${L('可以不填','Optional')}">
      <small>${L('只存在这台设备上，会印在智学网的答题卡上。','Stays on this device. It appears on your Zhixue answer sheets.')}</small></td></tr>`;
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
    const choice=(type,[id,zh,en])=>`<label class="tick"><input type="${type}" name="${type}" value="${id}"><span>${L(zh,en)}</span></label>`;

    function choose() {
      sheet(`<h1 tabindex="-1">${L('选科志愿表','Subject selection form')}</h1>
        <table><tbody>${nameRow}
        <tr><th>${L('首选科目','First choice')}<small>${L('二选一','Pick one')}</small></th><td><div class="ticks">${FIRST.map(x=>choice('radio',x)).join('')}</div></td></tr>
        <tr><th>${L('再选科目','Electives')}<small>${L('四选二','Pick two')}</small></th><td><div class="ticks">${SECOND.map(x=>choice('checkbox',x)).join('')}</div></td></tr>
        <tr><th>${L('学生签名','Signature')}</th><td class="signed" aria-live="polite"></td></tr></tbody></table>
        <p>${L('语文、数学、外语是必考，不用选。学校说交了表就不能换。这里可以，准考证那页有得改。','Chinese, Maths and English are compulsory. Schools say your choice is final. Here you can change it on the ticket page.')}</p>
        <div class="actions"><button class="primary">${L('交表','Submit')}</button><span class="lack" role="status"></span></div>`);
      const boxes=[...view.querySelectorAll('.ticks input')];
      function sync() {
        for (const b of boxes) {
          b.checked=b.type==='radio'?f.first===b.value:f.second.includes(b.value);
          b.disabled=b.type==='checkbox' && f.second.length===2 && !b.checked;
        }
        $('.signed').textContent=f.name.trim();
        $('.primary').disabled=!full(f);
        const need=2-f.second.length;
        $('.lack').textContent=full(f)?'':L('还差','Still to pick: ')+[f.first?'':L('首选科目','first choice'),need?L(`再选 ${need} 科`,`${need} elective${need>1?'s':''}`):''].filter(Boolean).join(L('、',', '));
      }
      for (const b of boxes) b.onchange=()=>{
        if (b.type==='radio') f.first=b.value;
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
      const only=(id,label,list)=>`<tr><th><label for="${id}">${label}</label></th><td><select id="${id}">${list.map((t,i)=>`<option ${i?'disabled':'selected'}>${t}</option>`).join('')}</select></td></tr>`;
      sheet(`<h1 tabindex="-1">${L('普通高考报名表','Gaokao registration form')}</h1>
        <table><tbody><tr><th><label for="gk-year">${L('年份','Year')}</label></th><td><select id="gk-year">${PAPERS.map(P=>{ const gone=lack(f,P); return `<option value="${P.key}" ${gone.length?'disabled':''}>${gone.length?L(`${P.year}（${gone.map(x=>x.name).join('、')}卷还没到）`,`${P.year} (no ${gone.map(x=>x.en).join(' or ')} paper yet)`):P.year}</option>`; }).join('')}</select></td></tr>
        ${only('gk-where',L('省份','Province'),[L('福建','Fujian'),...[['北京','Beijing'],['江苏','Jiangsu'],['河南','Henan'],['广东','Guangdong']].map(x=>L(x[0]+'（还没设考点）',x[1]+' (no site yet)'))])}
        ${nameRow}${schoolRow}
        <tr><th>${L('科类','Track')}</th><td>${track(f)}</td></tr>
        <tr><th>${L('选考科目','Electives')}</th><td>${label(f,SECOND)}</td></tr>
        <tr><th>${L('外语语种','Language')}</th><td>${L('英语，听力免考','English, no listening test')}</td></tr></tbody></table>
        <div class="actions"><button class="primary">${L('提交报名','Register')}</button></div>`);
      bind('#gk-name','name',LIMIT);
      bind('#gk-school','school',SCHOOL);
      $('#gk-year').value=paper(combo(f)).key;
      $('#gk-year').onchange=e=>{ turn(f,e.target.value); save(); };
      $('.primary').onclick=()=>go('ticket');
    }
    function ticket() {
      sheet(`<h1 tabindex="-1">${L('准考证','Admission ticket')}</h1>
        <p class="exam">${L(`${year(combo(f))} 年普通高等学校招生全国统一考试（福建）`,`${year(combo(f))} National College Entrance Examination, Fujian`)}</p>
        <div class="permit"><dl><div><dt>${L('姓名','Name')}</dt><dd>${me()}</dd></div><div><dt>${L('科类','Track')}</dt><dd>${track(f)}</dd></div>
          <div><dt>${L('选考','Electives')}</dt><dd>${label(f,SECOND)}</dd></div>
          <div><dt>${L('考点','Site')}</dt><dd>${L('人格档案馆','Persona Archive')}</dd></div>
          <div><dt>${L('考场','Room')}</dt><dd>${L('第 19 考场','19')}</dd></div><div><dt>${L('座位','Seat')}</dt><dd>${L(`${f.seat} 号`,f.seat)}</dd></div></dl>
          <svg class="photo" viewBox="0 0 84 112" role="img" aria-label="${L('照片','Photo')}"><path d="M42 24c12 0 18 8 18 20s-7 23-18 23-18-11-18-23 6-20 18-20ZM8 112c2-24 14-33 34-33s32 9 34 33"/><path d="M24 43c4-10 9-13 18-13s14 3 18 13"/></svg></div>
        <table><thead><tr><th>${L('日期','Date')}</th><th>${L('科目','Subject')}</th><th>${L('起止时间','Time')}</th></tr></thead>
        <tbody>${plan(combo(f)).map(x=>`<tr><td>${L(`6 月 ${x.date[1]} 日`,`June ${x.date[1]}`)}</td><td>${L(x.name,x.en)}</td><td>${time(x.start)}—${time(x.end)}</td></tr>`).join('')}</tbody></table>
        <ol class="rules"><li>${L('考场上的一分钟，在这里是一秒。时间故意不够，写不完、靠猜都正常。','One exam minute takes one second here. Time is short on purpose, so guessing is normal.')}</li>
          <li>${L('卷子上圈的不算分，答题卡涂满才算。',"Circles on the paper don't count. Fill the answer sheet.")}</li>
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
