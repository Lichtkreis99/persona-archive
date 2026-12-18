// 日支答案按选项字存储。题序只依赖此前的票数，抽题与左右顺序另由种子决定。
(function () {
  'use strict';
  const stems = [...'甲乙丙丁戊己庚辛壬癸'], branches = [...'子丑寅卯辰巳午未申酉戌亥'];
  const types = [...'生正库'], groups = [['寅申','子午','辰戌'],['巳亥','卯酉','丑未']];
  const count = (s,k) => s.split(k).length-1;
  function rank(s) {
    const votes = Object.fromEntries(types.map(k=>[k,count(s,k)]));
    // 补充规则：第八题后仍同票，依次优先第八题、第七题所选，再按生、正、库表序。
    const priority = k => 2*(s[7]===k)+(s[6]===k);
    const order = types.slice().sort((a,b)=>votes[b]-votes[a] || priority(b)-priority(a));
    return {votes,order,gap:votes[order[0]]-votes[order[1]]};
  }
  function plan(day,s) {
    let n=6;
    if (s.length>=6) {
      const first=rank(s.slice(0,6));
      if (!first.gap) {
        n=7;
        if (first.votes[first.order[0]]===2 || (s.length>=7 && !rank(s.slice(0,7)).gap)) n=8;
      }
    }
    const rows=[];
    if (s.length<n) return {n,rows};
    const ranking=rank(s.slice(0,n));
    const pairs=ranking.order.map(k=>groups[stems.indexOf(day)%2][types.indexOf(k)]);
    const [a,b]=pairs;
    // 平票裁决只定先后，不加票。零票差和一票差都测两对。
    rows.push(a,a,...(ranking.gap>=2?[a,a]:[b,b]));
    if (s.length>=n+4) {
      const base=s.slice(n,n+4);
      for (const p of new Set(rows)) {
        if (count(base,p[0])===count(base,p[1])) rows.push(p);
      }
    }
    return {n,rows,pairs,...ranking};
  }
  function valid(day,s,complete=false) {
    if (!stems.includes(day) || typeof s!=='string' || s.length>14) return false;
    const {n,rows}=plan(day,s);
    return (!complete || s.length===n+rows.length) && !/[^生正库]/.test(s.slice(0,n)) &&
      [...s.slice(n)].every((k,i)=>rows[i]?.includes(k));
  }
  function choose(day,s,i,k) {
    let next=s.slice(0,i)+k;
    // 每对有独立题池，同一位置仍是同一对时才可沿用。首个失配处截断。
    while (next.length<s.length && valid(day,next+s[next.length])) next+=s[next.length];
    return next;
  }
  function questions(data,day,s,seed,optOrder) {
    const {n,rows}=plan(day,s), list=data.three.slice(0,n), pools={};
    for (const p of rows) {
      // 原稿自查：子午第 5 题只作加题。
      if (!pools[p]) pools[p]=optOrder({seed},'pool'+p,p==='子午'?4:5);
      const bonus=list.length>=n+4;
      list.push(data.pairs[p][p==='子午' && bonus ? 4 : pools[p].shift()]);
    }
    return list.map((q,i)=>({
      text:q.text,options:optOrder({seed},i,q.options.length).map(j=>q.options[j])
    }));
  }

  // 木火土金水依相生排列，向前 0..4 步分别为同我、我生、我克、克我、生我。
  const gods=[['比肩','劫财'],['食神','伤官'],['偏财','正财'],['七杀','正官'],['偏印','正印']];
  const families=['比劫','食伤','财','官杀','印'];
  function hidden(day,stem) {
    const i=stems.indexOf(day), j=stems.indexOf(stem);
    const diff=(Math.floor(j/2)-Math.floor(i/2)+5)%5;
    return {god:gods[diff][(i+j)%2],family:families[diff]};
  }
  function pillar(data,day,branch) {
    const name=day+branch, card=data.cards[branch];
    const layers=card.layers.map(l=>({...l,...hidden(day,l.stem)}));
    const {god,family}=layers[0];
    let index=stems.indexOf(day);
    while (index<60 && branches[index%12]!==branch) index+=10;
    const file=String(index+1).padStart(2,'0');
    return {name,branch,card,layers,god,family,file,relation:data.relations[family],...data.pillars[name]};
  }
  function evaluate(data,day,s) {
    if (!valid(day,s,true)) return null;
    const {n,votes,order,rows,pairs:[a,b]}=plan(day,s);
    const winner=p=>count(s,p[0])>count(s,p[1])?p[0]:p[1];
    const second=rows.includes(b)?winner(b):null;
    const match=second?'你身上也有一点'+second+'（'+data.cards[second].image+'）':'你也有四'+order[1]+'的一面';
    return {...pillar(data,day,winner(a)),n,votes,second,match};
  }
  const api={types,branches,rank,plan,valid,choose,questions,hidden,pillar,evaluate};
  if (typeof window!=='undefined') window.ZhiScore=api;
  if (typeof module!=='undefined') module.exports=api;
})();
