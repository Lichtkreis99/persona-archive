/* 考场画像和外号一览：课本后面的附录，两样各十二种，领到过的盖个戳 */
(function () {
  'use strict';
  const {TAGS,NICKS,nicks}=window.GAOKAO_RECORD, {pool}=window.GAOKAO_DATA;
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
  const MORE={ju:['三科以上考到九成','Three or more subjects at 90%'],sheng:['六科全部考到九成','All six subjects at 90%'],qun:['一科也没到九成，自己喊的','No subject at 90%. You call yourself this']};
  const how=id=>{ const x=pool.find(x=>x.id===id); return x?L(`${x.name}考到 ${x.full*.9} 分`,`${x.en}: ${x.full*.9} or more`):L(...MORE[id]); };
  const called=id=>{ const t=NICKS.find(t=>t[0]===id); return {name:L(t[1],t[2]),say:L(...CALLS[id]),how:how(id)}; };

  // 考务手册的画风，只有智学网的青和灰两种颜色。外号的图名带 nick-
  const art=(ctx,id,kind='trait')=>`<span class="pic" aria-hidden="true" style="background-image:url('${ctx.asset(`assets/img/gaokao/${kind}-${id}.webp`)}')"></span>`;

  function show(view,s,past,ctx,calls) {
    const now=s?.seen?window.GAOKAO_SCORE.score(s).portraits.map(p=>p.id):[], old=past.map(r=>r.tag), got=new Set([...now,...old]).size;
    const call=s?.seen?nicks(window.GAOKAO_SCORE.score(s).subjects.map(x=>x.absent?null:x.scaled),s.combo):[], was=past.flatMap(r=>nicks(r.scores,r.combo)), mine=new Set([...call,...was]);
    const stamp=(id,now,old)=>now.includes(id)?`<i>${L('这次','This time')}</i>`:old.includes(id)?`<i class="was">${L('以前','Before')}</i>`:'';
    view.innerHTML=`<div class="gk desk"><section class="atlas"><small>${L('附录','Appendix')}</small><h1>${L('考场画像','Exam profiles')}</h1>
      <p>${L('一共十二种，一次最多领三个。看的是你在考场上干了什么，总分高低不算。','Twelve in all, up to three per attempt. They come from what you did in the room, not your total.')}${got?L(`你领到过 ${got} 种。`,` You have earned ${got}.`):''}</p>
      <ol>${TAGS.map(([id,zh,en])=>{
        const [say,sayEn,how,howEn]=TRAITS[id];
        return `<li>${art(ctx,id)}<h2>${L(zh,en)}${stamp(id,now,old)}</h2><p>${L(say,sayEn)}</p><small>${L(how,howEn)}</small></li>`;
      }).join('')}</ol>
      <h1 class="next">${L('同学怎么叫你','What they call you')}</h1>
      <p>${L('也是十二种，这回只看分。九成是条线，过了线，外号就不归你管了。','Twelve again, and these are about scores. Past 90%, your nickname is out of your hands.')}${mine.size?L(`你被叫过 ${mine.size} 种。`,` You have been called ${mine.size}.`):''}</p>
      <div class="calls">${NICKS.map(([id])=>{
        const c=called(id);
        return `<article>${art(ctx,id,'nick')}<h2>${c.name}${stamp(id,call,was)}</h2><p>${c.say}</p><small>${c.how}</small></article>`;
      }).join('')}</div>
      ${s?.seen?window.GAOKAO_RESULT.trail('',s):`<div class="actions"><a class="go" href="#/v/gaokao">${L('回封面','Back to cover')}</a></div>`}</section></div>`;
    window.scrollTo(0,0);
    // 外壳换页后会回到顶上，等它回完再滚
    if (calls) requestAnimationFrame(()=>view.querySelector('.next')?.scrollIntoView());
  }
  window.GAOKAO_TRAITS={TRAITS,CALLS,art,called,show};
})();
