// 四时和三刻各自计票。答案存类别首字，与选项显示顺序无关。
(function () {
  'use strict';
  const Z=typeof window!=='undefined'?window.ZhiScore:require('./zhi-score.js');
  const stems=[...'甲乙丙丁戊己庚辛壬癸'], periods=[...'晨昼暮夜'], moments=['将至','正当时','余韵'];
  const currentVersion=2;
  function rank(s,types) {
    const votes=Object.fromEntries(types.map(k=>[k,s.split(k[0]).length-1]));
    // 首题只在同票者中优先，其余保持表序。排除首名后同样适用于次像。
    const order=types.slice().sort((a,b)=>votes[b]-votes[a] || Number(b[0]===s[0])-Number(a[0]===s[0]));
    return {votes,order,tie:votes[order[0]]===votes[order[1]]};
  }
  function plan(day,s,version=currentVersion) {
    const n=s.length>=6 && rank(s.slice(0,6),periods).tie?7:6;
    const base=version===1?4:6;
    const m=s.length>=n+base && rank(s.slice(n,n+base),moments).tie?base+1:base;
    return {n,m};
  }
  function valid(day,s,complete=false,version=currentVersion) {
    if ((day!==null && !stems.includes(day)) || typeof s!=='string' || ![1,2].includes(version) || s.length>(version===1?12:14)) return false;
    const {n,m}=plan(day,s,version);
    return (complete?s.length===n+m:s.length<=n+m) &&
      !/[^晨昼暮夜]/.test(s.slice(0,n)) && !/[^将正余]/.test(s.slice(n));
  }
  function choose(day,s,i,k,version=currentVersion) {
    let next=s.slice(0,i)+k;
    // 题序改变时从首个不匹配的位置截断，两段的答案字互不重叠。
    while (next.length<s.length && valid(day,next+s[next.length],false,version)) next+=s[next.length];
    return next;
  }
  function questions(data,day,s,seed,optOrder,version=currentVersion) {
    const {n,m}=plan(day,s,version);
    return [...data.four.slice(0,n),...data.three.slice(0,m)].map((q,i)=>({
      stage:i<n?'四时段':'三刻段',text:q.text,
      options:optOrder({seed},i,q.options.length).map(j=>q.options[j])
    }));
  }
  function hourStem(day,branch) {
    const start=2*(stems.indexOf(day)%5);
    return stems[(start+Z.branches.indexOf(branch))%10];
  }
  function momentNote({votes,order},all='三刻',label=k=>k) {
    const [first,second]=order;
    const gap=votes[first]-votes[second];
    if (gap>=2) return '';
    if (!gap) return label(first)+'和'+label(second)+'票数一样，这次按第一题落在'+label(first)+'。';
    const intro=order.every(k=>votes[k])?all+'你都沾一点：':'';
    const close=order.filter(k=>votes[k]===votes[second]).map(label);
    return intro+'这次落在'+label(first)+'，'+close.join('、')+(close.length>1?'都':'')+'只差一票。';
  }
  function evaluate(data,day,s,version=currentVersion) {
    if (!valid(day,s,true,version)) return null;
    const {n,m}=plan(day,s,version), four=rank(s.slice(0,n),periods), three=rank(s.slice(n),moments);
    const moment=three.order[0], column=moments.indexOf(moment);
    const [branch,second]=four.order.slice(0,2).map(k=>data.grid[k][column]);
    const stem=day && hourStem(day,branch), god=day && Z.hidden(day,stem).god;
    return {n,m,four,three,moment,branch,second,stem,name:day && stem+branch,god,card:data.cards[branch],
      title:'此刻的你：'+(day?data.hours[branch]+data.days[day]:data.cards[branch].name),
      match:'你也有一点'+second+'（'+data.cards[second].name+'）的样子',
      lu:day && data.lu[day].branch===branch?data.lu[day].text:null};
  }
  const api={currentVersion,momentNote,periods,moments,rank,plan,valid,choose,questions,hourStem,evaluate};
  if (typeof window!=='undefined') window.ShiScore=api;
  if (typeof module!=='undefined') module.exports=api;
})();
