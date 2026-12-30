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
  // 2022 年上海历史：地图上标着①②③，下面是三种书的照片
  const gongju=[scan('fig-gongju-a.webp',353,374,'一只扁圆的陶饼，中间有个小孔'),scan('fig-gongju-b.webp',379,365,'一根细长的骨头，一头尖，另一头穿着线'),scan('fig-gongju-c.webp',536,368,'一架很大的木机子，一位老人坐在前面，两只手都在忙')];
  const shuji = [
    scan('fig-map.webp',946,514,'欧亚非交界一带的地图：①在非洲东北部的大河边，②在西亚两条河之间，③在东亚的大河中游'),
    scan('fig-shuji-a.webp',188,210,'一排编在一起的竹木简，上面写着墨字'),
    scan('fig-shuji-b.webp',326,238,'一幅彩色长卷，画着站立和跪坐的人物，四周写满象形文字'),
    scan('fig-shuji-c.webp',314,238,'一块方形的泥板，正面密密地压着一行行楔形的字')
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
    ganlan: scan('fig-ganlan.webp',1140,800,'橄榄幼苗地上部分鲜重的柱图。横轴是对照、低浓度 IBA、高浓度 IBA、低浓度 NAA、高浓度 NAA 五组，每组三根柱，分别浸泡 1、3、5 小时'),
    gaibeng: scan('fig-gaibeng.webp',1150,540,'肌质网膜上的载体的两个状态。E1 的开口朝下，旁边有 P；E2 的开口朝上，旁边有 Pi。膜的上方 Ca²⁺ 多，下方少'),
    // 2024 年福建卷。屈原像、狗、温室、集市、水仙原卷没有图
    quyuan: scan('fig-quyuan.webp',732,548,'屈原像，陈洪绶《屈子行吟图》：他戴高冠，佩长剑，宽袍大袖，独自走在山石之间'),
    tube: scan('fig-tube.webp',914,344,'图 a：装有砂粒的试管竖直浮在水中。图 b：振动图像，纵轴 y 从 1.0 厘米到负 1.0 厘米，横轴 t 从 0 到 0.4 秒以后'),
    mobius: scan('fig-mobius.webp',650,634,'纸带扭转以后首尾相接成一个环，边缘镶着铜丝；磁场 B 穿过中间半径为 r 的圆，纸环的半径为 R'),
    sandbag: scan('fig-sandbag.webp',740,250,'一个人站在 O 点，从 H 点抛出两次沙包，两条轨迹交于 P 点，落在同一直线上的两处'),
    dog: scan('fig-dog.webp',960,709,'公园小路上，一个穿背心的青年满脸惊慌地跑，后面追着一条吐舌头的大狗，长椅上的老人放低了报纸看'),
    glass: scan('fig-glass.webp',960,647,'花园里的玻璃温室，尖尖的玻璃花瓣朝外张开，里面长着棕榈和蕨类，两个游客在小路上看'),
    board: scan('fig-board.webp',949,234,'流程图：废线路板，机械粉碎，加稀盐酸酸溶得滤液 1，加氧气和氢氧化钠碱溶得滤液 2，电解精炼，得到铜'),
    nitro: scan('fig-nitro.webp',672,420,'八个氮原子：三个连成一串，另外五个围成五元环，所有原子共平面'),
    dome: scan('fig-dome.webp',1080,987,'圆形的天空照片，正中是天空中心，左下是树叶，右上是建筑，虚线是春分日太阳的轨迹。圆周上标着四处：左偏上是①，右偏上是②，左偏下是③，右偏下是④'),
    guard: scan('fig-guard.webp',796,498,'柱形图，各地卫所实际人数占员额的比例：辽东 32%，山东 57%，浙江 22%，福建 44%，广东 23%'),
    diploma: scan('fig-diploma.webp',993,338,'一张旧毕业证书的照片，盖着“为人民服务”的字样，右边是证书上的文字，落款 1957 年 6 月 15 日'),
    primer: scan('fig-primer.webp',960,722,'莫斯科的雪地集市，书摊主人高举一本薄薄的课本，大人和孩子挤在摊前伸手来要'),
    oil: scan('fig-oil.webp',924,340,'漫画两格：第一格，一个人弯腰看着油桶底下漏出的一点油；第二格，他把桶放倒了查看，油从桶口涌了出来'),
    narcissus: scan('fig-narcissus.webp',960,920,'水仙：大鳞茎两旁各带一个小鳞茎，底下是须根，上面开着两枝花'),
    // 2022 年上海卷。红楼梦、黄瓜、露营、碉房原卷没有图
    baoyu: scan('fig-baoyu.webp',575,530,'清代孙温画的《红楼梦》：厅堂里几个人围着一张长凳，凳上趴着一个人，院子里有人急着往外走'),
    cube: scan('fig-cube.webp',797,728,'正方体 ABCD-A1B1C1D1，P、Q、R、S 分别在棱 AB、BC、BB1、CD 的中点，连着 A1S 和 B1D'),
    penta: scan('fig-penta.webp',824,538,'底边 AB 的中点是 O，两腰 AD、BC 往外张开，上面是弧 CMD，P、Q 在弧上左右对称，虚线连着 D、Q、M、P、C'),
    spiral: scan('fig-spiral.webp',474,540,'从外往里收的螺旋线，箭头指着前进的方向'),
    coil: scan('fig-coil.webp',520,370,'正方形线框在左边，速度 v0 向右，右边两条竖直虚线之间是垂直纸面向里的磁场'),
    huanggua: scan('fig-huanggua.webp',960,720,'楼道里，妈妈提着一网兜黄瓜递给邻居奶奶，奶奶身后的桌上已经放着满满一篮黄瓜'),
    yeying: scan('fig-yeying.webp',960,656,'湖边的草地上支着帐篷，爸爸在躺椅上用草帽盖着脸，妈妈坐在野餐布上看书，小女孩趴着看蚂蚁'),
    tank: scan('fig-tank.webp',880,460,'装着浓硫酸的金属贮存罐用导线连到直流电源，电源另一头连到地面上的辅助电极'),
    shuji: shuji.join(''),
    liushu: scan('fig-liushu.webp',1137,830,'六本书的书影：《四书章句集注》《马可·波罗行纪》《天体运行论》《法国民法典》《国富论》《共产党宣言》'),
    diaofang: scan('fig-diaofang.webp',960,720,'荒山坡上几座石头砌的方楼，墙很厚，越往上越窄，窗户很小'),
    // 2023 年上海卷。充电机器人、艺术节、炮、拿破仑原卷没有图
    xiaolongxia: scan('fig-xiaolongxia.webp',960,640,'一个男生一手拿着小龙虾，一手举着手机，皱着眉头看屏幕，面前是一大盘小龙虾'),
    huixing: scan('fig-huixing.webp',718,363,'虚线画的扁长椭圆，太阳在左端里侧。左端是 a，下面是 b，右端是 c，上面是 d，箭头从 a 往下走'),
    fadian: scan('fig-fadian.webp',1069,448,'甲图是自行车前轮上的车灯和摩擦轮，乙图是发电机：磁铁 N 极朝上、S 极朝下，夹在匚形铁芯的开口里，线圈接着灯泡 L₁'),
    utu: scan('fig-utu.webp',970,657,'四幅 u-t 图。A、B 两幅的波峰一样高，C、D 两幅的波峰一个比一个高；A、C 两幅的波越来越挤，B、D 两幅的波越来越宽'),
    boyin: scan('fig-boyin.webp',1197,705,'铂和氙的反应循环图，五步各标着序号。① F⁻ 和 PtF₆ 到 PtF₇⁻；② PtF₇⁻ 和 Xe 到 PtF₆⁻ 和 XeF；③ XeF 和 PtF₆ 到 XeF⁺ 和 PtF₆⁻；④ PtF₆⁻ 到 F⁻ 和 PtF₅；⑤ PtF₅ 和 PtF₆⁻ 到 Pt₂F₁₁⁻'),
    rongjie: scan('fig-rongjie.webp',1413,783,'KCl 和 NaCl 的溶解度曲线，横轴是温度。NaCl 那条几乎是平的，KCl 那条越来越陡，两条在六十度左右相交'),
    nongyao: scan('fig-nongyao.webp',1230,577,'十年里 M、O、P 三种鱼的年产量柱状图，和稻田农药使用量的折线。第四年标着开始'),
    yanjing: scan('fig-yanjing.webp',892,876,'机制图：肠道里的细菌、肠细胞、一根血管、一只眼球和放大的视网膜，箭头连着它们'),
    shuidao: scan('fig-shuidao.webp',979,552,'两个水稻细胞并排，左边是水稻 W，右边是水稻 S，画着 T1、T2、液泡和叶绿体，箭头有粗有细'),
    shangchuan: scan('fig-shangchuan.webp',960,622,'江边停着一艘三桅帆船，码头上的人正把一箱箱青花瓷搬上小船'),
    yueshi: scan('fig-yueshi.webp',789,597,'两件彩绘瓷人，戴着宽檐帽，穿着花袍子，各抱着一件弹拨乐器'),
    bowuguan: scan('fig-bowuguan.webp',960,632,'一间屋里摆着木犁、箩筐、缝纫机和自行车，墙上挂着旧照片，老人牵着孩子看一只铁皮青蛙'),
    jiejing: scan('fig-jiejing.webp',894,510,'街景地图的截图：一条宽马路，两边种着行道树'),
    youtian: scan('fig-youtian.webp',996,598,'地层剖面图，从左到右标着甲、乙、丙，中间一段岩层弯了起来，两旁有断层。右边从上到下写着地表、第四纪页岩、新近纪砂岩、中近纪泥岩、古近纪、上侏罗纪'),
    jiqiren: scan('fig-jiqiren.webp',960,478,'停车位旁一台矮矮胖胖的机器人，身子两侧挂着枪头，旁边的车主正低头看手机'),
    minsu: scan('fig-minsu.webp',960,640,'学校礼堂的台上，两个学生舞着狮子，一个打鼓，一个举着皮影，台下的同学仰着头看'),
    paoguan: scan('fig-paoguan.webp',960,637,'一门老式野战炮，炮管很长，两个士兵捂着耳朵，地上堆着许多空弹壳'),
    dianchang: scan('fig-dianchang.webp',620,312,'两幅电场图，竖直向上。a 的电场线平行，b 的电场线往上越散越开。三角形倒着放，上面两个角是 +q，下面一个角是 −2q'),
    dianjie: scan('fig-dianjie.webp',828,852,'直流电源连着两个电极 M 和 N，插在同一池溶液里。M 旁边有一个弯箭头，从 NH₃ 指向 N₂'),
    chuanfen: scan('fig-chuanfen.webp',780,492,'左边是 A、B、C、D 四种花，花筒一个比一个短；右边是 a、b、c、d 四种口器，连线表示谁给谁传粉'),
    gongju: gongju.join(''),
    napolun: scan('fig-napolun.webp',672,770,'达维德的油画：拿破仑披着斗篷，骑在前蹄腾空的白马上，一手指向山顶'),
    jiangshui: scan('fig-jiangshui.webp',1112,1008,'浙江省年降水量分布图，画着等降水量线、城市和经纬线'),
    // 照考生回忆的图重画
    chaoxi: `<svg viewBox="0 0 320 168" role="img" aria-label="一天的水位曲线，横轴是时间，14 点和 16 点画了竖虚线，曲线一共有三个高峰"><path class="s" d="M34 142V12M30 18L34 12 38 18M34 142H308M302 138L308 142 302 146"/><path class="s" stroke-width="1" d="M34 122h4M34 102h4M34 82h4M34 62h4M34 42h4M34 22h4"/><path class="r" d="M34 104C48 100 56 76 72 76S100 124 122 124S160 42 178 42S206 116 224 116S252 68 270 68S290 88 300 96"/><path class="s" stroke-dasharray="3 4" d="M178 42V142M224 116V142"/><text x="178" y="158" text-anchor="middle">14</text><text x="224" y="158" text-anchor="middle">16</text><text x="296" y="158" text-anchor="middle">时间</text><text x="44" y="18">水位</text>${[1,2,3,4,5].map(n=>`<text x="24" y="${147-20*n}" text-anchor="middle">${n}</text>`).join('')}</svg>`,
    // 照回忆版试卷上的曲线重画
    warm: `<svg viewBox="0 0 300 200" role="img" aria-label="体内温度是一条虚线，一直在 37 度上下；体表温度是一条实线，从 0 分钟的 34 度半一路升到 80 分钟的 36 度半以上"><path class="s" d="M46 172V14M42 20L46 14 50 20M46 172H288M282 168L288 172 282 176M46 142h5M46 97h5M46 52h5M146 172v-5M246 172v-5"/><path class="s" stroke-dasharray="6 5" d="M46 52Q146 49 246 52"/><path class="s" style="stroke-width:2.4" d="M46 108Q92 86 146 79T246 61"/><g text-anchor="end"><text x="40" y="147">33</text><text x="40" y="102">35</text><text x="40" y="57">37</text></g><g text-anchor="middle"><text x="46" y="190">0</text><text x="146" y="190">40</text><text x="246" y="190">80</text></g><text x="54" y="22" style="font-size:12px">温度（℃）</text><text x="292" y="162" text-anchor="end" style="font-size:12px">时间（分钟）</text><text x="150" y="42" text-anchor="middle" style="font-size:12px">体内温度</text><text x="150" y="106" text-anchor="middle" style="font-size:12px">体表温度</text></svg>`,
    // 原卷的扫描图太小，照方程重画；坐标轴和字母的位置照原图
    ribbon: `<svg viewBox="0 0 250 240" role="img" aria-label="曲线 C：两头从左上和左下伸来，在原点 O 交叉，右边绕成一个圈，点 F 在圈里的横轴上"><path class="s" d="M10 120H242M236 116L242 120 236 124M70 234V6M66 12L70 6 74 12" style="stroke-width:1.2"/><path class="s" d="M25 10.3L26.5 16.4L28 22.2L29.5 27.8L31 33.1L32.5 38.2L34 43.1L35.5 47.8L37 52.3L38.5 56.6L40 60.8L41.5 64.8L43 68.7L44.5 72.4L46 76L47.5 79.5L49 82.8L50.5 86.1L52 89.2L53.5 92.2L55 95.2L56.5 98L58 100.8L59.5 103.5L61 106L62.5 108.5L64 111L65.5 113.3L67 115.6L68.5 117.8L70 120L74.7 113.7L79.3 108L83.8 102.9L88.2 98.4L92.6 94.3L96.9 90.6L101.1 87.3L105.2 84.3L109.2 81.7L113.2 79.4L117.1 77.3L120.9 75.5L124.6 73.9L128.3 72.5L131.9 71.4L135.4 70.4L138.8 69.6L142.1 69L145.4 68.6L148.6 68.3L151.7 68.1L154.7 68.1L157.6 68.2L160.5 68.4L163.3 68.7L166 69.1L168.6 69.7L171.2 70.3L173.7 71L176.1 71.9L178.4 72.7L180.6 73.7L182.8 74.8L184.9 75.9L186.9 77.1L188.8 78.3L190.6 79.7L192.4 81L194.1 82.4L195.7 83.9L197.2 85.4L198.7 87L200.1 88.6L201.4 90.3L202.6 91.9L203.7 93.7L204.8 95.4L205.8 97.2L206.7 99L207.5 100.8L208.2 102.7L208.9 104.6L209.5 106.5L210 108.4L210.4 110.3L210.8 112.2L211.1 114.2L211.3 116.1L211.4 118L211.4 120M25 229.7L26.5 223.6L28 217.8L29.5 212.2L31 206.9L32.5 201.8L34 196.9L35.5 192.2L37 187.7L38.5 183.4L40 179.2L41.5 175.2L43 171.3L44.5 167.6L46 164L47.5 160.5L49 157.2L50.5 153.9L52 150.8L53.5 147.8L55 144.8L56.5 142L58 139.2L59.5 136.5L61 134L62.5 131.5L64 129L65.5 126.7L67 124.4L68.5 122.2L70 120L74.7 126.3L79.3 132L83.8 137.1L88.2 141.6L92.6 145.7L96.9 149.4L101.1 152.7L105.2 155.7L109.2 158.3L113.2 160.6L117.1 162.7L120.9 164.5L124.6 166.1L128.3 167.5L131.9 168.6L135.4 169.6L138.8 170.4L142.1 171L145.4 171.4L148.6 171.7L151.7 171.9L154.7 171.9L157.6 171.8L160.5 171.6L163.3 171.3L166 170.9L168.6 170.3L171.2 169.7L173.7 169L176.1 168.1L178.4 167.3L180.6 166.3L182.8 165.2L184.9 164.1L186.9 162.9L188.8 161.7L190.6 160.3L192.4 159L194.1 157.6L195.7 156.1L197.2 154.6L198.7 153L200.1 151.4L201.4 149.7L202.6 148.1L203.7 146.3L204.8 144.6L205.8 142.8L206.7 141L207.5 139.2L208.2 137.3L208.9 135.4L209.5 133.5L210 131.6L210.4 129.7L210.8 127.8L211.1 125.8L211.3 123.9L211.4 122L211.4 120" style="stroke-width:2"/><circle cx="170" cy="120" r="2.8" fill="currentColor"/><text x="170" y="112" text-anchor="middle" font-style="italic">F</text><text x="238" y="138" text-anchor="middle" font-style="italic">x</text><text x="58" y="16" text-anchor="middle" font-style="italic">y</text><text x="60" y="136" text-anchor="middle" font-style="italic">O</text></svg>`,
    swap: `<svg viewBox="0 0 230 196" role="img" aria-label="一对同源染色体，靠内的两条染色单体在下段互换了一截。上段标着 A 和 a，下段标着 B 和 b"><g fill="none" stroke-width="10" stroke-linecap="round"><path stroke="var(--gk-ink)" d="M66 18V176M88 18V118"/><path stroke="#999" d="M164 18V176M142 18V118M88 136V176"/><path stroke="var(--gk-ink)" d="M142 136V176"/></g><path class="s" stroke-dasharray="4 4" d="M90 121 140 134M140 121 90 134"/><circle cx="77" cy="82" r="8" fill="var(--gk-ink)"/><circle cx="153" cy="82" r="8" fill="#999"/><text x="38" y="52">A</text><text x="182" y="52">a</text><text x="38" y="160">B</text><text x="182" y="160">b</text></svg>`,
    trna: `<svg viewBox="0 0 250 176" role="img" aria-label="信使 RNA 上出现终止密码子 UAG，特制的 tRNA 用 AUC 去配它，上端连着肽链"><path class="s" d="M8 138H242"/><text x="52" y="158" text-anchor="middle">…</text><text x="120" y="158" text-anchor="middle">UAG</text><text x="188" y="158" text-anchor="middle">…</text><path class="r" d="M120 132V110M106 132V110M134 132V110M102 110H138M120 110V82M120 82Q92 76 98 58T120 50M120 82Q148 76 142 58T120 50M120 50V32"/><text x="148" y="126">AUC</text><circle class="f" cx="120" cy="22" r="10"/><circle class="f" cx="98" cy="18" r="10"/><circle class="f" cx="76" cy="22" r="10"/><text x="30" y="27">肽链</text></svg>`,
    pyramid: `<svg viewBox="0 0 250 200" role="img" aria-label="正四棱锥的五个顶点都在同一个球面上，侧棱长为 l"><circle class="f" cx="125" cy="100" r="84"/><path class="s" stroke-dasharray="4 4" d="M57 129 150 118 193 141M150 118 125 16M125 16V135"/><path class="s" d="M57 129 100 152 193 141M125 16 57 129M125 16 100 152"/><path class="r" d="M125 16 193 141"/><circle cx="125" cy="100" r="3" fill="var(--gk-ink)"/><text x="131" y="104">O</text><text x="167" y="78">l</text></svg>`,
  };
  // tint：智学网里看原卷，换成彩色的那一份。考场上一律黑白
  function figure(key,ctx,extra='',tint=false) {
    if (!key) return '';
    const rows={tulou:[tulou,['（a）承启楼','（b）剖面图','（c）四楼平面图']],xunzi:[xunzi,['荀子像','《荀子》书影']],bow:[bow,['','']],shuji:[shuji,['','居延汉简','纸草书卷','泥版文书']],gongju:[gongju,['陶纺轮','骨针','脚踏织布机']]};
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
