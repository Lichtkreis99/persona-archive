// 浏览器先加载数据文件。答案按原题顺序，用 0 到 3 表示四个选项。
(function () {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { dims, questions, species } = node ? require('./data.js') : window.WILD_DATA;
  // 万分位整数同时精确表示八分之一与四位小数，避免浮点误差拆散平局。
  const scale = 10000;
  const points = species.map(s => s.coords.map(x => Math.round(x * scale)));
  const diameter = 2 * Math.sqrt(dims.length);
  function evaluate(answers) {
    if (typeof answers !== 'string' || answers.length !== questions.length)
      throw new TypeError('请按题序传入 24 位选项字符串');
    const sums = dims.map(() => 0);
    for (let i = 0; i < questions.length; i++) {
      const o = questions[i].options[answers.charCodeAt(i) - 48];
      if (!o) throw new RangeError('第' + (i + 1) + '题选项序号无效');
      for (let j = 0; j < dims.length; j++) sums[j] += o.scores[j];
    }
    const scores = sums.map(x => x / 8);
    let far = 0;
    const ranking = points.map((point, index) => {
      let square = 0;
      for (let j = 0; j < dims.length; j++) square += (scores[j] * scale - point[j]) ** 2;
      const distance = Math.sqrt(square) / scale;
      return { species: species[index], index, distance, match: Math.round(100 * (1 - distance / diameter)) };
    });
    for (let i = 1; i < ranking.length; i++)
      if (ranking[i].distance > ranking[far].distance) far = i;
    const contrast = ranking[far];
    ranking.sort((a,b) => a.distance - b.distance || a.index - b.index);
    return { name: ranking[0].species.name, scores, ranking, top3: ranking.slice(0,3),
      next: ranking.slice(1,3).map(r => r.species.name), match: ranking[0].match,
      opposite: contrast.species.name, contrast, tied: ranking[0].distance === ranking[1].distance };
  }
  const WildScore = { evaluate };
  if (node) module.exports = WildScore;
  else window.WildScore = WildScore;
})();
