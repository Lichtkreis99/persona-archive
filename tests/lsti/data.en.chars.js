/* LSTI 英文版角色数据：以中文原文为底，逐个覆盖 tests/lsti/en-chars/part-*.js 里已译好的角色。
   全部译完后，这里得到的就是完整英文版；还没译到的角色在英文模式下暂时显示中文。 */
window.LSTI_DATA_EN = window.LSTI_DATA_EN || {};
window.LSTI_DATA_EN.characters = Object.assign(
  JSON.parse(JSON.stringify(window.LSTI_DATA.characters)),
  window.LSTI_CHARS_EN || {}
);
