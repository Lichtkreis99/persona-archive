// 浏览器先加载 data.js，Node 直接加载本文件。选项序号从 0 开始。
(function () {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { dims, questions, types } = node ? require('./data.js') : window.LOVE_DATA;
  const byCode = new Map(types.map(t => [t.code, t]));
  // 按四维顺序列出定调题，题号从 1 起算。
  const tieQuestions = [9, 16, 4, 19];

  function evaluate(answers) {
    if (typeof answers !== 'string' || answers.length !== questions.length)
      throw new TypeError('请按题序传入 24 位选项字符串');
    const sums = dims.map(() => 0);
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i], option = q.options[answers.charCodeAt(i) - 48];
      if (!option) throw new RangeError('第' + (i + 1) + '题选项序号无效');
      sums[q.dim] += option.scores[q.dim];
    }
    // 定调题仅在原始分为 9 时决定高低，不改变指数。
    const indices = sums.map(x => Math.round(x * 100 / 18));
    const highs = sums.map((x,j) => {
      if (x !== 9) return x >= 10;
      const i = tieQuestions[j] - 1;
      return questions[i].options[answers[i]].scores[j] >= 2;
    });
    const code = highs.map(Number).join('');
    return { indices, highs, type: byCode.get(code), code };
  }
  const LoveScore = { evaluate };
  if (node) module.exports = LoveScore;
  else window.LoveScore = LoveScore;
})();
