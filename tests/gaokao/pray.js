/* 高考册 · 祈请名册与课本插图 */
(function () {
  'use strict';
  const person = (id,name,years,intro,cap)=>({id,name,years,intro,cap});
  const roster = {
    yw:[
      person('kongzi','孔子','前 551—前 479','名丘，字仲尼，春秋时鲁国人，儒家学派创始人。','《孔子燕居像》'),
      person('dufu','杜甫','712—770','字子美，唐代诗人，后世称为「诗圣」。','蒋兆和《杜甫像》'),
      person('luxun','鲁迅','1881—1936','原名周樟寿，后改名周树人，浙江绍兴人，文学家、思想家。','1930 年照片')
    ],
    sx:[
      person('gauss','高斯','1777—1855','德国数学家、天文学家，著有《算术研究》。','延森油画'),
      person('euler','欧拉','1707—1783','瑞士数学家，函数记号 f(x) 由他首先使用。','汉德曼画像'),
      person('zuchongzhi','祖冲之','429—500','南北朝数学家，把圆周率推算到小数点后第七位。','1955 年邮票')
    ],
    wl:[
      person('newton','牛顿','1643—1727','英国物理学家，提出三大运动定律和万有引力定律。','内勒油画'),
      person('einstein','爱因斯坦','1879—1955','物理学家，相对论的提出者。','1951 年照片')
    ],
    yy:[
      person('shakespeare','莎士比亚','1564—1616','英国剧作家、诗人，著有《哈姆莱特》。','钱多斯肖像'),
      person('tagore','泰戈尔','1861—1941','印度诗人，著有《飞鸟集》，1913 年获诺贝尔文学奖。','晚年照片')
    ],
    hx:[
      person('mendeleev','门捷列夫','1834—1907','俄国化学家，1869 年编出元素周期表。','标准像'),
      person('curie','居里夫人','1867—1934','物理学家、化学家，发现了钋和镭。','约 1920 年照片'),
      person('lavoisier','拉瓦锡和夫人','拉瓦锡，1743—1794','法国化学家，用实验证明空气由氧气和氮气组成。','大卫油画，1788 年')
    ],
    dl:[
      person('xuxiake','徐霞客','1587—1641','名弘祖，明代地理学家、旅行家，著有《徐霞客游记》。','旧画像'),
      person('zhukezhen','竺可桢','1890—1974','气象学家、地理学家，中国物候学的奠基人。','1925 年以前的照片'),
      person('wegener','魏格纳','1880—1930','德国气象学家，提出大陆漂移说。','1924 至 1930 年间的照片')
    ],
    ls:[
      person('simaqian','司马迁','约前 145—？','字子长，西汉史学家，著有《史记》。','旧画像'),
      person('qinshihuang','秦始皇','前 259—前 210','嬴姓，名政，公元前 221 年统一六国，首称皇帝。','19 世纪画像')
    ],
    zz:[
      person('marx','马克思','1818—1883','德国思想家，著有《资本论》，与恩格斯合写《共产党宣言》。','1875 年照片'),
      person('socrates','苏格拉底','约前 470—前 399','古希腊哲学家，没有留下著作，言行多由柏拉图记下。','卢浮宫藏胸像')
    ],
    sw:[
      person('mendel','孟德尔','1822—1884','奥地利神父，种了八年豌豆，发现了遗传的规律。','标准像'),
      person('darwin','达尔文','1809—1882','英国博物学家，著有《物种起源》，提出自然选择学说。','约 1881 年照片')
    ]
  };
  const hint = {
    yw17:'两句都是四个字，第一句以「驽马」开头。',
    yw15:'先想「苦」字：是辛苦，还是苦苦寻觅？',
    yw21:'把「你」换成「任何人」，看哪一句还讲得通。',
    sx4:'棱台体积：高的三分之一，乘上底、下底、两底乘积的平方根三者之和。',
    sx7:'三个数都在 0.1 附近。把 e 的 0.1 次方展开到第三项。',
    sx8:'端点不一定最大。让图里的棱锥长高，看体积怎么变。',
    sx12:'两个条件各给一条对称轴，再由 f 的对称推出 g 的对称中心。',
    wl13:'冰面的力分成两份：竖直的托住体重，水平的拉他转弯。',
    wl1:'做功只看升高了几米。绕圈走的路程，不等于位移。',
    wl4:'圆轨道上，动能恰好是引力势能大小的一半。',
    yy46:'孩子最后没有掉下去，说明这个办法怎么样？',
    yy33:'自己发一个 f，留意下唇碰到了哪里。',
    yy30:'embark 的本义是登船。登船是旅程的哪一段？',
    hx9:'进来的是氧气。它得到电子，再和水反应，生成什么？',
    hx3:'逐项查：电子是得还是失，体积给没给，一个水分子有几对孤电子。',
    dl1:'先想崩岗会带走什么，再看题干里的「首要」。',
    dl2:'圈出「大规模」三个字，再看图上哪一处最宽。',
    dl7:'正午太阳高度以夏至为轴，前后对称。'
  };

  const height = l=>l*l/6;
  const volume = l=>{
    const h=height(l);
    return 2*(9-(3-h)**2)*h/3;
  };
  // 一年中的第几天，夏至取 6 月 21 日，赤纬用余弦近似。
  const sun = day=>90-34.5+23.44*Math.cos((day-172)*2*Math.PI/365);
  const dot = ([x,y],r=3)=>`<circle class="f" cx="${x}" cy="${y}" r="${r}"/>`;
  const curve = (point,t)=>Array.from({length:81},(_,i)=>point(i*t/80).map(v=>v.toFixed(2)).join(',')).join(' ');
  const edge = t=>3+(3*Math.sqrt(3)-3)*t;
  function solid(ts) {
    function shape(t) {
      const h=height(edge(t)), r=21*Math.sqrt(9-(3-h)**2);
      const y=13+h*21*Math.sqrt(1-.24**2), d=.24*r;
      return `<g opacity="${ts.length===1 || t===.5?1:.4}">
        <path class="s" stroke-dasharray="4 3" d="M${76-r} ${y}L76 ${y-d} ${76+r} ${y}M76 13V${y-d}"/>
        <path class="s" d="M76 13L${76-r} ${y} 76 ${y+d} ${76+r} ${y}Z M76 13V${y+d}"/>
        <path class="r" d="M76 13L${76+r} ${y}"/></g>`;
    }
    return `<circle class="s" cx="76" cy="74.16" r="63"/>${ts.map(shape).join('')}`;
  }
  function pyramid(ts) {
    const point=t=>[182+143*t,139-5.3*volume(edge(t))];
    return `${solid(ts)}
      <path class="s" d="M176 12V139H340M172 19L176 12 180 19M333 135L340 139 333 143"/>
      <text x="159" y="21">V</text><text x="337" y="156">l</text>
      <polyline class="r" points="${curve(point,ts[ts.length-1])}"/>${ts.map(t=>dot(point(t))).join('')}`;
  }
  function shade(ts) {
    const x=day=>20+(day-32)*1.13, y=day=>137-(sun(day)-35)*2.5;
    const point=t=>[x(32+272*t),y(32+272*t)];
    return `<path class="s" d="M13 21V139H340M9 28L13 21 17 28M333 135L340 139 333 143"/>
      <text x="4" y="14">正午太阳高度</text><text x="314" y="156">日期</text>
      <text x="17" y="156">2 月</text><text x="270" y="156">10 月</text>
      <path class="s" stroke-dasharray="4 4" d="M${x(172)} 21V139"/>
      <text x="${x(172)-13}" y="15">夏至</text>
      <polyline class="r" points="${curve(point,1)}"/>
      ${[57,88].map((day,i)=>`<path class="s" stroke-dasharray="4 4" d="M${x(day)} ${y(day)}H${x(344-day)}"/>
        ${dot([x(day),y(day)])}<text x="${x(day)+8}" y="${y(day)+15}">${i?'3 月 29 日':'2 月 26 日'}</text>`).join('')}
      ${ts.map(t=>dot(point(t),6)).join('')}`;
  }
  function animate(svg,id) {
    const draw=id==='sx8'?pyramid:shade;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let frame,start;
    function run(now) {
      const t=(now-start)%8000/4000;
      svg.innerHTML=draw([1-Math.abs(1-t)]);
      frame=requestAnimationFrame(run);
    }
    function reset() {
      cancelAnimationFrame(frame);
      start=performance.now();
      if (reduced.matches) svg.innerHTML=draw([0,.5,1]);
      else run(start);
    }
    reset();
    reduced.addEventListener('change',reset);
    return ()=>{ cancelAnimationFrame(frame); reduced.removeEventListener('change',reset); };
  }
  // 看动作判断考生是不是烦了：晃鼠标、来回翻卷子、反复改答案、乱点空白处。
  function fretter() {
    const hits={}, axis={};
    function often(k,t,n,span) {
      const a=(hits[k] || []).filter(x=>t-x<=span);
      a.push(t);
      hits[k]=a.length<n?a:[];
      return a.length>=n;
    }
    // 一程走够 far 再掉头，才算一次来回，手抖不算。
    function turned(k,v,far) {
      const a=axis[k] ||= {dir:0,peak:v}, d=v-a.peak;
      if (a.dir && d*a.dir>0) a.peak=v;
      else if (Math.abs(d)>=far) {
        const back=a.dir!==0;
        a.dir=Math.sign(d);
        a.peak=v;
        return back;
      }
      return false;
    }
    return {
      move:(x,y,t)=>[turned('x',x,50) && often('x',t,5,1500), turned('y',y,50) && often('y',t,5,1500)].includes(true),
      scroll:(y,t)=>turned('scroll',y,100) && often('scroll',t,4,4000),
      change:(id,multi,t)=>often('change '+id,t,multi?6:4,8000),
      tap:t=>often('tap',t,4,2000)
    };
  }
  const api = {roster,hint,volume,sun,solid,animate,fretter};
  if (typeof window!=='undefined') window.GAOKAO_PRAY = api;
  if (typeof module!=='undefined') module.exports = api;
})();
