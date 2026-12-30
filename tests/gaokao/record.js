/* 高考册 · 成绩条：存进档案、和朋友对照、录取通知书存图 */
(function () {
  'use strict';
  const node=typeof window==='undefined';
  const {plan,pool,year,code,decode,area}=node?require('./data.js'):window.GAOKAO_DATA;
  const {score}=node?require('./score.js'):window.GAOKAO_SCORE;
  const A=node?require('./admit.js'):window.GAOKAO_ADMIT;
  // 和 score.js 里十二种考场画像同名，顺序写进档案码，只能往后加
  const TAGS=[['template','万能素材储备员','Template collector'],['bell','铃响还在写','Still writing at the bell'],['circled','圈了忘涂卡','Circled, not filled'],
    ['single','多选题当单选题做','One answer for a multi-select'],['prayers','临时抱佛脚','Last-minute prayers'],['alone','谁也没求','Asked no one'],
    ['changed','改掉了正确答案','Changed a right answer'],['fast','一眼就选','Picked at a glance'],['hard','压轴题的客人','Guest of the hard ones'],
    ['easy','送分题没接住','Missed an easy one'],['blank','交白卷的勇气','Blank paper'],['steady','稳稳当当','Steady']];
  // 同学之间互相喊的外号。只看分数，不进档案码，所以以前的成绩和朋友的成绩也都算得出来
  const NICKS=[['yw','范文本人','The model essay in person'],['sx','易证大帝','Emperor of “clearly”'],['yy','人形词典','Walking dictionary'],
    ['wl','牛顿棺材板管理员','Keeper of Newton’s coffin lid'],['hx','炼丹真人','The alchemist'],['sw','孟德尔关门弟子','Mendel’s last disciple'],
    ['ls','行走的年表','Walking timeline'],['zz','新闻发言人','The spokesperson'],['dl','活地图','Living map'],
    ['ju','巨佬','The giant'],['sheng','圣佬','The saint'],['qun','群除我佬','Everyone’s a genius but me']];
  // 单科考到九成有学科外号，三科以上叫巨佬，六科全到叫圣佬，一科没到就是自己喊的群除我佬。总称排在最前
  const nicks=(scores,combo)=>{
    if (!scores) return [];
    const top=plan(combo).filter((x,i)=>scores[i]>=x.full*.9).map(x=>x.id), n=top.length;
    return [...(n===6?['sheng']:n>2?['ju']:n?[]:['qun']),...top];
  };
  // 组合称号：几科一起到九成，或者六科摆在一起看。第四项是要到九成的科目，没有就看 mixes 里单独的条件
  const MIXES=[['main','三巨头本人','All three giants',['yw','sx','yy']],['li','纯血理科生','Pure-blood science',['wl','hx','sw']],
    ['wen','纯血文科生','Pure-blood humanities',['ls','zz','dl']],['hun','混血选手','The hybrid'],
    ['liu','六边形战士','Hexagon warrior'],['duan','端水大师','Master of balance'],['pian','偏科战神','Lopsided war god'],
    ['ywyy','双语主持人','Bilingual host',['yw','yy']],['sxwl','草稿纸杀手','Scratch-paper killer',['sx','wl']],
    ['sxyy','留学中介重点客户','Agency’s dream client',['sx','yy']],['hxsw','生化危机本人','The biochemical hazard',['hx','sw']],
    ['wlhx','竞赛班漏网之鱼','The one the olympiad class missed',['wl','hx']],['wldl','天气预报员','Weather forecaster',['wl','dl']],
    ['ywls','当代太史公','Grand historian of today',['yw','ls']],['ywzz','校长代笔人','The principal’s ghostwriter',['yw','zz']],
    ['lszz','退休老干部','Retired official',['ls','zz']],['lsdl','穿越种子选手','Top seed for time travel',['ls','dl']],
    ['dlsw','荒野求生选手','Wilderness survivor',['dl','sw']]];
  // 一次最多三个，难得的在前：三科的、看六科形状的、两科的。三科的已经领了，里面的两科就不再重复
  const mixes=(scores,combo)=>{
    if (!scores) return [];
    const subjects=plan(combo), ids=subjects.map(x=>x.id), top=ids.filter((id,i)=>scores[i]>=subjects[i].full*.9);
    const all=need=>need.every(id=>top.includes(id)), chosen=ids.filter(id=>!['yw','sx','yy'].includes(id));
    const three=MIXES.filter(t=>t[3]?.length===3 && all(t[3])).map(t=>t[0]);
    if (all(chosen) && !three.some(id=>id!=='main')) three.push('hun');
    const used=[...(three.includes('main')?[['yw','sx','yy']]:[]),...(all(chosen)?[chosen]:[])], shape=[];
    // 有一科缺考，形状就不算数
    if (top.length<6 && !scores.includes(null)) {
      const rate=scores.map((v,i)=>v/subjects[i].full), low=Math.min(...rate), high=Math.max(...rate);
      if (low>=.8) shape.push('liu');
      else if (high-low<=.2+1e-9) shape.push('duan');
      else if (top.length && low<.5) shape.push('pian');
    }
    const two=MIXES.filter(t=>t[3]?.length===2 && all(t[3]) && !used.some(u=>t[3].every(id=>u.includes(id)))).map(t=>t[0]);
    return [...three,...shape,...two].slice(0,3);
  };
  // 语数外加横幅分，上海的专科只看这个
  const core=r=>plan(r.combo).reduce((n,x,i)=>n+(['yw','sx','yy'].includes(x.id)?r.scores[i] || 0:0),r.boost || 0);
  const sum=scores=>scores.reduce((n,v)=>n+(v || 0),0);
  function record(s,date) {
    const r=score(s), scores=r.subjects.map(x=>x.absent?null:x.scaled);
    return {scores,total:r.total,pick:s.pick?s.pick.slice():null,asked:Object.values(s.pray || {}).reduce((n,v)=>n+v.n,0),tag:r.portraits[0].id,date,...(r.boost?{boost:r.boost}:{}),...(s.combo?{combo:s.combo}:{})};
  }
  // 学校写的是它在本组合名单里的位置；横幅分、组合用默认值就不写
  const pack=r=>[r.scores,r.pick?A.open(r.combo).indexOf(A.find(r.pick,r.combo)):-1,r.asked,TAGS.findIndex(t=>t[0]===r.tag),r.date,...(r.combo?[r.boost || 0,code(r.combo)]:r.boost?[r.boost]:[])];
  function unpack(a) {
    if (!Array.isArray(a) || a.length<5 || a.length>7) return null;
    const [scores,at,asked,tag,date,boost,kind]=a, whole=(n,lo,hi)=>Number.isInteger(n) && n>=lo && n<=hi;
    if (a.length===7 && !(kind && decode(kind))) return null;
    const combo=kind?decode(kind):undefined, subjects=plan(combo), schools=A.open(combo), most=2*subjects.reduce((n,x)=>n+x.qs.length,0);
    if (!Array.isArray(scores) || scores.length!==subjects.length || !scores.every((v,i)=>v===null || whole(v,0,subjects[i].full)) ||
        !whole(at,-1,schools.length-1) || !whole(asked,0,most) || !whole(tag,0,TAGS.length-1) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const bare=sum(scores), total=bare+(boost || 0), x=schools[at];
    if (a.length>5 && !whole(boost,a.length-5>1?0:1,area(combo).most-bare)) return null;
    if (x && !A.reach(x,total,combo,core({scores,boost,combo}))) return null;
    return {scores,total,pick:x?[x[0],x[3]]:null,asked,tag:TAGS[tag][0],date,...(boost?{boost}:{}),...(combo?{combo}:{})};
  }
  // 历次成绩：每次重考前把上一次存下来，最早的在前
  const past=v=>Array.isArray(v)?v.map(unpack).filter(Boolean).slice(-20):[];
  // 220 分以下没有学校可报，去复读班
  const place=r=>r.pick?r.pick[0]:A.list(r.total,false,r.combo,core(r)).length?'':A.REPEAT;
  const api={record,pack,unpack,past,place,nicks,mixes,TAGS,NICKS,MIXES};
  if (node) { module.exports=api; return; }

  const {L}=PA;
  const tag=r=>{ const t=TAGS.find(t=>t[0]===r.tag); return L(t[1],t[2]); };
  // 成绩条和对照里地方小，只写总称和最难得的一个组合
  const nick=r=>[...nicks(r.scores,r.combo).slice(0,1),...mixes(r.scores,r.combo).slice(0,1)].map(id=>{ const t=[...NICKS,...MIXES].find(t=>t[0]===id); return L(t[1],t[2]); }).join(L('、',', '));
  const points=r=>L(`${r.total} 分`,`${r.total} points`);
  const mark=v=>v===null?L('缺考','Absent'):v;
  const short=n=>n===A.REPEAT?L('复读班','Repeat class'):n;
  const stamp=r=>({name:short(place(r)) || points(r),code:place(r)?points(r):tag(r)});
  const share=r=>({name:short(place(r)) || points(r),code:place(r)?points(r):'',tag:tag(r),
    line:plan(r.combo).map((x,i)=>`${L(x.id==='ls'?'史':x.name[0],x.en)} ${mark(r.scores[i])}`).join(L(' · ',', '))});

  function slip(view,r,name,ctx,links) {
    const p=place(r), esc=ctx.esc;
    view.innerHTML=`<div class="gk desk"><section class="slip"><h1>${L('成绩条','Score slip')}</h1>
      <div class="strip"><table><thead><tr><th>${L('姓名','Name')}</th>${plan(r.combo).map(x=>`<th>${L(x.name,x.en)}</th>`).join('')}<th>${L('总分','Total')}</th></tr></thead>
      <tbody><tr><td>${esc(name) || L('考生','Candidate')}</td>${r.scores.map(v=>`<td>${mark(v)}</td>`).join('')}<td><b>${r.total}</b></td></tr></tbody></table></div>
      ${p?`<div class="placed" style="--school:${p===A.REPEAT?'#24523f':A.color(p)}">${A.crest(ctx,p)}<div><small>${L('录取学校','Admitted to')}</small><b lang="zh-CN">${p}</b></div></div>`:''}
      <p>${L('考场画像','Exam profile')}　<b>${tag(r)}</b><br>${L('外号','Nickname')}　<b>${nick(r)}</b>${r.boost?`<br>${L(`总分里有 ${r.boost} 分是横幅喊出来的`,`${r.boost} of these points came from the red banner`)}`:''}<br>${r.asked?L(`祈请 ${r.asked} 次`,`Asked for help ${r.asked} times`):L('没有祈请','Never asked for help')}</p>
      <small>${esc(r.date)}　${L('人格档案馆模拟，不是真实成绩','A Persona Archive simulation, not real scores')}</small>
      <div class="actions">${links}</div></section></div>`;
    window.scrollTo(0,0);
  }

  // 两个人考的不是同一个地方，年份前面就带上地名
  const sat=(r,o)=>{ const x=area(r.combo), far=x!==area(o.combo); return L(`${far?x.zh+' ':''}${year(r.combo)} 年`,`${far?x.en+' ':''}${year(r.combo)}`); };
  function compare(a,b,names) {
    const esc=PA.ctx.esc, d=a.total-b.total, [p,q]=[place(a),place(b)];
    const line=p && p===q?L(`两个人都去了${p}。`,`You both ended up at ${p}.`):d?L(`总分差 ${Math.abs(d)} 分。`,`${Math.abs(d)} points apart in total.`):L('总分一样。','The same total.');
    const row=(t,x,y)=>`<tr><th>${t}</th><td>${x}</td><td>${y}</td></tr>`;
    return `<div class="gk versus"><p>${line}</p><table><thead><tr><th></th><th>${esc(names.me)}</th><th>${esc(names.them)}</th></tr></thead><tbody>
      ${pool.map(x=>[x,...[a,b].map(r=>{ const i=plan(r.combo).findIndex(v=>v.id===x.id); return i<0?null:mark(r.scores[i]); })]).filter(v=>v[1]!==null || v[2]!==null)
        .map(([x,m,n])=>row(L(x.name,x.en),m ?? '—',n ?? '—')).join('')}${row(L('总分','Total'),`<b>${a.total}</b>`,`<b>${b.total}</b>`)}
      ${year(a.combo)!==year(b.combo) || area(a.combo)!==area(b.combo)?row(L('卷子','Papers'),sat(a,b),sat(b,a)):''}${row(L('录取','School'),p || L('还没填','Not chosen'),q || L('还没填','Not chosen'))}${row(L('祈请','Asked for help'),L(`${a.asked} 次`,a.asked),L(`${b.asked} 次`,b.asked))}
      ${row(L('画像','Profile'),tag(a),tag(b))}${row(L('外号','Nickname'),nick(a),nick(b))}</tbody></table></div>`;
  }

  // 通知书存图：上半是封面，下半是内页，页脚的「模拟」说明一起画进去
  const load=src=>new Promise(ok=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=src; });
  const SONG='"Songti SC","STSong","SimSun","Noto Serif SC","PA Noto Serif SC",serif', KAI='"Kaiti SC","STKaiti","KaiTi",'+SONG;
  function tint(img,w,h,fill) {
    const cv=document.createElement('canvas');
    cv.width=Math.round(w); cv.height=Math.round(h);
    const c=cv.getContext('2d'), k=Math.min(w/img.width,h/img.height);
    c.drawImage(img,(w-img.width*k)/2,(h-img.height*k)/2,img.width*k,img.height*k);
    c.globalCompositeOperation='source-in';
    if (fill) c.fillStyle=fill;
    else {
      const g=c.createLinearGradient(0,0,w,h*.6);
      [['0','#f6e3b0'],['.34','#d9b668'],['.52','#fbeec6'],['.72','#cfa655'],['1','#f0d999']].forEach(([at,v])=>g.addColorStop(+at,v));
      c.fillStyle=g;
    }
    c.fillRect(0,0,w,h);
    return cv;
  }
  async function poster(s,who,ctx) {
    const W=1080, H=1620, TOP=760, again=!s.pick, name=again?A.REPEAT:s.pick[0], color=again?'#24523f':A.color(name);
    const cv=document.createElement('canvas');
    cv.width=W; cv.height=H;
    const c=cv.getContext('2d'), b=A.base(name), word=A.word(name), rest=word?name.slice(b.length):'';
    const [hui,ming]=await Promise.all([A.badge(name)?load(ctx.asset(`assets/img/gaokao/hui/${A.badge(name)[0]}.webp`)):null,
      word?load(ctx.asset(`assets/img/gaokao/ming/${word[0]}.webp`)):null]);
    const text=(t,x,y,font,fill,gap=0)=>{
      c.font=font; c.fillStyle=fill; c.textAlign='left'; c.textBaseline='alphabetic';
      const ws=[...t].map(v=>c.measureText(v).width), all=ws.reduce((n,v)=>n+v,0)+gap*(ws.length-1);
      let at=x-all/2;
      [...t].forEach((v,i)=>{ c.fillText(v,at,y); at+=ws[i]+gap; });
    };
    // 校名：有校名字就画，没有就用宋体，太长缩小
    const title=(y,h,max,fill)=>{
      if (ming) {
        const w=Math.min(max,h*word[1]), th=w/word[1];
        c.drawImage(tint(ming,w,th,fill),(W-w)/2,y+(h-th)/2);
        if (rest) text(rest,W/2,y+h+42,`30px ${SONG}`,fill || '#efd592',4);
      } else {
        let size=h*.72;
        c.font=`700 ${size}px ${SONG}`;
        size*=Math.min(1,max/(c.measureText(name).width+6*name.length));
        text(name,W/2,y+h*.75,`700 ${size}px ${SONG}`,fill || '#efd592',6);
      }
    };
    c.fillStyle=color; c.fillRect(0,0,W,TOP);
    c.strokeStyle='#efd592'; c.lineWidth=2; c.strokeRect(34,34,W-68,TOP-68);
    c.lineWidth=1; c.strokeRect(46,46,W-92,TOP-92);
    if (hui) c.drawImage(tint(hui,210,210),(W-210)/2,104);
    title(hui?348:260,104,760);
    text('录取通知书',W/2+8,TOP-138,`700 92px ${SONG}`,'#fff',20);
    text(String(year(s.combo)),W/2,TOP-78,'34px "Times New Roman",serif','#efd592',16);
    c.fillStyle='#fffdf6'; c.fillRect(0,TOP,W,H-TOP);
    if (hui) { c.globalAlpha=.07; c.drawImage(tint(hui,480,480,color),(W-480)/2,TOP+150); c.globalAlpha=1; }
    c.font=`42px ${KAI}`; c.fillStyle='#1b1a18';
    const lines=[`${who || '考生'}同学：`];
    let cur='　　';
    for (const ch of A.body(again,s.combo)) {
      // 标点不放行首
      if (c.measureText(cur+ch).width>W-220 && !'，。、；：'.includes(ch)) { lines.push(cur); cur=''; }
      cur+=ch;
    }
    lines.push(cur);
    lines.forEach((t,i)=>c.fillText(t,110,TOP+128+i*78));
    c.font=`${name.length>12?30:38}px ${KAI}`;
    text(name,Math.min(W-300,W-90-c.measureText(name).width/2),H-250,c.font,'#1b1a18');
    text(A.month(s.combo),W-300,H-190,`38px ${KAI}`,'#1b1a18');
    c.save();
    c.translate(W-300,H-232); c.rotate(-.12); c.globalAlpha=.82; c.strokeStyle='#c8202e'; c.lineWidth=7;
    c.beginPath(); c.arc(0,0,112,0,7); c.stroke();
    [...'人格档案馆'].forEach((ch,i)=>{ c.save(); c.rotate((i*42-84)*Math.PI/180); text(ch,0,-68,`700 38px ${SONG}`,'#c8202e'); c.restore(); });
    text('录取',0,22,`700 58px ${SONG}`,'#c8202e');
    c.lineWidth=3; c.beginPath(); c.moveTo(-54,52); c.lineTo(54,52); c.stroke();
    c.restore();
    text('人格档案馆模拟，不是真实的录取通知书',W/2,H-54,`28px ${SONG}`,'#57534b',2);
    return cv;
  }
  function save(s,who,ctx) {
    ctx.modal(`<div class="gk keep"><p class="wait">${L('生成中…','Generating…')}</p><div class="actions"><a class="get" hidden>${L('保存图片','Save image')}</a><button data-close>${L('关闭','Close')}</button></div></div>`,async m=>{
      const blob=await new Promise(async ok=>(await poster(s,who,ctx)).toBlob(ok,'image/png'));
      if (!m.isConnected) return;
      const url=URL.createObjectURL(blob), img=new Image(), a=m.querySelector('.get');
      img.alt=L('录取通知书图片','Admission letter image');
      img.src=url;
      m.querySelector('.wait').replaceWith(img);
      img.insertAdjacentHTML('afterend',`<p>${L('手机上可以长按图片存进相册。','On a phone, press and hold the image to save it.')}</p>`);
      a.href=url;
      a.download=L('高考录取通知书.png','Gaokao-admission-letter.png');
      a.hidden=false;
      const seen=new MutationObserver(()=>{ if (!m.isConnected) { URL.revokeObjectURL(url); seen.disconnect(); } });
      seen.observe(document.body,{childList:true});
    });
  }
  window.GAOKAO_RECORD={...api,stamp,share,slip,compare,save,poster};
})();
