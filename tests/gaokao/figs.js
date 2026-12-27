/* 高考册 · 原卷裁图、自绘示意图和课本插图 */
(function () {
  'use strict';
  const scan=(file,w,h,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><image width="${w}" height="${h}" href="assets/img/gaokao/${file}"/></svg>`;
  const tulou = [
    scan('fig-tulou-a.webp',396,246,'承启楼外观'),
    scan('fig-tulou-b.webp',265,287,'剖面图：一楼高 3.4 米，二至四楼各高 2.7 米'),
    scan('fig-tulou-c.webp',249,288,'四楼平面图：M、N 位于圆形廊道两端')
  ];
  // 旧版必修三第 48 页的两幅图；露营和母鸡是照九十年代英语课本的画风新画的
  const xunzi = [
    scan('fig-xunzi.webp',610,804,'荀子像'),
    scan('fig-shuying.webp',556,820,'《荀子》书影，卷第一，劝学篇')
  ];
  const figs = {
    xunzi: xunzi.join(''),
    hen: scan('fig-hen.webp',960,719,'养老院的花园里，老太太坐在长椅上抱着一只母鸡，老先生给地上的两只母鸡撒谷粒'),
    camp: scan('fig-camp.webp',960,720,'溪边的帐篷前，小男孩腰上系着绳子，坐在草地上大哭，妈妈蹲在旁边看着他'),
    tulou: tulou.join(''),
    orbit: scan('fig-orbit.webp',375,374,'地球外两条圆轨道，半径分别为 r1 和 r2'),
    skate: scan('fig-skate.webp',522,239,'运动员过弯时身体向弯道内侧倾斜，身体与水平冰面的夹角为 θ'),
    shed: scan('fig-shed.webp',464,195,'大棚剖面：北侧屋面陡，南侧屋面缓，顶部收卷的保温被在地面投下遮阴带'),
    cell: scan('fig-cell.webp',571,221,'电极材料的两种状态：放电时 N 原子结合钾离子，遇到氧气后又恢复原状'),
    beng: scan('fig-beng.webp',718,676,'崩岗示意：上方是集水坡面，中间是崩壁、崩积堆和沟道，底部是洪积扇'),
    water: `<svg viewBox="0 0 290 190" role="img" aria-label="把水库两个水位之间的水体看作棱台：上水面海拔 157.5 米，面积 180.0 平方千米；下水面海拔 148.5 米，面积 140.0 平方千米"><path class="f" d="M12 70 182 70 222 36 52 36Z"/><path class="f" d="M12 70 182 70 164 164 42 164Z"/><path class="f" d="M182 70 222 36 192 140 164 164Z"/><path class="s" stroke-dasharray="4 4" d="M52 36 70 140M42 164 70 140H192"/><path class="r" d="M12 70 182 70 222 36 52 36Z"/><path class="s" d="M226 36h14M198 140h42"/><path class="r" d="M233 42v92m-4-7 4 7 4-7M229 49l4-7 4 7"/><text x="84" y="58">180.0 km²</text><text x="84" y="157">140.0 km²</text><text x="238" y="30">157.5 m</text><text x="238" y="158">148.5 m</text></svg>`,
    pyramid: `<svg viewBox="0 0 250 200" role="img" aria-label="正四棱锥的五个顶点都在同一个球面上，侧棱长为 l"><circle class="f" cx="125" cy="100" r="84"/><path class="s" stroke-dasharray="4 4" d="M57 129 150 118 193 141M150 118 125 16M125 16V135"/><path class="s" d="M57 129 100 152 193 141M125 16 57 129M125 16 100 152"/><path class="r" d="M125 16 193 141"/><circle cx="125" cy="100" r="3" fill="var(--gk-ink)"/><text x="131" y="104">O</text><text x="167" y="78">l</text></svg>`,
  };
  // tint：智学网里看原卷，换成彩色的那一份。考场上一律黑白
  function figure(key,ctx,extra='',tint=false) {
    if (!key) return '';
    const rows={tulou:[tulou,['（a）承启楼','（b）剖面图','（c）四楼平面图']],xunzi:[xunzi,['荀子像','《荀子》书影']]};
    const content=rows[key]?rows[key][0].map((svg,i)=>
      `<figure>${svg}<figcaption>${rows[key][1][i]}</figcaption></figure>`).join(''):figs[key];
    const html=content.replace(/href="([^"]+)"/g,(_,path)=>`href="${ctx.asset(tint?path.replace('/fig-','/tint-'):path)}"`);
    return `<div class="figure fig-${key}${tint?' tint':''}">${html}${extra}</div>`;
  }
  if (typeof window !== 'undefined') {
    window.GAOKAO_FIGS = figs;
    window.GAOKAO_FIGURE = figure;
  }
  if (typeof module !== 'undefined') module.exports = figs;
})();
