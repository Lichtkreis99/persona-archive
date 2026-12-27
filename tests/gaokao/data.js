/* 高考册 · 题目、答案、分值、考试时间
   题干压缩过措辞，数据和选项照 2022 年原卷（新高考 I 卷、福建卷）。出处与核对情况见 素材/高考/设计稿.md。
   字段：id、no 题号、t 题名（只给内部与成绩单用）、type single/multi/blank、q 题干、o 选项、a 答案下标、pts 分值、part 部分分、fig 配图键、head 大题标题、material 阅读材料 */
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
      { id: 'wl13', no: '13（3）', t: '武大靖过弯', type: 'single', pts: 30, a: 1, fig: 'skate', drag: [22, 27, 32, 37],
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

  const essayPrompt = p('围棋里，本手是合乎棋理的正规下法，妙手是出人意料的精妙下法，俗手是貌似合理、从全局看却通常受损的下法。初学者往往一心追求妙手，却忽略了更常用的本手。对本手理解得深，才可能出现妙手；否则难免下出俗手。', '以上材料对我们颇具启示意义。请结合材料写一篇文章，体现你的感悟与思考。') + '<p class="req">要求：选准角度，确定立意，前后一致；不要套作，不得抄袭；不少于 800 字。</p>';

  // Unicode 上下标在宋体里大小不一，统一换成标签
  const tx = t => t.replace(/([₀-₉]+)|([⁰¹²³⁴-⁹⁺⁻]+)|′/g, (m, b, s) =>
    b ? '<sub>' + [...b].map(c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('') + '</sub>'
      : s ? '<sup>' + [...s].map(c => '0123456789+−'['⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'.indexOf(c)]).join('') + '</sup>' : '\'');
  for (const s of subjects) for (const q of s.qs) { q.q = tx(q.q); if (q.o) q.o = q.o.map(tx); }

  const PREVIEW = 5, LOW = 15; // 提前五分钟发卷；最后十五分钟广播
  const PRAY_WAIT = 15, PRAY_COST = 5, FRET_WAIT = 4; // 至少看过四秒，才判断是不是烦了
  const data = { subjects, essayHead: ['四、写作'], essayPrompt, essayPts: 60, essayNo: '23', PREVIEW, LOW, PRAY_WAIT, PRAY_COST, FRET_WAIT };
  if (typeof window !== 'undefined') window.GAOKAO_DATA = data;
  if (typeof module !== 'undefined') module.exports = data;
})();
