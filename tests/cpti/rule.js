/* CPTI 关系判定 —— 档案馆自定的透明规则（非原版规则）
 *
 * 小程序没有公开「两人五维 → 25 种关系」的算法，这里按关系文案的含义自定了一套规则，
 * 并用已知的 3 个真实样本校准（全部吻合，见 relations.js 末尾）。规则按顺序判定，命中即停：
 *
 *   ① 镜像      五维平均差 ≤ 8                          → 孪生兄弟 / 孪生姐妹 / 灵魂伴侣
 *   ② 同类反骨  两人叛逆度都 ≥ 66                       → 温暖度都 ≥ 50 为臭味相投，否则狱友
 *   ③ 长幼      主导性相差 ≥ 33：带头的一方温暖度 ≥ 58   → 父子 / 父女 / 母女 / 母子，否则师徒
 *   ④ 手足      主导性相差 17–32，带头的一方温暖度 ≥ 58  → 兄弟 / 姐妹 / 兄妹 / 姐弟
 *   ⑤ 双强      两人主导性都 ≥ 58：理性度都 ≥ 58 时，温暖度均值 ≥ 58 为桃园结义，否则棋逢对手；
 *               理性度不都高                             → 欢喜冤家 / 塑料姐妹 / 老夫老妻
 *   ⑥ 双暖      两人温暖度都 ≥ 58                       → 死党 / 闺蜜 / 情侣
 *   ⑦ 双外向    两人社交度都 ≥ 58                       → 酒肉朋友（两位女生为闺蜜）
 *   ⑧ 双内敛    两人社交度都 ≤ 33                       → 知己
 *   ⑨ 反差      五维平均差 ≥ 22                         → 欢喜冤家 / 塑料姐妹 / 老夫老妻
 *   ⑩ 其余      平均差 ≤ 12 为知己；否则叛逆度均值 ≥ 58 为狱友，温暖度均值 ≥ 58 为知己，再否则革命战友
 *
 * 性别只决定「同一种关系取哪个版本」（例如手足：男男兄弟、女女姐妹、哥哥带妹妹为兄妹、姐姐带弟弟为姐弟）。
 * 任何一方没填性别时，只在 10 种不分性别的关系里取：长幼、手足的带有性别的版本分别退回师徒、革命战友，
 * 镜像退回灵魂伴侣，双暖退回情侣，双外向退回革命战友。
 */
