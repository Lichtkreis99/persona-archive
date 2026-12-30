/* 高考册 · 阅卷与考场画像 */
(function () {
  'use strict';
  const {plan,marks,essayOf,area} = typeof window==='undefined' ? require('./data.js') : window.GAOKAO_DATA;
  const ESSAY = typeof window==='undefined' ? require('./essay.js') : window.GAOKAO_ESSAY;
  // 再选科目要赋分，首选科目不用
  const SCALED = ['hx','dl','zz','sw'], NATIONAL = ['yw','sx','yy'];
  const scaledIn = (id,combo)=>area(combo).id==='sh'?!NATIONAL.includes(id):SCALED.includes(id);
  // 上海等级考按名次分十一级，A+ 70 分，往下每级少 3 分，到 E 40 分。这里没有全市的卷面分布，用卷面分代替名次，只是示意
  const LETTERS = ['A+','A','B+','B','B-','C+','C','C-','D+','D','E'], CUTS = [92,86,80,74,68,62,56,50,44,36,0];
  const step = raw=>CUTS.findIndex(n=>raw>=n), grade = v=>LETTERS[(70-v)/3];
  const bands = [[85,100,86,100],[70,85,71,85],[50,70,56,70],[30,50,41,55],[0,30,30,40]];
  function scale(raw,sh) {
    if (sh===true) return 70-3*step(raw);
    const [a,b,c,d]=bands.find(([lo])=>raw>=lo);
    return Math.round(c+(raw-a)*(d-c)/(b-a));
  }
  // 默写题写了繁体也认，两个字一组
  const TRAD = '駑驽馬马駕驾捨舍師师長长滿满淚泪顧顾頻频煩烦計计兩两開开濟济蓋盖國国陣阵圖图轉转遺遗諸诸肅肃據据紆纡籌筹萬万雲云見见呂吕揮挥蕭萧運运終终難难復复決决殲歼軍军務务勞劳載载誰谁間间處处尋寻錦锦獨独臺台';
  const clean = t=>[...t.replace(/[\s\p{P}]/gu,'')].map(c=>{ const i=TRAD.indexOf(c); return i>=0 && i%2===0?TRAD[i+1]:c; }).join('');
  const escape = t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function answered(q,a) {
    if (q.type==='blank') return !!a?.some(t=>t.trim());
    return q.type==='multi' ? !!a?.length : a!=null;
  }
  function display(q,a) {
    if (!answered(q,a)) return '未作答';
    if (q.type==='blank') return a.map(t=>escape(t.trim()) || '未作答').join('，');
    if (q.type==='multi') return a.map(i=>'ABCD'[i]).join('、');
    return 'ABCD'[a]+'．'+q.o[a];
  }
  function points(q,a) {
    if (!answered(q,a)) return 0;
    if (q.type==='single') return a===q.a?q.pts:0;
    if (q.type==='multi' && a.some(v=>!q.a.includes(v))) return 0;
    // any 是另外也算对的写法，挑对得上最多的一种算
    const n=q.type==='multi'?a.length:Math.max(...[q.a,...(q.any || [])].map(b=>a.filter((v,i)=>clean(v)===b[i]).length));
    return n===q.a.length?q.pts:n?q.part:0;
  }
  function score(s) {
    let circled=0, correct=0, count=0, ms=0, changed=0, hard=0, prayers=0, missed=false;
    const subjects=plan(s.combo), M=marks(s.combo), {pts:essayPts,no:essayNo}=essayOf(s.combo), sh=area(s.combo).id==='sh';
    // 有的卷子没有多选题
    const single=subjects.flatMap(x=>x.qs).find(q=>q.id===M.single)?.no;
    const results=subjects.map(({id,name,full,base,qs,essay})=>{
      const absent=!qs.some(q=>answered(q,s.ans[q.id])) && !(essay && s.essay.some(Boolean));
      const rows=[{id:'base',no:'',t:'送分题',got:absent?0:base,full:base,ok:!absent,mine:'—',right:'—',pray:null}];
      for (const q of qs) {
        const {id,no,t,pts}=q, a=s.ans[id], log=s.log[id], pray=s.pray?.[id] || null;
        const value=points(q,a), ok=value===pts;
        let mine=display(q,a), mineEn;
        if (answered(q,a)) {
          count++;
          // 缺少计时记录时不能断定作答很快。
          ms+=log?.ms ?? Infinity;
          if (id===M.easy && !ok) missed=true;
        } else if (q.o && s.mark?.[id]!==undefined) {
          const v=s.mark[id], letters=[v].flat().map(i=>'ABCD'[i]);
          mine=`圈了 ${letters.join('、')}，没涂卡`;
          mineEn=`Circled ${letters.join(', ')}, not filled`;
          circled++;
          if (points(q,v)===pts) correct++;
        }
        if (!ok && q.type!=='blank' && log?.seq.some(v=>points(q,v)===pts)) changed++;
        if (ok && M.hard.includes(id)) hard++;
        prayers+=pray?.n || 0;
        rows.push({id,no,t,got:pray?.n===2?Math.ceil(value/2):value,full:pts,ok,
          mine,mineEn,right:display(q,q.a)+(q.any?'（写别的古人成句也算对）':''),pray});
      }
      if (essay) {
        const got=ESSAY.of(s.combo).grade(s.essay).total;
        rows.push({id:'essay',no:essayNo,t:'作文',got,full:essayPts,ok:got===essayPts,
          mine:s.essay.some(Boolean)?'见作文':'未作答',right:'—',pray:null});
      }
      const raw=rows.reduce((sum,r)=>sum+r.got,0);
      const scaled=!absent && scaledIn(id,s.combo)?scale(raw,sh):raw;
      return {id,name,full,absent,raw,scaled,rows};
    });

    const portraits=[], blank=results.filter(x=>x.absent);
    const add=(id,name,en,text,enText)=>portraits.push({id,name,en,text,enText});
    const templates=s.essay.slice(1).filter(v=>v==='套').length, left=s.essay.filter(v=>!v).length;
    if (templates>=3) add('template','万能素材储备员','Template collector',
      `作文里有 ${templates} 段，换个题目也能照用。`,`${templates} paragraphs could fit a different essay topic just as well.`);
    if (left && s.sub[subjects.findIndex(x=>x.essay)]?.early===false) add('bell','铃响还在写','Still writing at the bell',
      `作文还差 ${left} 步，铃先响了。`,`The bell rang with ${left} essay step${left===1?'':'s'} left.`);
    if (circled>=2) add('circled','圈了忘涂卡','Circled, not filled',
      `有 ${circled} 题在卷子上圈了，没涂到${sh?'答题纸':'答题卡'}上。`+(correct?`圈对了 ${correct} 题。`:''),
      `You circled answers to ${circled} questions on the paper but left them blank on the answer sheet.`+
      (correct?` You got ${correct} of them right.`:''));
    if (single && s.ans[M.single]?.length===1) add('single','多选题当单选题做','One answer for a multi-select',
      `数学第 ${single} 题是多选，你只选了一个。`,`Maths question ${single} allowed multiple answers. You chose just one.`);
    if (prayers>=4) add('prayers','临时抱佛脚','Last-minute prayers',
      `六科下来，祈请了 ${prayers} 次。`,`You asked for help ${prayers} times across six subjects.`);
    if (!prayers && !blank.length) add('alone','谁也没求','Asked no one',
      '六科考完，一位名人也没惊动。','You finished all six subjects without calling on anyone.');
    if (changed>=2) add('changed','改掉了正确答案','Changed a right answer',
      `有 ${changed} 题先选对了，又改错了。`,`You changed ${changed} correct answers to wrong ones.`);
    if (count>=12 && ms<count*6000) {
      const n=Math.max(1,Math.round(ms/count/1000));
      add('fast','一眼就选','Picked at a glance',`平均每题只看了 ${n} 秒。`,`You spent just ${n} second${n===1?'':'s'} per question on average.`);
    }
    if (hard>=2) add('hard','压轴题的客人','Guest of the hard ones',
      `${M.hardText[0]}，你对了 ${hard} 道。`,`You got ${hard} of the three hard questions right on ${M.hardText[1]}.`);
    if (missed) add('easy','送分题没接住','Missed an easy one',
      ...M.easyText);
    if (blank.length) add('blank','交白卷的勇气','Blank paper',
      `${blank.map(x=>x.name).join('、')}一题没答，记作缺考。`,
      `You left every question blank in ${subjects.filter((x,i)=>results[i].absent).map(x=>x.en).join(', ')} and were marked absent.`);
    if (!portraits.length) add('steady','稳稳当当','Steady',
      '没有特别出格的地方，稳稳当当考完了。','You finished the exams at a steady pace with no surprises.');
    // 红横幅提的分只进总分和排名，单科不动
    const boost=s.boost || 0;
    // core：语数外加横幅分，上海的专科只看这个
    const core=results.reduce((sum,x)=>sum+(NATIONAL.includes(x.id)?x.scaled:0),boost);
    return {subjects:results,boost,core,total:results.reduce((sum,x)=>sum+x.scaled,boost),portraits:portraits.slice(0,3)};
  }
  const api={score,scale,SCALED,scaledIn,grade,LETTERS};
  if (typeof window!=='undefined') window.GAOKAO_SCORE=api;
  if (typeof module!=='undefined') module.exports=api;
})();
