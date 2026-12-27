/* 高考册 · 考前手续：选科、分班、报名、准考证 */
(function () {
  'use strict';
  const node=typeof window==='undefined';
  const {roster}=node?require('./pray.js'):window.GAOKAO_PRAY;
  const {subjects}=node?require('./data.js'):window.GAOKAO_DATA;
  const FIRST=[['wl','物理','Physics'],['ls','历史','History']];
  const SECOND=[['hx','化学','Chemistry'],['sw','生物','Biology'],['zz','思想政治','Politics'],['dl','地理','Geography']];
  const STEPS=['choose','class','apply','ticket'];
  const LIMIT=12, SCHOOL=16;
  const fresh=()=>({v:1,step:'choose',first:'',second:[],name:'',school:'',seat:1+Math.floor(Math.random()*30)});
  const inside=(list,id)=>list.some(x=>x[0]===id);
  const full=f=>!!f.first && f.second.length===2;
  // 只有物理、化学、地理这一个组合开了班
  const open=f=>f.first==='wl' && f.second.length===2 && f.second.includes('hx') && f.second.includes('dl');
  function valid(f) {
    if (!f || typeof f!=='object' || f.v!==1 || !STEPS.includes(f.step) || typeof f.name!=='string' || [...f.name].length>LIMIT ||
        // 早先的报名表没有学校一栏
        ('school' in f && (typeof f.school!=='string' || [...f.school].length>SCHOOL)) ||
        !Number.isInteger(f.seat) || f.seat<1 || f.seat>30 || !(f.first==='' || inside(FIRST,f.first)) || !Array.isArray(f.second) ||
        f.second.length>2 || new Set(f.second).size!==f.second.length || !f.second.every(id=>inside(SECOND,id))) return false;
    return f.step==='choose' || (f.step==='class'?full(f):open(f));
  }
  const pick=(list,id)=>list.includes(id)?list.filter(x=>x!==id):list.length<2?[...list,id]:list;
  // 同班同学就是祈请名册上的人，自己按座位号插在中间
  function classmates(f) {
    const all=Object.values(roster).flat().map(p=>p.name);
    all.splice(f.seat%(all.length+1),0,null);
    return all;
  }
  const api={fresh,valid,full,open,pick,classmates,FIRST,SECOND,STEPS,LIMIT,SCHOOL};
  if (node) { module.exports=api; return; }

  const {L}=PA;
  const combo=f=>[...FIRST,...SECOND].filter(([id])=>id===f.first || f.second.includes(id)).map(x=>L(x[1],x[2])).join(L('、',', '));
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
        <p>${L('语文、数学、外语是必考，不用选。交了表就定下来，高三不能换。','Chinese, Maths and English are compulsory. Your choice is final once submitted.')}</p>
        <div class="actions"><button class="primary">${L('交表','Submit')}</button></div>`);
      const boxes=[...view.querySelectorAll('.ticks input')];
      function sync() {
        for (const b of boxes) {
          b.checked=b.type==='radio'?f.first===b.value:f.second.includes(b.value);
          b.disabled=b.type==='checkbox' && f.second.length===2 && !b.checked;
        }
        $('.signed').textContent=f.name.trim();
        $('.primary').disabled=!full(f);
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
      const ok=open(f);
      sheet(`<h1 tabindex="-1">${L('高二年级分班名单','Year 11 class lists')}</h1>${ok?`
        <h2>${L('高二（19）班','Class 19')}　${combo(f)}</h2>
        <p>${L('找到自己的名字，点一下。','Find your name and tap it.')}</p>
        <ol class="names">${classmates(f).map((n,i)=>`<li><i>${String(i+1).padStart(2,'0')}</i>${n===null?`<button>${me()}</button>`:`<span lang="zh-CN">${n}</span>`}</li>`).join('')}</ol>`:`
        <table><thead><tr><th>${L('组合','Subjects')}</th><th>${L('班级','Class')}</th></tr></thead><tbody>
        <tr><td>${L('物理、化学、地理','Physics, Chemistry, Geography')}</td><td>${L('高二（19）班','Class 19')}</td></tr>
        <tr class="none"><td>${combo(f)}</td><td>${L('该组合本届未开班','Not offered this year')}</td></tr></tbody></table>
        <p>${L('名单上没有你的名字。班主任让你把志愿表拿回去重填。','Your name is not on the list. Your teacher hands the form back to you.')}</p>
        <div class="actions"><button class="primary">${L('拿回去重填','Fill it in again')}</button></div>`}`,'pinned');
      if (ok) $('.names button').onclick=()=>go('apply');
      else $('.primary').onclick=()=>{ f.first=''; f.second=[]; go('choose'); };
    }
    function apply() {
      const only=(id,label,list)=>`<tr><th><label for="${id}">${label}</label></th><td><select id="${id}">${list.map((t,i)=>`<option ${i?'disabled':'selected'}>${t}</option>`).join('')}</select></td></tr>`;
      sheet(`<h1 tabindex="-1">${L('普通高考报名表','Gaokao registration form')}</h1>
        <table><tbody>${only('gk-year',L('年份','Year'),['2022',L('2023（卷子还在印）','2023 (still printing)')])}
        ${only('gk-where',L('省份','Province'),[L('福建','Fujian'),...[['北京','Beijing'],['江苏','Jiangsu'],['河南','Henan'],['广东','Guangdong']].map(x=>L(x[0]+'（还没设考点）',x[1]+' (no site yet)'))])}
        ${nameRow}${schoolRow}
        <tr><th>${L('科类','Track')}</th><td>${L('物理科目组','Physics')}</td></tr>
        <tr><th>${L('选考科目','Electives')}</th><td>${L('化学、地理','Chemistry, Geography')}</td></tr>
        <tr><th>${L('外语语种','Language')}</th><td>${L('英语，听力免考','English, no listening test')}</td></tr></tbody></table>
        <div class="actions"><button class="primary">${L('提交报名','Register')}</button></div>`);
      bind('#gk-name','name',LIMIT);
      bind('#gk-school','school',SCHOOL);
      $('.primary').onclick=()=>go('ticket');
    }
    function ticket() {
      sheet(`<h1 tabindex="-1">${L('准考证','Admission ticket')}</h1>
        <p class="exam">${L('2022 年普通高等学校招生全国统一考试（福建）','2022 National College Entrance Examination, Fujian')}</p>
        <div class="permit"><dl><div><dt>${L('姓名','Name')}</dt><dd>${me()}</dd></div><div><dt>${L('科类','Track')}</dt><dd>${L('物理科目组','Physics')}</dd></div>
          <div><dt>${L('选考','Electives')}</dt><dd>${L('化学、地理','Chemistry, Geography')}</dd></div>
          <div><dt>${L('考点','Site')}</dt><dd>${L('人格档案馆','Persona Archive')}</dd></div>
          <div><dt>${L('考场','Room')}</dt><dd>${L('第 19 考场','19')}</dd></div><div><dt>${L('座位','Seat')}</dt><dd>${L(`${f.seat} 号`,f.seat)}</dd></div></dl>
          <svg class="photo" viewBox="0 0 84 112" role="img" aria-label="${L('照片','Photo')}"><path d="M42 24c12 0 18 8 18 20s-7 23-18 23-18-11-18-23 6-20 18-20ZM8 112c2-24 14-33 34-33s32 9 34 33"/><path d="M24 43c4-10 9-13 18-13s14 3 18 13"/></svg></div>
        <table><thead><tr><th>${L('日期','Date')}</th><th>${L('科目','Subject')}</th><th>${L('起止时间','Time')}</th></tr></thead>
        <tbody>${subjects.map(x=>`<tr><td>${L(`6 月 ${x.date[1]} 日`,`June ${x.date[1]}`)}</td><td>${L(x.name,x.en)}</td><td>${time(x.start)}—${time(x.end)}</td></tr>`).join('')}</tbody></table>
        <ol class="rules"><li>${L('考场上的一分钟，在这里是一秒。时间故意不够，写不完、靠猜都正常。','One exam minute takes one second here. Time is short on purpose, so guessing is normal.')}</li>
          <li>${L('卷子上圈的不算分，答题卡涂满才算。',"Circles on the paper don't count. Fill the answer sheet.")}</li>
          <li>${L('一道题看久了，可以祈请本学科的名人。','If you are stuck on a question for a while, you can ask a famous name for help.')}</li></ol>
        <small>${L('人格档案馆模拟，不是真实的准考证','A Persona Archive simulation, not a real admission ticket')}</small>
        <div class="actions"><button class="primary">${L('进考场','Enter exam room')}</button><button class="again">${L('改姓名和学校','Change name or school')}</button></div>`,'pass');
      $('.primary').onclick=enter;
      $('.again').onclick=()=>go('apply');
    }
    function draw() { ({choose,class:classes,apply,ticket})[f.step](); }
    draw();
  }
  window.GAOKAO_PAPERS={...api,show};
})();