(function () {
  'use strict';
  const K = ['D', 'W', 'R', 'S', 'X'];

  // 全部阈值集中在这里：调规则只改这一处，页面上的规则清单也由它生成
  const T = {
    mirror: 8,                     // ① 五维平均差 ≤
    rebel: 58, rebelWarm: 41,      // ② 叛逆度都 ≥；温暖度都 ≥ 为臭味相投
    elderGap: 33, elderWarm: 41,   // ③ 主导性相差 ≥；带头一方温暖度 ≥ 为亲子
    sibGap: 16, sibWarm: 58,       // ④ 主导性相差 ≥（且 < elderGap）；带头一方温暖度 ≥
    powerD: 50, powerR: 41, unitedW: 50, // ⑤ 主导性都 ≥；理性度都 ≥；温暖度均值 ≥ 为桃园结义
    warm: 50,                      // ⑥ 温暖度都 ≥
    social: 50,                    // ⑦ 社交度都 ≥
    quiet: 41,                     // ⑧ 社交度都 ≤
    far: 28,                       // ⑨ 五维平均差 ≥
    near: 14, avgX: 50, avgW: 50   // ⑩ 平均差 ≤ 为知己；叛逆度均值 ≥ 为狱友；温暖度均值 ≥ 为知己
  };

  // a、b：{D,W,R,S,X}；ag、bg：'m' | 'f' | ''；t：阈值（默认 T，模拟调参时可传入别的）
  function judge(a, ag, b, bg, t = T) {
    const diff = K.map((k) => Math.abs(a[k] - b[k]));
    const md = Math.round(diff.reduce((x, y) => x + y, 0) / K.length);
    const known = (ag === 'm' || ag === 'f') && (bg === 'm' || bg === 'f');
    const pair = known ? (ag === bg ? ag + ag : 'mf') : '';
    const min = (k) => Math.min(a[k], b[k]);
    const max = (k) => Math.max(a[k], b[k]);
    const avg = (k) => Math.round((a[k] + b[k]) / 2);
    // 主导性高的一方是「带头的」；性别按「带头的、跟随的」排列
    const aLead = a.D >= b.D;
    const L = aLead ? a : b, F = aLead ? b : a;
    const lg = aLead ? ag : bg, fg = aLead ? bg : ag;
    const dD = L.D - F.D;
    const res = (id, step, why) => ({ id, step, why, md, sim: 100 - md });
    const quarrel = (step, why) => res(pair === 'ff' ? 'PLASTIC' : pair === 'mf' ? 'SETTLED' : 'ENEMIES', step, why);

    if (md <= t.mirror) {
      return res(pair === 'mm' ? 'TWINS' : pair === 'ff' ? 'ECHO' : 'SOUL', PA.L('镜像', "Mirror images"), PA.L(`五维平均只差 ${md} 分（≤ ${t.mirror}）`, `Average gap across all five dimensions: just ${md} points (≤ ${t.mirror})`));
    }
    if (min('X') >= t.rebel) {
      return min('W') >= t.rebelWarm
        ? res('WEIRDOS', PA.L('同类反骨', "Fellow rebels"), PA.L(`叛逆度都 ≥ ${t.rebel}（${a.X} / ${b.X}），温暖度都 ≥ ${t.rebelWarm}`, `Both Rebelliousness scores ≥ ${t.rebel} (${a.X} / ${b.X}); both Warmth scores ≥ ${t.rebelWarm}`))
        : res('INMATE', PA.L('同类反骨', "Fellow rebels"), PA.L(`叛逆度都 ≥ ${t.rebel}（${a.X} / ${b.X}），但有一方温暖度低于 ${t.rebelWarm}`, `Both Rebelliousness scores ≥ ${t.rebel} (${a.X} / ${b.X}), but at least one Warmth score is below ${t.rebelWarm}`));
    }
    if (dD >= t.elderGap) {
      if (L.W >= t.elderWarm && known) {
        const id = { mm: 'DAD-SON', mf: 'DAD-DAU', ff: 'MOM-DAU', fm: 'MOM-SON' }[lg + fg];
        return res(id, PA.L('长幼', "Guiding hand"), PA.L(`主导性相差 ${dD}（≥ ${t.elderGap}），带头的一方温暖度 ${L.W}（≥ ${t.elderWarm}）`, `Dominance gap: ${dD} (≥ ${t.elderGap}); the leader's Warmth: ${L.W} (≥ ${t.elderWarm})`));
      }
      return res('MENTOR', PA.L('长幼', "Guiding hand"), PA.L(`主导性相差 ${dD}（≥ ${t.elderGap}）${L.W >= t.elderWarm ? '，有一方没填性别' : `，带头的一方温暖度 ${L.W}（< ${t.elderWarm}）`}`, `Dominance gap: ${dD} (≥ ${t.elderGap})${L.W >= t.elderWarm ? '; one or both genders unspecified' : `; the leader's Warmth: ${L.W} (< ${t.elderWarm})`}`));
    }
    if (dD >= t.sibGap && L.W >= t.sibWarm) {
      const why = PA.L(`主导性相差 ${dD}（${t.sibGap}–${t.elderGap - 1}），带头的一方温暖度 ${L.W}（≥ ${t.sibWarm}）`, `Dominance gap: ${dD} (${t.sibGap}–${t.elderGap - 1}); the leader's Warmth: ${L.W} (≥ ${t.sibWarm})`);
      if (!known) return res('ALLIES', PA.L('手足', "Sibling bond"), why + PA.L('，有一方没填性别', "; one or both genders unspecified"));
      return res({ mm: 'BROS', ff: 'SISTERS', mf: 'GUARD', fm: 'KEEPER' }[lg + fg], PA.L('手足', "Sibling bond"), why);
    }
    if (min('D') >= t.powerD) {
      if (min('R') >= t.powerR) {
        const w = avg('W');
        return w >= t.unitedW
          ? res('UNITED', PA.L('双强', "Two strong wills"), PA.L(`主导性都 ≥ ${t.powerD}、理性度都 ≥ ${t.powerR}，温暖度均值 ${w}（≥ ${t.unitedW}）`, `Both Dominance scores ≥ ${t.powerD} and both Rationality scores ≥ ${t.powerR}; average Warmth: ${w} (≥ ${t.unitedW})`))
          : res('RIVALS', PA.L('双强', "Two strong wills"), PA.L(`主导性都 ≥ ${t.powerD}、理性度都 ≥ ${t.powerR}，温暖度均值 ${w}（< ${t.unitedW}）`, `Both Dominance scores ≥ ${t.powerD} and both Rationality scores ≥ ${t.powerR}; average Warmth: ${w} (< ${t.unitedW})`));
      }
      return quarrel(PA.L('双强', "Two strong wills"), PA.L(`主导性都 ≥ ${t.powerD}（${a.D} / ${b.D}），理性度没有都 ≥ ${t.powerR}`, `Both Dominance scores ≥ ${t.powerD} (${a.D} / ${b.D}); at least one Rationality score is below ${t.powerR}`));
    }
    if (min('W') >= t.warm) {
      return res(pair === 'mm' ? 'HOMIES' : pair === 'ff' ? 'GLUED' : 'LOVERS', PA.L('双暖', "Shared warmth"), PA.L(`温暖度都 ≥ ${t.warm}（${a.W} / ${b.W}）`, `Both Warmth scores ≥ ${t.warm} (${a.W} / ${b.W})`));
    }
    if (min('S') >= t.social) {
      return res(!known ? 'ALLIES' : pair === 'ff' ? 'GLUED' : 'PARTY', PA.L('双外向', "Two social butterflies"), PA.L(`社交度都 ≥ ${t.social}（${a.S} / ${b.S}）${known ? '' : '，有一方没填性别'}`, `Both Sociability scores ≥ ${t.social} (${a.S} / ${b.S})${known ? '' : '; one or both genders unspecified'}`));
    }
    if (max('S') <= t.quiet) return res('SYNC', PA.L('双内敛', "Two quiet souls"), PA.L(`社交度都 ≤ ${t.quiet}（${a.S} / ${b.S}）`, `Both Sociability scores ≤ ${t.quiet} (${a.S} / ${b.S})`));
    if (md >= t.far) return quarrel(PA.L('反差', "Opposites"), PA.L(`五维平均差 ${md}（≥ ${t.far}）`, `Average gap across all five dimensions: ${md} (≥ ${t.far})`));
    const mid = PA.L(`五维平均差 ${md}（${t.near + 1}–${t.far - 1}）`, `Average gap across all five dimensions: ${md} (${t.near + 1}–${t.far - 1})`);
    if (md <= t.near) return res('SYNC', PA.L('其余', "Other matches"), PA.L(`五维平均差 ${md}（≤ ${t.near}）`, `Average gap across all five dimensions: ${md} (≤ ${t.near})`));
    if (avg('X') >= t.avgX) return res('INMATE', PA.L('其余', "Other matches"), PA.L(`${mid}，叛逆度均值 ${avg('X')}（≥ ${t.avgX}）`, `${mid}; average Rebelliousness: ${avg('X')} (≥ ${t.avgX})`));
    if (avg('W') >= t.avgW) return res('SYNC', PA.L('其余', "Other matches"), PA.L(`${mid}，温暖度均值 ${avg('W')}（≥ ${t.avgW}）`, `${mid}; average Warmth: ${avg('W')} (≥ ${t.avgW})`));
    return res('ALLIES', PA.L('其余', "Other matches"), PA.L(`${mid}，没有更突出的共同点`, `${mid}; no stronger shared trait`));
  }

  // 某种性别的人在这套规则下可能收集到哪些关系（自己没填性别时只有 10 种通用关系）
  const BY_PAIR = {
    any: ['SOUL', 'WEIRDOS', 'INMATE', 'ENEMIES', 'RIVALS', 'UNITED', 'MENTOR', 'ALLIES', 'SYNC', 'LOVERS'],
    mm: ['TWINS', 'DAD-SON', 'BROS', 'HOMIES', 'PARTY'],
    ff: ['ECHO', 'PLASTIC', 'MOM-DAU', 'SISTERS', 'GLUED'],
    mf: ['SETTLED', 'DAD-DAU', 'GUARD', 'MOM-SON', 'KEEPER', 'PARTY']
  };
  function reachable(g) {
    if (g !== 'm' && g !== 'f') return new Set(BY_PAIR.any);
    return new Set([...BY_PAIR.any, ...BY_PAIR[g + g], ...BY_PAIR.mf]);
  }

  // 给页面展示用的规则清单（与上面的判定顺序一致，数字取自 T）
  const RULES = [
    [PA.L('镜像', "Mirror images"), PA.L(`五维平均差 ≤ ${T.mirror}`, `Average gap across all five dimensions ≤ ${T.mirror}`), PA.L('孪生兄弟 / 孪生姐妹 / 灵魂伴侣', "Twin Brothers / Twin Sisters / Soulmates")],
    [PA.L('同类反骨', "Fellow rebels"), PA.L(`两人叛逆度都 ≥ ${T.rebel}`, `Both Rebelliousness scores ≥ ${T.rebel}`), PA.L(`温暖度都 ≥ ${T.rebelWarm} 为臭味相投，否则狱友`, `Fellow Weirdos if both Warmth scores ≥ ${T.rebelWarm}; otherwise Cellmates`)],
    [PA.L('长幼', "Guiding hand"), PA.L(`主导性相差 ≥ ${T.elderGap}`, `Dominance gap ≥ ${T.elderGap}`), PA.L(`带头的一方温暖度 ≥ ${T.elderWarm} 为父子 / 父女 / 母女 / 母子，否则师徒`, `Father & Son / Father & Daughter / Mother & Daughter / Mother & Son if the leader's Warmth ≥ ${T.elderWarm}; otherwise Mentor & Apprentice`)],
    [PA.L('手足', "Sibling bond"), PA.L(`主导性相差 ${T.sibGap}–${T.elderGap - 1}，带头的一方温暖度 ≥ ${T.sibWarm}`, `Dominance gap ${T.sibGap}–${T.elderGap - 1}; the leader's Warmth ≥ ${T.sibWarm}`), PA.L('兄弟 / 姐妹 / 兄妹 / 姐弟', "Brothers / Sisters / Big Brother & Little Sister / Big Sister & Little Brother")],
    [PA.L('双强', "Two strong wills"), PA.L(`两人主导性都 ≥ ${T.powerD}`, `Both Dominance scores ≥ ${T.powerD}`), PA.L(`理性度都 ≥ ${T.powerR} 时，温暖度均值 ≥ ${T.unitedW} 为桃园结义，否则棋逢对手；理性度不都高为欢喜冤家 / 塑料姐妹 / 老夫老妻`, `If both Rationality scores ≥ ${T.powerR}: Sworn Partners when average Warmth ≥ ${T.unitedW}, otherwise Worthy Rivals. If either Rationality score is lower: Favorite Enemies / Frenemy Sisters / Old Married Couple`)],
    [PA.L('双暖', "Shared warmth"), PA.L(`两人温暖度都 ≥ ${T.warm}`, `Both Warmth scores ≥ ${T.warm}`), PA.L('死党 / 闺蜜 / 情侣', "Ride-or-Dies / Besties / Lovebirds")],
    [PA.L('双外向', "Two social butterflies"), PA.L(`两人社交度都 ≥ ${T.social}`, `Both Sociability scores ≥ ${T.social}`), PA.L('酒肉朋友（两位女生为闺蜜）', "Good-Time Friends (Besties for two women)")],
    [PA.L('双内敛', "Two quiet souls"), PA.L(`两人社交度都 ≤ ${T.quiet}`, `Both Sociability scores ≤ ${T.quiet}`), PA.L('知己', "Kindred Spirits")],
    [PA.L('反差', "Opposites"), PA.L(`五维平均差 ≥ ${T.far}`, `Average gap across all five dimensions ≥ ${T.far}`), PA.L('欢喜冤家 / 塑料姐妹 / 老夫老妻', "Favorite Enemies / Frenemy Sisters / Old Married Couple")],
    [PA.L('其余', "Other matches"), PA.L('以上都不满足', "None of the above applies"), PA.L(`平均差 ≤ ${T.near} 为知己；否则叛逆度均值 ≥ ${T.avgX} 为狱友，温暖度均值 ≥ ${T.avgW} 为知己，再否则革命战友`, `Kindred Spirits if the average gap ≤ ${T.near}. Otherwise: Cellmates if average Rebelliousness ≥ ${T.avgX}; Kindred Spirits if average Warmth ≥ ${T.avgW}; Comrades in Arms for everyone else`)]
  ];

  window.CPTI_RULE = { judge, reachable, RULES, T, KEYS: K };
})();
