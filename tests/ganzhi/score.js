// 答案存五行字、天干字，与题目和选项的显示位置无关。
(function () {
  'use strict';
  const elements = [...'木火土金水'];
  const stems = [...'甲乙丙丁戊己庚辛壬癸'];
  const pair = e => stems.slice(elements.indexOf(e)*2, elements.indexOf(e)*2+2);
  const count = (s,k) => s.split(k).length-1;

  // 抽题前尚无已测行。已测行同级，再依次看第 8、12 题，最后沿用五行表序。
  function rank(answers, measured = []) {
    const first = answers.slice(0,12);
    const votes = Object.fromEntries(elements.map(e => [e,count(first,e)]));
    const priority = e => 4*measured.includes(e) + 2*(first[7]===e) + (first[11]===e);
    const order = elements.slice().sort((a,b) => votes[b]-votes[a] || priority(b)-priority(a));
    return { votes, order };
  }

  function plan(answers) {
    if (answers.length < 12) return [];
    const { votes, order:[a,b] } = rank(answers);
    const n = votes[a]-votes[b] > 3 ? 5 : 4;
    const rows = [...Array(n).fill(a), ...Array(6-n).fill(b)];
    if (n===4 && answers.length>=16 && count(answers.slice(12,16),pair(a)[0])===2) rows.push(a);
    return rows;
  }

  function valid(answers, complete = false) {
    if (typeof answers !== 'string' || answers.length>19 || /[^木火土金水]/.test(answers.slice(0,12))) return false;
    const rows = plan(answers);
    if (complete && answers.length !== 12+rows.length) return false;
    return [...answers.slice(12)].every((k,i) => rows[i] && pair(rows[i]).includes(k));
  }

  function evaluate(answers) {
    if (!valid(answers,true)) return null;
    const { votes, order:[a,b] } = rank(answers,plan(answers));
    const polarity = (e,fallback) => {
      const [yang,yin] = pair(e);
      const diff = count(answers,yang)-count(answers,yin);
      return diff===0 ? fallback : Number(diff<0);
    };
    const main = polarity(a);
    // 次像 1:1 也没有多数，沿用未测时的同阴阳规则。
    return { votes, day:pair(a)[main], second:pair(b)[polarity(b,main)] };
  }

  // 使用外壳的按种子洗牌函数。每行单独洗一次，第五题始终是未出过的那题。
  function questions(data, answers, seed, optOrder) {
    const list = data.five.slice(), pools = {};
    for (const e of plan(answers)) {
      if (!pools[e]) pools[e] = optOrder({seed},'pool'+e,5);
      list.push(data.pairs[e][pools[e].shift()]);
    }
    return list.map((q,i) => ({
      text:q.text, options:optOrder({seed},i,q.options.length).map(j => q.options[j])
    }));
  }

  const api = { elements, stems, rank, plan, valid, evaluate, questions };
  if (typeof window !== 'undefined') window.GanzhiScore = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
