// 浏览器先加载 data.js，Node 直接 require 本文件。答案按原题顺序，从 0 编号。
(function () {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { dims, questions, cities } = node ? require('./data.js') : window.CITY_DATA;
  const maxima = dims.map((_, j) => questions.reduce((sum, q) =>
    sum + Math.max(...q.options.map(o => o.scores[j])), 0));

  // 1/8 的答卷刻度与 1/100 的原型刻度都能用千分位整数精确表示。
  const scale = 1000;
  const points = cities.map(c => c.coords.map(x => Math.round(x * scale)));
  const diameter = 2 * Math.sqrt(dims.length);
  function evaluate(answers) {
    if (typeof answers !== 'string' || answers.length !== questions.length)
      throw new TypeError('请按题序传入 24 位选项字符串');
    const sums = Array(dims.length).fill(0);
    for (let i = 0; i < questions.length; i++) {
      const o = questions[i].options[answers.charCodeAt(i) - 48];
      if (!o) throw new RangeError('第' + (i + 1) + '题选项序号无效');
      for (let j = 0; j < dims.length; j++) sums[j] += o.scores[j];
    }
    const scores = sums.map((x,j) => x / maxima[j]);
    const ranking = points.map((point,index) => {
      let square = 0;
      for (let j = 0; j < dims.length; j++) square += (scores[j] * scale - point[j]) ** 2;
      const distance = Math.sqrt(square) / scale;
      return { city: cities[index], index, distance };
    }).sort((a,b) => a.distance - b.distance || a.index - b.index);
    // 匹配度 = 100 × (1 − 最近距离 / 六维立方体对角线)，四舍五入到整数。
    return { name: ranking[0].city.name, scores, ranking,
      next: [ranking[1].city.name, ranking[2].city.name],
      match: Math.round(100 * (1 - ranking[0].distance / diameter)),
      tied: ranking[0].distance === ranking[1].distance };
  }
  const CityScore = { evaluate };
  if (node) module.exports = CityScore;
  else window.CityScore = CityScore;
})();
