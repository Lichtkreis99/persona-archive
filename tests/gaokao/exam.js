/* 高考册 · 发卷、作答与收卷 */
(function () {
  'use strict';
  const {plan, COMBOS, known, area, PREVIEW, PRAY_WAIT, PRAY_COST, FRET_WAIT} = typeof window === 'undefined' ? require('./data.js') : window.GAOKAO_DATA;
  const {roster} = typeof window === 'undefined' ? require('./pray.js') : window.GAOKAO_PRAY;
  // 存档里没有 combo 就是 2022 年的物化地
  const special = c => known(c) && c!==COMBOS[0];
  const papers = s => plan(s.combo);
  const duration = (s,i) => papers(s)[i].end - papers(s)[i].start;
  const lines = ['本','俗','套'];
  function create(combo) {
    const essay = Array(5).fill('');
    const essayOrd = essay.map(()=>{
      const a = lines.slice();
      for (let i=2;i;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [a[i],a[j]] = [a[j],a[i]];
      }
      return a;
    });
    return {version:1,i:0,stage:'rest',t0:null,pen:0,pray:{},ans:{},mark:{},essay,essayOrd,log:{},sub:[],...(special(combo)?{combo}:{})};
  }
  function start(s,now) {
    if (s.stage !== 'rest') return false;
    s.stage = 'exam';
    s.t0 = now;
    return true;
  }
  function timing(s,now) {
    const {start,end} = papers(s)[s.i];
    const elapsed = Math.max(0,now-s.t0)/1000 - PREVIEW;
    if (elapsed < 0) return {phase:'preview',left:end-start-s.pen,minute:start+elapsed};
    const left = Math.max(0,end-start-s.pen-elapsed);
    return {phase:left ? 'write':'over',left,minute:end-left};
  }
  function nextWho(s) {
    // 第一位由开考时刻决定，题少的科目也人人有机会出场。
    const x = papers(s)[s.i];
    return (s.t0 + x.qs.filter(q=>s.pray[q.id]).length) % roster[x.id].length;
  }
  // ms 只记给正在答的一题，查分用；see 是这题露在屏幕上的时间，一屏两题就各记各的。
  const looked = (s,id) => Math.max(s.log[id]?.ms || 0,s.log[id]?.see || 0);
  const waited = (s,id) => looked(s,id)>=PRAY_WAIT*1000 || s.log[id]?.fret===true;
  function fret(s,id,now) {
    const x = s.log[id];
    if (s.stage!=='exam' || !papers(s)[s.i].qs.some(q=>q.id===id) || timing(s,now).phase!=='write' ||
        !(looked(s,id)>=FRET_WAIT*1000) || waited(s,id) || s.pray[id]) return false;
    return x.fret = true;
  }
  function canPray(s,id,now) {
    if (s.stage!=='exam' || !papers(s)[s.i].qs.some(q=>q.id===id)) return false;
    const {phase,left} = timing(s,now);
    return phase==='write' && (!!s.pray[id] || (left>PRAY_COST && waited(s,id)));
  }
  function pray(s,id,now) {
    if (!canPray(s,id,now)) return false;
    const old = s.pray[id];
    if (old) {
      if (old.n===2) return false;
      old.n = 2;
    } else {
      s.pray[id] = {who:nextWho(s),n:1};
      s.pen += PRAY_COST;
    }
    return true;
  }
  function submit(s,now) {
    if (s.stage !== 'exam') return false;
    const {phase,left} = timing(s,now);
    if (phase === 'preview') return false;
    s.sub.push({early:phase==='write',used:duration(s,s.i)-left});
    s.pen = 0;
    s.t0 = null;
    if (s.sub.length === papers(s).length) s.stage = 'end';
    else { s.i++; s.stage = 'rest'; }
    return true;
  }
  function expire(s,now) {
    return s.stage==='exam' && timing(s,now).phase==='over' && submit(s,now);
  }
  const record = (s,id) => s.log[id] ||= {ms:0,seq:[]};
  const option = v => Number.isInteger(v) && v>=0 && v<4;
  const list = (a,n,test) => Array.isArray(a) && a.length===n && Array.from(a).every(test);
  const pair = a => list(a,2,x=>typeof x==='string');
  const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
  function mark(s,id,value,now) {
    return update(s,s.mark,id,value,now);
  }
  function answer(s,id,value,now,step) {
    return update(s,s.ans,id,value,now,step);
  }
  function update(s,target,id,value,now,step) {
    if (s.stage!=='exam' || timing(s,now).phase!=='write') return false;
    const subject = papers(s)[s.i];
    if (id==='essay') {
      if (target!==s.ans || !subject.essay || !lines.includes(value) || !Number.isInteger(step) ||
          step<0 || step>=5 || s.essay.slice(0,step).includes('')) return false;
      if (s.essay[step]!==value) {
        s.essay[step] = value;
        record(s,id).seq.push(s.essay.slice());
      }
      return true;
    }
    const q = subject.qs.find(x=>x.id===id);
    if (!q) return false;
    const old = target[id];
    let next;
    if (q.type==='blank') {
      if (target!==s.ans || !pair(value)) return false;
      next = value.slice();
    } else {
      if (!option(value)) return false;
      if (q.type==='multi') {
        const a = old || [];
        next = a.includes(value) ? a.filter(x=>x!==value) : [...a,value].sort((a,b)=>a-b);
      } else next = value===old ? null : value;
    }
    const empty = next===null || (Array.isArray(next) && !next.length) ||
      (q.type==='blank' && !next.some(Boolean));
    if (same(old,empty ? undefined : next)) return false;
    if (empty) delete target[id];
    else target[id] = next;
    if (target===s.ans) record(s,id).seq.push(next);
    return true;
  }
  function done(s,q) {
    const a = s.ans[q.id];
    return q.type==='blank' ? !!a?.every(x=>x.trim()) : a!==undefined;
  }
  function loose(s,i) {
    return papers(s)[i].qs.filter(q=>q.o && s.mark[q.id]!==undefined && !done(s,q)).length;
  }
  // 以框高为单位，框宽约为高的两倍。网格中心到笔画线段的距离不超过笔尖半径就算扫过。
  function sweep(grid,a,b,erase) {
    const next=grid.slice(), dx=b.x-a.x, dy=b.y-a.y, len=dx*dx+dy*dy;
    for (let i=0;i<72;i++) {
      if (next[i]) continue;
      const x=(i%12+.5)/6-a.x, y=(Math.floor(i/12)+.5)/6-a.y;
      const t=len?Math.min(1,Math.max(0,(x*dx+y*dy)/len)):0;
      if ((x-t*dx)**2+(y-t*dy)**2<=.24**2) next[i]=1;
    }
    return {grid:next,full:next.reduce((n,v)=>n+v,0)>=(erase?36:54)};
  }
  function blankCount(s,i) {
    const subject = papers(s)[i];
    return subject.qs.filter(q=>!done(s,q)).length + (subject.essay && s.essay.includes('') ? 1:0);
  }

  const obj = x => !!x && typeof x==='object' && !Array.isArray(x);
  const nonneg = x => Number.isFinite(x) && x>=0;
  const draft = a => list(a,5,(v,i)=>v==='' || (lines.includes(v) && !a.slice(0,i).includes('')));
  function allowed(q,v,history) {
    if (q.type==='blank') return pair(v) && (history || v.some(Boolean));
    if (q.type==='single') return option(v) || (history && v===null);
    return Array.isArray(v) && (history || v.length>0) && v.length<=4 &&
      Array.from(v).every((x,i)=>option(x) && (!i || v[i-1]<x));
  }
  function valid(s) {
    if (!obj(s) || ('combo' in s && !special(s.combo))) return false;
    const subjects = papers(s);
    if (s.version!==1 || !Number.isInteger(s.i) || !subjects[s.i] ||
        !['rest','exam','end'].includes(s.stage) || !obj(s.log) || !obj(s.ans)) return false;
    const end = s.stage==='end', active = s.stage==='exam';
    if ('seen' in s && s.seen!==true) return false;
    if ('opened' in s && s.opened!==true) return false;
    if (end && s.i!==subjects.length-1) return false;
    if (active ? !Number.isSafeInteger(s.t0) || s.t0<0 || !nonneg(s.pen) || s.pen>duration(s,s.i)
               : s.t0!==null || s.pen!==0) return false;
    if (!list(s.sub,end?subjects.length:s.i,(v,i)=>obj(v) && nonneg(v.used) &&
        v.used<=duration(s,i) && v.early===(v.used<duration(s,i)))) return false;
    if (!draft(s.essay) || !list(s.essayOrd,5,a=>list(a,3,k=>lines.includes(k)) && new Set(a).size===3)) return false;
    const count = s.i + Number(active || end);
    // 上海先考等级考，语文不是第一场
    const written = subjects.findIndex(x=>x.essay)<count;
    if (!written && s.essay.some(Boolean)) return false;
    const qs = new Map(subjects.slice(0,count).flatMap(x=>x.qs.map(q=>[q.id,q])));
    // 第一版存档没有祈请记录。
    if (!('pray' in s)) s.pray = {};
    if (!obj(s.pray)) return false;
    for (const [id,v] of Object.entries(s.pray)) {
      if (!qs.has(id) || !obj(v) || Object.keys(v).length!==2 || ![1,2].includes(v.n) ||
          !Number.isInteger(v.who) || !roster[id.slice(0,2)][v.who]) return false;
    }
    for (const [id,v] of Object.entries(s.ans)) {
      if (!qs.has(id) || !allowed(qs.get(id),v,false)) return false;
    }
    if (!('mark' in s)) {
      s.mark = {};
      for (const [id,v] of Object.entries(s.ans)) {
        if (qs.get(id).o) s.mark[id] = Array.isArray(v)?v.slice():v;
      }
    }
    if (!obj(s.mark)) return false;
    for (const [id,v] of Object.entries(s.mark)) {
      const q = qs.get(id);
      if (!q?.o || !allowed(q,v,false)) return false;
    }
    for (const [id,v] of Object.entries(s.log)) {
      const essay = id==='essay' && written;
      if ((!essay && !qs.has(id)) || !obj(v) || !nonneg(v.ms) || !Array.isArray(v.seq) || ('fret' in v && v.fret!==true) || ('see' in v && !nonneg(v.see)) ||
          !Array.from(v.seq).every(a=>essay ? draft(a) : allowed(qs.get(id),a,true))) return false;
    }
    // 提分要查过分才有，加完不能超过满分。
    if ('boost' in s) {
      const {score} = typeof window==='undefined' ? require('./score.js') : window.GAOKAO_SCORE;
      if (!end || !s.seen || !Number.isInteger(s.boost) || s.boost<1 || score(s).total>area(s.combo).most) return false;
    }
    // 志愿要查过分才能填，投档线不能高过总分。
    if ('pick' in s) {
      const node = typeof window==='undefined';
      const {score} = node ? require('./score.js') : window.GAOKAO_SCORE;
      const {valid:reach} = node ? require('./admit.js') : window.GAOKAO_ADMIT;
      const {total,core} = score(s);
      if (!end || !s.seen || !reach(s.pick,total,s.combo,core)) return false;
    }
    return true;
  }
  const api = {create,start,timing,answer,mark,loose,sweep,submit,expire,valid,blankCount,done,record,nextWho,waited,fret,canPray,pray};
  if (typeof window!=='undefined') window.GAOKAO_EXAM = api;
  if (typeof module!=='undefined') module.exports = api;
})();
