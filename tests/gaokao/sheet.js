/* 高考册 · 原卷：版式照高三市质检的答题卡，按真卡印成粉红色；红字、对错号和绿底红底照阅卷软件旧版的样子叠上去 */
(function () {
  'use strict';
  // 各科选择题的真实题号，一组一块；第三个数是选项个数，默认四个。英语听力免考，格子还在
  const BLOCKS={
    yw:[[1,3],[6,7],[10,12],[15,15],[21,21]], sx:[[1,4],[5,8],[9,12]], wl:[[1,4],[5,8]], hx:[[1,5],[6,10]],
    dl:[[1,4],[5,8],[9,12],[13,16]], ls:[[1,4],[5,8],[9,12],[13,16]], zz:[[1,4],[5,8],[9,12],[13,16]], sw:[[1,4],[5,8],[9,12],[13,16]],
    yy:[[1,5,3],[6,10,3],[11,15,3],[16,20,3],[21,25],[26,30],[31,35],[36,40,7],[41,45],[46,50],[51,55]]
  };
  const INITIAL={wl:'物',ls:'史',hx:'化',dl:'地',zz:'政',sw:'生'};
  // 没考的那些题，考生的答卷和老师给的分
  const REST={yw:'答：略。',sx:'解：略。',wl:'解：略。',hx:'答：略。',dl:'答：略。',ls:'答：略。',zz:'答：略。',sw:'答：略。',yy:'I’m fine, thank you. And you?'};

  // 批阅记号：全对打勾，拿到一部分是勾上加一道，没分打叉
  const kind=(got,full)=>got>=full?'yes':got>0?'half':'no';
  const SIGN={yes:'M4 24L30 52L92 6',half:'M4 24L30 52L92 6M52 12L90 48',no:'M8 6L64 54M62 4L10 56'};
  const sign=(k,x,y,w=1)=>`<path class="tick" transform="translate(${x} ${y}) scale(${w})" d="${SIGN[k]}"/>`;
  const WORD={yes:'对',half:'半对',no:'错'};
  // 单独放在网页里：对错号，后面跟扣掉的分
  const mark=(got,full)=>`<span class="marked" role="img" aria-label="${WORD[kind(got,full)]}，${got} 分，满分 ${full} 分"><svg viewBox="0 0 98 60"><path class="tick" d="${SIGN[kind(got,full)]}"/></svg>${got<full?`<b>-${full-got}</b>`:''}</span>`;

  const T=(x,y,size,text,cls='',more='')=>`<text x="${x}" y="${y}" style="font-size:${size}px" class="${cls}" ${more}>${text}</text>`;
  const R=(x,y,w,h,cls)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;
  const down=(x,y,step,size,text,cls='pale')=>[...text].map((c,i)=>T(x,y+i*step,size,c,cls,'text-anchor="middle"')).join('');
  // 手写字按格子宽度缩小，汉字算一个字宽，其他算六成
  const fit=(text,w,max)=>Math.min(max,w/Math.max(1,[...text].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.6),0)));
  function bars(text,x,y,w,h) {
    let at=0, out='';
    for (let i=0;at<w-8;i++) {
      const n=text.codePointAt(i%text.length)+i*7, wide=[4,7,10,16][n%4];
      out+=R((x+at).toFixed(1),y,Math.min(wide,w-at),h,'ink');
      at+=wide+[5,8,12][(n>>2)%3];
    }
    return out;
  }
  // 2B 铅笔来回涂的一格
  function scribble(x,y,seed) {
    let d=`M${x+1} ${y+3}`;
    for (let i=1;i<=9;i++) d+=`L${x+i*4} ${y+(i%2?18:3)+(seed*i%5)-2}`;
    return `<path d="${d}" class="lead"/><path d="M${x+2} ${y+11}H${x+36}" class="lead soft"/>`;
  }

  // x：这一科的成绩；sub：题目；s：作答；esc 过的 who、school；no：智学号；klass：班级
  function front(x,sub,s,{who,plain,school,plainSchool,seat,no,klass,pages,year=2022}) {
    // 原卷是填空、这里改成选择的题，不在涂卡区里，照样写在非选择题那边
    const blocks=sub.blocks || BLOCKS[sub.id], asked=new Map(sub.qs.filter(q=>q.o && q.no===String(parseInt(q.no)) && blocks.some(([a,b])=>+q.no>=a && +q.no<=b)).map(q=>[+q.no,q]));
    const row=id=>x.rows.find(r=>r.id===id), per=blocks.length>4?4:blocks.length, big=per<4;
    const step=big?46:37, wide=big?420:sub.id==='yy'?270:278, k=big?1.22:1, lines=Math.max(...blocks.map(b=>b[1]-b[0]+1));
    let grid='', scores='';
    const deep=[];
    blocks.forEach(([a,b,n=4],i)=>{
      const r=Math.floor(i/per), left=(big?600:568)+i%per*wide, top=668+r*(lines*step+30);
      deep[r]=top+lines*step;
      let got=0, full=0;
      for (let j=0;j<=b-a;j++) {
        const y=top+j*step, no=a+j, q=asked.get(no), given=q?[s.ans[q.id]].flat():[], drawn=q?[s.mark?.[q.id]].flat():[], key=q?[q.a].flat():[];
        grid+=T(left,y+18*k,24*k,no,'print','text-anchor="end"');
        let frame='';
        for (let c=0;c<n;c++) {
          const at=left+22+c*47*k;
          grid+=R(at,y,38*k,20*k,'thin')+T(at+19*k,y+17.5*k,20*k,'ABCDEFG'[c],'print','text-anchor="middle"');
          // 正确的选项盖绿底，涂错的盖红底，都比格子偏一点
          if (key.includes(c)) frame+=R(at+3,y-7*k,42*k,25*k,'right');
          else if (given.includes(c)) frame+=R(at+3,y-7*k,42*k,25*k,'wrong');
          if (given.includes(c)) grid+=`<g transform="translate(${at} ${y}) scale(${k})">${scribble(0,-1,no+c)}</g>`;
          else if (drawn.includes(c)) grid+=`<ellipse cx="${at+19*k}" cy="${y+10*k}" rx="${29*k}" ry="${19*k}" class="ring"/>`;
        }
        scores+=frame;
        if (q) { got+=row(q.id).got; full+=row(q.id).full; }
      }
      if (full) {
        const mid=top+(b-a+1)*step/2, at=left+22+(n-1.4)*47*k;
        scores+=sign(kind(got,full),at,b===a?top-26:mid-4,1.15);
        if (got<full) scores+=T(at+(b===a?110:20),b===a?top+4:top+12,50,`-${full-got}`,'minus');
      }
      if (sub.id==='yy' && i<4) grid+=T(left+20,top+lines*step*.62,70,'免考','hand');
    });
    const end=deep.at(-1)+18, h0=end+58;
    // 非选择题：考到的先写，剩下的归到最后一行
    const wrote=sub.qs.filter(q=>!asked.has(+q.no)).map(q=>{
      const a=s.ans[q.id], r=row(q.id);
      return {no:/\d$/.test(q.no)?q.no+'.':q.no,got:r.got,full:r.full,text:q.o?(a==null?'':q.o[a].replace(/（.*/,'')):(a || []).map(t=>t.trim()).join('　')};
    });
    wrote.push({no:'其余各题',got:x.rows[0].got,full:x.rows[0].full,text:x.absent?'':REST[sub.id]});
    const body=wrote.map((w,i)=>{
      const y=h0+44+i*196;
      return T(212,y+54,32,w.no,'print')+`<path d="M356 ${y+94}H1500M356 ${y+160}H1500" class="inkline"/>`+
        T(392,y+78,fit(w.text,1080,66),w.text.replace(/&/g,'&amp;').replace(/</g,'&lt;'),'hand')+
        sign(kind(w.got,w.full),1640,y+100,1.15)+(w.got<w.full?T(1752,y+64,54,`-${w.full-w.got}`,'minus','text-anchor="middle"'):'');
    }).join('');
    const h1=h0+44+wrote.length*196, plug=sub.essay || sub.id==='yy'?0:290, foot=h1+plug+44, H=foot+118;
    const field=(label,x0,x1,y,h,right)=>R(x1,y,right-x1,h,'white')+T((x0+x1)/2,y+h/2+12,33,label,'print','text-anchor="middle"');
    return `<svg class="face1" viewBox="0 0 1900 ${H}" role="img" lang="zh-CN" aria-label="${sub.name}答题卡，${x.absent?'缺考':x.raw+' 分'}">
      <defs><linearGradient id="gk-plug"><stop stop-color="#f0a3b3"/><stop offset=".5" stop-color="#fdeef1"/><stop offset="1" stop-color="#f0a3b3"/></linearGradient></defs>
      ${T(6,58,50,'P1','sans page')}${R(30,100,46,26,'ink')}${R(1832,102,46,26,'ink')}
      ${T(955,131,43,`${year}年普通高等学校招生全国统一考试——${sub.title || sub.name}答题卡`,'print bold','text-anchor="middle"')}
      <path d="M78 159H1832" class="rule8"/>${T(78,212,30,`第1面（共${pages}面）`,'print')}
      ${R(78,228,632,326,'tone')}
      ${field('姓　名',78,256,243,84,694)}${field('学　校',78,256,343,54,694)}${field('县(市/区)',78,256,415,54,398)}${field('考试座位号',398,592,415,54,694)}${field('考生号',78,256,485,52,694)}
      ${T(276,308,fit(plain,390,64),who,'hand')}${T(276,385,fit(plainSchool,400,48),school,'hand')}${T(272,458,48,'福建','hand')}${T(612,458,46,String(seat).padStart(2,'0'),'hand')}
      ${[...no].map((c,i)=>`<path d="M${300+i*44} 485v52" class="hair"/>`+T(268+i*44,527,46,c,'hand')).join('')}<path d="M${300+no.length*44} 485v52" class="hair"/>
      ${R(722,228,560,326,'thin')}${R(722,228,51,326,'tone')}<path d="M722 454H1282" class="hair"/>
      ${down(748,275,42,28,'注意事项','print')}${down(748,476,24,24,'考生禁填','print')}
      ${['1. 答题前，先用黑色签字笔把左边的考生信','　 息填写清楚。','2. 按题号顺序在各题目的答题区域内作答，','　 写在区域外、写在试卷上都不算分。','3. 保持卡面清洁，不要折叠，不要弄破。'].map((t,i)=>T(788,262+i*42,24.5,t,'print')).join('')}
      ${T(788,497,25,'缺考考生，由监考员贴条形码，','print')}${T(788,531,25,'并用2B铅笔填涂缺考标记','print')}${R(1183,515,38,20,x.absent?'ink':'box')}
      <path d="M1290 290V238H1390M1690 238H1789V290M1290 495V547H1390M1690 547H1789V495" class="hair"/><rect x="1304" y="252" width="470" height="282" class="dash"/>
      ${T(1358,307,28,`智学号：${no}`,'sans black bold')}${T(1640,307,fit(plain,120,28),who,'sans black bold')}
      ${bars(no+sub.id,1358,322,372,102)}
      ${T(1336,454,fit(plainSchool || '人格档案馆',250,27),school || '人格档案馆','sans black bold')}${T(1610,454,27,'考场:档案馆','sans black bold')}
      ${T(1336,483,26,klass,'sans black bold')}${T(1478,483,26,(s.combo || 'wlhxdl').slice(0,6).match(/../g).map(id=>INITIAL[id]).join(''),'sans black bold')}${T(1610,483,26,`座号:${String(seat).padStart(2,'0')}`,'sans black bold')}
      ${down(1828,272,45,30,'请注意粘贴范围','print')}
      ${[0,1,2,3,4,5,6,7].map(i=>R(78,584+i*37.5,47,20,'ink')).join('')}${R(78,898,47,foot-898,'tone')}${down(101,950,Math.min(54,(foot-960)/12),30,'请勿在此区域内作答、涂鸦','print')}
      ${R(153,583,1680,end-583,'thin')}${R(153,583,1680,46,'tone')}${T(992,618,34,'选择题','print bold','text-anchor="middle"')}
      ${['1、用2B铅笔填涂；','2、修改时用塑料橡','　 皮擦干净后，重','　 新填写所选项；','3、填涂的正确方法','　 是：'].slice(0,Math.floor((end-662)/47)).map((t,i)=>T(212,694+i*47,28,t,'print')).join('')}${end-640>280?R(304,914,38,18,'ink'):''}
      ${grid}${T(992,h0-12,34,'非选择题','print bold','text-anchor="middle"')}
      <rect x="153" y="${h0+4}" width="1680" height="${foot-h0+18}" rx="36" class="tone2"/><path d="M175 ${h0+24}H1811V${foot-26}H175Z" class="frame"/>
      ${body}${plug?`<rect x="205" y="${h1+6}" width="1576" height="${plug-44}" fill="url(#gk-plug)"/>${T(992,h1+plug/2+4,58,'请勿在此处作任何标记','print','text-anchor="middle" letter-spacing="14"')}`:''}
      ${T(992,foot+8,27,'请在各题目的答题区域内作答，超出黑色矩形边框限定区域的答案无效','print','text-anchor="middle"')}
      ${R(40,foot+58,48,28,'ink')}${R(1832,foot+58,48,28,'ink')}${T(130,foot+82,25,'人格档案馆监制','print')}<path d="M400 ${foot+72}H1800" class="ticks"/>
      <g class="review">${scores}</g>${T(112,392,x.raw>99?178:190,`${x.raw}分`,'sumup')}</svg>`;
  }

  // 作文那一面：标题写在线上，正文一行一行的方格
  function essay(a,{P,grade,lay},essayNo,no) {
    const COLS=16, {r,total,say}=grade(a);
    const cell=(x,at)=>`<i class="${x.j>=at[0] && x.j<at[1]?'u':''}">${x.c}${x.p?`<b>${x.p}</b>`:''}</i>`;
    const parts=r.map(({pt,note},i)=>{
      const v=P[i][a[i]], from=v?v.t.indexOf(v.k):0;
      const text=i?`<div class="cells16">${v?lay(v.t,COLS).map(x=>cell(x,[from,from+v.k.length])).join(''):'<i></i>'.repeat(COLS*2)}</div>`
        :`<p class="headline">${v?v.t.slice(0,from)+`<u>${v.k}</u>`+v.t.slice(from+v.k.length):'　'}</p>`;
      return text+`<p class="note">${mark(pt,12)}${note}</p>`;
    }).join('');
    return `<div class="face2" lang="zh-CN"><span class="page">P2</span><p class="edge">请在各题目的答题区域内作答，超出黑色矩形边框限定区域的答案无效</p>
      <div class="frame23"><div class="sum23">${mark(total,60)}</div><p class="ask23">四、写作（60分）<br>${essayNo}.</p>${parts}<p class="note all">总评：${say}</p></div>
      <p class="edge">请在各题目的答题区域内作答，超出黑色矩形边框限定区域的答案无效</p><p class="pageno">语文第${no}面（共${no}面）</p></div>`;
  }

  const api={BLOCKS,REST,kind,fit,front,essay,mark};
  if (typeof window!=='undefined') window.GAOKAO_SHEET=api;
  if (typeof module!=='undefined') module.exports=api;
})();
