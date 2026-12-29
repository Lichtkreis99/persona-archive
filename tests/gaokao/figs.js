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
  const bow = [
    scan('fig-bow-a.webp',892,796,'太阳高度角大于 42 度，彩虹的最高视点在地平面以下，彩虹不可见'),
    scan('fig-bow-b.webp',902,796,'太阳高度角小于 42 度，彩虹的最高视点高出地平面，彩虹可见')
  ];
  const figs = {
    xunzi: xunzi.join(''),
    hen: scan('fig-hen.webp',960,719,'养老院的花园里，老太太坐在长椅上抱着一只母鸡，老先生给地上的两只母鸡撒谷粒'),
    camp: scan('fig-camp.webp',960,720,'溪边的帐篷前，小男孩腰上系着绳子，坐在草地上大哭，妈妈蹲在旁边看着他'),
    banana: scan('fig-banana.webp',960,717,'一个香蕉身子的卡通人，头顶果篮，穿着层层荷叶边的裙子，张着嘴边唱边跳'),
    money: scan('fig-money.webp',960,809,'漫画：一个胖男人仰着头，伸手去接天上掉下来的钱袋，脚下是没盖盖子的井口'),
    tulou: tulou.join(''),
    orbit: scan('fig-orbit.webp',375,374,'地球外两条圆轨道，半径分别为 r1 和 r2'),
    skate: scan('fig-skate.webp',522,239,'运动员过弯时身体向弯道内侧倾斜，身体与水平冰面的夹角为 θ'),
    shed: scan('fig-shed.webp',464,195,'大棚剖面：北侧屋面陡，南侧屋面缓，顶部收卷的保温被在地面投下遮阴带'),
    cell: scan('fig-cell.webp',571,221,'电极材料的两种状态：放电时 N 原子结合钾离子，遇到氧气后又恢复原状'),
    beng: scan('fig-beng.webp',718,676,'崩岗示意：上方是集水坡面，中间是崩壁、崩积堆和沟道，底部是洪积扇'),
    water: `<svg viewBox="0 0 290 190" role="img" aria-label="把水库两个水位之间的水体看作棱台：上水面海拔 157.5 米，面积 180.0 平方千米；下水面海拔 148.5 米，面积 140.0 平方千米"><path class="f" d="M12 70 182 70 222 36 52 36Z"/><path class="f" d="M12 70 182 70 164 164 42 164Z"/><path class="f" d="M182 70 222 36 192 140 164 164Z"/><path class="s" stroke-dasharray="4 4" d="M52 36 70 140M42 164 70 140H192"/><path class="r" d="M12 70 182 70 222 36 52 36Z"/><path class="s" d="M226 36h14M198 140h42"/><path class="r" d="M233 42v92m-4-7 4 7 4-7M229 49l4-7 4 7"/><text x="84" y="58">180.0 km²</text><text x="84" y="157">140.0 km²</text><text x="238" y="30">157.5 m</text><text x="238" y="158">148.5 m</text></svg>`,
    // 2023 年。诸葛亮两旁留着写诗的地方，考生写一句就竖着题上一句，右边是上句
    zhuge: `<span class="verse" aria-hidden="true"></span>${scan('fig-zhuge.webp',610,1127,'诸葛亮像，明代人画的立像，宽袍长带，侧身望着一旁')}<span class="verse" aria-hidden="true"></span>`,
    bao: scan('fig-bao.webp',960,725,'一笼小笼包，一双筷子正夹起其中一只'),
    tea: scan('fig-tea.webp',1200,277,'唐代制茶长卷，从左到右：采茶，上甑蒸，用杵捣，拍成饼，架在火上焙，用绳穿，收进箱里'),
    carry: scan('fig-carry.webp',960,835,'越野赛的草地上，一个女生背着另一队流泪的女生往前走，绳子外有人鼓掌，还有人拿着毛巾跑来'),
    letter: scan('fig-letter.webp',960,720,'和式大厅里，一位穿礼服的西方外交官躬身递上带火漆印的信，对面坐着的武士官员伸手来接，旁边一人低头记录'),
    drown: scan('fig-drown.webp',960,1281,'漫画：德国人站在没过胸口的水里，举着双手大喊；岸上的英国人和法国人扶着栏杆低头看他，旁边架子上挂着写有贷款的救生圈'),
    jet: scan('fig-jet.webp',900,642,'桌上的激光器水平对准塑料瓶侧面的小孔，水从小孔流出，弯成一道弧线'),
    train: scan('fig-train.webp',400,206,'广场小火车，车头后面挂着几节车厢'),
    ring: scan('fig-ring.webp',800,490,'细杆一端固定在竖直转轴的 O 点，与轴成 α 角；弹簧套在杆上，另一端连着末端 P 处的圆环，虚线是圆环转过的圆'),
    bow: bow.join(''),
    swap: `<svg viewBox="0 0 230 196" role="img" aria-label="一对同源染色体，靠内的两条染色单体在下段互换了一截。上段标着 A 和 a，下段标着 B 和 b"><g fill="none" stroke-width="10" stroke-linecap="round"><path stroke="var(--gk-ink)" d="M66 18V176M88 18V118"/><path stroke="#999" d="M164 18V176M142 18V118M88 136V176"/><path stroke="var(--gk-ink)" d="M142 136V176"/></g><path class="s" stroke-dasharray="4 4" d="M90 121 140 134M140 121 90 134"/><circle cx="77" cy="82" r="8" fill="var(--gk-ink)"/><circle cx="153" cy="82" r="8" fill="#999"/><text x="38" y="52">A</text><text x="182" y="52">a</text><text x="38" y="160">B</text><text x="182" y="160">b</text></svg>`,
    trna: `<svg viewBox="0 0 250 176" role="img" aria-label="信使 RNA 上出现终止密码子 UAG，特制的 tRNA 用 AUC 去配它，上端连着肽链"><path class="s" d="M8 138H242"/><text x="52" y="158" text-anchor="middle">…</text><text x="120" y="158" text-anchor="middle">UAG</text><text x="188" y="158" text-anchor="middle">…</text><path class="r" d="M120 132V110M106 132V110M134 132V110M102 110H138M120 110V82M120 82Q92 76 98 58T120 50M120 82Q148 76 142 58T120 50M120 50V32"/><text x="148" y="126">AUC</text><circle class="f" cx="120" cy="22" r="10"/><circle class="f" cx="98" cy="18" r="10"/><circle class="f" cx="76" cy="22" r="10"/><text x="30" y="27">肽链</text></svg>`,
    pyramid: `<svg viewBox="0 0 250 200" role="img" aria-label="正四棱锥的五个顶点都在同一个球面上，侧棱长为 l"><circle class="f" cx="125" cy="100" r="84"/><path class="s" stroke-dasharray="4 4" d="M57 129 150 118 193 141M150 118 125 16M125 16V135"/><path class="s" d="M57 129 100 152 193 141M125 16 57 129M125 16 100 152"/><path class="r" d="M125 16 193 141"/><circle cx="125" cy="100" r="3" fill="var(--gk-ink)"/><text x="131" y="104">O</text><text x="167" y="78">l</text></svg>`,
  };
  // tint：智学网里看原卷，换成彩色的那一份。考场上一律黑白
  function figure(key,ctx,extra='',tint=false) {
    if (!key) return '';
    const rows={tulou:[tulou,['（a）承启楼','（b）剖面图','（c）四楼平面图']],xunzi:[xunzi,['荀子像','《荀子》书影']],bow:[bow,['','']]};
    const content=rows[key]?rows[key][0].map((svg,i)=>
      `<figure>${svg}${rows[key][1][i]?`<figcaption>${rows[key][1][i]}</figcaption>`:''}</figure>`).join(''):figs[key];
    const html=content.replace(/href="([^"]+)"/g,(_,path)=>`href="${ctx.asset(tint?path.replace('/fig-','/tint-'):path)}"`);
    return `<div class="figure fig-${key}${tint?' tint':''}">${html}${extra}</div>`;
  }
  if (typeof window !== 'undefined') {
    window.GAOKAO_FIGS = figs;
    window.GAOKAO_FIGURE = figure;
  }
  if (typeof module !== 'undefined') module.exports = figs;
})();
