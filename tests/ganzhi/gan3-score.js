// 三段都存十神类首字。只在读结果时结合当下的日干、年支、月令和时支。
(function () {
  'use strict';
  const {rank,momentNote}=typeof window!=='undefined'?window.ShiScore:require('./shi-score.js');
  const {stems}=typeof window!=='undefined'?window.GanzhiScore:require('./score.js');
  const Z=typeof window!=='undefined'?window.ZhiScore:require('./zhi-score.js');
  const data=typeof window!=='undefined'?window.GANZHI_ZHI_DATA:require('./zhi-data.js');
  const types=['比劫','食伤','财','官杀','印'], stages=['年干 · 过去','月干 · 现在','时干 · 未来'], currentVersion=1;
  function plan(day,s) {
    let start=0;
    return stages.map(stage=>{
      const n=s.length>=start+5 && rank(s.slice(start,start+5),types).tie?6:5;
      const part={stage,start,n};
      start+=n;
      return part;
    });
  }
  function valid(day,s,complete=false,version=currentVersion) {
    if (version!==currentVersion || !stems.includes(day) || typeof s!=='string' || s.length>18 || /[^比食财官印]/.test(s)) return false;
    const {start,n}=plan(day,s)[2];
    return complete?s.length===start+n:s.length<=start+n;
  }
  function choose(day,s,i,k) {
    const next=s.slice(0,i)+k+s.slice(i+1);
    // 三段答案字相同，不能让下一段首题被当作本段的加题。
    const before=plan(day,s), after=plan(day,next);
    const j=before.findIndex((p,j)=>p.n!==after[j].n);
    return j<0?next:next.slice(0,before[j].start+5);
  }
  function questions(d,day,s,seed,optOrder) {
    return plan(day,s).flatMap(({stage,start,n},i)=>d.banks[i].slice(0,n).map((q,j)=>({
      stage,text:q.text,options:optOrder({seed},start+j,5).map(k=>q.options[k])
    })));
  }
  function resolve(day,branch,type) {
    const element=(Math.floor(stems.indexOf(day)/2)+types.indexOf(type))%5;
    return stems[2*element+Z.branches.indexOf(branch)%2];
  }
  function root(stem,branch) {
    const families=data.cards[branch].layers.map(l=>Z.hidden(stem,l.stem).family);
    return families.includes('比劫')?'实':families.includes('印')?'有依':'虚';
  }
  function evaluate(d,day,s,branches,ge) {
    if (!valid(day,s,true) || branches?.length!==3 || ![...branches].every(b=>Z.branches.includes(b))) return null;
    return plan(day,s).map(({stage,start,n},i)=>{
      const branch=branches[i], result=rank(s.slice(start,start+n),types), type=result.order[0];
      const stem=resolve(day,branch,type), pillar=Z.pillar(data,stem,branch);
      const labels=Object.fromEntries(types.map(k=>[k,Z.hidden(day,resolve(day,branch,k)).god]));
      const god=labels[type];
      return {stage,n,...result,type,stem,branch,pillar,labels,god,line:d.gods[i][god],
        root:root(stem,branch),through:i===1 && stem===ge,note:momentNote(result,'五类',k=>labels[k])};
    });
  }
  const api={currentVersion,types,plan,valid,choose,questions,resolve,root,evaluate};
  if (typeof window!=='undefined') window.Gan3Score=api;
  if (typeof module!=='undefined') module.exports=api;
})();
