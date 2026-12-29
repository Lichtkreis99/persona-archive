/* 高考册 · 题目、答案、分值、考试时间
   题干压缩过措辞，数据和选项照 2022、2023 年原卷（新高考 I 卷、福建卷）。出处与核对情况见 素材/高考/设计稿.md。
   字段：id、no 题号、t 题名（只给内部与成绩单用）、type single/multi/blank、q 题干、o 选项、a 答案下标、pts 分值、part 部分分、fig 配图键、head 大题标题、material 阅读材料、
   hint 祈请第一次给的提示、any 填空题另外也算对的写法、blocks 答题卡上选择题的分块 */
(function () {
  'use strict';
  const fr = (a, b) => `<span class="fr"><i>${a}</i><span>${b}</span></span>`;
  const p = (...a) => a.map(t => `<p>${t}</p>`).join('');

  // 一分钟一秒：start、end 是当天零点起的分钟数，考试时长 = end - start 秒
  const subjects = [
    { id: 'yw', name: '语文', en: 'Chinese', paper: '新高考 I 卷', date: [6, 7], start: 540, end: 690, full: 150, base: 27, essay: true, qs: [
      { id: 'yw15', no: '15', t: '魏了翁的词', type: 'single', pts: 21, a: 0,
        head: ['二、古代诗文阅读', '（二）古代诗歌阅读'],
        material: p('阅读下面这首宋词，完成下面小题。') +
          '<div class="poem"><b>醉落魄·人日南山约应提刑懋之</b><br>魏了翁' +
          '<p>无边春色，人情苦向南山觅。村村箫鼓家家笛，祈麦祈蚕，来趁元正七。</p>' +
          '<p>翁前子后孙扶掖，商行贾坐农耕织。须知此意无今昔，会得为人，日日是人日。</p></div>' +
          p('［注］人日：农历正月初七。'),
        q: p('下列对这首词的理解和赏析，<b class="em">不正确</b>的一项是'),
        o: ['词人约朋友去南山探春，但年老体弱，觉得此行会很困难', '人日这天吹打奏乐、祈盼丰收，反映人们向往美好生活', '笔触朴实，写出农村风俗，生活气息浓郁', '以议论入词，情由境出，并不生硬'] },
      { id: 'yw17', no: '17（1）', t: '名句默写', type: 'blank', pts: 21, part: 10, fig: 'xunzi', a: ['驽马十驾', '功在不舍'],
        head: ['（三）名篇名句默写'],
        q: p('补写出下列句子中的空缺部分。', '《荀子·劝学》中，用劣马的执着打比方，强调为学必须持之以恒的两句是“________，________”。') },
      { id: 'yw21', no: '21', t: '哪个「你」用法相同', type: 'single', pts: 21, a: 2,
        head: ['三、语言文字运用'],
        q: p('文中写道“生活中<b class="em">你</b>会发现”。下列句子里的“你”，与它用法相同的是'),
        o: ['“<b class="em">你</b>要觉得这段话……没什么帮助，就删了吧”', '“三个人<b class="em">你</b>看看我，我看看你”', '“钻研精神叫<b class="em">你</b>不得不佩服”', '“请<b class="em">你</b>选三名学生参加演讲比赛”'] }
    ] },
    { id: 'sx', name: '数学', en: 'Maths', paper: '新高考 I 卷', date: [6, 7], start: 900, end: 1020, full: 150, base: 45, qs: [
      { id: 'sx4', no: '4', t: '南水北调水库', type: 'single', pts: 25, a: 2, fig: 'water',
        head: ['一、选择题：本题共 8 小题，每小题 5 分，共 40 分。在每小题给出的四个选项中，只有一项是符合题目要求的。'],
        q: p('某水库水位为海拔 148.5 m 时，水面面积为 140.0 km²；水位为 157.5 m 时，水面面积为 180.0 km²。把两个水位之间的形状看作棱台，水位从 148.5 m 升到 157.5 m，增加的水量约为（√7 ≈ 2.65）'),
        o: ['1.0×10⁹ m³', '1.2×10⁹ m³', '1.4×10⁹ m³', '1.6×10⁹ m³'] },
      { id: 'sx7', no: '7', t: '三个数比大小', type: 'single', pts: 28, a: 2,
        q: p(`设 <var>a</var> = 0.1e<sup>0.1</sup>，<var>b</var> = ${fr(1, 9)}，<var>c</var> = −ln 0.9，则`),
        o: ['<var>a</var> &lt; <var>b</var> &lt; <var>c</var>', '<var>c</var> &lt; <var>b</var> &lt; <var>a</var>', '<var>c</var> &lt; <var>a</var> &lt; <var>b</var>', '<var>a</var> &lt; <var>c</var> &lt; <var>b</var>'] },
      { id: 'sx8', no: '8', t: '正四棱锥的体积范围', type: 'single', pts: 28, a: 2, fig: 'pyramid',
        q: p('正四棱锥的侧棱长为 <var>l</var>，各顶点都在同一个球面上。球的体积为 36π，且 3 ≤ <var>l</var> ≤ 3√3，则该正四棱锥体积的取值范围是'),
        o: [`[18, ${fr(81, 4)}]`, `[${fr(27, 4)}, ${fr(81, 4)}]`, `[${fr(27, 4)}, ${fr(64, 3)}]`, '[18, 27]'] },
      { id: 'sx12', no: '12', t: '抽象函数', type: 'multi', pts: 24, part: 10, a: [1, 2],
        head: ['二、选择题：本题共 4 小题，每小题 5 分，共 20 分。在每小题给出的选项中，有多项符合题目要求。全部选对的得 5 分，部分选对的得 2 分，有选错的得 0 分。'],
        q: p(`函数 <var>f</var>(<var>x</var>) 及其导函数 <var>f</var>′(<var>x</var>) 的定义域均为 R，记 <var>g</var>(<var>x</var>) = <var>f</var>′(<var>x</var>)。若 <span class="nb"><var>f</var>(${fr(3, 2)} − 2<var>x</var>)</span> 与 <var>g</var>(2 + <var>x</var>) 均为偶函数，则`),
        o: ['<var>f</var>(0) = 0', `<var>g</var>(−${fr(1, 2)}) = 0`, '<var>f</var>(−1) = <var>f</var>(4)', '<var>g</var>(−1) = <var>g</var>(2)'] }
    ] },
    { id: 'wl', name: '物理', en: 'Physics', paper: '福建卷', date: [6, 8], start: 540, end: 615, full: 100, base: 30, qs: [
      { id: 'wl1', no: '1', t: '往土楼四楼搬物资', type: 'single', pts: 20, a: 0, fig: 'tulou',
        head: ['一、单项选择题：本题共 4 小题，每小题 4 分，共 16 分．在每小题给出的四个选项中，只有一项是符合题目要求的．'],
        q: p('如图（a），承启楼外楼四层，层高如图（b），圆形廊道直径约 50 m。如图（c），将 100 kg 物资从二楼地面搬至四楼 <var>M</var>，再用 100 s 沿廊道运至对面 <var>N</var>。<var>g</var> 取 10 m/s²，则（　　）'),
        o: ['从二楼到 <var>M</var>，克服重力做功 5400 J', '从 <var>M</var> 到 <var>N</var>，克服重力做功 78500 J', '从 <var>M</var> 到 <var>N</var>，位移大小为 78.5 m', '从 <var>M</var> 到 <var>N</var>，平均速率为 0.5 m/s'] },
      { id: 'wl4', no: '4', t: '空间站避让「星链」', type: 'single', pts: 20, a: 0, fig: 'orbit',
        q: p(`天宫空间站变轨避让“星链”卫星。质量为 <var>m</var> 的物体从距地心 <var>r</var> 处移至无穷远，克服引力做功 <span class="nb"><var>G</var>${fr('<var>Mm</var>', '<var>r</var>')}</span>。空间站质量为 <var>m</var>₀，变轨前后轨道半径为 <var>r</var>₁、<var>r</var>₂，发动机至少做功 <span class="nb"><var>k</var>·<var>GMm</var>₀(${fr(1, '<var>r</var>₁')} − ${fr(1, '<var>r</var>₂')})</span>，<var>k</var> 为（　　）`),
        o: [fr(1, 2), '1', fr(3, 2), '2'] },
      { id: 'wl13', no: '13（3）', t: '武大靖过弯', type: 'single', pts: 30, a: 1, fig: 'skate',
        head: ['三、非选择题：共 60 分，其中 9、10 为填空题，11、12 为实验题，13~15 为计算题．'],
        q: p('武大靖质量 73 kg，以速度 <var>v</var> = 14 m/s 沿半径 10 m 的圆弧匀速过弯，侧身使冰面对他的作用力指向重心。<var>g</var> 取 10 m/s²，身体与水平冰面的夹角 <var>θ</var> 约为（　　）'),
        o: ['22°（tan 22° = 0.40）', '27°（tan 27° = 0.51）', '32°（tan 32° = 0.62）', '37°（tan 37° = 0.75）'] }
    ] },
    { id: 'yy', name: '英语', en: 'English', paper: '新高考 I 卷', date: [6, 8], start: 920, end: 1020, full: 150, base: 45, qs: [
      { id: 'yy30', no: '30', t: 'embark on 是什么意思', type: 'single', pts: 35, a: 2, fig: 'hen',
        head: ['第二部分\u3000阅读（共两节，满分 50 分）', '第一节（共 15 小题；每小题 2.5 分，满分 37.5 分）'],
        material: p('C 篇讲伦敦的养老院请老人照看母鸡，缓解孤独。一位负责人所在的机构，是最早 embark on 这个项目的之一。'),
        q: p('embark on 的意思是'),
        o: ['Improve', 'Oppose', 'Begin', 'Evaluate'] },
      { id: 'yy33', no: '33', t: '古人为什么发不出 f 和 v', type: 'single', pts: 35, a: 2,
        material: p('D 篇讲语音演变：f、v 这类唇齿音，要用下唇碰上齿。古代成年人上下门牙是对齐的；农业出现后食物变软，颌骨才慢慢长成上牙盖住下牙的样子。'),
        q: p('古代成年人为什么很难发出唇齿音？'),
        o: ['他们的上牙比下牙少', '他们的嘴唇开合不便', '他们的颌骨结构不方便', '他们的下门牙不够大'] },
      { id: 'yy46', no: '46', t: '完形填空：露营', type: 'single', pts: 35, a: 0, fig: 'camp',
        head: ['第三部分\u3000语言运用（共两节，满分 30 分）', '第一节（共 15 小题；每小题 1 分，满分 15 分）'],
        material: p('一家人在溪边露营，“我”怕 15 个月大的儿子掉进溪里，用绳子拴住他，他大哭。于是“我”不拴了，改成紧紧盯着他。'),
        q: p('It ______：他最后没有掉进溪里。下一句紧接着是 <b>“My three-year-old, however, did.”</b>'),
        o: ['worked', 'happened', 'mattered', 'changed'] }
    ] },
    { id: 'hx', name: '化学', en: 'Chemistry', paper: '福建卷', date: [6, 9], start: 510, end: 585, full: 100, base: 30, qs: [
      { id: 'hx3', no: '3', t: '阿伏加德罗常数', type: 'single', pts: 35, a: 3,
        q: p('常温常压下电化学制氨：2N₂ + 6H₂O → 4NH₃ + 3O₂（催化剂，通电）。设 <var>N</var><sub>A</sub> 为阿伏加德罗常数的值，下列说法正确的是（　　）'),
        o: ['9 g 水中含有的孤电子对数为 2<var>N</var><sub>A</sub>', '每产生 34 g NH₃，N₂ 失去的电子数为 6<var>N</var><sub>A</sub>', '1 mol·L⁻¹ 氨水中，NH₃·H₂O 分子数少于 <var>N</var><sub>A</sub>', '消耗 11.2 L N₂（已折算为标况），产生的 O₂ 分子数为 0.75<var>N</var><sub>A</sub>'] },
      { id: 'hx9', no: '9', t: '会自己充电的电池', type: 'single', pts: 35, a: 0, fig: 'cell',
        q: p('一种化学“自充电”的锌-有机物电池，电解质为 KOH 和 Zn(CH₃COO)₂ 水溶液。把电池暴露在空气中，某电极不用外接电源就能实现化学自充电，原理如图。下列说法正确的是（　　）'),
        o: ['化学自充电时，<var>c</var>(OH⁻) 增大', '化学自充电时，电能转化为化学能', '化学自充电时，锌电极反应式：Zn²⁺ + 2e⁻ = Zn', '放电时，外电路通过 0.02 mol 电子，正极材料损耗 0.78 g'] }
    ] },
    { id: 'dl', name: '地理', en: 'Geography', paper: '福建卷', date: [6, 9], start: 660, end: 735, full: 100, base: 30, qs: [
      { id: 'dl1', no: '1', t: '种杨梅为了什么', type: 'single', pts: 20, a: 1, fig: 'beng',
        head: ['一、选择题：本题共 16 小题，每小题 3 分，共 48 分。在每小题给出的四个选项中，只有一项是符合题目要求的。'],
        q: p('崩岗是南方山坡的岩土体在流水和重力作用下受侵蚀、崩塌形成的地貌（下图）。福建某地在崩岗分布区推广种杨梅，生态效益良好，也有一定的经济效益。', '该地推广杨梅种植的首要目的是（　　）'),
        o: ['提高土壤肥力', '减轻水土流失', '增加农民收入', '降低种植成本'] },
      { id: 'dl2', no: '2', t: '杨梅种在哪里', type: 'single', pts: 25, a: 0,
        q: p('接上题和上图。最适宜<b class="em">大规模</b>种植杨梅的是（　　）'),
        o: ['集水坡面', '崩壁', '沟道', '洪积扇'] },
      { id: 'dl7', no: '7', t: '大棚里的遮阴带', type: 'single', pts: 25, a: 1, fig: 'shed',
        q: p('非对称结构大棚的保温被，白天通常收卷到顶部，会在棚内地面投下遮阴带。陕西某地理研学小组观测棚内<b class="em">正午</b>地面遮阴带的年内变化，发现它 2 月 26 日出现，3 月 29 日面积最大，一段时间后变小……', '棚内正午地面遮阴带面积<b class="em">开始变小</b>的日期出现在（　　）'),
        o: ['6 月 29 日前后', '9 月 15 日前后', '10 月 16 日前后', '12 月 14 日前后'] }
    ] }
  ];

  // 另外三门选考。默认的六科在 subjects 里不动，早先的存档和档案码都照它读；hint 是祈请第一次给的提示
  const HEAD16 = '一、选择题：本题共 16 小题，每小题 3 分，共 48 分。在每小题给出的四个选项中，只有一项是符合题目要求的。';
  const more = [
    { id: 'ls', name: '历史', en: 'History', paper: '福建卷', date: [6, 8], start: 540, end: 615, full: 100, base: 30, qs: [
      { id: 'ls1', no: '1', t: '五只鼎', type: 'single', pts: 20, a: 3, head: [HEAD16],
        hint: '五只鼎该归哪一级贵族？再到地图上找江西，离周天子有多远。',
        q: p('按周礼，列鼎的数目是王九、诸侯七、卿大夫五、士三。江西新干县的一座西周墓里，出土了 5 件大小依次递减的铜鼎。这能说明西周时期（　　）'),
        o: ['血缘政治更完善', '铸铜技术进步', '分封制度成熟', '中原文化扩展'] },
      { id: 'ls3', no: '3', t: '给举人发路费', type: 'single', pts: 25, a: 0,
        hint: '站到地方官那边想：一群有功名、没差事的人留在乡里，谁睡不着？',
        q: p('明代有些举人不去京城参加会试，留在乡里，还不太受人敬重。明中期以后，地方官府拨出专款，资助他们赶考。这一举措旨在（　　）'),
        o: ['加强社会控制', '减少中央财政支出', '完善科举制度', '提高选拔标准'] },
      { id: 'ls9', no: '9', t: '会唱歌的香蕉人', type: 'single', pts: 25, a: 1, fig: 'banana',
        hint: '先看年份，1944 年美国正忙着打仗，后院最好别起火。再看它把香蕉画成了谁。',
        q: p('美国联合果品公司在拉丁美洲势力很大。1944 年，它照着一位拉美歌舞演员的样子，设计了一个会唱歌的香蕉人。这体现了当时的美国（　　）'),
        o: ['实施文化侵略', '笼络拉美国家', '操纵拉美政治', '盛行种族歧视'] }
    ] },
    { id: 'zz', name: '政治', title: '思想政治', en: 'Politics', paper: '福建卷', date: [6, 9], start: 870, end: 945, full: 100, base: 30, qs: [
      { id: 'zz1', no: '1', t: '人才贷的传导路径', type: 'single', pts: 25, a: 0, head: [HEAD16],
        hint: '先圈“纯信用”三个字。再想，手续办得快，就等于赚得多吗？',
        q: p('福建推出最高 500 万元、纯信用的“人才贷”，额度高、利率低、流程简。它起作用的路径是（　　）', '① 额度高 → 买得起房 → 人才安家 → 建成人才高地', '② 利率低 → 融资压力小 → 研发投入多 → 科技自立自强', '③ 抵押率高 → 信贷需求满足 → 高端消费多 → 消费市场升级', '④ 流程简 → 到账快 → 资金效率高 → 创业收益增加'),
        o: ['①②', '①③', '②④', '③④'] },
      { id: 'zz4', no: '4', t: '1% 工作法', type: 'single', pts: 20, a: 3,
        hint: '圈出题干里的「帮」字。钱最后进了谁的口袋？',
        q: p('某市要求各部门用 100% 的努力，帮企业把利润率提高 1%，并计入年度考核。这一做法旨在（　　）'),
        o: ['转变政府职能，进一步简政放权', '强化管理职能，树立政府权威', '落实科学政绩观，提高工作效能', '建设服务型政府，增强企业获得感'] },
      { id: 'zz8', no: '8', t: '意外之财，易生意外', type: 'single', pts: 25, a: 2, fig: 'money',
        hint: '漫画骂的是天上掉下来的钱。那它夸的是哪一种钱？',
        q: p('一幅漫画题为《意外之财，易生意外》。它蕴含的哲理是（　　）'),
        o: ['实践活动是历史的、发展着的', '事物发展是前进性与曲折性的统一', '劳动是创造和实现人生价值的必要手段', '认识事物的联系要克服主观臆断'] }
    ] },
    { id: 'sw', name: '生物', title: '生物学', en: 'Biology', paper: '福建卷', date: [6, 9], start: 1020, end: 1095, full: 100, base: 30, qs: [
      { id: 'sw6', no: '6', t: '染色体换了一截', type: 'single', pts: 20, a: 1, fig: 'swap', head: ['一、单项选择题'],
        hint: '重组，说的是原来不在一条上的，换完到了一条上。先看这两个基因原来住哪儿。',
        q: p('某哺乳动物的一个初级精母细胞里，一对同源染色体正在互换片段，如图。下列说法<b class="em">错误</b>的是（　　）'),
        o: ['这种行为是精子多样性的原因之一', '互换使基因 A 和基因 B 发生了重组', '等位基因的分离可在减数第一次、第二次分裂时发生', '最后产生 AB、aB、Ab、ab 四种精细胞'] },
      { id: 'sw8', no: '8', t: '青蒿素不灵了', type: 'single', pts: 25, a: 1,
        hint: '长颈鹿的脖子，是够树叶够长的吗？',
        q: p('疟原虫吞食血红蛋白，分解产物会激活青蒿素，把它自己杀死。Kelch13 蛋白因突变而活性降低的疟原虫，吃得少、长得慢，青蒿素激活不了，于是耐药。下列说法<b class="em">错误</b>的是（　　）'),
        o: ['补充氨基酸，能帮体外培养的耐药虫恢复生长', 'Kelch13 基因突变是青蒿素选择的结果', '有青蒿素时，这个突变对疟原虫有利', '补回 Kelch13 蛋白，能恢复对青蒿素的敏感'] },
      { id: 'sw9', no: '9', t: '救场的 tRNA', type: 'single', pts: 25, a: 3, fig: 'trna',
        hint: '先查字母：DNA 里没有 U。再看这个 tRNA 认得哪三个字母，换一个还认不认。',
        q: p('基因里一个碱基换错，mRNA 上提前出现终止密码子，蛋白质只做了半截。科研人员造出一种 tRNA，能在终止密码子 UAG 处接着往下读，如图。下列说法正确的是（　　）'),
        o: ['基因模板链上的 UGG 突变成了 UAG', '它修复了突变的基因', '它也能救单个碱基插入造成的错误', '如果突变出的是 UGA，它就帮不上忙'] }
    ] }
  ];

  // 2023 年的卷子。科目编号不变，题号带 23-；政治、生物还没有整卷，配不齐的组合先不开
  const SX8 = subjects[1].qs[0].head[0], SX4 = subjects[1].qs[3].head[0], WL4 = subjects[2].qs[0].head[0];
  const row = (...a) => `<tr>${a.map(t => `<td>${t}</td>`).join('')}</tr>`;
  const next = [
    { id: 'yw', blocks: [[1, 3], [6, 7], [10, 12], [15, 15]], qs: [
      { id: 'yw23-6', no: '6', t: '给儿子', type: 'single', pts: 21, a: 1,
        head: ['一、现代文阅读', '（二）现代文阅读Ⅱ'],
        hint: '船上的人是好是坏，父亲说过没有？往上翻一行。',
        material: p('陈村的《给儿子》里，父亲想象儿子上大学后的第一个暑假，去看自己当年插队的村子：坐火车到芜湖，过江，再走很多路。渡船上会有人搭话，老实回答就好，他们没有坏意。进村会遇到狗，临走不妨带一条回来。'),
        q: p('下列对文本相关内容的理解，<b class="em">不正确</b>的一项是'),
        o: ['从大学生爱旅游写起，引出长大和出门两个话题', '父亲教儿子看神情、听言语，判断陌生人是否善意', '一路总提到狗，狗是父亲难忘的插队记忆', '除了乘车坐船还要走很多路，有寻访的意味'] },
      { id: 'yw23-15', no: '15', t: '又见魏了翁', type: 'single', pts: 21, a: 0,
        head: ['二、古代诗文阅读', '（二）古代诗歌阅读'],
        hint: '“学转难”，是越学越难。写诗的人是在夸，还是在摇头？',
        material: p('阅读下面这首宋诗，完成下面小题。') +
          '<div class="poem"><b>答友人论学</b><br>林希逸' +
          '<p>逐字笺来学转难，逢人个个说曾颜。<br>那知剥落皮毛处，不在流传口耳间。</p>' +
          '<p>禅要自参求印可，仙须亲炼待丹还。<br>卖花担上看桃李，此语吾今忆鹤山。</p></div>' +
          p('［注］笺：注释。曾颜：曾参和颜回。鹤山：魏了翁，号鹤山。'),
        q: p('下列对这首诗的理解和赏析，<b class="em">不正确</b>的一项是'),
        o: ['首联写当时的人不畏艰难、努力学习圣人之道', '“皮毛”之下的精要，不能只靠口耳相传', '颈联用“自”“亲”二字，强调真学问要亲自钻研', '诗人用类比讲治学，浅近明白'] },
      // any：古人写诸葛亮的成句，写对哪一联都给满分，祈请和答案给第一联
      { id: 'yw23-17', no: '17（3）', t: '给诸葛亮画像题诗', type: 'blank', pts: 21, part: 10, fig: 'zhuge', a: ['出师未捷身先死', '长使英雄泪满襟'],
        any: [['三顾频烦天下计', '两朝开济老臣心'], ['功盖三分国', '名成八阵图'], ['江流石不转', '遗恨失吞吴'], ['诸葛大名垂宇宙', '宗臣遗像肃清高'], ['三分割据纡筹策', '万古云霄一羽毛'],
          ['伯仲之间见伊吕', '指挥若定失萧曹'], ['运移汉祚终难复', '志决身歼军务劳'], ['出师一表真名世', '千载谁堪伯仲间'], ['丞相祠堂何处寻', '锦官城外柏森森']],
        head: ['（三）名篇名句默写'],
        hint: '杜甫写他，写了不止一首。先想《蜀相》，再想《八阵图》。',
        q: p('补写出下列句子中的空缺部分。', '小刚临摹了一幅诸葛亮的画像，想在上面题两句诗，一直没想好。汪老师说可以直接用古人成句，比如“________，________”就很好。') }
    ] },
    { id: 'sx', qs: [
      { id: 'sx23-4', no: '4', t: '抛物线往哪边挪', type: 'single', pts: 25, a: 3, head: [SX8],
        hint: '底数比 1 大，指数往下走，它就往下走。指数是一条抛物线，看它的底在哪里。',
        q: p('设函数 <var>f</var>(<var>x</var>) = 2<sup><var>x</var>(<var>x</var>−<var>a</var>)</sup> 在区间 (0, 1) 上单调递减，则 <var>a</var> 的取值范围是'),
        o: ['(−∞, −2]', '[−2, 0)', '(0, 2]', '[2, +∞)'] },
      { id: 'sx23-7', no: '7', t: '甲是乙的什么条件', type: 'single', pts: 28, a: 2,
        hint: '等差数列的前 n 项和，除以 n 以后，还剩几次？再倒着推一遍。',
        q: p(`记 <var>S</var><sub><var>n</var></sub> 为数列 {<var>a</var><sub><var>n</var></sub>} 的前 <var>n</var> 项和。设甲：{<var>a</var><sub><var>n</var></sub>} 为等差数列；乙：<span class="nb">{${fr('<var>S</var><sub><var>n</var></sub>', '<var>n</var>')}}</span> 为等差数列。则`),
        o: ['甲是乙的充分条件但不是必要条件', '甲是乙的必要条件但不是充分条件', '甲是乙的充要条件', '甲既不是乙的充分条件也不是乙的必要条件'] },
      { id: 'sx23-10', no: '10', t: '电动车有多安静', type: 'multi', pts: 24, part: 10, a: [0, 2, 3], head: [SX4],
        hint: '差 20 分贝，声压正好差十倍。差 40 分贝呢？',
        q: p(`声压级 <span class="nb"><var>L</var><sub><var>p</var></sub> = 20 × lg ${fr('<var>p</var>', '<var>p</var>₀')}</span>，<var>p</var>₀ 是听觉下限阈值，<var>p</var> 是实际声压。距声源 10 m 处的声压级如下表：`) +
          `<table class="given"><tbody>${row('声源', '燃油汽车', '混合动力汽车', '电动汽车')}${row('声压级/dB', '60～90', '50～60', '40')}</tbody></table>` +
          p('在距燃油汽车、混合动力汽车、电动汽车 10 m 处测得实际声压分别为 <var>p</var>₁、<var>p</var>₂、<var>p</var>₃，则'),
        o: ['<var>p</var>₁ ≥ <var>p</var>₂', '<var>p</var>₂ &gt; 10<var>p</var>₃', '<var>p</var>₃ = 100<var>p</var>₀', '<var>p</var>₁ ≤ 100<var>p</var>₂'] },
      { id: 'sx23-12', no: '12', t: '装进箱子', type: 'multi', pts: 28, part: 10, a: [0, 1, 3],
        hint: '箱子里最长的不是棱，是体对角线，大约 1.73 m。圆盘也可以歪着放。',
        q: p('下列物体中，能够被整体放入棱长为 1（单位：m）的正方体容器（容器壁厚度忽略不计）内的有'),
        o: ['直径为 0.99 m 的球体', '所有棱长均为 1.4 m 的四面体', '底面直径为 0.01 m，高为 1.8 m 的圆柱体', '底面直径为 1.2 m，高为 0.01 m 的圆柱体'] }
    ] },
    { id: 'wl', qs: [
      { id: 'wl23-3', no: '3', t: '水把光带弯了', type: 'single', pts: 20, a: 1, fig: 'jet', head: [WL4],
        hint: '光要擦着水面走，才漏不出去。让水弯得缓一点。',
        q: p('“液流导光”如图：水从瓶侧小孔流出，形成弯曲的液流；激光水平射向小孔，沿液流传播。下列操作中，有助于光束更好地沿液流传播的是（　　）'),
        o: ['减弱激光强度', '提升瓶内液面高度', '改用折射率更小的液体', '增大激光器与小孔之间的水平距离'] },
      { id: 'wl23-5', no: '5', t: '广场小火车', type: 'multi', pts: 20, part: 10, a: [1, 3], fig: 'train',
        head: ['二、双项选择题：本题共 4 小题，每小题 6 分，共 24 分．每小题有两项符合题目要求，全部选对的得 6 分，选对但不全的得 3 分，有选错的得 0 分．'],
        hint: '每个力后面还拖着几节车厢？拖几节，就管几份。',
        q: p('如图，小火车由车头和 3 节质量相等的车厢组成，阻力与车重成正比。车头对第一节、第一节对第二节、第二节对第三节的拉力分别为 <var>T</var>₁、<var>T</var>₂、<var>T</var>₃，则（　　）'),
        o: ['匀速时，<var>T</var>₁ = <var>T</var>₂ = <var>T</var>₃', '匀速时，<var>T</var>₁∶<var>T</var>₂∶<var>T</var>₃ = 3∶2∶1', '匀加速时，<var>T</var>₁ = <var>T</var>₂ = <var>T</var>₃', '匀加速时，<var>T</var>₁∶<var>T</var>₂∶<var>T</var>₃ = 3∶2∶1'] },
      { id: 'wl23-15', no: '15（3）', t: '会爬杆的圆环', type: 'single', pts: 30, a: 2, fig: 'ring',
        head: ['三、非选择题：共 60 分，其中 9~11 为填空题，12、13 为实验题，14~16 为计算题．'],
        hint: '环到了末端，弹簧伸长 0.1 m，拉力 10 N。再加上重力沿杆往下的那一份。',
        q: p('如图，测速器的细杆长 0.2 m，随竖直转轴 <var>OO</var>′ 转动，与轴的夹角 <var>α</var> 始终为 60°。套在杆上的弹簧原长 0.1 m，劲度系数 100 N/m，一端固定于 <var>O</var> 点，另一端连着质量 1 kg 的圆环。<var>g</var> 取 10 m/s²，摩擦不计。圆环稳定在杆末端 <var>P</var> 时，角速度为（　　）'),
        o: ['5 rad/s', '8.2 rad/s', '10 rad/s', '20 rad/s'] }
    ] },
    { id: 'yy', qs: [
      { id: 'yy23-33', no: '33', t: '一群人比一个人准吗', type: 'single', pts: 35, a: 3,
        head: subjects[3].qs[0].head,
        hint: '头一段说好了各猜各的。后来的实验，改了哪一条规矩？',
        material: p('D 篇讲“群体智慧”：很多人各猜各的，有人猜高有人猜低，错误互相抵消，平均数往往很准。后来的实验把人群再分成小组，让组里的人先商量，结果平均下来更准了。'),
        q: p('这项研究说明，即使 ______，估计的准确度也能提高。'),
        o: ['the crowds were relatively small', 'there were occasional underestimates', 'individuals did not communicate', 'estimates were not fully independent'] },
      { id: 'yy23-52', no: '52', t: '背着对手过终点', type: 'single', pts: 35, a: 3, fig: 'carry',
        head: subjects[3].qs[2].head,
        hint: '一个固定搭配，意思是「了不起的大事」。',
        material: p('越野赛上，Bailey 停下来，背起受伤的对手，一路走过了终点。记者来采访，她倒有点想不通：我只是做了该做的事。'),
        q: p('她不明白，为什么大家把这件事当成 <span class="nb">a big ______。</span>'),
        o: ['game', 'problem', 'lesson', 'deal'] },
      { id: 'yy23-61', no: '61', t: '小笼包', type: 'single', pts: 35, a: 2, fig: 'bao',
        head: ['第二节（共 10 小题；每小题 1.5 分，满分 15 分）'],
        hint: '小笼包会自己从笼子里出来吗？',
        q: p('The best xiao long bao have a fine skin, allowing them ______ <span class="nb">(lift)</span> out of the steamer basket without tearing.'),
        o: ['to lift', 'lifting', 'to be lifted', 'lifted'] }
    ] },
    { id: 'hx', qs: [
      { id: 'hx23-1', no: '1', t: '《茶经》里的七道工序', type: 'single', pts: 35, a: 3, fig: 'tea',
        head: ['一、选择题：本题共 10 小题，每小题 4 分，共 40 分。在每小题给出的四个选项中，只有一项是符合题目要求的。'],
        hint: '蒸煮、捣烂、烘烤，叶子里的东西都会变。哪一道只是收起来？',
        q: p('唐代陆羽《茶经·三之造》记载制茶过程：“晴采之，蒸之，捣之，拍之，焙之，穿之，封之，茶之干矣。”以下操作中最不可能引起化学变化的是（　　）'),
        o: ['蒸', '捣', '焙', '封'] },
      { id: 'hx23-4', no: '4', t: '又是阿伏加德罗', type: 'single', pts: 35, a: 2,
        hint: '一个羟胺离子里，N 连着一个 O。一个硝酸根里，N 连着三个 O。',
        q: p('绿色推进剂硝酸羟胺 [NH₃OH]⁺[NO₃]⁻ 在催化剂作用下可完全分解为 N₂、H₂O 和 O₂。设 <var>N</var><sub>A</sub> 为阿伏加德罗常数的值，下列说法正确的是（　　）'),
        o: ['0.1 mol [NH₃OH]⁺ 含有的质子数为 1.5<var>N</var><sub>A</sub>', '48 g 固态硝酸羟胺含有的离子数为 0.5<var>N</var><sub>A</sub>', '0.5 mol 硝酸羟胺含有的 N—O σ 键数为 2<var>N</var><sub>A</sub>', '分解产生 11.2 L N₂（已折算为标况）的同时，生成 O₂ 分子数为 <var>N</var><sub>A</sub>'] }
    ] },
    { id: 'dl', qs: [
      { id: 'dl23-1', no: '1', t: '矿坑里养青虾', type: 'single', pts: 20, a: 2, head: subjects[5].qs[0].head,
        hint: '山上的坑本来就荒着。平原上的地，是留着干什么用的？',
        q: p('江苏有些地方在山上的废弃矿坑里养青虾，而不去平原上养。这样选址的目的是（　　）'),
        o: ['降低生产成本', '增加汇水面积', '避免占用耕地', '减少水土流失'] },
      { id: 'dl23-10', no: '10', t: '武夷山的彩虹', type: 'single', pts: 25, a: 3, fig: 'bow',
        hint: '彩虹总在太阳对面。太阳越低，它升得越高。',
        q: p('局部强降雨后，阳光以一定角度投射在雨幕上，可能形成彩虹。下图示意彩虹最高视点与太阳高度角（<var>h</var>）的关系。', '暑假某日，小明在武夷山旅游，雨后邂逅一轮彩虹。此时的时间和他的朝向最可能是（　　）'),
        o: ['07:30—08:30，面向太阳', '10:30—11:30，背向太阳', '14:30—15:30，面向太阳', '16:30—17:30，背向太阳'] },
      { id: 'dl23-11', no: '11', t: '北方的夏天彩虹更多', type: 'single', pts: 25, a: 2,
        hint: '接着上一题想：太阳低的时候才有彩虹。夏天，哪边的太阳下山晚？',
        q: p('接上题。我国北方夏季彩虹出现频率高于南方，可能的原因是（　　）'),
        o: ['降雨较多', '太阳高度角大', '白昼时间长', '可见度较高'] }
    ] },
    { id: 'ls', qs: [
      { id: 'ls23-9', no: '9', t: '华罗庚的两天', type: 'single', pts: 20, a: 2, head: [HEAD16],
        hint: '科学院、外宾、报社，都来找同一个人。这个人是干什么的？',
        q: p('下表是数学家华罗庚 1955 年 11 月参加的部分活动。') +
          '<table class="given wide"><tbody><tr><td rowspan="3">26 日</td><td>上午</td><td>参观苏联展览馆的计算器，后到科学院开会</td></tr><tr><td>下午</td><td>主持外国科学家学术报告会</td></tr><tr><td>晚上</td><td>参加外事活动</td></tr><tr><td rowspan="2">27 日</td><td>下午</td><td>报社来人约稿</td></tr><tr><td>晚上</td><td>中华全国科学技术普及协会开会</td></tr></tbody></table>' +
          p('这可用于说明当时（　　）'),
        o: ['科教水平迅速提高', '国际学术交流密切', '科技人才受到重视', '科学精神得以弘扬'] },
      { id: 'ls23-14', no: '14', t: '信送错了人', type: 'single', pts: 25, a: 1, fig: 'letter',
        hint: '信封上写着给谁，最后又交给了谁？真正管事的是哪一个？',
        q: p('1857 年，美国总统给日本的信以“日本皇帝陛下”开头，美国驻日领事却把信交给了德川幕府。这表明当时的日本（　　）'),
        o: ['幕府权力日趋式微', '天皇是名义上的最高统治者', '外交政策转向亲美', '中央集权政治体制逐渐瓦解'] },
      { id: 'ls23-15', no: '15', t: '水里的德国', type: 'single', pts: 25, a: 2, fig: 'drown',
        hint: '战败以后，德国欠着一大笔赔款。喊救命的人，想让岸上的人怎么做？',
        q: p('下图是一幅讲一战后国际关系的漫画，1921 年 12 月发表，画中的德国是水里的求救者。该漫画反映当时（　　）'),
        o: ['德国面临经济大危机', '英法德三国经济合作', '德国对英法的外交策略', '英法对德国人道援助'] }
    ] }
  ].map(x => ({ ...[...subjects, ...more].find(y => y.id === x.id), ...x }));

  const essayPrompt = p('围棋里，本手是合乎棋理的正规下法，妙手是出人意料的精妙下法，俗手是貌似合理、从全局看却通常受损的下法。初学者往往一心追求妙手，却忽略了更常用的本手。对本手理解得深，才可能出现妙手；否则难免下出俗手。', '以上材料对我们颇具启示意义。请结合材料写一篇文章，体现你的感悟与思考。') + '<p class="req">要求：选准角度，确定立意，前后一致；不要套作，不得抄袭；不少于 800 字。</p>';
  const essayPrompt23 = p('好的故事，能帮我们表达和沟通，能触动心灵、启迪智慧；好的故事，可以改变一个人的命运，可以展现一个民族的形象……故事是有力量的。', '以上材料引发了你怎样的联想和思考？请写一篇文章。') + '<p class="req">要求：选准角度，确定立意，明确文体，自拟标题；不要套作，不得抄袭；不得泄露个人信息；不少于 800 字。</p>';

  // Unicode 上下标在宋体里大小不一，统一换成标签
  const tx = t => t.replace(/([₀-₉]+)|([⁰¹²³⁴-⁹⁺⁻]+)|′/g, (m, b, s) =>
    b ? '<sub>' + [...b].map(c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('') + '</sub>'
      : s ? '<sup>' + [...s].map(c => '0123456789+−'['⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'.indexOf(c)]).join('') + '</sup>' : '\'');
  for (const s of [...subjects, ...more, ...next]) for (const q of s.qs) { q.q = tx(q.q); if (q.o) q.o = q.o.map(tx); }

  // 首选物理或历史，再选四选二，一共十二种。次序写进档案码，只能往后加；第一个是默认的物化地
  const pool = [...subjects, ...more];
  const COMBOS = ['wl', 'ls'].flatMap(first => ['hxdl', 'hxzz', 'hxsw', 'dlzz', 'dlsw', 'zzsw'].map(rest => first + rest));
  // 往后的年份在组合后面接两位年份，如 wlhxdl23；COMBOS 里的十二种不写，就是 2022
  const build = (c, from) => ['yw', 'sx', c.slice(0, 2), 'yy', c.slice(2, 4), c.slice(4)].map(id => from.find(x => x.id === id));
  const plans = Object.fromEntries([...COMBOS.map((c, i) => [c, !i ? subjects : build(c, pool)]), ...COMBOS.map(c => [c + 23, build(c, next)]).filter(x => x[1].every(Boolean))]);
  // 这个组合要考的六科，按开考先后
  const plan = (combo = COMBOS[0]) => plans[combo];
  const known = c => typeof c === 'string' && Object.hasOwn(plans, c);
  const year = c => c && c.length > 6 ? 2023 : 2022;
  const electives = (c = COMBOS[0]) => c.slice(0, 6);
  // 换一年考同样的选科；卷子没配齐就是 null
  const shift = (c, y) => { const x = electives(c) + (y === 2023 ? '23' : ''); return known(x) ? x : null; };
  // 档案码里的组合编号：2022 是 0 到 11，2023 从 100 起
  const code = c => COMBOS.indexOf(electives(c)) + (year(c) === 2023 ? 100 : 0);
  const decode = n => { const c = COMBOS[n % 100]; return !Number.isInteger(n) || n < 0 || !c || n > 199 ? null : shift(c, n > 99 ? 2023 : 2022); };
  // 画像要点名的题：压轴的三道、只选了一个的多选、送分的一道
  const marks = c => year(c) === 2023
    ? { hard: ['sx23-12', 'wl23-3', 'yy23-33'], hardText: ['装箱子、液流导光、群体智慧', 'packing the cube, the bent light beam and the wisdom of crowds'], single: 'sx23-12', easy: 'yy23-52', easyText: ['a big deal 是「了不起的大事」，这题没拿到。', '“A big deal” means something important. You missed this one.'] }
    : { hard: ['sx7', 'sx8', 'sx12'], hardText: ['比大小、正四棱锥、抽象函数', 'number comparison, pyramids and abstract functions'], single: 'sx12', easy: 'yy30', easyText: ['embark on 是「开始」的意思，这题没拿到。', '“Embark on” means “begin”. You missed this one.'] };
  const prompt = c => year(c) === 2023 ? essayPrompt23 : essayPrompt;

  const PREVIEW = 5, LOW = 15; // 提前五分钟发卷；最后十五分钟广播
  const PRAY_WAIT = 15, PRAY_COST = 5, FRET_WAIT = 4; // 至少看过四秒，才判断是不是烦了
  const data = { subjects, pool, next, plan, COMBOS, known, year, electives, shift, code, decode, marks, prompt, essayHead: ['四、写作'], essayPrompt, essayPts: 60, essayNo: '23', PREVIEW, LOW, PRAY_WAIT, PRAY_COST, FRET_WAIT };
  if (typeof window !== 'undefined') window.GAOKAO_DATA = data;
  if (typeof module !== 'undefined') module.exports = data;
})();
