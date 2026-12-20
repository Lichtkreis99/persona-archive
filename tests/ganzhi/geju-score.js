// 格局只读前六区结果。月令的格神沿用月令区，含戊己日禄刃的特例。
(function () {
  'use strict';
  const {stems,elements}=typeof window!=='undefined'?window.GanzhiScore:require('./score.js');
  const Z=typeof window!=='undefined'?window.ZhiScore:require('./zhi-score.js');
  const {cards}=typeof window!=='undefined'?window.GANZHI_ZHI_DATA:require('./zhi-data.js');
  const {types}=typeof window!=='undefined'?window.Gan3Score:require('./gan3-score.js');
  const families={}, relations={};
  for (const day of stems) {
    const row=relations[day]={};
    for (const stem of stems) {
      const {god,family}=Z.hidden(day,stem);
      families[god]=family;
      row[stem]={god,family,stem};
    }
    for (const branch of Z.branches) row[branch]=row[cards[branch].layers[0].stem];
  }

  function lookup(a,b,strength) {
    if (a===b) return a+'格清纯';
    const x=families[a], y=families[b];
    if (x===y) return x+('财印'.includes(x)?'星':'')+'混杂';
    if (types.indexOf(x)>types.indexOf(y)) return lookup(b,a,strength);
    switch (x+y) {
      case '比劫食伤': return '比食相济';
      case '比劫财': return strength==='身弱'?'比劫夺财':'比肩担财';
      case '比劫官杀': return b==='正官'?'官制比劫':a==='劫财'?'羊刃驾杀':'比劫抗杀';
      case '比劫印': return '印比相济';
      case '食伤财': return a+'生财';
      case '食伤官杀': return a==='食神'?(b==='七杀'?'食神制杀':'食官相济'):(b==='七杀'?'伤官驾杀':'伤官见官');
      case '食伤印': return a==='伤官'?'伤官配印':b==='偏印'?'枭神夺食':'印食相济';
      case '财官杀': return '财官相生';
      case '财印': return strength==='身旺'?'财印相济':'贪财坏印';
      case '官杀印': return a==='正官'?'官印相生':'杀印相生';
    }
  }

  const strong=['曲直格','炎上格','稼穑格','从革格','润下格'];
  const follow={财:'从财格',官杀:'从杀格',食伤:'从儿格'};
  const transform=['甲己化土','乙庚化金','丙辛化水','丁壬化木','戊癸化火'];
  const seasons={土:'辰戌丑未',金:'申酉',水:'亥子',木:'寅卯',火:'巳午'};
  const support=k=>k==='比劫'||k==='印';
  function judge({d,gs,ling,zhi,nb,sb,ng,yg,sg}) {
    const row=relations[d], month=row[gs].family;
    const positions=[row[ng],row[yg],row[sg],row[nb],row[gs],row[zhi],row[sb]];
    const gans=[row[ng].family,row[yg].family,row[sg].family];
    let yb=Number(support(month)); // 月令另记一份
    for (const p of positions) if (support(p.family)) yb++;
    const strength=yb>=5?'身旺':yb<=2?'身弱':'中和';
    const i=stems.indexOf(d), element=elements[Math.floor(i/2)], he=transform[i%5];
    let special='', name='';
    if (support(month) && yb>=7 && !gans.includes('官杀')) {
      special='专旺';
      name=strong[Math.floor(i/2)];
    } else if (!yb) {
      special='从格';
      const counts={财:0,官杀:0,食伤:0};
      counts[month]++;
      for (const p of positions) counts[p.family]++;
      const winners=Object.keys(counts).filter(k=>counts[k]===Math.max(counts.财,counts.官杀,counts.食伤));
      name=follow[winners.length===1?winners[0]:month];
    } else if (Math.abs(stems.indexOf(sg)-i)===5 && seasons[he[3]].includes(ling)) {
      special='化气';
      name=he;
    }
    const kuigang=['庚辰','庚戌','壬辰','戊戌'].includes(d+zhi);
    // 同类中出现两个不同的天干，即一正一偏。
    const mix=types.filter(k=>{
      let first;
      for (let j=0;j<3;j++) if (gans[j]===k) {
        if (first && first!==positions[j].stem) return true;
        first=positions[j].stem;
      }
      return false;
    });
    const tou=ng===gs || yg===gs || sg===gs;
    return {positions,element,yb,strength,special,name,kuigang,mix,tou};
  }

  function evaluate(data,input) {
    const r=judge(input), [,,hour,,month,day]=r.positions;
    const main=lookup(month.god,day.god,r.strength), sub=lookup(month.god,hour.god,r.strength);
    const t=data.secondary;
    const subLine=main===sub?t.same:month.god===hour.god?t.pure.replace('{十神}',month.god):
      month.family===hour.family?t.mixed.replace('{类}',month.family):data.cards[sub].这是怎样的组合;
    return {...r,main,sub,title:r.name||main,card:data.cards[main],subTitle:t.title.replace('{名字}',sub),subLine,
      sentence:data.sentence.replace('{体}',data.phrases[month.god][0]).replace('{用}',data.phrases[day.god][1]),
      visibility:data.visibility[r.tou?'透':'藏'],clarity:r.mix.length?r.mix.map(k=>data.clarity[k+'混']):[data.clarity.清]};
  }
  const api={lookup,judge,evaluate};
  if (typeof window!=='undefined') window.GejuScore=api;
  if (typeof module!=='undefined') module.exports=api;
})();
