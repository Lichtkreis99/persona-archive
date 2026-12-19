// 五类用首字，正偏用十神列序，季节用地支。抽题和选项顺序不参与判分。
(function () {
  'use strict';
  const stems=[...'甲乙丙丁戊己庚辛壬癸'], types=['比劫','食伤','财','官杀','印'];
  const branches=['寅','卯','巳','午','辰戌','丑未','申','酉','亥','子'];
  const count=(s,k)=>s.split(k).length-1;
  const pair=k=>['01','23','45','67','89'][types.indexOf(k)];
  function rank(s) {
    const votes=Object.fromEntries(types.map(k=>[k,count(s.slice(0,8),k[0])]));
    const priority=k=>2*(k[0]===s[6])+(k[0]===s[7]);
    const order=types.slice().sort((a,b)=>votes[b]-votes[a] || priority(b)-priority(a));
    const [a,b]=order, gap=votes[a]-votes[b];
    return {votes,order,gap,unresolved:!gap && !priority(a)};
  }

  // 第零节每两列依次为同我、我生、我克、克我、生我，偶数列同阴阳。
  function resolve(day,index) {
    const i=stems.indexOf(day);
    const element=(Math.floor(i/2)+Math.floor(index/2))%5;
    const j=2*element+((i+index)%2);
    const months=element===2 && index<2 ? '巳午'[j%2] : branches[j];
    return {stem:stems[j],months};
  }
  function plan(day,s) {
    const rows=[];
    if (s.length<8) return {rows};
    const ranking=rank(s), [a,b]=ranking.order, split=ranking.gap<2;
    rows.push(a,a,...(split?[b,b]:[a,a]));
    const result={...ranking,rows};
    if (s.length<12) return result;
    const diff=k=>count(s.slice(8,12),pair(k)[0])-count(s.slice(8,12),pair(k)[1]);
    for (const k of new Set(rows)) if (!diff(k)) rows.push(k);
    if (s.length<8+rows.length) return result;
    const winner=k=>{
      const [x,y]=pair(k), answers=s.slice(8,8+rows.length);
      return Number(count(answers,x)>count(answers,y)?x:y);
    };
    // 两组各两题时，加题只决定组内胜者，不改变原先 2:0 强于 1:1 的次序。
    const swap=ranking.unresolved && Math.abs(diff(b))>Math.abs(diff(a));
    const index=winner(swap?b:a), second=split?winner(swap?a:b):null;
    return {...result,index,second,...resolve(day,index)};
  }
  function valid(day,s,complete=false) {
    if (!stems.includes(day) || typeof s!=='string' || s.length>15 || /[^比食财官印]/.test(s.slice(0,8))) return false;
    const {rows,months}=plan(day,s);
    const n=8+rows.length, extra=months?.length===2;
    if (s.length>n+Number(extra) || (complete && s.length!==n+Number(extra))) return false;
    return [...s.slice(8,n)].every((k,i)=>pair(rows[i]).includes(k)) &&
      (s.length<=n || months.includes(s[n]));
  }
  function choose(day,s,i,k) {
    let next=s.slice(0,i)+k;
    while (next.length<s.length && valid(day,next+s[next.length])) next+=s[next.length];
    return next;
  }
  function questions(data,day,s,seed,optOrder) {
    const {rows,months}=plan(day,s), list=data.five.slice(), pools={};
    for (const k of rows) {
      if (!pools[k]) pools[k]=optOrder({seed},'pool'+k,5);
      list.push(data.pairs[k][pools[k].shift()]);
    }
    if (months?.length===2) list.push(data.months[months][0]);
    return list.map((q,i)=>({
      stage:i<8?'五类':i<8+rows.length?'正偏':'季节',
      text:q.text,options:optOrder({seed},i,q.options.length).map(j=>q.options[j])
    }));
  }
  function evaluate(data,day,s) {
    if (!valid(day,s,true)) return null;
    const {index,second,stem,months,order,votes}=plan(day,s);
    const month=months.length===1?months:s.slice(-1);
    const season='春夏秋冬'[Math.floor('寅卯辰巳午未申酉戌亥子丑'.indexOf(month)/3)];
    const name=i=>i===0?'建禄格':i===1?(stems.indexOf(day)%2?'月劫格':'月刃格'):data.gods[i]+'格';
    const match=second===null?data.second[order[1]]:'你身上也有一点'+name(second)+'的样子';
    const clause=data.notes[day]?.match(/是[辰未戌丑、]+：[^。]+。/g)?.find(t=>t.split('：')[0].includes(month));
    const god=data.gods[index];
    return {god,name:name(index),card:data.cards[god],stem,month,season,votes,match,
      climate:data.climate[day][season],note:clause?'如果你的月令'+clause:''};
  }
  const api={types,rank,resolve,plan,valid,choose,questions,evaluate};
  if (typeof window!=='undefined') window.LingScore=api;
  if (typeof module!=='undefined') module.exports=api;
})();
