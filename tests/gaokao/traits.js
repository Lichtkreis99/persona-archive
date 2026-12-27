/* 考场画像一览：课本后面的附录，十二种全在这里，领到过的盖个戳 */
(function () {
  'use strict';
  const {TAGS}=window.GAOKAO_RECORD;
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

  // 考务手册的画风，只有智学网的青和灰两种颜色
  const art=(ctx,id)=>`<span class="pic" aria-hidden="true" style="background-image:url('${ctx.asset(`assets/img/gaokao/trait-${id}.webp`)}')"></span>`;

  function show(view,s,past,ctx) {
    const now=s?.seen?window.GAOKAO_SCORE.score(s).portraits.map(p=>p.id):[], old=past.map(r=>r.tag), got=new Set([...now,...old]).size;
    const stamp=id=>now.includes(id)?`<i>${L('这次','This time')}</i>`:old.includes(id)?`<i class="was">${L('以前','Before')}</i>`:'';
    view.innerHTML=`<div class="gk desk"><section class="atlas"><small>${L('附录','Appendix')}</small><h1>${L('考场画像','Exam profiles')}</h1>
      <p>${L('一共十二种，一次最多领三个。看的是你在考场上干了什么，总分高低不算。','Twelve in all, up to three per attempt. They come from what you did in the room, not your total.')}${got?L(`你领到过 ${got} 种。`,` You have earned ${got}.`):''}</p>
      <ol>${TAGS.map(([id,zh,en])=>{
        const [say,sayEn,how,howEn]=TRAITS[id];
        return `<li>${art(ctx,id)}<h2>${L(zh,en)}${stamp(id)}</h2><p>${L(say,sayEn)}</p><small>${L(how,howEn)}</small></li>`;
      }).join('')}</ol>
      ${s?.seen?window.GAOKAO_RESULT.trail('',s):`<div class="actions"><a class="go" href="#/v/gaokao">${L('回封面','Back to cover')}</a></div>`}</section></div>`;
    window.scrollTo(0,0);
  }
  window.GAOKAO_TRAITS={TRAITS,art,show};
})();
