// 两段分别存局和生肖。换局后旧生肖不再是合法选项。
(function () {
  'use strict';
  const {rank,momentNote}=typeof window!=='undefined'?window.ShiScore:require('./shi-score.js');
  const {stems}=typeof window!=='undefined'?window.GanzhiScore:require('./score.js');
  const data=typeof window!=='undefined'?window.GANZHI_NIAN_DATA:require('./nian-data.js');
  const groups=[...'水木火金'], currentVersion=1;
  function plan(day,s) {
    const base=rank(s.slice(0,6),groups), n=s.length>=6 && base.tie?7:6;
    const four=n===7?rank(s.slice(0,n),groups):base;
    const group=four.order[0], animals=[...data.grid[group]];
    const m=s.length>=n+5 && rank(s.slice(n,n+5),animals).tie?6:5;
    return {n,m,group,animals,four};
  }
  function valid(day,s,complete=false,version=currentVersion) {
    if (version!==currentVersion || (day!==null && !stems.includes(day)) || typeof s!=='string' || s.length>13) return false;
    const {n,m,animals}=plan(day,s);
    return (complete?s.length===n+m:s.length<=n+m) && !/[^水木火金]/.test(s.slice(0,n)) &&
      [...s.slice(n)].every(k=>animals.includes(k));
  }
  function choose(day,s,i,k) {
    let next=s.slice(0,i)+k;
    while (next.length<s.length && valid(day,next+s[next.length])) next+=s[next.length];
    return next;
  }
  function questions(d,day,s,seed,optOrder) {
    const {n,m,group}=plan(day,s);
    return [...d.four.slice(0,n),...d.animals[group].slice(0,m)].map((q,i)=>({
      stage:i<n?'三合段':'生肖段',text:q.text,
      options:optOrder({seed},i,q.options.length).map(j=>q.options[j])
    }));
  }
  function evaluate(d,day,s,version=currentVersion) {
    if (!valid(day,s,true,version)) return null;
    const {n,m,group,animals,four}=plan(day,s), three=rank(s.slice(n),animals);
    const animal=three.order[0], card=d.cards[animal], second=d.grid[four.order[1]][animals.indexOf(animal)];
    return {n,m,group,four,three,animal,card,branch:card.branch,second,match:'你也有一点'+second+'的样子',
      groupNote:momentNote(four,'四局',k=>k+'局'),animalNote:momentNote(three,animals.join('、'))};
  }
  const api={currentVersion,groups,plan,valid,choose,questions,evaluate};
  if (typeof window!=='undefined') window.NianScore=api;
  if (typeof module!=='undefined') module.exports=api;
})();
